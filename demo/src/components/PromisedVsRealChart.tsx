import React from 'react';
import { AlertOctagon, CheckCircle2, TrendingUp } from 'lucide-react';
import { SolveBundle, StageId, StageSolution } from '../engine/types';

interface PromisedVsRealChartProps {
  bundle: SolveBundle;
  activeStage: StageId;
  onSelectStage: (stage: StageId) => void;
}

const STAGE_ACCENTS: Record<StageId, { bar: string; ring: string; text: string }> = {
  LP: { bar: 'from-rose-600 to-rose-400', ring: 'border-rose-500/60', text: 'text-rose-400' },
  QP: { bar: 'from-amber-600 to-amber-400', ring: 'border-amber-500/60', text: 'text-amber-400' },
  NLP: { bar: 'from-sky-600 to-cyan-400', ring: 'border-sky-500/60', text: 'text-sky-400' },
  MIP: { bar: 'from-emerald-600 to-emerald-400', ring: 'border-emerald-500/60', text: 'text-emerald-400' },
};

export const PromisedVsRealChart: React.FC<PromisedVsRealChartProps> = ({
  bundle,
  activeStage,
  onSelectStage,
}) => {
  const stages = bundle.ordered;
  const active: StageSolution = bundle.stages[activeStage];

  // Determine vertical scale covering both promised and real values
  const allVals = stages.flatMap((s) => [s.promisedProfit, s.reality.realProfit, 0]);
  const maxVal = Math.max(...allVals, 5000);
  const minVal = Math.min(...allVals, -2000);
  const range = maxVal - minVal || 1;

  const zeroPct = (maxVal / range) * 100;
  const valueToTopPct = (v: number) => ((maxVal - v) / range) * 100;

  // Waterfall items for active stage
  const r = active.reality;
  const waterfallItems = [
    {
      label: 'Catalog Margin',
      sub: 'Σ(a−c)·Q',
      val: r.catalogMargin,
      color: 'bg-sky-400',
      textColor: 'text-sky-300',
    },
    {
      label: 'Price Erosion',
      sub: '−Σb·Q²',
      val: -r.priceErosion,
      color: 'bg-amber-400',
      textColor: 'text-amber-300',
    },
    {
      label: 'Machine Wear',
      sub: '−Σg(h)',
      val: -r.trueMachineCost,
      color: 'bg-orange-500',
      textColor: 'text-orange-300',
    },
    {
      label: 'Launch Fixed',
      sub: '−ΣF·y',
      val: -r.launchCost,
      color: 'bg-rose-500',
      textColor: 'text-rose-300',
    },
    ...(r.nightShiftUsed
      ? [
          {
            label: 'Night Shift',
            sub: '−F_night',
            val: -r.nightShiftCost,
            color: 'bg-purple-400',
            textColor: 'text-purple-300',
          },
        ]
      : []),
  ];
  const wfMax = Math.max(
    r.catalogMargin,
    Math.abs(r.realProfit),
    r.priceErosion,
    r.trueMachineCost,
    r.launchCost,
    1000
  );

  return (
    <div className="panel-card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              The Reality Check: Promised vs. Real Profit
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Click any model stage to inspect its reality breakdown · Ghost bar = Model Promise
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2.5 w-2.5 rounded-sm border border-slate-500/70 bg-slate-600/40" />
            Promised
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
            Real Profit
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Bar Chart */}
        <div className="lg:col-span-7">
          <div className="relative h-[230px] rounded-xl border border-slate-800/80 bg-[#060a12] px-4 pb-8 pt-6">
            {/* Zero baseline */}
            <div
              className="pointer-events-none absolute left-3 right-3 border-t border-dashed border-slate-600/80"
              style={{ top: `${zeroPct}%` }}
            >
              <span className="absolute -top-3.5 left-0 font-mono text-[9px] text-slate-500">
                €0
              </span>
            </div>

            <div className="relative flex h-full items-stretch justify-around gap-2">
              {stages.map((s) => {
                const isSelected = s.id === activeStage;
                const accent = STAGE_ACCENTS[s.id];

                const promTop = Math.min(valueToTopPct(s.promisedProfit), zeroPct);
                const promH = Math.abs(valueToTopPct(s.promisedProfit) - zeroPct);

                const realVal = s.reality.realProfit;
                const realTop = Math.min(valueToTopPct(realVal), zeroPct);
                const realH = Math.abs(valueToTopPct(realVal) - zeroPct);

                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectStage(s.id)}
                    className={`group relative flex flex-1 flex-col items-center rounded-lg px-1 transition-colors ${
                      isSelected ? 'bg-slate-800/35' : 'hover:bg-slate-800/20'
                    }`}
                  >
                    {/* Bars container */}
                    <div className="relative h-full w-full max-w-[82px]">
                      {/* Promised ghost bar */}
                      <div
                        className="absolute left-[10%] w-[36%] rounded-sm border border-slate-500/45 bg-slate-500/25 transition-all duration-500"
                        style={{
                          top: `${promTop}%`,
                          height: `${Math.max(1.5, promH)}%`,
                        }}
                      >
                        {Math.abs(s.promisedProfit - realVal) > 150 && (
                          <span
                            className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] text-slate-400 ${
                              s.promisedProfit >= 0 ? '-top-4' : '-bottom-4'
                            }`}
                          >
                            €{(s.promisedProfit / 1000).toFixed(1)}k
                          </span>
                        )}
                      </div>

                      {/* Real profit solid bar */}
                      <div
                        className={`absolute right-[10%] w-[38%] rounded-sm bg-gradient-to-t transition-all duration-500 ${
                          realVal < 0
                            ? 'from-rose-600 to-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.35)]'
                            : `${accent.bar} shadow-[0_0_12px_rgba(16,185,129,0.2)]`
                        }`}
                        style={{
                          top: `${realTop}%`,
                          height: `${Math.max(1.5, realH)}%`,
                        }}
                      >
                        <span
                          className={`absolute whitespace-nowrap font-mono text-[10px] font-bold ${
                            Math.abs(s.promisedProfit - realVal) <= 150
                              ? '-top-4 right-0 text-emerald-300'
                              : realVal < 0
                                ? '-bottom-4 left-1/2 -translate-x-1/2 text-rose-400'
                                : '-top-4 left-1/2 -translate-x-1/2 text-slate-100'
                          }`}
                        >
                          {realVal >= 0 ? '+' : '-'}€{Math.abs(Math.round(realVal)).toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>

                    {/* X-Axis label */}
                    <div
                      className={`absolute -bottom-6 flex items-center gap-1 font-mono text-[10px] font-bold ${
                        isSelected ? accent.text : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {s.shortTitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Illusion Gap Alert Strip */}
          <div
            className={`mt-3 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs ${
              Math.abs(active.illusionGap) < 1
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : active.reality.realProfit < 0
                  ? 'border-rose-500/45 bg-rose-500/12 text-rose-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {Math.abs(active.illusionGap) < 1 ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertOctagon className="h-4 w-4 shrink-0" />
              )}
              <span>
                {Math.abs(active.illusionGap) < 1
                  ? 'Zero Illusion Gap — Model matches reality to the exact euro.'
                  : `Model Illusion Gap: overpromises by €${Math.round(active.illusionGap).toLocaleString()}`}
              </span>
            </div>
            <span className="font-bold">
              {active.shortTitle}
            </span>
          </div>
        </div>

        {/* P&L Waterfall for Active Stage */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#060a12] p-3.5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Reality P&L Breakdown ({active.id})
              </span>
              <span className="font-mono text-[10px] text-slate-500">Realized €</span>
            </div>

            <div className="mt-3 flex flex-col gap-2.5">
              {waterfallItems.map((item) => {
                const widthPct = Math.min(100, (Math.abs(item.val) / wfMax) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="truncate text-slate-300">
                        {item.label}{' '}
                        <span className="text-[9px] text-slate-500">{item.sub}</span>
                      </span>
                      <span className={`shrink-0 whitespace-nowrap font-semibold ${item.textColor}`}>
                        {item.val >= 0 ? '+' : '-'}€{Math.abs(Math.round(item.val)).toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                        style={{ width: `${Math.max(2, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Net Real Profit Summary */}
          <div className="mt-4 border-t border-slate-800 pt-3">
            <div className="flex items-baseline justify-between font-mono">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Real Net Profit
              </span>
              <span
                className={`text-lg font-extrabold ${
                  r.realProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {r.realProfit >= 0 ? '+' : ''}€{Math.round(r.realProfit).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-400">
              {active.blindSpot}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
