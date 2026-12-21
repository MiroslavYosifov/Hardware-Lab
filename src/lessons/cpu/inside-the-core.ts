import { cat, joined } from '../../engines/shared/markup';
import type { LabKit } from '../types';
export default function insideTheCore(kit: LabKit) {
  const { tx, arr, narrow, svg, M, W, D, N, rect, line, txt, defs, pins, p, defaultQ, welcome } = kit;
  function core(t: number) {
    const sm = narrow.matches;
    const units: [string, number, number, number, number][] = [
      ['L1-I', 75, 46, 129, 54],
      ['DECODE', 234, 46, 151, 54],
      ['REG', 75, 142, 129, 55],
      ['ALU', 234, 142, 151, 55],
      ['PC', 423, 46, 100, 54],
    ];
    return svg(
      600,
      265,
      tx('_.logicheska_shema_na_yadro_s'),
      cat(
        defs,
        arr(2, i => pins(59, 10 + 229 * i, 60, 8, 4, 16)),
        rect(27, 21, 546, 224, 'url(#pcb)', '#84b49f', 12, 2),
        rect(46, 31, 507, 183, 'url(#chip)', '#3a625f', 8),
        line(
          'M423 67H402V36H138V45 M205 73H232 M304 101v20H138v20 M205 169H234 M386 169H451V101',
          '#698f8c',
          3,
        ),
        joined(
          units.map(([l, x, y, w, h], i) =>
            cat(
              rect(x, y, w, h, t === i ? '#28635a' : N, t === i ? M : '#4c696a', 7, 2),
              txt(x + w / 2, y + 34, l, t === i ? M : W, sm ? 23 : 19),
            ),
          ),
          '',
        ),
        txt(95, 127, t >= 2 ? '7 + 5' : 'R1 R2', t === 2 ? M : D, 18),
        txt(473, 147, 'R3', D, 20),
        txt(473, 184, t >= 4 ? '12' : '—', t === 4 ? M : W, 26),
        txt(
          300,
          235,
          ['FETCH', 'ADD R3, R1, R2', 'R1 = 7   R2 = 5', 'ALU → 12', 'R3 = 12'][t],
          M,
          sm ? 21 : 17,
        ),
        line(
          ['M423 67H402V36H138V45', 'M205 73H232', 'M304 101v20H138v20', 'M205 169H234', 'M386 169H448'][
            t
          ],
          M,
          3,
          true,
        ),
      ),
      'diagram',
    );
  }
  welcome(
    tx('inside-the-core.name'),
    tx('inside-the-core.title'),
    tx('inside-the-core.lead'),
    core,
    [
      [tx('inside-the-core.phases.0.label'), '1 · Fetch', tx('inside-the-core.phases.0.text')],
      [tx('inside-the-core.phases.1.label'), '2 · Decode', tx('inside-the-core.phases.1.text')],
      [
        tx('inside-the-core.phases.2.label'),
        tx('inside-the-core.phases.2.title'),
        tx('inside-the-core.phases.2.text'),
      ],
      ['ALU', tx('inside-the-core.phases.3.title'), tx('inside-the-core.phases.3.text')],
      [
        tx('inside-the-core.phases.4.label'),
        tx('inside-the-core.phases.4.title'),
        tx('inside-the-core.phases.4.text'),
      ],
    ],
    [tx('inside-the-core.why.title'), tx('inside-the-core.why.body')],
    tx('inside-the-core.try'),
    [
      tx('inside-the-core.extra.title'),
      p(
        '<pre>function add(a, b) { return a + b }</pre>',
        tx('inside-the-core.extra.body.1'),
        tx('inside-the-core.extra.body.2'),
      ),
    ],
    defaultQ(
      tx('inside-the-core.quiz.question'),
      ['LOAD', 'ADD', 'STORE'],
      2,
      tx('inside-the-core.quiz.feedback.0'),
      tx('inside-the-core.quiz.feedback.1'),
      tx('inside-the-core.quiz.feedback.2'),
    ),
  );
}
