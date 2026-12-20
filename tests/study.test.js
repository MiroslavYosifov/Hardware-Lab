import { fireEvent } from '@testing-library/react';
import { expect, test } from 'vitest';
import { mountFresh } from './helpers.js';
import { simulate, amat } from '../src/models/cache';
import bg from '../src/content/bg/study.json';
import en from '../src/content/en/study.json';

const config = { kib: 32, line: 64, ways: 8, base: 0x12345678, stride: 4096, count: 9 };

test('address fields, set conflicts and LRU victims match the worked example', () => {
  const trace = simulate(config);
  expect(trace).toMatchObject({ sets: 64, tag: 20, index: 6, offset: 6, misses: 18 });
  expect(trace.rows[0]).toMatchObject({ tag: 0x12345, set: 25, offset: 56, hit: false });
  expect(trace.rows[8].victim).toBe(0x12345);
  expect(simulate({ ...config, kib: 64 }).misses).toBe(9);
  expect(simulate({ ...config, count: 8 }).misses).toBe(8);
  expect(simulate({ ...config, stride: 4160 }).misses).toBe(9);
  expect(simulate({ ...config, base: 0xffffffff, stride: 1 }).rows[1].address).toBe(0);
});

test('mean times cross at 50 ns', () => {
  expect(amat(1, 5, 80)).toBe(5);
  expect(amat(2, 3, 80)).toBe(4.4);
  expect(amat(1, 5, 50)).toBe(amat(2, 3, 50));
  expect(amat(1, 5, 40)).toBeLessThan(amat(2, 3, 40));
});

test.each([
  ['bg', bg],
  ['en', en],
])('theory and solutions start collapsed and follow navigation in %s', async (lang, data) => {
  const modules = new Set(Object.keys(data.lessons).map(k => k.split('/')[0]));
  for (const mod of modules) {
    const { root, engine } = await mountFresh(mod, lang);
    try {
      for (const [key, lesson] of Object.entries(data.lessons)) {
        const [module, slug] = key.split('/');
        if (module !== mod) continue;
        engine.go(slug);
        const panel = root.querySelector('#study details');
        expect(panel.open, key).toBe(false);
        panel.querySelector('summary').click();
        expect(panel.open).toBe(true);
        expect(panel.textContent).toContain(lesson.formula);
        expect(panel.querySelector('details').open).toBe(false);
        for (const text of Object.values(lesson)) expect(panel.textContent).toContain(text);
        expect(panel.querySelector('summary').textContent).toContain(data.labels.more);
        if (key === 'cpu/cache-organization') {
          const set = (name, value) => {
            const field = panel.querySelector('[name="' + name + '"]');
            fireEvent.change(field, { target: { value } });
          };
          set('base', 'zz');
          expect(panel.textContent).toContain(data.experiment.invalid);
          set('base', '0');
          set('count', '8');
          expect(panel.querySelector('.study-trace output').textContent).toContain('8 / 16');
          set('penalty', '50');
          expect(panel.querySelector('.study-times').textContent).toContain(data.experiment.tie);
          engine.go('review');
          expect(root.querySelector('#study').childElementCount).toBe(0);
        }
      }
    } finally {
      engine.destroy();
    }
  }
});
