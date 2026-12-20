import { fireEvent } from '@testing-library/react';
// Smoke test of the app shell (src/main.tsx): routing, landing page,
// language switch, URL sync and the untranslated notice.
import { describe, it, expect, beforeAll } from 'vitest';

const until = async (fn, ms = 10_000) => {
  const t0 = Date.now();
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + fn);
    await new Promise(r => setTimeout(r, 10));
  }
};
const app = () => document.getElementById('app');
const notice = () => document.getElementById('notice');
const nav = hash => {
  location.hash = hash;
};

describe('app shell', () => {
  beforeAll(async () => {
    localStorage.clear();
    document.head.replaceChildren();
    document.body.innerHTML = '<div id="app"></div>';
    history.replaceState(null, '', '#/en');
    await import('../src/main.tsx');
  });

  it('renders the landing page with path and deep dives', async () => {
    await until(() => app().querySelector('.cards'));
    const links = [...app().querySelectorAll('.card')].map(a => a.getAttribute('href'));
    expect(links).toEqual([
      '#/en/foundations',
      '#/en/electronics',
      '#/en/architecture',
      '#/en/systems',
      '#/en/runtime',
      '#/en/performance',
      '#/en/computer',
      '#/en/arithmetic',
      '#/en/cpu',
      '#/en/ram',
      '#/en/ssd',
      '#/en/gpu',
      '#/en/display',
    ]);
    expect(app().querySelectorAll('.lesson-list a')).toHaveLength(189);
    expect(document.documentElement.lang).toBe('en');
    expect(app().querySelector('.hero h1').textContent).toBe('From the transistor to the application');
  });

  it('opens a module and puts the first lesson in the URL', async () => {
    nav('#/en/systems');
    await until(() => location.hash.startsWith('#/en/systems/'));
    expect(location.hash).toBe('#/en/systems/virtual-memory');
    expect(document.title).toMatch(/Hardware Lab$/);
    // module 04 is fully translated → no fallback notice
    await new Promise(r => setTimeout(r, 50));
    expect(notice().hidden).toBe(true);
    expect(app().querySelector('#intro h1').textContent).toBe(
      'How does the MMU translate a virtual address?',
    );
  });

  it('shows a notice when a module is not translated yet', async () => {
    // Simulate an incomplete translation without relying on a gap in the course.
    const { loadModule } = await import('../src/core/content.js');
    const { en } = await loadModule('runtime');
    const first = Object.keys(en.lessons)[0];
    const original = en.lessons[first];
    en.lessons[first] = { ...original, title: undefined };
    try {
      nav('#/en/runtime/' + first);
      await until(() => !notice().hidden);
      expect(notice().textContent).toContain('Bulgarian');
      notice().querySelector('button').click();
      await until(() => notice().hidden);
      expect(notice().hidden).toBe(true);
    } finally {
      en.lessons[first] = original;
    }
  });

  it('moves between lessons via the URL and via the page', async () => {
    nav('#/en/systems');
    await until(() => location.hash.startsWith('#/en/systems/'));
    nav('#/en/systems/scheduling');
    await until(() => app().querySelector('#nav [aria-current="page"]')?.dataset.go === '2'); // scheduling is lesson 3
    const next = await until(() => app().querySelector('#bottom .forward[data-go]'));
    next.click();
    await until(() => location.hash !== '#/en/systems/scheduling');
    expect(location.hash).toMatch(/^#\/en\/systems\/[a-z-]+$/);
  });

  it('switches language and keeps the lesson', async () => {
    const before = location.hash.split('/').pop();
    app().querySelector('[data-act="lang"]').click();
    await until(() => location.hash.startsWith('#/bg/'));
    expect(location.hash).toBe('#/bg/systems/' + before);
    await until(
      () => document.documentElement.lang === 'bg' && app().querySelector('[data-act="lang"]'),
    );
    expect(JSON.parse(localStorage.getItem('hardware-lab.v1')).lang).toBe('bg');
    await new Promise(r => setTimeout(r, 50));
    expect(notice().hidden).toBe(true); // BG source text is complete
  });

  it('opens a lab module (deep dive) and the foundations', async () => {
    nav('#/bg/cpu');
    await until(() => location.hash.startsWith('#/bg/cpu/'));
    expect(location.hash).toBe('#/bg/cpu/inside-the-core');
    nav('#/en/foundations/logic-gates');
    await until(
      () => document.documentElement.lang === 'en' && app().querySelector('[data-act="lang"]'),
    );
    await new Promise(r => setTimeout(r, 50));
    expect(location.hash).toBe('#/en/foundations/logic-gates');
  });

  it('keeps notes for lab lessons and links related lessons', async () => {
    nav('#/bg/cpu/pipeline');
    await until(
      () =>
        app().querySelector('#trail')?.textContent.startsWith('CPU · 02') &&
        app().querySelector('#thought'),
    );
    const area = app().querySelector('#thought');
    fireEvent.change(area, { target: { value: 'Конвейерът припокрива етапите.' } });
    expect(JSON.parse(localStorage.getItem('hardware-lab.v1')).notes['cpu/pipeline']).toBe(
      'Конвейерът припокрива етапите.',
    );
    const link = app().querySelector('.seealso a');
    expect(link.getAttribute('href')).toBe('#/bg/electronics/out-of-order-core');
    link.click(); // jsdom does not follow hash links on click
    nav(link.getAttribute('href'));
    await until(() => app().querySelector('#nav [aria-current="page"]')?.dataset.go === '4');
    expect(app().querySelector('.seealso a').getAttribute('href')).toBe('#/bg/cpu/pipeline');
  });

  it('keeps the half adder and quiz progress when switching to English', async () => {
    nav('#/bg/arithmetic/half-adder');
    await until(() => app().querySelector('.adder-map'));
    expect(app().querySelector('.wire-value').textContent).toContain('10₂');
    app().querySelector('[data-k="a"][data-v="0"]').click();
    await until(() => app().querySelector('.wire-value').textContent.includes('01₂'));
    expect(app().querySelector('.wire-value').textContent).toContain('01₂');
    app().querySelector('[data-answer="2"]').click();
    app().querySelector('[data-act="lang"]').click();
    await until(
      () => app().querySelector('#intro h1')?.textContent === 'How do two gates add two bits?',
    );
    expect(location.hash).toBe('#/en/arithmetic/half-adder');
    expect(app().querySelector('#score').textContent).toBe('1 / 15');
    expect(notice().hidden).toBe(true);
  });

  it('returns to the current topic, resumes the exact lesson and lists individual lessons', async () => {
    const back = app().querySelector('#mobile .all-topics');
    expect(back.textContent.trim()).toBe('All topics');
    nav(back.getAttribute('href'));
    await until(() => document.activeElement.id === 'topic-arithmetic');
    expect(app().querySelector('.hero .primary').getAttribute('href')).toBe(
      '#/en/arithmetic/half-adder',
    );
    app().querySelector('[data-section="deep"]').click();
    expect(document.activeElement.id).toBe('deep');
    const list = app().querySelector('#topic-systems + details');
    list.querySelector('summary').click();
    expect(list.open).toBe(true);
    nav(list.querySelector('a').getAttribute('href').replace('/en/', '/bg/'));
    await until(() => app().querySelector('aside .all-topics'));
    expect(location.hash).toBe('#/bg/systems/virtual-memory');
    const desktop = app().querySelector('aside .all-topics');
    expect(desktop.textContent.trim()).toBe('Всички теми');
    nav(desktop.getAttribute('href'));
    await until(() => document.activeElement.id === 'topic-systems');
    expect(app().querySelector('.hero .primary').getAttribute('href')).toBe(
      '#/bg/systems/virtual-memory',
    );
  });

  it('handles unknown routes', async () => {
    nav('#/bg/nope');
    await until(() => app().textContent.includes('Страницата не е намерена'));
    nav('#/xx/whatever');
    await until(() => location.hash === '#/bg');
    await until(() => app().querySelector('.cards'));
  });
});
