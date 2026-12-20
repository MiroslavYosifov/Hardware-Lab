import { fireEvent } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ripple, fullAdder, signed, trace } from '../src/lessons/arithmetic/model.ts';
import { mountFresh } from './helpers.js';
import { missingKeys, clearMissing } from '../src/core/i18n.ts';
import define from '../src/lessons/arithmetic/index.js';

test('all one-bit sums and carries', () => {
  for (const a of [0, 1])
    for (const b of [0, 1])
      for (const cin of [0, 1]) {
        const { sum, carry } = fullAdder(a, b, cin);
        expect(2 * carry + sum).toBe(a + b + cin);
        for (const [slug, value] of [
          ['and', a & b],
          ['or', a | b],
          ['xor', a ^ b],
        ]) {
          expect(trace(slug, { a, b, cin }, {}).value).toBe(value);
        }
      }
});

test('every byte pair, including unsigned borrow and signed overflow', () => {
  for (const sub of [true, false])
    for (let a = 0; a < 256; a++)
      for (let b = 0; b < 256; b++) {
        const { result, carry, overflow } = ripple(a, b, 8, sub);
        const total = a + (sub ? -b : b);
        const exact = signed(a) + (sub ? -signed(b) : signed(b));
        if (
          result !== (total & 255) ||
          carry !== Number(sub ? a >= b : total > 255) ||
          overflow !== Number(exact < -128 || exact > 127)
        ) {
          throw new Error([a, b, sub, result, carry, overflow].join(','));
        }
      }
});

test.each(['bg', 'en'])('complete lessons, probes and controls in %s', async lang => {
  clearMissing();
  const { root, engine } = await mountFresh('arithmetic', lang);
  const get = selector => root.querySelector(selector);
  try {
    for (const slug of define.slugs) {
      engine.go(slug);
      expect(get('.wires').children.length).toBeGreaterThan(1);
      expect(get('#lab').textContent).not.toContain('undefined');
    }
    engine.go('threshold');
    const slider = get('[data-range="voltage"]');
    for (const [v, bit] of [
      [8, '0'],
      [9, '?'],
      [19, '?'],
      [20, '1'],
    ]) {
      fireEvent.input(slider, { target: { value: v } });
      expect(get('.wire-value').textContent).toBe(bit);
    }
    engine.go('alu');
    for (const [op, n] of [14, 4, 1, 13, 12].entries()) {
      fireEvent.click(get('[data-k="op"][data-v="' + op + '"]'));
      fireEvent.click(get('[data-act="end"]'));
      expect(get('.wires [aria-current]').textContent).toContain('MUX');
      expect(get('.wire-value').textContent).toContain(n.toString(2).padStart(8, '0'));
    }
    expect(missingKeys()).toEqual([]);
  } finally {
    engine.destroy();
  }
});
