import React, { useEffect, useState } from 'react';
import { StreetHeader } from './components/StreetHeader';
import { HeroArtboard } from './components/HeroArtboard';
import { SubwayTacticalMap } from './components/SubwayTacticalMap';
import { DtfStudioMockup } from './components/DtfStudioMockup';
import { SupplierDirectory } from './components/SupplierDirectory';
import { TechComparisonZine } from './components/TechComparisonZine';
import { FinancialSimulator } from './components/FinancialSimulator';
import { FieldChecklist } from './components/FieldChecklist';
import { CHECKLIST_PHASES, SIM_PRESETS, SUPPLIERS } from './data/sglData';
import {
  checkBackendHealth,
  deleteSimulationSnapshot,
  loadWorkspace,
  resetAllChecklist,
  saveSimulationSnapshot,
  saveSupplierNote,
  syncActiveSimulation,
  toggleChecklistStep,
  toggleFavoriteSupplier,
} from './services/storageApi';
import type {
  RegionGroup,
  SavedSimulation,
  SimulatorParams,
  SupplierCategory,
} from './types/sgl';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('resumo');
  const [apiOnline, setApiOnline] = useState<boolean>(false);
  const [engineLabel, setEngineLabel] = useState<string>('Python 3 + SQLite 3');

  // Directory Filter State
  const [activeCat, setActiveCat] = useState<SupplierCategory | 'all'>('all');
  const [activeReg, setActiveReg] = useState<RegionGroup | 'all'>('all');
  const [onlyFavs, setOnlyFavs] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'rating_desc' | 'moq_asc' | 'region_dist'>(
    'rating_desc'
  );

  // Persisted Workspace State (SQLite + LocalStorage)
  const [favorites, setFavorites] = useState<string[]>([
    'indice-malhas-bras',
    'ponto-da-estampa-bras',
    'tag-id-solutions',
    'ss-embalagens-bras',
  ]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [simParams, setSimParams] = useState<SimulatorParams>(SIM_PRESETS.padrao);
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulation[]>([]);

  useEffect(() => {
    checkBackendHealth().then((status) => {
      setApiOnline(status.online);
      setEngineLabel(status.engine);
    });

    loadWorkspace().then((ws) => {
      if (ws.favorites) setFavorites(ws.favorites);
      if (ws.notes) setNotes(ws.notes);
      if (ws.checklist) setChecklist(ws.checklist);
      if (ws.activeSim) setSimParams(ws.activeSim);
      if (ws.savedSimulations) setSavedSimulations(ws.savedSimulations);
    });
  }, []);

  // Scroll-spy for active navigation pill
  useEffect(() => {
    const sections = document.querySelectorAll('.street-section');
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) setActiveSection(id);
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Derived Simulator & Checklist Totals for Header/Hero HUD
  const safeQty = Math.max(1, Math.round(simParams.qty));
  const unitCost =
    simParams.blank +
    simParams.print +
    simParams.tag +
    simParams.pack +
    simParams.freight / safeQty;
  const totalInvestment = unitCost * safeQty;

  let clTotal = 0;
  let clDone = 0;
  CHECKLIST_PHASES.forEach((p) =>
    p.items.forEach((it) => {
      clTotal += 1;
      if (checklist[it.id]) clDone += 1;
    })
  );

  // Handlers
  const handleFilterByRoute = (region: RegionGroup, keyword = '') => {
    setActiveCat('all');
    setActiveReg(region);
    setOnlyFavs(false);
    setSearchQuery(keyword);
    const el = document.getElementById('fornecedores');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpFavs = () => {
    setActiveCat('all');
    setActiveReg('all');
    setSearchQuery('');
    setOnlyFavs(true);
    const el = document.getElementById('fornecedores');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleFavorite = async (id: string) => {
    const next = await toggleFavoriteSupplier(id, favorites);
    setFavorites(next);
  };

  const handleSaveNote = async (id: string, note: string) => {
    const next = await saveSupplierNote(id, note, notes);
    setNotes(next);
  };

  const handleUpdateSim = (next: SimulatorParams) => {
    setSimParams(next);
    void syncActiveSimulation(next);
  };

  const handleApplyDtfStudio = (unitPrintCost: number, qty: number) => {
    const next: SimulatorParams = {
      ...simParams,
      qty,
      print: unitPrintCost,
    };
    handleUpdateSim(next);
    const el = document.getElementById('simulador');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveSnapshot = async (label: string) => {
    const unitProfit = simParams.price - unitCost;
    const marginPct = simParams.price > 0 ? (unitProfit / simParams.price) * 100 : 0;
    const breakevenUnits =
      simParams.price > 0 ? Math.ceil(totalInvestment / simParams.price) : 0;

    const updated = await saveSimulationSnapshot({
      label,
      qty: safeQty,
      unitCost: Number(unitCost.toFixed(2)),
      totalInvest: Number(totalInvestment.toFixed(2)),
      sellPrice: simParams.price,
      marginPct: Number(marginPct.toFixed(1)),
      breakevenUnits,
    });
    setSavedSimulations(updated);
  };

  const handleDeleteSnapshot = async (id: number) => {
    const updated = await deleteSimulationSnapshot(id);
    setSavedSimulations(updated);
  };

  const handleToggleChecklist = async (itemId: string) => {
    const updated = await toggleChecklistStep(itemId, checklist);
    setChecklist(updated);
  };

  const handleResetChecklist = async () => {
    const cleared = await resetAllChecklist();
    setChecklist(cleared);
  };

  return (
    <div>
      <StreetHeader
        activeSection={activeSection}
        favCount={favorites.length}
        checklistDone={clDone}
        checklistTotal={clTotal}
        apiOnline={apiOnline}
        engineLabel={engineLabel}
        onJumpFavs={handleJumpFavs}
      />

      <main className="sgl-container" style={{ paddingBottom: '64px' }}>
        <HeroArtboard
          totalInvestment={totalInvestment}
          activeQty={safeQty}
          unitCost={unitCost}
          totalSuppliers={SUPPLIERS.length}
        />

        <SubwayTacticalMap onFilterByRoute={handleFilterByRoute} />

        <DtfStudioMockup
          onApplyPrintCostToSimulator={handleApplyDtfStudio}
        />

        <SupplierDirectory
          activeCat={activeCat}
          activeReg={activeReg}
          onlyFavs={onlyFavs}
          searchQuery={searchQuery}
          sortBy={sortBy}
          favorites={favorites}
          notes={notes}
          onChangeCat={setActiveCat}
          onChangeReg={setActiveReg}
          onToggleOnlyFavs={() => setOnlyFavs((p) => !p)}
          onChangeSearch={setSearchQuery}
          onChangeSort={setSortBy}
          onResetFilters={() => {
            setActiveCat('all');
            setActiveReg('all');
            setOnlyFavs(false);
            setSearchQuery('');
          }}
          onToggleFavorite={handleToggleFavorite}
          onSaveNote={handleSaveNote}
        />

        <TechComparisonZine />

        <FinancialSimulator
          params={simParams}
          savedSimulations={savedSimulations}
          onChangeParams={handleUpdateSim}
          onSaveSnapshot={handleSaveSnapshot}
          onDeleteSnapshot={handleDeleteSnapshot}
        />

        <FieldChecklist
          checklist={checklist}
          onToggleItem={handleToggleChecklist}
          onResetAll={handleResetChecklist}
        />
      </main>

      <footer
        style={{
          background: 'var(--street-dark)',
          color: '#FFFFFF',
          borderTop: '3px solid #0C0C0E',
          padding: '26px 0',
        }}
      >
        <div
          className="sgl-container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="sgl-throwup-logo" style={{ fontSize: '14px' }}>
              SGL
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '13.5px' }}>
                SIGNALS (SGL) — CENTRAL STREET DE PRODUÇÃO &amp; FORNECEDORES (DROP 01)
              </div>
              <div className="mono" style={{ fontSize: '11px', color: '#A1A1AA' }}>
                100% EXCLUSIVO CAMISETAS • BASE 048 GRAJAÚ → ZONA SUL → BRÁS / BOM RETIRO / CENTRO
              </div>
            </div>
          </div>

          <div className="mono" style={{ fontSize: '11px', color: '#C7F831' }}>
            STACK: TYPESCRIPT + REACT 19 + CANVAS/SVG + PYTHON 3 + SQLITE 3
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
