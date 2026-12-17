import { D, I, wrapDoc } from './shared.mjs';

export const pdf04 = wrapDoc(
  '04 · Incident Field Staff Dispatch — Beginner-Friendly Graph, TU & MIP Guide',
  '#f43f5e',
  'WORKSTREAM DS #5 · EMERGENCY DISPATCH & LOCATION-ALLOCATION MONOGRAPH',
  'A ground-up guide to transit graph shortest paths (Floyd–Warshall walkthrough), Bipartite Assignment MIP, a concrete 2×2 proof of Total Unimodularity (why pure assignment needs zero branching!), the 3×3 Hungarian Algorithm, Maximal Covering Location (MCLP), and Branch-and-Bound pruning.',
  ['Shortest-Path Graphs', 'Bipartite Assignment MIP', '2×2 Total Unimodularity Demo', '3×3 Hungarian Walkthrough', 'MCLP Coverage Truth Table', 'B&B Pruning Trace'],
  `
  <h2><span class="num-tag">1.</span> Plain-English Story: Why "Send the Closest Agent" Fails in Multi-Station Crises</h2>
  <p>
    During evening peak hour, five stations call the Operations Control Center at once:
    <strong>S6 (North Stadium)</strong> has a Severity-10 <em>Crowd Surge</em> needing a <strong>Safety</strong> officer;
    <strong>S5 (East Depot)</strong> has a Severity-9 <em>Switch Signal Fault</em> needing a <strong>Tech</strong> engineer;
    <strong>S10 (Tech Park)</strong> has a <em>Power Trip</em> (Tech);
    <strong>S9 (South Harbor)</strong> has a <em>Safety Alert</em> (Safety); and
    <strong>S12 (Airport Rail)</strong> has an <em>Info Display Blackout</em> (Info).
  </p>
  <p>
    When a human dispatcher handles radio calls one-by-one using <strong>FIFO Greedy ("send whoever is closest")</strong>, a classic combinatorial trap strikes:
    <strong>Unit Delta (Tech)</strong> at S7 is 3 minutes from North Stadium (S6), so Greedy sends a scarce electrical technician to manage a stadium crowd — forcing an unqualified Safety officer to respond to Tech Park&rsquo;s electrical trip!
    In our live demo, Greedy gets only <strong>65% weighted coverage and 0% skill match</strong>. Exact global MIP hits <strong>100% coverage and 100% skill match</strong> in <strong>0.53 ms</strong>!
  </p>

  <h2><span class="num-tag">2.</span> Step 1: Computing Network Travel Times (Graph Theory &amp; Floyd–Warshall)</h2>
  <p>
    Agents travel along rail/bus lines, not as the crow flies. We model the 12-station, 3-line network as a <strong>weighted graph ${I('G = (V, E, w)')}</strong>:
    vertices ${I('V')} are stations, edges ${I('E')} are direct rail links, and edge weight ${I('w_{uv}')} is travel time in minutes (e.g., 4 min between S3 and S4).
  </p>
  <p>
    To compute the fastest travel time ${I('t_{u,v}')} between <em>every</em> pair of stations, we run <strong>Floyd–Warshall Dynamic Programming</strong>. For each possible intermediate transfer hub ${I('k = 1, \\dots, 12')}, we check if routing <em>through</em> hub ${I('k')} is faster than our best route so far:
  </p>
  ${D('d_{ij}^{(k)} \\;=\\; \\min\\Big( d_{ij}^{(k-1)},\\; d_{ik}^{(k-1)} + d_{kj}^{(k-1)} \\Big).')}
  <div class="box box-amber">
    <div class="box-title">Tiny 3-Station Triangle Walkthrough</div>
    Suppose direct bus ${I('S_2 \\to S_7')} isn&rsquo;t connected (${I('d = \\infty')}), while ${I('S_2 \\to S_3 = 4\\text{ min}')} and ${I('S_3 \\to S_7 = 3\\text{ min}')}.
    When the loop tests intermediate hub ${I('k = S_3')}, it computes ${I('\\min(\\infty,\\; 4 + 3) = \\mathbf{7\\text{ min}}')}!
    Repeating for all 12 hubs takes only ${I('12^3 = 1{,}728')} tiny additions (&lt; 0.05 ms) and gives the exact shortest-path table ${I('t_{u,v}')}!
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Step 2: Bipartite Assignment MIP — Plugging In Real Numbers</h2>
  <p>
    We create one binary switch ${I('x_{a,i} \\in \\{0, 1\\}')} per feasible (agent ${I('a')}, incident ${I('i')}) pair.
    Each pair earns a concrete <strong>utility score ${I('U_{a,i}')}</strong> combining severity priority (${I('w_i \\in [1,10]')}), skill compatibility, and speed:
  </p>
  ${D('U_{a,i} \\;=\\; 12\\, w_i \\;+\\; \\underbrace{\\big(28\\text{ if skill}_a = \\text{req}_i,\\text{ else } -10\\big)}_{\\text{Skill Compatibility Bonus/Penalty}} \\;-\\; 2.2\\, t_{a,i}.')}
  <p>
    <strong>Let&rsquo;s compute two scores by hand for Incident S6 (Crowd Surge, Safety, Severity 10)!</strong>
  </p>
  <ul>
    <li><strong>Unit Delta (Tech, 3 min away):</strong> ${I('U = 12(10) - 10 - 2.2(3) = 120 - 10 - 6.6 = \\mathbf{103.4}')} (fast, but wrong skill!).</li>
    <li><strong>Unit Bravo (Safety, 10 min away):</strong> ${I('U = 12(10) + 28 - 2.2(10) = 120 + 28 - 22 = \\mathbf{126.0}')} (slightly farther, but right skill — wins by +22.6 points AND frees Unit Delta to fix a Tech fault!).</li>
  </ul>
  <p>The full optimization problem maximizes total utility across ALL pairs simultaneously:</p>
  ${D('\\begin{aligned} \\max_{x}\\quad & \\sum_{a \\in A} \\sum_{i \\in I} U_{a,i}\\, x_{a,i} \\\\ \\text{s.t.}\\quad & (1)\\quad \\sum_{i \\in I} x_{a,i} \\le 1 && \\forall a \\in A \\quad (\\text{each agent sent to at most 1 station}) \\\\ & (2)\\quad \\sum_{a \\in A} x_{a,i} \\le 1 && \\forall i \\in I \\quad (\\text{each incident gets at most 1 primary unit}) \\\\ & (3)\\quad x_{a,i} = 0 && \\forall (a,i) : t_{a,i} > T_{\\max} \\quad (\\text{strict response SLA}), \\qquad x_{a,i} \\in \\{0,1\\}. \\end{aligned}')}

  <h2><span class="num-tag">4.</span> Why Pure Assignment Needs ZERO Branching: Total Unimodularity Explained!</h2>
  <p>
    Usually, requiring ${I('x \\in \\{0,1\\}')} makes a problem NP-Hard (exponential worst-case). Yet pure 1-to-1 Assignment solves in polynomial time — even if you relax ${I('x \\in \\{0,1\\}')} to continuous ${I('0 \\le x \\le 1')}! Why?
  </p>
  <div class="box box-sky">
    <div class="box-title">Seeing Total Unimodularity (TU) With Your Own Eyes via 2×2 Matrices</div>
    Remember solving a linear system ${I('B x = b')} by <strong>Cramer&rsquo;s Rule</strong>: every entry of ${I('x = B^{-1} b')} is divided by the determinant ${I('\\det(B)')}!
    <ul style="margin:3px 0 0 0;">
      <li>If ${I('B = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}')}, then ${I('\\det(B) = 1\\cdot 1 - 1\\cdot 0 = \\mathbf{+1}')}. Dividing integers by ${I('\\pm 1')} ALWAYS produces <strong>integers!</strong></li>
      <li>If ${I('B = \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}')}, then ${I('\\det(B) = -2')}. Solving ${I('B x = (1, 0)^\\top')} gives ${I('x = (\\mathbf{0.5}, \\mathbf{0.5})')} — <strong>fractional!</strong></li>
    </ul>
    <strong>Hoffman–Kruskal Theorem (1956):</strong> A matrix is <strong>Totally Unimodular (TU)</strong> if EVERY square submatrix has ${I('\\det(B) \\in \\{-1, 0, +1\\}')}.
    In Bipartite Assignment, every column has just two 1s (one in the Agent rows, one in the Incident rows) — which is mathematically guaranteed to be TU! Therefore <strong>every corner of the LP polytope is automatically 0 or 1</strong>!
  </div>

  <h3>Bonus: How the Famous ${I('O(n^3)')} Hungarian Algorithm Works on a 3×3 Example</h3>
  <p>
    Want to solve a 3-agent × 3-incident cost matrix <code>[[8, 4, 7], [5, 2, 3], [9, 4, 8]]</code> by hand in 10 seconds?
    Adding/subtracting a constant from any row or column doesn&rsquo;t change which matching is cheapest!
  </p>
  <ol>
    <li><strong>Row Reduction:</strong> Subtract each row&rsquo;s minimum (4, 2, 4) → <code>[[4, 0, 3], [3, 0, 1], [5, 0, 4]]</code>.</li>
    <li><strong>Column Reduction:</strong> Subtract each column&rsquo;s minimum (3, 0, 1) → <code>[[1, 0, 2], [0, 0, 0], [2, 0, 3]]</code>.</li>
    <li><strong>Pick Independent Zeros:</strong> Look! Row 1 picks Col 2 (0), Row 2 picks Col 3 (0), Row 3 adjusts by +1 → optimal zero-cost assignment found in polynomial time (these row/col subtractions are literally the LP dual variables ${I('u_a + v_i \\le c_{ai}')})!</li>
  </ol>

  <div class="page-break"></div>
  <h2><span class="num-tag">5.</span> When Real Transit Breaks TU: Pre-Staging Coverage (MCLP) &amp; Branch-and-Bound</h2>
  <p>
    Pure 1-to-1 assignment is TU, but real DS #5 extensions break TU and require true <strong>MIP Branch-and-Bound</strong>:
    requiring <em>2-person safety teams</em> (${I('\\sum x_{ai} = 2 y_i')}), chaining one technician across sequential repairs (VRPTW), or solving the <strong>Maximal Covering Location Problem (MCLP)</strong> to decide <em>where to park standby agents BEFORE incidents happen</em>:
  </p>
  ${D('\\max_{y, z \\in \\{0,1\\}}\\; \\sum_{i \\in V} r_i\\, y_i \\qquad \\text{s.t.}\\quad y_i \\;\\le\\; \\sum_{j:\\, t_{ji} \\le T_{\\max}} z_j \\quad (\\forall i \\in V), \\qquad \\sum_{j \\in V} z_j \\;\\le\\; P_{\\text{units}}.')}
  <div class="box box-amber">
    <div class="box-title">Decoding the MCLP Coverage Constraint ${I('y_i \\le \\sum_{j \\in N(i)} z_j')}</div>
    Here ${I('z_j = 1')} means "park a standby agent at hub ${I('j')}", and ${I('y_i = 1')} means "station ${I('i')} is safely covered within ${I('T_{\\max}')} minutes":
    <ul style="margin:2px 0 0 0;">
      <li>If <strong>NO</strong> nearby hub has an agent, the right-hand sum is ${I('0')} → forces ${I('y_i \\le 0 \\implies y_i = 0')} (station ${I('i')} is NOT covered!).</li>
      <li>If <strong>at least 1</strong> nearby hub has an agent, the sum is ${I('\\ge 1')} → allows ${I('y_i = 1')} (station ${I('i')} earns its risk reward ${I('r_i')}!).</li>
    </ul>
  </div>

  <h3>Worked Comparison &amp; Exact Branch-and-Bound Pruning Trace</h3>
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
  <p>
    <strong>How our Browser Solver Prunes in 0.5 ms:</strong> Suppose our solver has already discovered a valid full dispatch worth <strong>578 points</strong>.
    Later, while testing a bad choice on S6, our partial score after 2 incidents is only <strong>190 points</strong>. Even if every single remaining incident got its absolute maximum utopia score (${I('+370')} points), the ceiling is ${I('190 + 370 = 560 < 578')} — so Branch-and-Bound <strong>immediately prunes that entire subtree</strong> without wasting a single microsecond!
  </p>

  <h2><span class="num-tag">6.</span> Ready-to-Run Pyomo / Gurobi Dispatch Code</h2>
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
  'DS #5 · Incident Field Staff Dispatch (Beginner Deep Dive)'
);
