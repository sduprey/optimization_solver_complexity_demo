import React, { useState } from 'react';
import { Activity, Flame, Scissors, Sparkles } from 'lucide-react';
import {
  FactoryParams,
  MachineId,
  PRODUCTS,
  ProductId,
  SolveBundle,
  StageId,
} from '../engine/types';
import { machineWearCost } from '../engine/solver';

interface PhysicsCurvesProps {
  params: FactoryParams;
  bundle: SolveBundle;
  activeStage: StageId;
}

const PROD_COLORS: Record<ProductId, string> = {
  A: '#38bdf8',
  B: '#34d399',
  C: '#fbbf24',
};

export const PhysicsCurves: React.FC<PhysicsCurvesProps> = ({
  params,
  bundle,
  activeStage,
}) => {
  const [tab, setTab] = useState<'elasticity' | 'wear'>('elasticity');
  const [selectedProduct, setSelectedProduct] = useState<ProductId>('A');
  const [selectedMachine, setSelectedMachine] = useState<MachineId>('M1');
  const [showKelleyCuts, setShowKelleyCuts] = useState(true);

  const activeSol = bundle.stages[activeStage];
  const lpSol = bundle.stages.LP;
  const mipSol = bundle.stages.MIP;

  // ---------- TAB 1: Price Elasticity & Concave Revenue Curve ----------
  const renderElasticityChart = () => {
    const j = selectedProduct;
    const W = 520;
    const H = 220;
    const pad = { l: 48, r: 20, t: 18, b: 32 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;

    const Dmax = Math.max(10, params.D[j]);
    const linRev = (q: number) => (params.a[j] - params.c[j]) * q;
    const quadRev = (q: number) => (params.a[j] - params.b[j] * q - params.c[j]) * q;

    const samples = 60;
    let yMax = 1000;
    let yMin = 0;
    for (let i = 0; i <= samples; i++) {
      const q = (i / samples) * Dmax;
      yMax = Math.max(yMax, linRev(q), quadRev(q));
      yMin = Math.min(yMin, quadRev(q));
    }
    yMax *= 1.08;
    yMin = Math.min(0, yMin * 1.15);

    const sx = (q: number) => pad.l + (q / Dmax) * iw;
    const sy = (v: number) => pad.t + ((yMax - v) / Math.max(1, yMax - yMin)) * ih;

    const quadPath = Array.from({ length: samples + 1 }, (_, i) => {
      const q = (i / samples) * Dmax;
      return `${i === 0 ? 'M' : 'L'} ${sx(q).toFixed(1)} ${sy(quadRev(q)).toFixed(1)}`;
    }).join(' ');

    const linPath = `M ${sx(0).toFixed(1)} ${sy(0).toFixed(1)} L ${sx(Dmax).toFixed(1)} ${sy(linRev(Dmax)).toFixed(1)}`;

    // Discrete batch ticks
    const lot = Math.max(1, params.L[j]);
    const batchCount = Math.floor(Dmax / lot);
    const batchTicks = Array.from({ length: batchCount + 1 }, (_, k) => k * lot);

    const qLP = lpSol.q[j];
    const qAct = activeSol.q[j];
    const qMIP = mipSol.q[j];
    const col = PROD_COLORS[j];

    // Vertex of parabola
    const qPeak =
      params.b[j] > 1e-6
        ? Math.min(Dmax, Math.max(0, (params.a[j] - params.c[j]) / (2 * params.b[j])))
        : Dmax;

    return (
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {PRODUCTS.map((p) => (
              <button
                key={p}
                onClick={() => setSelectedProduct(p)}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-all ${
                  selectedProduct === p
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                Product {p}
              </button>
            ))}
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            p_{j}(q) = {params.a[j]} − {params.b[j]}·q · Launch F_{j} = €{params.F[j].toLocaleString()}
          </div>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="h-[225px] w-full rounded-xl border border-slate-800/80 bg-[#060a12]">
          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const val = yMin + f * (yMax - yMin);
            const y = sy(val);
            return (
              <g key={f}>
                <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="rgba(148,163,184,0.1)" />
                <text x={pad.l - 6} y={y + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
                  €{(val / 1000).toFixed(0)}k
                </text>
              </g>
            );
          })}

          {/* Zero line */}
          <line x1={pad.l} y1={sy(0)} x2={W - pad.r} y2={sy(0)} stroke="rgba(148,163,184,0.35)" />

          {/* Launch fixed-cost threshold horizontal line */}
          <line
            x1={pad.l}
            y1={sy(params.F[j])}
            x2={W - pad.r}
            y2={sy(params.F[j])}
            stroke="#f43f5e"
            strokeDasharray="4 4"
            strokeOpacity="0.65"
          />
          <text
            x={W - pad.r - 4}
            y={sy(params.F[j]) - 4}
            textAnchor="end"
            fill="#fda4af"
            fontSize="9"
            fontFamily="JetBrains Mono"
          >
            Launch F_{j} = €{params.F[j].toLocaleString()}
          </text>

          {/* Discrete batch ticks on quadratic curve */}
          {batchTicks.map((qb) => (
            <circle
              key={qb}
              cx={sx(qb)}
              cy={sy(quadRev(qb))}
              r="2.1"
              fill={col}
              opacity="0.45"
            />
          ))}

          {/* Naive LP straight line */}
          <path d={linPath} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
          <text
            x={sx(Dmax * 0.56)}
            y={sy(linRev(Dmax * 0.56)) - 8}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="JetBrains Mono"
          >
            LP assumes linear (a−c)q
          </text>

          {/* True concave quadratic margin curve */}
          <path d={quadPath} fill="none" stroke={col} strokeWidth="2.4" />

          {/* Gap segment at LP quantity */}
          {qLP > 1 && (
            <g>
              <line
                x1={sx(qLP)}
                y1={sy(linRev(qLP))}
                x2={sx(qLP)}
                y2={sy(quadRev(qLP))}
                stroke="#f43f5e"
                strokeWidth="1.8"
                strokeDasharray="3 2"
              />
              <circle cx={sx(qLP)} cy={sy(linRev(qLP))} r="4" fill="#f43f5e" />
              <circle cx={sx(qLP)} cy={sy(quadRev(qLP))} r="4" fill="#060a12" stroke="#f43f5e" strokeWidth="2" />
              <text
                x={sx(qLP) - 6}
                y={(sy(linRev(qLP)) + sy(quadRev(qLP))) / 2}
                textAnchor="end"
                fill="#fda4af"
                fontSize="9"
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                LP Price Crash
              </text>
            </g>
          )}

          {/* Peak marker */}
          <line
            x1={sx(qPeak)}
            y1={sy(0)}
            x2={sx(qPeak)}
            y2={sy(quadRev(qPeak))}
            stroke={col}
            strokeOpacity="0.25"
            strokeDasharray="2 3"
          />

          {/* Active Stage Operating Point */}
          <circle
            cx={sx(qAct)}
            cy={sy(quadRev(qAct))}
            r="6"
            fill={col}
            stroke="#060a12"
            strokeWidth="2"
          />
          <text
            x={Math.min(W - pad.r - 45, Math.max(pad.l + 10, sx(qAct) + 8))}
            y={Math.max(pad.t + 12, sy(quadRev(qAct)) - 8)}
            fill="#f8fafc"
            fontSize="10"
            fontWeight="700"
            fontFamily="JetBrains Mono"
          >
            {activeStage}: q={qAct.toFixed(0)}
          </text>

          {/* MIP reference ring if viewing another stage */}
          {activeStage !== 'MIP' && (
            <circle
              cx={sx(qMIP)}
              cy={sy(quadRev(qMIP))}
              r="5"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
            />
          )}

          {/* X-axis labels */}
          <text x={pad.l} y={H - 8} fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
            0
          </text>
          <text x={pad.l + iw / 2} y={H - 8} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono">
            Quantity q_{j} (dots = integer batches L={params.L[j]})
          </text>
          <text x={W - pad.r} y={H - 8} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
            D={Dmax}
          </text>
        </svg>
      </div>
    );
  };

  // ---------- TAB 2: Convex Machine Wear h^(3/2) & Kelley Cuts / SOCP ----------
  const renderWearChart = () => {
    const m = selectedMachine;
    const W = 520;
    const H = 220;
    const pad = { l: 48, r: 20, t: 18, b: 32 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;

    const Hmax = params.H[m] + (params.nightShift.enabled ? params.nightShift.extraHours : 0);
    const linCost = (h: number) => params.kappa[m] * h;
    const trueCost = (h: number) => machineWearCost(m, h, params);
    const yMax = Math.max(trueCost(Hmax), linCost(Hmax), 1000) * 1.1;

    const sx = (h: number) => pad.l + (h / Math.max(1, Hmax)) * iw;
    const sy = (v: number) => pad.t + ((yMax - v) / Math.max(1, yMax)) * ih;

    const samples = 60;
    const wearPath = Array.from({ length: samples + 1 }, (_, i) => {
      const h = (i / samples) * Hmax;
      return `${i === 0 ? 'M' : 'L'} ${sx(h).toFixed(1)} ${sy(trueCost(h)).toFixed(1)}`;
    }).join(' ');

    const linPath = `M ${sx(0).toFixed(1)} ${sy(0).toFixed(1)} L ${sx(Hmax).toFixed(1)} ${sy(linCost(Hmax)).toFixed(1)}`;

    // Kelley tangent cuts for this machine
    const cuts = bundle.kelleyCuts.filter((c) => c.machine === m);

    const hAct = activeSol.reality.h[m];
    const hLP = lpSol.reality.h[m];

    return (
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(['M1', 'M2'] as MachineId[]).map((mach) => (
              <button
                key={mach}
                onClick={() => setSelectedMachine(mach)}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-all ${
                  selectedMachine === mach
                    ? 'border-orange-400/60 bg-orange-500/15 text-orange-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                Machine {mach}
              </button>
            ))}
            <button
              onClick={() => setShowKelleyCuts((v) => !v)}
              className={`ml-1 inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-semibold ${
                showKelleyCuts
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400'
              }`}
            >
              <Scissors className="h-3 w-3" />
              Kelley Cuts (4a)
            </button>
          </div>
          <div className="font-mono text-[10px] text-cyan-300">
            SOCP exact: s² ≤ h, h² ≤ s·z
          </div>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="h-[225px] w-full rounded-xl border border-slate-800/80 bg-[#060a12]">
          {/* Grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const val = f * yMax;
            const y = sy(val);
            return (
              <g key={f}>
                <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="rgba(148,163,184,0.1)" />
                <text x={pad.l - 6} y={y + 3} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
                  €{(val / 1000).toFixed(1)}k
                </text>
              </g>
            );
          })}

          {/* Nominal regime vertical marker */}
          <line
            x1={sx(params.Hnom[m])}
            y1={pad.t}
            x2={sx(params.Hnom[m])}
            y2={H - pad.b}
            stroke="#38bdf8"
            strokeDasharray="3 3"
            strokeOpacity="0.65"
          />
          <text
            x={sx(params.Hnom[m]) + 4}
            y={pad.t + 11}
            fill="#7dd3fc"
            fontSize="9"
            fontFamily="JetBrains Mono"
          >
            H̄={params.Hnom[m]}h
          </text>

          {/* Kelley Outer-Approximation Tangent Cuts */}
          {showKelleyCuts &&
            cuts.map((cut, idx) => {
              const span = Hmax * 0.34;
              const h1 = Math.max(0, cut.hHat - span);
              const h2 = Math.min(Hmax, cut.hHat + span);
              const y1 = Math.max(0, cut.gVal + cut.slope * (h1 - cut.hHat));
              const y2 = Math.min(yMax, cut.gVal + cut.slope * (h2 - cut.hHat));
              const isFinal = cut.iter === 5;
              return (
                <g key={idx}>
                  <line
                    x1={sx(h1)}
                    y1={sy(y1)}
                    x2={sx(h2)}
                    y2={sy(y2)}
                    stroke={isFinal ? '#10b981' : '#34d399'}
                    strokeWidth={isFinal ? '1.6' : '1'}
                    strokeOpacity={isFinal ? '0.9' : '0.45'}
                  />
                  <circle cx={sx(cut.hHat)} cy={sy(cut.gVal)} r="2.2" fill="#34d399" opacity="0.8" />
                </g>
              );
            })}

          {/* Linear approximation curve */}
          <path d={linPath} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
          <text
            x={sx(Hmax) - 4}
            y={sy(linCost(Hmax)) - 5}
            textAnchor="end"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="JetBrains Mono"
          >
            LP/QP linear κ·h
          </text>

          {/* True convex h^(3/2) curve */}
          <path d={wearPath} fill="none" stroke="#f97316" strokeWidth="2.5" />
          <text
            x={sx(Hmax * 0.72)}
            y={sy(trueCost(Hmax * 0.72)) - 12}
            textAnchor="end"
            fill="#fb923c"
            fontSize="9.5"
            fontWeight="700"
            fontFamily="JetBrains Mono"
          >
            True wear κ·h^(3/2)/√H̄
          </text>

          {/* LP wear underestimate gap */}
          {hLP > 1 && (
            <line
              x1={sx(hLP)}
              y1={sy(linCost(hLP))}
              x2={sx(hLP)}
              y2={sy(trueCost(hLP))}
              stroke="#f43f5e"
              strokeWidth="1.6"
              strokeDasharray="3 2"
            />
          )}

          {/* Active Stage Operating Point */}
          <circle
            cx={sx(hAct)}
            cy={sy(trueCost(hAct))}
            r="6"
            fill="#f97316"
            stroke="#060a12"
            strokeWidth="2"
          />
          <text
            x={Math.max(pad.l + 90, sx(hAct) - 10)}
            y={Math.max(pad.t + 16, sy(trueCost(hAct)) - 12)}
            textAnchor="end"
            fill="#f8fafc"
            fontSize="10"
            fontWeight="700"
            fontFamily="JetBrains Mono"
          >
            {activeStage}: {hAct.toFixed(0)}h (€{Math.round(trueCost(hAct)).toLocaleString('en-US')})
          </text>

          {/* X-axis labels */}
          <text x={pad.l} y={H - 8} fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
            0h
          </text>
          <text x={pad.l + iw / 2} y={H - 8} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono">
            Machine {m} Operating Hours (green lines = Kelley outer-approx cuts)
          </text>
          <text x={W - pad.r} y={H - 8} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">
            {Hmax}h
          </text>
        </svg>
      </div>
    );
  };

  return (
    <div className="panel-card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
            Nonlinear Physics & Outer-Approximation Lab
          </h2>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
          <button
            onClick={() => setTab('elasticity')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
              tab === 'elasticity'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Price Elasticity (QP)
          </button>
          <button
            onClick={() => setTab('wear')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
              tab === 'wear'
                ? 'bg-orange-500/20 text-orange-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="h-3 w-3" />
            Wear h^1.5 & Kelley (SOCP)
          </button>
        </div>
      </div>

      <div className="p-4">
        {tab === 'elasticity' ? renderElasticityChart() : renderWearChart()}
      </div>
    </div>
  );
};
