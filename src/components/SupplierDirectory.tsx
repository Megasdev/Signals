import React from 'react';
import {
  MapPin,
  Star,
  ExternalLink,
  Download,
  RotateCcw,
  StickyNote,
} from 'lucide-react';
import { CATEGORY_LABELS, REGION_LABELS, SUPPLIERS } from '../data/sglData';
import type { RegionGroup, SupplierCategory } from '../types/sgl';

interface SupplierDirectoryProps {
  activeCat: SupplierCategory | 'all';
  activeReg: RegionGroup | 'all';
  onlyFavs: boolean;
  searchQuery: string;
  sortBy: 'rating_desc' | 'moq_asc' | 'region_dist';
  favorites: string[];
  notes: Record<string, string>;
  onChangeCat: (c: SupplierCategory | 'all') => void;
  onChangeReg: (r: RegionGroup | 'all') => void;
  onToggleOnlyFavs: () => void;
  onChangeSearch: (q: string) => void;
  onChangeSort: (s: 'rating_desc' | 'moq_asc' | 'region_dist') => void;
  onResetFilters: () => void;
  onToggleFavorite: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
}

function norm(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const SupplierDirectory: React.FC<SupplierDirectoryProps> = ({
  activeCat,
  activeReg,
  onlyFavs,
  searchQuery,
  sortBy,
  favorites,
  notes,
  onChangeCat,
  onChangeReg,
  onToggleOnlyFavs,
  onChangeSearch,
  onChangeSort,
  onResetFilters,
  onToggleFavorite,
  onSaveNote,
}) => {
  const counts: Record<string, number> = { all: SUPPLIERS.length };
  SUPPLIERS.forEach((s) => {
    counts[s.category] = (counts[s.category] || 0) + 1;
  });

  const q = norm(searchQuery.trim());

  const filtered = SUPPLIERS.filter((s) => {
    if (activeCat !== 'all' && s.category !== activeCat) return false;
    if (activeReg !== 'all' && s.regionGroup !== activeReg) return false;
    if (onlyFavs && !favorites.includes(s.id)) return false;
    if (!q) return true;

    const hay = norm(
      [
        s.name,
        CATEGORY_LABELS[s.category],
        REGION_LABELS[s.regionGroup],
        s.neighborhood,
        s.address,
        s.moqLabel,
        s.priceRange,
        s.technicalQuality,
        s.praise,
        s.attention,
        s.logisticsNote,
        notes[s.id] || '',
      ].join(' ')
    );
    return hay.includes(q);
  }).sort((a, b) => {
    if (sortBy === 'moq_asc') {
      if (a.moqUnits !== b.moqUnits) return a.moqUnits - b.moqUnits;
      return b.rating - a.rating;
    }
    if (sortBy === 'region_dist') {
      const order: Record<RegionGroup, number> = {
        zona_sul: 1,
        online_sp: 2,
        bras_centro: 3,
      };
      if (order[a.regionGroup] !== order[b.regionGroup]) {
        return order[a.regionGroup] - order[b.regionGroup];
      }
      return a.distanceKm - b.distanceKm;
    }
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.reviews - a.reviews;
  });

  const exportCsv = () => {
    const headers = [
      'Estabelecimento',
      'Categoria',
      'Bairro/Regiao',
      'Distancia_Grajau',
      'MOQ',
      'Faixa_Preco',
      'Nota_Google',
      'Endereco',
      'Horario',
      'Telefone',
      'Nota_Campo_SGL',
    ];
    const rows = filtered.map((s) =>
      [
        s.name,
        CATEGORY_LABELS[s.category],
        s.neighborhood,
        s.distanceLabel,
        s.moqLabel,
        s.priceRange,
        s.rating.toFixed(1),
        s.address,
        s.hours,
        s.phone || '',
        notes[s.id] || '',
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'signals-sgl-fornecedores-sp.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasActiveFilter =
    activeCat !== 'all' || activeReg !== 'all' || onlyFavs || q.length > 0;

  return (
    <section id="fornecedores" className="street-section">
      <div className="sec-head">
        <div>
          <div className="sec-kicker">
            <span className="sticker-tag sticker-tag--cobalt">MÓDULO 04</span>
            <span>REDE TÊXTIL VERIFICADA // SÃO PAULO</span>
          </div>
          <h2 className="sec-title">Diretório Interativo de Fornecedores (34 Locais)</h2>
          <p className="sec-desc">
            Estabelecimentos reais verificados nos 5 pilares de camisetas da SIGNALS. Favorite sua rota, anote contatos de vendedores em campo (salvo no banco SQLite) e abra fotos e fachada direto no Google Maps.
          </p>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={exportCsv} className="btn-street btn-street--white">
            <Download size={14} />
            <span>Exportar Planilha CSV</span>
          </button>
        </div>
      </div>

      {/* Controls Box */}
      <div className="directory-controls no-print">
        <div className="dir-search-row">
          <div>
            <label
              htmlFor="sgl-search-input"
              className="mono"
              style={{ fontSize: '10.5px', fontWeight: 800, display: 'block', marginBottom: '4px' }}
            >
              BUSCA EM TEMPO REAL (NOME, PRODUTO, MALHA OU BAIRRO)
            </label>
            <input
              id="sgl-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Ex: 30.1 penteado, oversized, DTF, zip lock, Bresser, Santo Amaro..."
              className="street-input"
            />
          </div>

          <div>
            <label
              htmlFor="sgl-sort-select"
              className="mono"
              style={{ fontSize: '10.5px', fontWeight: 800, display: 'block', marginBottom: '4px' }}
            >
              ORDENAR POR
            </label>
            <select
              id="sgl-sort-select"
              value={sortBy}
              onChange={(e) =>
                onChangeSort(
                  e.target.value as 'rating_desc' | 'moq_asc' | 'region_dist'
                )
              }
              className="street-select"
            >
              <option value="rating_desc">Melhor Avaliação (★ Nota &amp; Volume)</option>
              <option value="moq_asc">Menor Pedido Mínimo (MOQ)</option>
              <option value="region_dist">Região (Mais Próximos do Grajaú)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleOnlyFavs}
            className={`btn-street ${
              onlyFavs ? 'btn-street--orange' : 'btn-street--white'
            }`}
            style={{ height: '42px' }}
          >
            <Star size={14} fill={onlyFavs ? '#FFF' : '#FF5917'} />
            <span>Minha Rota ({favorites.length})</span>
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', paddingTop: '10px', borderTop: '1.5px solid #D4D2C8' }}>
          <div>
            <div className="mono" style={{ fontSize: '10px', fontWeight: 800, marginBottom: '5px', color: 'var(--street-muted)' }}>
              FILTRAR POR PILAR / CATEGORIA
            </div>
            <div className="pill-bar">
              {(
                ['all', 'camisetas', 'estamparia', 'tags', 'embalagens', 'logistica'] as const
              ).map((cat) => {
                const label = cat === 'all' ? 'Todos' : CATEGORY_LABELS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onChangeCat(cat)}
                    className={`filter-chip ${activeCat === cat ? 'active' : ''}`}
                  >
                    {label} ({counts[cat] || 0})
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mono" style={{ fontSize: '10px', fontWeight: 800, marginBottom: '5px', color: 'var(--street-muted)' }}>
              FILTRAR POR REGIÃO
            </div>
            <div className="pill-bar">
              {(['all', 'zona_sul', 'bras_centro', 'online_sp'] as const).map((reg) => {
                const label = reg === 'all' ? 'Todas' : REGION_LABELS[reg];
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => onChangeReg(reg)}
                    className={`filter-chip ${activeReg === reg ? 'active' : ''}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Results Count Bar */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          gap: '8px',
        }}
      >
        <span className="mono" style={{ fontSize: '12.5px', fontWeight: 700 }}>
          EXIBINDO <strong>{filtered.length}</strong> DE {SUPPLIERS.length} FORNECEDORES
        </span>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-street btn-street--lime"
            style={{ padding: '5px 10px', fontSize: '11px' }}
          >
            <RotateCcw size={12} />
            <span>Limpar Filtros</span>
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="street-card" style={{ textAlign: 'center', padding: '36px 20px' }}>
          <h3 style={{ margin: '0 0 8px 0' }}>Nenhum fornecedor encontrado com esses filtros.</h3>
          <p style={{ margin: '0 0 14px 0', color: 'var(--street-muted)', fontSize: '13.5px' }}>
            Limpe os filtros ou altere a região para visualizar toda a base de São Paulo.
          </p>
          <button type="button" onClick={onResetFilters} className="btn-street btn-street--dark">
            Restaurar 34 Fornecedores
          </button>
        </div>
      ) : (
        <div className="suppliers-grid">
          {filtered.map((s) => {
            const isFav = favorites.includes(s.id);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              s.mapsQuery
            )}`;

            return (
              <article
                key={s.id}
                className={`sup-card ${isFav ? 'sup-card--fav' : ''}`}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {/* Card Top Meta */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '4px' }}>
                        <span className="sticker-tag sticker-tag--dark">
                          {CATEGORY_LABELS[s.category]}
                        </span>
                        {s.featured && (
                          <span className="sticker-tag sticker-tag--lime">{s.featured}</span>
                        )}
                      </div>
                      <div className="mono" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--street-muted)' }}>
                        {s.neighborhood} • {s.distanceLabel}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        className="mono"
                        style={{
                          background: 'var(--street-ink)',
                          color: '#FFF',
                          padding: '3px 7px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 800,
                        }}
                      >
                        ★ {s.rating.toFixed(1)} <span style={{ opacity: 0.7 }}>({s.reviews})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(s.id)}
                        className="no-print"
                        aria-label={`Favoritar ${s.name}`}
                        title="Salvar na Minha Rota SGL"
                        style={{
                          background: isFav ? 'var(--street-orange)' : 'var(--street-paper)',
                          border: '2px solid #0C0C0E',
                          borderRadius: '5px',
                          width: '30px',
                          height: '30px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Star size={14} fill={isFav ? '#FFF' : 'none'} stroke={isFav ? '#FFF' : '#0C0C0E'} />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, lineHeight: 1.2 }}>
                    {s.name}
                  </h3>

                  {/* MOQ & Price Strip */}
                  <div className="sup-moq-price">
                    <div>
                      <div className="mono" style={{ fontSize: '9.5px', fontWeight: 800, color: 'var(--street-muted)' }}>
                        PEDIDO MÍNIMO (MOQ)
                      </div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, marginTop: '2px' }}>
                        {s.moqLabel}
                      </div>
                    </div>
                    <div>
                      <div className="mono" style={{ fontSize: '9.5px', fontWeight: 800, color: 'var(--street-muted)' }}>
                        FAIXA DE PREÇO (R$)
                      </div>
                      <div className="tabular" style={{ fontSize: '12.5px', fontWeight: 800, marginTop: '2px', color: 'var(--street-cobalt)' }}>
                        {s.priceRange}
                      </div>
                    </div>
                  </div>

                  {/* Technical Quality */}
                  <div style={{ fontSize: '12.5px', lineHeight: 1.45 }}>
                    <strong>Qualidade Técnica:</strong> {s.technicalQuality}
                  </div>

                  {/* Address, Hours, Route */}
                  <div
                    style={{
                      fontSize: '11.8px',
                      borderTop: '1.5px solid #E4E2D8',
                      paddingTop: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div>
                      <strong className="mono">END:</strong> {s.address}
                    </div>
                    <div>
                      <strong className="mono">HOR:</strong> {s.hours}
                    </div>
                    {s.phone && (
                      <div>
                        <strong className="mono">TEL:</strong> {s.phone}
                      </div>
                    )}
                    <div>
                      <strong className="mono">ROTA 048:</strong> {s.logisticsNote}
                    </div>
                  </div>

                  {/* Real Synthesized Feedback */}
                  <div className="sup-feedback">
                    <div>
                      <span
                        className="mono"
                        style={{
                          background: '#DCFCE7',
                          border: '1px solid #16A34A',
                          color: '#15803D',
                          padding: '1px 5px',
                          borderRadius: '3px',
                          fontSize: '10px',
                          fontWeight: 800,
                          marginRight: '6px',
                        }}
                      >
                        + ELOGIOS
                      </span>
                      <span>{s.praise}</span>
                    </div>
                    <div>
                      <span
                        className="mono"
                        style={{
                          background: '#FEF3C7',
                          border: '1px solid #D97706',
                          color: '#B45309',
                          padding: '1px 5px',
                          borderRadius: '3px',
                          fontSize: '10px',
                          fontWeight: 800,
                          marginRight: '6px',
                        }}
                      >
                        ! ATENÇÃO
                      </span>
                      <span>{s.attention}</span>
                    </div>
                  </div>

                  {/* Field Notes Input (SQLite + LocalStorage) */}
                  <div className="note-box no-print">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
                      <StickyNote size={11} />
                      <span className="mono" style={{ fontSize: '9.5px', fontWeight: 800 }}>
                        ANOTAÇÃO DE CAMPO SGL:
                      </span>
                    </div>
                    <input
                      type="text"
                      value={notes[s.id] || ''}
                      onChange={(e) => onSaveNote(s.id, e.target.value)}
                      placeholder="Ex: Vendedor, preço negociado, cor aprovada..."
                      className="note-input"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="no-print" style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-street btn-street--dark"
                    style={{ flex: 1, fontSize: '11px', padding: '8px 10px' }}
                  >
                    <MapPin size={13} />
                    <span>Ver Fotos e Fachada no Maps</span>
                  </a>
                  {s.site && (
                    <a
                      href={s.site}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-street btn-street--white"
                      style={{ padding: '8px 10px', fontSize: '11px' }}
                      title="Site oficial"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
