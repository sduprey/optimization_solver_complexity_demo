import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { FormulaCard, NotationAccordion, NotationItem, SliderControl, SubTabBar, TeX } from '../components/MathUI';

const NOTATIONS_02: NotationItem[] = [
  { symbol: 'v \\in \\{1..V\\},\\; s \\in \\{1..S\\}', domain: '\\text{Indices}', meaning: 'Indice du véhicule (ordre de passage) et indice de station le long de la ligne.' },
  { symbol: 'H_0,\\; h_{v,s} = d_{v,s}-d_{v-1,s}', domain: '\\text{minutes}', meaning: 'Intervalle théorique visé (6 min) et intervalle réel (headway) entre v et v−1.' },
  { symbol: '\\varepsilon_{v,s} = h_{v,s} - H_0', domain: '\\text{minutes}', meaning: 'Écart d’intervalle (> 0 = retard / trou ; < 0 = rattrapage / accordéon).' },
  { symbol: '\\rho_s = \\lambda_s \\tau_b \\in [0, 1[', domain: '\\text{sans dim.}', meaning: 'Taux d’amplification de montée (taux d’arrivée quai × temps de montée/voyageur).' },
  { symbol: 'u_{v,s} \\in [0, U_{\\max}],\\; y_{v,s} \\in \\{0,1\\}', domain: '\\text{Décisions}', meaning: 'Maintien volontaire en station (holding) et retournement anticipé (short-turn).' },
  { symbol: '\\alpha > 0,\\; \\gamma = \\frac{1}{1+\\alpha}', domain: '\\text{Contrôle KKT}', meaning: 'Poids de gêne à bord dans le QP KKT et gain proportionnel résultant.' },
  { symbol: '\\lambda_{\\mathrm{CL}} = \\frac{1-\\gamma}{1-\\rho}', domain: '\\text{Stabilité}', meaning: 'Valeur propre (commune, matrice triangulaire) de la propagation station → station en boucle fermée ; stabilité ssi |λ_CL| < 1 ⇔ γ > ρ.' },
];

export const Lab02Regulation: React.FC = () => {
  const [tab, setTab] = useState<'newell' | 'ewt' | 'mpc'>('newell');

  // --- Tab 1: Newell-Potts + Closed-loop stability ---
  const [rho, setRho] = useState(0.25);
  const [gamma, setGamma] = useState(0.0);
  const [delta, setDelta] = useState(1.2);

  const npSim = useMemo(() => {
    const V = 4;
    const S = 10;
    const eps: number[][] = Array.from({ length: V }, () => Array(S).fill(0));
    eps[0][0] = delta;
    for (let s = 1; s < S; s++) {
      for (let v = 0; v < V; v++) {
        const prevVeh = v > 0 ? eps[v - 1][s] : 0;
        const prevVehUp = v > 0 ? eps[v - 1][s - 1] : 0; // le bus précédent est lui aussi maintenu (terme u_{v-1,s})
        eps[v][s] = ((1 - gamma) * eps[v][s - 1] - rho * prevVeh + gamma * prevVehUp) / (1 - rho);
      }
    }
    const lamCL = (1 - gamma) / (1 - rho);
    const stable = lamCL < 1.0 - 1e-6;
    const alphaEq = gamma > 1e-3 ? (1 - gamma) / gamma : Infinity;
    return { eps, lamCL, stable, alphaEq };
  }, [rho, gamma, delta]);

  // --- Tab 2: EWT Inspection Paradox ---
  const [imbalance, setImbalance] = useState(4.0); // headways [6 - imbalance, 6 + imbalance]
  const ewtStats = useMemo(() => {
    const h1 = Math.max(0.5, 6 - imbalance);
    const h2 = 6 + imbalance;
    const meanH = 0.5 * (h1 + h2);
    const varH = 0.5 * ((h1 - meanH) ** 2 + (h2 - meanH) ** 2);
    const swt = meanH / 2;
    const ewt = varH / (2 * meanH);
    const ew = swt + ewt;
    const cv2 = varH / (meanH * meanH);
    const pLong = h2 / (h1 + h2);
    return { h1, h2, meanH, varH, swt, ewt, ew, cv2, pLong };
  }, [imbalance]);

  // --- Tab 3: MPC QP convex solver (projected gradient / coordinate descent) ---
  const [wHold, setWHold] = useState(1.5);
  const [uMax, setUMax] = useState(2.5);

  const mpcRes = useMemo(() => {
    const V = 4, S = 6, H0 = 6.0, Tseg = 3.0, tau0 = 0.4, rhoS = 0.22;
    const dPrev = Array.from({ length: S }, (_, s) => s * (Tseg + tau0 + rhoS * H0));
    const dInit = [H0, 2 * H0 + 2.5, 3 * H0, 4 * H0];

    const simulate = (uMat: number[][]) => {
      const d: number[][] = Array.from({ length: V }, () => Array(S).fill(0));
      const h: number[][] = Array.from({ length: V }, () => Array(S).fill(0));
      for (let v = 0; v < V; v++) {
        d[v][0] = dInit[v] + uMat[v][0];
        h[v][0] = d[v][0] - (v > 0 ? d[v - 1][0] : dPrev[0]);
      }
      for (let s = 1; s < S; s++) {
        for (let v = 0; v < V; v++) {
          const prevD = v > 0 ? d[v - 1][s] : dPrev[s];
          // (1 - rhoS) d[v][s] = d[v][s-1] + Tseg + tau0 - rhoS*prevD + u[v][s]
          const cand = (d[v][s - 1] + Tseg + tau0 - rhoS * prevD + uMat[v][s]) / (1 - rhoS);
          d[v][s] = Math.max(prevD + 0.5, cand);
          h[v][s] = d[v][s] - prevD;
        }
      }
      const flat = h.flat();
      const mu = flat.reduce((a, b) => a + b, 0) / flat.length;
      const vari = flat.reduce((a, b) => a + (b - mu) ** 2, 0) / flat.length;
      const ewt = vari / (2 * mu);
      const obj =
        flat.reduce((a, val) => a + 10.0 * (val - H0) ** 2, 0) +
        uMat.flat().reduce((a, val) => a + wHold * val * val, 0);
      return { h, ewt, obj, maxH: Math.max(...flat), minH: Math.min(...flat) };
    };

    const zeros = Array.from({ length: V }, () => Array(S).fill(0));
    const free = simulate(zeros);

    // Coordinate descent on a grid (u in steps of U_max/16): approximate optimum of the convex QP
    const uOpt = Array.from({ length: V }, () => Array(S).fill(0));
    for (let iter = 0; iter < 18; iter++) {
      for (let v = 0; v < V; v++) {
        for (let s = 0; s < S; s++) {
          let bestU = uOpt[v][s];
          let bestObj = simulate(uOpt).obj;
          for (let cand = 0; cand <= uMax + 1e-6; cand += uMax / 16) {
            uOpt[v][s] = Math.min(uMax, cand);
            const cur = simulate(uOpt).obj;
            if (cur < bestObj - 1e-5) {
              bestObj = cur;
              bestU = uOpt[v][s];
            }
          }
          uOpt[v][s] = bestU;
        }
      }
    }
    const ctrl = simulate(uOpt);
    const reduc = (1 - ctrl.ewt / Math.max(1e-6, free.ewt)) * 100;
    return { free, ctrl, uOpt, reduc };
  }, [wHold, uMax]);

  return (
    <div className="space-y-5">
      <NotationAccordion notebookFile="02_regulation_temps_reel_ds23.ipynb" items={NOTATIONS_02} />

      <SubTabBar
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'newell', label: '1. Newell–Potts & Stabilité γ > ρ', formulaHint: '\\lambda_{\\mathrm{CL}} = \\frac{1-\\gamma}{1-\\rho} < 1' },
          { id: 'ewt', label: '2. Paradoxe de l’Inspection (EWT)', formulaHint: '\\mathbb{E}[W] = \\frac{\\mathbb{E}[H]}{2} + \\frac{\\mathrm{Var}(H)}{2\\mathbb{E}[H]}' },
          { id: 'mpc', label: '3. Régulateur MPC QP & Big-M', formulaHint: '\\min \\sum w_{\\mathrm{ewt}}(h-H_0)^2 + w_{\\mathrm{hold}} u^2' },
        ]}
      />

      {/* ==================== TAB 1 : NEWELL-POTTS ==================== */}
      {tab === 'newell' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <SliderControl label={<>Amplification quai <TeX tex="\rho = \lambda_s \tau_b" /></>} value={rho} min={0.05} max={0.45} step={0.01} displayValue={rho.toFixed(2)} onChange={setRho} colorClass="text-rose-700" />
              <SliderControl label={<>Gain de maintien KKT <TeX tex="\gamma = \frac{1}{1+\alpha}" /></>} value={gamma} min={0.0} max={0.85} step={0.01} displayValue={gamma.toFixed(2)} onChange={setGamma} colorClass="text-emerald-700" />
              <SliderControl label={<>Perturbation initiale <TeX tex="\delta = \varepsilon_{0,0}" /></>} value={delta} min={0.5} max={3.5} step={0.1} displayValue={`+${delta.toFixed(1)} min`} onChange={setDelta} />

              <div className="flex gap-2">
                <button type="button" onClick={() => { setRho(0.25); setGamma(0.0); }} className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 cursor-pointer">
                  Sans contrôle (γ = 0)
                </button>
                <button type="button" onClick={() => { setRho(0.25); setGamma(0.55); }} className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer">
                  KKT stable (γ = 0.55)
                </button>
              </div>

              <div className={`rounded-xl p-3 border flex items-center gap-2.5 ${npSim.stable ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                {npSim.stable ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />}
                <div className="text-xs">
                  <div className="font-bold">
                    {npSim.stable
                      ? `SYSTÈME STABLE : γ (${gamma.toFixed(2)}) > ρ (${rho.toFixed(2)}) → amortissement exponentiel !`
                      : `BUS BUNCHING / ACCORDÉON : γ (${gamma.toFixed(2)}) ≤ ρ (${rho.toFixed(2)}) → divergence !`}
                  </div>
                  <div className="mt-0.5 font-mono-code">
                    λ_CL = (1 − {gamma.toFixed(2)}) / (1 − {rho.toFixed(2)}) = {npSim.lamCL.toFixed(3)} {npSim.stable ? '< 1 ✓' : '≥ 1 ✕'}
                  </div>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Dynamique de Newell–Potts 2D & Critère Spectral γ > ρ"
              badge="Théorèmes 1 & 3"
              accent={npSim.stable ? 'emerald' : 'rose'}
              tex={String.raw`(1-\rho)\,\varepsilon_{v,s} = (1-\gamma)\,\varepsilon_{v,s-1} - \rho\,\varepsilon_{v-1,s} + \gamma\,\varepsilon_{v-1,s-1} \implies |\lambda_{\mathrm{CL}}| = \left|\frac{1-\gamma}{1-\rho}\right| < 1 \iff \gamma > \rho`}
              liveTex={String.raw`\lambda_{\mathrm{CL}} = \frac{1 - ${gamma.toFixed(2)}}{1 - ${rho.toFixed(2)}} = ${npSim.lamCL.toFixed(3)}, \qquad \varepsilon_{0,8} = (${npSim.lamCL.toFixed(2)})^8 \cdot ${delta.toFixed(1)} = ${npSim.eps[0][8].toFixed(2)}\,\text{min}`}
              proofSteps={[
                String.raw`\text{En boucle ouverte } (\gamma=0), \text{ la réponse impulsionnelle vaut } \varepsilon_{v,s} = (-1)^v \binom{v+s-1}{v} \frac{\rho^v}{(1-\rho)^{v+s}} \delta.`,
                String.raw`\text{Le QP KKT } \min_{u} \tfrac{1}{2}(\tilde{\varepsilon}+u)^2 + \tfrac{\alpha}{2} u^2 \text{ donne } u^* = \mathrm{proj}_{[0,U_{\max}]}(-\gamma\tilde{\varepsilon}), \;\; \gamma = \frac{1}{1+\alpha}.`,
                String.raw`\text{Avec } u_{v,s} = -\gamma\varepsilon_{v,s-1} \text{ (et } u_{v-1,s} \text{ pour le bus précédent), la récurrence est triangulaire en } v \text{ : valeur propre } \lambda_{\mathrm{CL}} = \frac{1-\gamma}{1-\rho} < 1 \iff \gamma > \rho. \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Propagation spatiale des écarts d'intervalle <TeX tex="\varepsilon_{v,s}" /> sur 10 stations
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Observez le signe alterné <TeX tex="(-1)^v" /> : un bus en retard (<TeX tex="+" />) laisse le suivant quasi vide (<TeX tex="-" />), qui finit par le rattraper (<TeX tex="\varepsilon = -6\text{ min}" />).
            </p>
            {(() => {
              const W = 470, H = 295, padL = 44, padR = 18, padT = 18, padB = 34;
              const clampY = (y: number) => Math.max(-10, Math.min(10, y));
              const sx = (s: number) => padL + (s / 9) * (W - padL - padR);
              const sy = (y: number) => padT + ((10 - clampY(y)) / 20) * (H - padT - padB);
              const colors = ['#e11d48', '#0284c7', '#f59e0b', '#7c3aed'];
              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  {[-10, -6, 0, 6, 10].map((val) => (
                    <g key={val}>
                      <line
                        x1={padL} y1={sy(val)} x2={W - padR} y2={sy(val)}
                        stroke={val === 0 ? '#0f172a' : val === -6 ? '#e11d48' : '#e2e8f0'}
                        strokeDasharray={val === 0 ? '4 3' : val === -6 ? '2 3' : undefined}
                        strokeWidth={val === 0 ? 1.2 : 1}
                      />
                      <text x={padL - 7} y={sy(val) + 3.5} textAnchor="end" fontSize="9.5" fill={val === -6 ? '#be123c' : '#64748b'}>
                        {val > 0 ? `+${val}` : val}m
                      </text>
                    </g>
                  ))}
                  <text x={W - padR - 4} y={sy(-6) - 4} textAnchor="end" fontSize="9.5" fontWeight="bold" fill="#be123c">
                    Collision / Accordéon (−H₀ = −6 min)
                  </text>
                  {npSim.eps.map((series, v) => (
                    <g key={v}>
                      <polyline
                        points={series.map((y, s) => `${sx(s)},${sy(y)}`).join(' ')}
                        fill="none"
                        stroke={colors[v]}
                        strokeWidth={2.4}
                      />
                      {series.map((y, s) => (
                        <circle key={s} cx={sx(s)} cy={sy(y)} r={3.5} fill={colors[v]} stroke="#fff" strokeWidth={1.2} />
                      ))}
                    </g>
                  ))}
                  {Array.from({ length: 10 }).map((_, s) => (
                    <text key={s} x={sx(s)} y={H - 12} textAnchor="middle" fontSize="9.5" fill="#475569">S{s}</text>
                  ))}
                </svg>
              );
            })()}

            <div className="flex flex-wrap gap-3 justify-center mt-2 text-xs">
              {['Bus v=0 (+)', 'Bus v=1 (−)', 'Bus v=2 (+)', 'Bus v=3 (−)'].map((lbl, i) => (
                <span key={lbl} className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#e11d48', '#0284c7', '#f59e0b', '#7c3aed'][i] }} />
                  {lbl}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2 : EWT INSPECTION PARADOX ==================== */}
      {tab === 'ewt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <SliderControl
                label={<>Déséquilibre d'accordéon (<TeX tex="H = 6 \pm \Delta" />)</>}
                value={imbalance} min={0} max={5.5} step={0.5} displayValue={`Intervalles : ${ewtStats.h1.toFixed(1)} min & ${ewtStats.h2.toFixed(1)} min`}
                onChange={setImbalance}
                colorClass="text-amber-700"
              />
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-slate-500">SWT idéale</div>
                  <div className="font-mono-code font-bold text-slate-900 text-sm">{ewtStats.swt.toFixed(2)} m</div>
                </div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-rose-700">EWT pénalité</div>
                  <div className="font-mono-code font-bold text-rose-900 text-sm">+{ewtStats.ewt.toFixed(2)} m</div>
                </div>
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-indigo-700">Attente réelle</div>
                  <div className="font-mono-code font-bold text-indigo-900 text-sm">{ewtStats.ew.toFixed(2)} m</div>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Théorème de Welding / Osuna–Newell (EWT)"
              badge="Théorème 2"
              accent="amber"
              tex={String.raw`\mathbb{E}[W] \;=\; \frac{\mathbb{E}[H^2]}{2\,\mathbb{E}[H]} \;=\; \underbrace{\frac{\mathbb{E}[H]}{2}}_{\text{SWT}} \;+\; \underbrace{\frac{\mathrm{Var}(H)}{2\,\mathbb{E}[H]}}_{\text{EWT}} \;=\; \frac{\mathbb{E}[H]}{2}\big(1 + \mathrm{CV}_H^2\big)`}
              liveTex={String.raw`\mathbb{E}[H] = ${ewtStats.meanH.toFixed(1)},\; \mathrm{Var}(H) = ${ewtStats.varH.toFixed(2)} \implies \mathbb{E}[W] = ${ewtStats.swt.toFixed(2)} + ${ewtStats.ewt.toFixed(2)} = ${ewtStats.ew.toFixed(2)}\,\text{min}`}
              proofSteps={[
                String.raw`\text{Densité biaisée par la longueur : } f_{\mathrm{insp}}(h) = \frac{h\,f_H(h)}{\mathbb{E}[H]} \text{ (un voyageur tombe plus souvent dans les grands trous !).}`,
                String.raw`\text{Sachant } H_{\mathrm{insp}}=h, \text{ l'arrivée est uniforme sur } [0,h] \implies \mathbb{E}[W \mid H_{\mathrm{insp}}=h] = \frac{h}{2}.`,
                String.raw`\text{Espérance totale : } \mathbb{E}[W] = \int_0^\infty \frac{h}{2}\frac{h f_H(h)}{\mathbb{E}[H]}\,dh = \frac{\mathbb{E}[H^2]}{2\mathbb{E}[H]}.`,
                String.raw`\text{König–Huygens } (\mathbb{E}[H^2]=\mathbb{E}[H]^2+\mathrm{Var}(H)) \implies \mathbb{E}[W] = \frac{\mathbb{E}[H]}{2} + \frac{\mathrm{Var}(H)}{2\mathbb{E}[H]}. \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-center space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Visualisation du Paradoxe de l'Inspection sur 2 cycles (24 minutes)
            </h3>
            <p className="text-xs text-slate-600">
              Bien que l'intervalle moyen reste <b>exactement 6,0 minutes</b>, <b>{(ewtStats.pLong * 100).toFixed(0)} %</b> des voyageurs qui arrivent au hasard tombent dans le grand trou de <b>{ewtStats.h2.toFixed(1)} min</b> !
            </p>
            <svg viewBox="0 0 460 150" className="w-full h-auto">
              {/* Two cycles: h1, h2, h1, h2 summing to 24 */}
              {(() => {
                const segs = [ewtStats.h1, ewtStats.h2, ewtStats.h1, ewtStats.h2];
                let cursor = 0;
                const sx = (t: number) => 20 + (t / 24) * 420;
                return (
                  <>
                    {segs.map((len, idx) => {
                      const x0 = sx(cursor);
                      const w = (len / 24) * 420;
                      const isLong = idx % 2 === 1;
                      cursor += len;
                      return (
                        <g key={idx}>
                          <rect
                            x={x0} y={38} width={w} height={46}
                            fill={isLong ? '#fee2e2' : '#d1fae5'}
                            stroke={isLong ? '#e11d48' : '#059669'}
                            strokeWidth={2}
                          />
                          <text x={x0 + w / 2} y={65} textAnchor="middle" fontSize="11.5" fontWeight="bold" fill={isLong ? '#9f1239' : '#065f46'}>
                            {len.toFixed(1)}m
                          </text>
                          <line x1={x0 + w} y1={28} x2={x0 + w} y2={95} stroke="#0f172a" strokeWidth={2.4} />
                          <circle cx={x0 + w} cy={26} r={5} fill="#0f172a" />
                        </g>
                      );
                    })}
                    {/* Uniformly spaced arriving passengers */}
                    {Array.from({ length: 23 }).map((_, p) => {
                      const t = p + 0.5;
                      const mod12 = t % 12;
                      const inLong = mod12 > ewtStats.h1;
                      return (
                        <circle
                          key={p}
                          cx={sx(t)}
                          cy={112}
                          r={4}
                          fill={inLong ? '#e11d48' : '#059669'}
                        />
                      );
                    })}
                    <text x={230} y={138} textAnchor="middle" fontSize="10.5" fill="#475569">
                      Points = voyageurs arrivant uniformément : rouge = piégé dans le grand trou ({(ewtStats.pLong * 100).toFixed(0)}%)
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>
        </div>
      )}

      {/* ==================== TAB 3 : MPC QP ==================== */}
      {tab === 'mpc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <SliderControl label={<>Poids gêne à bord <TeX tex="w_{\mathrm{hold}}" /></>} value={wHold} min={0.2} max={12.0} step={0.2} displayValue={wHold.toFixed(1)} onChange={setWHold} />
              <SliderControl label={<>Maintien max par station <TeX tex="U_{\max}" /></>} value={uMax} min={0.5} max={4.0} step={0.25} displayValue={`${uMax.toFixed(2)} min`} onChange={setUMax} colorClass="text-emerald-700" />

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-rose-700">Sans régulation</div>
                  <div className="font-mono-code font-bold text-rose-900 text-base">EWT = {mpcRes.free.ewt.toFixed(3)} m</div>
                  <div className="text-[11px] text-rose-700">Pire trou : {mpcRes.free.maxH.toFixed(2)} m</div>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">Avec MPC QP</div>
                  <div className="font-mono-code font-bold text-emerald-900 text-base">EWT = {mpcRes.ctrl.ewt.toFixed(3)} m</div>
                  <div className="text-[11px] text-emerald-700 font-bold">Réduction : −{mpcRes.reduc.toFixed(1)} %</div>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Programme MIQP à Horizon Glissant (Big-M serré ≈ 35 min)"
              badge="MPC Convexe"
              accent="indigo"
              tex={String.raw`\begin{aligned}
\min_{d,h,u,y} \;\; & \sum_{v,s} w_{\mathrm{ewt}}(h_{v,s}-H_0)^2 + \sum_{v,s} w_{\mathrm{hold}} u_{v,s}^2 + \sum_{v,s} C_{\mathrm{turn}} y_{v,s} \\
\text{s.c. }\; & d_{v,s} \ge d_{v,s-1} + T_s + \tau_0 + \rho_s h_{v,s} + u_{v,s} - M_{v,s} y_{v,s}
\end{aligned}`}
              liveTex={String.raw`\mathrm{EWT}_{\text{libre}} = ${mpcRes.free.ewt.toFixed(3)}\,\text{m} \;\longrightarrow\; \mathrm{EWT}_{\text{MPC}} = ${mpcRes.ctrl.ewt.toFixed(3)}\,\text{m} \;\;(-${mpcRes.reduc.toFixed(1)}\%)`}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Carte de chaleur des maintiens optimaux <TeX tex="u_{v,s}^*" /> (minutes) décidés par le MPC
            </h3>
            <p className="text-xs text-slate-500">
              Le bus 1 subit un retard initial de +2,5 min en S0 : le MPC retient intelligemment les bus <b>en amont et en aval</b> pour ré-égaliser les intervalles !
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="p-2 text-left">Véhicule</th>
                    {[0, 1, 2, 3, 4, 5].map((s) => (
                      <th key={s} className="p-2 text-center">Station S{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mpcRes.uOpt.map((row, v) => (
                    <tr key={v} className="border-t border-slate-100">
                      <td className="p-2 font-bold text-slate-800">
                        Bus {v} {v === 1 && <span className="text-[10px] text-rose-600 font-bold">(+2.5m)</span>}
                      </td>
                      {row.map((val, s) => {
                        const alpha = Math.min(1, val / Math.max(0.5, uMax));
                        return (
                          <td
                            key={s}
                            className="p-2 text-center font-mono-code font-bold border border-white"
                            style={{
                              backgroundColor: `rgba(79, 70, 229, ${0.06 + alpha * 0.78})`,
                              color: alpha > 0.45 ? '#ffffff' : '#1e293b',
                            }}
                          >
                            {val.toFixed(2)}m
                            <div className="text-[9.5px] font-normal opacity-80">
                              h={mpcRes.ctrl.h[v][s].toFixed(1)}
                            </div>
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
    </div>
  );
};
