import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../src/app/template.js';
import { applyViewStyles } from '../src/app/styles.js';
import base from '../src/styles/index.css?inline';

describe('HTML templates', () => {
  it('escapes values, leaves component markup intact and never expands nested fields', () => {
    const html = renderTemplate('<p title="{{title}}">{{{body}}}</p>', {
      title: '"<script>&{{title}}',
      body: '<b>OK</b>',
    });
    expect(html).toBe('<p title="&quot;&lt;script&gt;&amp;{{title}}"><b>OK</b></p>');
    expect(() => renderTemplate('{{missing}}', {})).toThrow('missing');
  });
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
