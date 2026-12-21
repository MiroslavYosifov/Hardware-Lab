import { cat } from '../../engines/shared/markup';
import type { LabKit } from '../types';
export default function insideDram(kit: LabKit) {
  const {
    tx,
    arr,
    narrow,
    svg,
    M,
    G,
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
    pad,
    p,
    defaultQ,
    welcome,
  } = kit;
  function dram(t: number) {
    const sm = narrow.matches;
    if (t === 0 || t === 4)
      return svg(
        610,
        218,
        tx('_.modul_dimm_i_kontakti_kam'),
        cat(
          defs,
          rect(18, 34, 574, 140, 'url(#pcb)', '#5c9d8b', 7, 2),
          pins(29, 160, 52, 5, 3.8, 25),
          pins(301, 160, 56, 5, 3.8, 25),
          arr(8, i => {
            const x = 35 + i * 68;
            return cat(
              arr(4, j => line(`M${x + 8 + j * 11} 166v-12l5-8v-9`, '#77ad92', 1.2)),
              rect(x, 60, 55, 78, 'url(#chip)', '#10262e', 5, 2),
              pins(x + 8, 112, 6, 6, 3, 4, '#68878c'),
              dot(x + 9, 69, 2, '#83adc1'),
              txt(x + 27, 98, i, D, sm ? 22 : 17),
              pad(t === 0 && i === 3, x - 4, 56, 63, 86),
            );
          }),
          pins(49, 44, 33, 15, 7, 5, '#adbb9a'),
          pad(t === 4, 22, 153, 565, 38),
          txt(304, 24, t === 0 ? 'DIMM  /  DRAM' : 'DDR  /  DATA', M, sm ? 21 : 17),
        ),
        'diagram',
      );
    const r = 2,
      c = 4;
    return svg(
      570,
      245,
      tx('_.shema_na_banka_s_aktiven_red'),
      cat(
        defs,
        arr(5, y =>
          arr(8, x =>
            cat(
              rect(
                34 + 47 * x,
                12 + 32 * y,
                41,
                26,
                y === r ? (t === 2 && x === c ? M : '#275848') : F,
                'none',
                4,
              ),
              txt(
                54 + 47 * x,
                31 + 32 * y,
                (y * 11 + x * 3 + 1) % 2,
                y === r ? (t === 2 && x === c ? N : M) : D,
                18,
              ),
            ),
          ),
        ),
        arr(8, x =>
          cat(
            line(`M${54 + 47 * x} 166v27`, t === 2 && x === c ? G : '#538278', 2),
            rect(34 + 47 * x, 192, 41, 32, t === 2 && x === c ? G : '#306151', 'none', 4),
            txt(54 + 47 * x, 214, (r * 11 + x * 3 + 1) % 2, t === 2 && x === c ? N : W, 19),
          ),
        ),
        txt(483, 93, 'ROW 2', M, 21),
        txt(483, 213, 'BUFFER', G, 19),
        t === 3 ? line('M258 190V104', M, 3, true) : '',
      ),
      'diagram',
    );
  }
  welcome(
    tx('inside-dram.name'),
    tx('inside-dram.title'),
    tx('inside-dram.lead'),
    dram,
    [
      [
        tx('inside-dram.phases.0.label'),
        tx('inside-dram.phases.0.title'),
        tx('inside-dram.phases.0.text'),
      ],
      [
        tx('inside-dram.phases.1.label'),
        tx('inside-dram.phases.1.title'),
        tx('inside-dram.phases.1.text'),
      ],
      [
        tx('inside-dram.phases.2.label'),
        tx('inside-dram.phases.2.title'),
        tx('inside-dram.phases.2.text'),
      ],
      [
        tx('inside-dram.phases.3.label'),
        tx('inside-dram.phases.3.title'),
        tx('inside-dram.phases.3.text'),
      ],
      [
        tx('inside-dram.phases.4.label'),
        tx('inside-dram.phases.4.title'),
        tx('inside-dram.phases.4.text'),
      ],
    ],
    [tx('inside-dram.why.title'), tx('inside-dram.why.body')],
    tx('inside-dram.try'),
    [tx('inside-dram.extra.title'), p(tx('inside-dram.extra.body.0'), tx('inside-dram.extra.body.1'))],
    defaultQ(
      tx('inside-dram.quiz.question'),
      [
        tx('inside-dram.quiz.options.0'),
        tx('inside-dram.quiz.options.1'),
        tx('inside-dram.quiz.options.2'),
      ],
      1,
      tx('inside-dram.quiz.feedback.0'),
      tx('inside-dram.quiz.feedback.1'),
      tx('inside-dram.quiz.feedback.2'),
    ),
  );
}
