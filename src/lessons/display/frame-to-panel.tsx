import { landscape } from '../landscape';
import { cat } from '../../engines/shared/markup';
import type { LabKit } from '../types';
export default function frameToPanel(kit: LabKit) {
  const { tx, arr, narrow, svg, M, G, W, D, N, rect, dot, line, txt, defs, p, defaultQ, welcome } = kit;
  function monitor(t: number) {
    const sm = narrow.matches;
    const frac = [0, 0.18, 0.6, 1, 1][t];
    return svg(
      570,
      252,
      tx('_.monitor_i_uvelichen_piksel') + Math.round(frac * 100) + tx('_.protsenta'),
      cat(
        defs,
        <clipPath id="scan">
          <rect x="34" y="24" width="302" height={170 * frac} />
        </clipPath>,
        rect(158, 195, 53, 39, 'url(#steel)', 'none', 2),
        rect(115, 230, 139, 8, 'url(#steel)'),
        rect(22, 12, 326, 196, N, '#98b5b4', 11, 3),
        <>
          <g transform="translate(185 109)">{landscape(302, 170, false)}</g>
          <g clipPath="url(#scan)">
            <g transform="translate(185 109)">{landscape(302, 170)}</g>
          </g>
        </>,
        t === 1 || t === 2 ? line('M34 ' + (24 + 170 * frac) + 'h302', M, 3) : '',
        dot(329, 201, 2.4),
        rect(251, 77, 21, 21, '#ffeaa922', G, 1, 2),
        line('M272 77L383 42 M272 98L383 181', '#729398', 1.6),
        rect(381, 39, 164, 146, N, '#648889', 9, 2),
        arr(3, i =>
          cat(
            rect(
              394 + 47 * i,
              52,
              43,
              119,
              t < 2 ? '#20343e' : ['#ed6358', '#60d69a', '#57a3fc'][i],
              'none',
              5,
            ),
            txt(416 + 47 * i, 121, 'RGB'[i], t < 2 ? D : N, sm ? 24 : 20),
          ),
        ),
        txt(462, 216, '1 px', W, sm ? 24 : 19),
      ),
      'diagram',
    );
  }
  welcome(
    tx('frame-to-panel.name'),
    tx('frame-to-panel.title'),
    tx('frame-to-panel.lead'),
    monitor,
    [
      [
        tx('frame-to-panel.phases.0.label'),
        tx('frame-to-panel.phases.0.title'),
        tx('frame-to-panel.phases.0.text'),
      ],
      [
        tx('frame-to-panel.phases.1.label'),
        tx('frame-to-panel.phases.1.title'),
        tx('frame-to-panel.phases.1.text'),
      ],
      [
        tx('frame-to-panel.phases.2.label'),
        tx('frame-to-panel.phases.2.title'),
        tx('frame-to-panel.phases.2.text'),
      ],
      [
        tx('frame-to-panel.phases.3.label'),
        tx('frame-to-panel.phases.3.title'),
        tx('frame-to-panel.phases.3.text'),
      ],
      [
        tx('frame-to-panel.phases.4.label'),
        tx('frame-to-panel.phases.4.title'),
        tx('frame-to-panel.phases.4.text'),
      ],
    ],
    [tx('frame-to-panel.why.title'), tx('frame-to-panel.why.body')],
    tx('frame-to-panel.try'),
    [
      tx('frame-to-panel.extra.title'),
      p(tx('frame-to-panel.extra.body.0'), tx('frame-to-panel.extra.body.1')),
    ],
    defaultQ(
      tx('frame-to-panel.quiz.question'),
      [
        tx('frame-to-panel.quiz.options.0'),
        tx('frame-to-panel.quiz.options.1'),
        tx('frame-to-panel.quiz.options.2'),
      ],
      1,
      tx('frame-to-panel.quiz.feedback.0'),
      tx('frame-to-panel.quiz.feedback.1'),
      tx('frame-to-panel.quiz.feedback.2'),
    ),
  );
}
