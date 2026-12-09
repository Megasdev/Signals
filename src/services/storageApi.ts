import type { SavedSimulation, SimulatorParams, WorkspaceState } from '../types/sgl';

const LS_KEYS = {
  FAVS: 'sgl_street_favs_v2',
  NOTES: 'sgl_street_notes_v2',
  CHECKLIST: 'sgl_street_checklist_v2',
  ACTIVE_SIM: 'sgl_street_sim_v2',
  SAVED_SIMS: 'sgl_street_saved_sims_v2',
};

const DEFAULT_FAVS = [
  'indice-malhas-bras',
  'ponto-da-estampa-bras',
  'tag-id-solutions',
  'ss-embalagens-bras',
];

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export async function checkBackendHealth(): Promise<{ online: boolean; engine: string }> {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (!res.ok) return { online: false, engine: 'LocalStorage Offline Mode' };
    const data = await res.json();
    return { online: true, engine: data.engine || 'Python 3 + SQLite 3' };
  } catch {
    return { online: false, engine: 'LocalStorage Offline Mode' };
  }
}

export async function loadWorkspace(): Promise<WorkspaceState> {
  const localFallback: WorkspaceState = {
    favorites: readLocal<string[]>(LS_KEYS.FAVS, DEFAULT_FAVS),
    notes: readLocal<Record<string, string>>(LS_KEYS.NOTES, {}),
    checklist: readLocal<Record<string, boolean>>(LS_KEYS.CHECKLIST, {}),
    activeSim: readLocal<SimulatorParams | null>(LS_KEYS.ACTIVE_SIM, null),
    savedSimulations: readLocal<SavedSimulation[]>(LS_KEYS.SAVED_SIMS, []),
  };

  try {
    const res = await fetch('/api/workspace');
    if (!res.ok) return localFallback;
    const remote = (await res.json()) as WorkspaceState;
    writeLocal(LS_KEYS.FAVS, remote.favorites);
    writeLocal(LS_KEYS.NOTES, remote.notes);
    writeLocal(LS_KEYS.CHECKLIST, remote.checklist);
    if (remote.activeSim) writeLocal(LS_KEYS.ACTIVE_SIM, remote.activeSim);
    writeLocal(LS_KEYS.SAVED_SIMS, remote.savedSimulations);
    return remote;
  } catch {
    return localFallback;
  }
}

export async function toggleFavoriteSupplier(
  supplierId: string,
  currentFavs: string[]
): Promise<string[]> {
  const exists = currentFavs.includes(supplierId);
  const optimistic = exists
    ? currentFavs.filter((id) => id !== supplierId)
    : [...currentFavs, supplierId];
  writeLocal(LS_KEYS.FAVS, optimistic);

  try {
    const res = await fetch('/api/favorites/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplierId }),
    });
    if (res.ok) {
      const data = await res.json();
      writeLocal(LS_KEYS.FAVS, data.favorites);
      return data.favorites as string[];
    }
  } catch {
    // keep optimistic local state
  }
  return optimistic;
}

export async function saveSupplierNote(
  supplierId: string,
  note: string,
  currentNotes: Record<string, string>
): Promise<Record<string, string>> {
  const updated = { ...currentNotes };
  if (note.trim()) {
    updated[supplierId] = note;
  } else {
    delete updated[supplierId];
  }
  writeLocal(LS_KEYS.NOTES, updated);

  try {
    await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplierId, note }),
    });
  } catch {
    // offline fallback already persisted
  }
  return updated;
}

export async function toggleChecklistStep(
  itemId: string,
  currentMap: Record<string, boolean>
): Promise<Record<string, boolean>> {
  const nextVal = !currentMap[itemId];
  const updated = { ...currentMap, [itemId]: nextVal };
  writeLocal(LS_KEYS.CHECKLIST, updated);

  try {
    await fetch('/api/checklist/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, completed: nextVal }),
    });
  } catch {
    // offline fallback
  }
  return updated;
}

export async function resetAllChecklist(): Promise<Record<string, boolean>> {
  writeLocal(LS_KEYS.CHECKLIST, {});
  try {
    await fetch('/api/checklist/reset', { method: 'POST' });
  } catch {
    // offline fallback
  }
  return {};
}

export async function syncActiveSimulation(params: SimulatorParams): Promise<void> {
  writeLocal(LS_KEYS.ACTIVE_SIM, params);
  try {
    await fetch('/api/simulations/active', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    // offline fallback
  }
}

export async function saveSimulationSnapshot(payload: {
  label: string;
  qty: number;
  unitCost: number;
  totalInvest: number;
  sellPrice: number;
  marginPct: number;
  breakevenUnits: number;
}): Promise<SavedSimulation[]> {
  try {
    const res = await fetch('/api/simulations/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      writeLocal(LS_KEYS.SAVED_SIMS, data.savedSimulations);
      return data.savedSimulations as SavedSimulation[];
    }
  } catch {
    // fallback to local list
  }

  const existing = readLocal<SavedSimulation[]>(LS_KEYS.SAVED_SIMS, []);
  const localEntry: SavedSimulation = {
    id: Date.now(),
    label: payload.label,
    qty: payload.qty,
    unit_cost: payload.unitCost,
    total_invest: payload.totalInvest,
    sell_price: payload.sellPrice,
    margin_pct: payload.marginPct,
    breakeven_units: payload.breakevenUnits,
    created_at: new Date().toISOString(),
  };
  const next = [localEntry, ...existing].slice(0, 12);
  writeLocal(LS_KEYS.SAVED_SIMS, next);
  return next;
}

export async function deleteSimulationSnapshot(id: number): Promise<SavedSimulation[]> {
  try {
    const res = await fetch(`/api/simulations?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      writeLocal(LS_KEYS.SAVED_SIMS, data.savedSimulations);
      return data.savedSimulations as SavedSimulation[];
    }
  } catch {
    // fallback local
  }
  const next = readLocal<SavedSimulation[]>(LS_KEYS.SAVED_SIMS, []).filter((s) => s.id !== id);
  writeLocal(LS_KEYS.SAVED_SIMS, next);
  return next;
}
