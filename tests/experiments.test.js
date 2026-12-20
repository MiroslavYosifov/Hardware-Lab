import { fireEvent } from '@testing-library/react';
import { expect, test } from 'vitest';
import { mountFresh } from './helpers.js';
import { loadLessons } from '../src/lessons/registry.js';
import {
  arenaTrace,
  coverageTrace,
  flashTrace,
  frameTrace,
  pipelineTrace,
} from '../src/lessons/project-traces.js';
import { missingKeys } from '../src/core/i18n.ts';

test('capstone traces reproduce the acceptance cases', () => {
  expect(pipelineTrace(false).rows.map(r => r[1])).toEqual([1, 2, 3, 5]);
  expect(pipelineTrace(false).rows.map(r => r.at(-1))).toEqual([5, 7, 8, 9]);
  expect(pipelineTrace(true).rows.map(r => r.at(-1))).toEqual([5, 6, 7, 8]);
  expect(arenaTrace(true).rows.at(-1).slice(2)).toEqual([96, 96]);
  expect(arenaTrace(false).rows.at(-1).slice(2)).toEqual([192, 64]);
  expect(flashTrace(false).rows.at(-1).slice(2)).toEqual(['abcdefGH', 8]);
  expect(flashTrace(true).rows.at(-1).slice(2)).toEqual(['abcdefH', 7]);
  expect(coverageTrace(false).rows.at(-1)).toEqual(['Σ', 2080, 2016, 0]);
  expect(coverageTrace(true).rows.at(-1)).toEqual(['Σ', 2080, 2080, 64]);
  const { rows } = frameTrace(60);
  expect(rows[0][3]).toBeCloseTo(29);
  expect(rows.at(-2)[3]).toBeCloseTo(37.3333);
  expect(rows.at(-1)[3]).toBeCloseTo(45.6667);
});

test.each(['cpu', 'ram', 'ssd', 'gpu', 'display'])(
  '%s experiments have working bilingual controls, theory and quizzes',
  async mod => {
    const { experiments, slugs } = await loadLessons(mod);
    expect(Object.keys(experiments)).toEqual(slugs.slice(5));
    for (const lang of ['bg', 'en']) {
      const { root, engine } = await mountFresh(mod, lang);
      const get = selector => root.querySelector(selector);
      try {
        for (const [slug, model] of Object.entries(experiments)) {
          const { a, b, calculate } = model;
          engine.go(slug);
          expect(engine.lesson).toBe(slug);
          expect(get('#study details').open).toBe(false);
          expect(get('#study details details p').textContent.length).toBeGreaterThan(30);
          const outcomes = a.flatMap(x => b.map(y => calculate(x, y)));
          expect(outcomes.every(Number.isFinite)).toBe(true);
          const choices = [...root.querySelectorAll('#check .choice')].map(
            btn => btn.lastElementChild.textContent,
          );
          expect(new Set(choices).size).toBe(3);
          expect(get('#lab').textContent).not.toMatch(/NaN|undefined|Infinity/);
          fireEvent.click(get('#lab [data-k="a"]'));
          fireEvent.click(get('#lab [data-k="b"]'));
          const result = Number(get('.experiment-value').textContent.replace(',', '.'));
          expect(result).toBeCloseTo(calculate(a[0], b[0]), 3);
          if (slug.endsWith('-project')) {
            const initial = get('.project-table').textContent;
            fireEvent.click(get('[data-k="mode"][data-v="1"]'));
            expect(get('.project-table').textContent).not.toBe(initial);
          }
        }
        expect(missingKeys()).toEqual([]);
      } finally {
        engine.destroy();
      }
    }
  },
);
