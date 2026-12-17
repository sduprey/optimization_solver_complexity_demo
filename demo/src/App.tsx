import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Factory,
  FileDown,
  Pause,
  Play,
  Sigma,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { DEFAULT_PARAMS, SCENARIO_PRESETS, cloneParams } from './engine/presets';
import { solveAllStages } from './engine/solver';
import { FactoryParams, STAGES, StageId } from './engine/types';
import { StagePipeline } from './components/StagePipeline';
import { Polytope3D } from './components/Polytope3D';
import { PromisedVsRealChart } from './components/PromisedVsRealChart';
import { FactoryFloor } from './components/FactoryFloor';
import { PhysicsCurves } from './components/PhysicsCurves';
import { ParameterControls } from './components/ParameterControls';
import { MathInspectorModal } from './components/MathInspectorModal';

export function App() {
  const [params, setParams] = useState<FactoryParams>(() => cloneParams(DEFAULT_PARAMS));
  const [activePresetId, setActivePresetId] = useState<string>('notebook-default');
  const [activeStage, setActiveStage] = useState<StageId>('LP');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [mathOpen, setMathOpen] = useState<boolean>(false);

  const bundle = useMemo(() => solveAllStages(params), [params]);
  const activeSolution = bundle.stages[activeStage];

  // Auto-step evolution playback: LP -> QP -> NLP -> MIP
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => {
        const idx = STAGES.indexOf(prev);
        return STAGES[(idx + 1) % STAGES.length];
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleSelectPreset = (presetId: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(presetId);
    setParams(cloneParams(found.params));
  };

  const handleParamChange = (next: FactoryParams) => {
    setActivePresetId('custom');
    setParams(next);
  };

  const handleReset = () => {
    setActivePresetId('notebook-default');
    setParams(cloneParams(DEFAULT_PARAMS));
  };

  const activePreset = SCENARIO_PRESETS.find((p) => p.id === activePresetId);

  return (
    <div className="min-h-screen pb-10">
      {/* TOP COMMAND HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-gradient-to-br from-cyan-500/20 to-emerald-500/15 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
              <Factory className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight text-slate-100 sm:text-base">
                  OPTIFORGE
                </h1>
                <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                  LP → QP → NLP → MIP
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                One Factory, Four Optimization Models · Real-Time Global Solver
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-1.5 font-mono text-[10.5px] text-slate-300 lg:flex">
              <Cpu className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                4 models solved in{' '}
                <strong className="text-emerald-300">{bundle.totalSolveMs.toFixed(1)} ms</strong>
              </span>
              <span className="text-slate-600">|</span>
              <span>
                MIP checked{' '}
                <strong className="text-cyan-300">
                  {bundle.mipEnumeratedCount.toLocaleString()}
                </strong>{' '}
                batch combos
              </span>
            </div>

            <button
              onClick={() => setIsPlaying((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                isPlaying
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                  : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause Evolution' : 'Play LP → MIP'}
            </button>

            <button
              onClick={() => setMathOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Sigma className="h-3.5 w-3.5" />
              Math & Pyomo
            </button>

            <a
              href="./Optimization_LP_to_MIP_Mathematical_Guide.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-200"
              title="Open or download the 6-page mathematical & algorithmic guide PDF"
            >
              <FileDown className="h-3.5 w-3.5 text-emerald-400" />
              Math Guide PDF
            </a>
          </div>
        </div>

        {/* Scenario Preset Bar */}
        <div className="border-t border-slate-800/60 bg-[#050911]/90">
          <div className="mx-auto flex max-w-[1600px] items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
            <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <Sparkles className="h-3 w-3 text-amber-400" />
              Scenarios:
            </span>
            {SCENARIO_PRESETS.map((preset) => {
              const selected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    selected
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span>{preset.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[9px] ${
                      selected ? 'bg-cyan-400/20 text-cyan-200' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {preset.badge}
                  </span>
                </button>
              );
            })}
            {activePresetId === 'custom' && (
              <span className="shrink-0 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 font-mono text-[10px] font-bold text-amber-300">
                Custom Parameters
              </span>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1600px] space-y-5 px-4 pt-5 sm:px-6">
        {/* Scenario Storyline Banner */}
        {activePreset && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-4 py-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                {activePreset.name}
              </span>
              <span>{activePreset.description}</span>
            </div>
            <span className="font-mono text-[10px] text-slate-500">
              Active Stage: <strong className="text-slate-200">{activeSolution.title}</strong>
            </span>
          </div>
        )}

        {/* 1. FOUR-STAGE PROGRESSION RIBBON */}
        <StagePipeline
          bundle={bundle}
          activeStage={activeStage}
          onSelectStage={(s) => {
            setIsPlaying(false);
            setActiveStage(s);
          }}
        />

        {/* 2. MAIN COMMAND GRID: 9 COLS VISUALS + 3 COLS PARAMETER LAB */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* VISUAL TELEMETRY DECK */}
          <div className="space-y-5 xl:col-span-9">
            {/* Row A: 3D Polytope + Promised vs Real Profit */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Polytope3D
                  params={params}
                  bundle={bundle}
                  activeStage={activeStage}
                  onSelectStage={(s) => {
                    setIsPlaying(false);
                    setActiveStage(s);
                  }}
                />
              </div>
              <div className="lg:col-span-6">
                <PromisedVsRealChart
                  bundle={bundle}
                  activeStage={activeStage}
                  onSelectStage={(s) => {
                    setIsPlaying(false);
                    setActiveStage(s);
                  }}
                />
              </div>
            </div>

            {/* Row B: Animated Factory Floor & Machine Wear Reactors */}
            <FactoryFloor params={params} solution={activeSolution} />

            {/* Row C: Nonlinear Physics Curves + Synthesis & Verification Table */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <PhysicsCurves
                  params={params}
                  bundle={bundle}
                  activeStage={activeStage}
                />
              </div>

              {/* Synthesis Table & Key Takeaways */}
              <div className="panel-card flex flex-col justify-between overflow-hidden lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                      <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
                        Benchmark & Global Proof
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  <div className="overflow-x-auto p-3">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500">
                          <th className="py-1.5 pr-2">Model</th>
                          <th className="px-1.5 py-1.5 text-right">q_A</th>
                          <th className="px-1.5 py-1.5 text-right">q_B</th>
                          <th className="px-1.5 py-1.5 text-right">q_C</th>
                          <th className="px-1.5 py-1.5 text-right">Promised</th>
                          <th className="py-1.5 pl-1.5 text-right">Real</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {bundle.ordered.map((s) => {
                          const selected = s.id === activeStage;
                          return (
                            <tr
                              key={s.id}
                              onClick={() => {
                                setIsPlaying(false);
                                setActiveStage(s.id);
                              }}
                              className={`cursor-pointer transition ${
                                selected
                                  ? 'bg-cyan-500/10 text-slate-100'
                                  : 'text-slate-300 hover:bg-slate-800/40'
                              }`}
                            >
                              <td className="py-2 pr-2 font-bold">{s.shortTitle}</td>
                              <td className="px-1.5 py-2 text-right">{s.q.A.toFixed(0)}</td>
                              <td className="px-1.5 py-2 text-right">{s.q.B.toFixed(0)}</td>
                              <td className="px-1.5 py-2 text-right">{s.q.C.toFixed(0)}</td>
                              <td className="px-1.5 py-2 text-right text-slate-400">
                                €{Math.round(s.promisedProfit).toLocaleString()}
                              </td>
                              <td
                                className={`py-2 pl-1.5 text-right font-bold ${
                                  s.reality.realProfit < 0
                                    ? 'text-rose-400'
                                    : s.id === 'MIP'
                                      ? 'text-emerald-400'
                                      : 'text-slate-100'
                                }`}
                              >
                                {s.reality.realProfit >= 0 ? '+' : ''}€
                                {Math.round(s.reality.realProfit).toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Key Takeaways */}
                <div className="border-t border-slate-800/80 bg-slate-950/60 p-3.5 text-[11px] leading-relaxed text-slate-300">
                  <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    Key Takeaways
                  </div>
                  <ul className="space-y-1 text-slate-400">
                    <li>
                      <strong className="text-slate-200">1. Richer model ≠ higher promised profit:</strong>{' '}
                      LP promises the most and delivers the worst reality.
                    </li>
                    <li>
                      <strong className="text-slate-200">2. Discrete variables unlock step-changes:</strong>{' '}
                      Only MIP sees launch costs and lot sizes: it drops Product C to save F_C and plans whole lots only.
                    </li>
                    <li>
                      <strong className="text-slate-200">3. Reformulate, don&apos;t approximate:</strong>{' '}
                      h^(3/2) becomes exact rotated SOCP cones (s²≤h, h²≤s·z) for Gurobi.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT RAIL: LIVE PARAMETER LAB */}
          <div className="xl:col-span-3">
            <div className="xl:sticky xl:top-28">
              <ParameterControls
                params={params}
                onChange={handleParamChange}
                onReset={handleReset}
              />
            </div>
          </div>
        </div>
      </main>

      {/* MATH & PYOMO INSPECTOR MODAL */}
      <MathInspectorModal
        open={mathOpen}
        activeStage={activeStage}
        onSelectStage={setActiveStage}
        onClose={() => setMathOpen(false)}
      />
    </div>
  );
}

export default App;
