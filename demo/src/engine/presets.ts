import { FactoryParams, ScenarioPreset } from './types';

export const DEFAULT_PARAMS: FactoryParams = {
  a: { A: 120, B: 100, C: 90 },
  b: { A: 0.2, B: 0.15, C: 0.3 },
  c: { A: 40, B: 35, C: 45 },
  D: { A: 300, B: 400, C: 200 },
  t: {
    A: { M1: 1.0, M2: 0.5 },
    B: { M1: 0.8, M2: 1.2 },
    C: { M1: 1.5, M2: 0.7 },
  },
  H: { M1: 400, M2: 400 },
  kappa: { M1: 8, M2: 10 },
  Hnom: { M1: 120, M2: 120 },
  F: { A: 2000, B: 1500, C: 2500 },
  L: { A: 20, B: 25, C: 10 },
  nightShift: {
    enabled: false,
    extraHours: 150,
    fixedCost: 1200,
  },
};

export function cloneParams(p: FactoryParams): FactoryParams {
  return {
    a: { ...p.a },
    b: { ...p.b },
    c: { ...p.c },
    D: { ...p.D },
    t: {
      A: { ...p.t.A },
      B: { ...p.t.B },
      C: { ...p.t.C },
    },
    H: { ...p.H },
    kappa: { ...p.kappa },
    Hnom: { ...p.Hnom },
    F: { ...p.F },
    L: { ...p.L },
    nightShift: { ...p.nightShift },
  };
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'notebook-default',
    name: 'Baseline Factory',
    badge: 'Notebook Exact',
    description:
      'The exact Pyomo/Gurobi textbook case: LP promises €26k+ while losing money in reality; MIP drops Product C and hits the global optimum (€4,006).',
    params: cloneParams(DEFAULT_PARAMS),
  },
  {
    id: 'high-setup',
    name: 'Heavy Tooling Costs',
    badge: 'Drops B & C',
    description:
      'High fixed launch costs (F_B = €3,800, F_C = €3,500) force MIP to consolidate the entire factory onto a single high-margin hero line (Product A).',
    params: {
      ...cloneParams(DEFAULT_PARAMS),
      F: { A: 2200, B: 3800, C: 3500 },
    },
  },
  {
    id: 'night-shift',
    name: 'Night Shift Option',
    badge: 'Extra Binary',
    description:
      'Tight daytime capacity (H = 100h) with a binary Night Shift toggle (+160h for €450 fixed). Continuous models are capped at 100h; MIP unlocks the night shift for a major profit jump.',
    params: {
      ...cloneParams(DEFAULT_PARAMS),
      H: { M1: 100, M2: 100 },
      nightShift: {
        enabled: true,
        extraHours: 160,
        fixedCost: 450,
      },
    },
  },
  {
    id: 'price-war',
    name: 'Aggressive Price War',
    badge: 'LP Catastrophe',
    description:
      'Steep price elasticity (b doubled). Linear Programming completely collapses by saturating demand at rock-bottom clearing prices.',
    params: {
      ...cloneParams(DEFAULT_PARAMS),
      b: { A: 0.35, B: 0.28, C: 0.45 },
      F: { A: 1400, B: 1200, C: 1800 },
    },
  },
  {
    id: 'energy-spike',
    name: 'Energy & Wear Crisis',
    badge: 'SOCP Critical',
    description:
      'Nominal machine cost doubles (κ = €18/€22) and nominal threshold drops to 80h. Nonlinear h^(3/2) wear dominates; QP overheats machines while NLP/MIP throttle back.',
    params: {
      ...cloneParams(DEFAULT_PARAMS),
      kappa: { M1: 18, M2: 22 },
      Hnom: { M1: 80, M2: 80 },
      F: { A: 1200, B: 1000, C: 1500 },
    },
  },
];
