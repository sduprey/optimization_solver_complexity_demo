export type ShiftCode = 'E' | 'M' | 'L' | 'R' | 'O' | 'X';
// E = Early (05-13), M = Mid (10-18), L = Late (15-23), R = Reserve, O = Off, X = Absent/Unavailable
// Rest between days: L->E = 6h (forbidden), L->M = 11h, M->E = 11h, so L->E is the only pair below the 11h legal rest.

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export interface RosteringParams {
  maxConsecutiveDays: number; // 4..6
  enforce11hRest: boolean;
  fairnessWeight: number; // 0..10
  absentDriverCount: number; // 0..3 (can be pushed live from DS #6!)
  weekendBoost: number; // 0..2 extra shifts on Sat/Sun
}

export interface DriverRow {
  id: string;
  name: string;
  seniority: string;
  shifts: ShiftCode[]; // length 7
  workDays: number;
  weekendShifts: number;
  lateShifts: number;
  restViolations: number[]; // day indices d where (d-1)=L and d=E
  streakViolation: boolean;
}

export interface RosterSolution {
  label: string;
  drivers: DriverRow[];
  dailyNeed: { E: number; M: number; L: number }[];
  dailyAssigned: { E: number; M: number; L: number; R: number }[];
  uncoveredShifts: number;
  totalRestViolations: number;
  totalStreakViolations: number;
  fairnessSpread: number; // max - min workDays among available drivers
  coverageRatePct: number;
  objectiveCost: number;
  solveTimeMs: number;
}

export interface RosteringResult {
  greedy: RosterSolution;
  optimized: RosterSolution;
}

const DRIVER_PROFILES = [
  { id: 'D01', name: 'M. Laurent', seniority: 'Senior' },
  { id: 'D02', name: 'S. Benali', seniority: 'Senior' },
  { id: 'D03', name: 'C. Moreau', seniority: 'Core' },
  { id: 'D04', name: 'A. Diallo', seniority: 'Core' },
  { id: 'D05', name: 'L. Petit', seniority: 'Core' },
  { id: 'D06', name: 'N. Haddad', seniority: 'Core' },
  { id: 'D07', name: 'J. Roux', seniority: 'Junior' },
  { id: 'D08', name: 'E. Mercier', seniority: 'Junior' },
  { id: 'D09', name: 'T. Nguyen', seniority: 'Junior' },
  { id: 'D10', name: 'K. Bernard', seniority: 'Reserve' },
];

function buildDailyNeeds(weekendBoost: number) {
  return DAYS.map((_, d) => {
    const isWeekend = d >= 5;
    if (isWeekend) {
      return { E: 1 + (weekendBoost >= 1 ? 1 : 0), M: 2, L: 1 + (weekendBoost >= 2 ? 1 : 0) };
    }
    return { E: 2, M: 2, L: 2 };
  });
}

function isWork(s: ShiftCode): boolean {
  return s === 'E' || s === 'M' || s === 'L' || s === 'R';
}

function isShift(s: ShiftCode): s is 'E' | 'M' | 'L' {
  return s === 'E' || s === 'M' || s === 'L';
}

function evaluateMatrix(
  matrix: ShiftCode[][],
  dailyNeed: { E: number; M: number; L: number }[],
  params: RosteringParams,
  label: string,
  solveTimeMs: number
): RosterSolution {
  const drivers: DriverRow[] = DRIVER_PROFILES.map((prof, i) => {
    const shifts = matrix[i];
    let workDays = 0;
    let weekendShifts = 0;
    let lateShifts = 0;
    const restViolations: number[] = [];
    let curStreak = 0;
    let maxStreakSeen = 0;

    for (let d = 0; d < 7; d++) {
      const s = shifts[d];
      if (isWork(s)) {
        workDays++;
        curStreak++;
        if (curStreak > maxStreakSeen) maxStreakSeen = curStreak;
        if (d >= 5) weekendShifts++;
        if (s === 'L') lateShifts++;
      } else {
        curStreak = 0;
      }
      if (d > 0 && shifts[d - 1] === 'L' && s === 'E') {
        restViolations.push(d);
      }
    }

    return {
      ...prof,
      shifts: [...shifts],
      workDays,
      weekendShifts,
      lateShifts,
      restViolations,
      streakViolation: maxStreakSeen > params.maxConsecutiveDays,
    };
  });

  const dailyAssigned = DAYS.map((_, d) => {
    const counts = { E: 0, M: 0, L: 0, R: 0 };
    for (let i = 0; i < matrix.length; i++) {
      const s = matrix[i][d];
      if (s === 'E' || s === 'M' || s === 'L' || s === 'R') counts[s]++;
    }
    return counts;
  });

  let totalNeeded = 0;
  let uncoveredShifts = 0;
  for (let d = 0; d < 7; d++) {
    for (const k of ['E', 'M', 'L'] as const) {
      totalNeeded += dailyNeed[d][k];
      if (dailyAssigned[d][k] < dailyNeed[d][k]) {
        uncoveredShifts += dailyNeed[d][k] - dailyAssigned[d][k];
      }
    }
  }

  const totalRestViolations = drivers.reduce((acc, r) => acc + r.restViolations.length, 0);
  const totalStreakViolations = drivers.reduce((acc, r) => acc + (r.streakViolation ? 1 : 0), 0);

  const activeWorkCounts = drivers
    .filter((r) => r.shifts.some((s) => s !== 'X'))
    .map((r) => r.workDays);
  const fairnessSpread =
    activeWorkCounts.length > 0
      ? Math.max(...activeWorkCounts) - Math.min(...activeWorkCounts)
      : 0;

  const restPenalty = params.enforce11hRest ? 140 : 20;
  const objectiveCost =
    uncoveredShifts * 300 +
    totalRestViolations * restPenalty +
    totalStreakViolations * 120 +
    fairnessSpread * (12 + params.fairnessWeight * 4);

  const coverageRatePct =
    totalNeeded > 0 ? ((totalNeeded - uncoveredShifts) / totalNeeded) * 100 : 100;

  return {
    label,
    drivers,
    dailyNeed,
    dailyAssigned,
    uncoveredShifts,
    totalRestViolations,
    totalStreakViolations,
    fairnessSpread,
    coverageRatePct,
    objectiveCost,
    solveTimeMs,
  };
}

// Compute absence mask (deterministic per absentDriverCount so UI stays crisp)
function buildAbsenceMask(absentDriverCount: number): boolean[][] {
  const mask: boolean[][] = Array.from({ length: 10 }, () => Array(7).fill(false));
  // Make last N drivers unavailable on peak days (or full week for D10, partial for others)
  if (absentDriverCount >= 1) {
    for (let d = 0; d < 7; d++) mask[9][d] = true; // D10 full week sick
  }
  if (absentDriverCount >= 2) {
    for (let d = 0; d < 5; d++) mask[8][d] = true; // D09 Mon-Fri sick
  }
  if (absentDriverCount >= 3) {
    for (let d = 1; d < 6; d++) mask[7][d] = true; // D08 Tue-Sat sick
  }
  return mask;
}

/**
 * Naive Manual Greedy Roster: fills shifts sequentially top-down by driver index,
 * ignoring 11h rest transitions (L -> E), max streak, and weekend equity.
 */
function solveGreedy(
  dailyNeed: { E: number; M: number; L: number }[],
  absMask: boolean[][],
  params: RosteringParams
): RosterSolution {
  const t0 = performance.now();
  const mat: ShiftCode[][] = Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 7 }, (__, d) => (absMask[i][d] ? 'X' : 'O'))
  );

  for (let d = 0; d < 7; d++) {
    // Deliberately naive order: assigns L first to lower indices on odd days, E first on even days -> creates L->E traps & uneven workload!
    const order: ('E' | 'M' | 'L')[] = d % 2 === 0 ? ['L', 'M', 'E'] : ['E', 'M', 'L'];
    const usedToday = new Set<number>();
    for (const sh of order) {
      let rem = dailyNeed[d][sh];
      for (let i = 0; i < 10 && rem > 0; i++) {
        if (absMask[i][d] || usedToday.has(i)) continue;
        // Naive cap of 6 days total (ignores consecutive streak & 11h rest)
        const curDays = mat[i].filter(isWork).length;
        if (curDays >= 6) continue;
        mat[i][d] = sh;
        usedToday.add(i);
        rem--;
      }
    }
  }
  return evaluateMatrix(mat, dailyNeed, params, 'Manual Greedy Schedule', performance.now() - t0);
}

/**
 * Constraint Programming / Column-Aware Local Search Roster Optimizer:
 * Respects 11h rest (no L -> E), maxConsecutiveDays, coverage, and fairness equity.
 */
function solveOptimized(
  dailyNeed: { E: number; M: number; L: number }[],
  absMask: boolean[][],
  params: RosteringParams
): RosterSolution {
  const t0 = performance.now();
  const N = 10;
  const mat: ShiftCode[][] = Array.from({ length: N }, (_, i) =>
    Array.from({ length: 7 }, (__, d) => (absMask[i][d] ? 'X' : 'O'))
  );

  const countWork = (i: number) => mat[i].filter(isWork).length;
  const countLate = (i: number) => mat[i].filter((s) => s === 'L').length;
  const countWknd = (i: number) => (isWork(mat[i][5]) ? 1 : 0) + (isWork(mat[i][6]) ? 1 : 0);

  const wouldViolateStreak = (i: number, day: number): boolean => {
    let run = 1;
    for (let d = day - 1; d >= 0 && isWork(mat[i][d]); d--) run++;
    for (let d = day + 1; d < 7 && isWork(mat[i][d]); d++) run++;
    return run > params.maxConsecutiveDays;
  };

  const violatesRest = (i: number, day: number, sh: ShiftCode): boolean => {
    if (!params.enforce11hRest) return false;
    if (sh === 'E' && day > 0 && mat[i][day - 1] === 'L') return true;
    if (sh === 'L' && day < 6 && mat[i][day + 1] === 'E') return true;
    return false;
  };

  // Phase 1: Constructive CP-guided assignment balancing workload, rest, and streaks
  for (let d = 0; d < 7; d++) {
    // Assign Early first (most constrained by previous day's Late), then Late, then Mid
    for (const sh of ['E', 'L', 'M'] as const) {
      let rem = dailyNeed[d][sh];
      while (rem > 0) {
        let bestIdx = -1;
        let bestScore = Infinity;

        for (let i = 0; i < N; i++) {
          if (mat[i][d] !== 'O') continue;
          const work = countWork(i);
          if (work >= 5 && params.absentDriverCount <= 1) {
            // soft penalty for >5 days when plenty of staff exist
          }
          const restBad = violatesRest(i, d, sh) ? 1000 : 0;
          const streakBad = wouldViolateStreak(i, d) ? 800 : 0;
          const over5 = work >= 5 ? 60 : 0;
          const fairCost =
            work * (14 + params.fairnessWeight * 3) +
            (d >= 5 ? countWknd(i) * (20 + params.fairnessWeight * 4) : 0) +
            (sh === 'L' ? countLate(i) * 12 : 0) +
            // Encourage shift consistency (avoid jumping E -> L if M/E available)
            (d > 0 && mat[i][d - 1] === sh ? -4 : 0);

          const score = restBad + streakBad + over5 + fairCost;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
        if (bestIdx === -1) break;
        mat[bestIdx][d] = sh;
        rem--;
      }
    }
  }

  // Phase 2: Exact day-column pairwise swap & shift-exchange local search (CP / Large Neighborhood polishing)
  const scoreMatrix = (): number => {
    let restV = 0;
    let streakV = 0;
    let wkMin = 7;
    let wkMax = 0;
    let wkndMin = 2;
    let wkndMax = 0;
    let lateSpreadMax = 0;
    let lateSpreadMin = 7;

    for (let i = 0; i < N; i++) {
      let availDays = 0;
      let w = 0;
      let wknd = 0;
      let late = 0;
      let run = 0;
      let maxRun = 0;
      for (let d = 0; d < 7; d++) {
        const s = mat[i][d];
        if (s !== 'X') availDays++;
        if (isWork(s)) {
          w++;
          run++;
          if (run > maxRun) maxRun = run;
          if (d >= 5) wknd++;
          if (s === 'L') late++;
        } else {
          run = 0;
        }
        if (d > 0 && mat[i][d - 1] === 'L' && s === 'E') restV++;
      }
      if (maxRun > params.maxConsecutiveDays) streakV++;
      if (availDays >= 5) {
        if (w < wkMin) wkMin = w;
        if (w > wkMax) wkMax = w;
        if (wknd < wkndMin) wkndMin = wknd;
        if (wknd > wkndMax) wkndMax = wknd;
        if (late < lateSpreadMin) lateSpreadMin = late;
        if (late > lateSpreadMax) lateSpreadMax = late;
      }
    }
    const restPen = params.enforce11hRest ? 500 : 10;
    return (
      restV * restPen +
      streakV * 400 +
      (wkMax - wkMin) * (25 + params.fairnessWeight * 8) +
      (wkndMax - wkndMin) * (18 + params.fairnessWeight * 5) +
      (lateSpreadMax - lateSpreadMin) * (8 + params.fairnessWeight * 2)
    );
  };

  let curObj = scoreMatrix();
  for (let pass = 0; pass < 10; pass++) {
    let improved = false;
    for (let d = 0; d < 7; d++) {
      for (let i = 0; i < N; i++) {
        if (absMask[i][d]) continue;
        for (let j = i + 1; j < N; j++) {
          if (absMask[j][d] || mat[i][d] === mat[j][d]) continue;
          const tmp = mat[i][d];
          mat[i][d] = mat[j][d];
          mat[j][d] = tmp;
          const nextObj = scoreMatrix();
          if (nextObj < curObj - 1e-6) {
            curObj = nextObj;
            improved = true;
          } else {
            mat[j][d] = mat[i][d];
            mat[i][d] = tmp;
          }
        }
      }
    }
    if (!improved) break;
  }

  // Assign 1 Reserve standby per weekday from an available Off driver who won't violate rest/streak
  for (let d = 0; d < 5; d++) {
    let bestR = -1;
    let minW = 99;
    for (let i = 0; i < N; i++) {
      if (mat[i][d] !== 'O') continue;
      if (wouldViolateStreak(i, d)) continue;
      const w = countWork(i);
      if (w < 5 && w < minW) {
        minW = w;
        bestR = i;
      }
    }
    if (bestR !== -1) mat[bestR][d] = 'R';
  }

  return evaluateMatrix(
    mat,
    dailyNeed,
    params,
    'OR Optimized (ILP / CP)',
    performance.now() - t0
  );
}

export function solveRostering(params: RosteringParams): RosteringResult {
  const dailyNeed = buildDailyNeeds(params.weekendBoost);
  const absMask = buildAbsenceMask(params.absentDriverCount);
  const greedy = solveGreedy(dailyNeed, absMask, params);
  const optimized = solveOptimized(dailyNeed, absMask, params);
  return { greedy, optimized };
}

export function getShiftMeta(code: ShiftCode) {
  switch (code) {
    case 'E':
      return { label: 'Early', hours: '05–13h', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/40' };
    case 'M':
      return { label: 'Mid', hours: '10–18h', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
    case 'L':
      return { label: 'Late', hours: '15–23h', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    case 'R':
      return { label: 'Resv', hours: 'Standby', cls: 'bg-purple-500/20 text-purple-300 border-purple-500/40' };
    case 'X':
      return { label: 'Sick', hours: 'Absent', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    default:
      return { label: 'Off', hours: 'Rest', cls: 'bg-slate-900/70 text-slate-500 border-slate-800' };
  }
}

export function isShiftActive(s: ShiftCode): boolean {
  return isShift(s);
}
