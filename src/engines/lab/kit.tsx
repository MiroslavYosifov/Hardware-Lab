import { scoped } from '../../core/i18n';
import { icons, ico, cat, child, rich, type Markup } from '../shared/markup';
import { num, arr, hex, fmt } from '../shared/format';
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
} from '../shared/drawing';
import type { Parts } from '../shared/drawing';

const tx = scoped('ui:');
export type State = Record<string, number>;
/** Starting state of a lesson. A few lessons also keep text or a log next to the numbers. */
export type InitialState = Record<string, number | string | number[]>;
type Quiz = [string, string[], number, string[]];
export interface LabLesson {
  name: string;
  title: string;
  lead: string;
  init: InitialState;
  /** null when the module draws the lesson with its own component (arithmetic). */
  render: (() => Markup) | null;
  why: string[];
  try: string;
  extra: [string, Markup];
  q: Quiz;
  group: string;
  slug?: string;
  max?: () => number;
  delay?: number;
  jump?: (step: number) => void;
  action?: (action: string) => void;
  change?: (key: string) => void;
  always?: boolean;
  keepStep?: string[];
  [option: string]: unknown;
}
interface Options {
  mod: string;
  unit: string;
  lessons: LabLesson[];
  narrow: MediaQueryList;
  binders: ((state: State) => void)[];
  isPlaying: () => boolean;
}
type Cell = Markup | [Markup, string];

// One kit per mount. Lessons and controls read the same active state.
export function createLabKit({ mod, unit, lessons, narrow, binders, isPlaying }: Options) {
  let s: State = {};
  binders.push(state => {
    s = state;
  });
  const segment = (key: string, values: [number, Markup][], label: string) => (
    <div className="segments" role="group" aria-label={label}>
      {cat(
        ...values.map(([v, t]) => (
          <button data-k={key} data-v={v} aria-pressed={s[key] === v}>
            {child(t)}
          </button>
        )),
      )}
    </div>
  );
  const range = (
    key: string,
    title: string,
    min: number,
    max: number,
    step = 1,
    unit = '',
    fmtFn = (x: number) => fmt(x, 3),
  ) => (
    <label className="slider">
      <span>
        {child(title)}
        <output>{fmtFn(s[key]) + unit}</output>
      </span>
      {/* Change events are handled by the enclosing laboratory. */}
      <input
        aria-label={title}
        data-range={key}
        type="range"
        min={min}
        max={max}
        step={step}
        aria-valuetext={fmtFn(s[key]) + unit}
        value={String(s[key])}
        onChange={() => {}}
      />
    </label>
  );
  const stats = (...data: [Markup, Markup, string?][]) => (
    <div className="stats">
      {cat(
        ...data.map(([label, value, cls = '']) => (
          <div className="stat">
            <span>{child(label)}</span>
            <b className={cls}>{child(value)}</b>
          </div>
        )),
      )}
    </div>
  );
  const ib = (a: string, i: keyof typeof icons, label: string, off = false) => (
    <button className="icon" data-act={a} title={label} aria-label={label} disabled={off || undefined}>
      {ico(i, 17)}
    </button>
  );
  const reset = () => ib('reset', 'reset', tx('lab.nachalni_nastroyki'));
  const tools = (max: number, options: { fast?: boolean; label?: string } = {}) => {
    const done = s.step >= max;
    return (
      <div className="playback">
        {ib('rewind', 'reset', tx('lab.varni_v_nachaloto'), !s.step && !isPlaying())}
        {ib('prev', 'back', tx('lab.predishna_stapka'), !s.step)}
        {ib(
          'play',
          isPlaying() ? 'pause' : 'play',
          isPlaying()
            ? tx('lab.pauza')
            : done
              ? tx('lab.pusni_otnachalo')
              : tx('lab.avtomatichno_izpalnenie'),
        )}
        {options.fast ? ib('end', 'end', tx('lab.kam_rezultata'), done) : ''}
        <button className="primary" data-act={done ? 'rewind' : 'next'}>
          {child(done ? tx('lab.otnachalo') : options.label || tx('lab.napred'))}{' '}
          {ico(done ? 'reset' : 'arrow', 16)}
        </button>
      </div>
    );
  };
  const strip = (seq: Markup[], kinds: string[] = []) => (
    <div
      className={`stepstrip ${seq.length >= 15 ? 'long' : ''}`}
      role="group"
      aria-label={tx('lab.izberi_stapka')}
    >
      {cat(
        ...seq.map((l, i) => (
          <button
            data-step={i + 1}
            className={`${i + 1 === s.step ? 'now' : i < s.step ? 'past' : ''} ${kinds[i] || ''}`}
            aria-label={tx('lab.stapka', { p0: i + 1, l: String(l), p1: kinds[i] || '' })}
            aria-current={s.step === i + 1 ? 'step' : undefined}
          >
            {child(l)}
          </button>
        )),
      )}
    </div>
  );
  const box = (inner: Markup, title: Markup, desc: Markup, buttons: Markup = '', cls = '') => (
    <section className="labbox" aria-label={tx('lab.interaktiven_model')}>
      <div className={`dark ${cls}`}>{child(inner)}</div>
      <div className="explain">
        <div className="msg" aria-live={isPlaying() ? 'off' : 'polite'} aria-atomic="true">
          <h3>{child(title)}</h3>
          <p>{child(desc)}</p>
        </div>
        {child(buttons)}
      </div>
    </section>
  );
  const panel = (title: Markup, content: Markup) => (
    <div className="plate stack sm">
      <div className="tiny">{child(title)}</div>
      {child(content)}
    </div>
  );
  const more = (title: Markup, body: Markup) => (
    <details className="more">
      <summary>
        {ico('code', 19)}
        {child(title)}
        <span className="chev">{ico('down')}</span>
      </summary>
      <div className="body">{child(body)}</div>
    </details>
  );
  const div = (className: string) => (inner: Markup) => <div className={className}>{child(inner)}</div>;
  const stack = (...rows: Markup[]) => div('stack')(cat(...rows));
  const row = (...rows: Markup[]) => div('row spread')(cat(...rows));
  const label = (t: Markup) => <span className="unit">{child(t)}</span>;
  const cue = div('cue');
  const status = (t: Markup) => <span className="status">{child(t)}</span>;
  const sbar = (left: Markup, right: Markup) => (
    <div className="scene-label">
      <span>{child(left)}</span>
      <b>{child(right)}</b>
    </div>
  );
  const controls = (...rows: Markup[]) => div('range-list')(cat(...rows));
  const stage = (x: Markup, cls = '') => div(`plate stack sm ${cls}`)(x);
  const code = div('state');
  /** Paragraphs of authored text; a '<pre>' block stays a block. */
  const p = (...ps: string[]) =>
    cat(...ps.map(v => (v.startsWith('<pre>') ? rich(v) : <p>{rich(v)}</p>)));
  const sel = (k: string, opts: (Markup | [number, Markup])[], name: string) =>
    segment(
      k,
      opts.map((t, i) => (Array.isArray(t) ? (t as [number, Markup]) : [i, t])),
      name,
    );
  const nodes = (list: Parts, cols = list.length) => (
    <div className="hlist" style={{ '--n': cols }}>
      {cat(
        ...list.map(([val, cls = '', subtitle = '']) => (
          <div className={`node ${cls}`}>
            <b>{child(val)}</b>
            {subtitle !== '' ? <span>{child(subtitle)}</span> : ''}
          </div>
        )),
      )}
    </div>
  );
  const duo = (a: Markup, b: Markup, equal = true) =>
    div(`figure-row ${equal ? 'equal' : ''}`)(cat(a, b));
  const track = (name: string, value: Markup, parts: Parts, max: number) => (
    <div className="track">
      {sbar(name, value)}
      {band(parts, max, name + ' ' + value)}
    </div>
  );
  const route = (labels: Markup[], step: number) => (
    <div className="route">
      {cat(
        ...labels.map((n, i) => (
          <button
            className={`routebtn ${i < step ? 'past' : ''}`}
            data-step={i}
            aria-current={step === i ? 'step' : undefined}
          >
            <span></span>
            {child(n)}
          </button>
        )),
      )}
    </div>
  );
  function table(head: Cell[], rows: Cell[][]) {
    const r = (vals: Cell[], cls = '') => (
      <div className={`trow ${cls}`} style={{ '--n': head.length }}>
        {cat(
          ...vals.map(v =>
            Array.isArray(v) ? <div className={v[1]}>{child(v[0])}</div> : <div>{child(v)}</div>,
          ),
        )}
      </div>
    );
    return (
      <div className="tablegrid">
        {r(head, 'head')}
        {cat(...rows.map(x => r(x)))}
      </div>
    );
  }
  const stepHead = (name: Markup, n: number) =>
    row(<div className="tag">{child(name)}</div>, status(tx('lab.stapka_2', { p0: s.step + 1, n })));
  const ticks = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  const defaultQ = (q: string, ch: string[], ans: number, a: string, b: string, c: string): Quiz => [
    q,
    ch,
    ans,
    [a, b, c],
  ];
  function lesson(
    name: string,
    title: string,
    lead: string,
    init: State,
    render: (() => Markup) | null,
    why: string[],
    task: string,
    extra: [string, Markup],
    q: Quiz,
    props: Record<string, unknown> = {},
  ) {
    const group = [
      tx('lab.ustroystvo'),
      tx('lab.mehanizmi'),
      tx('lab.mehanizmi'),
      tx('lab.prilozhenie'),
      tx('lab.prilozhenie'),
    ][lessons.length];
    lessons.push({ name, title, lead, init, render, why, try: task, extra, q, group, ...props });
  }
  type Phase = [Markup, Markup, Markup | (() => Markup)];
  function welcome(
    name: string,
    title: string,
    lead: string,
    diagram: (step: number) => Markup,
    phases: Phase[],
    why: string[],
    task: string,
    extra: [string, Markup],
    q: Quiz,
    custom: { init?: State; header?: () => Markup; opts?: Record<string, unknown> } = {},
  ) {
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
            <div className="hero-frame">{child(diagram(step))}</div>,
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
    cat,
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
    bind: (f: (state: State) => void) => binders.push(f),
  };
}
export type LabKit = ReturnType<typeof createLabKit>;
