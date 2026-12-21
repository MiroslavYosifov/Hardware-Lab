// Shared drawing and formatting helpers for the "sim" lessons.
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
import { icons, ico, cat, child, joined, type Markup } from '../shared/markup';
import { num, arr, hex, fmt } from '../shared/format';
import { scoped } from '../../core/i18n';
import type { Row, Run, SimTopic } from '../../features/lesson/course';

type Value = string | number;
/** [value, caption, class] of a list cell. */
type Item = readonly Markup[];
const tx = scoped('ui:');

const ticks8 = Array.from({ length: 8 }, (_, i) => i);
const split = (x: string) => x.split('|');
const R = (m: number, n: number, ...rows: Row[]): Run => ({ cost: [m, n], rows });
const end = (result: Run) => result.rows.at(-1)!,
  bits = (x: number, n = 8) => (x >>> 0).toString(2).padStart(n, '0').slice(-n);
const out = (x: Value) => (typeof x === 'number' ? fmt(x, 3) : x);
const txtrow = (a: Markup, b: Markup) => (
  <div className="visual-title">
    <span>{child(a)}</span>
    <strong>{child(b)}</strong>
  </div>
);
const list = (items: Item[], compact = false) => (
  <div className={`seq ${compact ? 'compact' : ''}`}>
    {joined(
      items.map(([v, w = '', c = '']) => (
        <div className={c as string}>
          <b>{child(v)}</b>
          {w !== '' ? <small>{child(w)}</small> : ''}
        </div>
      )),
      '',
    )}
  </div>
);
const seqBits = (x: number, k = -1) =>
  list(
    [...bits(x)].map((v, i): Item => [v, 7 - i, i === 7 - k ? 'now on' : v === '1' ? 'on' : '']),
    true,
  );
const rail = (name: string, v: number, max: number, tag: Markup = '', colour = 'green') => (
  <div className="railrow">
    {txtrow(name, tag || out(v))}
    {band([[v, colour]], Math.max(max, v, 1), name + ' ' + out(v))}
  </div>
);
const obs = (...a: Markup[]) => <div className="obs">{cat(...a)}</div>;
const seg = (key: Value, items: Markup[], sel: number, title: string) => (
  <div className="segments" role="group" aria-label={title}>
    {joined(
      items.map((v, i) => (
        <button data-opt={key} data-val={i} aria-pressed={sel === i}>
          {child(v)}
        </button>
      )),
      '',
    )}
  </div>
);
const opts = (a: string) => a.split(';').map(x => split(x));
function inverter(
  a: number,
  t: number,
  _cap: unknown,
  _res: unknown,
  p: number | boolean = true,
  n: number | boolean = true,
  build = false,
) {
  let u = build ? (t === 2 ? 1 : 0) : t ? a : 1 - a;
  let top = p && !u && (!build || t),
    bottom = n && u && (!build || t);
  const pc = top ? M : '#637d82',
    nc = bottom ? M : '#637d82',
    qc = top || bottom ? M : D;
  const lead = (y: number, up: boolean, connected: unknown, col: string) => {
    return cat(
      line(`M72 120V${y}H${up ? 118 : 128}`, B, 2),
      up
        ? cat(
            dot(123, y, 5, N),
            <circle cx="123" cy={y} r="5" stroke={col} fill="none" strokeWidth="2" />,
          )
        : '',
      line(`M128 ${y - 18}v36`, col, 3),
      line(`M137 ${y - 19}v38`, col, 4),
      connected
        ? line(`M138 ${y - 14}H166V${up ? 33 : 120} M138 ${y + 14}H166V${up ? 120 : 207}`, col, 2.7)
        : '',
      txt(185, y - 4, up ? 'pMOS' : 'nMOS', connected ? W : D, 16, 'start'),
      txt(
        185,
        y + 15,
        !connected ? tx('draw.bez_vrazka') : col === M ? tx('draw.provezhda') : tx('draw.izklyuchen'),
        col === M ? M : D,
        13,
        'start',
      ),
    );
  };
  let s = cat(
    txt(166, 20, 'VDD · 1 V', W, 15),
    line('M138 32H194', pc, 3),
    txt(33, 104, build || t ? 'IN' : tx('draw.predi'), B, 14),
    rect(8, 110, 48, 30, N, B, 7),
    txt(32, 131, build && !t ? '—' : u + ' V', B, 16),
    line('M56 120H72', B, 2),
    dot(72, 120, 4, B),
    lead(74, true, p, pc),
    lead(165, false, n, nc),
    line('M166 120H261', qc, 2.6),
    dot(166, 120, 4, qc),
    rect(255, 103, 63, 34, N, qc, 8, 2),
    txt(286, 96, 'OUT', D, 13),
    txt(
      286,
      125,
      build
        ? !t
          ? '—'
          : top
            ? '1'
            : bottom
              ? '0'
              : 'Z'
        : t === 2
          ? '0,5 V'
          : (t === 3 ? 1 - a : a) + ' V',
      qc,
      15,
    ),
    line('M146 207H186 M153 213H179 M160 219H172', nc, 2.4),
    txt(206, 216, '0 V', D, 14),
  );
  return svg(330, 234, tx('draw.invertor_s_dva_upravlyavani'), s);
}
function voltage(a: number, b: number, c: number, t: number) {
  const rc = ((b ? 40 : 10) * (c ? 5 : 10)) / 1000,
    max = rc * 5,
    span = Math.min([0, 0, 0.693, 5][t] * rc, max);
  const X = (v: number) => 49 + (249 * v) / max,
    Y = (v: number) => 178 - 126 * v;
  let s = cat(
    txt(17, 24, tx('draw.naprezhenie_na_izhoda'), W, 15, 'start'),
    txt(312, 24, 'V', D, 15, 'end'),
    arr(3, i =>
      cat(line(`M49 ${Y(i / 2)}H300`, F, 1.5), txt(37, Y(i / 2) + 4, out(i / 2), D, 13, 'end')),
    ),
    line('M49 42V178H300', D, 1.6),
    arr(6, i => txt(X(i * rc), 198, out(i * rc), D, 13)),
    txt(300, 220, tx('draw.vreme_ns'), D, 13, 'end'),
    txt(49, 220, `RC = ${out(rc)} ns`, B, 13, 'start'),
  );
  const value = (x: number) => (a ? Math.exp(-x / rc) : 1 - Math.exp(-x / rc));
  const path = (end: number) =>
    Array.from(
      { length: 65 },
      (_, i) => (i ? 'L' : 'M') + X((i * end) / 64) + ' ' + Y(value((i * end) / 64)),
    ).join('');
  if (t >= 2)
    s = cat(s, cat(line(`M${X(rc * 0.693)} 178V115H49`, G, 1.8), txt(292, 108, '½ VDD', G, 13, 'end')));
  if (t) s = cat(s, line(path(span), M, 3.8));
  return svg(330, 234, tx('draw.izhodnoto_naprezhenie_se'), cat(s, dot(X(span), Y(value(span)), 5, M)));
}
function mux(a: number, b: number, k: number, t: number, fast?: unknown) {
  const left = !k ? a : 0,
    right = k ? b : 0,
    sel = t ? M : D,
    c1 = !k ? sel : D,
    c2 = k ? sel : D;
  let s = cat(
    txt(28, 53, 'A ' + a, B, 18),
    txt(28, 163, 'B ' + b, B, 18),
    line('M54 48H165', c1, 2.6),
    line('M54 158H165', c2, 2.6),
    rect(165, 21, 118, 62, N, c1, 12, 2),
    rect(165, 131, 118, 62, N, c2, 12, 2),
    txt(224, 49, 'A ∧ ¬S', c1, 18),
    txt(224, 72, t >= 2 ? left : '?', W, 19),
    txt(224, 159, 'B ∧ S', c2, 18),
    txt(224, 182, t >= 2 ? right : '?', W, 19),
    txt(27, 107, 'S ' + k, G, 17),
    line('M52 101H89V70H102 M89 101V138H165', G),
    dot(89, 101, 3, G),
    line('M102 57L126 70L102 83Z', G, 2),
    dot(131, 70, 4, G),
    line('M135 70H165', G),
    line('M283 50H327V94H361', c1, 3, !!(t === 2 && !k)),
    line('M283 161H327V124H361', c2, 3, !!(t === 2 && k)),
    rect(361, 75, 78, 66, N, t >= 3 ? M : D, 13, 2),
    txt(400, 114, 'OR', W, 20),
    line('M439 108H481', t === 3 ? M : D, 3),
    rect(481, 82, 84, 53, F, t >= 3 ? M : D, 10, 2),
    txt(523, 115, 'Y ' + (t >= 3 ? left | right : '?'), W, 20),
  );
  return cat(
    svg(585, 214, tx('draw.and_za_vseki_vhod_i_or_za'), s),
    txtrow(
      fast ? tx('draw.logika_v_gotov_mux') : tx('draw.shema_ot_4_elementa'),
      t ? tx('draw.izbran_vhod') + (k ? 'B' : 'A') : tx('draw.s_upravlyava_dvata_patya'),
    ),
  );
}
const matrix = (cells: readonly Item[]) => (
  <div className="matrix">
    {joined(
      cells.map(([v, c]) => <b className={(c || '') as string}>{child(v)}</b>),
      '',
    )}
  </div>
);
const bitsGrid = (items: [Markup, Value][], hit = -1) => (
  <div className="bitgrid">
    {joined(
      ([[tx('draw.bit'), '76543210'], ...items] as [Markup, Value][]).map(([label, s], j) =>
        cat(
          <b>{child(label)}</b>,
          joined(
            [...String(s)].map((v, i) => (
              <i className={`${j && v === '1' ? 'bit1' : ''} ${7 - i === hit ? 'hit' : ''}`}>{v}</i>
            )),
            '',
          ),
        ),
      ),
      '',
    )}
  </div>
);
const flow = (a: Markup[], k: number) => (
  <div className="flow">
    {joined(
      a.map((v, i) =>
        cat(i ? <i>→</i> : '', <strong className={i === k ? 'hot' : ''}>{child(v)}</strong>),
      ),
      '',
    )}
  </div>
);
const chart = (
  tracks: readonly (readonly [Markup, ...(readonly (number | string)[])[]])[],
  max: number,
) => (
  <div className="tline">
    {joined(
      tracks.map(([name, ...segments]) => (
        <div>
          <span>{child(name)}</span>
          <div className="axis" style={{ '--unit': `${100 / max}%` }}>
            {joined(
              segments.map(([s, d, c = 'green']) => (
                <i
                  className={c as string}
                  style={{ left: `${(100 * Number(s)) / max}%`, width: `${(100 * Number(d)) / max}%` }}
                ></i>
              )),
              '',
            )}
          </div>
        </div>
      )),
      '',
    )}
  </div>
);
const scope = (a: number, b: number, c: number, t: number) => {
  const x = (k: number) => 73 + k * 16,
    begin = a ? 7 : 2,
    end = begin + (b ? 12 : 2),
    coord = (i: number) => 161 - i * 51;
  const wave = (name: string, i: number, j: number, k: number, col: string, visible: boolean) =>
    cat(
      txt(58, coord(i) - 9, name, D, 15, 'end'),
      line(`M73 ${coord(i)}H${x(25)}`, F, 2),
      visible ? line(`M73 ${coord(i)}H${x(j)}v-26H${x(k)}v26H${x(25)}`, col, 3) : '',
    );
  return svg(
    502,
    203,
    tx('draw.vhoden_impuls_i_semplirane'),
    cat(
      arr(4, i => cat(line(`M${x(i * 8)} 18V172`, F, 2), txt(x(i * 8), 192, 8 * i + ' ns', D, 14))),
      wave('IN', 2, begin, end, B, true),
      txt(58, 101, 'CLK', D, 15, 'end'),
      line('M73 109h128v-26h64v26h64v-26h64v26h64v-26h16', G, 2.5),
      wave('OUT', 0, c ? 16 : 8, Math.min(25, (end > 16 ? 24 : 16) + 8 * c), M, t > 1 && end > 8),
    ),
  );
};

/** Locals every legacy diagram case relied on. */
const ctx = (l: SimTopic, args: number[], t: number, rows: Row[]) => {
  const [a, b, c, d] = args,
    [phase, reason, x, y, z] = rows[t],
    done = t === rows.length - 1,
    tag = l.id;
  const states = () =>
    list(
      [x, y, z].map(
        (v, i): Item => [out(v), l.fields[i], v === '—' || v === '?' ? '' : i === 2 ? 'on' : ''],
      ),
    );
  const traces = (labels: Markup[], step = t) =>
    obs(flow(labels, Math.min(labels.length - 1, step)), states());
  const strip = (n: number, fn: (i: number) => Item) =>
    list(
      Array.from({ length: n }, (_, i) => fn(i)),
      true,
    );
  return { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip };
};
/** Fallback diagram for lessons without their own. */
const defaultDiagram = (l: SimTopic, args: number[], t: number, rows: Row[]) =>
  ctx(l, args, t, rows).traces(rows.map(r => r[0]));

export const kit = {
  icons,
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
  ticks8,
  split,
  R,
  end,
  bits,
  out,
  txtrow,
  list,
  seqBits,
  rail,
  obs,
  seg,
  opts,
  inverter,
  voltage,
  mux,
  matrix,
  bitsGrid,
  flow,
  chart,
  scope,
  ctx,
  defaultDiagram,
  scoped: (m: string) => scoped('mod:' + m + ':'),
};
export {
  icons,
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
  ticks8,
  split,
  R,
  end,
  bits,
  out,
  txtrow,
  list,
  seqBits,
  rail,
  obs,
  seg,
  opts,
  inverter,
  voltage,
  mux,
  matrix,
  bitsGrid,
  flow,
  chart,
  scope,
  ctx,
  defaultDiagram,
};
