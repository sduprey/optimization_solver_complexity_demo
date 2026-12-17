import React, { useMemo, useState } from 'react';
import { FormulaCard, NotationAccordion, NotationItem, SliderControl, SubTabBar, TeX } from '../components/MathUI';

const NOTATIONS_05: NotationItem[] = [
  { symbol: '\\tilde{A}_t \\ge 0,\\; F_t(a)', domain: '\\text{V.A. entière}', meaning: 'Nombre d’absents le jour t et sa fonction de répartition P(Ã_t ≤ a).' },
  { symbol: 'R \\in \\mathbb{Z}_+,\\; c_o,\\; c_u', domain: '\\text{Entier, €}', meaning: 'Réserve choisie, coût sur-effectif (260 €) et pénalité pénurie SLA (1 400 €).' },
  { symbol: 'q^* = \\frac{c_u}{c_u + c_o}', domain: '\\text{Fractile}', meaning: 'Quantile optimal exact du Newsvendor (1400 / 1660 = 0.8434 → P84,3).' },
  { symbol: '\\Delta C(R) = (c_o+c_u)F_t(R)-c_u', domain: '\\text{Diff. finie}', meaning: 'Coût marginal discret exact : change de signe à l’optimum entier R*.' },
  { symbol: '\\phi(z),\\; \\Phi(z),\\; \\sigma', domain: '\\mathcal{N}(0,1)', meaning: 'Densité et répartition gaussiennes ; déficit espéré σ(φ(z) − z(1 − Φ(z))).' },
  { symbol: '\\mathcal{L}_q(y,\\hat{y}),\\; \\hat{Q} = E_{(k)}', domain: '\\text{ML / Conforme}', meaning: 'Pinball Loss asymétrique et marge conforme de rang k = ⌈(1−α)(n+1)⌉.' },
  { symbol: '\\phi_0,\\; \\phi_k(f, x)', domain: '\\text{SHAP}', meaning: 'Prédiction de base et contributions exactes de Shapley (φ₀ + Σ φ_k = f(x)).' },
];

// Standard normal PDF & CDF (Abramowitz-Stegun exact to 1e-7)
function normPdf(z: number) {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}
function normCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp(-0.5 * z * z);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}
function normPpf(q: number) {
  // Bisection on [-4, 4]
  let lo = -4, hi = 4;
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi);
    if (normCdf(mid) < q) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

const A_DISC = [0, 1, 2, 3, 4];
const P_DISC = [0.1, 0.25, 0.3, 0.22, 0.13];

export const Lab05NewsvendorML: React.FC = () => {
  const [tab, setTab] = useState<'newsvendor' | 'gauss' | 'pinball' | 'shap'>('newsvendor');

  // Tab 1: Discrete Newsvendor
  const [co, setCo] = useState(260);
  const [cu, setCu] = useState(1400);

  const qStar = cu / (cu + co);
  const nvTable = useMemo(() => {
    let cum = 0;
    let rOpt = 4;
    let found = false;
    return A_DISC.map((R, i) => {
      cum += P_DISC[i];
      const cNet = A_DISC.reduce((s, a, j) => s + P_DISC[j] * (co * Math.max(0, R - a) + cu * Math.max(0, a - R)), 0);
      const deltaC = (co + cu) * cum - cu;
      if (!found && cum >= qStar - 1e-9) { rOpt = R; found = true; }
      return { R, p: P_DISC[i], F: cum, cNet, deltaC, isOpt: R === rOpt && found && cum >= qStar - 1e-9 };
    });
  }, [co, cu, qStar]);

  const rOptDisc = nvTable.find((r) => r.F >= qStar - 1e-9)?.R ?? 4;

  // Tab 2: Gaussian shortfall
  const [mu, setMu] = useState(6.0);
  const [sigma, setSigma] = useState(2.5);
  const gaussStats = useMemo(() => {
    const zStar = normPpf(qStar);
    const rP50 = mu;
    const rOpt = mu + zStar * sigma;
    const sf50 = sigma * normPdf(0);
    const sfOpt = sigma * (normPdf(zStar) - zStar * (1 - normCdf(zStar)));
    const cost50 = co * sf50 + cu * sf50;
    const costOpt = co * (rOpt - mu + sfOpt) + cu * sfOpt;
    const reduc = (1 - sfOpt / sf50) * 100;
    return { zStar, rP50, rOpt, sf50, sfOpt, cost50, costOpt, reduc };
  }, [mu, sigma, qStar, co, cu]);

  // Tab 3: Pinball loss & Conformal coverage
  const [conformalBonus, setConformalBonus] = useState(0.71);
  const simDays = useMemo(() => {
    // Deterministic 20-day realistic test trace with heavy right tail spikes
    const truth = [5, 7, 6, 9, 4, 8, 12, 6, 5, 10, 7, 6, 13, 8, 5, 7, 9, 6, 11, 7];
    const msePred = [6, 7, 6, 7, 5, 7, 8, 6, 6, 8, 7, 6, 8, 7, 6, 7, 8, 6, 8, 7];
    const pinPred = msePred.map((p) => p + 2.2);
    const confPred = pinPred.map((p) => Math.ceil(p + conformalBonus));
    const covMse = (truth.filter((y, i) => y <= msePred[i]).length / truth.length) * 100;
    const covConf = (truth.filter((y, i) => y <= confPred[i]).length / truth.length) * 100;
    return { truth, msePred, confPred, covMse, covConf };
  }, [conformalBonus]);

  // Tab 4: Exact Combinatorial Shapley values on 2^3 = 8 coalitions!
  const [grippe, setGrippe] = useState(8.5);
  const [meteo, setMeteo] = useState(0.9);
  const [fatigue, setFatigue] = useState(4.2);

  const shapStats = useMemo(() => {
    // Model f(g, m, f) = 2.0 + 0.45*g + 2.2*m^2 + 0.55*f + 0.08*g*m (with interaction term!)
    // Exact expectations over Uniform([0,10], [0,1], [0,5]): E[g]=5, E[m]=0.5, E[m^2]=1/3, E[f]=2.5
    const v = (hasG: boolean, hasM: boolean, hasF: boolean) => {
      const Eg = hasG ? grippe : 5.0;
      const Em = hasM ? meteo : 0.5;
      const Em2 = hasM ? meteo * meteo : 1 / 3;
      const Ef = hasF ? fatigue : 2.5;
      return 2.0 + 0.45 * Eg + 2.2 * Em2 + 0.55 * Ef + 0.08 * Eg * Em;
    };
    const phi0 = v(false, false, false);
    const fx = v(true, true, true);
    // Exact Shapley formula over p=3 features (weights: |S|=0 -> 1/3, |S|=1 -> 1/6, |S|=2 -> 1/3)
    const phiG =
      (1 / 3) * (v(true, false, false) - v(false, false, false)) +
      (1 / 6) * (v(true, true, false) - v(false, true, false)) +
      (1 / 6) * (v(true, false, true) - v(false, false, true)) +
      (1 / 3) * (v(true, true, true) - v(false, true, true));
    const phiM =
      (1 / 3) * (v(false, true, false) - v(false, false, false)) +
      (1 / 6) * (v(true, true, false) - v(true, false, false)) +
      (1 / 6) * (v(false, true, true) - v(false, false, true)) +
      (1 / 3) * (v(true, true, true) - v(true, false, true));
    const phiF =
      (1 / 3) * (v(false, false, true) - v(false, false, false)) +
      (1 / 6) * (v(true, false, true) - v(true, false, false)) +
      (1 / 6) * (v(false, true, true) - v(false, true, false)) +
      (1 / 3) * (v(true, true, true) - v(true, true, false));
    const sumPhi = phi0 + phiG + phiM + phiF;
    const reserve = Math.ceil(fx + 0.71);
    return { phi0, phiG, phiM, phiF, fx, sumPhi, reserve };
  }, [grippe, meteo, fatigue]);

  return (
    <div className="space-y-5">
      <NotationAccordion notebookFile="05_prevision_absenteisme_newsvendor_ds6.ipynb" items={NOTATIONS_05} />

      <SubTabBar
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'newsvendor', label: '1. Newsvendor Discret & ΔC(R)', formulaHint: 'q^* = \\frac{c_u}{c_u+c_o},\\; \\Delta C(R^*) \\ge 0' },
          { id: 'gauss', label: '2. Déficit Gaussien Exact', formulaHint: '\\sigma(\\phi(z) - z(1-\\Phi(z)))' },
          { id: 'pinball', label: '3. Pinball Loss & Conforme', formulaHint: '\\mathbb{P}(Y_{n+1} \\le \\hat{f} + \\hat{Q}) \\ge 1-\\alpha' },
          { id: 'shap', label: '4. Valeurs de Shapley (SHAP)', formulaHint: '\\phi_0 + \\sum_k \\phi_k = \\hat{f}(x)' },
        ]}
      />

      {/* ==================== TAB 1 : DISCRETE NEWSVENDOR ==================== */}
      {tab === 'newsvendor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <SliderControl label={<>Coût sur-effectif (<TeX tex="c_o" />)</>} value={co} min={100} max={1000} step={20} displayValue={`${co} € / agent`} onChange={setCo} />
              <SliderControl label={<>Pénalité pénurie SLA (<TeX tex="c_u" />)</>} value={cu} min={100} max={2500} step={50} displayValue={`${cu} € / course`} onChange={setCu} colorClass="text-rose-700" />
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs flex justify-between items-center">
                <div>
                  <div className="font-bold text-emerald-950">Fractile critique optimal</div>
                  <div className="text-emerald-800">Réserve entière exacte sans arrondi :</div>
                </div>
                <div className="text-right font-mono-code">
                  <div className="font-bold text-emerald-900 text-base">P{(qStar * 100).toFixed(1)}</div>
                  <div className="font-bold text-indigo-800">R* = {rOptDisc} agents</div>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Preuve Discrète Exacte par Différence Finie Avant ΔC(R)"
              badge="Théorème Discret"
              accent="emerald"
              tex={String.raw`\Delta C(R) = C_{\mathrm{net}}(R+1) - C_{\mathrm{net}}(R) = (c_o + c_u) F_t(R) - c_u \;\ge\; 0 \iff F_t(R) \ge \frac{c_u}{c_u+c_o}`}
              liveTex={String.raw`q^* = \frac{${cu}}{${cu}+${co}} = ${qStar.toFixed(4)} \implies R^* = \min\{R \in \mathbb{Z}_+ : F_t(R) \ge ${qStar.toFixed(3)}\} = ${rOptDisc}`}
              proofSteps={[
                String.raw`\text{Identité Brut/Net : } (R-a)_+ = R - a + (a-R)_+ \implies C_{\mathrm{net}}(R) = -c_o\mu_t + c_o R + (c_o+c_u)\mathbb{E}[(\tilde{A}_t-R)_+].`,
                String.raw`\text{En passant de } R \text{ à } R+1 : \text{ gain si } \tilde{A}_t > R \;(-c_u), \text{ surcoût si } \tilde{A}_t \le R \;(+c_o).`,
                String.raw`\Delta^2 C(R) = (c_o+c_u)\,p(R+1) \ge 0 \text{ (convexité discrète)} \implies R^* \text{ (premier } R \text{ avec } \Delta C(R) \ge 0) \text{ est un minimum global entier ! }\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Tableau exact & Changement de signe de <TeX tex="\Delta C(R)" /> à l'optimum entier <TeX tex={`R^* = ${rOptDisc}`} />
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600">
                    <th className="p-2 text-center">R</th>
                    <th className="p-2 text-right">p(R)</th>
                    <th className="p-2 text-right">F_t(R)</th>
                    <th className="p-2 text-right">Coût C_net(R)</th>
                    <th className="p-2 text-right">Coût marginal ΔC(R)</th>
                  </tr>
                </thead>
                <tbody>
                  {nvTable.map((row) => (
                    <tr key={row.R} className={`border-t border-slate-100 ${row.R === rOptDisc ? 'bg-emerald-50 font-bold' : ''}`}>
                      <td className="p-2 text-center font-mono-code">{row.R} {row.R === rOptDisc && '★'}</td>
                      <td className="p-2 text-right font-mono-code">{row.p.toFixed(2)}</td>
                      <td className="p-2 text-right font-mono-code">{row.F.toFixed(2)}</td>
                      <td className="p-2 text-right font-mono-code text-slate-900">{row.cNet.toFixed(1)} €</td>
                      <td className={`p-2 text-right font-mono-code ${row.deltaC < 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {row.deltaC >= 0 ? `+${row.deltaC.toFixed(1)}` : row.deltaC.toFixed(1)} €
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Marginal bar chart */}
            <svg viewBox="0 0 440 135" className="w-full h-auto">
              <line x1={30} y1={72} x2={420} y2={72} stroke="#0f172a" strokeWidth={1.2} />
              {nvTable.map((row, idx) => {
                const maxAbs = Math.max(...nvTable.map((r) => Math.abs(r.deltaC)), 1);
                const h = (Math.abs(row.deltaC) / maxAbs) * 48;
                const x = 60 + idx * 72;
                const y = row.deltaC >= 0 ? 72 - h : 72;
                return (
                  <g key={row.R}>
                    <rect x={x} y={y} width={40} height={h} rx={4} fill={row.deltaC < 0 ? '#10b981' : '#f43f5e'} />
                    <text x={x + 20} y={128} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">R={row.R}</text>
                    <text x={x + 20} y={row.deltaC >= 0 ? y - 4 : y + h + 11} textAnchor="middle" fontSize="9" fontWeight="bold" fill={row.deltaC < 0 ? '#065f46' : '#9f1239'}>
                      {row.deltaC >= 0 ? `+${Math.round(row.deltaC)}` : Math.round(row.deltaC)}€
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* ==================== TAB 2 : GAUSSIAN SHORTFALL ==================== */}
      {tab === 'gauss' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <SliderControl label={<>Moyenne d'absences <TeX tex="\mu" /></>} value={mu} min={3} max={12} step={0.5} displayValue={`${mu.toFixed(1)} agents`} onChange={setMu} />
              <SliderControl label={<>Écart-type <TeX tex="\sigma" /></>} value={sigma} min={1.0} max={5.0} step={0.25} displayValue={`${sigma.toFixed(2)}`} onChange={setSigma} />
            </div>

            <FormulaCard
              title="Intégrale Analytique Exacte du Déficit Gaussien"
              badge="Calcul Intégral"
              accent="sky"
              tex={String.raw`\mathbb{E}\big[(\tilde{A}_t - R)_+\big] \;=\; \sigma\Big(\phi(z) - z\big(1 - \Phi(z)\big)\Big), \qquad z = \frac{R-\mu}{\sigma}`}
              liveTex={String.raw`\text{P50 } (z=0) : ${gaussStats.sf50.toFixed(2)}\,\text{annul./j} \;\longrightarrow\; \text{P${(qStar * 100).toFixed(1)}} (z=${gaussStats.zStar.toFixed(2)}) : ${gaussStats.sfOpt.toFixed(2)}\,\text{annul./j} \;\;(-${gaussStats.reduc.toFixed(1)}\%)`}
              proofSteps={[
                String.raw`\text{Changement de variable } u = \frac{a-\mu}{\sigma} : \; \mathbb{E}[(\tilde{A}_t-R)_+] = \sigma\int_z^{+\infty}(u-z)\phi(u)\,du.`,
                String.raw`\text{Primitive exacte : } \frac{d}{du}(-\phi(u)) = u\,\phi(u) \implies \int_z^{+\infty} u\,\phi(u)\,du = \phi(z).`,
                String.raw`\text{Et } \int_z^{+\infty}\phi(u)\,du = 1 - \Phi(z) \implies \sigma\big(\phi(z) - z(1-\Phi(z))\big). \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Queue droite de pénurie : Moyenne P50 (<TeX tex={`R=${gaussStats.rP50.toFixed(1)}`} />) vs Newsvendor (<TeX tex={`R^*=${gaussStats.rOpt.toFixed(2)}`} />)
            </h3>
            {(() => {
              const W = 460, H = 225, padL = 32, padR = 18, padB = 34, padT = 18;
              const lo = mu - 3.5 * sigma, hi = mu + 3.5 * sigma;
              const sx = (x: number) => padL + ((x - lo) / (hi - lo)) * (W - padL - padR);
              const maxPdf = normPdf(0) / sigma;
              const sy = (p: number) => H - padB - (p / maxPdf) * (H - padT - padB);
              const pts: [number, number][] = [];
              for (let i = 0; i <= 120; i++) {
                const x = lo + (i / 120) * (hi - lo);
                pts.push([x, normPdf((x - mu) / sigma) / sigma]);
              }
              const tailOpt = pts.filter(([x]) => x >= gaussStats.rOpt);
              const tailPoly = `${sx(gaussStats.rOpt)},${sy(0)} ` + tailOpt.map(([x, p]) => `${sx(x)},${sy(p)}`).join(' ') + ` ${sx(hi)},${sy(0)}`;
              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  <polygon points={tailPoly} fill="#f43f5e" fillOpacity={0.35} />
                  <polyline points={pts.map(([x, p]) => `${sx(x)},${sy(p)}`).join(' ')} fill="none" stroke="#0284c7" strokeWidth={2.8} />
                  <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} stroke="#475569" />
                  <line x1={sx(gaussStats.rP50)} y1={padT} x2={sx(gaussStats.rP50)} y2={sy(0)} stroke="#94a3b8" strokeDasharray="5 3" strokeWidth={2} />
                  <text x={sx(gaussStats.rP50) - 6} y={padT + 14} textAnchor="end" fontSize="10" fontWeight="bold" fill="#64748b">P50 (R={gaussStats.rP50.toFixed(1)})</text>
                  <line x1={sx(gaussStats.rOpt)} y1={padT} x2={sx(gaussStats.rOpt)} y2={sy(0)} stroke="#059669" strokeWidth={2.5} />
                  <text x={sx(gaussStats.rOpt) + 6} y={padT + 14} fontSize="10.5" fontWeight="bold" fill="#065f46">Newsvendor R*={gaussStats.rOpt.toFixed(2)}</text>
                  <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10.5" fill="#475569">
                    Coût/jour : {gaussStats.cost50.toFixed(0)} € (P50) → {gaussStats.costOpt.toFixed(0)} € (Newsvendor) · Annulations −{gaussStats.reduc.toFixed(1)} % !
                  </text>
                </svg>
              );
            })()}
          </div>
        </div>
      )}

      {/* ==================== TAB 3 : PINBALL & CONFORMAL ==================== */}
      {tab === 'pinball' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <SliderControl label={<>Marge Conforme calibrée <TeX tex="\hat{Q} = E_{(k)}" /></>} value={conformalBonus} min={0} max={2.5} step={0.1} displayValue={`+${conformalBonus.toFixed(2)} agents`} onChange={setConformalBonus} colorClass="text-emerald-700" />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-rose-700">LightGBM MSE (P50)</div>
                  <div className="font-mono-code font-bold text-rose-900 text-base">Couv. {simDays.covMse.toFixed(0)} %</div>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">Pinball + Conforme</div>
                  <div className="font-mono-code font-bold text-emerald-900 text-base">Couv. {simDays.covConf.toFixed(0)} %</div>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Pinball Loss (Alignement Métier) & Garantie Conforme Finie"
              badge="Théorèmes 1 & 2"
              accent="indigo"
              tex={String.raw`\mathcal{L}_{q^*}(y,\hat{y}) = q^*(y-\hat{y})_+ + (1-q^*)(\hat{y}-y)_+ \implies \mathbb{E}\big[\mathcal{L}_{q^*}(Y,\hat{y})\big] = \frac{1}{c_u+c_o} C_{\mathrm{net}}(\hat{y})`}
              liveTex={String.raw`\mathbb{P}\big(Y_{n+1} \le \hat{f}(X_{n+1}) + E_{(\lceil(1-\alpha)(n+1)\rceil)}\big) \;\ge\; 1 - \alpha \quad (\text{sans hypothèse gaussienne !})`}
              proofSteps={[
                String.raw`\text{Leibniz sur } R(\hat{y}) = \mathbb{E}[\mathcal{L}_q(Y,\hat{y})] : \; R'(\hat{y}) = -q(1-F(\hat{y})) + (1-q)F(\hat{y}) = F(\hat{y}) - q = 0 \iff \hat{y}^* = F^{-1}(q).`,
                String.raw`\text{Sous échangeabilité de } (X_1,Y_1),\dots,(X_{n+1},Y_{n+1}), \text{ le rang de } E_{n+1} \text{ est uniforme sur } \{1,\dots,n+1\} \text{ (ex-æquo brisés au hasard)}.`,
                String.raw`\text{Donc } \mathbb{P}(E_{n+1} \le E_{(k)}) \ge \frac{k}{n+1} = \frac{\lceil(1-\alpha)(n+1)\rceil}{n+1} \ge 1-\alpha \;\; (k \le n). \text{ Garantie marginale, pas conditionnelle à } X_{n+1}. \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              20 jours de test : Absences réelles (barres) vs MSE P50 (rouge) vs Pinball + Conforme (vert)
            </h3>
            <svg viewBox="0 0 460 220" className="w-full h-auto">
              {simDays.truth.map((y, i) => {
                const x = 32 + i * 21;
                const sy = (v: number) => 192 - (v / 15) * 165;
                return (
                  <g key={i}>
                    <rect x={x} y={sy(y)} width={14} height={192 - sy(y)} rx={3} fill={y > simDays.confPred[i] ? '#fca5a5' : '#cbd5e1'} />
                  </g>
                );
              })}
              <polyline
                points={simDays.msePred.map((v, i) => `${39 + i * 21},${192 - (v / 15) * 165}`).join(' ')}
                fill="none" stroke="#e11d48" strokeWidth={2.2} strokeDasharray="5 3"
              />
              <polyline
                points={simDays.confPred.map((v, i) => `${39 + i * 21},${192 - (v / 15) * 165}`).join(' ')}
                fill="none" stroke="#059669" strokeWidth={2.8}
              />
              <text x={230} y={214} textAnchor="middle" fontSize="10.5" fill="#475569">
                Jour de test (1 → 20) · Vert = réserve Pinball + Conforme couvrant les pics d'absences !
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* ==================== TAB 4 : SHAP WATERFALL ==================== */}
      {tab === 'shap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <h3 className="text-sm font-bold text-slate-900">Signaux d'entrée du jour (x_crise)</h3>
              <SliderControl label="Incidence Grippale (0–10)" value={grippe} min={0} max={10} step={0.5} displayValue={grippe.toFixed(1)} onChange={setGrippe} colorClass="text-rose-700" />
              <SliderControl label="Sévérité Météo hivernale (0–1)" value={meteo} min={0} max={1} step={0.05} displayValue={meteo.toFixed(2)} onChange={setMeteo} colorClass="text-sky-700" />
              <SliderControl label="Indice Fatigue DS #1 (0–5)" value={fatigue} min={0} max={5} step={0.2} displayValue={fatigue.toFixed(1)} onChange={setFatigue} colorClass="text-amber-700" />
            </div>

            <FormulaCard
              title="Formule Combinatoire de Shapley (1953) & Axiome d'Efficacité"
              badge="SHAP Exact"
              accent="violet"
              tex={String.raw`\phi_k(f, x) = \sum_{S \subseteq F\setminus\{k\}} \frac{|S|!(p-|S|-1)!}{p!}\Big(v_x(S\cup\{k\}) - v_x(S)\Big)`}
              liveTex={String.raw`\underbrace{${shapStats.phi0.toFixed(2)}}_{\phi_0} \underbrace{${shapStats.phiG >= 0 ? '+' : ''}${shapStats.phiG.toFixed(2)}}_{\text{Grippe}} \underbrace{${shapStats.phiM >= 0 ? '+' : ''}${shapStats.phiM.toFixed(2)}}_{\text{Météo}} \underbrace{${shapStats.phiF >= 0 ? '+' : ''}${shapStats.phiF.toFixed(2)}}_{\text{Fatigue}} \;=\; ${shapStats.fx.toFixed(2)} \;\Longrightarrow\; R^* = ${shapStats.reserve}\text{ agents}`}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Graphique en Cascade (Waterfall SHAP) en direct</h3>
              <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900 font-mono-code font-bold text-xs">
                Réserve → DS #1 : R* = {shapStats.reserve}
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { label: 'Base φ₀ = E[f(X)]', val: shapStats.phi0, base: true },
                { label: 'Grippe (φ₁)', val: shapStats.phiG, base: false },
                { label: 'Météo hivernale (φ₂)', val: shapStats.phiM, base: false },
                { label: 'Fatigue DS #1 (φ₃)', val: shapStats.phiF, base: false },
                { label: 'Prédiction exacte f(x)', val: shapStats.fx, base: true },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">{row.label}</span>
                    <span className={`font-mono-code font-bold ${row.base ? 'text-slate-900' : row.val >= 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {row.base ? row.val.toFixed(2) : `${row.val >= 0 ? '+' : ''}${row.val.toFixed(2)}`} absents
                    </span>
                  </div>
                  <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${Math.min(100, (Math.abs(row.val) / 13) * 100)}%`,
                        backgroundColor: row.base ? '#4f46e5' : row.val >= 0 ? '#e11d48' : '#059669',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-mono-code">
              Axiome d'Efficacité vérifié : |f(x) − (φ₀ + Σφ_k)| = {Math.abs(shapStats.fx - shapStats.sumPhi).toExponential(2)} ✓
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
