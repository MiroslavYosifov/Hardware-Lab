import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function ddrTimings(kit: LabKit) {
  const {
    tx,
    fmt,
    range,
    stats,
    reset,
    box,
    stack,
    row,
    label,
    cue,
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
    tx('ddr-timings.name'),
    tx('ddr-timings.title'),
    tx('ddr-timings.lead'),
    { speed: 6000, cl: 30, ch: 1 },
    () => {
      const { speed: v, cl, ch } = s,
        ns = (2000 * cl) / v,
        bw = (v * 8 * ch) / 1000;
      return box(
        stack(
          row(label(tx('ddr-timings.referentsiya_3200_mt_s_cl16')), reset()),
          controls(
            range('speed', tx('ddr-timings.skorost'), 2400, 8000, 200, ' MT/s'),
            range('cl', 'CAS latency', 12, 48, 1, tx('ddr-timings.tsikala')),
          ),
          row(
            label(tx('ddr-timings.obshta_shirina_na_dannite')),
            sel(
              'ch',
              [
                [1, tx('ddr-timings.64_bita')],
                [2, tx('ddr-timings.128_bita')],
              ],
              tx('ddr-timings.shirina'),
            ),
          ),
          stage(
            cat(
              track(
                tx('ddr-timings.cas_po_malko_e_po_dobre'),
                fmt(ns) + ' ns',
                [[ns, 'amber']],
                Math.max(10, ns),
              ),
              track(tx('ddr-timings.referentno_cas'), '10 ns', [[10, 'steel']], Math.max(10, ns)),
              track(
                tx('ddr-timings.prenos_teoretichen'),
                fmt(bw) + ' GB/s',
                [[bw, 'green']],
                Math.max(25.6, bw),
              ),
              track(
                tx('ddr-timings.referenten_prenos'),
                fmt(25.6) + ' GB/s',
                [[25.6, 'steel']],
                Math.max(25.6, bw),
              ),
            ),
          ),
          cue(tx('ddr-timings.transfer64', { ns: fmt(64 / bw, 3) })),
          stats(
            [tx('ddr-timings.takt_na_shinata'), v / 2 + ' MHz'],
            [tx('ddr-timings.edin_tsikal'), fmt(2000 / v, 3) + ' ns'],
            ['CAS', fmt(ns) + ' ns', 'mint'],
          ),
        ),
        Math.abs(ns - 10) < 0.001
          ? tx('ddr-timings.ednakva_cas_latentnost')
          : ns < 10
            ? tx('ddr-timings.po_kratko_chakane_sled_read')
            : tx('ddr-timings.po_dalgo_chakane_sled_read'),
        tx('ddr-timings.2000_ns_prenosat_e_miliona', { cl, v, p0: fmt(ns), p1: 8 * ch }),
      );
    },
    [tx('ddr-timings.why.title'), tx('ddr-timings.why.body')],
    tx('ddr-timings.try'),
    [tx('ddr-timings.extra.title'), p(tx('ddr-timings.extra.body.0'), tx('ddr-timings.extra.body.1'))],
    defaultQ(
      tx('ddr-timings.quiz.question'),
      ['10 ns', '5 ns', '24 ns'],
      0,
      '24 × 2000 / 4800 = 10 ns.',
      tx('ddr-timings.quiz.feedback.1'),
      tx('ddr-timings.quiz.feedback.2'),
    ),
  );
}
