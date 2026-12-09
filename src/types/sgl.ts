export type SupplierCategory =
  | 'camisetas'
  | 'estamparia'
  | 'tags'
  | 'embalagens'
  | 'logistica';

export type RegionGroup = 'zona_sul' | 'bras_centro' | 'online_sp';

export interface Supplier {
  id: string;
  name: string;
  category: SupplierCategory;
  regionGroup: RegionGroup;
  neighborhood: string;
  stationId: string;
  distanceKm: number;
  distanceLabel: string;
  address: string;
  hours: string;
  logisticsNote: string;
  moqUnits: number;
  moqLabel: string;
  priceRange: string;
  technicalQuality: string;
  rating: number;
  reviews: number;
  praise: string;
  attention: string;
  phone?: string;
  site?: string;
  mapsQuery: string;
  featured?: string;
}

export interface TransitStation {
  id: string;
  code: string;
  name: string;
  line: 'L9-ESMERALDA' | 'L3-VERMELHA' | 'L1-AZUL';
  lineColor: string;
  timeFromGrajau: string;
  distanceKm: string;
  regionFilter: RegionGroup;
  searchKeyword: string;
  missionTitle: string;
  missionSummary: string;
  pillarsHere: string[];
}

export interface SimulatorParams {
  qty: number;
  blank: number;
  print: number;
  tag: number;
  pack: number;
  freight: number;
  price: number;
}

export interface SavedSimulation {
  id: number;
  label: string;
  qty: number;
  unit_cost: number;
  total_invest: number;
  sell_price: number;
  margin_pct: number;
  breakeven_units: number;
  created_at: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface ChecklistPhase {
  id: string;
  code: string;
  title: string;
  accent: 'orange' | 'cobalt' | 'teal' | 'lime' | 'crimson';
  items: ChecklistItem[];
}

export interface WorkspaceState {
  favorites: string[];
  notes: Record<string, string>;
  checklist: Record<string, boolean>;
  activeSim: SimulatorParams | null;
  savedSimulations: SavedSimulation[];
}
