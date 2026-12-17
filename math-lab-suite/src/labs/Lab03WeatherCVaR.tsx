import React, { useMemo, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { FormulaCard, NotationAccordion, NotationItem, SliderControl, SubTabBar, TeX } from '../components/MathUI';

const NOTATIONS_03: NotationItem[] = [
  { symbol: 'x = (x_{\\mathrm{T}}, x_{\\mathrm{E}}, x_{\\mathrm{N}})^\\top', domain: '\\mathcal{X} \\subset \\mathbb{Z}_+^3', meaning: 'Décision d’Étape 1 (« ici et maintenant ») : flotte Tram / E-Bus / Navettes sous Σ x_k ≤ B = 40.' },
  { symbol: '\\omega \\in \\Omega,\\; p_\\omega', domain: '\\sum p_\\omega = 1', meaning: 'Scénario météo réalisé {Clair, Canicule, Gel, Crue} et sa probabilité.' },
  { symbol: 'Q(x, \\omega)', domain: '[0, 100\\%]', meaning: 'Service maximal atteint en Étape 2 après réaffectation optimale y_ω (concave en x ; pas forcément en ω, car la météo change les rendements).' },
  { symbol: '\\mathrm{WS},\\; \\mathrm{RP},\\; \\mathrm{EEV}', domain: '\\text{Indicateurs}', meaning: 'Wait-and-See (info parfaite), Recourse Problem (stochastique), et solution déterministe évaluée.' },
  { symbol: '\\mathrm{VSS},\\; \\mathrm{EVPI}', domain: '\\ge 0', meaning: 'Valeur de la Solution Stochastique (RP − EEV) et Valeur de l’Information Parfaite (WS − RP).' },
  { symbol: '\\pi_\\omega \\ge 0,\\; r_\\omega,\\; \\theta_\\omega', domain: '\\text{Benders}', meaning: 'Prix duaux du sous-problème ω, rayon extrême de Farkas et variable du Maître majorant Q(x, ω) (hypographe, on maximise).' },
  { symbol: '\\alpha,\\; \\eta,\\; v_\\omega \\ge 0', domain: '\\text{CVaR}', meaning: 'Niveau de confiance (85%), seuil libre (η* = VaR_α), déficit de queue (η − Q)_+.' },
];

type Scen = 'Clair' | 'Canicule' | 'Gel' | 'Crue';
const SCENS: Scen[] = ['Clair', 'Canicule', 'Gel', 'Crue'];
const CAP: Record<Scen, [[number, number], [number, number], [number, number]]> = {
  Clair: [[3.1, 0.5], [2.1, 2.1], [1.65, 1.85]],
  Canicule: [[2.95, 0.45], [1.55, 1.55], [1.6, 1.75]],
  Gel: [[1.1, 0.2], [1.75, 1.75], [1.65, 1.7]],
  Crue: [[0.6, 0.1], [1.25, 1.35], [1.7, 1.8]],
};
const DEM: [number, number] = [62.0, 38.0];

// Exact Stage-2 recourse LP for 3 modes on 2 corridors.
// LP duality: with capacity prices (mu1, mu2), each mode goes to the corridor maximising mu_c * cap_kc, so an optimal
// split sends a prefix of the modes sorted by cap1/cap2 (descending) to Corridor 1. The service as a function of the
// amount t of sorted fleet sent to C1 is piecewise linear: evaluating all its breakpoints gives the exact LP optimum.
function evalRecourse(x: [number, number, number], cap: [[number, number], [number, number], [number, number]]): number {
  const idx = [0, 1, 2].sort((i, j) => cap[j][0] / cap[j][1] - cap[i][0] / cap[i][1]);
  const served = (t: number) => {
    let rem = t;
    let c1 = 0;
    let c2 = 0;
    for (const k of idx) {
      const a = Math.min(x[k], Math.max(0, rem));
      rem -= a;
      c1 += a * cap[k][0];
      c2 += (x[k] - a) * cap[k][1];
    }
    return Math.min(DEM[0], c1) + Math.min(DEM[1], c2);
  };
  const ts = [0];
  let b = 0;
  let C1 = 0;
  let C2 = idx.reduce((acc, k) => acc + x[k] * cap[k][1], 0);
  for (const k of idx) {
    for (const t of [b + (DEM[0] - C1) / cap[k][0], b + (C2 - DEM[1]) / cap[k][1]]) {
      if (t >= b && t <= b + x[k]) ts.push(t); // corridor 1 saturates / corridor 2 leaves saturation inside this segment
    }
    b += x[k];
    C1 += x[k] * cap[k][0];
    C2 -= x[k] * cap[k][1];
    ts.push(b);
  }
  return Math.max(...ts.map(served));
}

// Enumerate integer fleets xT + xE + xN = 40 (step 2 for sub-millisecond responsiveness -> 231 fleets)
const FLEETS: [number, number, number][] = [];
for (let t = 0; t <= 40; t += 2) {
  for (let e = 0; e <= 40 - t; e += 2) {
    FLEETS.push([t, e, 40 - t - e]);
  }
}

export const Lab03WeatherCVaR: React.FC = () => {
  const [tab, setTab] = useState<'jensen' | 'benders' | 'cvar'>('jensen');
  const [pCrue, setPCrue] = useState(0.12);
  const [pGel, setPGel] = useState(0.18);
  const [bendersStep, setBendersStep] = useState(3);
  const [alpha, setAlpha] = useState(0.85);
  const [lamCvar, setLamCvar] = useState(0.5);

  const probs = useMemo(() => {
    const pCan = 0.2;
    const pClair = Math.max(0.05, 1 - pCan - pGel - pCrue);
    const sum = pClair + pCan + pGel + pCrue;
    return {
      Clair: pClair / sum,
      Canicule: pCan / sum,
      Gel: pGel / sum,
      Crue: pCrue / sum,
    };
  }, [pCrue, pGel]);

  // Precompute Q(x, w) for all candidate fleets
  const stochStats = useMemo(() => {
    const capAvg: [[number, number], [number, number], [number, number]] = [
      [0, 0], [0, 0], [0, 0],
    ];
    for (const w of SCENS) {
      for (let k = 0; k < 3; k++) {
        capAvg[k][0] += probs[w] * CAP[w][k][0];
        capAvg[k][1] += probs[w] * CAP[w][k][1];
      }
    }

    // Exact discrete CVaR: F_alpha(eta) is concave piecewise linear with kinks at scenario values -> max at one of them
    const computeCvar = (vals: Record<Scen, number>, a: number) => {
      let best = -Infinity;
      let bestEta = 0;
      for (const eta of SCENS.map((w) => vals[w])) {
        let deficit = 0;
        for (const w of SCENS) deficit += probs[w] * Math.max(0, eta - vals[w]);
        const f = eta - deficit / (1 - a);
        if (f > best) {
          best = f;
          bestEta = eta;
        }
      }
      return { cvar: best, varAlpha: bestEta };
    };

    let xDet = FLEETS[0];
    let qDetOnAvg = -1;
    let xRp = FLEETS[0];
    let rp = -1;
    const utopia: Record<Scen, number> = { Clair: 0, Canicule: 0, Gel: 0, Crue: 0 };

    const fleetEvals = FLEETS.map((fl) => {
      const qAvg = evalRecourse(fl, capAvg);
      const qw: Record<Scen, number> = {
        Clair: evalRecourse(fl, CAP.Clair),
        Canicule: evalRecourse(fl, CAP.Canicule),
        Gel: evalRecourse(fl, CAP.Gel),
        Crue: evalRecourse(fl, CAP.Crue),
      };
      const ev = SCENS.reduce((s, w) => s + probs[w] * qw[w], 0);
      if (qAvg > qDetOnAvg) { qDetOnAvg = qAvg; xDet = fl; }
      if (ev > rp) { rp = ev; xRp = fl; }
      for (const w of SCENS) if (qw[w] > utopia[w]) utopia[w] = qw[w];
      return { fl, qw, ev };
    });

    const qDetReels = fleetEvals.find((f) => f.fl === xDet)!.qw;
    const eev = SCENS.reduce((s, w) => s + probs[w] * qDetReels[w], 0);
    const ws = SCENS.reduce((s, w) => s + probs[w] * utopia[w], 0);
    const qRpReels = fleetEvals.find((f) => f.fl === xRp)!.qw;

    // Pareto frontier for lambdas
    const pareto = [0, 0.25, 0.5, 0.75, 1.0].map((lam) => {
      let bestScore = -Infinity;
      let bestRec = fleetEvals[0];
      let bestCv = 0;
      for (const item of fleetEvals) {
        const { cvar } = computeCvar(item.qw, alpha);
        const sc = (1 - lam) * item.ev + lam * cvar;
        if (sc > bestScore) {
          bestScore = sc;
          bestRec = item;
          bestCv = cvar;
        }
      }
      return { lam, fl: bestRec.fl, ev: bestRec.ev, cvar: bestCv, worst: Math.min(...Object.values(bestRec.qw)) };
    });

    // Selected lambda
    let selScore = -Infinity;
    let selFleet = fleetEvals[0];
    let selCv = { cvar: 0, varAlpha: 0 };
    for (const item of fleetEvals) {
      const cv = computeCvar(item.qw, alpha);
      const sc = (1 - lamCvar) * item.ev + lamCvar * cv.cvar;
      if (sc > selScore) {
        selScore = sc;
        selFleet = item;
        selCv = cv;
      }
    }

    // F_alpha(eta) curve for x_det
    const fEtaCurve = Array.from({ length: 61 }, (_, i) => {
      const eta = 40 + i;
      const deficit = SCENS.reduce((s, w) => s + probs[w] * Math.max(0, eta - qDetReels[w]), 0);
      return { eta, val: eta - deficit / (1 - alpha) };
    });
    const detCvar = computeCvar(qDetReels, alpha);

    return { xDet, qDetOnAvg, qDetReels, eev, xRp, qRpReels, rp, ws, pareto, selFleet, selCv, fEtaCurve, detCvar };
  }, [probs, alpha, lamCvar]);

  return (
    <div className="space-y-5">
      <NotationAccordion notebookFile="03_plan_climatique_cvar_ds4.ipynb" items={NOTATIONS_03} />

      <SubTabBar
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'jensen', label: '1. Jensen & Chaîne WS ≥ RP ≥ EEV', formulaHint: '\\mathrm{VSS} = \\mathrm{RP} - \\mathrm{EEV} \\ge 0' },
          { id: 'benders', label: '2. Décomposition de Benders', formulaHint: '\\theta_\\omega \\le \\pi_\\omega^{*\\top}(h_\\omega - T_\\omega x)' },
          { id: 'cvar', label: '3. CVaR Rockafellar–Uryasev & Pareto', formulaHint: 'F_\\alpha(x,\\eta) = \\eta - \\frac{1}{1-\\alpha}\\mathbb{E}[(\\eta-Q)_+]' },
        ]}
      />

      {/* ==================== TAB 1 : JENSEN & WS/RP/EEV ==================== */}
      {tab === 'jensen' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <h3 className="text-sm font-bold text-slate-900">Scénario climatique (probabilités normalisées)</h3>
              <SliderControl label={<>Probabilité Crue (<TeX tex="p_{\mathrm{Crue}}" />)</>} value={pCrue} min={0.04} max={0.35} step={0.02} displayValue={`${(probs.Crue * 100).toFixed(0)} %`} onChange={setPCrue} colorClass="text-rose-700" />
              <SliderControl label={<>Probabilité Gel (<TeX tex="p_{\mathrm{Gel}}" />)</>} value={pGel} min={0.04} max={0.35} step={0.02} displayValue={`${(probs.Gel * 100).toFixed(0)} %`} onChange={setPGel} colorClass="text-sky-700" />
              <div className="text-[11px] text-slate-500 flex justify-between pt-1 border-t border-slate-100">
                <span>Clair : {(probs.Clair * 100).toFixed(0)}%</span>
                <span>Canicule : {(probs.Canicule * 100).toFixed(0)}%</span>
                <span>Gel : {(probs.Gel * 100).toFixed(0)}%</span>
                <span>Crue : {(probs.Crue * 100).toFixed(0)}%</span>
              </div>
            </div>

            <FormulaCard
              title="Inégalité de Jensen & Chaîne Fondamentale WS ≥ RP ≥ EEV"
              badge="Théorème 1"
              accent="indigo"
              tex={String.raw`\underbrace{\mathbb{E}_\omega\big[Q(x,\omega)\big] \;\le\; Q\big(x, \mathbb{E}[\omega]\big)}_{\text{si } Q(x,\cdot) \text{ concave}}, \qquad \underbrace{\mathrm{WS} \;\ge\; \mathrm{RP} \;\ge\; \mathrm{EEV}}_{\text{toujours}}`}
              liveTex={String.raw`\begin{aligned}
\text{Promesse moyenne } Q(x_{\mathrm{det}}, \mathbb{E}[\omega]) &= ${stochStats.qDetOnAvg.toFixed(1)}\% \;${stochStats.qDetOnAvg >= stochStats.eev ? '\\ge' : '<'}\; \mathrm{EEV} = ${stochStats.eev.toFixed(1)}\% \\
\mathrm{WS} = ${stochStats.ws.toFixed(1)}\% \;\ge\; \mathrm{RP} = ${stochStats.rp.toFixed(1)}\% &\ge \mathrm{EEV} = ${stochStats.eev.toFixed(1)}\% \implies \mathrm{VSS} = +${(stochStats.rp - stochStats.eev).toFixed(1)}\,\text{pts}
\end{aligned}`}
              proofSteps={[
                String.raw`\text{Si } Q(x,\cdot) \text{ est concave (vrai si l'aléa est dans le second membre ; non garanti ici, la météo change les rendements), soit } g \in \partial_\omega Q(x, \bar{\omega}) : Q(x,\omega) \le Q(x,\bar{\omega}) + g^\top(\omega - \bar{\omega}).`,
                String.raw`\text{En prenant l'espérance : } \mathbb{E}[Q(x,\omega)] \le Q(x,\bar{\omega}) + g^\top(\mathbb{E}[\omega]-\bar{\omega}) = Q(x,\mathbb{E}[\omega]) \text{ (Jensen !).}`,
                String.raw`\forall x,\omega : Q(x,\omega) \le \max_{x'} Q(x',\omega) \implies \mathrm{RP} \le \mathrm{WS} \text{ et } x_{\mathrm{det}}^* \in \mathcal{X} \implies \mathrm{EEV} \le \mathrm{RP}. \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Service assuré par scénario : Déterministe <TeX tex="x_{\mathrm{det}}" /> vs Stochastique <TeX tex="x_{\mathrm{RP}}" />
              </h3>
              <div className="flex gap-2 text-[11px] font-mono-code">
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                  x_det = ({stochStats.xDet.join('/')})
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  x_RP = ({stochStats.xRp.join('/')})
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {SCENS.map((w) => {
                const vDet = stochStats.qDetReels[w];
                const vRp = stochStats.qRpReels[w];
                return (
                  <div key={w} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-800">{w} <span className="font-normal text-slate-400">({(probs[w] * 100).toFixed(0)}%)</span></span>
                      <span className="font-mono-code">
                        <span className="text-rose-600">{vDet.toFixed(1)}%</span> vs <span className="text-emerald-700 font-bold">{vRp.toFixed(1)}%</span>
                      </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-400 rounded-full transition-all duration-300" style={{ width: `${vDet}%` }} />
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${vRp}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Surestimation Jensen</div>
                <div className="font-mono-code font-bold text-rose-700 text-sm">+{(stochStats.qDetOnAvg - stochStats.eev).toFixed(1)} pts</div>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Gain VSS (RP − EEV)</div>
                <div className="font-mono-code font-bold text-emerald-900 text-sm">+{(stochStats.rp - stochStats.eev).toFixed(1)} pts</div>
              </div>
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2.5">
                <div className="text-[10px] font-bold uppercase text-indigo-700">EVPI (WS − RP)</div>
                <div className="font-mono-code font-bold text-indigo-900 text-sm">+{(stochStats.ws - stochStats.rp).toFixed(1)} pts</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2 : BENDERS ==================== */}
      {tab === 'benders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Reconstruction Benders de Q(x, Gel)</h3>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setBendersStep((s) => (s >= 3 ? 0 : s + 1))} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
                    <Play className="w-3 h-3" /> Étape {bendersStep < 3 ? bendersStep + 1 : 0}
                  </button>
                  <button type="button" onClick={() => setBendersStep(0)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { s: 0, t: 'Itération 1 : x̂ = 0, θ̂ = 200', d: 'Sous-problème donne Q(0)=0, π*=(10, 0) → Coupe #1 : θ ≤ 5x.' },
                  { s: 1, t: 'Itération 2 : x̂ = 35, θ̂ = 175', d: 'Sous-problème donne Q(35)=120, π*=(0, 10) → Coupe #2 : θ ≤ 120.' },
                  { s: 2, t: 'Itération 3 : x̂ = 24, θ̂ = 120', d: 'Vrai Q(24) = 120 == θ̂ → CONVERGENCE EXACTE ! Profit = −2(24)+120 = 72 €.' },
                ].map((item) => (
                  <button
                    key={item.s}
                    type="button"
                    onClick={() => setBendersStep(item.s + 1)}
                    className={`w-full text-left p-2.5 rounded-xl border cursor-pointer ${
                      bendersStep > item.s ? 'bg-indigo-50 border-indigo-300' : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="font-bold text-slate-900">{item.t}</div>
                    <div className="text-slate-600 mt-0.5">{item.d}</div>
                  </button>
                ))}
              </div>
            </div>

            <FormulaCard
              title="Coupes d'Optimalité & Faisabilité de Farkas (Benders)"
              badge="Décomposition"
              accent="violet"
              tex={String.raw`\begin{aligned}
\text{Optimalité : } & \theta_\omega \le \pi_\omega^{*\top}(h_\omega - T_\omega x) \\
\text{Farkas : } & r_\omega^\top(h_\omega - T_\omega x) \ge 0
\end{aligned}`}
              liveTex={String.raw`Q(x,\text{Gel}) = \min(5x,\, 120) \;\xleftarrow{\text{2 coupes}}\; \{\theta \le 5x,\;\; \theta \le 120\}`}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Enveloppe supérieure concave reconstruite par coupes duales</h3>
            {(() => {
              const W = 450, H = 265, padL = 44, padB = 34, padT = 18, padR = 16;
              const sx = (x: number) => padL + (x / 35) * (W - padL - padR);
              const sy = (y: number) => H - padB - (y / 190) * (H - padT - padB);
              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  {[0, 60, 120, 180].map((y) => (
                    <g key={y}>
                      <line x1={padL} y1={sy(y)} x2={W - padR} y2={sy(y)} stroke="#e2e8f0" />
                      <text x={padL - 7} y={sy(y) + 3.5} textAnchor="end" fontSize="9.5" fill="#64748b">{y}</text>
                    </g>
                  ))}
                  {/* True function min(5x, 120) */}
                  <polyline points={`${sx(0)},${sy(0)} ${sx(24)},${sy(120)} ${sx(35)},${sy(120)}`} fill="none" stroke="#0f172a" strokeWidth={3.2} />
                  {/* Cut 1: theta <= 5x */}
                  {bendersStep >= 1 && (
                    <g>
                      <line x1={sx(0)} y1={sy(0)} x2={sx(35)} y2={sy(175)} stroke="#0284c7" strokeWidth={2.2} strokeDasharray="6 4" />
                      <text x={sx(30)} y={sy(158)} fontSize="10.5" fontWeight="bold" fill="#0369a1">Coupe #1 : θ ≤ 5x</text>
                    </g>
                  )}
                  {/* Cut 2: theta <= 120 */}
                  {bendersStep >= 2 && (
                    <g>
                      <line x1={sx(0)} y1={sy(120)} x2={sx(35)} y2={sy(120)} stroke="#e11d48" strokeWidth={2.2} strokeDasharray="6 4" />
                      <text x={sx(8)} y={sy(128)} fontSize="10.5" fontWeight="bold" fill="#be123c">Coupe #2 : θ ≤ 120</text>
                    </g>
                  )}
                  {/* Exact optimum */}
                  {bendersStep >= 3 && (
                    <g>
                      <circle cx={sx(24)} cy={sy(120)} r={7} fill="#059669" stroke="#fff" strokeWidth={2} />
                      <text x={sx(24)} y={sy(134)} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065f46">Optimum x* = 24, Q = 120 ✓</text>
                    </g>
                  )}
                  {[0, 10, 20, 24, 35].map((x) => (
                    <text key={x} x={sx(x)} y={H - 12} textAnchor="middle" fontSize="9.5" fill="#475569">{x}</text>
                  ))}
                </svg>
              );
            })()}
          </div>
        </div>
      )}

      {/* ==================== TAB 3 : CVaR & PARETO ==================== */}
      {tab === 'cvar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <SliderControl label={<>Niveau de confiance <TeX tex="\alpha" /></>} value={alpha} min={0.55} max={0.94} step={0.01} displayValue={`${(alpha * 100).toFixed(0)} %`} onChange={setAlpha} colorClass="text-violet-700" />
              <SliderControl label={<>Aversion au risque <TeX tex="\lambda" /></>} value={lamCvar} min={0} max={1} step={0.05} displayValue={lamCvar.toFixed(2)} onChange={setLamCvar} colorClass="text-indigo-700" />
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-xs">
                <div className="font-bold text-indigo-950">Flotte optimale pour λ = {lamCvar.toFixed(2)} (Tram / E-Bus / Navettes) :</div>
                <div className="font-mono-code font-bold text-indigo-800 text-sm mt-1">
                  x* = ({stochStats.selFleet.fl[0]} Trams, {stochStats.selFleet.fl[1]} E-Bus, {stochStats.selFleet.fl[2]} Navettes)
                </div>
                <div className="text-indigo-700 mt-0.5">
                  Espérance : <b>{stochStats.selFleet.ev.toFixed(1)}%</b> · CVaR : <b>{stochStats.selCv.cvar.toFixed(1)}%</b>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Théorème de Rockafellar–Uryasev (CVaR 100% Linéaire)"
              badge="Théorème 2"
              accent="violet"
              tex={String.raw`\mathrm{CVaR}_\alpha(Z) = \max_{\eta \in \mathbb{R}}\left\{\eta - \frac{1}{1-\alpha}\mathbb{E}\big[(\eta - Z)_+\big]\right\}, \qquad v_\omega \ge \eta - Q(x,\omega)`}
              liveTex={String.raw`\alpha = ${(alpha * 100).toFixed(0)}\% \implies \eta^* = \mathrm{VaR}_\alpha = ${stochStats.detCvar.varAlpha.toFixed(1)}\%, \quad \mathrm{CVaR}_\alpha(x_{\mathrm{det}}) = ${stochStats.detCvar.cvar.toFixed(1)}\%`}
              proofSteps={[
                String.raw`F_\alpha(x,\eta) = \eta - \frac{1}{1-\alpha}\int_{-\infty}^\eta (\eta-z) f_Z(z)\,dz.`,
                String.raw`\text{Leibniz : } \frac{\partial F_\alpha}{\partial \eta} = 1 - \frac{F_Z(\eta)}{1-\alpha} = 0 \iff F_Z(\eta^*) = 1-\alpha \iff \eta^* = \mathrm{VaR}_\alpha(Z).`,
                String.raw`\text{Dérivée seconde : } \frac{\partial^2 F_\alpha}{\partial \eta^2} = -\frac{f_Z(\eta)}{1-\alpha} \le 0 \text{ (CONCAVE !)} \implies F_\alpha(x,\eta^*) = \mathrm{CVaR}_\alpha(Z). \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {/* Concave F_alpha(eta) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-bold text-slate-900 mb-1">
                Concavité de <TeX tex="F_\alpha(x_{\mathrm{det}}, \eta)" /> atteignant son maximum exactement en <TeX tex="\eta^* = \mathrm{VaR}_\alpha" />
              </h3>
              {(() => {
                const W = 450, H = 160, padL = 38, padB = 26, padT = 14, padR = 16;
                const minV = Math.min(...stochStats.fEtaCurve.map((d) => d.val), 20);
                const maxV = Math.max(...stochStats.fEtaCurve.map((d) => d.val), 95);
                const sx = (eta: number) => padL + ((eta - 40) / 60) * (W - padL - padR);
                const sy = (v: number) => H - padB - ((v - minV) / Math.max(1, maxV - minV)) * (H - padT - padB);
                return (
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                    <polyline
                      points={stochStats.fEtaCurve.map((d) => `${sx(d.eta)},${sy(d.val)}`).join(' ')}
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth={2.5}
                    />
                    <circle cx={sx(stochStats.detCvar.varAlpha)} cy={sy(stochStats.detCvar.cvar)} r={6} fill="#059669" stroke="#fff" strokeWidth={2} />
                    <text x={sx(stochStats.detCvar.varAlpha)} y={sy(stochStats.detCvar.cvar) - 9} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065f46">
                      Max en VaR={stochStats.detCvar.varAlpha.toFixed(0)}% (CVaR={stochStats.detCvar.cvar.toFixed(1)}%)
                    </text>
                    {[40, 60, 80, 100].map((e) => (
                      <text key={e} x={sx(e)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="#64748b">{e}%</text>
                    ))}
                  </svg>
                );
              })()}
            </div>

            {/* Pareto Frontier table + chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-bold text-slate-900 mb-2">Frontière de Pareto : Espérance vs Protection CVaR</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600">
                      <th className="p-2 text-left">λ</th>
                      <th className="p-2 text-left">Mix (Tram / E-Bus / Nav.)</th>
                      <th className="p-2 text-right">Espérance</th>
                      <th className="p-2 text-right">CVaR</th>
                      <th className="p-2 text-right">Pire cas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stochStats.pareto.map((row) => (
                      <tr key={row.lam} className="border-t border-slate-100">
                        <td className="p-2 font-mono-code font-bold text-indigo-700">{row.lam.toFixed(2)}</td>
                        <td className="p-2 font-mono-code">{row.fl[0]} / {row.fl[1]} / {row.fl[2]}</td>
                        <td className="p-2 text-right font-mono-code">{row.ev.toFixed(1)} %</td>
                        <td className="p-2 text-right font-mono-code font-bold text-emerald-700">{row.cvar.toFixed(1)} %</td>
                        <td className="p-2 text-right font-mono-code text-slate-600">{row.worst.toFixed(1)} %</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
