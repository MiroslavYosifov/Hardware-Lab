import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function bitsPerCell(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    range,
    stats,
    reset,
    box,
    svg,
    legend,
    M,
    G,
    W,
    D,
    F,
    rect,
    dot,
    line,
    txt,
    stack,
    row,
    cue,
    stage,
    p,
    sel,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('bits-per-cell.name'),
    tx('bits-per-cell.title'),
    tx('bits-per-cell.lead'),
    { b: 3, shift: 0 },
    () => {
      const { b, shift } = s,
        k = 2 ** b,
        i = Math.floor(k / 2) - 1,
        origin = (i + 0.5) / k,
        v = Math.max(0.001, Math.min(0.999, origin + shift / 100)),
        j = Math.floor(v * k),
        ok = j === i;
      const pic = svg(
        560,
        142,
        tx('bits-per-cell.izhodno_nivo') + i + tx('bits-per-cell.otcheteno_nivo') + j,
        cat(
          arr(k, a =>
            cat(
              rect(
                10 + (a * 540) / k,
                46,
                540 / k - 2,
                48,
                a === j && !ok ? '#86582a' : a === i ? '#28685b' : F,
                'none',
                3,
              ),
              txt(10 + ((a + 0.5) * 540) / k, 76, a, a === i ? M : W, 19),
            ),
          ),
          line(`M${10 + 540 * origin} 97v24`, M, 3),
          dot(10 + 540 * origin, 117, 6, M),
          line(`M${10 + 540 * v} 21v23`, ok ? M : G, 3),
          dot(10 + 540 * v, 19, 6, ok ? M : G),
          txt(10, 131, '−', D, 20, 'start'),
          txt(550, 131, '+', D, 20, 'end'),
        ),
        'diagram',
      );
      return box(
        stack(
          row(
            sel(
              'b',
              [
                [1, 'SLC'],
                [2, 'MLC'],
                [3, 'TLC'],
                [4, 'QLC'],
              ],
              tx('bits-per-cell.kletka'),
            ),
            reset(),
          ),
          stage(
            cat(
              legend(
                [tx('bits-per-cell.zapisano_nivo_otdolu'), 'green'],
                [tx('bits-per-cell.greshno_razcheteno_nivo'), 'amber'],
              ),
              pic,
              cue(tx('bits-per-cell.chislata_sa_indeksi_na')),
            ),
          ),
          range(
            'shift',
            tx('bits-per-cell.otklonenie_ot_tsentara_na'),
            -20,
            20,
            0.5,
            tx('bits-per-cell.ot_skalata'),
          ),
          stats(
            [tx('bits-per-cell.bitove'), b],
            [tx('bits-per-cell.niva'), k],
            [tx('bits-per-cell.do_granitsata'), fmt(50 / k, 3) + '%', 'mint'],
          ),
        ),
        ok ? tx('bits-per-cell.izmervaneto_e_v_pravilnata') : tx('bits-per-cell.sasedno_nivo'),
        tx('bits-per-cell.zapisano_e_nivo_procheteno_e', {
          i,
          j,
          p0: ok
            ? tx('bits-per-cell.otklonenieto_zasega_e')
            : tx('bits-per-cell.kodat_za_korektsiya_mozhe_da'),
        }),
      );
    },
    [tx('bits-per-cell.why.title'), tx('bits-per-cell.why.body')],
    tx('bits-per-cell.try'),
    [
      tx('bits-per-cell.extra.title'),
      p(tx('bits-per-cell.extra.body.0'), tx('bits-per-cell.extra.body.1')),
    ],
    defaultQ(
      tx('bits-per-cell.quiz.question'),
      ['3', '8', '6'],
      1,
      tx('bits-per-cell.quiz.feedback.0'),
      tx('bits-per-cell.quiz.feedback.1'),
      tx('bits-per-cell.quiz.feedback.2'),
    ),
  );
}
