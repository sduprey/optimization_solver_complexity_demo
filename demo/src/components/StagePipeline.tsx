import React from 'react';
import { ArrowRight, CheckCircle2, Flame, Layers, ShieldAlert, TrendingUp } from 'lucide-react';
import { PRODUCTS, SolveBundle, StageId } from '../engine/types';

interface StagePipelineProps {
  bundle: SolveBundle;
  activeStage: StageId;
  onSelectStage: (stage: StageId) => void;
}

const STAGE_STYLE: Record<
  StageId,
  {
    activeBorder: string;
    activeGlow: string;
    tagBg: string;
    icon: React.FC<{ className?: string }>;
    featureAdded: string;
  }
> = {
  LP: {
    activeBorder: 'border-rose-500/70 bg-rose-500/10',
    activeGlow: 'shadow-[0_0_25px_rgba(244,63,94,0.2)]',
    tagBg: 'bg-rose-500/20 text-rose-300',
    icon: ShieldAlert,
    featureAdded: 'Fixed prices · Linear cost',
  },
  QP: {
    activeBorder: 'border-amber-500/70 bg-amber-500/10',
    activeGlow: 'shadow-[0_0_25px_rgba(245,158,11,0.2)]',
    tagBg: 'bg-amber-500/20 text-amber-300',
    icon: TrendingUp,
    featureAdded: '+ Price elasticity p(q)',
  },
  NLP: {
    activeBorder: 'border-sky-500/70 bg-sky-500/10',
    activeGlow: 'shadow-[0_0_25px_rgba(56,189,248,0.22)]',
    tagBg: 'bg-sky-500/20 text-sky-300',
    icon: Flame,
    featureAdded: '+ Convex wear h^(3/2) SOCP',
  },
  MIP: {
    activeBorder: 'border-emerald-500/70 bg-emerald-500/10',
    activeGlow: 'shadow-[0_0_28px_rgba(16,185,129,0.24)]',
    tagBg: 'bg-emerald-500/20 text-emerald-300',
    icon: Layers,
    featureAdded: '+ Binary launch & integer lots',
  },
};

export const StagePipeline: React.FC<StagePipelineProps> = ({
  bundle,
  activeStage,
  onSelectStage,
}) => {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
      {bundle.ordered.map((stage, idx) => {
        const st = STAGE_STYLE[stage.id];
        const Icon = st.icon;
        const isActive = activeStage === stage.id;
        const isLoss = stage.reality.realProfit < 0;
        const isExact = Math.abs(stage.illusionGap) < 1;

        return (
          <div key={stage.id} className="relative flex items-stretch">
            <button
              onClick={() => onSelectStage(stage.id)}
              className={`group flex w-full flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-200 ${
                isActive
                  ? `${st.activeBorder} ${st.activeGlow}`
                  : 'border-slate-800/90 bg-[#0b1220]/90 hover:border-slate-700 hover:bg-[#0e1729]'
              }`}
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${st.tagBg}`}
                    >
                      <Icon className="h-3 w-3" />
                      {stage.shortTitle}
                    </span>
                    {isLoss && (
                      <span className="rounded bg-rose-500/25 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-300">
                        REAL LOSS
                      </span>
                    )}
                    {isExact && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        EXACT
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-slate-100">
                    {stage.title}
                  </div>
                  <div className="text-[10px] text-slate-400">{st.featureAdded}</div>
                </div>
              </div>

              {/* Metrics */}
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-slate-800/80 bg-[#060a12]/90 px-2.5 py-2 font-mono">
                <div>
                  <div className="text-[9px] uppercase text-slate-500">Promised</div>
                  <div className="text-xs font-semibold text-slate-300">
                    €{Math.round(stage.promisedProfit).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] uppercase text-slate-500">Real Profit</div>
                  <div
                    className={`text-sm font-extrabold ${
                      isLoss
                        ? 'text-rose-400'
                        : stage.id === 'MIP'
                          ? 'text-emerald-400'
                          : 'text-slate-100'
                    }`}
                  >
                    {stage.reality.realProfit >= 0 ? '+' : ''}€
                    {Math.round(stage.reality.realProfit).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Active Product Status Pills */}
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10px]">
                <div className="flex items-center gap-1">
                  {PRODUCTS.map((p) => {
                    const on = stage.reality.Q[p] > 0;
                    return (
                      <span
                        key={p}
                        className={`rounded px-1.5 py-0.5 font-bold ${
                          on
                            ? 'bg-slate-800 text-slate-200'
                            : 'bg-rose-950/60 text-rose-400/80 line-through'
                        }`}
                      >
                        {p}:{stage.reality.Q[p]}
                      </span>
                    );
                  })}
                </div>
                <span className="text-[9px] text-slate-500">
                  {stage.solveTimeMs.toFixed(2)}ms
                </span>
              </div>
            </button>

            {idx < 3 && (
              <div className="pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-slate-700 bg-[#070b12] p-0.5 text-slate-400 xl:block">
                <ArrowRight className="h-3 w-3" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
