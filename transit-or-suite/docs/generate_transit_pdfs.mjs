import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { repoRoot, suiteRoot } from './sections/shared.mjs';
import { pdf00 } from './sections/pdf00.mjs';
import { pdf01 } from './sections/pdf01.mjs';
import { pdf02 } from './sections/pdf02.mjs';
import { pdf03 } from './sections/pdf03.mjs';
import { pdf04 } from './sections/pdf04.mjs';
import { pdf05 } from './sections/pdf05.mjs';

const outPublicDir = path.join(suiteRoot, 'public', 'pdfs');
const outDocsDir = path.join(repoRoot, 'docs', 'transit-or');
const tmpHtmlDir = path.join(os.tmpdir(), 'transit-or-pdf-gen');
fs.mkdirSync(outPublicDir, { recursive: true });
fs.mkdirSync(outDocsDir, { recursive: true });
fs.mkdirSync(tmpHtmlDir, { recursive: true });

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

// Clean up temporary html & chrome profile so git stays spotless
fs.rmSync(tmpHtmlDir, { recursive: true, force: true });
console.log('\nALL 6 EXPANDED DEEP-DIVE TRANSIT OR PDFS GENERATED CLEANLY!');
