import { landscape } from '../landscape';
import { cat, joined } from '../../engines/shared/markup';
import type { LabKit } from '../types';
export default function commandToFrame(kit: LabKit) {
  const {
    tx,
    arr,
    narrow,
    svg,
    M,
    G,
    B,
    W,
    D,
    N,
    rect,
    dot,
    line,
    txt,
    defs,
    pins,
    pad,
    p,
    defaultQ,
    welcome,
  } = kit;
  function card(t: number) {
    const sm = narrow.matches;
    const vertices = [
      [407, 171],
      [492, 59],
      [567, 171],
    ];
    const pic =
      t === 4 ? (
        <g transform="translate(487 116)">{landscape(179, 108)}</g>
      ) : t === 0 ? (
        txt(485, 123, 'DRAW', M, sm ? 24 : 20)
      ) : (
        cat(
          arr(10, x =>
            arr(7, y => {
              const ok = y >= Math.abs(4.5 - x) * 1.3;
              return rect(
                401 + x * 17,
                62 + y * 16,
                15,
                14,
                t > 1 && ok
                  ? t === 2
                    ? '#4c8f82'
                    : `hsl(${165 + 7 * x} 61% ${38 + 3 * y}%)`
                  : '#173338',
                'none',
                1,
              );
            }),
          ),
          line('M407 171L492 59L567 171Z', G, 2.4),
          joined(
            vertices.map(([x, y]) => dot(x, y, 5, G)),
            '',
          ),
        )
      );
    return svg(
      615,
      245,
      tx('_.grafichen_protsesor_pamet_i'),
      cat(
        defs,
        rect(15, 31, 323, 168, 'url(#pcb)', '#54968a', 9, 2),
        rect(8, 17, 11, 201, 'url(#steel)', 'none', 2),
        rect(25, 57, 20, 45, 'url(#steel)'),
        rect(25, 116, 20, 45, 'url(#steel)'),
        pins(64, 194, 10, 5, 4, 18),
        pins(131, 194, 31, 5, 4, 18),
        arr(6, i => line(`M${153 + i * 5} 195v-31L${249 + i * 5} 74V37`, '#62a18f', 1.2)),
        arr(2, i =>
          arr(3, j =>
            cat(
              rect(58 + i * 212, 49 + j * 45, 46, 36, 'url(#chip)', '#102026', 3),
              pins(64 + i * 212, 57 + j * 45, 5, 6, 3, 4, '#586e72'),
            ),
          ),
        ),
        rect(124, 48, 127, 131, 'url(#steel)', '#bdced1', 7),
        rect(135, 59, 105, 109, '#0b1821', '#39595e', 4),
        arr(4, x =>
          arr(4, y =>
            rect(
              141 + x * 24,
              65 + y * 25,
              20,
              21,
              t === 1 ? B : t === 2 ? G : t === 3 ? M : '#3a5f69',
              '#2c4951',
              2,
            ),
          ),
        ),
        pad(t === 0, 58, 187, 234, 32),
        pad(t > 0 && t < 4, 116, 41, 143, 145),
        pad(t === 4, 263, 42, 60, 142),
        txt(187, 24, 'GPU', W, sm ? 22 : 17),
        txt(285, 24, 'VRAM', W, sm ? 20 : 16),
        txt(172, 237, 'PCIe', D, sm ? 20 : 16),
        line('M339 116H384', M, 2.5, true),
        rect(387, 40, 204, 147, N, '#526e71', 10, 2),
        pic,
        txt(487, 219, ['COMMAND', 'VERTEX', 'RASTER', 'FRAGMENT', 'FRAME'][t], M, sm ? 22 : 18),
      ),
      'diagram',
    );
  }
  welcome(
    tx('command-to-frame.name'),
    tx('command-to-frame.title'),
    tx('command-to-frame.lead'),
    card,
    [
      [
        tx('command-to-frame.phases.0.label'),
        tx('command-to-frame.phases.0.title'),
        tx('command-to-frame.phases.0.text'),
      ],
      [tx('command-to-frame.phases.1.label'), '2 · Vertex shader', tx('command-to-frame.phases.1.text')],
      [
        tx('command-to-frame.phases.2.label'),
        tx('command-to-frame.phases.2.title'),
        tx('command-to-frame.phases.2.text'),
      ],
      [
        tx('command-to-frame.phases.3.label'),
        '4 · Fragment shader',
        tx('command-to-frame.phases.3.text'),
      ],
      [
        tx('command-to-frame.phases.4.label'),
        tx('command-to-frame.phases.4.title'),
        tx('command-to-frame.phases.4.text'),
      ],
    ],
    [tx('command-to-frame.why.title'), tx('command-to-frame.why.body')],
    tx('command-to-frame.try'),
    [
      tx('command-to-frame.extra.title'),
      p(tx('command-to-frame.extra.body.0'), tx('command-to-frame.extra.body.1')),
    ],
    defaultQ(
      tx('command-to-frame.quiz.question'),
      [
        tx('command-to-frame.quiz.options.0'),
        tx('command-to-frame.quiz.options.1'),
        tx('command-to-frame.quiz.options.2'),
      ],
      1,
      tx('command-to-frame.quiz.feedback.0'),
      tx('command-to-frame.quiz.feedback.1'),
      tx('command-to-frame.quiz.feedback.2'),
    ),
  );
}
