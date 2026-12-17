import React, { useMemo, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { FormulaCard, NotationAccordion, NotationItem, SliderControl, SubTabBar, TeX } from '../components/MathUI';

const NOTATIONS_01: NotationItem[] = [
  { symbol: 'i \\in \\mathcal{I},\\; t \\in \\mathcal{T}', domain: '\\text{Ensembles}', meaning: 'Conducteurs qualifiés tramway (|I|=6) et jours de l’horizon (|T|=7 ou 28).' },
  { symbol: 's \\in \\mathcal{S} = \\{M, J, N\\}', domain: '\\text{Postes}', meaning: 'Matin (05h–13h), Journée (13h–21h), Nuit (21h–05h), durée d_s = 8h.' },
  { symbol: 'x_{i,t,s} \\in \\{0, 1\\}', domain: '\\text{Décision ILP}', meaning: 'Vaut 1 si le conducteur i travaille le poste s le jour t.' },
  { symbol: 'u_{i,t} \\in [0, 1]', domain: '\\text{Auxiliaire Fortet}', meaning: 'Vaut 1 ssi i travaille un poste s ∈ {M,J,N} le jour t (entière automatiquement par Fortet).' },
  { symbol: '\\mathrm{Sem}_k,\\; K_{\\mathrm{sem}}', domain: '\\text{Semaines}', meaning: 'k-ième bloc hebdomadaire de 7 jours (k = 1..K_sem), repos minimal ≥ 1 jour/semaine.' },
  { symbol: '\\lambda_{\\mathrm{eq}} > 0,\\; \\tau', domain: '\\text{Équité}', meaning: 'Poids d’équité dans l’objectif et borne maximale d’heures/semaine (48h).' },
  { symbol: '\\mathcal{P},\\; \\lambda_p,\\; a_{t,s}^p', domain: '\\text{Gén. Colonnes}', meaning: 'Grilles légales complètes, variables du RMP et indicateur binaire de couverture.' },
  { symbol: '\\pi_{t,s},\\; \\mu,\\; \\bar{c}_p', domain: '\\text{Duaux Pricing}', meaning: 'Prix duaux des postes et d’effectif ; coût réduit c̄_p = c_p − Σ a_{t,s}^p π_{t,s} − μ.' },
];

const SHIFTS = [
  { id: 'M', name: 'Matin', start: 5, end: 13, cost: 280, color: '#0ea5e9', bg: 'bg-sky-100 text-sky-900 border-sky-300' },
  { id: 'J', name: 'Journée', start: 13, end: 21, cost: 310, color: '#f59e0b', bg: 'bg-amber-100 text-amber-900 border-amber-300' },
  { id: 'N', name: 'Nuit', start: 21, end: 29, cost: 375, color: '#6366f1', bg: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
];

const CG_TRACE = [
  { it: 1, rmp: 35000, rc: -4920, col: 'MMMMMRM', path: ['M', 'M', 'M', 'M', 'M', 'R', 'M'] },
  { it: 2, rmp: 25160, rc: -4845, col: 'JJJJRMJ', path: ['J', 'J', 'J', 'J', 'R', 'M', 'J'] },
  { it: 3, rmp: 15470, rc: -4680, col: 'NNRMJJN', path: ['N', 'N', 'R', 'M', 'J', 'J', 'N'] },
  { it: 4, rmp: 11110, rc: -3070, col: 'RRMNNNR', path: ['R', 'R', 'M', 'N', 'N', 'N', 'R'] },
  { it: 5, rmp: 9040, rc: -2430, col: 'RRRJJRM', path: ['R', 'R', 'R', 'J', 'J', 'R', 'M'] },
  { it: 6, rmp: 7735, rc: -1940, col: 'JRRRMJR', path: ['J', 'R', 'R', 'R', 'M', 'J', 'R'] },
  { it: 7, rmp: 6420, rc: -410, col: 'MMRJNNR', path: ['M', 'M', 'R', 'J', 'N', 'N', 'R'] },
  { it: 8, rmp: 6180, rc: 0, col: 'OPTIMUM (c̄* ≥ 0)', path: ['M', 'M', 'J', 'J', 'N', 'R', 'R'] },
];

export const Lab01TramRostering: React.FC = () => {
  const [tab, setTab] = useState<'cliques' | 'fortet' | 'cg'>('cliques');
  const [rMin, setRMin] = useState(11);
  const [lamEq, setLamEq] = useState(150);
  const [cgIter, setCgIter] = useState(4);

  // Legal transitions based on rMin
  const restMatrix = useMemo(() => {
    return SHIFTS.map((s1) =>
      SHIFTS.map((s2) => {
        const rest = s2.start + 24 - s1.end;
        return { s1: s1.id, s2: s2.id, rest, legal: rest >= rMin };
      })
    );
  }, [rMin]);

  // Deterministic roster reflecting lambda_eq tradeoff (0 -> pure cost, high -> balanced hours)
  const rosterData = useMemo(() => {
    // Low equity: concentrates cheaper M/J shifts on first 4 drivers (spread 16h)
    // High equity: smooths workload across all 6 drivers (spread 0h or 8h)
    const balanced = lamEq >= 80;
    const grid = balanced
      ? [
          ['M', 'M', 'J', 'J', 'N', 'R', 'R'],
          ['M', 'J', 'J', 'N', 'R', 'R', 'M'],
          ['J', 'J', 'N', 'R', 'R', 'M', 'M'],
          ['J', 'N', 'R', 'R', 'M', 'M', 'J'],
          ['N', 'R', 'R', 'M', 'M', 'J', 'J'],
          ['R', 'R', 'M', 'J', 'J', 'N', 'N'],
        ]
      : [
          ['M', 'M', 'M', 'M', 'M', 'M', 'R'],
          ['M', 'M', 'M', 'J', 'J', 'R', 'M'],
          ['J', 'J', 'J', 'J', 'R', 'M', 'J'],
          ['J', 'N', 'N', 'R', 'J', 'J', 'N'],
          ['N', 'R', 'R', 'N', 'N', 'N', 'R'],
          ['R', 'R', 'R', 'R', 'M', 'J', 'J'],
        ];
    const costMap: Record<string, number> = { M: 280, J: 310, N: 375, R: 0 };
    const hours = grid.map((row) => row.filter((c) => c !== 'R').length * 8);
    const totalWage = grid.flat().reduce((acc, c) => acc + costMap[c], 0);
    const wMax = Math.max(...hours);
    const wMin = Math.min(...hours);
    return { grid, hours, totalWage, wMax, wMin, spread: wMax - wMin };
  }, [lamEq]);

  const currentCg = CG_TRACE[Math.min(cgIter - 1, CG_TRACE.length - 1)];

  return (
    <div className="space-y-5">
      <NotationAccordion notebookFile="01_roulement_tramway_ds1.ipynb" items={NOTATIONS_01} />

      <SubTabBar
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'cliques', label: '1. Repos 11h & Coupes de Clique', formulaHint: 'x_N + x_M + x_J \\le 1' },
          { id: 'fortet', label: '2. ILP Complet, Fortet & Équité', formulaHint: 'u_{i,t} = \\sum_s x_{i,t,s},\\; W_{\\max}-W_{\\min}' },
          { id: 'cg', label: '3. Génération de Colonnes & RCSPP', formulaHint: '\\bar{c}_p = c_p - \\sum a_{t,s}^p\\pi_{t,s} - \\mu < 0' },
        ]}
      />

      {/* ==================== TAB 1 : REPOS 11H & CLIQUES ==================== */}
      {tab === 'cliques' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
              <SliderControl
                label={<>Repos légal minimal inter-postes <TeX tex="R_{\min}" /></>}
                value={rMin} min={6} max={14} step={1} displayValue={`${rMin} h`}
                onChange={setRMin}
              />

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="p-2 border border-slate-200 text-left">Poste J \ J+1</th>
                      {SHIFTS.map((s) => (
                        <th key={s.id} className="p-2 border border-slate-200 text-center font-bold">
                          {s.id} ({s.start}h–{s.end % 24}h)
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {restMatrix.map((row, rIdx) => (
                      <tr key={SHIFTS[rIdx].id}>
                        <td className="p-2 border border-slate-200 font-bold bg-slate-50">
                          {SHIFTS[rIdx].id} ({SHIFTS[rIdx].name})
                        </td>
                        {row.map((cell) => (
                          <td
                            key={cell.s2}
                            className={`p-2 border border-slate-200 text-center font-mono-code font-bold transition-colors ${
                              cell.legal
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {cell.rest} h
                            <div className="text-[10px] font-sans font-semibold mt-0.5">
                              {cell.legal ? '✓ LÉGAL' : '✕ INTERDIT'}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <FormulaCard
              title="Renforcement Polyédral : Paires Naïves vs Coupe de Clique"
              badge="Théorème 1"
              accent="rose"
              tex={String.raw`\underbrace{\begin{cases} x_N + x_M \le 1 \\ x_N + x_J \le 1 \\ x_M + x_J \le 1 \end{cases}}_{\text{LP naïf : } (0.5,\,0.5,\,0.5) \implies z_{\mathrm{LP}} = 1.5}
\quad\Longrightarrow\quad
\underbrace{x_{i,t,N} + x_{i,t+1,M} + x_{i,t+1,J} \;\le\; 1}_{\text{Coupe de clique : sommet ENTIER } z_{\mathrm{LP}} = 1.0}`}
              proofSteps={[
                String.raw`\text{Dans le triangle des 3 variables incompatibles deux à deux, } (0.5, 0.5, 0.5) \text{ satisfait chaque paire } (0.5+0.5=1).`,
                String.raw`\text{Mais la somme des trois vaut } 1.5 > 1 \text{ : la coupe de clique } x_N + x_M + x_J \le 1 \text{ sépare strictement ce sommet fractionnaire.}`,
                String.raw`\text{C'est une facette de l'enveloppe convexe entière } \operatorname{conv}(\{0,1\}^3 \cap \mathcal{F}) \text{ : le gap LP/IP tombe à } 0\% ! \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Géométrie 3D du troncage polyédral (Coupe de Clique)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                La coupe de clique <TeX tex="x_N + x_M + x_J \le 1" /> rase littéralement le sommet fractionnaire rouge <TeX tex="(0.5, 0.5, 0.5)" /> pour ne garder que le tétraèdre entier vert !
              </p>
            </div>

            <svg viewBox="0 0 420 300" className="w-full h-auto my-2">
              {/* Isometric axes origin (200, 225) */}
              <line x1={200} y1={225} x2={360} y2={250} stroke="#64748b" strokeWidth={1.3} />
              <line x1={200} y1={225} x2={70} y2={255} stroke="#64748b" strokeWidth={1.3} />
              <line x1={200} y1={225} x2={200} y2={45} stroke="#64748b" strokeWidth={1.3} />

              {/* Unit integer simplex (green clique facet) */}
              {/* (1,0,0) -> (325,245), (0,1,0) -> (100,248), (0,0,1) -> (200,85) */}
              <polygon
                points="325,245 100,248 200,85"
                fill="#10b981"
                fillOpacity={0.22}
                stroke="#059669"
                strokeWidth={2.5}
              />

              {/* Fractional naive peak (0.5, 0.5, 0.5) -> projected outside the clique plane */}
              <polygon
                points="325,245 100,248 212,118"
                fill="#f43f5e"
                fillOpacity={0.14}
                stroke="#e11d48"
                strokeDasharray="5 3"
                strokeWidth={1.8}
              />
              <line x1={200} y1={85} x2={212} y2={118} stroke="#e11d48" strokeDasharray="4 3" strokeWidth={1.6} />

              {/* Integer vertices */}
              <circle cx={200} cy={225} r={5} fill="#0f172a" />
              <circle cx={325} cy={245} r={6} fill="#059669" stroke="#fff" strokeWidth={2} />
              <circle cx={100} cy={248} r={6} fill="#059669" stroke="#fff" strokeWidth={2} />
              <circle cx={200} cy={85} r={6} fill="#059669" stroke="#fff" strokeWidth={2} />

              {/* Fractional vertex */}
              <circle cx={212} cy={118} r={7.5} fill="#e11d48" stroke="#fff" strokeWidth={2} />
              <rect x={224} y={96} width={175} height={42} rx={8} fill="#fff1f2" stroke="#fda4af" />
              <text x={232} y={113} fontSize="10.5" fontWeight="bold" fill="#9f1239">Sommet LP naïf (0.5, 0.5, 0.5)</text>
              <text x={232} y={129} fontSize="10" fill="#be123c">Obj = 1.50 → RASÉ par la clique !</text>

              {/* Labels */}
              <text x={335} y={248} fontSize="11" fontWeight="bold" fill="#065f46">x_M = 1</text>
              <text x={55} y={252} fontSize="11" fontWeight="bold" fill="#065f46">x_N = 1</text>
              <text x={208} y={76} fontSize="11" fontWeight="bold" fill="#065f46">x_J = 1</text>
              <text x={200} y={288} textAnchor="middle" fontSize="11" fill="#475569">
                Facette verte = enveloppe convexe entière exacte (z_LP = z_IP = 1.00)
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* ==================== TAB 2 : FORTET & EQUITY ==================== */}
      {tab === 'fortet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <FormulaCard
              title="ILP Complet, Linéarisation de Fortet (6b)–(6c) & Min-Max"
              badge="Formulation Exacte"
              accent="indigo"
              tex={String.raw`\begin{aligned}
\min \;\; & \sum_{i,t,s} c_s x_{i,t,s} + \lambda_{\mathrm{eq}}(W_{\max} - W_{\min}) \\
\text{s.c. }\; & u_{i,t} = \sum_{s \in \mathcal{S}} x_{i,t,s} \le 1, \quad \sum_{t \in \mathrm{Sem}_k} (1 - u_{i,t}) \ge 1 \\
& \sum_{t \in \mathrm{Sem}_k} \sum_s d_s x_{i,t,s} \le \tau = 48\text{ h}, \quad W_{\min} \le \sum_{t,s} d_s x_{i,t,s} \le W_{\max}
\end{aligned}`}
              liveTex={String.raw`\lambda_{\mathrm{eq}} = ${lamEq}\;\text{€/h} \implies \text{Salaires} = ${rosterData.totalWage.toLocaleString('fr-FR')}\,\text{€}, \;\; W_{\max} - W_{\min} = ${rosterData.wMax} - ${rosterData.wMin} = ${rosterData.spread}\,\text{h}`}
              proofSteps={[
                String.raw`\text{Fortet (1960) : } u_{i,t} = \sum_s x_{i,t,s} \text{ étant une somme d'entiers } \in \{0,1\} \text{ bornée par } 1, \; u_{i,t} \in \{0,1\} \text{ automatiquement (sans variable binaire !).}`,
                String.raw`\text{Produit quadratique } z_{i,t} = u_{i,t} u_{i,t+1} \text{ linéarisé exactement par } z_{i,t} \le u_{i,t},\; z_{i,t} \le u_{i,t+1},\; z_{i,t} \ge u_{i,t} + u_{i,t+1} - 1.`,
                String.raw`\text{Min-Max exact : comme } \lambda_{\mathrm{eq}} > 0 \text{ pousse } W_{\max} \text{ vers le bas et } W_{\min} \text{ vers le haut, ils collent exactement au max et min réels. }\blacksquare`,
              ]}
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <SliderControl
                label={<>Poids d'équité sociale <TeX tex="\lambda_{\mathrm{eq}}" /></>}
                value={lamEq} min={0} max={250} step={10} displayValue={`${lamEq} €/h d'écart`}
                onChange={setLamEq}
              />
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Salaires purs</div>
                  <div className="font-mono-code font-bold text-slate-900 text-sm">{rosterData.totalWage} €</div>
                </div>
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2">
                  <div className="text-[10px] uppercase font-bold text-indigo-700">Écart W_max−W_min</div>
                  <div className="font-mono-code font-bold text-indigo-900 text-sm">{rosterData.spread} h</div>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2">
                  <div className="text-[10px] uppercase font-bold text-emerald-700">Fortet u ∈ {'{0,1}'}</div>
                  <div className="font-mono-code font-bold text-emerald-900 text-sm">100% exact</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Grille de roulement Tramway générée (6 conducteurs × 7 jours)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="p-2 text-left rounded-tl-lg">Conducteur</th>
                    {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
                      <th key={d} className="p-2 text-center">{d}</th>
                    ))}
                    <th className="p-2 text-right rounded-tr-lg">Heures</th>
                  </tr>
                </thead>
                <tbody>
                  {rosterData.grid.map((row, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="p-2 font-bold text-slate-800">Cond. #{i + 1}</td>
                      {row.map((cell, j) => {
                        const cls =
                          cell === 'M'
                            ? 'bg-sky-100 text-sky-900 border-sky-200'
                            : cell === 'J'
                            ? 'bg-amber-100 text-amber-900 border-amber-200'
                            : cell === 'N'
                            ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
                            : 'bg-slate-100 text-slate-400 border-slate-200';
                        return (
                          <td key={j} className="p-1 text-center">
                            <span className={`inline-block w-8 py-1 rounded-lg border font-mono-code font-bold ${cls}`}>
                              {cell}
                            </span>
                          </td>
                        );
                      })}
                      <td className="p-2 text-right font-mono-code font-bold text-slate-900">
                        {rosterData.hours[i]} h
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Equity bar chart */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700">Répartition hebdomadaire des heures (plafond légal τ = 48h)</div>
              {rosterData.hours.map((h, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-16 text-slate-600 font-medium">Cond. #{i + 1}</span>
                  <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden relative">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${(h / 48) * 100}%`,
                        backgroundColor: h === rosterData.wMax ? '#4f46e5' : h === rosterData.wMin ? '#0ea5e9' : '#6366f1',
                      }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono-code font-bold">{h}h</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3 : COLUMN GENERATION ==================== */}
      {tab === 'cg' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Boucle Dantzig–Wolfe + Bellman</h3>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCgIter((k) => (k >= CG_TRACE.length ? 1 : k + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                  >
                    <Play className="w-3 h-3" /> Itér. {cgIter < CG_TRACE.length ? cgIter + 1 : 1}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCgIter(1)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <SliderControl
                label="Itération de Génération de Colonnes"
                value={cgIter} min={1} max={CG_TRACE.length} step={1}
                displayValue={`Itération ${cgIter} / ${CG_TRACE.length}`}
                onChange={setCgIter}
              />
            </div>

            <FormulaCard
              title="Pricing par Coût Réduit & Récurrence de Bellman (RCSPP)"
              badge="Branch-and-Price"
              accent={currentCg.rc === 0 ? 'emerald' : 'indigo'}
              tex={String.raw`\begin{aligned}
\bar{c}_p &\;=\; c_p - \sum_{t,s} a_{t,s}^p \pi_{t,s} - \mu \;<\; 0 \quad (\text{colonne améliorante}) \\
\mathrm{DP}(t, s, r) &\;=\; \min_{s' \to s \text{ légal}}\Big[\mathrm{DP}(t-1, s', r') + (c_s - \pi_{t,s})\Big]
\end{aligned}`}
              liveTex={String.raw`\text{Itér. } ${currentCg.it} : \; Z_{\mathrm{RMP}} = ${currentCg.rmp.toLocaleString('fr-FR')}\,\text{€}, \;\; \bar{c}^* = ${currentCg.rc}\,\text{€} \;\;(\text{colonne } \texttt{${currentCg.col}})`}
              proofSteps={[
                String.raw`\text{Dual du RMP : } \max_{\pi \ge 0,\; \mu \le 0} \sum_{t,s} d_{t,s}\pi_{t,s} + |\mathcal{I}|\mu \quad \text{s.c. } \sum_{t,s} a_{t,s}^p \pi_{t,s} + \mu \le c_p \;(\forall p \in \mathcal{P}).`,
                String.raw`\text{Une colonne } p \text{ viole la contrainte duale ssi } \bar{c}_p < 0 : \text{ l'ajouter au RMP réduit strictement l'objectif !}`,
                String.raw`\text{Si } \min_{p \in \mathcal{P}} \bar{c}_p \ge 0, \text{ TOUTES les } 10^{16} \text{ colonnes implicites sont duales-admissibles } \implies \text{OPTIMUM GLOBAL ! }\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            {/* Convergence SVG */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                Convergence monotone de l'objectif Maître (RMP)
              </h3>
              <svg viewBox="0 0 460 155" className="w-full h-auto">
                {[0, 10000, 20000, 30000].map((v) => {
                  const y = 130 - (v / 37000) * 110;
                  return (
                    <g key={v}>
                      <line x1={48} y1={y} x2={440} y2={y} stroke="#e2e8f0" />
                      <text x={42} y={y + 3} textAnchor="end" fontSize="9.5" fill="#64748b">{v / 1000}k€</text>
                    </g>
                  );
                })}
                <polyline
                  points={CG_TRACE.slice(0, cgIter)
                    .map((d, i) => `${60 + i * 52},${130 - (d.rmp / 37000) * 110}`)
                    .join(' ')}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth={2.6}
                />
                {CG_TRACE.slice(0, cgIter).map((d, i) => {
                  const cx = 60 + i * 52;
                  const cy = 130 - (d.rmp / 37000) * 110;
                  return (
                    <g key={d.it}>
                      <circle cx={cx} cy={cy} r={5} fill={d.rc === 0 ? '#059669' : '#4f46e5'} stroke="#fff" strokeWidth={1.8} />
                      <text x={cx} y={146} textAnchor="middle" fontSize="9.5" fill="#475569">It.{d.it}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bellman RCSPP shortest path visualizer */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Graphe DAG du sous-problème Bellman (colonne générée : <code className="text-indigo-700">{currentCg.col}</code>)
                </h3>
              </div>
              <svg viewBox="0 0 460 155" className="w-full h-auto">
                {['M', 'J', 'N', 'R'].map((st, rowIdx) => (
                  <text key={st} x={18} y={32 + rowIdx * 34} fontSize="11" fontWeight="bold" fill="#475569">{st}</text>
                ))}
                {/* Edges along winning path */}
                {currentCg.path.slice(0, -1).map((st, day) => {
                  const next = currentCg.path[day + 1];
                  const rowMap: Record<string, number> = { M: 0, J: 1, N: 2, R: 3 };
                  const x1 = 52 + day * 60;
                  const y1 = 28 + rowMap[st] * 34;
                  const x2 = 52 + (day + 1) * 60;
                  const y2 = 28 + rowMap[next] * 34;
                  return <line key={day} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#059669" strokeWidth={3} />;
                })}
                {/* Grid nodes */}
                {Array.from({ length: 7 }).map((_, day) =>
                  ['M', 'J', 'N', 'R'].map((st, rowIdx) => {
                    const cx = 52 + day * 60;
                    const cy = 28 + rowIdx * 34;
                    const active = currentCg.path[day] === st;
                    return (
                      <g key={`${day}-${st}`}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={active ? 10 : 5.5}
                          fill={active ? '#059669' : '#e2e8f0'}
                          stroke={active ? '#064e3b' : '#94a3b8'}
                          strokeWidth={active ? 2 : 1}
                        />
                        {active && (
                          <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#fff">
                            {st}
                          </text>
                        )}
                      </g>
                    );
                  })
                )}
                {['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'].map((d, i) => (
                  <text key={d} x={52 + i * 60} y={148} textAnchor="middle" fontSize="10" fill="#64748b">{d}</text>
                ))}
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
