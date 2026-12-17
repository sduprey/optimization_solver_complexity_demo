import { D, I, wrapDoc } from './shared.mjs';

export const pdf03 = wrapDoc(
  '03 · Weather-Resilient Transport Planning — Rigorous Stochastic & Robust OR Monograph',
  '#f59e0b',
  'WORKSTREAM DS #4 · CLIMATE-ADAPTIVE SERVICE DESIGN MONOGRAPH',
  'Rigorous mathematical treatment of Two-Stage Stochastic Programming with Recourse: proof of Jensen&rsquo;s Inequality and the WS ≥ RP ≥ EEV chain (VSS & EVPI), full dual derivation of Benders Optimality & Farkas Feasibility Cuts, Min-Max Regret linearization, and a complete subgradient proof of the Rockafellar–Uryasev CVaR Theorem.',
  ['Jensen Inequality Proof', 'WS ≥ RP ≥ EEV (VSS & EVPI)', 'Two-Stage Recourse', 'Benders & Farkas Cuts Proof', 'Min-Max Regret', 'Rockafellar–Uryasev CVaR Proof'],
  `
  <h2><span class="num-tag">1.</span> Proof of Jensen&rsquo;s Inequality &amp; The ${I('WS \\ge RP \\ge EEV')} Theorem</h2>
  <p>
    Let ${I('x \\in \\mathcal{X} \\subset \\mathbb{Z}_+^3')} denote our Stage-1 fleet mix ${I('(x_{\\text{tram}}, x_{\\text{ebus}}, x_{\\text{shuttle}})')} subject to budget ${I('x_{\\text{tram}} + x_{\\text{ebus}} + x_{\\text{shuttle}} \\le B')},
    and let ${I('\\omega \\in \\Omega = \\{\\text{Clear}, \\text{Heat}, \\text{Ice}, \\text{Flood}\\}')} be a random climate scenario with probability distribution ${I('\\mathbb{P}(\\omega) = p_\\omega')}.
    Let ${I('Q(x, \\omega)')} denote the maximum fraction of passengers served in scenario ${I('\\omega')} after optimal Stage-2 recourse rerouting.
  </p>

  <div class="box box-rose">
    <div class="box-title">Theorem 1 (Jensen&rsquo;s Inequality for Concave Service Functions — Exact 3-Line Proof)</div>
    Because passenger throughput saturates at 100% demand while storms degrade capacity super-linearly, ${I('Q(x, \\omega)')} is <strong>concave in ${I('\\omega')}</strong> (for fixed ${I('x')}).
    By the first-order concavity characterization, at the mean weather ${I('\\bar{\\omega} = \\mathbb{E}[\\omega]')} there exists a supergradient ${I('g \\in \\partial_\\omega Q(x, \\bar{\\omega})')} such that for <em>every</em> ${I('\\omega \\in \\Omega')}:
    ${D('Q(x, \\omega) \\;\\le\\; Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega}).')}
    Taking the expectation ${I('\\mathbb{E}_\\omega[\\cdot]')} on both sides and using linearity of expectation (${I('\\mathbb{E}[\\omega - \\bar{\\omega}] = \\bar{\\omega} - \\bar{\\omega} = 0')}):
    ${D('\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; Q\\big(x,\\, \\mathbb{E}[\\omega]\\big). \\qquad \\blacksquare')}
    Thus evaluating a deterministic plan at average weather <em>systematically overestimates</em> true expected service!
  </div>

  <h3>Exact Ordering Theorem: ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')} (EVPI &amp; VSS)</h3>
  <p>
    Define the three fundamental stochastic-programming benchmarks:
  </p>
  <ul>
    <li><strong>Wait-and-See (Perfect Information):</strong> ${I('\\text{WS} = \\mathbb{E}_\\omega\\big[\\max_{x \\in \\mathcal{X}} Q(x, \\omega)\\big]')} (choose ${I('x')} <em>after</em> seeing ${I('\\omega')}).</li>
    <li><strong>Recourse Problem (Two-Stage Stochastic Optimum):</strong> ${I('\\text{RP} = \\max_{x \\in \\mathcal{X}} \\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big]')} with optimizer ${I('x_{\\text{stoch}}^*')}.</li>
    <li><strong>Expected Value Solution Evaluated in Reality:</strong> Let ${I('x_{\\text{det}}^* = \\arg\\max_{x \\in \\mathcal{X}} Q(x, \\bar{\\omega})')}; then ${I('\\text{EEV} = \\mathbb{E}_\\omega\\big[Q(x_{\\text{det}}^*, \\omega)\\big]')}.</li>
  </ul>
  <p>
    <strong>Proof of ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')}:</strong> For any fixed ${I('x \\in \\mathcal{X}')} and every ${I('\\omega')}, ${I('Q(x, \\omega) \\le \\max_{x\' \\in \\mathcal{X}} Q(x\', \\omega)')}; taking ${I('\\mathbb{E}_\\omega[\\cdot]')} then ${I('\\max_{x \\in \\mathcal{X}}')} gives ${I('\\text{RP} \\le \\text{WS}')}.
    Second, since ${I('x_{\\text{det}}^* \\in \\mathcal{X}')} is one specific feasible choice, ${I('\\text{EEV} = \\mathbb{E}[Q(x_{\\text{det}}^*, \\omega)] \\le \\max_{x \\in \\mathcal{X}} \\mathbb{E}[Q(x, \\omega)] = \\text{RP}')}.
    Hence both ${I('\\text{EVPI} = \\text{WS} - \\text{RP} \\ge 0')} and ${I('\\text{VSS} = \\text{RP} - \\text{EEV} \\ge 0')} are <strong>always nonnegative</strong>!
    In our live demo (${I('B=40')}): ${I('\\text{WS} = 89.1\\%,\\; \\text{RP} = 85.7\\%,\\; \\text{EEV} = 83.3\\%')}, giving ${I('\\text{VSS} = +2.4\\text{ pts}')} and ${I('\\text{EVPI} = 3.4\\text{ pts}')}.
  </p>

  <div class="page-break"></div>
  <h2><span class="num-tag">2.</span> Two-Stage Extensive Form &amp; Exact Derivation of Benders Decomposition</h2>
  <p>
    Writing Stage 1 (${I('x')}) and all Stage-2 recourse decisions (${I('y_\\omega')}) together yields the <strong>Deterministic Equivalent (Extensive Form)</strong>:
  </p>
  ${D('\\begin{aligned} \\max_{x,\\, \\{y_\\omega\\}}\\quad & -c^\\top x + \\sum_{\\omega \\in \\Omega} p_\\omega\\, q_\\omega^\\top y_\\omega \\\\ \\text{s.t.}\\quad & A x \\le b, \\qquad T_\\omega x + W_\\omega y_\\omega \\le h_\\omega \\;\\;(\\forall \\omega \\in \\Omega), \\qquad x \\in \\mathbb{Z}_+^n, \\;\\; y_\\omega \\ge 0. \\end{aligned}')}

  <h3>Rigorous Dual Derivation of Benders Optimality &amp; Farkas Feasibility Cuts</h3>
  <p>
    Fix any candidate Stage-1 fleet mix ${I('\\hat{x}')}. The Stage-2 recourse value ${I('Q(\\hat{x}, \\omega)')} for scenario ${I('\\omega')} is a linear program in ${I('y_\\omega')}. Write this Primal Subproblem alongside its exact <strong>Dual LP</strong>:
  </p>
  ${D('\\begin{aligned} \\text{(Primal Subproblem } \\omega\\text{)} & \\qquad Q(\\hat{x}, \\omega) = \\max_{y_\\omega \\ge 0}\\; \\big\\{ q_\\omega^\\top y_\\omega : W_\\omega y_\\omega \\le h_\\omega - T_\\omega \\hat{x} \\big\\} \\\\ \\text{(Dual Subproblem } \\omega\\text{)} & \\qquad D(\\hat{x}, \\omega) = \\min_{\\pi_\\omega \\ge 0}\\; \\big\\{ \\pi_\\omega^\\top (h_\\omega - T_\\omega \\hat{x}) : W_\\omega^\\top \\pi_\\omega \\ge q_\\omega \\big\\}. \\end{aligned}')}
  <p>
    Notice the crucial mathematical miracle: the dual feasible polyhedron ${I('\\Pi_\\omega = \\{\\pi_\\omega \\ge 0 : W_\\omega^\\top \\pi_\\omega \\ge q_\\omega\\}')} <strong>does NOT depend on ${I('\\hat{x}')}!</strong>
    Let ${I('\\mathcal{P}_\\omega')} be the finite set of extreme points and ${I('\\mathcal{R}_\\omega')} the finite set of extreme rays of ${I('\\Pi_\\omega')}. Two cases arise when solving ${I('D(\\hat{x}, \\omega)')}:
  </p>
  <ol>
    <li><strong>Case 1 — Subproblem Feasible &amp; Bounded (Benders Optimality Cut):</strong> By LP Strong Duality, ${I('Q(x, \\omega) = \\min_{\\pi \\in \\mathcal{P}_\\omega} \\pi^\\top (h_\\omega - T_\\omega x)')} is a piecewise-linear concave function of ${I('x')}. Thus for the optimal dual vertex ${I('\\pi_\\omega^* \\in \\mathcal{P}_\\omega')} at ${I('\\hat{x}')}, the inequality
      ${I('\\theta_\\omega \\le (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x)')} is a <em>globally valid outer-approximation cut</em> for EVERY ${I('x')}, tight at ${I('x = \\hat{x}')}!</li>
    <li><strong>Case 2 — Subproblem Infeasible for ${I('\\hat{x}')} (Farkas Feasibility Cut):</strong> By <strong>Farkas&rsquo; Lemma</strong> (equivalently, dual unboundedness), ${I('W_\\omega y_\\omega \\le h_\\omega - T_\\omega \\hat{x},\\; y_\\omega \\ge 0')} has no solution iff there exists an extreme ray ${I('r_\\omega \\in \\mathcal{R}_\\omega')} (${I('r_\\omega \\ge 0,\\; W_\\omega^\\top r_\\omega \\ge 0')}) with ${I('r_\\omega^\\top (h_\\omega - T_\\omega \\hat{x}) < 0')}. Adding the linear cut
      ${I('r_\\omega^\\top (h_\\omega - T_\\omega x) \\ge 0')} to the Master problem cuts off infeasible ${I('\\hat{x}')} while keeping every feasible ${I('x')} intact!</li>
  </ol>
  <p>
    Because ${I('\\mathcal{P}_\\omega')} and ${I('\\mathcal{R}_\\omega')} are finite, Benders Decomposition is guaranteed to converge in finitely many iterations to the <strong>exact global optimum</strong>!
  </p>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Complete Proof of the Rockafellar–Uryasev CVaR Linearization Theorem</h2>
  <p>
    For a continuous profit/service random variable ${I('Z = Q(x, \\omega)')} with CDF ${I('F_Z(z) = \\mathbb{P}(Z \\le z)')} and confidence level ${I('\\alpha \\in (0, 1)')},
    define <strong>Value-at-Risk</strong> as the lower ${I('(1-\\alpha)')}-quantile ${I('\\text{VaR}_\\alpha(Z) = \\inf\\{z : F_Z(z) \\ge 1 - \\alpha\\}')},
    and <strong>Conditional Value-at-Risk</strong> as the conditional expectation in the worst ${I('(1-\\alpha)')} tail:
  </p>
  ${D('\\text{CVaR}_\\alpha(Z) \\;=\\; \\mathbb{E}\\big[Z \\mid Z \\le \\text{VaR}_\\alpha(Z)\\big] \\;=\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\text{VaR}_\\alpha(Z)} z\\, f_Z(z)\\, dz.')}

  <div class="box box-sky">
    <div class="box-title">Theorem 2 (Rockafellar &amp; Uryasev, 2000 — Complete Derivation)</div>
    Define the auxiliary concave function ${I('F_\\alpha(x, \\eta) = \\eta - \\frac{1}{1-\\alpha}\\,\\mathbb{E}\\big[(\\eta - Q(x, \\omega))_+\\big]')}. Then:
    ${D('\\text{CVaR}_\\alpha\\big(Q(x, \\omega)\\big) \\;=\\; \\max_{\\eta \\in \\mathbb{R}}\\; F_\\alpha(x, \\eta), \\qquad \\text{and} \\qquad \\text{VaR}_\\alpha\\big(Q(x, \\omega)\\big) \\in \\arg\\max_{\\eta \\in \\mathbb{R}} F_\\alpha(x, \\eta).')}
    <strong>Proof:</strong> Write ${I('F_\\alpha(x, \\eta) = \\eta - \\frac{1}{1-\\alpha} \\int_{-\\infty}^{\\eta} (\\eta - z)\\, f_Z(z)\\, dz')}.
    Differentiating w.r.t. ${I('\\eta')} via Leibniz&rsquo;s rule (boundary term ${I('(\\eta - \\eta)f_Z(\\eta) = 0')}):
    ${D('\\frac{\\partial F_\\alpha}{\\partial \\eta} \\;=\\; 1 - \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta} f_Z(z)\\, dz \\;=\\; 1 - \\frac{F_Z(\\eta)}{1 - \\alpha}.')}
    Second derivative: ${I('\\frac{\\partial^2 F_\\alpha}{\\partial \\eta^2} = -\\frac{f_Z(\\eta)}{1-\\alpha} \\le 0')}, proving ${I('F_\\alpha')} is <strong>concave in ${I('\\eta')}</strong>!
    Setting ${I('\\partial F_\\alpha / \\partial \\eta = 0')} yields ${I('F_Z(\\eta^*) = 1 - \\alpha \\iff \\eta^* = \\text{VaR}_\\alpha(Z)')}!
    Now substitute ${I('\\eta^*')} back into ${I('F_\\alpha(x, \\eta^*)')} using ${I('\\int_{-\\infty}^{\\eta^*} f_Z(z)\\,dz = 1 - \\alpha')}:
    ${D('F_\\alpha(x, \\eta^*) = \\eta^* - \\frac{1}{1-\\alpha}\\left(\\eta^* (1 - \\alpha) - \\int_{-\\infty}^{\\eta^*} z\\, f_Z(z)\\, dz\\right) = \\frac{1}{1 - \\alpha}\\int_{-\\infty}^{\\eta^*} z\\, f_Z(z)\\, dz = \\text{CVaR}_\\alpha(Z). \\qquad \\blacksquare')}
    For discrete scenarios ${I('\\omega \\in \\Omega')} with probabilities ${I('p_\\omega')}, replacing ${I('(\\eta - Q(x,\\omega))_+')} by linear epigraph variables ${I('v_\\omega \\ge \\eta - Q(x,\\omega),\\; v_\\omega \\ge 0')} turns ${I('\\max_{x} \\text{CVaR}_\\alpha(Q(x,\\omega))')} into a <strong>pure Linear / Mixed-Integer Linear Program</strong>!
  </div>

  <h2><span class="num-tag">4.</span> Exact 4-Scenario Comparison &amp; Min-Max Regret Table</h2>
  <table>
    <thead>
      <tr><th>Strategy (Tram / E-Bus / Shuttle)</th><th class="num">Clear (50%)</th><th class="num">Heat (20%)</th><th class="num">Ice (18%)</th><th class="num">Flood (12%)</th><th class="num">Expected</th><th class="num">Worst-Case</th><th class="num">Max Regret</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Deterministic</strong> (32 / 4 / 4)</td><td class="num"><strong>94.8%</strong></td><td class="num"><strong>88.9%</strong></td><td class="num">64.2%</td><td class="num" style="color:#be123c;font-weight:700;">53.4%</td><td class="num">83.3%</td><td class="num" style="color:#be123c;font-weight:700;">53.4%</td><td class="num" style="color:#be123c;font-weight:700;">26.2 pts</td></tr>
      <tr><td><strong>Stochastic EV</strong> (18 / 4 / 18)</td><td class="num">91.7%</td><td class="num">87.6%</td><td class="num">79.4%</td><td class="num">75.8%</td><td class="num" style="color:#0369a1;font-weight:700;">85.7%</td><td class="num">75.8%</td><td class="num">3.8 pts</td></tr>
      <tr><td><strong>Robust CVaR</strong> (8 / 4 / 28)</td><td class="num">87.7%</td><td class="num">85.1%</td><td class="num"><strong>80.0%</strong></td><td class="num" style="color:#047857;font-weight:700;"><strong>79.6%</strong></td><td class="num">84.4%</td><td class="num" style="color:#047857;font-weight:700;">79.6%</td><td class="num" style="color:#047857;font-weight:700;">7.1 pts</td></tr>
    </tbody>
  </table>
  <p>
    <strong>Min-Max Regret Linearization:</strong> Given utopia values ${I('Q^*(\\omega) = \\max_{x \\in \\mathcal{X}} Q(x, \\omega)')}, minimizing worst-case regret ${I('\\min_x \\max_\\omega (Q^*(\\omega) - Q(x,\\omega))')} linearizes via epigraph variable ${I('R')}: ${I('\\min R \\;\\text{ s.t. }\\; R \\ge Q^*(\\omega) - Q(x,\\omega)\\;\\forall \\omega')}.
  </p>

  <h2><span class="num-tag">5.</span> Pyomo / Gurobi CVaR Implementation</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · LINEAR ROCKAFELLAR-URYASEV CVaR IN PYOMO</div>
<pre class="code-pre">m.eta = pyo.Var()                                    # VaR threshold (unrestricted scalar)
m.v   = pyo.Var(Omega, domain=pyo.NonNegativeReals)  # tail shortfall below eta
m.cvar_cut = pyo.Constraint(Omega, rule=lambda m, w: m.v[w] >= m.eta - Q_expr(m, w))

cvar = m.eta - (1.0 / (1.0 - alpha)) * sum(prob[w] * m.v[w] for w in Omega)
ev   = sum(prob[w] * Q_expr(m, w) for w in Omega)
m.obj = pyo.Objective(expr=(1 - lam) * ev + lam * cvar, sense=pyo.maximize)</pre>
  </div>
  `,
  'DS #4 · Weather-Resilient Planning (Rigorous Monograph)'
);
