import { D, I, wrapDoc } from './shared.mjs';

export const pdf01 = wrapDoc(
  '01 · Tram Driver Rostering — Beginner-Friendly Deep Mathematical Guide',
  '#38bdf8',
  'WORKSTREAM DS #1 · TACTICAL CREW ROSTERING MONOGRAPH',
  'A patient, step-by-step mathematical guide to Integer Linear Programming (ILP), truth tables for labour-law constraints, Fairness Linearization, Set Partitioning & Column Generation (with a fully worked euro example), and Constraint Programming (CP-SAT).',
  ['Step-by-Step ILP', 'Binary Truth Tables', 'Min-Max Fairness Proof', 'Worked Column Generation', 'RCSPP State Graph', 'CP-SAT Automaton'],
  `
  <h2><span class="num-tag">1.</span> Plain-English Intuition: Why Crew Rostering Is Surprisingly Hard</h2>
  <p>
    At first glance, scheduling tram drivers across a week sounds like filling a spreadsheet: Monday needs 2 Early drivers, 2 Mid drivers, and 2 Late drivers; Tuesday needs the same; repeat through Sunday.
    So why do transit operators hire dedicated Operations Research engineers (and commercial solvers like Gurobi or Google OR-Tools CP-SAT) to industrialize this?
  </p>
  <p>
    The difficulty comes from <strong>combinatorial coupling across time and across people</strong>. Every choice you make on Monday creates a domino effect on Tuesday, Wednesday, and Saturday:
  </p>
  <ul>
    <li><strong>Short-turnaround fatigue traps (11-hour statutory rest law):</strong> A Late shift finishes at <code>00:00</code> (midnight). An Early shift begins at <code>05:00</code>. Giving the same driver Late on Monday and Early on Tuesday leaves only <strong>5 hours of sleep/commute</strong> — strictly illegal under the 11-hour minimum daily rest law.</li>
    <li><strong>Rolling work-streak limits:</strong> Even if every night has 11+ hours of rest, working 6 or 7 consecutive days violates weekly rest regulations (e.g., max ${I('K=5')} consecutive working days).</li>
    <li><strong>Equity &amp; union acceptance:</strong> A schedule that is 100% legal will still be rejected by drivers if Driver 1 gets stuck with 6 working days and both weekend days while Driver 9 works only 2 easy Mid shifts.</li>
    <li><strong>Absence cascades (link to DS #6):</strong> When 2–3 drivers call in sick on a winter morning, patching Monday manually often breaks Tuesday&rsquo;s rest rule or Saturday&rsquo;s streak limit!</li>
  </ul>
  <p>
    In our live demo, a straightforward <strong>Manual Greedy</strong> scheduler fills shifts day-by-day top-down and creates <strong>9 illegal ${I('L \\to E')} rest clashes</strong> plus an unfair <strong>±6-day</strong> workload gap. Mathematical optimization sees the entire 10×7 grid <em>all at once</em> and finds a zero-violation, balanced roster in ~2 ms.
  </p>

  <h2><span class="num-tag">2.</span> Complete Notation Dictionary (Every Symbol Decoded)</h2>
  <p>Never guess what a letter means! Here is the exact dictionary of sets, fixed inputs (parameters), and computer-chosen knobs (decision variables):</p>
  <table>
    <thead>
      <tr><th style="width:16%;">Symbol</th><th style="width:20%;">Type / Domain</th><th style="width:64%;">Plain-English Meaning in the Tram Depot</th></tr>
    </thead>
    <tbody>
      <tr><td>${I('\\mathcal{I},\\; \\mathcal{D},\\; \\mathcal{S}')}</td><td>Sets (lists)</td><td>Drivers ${I('i \\in \\{1,\\dots,10\\}')}, days ${I('d \\in \\{1,\\dots,7\\}')} (Mon=1 … Sun=7), shifts ${I('s \\in \\{E, M, L, R\\}')}.</td></tr>
      <tr><td>${I('D_{d,s}')}</td><td>Input ${I('\\in \\mathbb{Z}_+')}</td><td>How many drivers we <em>must</em> put on shift ${I('s')} on day ${I('d')} (e.g., ${I('D_{\\text{Mon}, E} = 2')}).</td></tr>
      <tr><td>${I('a_{i,d}')}</td><td>Input ${I('\\in \\{0,1\\}')}</td><td>Absence flag: ${I('1')} if driver ${I('i')} is sick/absent on day ${I('d')} (from DS #6), else ${I('0')}.</td></tr>
      <tr><td>${I('K')}</td><td>Input ${I('\\in \\mathbb{Z}_+')}</td><td>Max allowed consecutive working days (slider in demo: 4, 5, or 6).</td></tr>
      <tr><td>${I('x_{i,d,s}')}</td><td><strong>Binary knob</strong> ${I('\\{0,1\\}')}</td><td>Our main Yes/No switch: ${I('1')} if driver ${I('i')} works shift ${I('s')} on day ${I('d')}, else ${I('0')}.</td></tr>
      <tr><td>${I('w_{i,d}')}</td><td><strong>Binary knob</strong> ${I('\\{0,1\\}')}</td><td>Helper switch: ${I('1')} if driver ${I('i')} works <em>any</em> shift on day ${I('d')}, ${I('0')} if Off/Sick.</td></tr>
      <tr><td>${I('u_{d,s}')}</td><td><strong>Slack knob</strong> ${I('\\ge 0')}</td><td>Emergency counter of uncovered shifts on day ${I('d')}, shift ${I('s')}. Huge penalty ${I('P_{\\text{uncov}} = 10{,}000')} so it stays 0 whenever possible!</td></tr>
      <tr><td>${I('W_{\\min}, W_{\\max}')}</td><td><strong>Scalar knobs</strong> ${I('\\ge 0')}</td><td>Lowest and highest weekly workday counts across all available drivers (used to measure fairness!).</td></tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Full Direct ILP Formulation — Every Equation Decoded with Examples</h2>
  <p>
    An <strong>Integer Linear Program (ILP)</strong> has only linear additions/multiplications (never ${I('x^2')} or ${I('x_1 \\cdot x_2')}) and requires decision knobs to be whole numbers (${I('0')} or ${I('1')}):
  </p>
  ${D('\\begin{aligned} \\min_{x, w, u, W}\\quad & \\sum_{d \\in \\mathcal{D}} \\sum_{s \\in \\mathcal{S}} P_{\\text{uncov}}\\, u_{d,s} \\;+\\; \\lambda_{\\text{eq}}\\, (W_{\\max} - W_{\\min}) \\;+\\; \\lambda_{\\text{wknd}}\\, (E_{\\max} - E_{\\min}) \\;+\\; \\sum_{i,d,s} c_{i,d,s}\\, x_{i,d,s} \\\\[4pt] \\text{s.t.}\\quad & (1)\\quad \\sum_{i \\in \\mathcal{I}} x_{i,d,s} + u_{d,s} \\;\\ge\\; D_{d,s} && \\forall d \\in \\mathcal{D},\\; s \\in \\{E, M, L\\} \\\\ & (2)\\quad w_{i,d} = \\sum_{s \\in \\mathcal{S}} x_{i,d,s} \\;\\le\\; 1 - a_{i,d} && \\forall i \\in \\mathcal{I},\\; d \\in \\mathcal{D} \\\\ & (3)\\quad x_{i,d,L} + x_{i,d+1,E} \\;\\le\\; 1 && \\forall i \\in \\mathcal{I},\\; d \\in \\{1,\\dots,6\\} \\\\ & (4)\\quad \\sum_{\\tau = d}^{d+K} w_{i,\\tau} \\;\\le\\; K && \\forall i \\in \\mathcal{I},\\; d \\in \\{1,\\dots,7-K\\} \\\\ & (5)\\quad W_{\\min} \\;\\le\\; \\sum_{d=1}^{7} w_{i,d} \\;\\le\\; W_{\\max} && \\forall i \\in \\mathcal{I}_{\\text{avail}} \\\\ & (6)\\quad E_{\\min} \\;\\le\\; w_{i,\\text{Sat}} + w_{i,\\text{Sun}} \\;\\le\\; E_{\\max} && \\forall i \\in \\mathcal{I}_{\\text{avail}}. \\end{aligned}')}

  <h3>Let&rsquo;s Test Each Constraint by Hand So It Completely Clicks!</h3>

  <div class="two-col">
    <div class="box box-sky" style="margin:0;">
      <div class="box-title">How Constraint (3) Enforces 11h Rest (Truth Table)</div>
      <p style="margin-bottom:4px;">Check all 4 Yes/No combinations for ${I('x_{i,\\text{Mon},L} + x_{i,\\text{Tue},E} \\le 1')}:</p>
      <table style="margin:3px 0 0 0; font-size:7.8pt;">
        <thead><tr><th>Mon Late?</th><th>Tue Early?</th><th>Sum</th><th>Allowed?</th></tr></thead>
        <tbody>
          <tr><td class="num">0 (No)</td><td class="num">0 (No)</td><td class="num">0 ≤ 1</td><td style="color:#047857;font-weight:700;">YES ✓</td></tr>
          <tr><td class="num">0 (No)</td><td class="num">1 (Yes)</td><td class="num">1 ≤ 1</td><td style="color:#047857;font-weight:700;">YES ✓</td></tr>
          <tr><td class="num">1 (Yes)</td><td class="num">0 (No)</td><td class="num">1 ≤ 1</td><td style="color:#047857;font-weight:700;">YES ✓</td></tr>
          <tr><td class="num">1 (Yes)</td><td class="num">1 (Yes)</td><td class="num">2 &gt; 1</td><td style="color:#be123c;font-weight:700;">BLOCKED ✕</td></tr>
        </tbody>
      </table>
      <p style="margin-top:4px; margin-bottom:0;">One tiny linear addition eliminates the illegal 5-hour turnaround completely!</p>
    </div>

    <div class="box box-amber" style="margin:0;">
      <div class="box-title">How Constraint (4) Caps Consecutive Days</div>
      <p style="margin-bottom:4px;">Suppose max streak is ${I('K = 5')}. Then every window of ${I('K+1 = 6')} consecutive days must contain at most 5 workdays (so at least 1 day off!).</p>
      <ul style="margin:2px 0; padding-left:15px;">
        <li>Driver works <code>[1, 1, 1, 1, 1, 1, 0]</code> (6 in a row): Mon–Sat sum = ${I('6 > 5')} → <strong>BLOCKED ✕</strong>!</li>
        <li>Driver works <code>[1, 1, 1, 0, 1, 1, 1]</code> (6 days total, with Thu off!): Mon–Sat sum = 5 ≤ 5, Tue–Sun sum = 5 ≤ 5 → <strong>LEGAL ✓</strong>!</li>
      </ul>
      <p style="margin-top:4px; margin-bottom:0;">Because it slides across every 6-day window, no 6-day streak can ever hide anywhere in the week!</p>
    </div>
  </div>

  <div class="box box-emerald">
    <div class="box-title">How Constraint (5) Linearizes "Fairness" Without Any Squares or Variance!</div>
    Suppose 3 drivers currently work ${I('(W_1, W_2, W_3) = (6, 4, 2)')} days. Constraint (5) forces:
    ${I('W_{\\max} \\ge 6,\\; W_{\\max} \\ge 4,\\; W_{\\max} \\ge 2')} (so ${I('W_{\\max}')} must be at least 6) and
    ${I('W_{\\min} \\le 6,\\; W_{\\min} \\le 4,\\; W_{\\min} \\le 2')} (so ${I('W_{\\min}')} can be at most 2).
    Therefore the fairness gap is ${I('W_{\\max} - W_{\\min} = 6 - 2 = 4')}.
    Because the objective <em>minimizes</em> ${I('W_{\\max} - W_{\\min}')}, the solver actively moves 2 shifts from Driver 1 to Driver 3, yielding ${I('(4, 4, 4)')} where ${I('W_{\\max} - W_{\\min} = 4 - 4 = 0')} — <strong>perfect equity using 100% linear inequalities!</strong>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Industrial Scale-Up: Set Partitioning &amp; Column Generation (Demystified!)</h2>
  <p>
    The direct ILP works great for 10 drivers over 1 week. Now scale up to DS #1&rsquo;s real-world production problem: <strong>400 tram drivers over 6 weeks</strong> with 30 union rules (rotating weekend blocks, max 42h rolling average, line certifications, meal breaks).
    Why does the direct ${I('x_{i,d,s}')} model get slow at that scale? Because its <strong>LP Relaxation</strong> (allowing fractional shifts like 0.5 Late + 0.5 Early) is very "loose" — forcing Branch-and-Bound to explore millions of branches.
  </p>

  <h3>The Big Idea: Pick Complete Legal Weeks Instead of Individual Days!</h3>
  <p>
    Suppose instead of deciding day-by-day, we pre-build a catalog ${I('\\mathcal{R}')} of <strong>100% legal complete weekly rosters</strong> (every single roster in ${I('\\mathcal{R}')} ALREADY obeys the 11h rest law, max streak, and every union rule!).
    Now each binary knob ${I('\\theta_r \\in \\{0, 1\\}')} simply asks: <em>"Should we pick entire legal roster ${I('r')}?"</em>
  </p>
  ${D('\\begin{aligned} \\text{(Master Set-Partitioning ILP)}\\qquad \\min_{\\theta}\\quad & \\sum_{i \\in \\mathcal{I}} \\sum_{r \\in \\mathcal{R}_i} c_r\\, \\theta_r \\\\ \\text{s.t.}\\quad & \\sum_{i \\in \\mathcal{I}} \\sum_{r \\in \\mathcal{R}_i} a_{d,s,r}\\, \\theta_r \\;=\\; D_{d,s} && \\forall d, s \\quad (\\text{dual shadow price } \\pi_{d,s}) \\\\ & \\sum_{r \\in \\mathcal{R}_i} \\theta_r \\;=\\; 1 && \\forall i \\in \\mathcal{I} \\quad (\\text{driver dual } \\mu_i) \\\\ & \\theta_r \\in \\{0, 1\\}. \\end{aligned}')}
  <p>
    Here ${I('a_{d,s,r} \\in \\{0,1\\}')} is just a known 0/1 constant telling us whether roster ${I('r')} covers shift ${I('(d,s)')}. Notice how <strong>ALL labour-law equations vanished from the Master problem</strong> — they live completely inside the legal roster generator!
  </p>

  <h3>Worked Toy Example: How Column Generation &amp; Shadow Prices Actually Work!</h3>
  <p>
    You might ask: <em>"Wait — over 6 weeks there are ${I('4^{42} \\approx 10^{25}')} legal rosters! How can you put all of them into a computer?"</em>
    <strong>You don&rsquo;t!</strong> Column Generation starts with just a few rosters and invents better ones <em>on demand</em> using <strong>shadow prices ${I('\\pi_{d,s}')}</strong>:
  </p>
  <div class="box box-purple">
    <div class="box-title">Concrete Euro Example of Reduced Cost ${I('\\bar{c}_r = c_r - \\sum \\pi_{d,s} a_{d,s,r} - \\mu_i')}</div>
    Suppose we solve the Master LP with our current small pool of rosters, and the LP solver reports the following <strong>shadow prices</strong> (the marginal euro value of covering each shift):
    <ul>
      <li>Monday Early: ${I('\\pi_{\\text{Mon},E} = \\text{€180}')}, &nbsp; Tuesday Late: ${I('\\pi_{\\text{Tue},L} = \\text{€240}')} (hard to fill!), &nbsp; Driver D01 baseline dual: ${I('\\mu_1 = \\text{€100}')}.</li>
    </ul>
    Now we ask our <strong>Pricing Subproblem</strong>: <em>"Can you build a brand-new legal roster ${I('r')} for Driver D01 whose true cost ${I('c_r')} is CHEAPER than the sum of shadow prices it earns?"</em>
    Suppose Pricing constructs a legal schedule covering Monday Early + Tuesday Late with true wage/fatigue cost ${I('c_r = \\text{€450}')}. Let&rsquo;s compute its <strong>Reduced Cost</strong>:
    ${D('\\bar{c}_r \\;=\\; \\underbrace{450}_{\\text{True cost } c_r} \\;-\\; \\underbrace{(180 + 240)}_{\\text{Shift value earned } \\sum \\pi} \\;-\\; \\underbrace{100}_{\\text{Driver } \\mu_1} \\;=\\; -\\text{€70} \\;<\\; 0!')}
    Because ${I('\\bar{c}_r = -\\text{€70} < 0')}, adding this single new roster to the Master LP is <strong>mathematically guaranteed to lower total depot cost!</strong>
    We repeat until Pricing proves that <em>no legal roster anywhere among all ${I('10^{25}')} possibilities has ${I('\\bar{c}_r < 0')}</em> — certifying global LP optimality without ever listing ${I('10^{25}')} columns!
  </div>

  <h3>How Does Pricing Find the Best Legal Roster in Milliseconds? (RCSPP DAG)</h3>
  <p>
    Imagine a directed graph moving left-to-right from Monday to Sunday. Each node represents a driver&rsquo;s state <code>(day, shift_worked_today, current_streak)</code>.
    We draw an arrow from Monday&rsquo;s node to Tuesday&rsquo;s node <strong>only if the transition is legal</strong> (so there is literally NO arrow from <code>(Mon, Late)</code> to <code>(Tue, Early)</code>, and NO arrow that raises <code>streak</code> above 5!).
    Each arrow into shift ${I('(d,s)')} gets length ${I('c_{i,d,s} - \\pi_{d,s}')}. Finding the roster with minimum reduced cost is simply finding the <strong>shortest path from Start to End</strong> on this acyclic graph — solvable in milliseconds by dynamic programming!
  </p>

  <div class="fig">
    <svg viewBox="0 0 640 132" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="18" width="170" height="94" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="95" y="40" text-anchor="middle" fill="#0369a1" font-size="9.2" font-weight="700">RESTRICTED MASTER LP</text>
      <text x="95" y="57" text-anchor="middle" fill="#334155" font-size="8.2">Picks optimal blend of known</text>
      <text x="95" y="69" text-anchor="middle" fill="#334155" font-size="8.2">legal weekly columns θ_r to</text>
      <text x="95" y="81" text-anchor="middle" fill="#334155" font-size="8.2">cover tram shifts D_{d,s}</text>
      <text x="95" y="100" text-anchor="middle" fill="#0284c7" font-size="7.8" font-family="Consolas">Outputs duals: π_{d,s}, μ_i</text>

      <line x1="180" y1="46" x2="256" y2="46" stroke="#0284c7" stroke-width="1.8"/>
      <polygon points="256,46 249,42 249,50" fill="#0284c7"/>
      <text x="218" y="39" text-anchor="middle" fill="#0369a1" font-size="7.8" font-weight="700">Send duals π, μ</text>

      <rect x="260" y="18" width="188" height="94" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
      <text x="354" y="40" text-anchor="middle" fill="#047857" font-size="9.2" font-weight="700">PRICING DAG (RCSPP)</text>
      <text x="354" y="57" text-anchor="middle" fill="#334155" font-size="8.2">Shortest path over legal states</text>
      <text x="354" y="69" text-anchor="middle" fill="#334155" font-size="8.2">(day, shift, streak) — enforces</text>
      <text x="354" y="81" text-anchor="middle" fill="#334155" font-size="8.2">11h rest &amp; union rules natively</text>
      <text x="354" y="100" text-anchor="middle" fill="#047857" font-size="7.8" font-family="Consolas">Min reduced cost c̄_r &lt; 0?</text>

      <line x1="260" y1="86" x2="184" y2="86" stroke="#059669" stroke-width="1.8"/>
      <polygon points="184,86 191,82 191,90" fill="#059669"/>
      <text x="220" y="100" text-anchor="middle" fill="#047857" font-size="7.8" font-weight="700">Add winning roster</text>

      <line x1="448" y1="65" x2="486" y2="65" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 2"/>
      <rect x="488" y="28" width="142" height="74" rx="8" fill="#0f172a"/>
      <text x="559" y="49" text-anchor="middle" fill="#34d399" font-size="8.8" font-weight="700">BRANCH &amp; PRICE</text>
      <text x="559" y="65" text-anchor="middle" fill="#cbd5e1" font-size="7.9">No c̄_r &lt; 0 → LP Opt</text>
      <text x="559" y="78" text-anchor="middle" fill="#cbd5e1" font-size="7.9">Branch if θ fractional</text>
      <text x="559" y="91" text-anchor="middle" fill="#38bdf8" font-size="7.8">→ Certified ILP Opt!</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Dantzig–Wolfe Column Generation:</strong> The Master LP prices scarce shifts; the Pricing DAG invents only legally valid rosters with negative reduced cost until global optimality is proven.</div>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">5.</span> Alternative Powerhouse: Constraint Programming (Google OR-Tools CP-SAT)</h2>
  <p>
    What if your transit client has quirky logical union rules like <em>"If a driver works 2 consecutive Late shifts, they must receive at least 2 consecutive Off days immediately afterwards"</em>?
    Writing that in pure linear inequalities requires messy helper variables. <strong>Constraint Programming (CP-SAT)</strong> handles logical sequence rules directly:
  </p>
  <ul>
    <li><strong>DFA Automaton Constraint:</strong> You define a tiny state machine (like a board game): <code>State 0 (Rested)</code> → Late → <code>State 1 (1 Late)</code> → Late → <code>State 2 (Must Rest Day 1)</code> → Off → <code>State 3 (Must Rest Day 2)</code> → Off → <code>State 0</code>. Passing that state table to <code>model.AddAutomaton(...)</code> enforces the rule with zero Big-M hacks!</li>
    <li><strong>Domain Propagation &amp; Conflict Learning (CDCL):</strong> As soon as CP-SAT sets Monday = Late, it immediately deletes <code>Early</code> from Tuesday&rsquo;s allowed domain. Whenever a branch hits a dead end, it learns a permanent logical shortcut ("nogood clause") so it never explores that dead end again.</li>
    <li><strong>When to pick CP-SAT vs. Gurobi Column Generation:</strong> Use <strong>CP-SAT</strong> (free, open-source!) for fast prototyping and 20–150 drivers with complex sequence rules; move to <strong>Gurobi Column Generation (Branch-and-Price)</strong> when scaling to 400+ drivers and tight cost/fairness optimality proofs.</li>
  </ul>

  <h2><span class="num-tag">6.</span> Ready-to-Run Pyomo / Gurobi Prototype Code</h2>
  <p>Compare every single Python line below directly against Equations (1)–(5) in Section 3 — notice it is a literal 1-to-1 translation:</p>
  <div class="algo">
    <div class="algo-hdr">PYTHON · PYOMO + GUROBI TRAM ROSTERING PROTOTYPE</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel()
I = range(10); D = range(7); S = ["E", "M", "L"]

m.x = pyo.Var(I, D, S, domain=pyo.Binary)          # 1 if driver i works shift s on day d
m.w = pyo.Var(I, D, domain=pyo.Binary)             # 1 if driver i works any shift on day d
m.u = pyo.Var(D, S, domain=pyo.NonNegativeReals)   # elastic uncovered-shift slack (never crash!)
m.Wmin = pyo.Var(bounds=(0, 7)); m.Wmax = pyo.Var(bounds=(0, 7))

# (1) Elastic shift coverage
m.cov = pyo.Constraint(D, S, rule=lambda m, d, s:
    sum(m.x[i, d, s] for i in I) + m.u[d, s] >= demand[d, s])

# (2) At most 1 shift/day & enforce sickness/absence mask absent[i, d]
m.one   = pyo.Constraint(I, D, rule=lambda m, i, d: m.w[i, d] == sum(m.x[i, d, s] for s in S))
m.avail = pyo.Constraint(I, D, rule=lambda m, i, d: m.w[i, d] <= 1 - absent[i, d])

# (3) Statutory 11-hour rest cut (forbid Late -> Early)
m.rest = pyo.Constraint(I, range(6), rule=lambda m, i, d:
    m.x[i, d, "L"] + m.x[i, d + 1, "E"] <= 1)

# (4) Max K=5 consecutive working days (sliding window of K+1 days)
m.streak = pyo.Constraint(I, range(7 - K), rule=lambda m, i, d:
    sum(m.w[i, d + t] for t in range(K + 1)) <= K)

# (5) Linearized fairness spread (min-max trick)
m.fair_lo = pyo.Constraint(I_avail, rule=lambda m, i: m.Wmin <= sum(m.w[i, d] for d in D))
m.fair_hi = pyo.Constraint(I_avail, rule=lambda m, i: sum(m.w[i, d] for d in D) <= m.Wmax)

m.obj = pyo.Objective(
    expr=10000 * sum(m.u[d, s] for d in D for s in S) + 50 * (m.Wmax - m.Wmin),
    sense=pyo.minimize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Summary Checklist — What to Remember About DS #1</div>
    <ol style="margin:2px 0 0 0;">
      <li>Binary switches ${I('x_{i,d,s} \\in \\{0,1\\}')} + simple linear sums like ${I('x_{d,L} + x_{d+1,E} \\le 1')} encode complex labour laws cleanly.</li>
      <li>Always include elastic slack ${I('u_{d,s}')} so last-minute absences never crash the production solver with <code>INFEASIBLE</code>.</li>
      <li>Minimize ${I('W_{\\max} - W_{\\min}')} for linear fairness; scale to 400+ drivers using <strong>Column Generation</strong> or <strong>CP-SAT</strong>.</li>
    </ol>
  </div>
  `,
  'DS #1 · Tram Driver Rostering (Beginner Deep Dive)'
);
