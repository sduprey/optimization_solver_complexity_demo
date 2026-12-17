import React, { useMemo, useState } from 'react';
import {
  CloudLightning,
  CloudRain,
  Shield,
  Sliders,
  Snowflake,
  Sun,
  ThermometerSun,
} from 'lucide-react';
import {
  StrategyId,
  WeatherParams,
  WeatherScenarioId,
  solveWeatherRobust,
} from '../engines/weatherRobustSolver';
import { MathStrip } from './MathStrip';

const DEFAULT_WEATHER_PARAMS: WeatherParams = {
  probs: { clear: 50, heatwave: 20, ice: 18, flood: 12 },
  riskAversion: 0.65,
  fleetBudget: 40,
};

const SCENARIO_ICON: Record<
  WeatherScenarioId,
  React.FC<{ className?: string; style?: React.CSSProperties }>
> = {
  clear: Sun,
  heatwave: ThermometerSun,
  ice: Snowflake,
  flood: CloudLightning,
};

const STRATEGY_ACCENTS: Record<
  StrategyId,
  { border: string; badge: string; text: string }
> = {
  deterministic: {
    border: 'border-rose-500/45 bg-rose-500/8',
    badge: 'bg-rose-500/20 text-rose-300',
    text: 'text-rose-400',
  },
  stochastic: {
    border: 'border-sky-500/45 bg-sky-500/8',
    badge: 'bg-sky-500/20 text-sky-300',
    text: 'text-sky-300',
  },
  robust: {
    border: 'border-emerald-500/55 bg-emerald-500/10',
    badge: 'bg-emerald-500/20 text-emerald-300',
    text: 'text-emerald-400',
  },
};

export const WeatherRobustModule: React.FC = () => {
  const [params, setParams] = useState<WeatherParams>(DEFAULT_WEATHER_PARAMS);
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyId>('robust');
  const [activeScenario, setActiveScenario] = useState<WeatherScenarioId>('flood');

  const result = useMemo(() => solveWeatherRobust(params), [params]);
  const plan = result.plans[selectedStrategy];

  return (
    <div className="space-y-4">
      {/* 3 Strategy Comparison Cards */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {result.ordered.map((p) => {
          const st = STRATEGY_ACCENTS[p.id];
          const isSel = selectedStrategy === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedStrategy(p.id)}
              className={`occ-panel p-4 text-left transition-all ${
                isSel ? `${st.border} ring-1 ring-white/10` : 'hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100">{p.name}</span>
                <span className={`rounded px-2 py-0.5 font-mono text-[9.5px] font-bold ${st.badge}`}>
                  {p.badge}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{p.description}</p>

              {/* Fleet Mix Stacked Bar */}
              <div className="mt-3">
                <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-300">
                  <span className="text-sky-300">Tram {p.allocation.tram}</span>
                  <span className="text-amber-300">E-Bus {p.allocation.ebus}</span>
                  <span className="text-emerald-300">Shuttle {p.allocation.shuttle}</span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="bg-sky-400 transition-all duration-500"
                    style={{ width: `${(p.allocation.tram / params.fleetBudget) * 100}%` }}
                  />
                  <div
                    className="bg-amber-400 transition-all duration-500"
                    style={{ width: `${(p.allocation.ebus / params.fleetBudget) * 100}%` }}
                  />
                  <div
                    className="bg-emerald-400 transition-all duration-500"
                    style={{ width: `${(p.allocation.shuttle / params.fleetBudget) * 100}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-800/80 bg-slate-950/75 p-2 font-mono text-[10px]">
                <div>
                  <div className="text-slate-500">Expected</div>
                  <div className="font-bold text-slate-100">{p.expectedServicePct.toFixed(1)}%</div>
                </div>
                <div>
                  <div className="text-slate-500">Worst-Case</div>
                  <div className={`font-bold ${p.worstCaseServicePct < 65 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {p.worstCaseServicePct.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Max Regret</div>
                  <div className="font-bold text-amber-300">{p.maxRegretPct.toFixed(1)}%</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Scenario Payoff Matrix + Corridor Map & Controls */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left 8 cols: Scenario Stress Test & Payoff Comparison */}
        <div className="occ-panel flex flex-col justify-between overflow-hidden xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-sky-400" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-100">
                4-Scenario Service Resilience Matrix &amp; Corridor Stress Test
              </h2>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              Click a weather scenario to inspect corridor impact
            </span>
          </div>

          <div className="space-y-4 p-4">
            {/* Scenario Tabs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {result.scenarios.map((sc) => {
                const Icon = SCENARIO_ICON[sc.id];
                const isAct = activeScenario === sc.id;
                const probPct = result.normalizedProbs[sc.id] * 100;
                const svc = plan.scenarioServicePct[sc.id];
                return (
                  <button
                    key={sc.id}
                    onClick={() => setActiveScenario(sc.id)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      isAct
                        ? 'border-cyan-400/60 bg-cyan-500/10'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-4 w-4" style={{ color: sc.color }} />
                      <span className="font-mono text-[10px] text-slate-400">
                        p = {probPct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-1.5 text-[11px] font-bold text-slate-100">{sc.name}</div>
                    <div className="mt-1 flex items-baseline justify-between font-mono">
                      <span
                        className={`text-sm font-extrabold ${
                          svc < 65 ? 'text-rose-400' : svc < 82 ? 'text-amber-300' : 'text-emerald-400'
                        }`}
                      >
                        {svc.toFixed(1)}%
                      </span>
                      <span className="text-[9.5px] text-slate-500">served</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Scenario Comparison Grouped Bar Chart */}
            <div className="rounded-xl border border-slate-800/80 bg-[#050911] p-3.5">
              <div className="mb-3 flex items-center justify-between font-mono text-[10px]">
                <span className="font-bold uppercase text-slate-300">
                  Demand Served (%) Across Scenarios — Deterministic vs Stochastic vs Robust
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-rose-400">■ Det</span>
                  <span className="text-sky-400">■ Stoch</span>
                  <span className="text-emerald-400">■ Robust</span>
                </div>
              </div>

              <div className="space-y-3">
                {result.scenarios.map((sc) => {
                  const dVal = result.plans.deterministic.scenarioServicePct[sc.id];
                  const sVal = result.plans.stochastic.scenarioServicePct[sc.id];
                  const rVal = result.plans.robust.scenarioServicePct[sc.id];
                  const gain = rVal - dVal;

                  return (
                    <div key={sc.id} className="space-y-1">
                      <div className="flex items-center justify-between font-mono text-[10.5px]">
                        <span className="font-semibold text-slate-200">{sc.name}</span>
                        <span className={gain > 2 ? 'font-bold text-emerald-400' : 'text-slate-400'}>
                          Robust vs Det: {gain >= 0 ? '+' : ''}
                          {gain.toFixed(1)} pts
                        </span>
                      </div>
                      <div className="space-y-1">
                        {[
                          { v: dVal, c: 'bg-rose-500/85', lbl: 'Det' },
                          { v: sVal, c: 'bg-sky-400/85', lbl: 'Sto' },
                          { v: rVal, c: 'bg-emerald-400', lbl: 'Rob' },
                        ].map((row) => (
                          <div key={row.lbl} className="flex items-center gap-2">
                            <span className="w-7 font-mono text-[9px] text-slate-500">{row.lbl}</span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900">
                              <div
                                className={`h-full rounded-full ${row.c} transition-all duration-500`}
                                style={{ width: `${row.v}%` }}
                              />
                            </div>
                            <span className="w-10 text-right font-mono text-[9.5px] text-slate-300">
                              {row.v.toFixed(1)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Scenario Impact Brief */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-400" />
                <span className="text-slate-200">
                  <strong>{result.scenarios.find((s) => s.id === activeScenario)?.name}:</strong>{' '}
                  {result.scenarios.find((s) => s.id === activeScenario)?.impact}
                </span>
              </div>
              <span className="font-mono text-[10.5px] text-cyan-300">
                Opex: €{plan.operatingCostK.toFixed(1)}k/day
              </span>
            </div>
          </div>
        </div>

        {/* Right 4 cols: Climate Scenario & Risk-Aversion Sliders */}
        <div className="occ-panel flex flex-col justify-between p-4 xl:col-span-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sliders className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                Climate Probabilities &amp; Risk Appetite
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-emerald-300">Risk Aversion λ (Robust / CVaR)</span>
                <span className="font-bold text-emerald-300">{Math.round(params.riskAversion * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={params.riskAversion}
                onChange={(e) => setParams({ ...params, riskAversion: Number(e.target.value) })}
                className="h-1.5 w-full accent-emerald-400"
              />
              <p className="text-[10px] text-slate-500">
                λ = 0% → pure Expected Value · λ = 100% → strict Worst-Case Min-Max protection
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Total Fleet Budget</span>
                <span className="font-bold text-cyan-300">{params.fleetBudget} veh eq.</span>
              </div>
              <input
                type="range"
                min={30}
                max={55}
                step={2}
                value={params.fleetBudget}
                onChange={(e) => setParams({ ...params, fleetBudget: Number(e.target.value) })}
                className="h-1.5 w-full accent-cyan-400"
              />
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="font-mono text-[10px] font-bold uppercase text-slate-400">
                Scenario Probability Weights
              </div>
              {result.scenarios.map((sc) => (
                <div key={sc.id} className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-slate-300">{sc.name}</span>
                    <span className="font-bold text-slate-100">
                      {(result.normalizedProbs[sc.id] * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={80}
                    step={5}
                    value={params.probs[sc.id]}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        probs: { ...params.probs, [sc.id]: Number(e.target.value) },
                      })
                    }
                    className="h-1.5 w-full accent-sky-400"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3 text-[11px] text-slate-300">
            <div className="font-mono text-[10px] font-bold uppercase text-emerald-400">
              Second-Stage Recourse Insight
            </div>
            <p className="mt-1 leading-relaxed text-slate-400">
              Deterministic planning over-invests in fragile Trams. Robust optimization reserves agile shuttles that act as instant <em>bridge recourse</em> when catenaries ice over or flood.
            </p>
          </div>
        </div>
      </div>

      <MathStrip
        title="DS #4 · Two-Stage Stochastic & Robust Transport Formulation"
        orClass="Stochastic / Min-Max Regret / CVaR"
        latex={String.raw`\max_{x \in \mathcal{X}}\; (1-\lambda)\sum_{\omega \in \Omega} p_\omega\, Q(x,\omega) \;+\; \lambda \Big(0.65 \min_{\omega \in \Omega} Q(x,\omega) - 0.35 \max_{\omega \in \Omega}\big(Q^*(\omega) - Q(x,\omega)\big)\Big) \quad \text{where}\quad Q(x,\omega) = \max_{y_\omega \in \mathcal{Y}(x,\omega)} \text{ServedPax}(x, y_\omega, \omega)`}
        caption="First-stage fleet mix x is chosen before weather ω is realized; second-stage recourse y_ω reroutes shuttles after disruption. λ trades expected service against worst-case service and maximum regret (Q*(ω) = best service achievable in scenario ω); a small operating-cost tie-breaker is also applied."
      />
    </div>
  );
};
