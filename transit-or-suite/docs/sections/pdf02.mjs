import { D, I, wrapDoc } from './shared.mjs';

export const pdf02 = wrapDoc(
  '02 · Real-Time Bus & Rail Regulation — Deep Mathematical & Algorithmic Guide',
  '#10b981',
  'WORKSTREAM LEAD DS + DS #2–3 · REAL-TIME OCC CONTROL MONOGRAPH',
  'From the dynamical-systems proof of Bus Bunching and first-principles derivation of Excess Wait Time (EWT) to Rolling-Horizon MIQP/MIP holding, short-turning (retournement anticipé), and sub-second heuristic + MIP architectures.',
  ['Bus Bunching Eigenvalue Proof', 'EWT Renewal Derivation', 'Rolling-Horizon MIQP/MIP', 'Short-Turning Big-M', 'Headway Control Law', 'MIP + Heuristics'],
  `
  <h2><span class="num-tag">1.</span> Why Public Transit Is Inherently Unstable: Proof of Bus Bunching</h2>
  <p>
    Every commuter has lived this frustration: you stand on a tram or bus platform for 16 minutes on a "6-minute frequency" line, and suddenly <strong>three vehicles arrive bumper-to-bumper</strong> — the first crushed with passengers, the second half-empty, the third practically empty.
  </p>
  <p>
    In 1964, Gordon Newell and Renfrey Potts proved that this is not caused by bad drivers — it is a <strong>mathematical positive-feedback instability</strong> built into every high-frequency transit corridor! Let us derive it in 4 lines of algebra.
  </p>

  <h3>Dynamical-Systems Proof of Instability</h3>
  <p>
    Let ${I('d_{v,s}')} be the departure time of vehicle ${I('v')} from station ${I('s')}, and let ${I('H_{v,s} = d_{v,s} - d_{v-1,s}')} be the <strong>headway</strong> (time gap) between vehicle ${I('v')} and its leader ${I('v-1')}.
    Assuming constant link travel time ${I('r')} and passengers arriving at rate ${I('\\lambda')} (pax/min) who each take ${I('\\beta')} minutes to board:
  </p>
  ${D('d_{v,s} \\;=\\; d_{v,s-1} + r + \\tau_0 + \\beta \\lambda\\, H_{v,s}.')}
  <p>
    Now subtract the same equation for the preceding vehicle ${I('v-1')} to get the headway evolution equation, and define the dimensionless boarding-load parameter ${I('\\rho = \\beta \\lambda > 0')}:
  </p>
  ${D('H_{v,s} = H_{v,s-1} + \\rho\\,(H_{v,s} - H_{v-1,s}) \\quad\\Longrightarrow\\quad (1 - \\rho)\\, H_{v,s} = H_{v,s-1} - \\rho\\, H_{v-1,s}.')}
  <p>
    Write ${I('H_{v,s} = H^* + \\varepsilon_{v,s}')} where ${I('\\varepsilon_{v,s}')} is a small perturbation away from the target headway ${I('H^*')}. Suppose vehicle ${I('v')} suffers a tiny initial delay ${I('\\varepsilon > 0')} at station 1 (while its leader stays on time, ${I('\\varepsilon_{v-1,s} = 0')}). Then at every downstream station ${I('s = 1, 2, 3, \\dots')}:
  </p>
  ${D('\\varepsilon_{v,s} \\;=\\; \\left(\\frac{1}{1 - \\rho}\\right)^s \\varepsilon_{v,0}.')}
  <div class="box box-rose">
    <div class="box-title">Exponential Amplification!</div>
    Because ${I('0 < \\rho < 1')}, the amplification factor ${I('1/(1 - \\rho) > 1')}! Even with modest boarding load ${I('\\rho = 0.20')},
    ${I('(1/0.8)^8 = 5.96')}: a mere <strong>1-minute door jam at Station 1 explodes into a 6-minute gap by Station 9</strong>, while the trailing vehicle ${I('v+1')} receives a negative perturbation ${I('-\\varepsilon')} that accelerates it straight into the back of ${I('v')}!
    Without active OCC regulation, <em>every</em> high-frequency bus or tram line mathematically collapses into bunched platoons.
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">2.</span> First-Principles Proof of Excess Wait Time (EWT)</h2>
  <p>
    How should a mathematical optimizer measure passenger pain? Many naive systems minimize <em>schedule deviation</em> (earliness/lateness vs. a static timetable). On a frequent urban line (headway ${I('\\le 10')} min), passengers don&rsquo;t check timetables — they walk onto the platform at random!
    What actually hurts them is <strong>Expected Passenger Wait Time ${I('\\mathbb{E}[W]')}</strong>. Let us derive it from scratch:
  </p>
  <ol>
    <li>Over a long horizon with ${I('N')} headways ${I('H_1, H_2, \\dots, H_N')}, total elapsed time is ${I('T = \\sum_{k=1}^N H_k')}.</li>
    <li>A randomly arriving passenger lands inside headway interval ${I('k')} with probability proportional to its <em>length</em>: ${I('p_k = H_k / T')} (the <strong>Inspection Paradox</strong> — long gaps trap disproportionately many riders!).</li>
    <li>Given that a passenger arrives uniformly inside interval ${I('k')} of length ${I('H_k')}, their conditional expected wait is ${I('H_k / 2')}.</li>
  </ol>
  <p>Summing over all intervals gives the exact renewal-reward formula:</p>
  ${D('\\mathbb{E}[W] = \\sum_{k=1}^N \\left(\\frac{H_k}{T}\\right)\\frac{H_k}{2} = \\frac{\\frac{1}{N}\\sum_{k=1}^N H_k^2}{2\\,\\frac{1}{N}\\sum_{k=1}^N H_k} = \\frac{\\mathbb{E}[H^2]}{2\\,\\mathbb{E}[H]} = \\frac{\\mathbb{E}[H]^2 + \\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]} = \\underbrace{\\frac{\\mathbb{E}[H]}{2}}_{\\text{Scheduled Wait}} + \\underbrace{\\frac{\\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]}}_{\\text{Excess Wait Time (EWT)}}.')}
  <p>
    This derivation explains why <strong>minimizing headway variance ${I('\\sum (H_{v,s} - H^*)^2')}</strong> is mathematically equivalent to minimizing passenger Excess Wait Time!
  </p>

  <h2><span class="num-tag">3.</span> Complete Rolling-Horizon MIQP/MIP Regulation Formulation</h2>
  <p>
    Now we introduce the three real-world OCC control levers used by rail and bus dispatchers:
  </p>
  <table>
    <thead>
      <tr><th style="width:20%;">Control Lever</th><th style="width:18%;">Decision Var</th><th style="width:62%;">How It Works &amp; Trade-Off</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>1. Holding</strong></td><td>${I('h_{v,s} \\in [0, h_{\\max}]')}</td><td>Deliberately holds an early/bunched vehicle at a control point for 30–150 seconds. Slightly delays onboard riders in exchange for massively shrinking wait times &amp; crowding downstream.</td></tr>
      <tr><td><strong>2. Short-Turning</strong><br/>(<em>Retournement anticipé</em>)</td><td>${I('z_{v,s} \\in \\{0, 1\\}')}</td><td>Turns a severely late vehicle back early at a track crossover pocket ${I('s \\in \\mathcal{S}_{\\text{turn}}')} so it enters the opposite direction right on time to plug an upcoming hole!</td></tr>
      <tr><td><strong>3. Speed / TSP</strong></td><td>${I('\\delta_{v,s} \\in [0, \\delta_{\\max}]')}</td><td>Grants Transit Signal Priority (extended green lights) or eco-speed recovery to late vehicles, trimming 10–25 seconds per inter-station link.</td></tr>
    </tbody>
  </table>

  ${D('\\begin{aligned} \\min_{d, a, h, \\delta, z}\\quad & \\sum_{v \\in \\mathcal{V}} \\sum_{s \\in \\mathcal{S}} \\Big[ w_H\\,(d_{v,s} - d_{v-1,s} - H^*)^2 \\;+\\; w_h\\, n_{v,s}^{\\text{onboard}}\\, h_{v,s} \\;+\\; w_{\\text{tr}}\\, \\delta_{v,s} \\Big] \\;+\\; \\sum_{v, s \\in \\mathcal{S}_{\\text{turn}}} C_{\\text{ST}}\\, z_{v,s} \\\\[4pt] \\text{s.t.}\\quad & (1)\\quad a_{v,s} = d_{v,s-1} + r_{v,s-1} - \\delta_{v,s} && \\text{(inter-station travel + TSP gain)} \\\\ & (2)\\quad d_{v,s} \\ge a_{v,s} + \\tau_0 + \\beta \\lambda\\,(a_{v,s} - d_{v-1,s}) + h_{v,s} - M\\sum_{s\' < s} z_{v,s\'} && \\text{(dwell feedback + holding)} \\\\ & (3)\\quad d_{v,s} \\ge d_{v-1,s} + H_{\\min} - M\\sum_{s\' \\le s} z_{v,s\'} && \\text{(rail safety / no overtaking)} \\\\ & (4)\\quad \\sum_{s \\in \\mathcal{S}_{\\text{turn}}} z_{v,s} \\le 1 && \\text{(at most 1 short-turn per trip)} \\\\ & (5)\\quad 0 \\le h_{v,s} \\le h_{\\max}, \\qquad 0 \\le \\delta_{v,s} \\le \\delta_{\\max}, \\qquad z_{v,s} \\in \\{0,1\\}. \\end{aligned}')}

  <div class="page-break"></div>
  <h2><span class="num-tag">4.</span> Why Production Needs "MIP + Heuristics" (and Daganzo&rsquo;s Control Law)</h2>
  <p>
    Look at the formulation above: it has quadratic objective terms (convex QP), continuous timing variables, AND binary short-turn/re-indexing variables ${I('z_{v,s}')} linked by Big-M constraints — making it a <strong>Mixed-Integer Quadratic Program (MIQP)</strong>.
    On a full metro or bus network with 40 vehicles, 30 stations, and crew-relief constraints, solving a raw MIQP to 0% gap can take 30–120 seconds. But an OCC regulator staring at a stalled tram needs a recommendation in <strong>under 2 seconds</strong>!
  </p>

  <h3>Two Classic Acceleration Techniques Used Together</h3>
  <div class="two-col">
    <div class="box box-sky" style="margin:0;">
      <div class="box-title">1. Closed-Form Feedback Holding (Daganzo 2009)</div>
      When no short-turn is needed, the optimal continuous holding time at station ${I('s')} has a stunningly simple feedback law balancing forward and backward headways:
      ${D('h_{v,s}^* = \\operatorname{clip}_{[0, h_{\\max}]}\\!\\Big(\\gamma\\,(H^* - H_{v,s}^{\\text{pred}})\\Big)')}
      Holding a trailing vehicle proportional to its headway deficit (${I('\\gamma \\approx 0.55\\text{–}0.75')}) flips the system eigenvalue from ${I('>1')} to ${I('<1')}, making the corridor <strong>asymptotically self-healing</strong>!
    </div>
    <div class="box box-emerald" style="margin:0;">
      <div class="box-title">2. Matheuristic Decomposition (Heuristic + Fast QP/MIP)</div>
      <ol style="margin:0; padding-left:15px;">
        <li><strong>Fast Heuristic Filter:</strong> Identify only the 2–3 vehicles with delay ${I('> 1.1 H^*')} and feasible crossover pockets.</li>
        <li><strong>Reduced MIQP / Warm-Start:</strong> Solve the exact MIQP with only those ~6 binary variables active (solves in <strong>15–80 ms</strong> in Gurobi/HiGHS!).</li>
        <li><strong>Rolling Horizon (MPC):</strong> Dispatch only the next 5 minutes of holds/short-turns, wait 60s for live GPS/AVL updates, and re-solve!</li>
      </ol>
    </div>
  </div>

  <div class="fig">
    <svg viewBox="0 0 640 142" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="295" height="122" rx="8" fill="#fff1f2" stroke="#fda4af"/>
      <text x="157" y="28" text-anchor="middle" fill="#be123c" font-size="9" font-weight="700">UNREGULATED: EWT = 9.52 min (31 BUNCHED PAIRS)</text>
      <line x1="28" y1="115" x2="96" y2="40" stroke="#64748b" stroke-width="1.5"/>
      <line x1="72" y1="115" x2="188" y2="40" stroke="#e11d48" stroke-width="2.3"/>
      <line x1="106" y1="115" x2="196" y2="40" stroke="#f43f5e" stroke-width="1.7" stroke-dasharray="4 2"/>
      <line x1="140" y1="115" x2="204" y2="40" stroke="#fb7185" stroke-width="1.7" stroke-dasharray="4 2"/>
      <circle cx="196" cy="46" r="15" fill="none" stroke="#be123c" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="242" y="55" fill="#be123c" font-size="8" font-weight="700">T3+T4+T5</text>
      <text x="242" y="66" fill="#be123c" font-size="8" font-weight="700">Bunched!</text>
      <text x="92" y="84" fill="#9f1239" font-size="8" font-weight="600">15-min gap → crowded</text>

      <rect x="330" y="10" width="300" height="122" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>
      <text x="480" y="28" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">OR REGULATED: EWT = 5.43 min (−43% EXCESS WAIT)</text>
      <line x1="348" y1="115" x2="416" y2="40" stroke="#64748b" stroke-width="1.5"/>
      <line x1="392" y1="115" x2="472" y2="40" stroke="#0284c7" stroke-width="2.3"/>
      <polyline points="432,115 458,86 471,86 516,40" fill="none" stroke="#059669" stroke-width="2"/>
      <polyline points="472,115 501,84 510,84 556,40" fill="none" stroke="#059669" stroke-width="2"/>
      <circle cx="464" cy="86" r="3.6" fill="#d97706"/>
      <circle cx="505" cy="84" r="3.6" fill="#d97706"/>
      <text x="530" y="99" fill="#b45309" font-size="8" font-weight="700">Optimal Holds (1–2m)</text>
      <text x="530" y="111" fill="#047857" font-size="8">+ Short-Turn T3 @ S6</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Worked Demo Comparison (9-min disruption on T3 at S4):</strong> Without control, T4 and T5 slam straight into delayed T3 (31 bunched station-pairs). Rolling-Horizon Holding + Short-Turning cuts Excess Wait Time by 43% in under 1 ms.</div>
  </div>

  <h2><span class="num-tag">5.</span> Pyomo / Gurobi Rolling-Horizon Holding Snippet</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · ROLLING-HORIZON CONVEX QP HOLDING CONTROLLER</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel()
m.d = pyo.Var(V, S, domain=pyo.NonNegativeReals)  # departure time
m.h = pyo.Var(V, S, bounds=(0, 2.5))              # holding time (min)

# Headway dynamics with positive-feedback dwell (beta * lam)
def dyn_rule(m, v, s):
    if s == 0: return m.d[v, 0] == init_dep[v]
    arr = m.d[v, s - 1] + run_time[s - 1] + delay_shock[v, s]
    hw  = H_star if v == 0 else (arr - m.d[v - 1, s])
    return m.d[v, s] == arr + tau0 + beta * lam * hw + m.h[v, s]
m.dyn = pyo.Constraint(V, S, rule=dyn_rule)

# Minimize Excess Wait Time proxy (headway variance) + onboard holding discomfort
m.obj = pyo.Objective(
    expr=sum((m.d[v, s] - m.d[v - 1, s] - H_star)**2 for v in V[1:] for s in S)
         + 0.35 * sum(m.h[v, s]**2 for v in V for s in S),
    sense=pyo.minimize)
pyo.SolverFactory("gurobi_direct").solve(m)  # Solves in < 20 ms!</pre>
  </div>
  `,
  'Lead DS + DS #2–3 · Real-Time Bus & Rail Regulation'
);
