import { D, I, wrapDoc } from './shared.mjs';

export const pdf00 = wrapDoc(
  'TransitOR Suite · Master Mathematical & Architecture Reference',
  '#10b981',
  'EXECUTIVE & TECHNICAL MASTER GUIDE · 5 PUBLIC TRANSIT WORKSTREAMS',
  'A comprehensive, plain-English + mathematical map of all five Operations Research and Machine Learning workstreams (DS #1 through DS #6): how they connect across time horizons, how to select the right solver, and how to avoid the top industrial pitfalls.',
  ['DS #1 Rostering', 'Lead + DS #2–3 Regulation', 'DS #4 Weather Robust', 'DS #5 Incident Dispatch', 'DS #6 ML → OR', 'Solver Selection Playbook'],
  `
  <h2><span class="num-tag">01</span> How the Five Workstreams Fit Together in One Living Transit System</h2>
  <p>
    A modern public transport network (tram, bus, metro, commuter rail) cannot be solved by one single monolithic optimization model because decisions happen on <strong>four nested time horizons</strong>, with vastly different data availability and solve-time budgets:
  </p>
  <ul>
    <li><strong>Strategic / Seasonal (Weeks → Months — DS #4):</strong> Before winter ice storms or summer heatwaves arrive, size the fleet mix and shuttle-bridge reserve capacity using <em>Two-Stage Stochastic &amp; Robust CVaR</em> optimization.</li>
    <li><strong>Tactical Staffing (1–8 Weeks — DS #1 &amp; DS #6):</strong> Predict daily staff unavailability distributions with <em>Conformal Quantile ML (DS #6)</em>, compute optimal standby reserve pools via the <em>Newsvendor Critical Fractile</em>, and feed those exact reserve requirements into <em>Tram Driver Rostering ILP / Column Generation / CP-SAT (DS #1)</em>.</li>
    <li><strong>Real-Time Line Control (Seconds → Minutes — Lead DS + DS #2–3):</strong> When a door jams or traffic stalls a bus, run <em>Rolling-Horizon MIQP + Heuristics</em> every 60 seconds to dispatch holding seconds, short-turns (<em>retournements anticipés</em>), and green-wave priority before bus bunching erupts.</li>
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
    <div class="fig-cap"><strong>Figure 1 — Closed-Loop Transit OR Architecture:</strong> Tactical &amp; predictive modules prepare compliant crews and storm-proof fleets; real-time OCC controllers absorb shocks in sub-second solve windows.</div>
  </div>

  <div class="page-break"></div>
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

  <h2><span class="num-tag">03</span> The Complexity Ladder: Why Choosing the Right Solver Matters</h2>
  <p>
    A common beginner mistake in Operations Research is throwing a generic solver at every problem without inspecting its mathematical structure. Knowing <em>which</em> class your problem belongs to can turn a 2-hour timeout into a 10-millisecond global proof:
  </p>
  <div class="two-col">
    <div class="box box-sky" style="margin:0;">
      <div class="box-title">Polynomial-Time ("Easy") Convex Problems</div>
      <ul>
        <li><strong>LP (Simplex / Barrier):</strong> Linear objective &amp; constraints; optimum is always a polytope vertex.</li>
        <li><strong>Pure Assignment (TU):</strong> Totally Unimodular matrix → LP vertices are automatically 0/1!</li>
        <li><strong>Convex QP &amp; SOCP:</strong> Concave quadratic revenue or rotated cones (${I('h^{3/2}')}) → interior-point barrier finds unique global optimum in 15–35 iterations.</li>
      </ul>
    </div>
    <div class="box box-rose" style="margin:0;">
      <div class="box-title">NP-Hard ("Combinatorial") Discrete Problems</div>
      <ul>
        <li><strong>ILP / MILP / MISOCP:</strong> Fixed costs, rosters, short-turns, MCLP coverage. Solved via <em>Branch-and-Cut</em>, <em>Column Generation</em>, or <em>CP-SAT</em>.</li>
        <li><strong>Tight Formulations Win:</strong> Tight Big-M bounds and Set Partitioning columns shrink Branch-and-Bound trees by ${I('10^3\\times')} to ${I('10^6\\times')}!</li>
        <li><strong>Matheuristics:</strong> When OCC demands &lt; 2s latency (DS #2–3), pair heuristics for binaries with exact QP/LP for continuous controls.</li>
      </ul>
    </div>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">04</span> Five Classic Industrial Pitfalls (and How to Avoid Every One)</h2>
  <ol>
    <li><strong>The "INFEASIBLE" Production Crash:</strong> Real-world transit data is messy (unexpected strikes, double-booked vehicles, 4 sick drivers on the same morning). <em>Fix:</em> Always wrap hard business constraints with heavily penalized <strong>elastic slack variables</strong> (like ${I('u_{d,s}')} in DS #1) so the solver always returns an actionable fallback plan plus an exact diagnosis of which rule was short.</li>
    <li><strong>Weak Big-M Constants:</strong> Writing <code>n &lt;= 1000000 * y</code> instead of <code>n &lt;= N_max * y</code> lets the LP relaxation set ${I('y = 0.0001')} while still producing full volume — destroying Branch-and-Bound lower bounds. <em>Fix:</em> Compute the tightest valid bound per index (or use Gurobi indicator constraints).</li>
    <li><strong>Optimizing for the "Average Day" (Flaw of Averages):</strong> As we proved in both the LP→MIP demo and DS #4 Weather Planning, evaluating a model on nominal averages hides massive nonlinear and tail-risk losses. <em>Fix:</em> Always build an independent <strong>Reality / Monte Carlo Simulator</strong> and optimize CVaR or scenario recourse!</li>
    <li><strong>Passing Point Forecasts (P50) into Asymmetric OR Models:</strong> A mean ML prediction ignores the 5× asymmetry between standby cost and cancelled-trip SLA fines. <em>Fix:</em> Train with <strong>Pinball Loss</strong> at the Newsvendor critical fractile and apply <strong>Conformal Calibration</strong>!</li>
    <li><strong>Ignoring Human Acceptance &amp; Schedule Stability:</strong> An optimizer that reshuffles 80% of driver rosters to save 0.3% cost will be rejected by unions and OCC dispatchers. <em>Fix:</em> Add explicit <strong>stability penalties</strong> (distance from current published plan) and transparent <strong>SHAP / KPI dashboards</strong>!</li>
  </ol>

  <h2><span class="num-tag">05</span> Recommended Self-Study Reading Order</h2>
  <div class="box box-emerald">
    <div class="box-title">Your 7-PDF Complete Optimization Library (in <code>docs/</code>)</div>
    <ol style="margin:2px 0 0 0;">
      <li><strong>Foundation:</strong> <code>docs/Optimization_LP_to_MIP_Mathematical_Guide.pdf</code> — master LP Simplex, QP KKT, SOCP Cones, Kelley Cuts, and MISOCP Branch-and-Bound on one 3-product factory.</li>
      <li><strong>DS #1:</strong> <code>docs/transit-or/01_Tram_Rostering_Math_Explainer.pdf</code> — Direct ILP, Fairness Linearization, Column Generation (Branch-and-Price), and CP-SAT.</li>
      <li><strong>Lead + DS #2–3:</strong> <code>docs/transit-or/02_Realtime_Regulation_Math_Explainer.pdf</code> — Bus Bunching eigenvalue proof, EWT derivation, Holding &amp; Short-Turning MIQP.</li>
      <li><strong>DS #4:</strong> <code>docs/transit-or/03_Weather_Robust_Math_Explainer.pdf</code> — Jensen&rsquo;s Inequality, Two-Stage Recourse, Benders Decomposition, Min-Max Regret &amp; Linear CVaR.</li>
      <li><strong>DS #5:</strong> <code>docs/transit-or/04_Incident_Dispatch_Math_Explainer.pdf</code> — Shortest-Path Graphs, Total Unimodularity, Hungarian Algorithm, MCLP &amp; B&amp;B Pruning.</li>
      <li><strong>DS #6:</strong> <code>docs/transit-or/05_ML_Absence_Forecast_Math_Explainer.pdf</code> — Pinball Loss, Conformal Quantiles, SHAP, Newsvendor Calculus Proof &amp; Closed-Loop Staffing.</li>
    </ol>
  </div>
  `,
  'Master Architecture & Math Reference'
);
