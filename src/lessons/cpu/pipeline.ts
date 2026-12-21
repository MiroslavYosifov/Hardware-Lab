import { cat, joined } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function pipeline(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    stats,
    tools,
    box,
    svg,
    M,
    G,
    W,
    D,
    N,
    rect,
    txt,
    stack,
    row,
    cue,
    status,
    stage,
    code,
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
    tx('pipeline.name'),
    tx('pipeline.title'),
    tx('pipeline.lead'),
    { step: 0, order: 0 },
    () => {
      const { step: t, order: o } = s,
        rows = o
          ? [
              ['LOAD R1', 'FDEMW..'],
              ['XOR R6', '.FDEMW.'],
              ['ADD R3', '..FDEMW'],
            ]
          : [
              ['LOAD R1', 'FDEMW...'],
              ['ADD R3', '.FDDEMW.'],
              ['XOR R6', '..FFDEMW'],
            ],
        n = o ? 7 : 8;
      const colors: Record<string, string> = {
        F: '#264550',
        D: '#3e5475',
        E: '#235549',
        M: '#624d32',
        W: '#38544f',
      };
      const pic = svg(
        525,
        165,
        tx('pipeline.tri_instruktsii_za') + n + tx('pipeline.takta_aktiven_takt') + t,
        cat(
          arr(n, j => txt(140 + 48 * j, 21, j + 1, t === j + 1 ? M : D, 18)),
          joined(
            rows.map(([inst, seq], i) =>
              cat(
                txt(6, 56 + 41 * i, inst, W, 19, 'start'),
                arr(n, j => {
                  const c = seq[j],
                    stall = !o && j === 3 && i > 0,
                    cur = t === j + 1;
                  return cat(
                    rect(
                      119 + 48 * j,
                      32 + 41 * i,
                      42,
                      35,
                      c === '.' ? N : colors[c],
                      cur ? M : stall ? G : 'none',
                      5,
                      2,
                    ),
                    txt(
                      140 + 48 * j,
                      56 + 41 * i,
                      c === '.' ? '·' : c,
                      stall ? G : cur ? M : t > j ? W : D,
                      19,
                    ),
                  );
                }),
              ),
            ),
            '',
          ),
        ),
        'diagram',
      );
      const count = rows.filter(([, a]) => a.indexOf('W') < t).length;
      return box(
        stack(
          row(
            sel(
              'order',
              [tx('pipeline.zavisimi_edna_sled_druga'), tx('pipeline.xor_mezhdu_tyah')],
              tx('pipeline.podredba'),
            ),
            status(tx('pipeline.takt') + t + ' / ' + n),
          ),
          stage(cat(pic, cue(tx('pipeline.f_izvlichane_d_dekodirane_e')))),
          code(
            o
              ? 'LOAD R1, [A] → XOR R6, R4, R5 → ADD R3, R1, R2'
              : 'LOAD R1, [A] → ADD R3, R1, R2 → XOR R6, R4, R5',
          ),
          stats(
            [tx('pipeline.priklyuchili'), count + ' / 3'],
            [tx('pipeline.prazni_taktove'), !o && t >= 4 ? 1 : 0, 'gold'],
            [tx('pipeline.obshta_dalzhina'), n + tx('pipeline.takta'), 'mint'],
          ),
        ),
        t === 0
          ? tx('pipeline.prognoza_za_tseliya_konveyer')
          : t === n
            ? tx('pipeline.trite_instruktsii')
            : t === 4 && !o
              ? tx('pipeline.add_chaka_stoynostta_na_r1')
              : tx('pipeline.takt') + t,
        t === 0
          ? tx('pipeline.premini_do_takt_4_v_tozi')
          : t === 4
            ? o
              ? tx('pipeline.xor_zaema_e_add_shte')
              : tx('pipeline.add_ostava_v_d_a_xor_v_f')
            : t === n
              ? tx('pipeline.pri_tazi_podredba_3', { n, p0: fmt(3 / n) })
              : rows
                  .map(([a, v]) => a + ' · ' + v[t - 1])
                  .filter(x => !x.endsWith('.'))
                  .join('　'),
        tools(n, { fast: true }),
      );
    },
    [tx('pipeline.why.title'), tx('pipeline.why.body')],
    tx('pipeline.try'),
    [tx('pipeline.extra.title'), p(tx('pipeline.extra.body.0'), tx('pipeline.extra.body.1'))],
    defaultQ(
      tx('pipeline.quiz.question'),
      ['8', '5', '20'],
      0,
      tx('pipeline.quiz.feedback.0'),
      tx('pipeline.quiz.feedback.1'),
      tx('pipeline.quiz.feedback.2'),
    ),
    { max: () => (s.order ? 7 : 8), delay: 1800 },
  );
}
