import { solveRostering } from './rosteringSolver';
import { solveRegulation } from './regulationSolver';
import { solveWeatherRobust } from './weatherRobustSolver';
import { DEFAULT_INCIDENTS, solveIncidentDispatch } from './incidentDispatchSolver';
import { solveAbsenceForecast } from './absenceForecastSolver';

console.log('=== TransitOR Suite — 5-Engine Verification ===\n');

// 1. Tram Rostering
const r1 = solveRostering({
  maxConsecutiveDays: 5,
  enforce11hRest: true,
  fairnessWeight: 6,
  absentDriverCount: 1,
  weekendBoost: 0,
});
console.log(
  `[DS #1 Rostering] Greedy: cov=${r1.greedy.coverageRatePct.toFixed(0)}%, restViol=${r1.greedy.totalRestViolations}, spread=${r1.greedy.fairnessSpread}` +
    ` | OR: cov=${r1.optimized.coverageRatePct.toFixed(0)}%, restViol=${r1.optimized.totalRestViolations}, spread=${r1.optimized.fairnessSpread} (${r1.optimized.solveTimeMs.toFixed(2)}ms)`
);
if (r1.optimized.totalRestViolations > r1.greedy.totalRestViolations) {
  throw new Error('OR rostering should not have more rest violations than greedy');
}

// 2. Bus/Rail Regulation
const r2 = solveRegulation({
  targetHeadwayMin: 6,
  disruptionStation: 3,
  disruptionDelayMin: 9,
  allowHolding: true,
  allowShortTurn: true,
  passengerArrivalRate: 8,
});
console.log(
  `[DS #2-3 Regulation] Unreg EWT=${r2.unregulated.excessWaitMin.toFixed(2)}m (bunched=${r2.unregulated.bunchedPairs})` +
    ` | OR EWT=${r2.regulated.excessWaitMin.toFixed(2)}m (-${r2.ewtReductionPct.toFixed(0)}%, actions=${r2.regulated.actions.length})`
);
if (r2.regulated.excessWaitMin >= r2.unregulated.excessWaitMin) {
  throw new Error('OR regulation must reduce excess wait time');
}

// 3. Weather Robust Planning
const r3 = solveWeatherRobust({
  probs: { clear: 50, heatwave: 20, ice: 18, flood: 12 },
  riskAversion: 0.65,
  fleetBudget: 40,
});
console.log(
  `[DS #4 Weather Robust] Det worst=${r3.plans.deterministic.worstCaseServicePct.toFixed(1)}%` +
    ` | Stoch EV=${r3.plans.stochastic.expectedServicePct.toFixed(1)}%` +
    ` | Robust worst=${r3.plans.robust.worstCaseServicePct.toFixed(1)}% (shuttle=${r3.plans.robust.allocation.shuttle})`
);
if (r3.plans.robust.worstCaseServicePct <= r3.plans.deterministic.worstCaseServicePct) {
  throw new Error('Robust plan must improve worst-case service over deterministic');
}

// 4. Incident Dispatch
const r4 = solveIncidentDispatch(DEFAULT_INCIDENTS, 12, false);
console.log(
  `[DS #5 Incident Dispatch] Greedy cov=${r4.greedy.weightedCoveragePct.toFixed(1)}% (skill=${r4.greedy.skillMatchPct.toFixed(0)}%)` +
    ` | Optimal MIP cov=${r4.optimal.weightedCoveragePct.toFixed(1)}% (skill=${r4.optimal.skillMatchPct.toFixed(0)}%, ${r4.optimal.solveTimeMs.toFixed(2)}ms)`
);
if (r4.optimal.objectiveScore < r4.greedy.objectiveScore) {
  throw new Error('Optimal dispatch MIP must beat or match greedy');
}

// 5. ML Absence Forecast -> Reserve Sizing
const r5 = solveAbsenceForecast({
  fluEpidemicIndex: 6,
  weatherShock: 5,
  rosterFatigue: 4,
  standbyCostEur: 260,
  cancellationCostEur: 1400,
});
console.log(
  `[DS #6 ML Forecast->OR] Fractile=${(r5.criticalFractile * 100).toFixed(1)}% | 14d Savings=€${Math.round(r5.totalSavingsEur).toLocaleString('en-US')} | Prevented Cancels=${r5.preventedCancellations.toFixed(1)} | Handoff->DS#1=${r5.recommendedTramAbsences} drivers`
);
if (r5.totalOptimalCost >= r5.totalNaiveCost) {
  throw new Error('Predict-then-Optimize reserve sizing must reduce expected cost vs P50 naive');
}

console.log('\nALL 5 TRANSIT OR ENGINES PASSED!');
