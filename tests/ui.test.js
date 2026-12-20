// UI regression: every lesson, setting, step and quiz answer of every module is
// rendered and hashed, then compared with tests/golden/ui.json.
//
// The first baseline was taken right after the port, when the app matched the
// legacy pages exactly (see parity-*.test.js history). After an intended change:
//   npm test               → lists the states that changed (check they are the expected ones)
//   npm run golden:update     → accepts the new rendering as the baseline
import { describe, test, expect, afterAll } from 'vitest';
import { flushSync } from 'react-dom';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { sweepSim, sweepLab, hash } from './driver.mjs';
import { mountFresh, diffKeys } from './helpers.js';
import { prepareModule } from '../src/app/open.js';
import { MODULES } from '../src/lessons/registry.js';

const FILE = resolve('tests/golden/ui.json'); // jsdom's URL is not a file: URL
const UPDATE = import.meta.env.MODE === 'golden' || !!process.env.UPDATE_GOLDEN;
const golden = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const fresh = {};

async function sweepSimModule(mod, lang) {
  const { lessons } = await prepareModule(mod);
  const { root, engine } = await mountFresh(mod, lang);
  const ui = {};
  // keyed by the internal lesson id, so a reorder or new numbering keeps the keys
  lessons.forEach((l, i) => {
    flushSync(() => root.querySelector(`#nav button[data-go="${i}"]`).click());
    sweepSim(document, l.id, ui);
  });
  flushSync(() => root.querySelector('[data-act="guide"]').click());
  ui.guide = hash(root.querySelector('#guideBody').innerHTML);
  flushSync(() => root.querySelector('[data-act="review"]').click());
  ui.review = hash(root.querySelector('#guideBody').innerHTML);
  engine.destroy();
  return ui;
}

async function sweepLabModule(mod, lang) {
  const { root, engine } = await mountFresh(mod, lang);
  const ui = {};
  const count = root.querySelectorAll('#nav button[data-go]').length - 1;
  for (let i = 0; i < count; i++) {
    flushSync(() => root.querySelector(`#nav button[data-go="${i}"]`).click());
    sweepLab(document, engine.lesson, ui);
  }
  flushSync(() => root.querySelector(`#nav button[data-go="${count}"]`).click());
  ui.review = hash(root.querySelector('#intro').innerHTML + root.querySelector('#notes').innerHTML);
  ui.guide = hash(root.querySelector('#guideBody').innerHTML);
  engine.destroy();
  return ui;
}

// Each module in its source language, plus every language it has been translated to.
const RUNS = MODULES.flatMap(m =>
  ['bg', 'en']
    .filter(l => l === m.source || existsSync(resolve(`src/content/${l}/${m.slug}.json`)))
    .map(l => [`${m.slug}/${l}`, m, l]),
);

describe.each(RUNS)('%s', (key, m, lang) => {
  test('renders like the baseline', async () => {
    const ui =
      m.engine === 'sim' ? await sweepSimModule(m.slug, lang) : await sweepLabModule(m.slug, lang);
    fresh[key] = ui;
    if (UPDATE) return;
    expect(golden[key], `no baseline for ${key}: run npm run golden:update`).toBeTruthy();
    const bad = diffKeys(ui, golden[key]);
    if (bad.length && process.env.UI_DIFF) console.log(key, summarize(bad));
    expect(bad.slice(0, 30), `${bad.length} states differ from the baseline`).toEqual([]);
  });
});

afterAll(() => {
  if (!UPDATE) return;
  const next = { ...golden, ...fresh };
  writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.entries(next).sort())) + '\n');
});

/** "18|combo3|step2" … → { "18": { combo: 12, step: 3 } }, to see at a glance what changed. */
function summarize(keys) {
  const out = {};
  for (const k of keys) {
    const [lesson, state = ''] = k.split('|');
    const kind = state.replace(/[\d.:_-]+.*$/, '') || state || '·';
    (out[lesson] ??= {})[kind] = (out[lesson][kind] ?? 0) + 1;
  }
  return JSON.stringify(out);
}
