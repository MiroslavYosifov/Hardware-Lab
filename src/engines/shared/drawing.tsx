// SVG and chart primitives shared by every lesson model.
// Attribute order follows the original templates, so the rendered DOM is unchanged.
import { arr } from './format';
import { cat, child, type Markup } from './markup';

type Num = number | string;
/** Rows built with .map(): [value, class …] without tuple types. */
export type Parts = readonly (readonly Markup[])[];

export const M = '#71edbc',
  G = '#ffcb78',
  B = '#8bc8fc',
  W = '#edf7f6',
  D = '#adc5c7',
  F = '#24424b',
  N = '#0b1c22';

export const svg = (w: Num, h: Num, desc: string, body: Markup, cls = '') => (
  <svg
    className={cls}
    role="img"
    aria-label={desc}
    viewBox={`0 0 ${w} ${h}`}
    width="100%"
    xmlns="http://www.w3.org/2000/svg"
  >
    {child(body)}
  </svg>
);

/** Horizontal bar of [value, class] parts scaled to total. */
export const band = (parts: Parts, total: number, desc: string) => (
  <div className="band" role="img" aria-label={desc}>
    {cat(
      ...parts.map(([v, cls]) => (
        <i
          className={cls as string}
          style={{ width: `${(100 * Number(v)) / Math.max(0.00001, total)}%` }}
        ></i>
      )),
    )}
  </div>
);

export const legend = (...items: Parts) => (
  <div className="legend">
    {cat(
      ...items.map(([t, c]) => (
        <span>
          <i className={c as string}></i>
          {child(t)}
        </span>
      )),
    )}
  </div>
);

export const rect = (
  x: Num,
  y: Num,
  w: Num,
  h: Num,
  fill = F,
  stroke = 'none',
  r: Num = 6,
  sw: Num = 1,
) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={sw} />;

export const dot = (x: Num, y: Num, r: Num = 3, fill = M) => <circle cx={x} cy={y} r={r} fill={fill} />;

export const line = (path: string, c = '#557982', sw: Num = 2, pulse = false) =>
  cat(
    <path
      d={path}
      stroke={c}
      strokeWidth={sw}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
    pulse ? (
      <path
        className="pulse"
        d={path}
        stroke="#fff9cd"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="3 29"
        fill="none"
      />
    ) : (
      ''
    ),
  );

export const txt = (
  x: Num,
  y: Num,
  t: Markup,
  c = W,
  f: Num = 17,
  anchor: 'start' | 'middle' | 'end' = 'middle',
) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fill={c}
    fontFamily="ui-monospace,Consolas,monospace"
    fontSize={f}
    fontWeight="550"
  >
    {child(t)}
  </text>
);

const gradient = (id: string, x2: string, y2: string, stops: [string, string?][]) => (
  <linearGradient id={id} x2={x2} y2={y2}>
    {cat(
      ...stops.map(([color, offset]) =>
        offset ? <stop offset={offset} stopColor={color} /> : <stop stopColor={color} />,
      ),
    )}
  </linearGradient>
);

export const defs = (
  <defs>
    {gradient('steel', '1', '1', [
      ['#f6f7e9'],
      ['#97b1b8', '.46'],
      ['#d2dfd7', '.56'],
      ['#70868f', '1'],
    ])}
    {gradient('pcb', '0.8', '1', [['#287061'], ['#133936', '1']])}
    {gradient('chip', '.6', '1', [['#324b58'], ['#0b151d', '1']])}
    {gradient('sky', '0', '1', [['#5086ba'], ['#f8c892', '.64']])}
    {gradient('gold', '0.7', '1', [['#fff5c3'], ['#b68b49', '1']])}
  </defs>
);

export const pins = (
  x: number,
  y: number,
  n: number,
  pitch: number,
  width: Num,
  h: Num,
  fill = 'url(#gold)',
) => arr(n, k => rect(x + k * pitch, y, width, h, fill, 'none', 1));

export const screw = (x: number, y: number) =>
  cat(
    dot(x, y, 7, '#8eacaa'),
    dot(x, y, 5, '#132c30'),
    line(`M${x - 3} ${y}h6M${x} ${y - 3}v6`, '#9baca5', 1.5),
  );

export const pad = (on: unknown, x: Num, y: Num, w: Num, h: Num) =>
  on ? rect(x, y, w, h, '#77f1bd13', M, 8, 2.6) : '';
