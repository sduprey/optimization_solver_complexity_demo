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
      margin: 8px 0 6px 0;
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

  <div class="remember"><b>What to remember:</b> judge every model by the real profit of the plan it proposes, never by the profit it promises.</div>

  <!-- SECTION 2 -->
  <div class="page-break"></div>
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
  <div class="page-break"></div>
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
  <div class="page-break"></div>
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
  <div class="page-break"></div>
  <h2><span class="sec-num">05</span> Stage 4: Mixed-Integer Programming (MILP &amp; MISOCP)</h2>
  <p>
    We introduce discrete decision variables: a binary launch switch ${I('y_j \\in \\{0, 1\\}')} and an integer batch counter ${I('n_j \\in \\mathbb{Z}_+')}:
  </p>

  ${D('\\begin{aligned} \\max_{q, n, y, s, z}\\quad & \\sum_{j \\in P} (a_j - b_j q_j - c_j)\\, q_j \\;-\\; \\sum_{m \\in M} \\frac{\\kappa_m}{\\sqrt{\\bar{H}_m}}\\, z_m \\;-\\; \\sum_{j \\in P} F_j\\, y_j \\\\ \\text{s.t.}\\quad & q_j = L_j\\, n_j, \\qquad n_j \\le \\underbrace{\\lfloor D_j / L_j \\rfloor}_{N_j^{\\max}}\\, y_j \\quad (\\text{tight Big-M linking}), \\\\ & h_m = \\sum_{j \\in P} t_{jm}\\, q_j \\le H_m, \\qquad s_m^2 \\le h_m, \\quad h_m^2 \\le s_m z_m, \\\\ & n_j \\in \\{0, 1, \\dots, N_j^{\\max}\\}, \\qquad y_j \\in \\{0, 1\\}, \\qquad s_m, z_m \\ge 0. \\end{aligned}')}

  <p>
    Notice why setting Big-M to the <strong>tightest valid upper bound</strong> ${I('N_j^{\\max} = \\lfloor D_j / L_j \\rfloor')} matters:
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
  <div class="page-break"></div>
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
