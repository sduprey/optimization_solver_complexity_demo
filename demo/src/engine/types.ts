export type ProductId = 'A' | 'B' | 'C';
export type MachineId = 'M1' | 'M2';
export type StageId = 'LP' | 'QP' | 'NLP' | 'MIP';

export const PRODUCTS: ProductId[] = ['A', 'B', 'C'];
export const MACHINES: MachineId[] = ['M1', 'M2'];
export const STAGES: StageId[] = ['LP', 'QP', 'NLP', 'MIP'];

export interface NightShiftConfig {
  enabled: boolean;
  extraHours: number;
  fixedCost: number;
}

export interface FactoryParams {
  a: Record<ProductId, number>; // Catalog price (€/unit)
  b: Record<ProductId, number>; // Price elasticity drop (€/unit^2)
  c: Record<ProductId, number>; // Variable manufacturing cost (€/unit)
  D: Record<ProductId, number>; // Market demand cap (units)
  t: Record<ProductId, Record<MachineId, number>>; // Machine hours per unit
  H: Record<MachineId, number>; // Base machine capacity (hours)
  kappa: Record<MachineId, number>; // Nominal hourly machine cost (€/h)
  Hnom: Record<MachineId, number>; // Nominal operating hours (hours)
  F: Record<ProductId, number>; // Fixed product launch cost (€)
  L: Record<ProductId, number>; // Discrete batch size (units)
  nightShift: NightShiftConfig;
}

export interface RealityBreakdown {
  Q: Record<ProductId, number>; // Actually sold complete-batch units
  batches: Record<ProductId, number>; // Complete batches sold
  unsoldWaste: Record<ProductId, number>; // Partial-batch units lost
  h: Record<MachineId, number>; // Machine hours from sold batches Q
  catalogMargin: number; // sum (a_j - c_j) * Q_j
  priceErosion: number; // sum b_j * Q_j^2
  netRevenue: number; // catalogMargin - priceErosion
  linearMachineCost: number; // sum kappa_m * h_m
  trueMachineCost: number; // sum kappa_m * h_m^1.5 / sqrt(Hnom_m)
  wearSurcharge: number; // trueMachineCost - linearMachineCost
  launchCost: number; // sum F_j * 1[Q_j > 0]
  nightShiftUsed: boolean;
  nightShiftCost: number;
  realProfit: number;
  unitPrices: Record<ProductId, number>;
  productNetMargins: Record<ProductId, number>;
}

export interface StageSolution {
  id: StageId;
  stageNumber: number;
  title: string;
  shortTitle: string;
  mathClass: string;
  solverLabel: string;
  headline: string;
  blindSpot: string;
  q: Record<ProductId, number>;
  hPlanned: Record<MachineId, number>;
  promisedProfit: number;
  reality: RealityBreakdown;
  illusionGap: number; // promisedProfit - realProfit
  activeProducts: ProductId[];
  droppedProducts: ProductId[];
  solveTimeMs: number;
}

export interface KelleyCut {
  machine: MachineId;
  hHat: number;
  gVal: number;
  slope: number;
  iter: number;
}

export interface LatticePoint {
  qA: number;
  qB: number;
  qC: number;
  realProfit: number;
  activeCount: number;
  nightShift: boolean;
}

export interface SolveBundle {
  stages: Record<StageId, StageSolution>;
  ordered: StageSolution[];
  mipEnumeratedCount: number;
  mipFeasibleCount: number;
  feasibleLattice: LatticePoint[];
  kelleyCuts: KelleyCut[];
  totalSolveMs: number;
  maxRealProfit: number;
  minRealProfit: number;
}

export interface ScenarioPreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  params: FactoryParams;
}
