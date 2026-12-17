import React from 'react';
import {
  AlertTriangle,
  Cog,
  Flame,
  Moon,
  Package,
  Power,
  PowerOff,
  TrendingDown,
} from 'lucide-react';
import {
  FactoryParams,
  MACHINES,
  MachineId,
  PRODUCTS,
  ProductId,
  StageSolution,
} from '../engine/types';
import { machineWearCost } from '../engine/solver';

interface FactoryFloorProps {
  params: FactoryParams;
  solution: StageSolution;
}

const PRODUCT_META: Record<
  ProductId,
  { name: string; accent: string; badgeBg: string; border: string; bar: string }
> = {
  A: {
    name: 'Product A · Precision Core',
    accent: 'text-sky-400',
    badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    border: 'border-sky-500/30',
    bar: 'bg-sky-400',
  },
  B: {
    name: 'Product B · Flux Module',
    accent: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/30',
    bar: 'bg-emerald-400',
  },
  C: {
    name: 'Product C · Heavy Valve',
    accent: 'text-amber-400',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/30',
    bar: 'bg-amber-400',
  },
};

export const FactoryFloor: React.FC<FactoryFloorProps> = ({ params, solution }) => {
  const { reality, q, hPlanned } = solution;
  const isMIP = solution.id === 'MIP';

  const getThermalZone = (m: MachineId, hours: number) => {
    const ratio = hours / Math.max(1, params.Hnom[m]);
    if (hours < 1) {
      return {
        label: 'IDLE',
        color: 'text-slate-400',
        barColor: 'from-slate-500 to-slate-400',
        glow: '',
        border: 'border-slate-700/70',
      };
    }
    if (ratio <= 1.15) {
      return {
        label: 'NOMINAL',
        color: 'text-emerald-400',
        barColor: 'from-emerald-500 to-cyan-400',
        glow: 'shadow-[0_0_18px_rgba(16,185,129,0.18)]',
        border: 'border-emerald-500/35',
      };
    }
    if (ratio <= 2.2) {
      return {
        label: 'ELEVATED WEAR',
        color: 'text-amber-400',
        barColor: 'from-amber-500 to-orange-400',
        glow: 'shadow-[0_0_20px_rgba(245,158,11,0.22)]',
        border: 'border-amber-500/40',
      };
    }
    return {
      label: 'THERMAL OVERLOAD (h^1.5)',
      color: 'text-rose-400',
      barColor: 'from-orange-500 via-rose-500 to-red-500',
      glow: 'shadow-[0_0_24px_rgba(244,63,94,0.3)]',
      border: 'border-rose-500/50',
    };
  };

  return (
    <div className="panel-card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Live Factory Floor & Thermal Telemetry
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Production lines, discrete batch pallets, launch breakers & machine wear reactors
          </p>
        </div>

        <div className="flex items-center gap-2">
          {params.nightShift.enabled && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                reality.nightShiftUsed
                  ? 'border-purple-400/50 bg-purple-500/20 text-purple-200'
                  : 'border-slate-700 bg-slate-900/70 text-slate-400'
              }`}
            >
              <Moon className="h-3 w-3" />
              {reality.nightShiftUsed
                ? `NIGHT SHIFT ACTIVE (-€${params.nightShift.fixedCost.toLocaleString()})`
                : 'NIGHT SHIFT STANDBY'}
            </span>
          )}
          <span className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 font-mono text-[10px] text-slate-300">
            Active Lines: {solution.activeProducts.length}/3
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-12">
        {/* LEFT: 3 Production Lines */}
        <div className="flex flex-col gap-3 xl:col-span-7">
          {PRODUCTS.map((j) => {
            const meta = PRODUCT_META[j];
            const planned = q[j];
            const sold = reality.Q[j];
            const batches = reality.batches[j];
            const waste = reality.unsoldWaste[j];
            const isActive = sold > 0;
            const clearingPrice = reality.unitPrices[j];
            const priceDropPct =
              ((params.a[j] - clearingPrice) / Math.max(1, params.a[j])) * 100;
            const maxBatches = Math.max(1, Math.floor(params.D[j] / params.L[j]));
            const displayedCrates = Math.min(batches, 14);

            return (
              <div
                key={j}
                className={`relative overflow-hidden rounded-xl border p-3 transition-all duration-300 ${
                  isActive
                    ? `bg-slate-900/75 ${meta.border}`
                    : 'border-slate-800/80 bg-slate-950/70 opacity-75'
                }`}
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${
                        isActive
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-rose-500/35 bg-rose-500/10 text-rose-300'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Power className="h-3 w-3" /> RUNNING
                        </>
                      ) : (
                        <>
                          <PowerOff className="h-3 w-3" /> DROPPED
                        </>
                      )}
                    </span>
                    <span className={`text-xs font-bold ${isActive ? 'text-slate-100' : 'text-slate-400'}`}>
                      {meta.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    {isActive ? (
                      <span className="text-slate-400">
                        Launch:{' '}
                        <span className="font-semibold text-rose-300">
                          -€{params.F[j].toLocaleString()}
                        </span>
                      </span>
                    ) : (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Saved €{params.F[j].toLocaleString()} launch cost
                      </span>
                    )}
                  </div>
                </div>

                {/* Animated Conveyor Belt + Batch Pallets */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="relative flex h-9 flex-1 items-center overflow-hidden rounded-lg border border-slate-800 bg-[#05080f] px-2">
                    {/* Moving conveyor stripes */}
                    <div
                      className={`pointer-events-none absolute inset-0 opacity-20 ${
                        isActive ? 'conveyor-track' : ''
                      }`}
                    />
                    {isActive ? (
                      <div className="relative z-10 flex items-center gap-1">
                        {Array.from({ length: displayedCrates }).map((_, idx) => (
                          <div
                            key={idx}
                            title={`Batch #${idx + 1} (${params.L[j]} units)`}
                            className={`flex h-5 w-5 items-center justify-center rounded-[4px] border border-white/15 ${meta.bar} bg-opacity-85 text-[9px] font-bold text-slate-950 shadow-sm transition-transform`}
                          >
                            {params.L[j]}
                          </div>
                        ))}
                        {batches > displayedCrates && (
                          <span className="ml-1 font-mono text-[10px] font-semibold text-slate-300">
                            +{batches - displayedCrates}
                          </span>
                        )}
                        {waste > 0.05 && (
                          <div
                            title={`Unsold partial batch: ${waste.toFixed(1)} units lost (< lot size ${params.L[j]})`}
                            className="ml-1.5 flex h-5 items-center gap-1 rounded-[4px] border border-dashed border-rose-400/70 bg-rose-500/20 px-1.5 font-mono text-[9px] font-bold text-rose-300"
                          >
                            <AlertTriangle className="h-2.5 w-2.5" />
                            +{waste.toFixed(1)}u scrap
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="relative z-10 flex w-full items-center justify-between font-mono text-[10px] text-slate-500">
                        <span>LINE HALTED — MARGIN CANNOT COVER €{params.F[j].toLocaleString()} LAUNCH</span>
                        <span>0 lots</span>
                      </div>
                    )}
                  </div>

                  {/* Quick lot count badge */}
                  <div className="flex w-20 flex-col items-end font-mono">
                    <span className={`text-xs font-bold ${isActive ? meta.accent : 'text-slate-500'}`}>
                      {sold} u
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {batches}/{maxBatches} lots
                    </span>
                  </div>
                </div>

                {/* Telemetry Footer */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-3 text-slate-400">
                    <span>
                      Plan: <strong className="text-slate-200">{planned.toFixed(1)}u</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      Price:{' '}
                      <strong
                        className={
                          priceDropPct > 30
                            ? 'text-rose-400'
                            : priceDropPct > 15
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }
                      >
                        €{clearingPrice.toFixed(1)}
                      </strong>
                      {isActive && priceDropPct > 1 && (
                        <span className="inline-flex items-center text-[10px] text-rose-400/90">
                          <TrendingDown className="mr-0.5 h-2.5 w-2.5" />-{priceDropPct.toFixed(0)}%
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">
                      Net Margin:{' '}
                      <strong
                        className={
                          reality.productNetMargins[j] > 0 ? 'text-slate-100' : 'text-slate-500'
                        }
                      >
                        €{Math.round(reality.productNetMargins[j]).toLocaleString()}
                      </strong>
                    </span>
                    {!isMIP && waste > 0.05 && (
                      <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] text-rose-300">
                        Non-integer!
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT: Machines M1 & M2 Thermal Reactors */}
        <div className="flex flex-col gap-3 xl:col-span-5">
          {MACHINES.map((m) => {
            const hReal = reality.h[m];
            const hPlan = hPlanned[m];
            const capBase = params.H[m];
            const capTotal =
              capBase + (params.nightShift.enabled ? params.nightShift.extraHours : 0);
            const pctReal = Math.min(100, (hReal / Math.max(1, capTotal)) * 100);
            const pctNom = Math.min(100, (params.Hnom[m] / Math.max(1, capTotal)) * 100);
            const pctBase = Math.min(100, (capBase / Math.max(1, capTotal)) * 100);

            const linCost = params.kappa[m] * hReal;
            const realCost = machineWearCost(m, hReal, params);
            const surcharge = realCost - linCost;
            const zone = getThermalZone(m, hReal);
            const spinDuration = hReal > 1 ? Math.max(0.7, 5 - (hReal / capTotal) * 4.1) : 0;

            return (
              <div
                key={m}
                className={`flex flex-1 flex-col justify-between rounded-xl border bg-slate-900/75 p-3.5 transition-all duration-300 ${zone.border} ${zone.glow}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-950">
                      <Cog
                        className={`h-6 w-6 ${zone.color}`}
                        style={
                          spinDuration > 0
                            ? {
                                animation: `spin ${spinDuration.toFixed(2)}s linear infinite`,
                              }
                            : undefined
                        }
                      />
                      {hReal > params.Hnom[m] * 1.8 && (
                        <Flame className="absolute -right-1 -top-1 h-3.5 w-3.5 animate-bounce text-orange-400" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-100">
                          Machine {m}
                        </span>
                        <span className={`font-mono text-[10px] font-bold ${zone.color}`}>
                          {zone.label}
                        </span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        κ={params.kappa[m]} €/h @ H̄={params.Hnom[m]}h · Cap={capBase}h
                        {params.nightShift.enabled ? ` (+${params.nightShift.extraHours}h)` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <div className="text-base font-extrabold text-slate-100">
                      {hReal.toFixed(0)}
                      <span className="text-xs font-normal text-slate-400"> h</span>
                    </div>
                    {Math.abs(hPlan - hReal) > 1 && (
                      <div className="text-[10px] text-slate-500">plan {hPlan.toFixed(0)}h</div>
                    )}
                  </div>
                </div>

                {/* Thermal Load Gauge Bar */}
                <div className="mt-3">
                  <div className="relative h-3.5 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950">
                    {/* Night Shift extension zone tint */}
                    {params.nightShift.enabled && (
                      <div
                        className="absolute bottom-0 top-0 bg-purple-500/15"
                        style={{ left: `${pctBase}%`, right: 0 }}
                      />
                    )}
                    {/* Filled bar */}
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${zone.barColor}`}
                      style={{ width: `${pctReal}%` }}
                    />
                    {/* Nominal threshold marker */}
                    <div
                      title={`Nominal Regime H̄ = ${params.Hnom[m]}h`}
                      className="absolute bottom-0 top-0 w-0.5 bg-cyan-300 shadow-[0_0_6px_#67e8f9]"
                      style={{ left: `${pctNom}%` }}
                    />
                    {params.nightShift.enabled && (
                      <div
                        title={`Daytime Capacity = ${capBase}h`}
                        className="absolute bottom-0 top-0 w-0.5 bg-purple-400"
                        style={{ left: `${pctBase}%` }}
                      />
                    )}
                  </div>

                  <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>0h</span>
                    <span className="text-cyan-300/90">H̄={params.Hnom[m]}h nominal</span>
                    <span>{capTotal}h max</span>
                  </div>
                </div>

                {/* Cost Comparison Strip: Linear vs True h^(3/2) */}
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-800/80 bg-slate-950/80 p-2 font-mono text-[10px]">
                  <div>
                    <div className="text-slate-500">Linear κ·h</div>
                    <div className="font-semibold text-slate-300">
                      €{Math.round(linCost).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">True h^1.5</div>
                    <div className="font-bold text-slate-100">
                      €{Math.round(realCost).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Wear Penalty</div>
                    <div
                      className={`font-bold ${
                        surcharge > 200
                          ? 'text-rose-400'
                          : surcharge > 0
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                      }`}
                    >
                      {surcharge >= 0 ? '+' : ''}€{Math.round(surcharge).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Per-product hour share pills */}
                <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[10px]">
                  <Package className="h-3 w-3 text-slate-500" />
                  {PRODUCTS.map((j) => {
                    const contrib = params.t[j][m] * reality.Q[j];
                    return (
                      <span
                        key={j}
                        className={`rounded px-1.5 py-0.5 ${
                          contrib > 0
                            ? 'bg-slate-800/90 text-slate-200'
                            : 'bg-slate-950/60 text-slate-600'
                        }`}
                      >
                        {j}: {contrib.toFixed(0)}h
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
