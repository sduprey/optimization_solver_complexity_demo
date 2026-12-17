import React, { useMemo, useState } from 'react';
import { Play, RotateCcw, CheckCircle2, AlertTriangle, GitBranch } from 'lucide-react';
import { FormulaCard, NotationAccordion, NotationItem, SliderControl, SubTabBar, TeX } from '../components/MathUI';

const NOTATIONS_00: NotationItem[] = [
  { symbol: 'x \\in \\mathbb{R}^n', domain: '\\text{Décision}', meaning: 'Vecteur des variables de décision continues (ou entières en MILP).' },
  { symbol: 'c \\in \\mathbb{R}^n', domain: '\\text{Objectif}', meaning: 'Vecteur des profits ou coûts unitaires linéaires.' },
  { symbol: 'A \\in \\mathbb{R}^{m\\times n},\\; b \\in \\mathbb{R}^m', domain: '\\text{Contraintes}', meaning: 'Matrice des consommations et vecteur des capacités (ex. heures machines).' },
  { symbol: 'H_f(x) = \\nabla^2 f(x)', domain: '\\mathbb{R}^{n\\times n}', meaning: 'Matrice Hessienne des dérivées secondes ; convexe ssi toutes ses valeurs propres λ_k ≥ 0.' },
  { symbol: 'y \\in \\mathbb{R}_+^m', domain: '\\text{Dual LP}', meaning: 'Vecteur des prix duaux (shadow prices) mesurant la valeur marginale de chaque capacité b_i.' },
  { symbol: '\\mathcal{L}(x, \\lambda)', domain: '\\text{Lagrangien}', meaning: 'f(x) + Σ λ_i g_i(x), fonction pivot des conditions KKT.' },
  { symbol: 'z_{\\mathrm{LB}},\\; z_{\\mathrm{UB}}', domain: '\\text{Branch\\&Bound}', meaning: 'Meilleure solution entière connue (incumbent) et majorant fourni par la relaxation LP.' },
];

export const Lab00Foundations: React.FC = () => {
  const [tab, setTab] = useState<'convex' | 'duality' | 'kkt' | 'bnb'>('convex');

  // --- Tab 1: Convexity / Hessian ---
  const [ha, setHa] = useState(4.0);
  const [hb, setHb] = useState(2.0);
  const [hc, setHc] = useState(6.0);

  const hessStats = useMemo(() => {
    const tr = ha + hc;
    const det = ha * hc - hb * hb;
    const disc = Math.sqrt(Math.max(0, (ha - hc) ** 2 + 4 * hb * hb));
    const l1 = 0.5 * (tr - disc);
    const l2 = 0.5 * (tr + disc);
    const isConvex = l1 >= -1e-9 && l2 >= -1e-9;
    const isStrict = l1 > 1e-6 && l2 > 1e-6;
    return { tr, det, l1, l2, isConvex, isStrict };
  }, [ha, hb, hc]);

  // --- Tab 2: LP Polyhedron & Strong Duality ---
  const [b1, setB1] = useState(4.0);
  const [b2, setB2] = useState(6.0);
  const [c1, setC1] = useState(3.0);
  const [c2, setC2] = useState(2.0);

  const lpRes = useMemo(() => {
    // Same factory as notebook 00: (M1) x1 + x2 <= b1, (M2) 2*x1 + x2 <= b2, x1, x2 >= 0
    const candidates: [number, number][] = [
      [0, 0],
      [0, b1],
      [0, b2],
      [b1, 0],
      [b2 / 2, 0],
      [b2 - b1, 2 * b1 - b2],
    ];
    const feasible = candidates.filter(
      ([x1, x2]) =>
        x1 >= -1e-9 &&
        x2 >= -1e-9 &&
        x1 + x2 <= b1 + 1e-7 &&
        2 * x1 + x2 <= b2 + 1e-7
    );
    // Deduplicate & order counterclockwise around centroid for SVG polygon
    const uniq: [number, number][] = [];
    for (const pt of feasible) {
      if (!uniq.some((u) => Math.hypot(u[0] - pt[0], u[1] - pt[1]) < 1e-4)) {
        uniq.push([Math.max(0, pt[0]), Math.max(0, pt[1])]);
      }
    }
    const cx = uniq.reduce((s, p) => s + p[0], 0) / (uniq.length || 1);
    const cy = uniq.reduce((s, p) => s + p[1], 0) / (uniq.length || 1);
    uniq.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));

    let best = uniq[0] ?? [0, 0];
    let bestVal = -Infinity;
    for (const pt of uniq) {
      const val = c1 * pt[0] + c2 * pt[1];
      if (val > bestVal) {
        bestVal = val;
        best = pt;
      }
    }
    const slack1 = b1 - (best[0] + best[1]);
    const slack2 = b2 - (2 * best[0] + best[1]);

    // Dual (D): min b1 y1 + b2 y2 s.t. y1 + 2 y2 >= c1, y1 + y2 >= c2, y >= 0.
    // Enumerate its vertices (also correct at degenerate primal vertices).
    const dualCands: [number, number][] = [
      [0, 0],
      [0, c1 / 2],
      [0, c2],
      [c1, 0],
      [c2, 0],
      [2 * c2 - c1, c1 - c2],
    ];
    let y1 = 0;
    let y2 = 0;
    let dualVal = Infinity;
    for (const [v1, v2] of dualCands) {
      if (v1 < -1e-9 || v2 < -1e-9 || v1 + 2 * v2 < c1 - 1e-7 || v1 + v2 < c2 - 1e-7) continue;
      const val = b1 * v1 + b2 * v2;
      if (val < dualVal - 1e-9) {
        dualVal = val;
        y1 = Math.max(0, v1);
        y2 = Math.max(0, v2);
      }
    }
    return { uniq, best, bestVal, slack1, slack2, y1, y2, dualVal };
  }, [b1, b2, c1, c2]);

  // --- Tab 3: KKT ---
  const [x0, setX0] = useState(4.0);
  const [umax, setUmax] = useState(2.0);
  const kkt = useMemo(() => {
    const uStar = Math.min(x0, umax);
    const lamStar = Math.max(0, x0 - umax);
    const gradF = uStar - x0;
    const gVal = uStar - umax;
    return { uStar, lamStar, gradF, gVal, active: x0 > umax };
  }, [x0, umax]);

  // --- Tab 4: Branch and Bound ---
  const [bnbStep, setBnbStep] = useState(3);

  // Build 2D contour grid for Hessian visualization
  const contourCells = useMemo(() => {
    const cells: { x: number; y: number; val: number }[] = [];
    const N = 22;
    for (let iy = 0; iy < N; iy++) {
      for (let ix = 0; ix < N; ix++) {
        const xv = -2 + (4 * ix) / (N - 1);
        const yv = 2 - (4 * iy) / (N - 1);
        const val = 0.5 * (ha * xv * xv + 2 * hb * xv * yv + hc * yv * yv);
        cells.push({ x: ix, y: iy, val });
      }
    }
    return cells;
  }, [ha, hb, hc]);

  const colorForVal = (v: number) => {
    if (v >= 0) {
      const t = Math.min(1, v / 18);
      const r = Math.round(238 - t * 180);
      const g = Math.round(244 - t * 150);
      const b = Math.round(255 - t * 20);
      return `rgb(${r},${g},${b})`;
    } else {
      const t = Math.min(1, Math.abs(v) / 14);
      const r = Math.round(255 - t * 30);
      const g = Math.round(235 - t * 175);
      const b = Math.round(235 - t * 165);
      return `rgb(${r},${g},${b})`;
    }
  };

  return (
    <div className="space-y-5">
      <NotationAccordion notebookFile="00_fondements_ro.ipynb" items={NOTATIONS_00} />

      <SubTabBar
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'convex', label: '1. Convexité & Hessienne', formulaHint: 'H_f(x) \\succeq 0 \\iff \\lambda_k \\ge 0' },
          { id: 'duality', label: '2. Polyèdre LP & Dualité Forte', formulaHint: 'c^\\top x^* = b^\\top y^*' },
          { id: 'kkt', label: '3. Conditions KKT', formulaHint: '\\nabla f + \\lambda\\nabla g = 0' },
          { id: 'bnb', label: '4. Arbre Branch-and-Bound', formulaHint: 'z_{\\mathrm{LB}} \\le z^* \\le z_{\\mathrm{UB}}' },
        ]}
      />

      {/* ==================== TAB 1 : CONVEXITY ==================== */}
      {tab === 'convex' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Paramètres de la forme quadratique <TeX tex="f(x,y) = \tfrac{1}{2}(ax^2 + 2bxy + cy^2)" />
                </h3>
              </div>

              <SliderControl
                label={<>Courbure <TeX tex="a = \partial_{xx} f" /></>}
                value={ha} min={-4} max={8} step={0.5} displayValue={ha.toFixed(1)}
                onChange={setHa}
              />
              <SliderControl
                label={<>Couplage <TeX tex="b = \partial_{xy} f" /></>}
                value={hb} min={-6} max={6} step={0.5} displayValue={hb.toFixed(1)}
                onChange={setHb}
              />
              <SliderControl
                label={<>Courbure <TeX tex="c = \partial_{yy} f" /></>}
                value={hc} min={-4} max={8} step={0.5} displayValue={hc.toFixed(1)}
                onChange={setHc}
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => { setHa(4); setHb(2); setHc(6); }}
                  className="flex-1 text-xs font-semibold py-1.5 px-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                >
                  Bol convexe (4, 2, 6)
                </button>
                <button
                  type="button"
                  onClick={() => { setHa(4); setHb(6); setHc(2); }}
                  className="flex-1 text-xs font-semibold py-1.5 px-2.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 cursor-pointer"
                >
                  Point-selle (4, 6, 2)
                </button>
              </div>

              {/* Verdict badge */}
              <div
                className={`rounded-xl p-3 border flex items-center gap-2.5 ${
                  hessStats.isConvex
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {hessStats.isConvex ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <div className="text-xs leading-snug">
                  <div className="font-bold">
                    {hessStats.isStrict
                      ? 'STRICTEMENT CONVEXE (H ≻ 0) : minimum global unique !'
                      : hessStats.isConvex
                      ? 'CONVEXE (H ⪰ 0) : tout minimum local est global.'
                      : 'NON CONVEXE (point-selle ou concave) : λ₁ < 0 !'}
                  </div>
                  <div className="mt-0.5 opacity-80">
                    Valeurs propres : <TeX tex={`\\lambda_1 = ${hessStats.l1.toFixed(2)},\\; \\lambda_2 = ${hessStats.l2.toFixed(2)}`} />
                  </div>
                </div>
              </div>
            </div>

            <FormulaCard
              title="Théorème Fondamental de la Convexité"
              badge="Théorème 1"
              accent={hessStats.isConvex ? 'emerald' : 'rose'}
              tex={String.raw`f\big(\theta x + (1-\theta)y\big) \;\le\; \theta f(x) + (1-\theta) f(y) \quad \forall \theta \in [0,1]`}
              liveTex={String.raw`H = \begin{pmatrix} ${ha.toFixed(1)} & ${hb.toFixed(1)} \\ ${hb.toFixed(1)} & ${hc.toFixed(1)} \end{pmatrix}, \quad \det(H) = ${hessStats.det.toFixed(2)}, \quad \lambda_1 = ${hessStats.l1.toFixed(2)},\; \lambda_2 = ${hessStats.l2.toFixed(2)}`}
              proofSteps={[
                String.raw`\text{Supposons } x^* \text{ minimum local mais } \exists y \in \mathcal{F} \text{ tel que } f(y) < f(x^*).`,
                String.raw`\text{Par convexité de } \mathcal{F}, \; x_\theta = (1-\theta)x^* + \theta y \in \mathcal{F} \text{ pour tout } \theta \in ]0,1].`,
                String.raw`\text{Par convexité de } f : \; f(x_\theta) \le (1-\theta)f(x^*) + \theta f(y) = f(x^*) - \theta\underbrace{(f(x^*)-f(y))}_{> 0} < f(x^*).`,
                String.raw`\text{Contradiction pour } \theta \to 0^+ \text{ (dans le voisinage de } x^* \text{) } \Longrightarrow x^* \text{ est GLOBAL. } \blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Carte thermique 2D & Courbes de niveau de <TeX tex="f(x,y)" />
                </h3>
                <p className="text-xs text-slate-500">
                  Bleu = valeurs positives (bol ascendant) · Rouge = vallées négatives (fuite vers −∞ sur un point-selle)
                </p>
              </div>
              <span className="text-xs font-mono-code px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                (x, y) ∈ [-2, 2]²
              </span>
            </div>

            <div className="flex-1 flex items-center justify-center">
              <svg viewBox="0 0 360 320" className="w-full max-w-[440px] h-auto">
                <g transform="translate(36, 16)">
                  {contourCells.map((c, idx) => (
                    <rect
                      key={idx}
                      x={(c.x / 22) * 264}
                      y={(c.y / 22) * 264}
                      width={264 / 22 + 0.6}
                      height={264 / 22 + 0.6}
                      fill={colorForVal(c.val)}
                    />
                  ))}
                  {/* Axes */}
                  <line x1={0} y1={132} x2={264} y2={132} stroke="#0f172a" strokeOpacity={0.35} strokeDasharray="4 3" />
                  <line x1={132} y1={0} x2={132} y2={264} stroke="#0f172a" strokeOpacity={0.35} strokeDasharray="4 3" />

                  {/* Principal eigenvector directions */}
                  {(() => {
                    const ang = 0.5 * Math.atan2(2 * hb, ha - hc);
                    const len = 95;
                    const dx1 = Math.cos(ang) * len;
                    const dy1 = -Math.sin(ang) * len;
                    const dx2 = -Math.sin(ang) * len;
                    const dy2 = -Math.cos(ang) * len;
                    return (
                      <>
                        <line x1={132 - dx1} y1={132 - dy1} x2={132 + dx1} y2={132 + dy1} stroke="#059669" strokeWidth={2.2} />
                        <line x1={132 - dx2} y1={132 - dy2} x2={132 + dx2} y2={132 + dy2} stroke="#e11d48" strokeWidth={2.2} strokeDasharray="5 3" />
                      </>
                    );
                  })()}

                  {/* Origin dot */}
                  <circle cx={132} cy={132} r={5.5} fill={hessStats.isConvex ? '#059669' : '#e11d48'} stroke="#fff" strokeWidth={2} />
                  <rect x={0} y={0} width={264} height={264} fill="none" stroke="#94a3b8" strokeWidth={1.2} />
                  <text x={256} y={126} fontSize="11" fill="#0f172a" textAnchor="end" fontWeight="bold">x</text>
                  <text x={138} y={13} fontSize="11" fill="#0f172a" fontWeight="bold">y</text>
                </g>
                <text x={168} y={304} textAnchor="middle" fontSize="11" fill="#475569">
                  Axes propres orthogonaux de H (directions de courbure principale λ₁ et λ₂)
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2 : LP & STRONG DUALITY ==================== */}
      {tab === 'duality' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <h3 className="text-sm font-bold text-slate-900">Capacités machines & Profits unitaires</h3>
              <SliderControl label={<>Capacité Machine 1 (<TeX tex="b_1" />)</>} value={b1} min={2} max={10} step={0.5} displayValue={`${b1.toFixed(1)} h`} onChange={setB1} />
              <SliderControl label={<>Capacité Machine 2 (<TeX tex="b_2" />)</>} value={b2} min={2} max={10} step={0.5} displayValue={`${b2.toFixed(1)} h`} onChange={setB2} />
              <div className="grid grid-cols-2 gap-3 pt-1">
                <SliderControl label={<>Profit <TeX tex="c_1" /></>} value={c1} min={1} max={6} step={0.5} displayValue={`${c1.toFixed(1)} €`} onChange={setC1} colorClass="text-emerald-700" />
                <SliderControl label={<>Profit <TeX tex="c_2" /></>} value={c2} min={1} max={6} step={0.5} displayValue={`${c2.toFixed(1)} €`} onChange={setC2} colorClass="text-emerald-700" />
              </div>
            </div>

            <FormulaCard
              title="Dualité Forte & Écarts Complémentaires"
              badge="Théorème 2"
              accent="indigo"
              tex={String.raw`\max\{c^\top x : Ax \le b, x \ge 0\} \;=\; \min\{b^\top y : A^\top y \ge c, y \ge 0\}`}
              liveTex={String.raw`\begin{aligned}
x^* &= (${lpRes.best[0].toFixed(2)},\; ${lpRes.best[1].toFixed(2)}) \implies c^\top x^* = ${lpRes.bestVal.toFixed(2)}\,\text{€} \\
y^* &= (${lpRes.y1.toFixed(2)},\; ${lpRes.y2.toFixed(2)}) \implies b^\top y^* = ${lpRes.dualVal.toFixed(2)}\,\text{€} \\
y_1^* s_1 &= ${lpRes.y1.toFixed(2)}\cdot ${Math.max(0, lpRes.slack1).toFixed(2)} = ${(lpRes.y1 * Math.max(0, lpRes.slack1)).toFixed(2)}, \quad y_2^* s_2 = ${lpRes.y2.toFixed(2)}\cdot ${Math.max(0, lpRes.slack2).toFixed(2)} = ${(lpRes.y2 * Math.max(0, lpRes.slack2)).toFixed(2)}
\end{aligned}`}
              proofSteps={[
                String.raw`\text{Dualité faible : } \forall x \text{ primal admissible, } \forall y \ge 0 \text{ dual admissible, } c^\top x \le (A^\top y)^\top x = y^\top Ax \le y^\top b.`,
                String.raw`\text{Écart de dualité : } b^\top y - c^\top x = \underbrace{y^\top(b - Ax)}_{\ge 0} + \underbrace{(A^\top y - c)^\top x}_{\ge 0} \ge 0.`,
                String.raw`\text{À l'optimum (Dualité Forte) : } b^\top y^* - c^\top x^* = 0 \iff y_i^*(b_i - (Ax^*)_i) = 0 \;(\forall i) \text{ et } x_j^*((A^\top y^*)_j - c_j) = 0 \;(\forall j). \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900">
                Polyèdre admissible <TeX tex="\{x_1 + x_2 \le b_1,\; 2x_1 + x_2 \le b_2,\; x \ge 0\}" />
              </h3>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                Optimum : {lpRes.bestVal.toFixed(2)} €
              </span>
            </div>

            {(() => {
              const W = 440, H = 310, pad = 42, maxV = 10.0;
              const sx = (x: number) => pad + (x / maxV) * (W - pad - 20);
              const sy = (y: number) => H - pad - (y / maxV) * (H - pad - 20);
              const polyPts = lpRes.uniq.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');
              // Isoprofit line c1*x1 + c2*x2 = bestVal
              const xInt = c1 > 0 ? lpRes.bestVal / c1 : 99;
              const yInt = c2 > 0 ? lpRes.bestVal / c2 : 99;
              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  {/* Grid */}
                  {[0, 2, 4, 6, 8, 10].map((g) => (
                    <g key={g}>
                      <line x1={sx(g)} y1={sy(0)} x2={sx(g)} y2={sy(maxV)} stroke="#e2e8f0" />
                      <line x1={sx(0)} y1={sy(g)} x2={sx(maxV)} y2={sy(g)} stroke="#e2e8f0" />
                      <text x={sx(g)} y={H - 22} fontSize="10" fill="#64748b" textAnchor="middle">{g}</text>
                      <text x={pad - 10} y={sy(g) + 3} fontSize="10" fill="#64748b" textAnchor="end">{g}</text>
                    </g>
                  ))}
                  {/* Feasible polygon */}
                  <polygon points={polyPts} fill="#6366f1" fillOpacity={0.16} stroke="#4f46e5" strokeWidth={2.2} />
                  {/* Constraint 1: x1 + x2 = b1 */}
                  <line x1={sx(0)} y1={sy(b1)} x2={sx(b1)} y2={sy(0)} stroke="#0284c7" strokeWidth={2} />
                  {/* Constraint 2: 2x1 + x2 = b2 */}
                  <line x1={sx(0)} y1={sy(b2)} x2={sx(b2 / 2)} y2={sy(0)} stroke="#f59e0b" strokeWidth={2} />
                  {/* Isoprofit line */}
                  <line
                    x1={sx(Math.min(maxV, xInt))}
                    y1={sy(Math.max(0, (lpRes.bestVal - c1 * Math.min(maxV, xInt)) / c2))}
                    x2={sx(Math.max(0, (lpRes.bestVal - c2 * Math.min(maxV, yInt)) / c1))}
                    y2={sy(Math.min(maxV, yInt))}
                    stroke="#059669"
                    strokeWidth={2.4}
                    strokeDasharray="6 4"
                  />
                  {/* Vertices */}
                  {lpRes.uniq.map(([vx, vy], i) => (
                    <circle key={i} cx={sx(vx)} cy={sy(vy)} r={4} fill="#4f46e5" />
                  ))}
                  {/* Optimal vertex */}
                  <circle cx={sx(lpRes.best[0])} cy={sy(lpRes.best[1])} r={7.5} fill="#059669" stroke="#fff" strokeWidth={2.2} />
                  <text
                    x={sx(lpRes.best[0]) + 10}
                    y={sy(lpRes.best[1]) - 8}
                    fontSize="11.5"
                    fontWeight="bold"
                    fill="#065f46"
                  >
                    x* = ({lpRes.best[0].toFixed(1)}, {lpRes.best[1].toFixed(1)})
                  </text>
                  <text x={W - 14} y={H - 22} fontSize="11" fontWeight="bold" fill="#0f172a">x₁</text>
                  <text x={pad - 14} y={18} fontSize="11" fontWeight="bold" fill="#0f172a">x₂</text>
                </svg>
              );
            })()}

            <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2">
                <div className="text-[10px] font-bold uppercase text-sky-700">Machine 1 (bleue)</div>
                <div className="font-mono-code font-bold text-slate-900 mt-0.5">y₁* = {lpRes.y1.toFixed(2)} €/h</div>
                <div className="text-[11px] text-slate-600">Marge s₁ = {Math.max(0, lpRes.slack1).toFixed(2)} h</div>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                <div className="text-[10px] font-bold uppercase text-amber-700">Machine 2 (ambre)</div>
                <div className="font-mono-code font-bold text-slate-900 mt-0.5">y₂* = {lpRes.y2.toFixed(2)} €/h</div>
                <div className="text-[11px] text-slate-600">Marge s₂ = {Math.max(0, lpRes.slack2).toFixed(2)} h</div>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Saut de dualité</div>
                <div className="font-mono-code font-bold text-emerald-900 mt-0.5">
                  |cᵀx* − bᵀy*| = {Math.abs(lpRes.bestVal - lpRes.dualVal).toFixed(3)}
                </div>
                <div className="text-[11px] text-emerald-700">Dualité Forte exacte</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3 : KKT ==================== */}
      {tab === 'kkt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Optimisation sous contrainte : <TeX tex="\min_{u \le U_{\max}} \tfrac{1}{2}(u - x_0)^2" />
              </h3>
              <SliderControl label={<>Cible non contrainte <TeX tex="x_0" /></>} value={x0} min={0.5} max={5.5} step={0.25} displayValue={x0.toFixed(2)} onChange={setX0} />
              <SliderControl label={<>Plafond légal <TeX tex="U_{\max}" /></>} value={umax} min={0.5} max={5.5} step={0.25} displayValue={umax.toFixed(2)} onChange={setUmax} colorClass="text-rose-700" />
            </div>

            <FormulaCard
              title="Les 4 Conditions de Karush–Kuhn–Tucker (KKT)"
              badge="Théorème 3"
              accent={kkt.active ? 'amber' : 'emerald'}
              tex={String.raw`\begin{aligned}
\text{(1) Stationnarité : } & \nabla f(u^*) + \lambda^* \nabla g(u^*) = 0 \\
\text{(2) Faisabilité primale : } & g(u^*) = u^* - U_{\max} \le 0 \\
\text{(3) Faisabilité duale : } & \lambda^* \ge 0 \\
\text{(4) Complémentarité : } & \lambda^*\, g(u^*) = 0
\end{aligned}`}
              liveTex={String.raw`u^* = ${kkt.uStar.toFixed(2)}, \quad \lambda^* = ${kkt.lamStar.toFixed(2)} \implies (${kkt.gradF.toFixed(2)}) + (${kkt.lamStar.toFixed(2)})(1) = 0, \quad \lambda^* g(u^*) = 0`}
              proofSteps={[
                String.raw`\text{Pour tout } u \text{ admissible } (g(u) \le 0) \text{ et } \lambda^* \ge 0 : \; f(u) \ge f(u) + \lambda^* g(u) = \mathcal{L}(u, \lambda^*).`,
                String.raw`\text{Comme } \mathcal{L}(\cdot, \lambda^*) \text{ est convexe et } \nabla_u \mathcal{L}(u^*, \lambda^*) = 0, \; \mathcal{L}(u, \lambda^*) \ge \mathcal{L}(u^*, \lambda^*).`,
                String.raw`\text{Par complémentarité } \lambda^* g(u^*) = 0, \text{ donc } \mathcal{L}(u^*, \lambda^*) = f(u^*) \implies f(u) \ge f(u^*). \;\blacksquare`,
              ]}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Interprétation géométrique : équilibre entre force de descente <TeX tex="-\nabla f(u^*)" /> et mur <TeX tex="g(u) \le 0" />
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {kkt.active
                ? `Contrainte ACTIVE (x₀ > U_max) : le multiplicateur λ* = ${kkt.lamStar.toFixed(2)} > 0 pousse exactement contre la pente !`
                : `Contrainte INACTIVE (x₀ ≤ U_max) : le sommet libre x₀ est dans la zone verte, donc λ* = 0.`}
            </p>
            {(() => {
              const W = 440, H = 280, pad = 40;
              const sx = (u: number) => pad + (u / 6) * (W - pad - 20);
              const sy = (y: number) => H - pad - (y / 10) * (H - pad - 24);
              const pts: string[] = [];
              for (let i = 0; i <= 120; i++) {
                const u = (i / 120) * 6;
                const y = 0.5 * (u - x0) ** 2;
                if (y <= 10.5) pts.push(`${sx(u)},${sy(y)}`);
              }
              const yOpt = 0.5 * (kkt.uStar - x0) ** 2;
              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  {/* Feasible region */}
                  <rect x={sx(0)} y={20} width={sx(umax) - sx(0)} height={sy(0) - 20} fill="#10b981" fillOpacity={0.1} />
                  {/* Forbidden region */}
                  <rect x={sx(umax)} y={20} width={sx(6) - sx(umax)} height={sy(0) - 20} fill="#f43f5e" fillOpacity={0.08} />
                  {/* Axes */}
                  <line x1={sx(0)} y1={sy(0)} x2={sx(6)} y2={sy(0)} stroke="#475569" strokeWidth={1.2} />
                  <line x1={sx(0)} y1={20} x2={sx(0)} y2={sy(0)} stroke="#475569" strokeWidth={1.2} />
                  {/* Barrier */}
                  <line x1={sx(umax)} y1={20} x2={sx(umax)} y2={sy(0)} stroke="#e11d48" strokeWidth={2.5} strokeDasharray="6 4" />
                  <text x={sx(umax) + 6} y={36} fontSize="11" fontWeight="bold" fill="#be123c">u = U_max ({umax.toFixed(1)})</text>
                  {/* Parabola */}
                  <polyline points={pts.join(' ')} fill="none" stroke="#4f46e5" strokeWidth={2.8} />
                  {/* Unconstrained min */}
                  <circle cx={sx(x0)} cy={sy(0)} r={5} fill="#94a3b8" stroke="#fff" strokeWidth={1.5} />
                  <text x={sx(x0)} y={sy(0) + 16} fontSize="10.5" fill="#475569" textAnchor="middle">x₀={x0.toFixed(1)}</text>
                  {/* KKT optimum */}
                  <circle cx={sx(kkt.uStar)} cy={sy(yOpt)} r={7.5} fill="#059669" stroke="#fff" strokeWidth={2.2} />
                  <text x={sx(kkt.uStar) - 10} y={sy(yOpt) - 12} fontSize="11.5" fontWeight="bold" fill="#065f46" textAnchor="end">
                    u* = {kkt.uStar.toFixed(2)} (λ* = {kkt.lamStar.toFixed(2)})
                  </text>
                </svg>
              );
            })()}
          </div>
        </div>
      )}

      {/* ==================== TAB 4 : BRANCH AND BOUND ==================== */}
      {tab === 'bnb' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-indigo-600" />
                  Simulation pas-à-pas Branch-and-Bound
                </h3>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBnbStep((s) => (s >= 3 ? 0 : s + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                  >
                    <Play className="w-3 h-3" /> Étape {bnbStep < 3 ? bnbStep + 1 : 0}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBnbStep(0)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {[
                  {
                    step: 0,
                    title: 'Nœud 0 (Racine LP)',
                    desc: 'Relaxation continue : x_LP = (10.00, 0.05), z_UB = 10.25. Comme x₂ = 0.05 est fractionnaire, on branche : x₂ ≤ 0 vs x₂ ≥ 1.',
                  },
                  {
                    step: 1,
                    title: 'Nœud 1 (Branche x₂ ≤ 0)',
                    desc: 'Solution x = (10, 0) ENTIÈRE ! Nouvel incumbent z_LB = 10.00 → Élagage par intégralité (Règle 3).',
                  },
                  {
                    step: 2,
                    title: 'Nœud 2 (Branche x₂ ≥ 1)',
                    desc: 'Relaxation LP donne x = (0.50, 1.00), z_UB = 5.50 ≤ z_LB (10.00) → Élagage par borne dominée (Règle 2) !',
                  },
                  {
                    step: 3,
                    title: 'Certificat d’optimalité globale',
                    desc: 'Plus aucun nœud ouvert : x* = (10, 0), z* = 10 est prouvé OPTIMUM GLOBAL (gap = 0,00 %).',
                  },
                ].map((s) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setBnbStep(s.step)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                      bnbStep === s.step
                        ? 'bg-indigo-50 border-indigo-400 shadow-sm'
                        : bnbStep > s.step
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="font-bold text-slate-900">{s.title}</div>
                    <div className="text-slate-600 mt-0.5 leading-snug">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <FormulaCard
              title="Modèle MILP & Règles d'Élagage"
              badge="MILP"
              accent="violet"
              tex={String.raw`\max_{x \in \mathbb{Z}_+^2}\; x_1 + 5 x_2 \quad \text{s.c.}\quad x_1 + 10 x_2 \le 10.5,\;\; x_1 \le 10`}
              liveTex={String.raw`\text{Relaxation LP : } z_{\mathrm{LP}} = 10.25 \;\;>\;\; z_{\mathrm{IP}}^* = 10 \qquad (\text{écart d'intégralité } = 2.5\%)`}
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Arbre de Branch-and-Bound en direct</h3>
            <svg viewBox="0 0 460 280" className="w-full h-auto">
              {/* Edges */}
              {bnbStep >= 1 && (
                <>
                  <line x1={230} y1={72} x2={125} y2={162} stroke="#4f46e5" strokeWidth={2.2} />
                  <rect x={135} y={102} width={54} height={20} rx={6} fill="#eef2ff" stroke="#818cf8" />
                  <text x={162} y={116} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3730a3">x₂ ≤ 0</text>
                </>
              )}
              {bnbStep >= 2 && (
                <>
                  <line x1={230} y1={72} x2={335} y2={162} stroke="#e11d48" strokeWidth={2.2} strokeDasharray="5 3" />
                  <rect x={270} y={102} width={54} height={20} rx={6} fill="#fff1f2" stroke="#fda4af" />
                  <text x={297} y={116} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9f1239">x₂ ≥ 1</text>
                </>
              )}

              {/* Node 0 */}
              <rect x={140} y={18} width={180} height={56} rx={12} fill="#eff6ff" stroke="#2563eb" strokeWidth={2.2} />
              <text x={230} y={38} textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e3a8a">Nœud 0 · Racine LP</text>
              <text x={230} y={55} textAnchor="middle" fontSize="10.5" fill="#1e40af">x = (10.00, 0.05) | z_UB = 10.25</text>

              {/* Node 1 */}
              {bnbStep >= 1 && (
                <g>
                  <rect x={25} y={162} width={196} height={66} rx={12} fill="#ecfdf5" stroke="#059669" strokeWidth={2.4} />
                  <text x={123} y={182} textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#065f46">Nœud 1 · ENTIER ✓</text>
                  <text x={123} y={199} textAnchor="middle" fontSize="10.5" fill="#047857">x* = (10, 0) | z_LB = 10.00</text>
                  <text x={123} y={216} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#059669">Élagué (Règle 3 : Intégralité)</text>
                </g>
              )}

              {/* Node 2 */}
              {bnbStep >= 2 && (
                <g>
                  <rect x={240} y={162} width={196} height={66} rx={12} fill="#fff1f2" stroke="#e11d48" strokeWidth={2.2} />
                  <text x={338} y={182} textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#9f1239">Nœud 2 · ÉLAGUÉ ✕</text>
                  <text x={338} y={199} textAnchor="middle" fontSize="10.5" fill="#be123c">x = (0.50, 1.00) | z_UB = 5.50</text>
                  <text x={338} y={216} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#e11d48">5.50 ≤ 10.00 (Règle 2 : Borne)</text>
                </g>
              )}

              {bnbStep >= 3 && (
                <g>
                  <rect x={95} y={244} width={270} height={28} rx={10} fill="#0f172a" />
                  <text x={230} y={262} textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#ffffff">
                    Optimum global certifié : x* = (10, 0), z* = 10
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
