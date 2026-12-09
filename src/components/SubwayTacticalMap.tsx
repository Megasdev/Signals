import React, { useState } from 'react';
import { Train, Navigation, Zap, Scissors } from 'lucide-react';
import { TRANSIT_STATIONS } from '../data/sglData';
import type { RegionGroup } from '../types/sgl';

interface SubwayTacticalMapProps {
  onFilterByRoute: (region: RegionGroup, keyword?: string) => void;
}

export const SubwayTacticalMap: React.FC<SubwayTacticalMapProps> = ({ onFilterByRoute }) => {
  const [selectedStationId, setSelectedStationId] = useState<string>('st-bras');

  const activeStation =
    TRANSIT_STATIONS.find((st) => st.id === selectedStationId) || TRANSIT_STATIONS[0];

  return (
    <section id="rotas" className="street-section">
      <div className="sec-head">
        <div>
          <div className="sec-kicker">
            <span className="sticker-tag sticker-tag--teal">MÓDULO 02</span>
            <span>LOGÍSTICA URBANA // TRILHOS DE SÃO PAULO</span>
          </div>
          <h2 className="sec-title">Mapa Tático: Grajaú (L9) → Zona Sul vs. Polos Atacadistas</h2>
          <p className="sec-desc">
            Clique nas estações da rota ferroviária para inspecionar o que resolver perto do QG na Zona Sul e quando descer na Rua Bresser (Brás) ou Bom Retiro para esmagar o custo unitário.
          </p>
        </div>
      </div>

      {/* Interactive Subway Line Board */}
      <div className="subway-board">
        <div className="subway-top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Train size={20} color="#C7F831" />
            <span className="mono" style={{ fontWeight: 800, fontSize: '13px' }}>
              CORREDOR TÊXTIL SGL: LINHA 9-ESMERALDA × LINHA 1-AZUL × LINHA 3-VERMELHA
            </span>
          </div>
          <span className="sticker-tag sticker-tag--lime">CLIQUE EM UMA ESTAÇÃO</span>
        </div>

        <div className="subway-rail-scroll">
          <div className="subway-rail" role="tablist" aria-label="Estações da rota SGL">
            {TRANSIT_STATIONS.map((st) => {
              const isSelected = st.id === activeStation.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedStationId(st.id)}
                  className={`subway-node ${isSelected ? 'active' : ''}`}
                >
                  <span
                    className="st-line-chip"
                    style={{ backgroundColor: st.lineColor }}
                  >
                    {st.code}
                  </span>
                  <div className="st-name">{st.name}</div>
                  <div className="st-time">⏱ {st.timeFromGrajau}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="station-detail-panel">
          <div style={{ maxWidth: '780px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
              <span
                className="sticker-tag"
                style={{ backgroundColor: activeStation.lineColor, color: '#FFF', borderColor: '#FFF' }}
              >
                {activeStation.line}
              </span>
              <span className="mono" style={{ fontSize: '12px', color: '#A1A1AA' }}>
                Distância do Grajaú: <strong style={{ color: '#FFF' }}>{activeStation.distanceKm}</strong>
              </span>
            </div>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontFamily: 'var(--font-syne)', fontWeight: 800 }}>
              {activeStation.missionTitle}
            </h3>
            <p style={{ margin: '0 0 10px 0', fontSize: '13.5px', color: '#D4D4D8' }}>
              {activeStation.missionSummary}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {activeStation.pillarsHere.map((p) => (
                <span
                  key={p}
                  className="mono"
                  style={{
                    fontSize: '10.5px',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: '#272730',
                    color: '#C7F831',
                  }}
                >
                  + {p}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn-street btn-street--orange no-print"
            onClick={() =>
              onFilterByRoute(activeStation.regionFilter, activeStation.searchKeyword)
            }
          >
            <Navigation size={14} />
            <span>Ver Lojas Desta Parada</span>
          </button>
        </div>
      </div>

      {/* 3 Strategic Playbooks */}
      <div className="routes-trio">
        <article className="street-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span className="sticker-tag sticker-tag--orange">PLAYBOOK A • LOTE DROP 01</span>
            <span className="mono" style={{ fontSize: '11.5px', fontWeight: 700 }}>~58 min trem</span>
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 800 }}>
            Ataque "1 Manhã na Rua Bresser" (Brás)
          </h3>
          <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--street-muted)' }}>
            <strong>Quando ir:</strong> Lote de 12 a 40+ camisetas. Derruba o custo unitário em até 32% resolvendo tudo num raio de 600 metros a pé.
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <li><strong>08h30 Blanks:</strong> Índice Malhas (nº 599, mín. 6 pçs), T. Gushi (nº 768) e Oversized na El Elyon (nº 815).</li>
            <li><strong>10h00 Prensa DTF:</strong> Ponto da Estampa (nº 754) — 1m de DTF (R$ 49,99) já prensado nas peças + etiquetas de gola.</li>
            <li><strong>11h30 Zip Fosco:</strong> SS Embalagens (R. Rodrigues dos Santos, 214) p/ Zip Lock 30×40 + envelopes.</li>
          </ul>
          <div className="no-print" style={{ marginTop: '14px' }}>
            <button
              type="button"
              className="btn-street btn-street--dark"
              style={{ width: '100%' }}
              onClick={() => onFilterByRoute('bras_centro', '')}
            >
              Filtrar Polo Brás / Centro →
            </button>
          </div>
        </article>

        <article className="street-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span className="sticker-tag sticker-tag--teal">PLAYBOOK B • ZONA SUL</span>
            <span className="mono" style={{ fontSize: '11.5px', fontWeight: 700 }}>1,7 a 10,7 km</span>
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 800 }}>
            Operação Curta: Grajaú + Jurubatuba + Sto. Amaro
          </h3>
          <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--street-muted)' }}>
            <strong>Quando ficar na ZS:</strong> Protótipos de 1–3 peças, Hang Tags 300g, reposição urgente de plástico e postagem diária de vendas.
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <li><strong>Amostra Local:</strong> Blank unitário no Império (Sto. Amaro) + prensa rápida na HK (Cocaia) ou AER (Grajaú).</li>
            <li><strong>Tags &amp; Plástico:</strong> Tag-iD ou PlayGráfica (Sto. Amaro) + SAMPLASTIC (Jurubatuba, 14 min de trem).</li>
            <li><strong>Silk &amp; Despacho:</strong> Escala 30+ peças no Silk Kato / JS + envio AGF Belmira Marin ou Jadlog Socorro.</li>
          </ul>
          <div className="no-print" style={{ marginTop: '14px' }}>
            <button
              type="button"
              className="btn-street btn-street--white"
              style={{ width: '100%' }}
              onClick={() => onFilterByRoute('zona_sul', '')}
            >
              Filtrar Lojas da Zona Sul →
            </button>
          </div>
        </article>

        <article className="street-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span className="sticker-tag sticker-tag--cobalt">PLAYBOOK C • REPOSIÇÃO</span>
            <span className="mono" style={{ fontSize: '11.5px', fontWeight: 700 }}>Zero Viagem</span>
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 800 }}>
            Modo Remoto: WhatsApp + Motoboy Lalamove
          </h3>
          <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--street-muted)' }}>
            <strong>Quando usar:</strong> A partir do 2º lote (malha já aprovada em mãos) ou compra digital de tags + stickers promocionais.
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <li><strong>Blanks &amp; Printi:</strong> Lima Gonçalves online (mín. R$ 100) + combo 100 Tags + 250 Stickers SGL na Printi.</li>
            <li><strong>Corrida Única:</strong> Pague via Pix na Índice Malhas + SS Embalagens e mande 1 Lalamove buscar (~R$ 45–60 até o Grajaú).</li>
            <li><strong>Etiqueta Frete:</strong> Melhor Envio com CPF (30%–50% OFF nos Correios/Jadlog).</li>
          </ul>
          <div className="no-print" style={{ marginTop: '14px' }}>
            <button
              type="button"
              className="btn-street btn-street--white"
              style={{ width: '100%' }}
              onClick={() => onFilterByRoute('online_sp', '')}
            >
              Filtrar Online / Retirada SP →
            </button>
          </div>
        </article>
      </div>

      {/* Neck Label DTF Street Hack */}
      <div className="neck-hack-card">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Scissors size={16} color="#C7F831" />
            <span className="mono" style={{ fontSize: '11px', fontWeight: 800, color: '#C7F831' }}>
              HACK DE RUA SGL // ETIQUETA INTERNA DE GOLA SEM MILHEIRO
            </span>
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: 800 }}>
            Acabamento de marca gringa na nuca gastando R$ 0,00 extras em etiqueta bordada
          </h3>
          <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.5, color: '#E0E7FF', maxWidth: '840px' }}>
            Fábricas de etiquetas tecidas pedem 1.000 unidades (~R$ 480). No Drop 01, monte sua <strong>Etiqueta Interna SGL (5×4cm)</strong> com Logo + Tamanho (P/M/G/GG) + <em>"100% Algodão 30.1 Penteado • Produzido em SP"</em> e preencha todas as brechas laterais da sua folha de 1 metro de DTF (R$ 49,99). Prensada direto no avesso da gola: zero coceira na nuca e identidade 100% autoral.
          </p>
        </div>
        <a href="#estudio" className="btn-street btn-street--lime no-print">
          <Zap size={15} />
          <span>Testar na Folha DTF</span>
        </a>
      </div>
    </section>
  );
};
