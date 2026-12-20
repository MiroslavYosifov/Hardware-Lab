// Lesson models: for every combination of settings, the rows a model produces
// (as translation keys + arguments, so wording changes don't matter) and the
// set of settings that solve its challenge must match tests/golden/models.json.
// The baseline was taken when the port matched the legacy pages exactly.
import { describe, test, expect, afterAll } from 'vitest';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { hash } from './driver.mjs';
import { prepareModule } from '../src/app/open.js';
import { setLang, setKeyMode } from '../src/core/i18n.js';
import { MODULES } from '../src/lessons/registry.js';

const FILE = resolve('tests/golden/models.json');
const UPDATE = import.meta.env.MODE === 'golden' || !!process.env.UPDATE_GOLDEN;
const golden = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const fresh = {};

describe.each(MODULES.filter(m => m.engine === 'sim').map(m => [m.slug]))('%s', mod => {
  test('models and challenge answers match the baseline', async () => {
    setLang('bg');
    const { lessons } = await prepareModule(mod);
    setKeyMode(true);
    const got = {};
    try {
      for (const l of lessons.filter(x => x.model)) {
        got[l.id] = {
          hash: hash(JSON.stringify(l.combos.map(c => l.model(...c)))),
          pass: l.combos.filter(c => l.test(c)).map(c => c.join('')),
        };
      }
    } finally { setKeyMode(false); }
    fresh[mod] = got;
    if (UPDATE) return;
    expect(golden[mod], `no baseline for ${mod}: run npm run golden:update`).toBeTruthy();
    expect(got).toEqual(golden[mod]);
  });
});

afterAll(() => {
  if (UPDATE) writeFileSync(FILE, JSON.stringify({ ...golden, ...fresh }, null, 1) + '\n');
});
