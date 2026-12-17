import { D, I, wrapDoc } from './shared.mjs';

export const pdf04 = wrapDoc(
  '04 · Incident Field Staff Dispatch — Rigorous Graph, TU, Hungarian & MCLP Monograph',
  '#f43f5e',
  'WORKSTREAM DS #5 · EMERGENCY DISPATCH & LOCATION-ALLOCATION MONOGRAPH',
  'Complete proofs and algorithms for real-time field staff dispatch: inductive correctness of Floyd–Warshall, complete 4-line inductive proof of Bipartite Total Unimodularity (Ghouila–Houri + Hoffman–Kruskal), the exact Primal-Dual Hungarian Algorithm with a fully verified 3×3 matrix solve, fractional-vertex proof that MCLP is NOT TU, and Branch-and-Bound pruning.',
  ['Floyd–Warshall Induction Proof', 'Ghouila–Houri TU Proof', 'Hoffman–Kruskal Theorem', 'Primal-Dual Hungarian', 'MCLP Fractional Counterexample', 'Branch-and-Bound'],
  `
  <h2><span class="num-tag">1.</span> Shortest-Path Transit Graph &amp; Inductive Proof of Floyd–Warshall</h2>
  <p>
    Model the transit network as a positively weighted undirected graph ${I('G = (V, E, w)')} with ${I('|V| = n')} stations and edge travel times ${I('w_{uv} > 0')}.
    Before solving any dispatch MIP, we require the all-pairs shortest-path travel-time matrix ${I('t_{u,v}')}.
    Label vertices ${I('\\{1, 2, \\dots, n\\}')} and define ${I('d_{ij}^{(k)}')} as the minimum travel time of a path from ${I('i')} to ${I('j')} whose <em>strictly intermediate</em> vertices belong to ${I('\\{1, \\dots, k\\}')}.
  </p>
  ${D('d_{ij}^{(0)} = \\begin{cases} 0 & i = j \\\\ w_{ij} & (i,j) \\in E \\\\ +\\infty & \\text{otherwise}, \\end{cases} \\qquad d_{ij}^{(k)} = \\min\\Big(d_{ij}^{(k-1)},\\; d_{ik}^{(k-1)} + d_{kj}^{(k-1)}\\Big) \\quad (k = 1,\\dots,n).')}
  <p>
    <strong>Inductive Proof of Correctness:</strong> Base case ${I('k=0')} uses no intermediate vertices (exact direct edges).
    Inductive step: any simple shortest path ${I('P')} from ${I('i')} to ${I('j')} using intermediates in ${I('\\{1,\\dots,k\\}')} either (a) never visits ${I('k')} — so its optimal length is ${I('d_{ij}^{(k-1)}')} — or (b) visits ${I('k')} exactly once (since ${I('w > 0')} precludes negative cycles), splitting into two optimal subpaths ${I('i \\rightsquigarrow k')} and ${I('k \\rightsquigarrow j')} with intermediates in ${I('\\{1,\\dots,k-1\\}')} of total length ${I('d_{ik}^{(k-1)} + d_{kj}^{(k-1)}')}. Taking the minimum proves ${I('d_{ij}^{(n)} = t_{i,j}')} in ${I('\\Theta(n^3)')} time. <strong>Q.E.D.</strong>
  </p>

  <h2><span class="num-tag">2.</span> Bipartite Assignment MIP &amp; Exact Proof of Total Unimodularity (TU)</h2>
  <p>
    Given field agents ${I('a \\in A')}, active incidents ${I('i \\in I')}, SLA threshold ${I('T_{\\max}')}, and feasible set ${I('E_F = \\{(a,i) : t_{a,i} \\le T_{\\max}\\}')}, maximize total utility ${I('U_{a,i} = 12 w_i + \\beta\\,\\mathbb{1}[\\text{skill}_a=\\text{req}_i] - \\gamma t_{a,i}')}:
  </p>
  ${D('\\begin{aligned} \\max_{x}\\quad & \\sum_{(a,i) \\in E_F} U_{a,i}\\, x_{a,i} \\qquad \\text{s.t.}\\quad \\sum_{i:(a,i)\\in E_F} x_{a,i} \\le 1 \\;(\\forall a \\in A), \\qquad \\sum_{a:(a,i)\\in E_F} x_{a,i} \\le 1 \\;(\\forall i \\in I), \\qquad x_{a,i} \\in \\{0, 1\\}. \\end{aligned}')}

  <div class="box box-sky">
    <div class="box-title">Theorem 1 (Total Unimodularity of Bipartite Incidence Matrices — Complete Inductive Proof)</div>
    Let ${I('M')} be the constraint matrix of the assignment problem above (rows partitioned into agent rows ${I('R_A')} and incident rows ${I('R_I')}). We prove by induction on ${I('k')} that <strong>every ${I('k \\times k')} square submatrix ${I('B')} of ${I('M')} has ${I('\\det(B) \\in \\{-1, 0, +1\\}')}</strong>:
    <ul style="margin:3px 0 0 0;">
      <li><strong>Base case (${I('k = 1')}):</strong> Every entry of ${I('M')} lies in ${I('\\{0, 1\\}')}, so ${I('\\det(B) \\in \\{0, 1\\}')}.</li>
      <li><strong>Inductive step (${I('k \\ge 2')}):</strong> Take any ${I('k \\times k')} submatrix ${I('B')}. Since each column of ${I('M')} has at most one 1 in ${I('R_A')} and at most one 1 in ${I('R_I')}, examine the column sums of ${I('B')}:
        <br/>&nbsp;&nbsp;(i) <em>Some column of ${I('B')} is all zeros:</em> then ${I('\\det(B) = 0')}.
        <br/>&nbsp;&nbsp;(ii) <em>Some column of ${I('B')} has exactly one 1:</em> cofactor (Laplace) expansion along that column gives ${I('\\det(B) = \\pm \\det(B\')')} where ${I('B\'')} is ${I('(k-1)\\times(k-1)')}; by the inductive hypothesis, ${I('\\det(B) \\in \\{-1, 0, +1\\}')}.
        <br/>&nbsp;&nbsp;(iii) <em>Every column of ${I('B')} has exactly two 1s:</em> then every column has one 1 in ${I('R_A \\cap B')} and one 1 in ${I('R_I \\cap B')}! Therefore ${I('\\sum_{r \\in R_A \\cap B} B_r - \\sum_{r \\in R_I \\cap B} B_r = \\mathbf{0}^\\top')} — the rows of ${I('B')} are linearly dependent, so ${I('\\det(B) = 0')}! <strong>Q.E.D.</strong></li>
    </ul>
    <strong>Corollary (Hoffman–Kruskal Theorem):</strong> Because ${I('M')} is TU and right-hand side ${I('b = \\mathbf{1}')} is integer, for any LP basis ${I('B')} we have ${I('B^{-1} = \\frac{1}{\\det(B)}\\,\\mathrm{adj}(B) \\in \\mathbb{Z}^{m\\times m}')} (since ${I('\\det(B) = \\pm 1')}). Thus every basic feasible solution ${I('x_B = B^{-1} b')} is <strong>guaranteed integer ${I('\\{0,1\\}')}</strong> — no Branch-and-Bound needed!
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> The Exact Primal-Dual Hungarian Algorithm (Kuhn–Munkres, ${I('O(n^3)')})</h2>
  <p>
    Write the LP relaxation of minimum-cost complete assignment (${I('\\min \\sum_{a,i} c_{ai} x_{ai}')} s.t. ${I('\\sum_i x_{ai}=1,\\; \\sum_a x_{ai}=1,\\; x \\ge 0')}) and its exact <strong>Dual LP</strong> with node potentials ${I('u_a, v_i \\in \\mathbb{R}')}:
  </p>
  ${D('\\text{(Dual LP)}\\quad \\max_{u, v}\\; \\sum_{a=1}^n u_a + \\sum_{i=1}^n v_i \\qquad \\text{s.t.}\\quad u_a + v_i \\le c_{ai} \\;\\;(\\forall a, i).')}
  <p>
    By <strong>Complementary Slackness</strong>, a matching ${I('x^*')} and dual feasible potentials ${I('(u^*, v^*)')} are jointly optimal <strong>if and only if</strong> every matched edge lies in the <strong>tight equality subgraph</strong> ${I('E_{u,v} = \\{(a,i) : u_a + v_i = c_{ai}\\}')}!
  </p>
  <div class="algo">
    <div class="algo-hdr">ALGORITHM — PRIMAL-DUAL HUNGARIAN METHOD</div>
    1. Initialize dual-feasible potentials: ${I('u_a = \\min_i c_{ai}')} (row minima), then ${I('v_i = \\min_a (c_{ai} - u_a)')} (column minima of reduced matrix ${I('\\bar{c}_{ai} = c_{ai} - u_a - v_i \\ge 0')}).<br/>
    2. Find a maximum cardinality matching ${I('M')} in the tight graph ${I('E_{u,v} = \\{(a,i) : \\bar{c}_{ai} = 0\\}')} (via augmenting paths).<br/>
    3. <span class="kw">IF</span> ${I('|M| = n')} <span class="kw">RETURN</span> ${I('M')} (certified global optimum by Strong Duality: ${I('\\sum_{(a,i)\\in M} c_{ai} = \\sum u_a + \\sum v_i')}!).<br/>
    4. <span class="kw">ELSE</span> by <strong>König&rsquo;s Theorem</strong>, let ${I('S \\subseteq A')} (alternating-tree reachable agents) and ${I('T \\subseteq I')} (reachable incidents) define a minimum vertex cover ${I('(A\\setminus S) \\cup T')} of size ${I('|M| < n')}. Compute exact dual step:<br/>
    &nbsp;&nbsp;&nbsp;${I('\\Delta = \\min_{a \\in S,\\; i \\notin T} (c_{ai} - u_a - v_i) > 0')}.<br/>
    5. Update ${I('u_a \\leftarrow u_a + \\Delta\\; (a \\in S)')} and ${I('v_i \\leftarrow v_i - \\Delta\\; (i \\in T)')} (keeps all ${I('\\bar{c}_{ai} \\ge 0')}, increases dual objective by ${I('(|S|-|T|)\\Delta > 0')}, and creates at least one new tight zero edge!). Go to Step 2.
  </div>

  <div class="box box-amber">
    <div class="box-title">Complete Verified 3×3 Worked Solve (Zero Steps Skipped!)</div>
    Cost matrix ${I('C = \\begin{pmatrix} 8 & 4 & 7 \\\\ 5 & 2 & 3 \\\\ 9 & 4 & 8 \\end{pmatrix}')}:
    <ol style="margin:2px 0 0 0;">
      <li><strong>Row minima ${I('u = (4, 2, 4)')}:</strong> ${I('C - u = \\begin{pmatrix} 4 & 0 & 3 \\\\ 3 & 0 & 1 \\\\ 5 & 0 & 4 \\end{pmatrix}')}. <strong>Col minima ${I('v = (3, 0, 1)')}:</strong> ${I('\\bar{C} = \\begin{pmatrix} 1 & 0 & 2 \\\\ 0 & 0 & 0 \\\\ 2 & 0 & 3 \\end{pmatrix}')}. Dual value = ${I('(4+2+4)+(3+0+1) = 14')}.</li>
      <li><strong>Max matching in zeros:</strong> Only size 2! (Row 1→Col 2, Row 2→Col 1; Row 3 has only Col 2 which is taken!). Alternating tree from unmatched Row 3 gives ${I('S = \\{1, 3\\}')} and ${I('T = \\{2\\}')} (notice ${I('|S| - |T| = 1 > 0')}!).</li>
      <li><strong>Exact dual step:</strong> Minimum over ${I('a \\in \\{1,3\\},\\; i \\in \\{1,3\\}')} is ${I('\\Delta = \\min(\\bar{c}_{11}, \\bar{c}_{13}, \\bar{c}_{31}, \\bar{c}_{33}) = \\min(1, 2, 2, 3) = \\mathbf{1}')}!</li>
      <li><strong>Update potentials:</strong> ${I('u \\leftarrow (5, 2, 5),\\; v \\leftarrow (3, -1, 1)')}. New reduced matrix: ${I('\\bar{C} = \\begin{pmatrix} 0 & 0 & 1 \\\\ 0 & 1 & 0 \\\\ 1 & 0 & 2 \\end{pmatrix}')}.</li>
      <li><strong>Size-3 tight matching found!</strong> Row 1→Col 1 (8), Row 2→Col 3 (3), Row 3→Col 2 (4). Total primal cost = ${I('8 + 3 + 4 = \\mathbf{15}')}. Dual objective = ${I('(5+2+5) + (3-1+1) = \\mathbf{15}')} → <strong>Primal = Dual = 15 (Certified Global Optimum!).</strong></li>
    </ol>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Why Pre-Incident Coverage (MCLP) Breaks Total Unimodularity (Explicit Proof!)</h2>
  <p>
    Before incidents erupt, where should DS #5 stage ${I('P_{\\text{units}}')} standby agents? The <strong>Maximal Covering Location Problem (MCLP)</strong> is:
  </p>
  ${D('\\max_{y, z \\in \\{0,1\\}}\\; \\sum_{i \\in V} r_i\\, y_i \\qquad \\text{s.t.}\\quad y_i \\;\\le\\; \\sum_{j \\in N(i)} z_j \\quad (\\forall i \\in V), \\qquad \\sum_{j \\in V} z_j \\;\\le\\; P_{\\text{units}},')}
  <p>
    where ${I('N(i) = \\{j : t_{ji} \\le T_{\\max}\\}')}. <strong>Counterexample proving MCLP is NOT TU:</strong>
    Consider a 3-station triangle where each hub covers itself and 1 clockwise neighbor (${I('N(1)=\\{1,3\\}, N(2)=\\{1,2\\}, N(3)=\\{2,3\\}')}):
    the neighborhood matrix ${I('A = \\begin{pmatrix} 1 & 0 & 1 \\\\ 1 & 1 & 0 \\\\ 0 & 1 & 1 \\end{pmatrix}')} has determinant <strong>${I('\\det(A) = 2 \\notin \\{-1, 0, +1\\}')}</strong>, immediately refuting TU!
    With purely <em>integer</em> right-hand sides: (i) minimum-fleet full coverage (${I('\\min \\sum z_j \\text{ s.t. } Az \\ge \\mathbf{1}')}) has fractional LP vertex ${I('z^* = A^{-1}\\mathbf{1} = (0.5, 0.5, 0.5)')} (LP value ${I('1.5')}) vs. integer optimum ${I('2')};
    and (ii) MCLP across two disjoint such triangles (6 stations, ${I('r_i = 1')}) with <em>integer</em> budget ${I('P_{\\text{units}} = 3')} lets the LP set ${I('z_j = 0.5')} everywhere to cover all <strong>6</strong> stations (${I('y = \\mathbf{1}')}), whereas any integer ${I('z \\in \\{0,1\\}^6')} with ${I('\\sum z_j \\le 3')} puts ${I('\\le 1')} unit in at least one triangle and covers at most ${I('3 + 2 = 5')} stations (strict integrality gap ${I('6 > 5')})!
    That odd-cycle determinant ${I('\\det(A) = 2')} is why MCLP, multi-agent team dispatch, and sequential routing require full <strong>MIP Branch-and-Bound</strong>.
  </p>

  <h2><span class="num-tag">5.</span> Worked 5-Incident Crisis &amp; Pyomo / Gurobi Code</h2>
  <table>
    <thead>
      <tr><th>Incident Station</th><th>Required Skill &amp; Sev.</th><th>Greedy FIFO Dispatch (65% cov, 0% skill)</th><th>OR Optimal MIP Dispatch (100% cov, 100% skill)</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>S6 · North Stadium</strong></td><td>Safety (Sev 10)</td><td style="color:#be123c;">Unit Delta (Tech, 3m) — Mismatch</td><td style="color:#047857;font-weight:700;">Unit Bravo (Safety, 10m) — Match ✓</td></tr>
      <tr><td><strong>S5 · East Depot</strong></td><td>Tech (Sev 9)</td><td style="color:#be123c;">Unit Charlie (Info, 4m) — Mismatch</td><td style="color:#047857;font-weight:700;">Unit Alpha (Tech, 8m) — Match ✓</td></tr>
      <tr><td><strong>S12 · Airport Rail</strong></td><td>Info (Sev 7)</td><td style="color:#be123c;">Unit Echo (Safety, 5m) — Mismatch</td><td style="color:#047857;font-weight:700;">Unit Charlie (Info, 4m) — Match ✓</td></tr>
      <tr><td><strong>S10 · Tech Park</strong></td><td>Tech (Sev 8)</td><td style="color:#be123c;">Unit Bravo (Safety, 4m) — Mismatch</td><td style="color:#047857;font-weight:700;">Unit Delta (Tech, 4m) — Match ✓</td></tr>
      <tr><td><strong>S9 · South Harbor</strong></td><td>Safety (Sev 8)</td><td style="color:#be123c;">Unit Alpha (Tech, 7m) — Mismatch</td><td style="color:#047857;font-weight:700;">Unit Echo (Safety, 4m) — Match ✓</td></tr>
    </tbody>
  </table>

  <div class="algo">
    <div class="algo-hdr">PYTHON · PYOMO + GUROBI INCIDENT DISPATCH MIP</div>
<pre class="code-pre">import pyomo.environ as pyo
m = pyo.ConcreteModel()
E_F = [(a, i) for a in Agents for i in Incidents if dist[home[a], i] <= T_max]
m.x = pyo.Var(E_F, domain=pyo.Binary)
m.ag  = pyo.Constraint(Agents, rule=lambda m, a: sum(m.x[a, i] for (aa, i) in E_F if aa == a) <= 1)
m.inc = pyo.Constraint(Incidents, rule=lambda m, i: sum(m.x[a, i] for (a, ii) in E_F if ii == i) <= 1)
m.obj = pyo.Objective(
    expr=sum((12 * sev[i] + (28 if skill[a] == req[i] else -10) - 2.2 * dist[home[a], i]) * m.x[a, i]
             for (a, i) in E_F), sense=pyo.maximize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  'DS #5 · Incident Field Staff Dispatch (Rigorous Monograph)'
);
