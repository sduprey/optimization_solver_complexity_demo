import {
  FactoryParams,
  KelleyCut,
  LatticePoint,
  MACHINES,
  MachineId,
  PRODUCTS,
  ProductId,
  RealityBreakdown,
  SolveBundle,
  StageId,
  StageSolution,
} from './types';

export function machineWearCost(
  m: MachineId,
  hours: number,
  params: FactoryParams
): number {
  const h = Math.max(0, hours);
  return (params.kappa[m] * Math.pow(h, 1.5)) / Math.sqrt(Math.max(1, params.Hnom[m]));
}

export function machineWearDerivative(
  m: MachineId,
  hours: number,
  params: FactoryParams
): number {
  const h = Math.max(1e-6, hours);
  return (1.5 * params.kappa[m] * Math.sqrt(h)) / Math.sqrt(Math.max(1, params.Hnom[m]));
}

export function computeHours(
  q: Record<ProductId, number>,
  params: FactoryParams
): Record<MachineId, number> {
  return {
    M1: PRODUCTS.reduce((acc, j) => acc + params.t[j].M1 * q[j], 0),
    M2: PRODUCTS.reduce((acc, j) => acc + params.t[j].M2 * q[j], 0),
  };
}

/**
 * The "Judge of Peace": evaluates any production plan q in reality.
 * - Only complete batches L_j can be sold: Q_j = L_j * floor(q_j / L_j + 1e-6)
 * - Real clearing prices p_j = a_j - b_j * Q_j
 * - Real convex machine cost g_m(h_m) = kappa_m * h_m^(3/2) / sqrt(Hnom_m)
 * - Fixed launch costs F_j whenever Q_j > 0
 * - Optional night shift cost if enabled and h_m > H_m
 */
export function evaluateReality(
  q: Record<ProductId, number>,
  params: FactoryParams,
  forceNightShift = false
): RealityBreakdown {
  const batches: Record<ProductId, number> = { A: 0, B: 0, C: 0 };
  const Q: Record<ProductId, number> = { A: 0, B: 0, C: 0 };
  const unsoldWaste: Record<ProductId, number> = { A: 0, B: 0, C: 0 };
  const unitPrices: Record<ProductId, number> = { A: 0, B: 0, C: 0 };
  const productNetMargins: Record<ProductId, number> = { A: 0, B: 0, C: 0 };

  let catalogMargin = 0;
  let priceErosion = 0;
  let launchCost = 0;

  for (const j of PRODUCTS) {
    const qVal = Math.max(0, q[j]);
    const lot = Math.max(1, params.L[j]);
    const n = Math.floor(qVal / lot + 1e-6);
    batches[j] = n;
    Q[j] = n * lot;
    unsoldWaste[j] = Math.max(0, qVal - Q[j]);

    const catM = (params.a[j] - params.c[j]) * Q[j];
    const eros = params.b[j] * Q[j] * Q[j];
    catalogMargin += catM;
    priceErosion += eros;
    unitPrices[j] = params.a[j] - params.b[j] * Q[j];
    productNetMargins[j] = catM - eros;
    if (Q[j] > 0) {
      launchCost += params.F[j];
    }
  }

  const h = computeHours(Q, params);
  const linearMachineCost =
    params.kappa.M1 * h.M1 + params.kappa.M2 * h.M2;
  const trueMachineCost =
    machineWearCost('M1', h.M1, params) + machineWearCost('M2', h.M2, params);
  const wearSurcharge = trueMachineCost - linearMachineCost;

  const exceedsBase =
    h.M1 > params.H.M1 + 1e-6 || h.M2 > params.H.M2 + 1e-6;
  const nightShiftUsed =
    params.nightShift.enabled && (forceNightShift || exceedsBase);
  const nightShiftCost = nightShiftUsed ? params.nightShift.fixedCost : 0;

  const netRevenue = catalogMargin - priceErosion;
  const realProfit = netRevenue - trueMachineCost - launchCost - nightShiftCost;

  return {
    Q,
    batches,
    unsoldWaste,
    h,
    catalogMargin,
    priceErosion,
    netRevenue,
    linearMachineCost,
    trueMachineCost,
    wearSurcharge,
    launchCost,
    nightShiftUsed,
    nightShiftCost,
    realProfit,
    unitPrices,
    productNetMargins,
  };
}

// ---------- Linear 3x3 system solver ----------
function solve3x3(
  A: [[number, number, number], [number, number, number], [number, number, number]],
  rhs: [number, number, number]
): [number, number, number] | null {
  const det =
    A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
    A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
    A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  if (Math.abs(det) < 1e-11) return null;

  const detX =
    rhs[0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
    A[0][1] * (rhs[1] * A[2][2] - A[1][2] * rhs[2]) +
    A[0][2] * (rhs[1] * A[2][1] - A[1][1] * rhs[2]);
  const detY =
    A[0][0] * (rhs[1] * A[2][2] - A[1][2] * rhs[2]) -
    rhs[0] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
    A[0][2] * (A[1][0] * rhs[2] - rhs[1] * A[2][0]);
  const detZ =
    A[0][0] * (A[1][1] * rhs[2] - rhs[1] * A[2][1]) -
    A[0][1] * (A[1][0] * rhs[2] - rhs[1] * A[2][0]) +
    rhs[0] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);

  return [detX / det, detY / det, detZ / det];
}

export interface HalfSpace {
  n: [number, number, number];
  rhs: number;
  label: string;
}

export function getFeasibleHalfSpaces(
  params: FactoryParams,
  useNightShiftCapacity = false
): HalfSpace[] {
  const extra =
    useNightShiftCapacity && params.nightShift.enabled
      ? params.nightShift.extraHours
      : 0;
  return [
    { n: [-1, 0, 0], rhs: 0, label: 'qA >= 0' },
    { n: [0, -1, 0], rhs: 0, label: 'qB >= 0' },
    { n: [0, 0, -1], rhs: 0, label: 'qC >= 0' },
    { n: [1, 0, 0], rhs: params.D.A, label: 'qA <= DA' },
    { n: [0, 1, 0], rhs: params.D.B, label: 'qB <= DB' },
    { n: [0, 0, 1], rhs: params.D.C, label: 'qC <= DC' },
    {
      n: [params.t.A.M1, params.t.B.M1, params.t.C.M1],
      rhs: params.H.M1 + extra,
      label: 'M1 capacity',
    },
    {
      n: [params.t.A.M2, params.t.B.M2, params.t.C.M2],
      rhs: params.H.M2 + extra,
      label: 'M2 capacity',
    },
  ];
}

export function enumeratePolytopeVertices(
  params: FactoryParams,
  useNightShiftCapacity = false
): [number, number, number][] {
  const planes = getFeasibleHalfSpaces(params, useNightShiftCapacity);
  const vertices: [number, number, number][] = [];
  const eps = 1e-6;

  for (let i = 0; i < planes.length; i++) {
    for (let j = i + 1; j < planes.length; j++) {
      for (let k = j + 1; k < planes.length; k++) {
        const pt = solve3x3(
          [planes[i].n, planes[j].n, planes[k].n],
          [planes[i].rhs, planes[j].rhs, planes[k].rhs]
        );
        if (!pt) continue;
        let feasible = true;
        for (const p of planes) {
          const val = p.n[0] * pt[0] + p.n[1] * pt[1] + p.n[2] * pt[2];
          if (val > p.rhs + eps) {
            feasible = false;
            break;
          }
        }
        if (!feasible) continue;
        const clean: [number, number, number] = [
          Math.max(0, pt[0]),
          Math.max(0, pt[1]),
          Math.max(0, pt[2]),
        ];
        const dup = vertices.some(
          (v) =>
            Math.abs(v[0] - clean[0]) < 1e-4 &&
            Math.abs(v[1] - clean[1]) < 1e-4 &&
            Math.abs(v[2] - clean[2]) < 1e-4
        );
        if (!dup) vertices.push(clean);
      }
    }
  }
  return vertices;
}

// ---------- Stage 1: Exact LP via Vertex Enumeration ----------
function solveLP(params: FactoryParams): {
  q: Record<ProductId, number>;
  promised: number;
  timeMs: number;
} {
  const t0 = performance.now();
  const vertices = enumeratePolytopeVertices(params, false);

  const coeff: Record<ProductId, number> = {
    A: params.a.A - params.c.A - params.kappa.M1 * params.t.A.M1 - params.kappa.M2 * params.t.A.M2,
    B: params.a.B - params.c.B - params.kappa.M1 * params.t.B.M1 - params.kappa.M2 * params.t.B.M2,
    C: params.a.C - params.c.C - params.kappa.M1 * params.t.C.M1 - params.kappa.M2 * params.t.C.M2,
  };

  let bestObj = -Infinity;
  let bestPt: [number, number, number] = [0, 0, 0];

  for (const v of vertices) {
    const obj = coeff.A * v[0] + coeff.B * v[1] + coeff.C * v[2];
    if (obj > bestObj) {
      bestObj = obj;
      bestPt = v;
    }
  }

  return {
    q: { A: bestPt[0], B: bestPt[1], C: bestPt[2] },
    promised: bestObj,
    timeMs: performance.now() - t0,
  };
}

// ---------- Helper: closed-form primal response q*(u1, u2) ----------
function primalQForDual(
  u1: number,
  u2: number,
  params: FactoryParams
): Record<ProductId, number> {
  const q: Record<ProductId, number> = { A: 0, B: 0, C: 0 };
  for (const j of PRODUCTS) {
    const netLin =
      params.a[j] - params.c[j] - u1 * params.t[j].M1 - u2 * params.t[j].M2;
    const bj = Math.max(params.b[j], 1e-7);
    const val = netLin / (2 * bj);
    q[j] = Math.min(params.D[j], Math.max(0, val));
  }
  return q;
}

// ---------- Stage 2: Exact QP via 2D Dual KKT Coordinate Bisection ----------
function solveQP(params: FactoryParams): {
  q: Record<ProductId, number>;
  promised: number;
  timeMs: number;
} {
  const t0 = performance.now();

  const evalQ = (l1: number, l2: number) =>
    primalQForDual(params.kappa.M1 + l1, params.kappa.M2 + l2, params);

  // Upper bound for dual multiplier
  const uMax = 2000;

  const bisectL1 = (l2: number): number => {
    const q0 = evalQ(0, l2);
    if (computeHours(q0, params).M1 <= params.H.M1) return 0;
    let lo = 0;
    let hi = uMax;
    for (let it = 0; it < 55; it++) {
      const mid = 0.5 * (lo + hi);
      if (computeHours(evalQ(mid, l2), params).M1 > params.H.M1) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  };

  const bisectL2 = (l1: number): number => {
    const q0 = evalQ(l1, 0);
    if (computeHours(q0, params).M2 <= params.H.M2) return 0;
    let lo = 0;
    let hi = uMax;
    for (let it = 0; it < 55; it++) {
      const mid = 0.5 * (lo + hi);
      if (computeHours(evalQ(l1, mid), params).M2 > params.H.M2) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  };

  // Check unconstrained dual (0, 0)
  let l1 = 0;
  let l2 = 0;
  const h0 = computeHours(evalQ(0, 0), params);
  if (h0.M1 > params.H.M1 || h0.M2 > params.H.M2) {
    // Alternating exact coordinate minimization on smooth convex dual
    for (let pass = 0; pass < 40; pass++) {
      const prev1 = l1;
      const prev2 = l2;
      l1 = bisectL1(l2);
      l2 = bisectL2(l1);
      if (Math.abs(l1 - prev1) + Math.abs(l2 - prev2) < 1e-11) break;
    }
  }

  const q = evalQ(l1, l2);
  const h = computeHours(q, params);
  const promised =
    PRODUCTS.reduce(
      (acc, j) => acc + (params.a[j] - params.b[j] * q[j] - params.c[j]) * q[j],
      0
    ) -
    (params.kappa.M1 * h.M1 + params.kappa.M2 * h.M2);

  return { q, promised, timeMs: performance.now() - t0 };
}

// ---------- Stage 3: Exact NLP (SOCP) via Fenchel Dual Coordinate Minimization ----------
function solveNLP(params: FactoryParams): {
  q: Record<ProductId, number>;
  promised: number;
  timeMs: number;
} {
  const t0 = performance.now();

  const alpha: Record<MachineId, number> = {
    M1: params.kappa.M1 / Math.sqrt(Math.max(1, params.Hnom.M1)),
    M2: params.kappa.M2 / Math.sqrt(Math.max(1, params.Hnom.M2)),
  };

  // Optimal h_m*(u_m) = argmax_{0 <= h <= H_m} (u_m * h - alpha_m * h^1.5)
  const hStar = (m: MachineId, u: number): number => {
    if (u <= 0) return 0;
    if (alpha[m] <= 1e-12) return params.H[m];
    const hUnconstrained = Math.pow((2 * u) / (3 * alpha[m]), 2);
    return Math.min(params.H[m], hUnconstrained);
  };

  const uMax = 2500;

  // For fixed u2, find unique u1 >= 0 where hStar(M1, u1) - h_M1(q*(u1, u2)) = 0
  const solveU1 = (u2: number): number => {
    const f = (u1: number) => {
      const q = primalQForDual(u1, u2, params);
      return hStar('M1', u1) - computeHours(q, params).M1;
    };
    if (f(0) >= 0) return 0;
    let lo = 0;
    let hi = uMax;
    for (let it = 0; it < 58; it++) {
      const mid = 0.5 * (lo + hi);
      if (f(mid) < 0) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  };

  const solveU2 = (u1: number): number => {
    const f = (u2: number) => {
      const q = primalQForDual(u1, u2, params);
      return hStar('M2', u2) - computeHours(q, params).M2;
    };
    if (f(0) >= 0) return 0;
    let lo = 0;
    let hi = uMax;
    for (let it = 0; it < 58; it++) {
      const mid = 0.5 * (lo + hi);
      if (f(mid) < 0) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  };

  let u1 = params.kappa.M1;
  let u2 = params.kappa.M2;
  for (let pass = 0; pass < 45; pass++) {
    const prev1 = u1;
    const prev2 = u2;
    u1 = solveU1(u2);
    u2 = solveU2(u1);
    if (Math.abs(u1 - prev1) + Math.abs(u2 - prev2) < 1e-11) break;
  }

  const q = primalQForDual(u1, u2, params);
  const h = computeHours(q, params);
  const promised =
    PRODUCTS.reduce(
      (acc, j) => acc + (params.a[j] - params.b[j] * q[j] - params.c[j]) * q[j],
      0
    ) -
    machineWearCost('M1', h.M1, params) -
    machineWearCost('M2', h.M2, params);

  return { q, promised, timeMs: performance.now() - t0 };
}

// ---------- Stage 4: Exact MIP (MISOCP) via Feasible Integer Batch Enumeration ----------
function solveMIP(params: FactoryParams): {
  q: Record<ProductId, number>;
  promised: number;
  nightShiftUsed: boolean;
  enumeratedCount: number;
  feasibleCount: number;
  lattice: LatticePoint[];
  timeMs: number;
} {
  const t0 = performance.now();

  const LA = Math.max(1, Math.round(params.L.A));
  const LB = Math.max(1, Math.round(params.L.B));
  const LC = Math.max(1, Math.round(params.L.C));

  const nMaxA = Math.floor(params.D.A / LA);
  const nMaxB = Math.floor(params.D.B / LB);
  const nMaxC = Math.floor(params.D.C / LC);

  const enumeratedCount = (nMaxA + 1) * (nMaxB + 1) * (nMaxC + 1);
  const extraH = params.nightShift.enabled ? params.nightShift.extraHours : 0;
  const H1Max = params.H.M1 + extraH;
  const H2Max = params.H.M2 + extraH;

  const alpha1 = params.kappa.M1 / Math.sqrt(Math.max(1, params.Hnom.M1));
  const alpha2 = params.kappa.M2 / Math.sqrt(Math.max(1, params.Hnom.M2));

  let bestProfit = -Infinity;
  let bestQ: Record<ProductId, number> = { A: 0, B: 0, C: 0 };
  let bestNightShift = false;
  let feasibleCount = 0;

  // Keep a clean sample of lattice points for 3D rendering (cap around 1800 points for 60 FPS)
  const allFeasible: LatticePoint[] = [];

  for (let nA = 0; nA <= nMaxA; nA++) {
    const qA = nA * LA;
    const h1A = params.t.A.M1 * qA;
    const h2A = params.t.A.M2 * qA;
    if (h1A > H1Max + 1e-9 || h2A > H2Max + 1e-9) break;
    const revA = (params.a.A - params.b.A * qA - params.c.A) * qA;
    const fA = qA > 0 ? params.F.A : 0;

    for (let nB = 0; nB <= nMaxB; nB++) {
      const qB = nB * LB;
      const h1AB = h1A + params.t.B.M1 * qB;
      const h2AB = h2A + params.t.B.M2 * qB;
      if (h1AB > H1Max + 1e-9 || h2AB > H2Max + 1e-9) break;
      const revAB = revA + (params.a.B - params.b.B * qB - params.c.B) * qB;
      const fAB = fA + (qB > 0 ? params.F.B : 0);

      // Upper bound on nC from capacities
      const rem1 = H1Max - h1AB;
      const rem2 = H2Max - h2AB;
      const maxNC1 =
        params.t.C.M1 > 1e-9 ? Math.floor((rem1 + 1e-9) / (params.t.C.M1 * LC)) : nMaxC;
      const maxNC2 =
        params.t.C.M2 > 1e-9 ? Math.floor((rem2 + 1e-9) / (params.t.C.M2 * LC)) : nMaxC;
      const nCEnd = Math.min(nMaxC, maxNC1, maxNC2);

      for (let nC = 0; nC <= nCEnd; nC++) {
        const qC = nC * LC;
        const h1 = h1AB + params.t.C.M1 * qC;
        const h2 = h2AB + params.t.C.M2 * qC;
        const usesNight = h1 > params.H.M1 + 1e-9 || h2 > params.H.M2 + 1e-9;
        if (usesNight && !params.nightShift.enabled) continue;

        const rev = revAB + (params.a.C - params.b.C * qC - params.c.C) * qC;
        const fCost = fAB + (qC > 0 ? params.F.C : 0);
        const machCost = alpha1 * Math.pow(h1, 1.5) + alpha2 * Math.pow(h2, 1.5);
        const shiftCost = usesNight ? params.nightShift.fixedCost : 0;
        const profit = rev - machCost - fCost - shiftCost;

        feasibleCount++;
        if (profit > bestProfit) {
          bestProfit = profit;
          bestQ = { A: qA, B: qB, C: qC };
          bestNightShift = usesNight;
        }

        const activeCount = (qA > 0 ? 1 : 0) + (qB > 0 ? 1 : 0) + (qC > 0 ? 1 : 0);
        allFeasible.push({
          qA,
          qB,
          qC,
          realProfit: profit,
          activeCount,
          nightShift: usesNight,
        });
      }
    }
  }

  // Downsample lattice cleanly if huge (always preserve top-profit points and qC=0 plane points)
  let lattice = allFeasible;
  if (allFeasible.length > 1400) {
    const stride = Math.ceil(allFeasible.length / 1200);
    lattice = allFeasible.filter(
      (pt, idx) =>
        idx % stride === 0 ||
        (pt.qA === bestQ.A && pt.qB === bestQ.B && pt.qC === bestQ.C) ||
        pt.realProfit >= bestProfit - 400
    );
  }

  return {
    q: bestQ,
    promised: bestProfit,
    nightShiftUsed: bestNightShift,
    enumeratedCount,
    feasibleCount,
    lattice,
    timeMs: performance.now() - t0,
  };
}

// ---------- Compute Kelley Outer-Approximation Tangent Cuts for Visual Pedagogical Overlay ----------
function buildKelleyCuts(
  params: FactoryParams,
  mipHours: Record<MachineId, number>
): KelleyCut[] {
  const cuts: KelleyCut[] = [];
  const initFracs = [0.25, 0.5, 0.75, 1.0];
  for (const m of MACHINES) {
    const Hmax = params.H[m] + (params.nightShift.enabled ? params.nightShift.extraHours : 0);
    initFracs.forEach((f, idx) => {
      const hh = Math.max(1e-3, f * Hmax);
      cuts.push({
        machine: m,
        hHat: hh,
        gVal: machineWearCost(m, hh, params),
        slope: machineWearDerivative(m, hh, params),
        iter: idx + 1,
      });
    });
    // Add the exact final Kelley cut at the MIP optimal machine hours
    const hOpt = Math.max(1e-3, mipHours[m]);
    cuts.push({
      machine: m,
      hHat: hOpt,
      gVal: machineWearCost(m, hOpt, params),
      slope: machineWearDerivative(m, hOpt, params),
      iter: 5,
    });
  }
  return cuts;
}

function buildStageSolution(
  id: StageId,
  stageNumber: number,
  title: string,
  shortTitle: string,
  mathClass: string,
  solverLabel: string,
  headline: string,
  blindSpot: string,
  q: Record<ProductId, number>,
  promisedProfit: number,
  solveTimeMs: number,
  params: FactoryParams,
  forceNightShift = false
): StageSolution {
  const reality = evaluateReality(q, params, forceNightShift);
  const hPlanned = computeHours(q, params);
  const activeProducts = PRODUCTS.filter((j) => reality.Q[j] > 0);
  const droppedProducts = PRODUCTS.filter((j) => reality.Q[j] === 0);

  return {
    id,
    stageNumber,
    title,
    shortTitle,
    mathClass,
    solverLabel,
    headline,
    blindSpot,
    q,
    hPlanned,
    promisedProfit,
    reality,
    illusionGap: promisedProfit - reality.realProfit,
    activeProducts,
    droppedProducts,
    solveTimeMs,
  };
}

export function solveAllStages(params: FactoryParams): SolveBundle {
  const tStart = performance.now();

  const lpRes = solveLP(params);
  const qpRes = solveQP(params);
  const nlpRes = solveNLP(params);
  const mipRes = solveMIP(params);

  const lp = buildStageSolution(
    'LP',
    1,
    'Linear Programming',
    '1. LP',
    'Linear Program (Simplex / Vertex)',
    'Exact Polytope Vertex',
    'Assumes fixed catalog prices and flat hourly machine costs.',
    'Saturates demand blindly, crashing clearing prices & ignoring wear, batches, and setup costs.',
    lpRes.q,
    lpRes.promised,
    lpRes.timeMs,
    params
  );

  const qp = buildStageSolution(
    'QP',
    2,
    'Quadratic Programming',
    '2. QP',
    'Concave Quadratic Program',
    'Exact Dual KKT Solver',
    'Adds market price elasticity p(q) = a − b·q to stop flooding the market.',
    'Still underestimates convex h^(3/2) machine overheating and cannot see fixed launch costs.',
    qpRes.q,
    qpRes.promised,
    qpRes.timeMs,
    params
  );

  const nlp = buildStageSolution(
    'NLP',
    3,
    'Nonlinear / SOCP',
    '3. NLP (SOCP)',
    'Second-Order Cone Program',
    'Exact Fenchel Dual / Barrier',
    'Models exact convex machine wear h^(3/2) via two rotated second-order cones.',
    'Continuous variables cannot turn off unprofitable lines (launch cost F) or snap to whole batches.',
    nlpRes.q,
    nlpRes.promised,
    nlpRes.timeMs,
    params
  );

  const mip = buildStageSolution(
    'MIP',
    4,
    'Mixed-Integer (MISOCP)',
    '4. MIP (MISOCP)',
    'Mixed-Integer Second-Order Cone',
    'Global Optimum (Exact Branch/Enum)',
    'Adds binary launch switches y ∈ {0,1} and integer batches q = L·n.',
    'None — Promised Profit equals Real Profit. Exact global optimum verified across all batch combos.',
    mipRes.q,
    mipRes.promised,
    mipRes.timeMs,
    params,
    mipRes.nightShiftUsed
  );

  const ordered: StageSolution[] = [lp, qp, nlp, mip];
  const realProfits = ordered.map((s) => s.reality.realProfit);
  const kelleyCuts = buildKelleyCuts(params, mip.reality.h);

  return {
    stages: { LP: lp, QP: qp, NLP: nlp, MIP: mip },
    ordered,
    mipEnumeratedCount: mipRes.enumeratedCount,
    mipFeasibleCount: mipRes.feasibleCount,
    feasibleLattice: mipRes.lattice,
    kelleyCuts,
    totalSolveMs: performance.now() - tStart,
    maxRealProfit: Math.max(...realProfits),
    minRealProfit: Math.min(...realProfits),
  };
}
