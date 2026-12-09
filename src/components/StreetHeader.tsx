import React from 'react';
import { Printer, Star, CheckSquare, Database } from 'lucide-react';

interface StreetHeaderProps {
  activeSection: string;
  favCount: number;
  checklistDone: number;
  checklistTotal: number;
  apiOnline: boolean;
  engineLabel: string;
  onJumpFavs: () => void;
}

const NAV_ITEMS = [
  { id: 'resumo', label: '01. QG SGL' },
  { id: 'rotas', label: '02. Mapa Linha 9/3' },
  { id: 'estudio', label: '03. Estúdio Tee & DTF' },
  { id: 'fornecedores', label: '04. Fornecedores (34)' },
  { id: 'comparativos', label: '05. Zine Técnico' },
  { id: 'simulador', label: '06. Simulador Drop 01' },
  { id: 'checklist', label: '07. Missões' },
];

export const StreetHeader: React.FC<StreetHeaderProps> = ({
  activeSection,
  favCount,
  checklistDone,
  checklistTotal,
  apiOnline,
  engineLabel,
  onJumpFavs,
}) => {
  const tickerText =
    'SIGNALS (SGL) ★ DROP 01 SUPPLY CHAIN ★ 100% EXCLUSIVO CAMISETAS (30.1 PENTEADO & HEAVYWEIGHT 220G) ★ BASE 048 GRAJAÚ → ZONA SUL → LINHA 9/3 BRÁS ★ DTF R$ 49,99/METRO + ETIQUETA GOLA CUSTO ZERO ★ ';

  return (
    <>
      <div className="street-ticker no-print" aria-hidden="true">
        <div className="street-ticker-track">
          <span>{tickerText}</span>
          <span>{tickerText}</span>
        </div>
      </div>

      <header className="street-navbar no-print">
        <div className="sgl-container">
          <div className="navbar-inner">
            <a href="#resumo" className="brand-badge">
              <div className="sgl-throwup-logo">SGL</div>
              <div className="brand-meta">
                <div className="brand-title">SIGNALS</div>
                <div className="brand-subtitle">048 GRAJAÚ • DROP 01</div>
              </div>
            </a>

            <div className="nav-hud-right">
              <div
                className="engine-badge"
                title={`Stack ativa: TypeScript + React + ${engineLabel}`}
              >
                <span className={`status-dot ${apiOnline ? '' : 'status-dot--offline'}`} />
                <Database size={12} />
                <span>{apiOnline ? 'PY+SQLITE ON' : 'LOCAL CACHE'}</span>
              </div>

              <button
                type="button"
                onClick={onJumpFavs}
                className="btn-street btn-street--white nav-action-btn"
                title="Filtrar minha rota favorita de fornecedores"
              >
                <Star size={13} fill="#FF5917" stroke="#0C0C0E" />
                <span>{favCount}</span>
              </button>

              <a
                href="#checklist"
                className="btn-street btn-street--lime nav-action-btn"
                title="Progresso das missões de campo"
              >
                <CheckSquare size={13} />
                <span>
                  {checklistDone}/{checklistTotal}
                </span>
              </a>

              <button
                type="button"
                id="btn-print-dossier"
                onClick={() => window.print()}
                className="btn-street btn-street--orange nav-action-btn"
              >
                <Printer size={13} />
                <span>PDF</span>
              </button>
            </div>
          </div>

          <nav className="nav-strip" aria-label="Navegação das seções">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-pill ${activeSection === item.id ? 'active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
};
