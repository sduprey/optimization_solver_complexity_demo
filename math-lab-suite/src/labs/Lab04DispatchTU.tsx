import React, { useMemo, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { FormulaCard, NotationAccordion, NotationItem, SliderControl, SubTabBar, TeX } from '../components/MathUI';

const NOTATIONS_04: NotationItem[] = [
  { symbol: 'G = (V, E, w),\\; t_{u,v}', domain: '\\text{Graphe, min}', meaning: 'Stations V (|V|=6), arêtes de poids w_uv > 0, matrice des plus courts temps t_{u,v}.' },
  { symbol: 'A,\\; I,\\; T_{\\max},\\; E_F', domain: '\\text{Dispatch}', meaning: 'Agents a ∈ A, incidents i ∈ I, SLA T_max, arcs admissibles {(a,i) : t_{a,i} ≤ T_max}.' },
  { symbol: 'x_{a,i} \\in \\{0,1\\},\\; U_{a,i}', domain: '\\text{Affectation}', meaning: 'Variable binaire d’affectation et utilité U_{a,i} = 12 w_i + 28·1[comp = req] − 10·1[comp ≠ req] − 2,2 t_{a,i}.' },
  { symbol: 'u_a,\\; v_i,\\; \\bar{c}_{ai},\\; \\Delta', domain: '\\text{Hongrois}', meaning: 'Potentiels duaux, coût réduit c̄_{ai} = c_{ai} − u_a − v_i ≥ 0 et pas dual Δ > 0.' },
  { symbol: 'N(i),\\; r_i,\\; P_{\\mathrm{units}},\\; z_j, y_i', domain: '\\text{MCLP}', meaning: 'Voisinage SLA, risque r_i, budget entier, positionnement z_j et couverture y_i.' },
];

const STATIONS = ['Gare C.', 'Stade N.', 'Dépôt E.', 'Port S.', 'Techno.', 'Aéroport'];
const POS: [number, number][] = [
  [75, 115], [190, 42], [295, 58], [160, 198], [280, 185], [395, 115],
];
const EDGES: [number, number, number][] = [
  [0, 1, 4], [0, 2, 5], [0, 3, 6], [1, 2, 3], [1, 4, 4], [2, 5, 4], [3, 4, 4], [4, 5, 5],
];

const AGENTS: Record<string, string> = {
  Alpha: 'Tech', Bravo: 'Sécurité', Charlie: 'Info', Delta: 'Tech', Echo: 'Sécurité',
};
const INCIDENTS = [
  { id: 'S6·Stade', req: 'Sécurité', grav: 10 },
  { id: 'S5·Dépôt', req: 'Tech', grav: 9 },
  { id: 'S12·Aéro.', req: 'Info', grav: 7 },
  { id: 'S10·Techno', req: 'Tech', grav: 8 },
  { id: 'S9·Port', req: 'Sécurité', grav: 8 },
];
const T_MAT: Record<string, Record<string, number>> = {
  Alpha:   { 'S6·Stade': 6, 'S5·Dépôt': 8, 'S12·Aéro.': 11, 'S10·Techno': 5, 'S9·Port': 7 },
  Bravo:   { 'S6·Stade': 10, 'S5·Dépôt': 7, 'S12·Aéro.': 9, 'S10·Techno': 4, 'S9·Port': 8 },
  Charlie: { 'S6·Stade': 8, 'S5·Dépôt': 4, 'S12·Aéro.': 4, 'S10·Techno': 9, 'S9·Port': 9 },
  Delta:   { 'S6·Stade': 3, 'S5·Dépôt': 9, 'S12·Aéro.': 8, 'S10·Techno': 4, 'S9·Port': 6 },
  Echo:    { 'S6·Stade': 9, 'S5·Dépôt': 6, 'S12·Aéro.': 5, 'S10·Techno': 8, 'S9·Port': 4 },
};

export const Lab04DispatchTU: React.FC = () => {
  const [tab, setTab] = useState<'fw' | 'tu' | 'hungarian' | 'crisis'>('fw');
  const [fwK, setFwK] = useState(6);
  const [mclpMode, setMclpMode] = useState<'lp' | 'mip'>('lp');
  const [hStep, setHStep] = useState(2);
  const [tMax, setTMax] = useState(12);

  // Floyd-Warshall up to pivot k (0..6)
  const fwDist = useMemo(() => {
    const n = 6;
    const INF = 999;
    const d: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 0 : INF))
    );
    for (const [u, v, w] of EDGES) { d[u][v] = w; d[v][u] = w; }
    const prev = d.map((r) => [...r]);
    for (let k = 0; k < fwK; k++) {
      if (k === fwK - 1) {
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) prev[i][j] = d[i][j];
      }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
        }
      }
    }
    return { d, prev };
  }, [fwK]);

  // Crisis FIFO vs exact MIP (5! = 120 permutations -> exact optimum in <0.1ms!)
  const crisisRes = useMemo(() => {
    const agentNames = Object.keys(AGENTS);
    // 1. Greedy FIFO
    const free = new Set(agentNames);
    const fifo: { inc: string; req: string; agent: string | null; time: number; match: boolean }[] = [];
    for (const inc of INCIDENTS) {
      const avail = [...free].filter((a) => T_MAT[a][inc.id] <= tMax);
      if (avail.length === 0) {
        fifo.push({ inc: inc.id, req: inc.req, agent: null, time: 0, match: false });
      } else {
        const best = avail.reduce((a, b) => (T_MAT[a][inc.id] <= T_MAT[b][inc.id] ? a : b));
        free.delete(best);
        fifo.push({ inc: inc.id, req: inc.req, agent: best, time: T_MAT[best][inc.id], match: AGENTS[best] === inc.req });
      }
    }

    // 2. Exact MIP over all partial/full matchings (backtracking over 5 incidents)
    let bestScore = -Infinity;
    let bestAssign: (string | null)[] = Array(5).fill(null);
    const used = new Set<string>();
    const cur: (string | null)[] = Array(5).fill(null);

    const dfs = (idx: number, score: number) => {
      if (idx === 5) {
        if (score > bestScore) { bestScore = score; bestAssign = [...cur]; }
        return;
      }
      const inc = INCIDENTS[idx];
      // option: skip incident
      cur[idx] = null;
      dfs(idx + 1, score);
      for (const a of agentNames) {
        if (!used.has(a) && T_MAT[a][inc.id] <= tMax) {
          used.add(a);
          cur[idx] = a;
          const u = 12 * inc.grav + (AGENTS[a] === inc.req ? 28 : -10) - 2.2 * T_MAT[a][inc.id];
          dfs(idx + 1, score + u);
          used.delete(a);
        }
      }
    };
    dfs(0, 0);

    const mip = INCIDENTS.map((inc, idx) => {
      const a = bestAssign[idx];
      return {
        inc: inc.id,
        req: inc.req,
        agent: a,
        time: a ? T_MAT[a][inc.id] : 0,
        match: a ? AGENTS[a] === inc.req : false,
      };
    });
    return { fifo, mip };
  }, [tMax]);

  const H_DATA = [
    {
      title: 'Étape 1 : Potentiels initiaux u (min lignes) & v (min colonnes)',
      u: [4, 2, 4], v: [3, 0, 1], dual: 14,
      cbar: [[1, 0, 2], [0, 0, 0], [2, 0, 3]],
      desc: 'Dual = Σu + Σv = 14. Couplage maximal dans les zéros = taille 2 (lignes 1 et 3 se disputent la colonne 2 !).',
    },
    {
      title: 'Étape 2–4 : Arbre alternant S={1,3}, T={2} & Pas dual Δ = 1',
      u: [4, 2, 4], v: [3, 0, 1], dual: 14,
      cbar: [[1, 0, 2], [0, 0, 0], [2, 0, 3]],
      desc: '|S| − |T| = 2 − 1 = 1 > 0. Le minimum hors T dans S est Δ = min(1, 2, 2, 3) = 1 en (1,1).',
    },
    {
      title: 'Étape 5 : Mise à jour duale (u_S + Δ, v_T − Δ) → OPTIMUM CERTIFIÉ !',
      u: [5, 2, 5], v: [3, -1, 1], dual: 15,
      cbar: [[0, 0, 1], [0, 1, 0], [1, 0, 2]],
      desc: 'Nouveau zéro apparu en (1,1) ! Couplage parfait {(1,1)=8, (2,3)=3, (3,2)=4} : Primal = 15 == Dual = 15 ✓',
    },
  ];
  const curH = H_DATA[hStep];

  return (
    <div className="space-y-5">
      <NotationAccordion notebookFile="04_dispatch_agents_tu_ds5.ipynb" items={NOTATIONS_04} />

      <SubTabBar
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'fw', label: '1. Floyd–Warshall Θ(n³)', formulaHint: 'd_{ij}^{(k)} = \\min(d_{ij}^{(k-1)}, d_{ik}+d_{kj})' },
          { id: 'tu', label: '2. Totale Unimodularité vs MCLP', formulaHint: '\\det(B) \\in \\{-1,0,1\\} \\;\\text{vs}\\; \\det(A)=2' },
          { id: 'hungarian', label: '3. Algorithme Hongrois O(n³)', formulaHint: '\\bar{c}_{ai} = c_{ai} - u_a - v_i \\ge 0' },
          { id: 'crisis', label: '4. Crise 5 Incidents : FIFO vs MIP', formulaHint: '\\max \\sum U_{a,i} x_{a,i}' },
        ]}
      />

      {/* ==================== TAB 1 : FLOYD-WARSHALL ==================== */}
      {tab === 'fw' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <SliderControl
                label={<>Étape de pivot intermédiaire <TeX tex="k \in \{0..6\}" /></>}
                value={fwK} min={0} max={6} step={1}
                displayValue={fwK === 0 ? 'k = 0 (arêtes directes)' : `k = ${fwK} (pivot ${STATIONS[fwK - 1]})`}
                onChange={setFwK}
              />
              <svg viewBox="0 0 460 235" className="w-full h-auto bg-slate-50 rounded-xl border border-slate-200">
                {EDGES.map(([u, v, w], idx) => (
                  <g key={idx}>
                    <line x1={POS[u][0]} y1={POS[u][1]} x2={POS[v][0]} y2={POS[v][1]} stroke="#94a3b8" strokeWidth={2.2} />
                    <rect x={(POS[u][0] + POS[v][0]) / 2 - 10} y={(POS[u][1] + POS[v][1]) / 2 - 9} width={20} height={16} rx={5} fill="#fff" stroke="#cbd5e1" />
                    <text x={(POS[u][0] + POS[v][0]) / 2} y={(POS[u][1] + POS[v][1]) / 2 + 2.5} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">{w}m</text>
                  </g>
                ))}
                {STATIONS.map((name, i) => {
                  const isPivot = fwK > 0 && i === fwK - 1;
                  const done = i < fwK;
                  return (
                    <g key={name}>
                      <circle cx={POS[i][0]} cy={POS[i][1]} r={isPivot ? 18 : 14} fill={isPivot ? '#4f46e5' : done ? '#10b981' : '#e2e8f0'} stroke="#0f172a" strokeWidth={isPivot ? 2.5 : 1.5} />
                      <text x={POS[i][0]} y={POS[i][1] + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={isPivot || done ? '#fff' : '#0f172a'}>S{i}</text>
                      <text x={POS[i][0]} y={POS[i][1] + 28} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#334155">{name}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <FormulaCard
              title="Récurrence de Programmation Dynamique (Floyd–Warshall)"
              badge="Θ(n³)"
              accent="sky"
              tex={String.raw`d_{ij}^{(k)} \;=\; \min\!\Big(d_{ij}^{(k-1)},\;\; d_{ik}^{(k-1)} + d_{kj}^{(k-1)}\Big) \qquad (k = 1, \dots, n)`}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Matrice des plus courts temps <TeX tex={`d_{ij}^{(${fwK})}`} /> (en vert : cases améliorées au pivot actuel)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="p-2 text-left">De \ Vers</th>
                    {STATIONS.map((s, i) => (
                      <th key={s} className={`p-2 text-center ${fwK > 0 && i === fwK - 1 ? 'bg-indigo-100 text-indigo-900' : ''}`}>S{i}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fwDist.d.map((row, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className={`p-2 font-bold ${fwK > 0 && i === fwK - 1 ? 'bg-indigo-50 text-indigo-900' : 'text-slate-700'}`}>
                        S{i} · {STATIONS[i]}
                      </td>
                      {row.map((val, j) => {
                        const improved = fwK > 0 && val < fwDist.prev[i][j];
                        return (
                          <td
                            key={j}
                            className={`p-2 text-center font-mono-code font-bold border border-slate-100 ${
                              improved ? 'bg-emerald-100 text-emerald-900' : val >= 999 ? 'text-slate-300' : 'text-slate-800'
                            }`}
                          >
                            {val >= 999 ? '∞' : `${val}m`}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2 : TU vs MCLP ==================== */}
      {tab === 'tu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-4">
            <FormulaCard
              title="Théorème de Ghouila–Houri & Hoffman–Kruskal (Affectation Bipartie TU)"
              badge="Théorème 1"
              accent="emerald"
              tex={String.raw`\forall \text{ sous-matrice } B \text{ de } M_{\text{biparti}} : \det(B) \in \{-1, 0, +1\} \implies (B \text{ inversible}) \;\; B^{-1} = \frac{\operatorname{adj}(B)}{\det(B)} \in \mathbb{Z}^{m\times m}`}
              liveTex={String.raw`b \in \mathbb{Z}^m \implies x_B = B^{-1} b \in \mathbb{Z}^m \quad\Longrightarrow\quad \text{Le LP continu pur donne } x^* \in \{0, 1\} \text{ SANS Branch-and-Bound !}`}
              proofSteps={[
                String.raw`\text{Récurrence sur } k : \text{ pour } k=1, \; M_{ij} \in \{0,1\} \implies \det(B) \in \{0,1\}.`,
                String.raw`\text{Si une colonne de } B \text{ a zéro } 1 \implies \det=0. \text{ Si un seul } 1 \implies \text{Laplace } \det(B)=\pm\det(B')\in\{-1,0,1\}.`,
                String.raw`\text{Si toute colonne a deux } 1 \text{ (un en } R_A, \text{ un en } R_I\text{) : } \sum_{r\in R_A} B_r - \sum_{r\in R_I} B_r = 0 \implies \det(B) = 0. \;\blacksquare`,
              ]}
            />

            <FormulaCard
              title="Contre-Exemple MCLP : Cycle Impair det(A) = 2 ⇒ Saut d'Intégralité 6 > 5"
              badge="MCLP NP-Difficile"
              accent="rose"
              tex={String.raw`A = \begin{pmatrix} 1 & 0 & 1 \\ 1 & 1 & 0 \\ 0 & 1 & 1 \end{pmatrix}, \quad \det(A) = 1(1)-0+1(1) = 2 \notin \{-1,0,1\}, \qquad A^{-1}\mathbf{1} = \begin{pmatrix} 0.5 \\ 0.5 \\ 0.5 \end{pmatrix}`}
              liveTex={String.raw`\text{Budget ENTIER } P_{\mathrm{units}} = 3 \text{ sur 2 triangles : } z_{\mathrm{LP}} = (0.5,\dots,0.5) \implies 6 \text{ stations} \;>\; z_{\mathrm{MIP}}^* = 5 \text{ stations !}`}
            />
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Double Triangle MCLP (Budget entier P = 3 agents)</h3>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => setMclpMode('lp')} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${mclpMode === 'lp' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                  Relaxation LP (6.0)
                </button>
                <button type="button" onClick={() => setMclpMode('mip')} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${mclpMode === 'mip' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                  MIP Entier (5.0)
                </button>
              </div>
            </div>

            <svg viewBox="0 0 430 220" className="w-full h-auto bg-slate-50 rounded-xl border border-slate-200">
              {[0, 1].map((tri) => {
                const ox = tri === 0 ? 105 : 320;
                const pts: [number, number][] = [[ox, 48], [ox - 68, 162], [ox + 68, 162]];
                const zVals = mclpMode === 'lp' ? [0.5, 0.5, 0.5] : tri === 0 ? [1, 1, 0] : [1, 0, 0];
                const cov = mclpMode === 'lp' ? [true, true, true] : tri === 0 ? [true, true, true] : [true, true, false];
                return (
                  <g key={tri}>
                    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#64748b" strokeWidth={2.2} />
                    {pts.map(([x, y], i) => (
                      <g key={i}>
                        <circle
                          cx={x} cy={y} r={22}
                          fill={cov[i] ? (mclpMode === 'lp' ? '#ffe4e6' : '#d1fae5') : '#f1f5f9'}
                          stroke={cov[i] ? (mclpMode === 'lp' ? '#e11d48' : '#059669') : '#94a3b8'}
                          strokeWidth={2.4}
                        />
                        <text x={x} y={y - 2} textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0f172a">
                          z = {zVals[i]}
                        </text>
                        <text x={x} y={y + 12} textAnchor="middle" fontSize="9.5" fill={cov[i] ? '#065f46' : '#dc2626'}>
                          {cov[i] ? 'y = 1 ✓' : 'y = 0 ✕'}
                        </text>
                      </g>
                    ))}
                    <text x={ox} y={204} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#475569">
                      Triangle impair #{tri + 1} (det = 2)
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="text-xs text-slate-600 leading-relaxed">
              {mclpMode === 'lp'
                ? 'En LP continu, placer « 0,5 agent » sur chaque sommet couvre 0,5 + 0,5 = 1,0 sur les 6 stations avec un budget Σz = 3,0 !'
                : 'En MIP entier, on ne peut pas couper un agent en deux : placer 2 agents sur le triangle 1 (couvre 3 stations) + 1 agent sur le triangle 2 (couvre 2 stations) plafonne à 5 stations couvertes !'}
            </p>
          </div>
        </div>
      )}

      {/* ==================== TAB 3 : HUNGARIAN ==================== */}
      {tab === 'hungarian' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Hongrois Primal–Dual pas-à-pas</h3>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setHStep((s) => (s >= 2 ? 0 : s + 1))} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
                    <Play className="w-3 h-3" /> Suivant
                  </button>
                  <button type="button" onClick={() => setHStep(0)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-xs">
                <div className="font-bold text-indigo-950">{curH.title}</div>
                <div className="text-indigo-800 mt-1">{curH.desc}</div>
              </div>
            </div>

            <FormulaCard
              title="Dual LP du Problème d'Affectation & Mise à Jour Hongroise"
              badge="O(n³) Exact"
              accent="indigo"
              tex={String.raw`\max_{u,v}\; \sum_a u_a + \sum_i v_i \quad\text{s.c.}\quad \bar{c}_{ai} = c_{ai} - u_a - v_i \ge 0, \qquad \Delta = \min_{a\in S,\, i\notin T} \bar{c}_{ai}`}
              liveTex={String.raw`u = (${curH.u.join(', ')}),\;\; v = (${curH.v.join(', ')}) \implies \text{Dual} = ${curH.dual} ${hStep === 2 ? '= \\text{Primal } (8+3+4 = 15)\\;\\checkmark' : '< 15'}`}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Matrice des coûts réduits <TeX tex="\bar{c}_{ai} = c_{ai} - u_a - v_i" /> (les 0 verts forment le graphe tendu)
            </h3>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="p-2.5 border border-slate-200">Agent \ Inc.</th>
                  {[0, 1, 2].map((j) => (
                    <th key={j} className="p-2.5 border border-slate-200 text-center">
                      Inc. {j + 1} <span className="font-mono-code text-indigo-700">(v={curH.v[j]})</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {curH.cbar.map((row, i) => (
                  <tr key={i}>
                    <td className="p-2.5 border border-slate-200 font-bold bg-slate-50">
                      Ag. {i + 1} <span className="font-mono-code text-indigo-700">(u={curH.u[i]})</span>
                    </td>
                    {row.map((val, j) => {
                      const isMatch = hStep === 2 && ((i === 0 && j === 0) || (i === 1 && j === 2) || (i === 2 && j === 1));
                      return (
                        <td
                          key={j}
                          className={`p-3 border border-slate-200 text-center font-mono-code font-bold text-base ${
                            isMatch
                              ? 'bg-emerald-500 text-white'
                              : val === 0
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-white text-slate-700'
                          }`}
                        >
                          {val} {isMatch && '★'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 4 : CRISIS FIFO vs MIP ==================== */}
      {tab === 'crisis' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="w-full md:w-96">
              <SliderControl
                label={<>Plafond SLA temps de trajet <TeX tex="T_{\max}" /></>}
                value={tMax} min={6} max={15} step={1} displayValue={`${tMax} min`}
                onChange={setTMax}
              />
            </div>
            <div className="flex gap-3 text-xs">
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
                FIFO Compétences OK : <b>{crisisRes.fifo.filter((r) => r.match).length} / 5</b>
              </div>
              <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                MIP Compétences OK : <b>{crisisRes.mip.filter((r) => r.match).length} / 5</b>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="p-2.5 text-left">Incident</th>
                  <th className="p-2.5 text-left">Compétence requise</th>
                  <th className="p-2.5 text-left">Glouton FIFO (plus proche)</th>
                  <th className="p-2.5 text-left">MIP Optimal Global</th>
                </tr>
              </thead>
              <tbody>
                {crisisRes.fifo.map((f, idx) => {
                  const m = crisisRes.mip[idx];
                  return (
                    <tr key={f.inc} className="border-t border-slate-100">
                      <td className="p-2.5 font-bold text-slate-900">{f.inc}</td>
                      <td className="p-2.5 font-semibold text-indigo-700">{f.req}</td>
                      <td className="p-2.5">
                        {f.agent ? (
                          <span className={`px-2 py-1 rounded-lg font-mono-code ${f.match ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            {f.agent} ({AGENTS[f.agent]}, {f.time}m) {f.match ? '✓' : '✕'}
                          </span>
                        ) : (
                          <span className="text-rose-600 font-bold">Non couvert (&gt; SLA)</span>
                        )}
                      </td>
                      <td className="p-2.5">
                        {m.agent ? (
                          <span className={`px-2 py-1 rounded-lg font-mono-code font-bold ${m.match ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
                            {m.agent} ({AGENTS[m.agent]}, {m.time}m) {m.match ? '✓' : '⚠'}
                          </span>
                        ) : (
                          <span className="text-rose-600 font-bold">Non couvert (&gt; SLA)</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
