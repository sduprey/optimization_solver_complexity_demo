import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  BrainCircuit,
  CloudLightning,
  FileDown,
  Radio,
  TrainFront,
  Users,
} from 'lucide-react';
import { RosteringParams } from './engines/rosteringSolver';
import { TramRosteringModule } from './components/TramRosteringModule';
import { RegulationModule } from './components/RegulationModule';
import { WeatherRobustModule } from './components/WeatherRobustModule';
import { IncidentDispatchModule } from './components/IncidentDispatchModule';
import { AbsenceForecastModule } from './components/AbsenceForecastModule';

type ModuleId = 'rostering' | 'regulation' | 'weather' | 'dispatch' | 'forecast';

interface ModuleMeta {
  id: ModuleId;
  code: string;
  staffing: string;
  title: string;
  shortTitle: string;
  orType: string;
  briefRef: string;
  pdfFile: string;
  accent: string;
  icon: React.FC<{ className?: string }>;
}

const MODULES: ModuleMeta[] = [
  {
    id: 'rostering',
    code: '01',
    staffing: 'DS #1',
    title: 'Tram Driver Rostering',
    shortTitle: 'Tram Rostering',
    orType: 'ILP / Set Partitioning / CP',
    briefRef: 'Rotating tram rosters under 11h rest, max streaks, coverage & equity',
    pdfFile: './pdfs/01_Tram_Rostering_Math_Explainer.pdf',
    accent: 'text-sky-400 border-sky-500/50 bg-sky-500/15',
    icon: Users,
  },
  {
    id: 'regulation',
    code: '02',
    staffing: 'Lead + DS #2–3',
    title: 'Real-Time Bus & Rail Regulation',
    shortTitle: 'Bus/Rail Regulation',
    orType: 'Rolling-Horizon MIP + Heuristics',
    briefRef: 'Eliminating bus bunching via holding, short-turning & TSP priority',
    pdfFile: './pdfs/02_Realtime_Regulation_Math_Explainer.pdf',
    accent: 'text-emerald-400 border-emerald-500/50 bg-emerald-500/15',
    icon: Activity,
  },
  {
    id: 'weather',
    code: '03',
    staffing: 'DS #4',
    title: 'Weather-Resilient Transport Plan',
    shortTitle: 'Weather & Climate',
    orType: 'Two-Stage Stochastic / Robust CVaR',
    briefRef: 'Adapting fleet mix & shuttle recourse across heatwave, ice & flood',
    pdfFile: './pdfs/03_Weather_Robust_Math_Explainer.pdf',
    accent: 'text-amber-400 border-amber-500/50 bg-amber-500/15',
    icon: CloudLightning,
  },
  {
    id: 'dispatch',
    code: '04',
    staffing: 'DS #5',
    title: 'Incident Field Staff Dispatch',
    shortTitle: 'Incident Dispatch',
    orType: 'Assignment / Max-Coverage MIP',
    briefRef: 'Skill-matched rapid deployment across disrupted stations under SLA',
    pdfFile: './pdfs/04_Incident_Dispatch_Math_Explainer.pdf',
    accent: 'text-rose-400 border-rose-500/50 bg-rose-500/15',
    icon: Radio,
  },
  {
    id: 'forecast',
    code: '05',
    staffing: 'DS #6',
    title: 'ML Absence Forecast → Reserve OR',
    shortTitle: 'ML Absence → OR',
    orType: 'ML Quantiles + Newsvendor OR',
    briefRef: 'Probabilistic absence forecasting feeding optimal standby pool & DS #1',
    pdfFile: './pdfs/05_ML_Absence_Forecast_Math_Explainer.pdf',
    accent: 'text-purple-400 border-purple-500/50 bg-purple-500/15',
    icon: BrainCircuit,
  },
];

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('rostering');
  const [rosteringParams, setRosteringParams] = useState<RosteringParams>({
    maxConsecutiveDays: 5,
    enforce11hRest: true,
    fairnessWeight: 6,
    absentDriverCount: 1,
    weekendBoost: 0,
  });
  const [linkedFromForecast, setLinkedFromForecast] = useState<boolean>(false);

  const currentMeta = MODULES.find((m) => m.id === activeModule)!;

  const handlePushToRostering = (recommendedAbsences: number) => {
    setRosteringParams((prev) => ({
      ...prev,
      absentDriverCount: recommendedAbsences,
    }));
    setLinkedFromForecast(true);
    setActiveModule('rostering');
  };

  return (
    <div className="min-h-screen pb-12">
      {/* TOP OCC COMMAND HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060a12]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1580px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-gradient-to-br from-sky-500/20 to-emerald-500/20 shadow-[0_0_20px_rgba(56,189,248,0.22)]">
              <TrainFront className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight text-slate-100 sm:text-base">
                  TRANSIT OR COMMAND SUITE
                </h1>
                <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  5 LIVE WORKSTREAMS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Public Transport Operations Research &amp; Predictive Staffing Showcase
              </p>
            </div>
          </div>

          {/* Right PDF Quick Links */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={currentMeta.pdfFile}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/12 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/25"
              title={`Open dedicated mathematical explainer PDF for ${currentMeta.title}`}
            >
              <FileDown className="h-3.5 w-3.5" />
              {currentMeta.staffing} Math Explainer PDF
            </a>

            <a
              href="./pdfs/00_Transit_OR_Suite_Master_Guide.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-200"
              title="Open unified Master Guide PDF covering all 5 transit OR workstreams"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
              Master Guide PDF
            </a>
          </div>
        </div>

        {/* 5-Workstream Selector Navigation */}
        <div className="border-t border-slate-800/70 bg-[#05080f]/95">
          <div className="mx-auto grid max-w-[1580px] grid-cols-2 gap-2 px-4 py-2.5 sm:px-6 lg:grid-cols-5">
            {MODULES.map((m) => {
              const Icon = m.icon;
              const isAct = activeModule === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setActiveModule(m.id)}
                  className={`flex flex-col justify-between rounded-xl border px-3 py-2 text-left transition-all ${
                    isAct
                      ? `${m.accent} shadow-[0_0_18px_rgba(56,189,248,0.14)]`
                      : 'border-slate-800/90 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold">
                      <Icon className="h-3.5 w-3.5" />
                      {m.code} · {m.staffing}
                    </span>
                  </div>
                  <div className={`mt-1 text-xs font-bold ${isAct ? 'text-white' : 'text-slate-200'}`}>
                    {m.shortTitle}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[9.5px] opacity-75">
                    {m.orType}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1580px] space-y-4 px-4 pt-5 sm:px-6">
        {/* Active Workstream Mission Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${currentMeta.accent}`}>
              {currentMeta.staffing}
            </span>
            <strong className="text-slate-100">{currentMeta.title}</strong>
            <span className="text-slate-500">—</span>
            <span className="text-slate-300">{currentMeta.briefRef}</span>
          </div>
          <span className="font-mono text-[10.5px] text-cyan-300">{currentMeta.orType}</span>
        </div>

        {/* Active Module Workspace */}
        {activeModule === 'rostering' && (
          <TramRosteringModule
            params={rosteringParams}
            onChangeParams={(next) => {
              setLinkedFromForecast(false);
              setRosteringParams(next);
            }}
            linkedFromForecast={linkedFromForecast}
          />
        )}
        {activeModule === 'regulation' && <RegulationModule />}
        {activeModule === 'weather' && <WeatherRobustModule />}
        {activeModule === 'dispatch' && <IncidentDispatchModule />}
        {activeModule === 'forecast' && (
          <AbsenceForecastModule onPushToRostering={handlePushToRostering} />
        )}
      </main>
    </div>
  );
}

export default App;
