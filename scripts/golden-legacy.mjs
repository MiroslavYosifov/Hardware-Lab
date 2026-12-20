// Records the behaviour of the original pages in legacy/ as hashes
// (tests/golden/sim.json, lab.json). Used once to prove the port rendered and
// computed exactly like the legacy pages; the app baselines in tests/golden/
// ui.json and models.json were taken from that verified state.
// Usage: npm run golden:legacy   (kept while legacy/ exists)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { sweepSim, sweepLab, installStubs, hash } from '../tests/driver.mjs';

// Paths are relative to the repo root (run via npm scripts / vitest from there).
const legacy = f => readFileSync(resolve('legacy', f), 'utf8');

export function loadLegacy(file) {
  const src = legacy(file).replace('const lessons=[];', 'const lessons=window.__lessons=[];');
  const dom = new JSDOM(src, {
    runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
    beforeParse: installStubs,
  });
  return dom.window;
}

const navButtons = doc => [...doc.querySelectorAll('#nav button[data-go]')];

export const SIM_FILES = ['02-electronics', '03-architecture', '04-systems', '05-runtime', '06-performance', '07-computer'];
export const LAB_FILES = ['hardware-lab', 'cpu-lab', 'ram-lab', 'ssd-lab', 'gpu-lab', 'display-lab'];

function captureSim(file) {
  const w = loadLegacy(`${file}.html`), doc = w.document, ui = {}, models = {};
  for (const l of w.__lessons) {
    if (!l.model) continue;
    const outs = l.combos.map(c => l.model(...c));
    models[l.id] = { hash: hash(JSON.stringify(outs)), pass: l.combos.filter(c => l.test(c)).map(c => c.join('')) };
  }
  const ids = navButtons(doc).map(b => b.querySelector('.nav-num').textContent);
  ids.forEach(id => {
    const b = navButtons(doc).find(x => x.querySelector('.nav-num').textContent === id);
    b.click();
    sweepSim(doc, id, ui);
  });
  doc.querySelector('[data-act="guide"]').click();
  ui['guide'] = hash(doc.querySelector('#guideBody').innerHTML);
  doc.querySelector('[data-act="review"]').click();
  ui['review'] = hash(doc.querySelector('#guideBody').innerHTML);
  w.close();
  return { ui, models };
}

function captureLab(file) {
  const w = loadLegacy(`${file}.html`), doc = w.document, ui = {};
  const count = w.__lessons.length;
  for (let i = 0; i < count; i++) {
    doc.querySelector(`#nav button[data-go="${i}"]`).click();
    sweepLab(doc, String(i + 1), ui);
  }
  doc.querySelector(`#nav button[data-go="${count}"]`).click();
  ui['review'] = hash(doc.querySelector('#intro').innerHTML + doc.querySelector('#notes').innerHTML);
  ui['guide'] = hash(doc.querySelector('#guideBody').innerHTML);
  w.close();
  return { ui };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('golden-legacy.mjs')) {
  mkdirSync(resolve('tests/golden'), { recursive: true });
  const sim = {}, lab = {};
  for (const f of SIM_FILES) { const t = Date.now(); sim[f] = captureSim(f); console.log(f, Object.keys(sim[f].ui).length, 'states', Date.now() - t, 'ms'); }
  for (const f of LAB_FILES) { const t = Date.now(); lab[f] = captureLab(f); console.log(f, Object.keys(lab[f].ui).length, 'states', Date.now() - t, 'ms'); }
  writeFileSync(resolve('tests/golden/sim.json'), JSON.stringify(sim, null, 1));
  writeFileSync(resolve('tests/golden/lab.json'), JSON.stringify(lab, null, 1));
}
