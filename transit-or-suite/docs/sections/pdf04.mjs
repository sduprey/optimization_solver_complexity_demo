import { D, I, wrapDoc } from './shared.mjs';

export const pdf04 = wrapDoc(
  '04 · Incident Field Staff Dispatch — Assignment, Graph Theory & Location-Allocation',
  '#f43f5e',
  'WORKSTREAM DS #5 · EMERGENCY DISPATCH & LOCATION-ALLOCATION MONOGRAPH',
  'From shortest-path transit graphs and Total Unimodularity (why pure assignment solves as an LP via the Hungarian Algorithm) to Maximal Covering Location (MCLP), Branch-and-Bound pruning under SLA T_max, and dynamic multi-incident routing.',
  ['Floyd–Warshall & Dijkstra', 'Bipartite Assignment MIP', 'Total Unimodularity Proof', 'Hungarian Algorithm', 'Maximal Covering (MCLP)', 'Branch-and-Bound'],
  `
  <h2><span class="num-tag">1.</span> Plain-English Story: The Hidden Cost of "Send the Closest Unit"</h2>
  <p>
    During evening peak hour, a cascade of incidents erupts across our 12-station, 3-line network:
    <strong>S6 (North Stadium)</strong> reports a Severity-10 <em>Crowd Surge</em> requiring a <strong>Safety</strong> officer;
    <strong>S5 (East Depot)</strong> suffers a Severity-9 <em>Switch Signal Fault</em> requiring a <strong>Tech</strong> engineer;
    <strong>S10 (Tech Park)</strong> has a <em>Power Sub-Station Trip</em> (Tech);
    <strong>S9 (South Harbor)</strong> flags a <em>Platform Safety Alert</em> (Safety); and
    <strong>S12 (Airport Rail)</strong> has an <em>Info Display Blackout</em> (Info).
  </p>
  <p>
    Traditional radio dispatch operates <strong>FIFO Greedy ("send whoever is nearest")</strong>. Look what goes wrong:
  </p>
  <ul>
    <li><strong>Unit Alpha (Tech)</strong> sitting at Central Hub S3 is closest to S6 (North Stadium) — so Greedy sends a scarce electrical technician to manage a football crowd, leaving S5&rsquo;s Switch Signal Fault to an unqualified Info agent!</li>
    <li><strong>Global Bottlenecks:</strong> Because Greedy makes irrevocable local decisions one call at a time, it achieves only <strong>65.0% weighted severity coverage</strong> and <strong>0% skill match</strong> on our default crisis!</li>
    <li><strong>Exact Assignment MIP</strong> looks at <em>every</em> agent-to-incident pair globally and immediately finds a bijection with <strong>100.0% coverage, 100% skill match, and 6.0 min average response</strong> — in <strong>0.53 ms</strong>!</li>
  </ul>

  <h2><span class="num-tag">2.</span> Step 1: Computing Network Travel Times on the Transit Graph</h2>
  <p>
    Field agents do not fly in straight Euclidean lines — they travel along rail links, emergency access corridors, or city roads represented as a weighted graph ${I('G = (V, E, w)')} where each edge ${I('(u, v) \\in E')} has travel time ${I('w_{uv} > 0')} minutes.
  </p>
  <p>
    Before running the optimizer, we compute the exact shortest-path travel-time matrix ${I('t_{u,v}')} between every pair of stations using either <strong>Dijkstra&rsquo;s Algorithm</strong> (${I('O((|V|+|E|)\\log|V|)')} per source) or <strong>Floyd–Warshall Dynamic Programming</strong> (${I('O(|V|^3)')}):
  </p>
  ${D('d_{ij}^{(k)} \\;=\\; \\min\\Big( d_{ij}^{(k-1)},\\; d_{ik}^{(k-1)} + d_{kj}^{(k-1)} \\Big) \\qquad (k = 1, \\dots, |V|).')}
  <p>
    Intuitively, ${I('d_{ij}^{(k)}')} is the fastest travel time from station ${I('i')} to station ${I('j')} using only intermediate transfer hubs from ${I('\\{1,\\dots,k\\}')}.
    For our 12-station network, ${I('12^3 = 1{,}728')} operations run in under 0.05 ms and stay updated instantly whenever a flooded track segment increases edge weight ${I('w_{uv}')}.
  </p>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Step 2: Exact Bipartite Assignment &amp; Max-Coverage MIP</h2>
  <p>
    Define binary variable ${I('x_{a,i} \\in \\{0,1\\}')} equal to 1 if field agent ${I('a \\in A')} is dispatched to active incident ${I('i \\in I')}.
    Define the net utility score of assigning agent ${I('a')} to incident ${I('i')} as:
  </p>
  ${D('U_{a,i} \\;=\\; \\underbrace{12\\, w_i}_{\\text{Severity priority}} \\;+\\; \\underbrace{\\beta\\,\\mathbb{1}[\\text{skill}_a = \\text{req}_i]}_{\\text{Skill match bonus}} \\;-\\; \\underbrace{\\gamma\\, t_{a,i}}_{\\text{Travel time penalty}}.')}
  <p>The optimization problem is a <strong>Maximum-Weight Bipartite Matching with SLA Filtering</strong>:</p>
  ${D('\\begin{aligned} \\max_{x}\\quad & \\sum_{a \\in A} \\sum_{i \\in I} U_{a,i}\\, x_{a,i} \\\\ \\text{s.t.}\\quad & (1)\\quad \\sum_{i \\in I} x_{a,i} \\le 1 && \\forall a \\in A \\quad (\\text{each agent dispatched at most once}) \\\\ & (2)\\quad \\sum_{a \\in A} x_{a,i} \\le 1 && \\forall i \\in I \\quad (\\text{at most one primary unit per incident}) \\\\ & (3)\\quad x_{a,i} = 0 && \\forall (a,i) : t_{a,i} > T_{\\max} \\quad (\\text{strict SLA filter}) \\\\ & (4)\\quad x_{a,i} \\in \\{0, 1\\}. \\end{aligned}')}

  <h2><span class="num-tag">4.</span> Deep Mathematical Jewel: Total Unimodularity &amp; The Hungarian Algorithm</h2>
  <p>
    Most Integer Linear Programs are NP-Hard — yet the pure Assignment Problem above solves in <strong>polynomial time</strong>! Why? The answer is one of the most beautiful theorems in combinatorial optimization.
  </p>
  <div class="box box-sky">
    <div class="box-title">Theorem — Total Unimodularity (Hoffman &amp; Kruskal, 1956)</div>
    A matrix ${I('M')} with entries in ${I('\\{-1, 0, +1\\}')} is called <strong>Totally Unimodular (TU)</strong> if every square submatrix of ${I('M')} has determinant ${I('\\det(B) \\in \\{-1, 0, +1\\}')}.
    <br/><strong>Consequence:</strong> Whenever ${I('M')} is TU and the right-hand side ${I('b')} is integer, by Cramer&rsquo;s Rule (${I('x_B = B^{-1} b = \\frac{\\mathrm{adj}(B)\\,b}{\\det(B)}')}), <strong>every single vertex of the LP polytope ${I('\\{x \\ge 0 : Mx \\le b\\}')} is automatically 100% integer!</strong>
    <br/><strong>Why Bipartite Assignment is TU:</strong> Each column of ${I('x_{a,i}')} has exactly two 1s — one in the agent block (1) and one in the incident block (2). Every bipartite node-edge incidence matrix is provably TU! Thus you can drop ${I('x_{a,i} \\in \\{0,1\\}')}, solve a continuous LP (or the ${I('O(n^3)')} <strong>Hungarian Primal-Dual Algorithm</strong> maintaining dual potentials ${I('u_a + v_i \\ge U_{a,i}')}), and get an exact binary dispatch automatically!
  </div>

  <h3>When Does Total Unimodularity Break? (Real-World DS #5 Extensions)</h3>
  <p>
    In live transit crisis management, three real operational requirements immediately break Total Unimodularity and require a genuine <strong>MIP Branch-and-Bound solver</strong> (like Gurobi or HiGHS):
  </p>
  <ol>
    <li><strong>Multi-Agent Safety Teams:</strong> A severe stadium riot requires <em>both</em> 2 Safety officers AND 1 Info agent simultaneously (${I('\\sum_{a \\in A_{\\text{safe}}} x_{ai} = 2 y_i')}).</li>
    <li><strong>Pre-Incident Standby Staging — Maximal Covering Location Problem (MCLP):</strong> Before incidents happen, where should you park 6 roving units so the maximum share of station risk ${I('r_i')} lies within ${I('T_{\\max} = 8\\text{ min}')}?
      ${D('\\max_{y, z \\in \\{0,1\\}}\\; \\sum_{i \\in V} r_i\\, y_i \\qquad \\text{s.t.}\\quad y_i \\le \\sum_{j:\\, t_{ji} \\le T_{\\max}} z_j \\quad (\\forall i), \\qquad \\sum_{j \\in V} z_j \\le P_{\\text{units}}.')}
      MCLP is classically <strong>NP-Hard</strong> (generalizes Set Cover!), yet Gurobi solves 200-station transit networks in under 0.5 seconds!</li>
    <li><strong>Sequential Multi-Incident Chaining (VRPTW):</strong> When incidents outnumber agents, one Tech unit repairs S10 (15 min), then rides 8 min to S5 — introducing subtour-elimination and time-window Big-M constraints.</li>
  </ol>

  <div class="page-break"></div>
  <h2><span class="num-tag">5.</span> Worked Crisis Table &amp; How Our Live Browser B&amp;B Solver Prunes</h2>
  <p>
    Look at the exact comparison on our default 5-incident crisis (${I('T_{\\max} = 12\\text{ min}')}):
  </p>
  <table>
    <thead>
      <tr><th>Incident Station</th><th>Required Skill &amp; Sev.</th><th>Greedy FIFO Dispatch</th><th>OR Optimal MIP Dispatch</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>S6 · North Stadium</strong></td><td>Safety (Sev 10)</td><td style="color:#be123c;">Unit Delta (Tech, 3m) — MISMATCH!</td><td style="color:#047857;font-weight:700;">Unit Bravo (Safety, 10m) — MATCH ✓</td></tr>
      <tr><td><strong>S5 · East Depot</strong></td><td>Tech (Sev 9)</td><td style="color:#be123c;">Unit Charlie (Info, 4m) — MISMATCH!</td><td style="color:#047857;font-weight:700;">Unit Alpha (Tech, 8m) — MATCH ✓</td></tr>
      <tr><td><strong>S12 · Airport Rail</strong></td><td>Info (Sev 7)</td><td style="color:#be123c;">Unit Echo (Safety, 5m) — MISMATCH!</td><td style="color:#047857;font-weight:700;">Unit Charlie (Info, 4m) — MATCH ✓</td></tr>
      <tr><td><strong>S10 · Tech Park</strong></td><td>Tech (Sev 8)</td><td style="color:#be123c;">Unit Bravo (Safety, 4m) — MISMATCH!</td><td style="color:#047857;font-weight:700;">Unit Delta (Tech, 4m) — MATCH ✓</td></tr>
      <tr><td><strong>S9 · South Harbor</strong></td><td>Safety (Sev 8)</td><td style="color:#be123c;">Unit Alpha (Tech, 7m) — MISMATCH!</td><td style="color:#047857;font-weight:700;">Unit Echo (Safety, 4m) — MATCH ✓</td></tr>
    </tbody>
  </table>

  <div class="algo">
    <div class="algo-hdr">ALGORITHM — BRANCH-AND-BOUND WITH SUFFIX UPPER-BOUND PRUNING (Browser Engine)</div>
    1. Precompute optimistic upper bound per remaining incident: ${I('\\text{suffixUB}[k] = \\sum_{i=k}^{|I|-1} (12 w_i + \\beta)')}.<br/>
    2. At depth ${I('k')}, sort feasible unused agents by ${I('U_{a,k}')} descending <span class="cm">// finds strong incumbent fast!</span><br/>
    3. <span class="kw">PRUNE</span> immediately if ${I('\\text{currentScore} + \\text{suffixUB}[k] \\le \\text{bestScore}')} <span class="cm">// cannot beat incumbent!</span><br/>
    4. Certifies global optimum across 6 agents × 5–6 incidents in <strong>&lt; 0.6 ms</strong>!
  </div>

  <h2><span class="num-tag">6.</span> Ready-to-Run Pyomo / Gurobi Incident Dispatch &amp; MCLP Code</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · PYOMO INCIDENT DISPATCH MIP</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel()
feasible_pairs = [(a, i) for a in Agents for i in Incidents if dist[home[a], i] <= T_max]
m.x = pyo.Var(feasible_pairs, domain=pyo.Binary)

m.one_per_agent = pyo.Constraint(Agents, rule=lambda m, a:
    sum(m.x[a, i] for (aa, i) in feasible_pairs if aa == a) <= 1)
m.one_per_inc   = pyo.Constraint(Incidents, rule=lambda m, i:
    sum(m.x[a, i] for (a, ii) in feasible_pairs if ii == i) <= 1)

m.obj = pyo.Objective(
    expr=sum((12 * sev[i] + (28 if skill[a] == req[i] else -10) - 2.2 * dist[home[a], i]) * m.x[a, i]
             for (a, i) in feasible_pairs),
    sense=pyo.maximize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  'DS #5 · Incident Field Staff Dispatch (Assignment & MCLP)'
);
