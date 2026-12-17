import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const suiteRoot = path.resolve(__dirname, '..', '..');
export const repoRoot = path.resolve(suiteRoot, '..');
const katexDistDir = path.join(suiteRoot, 'node_modules', 'katex', 'dist');
const katexCssRaw = fs.readFileSync(path.join(katexDistDir, 'katex.min.css'), 'utf8');
const katexFontsUrl =
  'file:///' + path.join(katexDistDir, 'fonts').replace(/\\/g, '/') + '/';
const katexCss = katexCssRaw.replace(/url\(fonts\//g, `url(${katexFontsUrl}`);

export const I = (expr) =>
  katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: false });

export const D = (expr) =>
  `<div class="eq-block">${katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: false })}</div>`;

export const SHARED_CSS = `
  ${katexCss}
  @page { size: A4; margin: 13mm 15mm 14mm 15mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 0; color: #0f172a;
    font-family: 'Segoe UI', 'Inter', -apple-system, sans-serif;
    font-size: 9.2pt; line-height: 1.5;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .banner {
    color: #f8fafc; border-radius: 10px; padding: 18px 22px 16px 22px; margin-bottom: 14px;
    background: linear-gradient(135deg, #0b1324 0%, #0f1f3d 60%, #0c2b3a 100%);
  }
  .kicker { font-family: 'Consolas', monospace; font-size: 7.8pt; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 700; margin-bottom: 5px; }
  .title { font-size: 17pt; font-weight: 800; margin: 0 0 6px 0; letter-spacing: -0.02em; line-height: 1.18; }
  .subtitle { font-size: 9.4pt; color: #cbd5e1; margin: 0 0 11px 0; line-height: 1.42; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill {
    font-family: 'Consolas', monospace; font-size: 7.5pt; font-weight: 600;
    padding: 2.5px 8px; border-radius: 999px;
    background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18); color: #e2e8f0;
  }
  h2 {
    font-size: 11.8pt; font-weight: 800; color: #0f172a;
    margin: 13px 0 6px 0; padding-bottom: 3.5px; border-bottom: 2px solid #0284c7;
    display: flex; align-items: baseline; gap: 7px; break-after: avoid;
  }
  .num-tag { font-family: 'Consolas', monospace; font-size: 10pt; color: #0284c7; }
  h3 { font-size: 9.9pt; font-weight: 700; color: #1e293b; margin: 9px 0 4px 0; break-after: avoid; }
  p { margin: 0 0 6.5px 0; text-align: justify; }
  ul, ol { margin: 3px 0 7px 0; padding-left: 18px; }
  li { margin-bottom: 3.2px; }
  .eq-block {
    background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid #0284c7;
    border-radius: 6px; padding: 7px 11px; margin: 7px 0 9px 0; break-inside: avoid;
  }
  .eq-block .katex-display { margin: 0.2em 0; }
  .box {
    border-radius: 7px; padding: 8.5px 11.5px; margin: 8px 0; font-size: 8.8pt; break-inside: avoid;
  }
  .box-title { font-weight: 700; margin-bottom: 3.5px; font-size: 9pt; }
  .box-sky { background: #f0f9ff; border: 1px solid #bae6fd; border-left: 4px solid #0284c7; }
  .box-sky .box-title { color: #0369a1; }
  .box-emerald { background: #ecfdf5; border: 1px solid #a7f3d0; border-left: 4px solid #059669; }
  .box-emerald .box-title { color: #047857; }
  .box-amber { background: #fffbeb; border: 1px solid #fde68a; border-left: 4px solid #d97706; }
  .box-amber .box-title { color: #b45309; }
  .box-rose { background: #fff1f2; border: 1px solid #fecdd3; border-left: 4px solid #e11d48; }
  .box-rose .box-title { color: #be123c; }
  .box-purple { background: #f5f3ff; border: 1px solid #ddd6fe; border-left: 4px solid #7c3aed; }
  .box-purple .box-title { color: #6d28d9; }
  .algo {
    background: #0f172a; color: #e2e8f0; border-radius: 7px; padding: 9px 12px; margin: 8px 0;
    font-family: 'Consolas', monospace; font-size: 8pt; line-height: 1.46; break-inside: avoid;
  }
  .algo-hdr { color: #38bdf8; font-weight: 700; border-bottom: 1px solid #334155; padding-bottom: 3.5px; margin-bottom: 5px; font-size: 8.3pt; }
  .kw { color: #34d399; font-weight: 700; }
  .cm { color: #94a3b8; font-style: italic; }
  .code-pre {
    margin: 0; white-space: pre-wrap; font-family: 'Consolas', monospace; font-size: 7.8pt; line-height: 1.42; color: #e2e8f0;
  }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; break-inside: avoid; }
  .fig { margin: 8px 0 10px 0; padding: 8px 10px 6px 10px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; break-inside: avoid; }
  .fig svg { width: 100%; height: auto; display: block; }
  .fig-cap { margin-top: 5px; font-size: 8pt; color: #475569; line-height: 1.38; }
  table { width: 100%; border-collapse: collapse; margin: 7px 0 10px 0; font-size: 8.2pt; break-inside: avoid; }
  th { background: #0f172a; color: #f8fafc; font-weight: 700; text-align: left; padding: 5.5px 7px; border: 1px solid #1e293b; }
  td { padding: 5px 7px; border: 1px solid #cbd5e1; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  .num { font-family: 'Consolas', monospace; text-align: right; white-space: nowrap; }
  .nowrap { white-space: nowrap; }
  .page-break { page-break-before: always; break-before: page; }
  .footer {
    margin-top: 12px; padding-top: 6px; border-top: 1px solid #cbd5e1;
    font-size: 7.8pt; color: #64748b; display: flex; justify-content: space-between;
  }
`;

export function wrapDoc(title, accentHex, kicker, subtitle, pills, bodyHtml, footerRight) {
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
    <span><strong>TransitOR Suite</strong> · Deep-Dive Mathematical Monograph</span>
    <span>${footerRight}</span>
  </div>
</body></html>`;
}
