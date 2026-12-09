import React, { useEffect, useRef, useState } from 'react';
import { Sliders, CheckCircle2, Shirt } from 'lucide-react';
import { STUDIO_ARTWORKS } from '../data/sglData';

interface DtfStudioMockupProps {
  onApplyPrintCostToSimulator: (unitPrintCost: number, qty: number) => void;
}

const TEE_COLORS = [
  { id: 'carbon', name: 'Preto Carbono', hex: '#121215', stroke: '#3F3F46' },
  { id: 'offwhite', name: 'Off-White Cru', hex: '#EAE5D9', stroke: '#18181B' },
  { id: 'cobalt', name: 'Cobalt Street', hex: '#1E40AF', stroke: '#0A0A0C' },
  { id: 'cement', name: 'Cinza Cimento', hex: '#52525B', stroke: '#0A0A0C' },
];

export const DtfStudioMockup: React.FC<DtfStudioMockupProps> = ({
  onApplyPrintCostToSimulator,
}) => {
  const [selectedArt, setSelectedArt] = useState(STUDIO_ARTWORKS[0]);
  const [teeColor, setTeeColor] = useState(TEE_COLORS[0]);
  const [viewMode, setViewMode] = useState<'back' | 'chest' | 'neck'>('back');

  // DTF 57cm Gang-Sheet Calculator State
  const [shirtQty, setShirtQty] = useState<number>(20);
  const [includeBackA3, setIncludeBackA3] = useState<boolean>(true);
  const [includeFrontLogo, setIncludeFrontLogo] = useState<boolean>(true);
  const [includeNeckLabel, setIncludeNeckLabel] = useState<boolean>(true);
  const [meterPrice, setMeterPrice] = useState<number>(49.99);
  const [pressFeePerHit, setPressFeePerHit] = useState<number>(3.5);
  const [appliedToast, setAppliedToast] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute exact linear cm required on a 57cm-wide DTF roll:
  // - Back A3+ graphic: 27x35cm -> 2 side-by-side in 57cm width! So every 2 shirts take 36cm height.
  // - Front chest logo: 11x11cm -> 5 side-by-side in 57cm width! Every 5 shirts take 12cm height.
  // - Neck labels: 5x4cm -> fit mostly in lateral margins, or 10 side-by-side (5cm per 10 shirts).
  const backRows = includeBackA3 ? Math.ceil(shirtQty / 2) : 0;
  const frontRows = includeFrontLogo ? Math.ceil(shirtQty / 5) : 0;
  const neckRows = includeNeckLabel && !includeBackA3 ? Math.ceil(shirtQty / 10) : 0;

  const totalLinearCm = backRows * 36 + frontRows * 12 + neckRows * 5;
  const metersNeeded = Math.max(0.5, Math.ceil((totalLinearCm / 100) * 2) / 2); // sold in 0.5m or 1m increments
  const filmUtilizationPct = Math.min(
    99,
    Math.round((totalLinearCm / (metersNeeded * 100)) * 100)
  );

  const hitsPerShirt =
    (includeBackA3 ? 1 : 0) + (includeFrontLogo ? 1 : 0) + (includeNeckLabel ? 0.5 : 0);
  const dtfFilmCostTotal = metersNeeded * meterPrice;
  const pressTotal = shirtQty * hitsPerShirt * pressFeePerHit;
  const unitPrintAndPressCost =
    shirtQty > 0 ? (dtfFilmCostTotal + pressTotal) / shirtQty : 0;

  // Draw visual Gang-Sheet packing preview on HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 380;
    const H = 260;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = '#18181F';
    ctx.fillRect(0, 0, W, H);

    // Subtle cm grid
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Header ruler (57cm roll width)
    ctx.fillStyle = '#0C0C0E';
    ctx.fillRect(0, 0, W, 24);
    ctx.fillStyle = '#C7F831';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText(`BOCA ÚTIL FILME DTF: 57 CM  //  ROLO: ${metersNeeded.toFixed(1)}m`, 10, 16);

    let cursorY = 32;
    const padX = 12;

    // Draw sample row of Back A3+ prints (2 columns) + Neck Labels tucked in gap!
    if (includeBackA3) {
      const boxW = 158;
      const boxH = 112;
      for (let col = 0; col < 2; col++) {
        const bx = padX + col * (boxW + 10);
        ctx.fillStyle = '#FF5917';
        ctx.fillRect(bx, cursorY, boxW, boxH);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, cursorY, boxW, boxH);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText(`COSTAS A3+ #0${col + 1}`, bx + 10, cursorY + 22);
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText('27 × 35 cm (300 DPI)', bx + 10, cursorY + 38);
        ctx.fillText('SIGNALS // SGL', bx + 10, cursorY + 98);
      }

      // Free lateral strip for Neck Labels!
      if (includeNeckLabel) {
        const nx = padX + 2 * (boxW + 10);
        for (let r = 0; r < 4; r++) {
          const ny = cursorY + r * 28;
          ctx.fillStyle = '#C7F831';
          ctx.fillRect(nx, ny, 26, 23);
          ctx.fillStyle = '#0C0C0E';
          ctx.font = 'bold 8px "JetBrains Mono", monospace';
          ctx.fillText('GOLA', nx + 2, ny + 14);
        }
      }
      cursorY += boxH + 10;
    }

    // Draw Front Chest Logos (5 columns)
    if (includeFrontLogo && cursorY < H - 40) {
      const fw = 64;
      const fh = 52;
      for (let c = 0; c < 5; c++) {
        const fx = padX + c * (fw + 9);
        ctx.fillStyle = '#2454FF';
        ctx.fillRect(fx, cursorY, fw, fh);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(fx, cursorY, fw, fh);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.fillText('PEITO', fx + 8, cursorY + 22);
        ctx.fillText('11×11cm', fx + 8, cursorY + 36);
      }
      cursorY += fh + 10;
    }

    // Draw bonus row of SGL Neck Labels in remaining gap
    if (includeNeckLabel && cursorY < H - 20) {
      for (let n = 0; n < 8; n++) {
        const gx = padX + n * 45;
        ctx.fillStyle = '#14B8A6';
        ctx.fillRect(gx, cursorY, 40, 24);
        ctx.fillStyle = '#0C0C0E';
        ctx.font = 'bold 8.5px "JetBrains Mono", monospace';
        ctx.fillText('SGL•M', gx + 5, cursorY + 15);
      }
    }
  }, [shirtQty, includeBackA3, includeFrontLogo, includeNeckLabel, metersNeeded]);

  const handlePushToSim = () => {
    onApplyPrintCostToSimulator(Number(unitPrintAndPressCost.toFixed(2)), shirtQty);
    setAppliedToast(true);
    setTimeout(() => setAppliedToast(false), 2600);
  };

  return (
    <section id="estudio" className="street-section">
      <div className="sec-head">
        <div>
          <div className="sec-kicker">
            <span className="sticker-tag sticker-tag--orange">MÓDULO 03 // INOVAÇÃO SGL</span>
            <span>PROTOTIPAGEM VISUAL &amp; APROVEITAMENTO DE FILME DTF</span>
          </div>
          <h2 className="sec-title">Estúdio Boxy Tee &amp; Calculadora de Metro DTF (57×100cm)</h2>
          <p className="sec-desc">
            Teste as artes e referências street direto na modelagem Heavyweight Boxy da SIGNALS e calcule quantos metros de DTF comprar na Rua Bresser sem desperdiçar um centímetro de filme.
          </p>
        </div>
      </div>

      <div className="studio-grid">
        {/* Left: Interactive Boxy Streetwear Tee Mockup & Moodboard Switcher */}
        <div className="street-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Shirt size={18} />
              <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>
                MOCKUP BOXY HEAVYWEIGHT (100% ALGODÃO)
              </strong>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['back', 'chest', 'neck'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`filter-chip ${viewMode === mode ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: '10.5px' }}
                >
                  {mode === 'back' ? 'Costas A3+' : mode === 'chest' ? 'Peito Logo' : 'Gola DTF'}
                </button>
              ))}
            </div>
          </div>

          <div className="tee-stage">
            <div className="color-swatches">
              {TEE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setTeeColor(c)}
                  className={`swatch-btn ${teeColor.id === c.id ? 'active' : ''}`}
                >
                  <span className="swatch-dot" style={{ backgroundColor: c.hex }} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>

            {/* Oversized Boxy Streetwear T-Shirt Vector Silhouette */}
            <div className="tee-svg-wrap">
              <svg
                viewBox="0 0 300 310"
                width="100%"
                height="100%"
                aria-label="Silhueta Camiseta Boxy Streetwear SIGNALS"
              >
                {/* Drop shadow */}
                <path
                  d="M84 28 L115 20 C135 32 165 32 185 20 L216 28 L282 78 L254 136 L222 120 L222 286 L78 286 L78 120 L46 136 L18 78 Z"
                  fill="#0C0C0E"
                  transform="translate(6, 6)"
                />
                {/* Boxy Heavyweight Tee Body */}
                <path
                  d="M84 28 L115 20 C135 32 165 32 185 20 L216 28 L282 78 L254 136 L222 120 L222 286 L78 286 L78 120 L46 136 L18 78 Z"
                  fill={teeColor.hex}
                  stroke="#0C0C0E"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                {/* Thick 2.8cm Ribbed Collar */}
                <path
                  d="M112 21 C135 38 165 38 188 21 C182 44 118 44 112 21 Z"
                  fill={teeColor.hex}
                  stroke="#0C0C0E"
                  strokeWidth="4"
                />
                {/* Dropped Shoulder Seam Lines */}
                <line x1="84" y1="28" x2="78" y2="120" stroke={teeColor.stroke} strokeWidth="2" strokeDasharray="4 3" />
                <line x1="216" y1="28" x2="222" y2="120" stroke={teeColor.stroke} strokeWidth="2" strokeDasharray="4 3" />
              </svg>

              {/* Graphic Print Placement Overlay */}
              {viewMode !== 'neck' ? (
                <div
                  className={`tee-print-overlay ${
                    viewMode === 'back' ? 'tee-print-overlay--back' : 'tee-print-overlay--chest'
                  }`}
                >
                  <img src={selectedArt.src} alt={selectedArt.title} />
                </div>
              ) : (
                <div
                  className="tee-print-overlay tee-print-overlay--neck"
                  style={{
                    background: 'rgba(12,12,14,0.85)',
                    border: '1.5px solid #C7F831',
                    color: '#C7F831',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '7.5px',
                    fontWeight: 800,
                    textAlign: 'center',
                    lineHeight: 1.1,
                    padding: '2px',
                  }}
                >
                  SGL • LARGE
                  <br />
                  100% ALGODÃO
                </div>
              )}
            </div>

            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
              <div>
                <span className="sticker-tag sticker-tag--dark" style={{ marginRight: '6px' }}>
                  {selectedArt.tag}
                </span>
                <strong>{selectedArt.title}</strong>
              </div>
              <span className="mono" style={{ fontSize: '11px', color: 'var(--street-muted)' }}>
                {selectedArt.placement}
              </span>
            </div>

            {/* Artwork & Street Reference Selector */}
            <div className="art-thumbs-strip no-print">
              {STUDIO_ARTWORKS.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedArt(art)}
                  className={`art-thumb-btn ${selectedArt.id === art.id ? 'active' : ''}`}
                  title={art.title}
                >
                  <img src={art.src} alt={art.title} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Real-Time 57x100cm DTF Gang-Sheet Calculator */}
        <div className="street-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Sliders size={18} />
              <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>
                CALCULADORA DE ENCAIXE DTF (BOCA 57CM)
              </strong>
            </div>
            <span className="sticker-tag sticker-tag--lime">
              APROVEITAMENTO: {filmUtilizationPct}%
            </span>
          </div>

          <div className="dtf-canvas-wrap">
            <canvas ref={canvasRef} aria-label="Diagrama visual da folha de 1 metro de DTF" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '14px' }}>
            <div>
              <label htmlFor="dtf-qty" className="mono" style={{ fontSize: '11px', fontWeight: 800, display: 'block', marginBottom: '4px' }}>
                QTD. CAMISETAS DO LOTE
              </label>
              <input
                id="dtf-qty"
                type="number"
                min={4}
                max={150}
                value={shirtQty}
                onChange={(e) => setShirtQty(Math.max(1, parseInt(e.target.value || '1', 10)))}
                className="street-input mono"
              />
            </div>
            <div>
              <label htmlFor="dtf-meter-price" className="mono" style={{ fontSize: '11px', fontWeight: 800, display: 'block', marginBottom: '4px' }}>
                PREÇO METRO DTF (R$)
              </label>
              <input
                id="dtf-meter-price"
                type="number"
                step={0.5}
                min={25}
                max={120}
                value={meterPrice}
                onChange={(e) => setMeterPrice(Math.max(1, parseFloat(e.target.value || '49.99')))}
                className="street-input mono"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
            <label className="filter-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={includeBackA3}
                onChange={(e) => setIncludeBackA3(e.target.checked)}
              />
              <span>Costas A3+ (27×35cm)</span>
            </label>
            <label className="filter-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={includeFrontLogo}
                onChange={(e) => setIncludeFrontLogo(e.target.checked)}
              />
              <span>Logo Peito (11×11cm)</span>
            </label>
            <label className="filter-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={includeNeckLabel}
                onChange={(e) => setIncludeNeckLabel(e.target.checked)}
              />
              <span>Etiqueta Gola SGL (5×4cm)</span>
            </label>
          </div>

          <div style={{ marginTop: '12px' }}>
            <label htmlFor="dtf-press-fee" className="mono" style={{ fontSize: '11px', fontWeight: 800 }}>
              TAXA DE PRENSA TÉRMICA POR BATIDA: R$ {pressFeePerHit.toFixed(2).replace('.', ',')} (use R$ 0 se prensar próprio)
            </label>
            <input
              id="dtf-press-fee"
              type="range"
              min={0}
              max={8}
              step={0.5}
              value={pressFeePerHit}
              onChange={(e) => setPressFeePerHit(parseFloat(e.target.value))}
              className="street-range"
              style={{ marginTop: '6px' }}
            />
          </div>

          <div
            style={{
              marginTop: '14px',
              background: 'var(--street-dark)',
              color: '#FFF',
              borderRadius: '8px',
              padding: '13px 14px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                FILME: {metersNeeded.toFixed(1)}m ({totalLinearCm}cm lineares) + PRENSA
              </div>
              <div className="mono" style={{ fontSize: '20px', fontWeight: 800, color: '#C7F831' }}>
                R$ {unitPrintAndPressCost.toFixed(2).replace('.', ',')} / camiseta
              </div>
            </div>

            <button
              type="button"
              onClick={handlePushToSim}
              className="btn-street btn-street--orange no-print"
            >
              <CheckCircle2 size={15} />
              <span>{appliedToast ? 'Enviado ao Simulador!' : 'Usar no Simulador →'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
