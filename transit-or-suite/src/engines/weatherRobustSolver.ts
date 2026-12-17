export type WeatherScenarioId = 'clear' | 'heatwave' | 'ice' | 'flood';
export type StrategyId = 'deterministic' | 'stochastic' | 'robust';

export interface WeatherParams {
  probs: Record<WeatherScenarioId, number>; // raw weights, normalized internally
  riskAversion: number; // 0 (risk-neutral) .. 1 (pure max-min robust)
  fleetBudget: number; // total equivalent vehicles (30..55)
}

export interface CorridorSpec {
  id: string;
  name: string;
  demand: number; // thousands of pax/day
  vulnerability: Record<WeatherScenarioId, { tram: number; ebus: number; shuttle: number }>;
}

export interface FleetPlan {
  id: StrategyId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  allocation: { tram: number; ebus: number; shuttle: number }; // sum = fleetBudget
  scenarioServicePct: Record<WeatherScenarioId, number>; // % of passenger demand served
  scenarioRegretPct: Record<WeatherScenarioId, number>; // gap vs best possible in that scenario
  expectedServicePct: number;
  worstCaseServicePct: number;
  maxRegretPct: number;
  operatingCostK: number; // k€/day
  cvarServicePct: number;
  solveTimeMs: number;
}

export interface WeatherRobustResult {
  normalizedProbs: Record<WeatherScenarioId, number>;
  scenarios: { id: WeatherScenarioId; name: string; severity: string; color: string; impact: string }[];
  corridors: CorridorSpec[];
  plans: Record<StrategyId, FleetPlan>;
  ordered: FleetPlan[];
}

export const WEATHER_SCENARIOS: {
  id: WeatherScenarioId;
  name: string;
  severity: string;
  color: string;
  impact: string;
}[] = [
  {
    id: 'clear',
    name: 'Clear Normal Day',
    severity: 'Nominal',
    color: '#34d399',
    impact: 'Full tram & e-bus efficiency; trams deliver highest passenger capacity per unit.',
  },
  {
    id: 'heatwave',
    name: 'Heatwave (42°C)',
    severity: 'Moderate',
    color: '#f59e0b',
    impact: 'Catenary thermal sag slows trams (−22%); AC load drains e-bus battery range (−28%).',
  },
  {
    id: 'ice',
    name: 'Freezing Rain / Ice',
    severity: 'Severe',
    color: '#38bdf8',
    impact: 'Overhead wire icing cuts tram throughput (−62%); hillside e-buses slip (−35%).',
  },
  {
    id: 'flood',
    name: 'Flash Flood & Gale',
    severity: 'Extreme',
    color: '#f43f5e',
    impact: 'Riverfront tram flooded (−75% capacity); only reroutable reserve shuttles stay agile.',
  },
];

export const CORRIDORS: CorridorSpec[] = [
  {
    id: 'C1',
    name: 'Riverfront Tram Spine',
    demand: 42,
    vulnerability: {
      clear: { tram: 1.0, ebus: 0.72, shuttle: 0.58 },
      heatwave: { tram: 0.78, ebus: 0.55, shuttle: 0.56 },
      ice: { tram: 0.36, ebus: 0.48, shuttle: 0.54 },
      flood: { tram: 0.22, ebus: 0.38, shuttle: 0.52 },
    },
  },
  {
    id: 'C2',
    name: 'Hillside E-Bus Express',
    demand: 26,
    vulnerability: {
      clear: { tram: 0.85, ebus: 0.82, shuttle: 0.62 },
      heatwave: { tram: 0.70, ebus: 0.58, shuttle: 0.60 },
      ice: { tram: 0.42, ebus: 0.44, shuttle: 0.56 },
      flood: { tram: 0.50, ebus: 0.48, shuttle: 0.56 },
    },
  },
  {
    id: 'C3',
    name: 'Cross-City Orbital',
    demand: 20,
    vulnerability: {
      clear: { tram: 0.92, ebus: 0.78, shuttle: 0.60 },
      heatwave: { tram: 0.74, ebus: 0.56, shuttle: 0.58 },
      ice: { tram: 0.40, ebus: 0.50, shuttle: 0.55 },
      flood: { tram: 0.35, ebus: 0.45, shuttle: 0.54 },
    },
  },
  {
    id: 'C4',
    name: 'Hospital & Airport Link',
    demand: 12,
    vulnerability: {
      clear: { tram: 0.80, ebus: 0.76, shuttle: 0.65 },
      heatwave: { tram: 0.70, ebus: 0.54, shuttle: 0.63 },
      ice: { tram: 0.45, ebus: 0.48, shuttle: 0.62 },
      flood: { tram: 0.30, ebus: 0.42, shuttle: 0.60 },
    },
  },
];

// Effective network capacity (in thousands of pax) delivered by fleet mix (tram, ebus, shuttle) under scenario w
// Includes diminishing returns on tram-only saturation and recourse rerouting bonus for flexible shuttles!
function evaluateScenarioService(
  tram: number,
  ebus: number,
  shuttle: number,
  w: WeatherScenarioId
): number {
  const totalDemand = CORRIDORS.reduce((s, c) => s + c.demand, 0); // 100k pax
  // Mode base capacities (k pax/day per vehicle unit): Tram = 3.2, E-Bus = 2.5, All-Weather Shuttle = 2.05
  // Under severe weather, trams suffer sharp degradation while shuttles can be dynamically rerouted (2nd-stage recourse!)
  const modeMult: Record<WeatherScenarioId, { tram: number; ebus: number; shuttle: number }> = {
    clear: { tram: 3.25, ebus: 2.45, shuttle: 1.95 },
    heatwave: { tram: 2.52, ebus: 1.75, shuttle: 1.90 },
    ice: { tram: 1.15, ebus: 1.55, shuttle: 1.88 },
    flood: { tram: 0.78, ebus: 1.38, shuttle: 1.96 },
  };
  const m = modeMult[w];
  // Second-stage recourse synergy: shuttles bridge broken tram segments when both exist!
  const bridgeSynergy =
    w === 'ice' || w === 'flood' ? Math.min(tram, shuttle) * 0.42 : 0;

  const cap = tram * m.tram + ebus * m.ebus + shuttle * m.shuttle + bridgeSynergy;
  // Smooth saturation up to 100% of total demand
  const served = totalDemand * (1 - Math.exp(-cap / (totalDemand * 0.44)));
  return Math.min(100, Math.max(0, (served / totalDemand) * 100));
}

export function solveWeatherRobust(params: WeatherParams): WeatherRobustResult {
  const t0 = performance.now();
  const sumP =
    params.probs.clear +
    params.probs.heatwave +
    params.probs.ice +
    params.probs.flood || 1;

  const normalizedProbs: Record<WeatherScenarioId, number> = {
    clear: params.probs.clear / sumP,
    heatwave: params.probs.heatwave / sumP,
    ice: params.probs.ice / sumP,
    flood: params.probs.flood / sumP,
  };

  const B = Math.max(20, Math.round(params.fleetBudget));
  const ids: WeatherScenarioId[] = ['clear', 'heatwave', 'ice', 'flood'];

  // Enumerate all feasible integer fleet allocations (tram + ebus + shuttle = B, min 4 of each base mode for network realism)
  const candidates: {
    tram: number;
    ebus: number;
    shuttle: number;
    service: Record<WeatherScenarioId, number>;
    expected: number;
    worst: number;
    costK: number;
  }[] = [];

  const bestPerScenario: Record<WeatherScenarioId, number> = {
    clear: 0,
    heatwave: 0,
    ice: 0,
    flood: 0,
  };

  for (let tram = 4; tram <= B - 4; tram++) {
    for (let ebus = 4; ebus <= B - tram; ebus++) {
      const shuttle = B - tram - ebus;
      const service: Record<WeatherScenarioId, number> = {
        clear: evaluateScenarioService(tram, ebus, shuttle, 'clear'),
        heatwave: evaluateScenarioService(tram, ebus, shuttle, 'heatwave'),
        ice: evaluateScenarioService(tram, ebus, shuttle, 'ice'),
        flood: evaluateScenarioService(tram, ebus, shuttle, 'flood'),
      };
      for (const id of ids) {
        if (service[id] > bestPerScenario[id]) bestPerScenario[id] = service[id];
      }
      const expected = ids.reduce((s, id) => s + normalizedProbs[id] * service[id], 0);
      const worst = Math.min(service.clear, service.heatwave, service.ice, service.flood);
      // Daily opex (k€): Tram = 1.6, E-Bus = 1.35, Reserve Shuttle = 1.85 (standby readiness premium)
      const costK = tram * 1.6 + ebus * 1.35 + shuttle * 1.85;
      candidates.push({ tram, ebus, shuttle, service, expected, worst, costK });
    }
  }

  // 1. Deterministic: maximizes Clear-day service minus tiny cost tie-breaker
  const detCand = candidates.reduce((best, cur) =>
    cur.service.clear - cur.costK * 0.04 > best.service.clear - best.costK * 0.04 ? cur : best
  );

  // 2. Two-Stage Stochastic: maximizes Expected Service across scenario probabilities (minus tiny opex tie-breaker)
  const stochCand = candidates.reduce((best, cur) =>
    cur.expected - cur.costK * 0.03 > best.expected - best.costK * 0.03 ? cur : best
  );

  // 3. Robust Min-Max Regret / CVaR: blends Expected Service with Worst-Case Service & Min-Max Regret via riskAversion
  const lam = params.riskAversion;
  const scoreRobust = (c: (typeof candidates)[number]) => {
    const maxReg = Math.max(...ids.map((id) => bestPerScenario[id] - c.service[id]));
    return (1 - lam) * c.expected + lam * (0.65 * c.worst - 0.35 * maxReg) - c.costK * 0.02;
  };
  const robCand = candidates.reduce((best, cur) =>
    scoreRobust(cur) > scoreRobust(best) ? cur : best
  );

  const elapsed = performance.now() - t0;

  const pack = (
    id: StrategyId,
    name: string,
    shortName: string,
    badge: string,
    description: string,
    cand: (typeof candidates)[number]
  ): FleetPlan => {
    const regret: Record<WeatherScenarioId, number> = {
      clear: Math.max(0, bestPerScenario.clear - cand.service.clear),
      heatwave: Math.max(0, bestPerScenario.heatwave - cand.service.heatwave),
      ice: Math.max(0, bestPerScenario.ice - cand.service.ice),
      flood: Math.max(0, bestPerScenario.flood - cand.service.flood),
    };
    // CVaR_0.85 of service (mean of the worst 15% in probability), Rockafellar-Uryasev:
    // max over eta of eta - E[(eta - Q)+] / 0.15, attained at a scenario value (piecewise linear concave in eta)
    const F = (eta: number) =>
      eta - ids.reduce((s, k) => s + normalizedProbs[k] * Math.max(0, eta - cand.service[k]), 0) / 0.15;
    const cvar = Math.max(...ids.map((k) => F(cand.service[k])));
    return {
      id,
      name,
      shortName,
      badge,
      description,
      allocation: { tram: cand.tram, ebus: cand.ebus, shuttle: cand.shuttle },
      scenarioServicePct: cand.service,
      scenarioRegretPct: regret,
      expectedServicePct: cand.expected,
      worstCaseServicePct: cand.worst,
      maxRegretPct: Math.max(...Object.values(regret)),
      operatingCostK: cand.costK,
      cvarServicePct: cvar,
      solveTimeMs: elapsed / 3,
    };
  };

  const deterministic = pack(
    'deterministic',
    'Deterministic (Clear-Day Plan)',
    'Deterministic',
    'Fragile',
    'Optimizes purely for nominal weather: maximizes tram share, leaving almost no reroutable shuttles when ice or floods hit.',
    detCand
  );
  const stochastic = pack(
    'stochastic',
    'Two-Stage Stochastic (EV)',
    'Stochastic',
    'Balanced EV',
    'Balances expected service across weather probabilities with second-stage shuttle-bridge recourse.',
    stochCand
  );
  const robust = pack(
    'robust',
    'Robust / CVaR Min-Max',
    'Robust CVaR',
    'Climate-Proof',
    'Protects worst-case essential mobility under extreme ice/flood scenarios while bounding maximum regret.',
    robCand
  );

  return {
    normalizedProbs,
    scenarios: WEATHER_SCENARIOS,
    corridors: CORRIDORS,
    plans: { deterministic, stochastic, robust },
    ordered: [deterministic, stochastic, robust],
  };
}
