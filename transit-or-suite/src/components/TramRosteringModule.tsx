import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Scale,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DAYS,
  RosteringParams,
  getShiftMeta,
  solveRostering,
} from '../engines/rosteringSolver';
import { MathStrip } from './MathStrip';

interface TramRosteringModuleProps {
  params: RosteringParams;
  onChangeParams: (next: RosteringParams) => void;
  linkedFromForecast: boolean;
}

export const TramRosteringModule: React.FC<TramRosteringModuleProps> = ({
  params,
  onChangeParams,
  linkedFromForecast,
}) => {
  const [viewMode, setViewMode] = useState<'optimized' | 'greedy'>('optimized');
  const result = useMemo(() => solveRostering(params), [params]);
  const active = viewMode === 'optimized' ? result.optimized : result.greedy;

  return (
    <div className="space-y-4">
      {/* Top KPI Comparison Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Shift Coverage
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span
              className={`text-xl font-extrabold ${
                active.coverageRatePct >= 99.9 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {active.coverageRatePct.toFixed(0)}%
            </span>
            <span className="text-[10px] text-slate-400">
              {active.uncoveredShifts} uncovered
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            11h Rest Violations (L→E)
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span
              className={`text-xl font-extrabold ${
                active.totalRestViolations === 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {active.totalRestViolations}
            </span>
            <span className="text-[10px] text-slate-400">
              Greedy: {result.greedy.totalRestViolations} · OR: {result.optimized.totalRestViolations}
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Workload Equity Spread
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-cyan-300">
              ±{active.fairnessSpread}d
            </span>
            <span className="text-[10px] text-slate-400">
              Greedy ±{result.greedy.fairnessSpread}d → OR ±{result.optimized.fairnessSpread}d
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Streak Violations (&gt;{params.maxConsecutiveDays}d)
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span
              className={`text-xl font-extrabold ${
                active.totalStreakViolations === 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {active.totalStreakViolations}
            </span>
            <span className="text-[10px] text-slate-400">
              Solved in {active.solveTimeMs.toFixed(1)} ms
            </span>
          </div>
        </div>
      </div>

      {/* Main Content: 9 cols Matrix + 3 cols Controls */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Roster Matrix */}
        <div className="occ-panel overflow-hidden xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-400" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-100">
                  7-Day Rotating Tram Driver Roster (10 Drivers × 3 Shifts)
                </h2>
                {linkedFromForecast && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/45 bg-purple-500/15 px-2 py-0.5 font-mono text-[9.5px] font-bold text-purple-200">
                    <Sparkles className="h-2.5 w-2.5" />
                    Synced from DS #6 ML Forecast
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Toggle between Manual Greedy and OR ILP/CP to watch illegal Late→Early rest clashes &amp; workload imbalance vanish
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
              <button
                onClick={() => setViewMode('greedy')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                  viewMode === 'greedy'
                    ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlertTriangle className="h-3 w-3" />
                Manual Greedy
              </button>
              <button
                onClick={() => setViewMode('optimized')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                  viewMode === 'optimized'
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="h-3 w-3" />
                OR Optimized (ILP/CP)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto p-4">
            <table className="w-full border-separate border-spacing-y-1.5 text-left">
              <thead>
                <tr className="font-mono text-[10px] uppercase text-slate-400">
                  <th className="pb-1 pr-3">Driver</th>
                  {DAYS.map((day, d) => (
                    <th key={day} className="px-1 pb-1 text-center">
                      <span className={d >= 5 ? 'text-amber-300' : ''}>{day}</span>
                    </th>
                  ))}
                  <th className="pb-1 pl-2 text-right">Work</th>
                  <th className="pb-1 pl-2 text-right">Wknd</th>
                  <th className="pb-1 pl-2 text-center">Compliance</th>
                </tr>
              </thead>
              <tbody>
                {active.drivers.map((drv) => {
                  const hasViol = drv.restViolations.length > 0 || drv.streakViolation;
                  return (
                    <tr
                      key={drv.id}
                      className="rounded-lg bg-slate-900/55 transition hover:bg-slate-900/90"
                    >
                      <td className="rounded-l-lg py-1.5 pl-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-slate-500">
                            {drv.id}
                          </span>
                          <div>
                            <div className="text-xs font-semibold text-slate-100">
                              {drv.name}
                            </div>
                            <div className="font-mono text-[9px] text-slate-500">
                              {drv.seniority}
                            </div>
                          </div>
                        </div>
                      </td>

                      {drv.shifts.map((sh, d) => {
                        const meta = getShiftMeta(sh);
                        const isRestClash = drv.restViolations.includes(d);
                        return (
                          <td key={d} className="px-1 py-1 text-center">
                            <div
                              title={`${meta.label} (${meta.hours})${isRestClash ? ' — ILLEGAL <11h REST AFTER LATE SHIFT!' : ''}`}
                              className={`relative mx-auto flex h-9 w-[66px] flex-col items-center justify-center rounded-md border font-mono transition-all ${meta.cls} ${
                                isRestClash
                                  ? 'ring-2 ring-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)]'
                                  : ''
                              }`}
                            >
                              <span className="text-[10.5px] font-extrabold leading-none">
                                {meta.label}
                              </span>
                              <span className="mt-0.5 text-[8.5px] opacity-80">
                                {meta.hours}
                              </span>
                              {isRestClash && (
                                <span className="absolute -left-2 -top-1.5 rounded bg-rose-600 px-1 text-[8px] font-bold text-white">
                                  &lt;11h!
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}

                      <td className="py-1.5 pl-2 text-right font-mono text-xs font-bold text-slate-200">
                        {drv.workDays}d
                      </td>
                      <td className="py-1.5 pl-2 text-right font-mono text-xs text-amber-300">
                        {drv.weekendShifts}
                      </td>
                      <td className="rounded-r-lg py-1.5 pl-2 pr-2.5 text-center">
                        {hasViol ? (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-rose-300">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            {drv.restViolations.length > 0 ? 'REST' : 'STREAK'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            OK
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Daily Coverage Verification Footer */}
              <tfoot>
                <tr className="border-t border-slate-800 font-mono text-[9.5px]">
                  <td className="pt-2.5 pl-2 text-slate-400 font-bold uppercase">
                    Coverage (E/M/L)
                  </td>
                  {DAYS.map((_, d) => {
                    const need = active.dailyNeed[d];
                    const got = active.dailyAssigned[d];
                    const ok =
                      got.E >= need.E && got.M >= need.M && got.L >= need.L;
                    return (
                      <td key={d} className="px-1 pt-2.5 text-center">
                        <div
                          className={`rounded border px-1 py-1 ${
                            ok
                              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                              : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {got.E}/{need.E} · {got.M}/{need.M} · {got.L}/{need.L}
                        </div>
                      </td>
                    );
                  })}
                  <td colSpan={3} className="pt-2.5 text-right text-slate-400">
                    Reserve standby: {active.dailyAssigned.reduce((s, a) => s + a.R, 0)} shifts
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Control Rack */}
        <div className="occ-panel flex flex-col justify-between p-4 xl:col-span-3">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
              <Sliders className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                Labour Rules &amp; Stress Test
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Max Consecutive Days</span>
                <span className="font-bold text-cyan-300">{params.maxConsecutiveDays} days</span>
              </div>
              <input
                type="range"
                min={4}
                max={6}
                step={1}
                value={params.maxConsecutiveDays}
                onChange={(e) =>
                  onChangeParams({ ...params, maxConsecutiveDays: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Absent / Sick Drivers</span>
                <span className="font-bold text-rose-300">{params.absentDriverCount} / 10</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={params.absentDriverCount}
                onChange={(e) =>
                  onChangeParams({ ...params, absentDriverCount: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-rose-400"
              />
              <p className="text-[10px] text-slate-500">
                Try 2–3 absent drivers to stress-test reserve capacity, or push live from DS #6!
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Fairness / Equity Weight</span>
                <span className="font-bold text-emerald-300">{params.fairnessWeight}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={params.fairnessWeight}
                onChange={(e) =>
                  onChangeParams({ ...params, fairnessWeight: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Weekend Event Demand</span>
                <span className="font-bold text-amber-300">+{params.weekendBoost} shifts</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={params.weekendBoost}
                onChange={(e) =>
                  onChangeParams({ ...params, weekendBoost: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-amber-400"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
              <span className="text-[11px] font-medium text-slate-200">
                Enforce 11h Rest (Forbid L→E)
              </span>
              <input
                type="checkbox"
                checked={params.enforce11hRest}
                onChange={(e) =>
                  onChangeParams({ ...params, enforce11hRest: e.target.checked })
                }
                className="h-4 w-4 accent-emerald-400"
              />
            </label>
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-400">
              <Scale className="h-3.5 w-3.5" />
              Why Set Partitioning / CP?
            </div>
            <p className="mt-1 leading-relaxed text-slate-400">
              In production tram rostering (DS #1), valid weekly driver patterns become columns in a Set-Partitioning ILP or CP-SAT model — guaranteeing zero labour violations at industrial scale.
            </p>
          </div>
        </div>
      </div>

      {/* Math Strip */}
      <MathStrip
        title="DS #1 · Tram Rostering Formulation"
        orClass="ILP / Set Partitioning / CP"
        latex={String.raw`\min_{x}\; \sum_{i,d,s} c_{ids} x_{ids} + \lambda_{\text{eq}}\,(W_{\max} - W_{\min}) \quad \text{s.t.}\quad \sum_i x_{ids} \ge D_{ds},\quad x_{i,d,L} + x_{i,d+1,E} \le 1,\quad \sum_{\tau=d}^{d+K} w_{i\tau} \le K`}
        caption="Binary variables x_ids assign driver i to shift s on day d. Transition cuts x_{L,d} + x_{E,d+1} <= 1 enforce the 11-hour statutory rest law; rolling sums cap consecutive work streaks."
      />
    </div>
  );
};
