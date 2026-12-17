import { D, I, wrapDoc } from './shared.mjs';

export const pdf03 = wrapDoc(
  '03 · Weather-Resilient Transport Planning — Stochastic & Robust OR Guide',
  '#f59e0b',
  'WORKSTREAM DS #4 · CLIMATE-ADAPTIVE SERVICE DESIGN MONOGRAPH',
  'Why planning for the "average weather day" collapses during ice storms and flash floods (Flaw of Averages), and how Two-Stage Stochastic Programming, Benders Decomposition, Min-Max Regret, and Rockafellar–Uryasev CVaR protect essential mobility.',
  ['Jensen Inequality & Flaw of Averages', 'VSS & EVPI', 'Two-Stage Recourse', 'Benders Decomposition', 'Min-Max Regret', 'Linear CVaR'],
  `
  <h2><span class="num-tag">1.</span> The Flaw of Averages: Why "Expected-Day" Planning Fails</h2>
  <p>
    Imagine you manage a 40-vehicle transit budget serving 100,000 daily commuters across 4 corridors. You must decide <em>before the season starts</em> how to allocate your fleet and driver certifications across three modes:
  </p>
  <ul>
    <li><strong>Trams (High Nominal Capacity, Fragile):</strong> Huge capacity on sunny days (3.25k pax/veh), but overhead catenaries ice over in freezing rain (−62%) and riverfront tracks flood (−75%).</li>
    <li><strong>Electric Buses (Balanced, Heat/Slope Sensitive):</strong> Clean and agile on clear days (2.45k pax/veh), but 42°C heatwaves drain AC batteries (−28%) and icy hills reduce throughput (−35%).</li>
    <li><strong>All-Weather Reserve Shuttles (Agile Recourse Bridges):</strong> Lower sunny-day throughput (1.95k pax/veh) and slightly higher standby cost, <em>but</em> immune to catenary icing and instantly reroutable around flooded roads!</li>
  </ul>
  <p>
    If you solve a <strong>Deterministic model</strong> assuming a normal Clear Day, the solver puts almost everything into Trams (32 Trams, 4 E-Buses, 4 Shuttles). On sunny days, you serve a stellar 96% of riders.
    Then a Flash Flood strikes: your trams stall in depot, you have almost no reserve shuttles to bridge the riverfront corridor, and network service crashes to <strong>53.4%</strong> — stranding 46,600 commuters!
  </p>

  <div class="box box-rose">
    <div class="box-title">Mathematical Root Cause: Jensen&rsquo;s Inequality &amp; Value of the Stochastic Solution (VSS)</div>
    Because network throughput ${I('Q(x, \\omega)')} is a <strong>concave, nonlinear</strong> function of weather disruption ${I('\\omega')}, Jensen&rsquo;s Inequality states:
    ${D('\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; Q\\big(x,\\, \\mathbb{E}[\\omega]\\big).')}
    Two classic stochastic-OR metrics measure the cost of ignoring uncertainty:
    <ul>
      <li><strong>Value of the Stochastic Solution (VSS):</strong> ${I('\\text{VSS} = \\mathbb{E}[Q(x_{\\text{stoch}}^*, \\omega)] - \\mathbb{E}[Q(x_{\\text{det}}^*, \\omega)]')} — the extra passengers you save simply by optimizing across scenarios instead of using the average day!</li>
      <li><strong>Expected Value of Perfect Information (EVPI):</strong> ${I('\\text{EVPI} = \\mathbb{E}[\\max_x Q(x, \\omega)] - \\max_x \\mathbb{E}[Q(x, \\omega)]')} — the maximum amount worth paying for a perfect crystal-ball weather forecast!</li>
    </ul>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">2.</span> Two-Stage Stochastic Programming with Recourse</h2>
  <p>
    Stochastic Optimization explicitly separates decisions by <strong>when information is revealed</strong>:
  </p>
  <ol>
    <li><strong>Stage 1 — "Here-and-Now" Decisions ${I('x = (x_{\\text{tram}}, x_{\\text{ebus}}, x_{\\text{shuttle}})')}:</strong> Fleet mix, charging infrastructure, and driver qualifications committed <em>before</em> knowing which weather scenario ${I('\\omega \\in \\Omega')} will occur.</li>
    <li><strong>Stage 2 — "Wait-and-See Recourse" Decisions ${I('y_\\omega')}:</strong> Once storm ${I('\\omega')} hits, dispatchers re-route reserve shuttles onto flooded/iced tram corridors to bridge broken links and serve as many passengers as possible!</li>
  </ol>

  <h3>The Extensive Form (Deterministic Equivalent Program)</h3>
  <p>
    When the scenario set ${I('\\Omega = \\{\\text{Clear}, \\text{Heat}, \\text{Ice}, \\text{Flood}\\}')} is finite with probabilities ${I('p_\\omega')} (${I('\\sum_\\omega p_\\omega = 1')}), we can write Stage 1 and ALL Stage 2 scenarios simultaneously in one unified MIP:
  </p>
  ${D('\\begin{aligned} \\max_{x,\\, \\{y_\\omega\\}_{\\omega \\in \\Omega}}\\quad & -c^\\top x \\;+\\; \\sum_{\\omega \\in \\Omega} p_\\omega\\, q_\\omega^\\top y_\\omega \\\\ \\text{s.t.}\\quad & A x \\le b && \\text{(Stage-1 fleet budget \\& depot limits)} \\\\ & T_\\omega x + W_\\omega y_\\omega \\le h_\\omega && \\forall \\omega \\in \\Omega \\quad \\text{(Stage-2 weather-degraded capacities \\& rerouting)} \\\\ & x \\in \\mathbb{Z}_+^n, \\qquad y_\\omega \\ge 0 && \\forall \\omega \\in \\Omega. \\end{aligned}')}
  <p>
    Here ${I('T_\\omega')} is the <em>technology matrix</em> encoding how each vehicle mode degrades in weather ${I('\\omega')} (e.g., Tram availability drops to ${I('0.22')} in Flood), and ${I('W_\\omega')} is the <em>recourse matrix</em> describing how shuttles substitute for stalled trams across corridors!
  </p>

  <h2><span class="num-tag">3.</span> Scaling to 200+ Climate Scenarios: Benders Decomposition (L-Shaped Method)</h2>
  <p>
    What if Météo-France gives you <strong>200 ensemble weather scenarios</strong> across 50 corridors? The Extensive Form grows 200× larger!
    Notice its special <strong>block-angular structure</strong>: once Stage-1 fleet mix ${I('\\hat{x}')} is fixed, the 200 Stage-2 weather scenarios become <strong>200 completely independent small LPs</strong> that solve in parallel!
  </p>
  <div class="algo">
    <div class="algo-hdr">ALGORITHM — BENDERS DECOMPOSITION (L-SHAPED METHOD)</div>
    1. Master Problem proposes a candidate Stage-1 fleet mix ${I('\\hat{x}')} plus optimistic recourse estimates ${I('\\hat{\\theta}_\\omega')}.<br/>
    2. <span class="kw">FOR EACH</span> weather scenario ${I('\\omega \\in \\Omega')} (in parallel!):<br/>
    &nbsp;&nbsp;&nbsp;a. Solve Stage-2 recourse LP ${I('Q(\\hat{x}, \\omega) = \\max\\{q_\\omega^\\top y_\\omega : W_\\omega y_\\omega \\le h_\\omega - T_\\omega \\hat{x}\\}')} with dual multipliers ${I('\\pi_\\omega^* \\ge 0')}.<br/>
    &nbsp;&nbsp;&nbsp;b. By LP Strong Duality, ${I('Q(x, \\omega) \\le (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x)')} for <em>every</em> fleet mix ${I('x')}!<br/>
    &nbsp;&nbsp;&nbsp;c. <span class="kw">IF</span> ${I('\\hat{\\theta}_\\omega > Q(\\hat{x}, \\omega) + \\varepsilon')} <span class="kw">THEN</span> add <strong>Benders Optimality Cut</strong> to Master:<br/>
    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${I('\\theta_\\omega \\le (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x)')}.<br/>
    3. <span class="kw">REPEAT</span> until Master upper bound matches true recourse lower bound (certified global optimum!).
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Going Beyond Averages: Min-Max Regret &amp; Linear CVaR (Risk Aversion)</h2>
  <p>
    A transit authority (like Île-de-France Mobilités or Tisséo) is not a casino playing for long-run averages: even if Flash Floods occur only 5% of days, leaving hospitals and suburbs completely cut off during a storm is politically and socially unacceptable!
    That is why DS #4 moves from risk-neutral Expected Value to <strong>Robust &amp; Risk-Averse Optimization</strong>.
  </p>

  <h3>Criterion A — Worst-Case Floor (Max-Min / Wald&rsquo;s Robust Criterion)</h3>
  <p>
    Introduce a single scalar variable ${I('z')} representing the worst service level across all scenarios, and maximize ${I('(1 - \\lambda)\\mathbb{E}[Q] + \\lambda\\, z')} subject to ${I('z \\le Q(x, \\omega)\\;\\forall \\omega')}.
    Because ${I('z \\le Q(x, \\omega)')} is just one linear inequality per scenario, robustness adds almost zero solver overhead!
  </p>

  <h3>Criterion B — Min-Max Regret (Savage Criterion)</h3>
  <p>
    Pure Max-Min can sometimes be overly conservative (obsessing solely over a 1% apocalypse).
    <strong>Min-Max Regret</strong> first computes the utopia optimum ${I('Q^*(\\omega) = \\max_x Q(x, \\omega)')} for each scenario in hindsight, then minimizes the worst gap from perfection:
  </p>
  ${D('\\min_{x, R}\\; R \\qquad \\text{s.t.}\\quad R \\;\\ge\\; Q^*(\\omega) - Q(x, \\omega) \\quad (\\forall \\omega \\in \\Omega).')}

  <h3>Criterion C — Conditional Value-at-Risk (${I('\\text{CVaR}_\\alpha')}) via Rockafellar–Uryasev Theorem</h3>
  <p>
    ${I('\\text{CVaR}_\\alpha')} measures the <strong>average service level in the worst ${I('(1 - \\alpha)')} fraction of storms</strong> (e.g., worst 20% of days when ${I('\\alpha = 0.80')}).
    At first glance, "average of the worst 20%" sounds horribly non-convex (you have to sort scenarios!). Yet in 2000, Rockafellar and Uryasev proved a celebrated theorem showing ${I('\\text{CVaR}_\\alpha')} is <strong>100% linearizable</strong> using one auxiliary variable ${I('\\eta')} (the Value-at-Risk threshold) and one shortfall variable ${I('v_\\omega \\ge 0')} per scenario:
  </p>
  ${D('\\begin{aligned} \\text{CVaR}_\\alpha\\big(Q(x, \\omega)\\big) \\;=\\; \\max_{\\eta,\\, v \\ge 0}\\quad & \\eta \\;-\\; \\frac{1}{1 - \\alpha} \\sum_{\\omega \\in \\Omega} p_\\omega\\, v_\\omega \\\\ \\text{s.t.}\\quad & v_\\omega \\;\\ge\\; \\eta - Q(x, \\omega) \\qquad (\\forall \\omega \\in \\Omega). \\end{aligned}')}

  <div class="box box-emerald">
    <div class="box-title">Worked Numerical Comparison from Our Live Demo (Budget = 40 veh eq.)</div>
    <table>
      <thead>
        <tr><th>Strategy</th><th>Fleet Mix (Tram / E-Bus / Shuttle)</th><th class="num">Clear (50%)</th><th class="num">Heat (20%)</th><th class="num">Ice (18%)</th><th class="num">Flood (12%)</th><th class="num">Expected</th><th class="num">Worst-Case</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Deterministic</strong></td><td>32 Tram · 4 E-Bus · 4 Shuttle</td><td class="num">94.8%</td><td class="num">88.9%</td><td class="num">64.2%</td><td class="num" style="color:#be123c;font-weight:700;">53.4%</td><td class="num">83.3%</td><td class="num" style="color:#be123c;font-weight:700;">53.4%</td></tr>
        <tr><td><strong>Stochastic EV</strong></td><td>18 Tram · 4 E-Bus · 18 Shuttle</td><td class="num">91.7%</td><td class="num">87.6%</td><td class="num">79.4%</td><td class="num">75.8%</td><td class="num" style="color:#0369a1;font-weight:700;">85.7%</td><td class="num">75.8%</td></tr>
        <tr><td><strong>Robust CVaR (${I('\\lambda=0.65')})</strong></td><td>8 Tram · 4 E-Bus · 28 Shuttle</td><td class="num">87.7%</td><td class="num">85.1%</td><td class="num">80.0%</td><td class="num" style="color:#047857;font-weight:700;">79.6%</td><td class="num">84.4%</td><td class="num" style="color:#047857;font-weight:700;">79.6%</td></tr>
      </tbody>
    </table>
    Notice the remarkable bargain: sacrificing just <strong>1.3 percentage points</strong> of average service versus Stochastic EV lifts worst-case Flood survival from <strong>53.4% (Deterministic)</strong> all the way to <strong>79.6% (+26.2 pts!)</strong>!
  </div>

  <h2><span class="num-tag">5.</span> Pyomo / Gurobi CVaR Implementation Snippet</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · LINEAR ROCKAFELLAR-URYASEV CVaR IN PYOMO</div>
<pre class="code-pre">m.eta = pyo.Var()                                  # VaR threshold
m.v   = pyo.Var(Omega, domain=pyo.NonNegativeReals) # tail shortfall per scenario
m.cvar_cut = pyo.Constraint(Omega, rule=lambda m, w: m.v[w] >= m.eta - Q_expr(m, w))

cvar_term = m.eta - (1.0 / (1.0 - alpha)) * sum(prob[w] * m.v[w] for w in Omega)
ev_term   = sum(prob[w] * Q_expr(m, w) for w in Omega)
m.obj = pyo.Objective(expr=(1 - lam) * ev_term + lam * cvar_term, sense=pyo.maximize)</pre>
  </div>
  `,
  'DS #4 · Weather-Resilient Transport Planning'
);
