import { fireEvent } from '@testing-library/react';
import { expect, test } from 'vitest';
import { mountFresh } from './helpers.js';
import { Home } from '../src/features/catalog/Home';
import { loadCatalog } from '../src/features/catalog/catalog';
import { loadUi } from '../src/core/content.js';
import { createElement } from 'react';
import { render } from '@testing-library/react';
import { setLang } from '../src/core/i18n.ts';
import { loadModule } from '../src/core/content.js';
import { createLocalStore } from '../src/store/progress.ts';
import bg from '../src/content/bg/study.json';
import en from '../src/content/en/study.json';

test.each([
  ['bg', bg],
  ['en', en],
])('all component lessons have titles, routes, theory and reading in %s', async (lang, data) => {
  setLang(lang);
  const root = document.createElement('div');
  await loadUi();
  render(
    createElement(Home, { language: lang, catalog: await loadCatalog(lang), store: createLocalStore() }),
    { container: root },
  );
  for (const mod of ['cpu', 'ram', 'ssd', 'gpu', 'display']) {
    const list = root.querySelector('#topic-' + mod + ' + details');
    list.querySelector('summary').click();
    expect(list.open).toBe(true);
    const links = [...list.querySelectorAll('ol a')];
    expect(links).toHaveLength({ cpu: 25, ram: 20, ssd: 17, gpu: 24, display: 18 }[mod]);
    const content = (await loadModule(mod))[lang];
    for (const [i, [slug, lesson]] of Object.entries(content.lessons).entries()) {
      expect(lesson.name.trim().length).toBeGreaterThan(0);
      expect(links[i].textContent).toContain(lesson.name);
      expect(links[i].getAttribute('href')).toBe('#/' + lang + '/' + mod + '/' + slug);
      if (i < 5) expect(data.lessons[mod + '/' + slug]).toBeDefined();
      else {
        expect(lesson.concept.length).toBeGreaterThan(60);
        expect(lesson.investigate.length).toBeGreaterThan(30);
      }
      expect(lesson.sources.length).toBeGreaterThan(0);
    }
  }
});

test.each([
  ['cpu', 'branch-prediction'],
  ['ram', 'ddr-timings'],
  ['ssd', 'iops-queues'],
  ['gpu', 'sprites-frames'],
  ['display', 'input-latency'],
])('%s controls reproduce the numerical exercise', async (mod, slug) => {
  const { root, engine } = await mountFresh(mod, 'en');
  const get = selector => root.querySelector('#lab ' + selector);
  const values = () => [...root.querySelectorAll('#lab .stat b')].map(el => el.textContent);
  const choose = (key, n) => fireEvent.click(get('[data-k="' + key + '"][data-v="' + n + '"]'));
  const adjust = (key, n) => {
    const el = get('[data-range="' + key + '"]');
    fireEvent.input(el, { target: { value: n } });
  };
  try {
    engine.go(slug);
    if (mod === 'cpu') {
      choose('mode', 2);
      fireEvent.click(get('[data-step="12"]'));
      expect(values()).toEqual(['6', '6', '24']);
      choose('bits', 2);
      expect(values()).toEqual(['8', '4', '16']);
      adjust('penalty', 10);
      expect(values()[2]).toBe('40');
    } else if (mod === 'ram') {
      expect(get('.cue').textContent).toContain('1.333 ns');
      adjust('speed', 4800);
      adjust('cl', 24);
      choose('ch', 2);
      expect(values()[2]).toBe('10 ns');
      expect(get('.cue').textContent).toContain('0.833 ns');
    } else if (mod === 'ssd') {
      choose('size', 128);
      adjust('qd', 8);
      expect(values()).toEqual(['26703', '299.6 µs', '100%']);
    } else if (mod === 'gpu') {
      choose('atlas', 1);
      choose('target', 120);
      expect(get('.msg h3').textContent).toContain('Over budget');
      adjust('layers', 1);
      expect(get('.msg h3').textContent).toContain('Within 8.33 ms');
    } else {
      adjust('phase', 0);
      adjust('render', 16.5);
      expect(values()[2]).toBe('29 ms');
      adjust('render', 17);
      expect(values()[2]).toBe('45.67 ms');
      adjust('y', 0);
      expect(values()[2]).toBe('37.33 ms');
    }
  } finally {
    engine.destroy();
  }
});
