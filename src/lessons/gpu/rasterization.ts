import { cat, joined } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function rasterization(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    range,
    stats,
    reset,
    box,
    svg,
    M,
    G,
    B,
    W,
    N,
    rect,
    dot,
    line,
    txt,
    stack,
    row,
    code,
    p,
    sel,
    duo,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  function triangle() {
    const { x, y, top, density: n } = s,
      ax = 1.1,
      ay = 7.8,
      bx = top,
      by = 0.7,
      cx = 11.2,
      cy = 7.8,
      weights = (u: number, v: number) => {
        const b = (ay - v) / (ay - by),
          c = (u - ax - (bx - ax) * b) / (cx - ax),
          a = 1 - b - c;
        return [a, b, c];
      };
    const accepted = (w: number[]) => w.every(i => i >= -1e-10);
    const rgb = (ws: number[]) =>
      `rgb(${[0, 1, 2]
        .map(j =>
          Math.round(
            ws.reduce(
              (sum, w, k) =>
                sum +
                w *
                  [
                    [255, 154, 88],
                    [91, 231, 173],
                    [84, 152, 255],
                  ][k][j],
              0,
            ),
          ),
        )
        .join(',')})`;
    const cell = 30 / n;
    let count = 0;
    const squares = arr(12 * n, i =>
      arr(9 * n, j => {
        const ws = weights((i + 0.5) / n, (j + 0.5) / n),
          yes = accepted(ws);
        if (yes) count++;
        return cat(
          rect(i * cell, j * cell, cell - 1, cell - 1, yes ? rgb(ws) : '#19353c', 'none', 1),
          dot((i + 0.5) * cell, (j + 0.5) * cell, n === 1 ? 1.7 : 1, yes ? N : '#40606a'),
        );
      }),
    );
    const probe = weights((x + 0.5) / n, (y + 0.5) / n),
      yes = accepted(probe);
    const fig = svg(
      360,
      270,
      tx('_.triagalnik_i_pikselna_mrezha'),
      cat(
        squares,
        line(`M${ax * 30} ${ay * 30}L${bx * 30} ${by * 30}L${cx * 30} ${cy * 30}Z`, W, 1.5),
        joined(
          (
            [
              [ax, ay, 'A', G],
              [bx, by, 'B', M],
              [cx, cy, 'C', B],
            ] as [number, number, string, string][]
          ).map(([u, v, k, c]) => cat(dot(u * 30, v * 30, 10, N), txt(u * 30, v * 30 + 5, k, c, 15))),
          '',
        ),
        rect(x * cell + 1, y * cell + 1, cell - 3, cell - 3, 'none', G, 1, 3),
      ),
      'diagram',
    );
    return box(
      stack(
        row(
          sel(
            'density',
            [
              [1, '12 × 9'],
              [2, '24 × 18'],
            ],
            tx('_.mrezha'),
          ),
          reset(),
        ),
        duo(
          fig,
          stack(
            range('top', tx('_.horizontalna_pozitsiya_na_b'), 2, 10, 0.5),
            range('x', tx('_.proba_x'), 0, 12 * n - 1),
            range('y', tx('_.proba_y'), 0, 9 * n - 1),
            code(probe.map((w, i) => 'ABC'[i] + ' = ' + fmt(w, 3)).join('<br>')),
          ),
        ),
        stats(
          [tx('_.pokriti'), count, 'mint'],
          [tx('_.vsichki'), 108 * n * n],
          [tx('_.dyal'), fmt((100 * count) / (108 * n * n), 1) + '%'],
        ),
      ),
      yes ? tx('_.probata_e_vatre') : tx('_.probata_e_otvan'),
      yes ? tx('_.i_trite_tegla_sa') : tx('_.pone_edno_teglo_e'),
    );
  }
  lesson(
    tx('rasterization.name'),
    tx('rasterization.title'),
    tx('rasterization.lead'),
    { top: 5.5, density: 1, x: 5, y: 4 },
    triangle,
    [tx('rasterization.why.title'), tx('rasterization.why.body')],
    tx('rasterization.try'),
    [
      tx('rasterization.extra.title'),
      p(tx('rasterization.extra.body.0'), tx('rasterization.extra.body.1')),
    ],
    defaultQ(
      tx('rasterization.quiz.question'),
      [
        tx('rasterization.quiz.options.0'),
        tx('rasterization.quiz.options.1'),
        tx('rasterization.quiz.options.2'),
      ],
      1,
      tx('rasterization.quiz.feedback.0'),
      tx('rasterization.quiz.feedback.1'),
      tx('rasterization.quiz.feedback.2'),
    ),
    {
      change(k: string) {
        if (k === 'density') {
          s.x = Math.min(12 * s.density - 1, Math.floor((s.x + 0.5) * (s.density === 2 ? 2 : 0.5)));
          s.y = Math.min(9 * s.density - 1, Math.floor((s.y + 0.5) * (s.density === 2 ? 2 : 0.5)));
        }
      },
    },
  );
}
