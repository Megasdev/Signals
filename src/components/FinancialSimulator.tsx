import React, { useState } from 'react';
import { Save, Trash2, RotateCcw, TrendingUp } from 'lucide-react';
import { SIM_PRESETS } from '../data/sglData';
import type { SavedSimulation, SimulatorParams } from '../types/sgl';

interface FinancialSimulatorProps {
  params: SimulatorParams;
  savedSimulations: SavedSimulation[];
  onChangeParams: (next: SimulatorParams) => void;
  onSaveSnapshot: (label: string) => void;
  onDeleteSnapshot: (id: number) => void;
}

const FIELDS: Array<{
  key: keyof SimulatorParams;
  title: string;
  hint: string;
  prefix?: string;
  suffix?: string;
  min: number;
  max: number;
  step: number;
}> = [
  {
    key: 'qty',
    title: '1. Quantidade de Camisetas do Lote',
    hint: 'Grade sugerida p/ 20 pçs: 3 P • 7 M • 7 G • 3 GG',
    suffix: 'un.',
    min: 4,
    max: 120,
    step: 1,
  },
  {
    key: 'blank',
    title: '2. Custo da Peça Lisa (Blank)',
    hint: 'SP: R$ 22 (básica) • R$ 31,90 (30.1 penteada) • R$ 38,90 (oversized/heavy)',
    prefix: 'R$',
    min: 14,
    max: 65,
    step: 0.1,
  },
  {
    key: 'print',
    title: '3. Estampa + Etiqueta de Gola (por peça)',
    hint: 'DTF metro diluído + prensa: R$ 7,50 (1 lado) a R$ 13,50 (frente+costas+gola)',
    prefix: 'R$',
    min: 2,
    max: 32,
    step: 0.1,
  },
  {
    key: 'tag',
    title: '4. Hang Tag 300g + Lacre Cordão (por peça)',
    hint: 'Tag Couché 300g/Kraft (~R$ 0,50) + cordão trava preta (~R$ 0,25)',
    prefix: 'R$',
    min: 0,
    max: 5,
    step: 0.05,
  },
  {
    key: 'pack',
    title: '5. Embalagem: Zip Fosco + Envelope (por peça)',
    hint: 'PP + envelope (~R$ 0,95) ou Zip Lock Fosco 30×40 + envelope (~R$ 2,35)',
    prefix: 'R$',
    min: 0.25,
    max: 8,
    step: 0.05,
  },
  {
    key: 'freight',
    title: '6. Frete / Deslocamento Total do Lote',
    hint: 'Trem Linha 9/3 ida e volta (~R$ 15) ou coleta Lalamove Brás→Grajaú (~R$ 45–60)',
    prefix: 'R$',
    min: 0,
    max: 200,
    step: 1,
  },
  {
    key: 'price',
    title: '7. Preço de Venda Sugerido SGL',
    hint: 'Posicionamento marcas independentes SP: R$ 109,90 a R$ 159,90',
    prefix: 'R$',
    min: 59.9,
    max: 249.9,
    step: 0.1,
  },
];

export const FinancialSimulator: React.FC<FinancialSimulatorProps> = ({
  params,
  savedSimulations,
  onChangeParams,
  onSaveSnapshot,
  onDeleteSnapshot,
}) => {
  const [snapLabel, setSnapLabel] = useState<string>('Drop 01 • 30.1 Penteada');

  const fmt = (n: number) =>
    n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const safeQty = Math.max(1, Math.round(params.qty));
  const freightPerUnit = params.freight / safeQty;
  const variableCost = params.blank + params.print + params.tag + params.pack;
  const unitCost = variableCost + freightPerUnit;
  const totalInvest = unitCost * safeQty;
  const grossRevenue = params.price * safeQty;
  const unitProfit = params.price - unitCost;
  const totalProfit = grossRevenue - totalInvest;
  const marginPct = params.price > 0 ? (unitProfit / params.price) * 100 : 0;
  const markup = unitCost > 0 ? params.price / unitCost : 0;
  const breakEvenUnits =
    params.price > 0 ? Math.ceil(totalInvest / params.price) : 0;

  // SVG Break-Even Chart Coordinates (320 x 110)
  const chartW = 320;
  const chartH = 104;
  const maxY = Math.max(grossRevenue, totalInvest, 1) * 1.08;
  const yRevEnd = chartH - (grossRevenue / maxY) * (chartH - 18) - 8;
  const yCostLine = chartH - (totalInvest / maxY) * (chartH - 18) - 8;
  const beRatio = Math.min(1.1, Math.max(0, breakEvenUnits / safeQty));
  const beX = 14 + beRatio * (chartW - 28);

  const handleFieldChange = (key: keyof SimulatorParams, raw: string) => {
    const num = parseFloat(raw);
    if (!Number.isFinite(num) || num < 0) return;
    onChangeParams({
      ...params,
      [key]: key === 'qty' ? Math.max(1, Math.round(num)) : num,
    });
  };

  return (
    <section id="simulador" className="street-section">
      <div className="sec-head">
        <div>
          <div className="sec-kicker">
            <span className="sticker-tag sticker-tag--orange">MÓDULO 06</span>
            <span>ENGENHARIA FINANCEIRA // DROP 01 SGL</span>
          </div>
          <h2 className="sec-title">Simulador Financeiro &amp; Curva de Payback</h2>
          <p className="sec-desc">
            Calibre tiragem, malha, DTF, tag, embalagem e preço de venda em tempo real. Compare cenários salvos direto no banco SQLite + cache local.
          </p>
        </div>
      </div>

      {/* Scenario Presets */}
      <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
        <button
          type="button"
          onClick={() => {
            onChangeParams(SIM_PRESETS.piloto);
            setSnapLabel('Piloto Enxuto 12 un.');
          }}
          className="btn-street btn-street--white"
        >
          Cenário Piloto (12 un.)
        </button>
        <button
          type="button"
          onClick={() => {
            onChangeParams(SIM_PRESETS.padrao);
            setSnapLabel('Drop 01 Padrão 20 un.');
          }}
          className="btn-street btn-street--lime"
        >
          Drop 01 Padrão 30.1 Penteada (20 un.)
        </button>
        <button
          type="button"
          onClick={() => {
            onChangeParams(SIM_PRESETS.heavy);
            setSnapLabel('Drop 01 Heavyweight 30 un.');
          }}
          className="btn-street btn-street--cobalt"
        >
          Heavyweight Boxy 220g (30 un.)
        </button>
        <button
          type="button"
          onClick={() => onChangeParams(SIM_PRESETS.padrao)}
          className="btn-street btn-street--dark"
          style={{ marginLeft: 'auto' }}
        >
          <RotateCcw size={13} />
          <span>Reset</span>
        </button>
      </div>

      <div className="sim-grid">
        {/* Sliders & Numeric Inputs */}
        <div className="street-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {FIELDS.map((f) => {
            const val = params[f.key];
            return (
              <div
                key={f.key}
                style={{ paddingBottom: '13px', borderBottom: '1.5px solid #E5E3D8' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '7px',
                  }}
                >
                  <label htmlFor={`sim-in-${f.key}`} style={{ fontSize: '13.5px', fontWeight: 700 }}>
                    {f.title}
                    <span
                      style={{
                        display: 'block',
                        fontSize: '11.5px',
                        fontWeight: 500,
                        color: 'var(--street-muted)',
                      }}
                    >
                      {f.hint}
                    </span>
                  </label>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: 'var(--street-paper)',
                      border: '2px solid #0C0C0E',
                      borderRadius: '6px',
                      padding: '4px 8px',
                      flexShrink: 0,
                    }}
                  >
                    {f.prefix && (
                      <span className="mono" style={{ fontSize: '11px', fontWeight: 800 }}>
                        {f.prefix}
                      </span>
                    )}
                    <input
                      id={`sim-in-${f.key}`}
                      type="number"
                      step={f.step}
                      min={0}
                      value={
                        f.key === 'qty' || f.key === 'freight'
                          ? Math.round(val)
                          : Number(val.toFixed(2))
                      }
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      className="mono"
                      style={{
                        width: '66px',
                        border: 'none',
                        background: 'transparent',
                        fontWeight: 800,
                        fontSize: '13px',
                        textAlign: 'right',
                        outline: 'none',
                      }}
                    />
                    {f.suffix && (
                      <span className="mono" style={{ fontSize: '11px', fontWeight: 800 }}>
                        {f.suffix}
                      </span>
                    )}
                  </div>
                </div>

                <input
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={val}
                  onChange={(e) => handleFieldChange(f.key, e.target.value)}
                  className="street-range no-print"
                  aria-label={f.title}
                />
              </div>
            );
          })}
        </div>

        {/* Right HUD: KPIs + Break-Even SVG Graph + SQLite Scenario Saver */}
        <div className="sim-hud">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #2A2A34', paddingBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <TrendingUp size={17} color="#C7F831" />
              <span className="mono" style={{ fontSize: '12px', fontWeight: 800, color: '#C7F831' }}>
                PAINEL FINANCEIRO // {safeQty} CAMISETAS
              </span>
            </div>
            <span className="sticker-tag sticker-tag--orange">
              MARKUP {markup.toFixed(2).replace('.', ',')}×
            </span>
          </div>

          <div className="sim-kpi-boxes">
            <div className="sim-kpi-cell">
              <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                CUSTO UNITÁRIO TOTAL
              </div>
              <div id="sim-out-unit" className="mono" style={{ fontSize: '21px', fontWeight: 800, marginTop: '3px' }}>
                {fmt(unitCost)}
              </div>
              <div className="mono" style={{ fontSize: '10px', color: '#9CA3AF' }}>
                Frete diluído: {fmt(freightPerUnit)}/pç
              </div>
            </div>

            <div className="sim-kpi-cell">
              <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                INVESTIMENTO DO LOTE
              </div>
              <div id="sim-out-invest" className="mono" style={{ fontSize: '21px', fontWeight: 800, marginTop: '3px' }}>
                {fmt(totalInvest)}
              </div>
              <div className="mono" style={{ fontSize: '10px', color: '#9CA3AF' }}>
                Capital inicial exigido
              </div>
            </div>

            <div className="sim-kpi-cell">
              <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                LUCRO LÍQUIDO / PEÇA
              </div>
              <div
                id="sim-out-unit-profit"
                className="mono"
                style={{
                  fontSize: '21px',
                  fontWeight: 800,
                  marginTop: '3px',
                  color: unitProfit >= 0 ? '#C7F831' : '#F87171',
                }}
              >
                {fmt(unitProfit)}
              </div>
              <div className="mono" style={{ fontSize: '10px', color: '#9CA3AF' }}>
                Caixa livre por venda
              </div>
            </div>

            <div className="sim-kpi-cell">
              <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                MARGEM BRUTA (%)
              </div>
              <div id="sim-out-margin" className="mono" style={{ fontSize: '21px', fontWeight: 800, marginTop: '3px' }}>
                {marginPct.toFixed(1).replace('.', ',')}%
              </div>
              <div className="mono" style={{ fontSize: '10px', color: '#9CA3AF' }}>
                {marginPct >= 55 ? 'Saudável p/ Drop 02' : 'Atenção à margem'}
              </div>
            </div>

            <div className="sim-kpi-cell sim-kpi-cell--wide">
              <div>
                <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                  FATURAMENTO BRUTO (100%)
                </div>
                <div id="sim-out-rev" className="mono" style={{ fontSize: '20px', fontWeight: 800 }}>
                  {fmt(grossRevenue)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                  LUCRO LÍQUIDO DO LOTE
                </div>
                <div
                  id="sim-out-profit"
                  className="mono"
                  style={{
                    fontSize: '20px',
                    fontWeight: 800,
                    color: totalProfit >= 0 ? '#4ADE80' : '#F87171',
                  }}
                >
                  {fmt(totalProfit)}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive SVG Break-Even & Revenue Trajectory Chart */}
          <div
            style={{
              background: '#14141A',
              border: '1.5px solid #2E2E38',
              borderRadius: '8px',
              padding: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span className="mono" style={{ fontSize: '11px', color: '#D4D4D8', fontWeight: 700 }}>
                PONTO DE EQUILÍBRIO (PAYBACK):
              </span>
              <span id="sim-out-be" className="mono" style={{ fontSize: '14px', fontWeight: 800, color: '#FF5917' }}>
                {breakEvenUnits <= safeQty && params.price > 0
                  ? `${breakEvenUnits} ${breakEvenUnits === 1 ? 'unidade' : 'unidades'}`
                  : 'Acima do lote'}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              width="100%"
              height="104"
              aria-label="Gráfico de Faturamento vs Investimento Fixo do Lote"
            >
              {/* Fixed Batch Investment Line */}
              <line
                x1="14"
                y1={yCostLine}
                x2={chartW - 14}
                y2={yCostLine}
                stroke="#FF5917"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              {/* Revenue Line from 0 to Gross Revenue */}
              <line
                x1="14"
                y1={chartH - 8}
                x2={chartW - 14}
                y2={yRevEnd}
                stroke="#C7F831"
                strokeWidth="3"
              />
              {/* Break-even intersection marker */}
              {breakEvenUnits <= safeQty && params.price > 0 && (
                <>
                  <circle cx={beX} cy={yCostLine} r="5.5" fill="#FF5917" stroke="#FFF" strokeWidth="2" />
                  <text
                    x={Math.min(chartW - 88, Math.max(16, beX - 24))}
                    y={Math.max(14, yCostLine - 9)}
                    fill="#FFFFFF"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="bold"
                  >
                    PAYBACK: {breakEvenUnits} UN.
                  </text>
                </>
              )}
              <text x="14" y={chartH - 1} fill="#9CA3AF" fontSize="8.5" fontFamily="JetBrains Mono">
                0 un.
              </text>
              <text x={chartW - 48} y={chartH - 1} fill="#C7F831" fontSize="8.5" fontFamily="JetBrains Mono">
                {safeQty} un.
              </text>
            </svg>

            <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#A1A1AA' }}>
              {breakEvenUnits <= safeQty && params.price > 0
                ? `Vendendo ${breakEvenUnits} de ${safeQty} camisetas (${Math.round(
                    (breakEvenUnits / safeQty) * 100
                  )}% do lote), o Drop 01 está 100% pago. As ${
                    safeQty - breakEvenUnits
                  } peças seguintes financiam o Drop 02.`
                : 'Preço de venda abaixo do custo unitário — ajuste o ticket.'}
            </p>
          </div>

          {/* Save Snapshot to Python/SQLite */}
          <div className="no-print" style={{ borderTop: '1.5px solid #2A2A34', paddingTop: '12px' }}>
            <div className="mono" style={{ fontSize: '10.5px', fontWeight: 800, color: '#A1A1AA', marginBottom: '6px' }}>
              SALVAR CENÁRIO COMPARATIVO (BANCO SQLITE)
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={snapLabel}
                onChange={(e) => setSnapLabel(e.target.value)}
                placeholder="Nome do cenário..."
                className="street-input"
                style={{ height: '36px', fontSize: '12px' }}
              />
              <button
                type="button"
                onClick={() => onSaveSnapshot(snapLabel)}
                className="btn-street btn-street--lime"
                style={{ height: '36px', padding: '0 12px' }}
              >
                <Save size={14} />
                <span>Salvar</span>
              </button>
            </div>

            {savedSimulations.length > 0 && (
              <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {savedSimulations.map((sim) => (
                  <div
                    key={sim.id}
                    style={{
                      background: '#191921',
                      border: '1px solid #32323E',
                      borderRadius: '6px',
                      padding: '7px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      fontSize: '11.5px',
                    }}
                  >
                    <div>
                      <strong style={{ color: '#FFF' }}>{sim.label}</strong>
                      <div className="mono" style={{ fontSize: '10.5px', color: '#A1A1AA' }}>
                        {sim.qty} un. • Invest: {fmt(sim.total_invest)} • Un: {fmt(sim.unit_cost)} • Margem: {sim.margin_pct.toFixed(0)}%
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSnapshot(sim.id)}
                      aria-label="Excluir cenário salvo"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#F87171',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
