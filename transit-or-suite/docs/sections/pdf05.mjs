import { D, I, wrapDoc } from './shared.mjs';

export const pdf05 = wrapDoc(
  '05 · ML Absence Forecasting → Reserve Sizing — Beginner-Friendly Predict-then-Optimize Guide',
  '#a855f7',
  'WORKSTREAM DS #6 · PREDICTIVE STAFFING & NEWSVENDOR OR MONOGRAPH',
  'Why predicting the average number of sick drivers (P50) loses thousands of euros — explained first with a 10-day arithmetic table, then via Marginal Analysis and Leibniz&rsquo;s Calculus Proof of the Newsvendor Critical Fractile, Pinball Loss, Split Conformal Prediction, and a 2-feature SHAP toy game.',
  ['10-Day P50 vs P84 Table', 'Marginal Analysis Intuition', 'Leibniz Calculus Proof', 'Pinball Loss Arithmetic', 'Conformal Prediction Steps', '2-Feature SHAP Toy Game'],
  `
  <h2><span class="num-tag">1.</span> Why Predicting the Average (P50) Loses Money: A 10-Day Arithmetic Experiment</h2>
  <p>
    Workstream DS #6 starts with Machine Learning: predict how many drivers ${I('\\tilde{A}_t')} out of a 120-driver depot will call in sick tomorrow.
    Most ML beginners train XGBoost/LightGBM with <strong>Mean Squared Error (MSE)</strong>, which predicts the <em>average</em> (roughly the <strong>P50 median</strong> — half of days are below it, half are above it).
  </p>
  <p>
    Now test what happens in real life! Suppose over 10 winter days, actual driver absences are:
    <code>[6, 7, 8, 9, 10, 10, 11, 12, 14, 17]</code> (average = <strong>10.4</strong>, median P50 = <strong>10</strong>).
    Compare two staffing rules when 1 standby driver costs ${I('c_s = \\text{€260/day}')} and 1 cancelled trip costs ${I('c_u = \\text{€1,400/shift}')}:
  </p>

  <div class="box box-rose">
    <div class="box-title">10-Day Euro Showdown: Naive Mean (R = 10) vs. Quantile-Optimal (R = 13)</div>
    <ul style="margin:3px 0 0 0;">
      <li><strong>Plan A — Naive Mean Staffing (${I('R = 10')} reserves/day):</strong>
        Standby bill = ${I('10 \\text{ days} \\times 10 \\times \\text{€260} = \\mathbf{\\text{€26,000}}')}.
        Uncovered shifts on the 4 bad days (11, 12, 14, 17) = ${I('(1 + 2 + 4 + 7) = \\mathbf{14\\text{ cancelled shifts}}')} × €1,400 = <strong>€19,600 in fines!</strong>
        <br/>→ <strong>Total 10-Day Cost = €45,600!</strong></li>
      <li><strong>Plan B — Risk-Aware Staffing (${I('R = 13')} reserves/day — near P84!):</strong>
        Standby bill = ${I('10 \\times 13 \\times \\text{€260} = \\mathbf{\\text{€33,800}}')} (+€7,800 more standby).
        Uncovered shifts ONLY on days 14 and 17 = ${I('(1 + 4) = \\mathbf{5\\text{ cancelled shifts}}')} × €1,400 = <strong>€7,000 in fines!</strong>
        <br/>→ <strong>Total 10-Day Cost = €40,800 → SAVES €4,800 AND PREVENTS 9 CANCELLED TRAMS!</strong></li>
    </ul>
    <strong>Lesson:</strong> Because a cancelled trip costs <strong>5.4× more</strong> than a standby driver, deliberately holding extra reserves is dramatically cheaper!
  </div>

  <h2><span class="num-tag">2.</span> Deriving the Optimal Reserve Pool Two Ways: Pure Intuition &amp; Exact Calculus</h2>
  <p>
    First, decode three scary-sounding probability symbols in one sentence each:
    <strong>PDF ${I('f(a)')}</strong> is the height of the bell curve at ${I('a')} absences;
    <strong>CDF ${I('F(R) = \\mathbb{P}(\\tilde{A} \\le R)')}</strong> is the probability that actual absences stay at or below ${I('R')};
    <strong>Inverse CDF ${I('F^{-1}(q)')}</strong> answers the reverse question: <em>"How many reserves ${I('R')} do I need so that ${I('q\\%')} of days are safely covered?"</em>
  </p>

  <div class="box box-sky">
    <div class="box-title">Way 1 — Plain-English Marginal Analysis (Zero Calculus!)</div>
    Suppose you already plan to hire ${I('R')} reserve drivers, and ask: <em>"Should I hire 1 more reserve driver (${I('R+1')})?"</em>
    <ul style="margin:2px 0 0 0;">
      <li><strong>Marginal Cost (if not needed):</strong> Whenever absences stay ${I('\\le R')} (probability ${I('F(R)')}), that extra driver sits idle and costs ${I('c_o = \\text{€260}')}. Expected overage cost = ${I('c_o \\cdot F(R)')}.</li>
      <li><strong>Marginal Saving (if needed!):</strong> Whenever absences exceed ${I('R')} (probability ${I('1 - F(R)')}), that extra driver prevents a €1,400 cancellation! Expected saving = ${I('c_u \\cdot (1 - F(R))')}.</li>
    </ul>
    Keep adding reserve drivers until <strong>Marginal Cost = Marginal Saving</strong>:
    ${D('c_o\\, F(R^*) \\;=\\; c_u\\big(1 - F(R^*)\\big) \\quad\\Longrightarrow\\quad F(R^*) \\;=\\; \\frac{c_u}{c_u + c_o} \\quad\\Longrightarrow\\quad R^* \\;=\\; F^{-1}\\!\\left(\\frac{c_u}{c_u + c_o}\\right)!')}
  </div>

  <div class="page-break"></div>
  <h3>Way 2 — Formal Calculus Proof (Leibniz&rsquo;s Integral Rule)</h3>
  <p>
    Write the total expected net overage + underage cost as an integral over all possible absence counts ${I('a')}:
  </p>
  ${D('C(R) \\;=\\; c_o \\int_0^R (R - a)\\, f(a)\\, da \\;+\\; c_u \\int_R^\\infty (a - R)\\, f(a)\\, da.')}
  <p>
    Differentiate with respect to ${I('R')} using Leibniz&rsquo;s rule (the boundary terms at ${I('a = R')} both equal ${I('(R-R)f(R) = 0')}!):
  </p>
  ${D('C\'(R) = c_o \\int_0^R f(a)\\,da \\;-\\; c_u \\int_R^\\infty f(a)\\,da = c_o F(R) - c_u(1 - F(R)) = 0 \\;\\Longrightarrow\\; F(R^*) = \\frac{c_u}{c_u + c_o}.')}
  <p>
    Check convexity: ${I('C\'\'(R) = (c_o + c_u) f(R) \\ge 0')} everywhere — proving the cost curve is a smooth U-shaped bowl with one unique global minimum!
    With ${I('c_o = \\text{€260}')} and ${I('c_u = \\text{€1,400}')}, the exact optimal target is ${I('1400 / (1400 + 260) = \\mathbf{84.3\\%}')} (the <strong>P84.3 quantile</strong>)!
  </p>

  <div class="box box-amber">
    <div class="box-title">Quick Note on Gross Standby Cost Form vs. Net Overage Form</div>
    If your transit contract pays ${I('c_s')} for <em>every</em> reserve driver even when used (gross form ${I('C(R) = c_s R + c_u \\mathbb{E}[(\\tilde{A}-R)_+]')}), the exact same derivative gives ${I('C\'(R) = c_s - c_u(1-F(R)) = 0 \\implies F(R^*) = (c_u - c_s)/c_u = 1140/1400 = 81.4\\%')}. Either way, the optimal staffing level is way above P50 (81–84%)!
    And when ${I('\\tilde{A}_t \\sim \\mathcal{N}(\\mu_t, \\sigma_t^2)')} with ${I('z = (R-\\mu_t)/\\sigma_t')}, our browser demo evaluates exact expected cancelled shifts via the Gaussian shortfall identity:
    ${I('\\mathbb{E}[(\\tilde{A}_t - R)_+] = \\sigma_t(\\phi(z) - z(1 - \\Phi(z)))')}.
  </div>

  <h2><span class="num-tag">3.</span> The Three Modern ML Building Blocks Inside DS #6</h2>

  <h3>1. Pinball Loss — Teaching ML to Care 5.4× More About Under-Predicting!</h3>
  <p>
    Standard MSE penalizes predicting 2 too low and 2 too high equally (${I('2^2 = (-2)^2 = 4')}).
    <strong>Pinball Loss</strong> at quantile ${I('q = 0.843')} makes the ML training loss match our business euro asymmetry:
  </p>
  ${D('\\mathcal{L}_q(y, \\hat{y}) \\;=\\; \\max\\!\\big(q(y - \\hat{y}),\\; (q - 1)(y - \\hat{y})\\big).')}
  <ul>
    <li><strong>Under-predict by 2 sick drivers</strong> (actual 12, predicted 10 → ${I('y - \\hat{y} = +2')}): loss = ${I('0.843 \\times 2 = \\mathbf{1.686}')} (heavy penalty!).</li>
    <li><strong>Over-predict by 2 sick drivers</strong> (actual 8, predicted 10 → ${I('y - \\hat{y} = -2')}): loss = ${I('(1 - 0.843) \\times 2 = \\mathbf{0.314}')} (5.4× lighter penalty!).</li>
  </ul>
  <p>
    Ratio: ${I('1.686 / 0.314 = \\mathbf{5.37} = \\text{€1,400} / \\text{€260}')}! Training LightGBM with Pinball Loss at ${I('q^*')} directly optimizes operational euros!
  </p>

  <h3>2. Split Conformal Prediction — Guaranteed Safety Bands in 4 Plain Steps</h3>
  <p>
    ML models can be overconfident when a new flu wave hits. <strong>Split Conformal Prediction</strong> fixes that with a math guarantee that requires <em>zero bell-curve assumptions</em>:
  </p>
  <ol>
    <li>Train LightGBM on past years (Training Set); keep the most recent 100 days untouched (Calibration Set).</li>
    <li>On each of those 100 calibration days, measure the shortfall error ${I('e_i = y_i - \\hat{y}_i')} (positive = actual absences beat our prediction!).</li>
    <li>Sort the 100 errors from smallest to largest and pick the <strong>85th-largest error</strong> (e.g., ${I('\\hat{Q} = +1.6')} drivers).</li>
    <li>For tomorrow, simply shift our forecast upward by ${I('+1.6')} drivers! By symmetry of exchangeable days, actual absences are <strong>mathematically guaranteed to stay below our shifted reserve at least 84.3% of the time!</strong></li>
  </ol>

  <div class="page-break"></div>
  <h3>3. SHAP Explainability — Demystified With a 2-Feature Toy Game!</h3>
  <p>
    Depot managers want to know <em>WHY</em> the AI predicts 13 sick drivers next Monday. <strong>SHAP (Shapley Values)</strong> borrows a fair-split rule from game theory: measure how much each feature raises the forecast across every possible ordering of features!
  </p>
  <div class="box box-purple">
    <div class="box-title">Tiny 2-Feature SHAP Walkthrough (Features: Flu Wave + Monday Effect)</div>
    Suppose baseline average absences (no features known) = <strong>5 drivers</strong>.
    Adding <em>Flu alone</em> predicts <strong>9</strong> (+4). Adding <em>Monday alone</em> predicts <strong>7</strong> (+2). Adding <em>BOTH Flu + Monday</em> predicts <strong>12</strong> (+7 total — a synergy of +1!). Who gets credit for that extra +1 synergy?
    <ul style="margin:2px 0 0 0;">
      <li><strong>Order 1 (Flu first, then Monday):</strong> Flu adds ${I('9 - 5 = +4')}; Monday adds ${I('12 - 9 = +3')}.</li>
      <li><strong>Order 2 (Monday first, then Flu):</strong> Monday adds ${I('7 - 5 = +2')}; Flu adds ${I('12 - 7 = +5')}.</li>
      <li><strong>SHAP Fair Average:</strong> ${I('\\phi_{\\text{Flu}} = (4 + 5)/2 = \\mathbf{+4.5}')} drivers, &nbsp; ${I('\\phi_{\\text{Mon}} = (3 + 2)/2 = \\mathbf{+2.5}')} drivers! Check sum: ${I('5 + 4.5 + 2.5 = \\mathbf{12}')} — exact!</li>
    </ul>
  </div>
  ${D('\\hat{y}(x) = \\phi_0 + \\sum_{k=1}^p \\phi_k, \\qquad \\phi_k = \\sum_{S \\subseteq F \\setminus \\{k\\}} \\frac{|S|!\\,(p - |S| - 1)!}{p!}\\Big(f(S \\cup \\{k\\}) - f(S)\\Big).')}

  <h2><span class="num-tag">4.</span> Closing the Loop: Feeding DS #6 Directly Into DS #1 Tram Rostering</h2>
  <div class="fig">
    <svg viewBox="0 0 640 124" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="18" width="142" height="82" rx="8" fill="#f5f3ff" stroke="#a855f7" stroke-width="1.5"/>
      <text x="81" y="40" text-anchor="middle" fill="#6b21a8" font-size="9" font-weight="700">1. ML SIGNALS (DS #6)</text>
      <text x="81" y="56" text-anchor="middle" fill="#334155" font-size="8">Flu Wave · Weather</text>
      <text x="81" y="68" text-anchor="middle" fill="#334155" font-size="8">Day-of-Week · Fatigue</text>
      <text x="81" y="84" text-anchor="middle" fill="#7e22ce" font-size="7.6" font-family="Consolas">LightGBM + Conformal</text>

      <line x1="152" y1="59" x2="184" y2="59" stroke="#7e22ce" stroke-width="1.8"/>
      <polygon points="184,59 177,55 177,63" fill="#7e22ce"/>

      <rect x="186" y="18" width="148" height="82" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="260" y="40" text-anchor="middle" fill="#0369a1" font-size="9" font-weight="700">2. CALIBRATED CDF</text>
      <text x="260" y="56" text-anchor="middle" fill="#334155" font-size="8">Full distribution F_t(A)</text>
      <text x="260" y="68" text-anchor="middle" fill="#334155" font-size="8">P10 · P50 · P80 · P95</text>
      <text x="260" y="84" text-anchor="middle" fill="#0284c7" font-size="7.6" font-family="Consolas">SHAP Explainability</text>

      <line x1="334" y1="59" x2="366" y2="59" stroke="#0284c7" stroke-width="1.8"/>
      <polygon points="366,59 359,55 359,63" fill="#0284c7"/>

      <rect x="368" y="18" width="128" height="82" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
      <text x="432" y="40" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">3. NEWSVENDOR OR</text>
      <text x="432" y="56" text-anchor="middle" fill="#334155" font-size="8">R* = F^-1(c_u/(c_u+c_s))</text>
      <text x="432" y="70" text-anchor="middle" fill="#047857" font-size="8" font-weight="700">P84.3 Reserve Pool</text>
      <text x="432" y="85" text-anchor="middle" fill="#047857" font-size="7.6" font-family="Consolas">Saves €8.5k / 14d</text>

      <line x1="496" y1="59" x2="526" y2="59" stroke="#059669" stroke-width="1.8"/>
      <polygon points="526,59 519,55 519,63" fill="#059669"/>

      <rect x="528" y="18" width="102" height="82" rx="8" fill="#0f172a"/>
      <text x="579" y="44" text-anchor="middle" fill="#38bdf8" font-size="8.6" font-weight="700">4. DS #1 INPUT</text>
      <text x="579" y="60" text-anchor="middle" fill="#cbd5e1" font-size="7.8">Updates Tram</text>
      <text x="579" y="72" text-anchor="middle" fill="#cbd5e1" font-size="7.8">Rostering ILP</text>
      <text x="579" y="87" text-anchor="middle" fill="#34d399" font-size="7.5" font-family="Consolas">Closed Loop!</text>

      <path d="M 579 100 L 579 116 L 81 116 L 81 100" fill="none" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4 3"/>
      <text x="330" y="113" text-anchor="middle" fill="#b45309" font-size="7.6" font-weight="700">Feedback Loop: High Roster Fatigue in DS #1 increases future Sick Leave Risk in DS #6!</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Closed-Loop Human-Centric Operations:</strong> Better rest &amp; fairness in DS #1 lowers fatigue, which lowers future sick leave in DS #6, which shrinks required standby reserve cost!</div>
  </div>

  <h2><span class="num-tag">5.</span> Ready-to-Run Python LightGBM Pinball + Conformal Code</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · DECISION-FOCUSED QUANTILE ML + CONFORMAL CALIBRATION</div>
<pre class="code-pre">import numpy as np
import lightgbm as lgb

# 1. Compute exact Newsvendor critical fractile from operational costs
c_standby, c_cancel = 260.0, 1400.0
q_star = c_cancel / (c_cancel + c_standby)          # = 0.8434 (P84.3)

# 2. Train Gradient Boosted Trees directly with Pinball Loss at q_star
model = lgb.LGBMRegressor(objective="quantile", alpha=q_star, n_estimators=300, max_depth=5)
model.fit(X_train, y_train)

# 3. Split Conformal Calibration on recent holdout window to guarantee coverage
cal_residuals = y_cal - model.predict(X_cal)
n_cal = len(cal_residuals)
conformal_shift = np.quantile(cal_residuals, min(1.0, q_star * (1 + 1 / n_cal)))

# 4. Optimal Reserve Pool R_t* to pass directly into DS #1 Tram Rostering ILP!
R_star_next_14d = np.ceil(np.maximum(0, model.predict(X_future) + conformal_shift)).astype(int)</pre>
  </div>
  `,
  'DS #6 · ML Absence Forecast → OR (Beginner Deep Dive)'
);
