export type AgentSkill = 'Safety' | 'Tech' | 'Info';

export interface TransitStation {
  id: string;
  name: string;
  x: number; // 0..600 SVG coords
  y: number; // 0..360 SVG coords
  lines: ('L1' | 'L2' | 'L3')[];
}

export interface FieldAgent {
  id: string;
  name: string;
  skill: AgentSkill;
  homeStation: string;
}

export interface ActiveIncident {
  stationId: string;
  type: string;
  requiredSkill: AgentSkill;
  severity: number; // 1..10
}

export interface DispatchAssignment {
  agentId: string;
  agentName: string;
  agentSkill: AgentSkill;
  fromStation: string;
  toStation: string;
  travelMin: number;
  skillMatch: boolean;
  severityCovered: number;
}

export interface DispatchSolution {
  label: string;
  assignments: DispatchAssignment[];
  uncoveredStations: string[];
  weightedCoveragePct: number;
  incidentsCovered: number;
  totalIncidents: number;
  avgResponseMin: number;
  skillMatchPct: number;
  objectiveScore: number;
  solveTimeMs: number;
}

export interface DispatchResult {
  stations: TransitStation[];
  edges: [string, string, number][]; // [from, to, travelMin]
  agents: FieldAgent[];
  greedy: DispatchSolution;
  optimal: DispatchSolution;
}

export const NETWORK_STATIONS: TransitStation[] = [
  { id: 'S1', name: 'West Gate', x: 68, y: 180, lines: ['L1'] },
  { id: 'S2', name: 'Canal Plaza', x: 165, y: 180, lines: ['L1', 'L3'] },
  { id: 'S3', name: 'Central Hub', x: 295, y: 180, lines: ['L1', 'L2'] },
  { id: 'S4', name: 'Opera Sq', x: 425, y: 180, lines: ['L1', 'L3'] },
  { id: 'S5', name: 'East Depot', x: 535, y: 180, lines: ['L1'] },
  { id: 'S6', name: 'North Stadium', x: 295, y: 52, lines: ['L2'] },
  { id: 'S7', name: 'University', x: 295, y: 116, lines: ['L2', 'L3'] },
  { id: 'S8', name: 'Hospital', x: 295, y: 248, lines: ['L2', 'L3'] },
  { id: 'S9', name: 'South Harbor', x: 295, y: 312, lines: ['L2'] },
  { id: 'S10', name: 'Tech Park', x: 165, y: 92, lines: ['L3'] },
  { id: 'S11', name: 'Old Town', x: 425, y: 92, lines: ['L3'] },
  { id: 'S12', name: 'Airport Rail', x: 425, y: 268, lines: ['L3'] },
];

export const NETWORK_EDGES: [string, string, number][] = [
  // L1 East-West
  ['S1', 'S2', 4],
  ['S2', 'S3', 4],
  ['S3', 'S4', 4],
  ['S4', 'S5', 4],
  // L2 North-South
  ['S6', 'S7', 3],
  ['S7', 'S3', 3],
  ['S3', 'S8', 3],
  ['S8', 'S9', 4],
  // L3 Orbital Ring
  ['S10', 'S7', 4],
  ['S7', 'S11', 4],
  ['S11', 'S4', 4],
  ['S4', 'S12', 4],
  ['S12', 'S8', 5],
  ['S8', 'S2', 5],
  ['S2', 'S10', 4],
];

export const FIELD_AGENTS: FieldAgent[] = [
  { id: 'A1', name: 'Unit Alpha', skill: 'Tech', homeStation: 'S3' },
  { id: 'A2', name: 'Unit Bravo', skill: 'Safety', homeStation: 'S2' },
  { id: 'A3', name: 'Unit Charlie', skill: 'Info', homeStation: 'S4' },
  { id: 'A4', name: 'Unit Delta', skill: 'Tech', homeStation: 'S7' },
  { id: 'A5', name: 'Unit Echo', skill: 'Safety', homeStation: 'S8' },
  { id: 'A6', name: 'Unit Foxtrot', skill: 'Info', homeStation: 'S1' },
];

export const DEFAULT_INCIDENTS: ActiveIncident[] = [
  { stationId: 'S6', type: 'Crowd Surge', requiredSkill: 'Safety', severity: 10 },
  { stationId: 'S5', type: 'Switch Signal Fault', requiredSkill: 'Tech', severity: 9 },
  { stationId: 'S12', type: 'Airport Info Outage', requiredSkill: 'Info', severity: 7 },
  { stationId: 'S10', type: 'Power Sub-Station Trip', requiredSkill: 'Tech', severity: 8 },
  { stationId: 'S9', type: 'Platform Safety Alert', requiredSkill: 'Safety', severity: 8 },
];

// All-pairs shortest path (Floyd-Warshall) on the 12-station transit graph
function computeTravelTimes(): Record<string, Record<string, number>> {
  const ids = NETWORK_STATIONS.map((s) => s.id);
  const dist: Record<string, Record<string, number>> = {};
  for (const i of ids) {
    dist[i] = {};
    for (const j of ids) {
      dist[i][j] = i === j ? 0 : 999;
    }
  }
  for (const [u, v, w] of NETWORK_EDGES) {
    dist[u][v] = Math.min(dist[u][v], w);
    dist[v][u] = Math.min(dist[v][u], w);
  }
  for (const k of ids) {
    for (const i of ids) {
      for (const j of ids) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  return dist;
}

const TRAVEL_TIMES = computeTravelTimes();

function assignmentUtility(
  agent: FieldAgent,
  inc: ActiveIncident,
  travelMin: number,
  maxResponseMin: number,
  requireSkillMatch: boolean
): number {
  if (travelMin > maxResponseMin) return -1e9;
  const match = agent.skill === inc.requiredSkill;
  if (requireSkillMatch && !match) return -1e9;
  const skillBonus = match ? 28 : -10;
  return inc.severity * 12 + skillBonus - travelMin * 2.2;
}

function summarizeDispatch(
  label: string,
  assignments: DispatchAssignment[],
  incidents: ActiveIncident[],
  solveTimeMs: number
): DispatchSolution {
  const coveredSet = new Set(assignments.map((a) => a.toStation));
  const uncoveredStations = incidents
    .filter((i) => !coveredSet.has(i.stationId))
    .map((i) => i.stationId);

  const totalSeverity = incidents.reduce((s, i) => s + i.severity, 0) || 1;
  const coveredSeverity = assignments.reduce(
    (s, a) => s + a.severityCovered * (a.skillMatch ? 1 : 0.65),
    0
  );
  const weightedCoveragePct = Math.min(100, (coveredSeverity / totalSeverity) * 100);
  const avgResponseMin =
    assignments.length > 0
      ? assignments.reduce((s, a) => s + a.travelMin, 0) / assignments.length
      : 0;
  const skillMatches = assignments.filter((a) => a.skillMatch).length;
  const skillMatchPct =
    assignments.length > 0 ? (skillMatches / assignments.length) * 100 : 100;

  const objectiveScore = assignments.reduce(
    (s, a) => s + a.severityCovered * 12 + (a.skillMatch ? 28 : -10) - a.travelMin * 2.2,
    0
  );

  return {
    label,
    assignments,
    uncoveredStations,
    weightedCoveragePct,
    incidentsCovered: assignments.length,
    totalIncidents: incidents.length,
    avgResponseMin,
    skillMatchPct,
    objectiveScore,
    solveTimeMs,
  };
}

/**
 * Greedy Nearest-Agent Dispatch: assigns closest available agent to incidents in order,
 * often causing skill mismatches or stranding high-severity distant incidents.
 */
function solveGreedyDispatch(
  incidents: ActiveIncident[],
  maxResponseMin: number
): DispatchSolution {
  const t0 = performance.now();
  const usedAgents = new Set<string>();
  const assignments: DispatchAssignment[] = [];

  // Process incidents in station order (typical FIFO radio-call handling)
  for (const inc of incidents) {
    let bestAgent: FieldAgent | null = null;
    let bestDist = Infinity;
    for (const ag of FIELD_AGENTS) {
      if (usedAgents.has(ag.id)) continue;
      const d = TRAVEL_TIMES[ag.homeStation][inc.stationId];
      if (d <= maxResponseMin && d < bestDist) {
        bestDist = d;
        bestAgent = ag;
      }
    }
    if (bestAgent) {
      usedAgents.add(bestAgent.id);
      assignments.push({
        agentId: bestAgent.id,
        agentName: bestAgent.name,
        agentSkill: bestAgent.skill,
        fromStation: bestAgent.homeStation,
        toStation: inc.stationId,
        travelMin: bestDist,
        skillMatch: bestAgent.skill === inc.requiredSkill,
        severityCovered: inc.severity,
      });
    }
  }
  return summarizeDispatch('Nearest-Agent Greedy (FIFO)', assignments, incidents, performance.now() - t0);
}

/**
 * Exact Branch-and-Bound Assignment / Max-Coverage MIP Solver:
 * Finds globally optimal bijection between field agents and active incidents under T_max & skills.
 */
function solveOptimalDispatch(
  incidents: ActiveIncident[],
  maxResponseMin: number,
  requireSkillMatch: boolean
): DispatchSolution {
  const t0 = performance.now();
  const nInc = incidents.length;
  const nAg = FIELD_AGENTS.length;

  let bestScore = -1e9;
  let bestChoice: (number | null)[] = Array(nInc).fill(null);
  const currentChoice: (number | null)[] = Array(nInc).fill(null);
  const used = Array(nAg).fill(false);

  // Precompute upper bound per incident for fast Branch-and-Bound pruning
  const maxIncVal = incidents.map((inc) => inc.severity * 12 + 28);
  const suffixUB = Array(nInc + 1).fill(0);
  for (let i = nInc - 1; i >= 0; i--) suffixUB[i] = suffixUB[i + 1] + maxIncVal[i];

  const dfs = (idx: number, accScore: number) => {
    if (accScore + suffixUB[idx] <= bestScore) return; // Prune by upper bound!
    if (idx === nInc) {
      if (accScore > bestScore) {
        bestScore = accScore;
        bestChoice = [...currentChoice];
      }
      return;
    }

    const inc = incidents[idx];
    // Try feasible agents sorted by utility descending (improves incumbent fast -> tighter pruning!)
    const options: { aIdx: number; util: number }[] = [];
    for (let a = 0; a < nAg; a++) {
      if (used[a]) continue;
      const dist = TRAVEL_TIMES[FIELD_AGENTS[a].homeStation][inc.stationId];
      const util = assignmentUtility(FIELD_AGENTS[a], inc, dist, maxResponseMin, requireSkillMatch);
      if (util > -1e8) options.push({ aIdx: a, util });
    }
    options.sort((x, y) => y.util - x.util);

    for (const opt of options) {
      used[opt.aIdx] = true;
      currentChoice[idx] = opt.aIdx;
      dfs(idx + 1, accScore + opt.util);
      used[opt.aIdx] = false;
    }

    // Option to leave incident uncovered (if infeasible or better to save agent for higher-severity node)
    currentChoice[idx] = null;
    dfs(idx + 1, accScore);
  };

  dfs(0, 0);

  const assignments: DispatchAssignment[] = [];
  for (let i = 0; i < nInc; i++) {
    const aIdx = bestChoice[i];
    if (aIdx === null) continue;
    const ag = FIELD_AGENTS[aIdx];
    const inc = incidents[i];
    assignments.push({
      agentId: ag.id,
      agentName: ag.name,
      agentSkill: ag.skill,
      fromStation: ag.homeStation,
      toStation: inc.stationId,
      travelMin: TRAVEL_TIMES[ag.homeStation][inc.stationId],
      skillMatch: ag.skill === inc.requiredSkill,
      severityCovered: inc.severity,
    });
  }

  return summarizeDispatch('OR Optimal Dispatch MIP', assignments, incidents, performance.now() - t0);
}

export function solveIncidentDispatch(
  incidents: ActiveIncident[],
  maxResponseMin: number,
  requireSkillMatch: boolean
): DispatchResult {
  return {
    stations: NETWORK_STATIONS,
    edges: NETWORK_EDGES,
    agents: FIELD_AGENTS,
    greedy: solveGreedyDispatch(incidents, maxResponseMin),
    optimal: solveOptimalDispatch(incidents, maxResponseMin, requireSkillMatch),
  };
}
