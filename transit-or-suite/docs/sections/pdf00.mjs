import { D, I, wrapDoc } from './shared.mjs';

export const pdf00 = wrapDoc(
  'TransitOR Suite · Rigorous Mathematical & Architecture Reference',
  '#10b981',
  'RIGOROUS MASTER REFERENCE · 5 PUBLIC TRANSIT WORKSTREAMS',
  'A complete, self-contained mathematical foundation for Operations Research in public transport: exact definitions of convexity, LP Weak & Strong Duality, KKT optimality conditions, Branch-and-Bound convergence, and a unified mathematical taxonomy across DS #1 through DS #6.',
  ['Convexity & Hessian Criteria', 'LP Weak & Strong Duality', 'KKT Optimality Conditions', 'Branch-and-Bound Proof', '5-Workstream Taxonomy', 'Industrial Pitfalls'],
  `
  <h2><span class="num-tag">00</span> Mathematical Foundations: The Four Pillars of Optimization Theory</h2>
  <p>
    Every optimization problem in this suite has the canonical form:
  </p>
  ${D('\\min_{x \\in \\mathbb{R}^n}\\; f(x) \\qquad \\text{subject to}\\quad g_i(x) \\le 0 \\;\\; (i=1,\\dots,m), \\qquad h_j(x) = 0 \\;\\; (j=1,\\dots,p), \\qquad x_k \\in \\mathbb{Z} \\;\\; (k \\in \\mathcal{I}_{\\text{int}}).')}
  <p>
    Let ${I('\\mathcal{F}')} denote the <strong>feasible set</strong> (all vectors ${I('x')} satisfying every constraint). Four exact theorems govern whether a problem can be solved in milliseconds or requires combinatorial tree search:
  </p>

  <h3>Pillar 1 — Convex Sets, Convex Functions &amp; Global Optimality</h3>
  <p>
    A set ${I('\\mathcal{F} \\subseteq \\mathbb{R}^n')} is <strong>convex</strong> if for every ${I('x, y \\in \\mathcal{F}')} and every ${I('\\theta \\in [0, 1]')}, the line segment stays inside: ${I('\\theta x + (1-\\theta) y \\in \\mathcal{F}')}.
    A function ${I('f: \\mathcal{F} \\to \\mathbb{R}')} is <strong>convex</strong> if ${I('f(\\theta x + (1-\\theta)y) \\le \\theta f(x) + (1-\\theta)f(y)')}. For twice-differentiable ${I('f')}, there are two equivalent, testable characterizations:
  </p>
  ${D('\\text{(First-order)}\\quad f(y) \\ge f(x) + \\nabla f(x)^\\top (y - x) \\;\\;\\forall x,y, \\qquad\\quad \\text{(Second-order)}\\quad \\nabla^2 f(x) \\succeq 0 \\;\\; (\\text{Hessian PSD}).')}
  <div class="box box-sky">
    <div class="box-title">Theorem (Every Local Optimum of a Convex Problem Is Global — Proof in 3 Lines)</div>
    Suppose ${I('x^* \\in \\mathcal{F}')} is a local minimum of convex ${I('f')} on convex ${I('\\mathcal{F}')}, and suppose for contradiction there exists ${I('y \\in \\mathcal{F}')} with ${I('f(y) < f(x^*)')}.
    For any arbitrarily small ${I('\\theta \\in (0, 1)')}, the point ${I('z_\\theta = (1-\\theta)x^* + \\theta y')} lies in ${I('\\mathcal{F}')} (by convexity of ${I('\\mathcal{F}')}) and arbitrarily close to ${I('x^*')}.
    Yet by convexity of ${I('f')}, ${I('f(z_\\theta) \\le (1-\\theta)f(x^*) + \\theta f(y) < f(x^*)')} — contradicting that ${I('x^*')} is a local minimum! <strong>Q.E.D.</strong>
  </div>

  <h3>Pillar 2 — LP Weak &amp; Strong Duality (Where Shadow Prices Come From)</h3>
  <p>
    Consider a standard Primal LP ${I('(P):\\; \\min\\{c^\\top x : Ax \\ge b,\\; x \\ge 0\\}')}. Multiply the constraints ${I('Ax \\ge b')} by any non-negative vector ${I('\\pi \\ge 0')} (<strong>dual multipliers / shadow prices</strong>) satisfying ${I('A^\\top \\pi \\le c')}. Then for <em>every</em> primal-feasible ${I('x \\ge 0')}:
  </p>
  ${D('\\pi^\\top b \\;\\le\\; \\pi^\\top (A x) \\;=\\; (A^\\top \\pi)^\\top x \\;\\le\\; c^\\top x.')}
  <p>
    That single two-step chain of inequalities is the complete proof of <strong>Weak Duality</strong>: <em>every</em> dual feasible ${I('\\pi')} yields a valid lower bound ${I('\\pi^\\top b')} on the primal optimum!
    Maximizing this lower bound gives the <strong>Dual LP</strong> ${I('(D):\\; \\max\\{b^\\top \\pi : A^\\top \\pi \\le c,\\; \\pi \\ge 0\\}')}.
    By the <strong>Strong Duality Theorem</strong> (proved via Farkas&rsquo; Lemma / Separating Hyperplane), if ${I('(P)')} has a finite optimum ${I('x^*')}, then ${I('(D)')} has an optimum ${I('\\pi^*')} with <strong>zero duality gap</strong>: ${I('c^\\top x^* = b^\\top \\pi^*')}, and by <strong>Complementary Slackness</strong>, ${I('\\pi_i^*(a_i^\\top x^* - b_i) = 0')} and ${I('x_j^*(c_j - A_j^\\top \\pi^*) = 0')}.
    This exact duality drives Column Generation (DS #1), Benders Cuts (DS #4), and Hungarian Potentials (DS #5)!
  </p>

  <div class="page-break"></div>
  <h3>Pillar 3 — Karush–Kuhn–Tucker (KKT) Optimality Conditions (Nonlinear Convex Programs)</h3>
  <p>
    For smooth convex minimization ${I('\\min f(x)')} s.t. ${I('g_i(x) \\le 0')} (convex) and ${I('h_j(x) = 0')} (affine), form the Lagrangian
    ${I('\\mathcal{L}(x, \\lambda, \\nu) = f(x) + \\sum_i \\lambda_i g_i(x) + \\sum_j \\nu_j h_j(x)')}. Under Slater&rsquo;s qualification (existence of a strictly feasible point), ${I('(x^*, \\lambda^*, \\nu^*)')} is globally optimal <strong>if and only if</strong> all four KKT conditions hold:
  </p>
  ${D('\\begin{aligned} \\text{(1) Stationarity: } & \\nabla f(x^*) + \\sum_{i=1}^m \\lambda_i^* \\nabla g_i(x^*) + \\sum_{j=1}^p \\nu_j^* \\nabla h_j(x^*) = 0 \\\\ \\text{(2) Primal feasibility: } & g_i(x^*) \\le 0 \\;(\\forall i), \\qquad h_j(x^*) = 0 \\;(\\forall j) \\\\ \\text{(3) Dual feasibility: } & \\lambda_i^* \\ge 0 \\;(\\forall i) \\\\ \\text{(4) Complementary slackness: } & \\lambda_i^*\\, g_i(x^*) = 0 \\;(\\forall i). \\end{aligned}')}

  <h3>Pillar 4 — Integer Non-Convexity, LP Relaxations &amp; Branch-and-Bound Convergence</h3>
  <p>
    Imposing ${I('x_k \\in \\{0, 1\\}')} destroys convexity of ${I('\\mathcal{F}')} because ${I('0.5(0) + 0.5(1) = 0.5 \\notin \\{0, 1\\}')}.
    Let ${I('\\mathcal{F}_{\\text{LP}}')} be the continuous relaxation (${I('0 \\le x_k \\le 1')}) and ${I('\\operatorname{conv}(\\mathcal{F})')} be the <strong>integer convex hull</strong> (smallest convex polytope containing all valid integer solutions). Clearly ${I('\\mathcal{F} \\subset \\operatorname{conv}(\\mathcal{F}) \\subseteq \\mathcal{F}_{\\text{LP}}')}.
    Because minimizing over a larger set can only produce an equal or smaller value, ${I('z_{\\text{LP}} \\le z_{\\text{MIP}}^*')}.
    <strong>Branch-and-Bound</strong> partitions ${I('\\mathcal{F}_{\\text{LP}}')} into disjoint sub-polytopes ${I('\\mathcal{F}_1 \\cup \\dots \\cup \\mathcal{F}_L')} by adding ${I('x_k \\le \\lfloor x_k^* \\rfloor')} and ${I('x_k \\ge \\lceil x_k^* \\rceil')} whenever ${I('x_k^* \\notin \\mathbb{Z}')}.
    At any step, the <strong>global dual bound</strong> is ${I('LB = \\min_{\\ell \\in \\text{Open}} z_{\\text{LP}}(\\mathcal{F}_\\ell)')}, the <strong>incumbent</strong> is the best integer solution ${I('UB')} found so far, and any node with ${I('z_{\\text{LP}}(\\mathcal{F}_\\ell) \\ge UB')} is <strong>fathomed (pruned)</strong> without losing the global optimum. When ${I('(UB - LB)/|UB| \\le \\varepsilon')}, global optimality is mathematically certified!
  </p>

  <h2><span class="num-tag">01</span> How the Five Workstreams Fit Together in One Transit System</h2>
  <div class="fig">
    <svg viewBox="0 0 650 154" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="12" width="192" height="58" rx="8" fill="#f5f3ff" stroke="#a855f7" stroke-width="1.5"/>
      <text x="110" y="30" text-anchor="middle" fill="#6b21a8" font-size="9" font-weight="700">DS #6 · ML Absence Forecast</text>
      <text x="110" y="44" text-anchor="middle" fill="#334155" font-size="8">Conformal Quantiles + Newsvendor</text>
      <text x="110" y="58" text-anchor="middle" fill="#7e22ce" font-size="7.5" font-family="Consolas">Horizon: 1–14 days · Feeds DS #1</text>

      <line x1="206" y1="41" x2="232" y2="41" stroke="#7e22ce" stroke-width="1.8"/>
      <polygon points="232,41 225,37 225,45" fill="#7e22ce"/>

      <rect x="234" y="12" width="186" height="58" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="327" y="30" text-anchor="middle" fill="#0369a1" font-size="9" font-weight="700">DS #1 · Tram Driver Rostering</text>
      <text x="327" y="44" text-anchor="middle" fill="#334155" font-size="8">ILP / Set Partitioning / CP-SAT</text>
      <text x="327" y="58" text-anchor="middle" fill="#0284c7" font-size="7.5" font-family="Consolas">Horizon: 1–8 weeks · Labour Laws</text>

      <line x1="420" y1="41" x2="446" y2="41" stroke="#0284c7" stroke-width="1.8"/>
      <polygon points="446,41 439,37 439,45" fill="#0284c7"/>

      <rect x="448" y="12" width="188" height="58" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>
      <text x="542" y="30" text-anchor="middle" fill="#b45309" font-size="9" font-weight="700">DS #4 · Climate-Robust Plan</text>
      <text x="542" y="44" text-anchor="middle" fill="#334155" font-size="8">Two-Stage Stochastic / CVaR</text>
      <text x="542" y="58" text-anchor="middle" fill="#b45309" font-size="7.5" font-family="Consolas">Horizon: Seasonal / 48h Alert</text>

      <line x1="327" y1="70" x2="327" y2="88" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 2"/>
      <line x1="542" y1="70" x2="542" y2="88" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 2"/>

      <rect x="85" y="90" width="235" height="54" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>
      <text x="202" y="108" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">Lead + DS #2–3 · Bus/Rail Regulation</text>
      <text x="202" y="122" text-anchor="middle" fill="#334155" font-size="8">Rolling-Horizon MIQP + Heuristics (Hold / Short-Turn)</text>
      <text x="202" y="135" text-anchor="middle" fill="#047857" font-size="7.5" font-family="Consolas">Real-Time OCC · Solve Budget: &lt; 2 seconds</text>

      <rect x="342" y="90" width="235" height="54" rx="8" fill="#fff1f2" stroke="#e11d48" stroke-width="1.6"/>
      <text x="459" y="108" text-anchor="middle" fill="#be123c" font-size="9" font-weight="700">DS #5 · Incident Staff Dispatch</text>
      <text x="459" y="122" text-anchor="middle" fill="#334155" font-size="8">Assignment / Max-Coverage Location-Allocation MIP</text>
      <text x="459" y="135" text-anchor="middle" fill="#be123c" font-size="7.5" font-family="Consolas">Real-Time Crisis · Solve Budget: &lt; 1 second</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Closed-Loop Transit OR Architecture:</strong> Tactical &amp; predictive models size compliant crews and climate-resilient fleets; real-time OCC controllers absorb disruptions under sub-second latency constraints.</div>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">02</span> Complete Mathematical Taxonomy Across All 5 Workstreams</h2>
  <table>
    <thead>
      <tr>
        <th style="width:14%;">Workstream</th>
        <th style="width:17%;">OR / ML Class</th>
        <th style="width:31%;">Exact Mathematical Core &amp; Theorems</th>
        <th style="width:17%;">Production Solvers</th>
        <th style="width:21%;">Verified Demo Proof</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01 · Tram Rostering</strong><br/>DS #1</td>
        <td>ILP / Set Partitioning / CP</td>
        <td>Direct ILP + Dantzig–Wolfe Column Generation (${I('\\bar{c}_r = c_r - \\pi^\\top a_r - \\mu_i')}), RCSPP Bellman DP, Ryan–Foster branching, CP-SAT DFA</td>
        <td>Gurobi (Branch-and-Price), OR-Tools CP-SAT</td>
        <td><strong>9 → 0</strong> rest clashes; spread <strong>±6d → ±1d</strong>; 100% cov (2 ms)</td>
      </tr>
      <tr>
        <td><strong>02 · Bus/Rail Regulation</strong><br/>Lead + DS #2–3</td>
        <td>Rolling-Horizon MIQP + Heuristics</td>
        <td>Newell–Potts recurrence (${I('1/(1-\\rho)>1')}), Renewal EWT proof, MIQP with tight Big-M short-turns, KKT holding law &amp; stability</td>
        <td>Gurobi / HiGHS warm-start + ALNS / Tabu</td>
        <td><strong>−43%</strong> Excess Wait Time; breaks 31 bunched vehicle pairs</td>
      </tr>
      <tr>
        <td><strong>03 · Weather &amp; Climate</strong><br/>DS #4</td>
        <td>2-Stage Stochastic &amp; Robust CVaR</td>
        <td>Jensen proof, VSS/EVPI, Extensive Form, Benders Optimality &amp; Farkas Feasibility Cuts, Rockafellar–Uryasev CVaR theorem</td>
        <td>Gurobi (Extensive Form / Benders L-Shaped)</td>
        <td>Worst-case flood service jumps <strong>53.4% → 79.6%</strong> (+26.2 pts)</td>
      </tr>
      <tr>
        <td><strong>04 · Incident Dispatch</strong><br/>DS #5</td>
        <td>Assignment / Max-Coverage MIP</td>
        <td>Floyd–Warshall DP induction, Ghouila–Houri TU induction proof, Primal-Dual Hungarian (${I('O(n^3)')}), MCLP fractional gap &amp; B&amp;B</td>
        <td>Gurobi / HiGHS / Hungarian + B&amp;B</td>
        <td>Weighted cov <strong>65% → 100%</strong>; skill match <strong>0% → 100%</strong> (&lt;1 ms)</td>
      </tr>
      <tr>
        <td><strong>05 · Absence Forecast</strong><br/>DS #6</td>
        <td>Quantile ML + Newsvendor OR</td>
        <td>Gross/Net Newsvendor equivalence, Leibniz + Discrete difference proof, Gaussian shortfall, Pinball optimality, Exchangeability Conformal proof, SHAP</td>
        <td>LightGBM / CatBoost + Conformal + Pyomo</td>
        <td>Saves <strong>€8,552 / 14d</strong>; prevents <strong>13.9</strong> cancels; feeds DS #1</td>
      </tr>
    </tbody>
  </table>

  <h2><span class="num-tag">03</span> Complexity Classes &amp; Formulation Strength</h2>
  <p>
    In integer programming, two formulations that define the <em>exact same set of valid integer solutions</em> ${I('\\mathcal{F}')} can differ in solve time by a factor of ${I('10^6')}!
    Formulation A is <strong>strictly stronger (tighter)</strong> than Formulation B if ${I('\\mathcal{F}_{\\text{LP}}^A \\subsetneq \\mathcal{F}_{\\text{LP}}^B')} — meaning its continuous relaxation sits closer to the integer convex hull ${I('\\operatorname{conv}(\\mathcal{F})')}.
    Every technique in this library — tight Big-M bounds, Set Partitioning columns, valid transition cuts ${I('x_{d,L}+x_{d+1,E}\\le 1')}, and exact conic reformulations (${I('s^2\\le h, h^2\\le sz')}) — exists specifically to shrink ${I('\\mathcal{F}_{\\text{LP}}')} toward ${I('\\operatorname{conv}(\\mathcal{F})')}!
  </p>

  <h2><span class="num-tag">04</span> Five Classic Industrial Pitfalls (and Exact Mathematical Remedies)</h2>
  <ol>
    <li><strong>The "INFEASIBLE" Production Crash:</strong> Always embed penalized elastic slack variables ${I('u \\ge 0')} into hard demand/capacity inequalities so feasibility is guaranteed for any input data while exact dual prices diagnose bottlenecks.</li>
    <li><strong>Weak Big-M Constants:</strong> Always compute the tightest provable Big-M per constraint index (e.g., ${I('M_{v,s} = \\text{max possible departure time}')} or ${I('N_j^{\\max} = \\lfloor D_j/L_j \\rfloor')}), or replace Big-M with SOS1 / indicator constraints.</li>
    <li><strong>Optimizing on Nominal Averages (Jensen Bias):</strong> Never substitute ${I('\\mathbb{E}[\\omega]')} into a nonlinear or capacity-capped model; evaluate via an independent ground-truth simulator and optimize stochastic recourse or CVaR.</li>
    <li><strong>Using Symmetric MSE Loss Under Asymmetric Penalties:</strong> Match the ML training loss directly to the economic Newsvendor fractile via Pinball Loss + Split Conformal calibration.</li>
    <li><strong>Ignoring Schedule Stability &amp; Interpretability:</strong> Add ${I('\\ell_1')} perturbation penalties ${I('\\|x - x^{\\text{prev}}\\|_1')} relative to the published timetable and surface SHAP / dual-price diagnostics for human dispatchers.</li>
  </ol>

  <h2><span class="num-tag">05</span> Recommended Self-Study Reading Order</h2>
  <div class="box box-emerald">
    <div class="box-title">Your Complete 7-Monograph Mathematical Library (in <code>docs/</code>)</div>
    <ol style="margin:2px 0 0 0;">
      <li><strong>Foundation:</strong> <code>docs/Optimization_LP_to_MIP_Mathematical_Guide.pdf</code> — LP Simplex, QP KKT, SOCP Cones, Kelley Cuts &amp; MISOCP.</li>
      <li><strong>DS #1:</strong> <code>docs/transit-or/01_Tram_Rostering_Math_Explainer.pdf</code> — ILP, Min-Max Linearization, Dantzig–Wolfe Duality Proof, RCSPP DP, Ryan–Foster Branching &amp; CP-SAT.</li>
      <li><strong>Lead + DS #2–3:</strong> <code>docs/transit-or/02_Realtime_Regulation_Math_Explainer.pdf</code> — Newell–Potts Eigenvalue Proof, Continuous Renewal EWT Proof, Tight Big-M MIQP &amp; KKT Holding Stability.</li>
      <li><strong>DS #4:</strong> <code>docs/transit-or/03_Weather_Robust_Math_Explainer.pdf</code> — Jensen Proof, VSS/EVPI, Benders Optimality &amp; Farkas Feasibility Cuts, Rockafellar–Uryasev CVaR Proof.</li>
      <li><strong>DS #5:</strong> <code>docs/transit-or/04_Incident_Dispatch_Math_Explainer.pdf</code> — Floyd–Warshall Induction, Ghouila–Houri TU Proof, Exact Primal-Dual Hungarian, MCLP Fractional Vertex &amp; B&amp;B.</li>
      <li><strong>DS #6:</strong> <code>docs/transit-or/05_ML_Absence_Forecast_Math_Explainer.pdf</code> — Gross/Net Newsvendor Equivalence, Leibniz &amp; Discrete Proofs, Gaussian Shortfall Proof, Pinball Proof, Conformal Rank Proof &amp; SHAP.</li>
    </ol>
  </div>
  `,
  'Master Mathematical & Architecture Reference'
);
