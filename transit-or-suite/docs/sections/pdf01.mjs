import { D, I, wrapDoc } from './shared.mjs';

export const pdf01 = wrapDoc(
  '01 · Tram Driver Rostering — Deep Mathematical & Algorithmic Guide',
  '#38bdf8',
  'WORKSTREAM DS #1 · TACTICAL CREW ROSTERING MONOGRAPH',
  'A complete self-study walkthrough of Integer Linear Programming (ILP), Fairness Linearization, Set Partitioning, Column Generation (Dantzig–Wolfe), Resource-Constrained Shortest Paths, and Constraint Programming (CP-SAT) for public transit driver rostering.',
  ['Direct ILP Formulation', 'Min-Max Fairness Trick', 'Set Partitioning & Column Generation', 'Pricing Subproblem (RCSPP)', 'CP-SAT Automaton', 'Pyomo / Gurobi Code'],
  `
  <h2><span class="num-tag">1.</span> Plain-English Intuition: Why Crew Rostering Is Surprisingly Hard</h2>
  <p>
    At first glance, scheduling tram drivers across a week sounds like filling a spreadsheet: Monday needs 2 Early drivers, 2 Mid drivers, and 2 Late drivers; Tuesday needs the same; repeat through Sunday.
    So why do transit operators hire dedicated Operations Research engineers (and commercial solvers like Gurobi or CP-SAT) to industrialize this?
  </p>
  <p>
    The difficulty comes from <strong>combinatorial coupling across time and across people</strong>. Every choice you make on Monday constrains what is legal on Tuesday, Wednesday, and Saturday:
  </p>
  <ul>
    <li><strong>Short-turnaround fatigue traps (11-hour rest law):</strong> A Late shift ends at <code>00:00</code> (midnight). An Early shift starts at <code>05:00</code>. Assigning the same driver to Late on Monday and Early on Tuesday leaves only <strong>5 hours of rest</strong> — violating European/French labour law (minimum 11 consecutive hours of daily rest).</li>
    <li><strong>Rolling work-streak limits:</strong> Even if every single day has valid rest, working 6 or 7 days straight violates weekly rest laws (minimum 35 consecutive hours off per week, or max ${I('K=5')} consecutive workdays).</li>
    <li><strong>Equity &amp; union acceptance:</strong> A schedule that is technically legal might still be rejected by unions if Driver A works every weekend and 4 Late shifts while Driver B works only weekday Mid shifts.</li>
    <li><strong>Cascading disruption from absences:</strong> When 1–3 drivers call in sick (predicted by DS #6), manually patching one hole often creates a chain reaction of illegal rest transitions elsewhere in the grid.</li>
  </ul>
  <p>
    In our live demo, a straightforward <strong>Manual Greedy</strong> scheduler fills shifts day-by-day top-down and immediately produces <strong>9 illegal ${I('L \\to E')} rest clashes</strong> and an unfair <strong>±6-day</strong> workload gap. Mathematical optimization looks at the entire 7-day grid <em>simultaneously</em> and finds a zero-violation, balanced roster in milliseconds.
  </p>

  <h2><span class="num-tag">2.</span> Complete Notation Dictionary</h2>
  <p>Before writing a single equation, let us define every set, parameter, and decision variable explicitly:</p>
  <table>
    <thead>
      <tr><th style="width:16%;">Symbol</th><th style="width:20%;">Type / Domain</th><th style="width:64%;">Physical Meaning in the Tram Depot</th></tr>
    </thead>
    <tbody>
      <tr><td>${I('\\mathcal{I},\\; \\mathcal{D},\\; \\mathcal{S}')}</td><td>Index sets</td><td>Drivers ${I('i \\in \\{1,\\dots,10\\}')}, days ${I('d \\in \\{1,\\dots,7\\}')} (Mon–Sun), active shifts ${I('s \\in \\{E, M, L, R\\}')}.</td></tr>
      <tr><td>${I('D_{d,s}')}</td><td>Parameter ${I('\\in \\mathbb{Z}_+')}</td><td>Exact number of drivers required on day ${I('d')} for shift ${I('s')} (e.g., 2 Early, 2 Mid, 2 Late on weekdays).</td></tr>
      <tr><td>${I('a_{i,d}')}</td><td>Parameter ${I('\\in \\{0,1\\}')}</td><td>Unavailability indicator: ${I('1')} if driver ${I('i')} is sick/on leave on day ${I('d')} (fed from DS #6), else ${I('0')}.</td></tr>
      <tr><td>${I('K')}</td><td>Parameter ${I('\\in \\mathbb{Z}_+')}</td><td>Maximum allowed consecutive working days (typically ${I('K=5')}).</td></tr>
      <tr><td>${I('x_{i,d,s}')}</td><td><strong>Binary var</strong> ${I('\\{0,1\\}')}</td><td>Equals ${I('1')} if driver ${I('i')} is assigned to shift ${I('s')} on day ${I('d')}, else ${I('0')}.</td></tr>
      <tr><td>${I('w_{i,d}')}</td><td><strong>Binary var</strong> ${I('\\{0,1\\}')}</td><td>Auxiliary workday indicator: ${I('w_{i,d} = \\sum_{s} x_{i,d,s}')} (1 if driver ${I('i')} works any shift on day ${I('d')}).</td></tr>
      <tr><td>${I('u_{d,s}')}</td><td><strong>Slack var</strong> ${I('\\ge 0')}</td><td>Number of uncovered shifts on day ${I('d')} for shift ${I('s')}. Penalized heavily so the model never crashes with INFEASIBLE!</td></tr>
      <tr><td>${I('W_{\\min}, W_{\\max}')}</td><td><strong>Scalar vars</strong> ${I('\\ge 0')}</td><td>Minimum and maximum weekly working days across all available drivers (used to linearize fairness).</td></tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Full Direct ILP Formulation — Explained Constraint by Constraint</h2>
  <p>
    Putting every piece together yields a clean <strong>Mixed-Integer Linear Program (ILP / MILP)</strong>:
  </p>
  ${D('\\begin{aligned} \\min_{x, w, u, W}\\quad & \\sum_{d \\in \\mathcal{D}} \\sum_{s \\in \\mathcal{S}} P_{\\text{uncov}}\\, u_{d,s} \\;+\\; \\lambda_{\\text{eq}}\\, (W_{\\max} - W_{\\min}) \\;+\\; \\lambda_{\\text{wknd}}\\, (E_{\\max} - E_{\\min}) \\;+\\; \\sum_{i,d,s} c_{i,d,s}\\, x_{i,d,s} \\\\[4pt] \\text{s.t.}\\quad & (1)\\quad \\sum_{i \\in \\mathcal{I}} x_{i,d,s} + u_{d,s} \\;\\ge\\; D_{d,s} && \\forall d \\in \\mathcal{D},\\; s \\in \\{E, M, L\\} \\\\ & (2)\\quad w_{i,d} = \\sum_{s \\in \\mathcal{S}} x_{i,d,s} \\;\\le\\; 1 - a_{i,d} && \\forall i \\in \\mathcal{I},\\; d \\in \\mathcal{D} \\\\ & (3)\\quad x_{i,d,L} + x_{i,d+1,E} \\;\\le\\; 1 && \\forall i \\in \\mathcal{I},\\; d \\in \\{1,\\dots,6\\} \\\\ & (4)\\quad \\sum_{\\tau = d}^{d+K} w_{i,\\tau} \\;\\le\\; K && \\forall i \\in \\mathcal{I},\\; d \\in \\{1,\\dots,7-K\\} \\\\ & (5)\\quad W_{\\min} \\;\\le\\; \\sum_{d=1}^{7} w_{i,d} \\;\\le\\; W_{\\max} && \\forall i \\in \\mathcal{I}_{\\text{avail}} \\\\ & (6)\\quad E_{\\min} \\;\\le\\; w_{i,\\text{Sat}} + w_{i,\\text{Sun}} \\;\\le\\; E_{\\max} && \\forall i \\in \\mathcal{I}_{\\text{avail}}. \\end{aligned}')}

  <h3>Understanding Every Single Line</h3>
  <ul>
    <li><strong>Constraint (1) — Elastic Coverage:</strong> Requires total assigned drivers on shift ${I('(d,s)')} plus slack ${I('u_{d,s}')} to cover demand ${I('D_{d,s}')}. Setting ${I('P_{\\text{uncov}} = 10{,}000')} guarantees that the solver covers 100% of shifts whenever physically possible, while gracefully telling operations <em>exactly which shift is short</em> if 3+ drivers fall sick simultaneously!</li>
    <li><strong>Constraint (2) — One Shift per Day &amp; Absence Mask:</strong> If driver ${I('i')} is absent (${I('a_{i,d}=1')}), the right-hand side becomes ${I('0')}, forcing every ${I('x_{i,d,s} = 0')}. Otherwise they work at most one shift.</li>
    <li><strong>Constraint (3) — Forbidden Transition Cut (11h Rest Law):</strong> Because ${I('x_{i,d,L}')} and ${I('x_{i,d+1,E}')} are binary, their sum can be ${I('\\le 1')} if and only if <em>at most one</em> of them equals 1. Notice how crisp this linear inequality is — it forbids the sequence <code>(Late, Early)</code> while still allowing <code>(Late, Mid)</code>, <code>(Late, Late)</code>, or <code>(Late, Off)</code>!</li>
    <li><strong>Constraint (4) — Sliding-Window Max Streak:</strong> Take any window of ${I('K+1')} consecutive days (e.g., 6 consecutive days when ${I('K=5')}). Requiring the sum of working days in that window to be ${I('\\le K')} guarantees at least one rest day inside every ${I('(K+1)')}-day window — hence no streak can ever exceed ${I('K')}!</li>
    <li><strong>Constraints (5) &amp; (6) — Linearized Fairness (Min-Max Trick):</strong> Suppose we wanted to minimize workload variance ${I('\\sum_i (W_i - \\bar{W})^2')}. That introduces quadratic cross-terms and slows down Branch-and-Bound. Instead, sandwiching every driver&rsquo;s total workdays ${I('W_i = \\sum_d w_{i,d}')} between ${I('W_{\\min}')} and ${I('W_{\\max}')} and minimizing the range ${I('W_{\\max} - W_{\\min}')} achieves equitable schedules using <strong>purely linear constraints</strong>!</li>
  </ul>

  <div class="box box-amber">
    <div class="box-title">Worked Numerical Walkthrough: Why Swap Polishing Kills Rest Clashes</div>
    Suppose on Monday–Tuesday, Greedy assigned Driver D01 to <code>(Mon: Late, Tue: Early)</code> and Driver D02 to <code>(Mon: Early, Tue: Mid)</code>.
    D01 has an illegal 5-hour turnaround! Simply swapping Tuesday&rsquo;s assignments between D01 and D02 yields:
    <ul>
      <li><strong>D01:</strong> <code>(Mon: Late 16–00h → Tue: Mid 11–19h)</code> → <strong>11 hours of rest (LEGAL!)</strong></li>
      <li><strong>D02:</strong> <code>(Mon: Early 05–13h → Tue: Early 05–13h)</code> → <strong>16 hours of rest (LEGAL!)</strong></li>
    </ul>
    Column coverage on Monday and Tuesday stays 100% identical, while illegal rest drops from 1 to 0! An ILP solver explores millions of such coupled multi-day swaps globally via Branch-and-Cut.
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Industrial Scale-Up: Set Partitioning &amp; Column Generation (Branch-and-Price)</h2>
  <p>
    The direct ILP in Section 3 works wonderfully for 10–40 drivers over 1–2 weeks. Now imagine industrializing tram rostering (DS #1) for <strong>400 tram drivers over 6 weeks</strong> with complex French collective bargaining agreements (e.g., max 42h rolling average, at least 2 full weekends off per 6 weeks, rotating Early/Mid/Late blocks, certified depot lines, meal-break windows).
  </p>
  <p>
    Writing all those rules explicitly on ${I('x_{i,d,s}')} creates hundreds of thousands of weak constraints whose LP relaxation is terribly fractional (e.g., assigning 0.5 of a Late shift and 0.5 of an Early shift to every driver!). The gold-standard OR breakthrough is <strong>Dantzig–Wolfe Decomposition (Set Partitioning + Column Generation)</strong>.
  </p>

  <h3>Step A — Reformulate Around Complete Legal Driver Rosters (Columns)</h3>
  <p>
    Let ${I('\\mathcal{R}_i')} be the set of <em>all completely legal 6-week schedules</em> for driver ${I('i')}. A single binary variable ${I('\\theta_r \\in \\{0,1\\}')} now means: <em>"Assign driver ${I('i')} to entire legal schedule ${I('r')}"</em>. Every complicated labour law disappears from the master problem because only 100% legal schedules are allowed in ${I('\\mathcal{R}_i')}!
  </p>
  ${D('\\begin{aligned} \\text{(Master Set-Partitioning ILP)}\\qquad \\min_{\\theta}\\quad & \\sum_{i \\in \\mathcal{I}} \\sum_{r \\in \\mathcal{R}_i} c_r\\, \\theta_r \\\\ \\text{s.t.}\\quad & \\sum_{i \\in \\mathcal{I}} \\sum_{r \\in \\mathcal{R}_i} a_{d,s,r}\\, \\theta_r \\;=\\; D_{d,s} && \\forall d, s \\quad (\\text{dual price } \\pi_{d,s}) \\\\ & \\sum_{r \\in \\mathcal{R}_i} \\theta_r \\;=\\; 1 && \\forall i \\in \\mathcal{I} \\quad (\\text{dual price } \\mu_i) \\\\ & \\theta_r \\in \\{0, 1\\}. \\end{aligned}')}

  <h3>Step B — Why We Cannot Enumerate ${I('\\mathcal{R}_i')} Upfront (and How Pricing Solves It!)</h3>
  <p>
    With 4 shift choices per day over 42 days, there are up to ${I('4^{42} \\approx 10^{25}')} candidate schedules — impossible to list!
    Instead, <strong>Column Generation</strong> starts with a tiny pool of schedules (the <em>Restricted Master Problem, RMP</em>), solves its LP relaxation, and reads out the shadow prices:
    ${I('\\pi_{d,s}')} (how valuable it is to cover shift ${I('(d,s)')}) and ${I('\\mu_i')} (driver ${I('i')}&rsquo;s baseline convexity dual).
  </p>
  <p>
    By Simplex optimality theory, a brand-new legal schedule ${I('r \\in \\mathcal{R}_i')} can improve the master LP if and only if its <strong>reduced cost</strong> is strictly negative:
  </p>
  ${D('\\bar{c}_r \\;=\\; c_r \\;-\\; \\sum_{d, s} \\pi_{d,s}\\, a_{d,s,r} \\;-\\; \\mu_i \\;<\\; 0.')}
  <p>
    Finding the legal schedule ${I('r')} that minimizes ${I('\\bar{c}_r')} is a <strong>Resource-Constrained Shortest Path Problem (RCSPP)</strong> on a state-expanded directed acyclic graph (DAG) where each node is a driver state <code>(day, last_shift, work_streak, weekend_count)</code> and each arc transitions to tomorrow&rsquo;s legal shift with edge weight ${I('c_{i,d,s} - \\pi_{d,s}')}!
    Dynamic programming solves this DAG in milliseconds. When no driver has a schedule with ${I('\\bar{c}_r < 0')}, the LP relaxation is <strong>proven globally optimal</strong> over all ${I('10^{25}')} schedules! Wrapping this loop inside Branch-and-Bound gives <strong>Branch-and-Price</strong>.
  </p>

  <div class="fig">
    <svg viewBox="0 0 640 136" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="20" width="170" height="94" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="95" y="42" text-anchor="middle" fill="#0369a1" font-size="9.2" font-weight="700">RESTRICTED MASTER LP</text>
      <text x="95" y="59" text-anchor="middle" fill="#334155" font-size="8.2">Picks optimal blend of known</text>
      <text x="95" y="71" text-anchor="middle" fill="#334155" font-size="8.2">legal weekly columns θ_r to</text>
      <text x="95" y="83" text-anchor="middle" fill="#334155" font-size="8.2">cover tram shifts D_{d,s}</text>
      <text x="95" y="102" text-anchor="middle" fill="#0284c7" font-size="7.8" font-family="Consolas">Duals: π_{d,s}, μ_i</text>

      <line x1="180" y1="48" x2="256" y2="48" stroke="#0284c7" stroke-width="1.8"/>
      <polygon points="256,48 249,44 249,52" fill="#0284c7"/>
      <text x="218" y="41" text-anchor="middle" fill="#0369a1" font-size="7.8" font-weight="700">Send duals π, μ</text>

      <rect x="260" y="20" width="188" height="94" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
      <text x="354" y="42" text-anchor="middle" fill="#047857" font-size="9.2" font-weight="700">PRICING DAG (RCSPP)</text>
      <text x="354" y="59" text-anchor="middle" fill="#334155" font-size="8.2">Shortest path over legal states</text>
      <text x="354" y="71" text-anchor="middle" fill="#334155" font-size="8.2">(day, shift, streak) — enforces</text>
      <text x="354" y="83" text-anchor="middle" fill="#334155" font-size="8.2">11h rest &amp; union rules natively</text>
      <text x="354" y="102" text-anchor="middle" fill="#047857" font-size="7.8" font-family="Consolas">Min reduced cost c̄_r &lt; 0?</text>

      <line x1="260" y1="88" x2="184" y2="88" stroke="#059669" stroke-width="1.8"/>
      <polygon points="184,88 191,84 191,92" fill="#059669"/>
      <text x="220" y="102" text-anchor="middle" fill="#047857" font-size="7.8" font-weight="700">Add winning roster</text>

      <line x1="448" y1="67" x2="486" y2="67" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 2"/>
      <rect x="488" y="30" width="142" height="74" rx="8" fill="#0f172a"/>
      <text x="559" y="51" text-anchor="middle" fill="#34d399" font-size="8.8" font-weight="700">BRANCH &amp; PRICE</text>
      <text x="559" y="67" text-anchor="middle" fill="#cbd5e1" font-size="7.9">No c̄_r &lt; 0 → LP Opt</text>
      <text x="559" y="80" text-anchor="middle" fill="#cbd5e1" font-size="7.9">Branch if θ fractional</text>
      <text x="559" y="93" text-anchor="middle" fill="#38bdf8" font-size="7.8">→ Certified ILP Opt!</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Dantzig–Wolfe Column Generation for Tram Rostering:</strong> Rather than enumerating 10²⁵ schedules, pricing generates only the handful of economically attractive, 100%-legal rosters needed to prove optimality.</div>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">5.</span> Alternative Powerhouse: Constraint Programming (Google OR-Tools CP-SAT)</h2>
  <p>
    In modern industrial transit projects (especially when moving an existing prototype into production for DS #1), <strong>CP-SAT</strong> is often the fastest and cleanest modeling tool when union rules are highly logical or sequence-based:
  </p>
  <ul>
    <li><strong>DFA Automaton Global Constraint:</strong> Instead of writing dozens of Big-M inequalities for complex patterns like <em>"after 2 consecutive Late shifts you must get at least 2 Off days"</em>, you simply draw a tiny Deterministic Finite Automaton (state machine) of allowed transitions and call <code>model.AddAutomaton(driver_week, start, accept, transitions)</code>!</li>
    <li><strong>Domain Propagation &amp; Conflict Learning (CDCL):</strong> Every time a variable is fixed, CP-SAT immediately prunes impossible values from neighboring days and learns nogood clauses so it never repeats dead-end combinations.</li>
    <li><strong>Hybrid LP Cuts:</strong> Unlike classic CP solvers, CP-SAT runs an internal LP relaxation in parallel to tighten objective bounds (such as coverage slack and fairness spread).</li>
  </ul>

  <h2><span class="num-tag">6.</span> Ready-to-Run Pyomo / Gurobi Prototype Code</h2>
  <p>Here is how the exact Direct ILP from Section 3 translates line-by-line into Python with Pyomo + Gurobi:</p>
  <div class="algo">
    <div class="algo-hdr">PYTHON · PYOMO + GUROBI TRAM ROSTERING PROTOTYPE</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel()
I = range(10); D = range(7); S = ["E", "M", "L"]

m.x = pyo.Var(I, D, S, domain=pyo.Binary)          # driver i on day d works shift s
m.w = pyo.Var(I, D, domain=pyo.Binary)             # driver i works on day d
m.u = pyo.Var(D, S, domain=pyo.NonNegativeReals)   # elastic uncovered-shift slack
m.Wmin = pyo.Var(bounds=(0, 7)); m.Wmax = pyo.Var(bounds=(0, 7))

# 1. Elastic shift coverage
m.cov = pyo.Constraint(D, S, rule=lambda m, d, s:
    sum(m.x[i, d, s] for i in I) + m.u[d, s] >= demand[d, s])

# 2. At most one shift/day & respect absence mask a[i, d]
m.one = pyo.Constraint(I, D, rule=lambda m, i, d:
    m.w[i, d] == sum(m.x[i, d, s] for s in S))
m.avail = pyo.Constraint(I, D, rule=lambda m, i, d: m.w[i, d] <= 1 - absent[i, d])

# 3. Statutory 11-hour rest cut (forbid Late -> Early)
m.rest = pyo.Constraint(I, range(6), rule=lambda m, i, d:
    m.x[i, d, "L"] + m.x[i, d + 1, "E"] <= 1)

# 4. Max K=5 consecutive working days
m.streak = pyo.Constraint(I, range(7 - K), rule=lambda m, i, d:
    sum(m.w[i, d + t] for t in range(K + 1)) <= K)

# 5. Linearized fairness spread
m.fair_lo = pyo.Constraint(I_avail, rule=lambda m, i: m.Wmin <= sum(m.w[i, d] for d in D))
m.fair_hi = pyo.Constraint(I_avail, rule=lambda m, i: sum(m.w[i, d] for d in D) <= m.Wmax)

m.obj = pyo.Objective(
    expr=10000 * sum(m.u[d, s] for d in D for s in S) + 50 * (m.Wmax - m.Wmin),
    sense=pyo.minimize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Key Production Industrialization Tips (DS #1)</div>
    <ol>
      <li><strong>Never drop elastic slack ${I('u_{d,s}')}:</strong> In production, last-minute flu spikes can make 100% coverage mathematically impossible. Elastic slacks guarantee the solver returns the best operational plan + exact deficit report instead of crashing.</li>
      <li><strong>Warm-start from last week&rsquo;s roster:</strong> Pass the previous cycle&rsquo;s shifts as a MIP start so re-optimization after 1–2 absences finishes in seconds with minimal disruption to already-published driver schedules (<em>schedule stability penalty</em>).</li>
      <li><strong>Close the loop with DS #6:</strong> Reserve shifts (${I('R')}) should be sized dynamically using the P84+ absence quantile from DS #6&rsquo;s ML forecast!</li>
    </ol>
  </div>
  `,
  'DS #1 · Tram Driver Rostering (ILP / Column Gen / CP)'
);
