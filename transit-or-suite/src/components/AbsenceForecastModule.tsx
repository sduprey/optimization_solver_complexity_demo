import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Coins,
  ShieldCheck,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  ForecastParams,
  solveAbsenceForecast,
} from '../engines/absenceForecastSolver';
import { MathStrip } from './MathStrip';

interface AbsenceForecastModuleProps {
  onPushToRostering: (recommendedAbsences: number) => void;
}

const DEFAULT_FORECAST_PARAMS: ForecastParams = {
  fluEpidemicIndex: 6,
  weatherShock: 5,
  rosterFatigue: 4,
  standbyCostEur: 260,
  cancellationCostEur: 1400,
};

export const AbsenceForecastModule: React.FC<AbsenceForecastModuleProps> = ({
  onPushToRostering,
}) => {
  const [params, setParams] = useState<ForecastParams>(DEFAULT_FORECAST_PARAMS);
  const result = useMemo(() => solveAbsenceForecast(params), [params]);

  // SVG Fan Chart dimensions
  const W = 680;
  const H = 250;
  const pad = { l: 44, r: 20, t: 22, b: 36 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const yMax = Math.max(22, Math.ceil(result.peakP95Absences / 5) * 5 + 3);
  const sx = (idx: number) => pad.l + (idx / 13) * iw;
  const sy = (val: number) => pad.t + ((yMax - val) / yMax) * ih;

  // Area polygons for P10-P95 and P50-P80 bands
  const band95Path =
    result.days.map((d, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(d.p95).toFixed(1)}`).join(' ') +
    ' ' +
    [...result.days]
      .reverse()
      .map((d, ri) => `L ${sx(13 - ri).toFixed(1)} ${sy(d.p10).toFixed(1)}`)
      .join(' ') +
    ' Z';

  const band80Path =
    result.days.map((d, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(d.p80).toFixed(1)}`).join(' ') +
    ' ' +
    [...result.days]
      .reverse()
      .map((d, ri) => `L ${sx(13 - ri).toFixed(1)} ${sy(d.p50).toFixed(1)}`)
      .join(' ') +
    ' Z';

  const p50Path = result.days
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(d.p50).toFixed(1)}`)
    .join(' ');

  const optReservePath = result.days
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(d.optimalReserve).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-4">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            14-Day Cost Savings
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-emerald-400">
              +€{Math.round(result.totalSavingsEur).toLocaleString('en-US')}
            </span>
            <span className="text-[10px] text-slate-400">vs P50 Mean</span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Newsvendor Critical Fractile
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-cyan-300">
              P{(result.criticalFractile * 100).toFixed(1)}
            </span>
            <span className="text-[10px] text-slate-400">
              c_u / (c_u + c_s)
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Prevented Trip Cancellations
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-purple-300">
              {result.preventedCancellations.toFixed(1)}
            </span>
            <span className="text-[10px] text-slate-400">uncovered shifts saved</span>
          </div>
        </div>

        <div className="occ-panel flex flex-col justify-between p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Live Handoff → DS #1 Rostering
          </div>
          <button
            onClick={() => onPushToRostering(result.recommendedTramAbsences)}
            className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-purple-400/50 bg-purple-500/20 px-2.5 py-1.5 font-mono text-[11px] font-bold text-purple-200 transition hover:bg-purple-500/30"
          >
            Push {result.recommendedTramAbsences} Absent Drivers to DS #1
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Probabilistic Fan Chart + SHAP Drivers & Sliders */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Fan Chart */}
          <div className="occ-panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-purple-400" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-100">
                  14-Day Probabilistic Absence Forecast &amp; Optimal Reserve Pool (120-Driver Depot)
                </h2>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="text-sky-300">━ P50 Forecast</span>
                <span className="text-emerald-400">━ Optimal Reserve R*</span>
                <span className="text-purple-300">■ P10–P95 Band</span>
              </div>
            </div>

            <div className="p-4">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-[250px] w-full rounded-xl border border-slate-800/80 bg-[#050911]"
              >
                {/* Y Grid */}
                {[0, 5, 10, 15, 20, 25, 30]
                  .filter((v) => v <= yMax)
                  .map((v) => (
                    <g key={v}>
                      <line x1={pad.l} y1={sy(v)} x2={W - pad.r} y2={sy(v)} stroke="rgba(148,163,184,0.1)" />
                      <text x={pad.l - 7} y={sy(v) + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
                        {v}
                      </text>
                    </g>
                  ))}

                {/* P10-P95 Conformal uncertainty band */}
                <path d={band95Path} fill="rgba(168, 85, 247, 0.14)" />
                {/* P50-P80 upper risk band */}
                <path d={band80Path} fill="rgba(56, 189, 248, 0.18)" />

                {/* P50 median forecast (Naive staffing) */}
                <path d={p50Path} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />

                {/* Newsvendor Optimal Reserve Pool R* */}
                <path d={optReservePath} fill="none" stroke="#10b981" strokeWidth="2.6" />

                {/* Dots + X labels */}
                {result.days.map((d, i) => (
                  <g key={d.label}>
                    <circle cx={sx(i)} cy={sy(d.optimalReserve)} r="3.4" fill="#10b981" stroke="#050911" strokeWidth="1.2" />
                    <text
                      x={sx(i)}
                      y={H - 18}
                      textAnchor="middle"
                      fill={d.dow === 'Mon' || d.dow === 'Fri' ? '#fbbf24' : '#64748b'}
                      fontSize="9"
                      fontFamily="JetBrains Mono"
                    >
                      {d.dow}
                    </text>
                    <text x={sx(i)} y={H - 7} textAnchor="middle" fill="#475569" fontSize="8" fontFamily="JetBrains Mono">
                      {d.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* SHAP Feature Attribution Card */}
          <div className="occ-panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                  ML Model Explainability (SHAP Driver Decomposition)
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                Peak P95 Risk: <strong className="text-rose-300">{result.peakP95Absences.toFixed(1)}</strong> drivers/day
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {result.featureAttributions.map((f) => (
                <div key={f.name} className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5">
                  <div className="flex items-center justify-between font-mono text-[10.5px]">
                    <span className="text-slate-300">{f.name}</span>
                    <span className="font-bold text-slate-100">
                      +{f.impactDrivers.toFixed(1)} drv ({f.sharePct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, f.sharePct * 1.4)}%`, backgroundColor: f.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 4 cols: ML Drivers & Economic Cost Sliders */}
        <div className="occ-panel flex flex-col justify-between p-4 xl:col-span-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sliders className="h-3.5 w-3.5 text-purple-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                ML Signals &amp; Economic Asymmetry
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-rose-300">Flu / Epidemic Index</span>
                <span className="font-bold text-slate-100">{params.fluEpidemicIndex}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={params.fluEpidemicIndex}
                onChange={(e) => setParams({ ...params, fluEpidemicIndex: Number(e.target.value) })}
                className="h-1.5 w-full accent-rose-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-sky-300">Cold / Rain Weather Shock</span>
                <span className="font-bold text-slate-100">{params.weatherShock}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={params.weatherShock}
                onChange={(e) => setParams({ ...params, weatherShock: Number(e.target.value) })}
                className="h-1.5 w-full accent-sky-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-amber-300">Accumulated Roster Fatigue</span>
                <span className="font-bold text-slate-100">{params.rosterFatigue}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={params.rosterFatigue}
                onChange={(e) => setParams({ ...params, rosterFatigue: Number(e.target.value) })}
                className="h-1.5 w-full accent-amber-400"
              />
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-400">
                <Coins className="h-3 w-3" />
                Asymmetric Cost Structure
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-slate-300">Reserve Standby Cost (c_s)</span>
                  <span className="font-bold text-slate-100">€{params.standbyCostEur}/day</span>
                </div>
                <input
                  type="range"
                  min={180}
                  max={420}
                  step={20}
                  value={params.standbyCostEur}
                  onChange={(e) => setParams({ ...params, standbyCostEur: Number(e.target.value) })}
                  className="h-1.5 w-full accent-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-slate-300">Uncovered Trip Penalty (c_u)</span>
                  <span className="font-bold text-rose-300">€{params.cancellationCostEur}/shift</span>
                </div>
                <input
                  type="range"
                  min={600}
                  max={2200}
                  step={100}
                  value={params.cancellationCostEur}
                  onChange={(e) =>
                    setParams({ ...params, cancellationCostEur: Number(e.target.value) })
                  }
                  className="h-1.5 w-full accent-rose-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-purple-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Why Predict-then-Optimize Beats P50
            </div>
            <p className="mt-1 leading-relaxed text-slate-400">
              A cancelled tram shift costs {Math.round(params.cancellationCostEur / params.standbyCostEur)}× more than a standby driver. Staffing at the ML mean (P50) leaves 50% tail risk; Newsvendor optimization targets the exact P{(result.criticalFractile * 100).toFixed(0)} quantile!
            </p>
          </div>
        </div>
      </div>

      <MathStrip
        title="DS #6 · ML Absence Forecasting + Stochastic Reserve Sizing"
        orClass="ML Quantiles + Newsvendor OR"
        latex={String.raw`\min_{R_t \in \mathbb{Z}_+}\; c_{\text{standby}}\, R_t + (c_{\text{standby}} + c_{\text{cancel}})\,\mathbb{E}\!\Big[\max(0, \tilde{A}_t - R_t)\Big] \quad\Longrightarrow\quad R_t^* = F_{\tilde{A}_t}^{-1}\!\left(\frac{c_{\text{cancel}}}{c_{\text{cancel}} + c_{\text{standby}}}\right)`}
        caption="Gradient-boosted ML + conformal prediction outputs the full absence distribution F_t(·); stochastic optimization chooses the exact cost-minimizing reserve quantile R_t* and feeds DS #1 rostering."
      />
    </div>
  );
};
