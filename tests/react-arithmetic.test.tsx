import { act, fireEvent, render } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ArithmeticLab } from '../src/features/arithmetic/ArithmeticLab';

test.each(['half-adder', 'full-adder'])('%s responds to every input combination', slug => {
  const view = render(<ArithmeticLab slug={slug} />);
  try {
    const bit = (key: string, value: number) =>
      fireEvent.click(view.container.querySelector(`[data-k="${key}"][data-v="${value}"]`)!);
    const full = slug === 'full-adder';
    for (const a of [0, 1])
      for (const b of [0, 1])
        for (const cin of full ? [0, 1] : [0]) {
          bit('a', a);
          bit('b', b);
          if (full) bit('cin', cin);
          const total = a + b + cin;
          const diagram = view.container.querySelector('.adder-map')!;
          expect(diagram.textContent).toContain('S=' + (total % 2));
          expect(diagram.textContent).toContain('C=' + Math.floor(total / 2));
          expect(view.container.querySelector('.wire-value')?.textContent).toBe(
            'CS = ' + total.toString(2).padStart(2, '0') + '₂ = ' + total,
          );
        }
  } finally {
    view.unmount();
  }
});

test('manual probe selection pauses playback, navigation restores inputs and releases timers', () => {
  vi.useFakeTimers();
  const view = render(
    <div id="lab">
      <ArithmeticLab slug="full-adder" />
    </div>,
  );
  const click = (selector: string) => fireEvent.click(view.container.querySelector(selector)!);
  const step = () => view.container.querySelector('[aria-current="step"]')?.getAttribute('data-step');
  const tick = () =>
    act(() => {
      vi.advanceTimersByTime(3200);
    });
  try {
    click('[data-k="cin"][data-v="0"]');
    click('[data-act="play"]');
    tick();
    expect(step()).toBe('1');
    click('[data-step="3"]');
    tick();
    expect(step()).toBe('3');
    click('[data-act="play"]');
    view.rerender(
      <div id="lab">
        <ArithmeticLab slug="half-adder" />
      </div>,
    );
    tick();
    expect(step()).toBe('0');
    view.rerender(
      <div id="lab">
        <ArithmeticLab slug="full-adder" />
      </div>,
    );
    expect(step()).toBe('3');
    expect(
      view.container.querySelector('[data-k="cin"][aria-pressed=true]')?.getAttribute('data-v'),
    ).toBe('0');
    click('[data-act="play"]');
    tick();
    expect(step()).toBe('4');
    expect(view.container.querySelector('.msg')?.getAttribute('aria-live')).toBe('polite');
    click('[data-act="reset"]');
    expect(step()).toBe('0');
    expect(
      view.container.querySelector('[data-k="cin"][aria-pressed=true]')?.getAttribute('data-v'),
    ).toBe('1');
  } finally {
    view.unmount();
    vi.useRealTimers();
  }
});
