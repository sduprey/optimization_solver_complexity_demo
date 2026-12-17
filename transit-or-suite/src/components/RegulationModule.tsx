import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Clock,
  Pause,
  Play,
  Sliders,
  TrainFront,
  Zap,
} from 'lucide-react';
import {
  CORRIDOR_STATIONS,
  RegulationParams,
  solveRegulation,
} from '../engines/regulationSolver';
import { MathStrip } from './MathStrip';

const DEFAULT_REG_PARAMS: RegulationParams = {
  targetHeadwayMin: 6,
  disruptionStation: 3,
  disruptionDelayMin: 9,
  allowHolding: true,
  allowShortTurn: true,
  passengerArrivalRate: 8,
};

export const RegulationModule: React.FC = () => {
  const [params, setParams] = useState<RegulationParams>(DEFAULT_REG_PARAMS);
  const [simMinute, setSimMinute] = useState<number>(32);
  const [playing, setPlaying] = useState<boolean>(true);
  const [compareOverlay, setCompareOverlay] = useState<boolean>(true);

  const result = useMemo(() => solveRegulation(params), [params]);

  // Smooth live corridor animation loop (0..62 min)
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSimMinute((prev) => (prev >= 62 ? 8 : +(prev + 0.35).toFixed(2)));
    }, 90);
    return () => window.clearInterval(id);
  }, [playing]);

  // Helper: interpolate vehicle station position (0..9) at current simMinute
  const getVehiclePositions = (trajs: typeof result.regulated.trajectories, t: number) =>
    trajs
      .map((tr) => {
        const pts = tr.points;
        if (t < pts[0].departureMin || t > pts[pts.length - 1].departureMin) return null;
        for (let s = 0; s < pts.length - 1; s++) {
          const a = pts[s];
          const b = pts[s + 1];
          if (t >= a.arrivalMin && t <= a.departureMin) {
            return { id: tr.vehicleId, pos: s, holding: a.holdMin > 0.3, shortTurn: a.shortTurned };
          }
          if (t > a.departureMin && t < b.arrivalMin) {
            const frac = (t - a.departureMin) / Math.max(0.01, b.arrivalMin - a.departureMin);
            return { id: tr.vehicleId, pos: s + frac, holding: false, shortTurn: false };
          }
        }
        return { id: tr.vehicleId, pos: pts.length - 1, holding: false, shortTurn: false };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

  const unregVehicles = useMemo(
    () => getVehiclePositions(result.unregulated.trajectories, simMinute),
    [result.unregulated.trajectories, simMinute]
  );
  const regVehicles = useMemo(
    () => getVehiclePositions(result.regulated.trajectories, simMinute),
    [result.regulated.trajectories, simMinute]
  );

  // Marey Time-Space SVG Chart
  const W = 680;
  const H = 290;
  const pad = { l: 54, r: 20, t: 18, b: 34 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxT = 76;
  const sx = (t: number) => pad.l + (Math.min(maxT, t) / maxT) * iw;
  const sy = (s: number) => pad.t + ((CORRIDOR_STATIONS.length - 1 - s) / (CORRIDOR_STATIONS.length - 1)) * ih;

  const buildPath = (pts: typeof result.regulated.trajectories[0]['points']) => {
    const segs: string[] = [];
    pts.forEach((p, idx) => {
      segs.push(`${idx === 0 ? 'M' : 'L'} ${sx(p.arrivalMin).toFixed(1)} ${sy(p.station).toFixed(1)}`);
      segs.push(`L ${sx(p.departureMin).toFixed(1)} ${sy(p.station).toFixed(1)}`);
    });
    return segs.join(' ');
  };

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Excess Wait Time (EWT)
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-emerald-400">
              {result.regulated.excessWaitMin.toFixed(2)}m
            </span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
              −{result.ewtReductionPct.toFixed(0)}% vs Unreg
            </span>
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-slate-500">
            Unregulated: {result.unregulated.excessWaitMin.toFixed(2)} min
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Bunched Vehicle Pairs
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span
              className={`text-xl font-extrabold ${
                result.regulated.bunchedPairs === 0 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {result.regulated.bunchedPairs}
            </span>
            <span className="text-[10px] text-rose-400">
              Unreg: {result.unregulated.bunchedPairs} bunched
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Worst Headway Gap
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-cyan-300">
              {result.regulated.maxGapMin.toFixed(1)}m
            </span>
            <span className="text-[10px] text-slate-400">
              Target {params.targetHeadwayMin}m · Unreg {result.unregulated.maxGapMin.toFixed(1)}m
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Rolling-Horizon Solve Time
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-sky-300">
              {result.regulated.solveTimeMs.toFixed(2)} ms
            </span>
            <span className="text-[10px] text-emerald-400">Real-Time Ready (&lt;1s)</span>
          </div>
        </div>
      </div>

      {/* Live Dual Corridor Track Comparison */}
      <div className="occ-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrainFront className="h-4 w-4 text-emerald-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-100">
              Live 10-Station Corridor Telemetry (t = {simMinute.toFixed(1)} min)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="occ-chip border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <input
              type="range"
              min={8}
              max={62}
              step={0.5}
              value={simMinute}
              onChange={(e) => {
                setPlaying(false);
                setSimMinute(Number(e.target.value));
              }}
              className="h-1.5 w-28 accent-cyan-400"
            />
          </div>
        </div>

        {/* Track 1: Unregulated */}
        <div className="space-y-3">
          {[
            {
              title: 'UNREGULATED (Classic Bus Bunching)',
              vehicles: unregVehicles,
              color: 'bg-rose-500',
              ring: 'border-rose-500/35 bg-rose-950/15',
              badge: 'text-rose-300',
            },
            {
              title: 'OR REGULATED (Holding + Short-Turn + TSP)',
              vehicles: regVehicles,
              color: 'bg-emerald-400',
              ring: 'border-emerald-500/35 bg-emerald-950/15',
              badge: 'text-emerald-300',
            },
          ].map((track) => (
            <div key={track.title} className={`rounded-xl border px-4 py-3 ${track.ring}`}>
              <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                <span className={`font-bold ${track.badge}`}>{track.title}</span>
                <span className="text-slate-400">
                  Disruption: +{params.disruptionDelayMin}m at S{params.disruptionStation + 1}
                </span>
              </div>
              <div className="relative h-10">
                {/* Rail line */}
                <div className="absolute left-2 right-2 top-5 h-1 rounded-full bg-slate-800" />
                {/* Stations */}
                {CORRIDOR_STATIONS.map((name, idx) => {
                  const pct = (idx / (CORRIDOR_STATIONS.length - 1)) * 100;
                  const isDisrupt = idx === params.disruptionStation;
                  return (
                    <div
                      key={name}
                      style={{ left: `${pct}%` }}
                      className="absolute top-3 -translate-x-1/2 text-center"
                    >
                      <div
                        className={`mx-auto h-3.5 w-3.5 rounded-full border-2 ${
                          isDisrupt
                            ? 'border-rose-400 bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                            : 'border-slate-500 bg-slate-950'
                        }`}
                      />
                      <div className="mt-1 font-mono text-[8.5px] text-slate-400">
                        S{idx + 1}
                      </div>
                    </div>
                  );
                })}
                {/* Moving Vehicles */}
                {track.vehicles.map((v) => {
                  const pct = (v.pos / (CORRIDOR_STATIONS.length - 1)) * 100;
                  return (
                    <div
                      key={v.id}
                      style={{ left: `${pct}%` }}
                      className="absolute top-0.5 -translate-x-1/2 transition-all duration-75"
                    >
                      <div
                        className={`flex h-5 items-center rounded px-1.5 font-mono text-[9px] font-extrabold text-slate-950 shadow ${
                          v.holding
                            ? 'bg-amber-400 ring-2 ring-amber-200'
                            : v.shortTurn
                              ? 'bg-purple-400 ring-2 ring-purple-200'
                              : track.color
                        }`}
                      >
                        {v.id}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: Marey Time-Space Diagram + Control Actions & Sliders */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Marey Time-Space Diagram */}
        <div className="occ-panel overflow-hidden xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-100">
                Marey Time-Space Diagram (Stringline Trajectories)
              </h2>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 font-mono text-[10.5px] text-slate-300">
              <input
                type="checkbox"
                checked={compareOverlay}
                onChange={(e) => setCompareOverlay(e.target.checked)}
                className="accent-rose-400"
              />
              Show Unregulated Bunching (red dashed)
            </label>
          </div>

          <div className="p-4">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-[290px] w-full rounded-xl border border-slate-800/80 bg-[#050911]"
            >
              {/* Station horizontal lines */}
              {CORRIDOR_STATIONS.map((_, s) => (
                <g key={s}>
                  <line
                    x1={pad.l}
                    y1={sy(s)}
                    x2={W - pad.r}
                    y2={sy(s)}
                    stroke={s === params.disruptionStation ? 'rgba(244,63,94,0.35)' : 'rgba(148,163,184,0.1)'}
                    strokeDasharray={s === params.disruptionStation ? '4 3' : undefined}
                  />
                  <text
                    x={pad.l - 8}
                    y={sy(s) + 3}
                    textAnchor="end"
                    fill={s === params.disruptionStation ? '#fda4af' : '#64748b'}
                    fontSize="9"
                    fontFamily="JetBrains Mono"
                  >
                    S{s + 1}
                  </text>
                </g>
              ))}

              {/* Time vertical grid */}
              {[0, 15, 30, 45, 60, 75].map((t) => (
                <g key={t}>
                  <line x1={sx(t)} y1={pad.t} x2={sx(t)} y2={H - pad.b} stroke="rgba(148,163,184,0.08)" />
                  <text
                    x={sx(t)}
                    y={H - 12}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="JetBrains Mono"
                  >
                    {t}m
                  </text>
                </g>
              ))}

              {/* Unregulated dashed red trajectories */}
              {compareOverlay &&
                result.unregulated.trajectories.map((tr) => (
                  <path
                    key={`u-${tr.vehicleId}`}
                    d={buildPath(tr.points)}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                    opacity="0.55"
                  />
                ))}

              {/* OR Regulated solid emerald/cyan trajectories */}
              {result.regulated.trajectories.map((tr, idx) => (
                <g key={`r-${tr.vehicleId}`}>
                  <path
                    d={buildPath(tr.points)}
                    fill="none"
                    stroke={idx === 2 ? '#38bdf8' : '#10b981'}
                    strokeWidth={idx === 2 ? '2.4' : '1.8'}
                  />
                  {/* Holding markers */}
                  {tr.points.map((pt, s) =>
                    pt.holdMin > 0.35 ? (
                      <circle
                        key={`h-${s}`}
                        cx={sx(pt.departureMin)}
                        cy={sy(pt.station)}
                        r="3.2"
                        fill="#f59e0b"
                        stroke="#050911"
                        strokeWidth="1"
                      />
                    ) : null
                  )}
                </g>
              ))}

              {/* Live playback vertical cursor */}
              <line
                x1={sx(simMinute)}
                y1={pad.t}
                x2={sx(simMinute)}
                y2={H - pad.b}
                stroke="#38bdf8"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </svg>
          </div>
        </div>

        {/* Control Rack & Dispatched OR Actions */}
        <div className="occ-panel flex flex-col justify-between p-4 xl:col-span-4">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sliders className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                Disruption &amp; Control Levers
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Disruption Delay (on T3)</span>
                <span className="font-bold text-rose-400">+{params.disruptionDelayMin} min</span>
              </div>
              <input
                type="range"
                min={0}
                max={14}
                step={1}
                value={params.disruptionDelayMin}
                onChange={(e) =>
                  setParams({ ...params, disruptionDelayMin: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-rose-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Incident Station</span>
                <span className="font-bold text-amber-300">S{params.disruptionStation + 1}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={params.disruptionStation}
                onChange={(e) =>
                  setParams({ ...params, disruptionStation: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-amber-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Passenger Arrival Intensity</span>
                <span className="font-bold text-cyan-300">{params.passengerArrivalRate} pax/min</span>
              </div>
              <input
                type="range"
                min={4}
                max={14}
                step={1}
                value={params.passengerArrivalRate}
                onChange={(e) =>
                  setParams({ ...params, passengerArrivalRate: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2 text-[11px]">
                <span className="text-slate-200">Holding</span>
                <input
                  type="checkbox"
                  checked={params.allowHolding}
                  onChange={(e) => setParams({ ...params, allowHolding: e.target.checked })}
                  className="accent-amber-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2 text-[11px]">
                <span className="text-slate-200">Short-Turn</span>
                <input
                  type="checkbox"
                  checked={params.allowShortTurn}
                  onChange={(e) => setParams({ ...params, allowShortTurn: e.target.checked })}
                  className="accent-purple-400"
                />
              </label>
            </div>

            {/* Dispatched Control Actions Log */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-cyan-400">
                <Zap className="h-3 w-3" />
                OR Dispatched Control Actions
              </div>
              {result.regulated.actions.length === 0 ? (
                <div className="font-mono text-[10px] text-slate-500">
                  No intervention needed — corridor nominal.
                </div>
              ) : (
                <ul className="space-y-1.5 font-mono text-[10px]">
                  {result.regulated.actions.map((act, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-slate-300">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                          act.type === 'HOLD'
                            ? 'bg-amber-500/20 text-amber-300'
                            : act.type === 'SHORT_TURN'
                              ? 'bg-purple-500/20 text-purple-300'
                              : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {act.vehicleId}
                      </span>
                      <span className="truncate">{act.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 font-mono text-[10px] text-slate-400">
            <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>
              Avg Total Wait: <strong className="text-emerald-300">{result.regulated.avgTotalWaitMin.toFixed(2)}m</strong> vs{' '}
              <span className="text-rose-400">{result.unregulated.avgTotalWaitMin.toFixed(2)}m</span>
            </span>
          </div>
        </div>
      </div>

      <MathStrip
        title="Lead DS + DS #2–3 · Real-Time Regulation Formulation"
        orClass="Rolling-Horizon MIP + Heuristics"
        latex={String.raw`\min_{h,\, z}\; \sum_{v,s} \Big( (d_{v,s} - d_{v-1,s} - H^*)^2 + \alpha\, h_{v,s}^2 \Big) + \beta \sum_{v,s} z_{v,s}^{\text{ST}} \quad \text{s.t.}\quad d_{v,s} = a_{v,s} + \tau_{\text{dwell}}(H_{v,s}) + h_{v,s},\;\; 0 \le h_{v,s} \le h_{\max}`}
        caption="Minimizes headway variance (Excess Wait Time) plus onboard holding discomfort and binary short-turn penalties z_vs^ST under positive-feedback dwell times."
      />
    </div>
  );
};
