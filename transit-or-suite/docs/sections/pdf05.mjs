import { D, I, wrapDoc } from './shared.mjs';

export const pdf05 = wrapDoc(
  '05 · ML Absence Forecasting → Reserve Sizing — Predict-then-Optimize Guide',
  '#a855f7',
  'WORKSTREAM DS #6 · PREDICTIVE STAFFING & STOCHASTIC INVENTORY MONOGRAPH',
  'Why forecasting the average number of absent drivers (P50) destroys operational margins under asymmetric penalties, with complete proofs of Pinball Loss, Conformal Quantile Calibration, SHAP attribution, the Newsvendor Critical Fractile, and Decision-Focused Learning.',
  ['MSE vs Pinball Loss', 'Conformal Quantile Regression', 'SHAP Shapley Values', 'Newsvendor Calculus Proof', 'Gaussian Expected Shortfall', 'Predict-then-Optimize'],
  `
  <h2><span class="num-tag">1.</span> The Great Data-Science Trap: Why High R² Point Forecasts Still Lose Money</h2>
  <p>
    Workstream DS #6 starts as a classic Machine Learning problem: predict how many drivers ${I('\\tilde{A}_t')} out of a 120-driver depot will be unavailable on day ${I('t')} (sick leave, sudden family leave, winter flu, bad weather, accumulated fatigue).
    A standard ML team trains XGBoost or LightGBM with <strong>Mean Squared Error (MSE)</strong> loss and celebrates an impressive ${I('R^2 = 0.85')}.
  </p>
  <p>
    Here is the hidden trap: <strong>MSE outputs the conditional mean ${I('\\hat{\\mu}_t = \\mathbb{E}[\\tilde{A}_t \\mid X_t]')} (approximately the P50 median)</strong>.
    If depot operations staffs exactly ${I('R_t = \\hat{\\mu}_t')} reserve drivers, then by definition, <strong>half of all days will have MORE absences than reserves!</strong>
  </p>
  <p>
    Now look at the asymmetric economics of public transit:
  </p>
  <ul>
    <li><strong>Overage cost (too many reserves):</strong> Paying 1 extra standby driver who isn&rsquo;t needed costs ${I('c_s = \\text{€260/day}')}.</li>
    <li><strong>Underage cost (too few reserves):</strong> Leaving a tram or bus shift uncovered triggers SLA contract fines from the transit authority, passenger stranding, and emergency overtime — costing ${I('c_u = \\text{€1,400/shift}')} (<strong>5.4× more expensive!</strong>).</li>
  </ul>
  <p>
    Whenever ${I('c_u \\gg c_s')}, predicting the average is mathematically suboptimal. We must predict the <strong>entire uncertainty distribution ${I('F_t(\\cdot)')}</strong> and pass it to a stochastic optimizer!
  </p>

  <h2><span class="num-tag">2.</span> Complete Calculus Proof of the Newsvendor Critical Fractile</h2>
  <p>
    Let ${I('\\tilde{A}_t')} be a continuous random variable with probability density ${I('f_t(a)')} and cumulative distribution function (CDF) ${I('F_t(a) = \\mathbb{P}(\\tilde{A}_t \\le a)')}.
    For any chosen standby reserve pool ${I('R \\ge 0')}, the total expected daily cost is:
  </p>
  ${D('C(R) \\;=\\; c_s\\, R \\;+\\; c_u\\, \\mathbb{E}\\!\\Big[\\max(0,\\, \\tilde{A}_t - R)\\Big] \\;=\\; c_s\\, R \\;+\\; c_u \\int_R^{\\infty} (a - R)\\, f_t(a)\\, da.')}
  <p>
    Let us differentiate ${I('C(R)')} with respect to ${I('R')} using <strong>Leibniz&rsquo;s Integral Rule</strong>:
    ${I('\\frac{d}{dR}\\int_R^\\infty g(a, R)\\,da = -g(R, R) + \\int_R^\\infty \\frac{\\partial g}{\\partial R}\\,da')}.
    Since ${I('g(R, R) = (R - R)f_t(R) = 0')} and ${I('\\partial g / \\partial R = -f_t(a)')}:
  </p>
  ${D('C\'(R) \\;=\\; c_s \\;-\\; c_u \\int_R^{\\infty} f_t(a)\\, da \\;=\\; c_s \\;-\\; c_u\\big(1 - F_t(R)\\big).')}
  <p>
    Checking the second derivative proves global convexity: ${I('C\'\'(R) = c_u\\, f_t(R) \\ge 0')} everywhere! Therefore setting ${I('C\'(R^*) = 0')} gives the <strong>unique global minimum</strong>:
  </p>
  ${D('c_s = c_u\\big(1 - F_t(R^*)\\big) \\quad\\Longleftrightarrow\\quad F_t(R^*) = \\frac{c_u - c_s}{c_u}?\\;\\text{Careful!}')}
  <div class="box box-amber">
    <div class="box-title">Watch Out for the Classic Textbook Sign Distinction!</div>
    There are two equivalent ways to write Newsvendor cost:
    <ul>
      <li><strong>Gross cost form (used here):</strong> You pay ${I('c_s')} for <em>every</em> reserve driver ${I('R')} regardless, AND pay ${I('c_u')} for every uncovered absence ${I('(\\tilde{A}-R)_+')}. Then ${I('C\'(R) = c_s - c_u(1 - F(R)) = 0 \\implies F(R^*) = 1 - \\frac{c_s}{c_u} = \\frac{c_u - c_s}{c_u}')} when ${I('c_u > c_s')}!</li>
      <li><strong>Net overage/underage form:</strong> If you pay ${I('c_o = c_s')} only for <em>unused</em> reserves ${I('(R - \\tilde{A})_+')} and ${I('c_u')} for shortages ${I('(\\tilde{A} - R)_+')} (because a used reserve replaces a base driver you don&rsquo;t pay twice!), then ${I('C(R) = c_o\\mathbb{E}[(R-\\tilde{A})_+] + c_u\\mathbb{E}[(\\tilde{A}-R)_+] \\implies C\'(R) = c_o F(R) - c_u(1-F(R)) = 0')} yielding:
      ${D('F_t(R_t^*) \\;=\\; \\frac{c_u}{c_u + c_o} \\quad\\Longrightarrow\\quad R_t^* \\;=\\; F_t^{-1}\\!\\left(\\frac{c_u}{c_u + c_o}\\right).')}</li>
    </ul>
    With ${I('c_o = \\text{€260}')} and ${I('c_u = \\text{€1,400}')}, the exact critical fractile is ${I('1400 / (1400 + 260) = 84.3\\%')} (the <strong>P84.3 quantile</strong>)!
  </div>

  <h2><span class="num-tag">3.</span> Closed-Form Gaussian Expected Shortfall (How Our Browser Engine Computes Exact € Savings)</h2>
  <p>
    When the calibrated absence forecast is ${I('\\tilde{A}_t \\sim \\mathcal{N}(\\mu_t, \\sigma_t^2)')}, let ${I('z = (R - \\mu_t)/\\sigma_t')}, with standard normal PDF ${I('\\phi(z)')} and CDF ${I('\\Phi(z)')}.
    Integrating ${I('\\int_R^\\infty (a - R) f(a)\\,da')} by parts yields an exact closed-form formula for expected cancelled shifts:
  </p>
  ${D('\\mathbb{E}\\!\\Big[\\max(0,\\, \\tilde{A}_t - R)\\Big] \\;=\\; \\sigma_t\\Big(\\phi(z) - z\\big(1 - \\Phi(z)\\big)\\Big).')}
  <p>
    In our live demo (14-day winter flu wave, ${I('c_s = \\text{€260},\\; c_u = \\text{€1,400}')}), staffing naively at P50 (${I('z = 0')}) leaves ${I('0.399\\,\\sigma_t')} expected cancelled shifts <em>every single day</em>! Shifting to ${I('R_t^*')} at P84.3 (${I('z \\approx +1.01')}) cuts expected shortfalls by 80%, preventing <strong>13.9 cancelled shifts</strong> and saving <strong>€8,552 in 14 days</strong>!
  </p>

  <h2><span class="num-tag">4.</span> Probabilistic ML Engine: Quantile GBDT, Conformal Calibration &amp; SHAP</h2>
  <p>
    How does DS #6 generate accurate, trustworthy probability distributions ${I('F_t')} in production? Three modern ML building blocks work together:
  </p>

  <h3>A. Quantile Gradient Boosting (Pinball Loss)</h3>
  <p>
    Instead of MSE, train LightGBM or CatBoost directly with the asymmetric <strong>Pinball Loss</strong> at target quantile ${I('q \\in (0,1)')}:
  </p>
  ${D('\\mathcal{L}_q(y, \\hat{y}) \\;=\\; \\max\\!\\big(q(y - \\hat{y}),\\; (q - 1)(y - \\hat{y})\\big) \\;=\\; \\begin{cases} q(y - \\hat{y}) & \\text{if } y \\ge \\hat{y} \\text{ (under-prediction)} \\\\ (1 - q)(\\hat{y} - y) & \\text{if } y < \\hat{y} \\text{ (over-prediction).} \\end{cases}')}
  <p>
    Notice the gorgeous connection: setting ${I('q = c_u / (c_u + c_s)')} makes the ML training loss <strong>proportionally identical to the operational euro loss!</strong> This is the foundation of <em>Decision-Focused Learning / Smart Predict-then-Optimize (SPO)</em>.
  </p>

  <h3>B. Split Conformal Quantile Regression (Distribution-Free Coverage Guarantee)</h3>
  <p>
    Raw ML quantiles often under-cover during unprecedented flu spikes. <strong>Conformalized Quantile Regression (Romano et al., 2019)</strong> holds out a calibration set ${I('\\mathcal{D}_{\\text{cal}}')}, computes nonconformity scores ${I('E_i = \\max(\\hat{q}_{\\alpha/2}(X_i) - Y_i,\\; Y_i - \\hat{q}_{1-\\alpha/2}(X_i))')}, and widens bands by the empirical ${I('(1-\\alpha)(1+1/n)')}-quantile ${I('\\hat{Q}')} — giving a <strong>mathematically rigorous finite-sample guarantee</strong> without assuming Gaussianity:
  </p>
  ${D('\\mathbb{P}\\Big(Y_{n+1} \\in \\big[\\hat{q}_{\\alpha/2}(X_{n+1}) - \\hat{Q},\\; \\hat{q}_{1-\\alpha/2}(X_{n+1}) + \\hat{Q}\\big]\\Big) \\;\\ge\\; 1 - \\alpha.')}

  <h3>C. SHAP Explainability for Union &amp; Ops Trust</h3>
  <p>
    Transit managers will not trust a black-box number saying "hire 4 extra reserves next Monday". Using <strong>SHAP (Shapley Additive Explanations)</strong> from cooperative game theory decomposes every day&rsquo;s forecast into additive feature contributions:
  </p>
  ${D('\\hat{y}(x) = \\phi_0 + \\sum_{k=1}^p \\phi_k, \\qquad \\phi_k = \\sum_{S \\subseteq F \\setminus \\{k\\}} \\frac{|S|!\\,(p - |S| - 1)!}{p!}\\Big(f(S \\cup \\{k\\}) - f(S)\\Big).')}
  <p>
    That way, depot leads immediately see: <em>"Baseline +4.2 drivers, Winter Flu Wave +4.0, Monday Effect +1.8, Cold Rain +1.7, Roster Fatigue +1.4 → Peak Risk!"</em>
  </p>

  <div class="page-break"></div>
  <h2><span class="num-tag">5.</span> Closing the Loop: Feeding DS #6 Directly Into DS #1 Tram Rostering</h2>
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

      <!-- Feedback arrow from DS #1 back to DS #6 (Roster Fatigue!) -->
      <path d="M 579 100 L 579 116 L 81 116 L 81 100" fill="none" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4 3"/>
      <text x="330" y="113" text-anchor="middle" fill="#b45309" font-size="7.6" font-weight="700">Feedback Loop: High Roster Fatigue in DS #1 increases future Sick Leave Risk in DS #6!</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Closed-Loop Human-Centric Operations:</strong> Better fairness &amp; rest protection in DS #1 lowers driver fatigue, which lowers future absences in DS #6, which shrinks required standby reserve cost!</div>
  </div>

  <h2><span class="num-tag">6.</span> Ready-to-Run Python LightGBM Quantile + Conformal Newsvendor Code</h2>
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
  'DS #6 · ML Absence Forecasting → Reserve Sizing'
);
