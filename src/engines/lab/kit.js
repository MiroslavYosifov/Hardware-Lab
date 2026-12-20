import { scoped } from '../../core/i18n.ts';
import { icons, ico } from '../shared/markup.js';
import { num, arr, hex, fmt } from '../shared/format.js';
import {
  svg,
  band,
  legend,
  M,
  G,
  B,
  W,
  D,
  F,
  N,
  rect,
  dot,
  line,
  txt,
  defs,
  pins,
  screw,
  pad,
} from '../shared/drawing.js';

const tx = scoped('ui:');
// One kit per mount. Lessons and controls read the same active state.
export function createLabKit({ mod, unit, lessons, narrow, binders, isPlaying }) {
  let s;
  binders.push(state => {
    s = state;
  });
  const segment = (key, values, label) =>
    `<div class="segments" role="group" aria-label="${label}">${values.map(([v, t]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${s[key] === v}">${t}</button>`).join('')}</div>`;
  const range = (key, title, min, max, step = 1, unit = '', fmtFn = x => fmt(x, 3)) =>
    `<label class="slider"><span>${title}<output>${fmtFn(s[key])}${unit}</output></span><input aria-label="${title}" data-range="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}" aria-valuetext="${fmtFn(s[key])}${unit}"></label>`;
  const stats = (...data) =>
    `<div class="stats">${data.map(([label, value, cls = '']) => `<div class="stat"><span>${label}</span><b class="${cls}">${value}</b></div>`).join('')}</div>`;
  const ib = (a, i, label, off = false) =>
    `<button class="icon" data-act="${a}" title="${label}" aria-label="${label}" ${off ? 'disabled' : ''}>${ico(i, 17)}</button>`;
  const reset = () => ib('reset', 'reset', tx('lab.nachalni_nastroyki'));
  const tools = (max, options = {}) =>
    `<div class="playback">${ib('rewind', 'reset', tx('lab.varni_v_nachaloto'), !s.step && !isPlaying())}${ib('prev', 'back', tx('lab.predishna_stapka'), !s.step)}${ib('play', isPlaying() ? 'pause' : 'play', isPlaying() ? tx('lab.pauza') : s.step >= max ? tx('lab.pusni_otnachalo') : tx('lab.avtomatichno_izpalnenie'))}${options.fast ? ib('end', 'end', tx('lab.kam_rezultata'), s.step >= max) : ''}<button class="primary" data-act="${s.step >= max ? 'rewind' : 'next'}">${s.step >= max ? tx('lab.otnachalo') : options.label || tx('lab.napred')} ${ico(s.step >= max ? 'reset' : 'arrow', 16)}</button></div>`;
  const strip = (seq, kinds = []) =>
    `<div class="stepstrip ${seq.length >= 15 ? 'long' : ''}" role="group" aria-label="${tx('lab.izberi_stapka')}">${seq.map((l, i) => `<button data-step="${i + 1}" class="${i + 1 === s.step ? 'now' : i < s.step ? 'past' : ''} ${kinds[i] || ''}" aria-label="${tx('lab.stapka', { p0: i + 1, l, p1: kinds[i] || '' })}" ${s.step === i + 1 ? 'aria-current="step"' : ''}>${l}</button>`).join('')}</div>`;
  const box = (inner, title, desc, buttons = '', cls = '') =>
    `<section class="labbox" aria-label="${tx('lab.interaktiven_model')}"><div class="dark ${cls}">${inner}</div><div class="explain"><div class="msg" aria-live="${isPlaying() ? 'off' : 'polite'}" aria-atomic="true"><h3>${title}</h3><p>${desc}</p></div>${buttons}</div></section>`;
  function panel(title, content) {
    return `<div class="plate stack sm"><div class="tiny">${title}</div>${content}</div>`;
  }
  const more = (title, body) =>
    `<details class="more"><summary>${ico('code', 19)}${title}<span class="chev">${ico('down')}</span></summary><div class="body">${body}</div></details>`;
  const stack = (...rows) => `<div class="stack">${rows.join('')}</div>`;
  const row = (...rows) => `<div class="row spread">${rows.join('')}</div>`;
  const label = t => `<span class="unit">${t}</span>`;
  const cue = t => `<div class="cue">${t}</div>`;
  const status = t => `<span class="status">${t}</span>`;
  const sbar = (left, right) => `<div class="scene-label"><span>${left}</span><b>${right}</b></div>`;
  const controls = (...rows) => `<div class="range-list">${rows.join('')}</div>`;
  const stage = (x, cls = '') => `<div class="plate stack sm ${cls}">${x}</div>`;
  const code = t => `<div class="state">${t}</div>`;
  const p = (...ps) => ps.map(v => (v.startsWith('<pre>') ? v : `<p>${v}</p>`)).join('');
  const sel = (k, opts, name) =>
    segment(
      k,
      opts.map((t, i) => (Array.isArray(t) ? t : [i, t])),
      name,
    );
  const nodes = (list, cols = list.length) =>
    `<div class="hlist" style="--n:${cols}">${list.map(([val, cls = '', subtitle = '']) => `<div class="node ${cls}"><b>${val}</b>${subtitle !== '' ? `<span>${subtitle}</span>` : ''}</div>`).join('')}</div>`;
  const duo = (a, b, equal = true) => `<div class="figure-row ${equal ? 'equal' : ''}">${a}${b}</div>`;
  const track = (name, value, parts, max) =>
    `<div class="track">${sbar(name, value)}${band(parts, max, name + ' ' + value)}</div>`;
  const route = (labels, step) =>
    `<div class="route">${labels.map((n, i) => `<button class="routebtn ${i < step ? 'past' : ''}" data-step="${i}" ${step === i ? 'aria-current="step"' : ''}><span></span>${n}</button>`).join('')}</div>`;
  function table(head, rows) {
    const r = (vals, cls = '') =>
      `<div class="trow ${cls}" style="--n:${head.length}">${vals.map(v => (Array.isArray(v) ? `<div class="${v[1]}">${v[0]}</div>` : `<div>${v}</div>`)).join('')}</div>`;
    return `<div class="tablegrid">${r(head, 'head')}${rows.map(x => r(x)).join('')}</div>`;
  }
  const stepHead = (name, n) =>
    row(`<div class="tag">${name}</div>`, status(tx('lab.stapka_2', { p0: s.step + 1, n })));
  const ticks = n => Array.from({ length: n }, (_, i) => i + 1);
  const defaultQ = (q, ch, ans, a, b, c) => [q, ch, ans, [a, b, c]];
  function lesson(name, title, lead, init, render, why, task, extra, q, props = {}) {
    const group = [
      tx('lab.ustroystvo'),
      tx('lab.mehanizmi'),
      tx('lab.mehanizmi'),
      tx('lab.prilozhenie'),
      tx('lab.prilozhenie'),
    ][lessons.length];
    lessons.push({ name, title, lead, init, render, why, try: task, extra, q, group, ...props });
  }
  function welcome(name, title, lead, diagram, phases, why, task, extra, q, custom = {}) {
    lesson(
      name,
      title,
      lead,
      { step: 0, ...custom.init },
      () => {
        const step = s.step,
          phase = phases[step];
        return box(
          stack(
            custom.header
              ? custom.header()
              : stepHead(tx('lab.ustroystvo_unit', { unit }), phases.length),
            `<div class="hero-frame">${diagram(step)}</div>`,
            route(
              phases.map(x => x[0]),
              step,
            ),
          ),
          phase[1],
          typeof phase[2] === 'function' ? phase[2]() : phase[2],
          tools(phases.length - 1),
          'map',
        );
      },
      why,
      task,
      extra,
      q,
      { max: () => phases.length - 1, delay: 5100, ...(custom.opts || {}) },
    );
  }

  return {
    lessons,
    lesson,
    welcome,
    narrow,
    segment,
    range,
    stats,
    ib,
    reset,
    tools,
    strip,
    box,
    panel,
    more,
    stack,
    row,
    label,
    cue,
    status,
    sbar,
    controls,
    stage,
    code,
    p,
    sel,
    nodes,
    duo,
    track,
    route,
    table,
    stepHead,
    ticks,
    defaultQ,
    ico,
    num,
    arr,
    hex,
    fmt,
    svg,
    band,
    legend,
    M,
    G,
    B,
    W,
    D,
    F,
    N,
    rect,
    dot,
    line,
    txt,
    defs,
    pins,
    screw,
    pad,
    icons,
    tx: scoped('mod:' + mod + ':'),
    bind: f => binders.push(f),
  };
}
