import React, { useState } from 'react';
import {
  Compass,
  TrainFront,
  Activity,
  CloudRainWind,
  Radio,
  TrendingUp,
  Sigma,
  LayoutGrid,
  ChevronRight,
  BookOpen,
  FileText,
  FileCode2,
  Download,
  ExternalLink,
} from 'lucide-react';
import { TeX } from './components/MathUI';
import { Lab00Foundations } from './labs/Lab00Foundations';
import { Lab01TramRostering } from './labs/Lab01TramRostering';
import { Lab02Regulation } from './labs/Lab02Regulation';
import { Lab03WeatherCVaR } from './labs/Lab03WeatherCVaR';
import { Lab04DispatchTU } from './labs/Lab04DispatchTU';
import { Lab05NewsvendorML } from './labs/Lab05NewsvendorML';

type LabId = 'home' | '00' | '01' | '02' | '03' | '04' | '05';

interface LabMeta {
  id: Exclude<LabId, 'home'>;
  num: string;
  title: string;
  shortTitle: string;
  notebook: string;
  pdf: string;
  subtitle: string;
  formulaTex: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  tags: string[];
  icon: React.FC<{ className?: string }>;
}

const GITHUB_NB_BASE =
  'https://github.com/sduprey/optimization_solver_complexity_demo/blob/main/notebooks';

const LABS: LabMeta[] = [
  {
    id: '00',
    num: '00',
    title: 'Fondements de la Recherche Opérationnelle',
    shortTitle: '00 · RO',
    notebook: '00_fondements_ro.ipynb',
    pdf: '00_Transit_OR_Suite_Master_Guide.pdf',
    subtitle: 'Convexité & valeurs propres de la Hessienne, Dualité Forte LP, Conditions KKT et Arbre Branch-and-Bound.',
    formulaTex: String.raw`c^\top x^* = b^\top y^* \quad\wedge\quad \nabla f(x^*) + \lambda^*\nabla g(x^*) = 0`,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    tags: ['Convexité', 'Dualité LP', 'KKT', 'Branch & Bound'],
    icon: Compass,
  },
  {
    id: '01',
    num: '01',
    title: 'DS #1 · Roulement des Conducteurs Tramway',
    shortTitle: '01 · Tram',
    notebook: '01_roulement_tramway_ds1.ipynb',
    pdf: '01_Tram_Rostering_Math_Explainer.pdf',
    subtitle: 'Repos légaux 11h, coupes de clique polyédrales, linéarisation de Fortet (6b)–(6c) et Génération de Colonnes RCSPP.',
    formulaTex: String.raw`\bar{c}_p = c_p - \sum_{t,s} a_{t,s}^p \pi_{t,s} - \mu < 0`,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
    tags: ['Coupes Clique', 'Fortet ILP', 'Min-Max', 'Bellman RCSPP'],
    icon: TrainFront,
  },
  {
    id: '02',
    num: '02',
    title: 'DS #2–3 · Régulation Temps Réel Bus & Ferré',
    shortTitle: '02 · EWT',
    notebook: '02_regulation_temps_reel_ds23.ipynb',
    pdf: '02_Realtime_Regulation_Math_Explainer.pdf',
    subtitle: 'Instabilité exponentielle de Newell–Potts 2D, Paradoxe de l’Inspection (EWT), stabilité spectrale γ > ρ et MPC QP.',
    formulaTex: String.raw`\mathbb{E}[W] = \frac{\mathbb{E}[H]}{2} + \frac{\mathrm{Var}(H)}{2\mathbb{E}[H]}, \quad \lambda_{\mathrm{CL}} = \frac{1-\gamma}{1-\rho} < 1`,
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
    tags: ['Newell–Potts', 'Paradoxe EWT', 'Stabilité KKT', 'MPC Big-M'],
    icon: Activity,
  },
  {
    id: '03',
    num: '03',
    title: 'DS #4 · Plan de Transport Climatique & CVaR',
    shortTitle: '03 · CVaR',
    notebook: '03_plan_climatique_cvar_ds4.ipynb',
    pdf: '03_Weather_Robust_Math_Explainer.pdf',
    subtitle: 'Inégalité de Jensen, chaîne WS ≥ RP ≥ EEV (VSS & EVPI), Décomposition de Benders et CVaR linéaire de Rockafellar–Uryasev.',
    formulaTex: String.raw`\mathrm{CVaR}_\alpha(Z) = \max_{\eta}\left\{\eta - \frac{1}{1-\alpha}\mathbb{E}[(\eta-Z)_+]\right\}`,
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-200',
    tags: ['Jensen', 'WS/RP/EEV', 'Benders', 'CVaR Pareto'],
    icon: CloudRainWind,
  },
  {
    id: '04',
    num: '04',
    title: 'DS #5 · Dispatch des Agents sur Incident',
    shortTitle: '04 · TU',
    notebook: '04_dispatch_agents_tu_ds5.ipynb',
    pdf: '04_Incident_Dispatch_Math_Explainer.pdf',
    subtitle: 'Floyd–Warshall Θ(n³), Totale Unimodularité (Ghouila–Houri), Algorithme Hongrois O(n³) et contre-exemple MCLP det(A) = 2.',
    formulaTex: String.raw`\det(B) \in \{-1,0,+1\} \implies x_B = B^{-1}b \in \mathbb{Z}^m`,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    tags: ['Floyd–Warshall', 'Ghouila–Houri TU', 'Hongrois', 'MCLP det=2'],
    icon: Radio,
  },
  {
    id: '05',
    num: '05',
    title: 'DS #6 · Prévision Absentéisme ML → Newsvendor',
    shortTitle: '05 · ML',
    notebook: '05_prevision_absenteisme_newsvendor_ds6.ipynb',
    pdf: '05_ML_Absence_Forecast_Math_Explainer.pdf',
    subtitle: 'Newsvendor discret exact ΔC(R), déficit gaussien analytique, Pinball Loss alignée, Prédiction Conforme et Shapley (SHAP).',
    formulaTex: String.raw`q^* = \frac{c_u}{c_u + c_o}, \qquad \phi_0 + \sum_{k=1}^p \phi_k(f,x) = \hat{f}(x)`,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-200',
    tags: ['Newsvendor', 'Gaussien', 'Pinball & Conforme', 'SHAP'],
    icon: TrendingUp,
  },
];

export default function App() {
  const [active, setActive] = useState<LabId>('home');
  const currentMeta = LABS.find((l) => l.id === active);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC]">
      {/* Top sticky header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActive('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm group-hover:bg-indigo-600 transition-colors">
              <Sigma className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
                MathLab RO
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                  6 Mini-Apps · LaTeX Live
                </span>
              </div>
              <div className="text-[11px] text-slate-500 hidden xl:block whitespace-nowrap">
                Notebooks <span className="font-mono-code">00_* → 05_*</span>
              </div>
            </div>
          </button>

          {/* Compact navigation pills */}
          <nav className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setActive('home')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer shrink-0 ${
                active === 'home'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Portail
            </button>
            {LABS.map((lab) => {
              const Icon = lab.icon;
              const isAct = active === lab.id;
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => setActive(lab.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer shrink-0 ${
                    isAct
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{lab.shortTitle}</span>
                  <span className="lg:hidden">{lab.num}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {active === 'home' ? (
          <div className="space-y-6">
            {/* Hero banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-lg">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-indigo-200">
                  <BookOpen className="w-3.5 h-3.5" />
                  Laboratoire Mathématique Interactif · Notebooks 00 à 05
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                  Comprendre toute la Recherche Opérationnelle par l’image et les formules vivantes
                </h1>
                <p className="text-sm text-indigo-100/90 leading-relaxed">
                  Chacune des <b>6 mini-applications</b> ci-dessous est le miroir visuel direct d’un de vos notebooks Python
                  (<code className="text-indigo-200">00_fondements_ro.ipynb</code> à <code className="text-indigo-200">05_prevision_absenteisme_newsvendor_ds6.ipynb</code>).
                  Déplacez un curseur : les graphiques SVG, les solveurs et les <b>formules LaTeX (KaTeX)</b> se recalculent instantanément, avec les démonstrations complètes et les dictionnaires de notations à portée de clic.
                </p>
              </div>
            </div>

            {/* 6 Mini-App Gallery Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {LABS.map((lab) => {
                const Icon = lab.icon;
                return (
                  <div
                    key={lab.id}
                    onClick={() => setActive(lab.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setActive(lab.id);
                    }}
                    className="group text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`w-10 h-10 rounded-xl ${lab.accentBg} ${lab.accentText} border ${lab.accentBorder} flex items-center justify-center`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono-code text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                          NB {lab.num}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                          {lab.title}
                        </h2>
                        <div className="text-[11px] font-mono-code text-slate-400 mt-0.5">{lab.notebook}</div>
                      </div>

                      {/* Signature LaTeX Equation rendered live on the card! */}
                      <div className={`rounded-xl ${lab.accentBg} border ${lab.accentBorder} px-3 py-2 text-slate-900 overflow-x-auto`}>
                        <TeX tex={lab.formulaTex} block className="text-xs" />
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{lab.subtitle}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                      {/* Direct PDF & Notebook resource links */}
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={`./pdfs/${lab.pdf}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition-colors"
                          title={`Ouvrir la monographie PDF : ${lab.pdf}`}
                        >
                          <FileText className="w-3 h-3" />
                          PDF Math
                        </a>
                        <a
                          href={`${GITHUB_NB_BASE}/${lab.notebook}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                          title={`Voir le notebook exécuté sur GitHub : ${lab.notebook}`}
                        >
                          <FileCode2 className="w-3 h-3" />
                          Notebook
                        </a>
                        <a
                          href={`./notebooks/${lab.notebook}`}
                          download={lab.notebook}
                          className="inline-flex items-center justify-center p-1.5 rounded-lg text-slate-600 bg-slate-100 border border-slate-200 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                          title={`Télécharger ${lab.notebook}`}
                        >
                          <Download className="w-3 h-3" />
                        </a>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1">
                          {lab.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-indigo-700 group-hover:translate-x-0.5 transition-transform shrink-0">
                          Ouvrir <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Active Lab Banner */}
            {currentMeta && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl ${currentMeta.accentBg} ${currentMeta.accentText} border ${currentMeta.accentBorder} flex items-center justify-center shrink-0`}>
                      <currentMeta.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono-code font-bold px-2 py-0.5 rounded-md bg-slate-900 text-white">
                          notebooks/{currentMeta.notebook}
                        </span>
                        {currentMeta.tags.map((tag) => (
                          <span key={tag} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${currentMeta.accentBg} ${currentMeta.accentText}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h1 className="text-xl font-extrabold text-slate-900 mt-1 tracking-tight">
                        {currentMeta.title}
                      </h1>
                      <p className="text-xs text-slate-600 mt-0.5">{currentMeta.subtitle}</p>
                    </div>
                  </div>

                  <div className={`rounded-xl ${currentMeta.accentBg} border ${currentMeta.accentBorder} px-4 py-2 shrink-0 max-w-full overflow-x-auto`}>
                    <TeX tex={currentMeta.formulaTex} block className="text-xs" />
                  </div>
                </div>

                {/* Matching Math PDF & Companion Notebook Action Bar */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="text-xs font-semibold text-slate-500">
                    Documents compagnons de ce laboratoire :
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`./pdfs/${currentMeta.pdf}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-xs transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Monographie Math PDF (FR)
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                    <a
                      href={`${GITHUB_NB_BASE}/${currentMeta.notebook}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition-colors"
                    >
                      <FileCode2 className="w-3.5 h-3.5" />
                      Ouvrir le Notebook (GitHub)
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                    <a
                      href={`./notebooks/${currentMeta.notebook}`}
                      download={currentMeta.notebook}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Télécharger {currentMeta.notebook}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Render selected lab */}
            {active === '00' && <Lab00Foundations />}
            {active === '01' && <Lab01TramRostering />}
            {active === '02' && <Lab02Regulation />}
            {active === '03' && <Lab03WeatherCVaR />}
            {active === '04' && <Lab04DispatchTU />}
            {active === '05' && <Lab05NewsvendorML />}
          </div>
        )}
      </main>
    </div>
  );
}
