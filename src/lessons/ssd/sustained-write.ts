import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function sustainedWrite(kit: LabKit) {
  const {
    tx,
    fmt,
    range,
    stats,
    reset,
    box,
    legend,
    stack,
    row,
    label,
    controls,
    stage,
    p,
    track,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('sustained-write.name'),
    tx('sustained-write.title'),
    tx('sustained-write.lead'),
    { gb: 40, cache: 8, slow: 600 },
    () => {
      const { gb, cache, slow } = s,
        a = Math.min(gb, cache),
        b = gb - a,
        t1 = a / 3,
        t2 = (b * 1000) / slow,
        total = t1 + t2;
      return box(
        stack(
          row(label(tx('sustained-write.skorost_v_barzata_zona_3000')), reset()),
          controls(
            range('gb', tx('sustained-write.arhiv'), 1, 100, 1, ' GB'),
            range('cache', tx('sustained-write.svoboden_barz_kesh'), 0, 32, 1, ' GB'),
            range('slow', tx('sustained-write.sled_kesha'), 200, 1500, 100, ' MB/s'),
          ),
          stage(
            cat(
              legend(
                [tx('sustained-write.barza_zona'), 'green'],
                [tx('sustained-write.sled_zapalvane'), 'amber'],
              ),
              track(
                tx('sustained-write.dyal_ot_dannite'),
                a + ' + ' + b + ' GB',
                [
                  [a, 'green'],
                  [b, 'amber'],
                ],
                gb,
              ),
              track(
                tx('sustained-write.dyal_ot_vremeto'),
                fmt(t1) + ' + ' + fmt(t2) + ' s',
                [
                  [t1, 'green'],
                  [t2, 'amber'],
                ],
                total,
              ),
            ),
          ),
          stats(
            [tx('sustained-write.obshto'), fmt(total) + ' s'],
            [tx('sustained-write.sredno'), fmt((gb * 1000) / total, 0) + ' MB/s', 'mint'],
            [tx('sustained-write.v_bavnata_faza'), fmt((t2 / total) * 100, 1) + '%'],
          ),
        ),
        b ? tx('sustained-write.pikat_ne_se_zapazva') : tx('sustained-write.arhivat_se_pobira_v_kesha'),
        tx('sustained-write.ot_obshto_gb_v_barzata_zona', {
          gb,
          a,
          p0: b
            ? tx('sustained-write.ostanalite') +
              b +
              tx('sustained-write.gb_opredelyat_oshte') +
              fmt(t2) +
              tx('sustained-write.s_ot_vremeto')
            : tx('sustained-write.tseliyat_zapis_zavarshva_v'),
        }),
      );
    },
    [tx('sustained-write.why.title'), tx('sustained-write.why.body')],
    tx('sustained-write.try'),
    [
      tx('sustained-write.extra.title'),
      p(tx('sustained-write.extra.body.0'), tx('sustained-write.extra.body.1')),
    ],
    defaultQ(
      tx('sustained-write.quiz.question'),
      ['27 GB', '28 GB', '29 GB'],
      1,
      tx('sustained-write.quiz.feedback.0'),
      tx('sustained-write.quiz.feedback.1'),
      tx('sustained-write.quiz.feedback.2'),
    ),
  );
}
