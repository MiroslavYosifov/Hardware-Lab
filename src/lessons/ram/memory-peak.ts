import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function memoryPeak(kit: LabKit) {
  const {
    tx,
    range,
    stats,
    reset,
    box,
    legend,
    stack,
    row,
    controls,
    stage,
    p,
    sel,
    track,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('memory-peak.name'),
    tx('memory-peak.title'),
    tx('memory-peak.lead'),
    { side: 2048, n: 8, copy: 1, budget: 256 },
    () => {
      const { side, n, copy, budget } = s,
        one = (side * side * 4) / 1048576,
        peak = 64 + n * one * (copy + 1),
        limit = Math.floor((budget - 64) / (one * (copy + 1))),
        mx = Math.max(budget, peak);
      return box(
        stack(
          row(
            sel(
              'side',
              [
                [1024, '1024²'],
                [2048, '2048²'],
                [4096, '4096²'],
              ],
              tx('memory-peak.razmer_v_pikseli'),
            ),
            reset(),
          ),
          controls(
            range('n', tx('memory-peak.ednovremenno_aktivni'), 1, 24),
            range('budget', tx('memory-peak.byudzhet'), 128, 1024, 64, ' MiB'),
          ),
          sel(
            'copy',
            [tx('memory-peak.bez_kopie'), tx('memory-peak.s_vtoro_kopie')],
            tx('memory-peak.buferi'),
          ),
          stage(
            cat(
              legend(
                [tx('memory-peak.prilozhenie'), 'ocean'],
                [tx('memory-peak.pikseli'), 'green'],
                [tx('memory-peak.kopiya'), 'amber'],
              ),
              track(
                tx('memory-peak.pik'),
                peak + ' MiB',
                [
                  [64, 'ocean'],
                  [n * one, 'green'],
                  [copy * n * one, 'amber'],
                ],
                mx,
              ),
              track(tx('memory-peak.byudzhet'), budget + ' MiB', [[budget, 'steel']], mx),
            ),
          ),
          stats(
            [tx('memory-peak.edna_snimka'), one + ' MiB'],
            [tx('memory-peak.maks_aktivni'), Math.min(24, limit), 'mint'],
            [
              peak > budget ? tx('memory-peak.nedostig') : tx('memory-peak.ostavat'),
              Math.abs(budget - peak) + ' MiB',
              peak > budget ? 'gold' : 'mint',
            ],
          ),
        ),
        peak > budget
          ? tx('memory-peak.pikat_nadhvarlya_byudzheta')
          : tx('memory-peak.pikat_e_v_byudzheta'),
        tx('memory-peak.izobrazheniya_mib_bufera_64', {
          n,
          one,
          p0: copy + 1,
          p1:
            limit === 0
              ? tx('memory-peak.namali_razmera_ili_premahni')
              : limit >= 24
                ? tx('memory-peak.vsichki_24_se_pobirat')
                : tx('memory-peak.pri_tezi_nastroyki_mozhesh') +
                  Math.ceil(24 / limit) +
                  tx('memory-peak.grupi'),
        }),
      );
    },
    [tx('memory-peak.why.title'), tx('memory-peak.why.body')],
    tx('memory-peak.try'),
    [tx('memory-peak.extra.title'), p(tx('memory-peak.extra.body.0'), tx('memory-peak.extra.body.1'))],
    defaultQ(
      tx('memory-peak.quiz.question'),
      ['8', '12', '6'],
      2,
      tx('memory-peak.quiz.feedback.0'),
      tx('memory-peak.quiz.feedback.1'),
      tx('memory-peak.quiz.feedback.2'),
    ),
  );
}
