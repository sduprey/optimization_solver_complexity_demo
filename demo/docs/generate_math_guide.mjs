import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const katexDistDir = path.join(projectRoot, 'node_modules', 'katex', 'dist');
const katexCssRaw = fs.readFileSync(path.join(katexDistDir, 'katex.min.css'), 'utf8');

// Rewrite relative font URLs in KaTeX CSS to absolute file:/// URLs so headless Chrome loads every math font cleanly
const katexFontsUrl =
  'file:///' + path.join(katexDistDir, 'fonts').replace(/\\/g, '/') + '/';
const katexCss = katexCssRaw.replace(/url\(fonts\//g, `url(${katexFontsUrl}`);

function tex(expr, displayMode = false) {
  return katex.renderToString(expr, {
    displayMode,
    throwOnError: true,
    strict: false,
  });
}

const D = (expr) => `<div class="eq-block">${tex(expr, true)}</div>`;
const I = (expr) => tex(expr, false);

// ---------- Exact problem data for SVG figures ----------
const a = { A: 120, B: 100, C: 90 };
const b = { A: 0.2, B: 0.15, C: 0.3 };
const c = { A: 40, B: 35, C: 45 };
const kappa = { M1: 8, M2: 10 };
const Hnom = { M1: 120, M2: 120 };
const wearM1 = (h) => (kappa.M1 * Math.pow(h, 1.5)) / Math.sqrt(Hnom.M1);
const dWearM1 = (h) => (1.5 * kappa.M1 * Math.sqrt(h)) / Math.sqrt(Hnom.M1);

// ---------- FIGURE 1: Promised vs Real Profit across all 4 stages ----------
function svgPromisedVsReal() {
  const stages = [
    { name: '1. LP', sub: 'Simplex', promised: 25925, real: -2305, col: '#e11d48' },
    { name: '2. QP', sub: 'Dual KKT', promised: 9794, real: 335, col: '#d97706' },
    { name: '3. NLP (SOCP)', sub: 'Barrier', promised: 7554, real: 1387, col: '#0284c7' },
    { name: '4. MIP (MISOCP)', sub: 'Branch & Bound', promised: 4006, real: 4006, col: '#059669' },
  ];
  const W = 680;
  const H = 220;
  const pad = { l: 58, r: 24, t: 22, b: 44 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const yMax = 29000;
  const yMin = -5000;
  const sy = (v) => pad.t + ((yMax - v) / (yMax - yMin)) * ih;
  const y0 = sy(0);
  const groupW = iw / stages.length;

  const gridVals = [-5000, 0, 5000, 10000, 15000, 20000, 25000];

  return `
  <svg viewBox="0 0 ${W} ${H}" class="fig-svg" xmlns="http://www.w3.org/2000/svg">
    ${gridVals
      .map(
        (v) => `
      <line x1="${pad.l}" y1="${sy(v).toFixed(1)}" x2="${W - pad.r}" y2="${sy(v).toFixed(1)}"
            stroke="${v === 0 ? '#334155' : '#e2e8f0'}" stroke-width="${v === 0 ? '1.3' : '0.8'}" />
      <text x="${pad.l - 8}" y="${(sy(v) + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">
        ${v === 0 ? '€0' : (v > 0 ? '€' + v / 1000 + 'k' : '-€' + Math.abs(v) / 1000 + 'k')}
      </text>`
      )
      .join('')}

    ${stages
      .map((s, idx) => {
        const cx = pad.l + groupW * (idx + 0.5);
        const bw = 34;
        const pTop = sy(s.promised);
        const pH = Math.abs(y0 - pTop);
        const rTop = Math.min(y0, sy(s.real));
        const rH = Math.max(2, Math.abs(y0 - sy(s.real)));
        const same = Math.abs(s.promised - s.real) < 50;

        return `
        <!-- Promised bar -->
        <rect x="${(cx - bw - 3).toFixed(1)}" y="${pTop.toFixed(1)}" width="${bw}" height="${pH.toFixed(1)}"
              rx="3" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.9" />
        ${
          !same
            ? `<text x="${(cx - bw / 2 - 3).toFixed(1)}" y="${(pTop - 5).toFixed(1)}" text-anchor="middle" fill="#64748b" font-size="8.5" font-family="JetBrains Mono, monospace">€${s.promised.toLocaleString('en-US')}</text>`
            : ''
        }

        <!-- Real profit bar -->
        <rect x="${(cx + 3).toFixed(1)}" y="${rTop.toFixed(1)}" width="${bw}" height="${rH.toFixed(1)}"
              rx="3" fill="${s.col}" />
        <text x="${(same ? cx : cx + bw / 2 + 3).toFixed(1)}"
              y="${(s.real >= 0 ? rTop - 5 : rTop + rH + 11).toFixed(1)}"
              text-anchor="middle" fill="${s.real < 0 ? '#be123c' : '#0f172a'}" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">
          ${s.real >= 0 ? '+' : '-'}€${Math.abs(s.real).toLocaleString('en-US')}
        </text>

        <!-- Stage labels -->
        <text x="${cx.toFixed(1)}" y="${H - 22}" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="700" font-family="Inter, sans-serif">${s.name}</text>
        <text x="${cx.toFixed(1)}" y="${H - 9}" text-anchor="middle" fill="#64748b" font-size="8.5" font-family="JetBrains Mono, monospace">${s.sub}</text>
        `;
      })
      .join('')}

    <!-- Legend -->
    <rect x="${W - 210}" y="8" width="10" height="10" rx="2" fill="#cbd5e1" stroke="#94a3b8" />
    <text x="${W - 195}" y="16" fill="#475569" font-size="9" font-family="Inter, sans-serif">Promised by Model</text>
    <rect x="${W - 102}" y="8" width="10" height="10" rx="2" fill="#059669" />
    <text x="${W - 87}" y="16" fill="#0f172a" font-size="9" font-weight="600" font-family="Inter, sans-serif">Real Profit</text>
  </svg>`;
}

// ---------- FIGURE 2: 2D Feasible Polytope (q_C = 0 slice) — LP Vertex vs QP/NLP/MIP ----------
function svgPolytopeSlice() {
  const W = 680;
  const H = 265;
  const pad = { l: 54, r: 220, t: 24, b: 42 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxA = 340;
  const maxB = 340;
  const sx = (qa) => pad.l + (qa / maxA) * iw;
  const sy = (qb) => pad.t + ((maxB - qb) / maxB) * ih;

  // Feasible polygon on q_C = 0:
  // qA <= 300, qB <= 400, qA + 0.8 qB <= 400 (M1), 0.5 qA + 1.2 qB <= 400 (M2)
  // Vertices: (0,0) -> (300,0) -> (300, 125) [M1 & qA=300] -> (200, 250) [M1 & M2] -> (0, 333.3) [M2 & qA=0]
  const polyPts = [
    [0, 0],
    [300, 0],
    [300, 125],
    [200, 250],
    [0, 333.3],
  ]
    .map(([qa, qb]) => `${sx(qa).toFixed(1)},${sy(qb).toFixed(1)}`)
    .join(' ');

  // Integer batch lattice dots on q_C = 0 (L_A=20, L_B=25)
  const latticeDots = [];
  for (let qa = 0; qa <= 300; qa += 20) {
    for (let qb = 0; qb <= 325; qb += 25) {
      if (qa + 0.8 * qb <= 400 + 1e-6 && 0.5 * qa + 1.2 * qb <= 400 + 1e-6) {
        latticeDots.push(`<circle cx="${sx(qa).toFixed(1)}" cy="${sy(qb).toFixed(1)}" r="1.7" fill="#059669" opacity="0.38" />`);
      }
    }
  }

  // Concave QP concentric elliptical contours centered at unconstrained QP optimum:
  // (a_A - c_A - 8*1 - 10*0.5)/(2*0.2) = (80 - 13)/0.4 = 167.5
  // (a_B - c_B - 8*0.8 - 10*1.2)/(2*0.15) = (65 - 18.4)/0.3 = 155.33
  const qpCenter = { A: 167.5, B: 155.33 };
  const ellipses = [25, 55, 85, 118].map((r) => {
    const rx = (r / Math.sqrt(0.2)) * (iw / maxA) * 0.6;
    const ry = (r / Math.sqrt(0.15)) * (ih / maxB) * 0.6;
    return `<ellipse cx="${sx(qpCenter.A).toFixed(1)}" cy="${sy(qpCenter.B).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="#d97706" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.65" />`;
  });

  // LP iso-profit parallel lines: 67 qA + 46.6 qB = const
  const lpLines = [12000, 19000, 25925].map((val, idx) => {
    // full line 67 qA + 46.6 qB = val from axis to axis; the clipPath trims it to the plot area
    return `<line x1="${sx(0).toFixed(1)}" y1="${sy(val / 46.6).toFixed(1)}"
                  x2="${sx(val / 67).toFixed(1)}" y2="${sy(0).toFixed(1)}"
                  stroke="#e11d48" stroke-width="${idx === 2 ? '1.5' : '0.9'}" stroke-dasharray="5 3" opacity="${idx === 2 ? '0.85' : '0.4'}" />`;
  });

  return `
  <svg viewBox="0 0 ${W} ${H}" class="fig-svg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="polyClip">
        <rect x="${pad.l}" y="${pad.t}" width="${iw}" height="${ih}" />
      </clipPath>
    </defs>

    <!-- Axes grid -->
    ${[0, 100, 200, 300]
      .map(
        (v) => `
      <line x1="${sx(v).toFixed(1)}" y1="${pad.t}" x2="${sx(v).toFixed(1)}" y2="${H - pad.b}" stroke="#f1f5f9" />
      <text x="${sx(v).toFixed(1)}" y="${H - pad.b + 14}" text-anchor="middle" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">${v}</text>
      <line x1="${pad.l}" y1="${sy(v).toFixed(1)}" x2="${pad.l + iw}" y2="${sy(v).toFixed(1)}" stroke="#f1f5f9" />
      <text x="${pad.l - 7}" y="${(sy(v) + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">${v}</text>`
      )
      .join('')}

    <!-- Feasible Polytope Fill -->
    <polygon points="${polyPts}" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5" />

    <g clip-path="url(#polyClip)">
      <!-- LP linear iso-profit lines -->
      ${lpLines.join('')}
      <!-- QP elliptical iso-profit contours -->
      ${ellipses.join('')}
      <!-- M1 capacity line extended -->
      <line x1="${sx(0)}" y1="${sy(500)}" x2="${sx(400)}" y2="${sy(0)}" stroke="#ea580c" stroke-width="1.4" opacity="0.8" />
      <!-- M2 capacity line extended -->
      <line x1="${sx(0)}" y1="${sy(333.3)}" x2="${sx(340)}" y2="${sy((400 - 0.5 * 340) / 1.2)}" stroke="#9333ea" stroke-width="1.4" opacity="0.8" />
      <!-- Demand cap qA = 300 -->
      <line x1="${sx(300)}" y1="${pad.t}" x2="${sx(300)}" y2="${H - pad.b}" stroke="#475569" stroke-width="1.1" stroke-dasharray="4 3" />
    </g>

    <!-- Integer batch lattice -->
    ${latticeDots.join('')}

    <!-- Trajectory LP -> QP -> NLP -> MIP -->
    <polyline points="${sx(300).toFixed(1)},${sy(125).toFixed(1)} ${sx(167.5).toFixed(1)},${sy(155.3).toFixed(1)} ${sx(134.8).toFixed(1)},${sy(96.7).toFixed(1)} ${sx(140).toFixed(1)},${sy(100).toFixed(1)}"
              fill="none" stroke="#334155" stroke-width="1.5" stroke-dasharray="3 2" />

    <!-- Solution points -->
    <circle cx="${sx(300).toFixed(1)}" cy="${sy(125).toFixed(1)}" r="5.5" fill="#e11d48" stroke="#fff" stroke-width="1.5" />
    <circle cx="${sx(167.5).toFixed(1)}" cy="${sy(155.3).toFixed(1)}" r="5" fill="#d97706" stroke="#fff" stroke-width="1.5" />
    <circle cx="${sx(134.8).toFixed(1)}" cy="${sy(96.7).toFixed(1)}" r="4.5" fill="#0284c7" stroke="#fff" stroke-width="1.5" />
    <circle cx="${sx(140).toFixed(1)}" cy="${sy(100).toFixed(1)}" r="5.5" fill="#059669" stroke="#fff" stroke-width="1.5" />

    <!-- Annotations on plot -->
    <text x="${(sx(300) - 8).toFixed(1)}" y="${(sy(125) - 10).toFixed(1)}" text-anchor="end" fill="#be123c" stroke="#ffffff" stroke-width="3.5" paint-order="stroke" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">LP Vertex (300, 125)</text>
    <text x="${(sx(167.5) + 8).toFixed(1)}" y="${(sy(155.3) - 7).toFixed(1)}" fill="#b45309" stroke="#ffffff" stroke-width="3.5" paint-order="stroke" font-size="8.5" font-weight="700" font-family="JetBrains Mono, monospace">QP (167.5, 155.3)</text>
    <text x="${(sx(134.8) - 8).toFixed(1)}" y="${(sy(96.7) + 14).toFixed(1)}" text-anchor="end" fill="#0369a1" stroke="#ffffff" stroke-width="3.5" paint-order="stroke" font-size="8.5" font-weight="700" font-family="JetBrains Mono, monospace">NLP (134.8, 96.7)</text>
    <text x="${(sx(140) + 9).toFixed(1)}" y="${(sy(100) + 4).toFixed(1)}" fill="#047857" stroke="#ffffff" stroke-width="3.5" paint-order="stroke" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">MIP (140, 100) ★</text>

    <!-- Constraint labels -->
    <text x="${sx(175).toFixed(1)}" y="${sy(330).toFixed(1)}" fill="#ea580c" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-size="8.5" font-weight="600" font-family="JetBrains Mono, monospace">M1: qA + 0.8qB ≤ 400</text>
    <text x="${sx(48).toFixed(1)}" y="${sy(308).toFixed(1)}" fill="#7e22ce" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-size="8.5" font-weight="600" font-family="JetBrains Mono, monospace">M2: 0.5qA + 1.2qB ≤ 400</text>

    <!-- Axes border & titles -->
    <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#334155" stroke-width="1.2" />
    <line x1="${pad.l}" y1="${H - pad.b}" x2="${pad.l + iw}" y2="${H - pad.b}" stroke="#334155" stroke-width="1.2" />
    <text x="${(pad.l + iw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#334155" font-size="10" font-weight="600" font-family="Inter, sans-serif">Product A Quantity (q_A)</text>
    <text x="15" y="${(pad.t + ih / 2).toFixed(1)}" text-anchor="middle" fill="#334155" font-size="10" font-weight="600" font-family="Inter, sans-serif" transform="rotate(-90 15 ${(pad.t + ih / 2).toFixed(1)})">Product B Quantity (q_B)</text>

    <!-- Right-side Legend Card -->
    <rect x="${pad.l + iw + 16}" y="${pad.t}" width="192" height="200" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
    <text x="${pad.l + iw + 28}" y="${pad.t + 20}" fill="#0f172a" font-size="9.5" font-weight="700" font-family="Inter, sans-serif">GEOMETRY TAKEAWAY (q_C = 0)</text>

    <circle cx="${pad.l + iw + 32}" cy="${pad.t + 40}" r="4.5" fill="#e11d48" />
    <text x="${pad.l + iw + 43}" y="${pad.t + 43}" fill="#1e293b" font-size="8.5" font-weight="600" font-family="Inter, sans-serif">LP: Linear objective pushes</text>
    <text x="${pad.l + iw + 43}" y="${pad.t + 54}" fill="#64748b" font-size="8" font-family="Inter, sans-serif">straight to an extreme vertex.</text>

    <circle cx="${pad.l + iw + 32}" cy="${pad.t + 76}" r="4.5" fill="#d97706" />
    <text x="${pad.l + iw + 43}" y="${pad.t + 79}" fill="#1e293b" font-size="8.5" font-weight="600" font-family="Inter, sans-serif">QP: Elliptical contours peak</text>
    <text x="${pad.l + iw + 43}" y="${pad.t + 90}" fill="#64748b" font-size="8" font-family="Inter, sans-serif">strictly inside the polytope.</text>

    <circle cx="${pad.l + iw + 32}" cy="${pad.t + 112}" r="4.5" fill="#0284c7" />
    <text x="${pad.l + iw + 43}" y="${pad.t + 115}" fill="#1e293b" font-size="8.5" font-weight="600" font-family="Inter, sans-serif">NLP: h^(3/2) wear pulls back</text>
    <text x="${pad.l + iw + 43}" y="${pad.t + 126}" fill="#64748b" font-size="8" font-family="Inter, sans-serif">away from M1 &amp; M2 walls.</text>

    <circle cx="${pad.l + iw + 32}" cy="${pad.t + 148}" r="4.5" fill="#059669" />
    <text x="${pad.l + iw + 43}" y="${pad.t + 151}" fill="#1e293b" font-size="8.5" font-weight="600" font-family="Inter, sans-serif">MIP: Snaps to integer batch</text>
    <text x="${pad.l + iw + 43}" y="${pad.t + 162}" fill="#64748b" font-size="8" font-family="Inter, sans-serif">lattice (green dots) on q_C=0.</text>

    <line x1="${pad.l + iw + 26}" y1="${pad.t + 178}" x2="${pad.l + iw + 46}" y2="${pad.t + 178}" stroke="#e11d48" stroke-dasharray="4 2" stroke-width="1.3" />
    <text x="${pad.l + iw + 52}" y="${pad.t + 181}" fill="#64748b" font-size="8" font-family="Inter, sans-serif">LP iso-profit / QP ellipses</text>
  </svg>`;
}

// ---------- FIGURE 3: Convex Wear h^(3/2), Kelley Outer-Approximation Cuts & SOCP ----------
function svgWearAndKelley() {
  const W = 680;
  const H = 200;
  const pad = { l: 54, r: 22, t: 16, b: 34 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const Hmax = 400;
  const yMax = 6500;
  const sx = (h) => pad.l + (h / Hmax) * iw;
  const sy = (v) => pad.t + ((yMax - v) / yMax) * ih;

  const wearPts = Array.from({ length: 65 }, (_, i) => {
    const h = (i / 64) * Hmax;
    return `${i === 0 ? 'M' : 'L'} ${sx(h).toFixed(1)} ${sy(wearM1(h)).toFixed(1)}`;
  }).join(' ');

  const linPath = `M ${sx(0).toFixed(1)} ${sy(0).toFixed(1)} L ${sx(400).toFixed(1)} ${sy(8 * 400).toFixed(1)}`;

  // Kelley tangent cuts at h = 100, 220 (MIP opt), 340
  const cutH = [100, 220, 340];
  const cutsSvg = cutH
    .map((hh) => {
      const g = wearM1(hh);
      const dg = dWearM1(hh);
      // clip in h (not in z) so each drawn segment stays on the tangent line
      const h1 = Math.max(0, hh - 135, hh - g / dg);
      const h2 = Math.min(400, hh + 125, hh + (yMax - g) / dg);
      const y1 = Math.max(0, g + dg * (h1 - hh));
      const y2 = Math.min(yMax, g + dg * (h2 - hh));
      const isOpt = hh === 220;
      return `
      <line x1="${sx(h1).toFixed(1)}" y1="${sy(y1).toFixed(1)}" x2="${sx(h2).toFixed(1)}" y2="${sy(y2).toFixed(1)}"
            stroke="${isOpt ? '#059669' : '#10b981'}" stroke-width="${isOpt ? '1.7' : '1.1'}" stroke-opacity="${isOpt ? '0.95' : '0.55'}" />
      <circle cx="${sx(hh).toFixed(1)}" cy="${sy(g).toFixed(1)}" r="${isOpt ? '4' : '2.8'}" fill="${isOpt ? '#059669' : '#10b981'}" stroke="#fff" stroke-width="1" />`;
    })
    .join('');

  // Shaded epigraph z >= g(h)
  const epiPath =
    wearPts +
    ` L ${sx(400).toFixed(1)} ${sy(yMax).toFixed(1)} L ${sx(0).toFixed(1)} ${sy(yMax).toFixed(1)} Z`;

  return `
  <svg viewBox="0 0 ${W} ${H}" class="fig-svg" xmlns="http://www.w3.org/2000/svg">
    ${[0, 1500, 3000, 4500, 6000]
      .map(
        (v) => `
      <line x1="${pad.l}" y1="${sy(v).toFixed(1)}" x2="${W - pad.r}" y2="${sy(v).toFixed(1)}" stroke="#f1f5f9" />
      <text x="${pad.l - 7}" y="${(sy(v) + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">€${v.toLocaleString('en-US')}</text>`
      )
      .join('')}

    <!-- Epigraph shaded region z >= h^(3/2) -->
    <path d="${epiPath}" fill="#fff7ed" opacity="0.85" />
    <text x="${sx(132).toFixed(1)}" y="${sy(5000).toFixed(1)}" fill="#c2410c" font-size="9" font-weight="600" font-family="Inter, sans-serif">Convex Epigraph: z ≥ g(h) = α·h^(3/2)  (Exact Rotated SOCP Cones)</text>

    <!-- Nominal regime H_nom = 120 -->
    <line x1="${sx(120).toFixed(1)}" y1="${pad.t}" x2="${sx(120).toFixed(1)}" y2="${H - pad.b}" stroke="#0284c7" stroke-dasharray="4 3" stroke-width="1.1" />
    <text x="${(sx(120) + 5).toFixed(1)}" y="${(pad.t + 10).toFixed(1)}" fill="#0369a1" font-size="8.5" font-weight="600" font-family="JetBrains Mono, monospace">H̄ = 120h (linear = true)</text>

    <!-- Linear approximation -->
    <path d="${linPath}" fill="none" stroke="#64748b" stroke-width="1.4" stroke-dasharray="5 3" />
    <text x="${sx(388).toFixed(1)}" y="${(sy(8 * 388) + 15).toFixed(1)}" text-anchor="end" fill="#475569" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-size="8.5" font-family="JetBrains Mono, monospace">LP/QP Linear: κ·h = 8h</text>

    <!-- Kelley cuts -->
    ${cutsSvg}

    <!-- True convex wear curve -->
    <path d="${wearPts}" fill="none" stroke="#ea580c" stroke-width="2.4" />
    <text x="${sx(378).toFixed(1)}" y="${(sy(wearM1(378)) - 12).toFixed(1)}" text-anchor="end" fill="#c2410c" stroke="#fff7ed" stroke-width="3" paint-order="stroke" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">True Wear: g(h) = 8·h^(3/2)/√120</text>

    <!-- LP Wear Error Bracket at h=400 -->
    <line x1="${sx(396).toFixed(1)}" y1="${sy(3200).toFixed(1)}" x2="${sx(396).toFixed(1)}" y2="${sy(wearM1(400)).toFixed(1)}" stroke="#e11d48" stroke-width="2" />
    <text x="${(sx(390)).toFixed(1)}" y="${((sy(3200) + sy(wearM1(400))) / 2 + 12).toFixed(1)}" text-anchor="end" fill="#be123c" stroke="#ffffff" stroke-width="3.5" paint-order="stroke" font-size="8.5" font-weight="700" font-family="JetBrains Mono, monospace">LP underestimates by €2,642!</text>

    <!-- MIP point annotation -->
    <text x="${(sx(220) - 8).toFixed(1)}" y="${(sy(wearM1(220)) - 10).toFixed(1)}" text-anchor="end" fill="#047857" stroke="#fff7ed" stroke-width="3" paint-order="stroke" font-size="8.5" font-weight="700" font-family="JetBrains Mono, monospace">MIP: h=220h (€2,383) · Active Kelley Tangent</text>

    <!-- Axes -->
    <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#334155" stroke-width="1.2" />
    <line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#334155" stroke-width="1.2" />
    ${[0, 100, 200, 300, 400]
      .map(
        (h) => `<text x="${sx(h).toFixed(1)}" y="${H - pad.b + 14}" text-anchor="middle" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">${h}h</text>`
      )
      .join('')}
    <text x="${(pad.l + iw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#334155" font-size="9.5" font-weight="600" font-family="Inter, sans-serif">Machine M1 Hours (h_M1) · Green lines = Kelley Outer-Approximation Tangent Cuts</text>
  </svg>`;
}

// ---------- FIGURE 5: Secant chords of the concave revenue of A, exact at lot multiples ----------
function svgChords() {
  const W = 680;
  const H = 210;
  const pad = { l: 58, r: 24, t: 16, b: 34 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const q0 = 100, q1 = 200, yLo = 5600, yHi = 8300;
  const Rf = (q) => (80 - 0.2 * q) * q; // revenue minus variable cost of product A
  const sx = (q) => pad.l + ((q - q0) / (q1 - q0)) * iw;
  const sy = (v) => pad.t + ((yHi - v) / (yHi - yLo)) * ih;
  const curve = Array.from({ length: 81 }, (_, i) => {
    const q = q0 + (i / 80) * (q1 - q0);
    return `${i === 0 ? 'M' : 'L'} ${sx(q).toFixed(1)} ${sy(Rf(q)).toFixed(1)}`;
  }).join(' ');
  const knots = [100, 120, 140, 160, 180, 200];
  const chords = knots.slice(0, -1).map((qa) => {
    const qb = qa + 20;
    const slope = (Rf(qb) - Rf(qa)) / 20;
    const line = (q) => Rf(qa) + slope * (q - qa);
    return `<line x1="${sx(q0).toFixed(1)}" y1="${sy(line(q0)).toFixed(1)}" x2="${sx(q1).toFixed(1)}" y2="${sy(line(q1)).toFixed(1)}"
            stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="4 3" />`;
  }).join('');
  const envelope = knots.map((q, i) => `${i === 0 ? 'M' : 'L'} ${sx(q).toFixed(1)} ${sy(Rf(q)).toFixed(1)}`).join(' ');
  const dots = knots.map((q) => `<circle cx="${sx(q).toFixed(1)}" cy="${sy(Rf(q)).toFixed(1)}" r="3.6" fill="#059669" stroke="#fff" stroke-width="1" />`).join('');
  return `
  <svg viewBox="0 0 ${W} ${H}" class="fig-svg" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="chordClip"><rect x="${pad.l}" y="${pad.t}" width="${iw}" height="${ih}" /></clipPath></defs>
    ${[6000, 6500, 7000, 7500, 8000].map((v) => `
      <line x1="${pad.l}" y1="${sy(v).toFixed(1)}" x2="${W - pad.r}" y2="${sy(v).toFixed(1)}" stroke="#f1f5f9" />
      <text x="${pad.l - 7}" y="${(sy(v) + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">€${v.toLocaleString('en-US')}</text>`).join('')}
    <g clip-path="url(#chordClip)">${chords}</g>
    <path d="${curve}" fill="none" stroke="#ea580c" stroke-width="2.2" />
    <path d="${envelope}" fill="none" stroke="#059669" stroke-width="1.6" />
    ${dots}
    <line x1="${sx(150).toFixed(1)}" y1="${sy(7500).toFixed(1)}" x2="${sx(150).toFixed(1)}" y2="${sy(7480).toFixed(1)}" stroke="#e11d48" stroke-width="2" />
    <text x="${(sx(150) + 6).toFixed(1)}" y="${(sy(7490) + 14).toFixed(1)}" fill="#be123c" font-size="8.5" font-weight="700" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="JetBrains Mono, monospace">q=150: envelope 7,480 &lt; R=7,500 (never chosen: not a lot multiple)</text>
    <text x="${sx(104).toFixed(1)}" y="${(pad.t + 12).toFixed(1)}" fill="#c2410c" font-size="9" font-weight="700" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="JetBrains Mono, monospace">R_A(q) = (80 − 0.2q)q</text>
    <text x="${sx(104).toFixed(1)}" y="${(pad.t + 24).toFixed(1)}" fill="#047857" font-size="9" font-weight="700" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="JetBrains Mono, monospace">min of chords = interpolation (exact at green lots)</text>
    <text x="${sx(104).toFixed(1)}" y="${(pad.t + 36).toFixed(1)}" fill="#64748b" font-size="9" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="JetBrains Mono, monospace">dashed: chord lines extended (above R outside their lot interval)</text>
    <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="#334155" stroke-width="1.2" />
    <line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#334155" stroke-width="1.2" />
    ${knots.map((q) => `<text x="${sx(q).toFixed(1)}" y="${H - pad.b + 14}" text-anchor="middle" fill="#64748b" font-size="9" font-family="JetBrains Mono, monospace">${q}</text>`).join('')}
    <text x="${(pad.l + iw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#334155" font-size="9.5" font-weight="600" font-family="Inter, sans-serif">Quantity of A (q_A), lots of L_A = 20 units</text>
  </svg>`;
}

// ---------- FIGURE 4: Branch-and-Bound Tree for MIP ----------
function svgBranchAndBound() {
  return `
  <svg viewBox="0 0 680 235" class="fig-svg" xmlns="http://www.w3.org/2000/svg">
    <!-- Edges -->
    <line x1="340" y1="54" x2="180" y2="108" stroke="#059669" stroke-width="1.8" />
    <line x1="340" y1="54" x2="500" y2="108" stroke="#e11d48" stroke-width="1.8" />
    <line x1="180" y1="158" x2="95" y2="195" stroke="#059669" stroke-width="1.6" />
    <line x1="180" y1="158" x2="265" y2="195" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 2" />

    <!-- Branch edge labels -->
    <rect x="210" y="68" width="62" height="17" rx="4" fill="#ecfdf5" stroke="#6ee7b7" />
    <text x="241" y="80" text-anchor="middle" fill="#047857" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">y_C = 0</text>

    <rect x="408" y="68" width="62" height="17" rx="4" fill="#fff1f2" stroke="#fda4af" />
    <text x="439" y="80" text-anchor="middle" fill="#be123c" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">y_C = 1</text>

    <text x="132" y="176" text-anchor="end" fill="#047857" font-size="8.5" font-weight="700" font-family="JetBrains Mono, monospace">n_A=7, n_B=4</text>
    <text x="228" y="176" fill="#64748b" font-size="8.5" font-family="JetBrains Mono, monospace">y_B=0 (A only)</text>

    <!-- Root Node -->
    <rect x="218" y="8" width="244" height="48" rx="8" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.6" />
    <text x="340" y="24" text-anchor="middle" fill="#0369a1" font-size="9.5" font-weight="700" font-family="Inter, sans-serif">ROOT SOCP RELAXATION (y, n continuous)</text>
    <text x="340" y="38" text-anchor="middle" fill="#0f172a" font-size="9" font-family="JetBrains Mono, monospace">UB = €6,289  |  y = (0.41, 0.23, 0.00)</text>
    <text x="340" y="50" text-anchor="middle" fill="#64748b" font-size="8" font-family="Inter, sans-serif">y_A, y_B fractional · illustrative branch on y_C</text>

    <!-- Left Child: y_C = 0 -->
    <rect x="68" y="108" width="224" height="50" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.6" />
    <text x="180" y="124" text-anchor="middle" fill="#047857" font-size="9.5" font-weight="700" font-family="Inter, sans-serif">NODE 1: Drop Product C (y_C = 0)</text>
    <text x="180" y="138" text-anchor="middle" fill="#0f172a" font-size="9" font-family="JetBrains Mono, monospace">SOCP Relax UB = €6,289  (= root bound)</text>
    <text x="180" y="151" text-anchor="middle" fill="#475569" font-size="8" font-family="Inter, sans-serif">Branch on integer batch counts n_A, n_B &amp; y_B</text>

    <!-- Right Child: y_C = 1 (PRUNED!) -->
    <rect x="388" y="108" width="240" height="54" rx="8" fill="#fff1f2" stroke="#e11d48" stroke-width="1.6" stroke-dasharray="4 2" />
    <text x="508" y="124" text-anchor="middle" fill="#be123c" font-size="9.5" font-weight="700" font-family="Inter, sans-serif">NODE 2: Launch Product C (y_C = 1)</text>
    <text x="508" y="138" text-anchor="middle" fill="#0f172a" font-size="9" font-family="JetBrains Mono, monospace">SOCP Relax UB = €3,855  &lt;  Incumbent €4,006</text>
    <rect x="442" y="144" width="132" height="14" rx="3" fill="#e11d48" />
    <text x="508" y="154" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="700" font-family="JetBrains Mono, monospace">PRUNED BY BOUND (FATHOMED)</text>

    <!-- Optimal Leaf -->
    <rect x="12" y="192" width="182" height="38" rx="7" fill="#059669" />
    <text x="103" y="207" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700" font-family="Inter, sans-serif">★ GLOBAL OPTIMUM (GAP = 0%)</text>
    <text x="103" y="221" text-anchor="middle" fill="#d1fae5" font-size="8.5" font-family="JetBrains Mono, monospace">q=(140, 100, 0) → €4,006.17</text>

    <!-- Pruned Sibling -->
    <rect x="208" y="192" width="154" height="38" rx="7" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="3 2" />
    <text x="285" y="207" text-anchor="middle" fill="#475569" font-size="8.5" font-weight="700" font-family="Inter, sans-serif">FATHOMED (€3,549 &lt; €4,006)</text>
    <text x="285" y="221" text-anchor="middle" fill="#64748b" font-size="8" font-family="JetBrains Mono, monospace">y_B = 0 subtree: q=(160, 0, 0)</text>
  </svg>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>From Linear to Mixed-Integer Optimization — Mathematical & Algorithmic Guide</title>
  <style>
    ${katexCss}

    @page {
      size: A4;
      margin: 13mm 15mm 14mm 15mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      color: #0f172a;
      font-family: 'Segoe UI', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 9.2pt;
      line-height: 1.46;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .nowrap { white-space: nowrap; }
    .remember {
      margin: 8px 0 6px 0;
      padding: 6px 10px;
      border-left: 3px solid #0284c7;
      background: #f0f9ff;
      font-size: 8.8pt;
      break-inside: avoid;
    }
    .remember b { color: #0369a1; }
    .intuition { color: #334155; font-style: italic; }
    .thm {
      margin: 9px 0 4px 0;
      padding: 7px 11px;
      border: 1px solid #cbd5e1;
      border-left: 3px solid #475569;
      border-radius: 6px;
      background: #f8fafc;
      break-inside: avoid;
    }
    .thm-title { font-weight: 700; color: #0f172a; margin-bottom: 2px; }
    .proof {
      margin: 3px 0 9px 0;
      padding: 2px 0 2px 11px;
      border-left: 2px solid #e2e8f0;
      font-size: 9pt;
    }
    .proof-title { font-weight: 700; font-style: italic; color: #334155; }
    .proof .qed { float: right; color: #64748b; }
    .why {
      margin: 8px 0 6px 0;
      padding: 6px 10px;
      border-left: 3px solid #059669;
      background: #ecfdf5;
      font-size: 8.8pt;
      break-inside: avoid;
    }
    .why b { color: #047857; }
    h3, h4 { break-after: avoid; page-break-after: avoid; }

    /* Cover Banner */
    .cover-header {
      background: linear-gradient(135deg, #0b1324 0%, #0f1f3d 55%, #0c2e38 100%);
      color: #f8fafc;
      border-radius: 10px;
      padding: 20px 24px 18px 24px;
      margin-bottom: 16px;
      border-left: 5px solid #10b981;
    }
    .cover-kicker {
      font-family: 'Consolas', 'JetBrains Mono', monospace;
      font-size: 8pt;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #38bdf8;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .cover-title {
      font-size: 19pt;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin: 0 0 6px 0;
      line-height: 1.18;
    }
    .cover-subtitle {
      font-size: 10pt;
      color: #cbd5e1;
      margin: 0 0 12px 0;
    }
    .cover-pills {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .pill {
      font-family: 'Consolas', monospace;
      font-size: 7.8pt;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #e2e8f0;
    }

    h2 {
      font-size: 12.6pt;
      font-weight: 800;
      color: #0f172a;
      margin: 20px 0 6px 0;
      padding-bottom: 4px;
      border-bottom: 2px solid #0284c7;
      display: flex;
      align-items: baseline;
      gap: 8px;
      break-after: avoid;
    }
    .sec-num {
      font-family: 'Consolas', monospace;
      font-size: 10.5pt;
      color: #0284c7;
    }

    h3 {
      font-size: 10.5pt;
      font-weight: 700;
      color: #1e293b;
      margin: 11px 0 4px 0;
      break-after: avoid;
    }

    p {
      margin: 0 0 7px 0;
      text-align: justify;
    }

    ul, ol {
      margin: 4px 0 8px 0;
      padding-left: 18px;
    }
    li {
      margin-bottom: 3.5px;
    }

    .eq-block {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 3.5px solid #0284c7;
      border-radius: 6px;
      padding: 8px 12px;
      margin: 8px 0 10px 0;
      overflow-x: hidden;
      break-inside: avoid;
    }

    .callout {
      border-radius: 7px;
      padding: 9px 12px;
      margin: 9px 0;
      font-size: 9pt;
      break-inside: avoid;
    }
    .callout-title {
      font-weight: 700;
      margin-bottom: 3px;
      font-size: 9.2pt;
    }
    .callout-rose {
      background: #fff1f2;
      border: 1px solid #fecdd3;
      border-left: 4px solid #e11d48;
    }
    .callout-rose .callout-title { color: #be123c; }

    .callout-emerald {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-left: 4px solid #059669;
    }
    .callout-emerald .callout-title { color: #047857; }

    .callout-sky {
      background: #f0f9ff;
      border: 1px solid #bae6fd;
      border-left: 4px solid #0284c7;
    }
    .callout-sky .callout-title { color: #0369a1; }

    .callout-amber {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-left: 4px solid #d97706;
    }
    .callout-amber .callout-title { color: #b45309; }

    /* Algorithm Pseudocode Box */
    .algo-box {
      background: #0f172a;
      color: #e2e8f0;
      border-radius: 7px;
      padding: 10px 13px;
      margin: 9px 0;
      font-family: 'Consolas', 'JetBrains Mono', monospace;
      font-size: 8.2pt;
      line-height: 1.48;
      break-inside: avoid;
    }
    .algo-header {
      color: #38bdf8;
      font-weight: 700;
      border-bottom: 1px solid #334155;
      padding-bottom: 4px;
      margin-bottom: 6px;
      font-size: 8.6pt;
      letter-spacing: 0.03em;
    }
    .kw { color: #34d399; font-weight: 700; }
    .cm { color: #94a3b8; font-style: italic; }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 11px 0;
      font-size: 8.5pt;
      break-inside: avoid;
    }
    th {
      background: #0f172a;
      color: #f8fafc;
      font-weight: 700;
      text-align: left;
      padding: 6px 8px;
      border: 1px solid #1e293b;
    }
    td {
      padding: 5.5px 8px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }
    tr:nth-child(even) td {
      background: #f8fafc;
    }
    .num {
      font-family: 'Consolas', monospace;
      text-align: right;
      white-space: nowrap;
    }
    .neg { color: #be123c; font-weight: 700; }
    .pos { color: #047857; font-weight: 700; }

    /* Figures */
    .figure {
      margin: 10px 0 12px 0;
      padding: 9px 10px 7px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      background: #ffffff;
      break-inside: avoid;
    }
    .fig-svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .fig-caption {
      margin-top: 6px;
      font-size: 8.2pt;
      color: #475569;
      line-height: 1.38;
    }
    .fig-caption strong {
      color: #0f172a;
    }

    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      break-inside: avoid;
    }

    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .footer-note {
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      font-size: 8pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }

    .katex { font-size: 1.02em; }
    .eq-block .katex-display { margin: 0.25em 0; }
  </style>
</head>
<body>

  <!-- COVER BANNER -->
  <div class="cover-header">
    <div class="cover-kicker">OPTIFORGE · MATHEMATICAL &amp; ALGORITHMIC COMPANION GUIDE</div>
    <h1 class="cover-title">From Linear to Mixed-Integer Optimization</h1>
    <p class="cover-subtitle">
      Mathematical Foundations, Convexity, Conic Reformulation, and Solver Algorithms — Illustrated on One Production Planning Problem Across Four Models (LP → QP → SOCP → MISOCP)
    </p>
    <div class="cover-pills">
      <span class="pill">Simplex &amp; Polytopes</span>
      <span class="pill">KKT &amp; Concave QP</span>
      <span class="pill">Rotated SOCP &amp; Interior-Point Barrier</span>
      <span class="pill">Kelley Outer Approximation</span>
      <span class="pill">Branch-and-Bound (MISOCP)</span>
    </div>
  </div>

  <!-- SECTION 1 -->
  <h2><span class="sec-num">01</span> The Production Problem &amp; The &ldquo;Reality&rdquo; Benchmark</h2>
  <p>
    A factory manufactures three products ${I('j \\in P = \\{A, B, C\\}')} using two shared machines ${I('m \\in M = \\{M_1, M_2\\}')}.
    We decide production quantities ${I('q = (q_A, q_B, q_C) \\ge 0')} subject to demand caps ${I('q_j \\le D_j')} and machine hour capacities
    ${I('h_m(q) = \\sum_{j \\in P} t_{jm} q_j \\le H_m')}.
    To judge every mathematical model fairly, every proposed plan ${I('q')} is evaluated by the exact same simulator,
    <strong>${I('\\text{RealProfit}(q)')}</strong>, which captures all physical and economic frictions of the factory:
  </p>
  <ul>
    <li><strong>Discrete whole-batch sales:</strong> Only full lots of size ${I('L_j')} can be shipped, so sold volume is ${I('Q_j = L_j \\lfloor q_j / L_j \\rfloor')}.</li>
    <li><strong>Elastic market pricing:</strong> Selling more lowers the market clearing price linearly, ${I('p_j(Q_j) = a_j - b_j Q_j')}.</li>
    <li><strong>Convex machine wear &amp; energy cost:</strong> Operating cost grows super-linearly with the load: it is below the linear cost ${I('\\kappa_m h_m')} under the nominal regime ${I('\\bar{H}_m')} and above it beyond,
      ${I('g_m(h_m) = \\kappa_m\\, h_m^{3/2} / \\sqrt{\\bar{H}_m}')} (equaling ${I('\\kappa_m\\,h_m')} at ${I('h_m = \\bar{H}_m')}).</li>
    <li><strong>Fixed launch cost:</strong> Activating line ${I('j')} incurs a fixed tooling/setup cost ${I('F_j')} whenever ${I('Q_j > 0')}.</li>
  </ul>

  ${D('\\text{RealProfit}(q) \\;=\\; \\sum_{j \\in P} \\big(a_j - b_j Q_j - c_j\\big)\\, Q_j \\;-\\; \\sum_{m \\in M} \\frac{\\kappa_m}{\\sqrt{\\bar{H}_m}}\\, h_m(Q)^{3/2} \\;-\\; \\sum_{j \\in P} F_j\\, \\mathbb{1}[Q_j > 0]')}

  <table>
    <thead>
      <tr>
        <th>Product ${I('j')}</th>
        <th class="num">Catalog ${I('a_j')}</th>
        <th class="num">Slope ${I('b_j')}</th>
        <th class="num">Var. Cost ${I('c_j')}</th>
        <th class="num">Demand ${I('D_j')}</th>
        <th class="num">${I('t_{j,M_1}')}</th>
        <th class="num">${I('t_{j,M_2}')}</th>
        <th class="num">Launch ${I('F_j')}</th>
        <th class="num">Lot ${I('L_j')}</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>A</strong> (Precision Core)</td><td class="num">€120</td><td class="num">0.20</td><td class="num">€40</td><td class="num">300 u</td><td class="num">1.0 h/u</td><td class="num">0.5 h/u</td><td class="num">€2,000</td><td class="num">20 u</td></tr>
      <tr><td><strong>B</strong> (Flux Module)</td><td class="num">€100</td><td class="num">0.15</td><td class="num">€35</td><td class="num">400 u</td><td class="num">0.8 h/u</td><td class="num">1.2 h/u</td><td class="num">€1,500</td><td class="num">25 u</td></tr>
      <tr><td><strong>C</strong> (Heavy Valve)</td><td class="num">€90</td><td class="num">0.30</td><td class="num">€45</td><td class="num">200 u</td><td class="num">1.5 h/u</td><td class="num">0.7 h/u</td><td class="num">€2,500</td><td class="num">10 u</td></tr>
    </tbody>
  </table>
  <p style="font-size:8.4pt; color:#475569; margin-top:-6px;">
    Machine parameters: ${I('H_{M_1} = H_{M_2} = 400\\text{ h}')}, ${I('\\bar{H}_{M_1} = \\bar{H}_{M_2} = 120\\text{ h}')},
    ${I('\\kappa_{M_1} = 8\\text{ €/h}')}, ${I('\\kappa_{M_2} = 10\\text{ €/h}')}.
  </p>

  <p>
    <strong>Symbols at a glance.</strong> ${I('q_j')}: units we <em>plan</em> to make (the decision);
    ${I('Q_j')}: units actually <em>sold</em> (whole lots only); ${I('h_m')}: hours used on machine ${I('m')}, with capacity ${I('H_m')} and nominal (comfortable) load ${I('\\bar{H}_m')};
    ${I('a_j')}: catalog price at low volume; ${I('b_j')}: price drop per extra unit sold; ${I('c_j')}: variable cost per unit;
    ${I('t_{jm}')}: hours of machine ${I('m')} per unit of ${I('j')}; ${I('\\kappa_m')}: hourly machine cost at nominal load;
    ${I('F_j')}: fixed launch cost; ${I('L_j')}: lot size; ${I('\\mathbb{1}[\\cdot]')} equals 1 if the condition is true and 0 otherwise.
  </p>

  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — Evaluating One Plan with the Simulator</div>
    Take the plan ${I('q = (140,\\, 100,\\, 0)')}. Both quantities are whole lots (7 lots of 20, 4 lots of 25), so ${I('Q = q')}.
    Prices: ${I('p_A = 120 - 0.2 \\cdot 140 = 92')}, ${I('p_B = 100 - 0.15 \\cdot 100 = 85')}.
    Net revenue: ${I('(92-40)\\cdot 140 = 7{,}280')} and ${I('(85-35)\\cdot 100 = 5{,}000')}.
    Hours: ${I('h_{M_1} = 140 + 0.8 \\cdot 100 = 220')}, ${I('h_{M_2} = 0.5 \\cdot 140 + 1.2 \\cdot 100 = 190')}.
    Machine cost: ${I('8 \\cdot 220^{3/2}/\\sqrt{120} \\approx 2{,}383.05')} and ${I('10 \\cdot 190^{3/2}/\\sqrt{120} \\approx 2{,}390.78')}.
    Launch: ${I('2{,}000 + 1{,}500 = 3{,}500')}.
    Real profit: ${I('7{,}280 + 5{,}000 - 2{,}383.05 - 2{,}390.78 - 3{,}500 \\approx 4{,}006.17')} €. This plan turns out to be the best possible one.
  </div>

  <p class="intuition">
    Each of the four models below is a simplified <em>map</em> of this simulator. The <strong>promised</strong> profit is the model&rsquo;s own objective at its optimum;
    the <strong>real</strong> profit is what the simulator pays for the same plan. The simpler the map, the larger the gap can be.
  </p>

  <div class="figure">
    ${svgPromisedVsReal()}
    <div class="fig-caption">
      <strong>Figure 1 — The Modeling Paradox (Promised vs. Real Profit):</strong> As model fidelity increases from LP to MIP, the <em>promised</em> objective drops from €25,925 to €4,006, yet the <em>realized</em> factory profit climbs from a €2,305 loss to a verified €4,006 global optimum.
    </div>
  </div>

  <h3>Mathematical Toolkit Used Throughout the Guide</h3>
  <p class="intuition">
    Every guarantee in this guide (&ldquo;this is the global optimum&rdquo;, &ldquo;this bound is valid&rdquo;, &ldquo;this reformulation is exact&rdquo;) rests on four definitions and three short lemmas.
    We state them once here, prove them, and reuse them in every section.
  </p>
  <div class="thm"><div class="thm-title">Definition 1 — Convex set, convex and concave function</div>
    A set ${I('S \\subseteq \\mathbb{R}^n')} is <em>convex</em> if ${I('x, y \\in S')} and ${I('\\theta \\in [0,1]')} imply ${I('\\theta x + (1-\\theta) y \\in S')}: the whole segment stays inside.
    A function ${I('g')} on a convex set is <em>convex</em> if ${I('g(\\theta x + (1-\\theta)y) \\le \\theta g(x) + (1-\\theta) g(y)')} (the chord lies above the graph), and <em>strictly convex</em> if the inequality is strict for ${I('x \\ne y')}, ${I('\\theta \\in (0,1)')}.
    ${I('f')} is (strictly) <em>concave</em> if ${I('-f')} is (strictly) convex.
  </div>
  <div class="thm"><div class="thm-title">Definition 2 — Polyhedron, polytope, vertex</div>
    A <em>polyhedron</em> is a set ${I('\\mathcal{P} = \\{x \\in \\mathbb{R}^n : a_i^\\top x \\le b_i,\\ i = 1, \\dots, p\\}')}, an intersection of finitely many half-spaces; it is convex.
    A bounded polyhedron is a <em>polytope</em>. A point ${I('v \\in \\mathcal{P}')} is a <em>vertex</em> if the constraints active at ${I('v')} (those with ${I('a_i^\\top v = b_i')}) contain ${I('n')} linearly independent vectors ${I('a_i')}.
    Equivalently, ${I('v')} is then the unique solution of those ${I('n')} equations.
  </div>
  <div class="thm"><div class="thm-title">Definition 3 — Optimization problem, optimal value</div>
    A problem ${I('(\\Pi): \\max\\{ f(x) : x \\in X \\}')} has <em>feasible set</em> ${I('X')} and <em>optimal value</em> ${I('\\text{OPT}(\\Pi) = \\sup_{x \\in X} f(x)')}.
    A <em>global</em> optimum ${I('x^*')} satisfies ${I('f(x^*) \\ge f(x)')} for all ${I('x \\in X')}; a <em>local</em> optimum only does so in a neighbourhood of ${I('x^*')}.
  </div>
  <div class="thm"><div class="thm-title">Definition 4 — Relaxation</div>
    ${I('(\\Pi\'): \\max\\{ f\'(x) : x \\in X\' \\}')} is a <em>relaxation</em> of ${I('(\\Pi)')} if ${I('X \\subseteq X\'')} and ${I('f\'(x) \\ge f(x)')} for every ${I('x \\in X')}.
    In words: the relaxation allows at least every plan of the original problem, and never values one of them lower.
  </div>
  <div class="thm"><div class="thm-title">Lemma 1 — A relaxation gives an upper bound</div>
    If ${I('(\\Pi\')')} is a relaxation of ${I('(\\Pi)')}, then ${I('\\text{OPT}(\\Pi\') \\ge \\text{OPT}(\\Pi)')}.
    Moreover, if an optimal solution ${I('x\'')} of ${I('(\\Pi\')')} lies in ${I('X')} and ${I('f(x\') = f\'(x\')')}, then ${I('x\'')} is optimal for ${I('(\\Pi)')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    For any ${I('x \\in X')}: ${I('x \\in X\'')}, so ${I('f(x) \\le f\'(x) \\le \\text{OPT}(\\Pi\')')}. Taking the supremum over ${I('x \\in X')} gives the first claim.
    For the second, ${I('f(x\') = f\'(x\') = \\text{OPT}(\\Pi\') \\ge \\text{OPT}(\\Pi) \\ge f(x\')')}, where the last inequality holds because ${I('x\' \\in X')}. All terms are therefore equal, so ${I('x\'')} attains ${I('\\text{OPT}(\\Pi)')}. <span class="qed">∎</span>
  </div>
  <div class="thm"><div class="thm-title">Lemma 2 — Tangent inequality</div>
    If ${I('g')} is convex and differentiable on an interval ${I('I')}, then for all ${I('x, y \\in I')}: ${I('g(y) \\ge g(x) + g\'(x)(y - x)')}. Every tangent line lies below the graph.
    If ${I('f')} is concave, the inequality is reversed: every tangent lies above the graph.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    For ${I('t \\in (0,1]')}, convexity applied to ${I('x + t(y-x) = (1-t)x + t y')} gives ${I('g(x + t(y-x)) \\le (1-t) g(x) + t g(y)')}.
    Subtract ${I('g(x)')} and divide by ${I('t > 0')}: ${I('\\frac{g(x + t(y-x)) - g(x)}{t} \\le g(y) - g(x)')}.
    As ${I('t \\to 0^+')}, the left side tends to the directional derivative ${I('g\'(x)(y-x)')}, which gives the claim. For concave ${I('f')}, apply this to ${I('g = -f')}. <span class="qed">∎</span>
  </div>
  <div class="thm"><div class="thm-title">Lemma 3 — Second-derivative test</div>
    Let ${I('g')} be continuous on an interval ${I('I')} and twice differentiable on its interior, with ${I('g\'\' \\ge 0')} there. Then ${I('g')} is convex on ${I('I')}. If ${I('g\'\' > 0')} on the interior, ${I('g')} is strictly convex.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    ${I('g\'\' \\ge 0')} means ${I('g\'')} is nondecreasing. Take ${I('x < y')} in ${I('I')}, ${I('\\theta \\in (0,1)')} and ${I('z = (1-\\theta) x + \\theta y')}, so that ${I('z - x = \\theta (y - x)')} and ${I('y - z = (1-\\theta)(y-x)')}.
    By the mean value theorem there are ${I('\\xi_1 \\in (x,z)')} and ${I('\\xi_2 \\in (z,y)')} with ${I('g(z) - g(x) = g\'(\\xi_1)(z-x)')} and ${I('g(y) - g(z) = g\'(\\xi_2)(y - z)')}.
    Since ${I('\\xi_1 < \\xi_2')}, we have ${I('g\'(\\xi_1) \\le g\'(\\xi_2)')}, hence ${I('\\frac{g(z)-g(x)}{\\theta} \\le \\frac{g(y)-g(z)}{1-\\theta}')}.
    Multiplying out gives ${I('(1-\\theta)(g(z) - g(x)) \\le \\theta (g(y) - g(z))')}, that is ${I('g(z) \\le (1-\\theta) g(x) + \\theta g(y)')}. With ${I('g\'\' > 0')} the derivative is strictly increasing and every inequality is strict. <span class="qed">∎</span>
  </div>
  <div class="why"><b>Why it matters for the factory:</b> Lemma 3 shows that the revenue ${I('R_j(q) = (a_j - c_j - b_j q) q')} is strictly concave (${I('R_j\'\' = -2 b_j < 0')}) and that the machine cost ${I('g_m(h) = \\alpha_m h^{3/2}')} is strictly convex (${I('g_m\'\' = \\tfrac34 \\alpha_m h^{-1/2} > 0')}).
    Lemma 2 makes every Kelley tangent a valid under-estimator, and Lemma 1 turns every relaxation into a certified bound. For example, the Stage-3 NLP value of €7,553.96 bounds the best real profit, €4,006.17, from above.</div>

  <div class="remember"><b>What to remember:</b> judge every model by the real profit of the plan it proposes, never by the profit it promises.</div>

  <!-- SECTION 2 -->
  <h2><span class="sec-num">02</span> Stage 1: Linear Programming (LP) &amp; The Simplex Algorithm</h2>
  <p>
    Our first approximation assumes constant catalog prices ${I('a_j')} and flat hourly machine costs ${I('\\kappa_m')}.
    Eliminating ${I('h_m = \\sum_j t_{jm} q_j')} yields a pure Linear Program over a compact convex polytope ${I('\\mathcal{P} \\subset \\mathbb{R}^3')}:
  </p>

  ${D('\\begin{aligned} \\max_{q \\in \\mathbb{R}^3}\\quad & \\sum_{j \\in P} \\underbrace{\\Big(a_j - c_j - \\sum_{m \\in M} \\kappa_m t_{jm}\\Big)}_{\\tilde{c}_j}\\, q_j \\\\ \\text{s.t.}\\quad & \\sum_{j \\in P} t_{jm}\\, q_j \\le H_m \\quad (\\forall m \\in M), \\qquad 0 \\le q_j \\le D_j \\quad (\\forall j \\in P). \\end{aligned}')}

  <p>
    Numerically, the net linear margins are ${I('\\tilde{c}_A = 67.0\\text{ €/u}')}, ${I('\\tilde{c}_B = 46.6\\text{ €/u}')}, and ${I('\\tilde{c}_C = 26.0\\text{ €/u}')}.
  </p>

  <p class="intuition">
    Intuition: in the LP every unit has a fixed net margin ${I('\\tilde{c}_j')} (price minus variable cost minus machine cost), so the only question is how to spend the scarce machine hours.
  </p>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — Solving the LP by Hand</div>
    Machine ${I('M_1')} turns out to be the bottleneck. Margin per ${I('M_1')} hour: A ${I('67/1 = 67')}, B ${I('46.6/0.8 = 58.25')}, C ${I('26/1.5 \\approx 17.3')} €/h.
    So we make as much A as the market takes (${I('q_A = D_A = 300')}, using 300 h of ${I('M_1')}), then spend the remaining 100 h on B:
    ${I('q_B = 100/0.8 = 125')}. Machine ${I('M_2')} uses ${I('0.5 \\cdot 300 + 1.2 \\cdot 125 = 300 < 400')} h, so it is not binding.
    <br/>The <strong>shadow price</strong> (dual value) of ${I('M_1')} is ${I('\\lambda_1 = 58.25')} €/h: one extra hour would let us make 1.25 more units of B. For ${I('M_2')}, ${I('\\lambda_2 = 0')}.
    Reduced costs confirm optimality: A earns ${I('67 - 58.25 \\cdot 1 = 8.75 > 0')} per unit beyond the hours it uses, so it stays at its upper bound;
    C gives ${I('26 - 58.25 \\cdot 1.5 \\approx -61.4 < 0')}, so it stays at 0.
  </div>

  <h3>Why LP Always Picks a Corner: Fundamental Theorem of Linear Programming</h3>
  <p>
    Because the objective ${I('\\tilde{c}^\\top q')} is affine and ${I('\\mathcal{P}')} is a bounded convex polyhedron defined by ${I('8')} linear half-spaces,
    every point in ${I('\\mathcal{P}')} is a convex combination of its extreme points (vertices). By linearity, the maximum of ${I('\\tilde{c}^\\top q')}
    is <strong>guaranteed to be attained at a vertex</strong> where at least ${I('n=3')} linearly independent inequalities hold with equality.
  </p>

  <p class="intuition">
    Intuition: a linear objective is a constant &ldquo;tilt&rdquo;. Moving along any segment changes it at a constant rate, so either the move helps all the way to the boundary or it never helps.
    Sliding as far as possible therefore always lands on a corner.
  </p>
  <div class="thm"><div class="thm-title">Lemma 4 — A linear function is maximized at one of the points it averages</div>
    If ${I('x = \\sum_{i=1}^k \\theta_i v_i')} with ${I('\\theta_i \\ge 0')} and ${I('\\sum_i \\theta_i = 1')}, then ${I('c^\\top x \\le \\max_i c^\\top v_i')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    ${I('c^\\top x = \\sum_i \\theta_i\\, c^\\top v_i \\le \\sum_i \\theta_i \\max_\\ell c^\\top v_\\ell = \\max_\\ell c^\\top v_\\ell')}, because the weights are nonnegative and sum to 1. <span class="qed">∎</span>
  </div>
  <div class="thm"><div class="thm-title">Theorem 1 — Fundamental theorem of LP (vertex optimality)</div>
    Let ${I('\\mathcal{P} = \\{x : a_i^\\top x \\le b_i\\}')} be a nonempty polytope in ${I('\\mathbb{R}^n')}. Then ${I('\\max_{x \\in \\mathcal{P}} c^\\top x')} is attained at a vertex of ${I('\\mathcal{P}')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    A continuous function on a nonempty compact set attains its maximum, so an optimal set exists. Among all optimal points, pick ${I('x^*')} whose active set ${I('I(x^*) = \\{i : a_i^\\top x^* = b_i\\}')} has maximal rank ${I('r')}.
    Suppose ${I('r < n')}. Then there is a direction ${I('d \\ne 0')} with ${I('a_i^\\top d = 0')} for all ${I('i \\in I(x^*)')}.
    Inactive constraints have slack ${I('b_i - a_i^\\top x^* > 0')}, so ${I('x^* \\pm t d \\in \\mathcal{P}')} for small ${I('t > 0')}.
    Optimality of ${I('x^*')} in both directions gives ${I('c^\\top d \\le 0')} and ${I('-c^\\top d \\le 0')}, so ${I('c^\\top d = 0')}: the whole line ${I('x^* + t d')} has the same objective value.
    Because ${I('\\mathcal{P}')} is bounded, that line leaves ${I('\\mathcal{P}')}. Let ${I('t^* > 0')} be the largest step (in direction ${I('d')} or ${I('-d')}) that keeps ${I('x^* + t^* d')} feasible.
    At that step some previously inactive constraint ${I('k')} becomes active, with ${I('a_k^\\top d \\ne 0')}, so ${I('a_k')} is not a combination of the rows in ${I('I(x^*)')}, which are all orthogonal to ${I('d')}.
    The new point is still optimal and its active rank is ${I('r + 1')}, contradicting the maximality of ${I('r')}. Hence ${I('r = n')} and ${I('x^*')} is a vertex. <span class="qed">∎</span>
  </div>
  <p>
    <strong>Corollary (convex-combination view).</strong> Every point of a polytope is a convex combination of its vertices (Minkowski&rsquo;s theorem), so Lemma 4 gives the same conclusion: no point can beat the best vertex.
    Theorem 1 proves this directly, without Minkowski&rsquo;s theorem.
  </p>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — All 10 Vertices of the Factory Polytope</div>
    Enumerating all ${I('\\binom{8}{3} = 56')} triples of constraints, solving each ${I('3 \\times 3')} system and keeping the feasible solutions gives exactly 10 vertices.
    Their LP values ${I('\\tilde{c}^\\top q = 67 q_A + 46.6 q_B + 26 q_C')} are:
    ${I('(300, 125, 0)\\!: 25{,}925')} · ${I('(200, 250, 0)\\!: 25{,}050')} · ${I('(300, 0, 66.7)\\!: 21{,}833.3')} · ${I('(300, 0, 0)\\!: 20{,}100')} ·
    ${I('(0, 333.3, 0)\\!: 15{,}533.3')} · ${I('(0, 258.1, 129.0)\\!: 15{,}380.6')} · ${I('(100, 0, 200)\\!: 11{,}900')} · ${I('(0, 125, 200)\\!: 11{,}025')} ·
    ${I('(0, 0, 200)\\!: 5{,}200')} · ${I('(0,0,0)\\!: 0')}.
    By Theorem 1 the best of these, ${I('(300, 125, 0)')}, is the global LP optimum. This is exactly how the browser engine solves the LP.
  </div>

  <div class="algo-box">
    <div class="algo-header">ALGORITHM 1 — PRIMAL SIMPLEX METHOD (Dantzig, 1947)</div>
    1. Convert inequalities to standard form ${I('A x = b,\\; x \\ge 0')} by adding slack variables.<br/>
    2. Start at a feasible vertex (Basic Feasible Solution) with basis index set ${I('B')}, non-basis ${I('N')}, ${I('x_B = A_B^{-1} b \\ge 0')}.<br/>
    3. <span class="kw">REPEAT</span>:<br/>
    &nbsp;&nbsp;&nbsp;&nbsp;a. Compute simplex multipliers (dual prices) ${I('\\pi^\\top = c_B^\\top A_B^{-1}')} and reduced costs ${I('\\bar{c}_j = c_j - \\pi^\\top A_j')} for ${I('j \\in N')}.<br/>
    &nbsp;&nbsp;&nbsp;&nbsp;b. <span class="kw">IF</span> all ${I('\\bar{c}_j \\le 0')} <span class="kw">THEN RETURN</span> ${I('x^*')} (certified global optimum!).<br/>
    &nbsp;&nbsp;&nbsp;&nbsp;c. Pick entering variable ${I('e \\in N')} with ${I('\\bar{c}_e > 0')} <span class="cm">// edge direction that improves objective</span><br/>
    &nbsp;&nbsp;&nbsp;&nbsp;d. Compute step direction ${I('d = A_B^{-1} A_e')} and <strong>minimum ratio test</strong> ${I('\\theta^* = \\min_{i:\\, d_i > 0} (x_{B_i} / d_i)')}.<br/>
    &nbsp;&nbsp;&nbsp;&nbsp;e. Pivot leaving variable ${I('\\ell')} out of ${I('B')} and ${I('e')} into ${I('B')} <span class="cm">// move to adjacent vertex</span>
  </div>

  <h3>Why the Simplex Stopping Rule Proves Optimality, and LP Duality</h3>
  <p class="intuition">
    Intuition: the reduced cost ${I('\\bar{c}_j')} is the profit change per unit of a non-basic variable once the basic variables adjust to keep the equations satisfied.
    If no reduced cost is positive, no move from the current vertex can help. The dual multipliers ${I('\\pi')} are the prices of the resources that make this visible.
  </p>
  <div class="thm"><div class="thm-title">Theorem 2 — Reduced-cost optimality certificate</div>
    For ${I('\\max\\{c^\\top x : Ax = b,\\ x \\ge 0\\}')}, let ${I('B')} be a basis with ${I('x_B = A_B^{-1} b \\ge 0')}, ${I('x_N = 0')}, ${I('\\pi^\\top = c_B^\\top A_B^{-1}')} and ${I('\\bar{c}_N = c_N - A_N^\\top \\pi')}.
    If ${I('\\bar{c}_N \\le 0')}, then this basic solution is optimal.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    Any feasible ${I('x')} satisfies ${I('A_B x_B + A_N x_N = b')}, so ${I('x_B = A_B^{-1} b - A_B^{-1} A_N x_N')}. Substituting:
    ${I('c^\\top x = c_B^\\top A_B^{-1} b + (c_N^\\top - c_B^\\top A_B^{-1} A_N)\\, x_N = c_B^\\top A_B^{-1} b + \\bar{c}_N^\\top x_N')}.
    Since ${I('\\bar{c}_N \\le 0')} and ${I('x_N \\ge 0')}, we get ${I('c^\\top x \\le c_B^\\top A_B^{-1} b')}, which is the value of the basic solution. <span class="qed">∎</span>
  </div>
  <p>
    For the factory LP, ${I('\\max\\{\\tilde{c}^\\top q : T q \\le H,\\ q \\le D,\\ q \\ge 0\\}')}, attach prices ${I('\\lambda_m \\ge 0')} to machine hours and ${I('\\mu_j \\ge 0')} to market caps. The <strong>dual LP</strong> is
  </p>
  ${D('(\\mathrm{D}):\\quad \\min_{\\lambda, \\mu \\ge 0}\\; \\sum_m H_m \\lambda_m + \\sum_j D_j \\mu_j \\quad \\text{s.t.} \\quad \\sum_m t_{jm} \\lambda_m + \\mu_j \\ge \\tilde{c}_j \\quad (\\forall j).')}
  <p>
    Read it as: an outside buyer offers to rent all our hours and market rights. The prices must be at least as attractive as making each product (the constraint), and the buyer wants to pay as little as possible (the objective).
  </p>
  <div class="thm"><div class="thm-title">Theorem 3 — Weak and strong duality, complementary slackness</div>
    (i) <em>Weak duality:</em> for any primal-feasible ${I('q')} and dual-feasible ${I('(\\lambda, \\mu)')}: ${I('\\tilde{c}^\\top q \\le H^\\top \\lambda + D^\\top \\mu')}.
    (ii) <em>Strong duality:</em> if the primal has an optimum, so does the dual, and the two optimal values are equal. This holds for every LP, and the proof below is general.
    (iii) <em>Complementary slackness:</em> feasible ${I('q')} and ${I('(\\lambda,\\mu)')} are both optimal if and only if
    ${I('\\lambda_m (H_m - \\sum_j t_{jm} q_j) = 0')}, ${I('\\mu_j (D_j - q_j) = 0')} and ${I('q_j (\\sum_m t_{jm}\\lambda_m + \\mu_j - \\tilde{c}_j) = 0')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    (i) Using ${I('q \\ge 0')} and dual feasibility, then ${I('\\lambda, \\mu \\ge 0')} and primal feasibility:
    ${I('\\tilde{c}^\\top q \\le \\sum_j q_j \\big(\\sum_m t_{jm}\\lambda_m + \\mu_j\\big) = \\sum_m \\lambda_m \\sum_j t_{jm} q_j + \\sum_j \\mu_j q_j \\le \\sum_m \\lambda_m H_m + \\sum_j \\mu_j D_j')}.
    (ii) Write the LP in standard form with slack variables. Find a feasible basis (here the slack basis, since ${I('q = 0')} is feasible; in general via a phase-1 LP). Then run the simplex method with Bland&rsquo;s anti-cycling rule, which terminates (Bland, 1977) at a basis with ${I('\\bar{c}_N \\le 0')}.
    For slack columns, ${I('\\bar{c} \\le 0')} means ${I('\\pi \\ge 0')}; for structural columns it means ${I('A^\\top \\pi \\ge c')}. So ${I('\\pi')} is dual-feasible, and its value ${I('b^\\top \\pi = c_B^\\top A_B^{-1} b')} equals the primal value. By (i) both are optimal.
    (iii) The chain in (i) is an equality exactly when each of its two &ldquo;${I('\\le')}&rdquo; steps is tight, term by term since every product is nonnegative. Those are the three conditions.
    By (i) and (ii), equality holds if and only if both solutions are optimal. <span class="qed">∎</span>
  </div>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — The Dual Certificate of the Factory LP</div>
    Gurobi&rsquo;s duals are ${I('\\lambda_{M_1} = 58.25')}, ${I('\\lambda_{M_2} = 0')}, ${I('\\mu_A = 8.75')}, ${I('\\mu_B = \\mu_C = 0')}.
    Dual feasibility: A ${I('1 \\cdot 58.25 + 0.5 \\cdot 0 + 8.75 = 67 \\ge 67')} (tight), B ${I('0.8 \\cdot 58.25 = 46.6 \\ge 46.6')} (tight), C ${I('1.5 \\cdot 58.25 = 87.4 \\ge 26')} (slack, so ${I('q_C = 0')} by complementary slackness).
    Dual value: ${I('400 \\cdot 58.25 + 300 \\cdot 8.75 = 23{,}300 + 2{,}625 = 25{,}925')}, exactly the primal value. This proves optimality with no enumeration at all.
  </div>
  <div class="why"><b>Why it matters for the factory:</b> the LP values an hour of ${I('M_1')} at €58.25 and an extra unit of A&rsquo;s market at €8.75. Both prices are illusions, because they ignore the price drop and the convex wear. The certificate proves the LP solved <em>its</em> model perfectly. The loss comes from the model, not from the solver.</div>

  <p>
    <strong>Complexity &amp; Modern Solvers:</strong> Although worst-case Simplex can visit exponentially many vertices on pathological polytopes (Klee–Minty cube),
    in practice it typically needs ${I('O(m)')} pivots and it excels at warm-starting inside Branch-and-Bound. For massive sparse LPs, Gurobi also runs
    <strong>Dual Simplex</strong> and polynomial-time <strong>Interior-Point (Barrier)</strong> methods in parallel. In our 3-variable browser demo,
    exact enumeration of all ${I('\\binom{8}{3} = 56')} plane-triple intersections solves the LP in under 0.1 ms.
  </p>

  <div class="callout callout-rose">
    <div class="callout-title">Factory Outcome — The €28,230 Illusion Gap</div>
    Simplex marches directly to the extreme vertex ${I('q_{\\text{LP}} = (300,\\, 125,\\, 0)')}, hitting both ${I('q_A = D_A = 300')} and ${I('h_{M_1} = 400\\text{ h}')}.
    It promises <strong>€25,925</strong>, but flooding 300 units of A collapses A&rsquo;s real selling price from €120 down to €60 (price erosion on A and B: €20,344),
    while running M1 at 400 h and M2 at 300 h adds €4,386 of unmodeled ${I('h^{3/2}')} wear surcharge, plus €3,500 in launch costs.
    <strong>Real Profit: −€2,305 (net loss!).</strong>
  </div>

  <div class="remember"><b>What to remember:</b> a linear objective always ends on a corner of the feasible polytope. That is exactly why the LP saturates demand.</div>

  <!-- SECTION 3 -->
  <h2><span class="sec-num">03</span> Stage 2: Quadratic Programming (QP) &amp; KKT Optimality</h2>
  <p>
    Intuition: selling one more unit lowers the price of <em>every</em> unit sold, so past some volume extra sales destroy value. To capture this, we introduce price elasticity ${I('p_j(q_j) = a_j - b_j q_j')}. Revenue becomes quadratic:
    ${I('R_j(q_j) = (a_j - b_j q_j - c_j) q_j')}. Collecting terms into standard matrix form gives a <strong>Convex Quadratic Program</strong>:
  </p>

  ${D('\\max_{q \\in \\mathcal{P}} \\; f_{\\text{QP}}(q) = \\tilde{c}^\\top q - \\frac{1}{2} q^\\top Q\\, q, \\qquad Q = 2\\,\\mathrm{diag}(b_A, b_B, b_C) \\succ 0.')}

  <p>
    Because ${I('b_j > 0')}, the Hessian of ${I('f_{\\text{QP}}')} is ${I('-Q \\prec 0')} (strictly negative definite). Therefore ${I('f_{\\text{QP}}')} is
    <strong>strictly concave</strong> over the convex polytope ${I('\\mathcal{P}')}, which guarantees a <strong>unique global optimum</strong> — no local-optimum trap exists,
    and the solution can now lie strictly <em>inside</em> the polytope rather than at a corner!
  </p>

  <h3>Karush–Kuhn–Tucker (KKT) Conditions &amp; Closed-Form Dual Decomposition</h3>
  <p>
    Attach dual multipliers ${I('\\lambda_1, \\lambda_2 \\ge 0')} to the two machine capacity constraints ${I('h_m(q) \\le H_m')}.
    Because all constraints are linear, KKT conditions are necessary without any further constraint qualification, and because the objective is concave they are also sufficient: they are <strong>necessary and sufficient</strong> for global optimality:
  </p>

  ${D('\\begin{aligned} \\text{Stationarity: } & q_j^*(\\lambda_1, \\lambda_2) = \\operatorname{clip}_{[0, D_j]}\\!\\left(\\frac{a_j - c_j - (\\kappa_1 + \\lambda_1)t_{j1} - (\\kappa_2 + \\lambda_2)t_{j2}}{2 b_j}\\right) \\\\ \\text{Complementarity: } & \\lambda_m \\ge 0, \\quad h_m(q^*) \\le H_m, \\quad \\lambda_m\\big(h_m(q^*) - H_m\\big) = 0 \\quad (m \\in M). \\end{aligned}')}

  <p>
    Here ${I('\\lambda_m')} is the shadow price of machine ${I('m')}, in € per extra hour. <strong>Where the stationarity formula comes from:</strong>
    the marginal revenue of product ${I('j')} is ${I('\\frac{d}{dq_j}\\big[(a_j - b_j q_j - c_j) q_j\\big] = a_j - c_j - 2 b_j q_j')}. The factor 2 is the price drop applied to all units already sold.
    Each unit also costs ${I('(\\kappa_m + \\lambda_m)')} per machine hour it uses. Setting marginal revenue equal to marginal cost and solving for ${I('q_j')} gives the formula, clipped to ${I('[0, D_j]')}.
  </p>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — The QP Optimum in Closed Form</div>
    First try ${I('\\lambda = 0')}: ${I('q_A = (120 - 40 - 8 \\cdot 1 - 10 \\cdot 0.5)/(2 \\cdot 0.2) = 67/0.4 = 167.5')},
    ${I('q_B = 46.6/0.3 \\approx 155.3')}, ${I('q_C = 26/0.6 \\approx 43.3')}.
    Check the capacities: ${I('h_{M_1} \\approx 356.7')} h and ${I('h_{M_2} \\approx 300.4')} h, both below 400 h. All KKT conditions hold with ${I('\\lambda_1 = \\lambda_2 = 0')}, so this is the global optimum.
    At this volume A sells for ${I('120 - 0.2 \\cdot 167.5 = 86.5')} € instead of the 60 € the LP plan causes.
  </div>

  <div class="thm"><div class="thm-title">Theorem 4 — KKT conditions for a concave objective with linear constraints</div>
    Let ${I('f')} be concave and differentiable, and ${I('\\mathcal{P} = \\{x : a_i^\\top x \\le b_i,\\ i = 1..p\\}')}. A point ${I('x^* \\in \\mathcal{P}')} is a global maximizer of ${I('f')} over ${I('\\mathcal{P}')}
    <strong>if and only if</strong> there are multipliers ${I('\\lambda_i \\ge 0')} with ${I('\\nabla f(x^*) = \\sum_i \\lambda_i a_i')} and ${I('\\lambda_i (a_i^\\top x^* - b_i) = 0')} for all ${I('i')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    <em>Necessity.</em> Let ${I('I')} be the set of active constraints at ${I('x^*')}, and let ${I('d')} satisfy ${I('a_i^\\top d \\le 0')} for all ${I('i \\in I')}.
    Inactive constraints have positive slack, so ${I('x^* + t d \\in \\mathcal{P}')} for small ${I('t > 0')}. Optimality gives ${I('f(x^* + t d) \\le f(x^*)')}. Dividing by ${I('t')} and letting ${I('t \\to 0^+')} gives ${I('\\nabla f(x^*)^\\top d \\le 0')}.
    Hence the LP ${I('\\max\\{\\nabla f(x^*)^\\top d : a_i^\\top d \\le 0,\\ i \\in I\\}')} is feasible (${I('d = 0')}) with optimal value ${I('0')}.
    By strong duality (Theorem 3), its dual ${I('\\min\\{0 : \\sum_{i \\in I} \\lambda_i a_i = \\nabla f(x^*),\\ \\lambda \\ge 0\\}')} is feasible. This is Farkas&rsquo; lemma.
    Set ${I('\\lambda_i = 0')} for ${I('i \\notin I')}; complementarity then holds by construction.
    Linearity of the constraints was used once: the feasible directions are <em>exactly</em> the cone ${I('\\{d : a_i^\\top d \\le 0,\\ i \\in I\\}')}. That is why no constraint qualification is needed.
    <br/><em>Sufficiency.</em> For any ${I('x \\in \\mathcal{P}')}, the concave form of Lemma 2 gives
    ${I('f(x) \\le f(x^*) + \\nabla f(x^*)^\\top (x - x^*) = f(x^*) + \\sum_i \\lambda_i (a_i^\\top x - a_i^\\top x^*)')}.
    By complementarity, ${I('\\lambda_i a_i^\\top x^* = \\lambda_i b_i')}, so the sum equals ${I('\\sum_i \\lambda_i (a_i^\\top x - b_i) \\le 0')} because ${I('\\lambda_i \\ge 0')} and ${I('a_i^\\top x \\le b_i')}. Hence ${I('f(x) \\le f(x^*)')}. <span class="qed">∎</span>
  </div>
  <p>
    <strong>Deriving the clipped formula.</strong> Apply Theorem 4 to the QP with multipliers ${I('\\lambda_m')} (machines), ${I('\\mu_j^+')} (for ${I('q_j \\le D_j')}) and ${I('\\mu_j^-')} (for ${I('-q_j \\le 0')}).
    Stationarity in ${I('q_j')} reads ${I('a_j - c_j - 2 b_j q_j - \\sum_m (\\kappa_m + \\lambda_m) t_{jm} = \\mu_j^+ - \\mu_j^-')}. There are three cases.
    If ${I('0 < q_j < D_j')}, both ${I('\\mu')} vanish and ${I('q_j = \\big(a_j - c_j - \\sum_m (\\kappa_m + \\lambda_m) t_{jm}\\big)/(2 b_j)')}.
    If ${I('q_j = 0')}, then ${I('\\mu_j^+ = 0')} and ${I('\\mu_j^- \\ge 0')}, so that ratio is ${I('\\le 0')}.
    If ${I('q_j = D_j')}, the ratio is ${I('\\ge D_j')}. In all cases ${I('q_j = \\operatorname{clip}_{[0, D_j]}(\\cdot)')}.
  </p>
  <div class="thm"><div class="thm-title">Theorem 5 — Strict concavity implies a unique optimum</div>
    If ${I('f')} is strictly concave on a convex set ${I('X')}, then ${I('f')} has at most one maximizer on ${I('X')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    Suppose ${I('x \\ne y')} are both maximizers with value ${I('v')}. The midpoint ${I('m = \\tfrac12(x+y)')} lies in ${I('X')} by convexity, and strict concavity gives ${I('f(m) > \\tfrac12 f(x) + \\tfrac12 f(y) = v')}, contradicting the maximality of ${I('v')}. <span class="qed">∎</span>
  </div>
  <p>
    The QP objective is strictly concave: along any segment ${I('x + t d')} with ${I('d \\ne 0')}, ${I('\\varphi(t) = f_{\\text{QP}}(x + t d)')} has ${I('\\varphi\'\'(t) = -2 \\sum_j b_j d_j^2 < 0')}, and Lemma 3 applies.
    Because ${I('f_{\\text{QP}}')} is quadratic and its gradient vanishes at ${I('q^*')}, its Taylor expansion at ${I('q^*')} is <em>exact</em>:
  </p>
  ${D('f_{\\text{QP}}(q) = f_{\\text{QP}}(q^*) - \\sum_j b_j (q_j - q_j^*)^2.')}
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — How Much the QP Model Dislikes the LP Plan</div>
    With ${I('q^* = (167.5,\\, 155.33,\\, 43.33)')} and ${I('f_{\\text{QP}}(q^*) = 9{,}793.85')}, the LP plan ${I('(300, 125, 0)')} loses
    ${I('0.2 \\cdot 132.5^2 + 0.15 \\cdot 30.33^2 + 0.3 \\cdot 43.33^2 \\approx 3{,}511.3 + 138.0 + 563.3 = 4{,}212.6')}.
    So ${I('f_{\\text{QP}}(300, 125, 0) = 5{,}581.25')}: once price elasticity is modelled, the LP plan is worth about 43% less.
  </div>
  <div class="why"><b>Why it matters for the factory:</b> Theorems 4 and 5 make the QP answer a <em>certificate</em>, not a guess. Since ${I('\\lambda = 0')} satisfies KKT, no other plan can do better under the QP model. And because of the square in the exact Taylor formula, every unit away from ${I('q^*')} costs more than the previous one.</div>

  <div class="figure">
    ${svgPolytopeSlice()}
    <div class="fig-caption">
      <strong>Figure 2 — Polytope Geometry on the ${I('q_C = 0')} Slice:</strong> Linear iso-profit lines (red dashed) push LP all the way to the vertex ${I('(300, 125)')}. Adding price elasticity bends the objective into concentric ellipses (amber) centered at ${I('(167.5, 155.3)')}. Adding ${I('h^{3/2}')} wear pulls NLP inward, and MIP snaps onto the exact integer batch lattice dot ${I('(140, 100)')}. (QP and NLP have ${I('q_C = 43.3')} and ${I('11.4')}: their dots are projections onto this slice.)
    </div>
  </div>

  <p>
    <strong>How Solvers Solve Convex QP:</strong>
    Gurobi solves convex QPs using a <strong>Primal-Dual Interior-Point (Barrier)</strong> method or <strong>Active-Set</strong> QP (which guesses which inequalities are active and solves equality-constrained KKT linear systems at each step).
    Because our problem has only <em>two</em> coupling constraints, our browser engine minimizes the smooth convex 2D dual function ${I('\\Phi(\\lambda_1, \\lambda_2)')} via alternating exact 1D bisection on ${I('\\lambda_1')} and ${I('\\lambda_2')}, hitting ${I('10^{-11}')} KKT accuracy in 0.05 ms.
  </p>
  <p>
    <strong>Factory Outcome:</strong> ${I('q_{\\text{QP}} = (167.5,\\, 155.3,\\, 43.3)')}. Neither machine saturates at the unconstrained peak (here ${I('h_{M_1} = 356.7\\text{ h},\\; h_{M_2} = 300.4\\text{ h} < 400\\text{ h}')}, so ${I('\\lambda_1 = \\lambda_2 = 0')}!).
    Stopping the price crash flips real profit positive to <strong>+€335</strong>, but QP still ignores nonlinear machine wear, fractional batch waste, and €6,000 of launch fees across all 3 products.
  </p>

  <div class="remember"><b>What to remember:</b> maximizing a concave quadratic over a polytope is a convex QP. Its unique optimum is where marginal revenue equals marginal cost, and it can lie inside the polytope.</div>

  <!-- SECTION 4 -->
  <h2><span class="sec-num">04</span> Stage 3: Nonlinear &amp; Second-Order Cone Programming (SOCP)</h2>
  <p>
    Next, we replace linear hourly costs ${I('\\kappa_m h_m')} with the true convex wear and energy cost ${I('g_m(h_m) = \\alpha_m h_m^{3/2}')},
    where ${I('\\alpha_m = \\kappa_m / \\sqrt{\\bar{H}_m}')}:
  </p>

  ${D('\\max_{q \\in \\mathcal{P}} \\; \\sum_{j \\in P} (a_j - b_j q_j - c_j)\\, q_j \\;-\\; \\sum_{m \\in M} \\alpha_m\\, h_m(q)^{3/2}.')}

  <p>
    Since ${I('g_m\'\'(h_m) = \\frac{3}{4} \\alpha_m h_m^{-1/2} > 0')} for ${I('h_m > 0')}, ${I('g_m')} is convex, so maximizing the negative of a convex function preserves overall concavity.
    However, ${I('h^{3/2}')} is neither linear nor quadratic — generic nonlinear solvers (e.g., Ipopt) rely on Newton steps on local quadratic models.
    Remarkably, we can <strong>reformulate ${I('h^{3/2}')} with zero approximation error</strong> into two <em>Second-Order Cones</em>!
  </p>

  <div class="callout callout-sky">
    <div class="callout-title">Theorem — Exact Rotated Second-Order Cone (SOCP) Reformulation of ${I('h^{3/2}')}</div>
    Introduce epigraph variable ${I('z \\ge 0')} and auxiliary variable ${I('s \\ge 0')}. Then for any ${I('h \\ge 0')}:
    ${D('z \\ge h^{3/2} \\quad\\Longleftrightarrow\\quad \\exists\\, s \\ge 0 : \\quad s^2 \\le h \\cdot 1, \\qquad h^2 \\le s \\cdot z.')}
    <strong>Proof:</strong> (${I('\\Leftarrow')}) From ${I('s^2 \\le h')} and ${I('s \\ge 0')}, we have ${I('s \\le \\sqrt{h}')}. Substituting into ${I('h^2 \\le s z')} gives ${I('z \\ge h^2 / s \\ge h^2 / \\sqrt{h} = h^{3/2}')} (and trivially holds when ${I('h = 0')}).
    (${I('\\Rightarrow')}) Conversely, choosing ${I('s = \\sqrt{h} \\ge 0')} satisfies ${I('s^2 = h')} and ${I('s z \\ge \\sqrt{h}\\, h^{3/2} = h^2')}.
    Because maximizing ${I('-\\alpha_m z_m')} pushes ${I('z_m')} downward, at optimality ${I('z_m^* = (h_m^*)^{3/2}')} <strong>exactly</strong>.<br/>
    Each rotated cone ${I('u^2 \\le v w')} (${I('v, w \\ge 0')}) is algebraically identical to a standard Lorentz cone:
    ${I('\\left\\|\\begin{pmatrix} 2u \\\\ v - w \\end{pmatrix}\\right\\|_2 \\le v + w')}.
  </div>

  <p>
    <strong>Why the reformulation is exact, step by step.</strong> (1) Every pair ${I('(h, z)')} with ${I('z \\ge h^{3/2}')} satisfies the two cones (take ${I('s = \\sqrt{h}')}), so no valid plan is lost.
    (2) Every point satisfying the two cones has ${I('z \\ge h^{3/2}')} (the proof above), so no invalid cost is allowed.
    (3) ${I('z_m')} appears only in the objective, with coefficient ${I('-\\alpha_m < 0')}. The solver therefore lowers ${I('z_m')} until a constraint stops it, which happens exactly at ${I('z_m = h_m^{3/2}')}.
    The optimal value is the same as for the original NLP. Nothing is approximated, only rewritten.
  </p>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — The Cones at the Optimal Load of ${I('M_1')}</div>
    At ${I('h = 220')} h: ${I('s = \\sqrt{220} \\approx 14.83')} and ${I('z = 220^{3/2} \\approx 3{,}263.1')}. Both cones are tight:
    ${I('s^2 = 220 = h')} and ${I('s \\cdot z \\approx 48{,}400 = h^2')}. The cost is ${I('\\alpha_{M_1} z = (8/\\sqrt{120}) \\cdot 3{,}263.1 \\approx 2{,}383.05')} €.
    The <em>marginal</em> cost ${I('g\'(h) = \\tfrac{3}{2}\\alpha h^{1/2}')} is 12 €/h at the nominal load ${I('\\bar{H} = 120')} h, compared with 8 €/h assumed by the LP and the QP. At 400 h it reaches about 21.9 €/h.
  </div>

  <h3>Convexity, Cones and Their Algebra — Full Proofs</h3>
  <div class="thm"><div class="thm-title">Lemma 5 — ${I('g(h) = \\alpha h^{3/2}')} is strictly convex on ${I('[0, \\infty)')}, and its epigraph is convex</div>
    For ${I('\\alpha > 0')}, ${I('g')} is strictly convex on ${I('[0,\\infty)')}, and ${I('\\operatorname{epi} g = \\{(h, z) : h \\ge 0,\\ z \\ge g(h)\\}')} is a convex set.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    ${I('g')} is continuous on ${I('[0,\\infty)')} and on ${I('(0,\\infty)')} we have ${I('g\'(h) = \\tfrac32 \\alpha h^{1/2}')} and ${I('g\'\'(h) = \\tfrac34 \\alpha h^{-1/2} > 0')}, so Lemma 3 gives strict convexity.
    For the epigraph, take ${I('(h_1, z_1), (h_2, z_2) \\in \\operatorname{epi} g')} and ${I('\\theta \\in [0,1]')}. Then
    ${I('g(\\theta h_1 + (1-\\theta) h_2) \\le \\theta g(h_1) + (1-\\theta) g(h_2) \\le \\theta z_1 + (1-\\theta) z_2')}, so the combination stays in the epigraph. <span class="qed">∎</span>
  </div>
  <div class="thm"><div class="thm-title">Lemma 6 — Rotated cone = Lorentz cone (exact algebra)</div>
    For real ${I('u, v, w')}: ${I('\\big[\\, u^2 \\le v w,\\ v \\ge 0,\\ w \\ge 0 \\,\\big] \\iff \\left\\| (2u,\\ v - w) \\right\\|_2 \\le v + w')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    The key identity is ${I('(v + w)^2 - (v - w)^2 = 4 v w')}.
    (${I('\\Rightarrow')}) ${I('v + w \\ge 0')}, and ${I('4u^2 + (v-w)^2 \\le 4vw + (v-w)^2 = (v+w)^2')}. Taking square roots of both nonnegative sides gives the norm inequality.
    (${I('\\Leftarrow')}) The norm is ${I('\\ge 0')}, so ${I('v + w \\ge 0')}. Squaring gives ${I('4u^2 + (v-w)^2 \\le (v+w)^2')}, that is ${I('u^2 \\le v w')}.
    Then ${I('v w \\ge 0')}, so ${I('v')} and ${I('w')} have the same sign (or one is 0), and ${I('v + w \\ge 0')} rules out both being negative. Hence ${I('v, w \\ge 0')}. <span class="qed">∎</span>
  </div>
  <div class="thm"><div class="thm-title">Lemma 7 — Second-order cones are convex</div>
    ${I('\\mathcal{L} = \\{(x, t) : \\|x\\|_2 \\le t\\}')} is convex, and so is its preimage under any affine map, for example ${I('\\{(u,v,w) : \\|(2u, v-w)\\| \\le v + w\\}')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    If ${I('\\|x\\| \\le t')} and ${I('\\|y\\| \\le s')}, the triangle inequality and homogeneity give ${I('\\|\\theta x + (1-\\theta) y\\| \\le \\theta \\|x\\| + (1-\\theta)\\|y\\| \\le \\theta t + (1-\\theta) s')}.
    If ${I('A')} is affine and ${I('p, p\'')} map into ${I('\\mathcal{L}')}, then ${I('A(\\theta p + (1-\\theta) p\') = \\theta A p + (1-\\theta) A p\' \\in \\mathcal{L}')}. <span class="qed">∎</span>
  </div>
  <p>
    <strong>Edge cases of the reformulation theorem.</strong> The bound ${I('z \\ge 0')} is not decorative.
    Without it, ${I('(h, s, z) = (0, 0, -5)')} satisfies ${I('s^2 \\le h')} and ${I('h^2 \\le s z')} (both sides are 0), yet ${I('z < 0 = h^{3/2}')}.
    With ${I('z \\ge 0')}, Lemma 6 (applied to ${I('u = h,\\ v = s,\\ w = z')}, and to ${I('u = s,\\ v = h,\\ w = 1')}) turns both constraints into Lorentz cones, and the theorem holds for every ${I('h \\ge 0')}, including ${I('h = 0')}.
    By Lemma 7 the SOCP feasible set is convex, and its objective (concave revenue minus a linear function of ${I('z')}) is concave. Any KKT point is therefore global, by the same argument as in Theorem 4. Interior-point methods find one.
  </p>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — Stationarity of the Stage-3 Optimum</div>
    Ipopt returns ${I('q = (134.85,\\, 96.65,\\, 11.43)')} and ${I('h = (229.31,\\, 191.41)')}, so no capacity is binding.
    The multiplier of ${I('h_m = \\sum_j t_{jm} q_j')} is the true marginal hour cost ${I('u_m = g_m\'(h_m) = \\tfrac32 \\alpha_m \\sqrt{h_m}')}: ${I('u = (16.59,\\, 18.94)')} €/h. Ipopt reports the same values, up to sign convention.
    Stationarity check for A: ${I('(80 - 1 \\cdot 16.59 - 0.5 \\cdot 18.94)/(2 \\cdot 0.2) = 134.85')}. This is the QP formula with ${I('\\kappa_m')} replaced by ${I('u_m')}.
    The LP and QP used 8 and 10 €/h; at this load the real marginal costs are about twice as high.
  </div>
  <div class="why"><b>Why it matters for the factory:</b> exactness (no approximation error) and convexity (no local traps) together mean the €7,553.96 plan is the true optimum of the continuous model. That is why its value is a valid upper bound for the MIP in Section 05.</div>

  <h3>Interior-Point Barrier Algorithm (Gurobi) &amp; Fenchel Duality (Browser Solver)</h3>
  <div class="two-col">
    <div>
      <p>
        <strong>1. Primal-Dual Interior-Point (Barrier) for SOCP:</strong><br/>
        Gurobi solves SOCPs in polynomial time by adding a smooth <em>logarithmic self-concordant barrier</em>
        ${I('-\\mu \\ln(t^2 - \\|x\\|_2^2)')} for every Lorentz cone. Starting strictly inside the cone interior,
        it applies damped Newton steps to follow the <em>central path</em> as barrier parameter ${I('\\mu \\to 0^+')},
        converging to global optimality in typically 15–35 iterations in practice, almost independently of problem size (theory: ${I('O(\\sqrt{\\nu}\\log(1/\\varepsilon))')}).
      </p>
    </div>
    <div>
      <p>
        <strong>2. Exact Fenchel Conjugate Dual (Browser Engine):</strong><br/>
        Dualizing ${I('h_m = \\sum_j t_{jm} q_j')} with marginal hour prices ${I('u_m \\ge 0')} decouples products and machines!
        The maximizer in the Fenchel conjugate ${I('\\max_{0 \\le h \\le H_m} u_m h - g_m(h)')} has an exact closed form:
        ${I('h_m^*(u_m) = \\min\\!\\big(H_m,\\, (2 u_m / 3\\alpha_m)^2\\big)')}.
        Since ${I('\\partial \\Phi / \\partial u_m = h_m^*(u_m) - \\sum_j t_{jm} q_j^*(u)')} is strictly monotone in ${I('u_m')},
        alternating 1D bisection solves the exact SOCP in &lt; 0.1 ms.
      </p>
    </div>
  </div>

  <div class="figure">
    ${svgWearAndKelley()}
    <div class="fig-caption">
      <strong>Figure 3 — Convex Machine Wear ${I('h^{3/2}')}, Epigraph Cone &amp; Kelley Cuts:</strong> Above the nominal regime ${I('\\bar{H}=120\\text{ h}')}, true wear diverges steeply from the linear assumption ${I('\\kappa h')} (costing €2,642 extra on M1 alone at 400 h). Both the exact SOCP cone and Kelley&rsquo;s supporting tangent planes (green) model the convex epigraph ${I('z \\ge g(h)')}.
    </div>
  </div>

  <p>
    <strong>Factory Outcome:</strong> ${I('q_{\\text{NLP}} = (134.8,\\, 96.7,\\, 11.4)')}. Throttling machine hours cuts wear sharply and raises Real Profit to <strong class="nowrap">+€1,387</strong>.
    Yet notice Product C: NLP still plans 11.4 units of C (only one lot of 10 is sold, earning about €420 of margin) while triggering its <strong>€2,500 fixed launch cost</strong>!
    No continuous convex model can represent a discontinuous jump at ${I('q_j = 0')} — we need integer variables.
  </p>

  <div class="remember"><b>What to remember:</b> a convex power such as ${I('h^{3/2}')} can be written exactly with second-order cones. The NLP then becomes an SOCP, solved to global optimality.</div>

  <!-- SECTION 5 -->
  <h2><span class="sec-num">05</span> Stage 4: Mixed-Integer Programming (MILP &amp; MISOCP)</h2>
  <p>
    We introduce discrete decision variables: a binary launch switch ${I('y_j \\in \\{0, 1\\}')} and an integer batch counter ${I('n_j \\in \\mathbb{Z}_+')}:
  </p>

  ${D('\\begin{aligned} \\max_{q, n, y, s, z}\\quad & \\sum_{j \\in P} (a_j - b_j q_j - c_j)\\, q_j \\;-\\; \\sum_{m \\in M} \\frac{\\kappa_m}{\\sqrt{\\bar{H}_m}}\\, z_m \\;-\\; \\sum_{j \\in P} F_j\\, y_j \\\\ \\text{s.t.}\\quad & q_j = L_j\\, n_j, \\qquad n_j \\le \\underbrace{\\lfloor D_j / L_j \\rfloor}_{N_j^{\\max}}\\, y_j \\quad (\\text{tight Big-M linking}), \\\\ & h_m = \\sum_{j \\in P} t_{jm}\\, q_j \\le H_m, \\qquad s_m^2 \\le h_m, \\quad h_m^2 \\le s_m z_m, \\\\ & n_j \\in \\{0, 1, \\dots, N_j^{\\max}\\}, \\qquad y_j \\in \\{0, 1\\}, \\qquad s_m, z_m \\ge 0. \\end{aligned}')}

  <p>
    Notice why setting Big-M to the <strong>tightest bound implied by the demand caps</strong>, ${I('N_j^{\\max} = \\lfloor D_j / L_j \\rfloor')}, matters:
    an unnecessarily huge Big-M (e.g., ${I('10^6')}) weakens the continuous relaxation (${I('y_j = 15/10^6 = 1.5 \\cdot 10^{-5}')} already allows ${I('n_j = 15')} lots, so the relaxation pays almost none of ${I('F_j')}),
    degrading Branch-and-Bound speed by orders of magnitude.
  </p>

  <p>
    <strong>Reading the big-M constraint ${I('n_j \\le N_j^{\\max} y_j')}.</strong> If ${I('y_j = 0')} it forces ${I('n_j = 0')}, so nothing is produced and nothing is paid.
    If ${I('y_j = 1')} it only says ${I('n_j \\le N_j^{\\max}')}, a bound we already had. It thus encodes &ldquo;producing implies paying ${I('F_j')}&rdquo; and nothing else.
    Numerically: in the continuous relaxation, ${I('n_A = 7')} forces ${I('y_A \\ge 7/15 \\approx 0.47')}, so the relaxation pays at least about 933 € of ${I('F_A')}.
    With ${I('M = 10^6')} it would pay only about 0.014 €, which is a much weaker bound.
  </p>

  <div class="callout callout-amber">
    <div class="callout-title">Key Idea — Relaxations, Bounds, and Why Both Algorithms Are Safe</div>
    A <strong>relaxation</strong> enlarges the feasible set or overestimates the objective, so its optimum is an <strong>upper bound</strong> UB on the true maximum.
    Any feasible integer plan gives a <strong>lower bound</strong> LB (the incumbent). The true optimum is sandwiched: ${I('LB \\le \\text{OPT} \\le UB')}. When ${I('UB = LB')}, optimality is proven.
    <br/><strong>Example:</strong> the Stage-3 NLP is a relaxation of the MINLP (it drops integrality and the costs ${I('F_j y_j \\ge 0')}). Its value €7,554 therefore bounds the best achievable real profit, €4,006, from above.
    <br/><strong>Why Kelley cuts are valid:</strong> a differentiable convex function lies above all its tangents, ${I('g(h) \\ge g(\\hat h) + g\'(\\hat h)(h - \\hat h)')}. So the constraints &ldquo;${I('z_m \\ge')} tangents&rdquo; never exclude the true cost, and each MILP is a relaxation.
    On our data, iteration 1 (tangents at 100, 200, 300, 400 h) returns UB = €4,016.23 at ${I('q = (140, 100, 0)')}, where ${I('z')} underestimates the true cost by €10.06.
    Adding the tangents at ${I('h = (220, 190)')} gives UB = €4,006.17, equal to the true value of that plan, so it is optimal. Termination is finite because ${I('h')} takes only finitely many values on the lot lattice.
    <br/><strong>Why the revenue chords are exact:</strong> for a concave ${I('R_j')}, the minimum of all chord lines is the piecewise-linear interpolation of ${I('R_j')}, which equals ${I('R_j')} at every multiple of ${I('L_j')}.
    For example, for A the interpolation at ${I('q = 150')} gives 7,480 instead of 7,500. But 150 is not a multiple of 20 and can never be chosen.
    <br/><strong>Why Branch-and-Bound pruning is safe:</strong> a node&rsquo;s relaxation is at least as good as every integer plan in its subtree. If the node bound is no better than the incumbent, the subtree cannot hide a better plan.
    Example: the ${I('y_C = 1')} node has bound €3,855 &lt; €4,006, so launching C can never pay off.
  </div>

  <h3>Formulation Theorems: Big-M, Chords, Outer Approximation</h3>
  <div class="thm"><div class="thm-title">Theorem 6 — Validity and tightness of the big-M link</div>
    Let ${I('\\bar n_j')} be the largest value ${I('n_j')} takes in any feasible plan. For ${I('y_j \\in \\{0,1\\}')}, the constraint ${I('n_j \\le M y_j')} is <em>valid</em> (it removes no feasible plan, and it forces ${I('y_j = 1')} whenever ${I('n_j > 0')}) if and only if ${I('M \\ge \\bar n_j')}.
    Among valid choices, a smaller ${I('M')} gives a relaxation that is at least as tight.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    If ${I('n_j > 0')} and ${I('y_j = 0')}, then ${I('n_j \\le 0')} fails. So any ${I('M')} forces ${I('y_j = 1')} when ${I('n_j > 0')}, and nothing more is required when ${I('n_j = 0')} (${I('0 \\le M y_j')} always holds).
    With ${I('y_j = 1')} the constraint reads ${I('n_j \\le M')}. It keeps every feasible plan if and only if ${I('M \\ge \\bar n_j')}: if ${I('M < \\bar n_j')}, the feasible plan attaining ${I('\\bar n_j')} is cut off.
    Tightness: in the continuous relaxation the constraint reads ${I('y_j \\ge n_j / M')}. For ${I('M\' \\le M')}, ${I('\\{y_j \\ge n_j / M\'\\} \\subseteq \\{y_j \\ge n_j / M\\}')}. The relaxation with ${I('M')} is therefore a relaxation of the one with ${I('M\'')}, and by Lemma 1 its bound is weaker or equal. <span class="qed">∎</span>
  </div>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — How the Choice of M Moves the Root Bound</div>
    The demand caps give ${I('N^{\\max} = (15, 16, 20)')}. Taking capacity into account, A and C can reach 15 and 20 lots alone, but B cannot: ${I('M_2')} allows ${I('1.2 \\cdot 25\\, n_B \\le 400')}, so ${I('\\bar n_B = 13')}.
    Root SOCP relaxation bounds (Gurobi): ${I('M = 10^6')} gives €7,553.94 (the fixed costs vanish from the relaxation; this is essentially the NLP bound);
    ${I('M = N^{\\max}')} gives €6,289.11; ${I('M = (15, 13, 20)')} gives €6,210.79. The true optimum is €4,006.17.
    So ${I('N^{\\max}')} is the tightest choice using demand only. Using capacity as well, ${I('M_B = 13')} would be tighter still.
  </div>

  <p class="intuition">
    Intuition for the chords: a concave curve bends downward, so the straight line through two neighbouring lot points is below the curve between them and above it everywhere else.
    Taking the minimum of all these lines traces the &ldquo;connect-the-dots&rdquo; polygon, which touches the curve exactly at the dots, and the dots are the only quantities we are allowed to choose.
  </p>
  <div class="thm"><div class="thm-title">Lemma 8 — Slopes of a concave function decrease</div>
    If ${I('R')} is concave and ${I('x < y < z')}, then ${I('\\frac{R(y) - R(x)}{y - x} \\ge \\frac{R(z) - R(x)}{z - x} \\ge \\frac{R(z) - R(y)}{z - y}')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    Write ${I('y = (1-\\theta) x + \\theta z')} with ${I('\\theta = \\frac{y - x}{z - x} \\in (0,1)')}. Concavity gives ${I('R(y) \\ge (1-\\theta) R(x) + \\theta R(z)')}.
    Subtracting ${I('R(x)')} gives ${I('R(y) - R(x) \\ge \\theta (R(z) - R(x))')}. Dividing by ${I('y - x = \\theta (z - x)')} gives the first inequality.
    Subtracting from ${I('R(z)')} instead gives ${I('R(z) - R(y) \\le (1-\\theta)(R(z) - R(x))')}, and dividing by ${I('z - y = (1-\\theta)(z - x)')} gives the second. <span class="qed">∎</span>
  </div>
  <div class="thm"><div class="thm-title">Theorem 7 — Chords are exact at lot multiples</div>
    Let ${I('R')} be concave and ${I('\\ell_k(q) = R(kL) + s_k (q - kL)')}, with ${I('s_k = \\frac{R((k+1)L) - R(kL)}{L}')}, be the chord line of lot interval ${I('k')}.
    Then for every integer ${I('n')}: ${I('\\min_k \\ell_k(nL) = R(nL)')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    For ${I('k = n')} (or ${I('k = n - 1')}), ${I('\\ell_k')} passes through ${I('(nL, R(nL))')}, so the minimum is ${I('\\le R(nL)')}. It remains to show ${I('\\ell_k(nL) \\ge R(nL)')} for every ${I('k')}.
    <em>Case ${I('n \\ge k+1')}</em>: we have ${I('kL < (k+1)L \\le nL')}. Lemma 8 gives ${I('s_k \\ge \\frac{R(nL) - R((k+1)L)}{nL - (k+1)L}')} (or the case is trivial if ${I('n = k+1')}).
    Hence ${I('\\ell_k(nL) = R((k+1)L) + s_k (nL - (k+1)L) \\ge R(nL)')}.
    <em>Case ${I('n \\le k')}</em>: we have ${I('nL \\le kL < (k+1)L')}. Lemma 8 gives ${I('s_k \\le \\frac{R(kL) - R(nL)}{kL - nL}')}, hence ${I('\\ell_k(nL) = R(kL) - s_k (kL - nL) \\ge R(nL)')}. <span class="qed">∎</span>
  </div>
  <div class="figure">
    ${svgChords()}
    <div class="fig-caption">
      <strong>Figure 5 — Chord envelope of ${I('R_A(q) = (80 - 0.2q)q')}:</strong> every dashed chord line lies above the curve outside its own lot interval (Lemma 8), so their minimum (green) is the interpolation polygon. It equals ${I('R_A')} at every lot multiple: 6,000 · 6,720 · 7,280 · 7,680 · 7,920 · 8,000 for ${I('q = 100, 120, \\dots, 200')} (Theorem 7).
    </div>
  </div>
  <p>
    In the MILP, ${I('r_j')} is maximized subject to ${I('r_j \\le \\ell_k(q_j)')} for all ${I('k')}, with ${I('q_j = L_j n_j')}. At the optimum ${I('r_j = \\min_k \\ell_k(L_j n_j) = R_j(L_j n_j)')}: the revenue term is <strong>exact</strong>, not approximated.
  </p>

  <div class="thm"><div class="thm-title">Theorem 8 — Outer approximation (Kelley) is valid and terminates finitely</div>
    Let ${I('\\text{MILP}_k')} be the 4a model after ${I('k')} rounds of tangent cuts, and ${I('UB_k')} its optimal value. Then
    (i) ${I('UB_1 \\ge UB_2 \\ge \\dots \\ge \\text{OPT}')}, the MINLP optimum.
    (ii) If the optimum of ${I('\\text{MILP}_k')} satisfies ${I('\\hat z_m \\ge g_m(\\hat h_m)')} for all ${I('m')}, the plan ${I('\\hat q')} is optimal for the MINLP.
    (iii) The algorithm stops after at most ${I('|\\mathcal{H}| + 1')} rounds, where ${I('\\mathcal{H}')} is the finite set of hour vectors reachable on the lot lattice.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    (i) Take any MINLP-feasible ${I('(q, n, y)')} and set ${I('r_j = R_j(q_j)')} and ${I('z_m = g_m(h_m)')}.
    The chord constraints hold by Theorem 7, and every tangent cut ${I('z_m \\ge g_m(\\hat h) + g_m\'(\\hat h)(h_m - \\hat h)')} holds by Lemma 2. The objective values coincide.
    So ${I('\\text{MILP}_k')} is a relaxation of the MINLP, and ${I('UB_k \\ge \\text{OPT}')} by Lemma 1. Each round only adds constraints, so ${I('UB_k')} cannot increase.
    (ii) At the MILP optimum, ${I('\\hat r_j = R_j(\\hat q_j)')} by Theorem 7, and ${I('\\hat z_m \\le g_m(\\hat h_m)')}. Indeed ${I('\\hat z_m')} is pushed down, and the point ${I('z_m = g_m(\\hat h_m)')} satisfies every tangent by Lemma 2.
    If moreover ${I('\\hat z_m \\ge g_m(\\hat h_m)')}, then ${I('\\hat z_m = g_m(\\hat h_m)')}: the MILP value is the true value of the feasible plan ${I('\\hat q')}. The second part of Lemma 1 then gives optimality.
    (iii) If round ${I('k')} does not stop, some machine has ${I('\\hat z_m < g_m(\\hat h_m)')}, and we add the tangents at ${I('\\hat h')}.
    In every later round, a solution with the same hour vector ${I('\\hat h')} satisfies ${I('z_m \\ge g_m(\\hat h_m)')} for all ${I('m')} (the tangent at ${I('\\hat h_m')} evaluated at ${I('\\hat h_m')}), so it would stop the algorithm.
    Each non-stopping round therefore uses a new element of ${I('\\mathcal{H}')}, and ${I('q = L n')} with bounded ${I('n')} makes ${I('\\mathcal{H}')} finite. <span class="qed">∎</span>
  </div>
  <div class="callout callout-sky">
    <div class="callout-title">Worked Example — Kelley on the Factory, Round by Round</div>
    The lattice has 1,939 feasible lot combinations, which give 1,939 distinct hour vectors. Theorem 8 therefore guarantees at most 1,940 rounds.
    In practice: round 1 (tangents at 100, 200, 300, 400 h) gives ${I('UB_1 = 4{,}016.23')} at ${I('q = (140, 100, 0)')}, with ${I('\\hat z')} short of the true cost by ${I('10.06')}.
    Adding the tangents at ${I('\\hat h = (220, 190)')}, round 2 returns the same plan with ${I('UB_2 = 4{,}006.17 = ')} its true value, so it stops after 2 rounds.
  </div>

  <h3>Two Exact Algorithms for Solving This MINLP</h3>

  <div class="two-col">
    <div class="algo-box" style="margin:0;">
      <div class="algo-header">4a · KELLEY OUTER APPROXIMATION (MILP)</div>
      <span class="cm">// Linearize nonlinearities &amp; solve MILPs</span><br/>
      1. Replace concave ${I('R_j(q_j)')} by exact secant chords between consecutive lots ${I('[k L_j, (k+1)L_j]')} (exact on integers!).<br/>
      2. Replace ${I('g_m(h_m)')} by epigraph ${I('z_m')} with initial tangent cuts.<br/>
      3. <span class="kw">REPEAT</span>:<br/>
      &nbsp;&nbsp;&nbsp;a. Solve current MILP via Branch-and-Cut → ${I('(\\hat{q}, \\hat{h}, \\hat{z})')}.<br/>
      &nbsp;&nbsp;&nbsp;b. Compute epigraph gap ${I('\\Delta = \\sum_m (g_m(\\hat{h}_m) - \\hat{z}_m)')}.<br/>
      &nbsp;&nbsp;&nbsp;c. <span class="kw">IF</span> ${I('\\Delta < \\varepsilon')} <span class="kw">STOP</span> (global optimum!).<br/>
      &nbsp;&nbsp;&nbsp;d. Add supporting tangent cut:<br/>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${I('z_m \\ge g_m(\\hat{h}_m) + g_m\'(\\hat{h}_m)(h_m - \\hat{h}_m)')}.
    </div>

    <div class="algo-box" style="margin:0;">
      <div class="algo-header">4b · EXACT MISOCP BRANCH-AND-BOUND</div>
      <span class="cm">// Keep quadratic + SOCP cones natively</span><br/>
      1. Solve continuous SOCP relaxation at root → global upper bound ${I('UB')}. Set incumbent ${I('LB = -\\infty')}.<br/>
      2. <span class="kw">WHILE</span> open nodes exist &amp; ${I('(UB - LB)/|LB| > \\text{tol}')}:<br/>
      &nbsp;&nbsp;&nbsp;a. Select node; solve its SOCP relaxation → ${I('v_{\\text{node}}, x^*')}.<br/>
      &nbsp;&nbsp;&nbsp;b. <span class="kw">PRUNE</span> if infeasible or ${I('v_{\\text{node}} \\le LB')} (bound).<br/>
      &nbsp;&nbsp;&nbsp;c. <span class="kw">IF</span> ${I('y^*, n^*')} integer: update ${I('LB \\leftarrow \\max(LB, v_{\\text{node}})')} and fathom the node.<br/>
      &nbsp;&nbsp;&nbsp;d. <span class="kw">ELSE</span> pick fractional variable ${I('x_k^*')} and create two child subproblems: ${I('x_k \\le \\lfloor x_k^* \\rfloor')} and ${I('x_k \\ge \\lceil x_k^* \\rceil')}.
    </div>
  </div>

  <div class="figure">
    ${svgBranchAndBound()}
    <div class="fig-caption">
      <strong>Figure 4 — Branch-and-Bound Tree for the Factory MISOCP:</strong> The root relaxation (bound €6,289) has ${I('y_A \\approx 0.41')}, ${I('y_B \\approx 0.23')} fractional and ${I('y_C = 0')}; for illustration we branch first on the launch decision ${I('y_C')}. Further branching on ${I('y')} and ${I('n')} inside ${I('y_C = 0')} discovers the incumbent ${I('q=(140, 100, 0)')} worth €4,006.17. The entire ${I('y_C = 1')} subtree has a relaxed bound of only €3,855 &lt; €4,006 — <strong>pruned by bound</strong> without exploring its lot combinations. (Bounds are those of the continuous MISOCP relaxation; the tree Gurobi actually explores differs.)
    </div>
  </div>

  <div class="thm"><div class="thm-title">Theorem 9 — Branch-and-Bound is correct and terminates</div>
    Let every integer variable have finite bounds (here ${I('0 \\le n_j \\le N_j^{\\max}')}, ${I('0 \\le y_j \\le 1')}), and let each node relaxation be solved exactly.
    Then Branch-and-Bound with the three pruning rules (infeasible, bound ${I('v_{\\text{node}} \\le LB')}, integral) stops after finitely many nodes with ${I('LB = \\text{OPT}')}.
  </div>
  <div class="proof"><span class="proof-title">Proof.</span>
    <em>Invariant:</em> at every moment, the optimal value satisfies ${I('\\text{OPT} = \\max(LB,\\ \\max_{N \\text{ open}} \\text{OPT}(N))')}, where ${I('\\text{OPT}(N)')} is the best integer plan inside node ${I('N')}.
    It holds at the start (one open root node, ${I('LB = -\\infty')}). Each operation preserves it:
    <em>branching</em> on a fractional ${I('x_k^*')} replaces ${I('N')} by ${I('N \\cap \\{x_k \\le \\lfloor x_k^* \\rfloor\\}')} and ${I('N \\cap \\{x_k \\ge \\lceil x_k^* \\rceil\\}')}; every integer point of ${I('N')} lies in exactly one child, since no integer lies strictly between ${I('\\lfloor x_k^* \\rfloor')} and ${I('\\lceil x_k^* \\rceil')}.
    <em>Pruning an infeasible node</em> removes no integer point.
    <em>Pruning by bound:</em> the node relaxation is a relaxation of ${I('N')}, so by Lemma 1 ${I('\\text{OPT}(N) \\le v_N \\le LB')}, and dropping ${I('N')} does not change the maximum.
    <em>Pruning by integrality:</em> the relaxation optimum is integer, so by Lemma 1 it equals ${I('\\text{OPT}(N)')}; we set ${I('LB \\leftarrow \\max(LB, v_N)')} and drop ${I('N')}.
    <em>Termination:</em> each branching strictly shrinks the integer range of one variable, and there are finitely many integer variables with finite ranges, so every path has finite length and the tree is finite.
    When no open node remains, the invariant gives ${I('\\text{OPT} = LB')}. <span class="qed">∎</span>
  </div>
  <div class="why"><b>Why it matters for the factory:</b> pruning the ${I('y_C = 1')} node (bound €3,855 &lt; €4,006) is not a heuristic: by Theorem 9 no plan that launches C can earn more than €3,855.
    Theorems 6–9 together certify the MIP answer without trusting any solver output blindly. The exhaustive enumeration below is a third, independent check.</div>

  <div class="callout callout-emerald">
    <div class="callout-title">Global Optimality Proof — Zero Illusion Gap</div>
    Both 4a (Kelley MILP) and 4b (Exact MISOCP) converge to the identical plan:
    ${I('n^* = (7, 4, 0) \\implies q^* = (140, 100, 0)')}, with <strong>Product C dropped (${I('y_C^* = 0')})</strong>,
    ${I('h_{M_1} = 220\\text{ h}')}, ${I('h_{M_2} = 190\\text{ h}')}, and
    <strong>Promised Profit = Real Profit = €4,006.17</strong>.
    Exhaustive enumeration across all ${I('16 \\times 17 \\times 21 = 5{,}712')} integer triplets (1,939 feasible) independently confirms €4,006.17 is the exact global maximum.
  </div>

  <div class="remember"><b>What to remember:</b> binary and integer variables are the only way to model fixed costs and lots. Exactness is proven by making a relaxation bound (UB) meet a feasible plan (LB).</div>

  <!-- SECTION 6 -->
  <h2><span class="sec-num">06</span> Comparative Algorithm Matrix &amp; Practical Engineering Playbook</h2>
  <p>
    Every step up the optimization hierarchy trades mathematical simplicity for modeling fidelity. The table below summarizes the geometry, algorithmic machinery, computational complexity, and exact numerical results on our baseline factory.
  </p>

  <table>
    <thead>
      <tr>
        <th style="width:13%;">Stage / Class</th>
        <th style="width:20%;">Added Physics / Decisions</th>
        <th style="width:22%;">Core Solver Algorithm</th>
        <th style="width:13%;">Complexity &amp; Optimality</th>
        <th class="num" style="width:11%;">Promised</th>
        <th class="num" style="width:11%;">Real Profit</th>
        <th class="num" style="width:10%;">Gap</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. LP</strong><br/><span style="color:#64748b;font-size:7.6pt;">Linear Program</span></td>
        <td>Catalog price ${I('a_j')}, linear machine cost ${I('\\kappa_m h_m')}</td>
        <td><strong>Simplex</strong> (vertex pivoting) or Interior-Point Barrier</td>
        <td><strong>P</strong> (poly-time)<br/>Global vertex</td>
        <td class="num">€25,925</td>
        <td class="num neg">−€2,305</td>
        <td class="num neg">€28,230</td>
      </tr>
      <tr>
        <td><strong>2. QP</strong><br/><span style="color:#64748b;font-size:7.6pt;">Convex Quadratic</span></td>
        <td>Price elasticity ${I('p_j = a_j - b_j q_j')} (concave parabola)</td>
        <td><strong>Interior-Point Barrier</strong> / Active-Set / Dual KKT</td>
        <td><strong>P</strong> (poly-time)<br/>Unique global</td>
        <td class="num">€9,794</td>
        <td class="num">+€335</td>
        <td class="num">€9,459</td>
      </tr>
      <tr>
        <td><strong>3. NLP → SOCP</strong><br/><span style="color:#64748b;font-size:7.6pt;">2nd-Order Cone</span></td>
        <td>Convex wear ${I('h^{3/2}')} via rotated cones ${I('s^2 \\le h, h^2 \\le sz')}</td>
        <td><strong>Self-Concordant Barrier</strong> (central path) / Fenchel Dual</td>
        <td><strong>P</strong> (poly-time)<br/>Global optimum</td>
        <td class="num">€7,554</td>
        <td class="num">+€1,387</td>
        <td class="num">€6,167</td>
      </tr>
      <tr>
        <td><strong>4a. MILP-OA</strong><br/><span style="color:#64748b;font-size:7.6pt;">Kelley Outer-Approx</span></td>
        <td>Binary ${I('y_j')}, integer ${I('n_j')}, secant chords + tangent cuts</td>
        <td><strong>Iterative Branch-and-Cut</strong> + Kelley supporting planes</td>
        <td><strong>NP-Hard</strong><br/>Global (${I('\\varepsilon')}-exact)</td>
        <td class="num">€4,006</td>
        <td class="num pos">+€4,006</td>
        <td class="num pos">€0</td>
      </tr>
      <tr>
        <td><strong>4b. MISOCP</strong><br/><span style="color:#64748b;font-size:7.6pt;">Exact MINLP</span></td>
        <td>Quadratic revenue + exact SOCP wear + binary/integer</td>
        <td><strong>MISOCP Branch-and-Bound</strong> (conic node relaxations)</td>
        <td><strong>NP-Hard</strong><br/>Certified global</td>
        <td class="num">€4,006</td>
        <td class="num pos">+€4,006</td>
        <td class="num pos">€0</td>
      </tr>
    </tbody>
  </table>

  <h3>Proof Map — Which Result Guarantees What</h3>
  <table>
    <thead><tr><th style="width:24%;">Guarantee</th><th style="width:30%;">Result used</th><th>Factory check</th></tr></thead>
    <tbody>
      <tr><td>LP optimum is a vertex and global</td><td>Theorem 1, Theorem 2, Theorem 3</td><td>Vertex ${I('(300,125,0)')}; dual value 25,925 = primal value</td></tr>
      <tr><td>QP optimum is unique and global</td><td>Lemma 3, Theorem 4, Theorem 5</td><td>${I('\\lambda = 0')}, ${I('q^* = (167.5, 155.3, 43.3)')}</td></tr>
      <tr><td>SOCP rewrite of ${I('h^{3/2}')} is exact and convex</td><td>Reformulation theorem, Lemmas 5–7</td><td>At ${I('h = 220')}: ${I('s z = h^2 = 48{,}400')}</td></tr>
      <tr><td>NLP value bounds every real plan</td><td>Lemma 1 (relaxation)</td><td>7,553.96 ≥ 4,006.17</td></tr>
      <tr><td>Big-M link valid; smaller M is tighter</td><td>Theorem 6</td><td>Root bound 7,553.94 → 6,289.11 → 6,210.79</td></tr>
      <tr><td>Revenue chords exact on lots</td><td>Lemma 8, Theorem 7</td><td>${I('R_A(140) = 7{,}280')}, envelope = curve at lots</td></tr>
      <tr><td>Kelley OA valid and finite</td><td>Lemma 2, Theorem 8</td><td>2 rounds: 4,016.23 → 4,006.17</td></tr>
      <tr><td>B&amp;B pruning safe, finite</td><td>Lemma 1, Theorem 9</td><td>${I('y_C = 1')} pruned at 3,855 &lt; 4,006</td></tr>
    </tbody>
  </table>

  <h3>Extensions You Can Test Live in the OptiForge Web Demo</h3>
  <div class="two-col">
    <div class="callout callout-amber" style="margin:0;">
      <div class="callout-title">1. Heavy Tooling / Setup Thresholds</div>
      Raising launch costs to ${I('F = (2{,}200,\\ 3{,}800,\\ 3{,}500)')} (demo preset &ldquo;Heavy Tooling&rdquo;) causes LP, QP, and NLP to <em>all</em> lose money in reality (<span class="nowrap">−€4,805</span> to <span class="nowrap">−€2,113</span>).
      Only MIP detects that the margins of B and C no longer cover their setup costs, shutting down both B and C to consolidate on A (${I('q=(160,0,0)')}, Real Profit = <strong class="nowrap">+€3,349</strong>).
    </div>
    <div class="callout callout-sky" style="margin:0;">
      <div class="callout-title">2. Binary Capacity Expansion (Night Shift)</div>
      Adding one extra binary variable ${I('w \\in \\{0,1\\}')} with ${I('h_m \\le H_m + \\Delta H\\, w')} and objective penalty ${I('-F_{\\text{night}} w')} lets MIP price discrete capacity investments.
      When daytime capacity is tight (${I('H=100\\text{ h}')}, with ${I('\\Delta H = 160\\text{ h}')} and ${I('F_{\\text{night}}')} = €450), continuous models stay trapped at 100 h while MIP activates the Night Shift (${I('w^*=1')}) to jump to <strong>+€3,556</strong>.
    </div>
  </div>

  <h3>Four Golden Rules for Industrial Optimization Modeling</h3>
  <ol>
    <li><strong>Always build an independent &ldquo;Reality Evaluator&rdquo; first:</strong> A simpler model often reports a higher objective value precisely because it ignores real-world penalties. Judge models on realized profit, never on promised objective.</li>
    <li><strong>Exploit convexity and conic reformulation before linearizing:</strong> Convex power terms (${I('h^{3/2}')}, ${I('h^p')} for rational ${I('p > 1')}), Euclidean norms, and hyperbolic constraints rewrite <em>exactly</em> as Second-Order Cones, unlocking polynomial-time interior-point solvers and exact MISOCP global proofs.</li>
    <li><strong>Use integer &amp; binary variables where decisions have thresholds:</strong> Fixed setup costs, minimum batch sizes, shift activations, and facility openings are structurally invisible to continuous LP/QP/NLP models — even a handful of binary variables frequently deliver the biggest ROI jump.</li>
    <li><strong>Tighten your formulation (Big-M &amp; valid inequalities):</strong> Branch-and-Bound speed depends directly on how close the continuous relaxation is to the integer convex hull. Tightening ${I('n_j \\le N_j^{\\max} y_j')} and adding outer-approximation cuts shrinks the search tree dramatically.</li>
  </ol>

  <div class="remember"><b>What to remember:</b> add realism in the order the data demands, reformulate exactly whenever possible, and always certify the result with a bound.</div>

  <div class="footer-note">
    <span><strong>OptiForge</strong> · From LP to Mixed-Integer Optimization (Pyomo / Gurobi Companion)</span>
    <span>Baseline Verified Optimum: q* = (140, 100, 0) · Real Profit = €4,006.17</span>
  </div>

</body>
</html>`;

const outHtmlPath = path.join(__dirname, 'Optimization_LP_to_MIP_Mathematical_Guide.html');
fs.writeFileSync(outHtmlPath, html, 'utf8');
console.log('Generated HTML:', outHtmlPath);
