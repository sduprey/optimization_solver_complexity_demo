import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Coins,
  Flame,
  Moon,
  Package,
  RotateCcw,
  Sliders,
  TrendingDown,
} from 'lucide-react';
import { FactoryParams, MACHINES, PRODUCTS } from '../engine/types';

interface ParameterControlsProps {
  params: FactoryParams;
  onChange: (next: FactoryParams) => void;
  onReset: () => void;
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  accent?: string;
  onChange: (v: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  accent = 'accent-cyan-400',
  onChange,
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between font-mono text-[11px]">
      <span className="text-slate-300">{label}</span>
      <span className="font-bold text-slate-100">
        {step < 1 ? value.toFixed(2) : Math.round(value).toLocaleString()}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className={`h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 ${accent}`}
    />
  </div>
);

export const ParameterControls: React.FC<ParameterControlsProps> = ({
  params,
  onChange,
  onReset,
}) => {
  const [openGroups, setOpenGroups] = useState({
    launch: true,
    elasticity: true,
    machines: true,
    batches: false,
    nightShift: true,
  });

  const toggle = (key: keyof typeof openGroups) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="panel-card flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-3.5 w-3.5 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
            Live Parameter Lab
          </h2>
        </div>
        <button
          onClick={onReset}
          className="telemetry-chip"
          title="Reset parameters to notebook baseline"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="divide-y divide-slate-800/70">
        {/* 1. Fixed Launch Costs */}
        <div className="p-3.5">
          <button
            onClick={() => toggle('launch')}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
              <Coins className="h-3.5 w-3.5" />
              Fixed Launch Costs (F)
            </span>
            {openGroups.launch ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
          {openGroups.launch && (
            <div className="mt-3 space-y-2.5">
              <p className="text-[10px] leading-snug text-slate-400">
                Raise F_B above ≈ €1,960 (other parameters at baseline) to watch MIP drop Product B too!
              </p>
              {PRODUCTS.map((j) => (
                <SliderRow
                  key={j}
                  label={`Launch F_${j}`}
                  value={params.F[j]}
                  min={0}
                  max={5000}
                  step={100}
                  unit=" €"
                  accent="accent-rose-400"
                  onChange={(v) =>
                    onChange({ ...params, F: { ...params.F, [j]: v } })
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* 2. Price Elasticity */}
        <div className="p-3.5">
          <button
            onClick={() => toggle('elasticity')}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <TrendingDown className="h-3.5 w-3.5" />
              Price Elasticity (b)
            </span>
            {openGroups.elasticity ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
          {openGroups.elasticity && (
            <div className="mt-3 space-y-2.5">
              {PRODUCTS.map((j) => (
                <SliderRow
                  key={j}
                  label={`Price drop b_${j}`}
                  value={params.b[j]}
                  min={0.02}
                  max={0.6}
                  step={0.01}
                  unit=" €/u"
                  accent="accent-amber-400"
                  onChange={(v) =>
                    onChange({ ...params, b: { ...params.b, [j]: v } })
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* 3. Machine Capacity & Nonlinear Wear */}
        <div className="p-3.5">
          <button
            onClick={() => toggle('machines')}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              Machine Wear & Capacity
            </span>
            {openGroups.machines ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
          {openGroups.machines && (
            <div className="mt-3 space-y-2.5">
              {MACHINES.map((m) => (
                <SliderRow
                  key={`H-${m}`}
                  label={`Capacity H_${m}`}
                  value={params.H[m]}
                  min={120}
                  max={600}
                  step={10}
                  unit=" h"
                  accent="accent-cyan-400"
                  onChange={(v) =>
                    onChange({ ...params, H: { ...params.H, [m]: v } })
                  }
                />
              ))}
              {MACHINES.map((m) => (
                <SliderRow
                  key={`k-${m}`}
                  label={`Wear cost κ_${m}`}
                  value={params.kappa[m]}
                  min={2}
                  max={30}
                  step={1}
                  unit=" €/h"
                  accent="accent-orange-400"
                  onChange={(v) =>
                    onChange({ ...params, kappa: { ...params.kappa, [m]: v } })
                  }
                />
              ))}
              <SliderRow
                label="Nominal Regime H̄"
                value={params.Hnom.M1}
                min={60}
                max={240}
                step={10}
                unit=" h"
                accent="accent-sky-400"
                onChange={(v) =>
                  onChange({ ...params, Hnom: { M1: v, M2: v } })
                }
              />
            </div>
          )}
        </div>

        {/* 4. Binary Night Shift Extension */}
        <div className="p-3.5">
          <button
            onClick={() => toggle('nightShift')}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300">
              <Moon className="h-3.5 w-3.5" />
              Binary Night Shift (Bonus)
            </span>
            {openGroups.nightShift ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
          {openGroups.nightShift && (
            <div className="mt-3 space-y-2.5">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2">
                <span className="text-[11px] font-medium text-slate-200">
                  Allow MIP Night Shift
                </span>
                <input
                  type="checkbox"
                  checked={params.nightShift.enabled}
                  onChange={(e) =>
                    onChange({
                      ...params,
                      nightShift: {
                        ...params.nightShift,
                        enabled: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-purple-400"
                />
              </label>

              {params.nightShift.enabled && (
                <>
                  <SliderRow
                    label="Extra Capacity +ΔH"
                    value={params.nightShift.extraHours}
                    min={50}
                    max={250}
                    step={10}
                    unit=" h"
                    accent="accent-purple-400"
                    onChange={(v) =>
                      onChange({
                        ...params,
                        nightShift: { ...params.nightShift, extraHours: v },
                      })
                    }
                  />
                  <SliderRow
                    label="Shift Fixed Cost"
                    value={params.nightShift.fixedCost}
                    min={200}
                    max={3000}
                    step={100}
                    unit=" €"
                    accent="accent-purple-400"
                    onChange={(v) =>
                      onChange({
                        ...params,
                        nightShift: { ...params.nightShift, fixedCost: v },
                      })
                    }
                  />
                </>
              )}
            </div>
          )}
        </div>

        {/* 5. Discrete Batch Sizes */}
        <div className="p-3.5">
          <button
            onClick={() => toggle('batches')}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Package className="h-3.5 w-3.5" />
              Discrete Batch Sizes (L)
            </span>
            {openGroups.batches ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
          {openGroups.batches && (
            <div className="mt-3 space-y-2.5">
              {PRODUCTS.map((j) => (
                <SliderRow
                  key={j}
                  label={`Lot Size L_${j}`}
                  value={params.L[j]}
                  min={5}
                  max={50}
                  step={5}
                  unit=" u"
                  accent="accent-emerald-400"
                  onChange={(v) =>
                    onChange({ ...params, L: { ...params.L, [j]: v } })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
