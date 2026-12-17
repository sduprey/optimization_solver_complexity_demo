import { D, I, wrapDoc } from './shared.mjs';

export const pdf02 = wrapDoc(
  '02 · Real-Time Bus & Rail Regulation — Rigorous Mathematical & Control Monograph',
  '#10b981',
  'WORKSTREAM LEAD DS + DS #2–3 · REAL-TIME OCC CONTROL MONOGRAPH',
  'Complete mathematical derivation of the 2D Newell–Potts Bus Bunching difference equation and its exact binomial explosion, the continuous renewal-process proof of Excess Wait Time (EWT), full Rolling-Horizon MIQP with tight Big-M bounds, and exact KKT & eigenvalue stability proof of Daganzo&rsquo;s feedback holding law.',
  ['Newell–Potts 2D Recurrence', 'Continuous Renewal EWT Proof', 'Tight Big-M Short-Turn MIQP', 'KKT Holding Conditions', 'Eigenvalue Stability Proof', 'Matheuristic MPC'],
  `
  <h2><span class="num-tag">1.</span> Exact Dynamical-Systems Proof of Bus Bunching (Newell &amp; Potts, 1964)</h2>
  <p>
    Consider a high-frequency transit corridor with vehicles ${I('v = 0, 1, 2, \\dots')} traversing stations ${I('s = 0, 1, \\dots, S')} at target headway ${I('H^*')}.
    Let ${I('d_{v,s}')} be the departure time of vehicle ${I('v')} from station ${I('s')}, ${I('r_s')} the inter-station running time, ${I('\\tau_0')} fixed door open/close time, ${I('\\lambda_s')} passenger arrival rate (pax/min), and ${I('\\beta')} boarding time per passenger (min/pax).
    Define the dimensionless boarding intensity ${I('\\rho_s = \\beta \\lambda_s \\in (0, 1)')}. The exact departure recurrence is:
  </p>
  ${D('d_{v,s} \\;=\\; d_{v,s-1} + r_{s-1} + \\tau_0 + \\rho_s\\,(d_{v,s} - d_{v-1,s}).')}
  <p>
    Let ${I('H_{v,s} = d_{v,s} - d_{v-1,s}')} be the headway and ${I('\\varepsilon_{v,s} = H_{v,s} - H^*')} its deviation from nominal spacing.
    Subtracting the departure equation for vehicle ${I('v-1')} from vehicle ${I('v')} (assuming uniform ${I('\\rho_s = \\rho')}) yields the exact <strong>2D coupled linear partial difference equation</strong>:
  </p>
  ${D('(1 - \\rho)\\,\\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} \\;-\\; \\rho\\,\\varepsilon_{v-1,s} \\qquad\\Longleftrightarrow\\qquad \\varepsilon_{v,s} \\;=\\; \\frac{1}{1 - \\rho}\\,\\varepsilon_{v,s-1} \\;-\\; \\frac{\\rho}{1 - \\rho}\\,\\varepsilon_{v-1,s}.')}

  <div class="box box-rose">
    <div class="box-title">Theorem (Exact Closed-Form Impulse Response — Newell &amp; Potts, 1964)</div>
    Suppose vehicle ${I('v = 0')} suffers a single delay impulse ${I('\\Delta > 0')} at station ${I('s = 0')} (so ${I('\\varepsilon_{0,0} = +\\Delta')}, ${I('\\varepsilon_{1,0} = -\\Delta')} for the trailing vehicle, and all other initial perturbations are 0).
    Solving the 2D recurrence by induction (or 2D Z-transform) gives the exact headway deviation of the ${I('v')}-th downstream vehicle at station ${I('s')}:
    ${D('\\varepsilon_{v,s} \\;=\\; \\binom{s + v - 1}{v} \\left(\\frac{1}{1 - \\rho}\\right)^s \\left(\\frac{-\\rho}{1 - \\rho}\\right)^v \\Delta.')}
    <strong>Two dramatic consequences follow immediately:</strong>
    <ol style="margin:2px 0 0 0;">
      <li><strong>Exponential growth in ${I('s')}:</strong> For the delayed vehicle (${I('v=0')}), ${I('\\varepsilon_{0,s} = (1-\\rho)^{-s}\\Delta')}. With ${I('\\rho = 0.20')}, ${I('(1/0.8)^8 = 5.96\\times')} after just 8 stops!</li>
      <li><strong>Alternating-sign shockwave in ${I('v')}:</strong> Because of ${I('(-\\rho)^v')}, trailing vehicle ${I('v=1')} gets a <em>negative</em> headway deviation ${I('\\varepsilon_{1,s} < 0')} that grows in magnitude until ${I('H_{1,s} = H^* + \\varepsilon_{1,s} \\to H_{\\min}')} — <strong>physical vehicle bunching!</strong> Meanwhile vehicle ${I('v=2')} gets a positive gap, ${I('v=3')} negative — propagating an oscillating bunching wave across the entire fleet!</li>
    </ol>
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">2.</span> Exact Continuous Renewal-Process Proof of Excess Wait Time (EWT)</h2>
  <p>
    Assume vehicles pass a station with random stationary headways ${I('H > 0')} having probability density ${I('f_H(h)')}, finite mean ${I('\\mu_H = \\mathbb{E}[H]')}, and variance ${I('\\sigma_H^2 = \\mathrm{Var}(H)')}.
    A passenger arrives at a uniform random instant (independent Poisson arrival process). What is the probability density ${I('f_{\\text{insp}}(h)')} of the length of the <em>specific</em> headway interval ${I('H_{\\text{insp}}')} that traps this passenger?
  </p>
  <p>
    <strong>Step 1 — Length-Biased Sampling (Renewal Inspection Paradox):</strong> The probability of landing in an interval of length ${I('[h, h+dh]')} is proportional both to how often such intervals occur (${I('f_H(h)\\,dh')}) AND to how long they last (${I('h')}). Normalizing so the total probability integrates to 1:
  </p>
  ${D('f_{\\text{insp}}(h) \\;=\\; \\frac{h\\, f_H(h)}{\\int_0^\\infty u\\, f_H(u)\\, du} \\;=\\; \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}.')}
  <p>
    <strong>Step 2 — Law of Total Expectation:</strong> Conditional on landing inside a headway of length ${I('H_{\\text{insp}} = h')}, the passenger&rsquo;s arrival time is uniform on ${I('[0, h]')}, so their remaining wait is ${I('W \\mid (H_{\\text{insp}} = h) \\sim \\mathcal{U}[0, h]')} with conditional mean ${I('\\mathbb{E}[W \\mid H_{\\text{insp}} = h] = h / 2')}. Integrating over ${I('f_{\\text{insp}}(h)')}:
  </p>
  ${D('\\mathbb{E}[W] \\;=\\; \\int_0^\\infty \\frac{h}{2}\\, f_{\\text{insp}}(h)\\, dh \\;=\\; \\frac{1}{2\\,\\mathbb{E}[H]} \\int_0^\\infty h^2\\, f_H(h)\\, dh \\;=\\; \\frac{\\mathbb{E}[H^2]}{2\\,\\mathbb{E}[H]}.')}
  <p>
    <strong>Step 3 — Variance Decomposition:</strong> Substituting the exact identity ${I('\\mathbb{E}[H^2] = \\mathbb{E}[H]^2 + \\mathrm{Var}(H)')} completes the proof:
  </p>
  ${D('\\mathbb{E}[W] \\;=\\; \\underbrace{\\frac{\\mathbb{E}[H]}{2}}_{\\text{Scheduled Wait}} \\;+\\; \\underbrace{\\frac{\\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]}}_{\\text{Excess Wait Time (EWT)}} \\;=\\; \\frac{\\mu_H}{2}\\left(1 + \\frac{\\sigma_H^2}{\\mu_H^2}\\right). \\qquad \\blacksquare')}
  <p>
    <strong>Numerical verification:</strong> For headways ${I('(10, 2)')} min (${I('\\mu_H = 6,\\; \\sigma_H^2 = 16')}), the formula yields ${I('3 + 16/12 = 4.333\\text{ min}')}. Checking directly on 12 riders arriving 1/min: 10 riders wait 5 min avg, 2 riders wait 1 min avg → ${I('(10\\cdot 5 + 2\\cdot 1)/12 = 52/12 = 4.333\\text{ min}')} — exact!
  </p>

  <h2><span class="num-tag">3.</span> Rolling-Horizon MIQP Formulation &amp; Tight Big-M Derivation</h2>
  ${D('\\begin{aligned} \\min_{d, a, h, \\delta, z}\\quad & \\sum_{v \\in \\mathcal{V}} \\sum_{s \\in \\mathcal{S}} \\Big[ w_H\\,(d_{v,s} - d_{v-1,s} - H^*)^2 \\;+\\; w_h\\, n_{v,s}^{\\text{onboard}}\\, h_{v,s} \\;+\\; w_\\delta\\, \\delta_{v,s} \\Big] \\;+\\; \\sum_{v, s \\in \\mathcal{S}_{\\text{turn}}} C_{\\text{ST}}\\, z_{v,s} \\\\[3pt] \\text{s.t.}\\quad & (1)\\quad a_{v,s} = d_{v,s-1} + r_{s-1} - \\delta_{v,s} && (\\text{link travel + TSP green wave}) \\\\ & (2)\\quad d_{v,s} \\ge a_{v,s} + \\tau_0 + \\rho_s\\,(a_{v,s} - d_{v-1,s}) + h_{v,s} - M_{v,s}\\sum_{s\' < s} z_{v,s\'} && (\\text{dwell + holding + short-turn off}) \\\\ & (3)\\quad d_{v,s} \\ge d_{v-1,s} + H_{\\min} - M_{v,s}\\sum_{s\' \\le s} z_{v,s\'} && (\\text{no overtaking on single track}) \\\\ & (4)\\quad \\sum_{s \\in \\mathcal{S}_{\\text{turn}}} z_{v,s} \\le 1, \\qquad 0 \\le h_{v,s} \\le h_{\\max}, \\qquad 0 \\le \\delta_{v,s} \\le \\delta_{\\max}, \\qquad z_{v,s} \\in \\{0, 1\\}. \\end{aligned}')}
  <p>
    <strong>Tight Big-M Calculation:</strong> Never set ${I('M = 10^6')}! In constraint (2), the maximum possible left-to-right slack when vehicle ${I('v')} short-turns before station ${I('s')} is bounded by the earliest possible departure minus the latest possible arrival:
    ${I('M_{v,s} = (a_{v,s}^{\\max} + \\tau_0 + \\rho_s H_{\\max} + h_{\\max}) - d_{v,s}^{\\min} \\approx 35\\text{ min}')}. Tightening ${I('M_{v,s}')} from ${I('10^6')} to ${I('35')} shrinks Branch-and-Bound nodes by ${I('> 100\\times')}!
  </p>

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Exact KKT Conditions &amp; Stability Proof of Feedback Holding (Daganzo, 2009)</h2>
  <p>
    Suppose short-turns are fixed (${I('z = 0')}). Look at the single-vehicle, single-station subproblem deciding holding ${I('h \\in [0, h_{\\max}]')} given uncontrolled predicted headway ${I('H^{\\text{pred}} = a + \\tau_0 + \\rho(a - d_{\\text{prev}}) - d_{\\text{prev}}')}:
  </p>
  ${D('\\min_{0 \\le h \\le h_{\\max}}\\; f(h) = w_H\\,(H^{\\text{pred}} + h - H^*)^2 + w_h\\, h^2.')}
  <p>
    Since ${I('f\'\'(h) = 2(w_H + w_h) > 0')}, ${I('f')} is strictly convex. Forming the Lagrangian ${I('\\mathcal{L}(h, \\mu_0, \\mu_1) = f(h) - \\mu_0 h + \\mu_1(h - h_{\\max})')} and solving the KKT stationarity condition ${I('f\'(h^*) = 2 w_H (H^{\\text{pred}} + h^* - H^*) + 2 w_h h^* = 0')} gives the exact unconstrained optimum, projected onto ${I('[0, h_{\\max}]')} by complementary slackness:
  </p>
  ${D('h^* \\;=\\; \\operatorname{clip}_{[0, h_{\\max}]}\\!\\left( \\underbrace{\\frac{w_H}{w_H + w_h}}_{\\gamma \\in (0, 1)}\\,(H^* - H^{\\text{pred}}) \\right).')}

  <div class="box box-emerald">
    <div class="box-title">Proof of Asymptotic Stabilization Under Feedback Holding</div>
    Substitute Daganzo&rsquo;s proportional holding ${I('h_{v,s} = -\\gamma\\,\\varepsilon_{v,s}^{\\text{pred}}')} (when ${I('\\varepsilon_{v,s}^{\\text{pred}} < 0')}, i.e., a trailing vehicle catching up, and symmetrically via forward-headway slack ${I('H^*')} for leaders) into the Newell–Potts recurrence:
    ${D('\\varepsilon_{v,s} \\;=\\; (1 - \\gamma)\\,\\varepsilon_{v,s}^{\\text{pred}} \\;=\\; \\frac{1 - \\gamma}{1 - \\rho}\\,\\varepsilon_{v,s-1}.')}
    Look at the new closed-loop eigenvalue ${I('\\lambda_{\\text{CL}} = \\frac{1 - \\gamma}{1 - \\rho}')}:
    Whenever we choose feedback gain <strong>${I('\\gamma > \\rho')}</strong> (e.g., ${I('\\rho = 0.20')} and ${I('\\gamma = 0.60')}), we obtain
    ${I('\\lambda_{\\text{CL}} = \\frac{0.40}{0.80} = \\mathbf{0.50 < 1}')}!
    Every single downstream station now cuts headway error <strong>in half</strong> (${I('0.5^s \\to 0')}) instead of amplifying it exponentially — mathematically guaranteeing bunching elimination! <strong>Q.E.D.</strong>
  </div>

  <div class="fig">
    <svg viewBox="0 0 640 126" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="8" width="295" height="110" rx="8" fill="#fff1f2" stroke="#fda4af"/>
      <text x="157" y="25" text-anchor="middle" fill="#be123c" font-size="8.6" font-weight="700">OPEN-LOOP λ = 1/(1−ρ) = 1.25 &gt; 1 (BUNCHING)</text>
      <line x1="28" y1="106" x2="96" y2="38" stroke="#64748b" stroke-width="1.5"/>
      <line x1="72" y1="106" x2="188" y2="38" stroke="#e11d48" stroke-width="2.2"/>
      <line x1="106" y1="106" x2="196" y2="38" stroke="#f43f5e" stroke-width="1.7" stroke-dasharray="4 2"/>
      <line x1="140" y1="106" x2="204" y2="38" stroke="#fb7185" stroke-width="1.7" stroke-dasharray="4 2"/>
      <circle cx="196" cy="44" r="14" fill="none" stroke="#be123c" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="242" y="54" fill="#be123c" font-size="8" font-weight="700">EWT = 9.52m</text>
      <text x="242" y="66" fill="#be123c" font-size="7.8">31 bunched</text>

      <rect x="330" y="8" width="300" height="110" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>
      <text x="480" y="25" text-anchor="middle" fill="#047857" font-size="8.6" font-weight="700">CLOSED-LOOP λ = (1−γ)/(1−ρ) = 0.50 &lt; 1 (STABLE)</text>
      <line x1="348" y1="106" x2="416" y2="38" stroke="#64748b" stroke-width="1.5"/>
      <line x1="392" y1="106" x2="472" y2="38" stroke="#0284c7" stroke-width="2.2"/>
      <polyline points="432,106 458,80 471,80 516,38" fill="none" stroke="#059669" stroke-width="2"/>
      <polyline points="472,106 501,78 510,78 556,38" fill="none" stroke="#059669" stroke-width="2"/>
      <circle cx="464" cy="80" r="3.5" fill="#d97706"/>
      <circle cx="505" cy="78" r="3.5" fill="#d97706"/>
      <text x="530" y="92" fill="#047857" font-size="8" font-weight="700">EWT = 5.43m (−43%)</text>
      <text x="530" y="104" fill="#b45309" font-size="7.8">Hold + Short-Turn @ S6</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Eigenvalue Stabilization on the Marey Diagram:</strong> Open-loop pole 1.25 amplifies errors exponentially; closed-loop pole 0.50 damps perturbations geometrically.</div>
  </div>

  <h2><span class="num-tag">5.</span> Matheuristic Production Architecture (MIP + Heuristics &lt; 2s)</h2>
  <p>
    In live rail/bus OCC (Lead DS + DS #2–3), full network MIQPs are solved in <strong>under 2 seconds</strong> via rolling-horizon <strong>Model Predictive Control (MPC)</strong>:
    (1) Heuristic candidate filtering restricts binary short-turns ${I('z_{v,s}')} to vehicles exceeding ${I('1.1 H^*')} delay and feasible turnback pockets;
    (2) Exact convex MIQP optimizes continuous holding ${I('h_{v,s}')} and candidate short-turns simultaneously;
    (3) Only the first 5 minutes of actions are executed before re-solving on fresh GPS/AVL telemetry every 60 seconds.
  </p>
  <div class="algo">
    <div class="algo-hdr">PYTHON · PYOMO + GUROBI ROLLING-HORIZON CONVEX QP CONTROLLER</div>
<pre class="code-pre">import pyomo.environ as pyo
m = pyo.ConcreteModel()
m.d = pyo.Var(V, S, domain=pyo.NonNegativeReals); m.h = pyo.Var(V, S, bounds=(0, 2.5))
def dyn(m, v, s):
    if s == 0: return m.d[v, 0] == init_dep[v]
    arr = m.d[v, s - 1] + run_time[s - 1] + delay_shock[v, s]
    hw  = H_star if v == 0 else (arr - m.d[v - 1, s])
    return m.d[v, s] == arr + tau0 + rho * hw + m.h[v, s]
m.dyn = pyo.Constraint(V, S, rule=dyn)
m.obj = pyo.Objective(expr=sum((m.d[v, s] - m.d[v - 1, s] - H_star)**2 for v in V[1:] for s in S)
                           + 0.35 * sum(m.h[v, s]**2 for v in V for s in S), sense=pyo.minimize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  'Lead DS + DS #2–3 · Real-Time Regulation (Rigorous Monograph)'
);
