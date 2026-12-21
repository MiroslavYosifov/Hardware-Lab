import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function inputLatency(kit: LabKit) {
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
    cue,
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
    tx('input-latency.name'),
    tx('input-latency.title'),
    tx('input-latency.lead'),
    { hz: 60, phase: 6, render: 10, y: 50, gtg: 4 },
    () => {
      const { hz, phase, render, y, gtg } = s,
        T = 1000 / hz,
        wait = phase,
        display = Math.ceil(render / T - 1e-9) * T,
        queue = display - render,
        scan = (y / 100) * T,
        total = wait + display + scan + gtg;
      const items: [string, number, string][] = [
        [tx('input-latency.vhod'), wait, 'steel'],
        [tx('input-latency.kadar'), render, 'ocean'],
        ['VSync', queue, 'amber'],
        [tx('input-latency.do_reda'), scan, 'green'],
        [tx('input-latency.prehod'), gtg, 'response'],
      ];
      return box(
        stack(
          row(
            sel(
              'hz',
              [
                [60, '60 Hz'],
                [120, '120 Hz'],
                [144, '144 Hz'],
              ],
              tx('input-latency.chestota'),
            ),
            reset(),
          ),
          <div className="grid2">
            {range('phase', tx('input-latency.do_sledvashto_chetene_na'), 0, 6, 0.5, ' ms')}
            {range('render', tx('input-latency.podgotovka_na_kadara'), 1, 25, 0.5, ' ms')}
            {range('y', tx('input-latency.pozitsiya_ot_gorniya_kray'), 0, 100, 5, '%')}
            {range('gtg', tx('input-latency.prehod_na_piksela'), 1, 12, 0.5, ' ms')}
          </div>,
          stage(
            cat(
              track(
                tx('input-latency.obshto_zakasnenie'),
                fmt(total) + ' ms',
                items.map(([a, v, c]) => [v, c]),
                Math.max(total, 32),
              ),
              legend(...items.map(([a, v, c]) => [a + ' ' + fmt(v) + ' ms', c])),
            ),
          ),
          cue(tx('input-latency.periods', { n: Math.round(display / T), ms: fmt(Math.max(0, queue)) })),
          stats(
            [tx('input-latency.tsikal'), fmt(T) + ' ms'],
            [tx('input-latency.do_skanirane'), fmt(wait + display) + ' ms'],
            [tx('input-latency.do_promyanata'), fmt(total) + ' ms', 'mint'],
          ),
        ),
        tx('input-latency.vremeto_za_reaktsiya_e_samo'),
        tx('input-latency.ot_prochita_na_vhoda_do', {
          p0: fmt(display),
          y,
          p1: fmt(scan),
          p2: fmt(gtg),
        }),
      );
    },
    [tx('input-latency.why.title'), tx('input-latency.why.body')],
    tx('input-latency.try'),
    [
      tx('input-latency.extra.title'),
      p(tx('input-latency.extra.body.0'), tx('input-latency.extra.body.1')),
    ],
    defaultQ(
      tx('input-latency.quiz.question'),
      ['29 ms', '14 ms', fmt(20.67) + ' ms'],
      0,
      tx('input-latency.quiz.feedback.0'),
      tx('input-latency.quiz.feedback.1'),
      tx('input-latency.quiz.feedback.2'),
    ),
  );
}
