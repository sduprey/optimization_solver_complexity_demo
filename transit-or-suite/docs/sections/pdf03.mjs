import { D, I, wrapDoc } from './shared.mjs';

export const pdf03 = wrapDoc(
  '03 · Weather-Resilient Transport Planning — Beginner-Friendly Stochastic & Robust OR Guide',
  '#f59e0b',
  'WORKSTREAM DS #4 · CLIMATE-ADAPTIVE SERVICE DESIGN MONOGRAPH',
  'A gentle, worked-example guide to the Flaw of Averages (Jensen&rsquo;s Inequality), VSS & EVPI arithmetic, Two-Stage Recourse, Benders Decomposition in plain English, Min-Max Regret tables, and why VaR vs. Rockafellar–Uryasev CVaR is magically linear.',
  ['Flaw of Averages Demo', 'VSS & EVPI Worked Math', 'Two-Stage Recourse', 'Benders Cuts Explained', 'Min-Max Regret Table', 'VaR vs Linear CVaR'],
  `
  <h2><span class="num-tag">1.</span> The Flaw of Averages: Why Planning for the "Average Day" Fails</h2>
  <p>
    There is a famous joke in statistics: <em>"A statistician drowned crossing a river whose average depth was only 1 meter."</em>
    In Operations Research, this exact trap is called the <strong>Flaw of Averages</strong> — and it is the #1 reason public transit service plans collapse during freezing rain, heatwaves, and flash floods.
  </p>
  <p>
    Suppose you have a fixed budget of <strong>40 vehicle-equivalents</strong> to serve 100,000 daily riders. You must choose your fleet mix <em>before</em> knowing the weather:
  </p>
  <ul>
    <li><strong>Trams (High Nominal Capacity, Fragile):</strong> Incredible on sunny days (3.25k pax/veh), but overhead wires ice over (−62%) and riverfront tracks flood (−75%).</li>
    <li><strong>Electric Buses (Balanced, Heat/Hill Sensitive):</strong> Great on clear days (2.45k pax/veh), but 42°C heatwaves drain AC batteries (−28%) and icy slopes cut speed (−35%).</li>
    <li><strong>All-Weather Reserve Shuttles (Agile Recourse Bridges):</strong> Lower sunny-day throughput (1.95k pax/veh) and slightly higher standby cost — <em>but</em> completely immune to catenary icing and instantly reroutable around flooded corridors!</li>
  </ul>
  <p>
    If you ask a <strong>Deterministic</strong> optimizer to plan for an average Clear Day, it puts 32 of your 40 vehicles into Trams and only 4 into Shuttles. On clear days you serve 94.8% of commuters — awesome!
    Then a Flash Flood hits: your trams sit immobilized in the depot, 4 shuttles cannot bridge a 42,000-rider corridor, and network mobility plunges to <strong>53.4%</strong>!
  </p>

  <div class="box box-rose">
    <div class="box-title">Why Averages Lie: Jensen&rsquo;s Inequality + Two Essential Metrics (VSS &amp; EVPI)</div>
    Because transit throughput ${I('Q(x, \\omega)')} hits a ceiling at 100% on good days (you can&rsquo;t serve 120% of passengers!) yet crashes deeply on storm days, the curve ${I('Q(x, \\omega)')} bends downward (it is <strong>concave</strong>).
    By <strong>Jensen&rsquo;s Inequality</strong>, the average of a bent curve is always <em>lower</em> than the curve evaluated at the average weather:
    ${D('\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; Q\\big(x,\\, \\mathbb{E}[\\omega]\\big).')}
    Two intuitive numbers measure how much uncertainty is costing you (using our exact 4-scenario numbers from Page 3!):
    <ul style="margin:3px 0 0 0;">
      <li><strong>Value of the Stochastic Solution (VSS):</strong> Compare the expected service of the Stochastic plan (<strong>85.7%</strong>) minus the Deterministic plan (<strong>83.3%</strong>) → ${I('\\text{VSS} = +2.4\\text{ pts}')} (<strong>+2,400 extra commuters served EVERY day on average</strong>, plus +22.4 pts during floods — completely free, just from better math!).</li>
      <li><strong>Expected Value of Perfect Information (EVPI):</strong> How much better could you do if you had a magical crystal ball telling you tomorrow&rsquo;s weather before buying the fleet?
        ${I('0.50(94.8) + 0.20(88.9) + 0.18(80.0) + 0.12(79.6) = 89.1\\%')}. So ${I('\\text{EVPI} = 89.1\\% - 85.7\\% = 3.4\\text{ pts}')} — the absolute ceiling any weather-forecasting AI could ever add!</li>
    </ul>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">2.</span> Two-Stage Stochastic Programming with Recourse (The Umbrella Analogy)</h2>
  <p>
    Think of packing for a trip to London:
  </p>
  <ul>
    <li><strong>Stage 1 ("Here-and-Now" decision ${I('x')}):</strong> Before leaving home, you decide whether to pack an umbrella in your suitcase. Once you leave, you cannot change what you packed! (In transit: choosing your fleet mix ${I('(x_{\\text{tram}}, x_{\\text{ebus}}, x_{\\text{shuttle}})')} and driver qualifications.)</li>
    <li><strong>Stage 2 ("Wait-and-See Recourse" decision ${I('y_\\omega')}):</strong> Once you step outside in London and SEE whether it is sunny or pouring (${I('\\omega')} is revealed!), you decide whether to open the umbrella! (In transit: dynamically dispatching your reserve shuttles to bridge iced or flooded tram segments!)</li>
  </ul>
  <p>
    In math, we write ALL weather scenarios ${I('\\omega \\in \\Omega = \\{\\text{Clear}, \\text{Heat}, \\text{Ice}, \\text{Flood}\\}')} (with probabilities ${I('p_\\omega')} summing to 1) together in one big linear/integer program called the <strong>Extensive Form (Deterministic Equivalent)</strong>:
  </p>
  ${D('\\begin{aligned} \\max_{x,\\, \\{y_\\omega\\}_{\\omega \\in \\Omega}}\\quad & -c^\\top x \\;+\\; \\sum_{\\omega \\in \\Omega} p_\\omega\\, q_\\omega^\\top y_\\omega \\\\[3pt] \\text{s.t.}\\quad & (1)\\quad A x \\le b && \\text{(Stage 1: } x_{\\text{tram}} + x_{\\text{ebus}} + x_{\\text{shuttle}} \\le 40 \\text{)} \\\\ & (2)\\quad T_\\omega x + W_\\omega y_\\omega \\le h_\\omega && \\forall \\omega \\in \\Omega \\quad \\text{(Stage 2: degraded capacities + shuttle rerouting)} \\\\ & (3)\\quad x \\in \\mathbb{Z}_+^n, \\qquad y_\\omega \\ge 0 && \\forall \\omega \\in \\Omega. \\end{aligned}')}
  <p>
    Read constraint (2) carefully: notice ${I('x')} has <em>no</em> subscript ${I('\\omega')} (you must choose ONE single fleet mix that works across ALL scenarios!), whereas ${I('y_\\omega')} DOES have subscript ${I('\\omega')} (your operational dispatch adapts freely to each specific storm!).
  </p>

  <h2><span class="num-tag">3.</span> Scaling to 200+ Weather Scenarios: Benders Decomposition in Plain English</h2>
  <p>
    With 4 scenarios, Gurobi solves the Extensive Form in 1 millisecond. What if Météo-France hands you <strong>200 storm scenarios</strong> across 50 corridors? Putting all 200 copies into one giant matrix can run out of RAM!
  </p>
  <p>
    <strong>Benders Decomposition (the L-Shaped Method)</strong> turns that giant problem into a polite conversation between one <em>Boss (Master Problem)</em> and 200 independent <em>Storm Specialists (Subproblems)</em>:
  </p>
  <div class="algo">
    <div class="algo-hdr">THE BENDERS CONVERSATION (Boss + 200 Storm Specialists)</div>
    1. <strong>Boss (Master)</strong> proposes a fleet mix: <em>"Let&rsquo;s try ${I('\\hat{x} = (20\\text{ Trams},\\; 10\\text{ E-Buses},\\; 10\\text{ Shuttles})')}!"</em><br/>
    2. <strong>Each Storm Specialist ${I('\\omega')}</strong> solves their own tiny Stage-2 LP in parallel, and sends back two things:<br/>
    &nbsp;&nbsp;&nbsp;• Actual passengers served: ${I('Q(\\hat{x}, \\omega)')}.<br/>
    &nbsp;&nbsp;&nbsp;• LP Shadow Prices ${I('\\pi_\\omega^*')} (the exact marginal gain per extra vehicle!).<br/>
    3. <strong>Benders Optimality Cut:</strong> Specialist ${I('\\omega')} hands the Boss a linear rule:<br/>
    &nbsp;&nbsp;&nbsp;<em>"In Flood, your score ${I('\\theta_{\\text{flood}}')} can NEVER exceed ${I('64\\% + 1.4\\%(x_{\\text{shuttle}} - 10) + 0.3\\%(x_{\\text{tram}} - 20)')}!"</em><br/>
    &nbsp;&nbsp;&nbsp;Mathematically: ${I('\\theta_\\omega \\le (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x)')} (guaranteed valid for EVERY ${I('x')} by LP Strong Duality!).<br/>
    4. The Boss adds those linear cuts, proposes a smarter fleet mix, and repeats until the Boss&rsquo;s optimistic estimate matches reality!
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Going Beyond Averages: Min-Max Regret &amp; Linear CVaR (Demystified!)</h2>
  <p>
    Even Stochastic Expected Value (${I('\\max \\mathbb{E}[Q]')}) has a weakness: if Flash Floods happen only 5% of days, an average-maximizer might happily let Flash Flood service drop to 40% in order to gain +1% on sunny days.
    A public transit agency cannot abandon essential workers during storms! So we introduce <strong>Risk-Averse / Robust Optimization</strong>.
  </p>

  <h3>A. Worked Step-by-Step Table: How Min-Max Regret Is Computed</h3>
  <p>
    First, look at the service (%) achieved by our 3 fleet plans across the 4 weather scenarios (from our live demo, Budget = 40):
  </p>
  <table>
    <thead>
      <tr><th>Strategy (Tram / E-Bus / Shuttle)</th><th class="num">Clear (50%)</th><th class="num">Heat (20%)</th><th class="num">Ice (18%)</th><th class="num">Flood (12%)</th><th class="num">Expected</th><th class="num">Worst-Case</th><th class="num">Max Regret</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Deterministic</strong> (32 / 4 / 4)</td><td class="num"><strong>94.8%</strong></td><td class="num"><strong>88.9%</strong></td><td class="num">64.2%</td><td class="num" style="color:#be123c;font-weight:700;">53.4%</td><td class="num">83.3%</td><td class="num" style="color:#be123c;font-weight:700;">53.4%</td><td class="num" style="color:#be123c;font-weight:700;">26.2 pts</td></tr>
      <tr><td><strong>Stochastic EV</strong> (18 / 4 / 18)</td><td class="num">91.7%</td><td class="num">87.6%</td><td class="num">79.4%</td><td class="num">75.8%</td><td class="num" style="color:#0369a1;font-weight:700;">85.7%</td><td class="num">75.8%</td><td class="num">3.8 pts</td></tr>
      <tr><td><strong>Robust CVaR</strong> (8 / 4 / 28)</td><td class="num">87.7%</td><td class="num">85.1%</td><td class="num"><strong>80.0%</strong></td><td class="num" style="color:#047857;font-weight:700;"><strong>79.6%</strong></td><td class="num">84.4%</td><td class="num" style="color:#047857;font-weight:700;">79.6%</td><td class="num" style="color:#047857;font-weight:700;">7.1 pts</td></tr>
      <tr style="background:#f0f9ff;"><td><em>Column Best Utopia ${I('Q^*(\\omega)')}</em></td><td class="num"><em>94.8%</em></td><td class="num"><em>88.9%</em></td><td class="num"><em>80.0%</em></td><td class="num"><em>79.6%</em></td><td colspan="3" style="font-size:7.6pt;color:#0369a1;">Regret = (Column Best) − (Your Plan&rsquo;s Score)</td></tr>
    </tbody>
  </table>
  <p>
    Check the Deterministic row&rsquo;s Regret in Flood: Utopia best is ${I('79.6\\%')}, Deterministic got ${I('53.4\\%')}, so its hindsight regret is ${I('79.6 - 53.4 = \\mathbf{26.2\\text{ pts}}')}!
    In linear math, minimizing worst-case regret uses just ONE scalar variable ${I('R')} and 4 simple lines:
    ${I('\\min R \\;\\text{ s.t. }\\; R \\ge Q^*(\\omega) - Q(x, \\omega)\\;\\forall \\omega')}.
  </p>

  <h3>B. Value-at-Risk (VaR) vs. Conditional Value-at-Risk (${I('\\text{CVaR}_\\alpha')}) Made Crystal Clear</h3>
  <div class="box box-sky">
    <div class="box-title">The 10-Day Sorting Intuition for VaR and CVaR (${I('\\alpha = 80\\%')})</div>
    Imagine sorting 10 simulated weather days from <strong>worst to best</strong> service level:
    <code>[53%, 64%, 76%, 80%, 84%, 88%, 90%, 92%, 94%, 95%]</code>.
    <ul style="margin:3px 0 0 0;">
      <li><strong>VaR (Value-at-Risk at 80%):</strong> The cutoff of the worst 20% (2nd worst day) = <strong>64%</strong>. Problem: VaR is blind to how bad Day 1 is (whether Day 1 is 63% or a catastrophic 10%, VaR stays 64%!) and VaR is <em>non-convex</em>!</li>
      <li><strong>CVaR (Conditional Value-at-Risk at 80%):</strong> The <strong>average of ALL days in the worst 20% tail</strong> = ${I('(53\\% + 64\\%)/2 = \\mathbf{58.5\\%}')}! CVaR cares deeply about extreme catastrophes AND is 100% convex!</li>
    </ul>
  </div>
  <p>
    <strong>The Rockafellar–Uryasev Linearization Miracle (2000):</strong> How do you ask an LP solver to maximize the average of the worst 20% of scenarios <em>without sorting</em>?
    Introduce one threshold knob ${I('\\eta')} (which automatically converges to VaR!) and one shortfall knob ${I('v_\\omega \\ge 0')} per scenario capturing how far scenario ${I('\\omega')} falls below ${I('\\eta')}:
  </p>
  ${D('\\text{CVaR}_\\alpha\\big(Q(x, \\omega)\\big) \\;=\\; \\max_{\\eta,\\; v_\\omega \\ge 0}\\; \\left\\{ \\eta \\;-\\; \\frac{1}{1 - \\alpha} \\sum_{\\omega \\in \\Omega} p_\\omega\\, v_\\omega \\;:\\; v_\\omega \\ge \\eta - Q(x, \\omega)\\;\\forall \\omega \\right\\}.')}
  <p>
    Test it on our 10 sorted days with ${I('\\alpha = 0.80')} (so ${I('1/(1-\\alpha) = 5')} and each day has ${I('p_\\omega = 0.1')}):
    Set ${I('\\eta = 64\\%')}. Only Day 1 falls below 64%, by ${I('v_1 = 64 - 53 = 11\\%')}; all other ${I('v_2=\\dots=v_{10}=0')}.
    Plug in: ${I('64 - 5 \\times (0.1 \\times 11) = 64 - 5.5 = \\mathbf{58.5\\%}')} — <strong>the EXACT average of the worst 2 days, computed with pure linear algebra!</strong>
  </p>

  <h2><span class="num-tag">5.</span> Ready-to-Run Pyomo / Gurobi CVaR Implementation</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · LINEAR ROCKAFELLAR-URYASEV CVaR IN PYOMO</div>
<pre class="code-pre">m.eta = pyo.Var()                                    # automatically equals VaR at optimum!
m.v   = pyo.Var(Omega, domain=pyo.NonNegativeReals)  # shortfall below eta in storm w
m.cvar_cut = pyo.Constraint(Omega, rule=lambda m, w: m.v[w] >= m.eta - Q_expr(m, w))

cvar_term = m.eta - (1.0 / (1.0 - alpha)) * sum(prob[w] * m.v[w] for w in Omega)
ev_term   = sum(prob[w] * Q_expr(m, w) for w in Omega)
# Blend expected value with tail-risk CVaR using risk aversion slider lambda in [0, 1]
m.obj = pyo.Objective(expr=(1 - lam) * ev_term + lam * cvar_term, sense=pyo.maximize)</pre>
  </div>
  `,
  'DS #4 · Weather-Resilient Planning (Beginner Deep Dive)'
);
