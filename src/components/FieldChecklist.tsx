import React, { useState } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import { CHECKLIST_PHASES } from '../data/sglData';

interface FieldChecklistProps {
  checklist: Record<string, boolean>;
  onToggleItem: (itemId: string) => void;
  onResetAll: () => void;
}

const ACCENT_TAG_CLASS: Record<string, string> = {
  orange: 'sticker-tag--orange',
  cobalt: 'sticker-tag--cobalt',
  teal: 'sticker-tag--teal',
  lime: 'sticker-tag--lime',
  crimson: 'sticker-tag--dark',
};

export const FieldChecklist: React.FC<FieldChecklistProps> = ({
  checklist,
  onToggleItem,
  onResetAll,
}) => {
  const [onlyPending, setOnlyPending] = useState(false);

  let total = 0;
  let done = 0;
  CHECKLIST_PHASES.forEach((p) =>
    p.items.forEach((it) => {
      total += 1;
      if (checklist[it.id]) done += 1;
    })
  );

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section id="checklist" className="street-section">
      <div className="sec-head">
        <div>
          <div className="sec-kicker">
            <span className="sticker-tag sticker-tag--dark">MÓDULO 07</span>
            <span>OPERAÇÃO DE RUA // DA AMOSTRA À 1ª ENTREGA</span>
          </div>
          <h2 className="sec-title">Quadro de Missões de Campo — Drop 01</h2>
          <p className="sec-desc">
            Use no celular durante a corrida na Rua Bresser ou em Santo Amaro. Cada etapa marcada sincroniza instantaneamente com o banco SQLite e o cache local.
          </p>
        </div>
      </div>

      {/* Progress Bar & Actions */}
      <div
        className="street-card"
        style={{
          marginBottom: '18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
        }}
      >
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12.5px',
              fontWeight: 800,
              marginBottom: '6px',
            }}
          >
            <span>
              STATUS DA CORRIDA: {done} DE {total} MISSÕES CONCLUÍDAS
            </span>
            <span>{pct}%</span>
          </div>
          <div
            style={{
              height: '14px',
              background: 'var(--street-paper)',
              border: '2px solid #0C0C0E',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                background: 'var(--street-orange)',
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setOnlyPending((prev) => !prev)}
            className={`btn-street ${
              onlyPending ? 'btn-street--cobalt' : 'btn-street--white'
            }`}
          >
            <Filter size={13} />
            <span>{onlyPending ? 'Ver Todas' : 'Só Pendentes'}</span>
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="btn-street btn-street--dark"
          >
            <RotateCcw size={13} />
            <span>Zerar</span>
          </button>
        </div>
      </div>

      {/* Phases Grid */}
      <div className="cl-grid">
        {CHECKLIST_PHASES.map((phase, idx) => {
          const phaseDone = phase.items.filter((i) => !!checklist[i.id]).length;
          const visible = onlyPending
            ? phase.items.filter((i) => !checklist[i.id])
            : phase.items;

          return (
            <div
              key={phase.id}
              className={`street-card ${
                idx === CHECKLIST_PHASES.length - 1 ? 'cl-card--full' : ''
              }`}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  paddingBottom: '10px',
                  marginBottom: '10px',
                  borderBottom: '2px solid #0C0C0E',
                }}
              >
                <div>
                  <span
                    className={`sticker-tag ${
                      ACCENT_TAG_CLASS[phase.accent] || 'sticker-tag--dark'
                    }`}
                  >
                    {phase.code}
                  </span>
                  <h3 style={{ margin: '6px 0 0 0', fontSize: '15.5px', fontWeight: 800 }}>
                    {phase.title}
                  </h3>
                </div>
                <span className="mono" style={{ fontWeight: 800, fontSize: '13px' }}>
                  {phaseDone}/{phase.items.length}
                </span>
              </div>

              {visible.length === 0 ? (
                <div className="mono" style={{ fontSize: '12px', color: '#15803D', fontWeight: 800 }}>
                  ✓ FASE 100% CONCLUÍDA!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {visible.map((item) => {
                    const isDone = !!checklist[item.id];
                    return (
                      <label
                        key={item.id}
                        htmlFor={`cl-${item.id}`}
                        className={`cl-row ${isDone ? 'done' : ''}`}
                      >
                        <input
                          id={`cl-${item.id}`}
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleItem(item.id)}
                        />
                        <span style={{ fontSize: '13px', fontWeight: 500 }}>
                          {item.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
