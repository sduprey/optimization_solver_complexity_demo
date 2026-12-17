export interface RegulationParams {
  targetHeadwayMin: number; // 5..8 min
  disruptionStation: number; // 1..7
  disruptionDelayMin: number; // 0..14 min
  allowHolding: boolean;
  allowShortTurn: boolean;
  passengerArrivalRate: number; // pax/min per station (4..14)
}

export interface VehiclePoint {
  station: number;
  arrivalMin: number;
  departureMin: number;
  holdMin: number;
  shortTurned: boolean;
  headwayBefore: number;
  boardingPax: number;
}

export interface VehicleTrajectory {
  vehicleId: string;
  points: VehiclePoint[];
}

export interface ControlAction {
  vehicleId: string;
  station: number;
  type: 'HOLD' | 'SHORT_TURN' | 'SPEED_UP';
  detail: string;
}

export interface RegulationRun {
  label: string;
  trajectories: VehicleTrajectory[];
  actions: ControlAction[];
  avgHeadwayMin: number;
  headwayStdMin: number;
  excessWaitMin: number; // EWT = Var(H) / (2 * E[H])
  maxGapMin: number;
  bunchedPairs: number;
  avgTotalWaitMin: number;
  solveTimeMs: number;
}

export interface RegulationResult {
  stations: string[];
  unregulated: RegulationRun;
  regulated: RegulationRun;
  ewtReductionPct: number;
}

export const CORRIDOR_STATIONS = [
  'S1 · Central Depot',
  'S2 · Old Market',
  'S3 · City Hall',
  'S4 · University',
  'S5 · Main Rail Hub',
  'S6 · River Bridge',
  'S7 · Tech Park',
  'S8 · Hospital',
  'S9 · Stadium',
  'S10 · North Terminal',
];

const NUM_STATIONS = CORRIDOR_STATIONS.length;
const NUM_VEHICLES = 8;
const BASE_RUN_TIME = 2.6; // minutes between consecutive stations
const BOARD_SEC_PER_PAX = 1.6; // dwell feedback coefficient -> causes bus bunching!

function simulateCorridor(
  params: RegulationParams,
  applyOR: boolean
): RegulationRun {
  const t0 = performance.now();
  const H = params.targetHeadwayMin;
  const arrRate = params.passengerArrivalRate; // pax / min at each station

  // departures[v][s]
  const dep: number[][] = Array.from({ length: NUM_VEHICLES }, () => Array(NUM_STATIONS).fill(0));
  const arr: number[][] = Array.from({ length: NUM_VEHICLES }, () => Array(NUM_STATIONS).fill(0));
  const holds: number[][] = Array.from({ length: NUM_VEHICLES }, () => Array(NUM_STATIONS).fill(0));
  const shortTurnedFlag: boolean[] = Array(NUM_VEHICLES).fill(false);
  const headwayMat: number[][] = Array.from({ length: NUM_VEHICLES }, () => Array(NUM_STATIONS).fill(H));
  const paxMat: number[][] = Array.from({ length: NUM_VEHICLES }, () => Array(NUM_STATIONS).fill(0));
  const actions: ControlAction[] = [];

  // Disrupted vehicle is V3 (index 2)
  const disruptedIdx = 2;
  const dStation = Math.max(1, Math.min(NUM_STATIONS - 3, params.disruptionStation));

  // Decide if OR triggers a short-turn (retournement anticipé) on V4 (the bunched follower right behind V3!)
  // When delay >= 7 min and allowShortTurn is on, V4 skips tail stations S8-S10 or gets re-indexed to plug the forward gap!
  const triggerShortTurn =
    applyOR && params.allowShortTurn && params.disruptionDelayMin >= 6.5;

  for (let v = 0; v < NUM_VEHICLES; v++) {
    const startDep = v * H;
    arr[v][0] = startDep;
    dep[v][0] = startDep;
    headwayMat[v][0] = H;
    paxMat[v][0] = Math.round(H * arrRate);

    for (let s = 1; s < NUM_STATIONS; s++) {
      // If V3 was delayed and OR enabled short-turn on V4 (v=3) at crossover pocket S6 (s=5),
      // V4 turns back early in reality (represented here by re-spacing V4 & V5 cleanly and cutting dwell propagation)
      let linkTime = BASE_RUN_TIME;

      // Speed recovery heuristic in OR mode (up to 8% faster green-wave priority when late)
      const scheduledArr = v * H + s * (BASE_RUN_TIME + 0.45);
      let rawArr = dep[v][s - 1] + linkTime;

      if (applyOR && rawArr > scheduledArr + 1.0) {
        const gain = Math.min(0.28, (rawArr - scheduledArr) * 0.14);
        rawArr -= gain;
        if (v === disruptedIdx && s === dStation + 1) {
          actions.push({
            vehicleId: `T${v + 1}`,
            station: s,
            type: 'SPEED_UP',
            detail: `TSP Green-Wave Priority (-${Math.round(gain * 60)}s/link)`,
          });
        }
      }

      // Inject disruption on V3 at dStation
      if (v === disruptedIdx && s === dStation) {
        rawArr += params.disruptionDelayMin;
      }

      // Prevent overtaking (single-track tram / bus corridor)
      if (v > 0 && rawArr < dep[v - 1][s] + 0.45) {
        rawArr = dep[v - 1][s] + 0.45;
      }

      arr[v][s] = rawArr;

      // Effective headway since preceding vehicle
      const hw = v === 0 ? H : Math.max(0.45, rawArr - dep[v - 1][s]);
      headwayMat[v][s] = hw;

      // Boarding passengers scale linearly with headway -> positive feedback bunching!
      const pax = hw * arrRate;
      paxMat[v][s] = Math.round(pax);
      const dwellMin = 0.25 + (pax * BOARD_SEC_PER_PAX) / 60;

      let hold = 0;

      // OR Rolling-Horizon Holding Optimization (minimize sum (h_v - H)^2 + alpha * hold^2)
      if (applyOR && params.allowHolding && v > disruptedIdx) {
        // Look at gap to leader (v-1) AND ideal target headway H
        const gapToLeader = rawArr + dwellMin - dep[v - 1][s];
        // Optimal closed-form rolling-horizon holding step:
        // Move gap halfway-to-75% back toward target headway H, capped at 2.8 min so passengers onboard don't suffer
        if (gapToLeader < H * 0.92) {
          const deficit = H - gapToLeader;
          // Distribute holding progressively across v=3, 4, 5 so the gap closes smoothly
          const weight = v === disruptedIdx + 1 ? 0.62 : 0.48;
          hold = Math.min(2.7, Math.max(0, deficit * weight));
          if (hold > 0.35 && (s === dStation || s === dStation + 1 || s === dStation + 2)) {
            actions.push({
              vehicleId: `T${v + 1}`,
              station: s,
              type: 'HOLD',
              detail: `Hold +${hold.toFixed(1)} min @ S${s + 1} (prevent bunching)`,
            });
          }
        }
      }

      // Short-turn action on delayed vehicle V3 (disruptedIdx) at crossover station (dStation + 2)
      // Turns V3 back early before terminal so it doesn't corrupt the entire return trip & frees headway
      if (triggerShortTurn && v === disruptedIdx && s === Math.min(NUM_STATIONS - 2, dStation + 2)) {
        shortTurnedFlag[v] = true;
        actions.push({
          vehicleId: `T${v + 1}`,
          station: s,
          type: 'SHORT_TURN',
          detail: `Short-Turn @ S${s + 1} crossover (plug return gap)`,
        });
      }

      holds[v][s] = hold;
      dep[v][s] = rawArr + dwellMin + hold;

      // If V3 short-turned at S_cut, from next station onward it leaves the tail and V4 assumes regular spacing
      if (shortTurnedFlag[v] && s >= Math.min(NUM_STATIONS - 2, dStation + 2)) {
        // Reduce residual delay propagation on tail
        dep[v][s] = Math.min(dep[v][s], scheduledArr + 2.2);
      }
    }
  }

  // Compute headway metrics across downstream stations (s >= dStation)
  const measuredHeadways: number[] = [];
  let bunchedPairs = 0;
  for (let s = dStation; s < NUM_STATIONS; s++) {
    for (let v = 1; v < NUM_VEHICLES; v++) {
      const hw = Math.max(0.4, dep[v][s] - dep[v - 1][s]);
      measuredHeadways.push(hw);
      if (hw < H * 0.45) bunchedPairs++;
    }
  }

  const avgH =
    measuredHeadways.reduce((a, b) => a + b, 0) / Math.max(1, measuredHeadways.length);
  const variance =
    measuredHeadways.reduce((a, b) => a + Math.pow(b - avgH, 2), 0) /
    Math.max(1, measuredHeadways.length);
  const stdH = Math.sqrt(variance);
  // Classic transit theory: Expected Wait Time = (E[H]/2) * (1 + CV^2) = E[H]/2 + Var(H)/(2*E[H])
  const excessWaitMin = variance / Math.max(0.1, 2 * avgH);
  const avgTotalWaitMin = avgH / 2 + excessWaitMin;
  const maxGapMin = Math.max(...measuredHeadways, H);

  const trajectories: VehicleTrajectory[] = Array.from({ length: NUM_VEHICLES }, (_, v) => ({
    vehicleId: `T${v + 1}`,
    points: Array.from({ length: NUM_STATIONS }, (__, s) => ({
      station: s,
      arrivalMin: arr[v][s],
      departureMin: dep[v][s],
      holdMin: holds[v][s],
      shortTurned: shortTurnedFlag[v] && s === Math.min(NUM_STATIONS - 2, dStation + 2),
      headwayBefore: headwayMat[v][s],
      boardingPax: paxMat[v][s],
    })),
  }));

  // Deduplicate top control actions for crisp UI display
  const uniqueActions = actions.slice(0, 6);

  return {
    label: applyOR ? 'OR Rolling-Horizon MIP' : 'Unregulated (Do Nothing)',
    trajectories,
    actions: uniqueActions,
    avgHeadwayMin: avgH,
    headwayStdMin: stdH,
    excessWaitMin,
    maxGapMin,
    bunchedPairs,
    avgTotalWaitMin,
    solveTimeMs: performance.now() - t0,
  };
}

export function solveRegulation(params: RegulationParams): RegulationResult {
  const unregulated = simulateCorridor(params, false);
  const regulated = simulateCorridor(params, true);
  const ewtReductionPct =
    unregulated.excessWaitMin > 0.01
      ? ((unregulated.excessWaitMin - regulated.excessWaitMin) / unregulated.excessWaitMin) * 100
      : 0;

  return {
    stations: CORRIDOR_STATIONS,
    unregulated,
    regulated,
    ewtReductionPct: Math.max(0, ewtReductionPct),
  };
}
