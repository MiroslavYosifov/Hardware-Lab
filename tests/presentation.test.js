import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { createElement } from 'react';
import { TopicCard } from '../src/features/catalog/TopicCard';
import { applyViewStyles } from '../src/app/styles.js';
import base from '../src/styles/index.css?inline';

it('renders lesson names as text, not markup', () => {
  const name = '<img src=x>';
  const { container } = render(
    createElement(TopicCard, {
      language: 'en',
      topic: { slug: 'cpu', num: 'CPU', solved: 0, lessons: [{ name, url: '#/en/cpu', solved: false }] },
    }),
  );
  expect(container.querySelector('.lesson-list a').textContent).toContain(name);
  expect(container.querySelector('img')).toBeNull();
});
describe('course styles', () => {
  it('ships the theme and common widgets once, with separate overrides for each engine', () => {
    expect(base).toContain('--heading-scale');
    expect(base).toContain('data-corners');
    expect(base).toContain('data-theme');
    expect(base).toContain('.topic-card');
    const style = document.getElementById('engine-css');
    applyViewStyles({ engine: 'sim' });
    expect(style.textContent).toContain('.machine');
    expect(style.textContent).not.toContain('.logic-board');
    applyViewStyles({ engine: 'lab', deep: true });
    expect(style.textContent).toContain('.logic-board');
    expect(style.textContent).not.toContain('.machine');
    expect(style.textContent).not.toContain('.topic-card');
    applyViewStyles({ engine: 'lab', deep: false });
    expect(style.textContent).toBe('');
  });
});
