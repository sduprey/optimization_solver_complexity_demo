import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const suiteRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(suiteRoot, '..');
const katexDistDir = path.join(suiteRoot, 'node_modules', 'katex', 'dist');
const katexCssRaw = fs.readFileSync(path.join(katexDistDir, 'katex.min.css'), 'utf8');
const katexFontsUrl =
  'file:///' + path.join(katexDistDir, 'fonts').replace(/\\/g, '/') + '/';
const katexCss = katexCssRaw.replace(/url\(fonts\//g, `url(${katexFontsUrl}`);

const outPublicDir = path.join(suiteRoot, 'public', 'pdfs');
const outDocsDir = path.join(repoRoot, 'docs', 'transit-or');
const tmpHtmlDir = path.join(suiteRoot, 'docs', 'tmp_html');
fs.mkdirSync(outPublicDir, { recursive: true });
fs.mkdirSync(outDocsDir, { recursive: true });
fs.mkdirSync(tmpHtmlDir, { recursive: true });

const I = (expr) =>
  katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: false });
const D = (expr) =>
  `<div class="eq-block">${katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: false })}</div>`;

const SHARED_CSS = `
  ${katexCss}
  @page { size: A4; margin: 13mm 15mm 14mm 15mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 0; color: #0f172a;
    font-family: 'Segoe UI', 'Inter', -apple-system, sans-serif;
    font-size: 9.2pt; line-height: 1.48;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .banner {
    color: #f8fafc; border-radius: 10px; padding: 17px 22px 15px 22px; margin-bottom: 14px;
    background: linear-gradient(135deg, #0b1324 0%, #0f1f3d 60%, #0c2b3a 100%);
  }
  .kicker { font-family: 'Consolas', monospace; font-size: 7.8pt; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 700; margin-bottom: 5px; }
  .title { font-size: 17.5pt; font-weight: 800; margin: 0 0 5px 0; letter-spacing: -0.02em; line-height: 1.18; }
  .subtitle { font-size: 9.5pt; color: #cbd5e1; margin: 0 0 10px 0; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill {
    font-family: 'Consolas', monospace; font-size: 7.6pt; font-weight: 600;
    padding: 2.5px 8px; border-radius: 999px;
    background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18); color: #e2e8f0;
  }
  h2 {
    font-size: 12pt; font-weight: 800; color: #0f172a;
    margin: 12px 0 6px 0; padding-bottom: 3px; border-bottom: 2px solid #0284c7;
    display: flex; align-items: baseline; gap: 7px; break-after: avoid;
  }
  .num-tag { font-family: 'Consolas', monospace; font-size: 10pt; color: #0284c7; }
  h3 { font-size: 10pt; font-weight: 700; color: #1e293b; margin: 9px 0 4px 0; break-after: avoid; }
  p { margin: 0 0 6.5px 0; text-align: justify; }
  ul, ol { margin: 3px 0 7px 0; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .eq-block {
    background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid #0284c7;
    border-radius: 6px; padding: 7px 11px; margin: 7px 0 9px 0; break-inside: avoid;
  }
  .eq-block .katex-display { margin: 0.2em 0; }
  .box {
    border-radius: 7px; padding: 8px 11px; margin: 8px 0; font-size: 8.8pt; break-inside: avoid;
  }
  .box-title { font-weight: 700; margin-bottom: 3px; font-size: 9pt; }
  .box-sky { background: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7; }
  .box-sky .box-title { color: #0369a1; }
  .box-emerald { background: #ecfdf5; border: 1px solid #a7f3d0; border-left: 4px solid #059669; }
  .box-emerald .box-title { color: #047857; }
  .box-amber { background: #fffbeb; border: 1px solid #fde68a; border-left: 4px solid #d97706; }
  .box-amber .box-title { color: #b45309; }
  .box-rose { background: #fff1f2; border: 1px solid #fecdd3; border-left: 4px solid #e11d48; }
  .box-rose .box-title { color: #be123c; }
  .algo {
    background: #0f172a; color: #e2e8f0; border-radius: 7px; padding: 9px 12px; margin: 8px 0;
    font-family: 'Consolas', monospace; font-size: 8.1pt; line-height: 1.45; break-inside: avoid;
  }
  .algo-hdr { color: #38bdf8; font-weight: 700; border-bottom: 1px solid #334155; padding-bottom: 3px; margin-bottom: 5px; }
  .kw { color: #34d399; font-weight: 700; }
  .cm { color: #94a3b8; font-style: italic; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; break-inside: avoid; }
  .fig { margin: 8px 0 10px 0; padding: 8px 10px 6px 10px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; break-inside: avoid; }
  .fig svg { width: 100%; height: auto; display: block; }
  .fig-cap { margin-top: 5px; font-size: 8pt; color: #475569; line-height: 1.35; }
  table { width: 100%; border-collapse: collapse; margin: 7px 0 10px 0; font-size: 8.3pt; break-inside: avoid; }
  th { background: #0f172a; color: #f8fafc; font-weight: 700; text-align: left; padding: 5.5px 7px; border: 1px solid #1e293b; }
  td { padding: 5px 7px; border: 1px solid #cbd5e1; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  .num { font-family: 'Consolas', monospace; text-align: right; white-space: nowrap; }
  .page-break { page-break-before: always; break-before: page; }
  .footer {
    margin-top: 10px; padding-top: 6px; border-top: 1px solid #cbd5e1;
    font-size: 7.8pt; color: #64748b; display: flex; justify-content: space-between;
  }
`;

function wrapDoc(title, accentHex, kicker, subtitle, pills, bodyHtml, footerRight) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"/><title>${title}</title><style>${SHARED_CSS}</style></head>
<body>
  <div class="banner" style="border-left: 5px solid ${accentHex};">
    <div class="kicker" style="color: ${accentHex};">${kicker}</div>
    <h1 class="title">${title}</h1>
    <p class="subtitle">${subtitle}</p>
    <div class="pills">${pills.map((p) => `<span class="pill">${p}</span>`).join('')}</div>
  </div>
  ${bodyHtml}
  <div class="footer">
    <span><strong>TransitOR Suite</strong> · Mathematical Explainer Series</span>
    <span>${footerRight}</span>
  </div>
</body></html>`;
}

// ============================================================================
// PDF 01: TRAM DRIVER ROSTERING (DS #1)
// ============================================================================
const pdf01 = wrapDoc(
  '01 · Tram Driver Rostering (Set Partitioning, ILP & CP)',
  '#38bdf8',
  'WORKSTREAM DS #1 · TACTICAL CREW PLANNING',
  'How to build rotating driver duty rosters that guarantee 100% line coverage, zero labour-law violations, and fair weekend/night distribution.',
  ['Integer Linear Programming (ILP)', 'Set Partitioning & Column Generation', 'Constraint Programming (CP-SAT)', 'Fairness Linearization'],
  `
  <h2><span class="num-tag">1.</span> Intuitive Mental Model: Why Manual Rostering Breaks</h2>
  <p>
    Think of rostering as a giant 3D Sudoku puzzle where every cell ${I('(i, d)')} assigns driver ${I('i')} on day ${I('d')} to a shift
    (${I('E')} Early 05–13h, ${I('M')} Mid 11–19h, ${I('L')} Late 16–00h, ${I('R')} Reserve, or ${I('O')} Off).
    A naive greedy scheduler fills Monday, then Tuesday, then Wednesday one day at a time. The trap is <strong>inter-day coupling</strong>:
    assigning Driver 1 to a <em>Late</em> shift (finishing at midnight) on Monday and an <em>Early</em> shift (starting at 05:00) on Tuesday leaves only <strong>5 hours of rest</strong> — illegal under the statutory 11-hour rest rule!
    In our live demo, manual greedy rostering creates <strong>9 illegal rest clashes</strong> and an unfair <strong>±6-day</strong> workload spread, whereas OR solves it to <strong>0 violations</strong> and <strong>±1-day</strong> equity in 4.6 ms.
  </p>

  <h2><span class="num-tag">2.</span> Exact Mathematical Formulation (Direct ILP Model)</h2>
  <p>
    Define binary decision variables ${I('x_{i,d,s} \\in \\{0, 1\\}')} equal to 1 if driver ${I('i \\in \\mathcal{I}')} works shift
    ${I('s \\in \\{E, M, L, R\\}')} on day ${I('d \\in \\{1, \\dots, 7\\}')}, and let ${I('w_{i,d} = \\sum_s x_{i,d,s} \\in \\{0,1\\}')} indicate whether driver ${I('i')} works on day ${I('d')}.
  </p>
  ${D('\\begin{aligned} \\min_{x, W_{\\max}, W_{\\min}}\\quad & \\underbrace{\\sum_{d,s} P_{\\text{uncov}}\\, u_{d,s}}_{\\text{Uncovered shift penalty}} + \\underbrace{\\lambda_{\\text{eq}}\\, (W_{\\max} - W_{\\min})}_{\\text{Linearized fairness spread}} + \\sum_{i,d,s} c_{i,d,s}\\, x_{i,d,s} \\\\ \\text{s.t.}\\quad & \\sum_{i \\in \\mathcal{I}} x_{i,d,s} + u_{d,s} \\ge D_{d,s} \\qquad (\\forall d, s:\\text{ exact shift coverage}) \\\\ & \\sum_{s} x_{i,d,s} \\le 1 - a_{i,d} \\qquad (\\forall i, d:\\text{ at most 1 shift/day; } a_{i,d}=1\\text{ if absent}) \\\\ & x_{i,d,L} + x_{i,d+1,E} \\le 1 \\qquad (\\forall i, d:\\text{ 11-hour statutory rest cut}) \\\\ & \\sum_{\\tau = d}^{d + K} w_{i,\\tau} \\le K \\qquad (\\forall i, d:\\text{ max } K \\text{ consecutive working days}) \\\\ & W_{\\min} \\le \\sum_{d=1}^{7} w_{i,d} \\le W_{\\max} \\qquad (\\forall i:\\text{ workload equity bounds}). \\end{aligned}')}

  <div class="box box-sky">
    <div class="box-title">Clever Math Trick — Linearizing "Fairness" Without Nonlinear Variance</div>
    Computing true variance ${I('\\sum_i (W_i - \\bar{W})^2')} makes the model quadratic (MIQP). Instead, introducing two scalar variables
    ${I('W_{\\min}')} and ${I('W_{\\max}')} with linear constraints ${I('W_{\\min} \\le W_i \\le W_{\\max}')} and minimizing
    ${I('W_{\\max} - W_{\\min}')} keeps the entire problem <strong>100% linear (pure ILP)</strong>!
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Industrial Scale-Up: Set Partitioning &amp; Column Generation</h2>
  <p>
    When industrializing tram rosters for 300+ drivers across 4–8 weeks with dozens of union rules (max night hours/month, rolling 48h/week caps, rotating weekend patterns), writing every rule as an explicit ILP inequality creates a massive, slow model.
    Industrial transit solvers (Gurobi, CPLEX, Google OR-Tools CP-SAT) use two powerhouse architectures:
  </p>

  <div class="two-col">
    <div class="box box-emerald" style="margin:0;">
      <div class="box-title">A. Set Partitioning + Column Generation</div>
      Instead of assigning individual shifts ${I('x_{i,d,s}')}, let each variable ${I('\\theta_r \\in \\{0,1\\}')} represent an entire <strong>pre-validated legal 1-week roster pattern</strong> ${I('r \\in \\mathcal{R}')} for a driver!
      ${D('\\min \\sum_{r \\in \\mathcal{R}} c_r \\theta_r \\quad \\text{s.t.}\\quad \\sum_{r} a_{d,s,r}\\theta_r = D_{d,s}')}
      All complex labour laws are hidden <em>inside</em> the pattern generator (pricing subproblem = Resource-Constrained Shortest Path), making the LP relaxation extraordinarily tight!
    </div>
    <div class="box box-amber" style="margin:0;">
      <div class="box-title">B. Constraint Programming (CP-SAT)</div>
      CP models rules natively with global constraints like <code>Automaton(shifts, DFA)</code> (a finite-state machine forbidding illegal transitions like ${I('L \\to E')} or streaks ${I('>K')}) and <code>AllDifferent</code>.
      CP-SAT combines Boolean satisfiability (SAT) conflict learning with LP bounds — often solving 100-driver tram rosters in seconds!
    </div>
  </div>

  <div class="fig">
    <svg viewBox="0 0 640 140" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="24" width="165" height="92" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="96" y="46" text-anchor="middle" fill="#0369a1" font-size="9.5" font-weight="700">RESTRICTED MASTER (RMP)</text>
      <text x="96" y="63" text-anchor="middle" fill="#334155" font-size="8.5">Selects best subset of legal</text>
      <text x="96" y="75" text-anchor="middle" fill="#334155" font-size="8.5">weekly rosters to cover</text>
      <text x="96" y="87" text-anchor="middle" fill="#334155" font-size="8.5">every tram shift D_{d,s}</text>
      <text x="96" y="105" text-anchor="middle" fill="#0284c7" font-size="8" font-family="Consolas">Outputs dual shift prices π_{d,s}</text>

      <line x1="179" y1="52" x2="255" y2="52" stroke="#0284c7" stroke-width="1.8" marker-end="url(#arr)"/>
      <text x="217" y="45" text-anchor="middle" fill="#0369a1" font-size="8" font-weight="700">Dual prices π</text>

      <rect x="258" y="24" width="180" height="92" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
      <text x="348" y="46" text-anchor="middle" fill="#047857" font-size="9.5" font-weight="700">PRICING SUBPROBLEM</text>
      <text x="348" y="63" text-anchor="middle" fill="#334155" font-size="8.5">Shortest path on legal-shift</text>
      <text x="348" y="75" text-anchor="middle" fill="#334155" font-size="8.5">graph (enforces 11h rest,</text>
      <text x="348" y="87" text-anchor="middle" fill="#334155" font-size="8.5">max streaks, union rules)</text>
      <text x="348" y="105" text-anchor="middle" fill="#047857" font-size="8" font-family="Consolas">Finds new roster with c_r - π·a_r &lt; 0</text>

      <line x1="258" y1="88" x2="182" y2="88" stroke="#059669" stroke-width="1.8"/>
      <text x="217" y="101" text-anchor="middle" fill="#047857" font-size="8" font-weight="700">Add new column</text>

      <line x1="438" y1="70" x2="478" y2="70" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 2"/>
      <rect x="480" y="34" width="146" height="72" rx="8" fill="#0f172a"/>
      <text x="553" y="56" text-anchor="middle" fill="#34d399" font-size="9" font-weight="700">OPTIMAL ROSTER</text>
      <text x="553" y="72" text-anchor="middle" fill="#cbd5e1" font-size="8">100% Coverage</text>
      <text x="553" y="84" text-anchor="middle" fill="#cbd5e1" font-size="8">0 Legal Violations</text>
      <text x="553" y="96" text-anchor="middle" fill="#cbd5e1" font-size="8">Balanced Equity (±1d)</text>
    </svg>
    <div class="fig-cap"><strong>Figure — Column Generation Loop for Industrial Tram Rostering:</strong> Master LP prices scarce shifts; Pricing subproblem generates only 100% legally valid driver schedules with negative reduced cost until optimality is proven.</div>
  </div>

  <div class="algo">
    <div class="algo-hdr">WHAT RUNS IN THE LIVE DEMO (Browser Solver)</div>
    1. Constructive CP-guided assignment prioritizes Early shifts (constrained by previous Late) while tracking rolling streaks.<br/>
    2. Exact day-column pairwise swap local search eliminates residual ${I('L \\to E')} clashes and minimizes workload/weekend spread.<br/>
    3. Automatically accepts live absence shocks pushed from <strong>DS #6 (ML Absence Forecasting)</strong> to stress-test reserve buffers!
  </div>
  `,
  'DS #1 · Tram Driver Rostering'
);

// ============================================================================
// PDF 02: REAL-TIME BUS & RAIL REGULATION (Lead DS + DS #2-3)
// ============================================================================
const pdf02 = wrapDoc(
  '02 · Real-Time Bus & Rail Regulation (MIP + Heuristics)',
  '#10b981',
  'WORKSTREAM LEAD DS + DS #2–3 · REAL-TIME OCC CONTROL',
  'Why buses and trams inevitably bunch together after tiny delays, how Excess Wait Time is derived, and how Rolling-Horizon MIP restores regularity in milliseconds.',
  ['Bus Bunching Instability', 'Excess Wait Time (EWT)', 'Holding & Short-Turning MIP', 'Rolling-Horizon Control'],
  `
  <h2><span class="num-tag">1.</span> The Physics of Bus Bunching (Positive Feedback Instability)</h2>
  <p>
    Have you ever waited 18 minutes for a tram that runs "every 6 minutes", only to see <strong>three trams arrive nose-to-tail</strong>?
    That is not bad luck — it is a mathematical instability! Suppose Vehicle ${I('v')} is delayed by just 2 minutes:
  </p>
  <ol>
    <li>The gap (headway ${I('H_{v,s}')}) ahead of ${I('v')} widens from 6 to 8 minutes, so <strong>33% more passengers</strong> accumulate at the next stop.</li>
    <li>More boarding passengers increase dwell time ${I('\\tau_{\\text{dwell}} = \\tau_0 + \\beta \\lambda H_{v,s}')}, making ${I('v')} <em>even later</em>!</li>
    <li>Meanwhile, trailing vehicle ${I('v+1')} faces a tiny gap, picks up almost nobody, speeds up, and slams right into the back of ${I('v')}.</li>
  </ol>

  <h2><span class="num-tag">2.</span> The Golden Transit Metric: Excess Wait Time (EWT)</h2>
  <p>
    When passengers arrive randomly at a stop at constant rate ${I('\\lambda')}, a passenger is more likely to land inside a <em>long</em> headway gap than a short one (the inspection paradox!). Integrating over all headways gives the famous formula for expected passenger wait time:
  </p>
  ${D('\\mathbb{E}[W] \\;=\\; \\frac{\\mathbb{E}[H]}{2} \\;+\\; \\underbrace{\\frac{\\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]}}_{\\text{Excess Wait Time (EWT)}} \\;=\\; \\frac{\\bar{H}}{2}\\Big(1 + \\mathrm{CV}_H^2\\Big).')}
  <div class="box box-rose">
    <div class="box-title">Why Variance Kills Passenger Experience</div>
    If headways are perfectly regular (6, 6, 6 min), ${I('\\mathrm{Var}(H)=0')} and average wait is <strong>3.0 min</strong>.
    If headways bunch to (11, 1, 11, 1 min) — the exact same average headway of 6 min! — average wait explodes to
    ${I('3 + 25 / 12 = 5.08\\text{ min}')} (+70% worse wait with the exact same fleet!).
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Rolling-Horizon MIP + Heuristics Formulation</h2>
  <p>
    To prevent bunching in real time, the Operations Control Center (OCC) optimizes three levers over a rolling 30–60 minute lookahead:
    <strong>(1) Holding</strong> early vehicles slightly (${I('h_{v,s} \\ge 0')}),
    <strong>(2) Short-Turning</strong> (<em>retournement anticipé</em>: binary ${I('z_{v,s} \\in \\{0,1\\}')} turning a late tram back at a mid-line crossover to plug an opposite-direction gap), and
    <strong>(3) Transit Signal Priority (TSP)</strong> green-wave speed recovery.
  </p>
  ${D('\\begin{aligned} \\min_{h,\\, z,\\, d}\\quad & \\sum_{v, s} \\Big( \\underbrace{(d_{v,s} - d_{v-1,s} - H^*)^2}_{\\text{Headway irregularity (EWT)}} + \\alpha\\, h_{v,s}^2 \\Big) + \\gamma \\sum_{v,s} z_{v,s} \\\\ \\text{s.t.}\\quad & a_{v,s} = d_{v,s-1} + r_{v,s-1} - \\delta_{v,s}^{\\text{TSP}} \\qquad (\\text{link travel dynamics}) \\\\ & d_{v,s} = a_{v,s} + \\tau_0 + \\beta \\lambda (a_{v,s} - d_{v-1,s}) + h_{v,s} \\qquad (\\text{dwell + holding}) \\\\ & d_{v,s} \\ge d_{v-1,s} + H_{\\min} \\qquad (\\text{no overtaking on rail/tram track}) \\\\ & 0 \\le h_{v,s} \\le h_{\\max}, \\qquad z_{v,s} \\in \\{0, 1\\}. \\end{aligned}')}

  <div class="fig">
    <svg viewBox="0 0 640 135" xmlns="http://www.w3.org/2000/svg">
      <!-- Left: Unregulated Bunching -->
      <rect x="10" y="10" width="295" height="115" rx="8" fill="#fff1f2" stroke="#fda4af"/>
      <text x="157" y="28" text-anchor="middle" fill="#be123c" font-size="9" font-weight="700">UNREGULATED: POSITIVE FEEDBACK BUNCHING</text>
      <line x1="30" y1="105" x2="100" y2="38" stroke="#64748b" stroke-width="1.5"/>
      <line x1="75" y1="105" x2="185" y2="38" stroke="#e11d48" stroke-width="2.2"/>
      <line x1="110" y1="105" x2="193" y2="38" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="4 2"/>
      <line x1="145" y1="105" x2="202" y2="38" stroke="#fb7185" stroke-width="1.8" stroke-dasharray="4 2"/>
      <circle cx="192" cy="44" r="14" fill="none" stroke="#be123c" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="238" y="55" fill="#be123c" font-size="8" font-weight="700">3 Trams</text>
      <text x="238" y="66" fill="#be123c" font-size="8" font-weight="700">Bunched!</text>
      <text x="112" y="75" fill="#9f1239" font-size="8">Huge 14m gap</text>

      <!-- Right: OR Regulated -->
      <rect x="330" y="10" width="300" height="115" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>
      <text x="480" y="28" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">OR REGULATED: HOLDING + SHORT-TURN</text>
      <line x1="350" y1="105" x2="420" y2="38" stroke="#64748b" stroke-width="1.5"/>
      <line x1="395" y1="105" x2="475" y2="38" stroke="#0284c7" stroke-width="2.2"/>
      <polyline points="435,105 462,80 474,80 518,38" fill="none" stroke="#059669" stroke-width="2"/>
      <polyline points="475,105 505,78 513,78 558,38" fill="none" stroke="#059669" stroke-width="2"/>
      <circle cx="468" cy="80" r="3.5" fill="#d97706"/>
      <text x="530" y="96" fill="#b45309" font-size="8" font-weight="700">Small Hold (+1.5m)</text>
      <text x="530" y="108" fill="#047857" font-size="8">Restores even 6m spacing!</text>
    </svg>
    <div class="fig-cap"><strong>Figure — Marey Time-Space Intuition:</strong> Holding trailing trams briefly (flat horizontal segment) prevents them from catching the delayed leader, cutting Excess Wait Time by 43% in our live demo.</div>
  </div>

  <div class="algo">
    <div class="algo-hdr">WHY "MIP + HEURISTICS" IN PRODUCTION?</div>
    Real-time OCC controllers need an answer in <strong>&lt; 2–5 seconds</strong> whenever a tram door fails.<br/>
    1. A fast heuristic (or warm-start rules) selects candidate short-turn crossovers &amp; fixes non-critical binaries.<br/>
    2. A rolling-horizon MIQP/MIP optimizes continuous holding times ${I('h_{v,s}')} and remaining binary switches.<br/>
    3. Only the <em>immediate next 5 minutes</em> of control orders are dispatched; then the horizon rolls forward with fresh GPS telemetry!
  </div>
  `,
  'Lead DS + DS #2–3 · Real-Time Bus & Rail Regulation'
);

// ============================================================================
// PDF 03: WEATHER-RESILIENT TRANSPORT PLAN (DS #4)
// ============================================================================
const pdf03 = wrapDoc(
  '03 · Weather-Resilient Planning (Stochastic & Robust OR)',
  '#f59e0b',
  'WORKSTREAM DS #4 · CLIMATE-ADAPTIVE SERVICE DESIGN',
  'Why planning for the "average day" leaves passengers stranded during ice storms and floods, and how Two-Stage Stochastic & Robust CVaR optimization builds resilient networks.',
  ['Flaw of Averages', 'Two-Stage Stochastic Programming', 'Second-Stage Recourse', 'Min-Max Regret & CVaR'],
  `
  <h2><span class="num-tag">1.</span> The Flaw of Averages: Why Deterministic Plans Fail</h2>
  <p>
    Suppose you have a budget of 40 vehicle-equivalents to split between <strong>Trams</strong> (highest capacity on clear days, but fragile to catenary icing and floods),
    <strong>Electric Buses</strong> (mid capacity, vulnerable to extreme heat/AC drain and icy hills), and <strong>All-Weather Reserve Shuttles</strong> (lower clear-day throughput, but agile and reroutable around flooded or iced corridors).
  </p>
  <p>
    A <strong>Deterministic</strong> model optimizing for a normal clear day puts almost the entire budget into Trams. It serves 96% of riders on sunny days —
    but when a Flash Flood hits, tram capacity drops by 75% and network service collapses to <strong>53.4%</strong>!
    Mathematically, this is Jensen&rsquo;s Inequality: because service degradation is nonlinear, optimizing for the expected weather ${I('\\mathbb{E}[\\omega]')} is strictly worse than optimizing for the <em>distribution</em> of weather scenarios ${I('\\omega \\in \\Omega')}.
  </p>

  <h2><span class="num-tag">2.</span> Two-Stage Stochastic Programming with Recourse</h2>
  <p>
    We separate decisions cleanly into two chronological stages:
  </p>
  <ul>
    <li><strong>Stage 1 ("Here-and-Now" ${I('x')}):</strong> Fleet mix, driver certifications, and standby depot positioning chosen <em>before</em> weather hits.</li>
    <li><strong>Stage 2 ("Wait-and-See Recourse" ${I('y_\\omega')}):</strong> Once scenario ${I('\\omega \\in \\{\\text{Clear}, \\text{Heat}, \\text{Ice}, \\text{Flood}\\}')} unfolds, dispatch shuttles as <em>rail-replacement bridges</em> and reroute lines to maximize served demand ${I('Q(x, \\omega)')}.</li>
  </ul>
  ${D('\\max_{x \\in \\mathcal{X}}\\quad \\underbrace{(1 - \\lambda)\\sum_{\\omega \\in \\Omega} p_\\omega\\, Q(x, \\omega)}_{\\text{Expected Service (Stochastic EV)}} \\;+\\; \\underbrace{\\lambda\\, \\min_{\\omega \\in \\Omega} Q(x, \\omega)}_{\\text{Worst-Case Floor (Robust)}}')}

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Three Ways to Model Risk: EV vs. Min-Max Regret vs. CVaR</h2>
  <table>
    <thead>
      <tr>
        <th style="width:22%;">Paradigm</th>
        <th style="width:36%;">Mathematical Criterion</th>
        <th style="width:42%;">Operational Meaning for Transit Agency</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Stochastic EV</strong><br/>(${I('\\lambda = 0')})</td>
        <td>${I('\\max_x \\sum_\\omega p_\\omega Q(x, \\omega)')}</td>
        <td>Maximizes average daily passengers served over the whole year. Good for frequent moderate disruptions (rain, mild heat).</td>
      </tr>
      <tr>
        <td><strong>Robust Min-Max Regret</strong></td>
        <td>${I('\\min_x \\max_\\omega \\big(Q^*(\\omega) - Q(x, \\omega)\\big)')}</td>
        <td>Minimizes the worst-case "hindsight regret" compared to knowing the weather in advance. Avoids overly paranoid plans.</td>
      </tr>
      <tr>
        <td><strong>CVaR (${I('\\text{CVaR}_\\alpha')})</strong></td>
        <td>${I('\\max_{x, \\eta}\\; \\eta - \\frac{1}{1-\\alpha}\\sum_\\omega p_\\omega [\\eta - Q(x,\\omega)]_+')}</td>
        <td>Maximizes the average service in the <strong>worst ${I('(1-\\alpha)')} tail</strong> of extreme storms — AND stays 100% linear (Rockafellar–Uryasev theorem)!</td>
      </tr>
    </tbody>
  </table>

  <div class="box box-emerald">
    <div class="box-title">How Our Live Demo Quantifies the "Value of Robustness"</div>
    With a 40-vehicle budget and realistic climate weights (50% Clear, 20% Heatwave, 18% Ice, 12% Flood):
    <ul>
      <li><strong>Deterministic Plan</strong> puts 32 units into Trams → Clear day: 96%, Flood worst-case: <strong>53.4%</strong> (network collapse!).</li>
      <li><strong>Robust CVaR Plan (${I('\\lambda = 0.65')})</strong> keeps agile Shuttles as bridge recourse → Flood worst-case jumps to <strong>79.6% (+26.2 pts!)</strong> while still serving ~87% on clear days!</li>
    </ul>
  </div>

  <div class="algo">
    <div class="algo-hdr">INDUSTRIAL IMPLEMENTATION (Gurobi / Pyomo)</div>
    1. Generate 20–200 historical + climate-projected weather scenarios ${I('\\omega \\in \\Omega')} (Météo-France ensembles).<br/>
    2. Write the <strong>Deterministic Equivalent MIP</strong> (all scenarios jointly) or use <strong>Benders Decomposition (L-Shaped Method)</strong> when ${I('|\\Omega|')} is large.<br/>
    3. Use linear auxiliary variables ${I('v_\\omega \\ge \\eta - Q(x,\\omega),\\; v_\\omega \\ge 0')} to optimize exact CVaR inside Gurobi!
  </div>
  `,
  'DS #4 · Weather-Resilient Transport Plan'
);

// ============================================================================
// PDF 04: INCIDENT FIELD STAFF DISPATCH (DS #5)
// ============================================================================
const pdf04 = wrapDoc(
  '04 · Incident Field Staff Dispatch (Assignment & Max-Coverage MIP)',
  '#f43f5e',
  'WORKSTREAM DS #5 · EMERGENCY DISPATCH & LOCATION-ALLOCATION',
  'Why nearest-agent radio dispatch creates costly skill mismatches, and how exact Assignment & Max-Coverage MIP maximizes network safety under strict SLA budgets.',
  ['Bipartite Assignment MIP', 'Max-Coverage Location-Allocation', 'Total Unimodularity', 'Branch-and-Bound Pruning'],
  `
  <h2><span class="num-tag">1.</span> Why "Send the Nearest Agent" Fails During Multi-Station Incidents</h2>
  <p>
    During a rush-hour disruption, five stations call the control room at once: a <strong>Crowd Surge</strong> at North Stadium needs a <em>Safety</em> officer,
    a <strong>Switch Signal Fault</strong> at East Depot needs a <em>Tech Repair</em> engineer, and an <strong>Airport Info Outage</strong> needs a <em>Passenger Info</em> agent.
  </p>
  <p>
    When dispatchers handle calls FIFO ("send whoever is closest"), a Tech engineer sitting at Central Hub gets sent to a Safety crowd incident simply because they are 3 minutes closer —
    leaving the actual Switch Signal Fault with an unqualified Info agent or completely uncovered!
    In our live demo, Nearest-Agent Greedy achieves only <strong>65% weighted coverage and 0% skill match</strong>, whereas our exact Assignment MIP jumps to <strong>100% coverage and 100% skill match</strong> in <strong>0.90 ms</strong>!
  </p>

  <h2><span class="num-tag">2.</span> Exact Mathematical Formulation (Assignment &amp; Max-Coverage MIP)</h2>
  <p>
    Let ${I('t_{a,i}')} be the shortest-path travel time on the transit graph (computed via Dijkstra / Floyd–Warshall) from agent ${I('a \\in A')}&rsquo;s current station to incident ${I('i \\in I')},
    and let ${I('x_{a,i} \\in \\{0, 1\\}')} equal 1 if agent ${I('a')} is dispatched to incident ${I('i')}.
  </p>
  ${D('\\begin{aligned} \\max_{x}\\quad & \\sum_{a \\in A} \\sum_{i \\in I} \\Big( w_i + \\beta\\,\\mathbb{1}[\\text{skill}_a = \\text{req}_i] - \\gamma\\, t_{a,i} \\Big)\\, x_{a,i} \\\\ \\text{s.t.}\\quad & \\sum_{i \\in I} x_{a,i} \\le 1 \\qquad (\\forall a \\in A:\\text{ each agent goes to at most 1 incident}) \\\\ & \\sum_{a \\in A} x_{a,i} \\le 1 \\qquad (\\forall i \\in I:\\text{ at most 1 primary unit per incident}) \\\\ & t_{a,i}\\, x_{a,i} \\le T_{\\max} \\qquad (\\forall a, i:\\text{ strict response-time SLA filter}) \\\\ & x_{a,i} \\in \\{0, 1\\}. \\end{aligned}')}

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> Deep Mathematical Insight: Total Unimodularity vs. True MIP</h2>
  <div class="two-col">
    <div class="box box-sky" style="margin:0;">
      <div class="box-title">Pure 1-to-1 Assignment = Polynomial-Time LP!</div>
      Look at the constraint matrix of ${I('\\sum_i x_{ai} \\le 1')} and ${I('\\sum_a x_{ai} \\le 1')}: every column has at most two 1s (one per row group).
      This matrix is <strong>Totally Unimodular (TU)</strong> — meaning EVERY vertex of its LP relaxation is automatically integer (0 or 1)!
      So pure assignment can be solved in ${I('O(n^3)')} by the <strong>Hungarian Algorithm</strong> or pure LP without any branching!
    </div>
    <div class="box box-rose" style="margin:0;">
      <div class="box-title">Adding Real-World Rules → True NP-Hard MIP</div>
      In real transit incidents, agents can cover <em>multiple adjacent stations</em> (Max-Coverage Location-Allocation), require <em>2-person safety teams</em> (${I('\\sum_a x_{ai} = 2 y_i')}), or chain sequential repairs (Vehicle Routing).
      Those side constraints break Total Unimodularity — which is why we solve them with <strong>MIP Branch-and-Bound</strong>!
    </div>
  </div>

  <h2><span class="num-tag">4.</span> Pre-Positioning Extension: Maximal Covering Location Problem (MCLP)</h2>
  <p>
    Before incidents even happen, DS #5 can also optimize <em>where</em> to pre-position standby agents at the start of peak hours!
    Define binary ${I('z_j \\in \\{0,1\\}')} (station an agent at hub ${I('j')}) and ${I('y_i \\in \\{0,1\\}')} (station ${I('i')} is reachable within ${I('T_{\\max}')}):
  </p>
  ${D('\\max_{y, z}\\; \\sum_{i \\in V} r_i\\, y_i \\qquad \\text{s.t.}\\quad y_i \\le \\sum_{j:\\, t_{ji} \\le T_{\\max}} z_j \\quad (\\forall i), \\qquad \\sum_{j \\in V} z_j \\le P_{\\text{agents}}.')}

  <div class="algo">
    <div class="algo-hdr">HOW OUR LIVE BROWSER SOLVER WORKS (&lt; 1 ms)</div>
    1. Runs Floyd–Warshall all-pairs shortest path over the 12-station 3-line network graph.<br/>
    2. Sorts feasible agents per incident by utility descending to find a strong incumbent immediately.<br/>
    3. Uses exact <strong>Branch-and-Bound DFS with suffix upper-bound pruning</strong> (${I('\\text{score} + \\text{suffixUB}[k] \\le \\text{best}')}) — certifying the global optimum in &lt; 1 ms every time you click a station!
  </div>
  `,
  'DS #5 · Incident Field Staff Dispatch'
);

// ============================================================================
// PDF 05: ML ABSENCE FORECAST -> RESERVE OR (DS #6)
// ============================================================================
const pdf05 = wrapDoc(
  '05 · ML Absence Forecasting → Reserve Sizing (Predict-then-Optimize)',
  '#a855f7',
  'WORKSTREAM DS #6 · PREDICTIVE STAFFING & NEWSVENDOR OR',
  'Why forecasting the average number of sick drivers (P50) causes costly trip cancellations, and how Conformal ML Quantiles + Newsvendor OR feed DS #1 Rostering.',
  ['Gradient-Boosted ML + SHAP', 'Conformal Prediction Intervals', 'Newsvendor Critical Fractile', 'Predict-then-Optimize Pipeline'],
  `
  <h2><span class="num-tag">1.</span> Why Point Forecasts (P50 Mean) Lose Money</h2>
  <p>
    Suppose an ML model predicts that <strong>10 drivers</strong> will call in sick tomorrow on average (P50), with an uncertainty standard deviation of 3 drivers.
    If operations staffs exactly <strong>10 reserve drivers</strong>, then <strong>50% of the time</strong> absences will exceed 10 — forcing sudden tram cancellations!
  </p>
  <p>
    Look at the <strong>economic asymmetry</strong>:
  </p>
  <ul>
    <li>Holding 1 extra standby reserve driver costs ${I('c_s = \\text{€260/day}')}.</li>
    <li>Cancelling an uncovered tram shift costs ${I('c_u = \\text{€1,400/shift}')} (SLA fines from transit authority, passenger disruption, emergency overtime) — <strong>more than 5× higher!</strong></li>
  </ul>
  <p>
    Therefore, the optimal staffing decision is <strong>NOT</strong> the mean forecast! We need the full probability distribution ${I('F_{\\tilde{A}_t}')} from ML, followed by stochastic optimization.
  </p>

  <h2><span class="num-tag">2.</span> Exact Derivation: The Newsvendor Critical Fractile</h2>
  <p>
    Let ${I('\\tilde{A}_t')} be the random number of absent drivers on day ${I('t')} with CDF ${I('F_t(\\cdot)')} predicted by our ML model.
    We choose the reserve pool size ${I('R_t \\in \\mathbb{Z}_+')} to minimize total expected cost:
  </p>
  ${D('\\min_{R_t \\ge 0}\\; C(R_t) = c_s\\, R_t + c_u\\, \\mathbb{E}\\!\\Big[\\max(0,\\, \\tilde{A}_t - R_t)\\Big].')}
  <p>
    Differentiating ${I('C(R_t)')} using Leibniz&rsquo;s rule gives ${I('C\'(R_t) = c_s - c_u\\, \\mathbb{P}(\\tilde{A}_t > R_t) = c_s - c_u(1 - F_t(R_t))')}.
    Setting ${I('C\'(R_t^*) = 0')} yields the legendary <strong>Critical Fractile Formula</strong>:
  </p>
  ${D('F_t(R_t^*) = \\frac{c_u}{c_u + c_s} \\quad\\Longrightarrow\\quad R_t^* = F_t^{-1}\\!\\left(\\frac{c_u}{c_u + c_s}\\right).')}

  <div class="box box-emerald">
    <div class="box-title">Worked Numerical Example from Our Live Demo</div>
    With ${I('c_s = \\text{€260}')} and ${I('c_u = \\text{€1,400}')}, the exact optimal staffing quantile is:
    ${I('q^* = 1400 / (1400 + 260) = 84.3\\%')} (the <strong>P84.3 quantile</strong>, NOT P50!).
    Across a 14-day winter flu wave, shifting from P50 to P84.3 prevents <strong>13.9 cancelled shifts</strong> and saves <strong>€8,552</strong>!
  </div>

  <div class="page-break"></div>
  <h2><span class="num-tag">3.</span> The End-to-End ML → OR Architecture (DS #6 → DS #1)</h2>
  <p>
    In production (starting March for DS #6), how do you obtain calibrated quantiles ${I('F_t^{-1}(q^*)')} reliably?
  </p>
  <ol>
    <li><strong>Feature Engineering:</strong> Combine calendar signals (Monday/Friday peaks, school holidays), epidemiological data (regional flu/COVID incidence), weather forecasts (cold snaps, freezing rain), and <em>internal roster fatigue</em> (count of recent Late shifts and long streaks from DS #1!).</li>
    <li><strong>Quantile Gradient Boosting + Conformal Calibration:</strong> Train LightGBM / CatBoost with Pinball Loss directly at quantile ${I('q^* = c_u / (c_u + c_s)')}:
      ${D('\\mathcal{L}_{q^*}(y, \\hat{y}) = \\max\\!\\big(q^*(y - \\hat{y}),\\; (q^* - 1)(y - \\hat{y})\\big),')}
      then apply <strong>Split Conformal Prediction</strong> on recent residuals to guarantee finite-sample coverage!
    </li>
    <li><strong>Decision-Focused Handoff into DS #1 Rostering:</strong> The optimal reserve targets ${I('R_t^*')} and predicted absence scenarios feed directly into DS #1&rsquo;s Tram Rostering ILP as daily reserve-shift requirements!</li>
  </ol>

  <div class="fig">
    <svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="20" width="142" height="78" rx="8" fill="#f5f3ff" stroke="#a855f7" stroke-width="1.5"/>
      <text x="83" y="42" text-anchor="middle" fill="#6b21a8" font-size="9" font-weight="700">1. ML SIGNALS (DS #6)</text>
      <text x="83" y="58" text-anchor="middle" fill="#334155" font-size="8">Flu Index · Weather</text>
      <text x="83" y="70" text-anchor="middle" fill="#334155" font-size="8">Day-of-Week · Fatigue</text>
      <text x="83" y="84" text-anchor="middle" fill="#7e22ce" font-size="7.8" font-family="Consolas">LightGBM + Conformal</text>

      <line x1="154" y1="59" x2="188" y2="59" stroke="#7e22ce" stroke-width="1.8"/>

      <rect x="190" y="20" width="148" height="78" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="264" y="42" text-anchor="middle" fill="#0369a1" font-size="9" font-weight="700">2. PROBABILISTIC CDF</text>
      <text x="264" y="58" text-anchor="middle" fill="#334155" font-size="8">Full distribution F_t(A)</text>
      <text x="264" y="70" text-anchor="middle" fill="#334155" font-size="8">P10 · P50 · P80 · P95</text>
      <text x="264" y="84" text-anchor="middle" fill="#0284c7" font-size="7.8" font-family="Consolas">SHAP Explainability</text>

      <line x1="338" y1="59" x2="372" y2="59" stroke="#0284c7" stroke-width="1.8"/>

      <rect x="374" y="20" width="122" height="78" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
      <text x="435" y="42" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">3. NEWSVENDOR OR</text>
      <text x="435" y="58" text-anchor="middle" fill="#334155" font-size="8">R* = F^-1(c_u/(c_u+c_s))</text>
      <text x="435" y="72" text-anchor="middle" fill="#047857" font-size="8" font-weight="700">P84.3 Reserve Pool</text>
      <text x="435" y="85" text-anchor="middle" fill="#047857" font-size="7.8" font-family="Consolas">Saves €8.5k / 14d</text>

      <line x1="496" y1="59" x2="526" y2="59" stroke="#059669" stroke-width="1.8"/>

      <rect x="528" y="20" width="102" height="78" rx="8" fill="#0f172a"/>
      <text x="579" y="46" text-anchor="middle" fill="#38bdf8" font-size="8.8" font-weight="700">4. DS #1 INPUT</text>
      <text x="579" y="62" text-anchor="middle" fill="#cbd5e1" font-size="7.8">Feeds Tram</text>
      <text x="579" y="74" text-anchor="middle" fill="#cbd5e1" font-size="7.8">Rostering ILP</text>
      <text x="579" y="87" text-anchor="middle" fill="#34d399" font-size="7.5" font-family="Consolas">Closed Loop!</text>
    </svg>
    <div class="fig-cap"><strong>Figure — Predict-then-Optimize Loop:</strong> Notice that DS #1&rsquo;s roster fatigue feeds back into DS #6&rsquo;s absence risk, closing the loop between human-centric scheduling and reliability!</div>
  </div>
  `,
  'DS #6 · ML Absence Forecasting → Reserve OR'
);

// ============================================================================
// PDF 00: MASTER TRANSIT OR SUITE ARCHITECTURE GUIDE
// ============================================================================
const pdf00 = wrapDoc(
  'TransitOR Suite · Master Mathematical & Architecture Guide',
  '#10b981',
  'EXECUTIVE OVERVIEW · 5 PUBLIC TRANSIT OR & ML WORKSTREAMS',
  'Unified technical reference mapping all five engagement workstreams (DS #1 through DS #6) across decision horizons, mathematical classes, algorithms, and production solvers.',
  ['DS #1 Rostering', 'Lead + DS #2–3 Regulation', 'DS #4 Weather Robust', 'DS #5 Incident Dispatch', 'DS #6 ML → OR'],
  `
  <h2><span class="num-tag">01</span> The Unified Transit Operations Research Stack</h2>
  <p>
    Public transit networks operate across nested time horizons — from <strong>months-ahead tactical crew rostering</strong> down to
    <strong>second-by-second real-time disruption recovery</strong>. Each of the five workstreams in your engagement brief corresponds to a distinct, classic family of Operations Research (OR) and Machine Learning algorithms, connected in a closed operational loop:
  </p>

  <div class="fig">
    <svg viewBox="0 0 650 152" xmlns="http://www.w3.org/2000/svg">
      <!-- Top Row: Planning -->
      <rect x="14" y="12" width="192" height="58" rx="8" fill="#f5f3ff" stroke="#a855f7" stroke-width="1.5"/>
      <text x="110" y="30" text-anchor="middle" fill="#6b21a8" font-size="9" font-weight="700">DS #6 · ML Absence Forecast</text>
      <text x="110" y="44" text-anchor="middle" fill="#334155" font-size="8">Conformal Quantiles + Newsvendor</text>
      <text x="110" y="58" text-anchor="middle" fill="#7e22ce" font-size="7.5" font-family="Consolas">Horizon: 1–14 days · Feeds DS #1</text>

      <line x1="206" y1="41" x2="232" y2="41" stroke="#7e22ce" stroke-width="1.8"/>

      <rect x="234" y="12" width="186" height="58" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
      <text x="327" y="30" text-anchor="middle" fill="#0369a1" font-size="9" font-weight="700">DS #1 · Tram Driver Rostering</text>
      <text x="327" y="44" text-anchor="middle" fill="#334155" font-size="8">ILP / Set Partitioning / CP-SAT</text>
      <text x="327" y="58" text-anchor="middle" fill="#0284c7" font-size="7.5" font-family="Consolas">Horizon: 1–8 weeks · Labour Laws</text>

      <line x1="420" y1="41" x2="446" y2="41" stroke="#0284c7" stroke-width="1.8"/>

      <rect x="448" y="12" width="188" height="58" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>
      <text x="542" y="30" text-anchor="middle" fill="#b45309" font-size="9" font-weight="700">DS #4 · Climate-Robust Plan</text>
      <text x="542" y="44" text-anchor="middle" fill="#334155" font-size="8">Two-Stage Stochastic / CVaR</text>
      <text x="542" y="58" text-anchor="middle" fill="#b45309" font-size="7.5" font-family="Consolas">Horizon: Seasonal / 48h Alert</text>

      <!-- Vertical connectors to Real-Time OCC -->
      <line x1="327" y1="70" x2="327" y2="86" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 2"/>
      <line x1="542" y1="70" x2="542" y2="86" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 2"/>

      <!-- Bottom Row: Real-Time OCC -->
      <rect x="85" y="88" width="235" height="54" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>
      <text x="202" y="106" text-anchor="middle" fill="#047857" font-size="9" font-weight="700">Lead + DS #2–3 · Bus/Rail Regulation</text>
      <text x="202" y="120" text-anchor="middle" fill="#334155" font-size="8">Rolling-Horizon MIP + Heuristics (Hold / Short-Turn)</text>
      <text x="202" y="133" text-anchor="middle" fill="#047857" font-size="7.5" font-family="Consolas">Real-Time OCC · Solve Budget: &lt; 2 seconds</text>

      <rect x="342" y="88" width="235" height="54" rx="8" fill="#fff1f2" stroke="#e11d48" stroke-width="1.6"/>
      <text x="459" y="106" text-anchor="middle" fill="#be123c" font-size="9" font-weight="700">DS #5 · Incident Staff Dispatch</text>
      <text x="459" y="120" text-anchor="middle" fill="#334155" font-size="8">Assignment / Max-Coverage Location-Allocation MIP</text>
      <text x="459" y="133" text-anchor="middle" fill="#be123c" font-size="7.5" font-family="Consolas">Real-Time Crisis · Solve Budget: &lt; 1 second</text>
    </svg>
    <div class="fig-cap"><strong>Figure — Complete Engagement Architecture:</strong> Predictive staffing (DS #6) and strategic/tactical models (DS #1, DS #4) establish resilient resources; real-time OCC solvers (DS #2–3, DS #5) recover rapidly from live shocks.</div>
  </div>

  <h2><span class="num-tag">02</span> Complete Mathematical Taxonomy Across All 5 Workstreams</h2>
  <table>
    <thead>
      <tr>
        <th style="width:14%;">Workstream</th>
        <th style="width:18%;">OR / ML Class</th>
        <th style="width:28%;">Core Math Structure</th>
        <th style="width:18%;">Production Solvers</th>
        <th style="width:22%;">Demo Proof Point</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01 · Tram Rostering</strong><br/>DS #1</td>
        <td>ILP / Set Partitioning / CP</td>
        <td>Binary shift matrix ${I('x_{ids}')}; transition cuts ${I('x_{d,L}+x_{d+1,E}\\le 1')}; min-max equity</td>
        <td>Gurobi (Branch-and-Price), OR-Tools CP-SAT</td>
        <td><strong>9 → 0</strong> rest violations; equity spread <strong>±6d → ±1d</strong> (4.6 ms)</td>
      </tr>
      <tr>
        <td><strong>02 · Bus/Rail Regulation</strong><br/>Lead + DS #2–3</td>
        <td>Rolling-Horizon MIP + Heuristics</td>
        <td>Minimize EWT ${I('\\mathrm{Var}(H)/(2\\bar{H})')} via holding ${I('h_{vs}')} + short-turn ${I('z_{vs}')}</td>
        <td>Gurobi / HiGHS warm-start + ALNS / Tabu</td>
        <td><strong>−43%</strong> Excess Wait Time; breaks 31 bunched pairs</td>
      </tr>
      <tr>
        <td><strong>03 · Weather &amp; Climate</strong><br/>DS #4</td>
        <td>2-Stage Stochastic &amp; Robust CVaR</td>
        <td>${I('(1-\\lambda)\\mathbb{E}[Q] + \\lambda\\min_\\omega Q(x,\\omega)')} with shuttle recourse</td>
        <td>Gurobi (Benders / Det. Equiv. LP/MIP)</td>
        <td>Worst-case flood service jumps <strong>53.4% → 79.6%</strong> (+26 pts)</td>
      </tr>
      <tr>
        <td><strong>04 · Incident Dispatch</strong><br/>DS #5</td>
        <td>Assignment / Max-Coverage MIP</td>
        <td>Bipartite matching ${I('x_{ai}')} with skill bonus &amp; SLA ${I('t_{ai} x_{ai} \\le T_{\\max}')}</td>
        <td>Gurobi / HiGHS / Hungarian + B&amp;B</td>
        <td>Weighted coverage <strong>65% → 100%</strong>; skill match <strong>0% → 100%</strong></td>
      </tr>
      <tr>
        <td><strong>05 · Absence Forecast</strong><br/>DS #6</td>
        <td>Quantile ML + Newsvendor OR</td>
        <td>Conformal CDF ${I('F_t')} → optimal reserve ${I('R_t^* = F_t^{-1}(c_u/(c_u+c_s))')}</td>
        <td>LightGBM / CatBoost + Conformal + Pyomo</td>
        <td>Saves <strong>€8,552 / 14d</strong>; prevents <strong>13.9</strong> cancellations; feeds DS #1</td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <h2><span class="num-tag">03</span> How to Choose the Right Algorithm in Practice</h2>
  <div class="two-col">
    <div class="box box-sky" style="margin:0;">
      <div class="box-title">When to Use Exact MIP / CP (DS #1, #4, #5)</div>
      <ul>
        <li>Decision window is <strong>minutes to hours</strong> (or problem has &lt; 5,000 discrete vars).</li>
        <li>Hard regulatory rules (11h rest, safety skills, union equity) must be <strong>100% guaranteed</strong> with zero violations.</li>
        <li>You need a <strong>certified optimality gap</strong> (e.g., &le; 0.5% from global optimum) for management auditability.</li>
      </ul>
    </div>
    <div class="box box-amber" style="margin:0;">
      <div class="box-title">When to Mix MIP + Heuristics (DS #2–3)</div>
      <ul>
        <li>Real-time OCC regulation needs answers in <strong>&lt; 2 seconds</strong>.</li>
        <li>Use domain heuristics (e.g., candidate short-turn pockets, ALNS neighborhood search) to lock hard combinatorial choices, then solve a tiny continuous QP/LP for exact holding seconds!</li>
        <li>Re-solve in a <strong>rolling horizon</strong> every 60 seconds as live AVL/GPS arrives.</li>
      </ul>
    </div>
  </div>

  <h2><span class="num-tag">04</span> Industrialization &amp; Production Readiness Checklist</h2>
  <ol>
    <li><strong>Always decouple Modeling from Solver:</strong> Model in Pyomo or OR-Tools so you can prototype on free open-source solvers (HiGHS, CP-SAT) and switch to commercial Gurobi with a single line when scale demands it.</li>
    <li><strong>Design Infeasibility-Safe Models (Elastic Slack Variables):</strong> Never let a production OCC solver crash with <code>INFEASIBLE</code>! Always include soft penalized slack variables (like ${I('u_{d,s}')} for uncovered shifts) so the model returns the least-bad operational fallback with clear diagnostics.</li>
    <li><strong>Build a Ground-Truth Simulator:</strong> Just as our LP→MIP demo proved with <code>RealProfit(q)</code>, evaluate every solver inside a realistic discrete-event or Monte Carlo simulator before deploying to live transit dispatchers.</li>
    <li><strong>Connect ML Uncertainty to Downstream OR:</strong> Never pass bare point estimates from DS #6 into DS #1 or DS #4 — pass <em>calibrated quantiles or scenario ensembles</em> so the optimizer protects against asymmetric real-world penalties!</li>
  </ol>

  <div class="box box-emerald">
    <div class="box-title">Included Deep-Dive Mathematical Explainer PDFs</div>
    Each of the 5 demos has its own dedicated 2-page PDF explainer in <code>docs/transit-or/</code> (and downloadable directly from each tab in the live TransitOR web app):
    <strong>01 Tram Rostering</strong> · <strong>02 Real-Time Regulation</strong> · <strong>03 Weather Robust</strong> · <strong>04 Incident Dispatch</strong> · <strong>05 ML Absence Forecast → OR</strong>.
  </div>
  `,
  'Master Architecture & Math Reference'
);

const DOCS = [
  { file: '00_Transit_OR_Suite_Master_Guide.pdf', html: pdf00 },
  { file: '01_Tram_Rostering_Math_Explainer.pdf', html: pdf01 },
  { file: '02_Realtime_Regulation_Math_Explainer.pdf', html: pdf02 },
  { file: '03_Weather_Robust_Math_Explainer.pdf', html: pdf03 },
  { file: '04_Incident_Dispatch_Math_Explainer.pdf', html: pdf04 },
  { file: '05_ML_Absence_Forecast_Math_Explainer.pdf', html: pdf05 },
];

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profileDir = path.join(tmpHtmlDir, 'chrome-profile');

for (const doc of DOCS) {
  // Automated guard against stray trailing $ typos!
  if (/<\/span>\$/.test(doc.html)) {
    throw new Error(`Stray trailing $ detected in ${doc.file}!`);
  }
  const htmlPath = path.join(tmpHtmlDir, doc.file.replace('.pdf', '.html'));
  const pdfPublicPath = path.join(outPublicDir, doc.file);
  const pdfDocsPath = path.join(outDocsDir, doc.file);

  fs.writeFileSync(htmlPath, doc.html, 'utf8');
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');

  execFileSync(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-pdf-header-footer',
      `--user-data-dir=${profileDir}`,
      `--print-to-pdf=${pdfPublicPath}`,
      fileUrl,
    ],
    { stdio: 'pipe' }
  );

  fs.copyFileSync(pdfPublicPath, pdfDocsPath);
  const bytes = fs.statSync(pdfDocsPath).size;
  console.log(`OK: ${doc.file} (${(bytes / 1024).toFixed(0)} KB)`);
}
console.log('\nALL 6 TRANSIT OR PDFS GENERATED CLEANLY!');
