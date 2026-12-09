import React from 'react';
import { ArrowDownRight, Layers, MapPin, Sparkles } from 'lucide-react';

interface HeroArtboardProps {
  totalInvestment: number;
  activeQty: number;
  unitCost: number;
  totalSuppliers: number;
}

export const HeroArtboard: React.FC<HeroArtboardProps> = ({
  totalInvestment,
  activeQty,
  unitCost,
  totalSuppliers,
}) => {
  const fmtBRL = (n: number) =>
    n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <section id="resumo" className="street-section" style={{ marginTop: '22px' }}>
      <div className="reg-artboard">
        {/* 4 Corner Print Registration Crosshairs (+) inspired by @toby_psd */}
        <span className="reg-cross reg-cross--tl" />
        <span className="reg-cross reg-cross--tr" />
        <span className="reg-cross reg-cross--bl" />
        <span className="reg-cross reg-cross--br" />

        <div className="hero-doc-strip">
          <span>ARTBOARD // SGL-DROP01-OPS // MASCOT: BAGMAN 048</span>
          <span>QG: GRAJAÚ (ZONA SUL SP) → EIXO BRÁS / BOM RETIRO / CENTRO</span>
        </div>

        <div className="hero-grid">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span className="sticker-tag sticker-tag--orange">100% FOCO EM CAMISETAS</span>
              <span className="sticker-tag sticker-tag--cobalt">BAIXO INVESTIMENTO INICIAL</span>
              <span className="sticker-tag sticker-tag--dark">30.1 PENTEADO &amp; HEAVYWEIGHT</span>
            </div>

            <h1 className="hero-h1">
              SIGNALS <span className="hero-highlight">SGL</span> — CENTRAL STREET DE PRODUÇÃO &amp; SUPPLY CHAIN
            </h1>

            <p className="hero-lead">
              Dossiê tático e ferramental interativo para tirar o <strong>Drop 01 de camisetas da SIGNALS</strong> do papel saindo do <strong>Grajaú (048)</strong> sem queimar caixa. Mapeamento real de atacadistas sem pedido mínimo abusivo, bureaus de DTF a <strong>R$ 49,99/m</strong>, gráficas de hang tags 300g na Zona Sul, Zip Lock fosco e logística com até 50% de desconto.
            </p>

            <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <a href="#fornecedores" className="btn-street btn-street--dark">
                <MapPin size={15} />
                <span>Explorar {totalSuppliers} Fornecedores SP</span>
              </a>
              <a href="#estudio" className="btn-street btn-street--cobalt">
                <Sparkles size={15} />
                <span>Estúdio Mockup &amp; Folha DTF</span>
              </a>
              <a href="#simulador" className="btn-street btn-street--lime">
                <Layers size={15} />
                <span>Simular Lote ({fmtBRL(totalInvestment)})</span>
                <ArrowDownRight size={15} />
              </a>
            </div>

            {/* Tyvek Garment Care-Tag KPIs */}
            <div className="tyvek-kpi-grid">
              <div className="tyvek-kpi tyvek-kpi--orange">
                <div className="tyvek-label">Lote Ativo ({activeQty} un.)</div>
                <div className="tyvek-val">{fmtBRL(totalInvestment)}</div>
                <div className="tyvek-sub">Custo: {fmtBRL(unitCost)}/peça</div>
              </div>

              <div className="tyvek-kpi tyvek-kpi--cobalt">
                <div className="tyvek-label">MOQ Mín. Blanks</div>
                <div className="tyvek-val">4 a 6 pçs</div>
                <div className="tyvek-sub">Sem exigir CNPJ</div>
              </div>

              <div className="tyvek-kpi tyvek-kpi--teal">
                <div className="tyvek-label">DTF Têxtil Brás</div>
                <div className="tyvek-val">R$ 49,99/m</div>
                <div className="tyvek-sub">6–12 artes + etiquetas gola</div>
              </div>

              <div className="tyvek-kpi tyvek-kpi--lime">
                <div className="tyvek-label">Rede Verificada</div>
                <div className="tyvek-val">{totalSuppliers} Locais</div>
                <div className="tyvek-sub">5 pilares • ZS &amp; Centro</div>
              </div>
            </div>
          </div>

          {/* Custom Original Street Art Showcase */}
          <div className="hero-visual-stack">
            <div className="mascot-frame">
              <div className="mascot-caption-top">
                <span>SGL // VISUAL IDENTITY</span>
                <span>048 GRAJAÚ → LINHA 9</span>
              </div>
              <div className="mascot-img-grid">
                <div className="mascot-img-cell">
                  <img
                    src="./art/sgl-bagman.jpg"
                    alt="Mascote SGL Bagman carregando mala de camisetas lisas e lata de spray"
                  />
                  <span className="img-corner-label">MASCOT // BAGMAN</span>
                </div>
                <div className="mascot-img-cell">
                  <img
                    src="./art/sgl-drop01-print.jpg"
                    alt="Arte autoral SIGNALS 048 Grajaú Beatmaker com MPC"
                  />
                  <span className="img-corner-label">PRINT // 048 GRAJAÚ</span>
                </div>
              </div>
            </div>

            <div className="mascot-frame" style={{ aspectRatio: '16 / 6.6' }}>
              <img
                src="./art/sgl-subway.jpg"
                alt="Trem urbano Linha 9 Esmeralda com throw-up laranja SGL"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <span className="img-corner-label">ROTA EXPRESSA // TREM SGL GRAJAÚ → BRÁS</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
