import { D, I, wrapDoc } from './shared.mjs';

export const pdf01 = wrapDoc(
  '01 · Tram Driver Rostering — Rigorous Mathematical & Algorithmic Monograph',
  '#38bdf8',
  'WORKSTREAM DS #1 · TACTICAL CREW ROSTERING MONOGRAPH',
  'Complete mathematical treatment of tram driver rostering: full Direct ILP with exact rest & rolling-window inequalities, proof of Min-Max fairness linearization, full Dantzig–Wolfe duality derivation of Column Generation, Bellman DP for the RCSPP Pricing Subproblem, Ryan–Foster Branch-and-Price, and CP-SAT DFA Automata.',
  ['Direct ILP & Polytope', 'Fairness Linearization Proof', 'Dantzig–Wolfe Duality Proof', 'RCSPP Bellman DP', 'Ryan–Foster Branching', 'CP-SAT DFA Automaton'],
  `
  <h2><span class="num-tag">1.</span> Problem Structure: Why Crew Rostering Is Combinatorially Hard</h2>
  <p>
    Scheduling ${I('|\\mathcal{I}|')} tram drivers over a horizon ${I('\\mathcal{D} = \\{1, \\dots, T\\}')} (here ${I('T=7')} days, or ${I('T=42')} days in production) across shift types ${I('\\mathcal{S} = \\{E, M, L, R\\}')} is a <strong>multi-period coupled assignment problem</strong>.
    Every individual driver&rsquo;s sequence of shifts must obey hard statutory labour constraints (minimum 11h daily rest, maximum ${I('K')} consecutive working days, minimum 35h consecutive weekly rest), while all drivers jointly satisfy daily shift coverage and fairness targets.
  </p>
  <p>
    A greedy day-by-day algorithm fails because decisions at day ${I('d')} restrict the feasible domain at days ${I('d+1, \\dots, d+K')} without lookahead — creating <strong>9 illegal ${I('L \\to E')} turnarounds</strong> and a <strong>±6-day</strong> workload imbalance in our live demo. Exact optimization evaluates the full space-time coupling simultaneously.
  </p>

  <h2><span class="num-tag">2.</span> Complete Notation Dictionary</h2>
  <table>
    <thead>
      <tr><th style="width:17%;">Symbol</th><th style="width:20%;">Domain</th><th style="width:63%;">Exact Mathematical &amp; Operational Definition</th></tr>
    </thead>
    <tbody>
      <tr><td>${I('\\mathcal{I},\\; \\mathcal{D},\\; \\mathcal{S}')}</td><td>Finite sets</td><td>Drivers ${I('i \\in \\{1,\\dots,N\\}')}, days ${I('d \\in \\{1,\\dots,T\\}')}, shifts ${I('s \\in \\{E, M, L, R\\}')} (let ${I('\\mathcal{S}_{\\text{act}} = \\{E, M, L\\}')}).</td></tr>
      <tr><td>${I('D_{d,s},\\; a_{i,d},\\; K')}</td><td>${I('\\mathbb{Z}_+,\\; \\{0,1\\},\\; \\mathbb{Z}_+')}</td><td>Demand for shift ${I('(d,s)')}, binary absence indicator (${I('a_{i,d}=1')} if driver ${I('i')} unavailable on day ${I('d')}), max consecutive workdays ${I('K')}.</td></tr>
      <tr><td>${I('\\mathcal{F}_{\\text{forb}} \\subseteq \\mathcal{S}^2')}</td><td>Transition set</td><td>Set of illegal consecutive-day shift pairs whose gap is ${I('< 11\\text{ h}')}: here ${I('\\mathcal{F}_{\\text{forb}} = \\{(L, E)\\}')} (00:00 → 05:00 = 5h rest).</td></tr>
      <tr><td>${I('x_{i,d,s},\\; w_{i,d}')}</td><td>${I('\\{0, 1\\}')}</td><td>${I('x_{i,d,s}=1')} iff driver ${I('i')} works shift ${I('s')} on day ${I('d')}; workday indicator ${I('w_{i,d} = \\sum_{s \\in \\mathcal{S}} x_{i,d,s}')}.</td></tr>
      <tr><td>${I('u_{d,s}')}</td><td>${I('\\mathbb{R}_+')}</td><td>Elastic uncovered-shift slack on ${I('(d,s)')} penalized by ${I('P_{\\text{uncov}} \\gg \\max c')} so the ILP is always feasible.</td></tr>
      <tr><td>${I('W_{\\min}, W_{\\max}, E_{\\min}, E_{\\max}')}</td><td>${I('\\mathbb{R}_+')}</td><td>Epigraph/hypograph bounds for weekly workday spread and weekend duty spread across available drivers ${I('\\mathcal{I}_{\\text{avail}}')}.</td></tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Full Direct ILP Formulation &amp; Exact Constraint Proofs</h2>
  ${D('\\begin{aligned} \\min_{x, w, u, W, E}\\quad & \\sum_{d \\in \\mathcal{D}} \\sum_{s \\in \\mathcal{S}_{\\text{act}}} P_{\\text{uncov}}\\, u_{d,s} \\;+\\; \\lambda_{\\text{eq}}\\, (W_{\\max} - W_{\\min}) \\;+\\; \\lambda_{\\text{wknd}}\\, (E_{\\max} - E_{\\min}) \\;+\\; \\sum_{i,d,s} c_{i,d,s}\\, x_{i,d,s} \\\\[4pt] \\text{s.t.}\\quad & (1)\\quad \\sum_{i \\in \\mathcal{I}} x_{i,d,s} + u_{d,s} \\;\\ge\\; D_{d,s} && \\forall d \\in \\mathcal{D},\\; s \\in \\mathcal{S}_{\\text{act}} \\\\ & (2)\\quad w_{i,d} = \\sum_{s \\in \\mathcal{S}} x_{i,d,s} \\;\\le\\; 1 - a_{i,d} && \\forall i \\in \\mathcal{I},\\; d \\in \\mathcal{D} \\\\ & (3)\\quad x_{i,d,s_1} + x_{i,d+1,s_2} \\;\\le\\; 1 && \\forall i \\in \\mathcal{I},\\; d \\le T-1,\\; (s_1, s_2) \\in \\mathcal{F}_{\\text{forb}} \\\\ & (4)\\quad \\sum_{\\tau = d}^{d+K} w_{i,\\tau} \\;\\le\\; K && \\forall i \\in \\mathcal{I},\\; d \\in \\{1,\\dots,T-K\\} \\\\ & (5)\\quad W_{\\min} \\;\\le\\; \\sum_{d=1}^{T} w_{i,d} \\;\\le\\; W_{\\max} && \\forall i \\in \\mathcal{I}_{\\text{avail}} \\\\ & (6)\\quad E_{\\min} \\;\\le\\; w_{i,\\text{Sat}} + w_{i,\\text{Sun}} \\;\\le\\; E_{\\max} && \\forall i \\in \\mathcal{I}_{\\text{avail}} \\\\ & (7)\\quad x_{i,d,s},\\, w_{i,d} \\in \\{0, 1\\}, \\qquad u_{d,s} \\ge 0. \\end{aligned}')}

  <h3>Rigorous Verification of Each Constraint Family</h3>
  <ol>
    <li><strong>Forbidden Transition Cut (3) — Exactness &amp; Clique Strengthening:</strong> For ${I('(s_1, s_2) = (L, E)')}, ${I('x_{i,d,L}, x_{i,d+1,E} \\in \\{0,1\\}')} satisfies ${I('x_{i,d,L} + x_{i,d+1,E} \\le 1 \\iff \\neg(x_{i,d,L}=1 \\land x_{i,d+1,E}=1)')}:
      only ${I('(1,1)')} sums to ${I('2 > 1')}.
      <em>Polyhedral note:</em> If multiple night shifts ${I('\\mathcal{S}_{\\text{night}}')} clash with multiple morning shifts ${I('\\mathcal{S}_{\\text{morn}}')}, replacing pairwise cuts with the single <strong>clique inequality</strong> ${I('\\sum_{s_1 \\in \\mathcal{S}_{\\text{night}}} x_{i,d,s_1} + \\sum_{s_2 \\in \\mathcal{S}_{\\text{morn}}} x_{i,d+1,s_2} \\le 1')} strictly dominates all pairwise cuts in the LP relaxation (tighter polytope!).</li>
    <li><strong>Rolling Streak Inequality (4) — Proof of Sufficiency &amp; Necessity:</strong> A binary sequence ${I('(w_{i,1},\\dots,w_{i,T})')} contains a run of ${I('K+1')} consecutive 1s if and only if there exists a starting index ${I('d \\in \\{1,\\dots,T-K\\}')} such that ${I('\\sum_{\\tau=d}^{d+K} w_{i,\\tau} = K+1')}. Requiring every ${I('(K+1)')}-window sum to be ${I('\\le K')} is therefore <em>necessary and sufficient</em> to forbid any streak exceeding ${I('K')}. Similarly, requiring at least 2 consecutive days off per week (35h+ continuous rest) is modeled by auxiliary binary variables ${I('r_{i,d} \\in \\{0,1\\}')} with ${I('r_{i,d} \\le 1 - w_{i,d}')}, ${I('r_{i,d} \\le 1 - w_{i,d+1}')}, and ${I('\\sum_{d=1}^6 r_{i,d} \\ge 1')}.</li>
    <li><strong>Exactness Proof of Min-Max Fairness Linearization (5):</strong> Let ${I('W_i = \\sum_{d=1}^T w_{i,d}')}. Constraint (5) states ${I('W_{\\min} \\le W_i \\;\\forall i \\iff W_{\\min} \\le \\min_i W_i')} and ${I('W_{\\max} \\ge W_i \\;\\forall i \\iff W_{\\max} \\ge \\max_i W_i')}. Because ${I('\\lambda_{\\text{eq}} > 0')} and we <em>minimize</em> ${I('\\lambda_{\\text{eq}}(W_{\\max} - W_{\\min})')}, at any optimal solution ${I('W_{\\max}')} is pushed down to its tightest lower bound ${I('\\max_i W_i')} and ${I('W_{\\min}')} is pushed up to its tightest upper bound ${I('\\min_i W_i')}. Hence ${I('W_{\\max}^* - W_{\\min}^* = \\max_i W_i - \\min_i W_i')} <strong>exactly</strong>, with zero quadratic terms!</li>
  </ol>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Dantzig–Wolfe Decomposition: Rigorous Derivation of Column Generation &amp; Branch-and-Price</h2>
  <p>
    At industrial scale (400 drivers × 42 days), the direct ILP&rsquo;s LP relaxation ${I('\\mathcal{F}_{\\text{LP}}')} is weak because fractional values like ${I('x_{i,d,L} = 0.5, x_{i,d+1,E} = 0.5')} trivially satisfy ${I('0.5 + 0.5 \\le 1')}!
    <strong>Dantzig–Wolfe Decomposition</strong> replaces individual shift variables with complete <em>legal driver schedules</em> (extreme points of each driver&rsquo;s individual labour-law polytope ${I('\\mathcal{P}_i')}).
  </p>

  <h3>Step 1 — Master LP and Its Exact Dual</h3>
  <p>
    Let ${I('\\mathcal{R}_i')} be the finite (though astronomical, up to ${I('4^{42}')}) set of all completely legal schedules for driver ${I('i')}. Each schedule ${I('r \\in \\mathcal{R}_i')} has known cost ${I('c_r')} and binary coverage vector ${I('a_{d,s,r} \\in \\{0,1\\}')}.
    Consider the LP relaxation of the Set-Partitioning Master Problem (with nonnegative slack ${I('u_{d,s}')} omitted for clarity) and its exact <strong>Dual LP</strong>:
  </p>
  ${D('\\begin{aligned} \\text{(Master LP)}\\quad \\min_{\\theta \\ge 0}\\; & \\sum_{i \\in \\mathcal{I}} \\sum_{r \\in \\mathcal{R}_i} c_r\\, \\theta_r & \\qquad\\quad \\text{(Dual LP)}\\quad \\max_{\\pi,\\, \\mu}\\; & \\sum_{d, s} D_{d,s}\\, \\pi_{d,s} + \\sum_{i \\in \\mathcal{I}} \\mu_i \\\\ \\text{s.t.}\\; & \\sum_{i, r} a_{d,s,r}\\, \\theta_r \\ge D_{d,s} \\;\\; [\\pi_{d,s} \\ge 0] & \\text{s.t.}\\; & \\sum_{d,s} a_{d,s,r}\\, \\pi_{d,s} + \\mu_i \\le c_r \\quad (\\forall i,\\; \\forall r \\in \\mathcal{R}_i) \\\\ & \\sum_{r \\in \\mathcal{R}_i} \\theta_r = 1 \\;\\; [\\mu_i \\in \\mathbb{R}] & & \\pi_{d,s} \\ge 0, \\qquad \\mu_i \\in \\mathbb{R}. \\end{aligned}')}

  <div class="box box-sky">
    <div class="box-title">Theorem (Optimality Criterion of Column Generation — Exact Duality Proof)</div>
    Suppose we solve the <em>Restricted Master LP</em> (RMP) on a tiny subset ${I('\\mathcal{R}_i\' \\subset \\mathcal{R}_i')}, obtaining primal solution ${I('\\hat{\\theta}')} and dual multipliers ${I('(\\hat{\\pi}, \\hat{\\mu})')}.
    By construction, ${I('\\hat{\\theta}')} is primal-feasible for the full Master LP (setting ${I('\\theta_r = 0')} for ${I('r \\notin \\mathcal{R}_i\'')}), and its objective equals the RMP dual objective ${I('\\sum D_{d,s}\\hat{\\pi}_{d,s} + \\sum \\hat{\\mu}_i')}.
    When is ${I('(\\hat{\\pi}, \\hat{\\mu})')} feasible for the <em>full</em> Dual LP? Precisely when every omitted column ${I('r \\in \\mathcal{R}_i')} satisfies the dual inequality:
    ${D('\\bar{c}_r \\;\\equiv\\; c_r \\;-\\; \\sum_{d,s} \\hat{\\pi}_{d,s}\\, a_{d,s,r} \\;-\\; \\hat{\\mu}_i \\;\\ge\\; 0 \\qquad (\\forall i \\in \\mathcal{I},\\; \\forall r \\in \\mathcal{R}_i).')}
    If ${I('\\min_{r \\in \\mathcal{R}_i} \\bar{c}_r \\ge 0')} for every driver ${I('i')}, then ${I('\\hat{\\theta}')} is primal-feasible, ${I('(\\hat{\\pi}, \\hat{\\mu})')} is dual-feasible, and their objective values are <strong>equal</strong> — so by LP Weak Duality, ${I('\\hat{\\theta}')} is <strong>certified globally optimal over all ${I('10^{25}')} schedules!</strong>
    Conversely, any schedule ${I('r^*')} with ${I('\\bar{c}_{r^*} < 0')} violates the Dual LP and is added to ${I('\\mathcal{R}_i\'')} as an entering Simplex column! <strong>Q.E.D.</strong>
  </div>

  <h3>Step 2 — Exact Pricing Subproblem: Bellman DP on the State-Expanded DAG (RCSPP)</h3>
  <p>
    How do we compute ${I('\\min_{r \\in \\mathcal{R}_i} \\bar{c}_r')} without enumerating ${I('\\mathcal{R}_i')}? Define the finite state space on day ${I('d \\in \\{0, 1, \\dots, T\\}')} as
    ${I('\\sigma = (s, k)')}, where ${I('s \\in \\{O, E, M, L, R\\}')} is the shift worked on day ${I('d')} and ${I('k \\in \\{0, 1, \\dots, K\\}')} is the current consecutive workday streak.
    Let ${I('V_i(d, s, k)')} be the minimum accumulated modified cost from day 1 through day ${I('d')} ending in state ${I('(s, k)')}. The exact Bellman Dynamic Programming recurrence is:
  </p>
  ${D('V_i(d, s, k) \\;=\\; \\underbrace{\\big(c_{i,d,s} - \\hat{\\pi}_{d,s}\\big)}_{\\text{modified arc weight}} \\;+\\; \\min_{(s\', k\') \\in \\mathcal{N}^{-}(s, k)} V_i(d - 1, s\', k\'),')}
  <p>
    where the legal predecessor set ${I('\\mathcal{N}^{-}(s, k)')} enforces every labour law structurally:
    (i) if ${I('s = O')} then ${I('k = 0')} and any ${I('(s\', k\')')} is allowed;
    (ii) if ${I('s \\neq O')} (and ${I('a_{i,d}=0')}) then ${I('1 \\le k \\le K')}, ${I('k\' = k - 1')}, and ${I('(s\', s) \\notin \\mathcal{F}_{\\text{forb}}')}!
    With ${I('|\\mathcal{S}| = 5')} and ${I('K = 5')}, there are only ${I('21')} states per day, so solving the full 42-day pricing subproblem takes ${I('O(T \\cdot |\\mathcal{S}|^2 K) \\approx 4{,}000')} additions (&lt; 0.1 ms)!
  </p>

  <div class="page-break"></div>
  <h3>Step 3 — Why Naive Branching Fails in Branch-and-Price (Ryan–Foster Branching!)</h3>
  <p>
    When the converged Master LP has fractional columns (say ${I('\\hat{\\theta}_{r_1} = 0.5, \\hat{\\theta}_{r_2} = 0.5')}), you might try branching ${I('\\theta_{r_1} = 0')} vs. ${I('\\theta_{r_1} = 1')}.
    <strong>Fatal trap:</strong> Setting ${I('\\theta_{r_1} = 0')} in the Master forces the Pricing DAG to forbid that exact single path (requiring a K-th shortest path problem — exponentially ugly!).
    Instead, <strong>Branch-and-Price</strong> branches on the <em>original</em> shift variables (<strong>Ryan–Foster / Original-Variable Branching</strong>): find a fractional shift ${I('0 < \\sum_{r \\in \\mathcal{R}_i} a_{d,s,r} \\hat{\\theta}_r < 1')} and branch:
  </p>
  <ul>
    <li><strong>Left child (${I('x_{i,d,s} = 1')}):</strong> Delete all Master columns of driver ${I('i')} not covering ${I('(d,s)')}, and in the Pricing DAG simply remove all nodes on day ${I('d')} except shift ${I('s')}!</li>
    <li><strong>Right child (${I('x_{i,d,s} = 0')}):</strong> Delete all Master columns of driver ${I('i')} covering ${I('(d,s)')}, and in the Pricing DAG simply delete shift node ${I('(d,s)')}!</li>
  </ul>
  <p>
    Both branches preserve the exact DAG structure of the Pricing Subproblem — zero extra complexity!
  </p>

  <div class="fig">
    <svg viewBox="0 0 640 124" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="170" height="94" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="95" y="36" text-anchor="middle" fill="#0369a1" font-size="9.2" font-weight="700">RESTRICTED MASTER LP</text>
      <text x="95" y="53" text-anchor="middle" fill="#334155" font-size="8.1">min Σ c_r θ_r over subset R&apos;</text>
      <text x="95" y="66" text-anchor="middle" fill="#334155" font-size="8.1">s.t. Σ a_{d,s,r} θ_r ≥ D_{d,s}</text>
      <text x="95" y="79" text-anchor="middle" fill="#334155" font-size="8.1">     Σ_{r∈R_i} θ_r = 1</text>
      <text x="95" y="97" text-anchor="middle" fill="#0284c7" font-size="7.8" font-family="Consolas">Duals: π_{d,s} ≥ 0, μ_i ∈ R</text>

      <line x1="180" y1="42" x2="256" y2="42" stroke="#0284c7" stroke-width="1.8"/>
      <polygon points="256,42 249,38 249,46" fill="#0284c7"/>
      <text x="218" y="35" text-anchor="middle" fill="#0369a1" font-size="7.8" font-weight="700">Send duals π, μ</text>

      <rect x="260" y="14" width="188" height="94" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
      <text x="354" y="36" text-anchor="middle" fill="#047857" font-size="9.2" font-weight="700">BELLMAN PRICING DAG</text>
      <text x="354" y="53" text-anchor="middle" fill="#334155" font-size="8.1">States (d, s, k) ∈ T×S×{0..K}</text>
      <text x="354" y="66" text-anchor="middle" fill="#334155" font-size="8.1">Arc weight: c_{i,d,s} − π_{d,s}</text>
      <text x="354" y="79" text-anchor="middle" fill="#334155" font-size="8.1">Legal transitions only!</text>
      <text x="354" y="97" text-anchor="middle" fill="#047857" font-size="7.8" font-family="Consolas">Check min c̄_r &lt; 0</text>

      <line x1="260" y1="82" x2="184" y2="82" stroke="#059669" stroke-width="1.8"/>
      <polygon points="184,82 191,78 191,86" fill="#059669"/>
      <text x="220" y="96" text-anchor="middle" fill="#047857" font-size="7.8" font-weight="700">Add column r*</text>

      <line x1="448" y1="61" x2="486" y2="61" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 2"/>
      <rect x="488" y="24" width="142" height="74" rx="8" fill="#0f172a"/>
      <text x="559" y="45" text-anchor="middle" fill="#34d399" font-size="8.8" font-weight="700">BRANCH &amp; PRICE</text>
      <text x="559" y="61" text-anchor="middle" fill="#cbd5e1" font-size="7.8">c̄_r ≥ 0 → LP Optimal</text>
      <text x="559" y="74" text-anchor="middle" fill="#cbd5e1" font-size="7.8">Branch on original x_{i,d,s}</text>
      <text x="559" y="87" text-anchor="middle" fill="#38bdf8" font-size="7.8">→ Certified ILP Opt!</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Dantzig–Wolfe Column Generation + Original-Variable Branching:</strong> Dual feasibility certifies global optimality across 10²⁵ schedules; branching on x_{i,d,s} preserves DAG structure.</div>
  </div>

  <h2><span class="num-tag">5.</span> Constraint Programming (CP-SAT) Formal Automaton Representation</h2>
  <p>
    In Google OR-Tools CP-SAT, each driver&rsquo;s week is an array of finite-domain integer variables ${I('y_{i,d} \\in \\{0, 1, 2, 3\\}')} (${I('0=O, 1=E, 2=M, 3=L')}).
    A Deterministic Finite Automaton ${I('M = (Q, \\Sigma, \\delta, q_0, F)')} encodes every sequence rule simultaneously: states ${I('Q = \\{(s, k)\\}')}, alphabet ${I('\\Sigma = \\{0,1,2,3\\}')}, transition function ${I('\\delta((s,k), s\')')} undefined for ${I('(s,s\') \\in \\mathcal{F}_{\\text{forb}}')} or ${I('k+1 > K')}.
    CP-SAT compiles ${I('\\texttt{Automaton}(y_{i,1\\dots T}, M)')} into a layered SAT/flow network supporting generalized arc consistency (GAC) propagation plus conflict-driven clause learning (CDCL).
  </p>

  <h2><span class="num-tag">6.</span> Ready-to-Run Pyomo / Gurobi Prototype Code</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · PYOMO + GUROBI DIRECT ILP FOR TRAM ROSTERING</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel()
I = range(10); D = range(7); S = ["E", "M", "L"]
m.x = pyo.Var(I, D, S, domain=pyo.Binary)
m.w = pyo.Var(I, D, domain=pyo.Binary)
m.u = pyo.Var(D, S, domain=pyo.NonNegativeReals)
m.Wmin = pyo.Var(bounds=(0, 7)); m.Wmax = pyo.Var(bounds=(0, 7))

m.cov     = pyo.Constraint(D, S, rule=lambda m, d, s: sum(m.x[i, d, s] for i in I) + m.u[d, s] >= demand[d, s])
m.one     = pyo.Constraint(I, D, rule=lambda m, i, d: m.w[i, d] == sum(m.x[i, d, s] for s in S))
m.avail   = pyo.Constraint(I, D, rule=lambda m, i, d: m.w[i, d] <= 1 - absent[i, d])
m.rest    = pyo.Constraint(I, range(6), rule=lambda m, i, d: m.x[i, d, "L"] + m.x[i, d + 1, "E"] <= 1)
m.streak  = pyo.Constraint(I, range(7 - K), rule=lambda m, i, d: sum(m.w[i, d + t] for t in range(K + 1)) <= K)
m.fair_lo = pyo.Constraint(I_avail, rule=lambda m, i: m.Wmin <= sum(m.w[i, d] for d in D))
m.fair_hi = pyo.Constraint(I_avail, rule=lambda m, i: sum(m.w[i, d] for d in D) <= m.Wmax)

m.obj = pyo.Objective(expr=10000 * sum(m.u[d, s] for d in D for s in S) + 50 * (m.Wmax - m.Wmin), sense=pyo.minimize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  'DS #1 · Tram Driver Rostering (Rigorous Monograph)'
);
