import { DEFAULT_PARAMS, SCENARIO_PRESETS } from './presets';
import { solveAllStages } from './solver';

console.log('=== OptiForge Solver Verification ===\n');

for (const preset of SCENARIO_PRESETS) {
  const res = solveAllStages(preset.params);
  console.log(`Scenario: ${preset.name} (${res.totalSolveMs.toFixed(2)} ms total, ${res.mipFeasibleCount}/${res.mipEnumeratedCount} feasible integer lots)`);
  for (const s of res.ordered) {
    console.log(
      `  ${s.shortTitle.padEnd(15)} | q=(${s.q.A.toFixed(1)}, ${s.q.B.toFixed(1)}, ${s.q.C.toFixed(1)}) ` +
      `| Q=(${s.reality.Q.A}, ${s.reality.Q.B}, ${s.reality.Q.C}) ` +
      `| Promised: ${Math.round(s.promisedProfit).toString().padStart(7)} € ` +
      `| Real: ${Math.round(s.reality.realProfit).toString().padStart(7)} € ` +
      `| Gap: ${Math.round(s.illusionGap).toString().padStart(7)} €`
    );
  }
  console.log('');
}

const def = solveAllStages(DEFAULT_PARAMS);
const lpReal = def.stages.LP.reality.realProfit;
const mipReal = def.stages.MIP.reality.realProfit;
const mipPromised = def.stages.MIP.promisedProfit;

if (lpReal >= 0) {
  throw new Error(`Expected LP real profit to be negative in baseline, got ${lpReal}`);
}
if (Math.abs(mipReal - 4006.17) > 0.1) {
  throw new Error(`Expected MIP real profit ~4006.17, got ${mipReal}`);
}
if (Math.abs(mipPromised - mipReal) > 1e-6) {
  throw new Error(`Expected MIP promised == real, got diff ${Math.abs(mipPromised - mipReal)}`);
}
console.log('ALL ASSERTIONS PASSED!');
