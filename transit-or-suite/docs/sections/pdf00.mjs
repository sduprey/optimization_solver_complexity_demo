import { D, I, wrapDoc } from './shared.mjs';

export const pdf00 = wrapDoc(
  'TransitOR Suite · Master Mathematical & Architecture Reference',
  '#10b981',
  'BEGINNER-FRIENDLY MASTER GUIDE · 5 PUBLIC TRANSIT WORKSTREAMS',
  'A gentle, jargon-free mathematical guide to all five Operations Research and Machine Learning workstreams (DS #1 through DS #6) — starting with a plain-English Math & OR Survival Glossary before mapping every model, solver, and industrial pitfall.',
  ['Beginner OR Glossary', 'DS #1 Rostering', 'Lead + DS #2–3 Regulation', 'DS #4 Weather Robust', 'DS #5 Incident Dispatch', 'DS #6 ML → OR'],
  `
  <h2><span class="num-tag">00</span> Before We Begin: A 2-Minute Math &amp; OR Survival Glossary</h2>
  <p>
    If you are new to Operations Research (OR), mathematical papers can feel intimidating because they pack huge ideas into tiny Greek letters.
    Every single optimization model in this entire suite — no matter how fancy — is built from just <strong>three simple ingredients</strong>:
  </p>
  <ol>
    <li><strong>Decision Variables (the knobs you control):</strong> Numbers the computer is allowed to choose — for example, <em>"Should Driver 1 work Early Monday?"</em> (a Yes/No <strong>binary variable</strong> ${I('x \\in \\{0, 1\\}')}), <em>"How many Trams should we buy?"</em> (an <strong>integer variable</strong> ${I('n \\in \\mathbb{Z}_+')}), or <em>"How many minutes should we hold Bus 4?"</em> (a <strong>continuous variable</strong> ${I('h \\in [0, 2.5]')}).</li>
    <li><strong>Objective Function (the scoreboard):</strong> A single formula you want to <strong>maximize</strong> (profit, passengers served, safety coverage) or <strong>minimize</strong> (cost, passenger wait time, unfairness).</li>
    <li><strong>Constraints (the rules of reality):</strong> Equations (${I('=')} ) or inequalities (${I('\\le')}, ${I('\\ge')}) that forbid illegal plans (e.g., you cannot assign 1 driver to 2 shifts at the same time, or run 500 hours on a 400-hour machine).</li>
  </ol>

  <table>
    <thead>
      <tr><th style="width:20%;">Symbol / Term</th><th style="width:24%;">How to Read It Out Loud</th><th style="width:56%;">Plain-English Meaning</th></tr>
    </thead>
    <tbody>
      <tr><td>${I('\\sum_{i=1}^{N} x_i')}</td><td>"Sum of ${I('x_i')} from 1 to N"</td><td>Just a compact <code>for</code>-loop adding numbers together: ${I('x_1 + x_2 + \\dots + x_N')}.</td></tr>
      <tr><td>${I('\\forall i \\in \\mathcal{I}')}</td><td>"For all ${I('i')} in set ${I('\\mathcal{I}')}"</td><td>Means "repeat this rule for <em>every single</em> driver / station / day in the list."</td></tr>
      <tr><td>${I('x \\in \\{0, 1\\}')}</td><td>"${I('x')} is binary"</td><td>A Yes/No light switch: ${I('1 = \\text{Yes}')}, ${I('0 = \\text{No}')}. Used for go/no-go choices!</td></tr>
      <tr><td>${I('\\mathbb{E}[X],\\; \\mathrm{Var}(X)')}</td><td>"Expected value / Variance"</td><td>${I('\\mathbb{E}[X]')} is the probability-weighted average; ${I('\\mathrm{Var}(X)')} measures how wildly ${I('X')} bounces around its average.</td></tr>
      <tr><td>${I('\\mathbb{1}[\\text{cond}]')}</td><td>"Indicator of condition"</td><td>Equals ${I('1')} if the condition inside the brackets is True, and ${I('0')} if False.</td></tr>
      <tr><td><strong>LP Relaxation</strong></td><td>"Allowing fractional switches"</td><td>Temporarily replacing ${I('x \\in \\{0,1\\}')} with ${I('0 \\le x \\le 1')} (allowing "0.4 of a shift"). Easy to solve, and gives a guaranteed bound on the best possible true integer score!</td></tr>
      <tr><td><strong>Convexity</strong></td><td>"Bowl-shaped objective"</td><td>A bowl has only <strong>one</strong> lowest point (no fake local traps). Convex problems (LP, QP, SOCP) are fast and guaranteed globally optimal!</td></tr>
      <tr><td><strong>Dual / Shadow Price ${I('\\pi')}</strong></td><td>"Marginal worth of a rule"</td><td>Automatically tells you how many euros you would gain if you had 1 extra driver, 1 extra machine hour, or 1 extra vehicle.</td></tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <h2><span class="num-tag">01</span> How the Five Workstreams Fit Together in One Living Transit System</h2>
  <p>
    A modern public transport network (tram, bus, metro, commuter rail) cannot be solved by one single giant optimization model because decisions happen on <strong>four nested time horizons</strong>, with completely different uncertainty levels and solve-time budgets:
  </p>
  <ul>
    <li><strong>Strategic / Seasonal (Weeks → Months — DS #4):</strong> Before winter ice storms or summer heatwaves arrive, decide the fleet mix and reserve shuttle capacity using <em>Two-Stage Stochastic &amp; Robust CVaR</em> optimization so the network survives extreme weather.</li>
    <li><strong>Tactical Staffing (1–8 Weeks — DS #1 &amp; DS #6):</strong> Predict daily staff unavailability distributions with <em>Conformal Quantile ML (DS #6)</em>, compute optimal standby reserve pools via the <em>Newsvendor Critical Fractile</em>, and feed those exact reserve requirements into <em>Tram Driver Rostering ILP / Column Generation / CP-SAT (DS #1)</em>.</li>
    <li><strong>Real-Time Line Control (Seconds → Minutes — Lead DS + DS #2–3):</strong> When a door jams or traffic stalls a bus, run <em>Rolling-Horizon MIQP + Heuristics</em> every 60 seconds to dispatch brief holds, short-turns (<em>retournements anticipés</em>), and green-wave priority before bus bunching destroys passenger service.</li>
    <li><strong>Real-Time Crisis Dispatch (Seconds — DS #5):</strong> When simultaneous station incidents hit, run an exact <em>Assignment / Max-Coverage MIP</em> over the shortest-path transit graph to deploy Safety, Tech, and Info field agents with 100% skill match inside the response SLA.</li>
  </ul>

  <div class="fig">
    <svg viewBox="0 0 650 156" xmlns="http://www.w3.org/2000/svg">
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

      <rect x="85" y="90" width="235" height="56" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>
      <text x="202" y="108" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">Lead + DS #2–3 · Bus/Rail Regulation</text>
      <text x="202" y="122" text-anchor="middle" fill="#334155" font-size="8">Rolling-Horizon MIP + Heuristics (Hold / Short-Turn)</text>
      <text x="202" y="136" text-anchor="middle" fill="#047857" font-size="7.5" font-family="Consolas">Real-Time OCC · Solve Budget: &lt; 2 seconds</text>

      <rect x="342" y="90" width="235" height="56" rx="8" fill="#fff1f2" stroke="#e11d48" stroke-width="1.6"/>
      <text x="459" y="108" text-anchor="middle" fill="#be123c" font-size="9" font-weight="700">DS #5 · Incident Staff Dispatch</text>
      <text x="459" y="122" text-anchor="middle" fill="#334155" font-size="8">Assignment / Max-Coverage Location-Allocation MIP</text>
      <text x="459" y="136" text-anchor="middle" fill="#be123c" font-size="7.5" font-family="Consolas">Real-Time Crisis · Solve Budget: &lt; 1 second</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Closed-Loop Transit OR Architecture:</strong> Tactical &amp; predictive modules prepare compliant crews and storm-proof fleets; real-time OCC controllers absorb live shocks in sub-second solve windows.</div>
  </div>

  <h2><span class="num-tag">02</span> Complete Mathematical Taxonomy Across All 5 Workstreams</h2>
  <table>
    <thead>
      <tr>
        <th style="width:14%;">Workstream</th>
        <th style="width:17%;">OR / ML Class</th>
        <th style="width:29%;">Core Mathematical Structure</th>
        <th style="width:18%;">Production Solvers</th>
        <th style="width:22%;">Verified Demo Impact</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01 · Tram Rostering</strong><br/>DS #1</td>
        <td>ILP / Set Partitioning / CP</td>
        <td>Binary ${I('x_{ids}')}; rest cuts ${I('x_{d,L}+x_{d+1,E}\\le 1')}; streak window ${I('\\sum w \\le K')}; min-max equity</td>
        <td>Gurobi (Branch-and-Price), OR-Tools CP-SAT</td>
        <td><strong>9 → 0</strong> rest violations; spread <strong>±6d → ±1d</strong>; 100% coverage (2 ms)</td>
      </tr>
      <tr>
        <td><strong>02 · Bus/Rail Regulation</strong><br/>Lead + DS #2–3</td>
        <td>Rolling-Horizon MIQP + Heuristics</td>
        <td>Minimize EWT ${I('\\mathrm{Var}(H)/(2\\bar{H})')} via holding ${I('h_{vs}')} + binary short-turn ${I('z_{vs}')}</td>
        <td>Gurobi / HiGHS warm-start + ALNS / Tabu</td>
        <td><strong>−43%</strong> Excess Wait Time; breaks 31 bunched vehicle pairs</td>
      </tr>
      <tr>
        <td><strong>03 · Weather &amp; Climate</strong><br/>DS #4</td>
        <td>2-Stage Stochastic &amp; Robust CVaR</td>
        <td>${I('(1-\\lambda)\\mathbb{E}[Q] + \\lambda\\,\\text{CVaR}_\\alpha')} with shuttle recourse + Benders cuts</td>
        <td>Gurobi (Extensive Form / Benders L-Shaped)</td>
        <td>Worst-case flood service jumps <strong>53.4% → 79.6%</strong> (+26.2 pts)</td>
      </tr>
      <tr>
        <td><strong>04 · Incident Dispatch</strong><br/>DS #5</td>
        <td>Assignment / Max-Coverage MIP</td>
        <td>Shortest-path ${I('t_{ai}')}; bipartite ${I('x_{ai}')} (TU when pure); MCLP for pre-staging</td>
        <td>Gurobi / HiGHS / Hungarian + B&amp;B</td>
        <td>Weighted coverage <strong>65% → 100%</strong>; skill match <strong>0% → 100%</strong> (&lt;1 ms)</td>
      </tr>
      <tr>
        <td><strong>05 · Absence Forecast</strong><br/>DS #6</td>
        <td>Quantile ML + Newsvendor OR</td>
        <td>Pinball GBDT + Conformal CDF ${I('F_t')} → ${I('R_t^* = F_t^{-1}(c_u/(c_u+c_s))')}</td>
        <td>LightGBM / CatBoost + Conformal + Pyomo</td>
        <td>Saves <strong>€8,552 / 14d</strong>; prevents <strong>13.9</strong> cancellations; feeds DS #1</td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <h2><span class="num-tag">03</span> The Complexity Ladder: Why Choosing the Right Solver Matters</h2>
  <p>
    A huge mental breakthrough for newcomers to OR is understanding why some problems with <strong>100,000 variables solve in 0.5 seconds</strong> while other problems with <strong>just 100 variables can freeze a laptop for hours</strong>.
    The secret is NOT the number of variables — it is the <strong>mathematical shape</strong> of the problem:
  </p>

  <div class="two-col">
    <div class="box box-sky" style="margin:0;">
      <div class="box-title">Level 1: Polynomial-Time ("Fast &amp; Guaranteed")</div>
      <p style="margin-bottom:4px;">Think of walking downhill inside a smooth bowl — wherever you start, going downhill always leads straight to the single global bottom:</p>
      <ul>
        <li><strong>LP (Simplex / Barrier):</strong> Straight-line objective &amp; flat walls; optimum is always a corner. Solves millions of variables!</li>
        <li><strong>Pure Assignment (TU):</strong> A magical special case where an LP&rsquo;s corners are <em>automatically</em> 0 or 1 — zero branching needed!</li>
        <li><strong>Convex QP &amp; SOCP:</strong> Smooth parabolic revenue or cone curves (${I('h^{3/2}')}). Barrier methods find the unique bottom in ~25 steps!</li>
      </ul>
    </div>
    <div class="box box-rose" style="margin:0;">
      <div class="box-title">Level 2: NP-Hard ("Combinatorial Puzzles")</div>
      <p style="margin-bottom:4px;">As soon as you add <strong>Yes/No switches</strong> (launch a product, short-turn a tram, pick a driver shift, open a hub), the smooth bowl shatters into millions of separate islands:</p>
      <ul>
        <li><strong>ILP / MILP / MISOCP:</strong> Solved via <em>Branch-and-Bound</em> (smart tree search that uses LP bounds to throw away 99.99% of bad islands without checking them!).</li>
        <li><strong>Formulation Quality Is Everything:</strong> Tight Big-M bounds and Set Partitioning columns make the LP relaxation hug the true integer islands tightly — speeding up solves by ${I('1{,}000\\times')}!</li>
        <li><strong>Matheuristics (DS #2–3):</strong> When OCC needs an answer in &lt; 2 seconds, combine a fast heuristic (to pick candidate switches) with exact QP/LP!</li>
      </ul>
    </div>
  </div>

  <div class="box box-purple">
    <div class="box-title">How Branch-and-Bound Actually Works (30-Second Plain-English Explanation)</div>
    Suppose you want to <strong>maximize</strong> profit with binary switches ${I('y_1, y_2, y_3 \\in \\{0, 1\\}')}. Checking all combinations is slow if there are 100 switches (${I('2^{100}')}!). Instead:
    <ol style="margin:2px 0 0 0;">
      <li><strong>Relax:</strong> Temporarily allow ${I('0 \\le y_k \\le 1')} and solve the fast LP. Say it gives <strong>€6,100</strong> with ${I('y_3 = 0.06')}. Because relaxing rules can only make profit <em>higher</em>, €6,100 is a guaranteed <strong>Upper Bound (ceiling)</strong>.</li>
      <li><strong>Branch:</strong> Since ${I('y_3')} cannot really be 0.06, split the world into two sub-problems: <em>World A (${I('y_3 = 0')})</em> and <em>World B (${I('y_3 = 1')})</em>.</li>
      <li><strong>Bound &amp; Prune:</strong> Suppose in World A you find a valid integer solution worth <strong>€4,006</strong> (your <em>Incumbent</em>). Now you solve the relaxed LP of World B and its ceiling is only <strong>€1,892</strong>. Because ${I('\\text{€1,892} < \\text{€4,006}')}, <em>nothing inside World B can ever beat €4,006</em> — so you <strong>delete the entire World B subtree immediately!</strong></li>
    </ol>
  </div>

  <h2><span class="num-tag">04</span> Five Classic Industrial Pitfalls (and How to Avoid Every One)</h2>
  <ol>
    <li><strong>The "INFEASIBLE" Production Crash:</strong> Real transit data always has surprises (strikes, 4 drivers sick at once, blocked tracks). <em>Fix:</em> Always add heavily penalized <strong>elastic slack variables</strong> (like ${I('u_{d,s}')} in DS #1) so the solver never crashes and instead returns the best possible fallback + exact gap diagnosis.</li>
    <li><strong>Lazy Big-M Constants:</strong> Writing <code>n &lt;= 1000000 * y</code> instead of <code>n &lt;= N_max * y</code> lets the LP relaxation cheat by setting ${I('y = 0.0001')} while still producing full output — ruining Branch-and-Bound speed. <em>Fix:</em> Always tighten Big-M to the smallest physically valid bound.</li>
    <li><strong>Optimizing for the "Average Day" (Flaw of Averages):</strong> Optimizing on average weather (DS #4) or fixed catalog prices (LP demo) hides massive real-world tail losses. <em>Fix:</em> Always build an independent <strong>Reality Simulator</strong> and optimize across scenarios / CVaR!</li>
    <li><strong>Passing Point Forecasts (P50) into Asymmetric OR Models:</strong> A mean ML prediction ignores the 5× asymmetry between standby cost and cancelled-trip SLA fines. <em>Fix:</em> Predict calibrated quantiles (${I('P_{84.3}')}) via <strong>Pinball Loss + Conformal Prediction</strong>!</li>
    <li><strong>Ignoring Human Acceptance &amp; Schedule Stability:</strong> An optimizer that reshuffles 80% of driver rosters to save 0.3% cost will be rejected by dispatchers and unions. <em>Fix:</em> Add explicit <strong>stability penalties</strong> and explain every decision with transparent KPIs and SHAP!</li>
  </ol>

  <h2><span class="num-tag">05</span> Recommended Self-Study Reading Order</h2>
  <div class="box box-emerald">
    <div class="box-title">Your Complete 7-Booklet Self-Study Library (in <code>docs/</code>)</div>
    <ol style="margin:2px 0 0 0;">
      <li><strong>Foundation:</strong> <code>docs/Optimization_LP_to_MIP_Mathematical_Guide.pdf</code> — master LP Simplex, QP KKT, SOCP Cones, Kelley Cuts &amp; MISOCP on one factory.</li>
      <li><strong>DS #1:</strong> <code>docs/transit-or/01_Tram_Rostering_Math_Explainer.pdf</code> — truth tables for binary rules, fairness linearization, worked Column Generation &amp; CP-SAT.</li>
      <li><strong>Lead + DS #2–3:</strong> <code>docs/transit-or/02_Realtime_Regulation_Math_Explainer.pdf</code> — station-by-station bus bunching math, Inspection Paradox EWT arithmetic &amp; Holding MIQP.</li>
      <li><strong>DS #4:</strong> <code>docs/transit-or/03_Weather_Robust_Math_Explainer.pdf</code> — Flaw of Averages, VSS/EVPI arithmetic, Benders Cuts, Min-Max Regret table &amp; CVaR demystified.</li>
      <li><strong>DS #5:</strong> <code>docs/transit-or/04_Incident_Dispatch_Math_Explainer.pdf</code> — Graph shortest paths, Total Unimodularity 2×2 demo, 3×3 Hungarian walkthrough, MCLP &amp; B&amp;B pruning.</li>
      <li><strong>DS #6:</strong> <code>docs/transit-or/05_ML_Absence_Forecast_Math_Explainer.pdf</code> — 10-day arithmetic P50 vs P84.3 table, intuitive + calculus Newsvendor proof, Pinball Loss, Conformal &amp; SHAP.</li>
    </ol>
  </div>
  `,
  'Master Architecture & Beginner Math Reference'
);
