#!/usr/bin/env node
/**
 * export_deck_pptx.mjs — export a multi-file slide deck as an editable PPTX
 *
 * Usage:
 *   node export_deck_pptx.mjs --slides <dir> --out <file.pptx>
 *
 * Behavior:
 *   - Calls scripts/html2pptx.js to translate the HTML DOM into PowerPoint-native objects element by element
 *   - Text becomes real text frames — double-click to edit in PowerPoint
 *   - Body size 960pt x 540pt (LAYOUT_WIDE, 13.333" x 7.5")
 *
 * WARNING: the HTML must satisfy 4 hard constraints (see references/editable-pptx.md):
 *   1. Wrap text in <p> / <h1>-<h6> (divs can't hold text directly)
 *   2. No CSS gradients
 *   3. <p> / <h*> can't carry background / border / shadow (put those on an outer div)
 *   4. divs can't use background-image (use <img>)
 *
 * Visually driven HTML almost never passes — write from the first line with these constraints in mind.
 * For visual-fidelity-first content (animation, web components, CSS gradients, complex SVG)
 * use export_deck_pdf.mjs / export_deck_stage_pdf.mjs to export PDF instead.
 *
 * Dependencies: npm install playwright pptxgenjs sharp
 *
 * Slides are sorted by filename (01-xxx.html, 02-xxx.html, ...).
 */

import pptxgen from 'pptxgenjs';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs() {
  const args = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i += 2) {
    const k = a[i].replace(/^--/, '');
    args[k] = a[i + 1];
  }
  if (!args.slides || !args.out) {
    console.error('Usage: node export_deck_pptx.mjs --slides <dir> --out <file.pptx>');
    console.error('');
    console.error('WARNING: HTML must satisfy 4 hard constraints (see references/editable-pptx.md).');
    console.error('   For visual-fidelity-first content, use export_deck_pdf.mjs to export PDF instead.');
    process.exit(1);
  }
  return args;
}

async function main() {
  const { slides, out } = parseArgs();
  const slidesDir = path.resolve(slides);
  const outFile = path.resolve(out);

  const files = (await fs.readdir(slidesDir))
    .filter(f => f.endsWith('.html'))
    .sort();
  if (!files.length) {
    console.error(`No .html files found in ${slidesDir}`);
    process.exit(1);
  }

  console.log(`Converting ${files.length} slides via html2pptx...`);

  const { createRequire } = await import('module');
  const require = createRequire(import.meta.url);
  let html2pptx;
  try {
    html2pptx = require(path.join(__dirname, 'html2pptx.js'));
  } catch (e) {
    console.error(`x failed to load html2pptx.js: ${e.message}`);
    console.error(`  if dependencies are missing, run: npm install playwright pptxgenjs sharp`);
    process.exit(1);
  }

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';  // 13.333 x 7.5 inch — matches HTML body 960 x 540 pt

  const errors = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const fullPath = path.join(slidesDir, f);
    try {
      await html2pptx(fullPath, pres);
      console.log(`  [${i + 1}/${files.length}] ${f} ✓`);
    } catch (e) {
      console.error(`  [${i + 1}/${files.length}] ${f} ✗  ${e.message}`);
      errors.push({ file: f, error: e.message });
    }
  }

  if (errors.length) {
    console.error(`\nWARNING: ${errors.length} slide(s) failed to convert. Most common cause: HTML does not satisfy the 4 hard constraints.`);
    console.error(`  See the "Common errors quick reference" in references/editable-pptx.md.`);
    if (errors.length === files.length) {
      console.error(`x all slides failed; not writing PPTX.`);
      process.exit(1);
    }
  }

  await pres.writeFile({ fileName: outFile });
  console.log(`\nok Wrote ${outFile}  (${files.length - errors.length}/${files.length} slides, editable PPTX)`);
}

main().catch(e => { console.error(e); process.exit(1); });
