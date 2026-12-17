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
  @page { size: A4; margin: 14mm 15mm 15mm 15mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 0; color: #0f172a;
    font-family: 'Segoe UI', 'Inter', -apple-system, sans-serif;
    font-size: 9.3pt; line-height: 1.56;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .banner {
    color: #f8fafc; border-radius: 10px; padding: 18px 22px 16px 22px; margin-bottom: 14px;
    background: linear-gradient(135deg, #0b1324 0%, #0f1f3d 60%, #0c2b3a 100%);
  }
  .kicker { font-family: 'Consolas', monospace; font-size: 7.8pt; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 700; margin-bottom: 5px; }
  .title { font-size: 16.5pt; font-weight: 800; margin: 0 0 6px 0; letter-spacing: -0.02em; line-height: 1.2; }
  .subtitle { font-size: 9.3pt; color: #cbd5e1; margin: 0 0 11px 0; line-height: 1.45; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill {
    font-family: 'Consolas', monospace; font-size: 7.4pt; font-weight: 600;
    padding: 2.5px 8px; border-radius: 999px;
    background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18); color: #e2e8f0;
  }
  h2 {
    font-size: 11.8pt; font-weight: 800; color: #0f172a;
    margin: 15px 0 7px 0; padding-bottom: 3.5px; border-bottom: 2px solid #0284c7;
    display: flex; align-items: baseline; gap: 7px; break-after: avoid;
  }
  .num-tag { font-family: 'Consolas', monospace; font-size: 10pt; color: #0284c7; }
  h3 { font-size: 10pt; font-weight: 700; color: #1e293b; margin: 10px 0 4.5px 0; break-after: avoid; }
  p { margin: 0 0 7px 0; text-align: justify; }
  ul, ol { margin: 3px 0 8px 0; padding-left: 19px; }
  li { margin-bottom: 4px; }
  .eq-block {
    background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid #0284c7;
    border-radius: 6px; padding: 7px 11px; margin: 6px 0 8px 0; break-inside: avoid;
    overflow-x: hidden;
  }
  .eq-block .katex-display { margin: 0.22em 0; }
  .box {
    border-radius: 7px; padding: 9px 12px; margin: 9px 0; font-size: 8.9pt; break-inside: avoid;
  }
  .box-flow {
    border-radius: 7px; padding: 9px 12px; margin: 9px 0; font-size: 8.9pt;
  }
  .box-title { font-weight: 700; margin-bottom: 4px; font-size: 9.2pt; break-after: avoid; }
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
  .box-slate { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #475569; }
  .box-slate .box-title { color: #334155; }
  .algo {
    background: #0f172a; color: #e2e8f0; border-radius: 7px; padding: 10px 13px; margin: 9px 0;
    font-family: 'Consolas', monospace; font-size: 8pt; line-height: 1.48; break-inside: avoid;
  }
  .algo-hdr { color: #38bdf8; font-weight: 700; border-bottom: 1px solid #334155; padding-bottom: 3.5px; margin-bottom: 5px; font-size: 8.3pt; }
  .kw { color: #34d399; font-weight: 700; }
  .cm { color: #94a3b8; font-style: italic; }
  .code-pre {
    margin: 0; white-space: pre-wrap; font-family: 'Consolas', monospace; font-size: 7.75pt; line-height: 1.44; color: #e2e8f0;
  }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; break-inside: avoid; }
  .fig { margin: 9px 0 11px 0; padding: 9px 11px 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; break-inside: avoid; }
  .fig svg { width: 100%; height: auto; display: block; }
  .fig-cap { margin-top: 5px; font-size: 8.1pt; color: #475569; line-height: 1.4; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 11px 0; font-size: 8.3pt; break-inside: avoid; }
  table.flow-table { break-inside: auto; }
  table.flow-table tr { break-inside: avoid; }
  th { background: #0f172a; color: #f8fafc; font-weight: 700; text-align: left; padding: 5.5px 7.5px; border: 1px solid #1e293b; }
  td { padding: 5px 7.5px; border: 1px solid #cbd5e1; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  .num { font-family: 'Consolas', monospace; text-align: right; white-space: nowrap; }
  .nowrap { white-space: nowrap; }
  .page-break { page-break-before: always; break-before: page; }
  .footer {
    margin-top: 10px; padding-top: 6px; border-top: 1px solid #cbd5e1;
    font-size: 7.6pt; color: #64748b; display: flex; justify-content: space-between;
    break-inside: avoid; break-before: avoid; page-break-before: avoid;
  }
`;

export function wrapDoc(title, accentHex, kicker, subtitle, pills, bodyHtml, footerRight) {
  return `<!doctype html>
<html lang="fr">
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
    <span><strong>TransitOR Suite</strong> · Monographie Mathématique Complète</span>
    <span>${footerRight}</span>
  </div>
</body></html>`;
}
