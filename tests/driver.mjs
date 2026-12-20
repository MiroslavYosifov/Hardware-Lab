// Black-box UI driver shared by the golden capture (legacy pages) and the
// parity tests (new app). It only uses the DOM contract both versions share:
// #intro/#lab/#notes/#check containers and data-* buttons.
import { createHash } from 'node:crypto';
import { flushSync } from 'react-dom';

export const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 16);

const inner = (doc, q) => doc.querySelector(q)?.innerHTML ?? '';
const snap = (doc, ...qs) => hash(qs.map(q => inner(doc, q)).join('\u0000'));

function click(doc, q) {
  const el = doc.querySelector(q);
  if (!el || el.disabled) return false;
  flushSync(() => el.click());
  return true;
}

function cartesian(sizes) {
  return sizes.reduce((acc, n) => acc.flatMap(a => Array.from({ length: n }, (_, i) => [...a, i])), [[]]);
}

/** Sweep one lesson of the "sim" engine (systems course). */
export function sweepSim(doc, key, out) {
  out[`${key}|init`] = snap(doc, '#intro', '#lab', '#notes', '#check', '#feedback');
  if (doc.querySelector('#asm')) return sweepMachine(doc, key, out);

  // glossary term dialogs + example
  const terms = [...doc.querySelectorAll('#intro button[data-term]')].map(b => b.dataset.term);
  terms.forEach((t, i) => {
    click(doc, `#intro button[data-term="${t}"]`);
    out[`${key}|term${i}`] = snap(doc, '#guidetitle', '#guideBody');
  });
  if (click(doc, '#intro button[data-act="example"]')) out[`${key}|example`] = snap(doc, '#guidetitle', '#guideBody');

  // prediction then jump to the end
  if (click(doc, '#lab button[data-predict]')) {
    out[`${key}|predict`] = snap(doc, '#lab');
    click(doc, '#lab button[data-act="end"]');
    out[`${key}|predict-end`] = snap(doc, '#lab');
  }
  click(doc, '#notes button[data-act="hint"]');
  out[`${key}|hint`] = snap(doc, '#notes');

  const sizes = [...doc.querySelectorAll('#lab .settings .field')].map(f => f.querySelectorAll('button[data-opt]').length);
  for (const combo of cartesian(sizes)) {
    combo.forEach((v, i) => click(doc, `#lab button[data-opt="${i}"][data-val="${v}"]`));
    const steps = doc.querySelectorAll('#lab .path button[data-step]').length;
    for (let k = 0; k < steps; k++) {
      click(doc, `#lab .path button[data-step="${k}"]`);
      out[`${key}|${combo.join('')}|${k}`] = snap(doc, '#lab', '#notes');
    }
  }
  click(doc, '#notes button[data-act="baseline"]');
  click(doc, '#notes button[data-act="verify"]');
  out[`${key}|verify`] = snap(doc, '#lab', '#notes');
  sweepRecap(doc, key, out);
}

/** Lesson template recap (takeaways, where you meet this, quiz): first view and every answer. */
function sweepRecap(doc, key, out) {
  if (!inner(doc, '#recap')) return;
  out[`${key}|recap`] = snap(doc, '#recap');
  const n = doc.querySelectorAll('#recap button[data-answer]').length;
  for (let i = 0; i < n; i++) {
    click(doc, `#recap button[data-answer="${i}"]`);
    out[`${key}|quiz${i}`] = snap(doc, '#recap');
  }
}

function sweepMachine(doc, key, out) {
  for (let p = 0; p < 4; p++) {
    for (let w = 0; w < 4; w++) {
      click(doc, `#lab button[data-program="${p}"]`);
      click(doc, `#lab button[data-wire="${w}"]`);
      let k = 0;
      out[`${key}|p${p}w${w}|${k}`] = snap(doc, '#lab', '#notes', '#check');
      while (click(doc, '#lab button[data-act="next"]') && !doc.querySelector('#lab button[data-act="end"]')?.disabled && k < 900) {
        k++;
        out[`${key}|p${p}w${w}|${k}`] = snap(doc, '#lab');
      }
      out[`${key}|p${p}w${w}|end`] = snap(doc, '#lab', '#notes');
    }
  }
  click(doc, '#lab button[data-program="0"]');
  click(doc, '#lab button[data-wire="0"]');
  click(doc, '#notes button[data-act="verify"]');
  out[`${key}|verify`] = snap(doc, '#notes', '#check');
}

const PLAYBACK = new Set(['play', 'next', 'prev', 'rewind', 'end', 'reset']);

/** Sweep one lesson of the "lab" engine (foundations + component deep dives). */
export function sweepLab(doc, key, out) {
  out[`${key}|init`] = snap(doc, '#intro', '#lab', '#notes', '#check');
  const steps = [...new Set([...doc.querySelectorAll('#lab button[data-step]')].map(b => b.dataset.step))];
  for (const s of steps) {
    click(doc, `#lab button[data-step="${s}"]`);
    out[`${key}|step${s}`] = snap(doc, '#lab');
  }
  const segs = [...doc.querySelectorAll('#lab button[data-k]')].map(b => [b.dataset.k, b.dataset.v]);
  for (const [k, v] of segs) {
    if (click(doc, `#lab button[data-k="${k}"][data-v="${v}"]`)) out[`${key}|seg-${k}-${v}`] = snap(doc, '#lab');
  }
  const ranges = [...doc.querySelectorAll('#lab input[data-range]')].map(i => [i.dataset.range, i.min, i.max]);
  for (const [r, min, max] of ranges) {
    for (const v of [min, max]) {
      const el = doc.querySelector(`#lab input[data-range="${r}"]`);
      if (!el) continue;
      // Use the browser setter so React observes the same change as a pointer drag.
      const win = el.ownerDocument.defaultView;
      Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(el, v);
      flushSync(() => el.dispatchEvent(new win.Event('input', { bubbles: true })));
      out[`${key}|range-${r}-${v}`] = snap(doc, '#lab');
    }
  }
  const acts = [...new Set([...doc.querySelectorAll('#lab button[data-act]')].map(b => b.dataset.act))].filter(a => !PLAYBACK.has(a));
  for (const a of acts) {
    if (click(doc, `#lab button[data-act="${a}"]`)) out[`${key}|act-${a}`] = snap(doc, '#lab');
  }
  const answers = doc.querySelectorAll('#check button[data-answer]').length;
  for (let i = 0; i < answers; i++) {
    click(doc, `#check button[data-answer="${i}"]`);
    out[`${key}|answer${i}`] = snap(doc, '#check');
    click(doc, '#check button[data-act="again"]');
  }
}

/** Browser APIs jsdom lacks; installed before page scripts run. */
export function installStubs(window) {
  window.matchMedia ??= q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  window.CSS ??= { escape: s => String(s).replace(/["\\\]\[]/g, '\\$&') };
  const D = window.HTMLDialogElement?.prototype;
  if (D) {
    if (typeof D.showModal !== 'function') D.showModal = function () { this.open = true; };
    if (typeof D.close !== 'function') D.close = function () { this.open = false; };
  }
}
