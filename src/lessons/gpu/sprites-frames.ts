import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function spritesFrames(kit: LabKit) {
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
    nodes,
    track,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('sprites-frames.name'),
    tx('sprites-frames.title'),
    tx('sprites-frames.lead'),
    { atlas: 0, n: 600, layers: 2, target: 60 },
    () => {
      const { atlas: a, n, layers: l } = s,
        calls = a ? Math.ceil(n / 100) : n,
        cpu = 2 + 0.028 * calls + 0.002 * n,
        gpu = 2 + l * (2 + 0.003 * n),
        time = Math.max(cpu, gpu),
        budget = 1000 / s.target,
        mx = Math.max(time, budget),
        tags = ['A', 'B', 'C'];
      return box(
        stack(
          row(
            sel(
              'atlas',
              [tx('sprites-frames.tri_teksturi'), tx('sprites-frames.obsht_atlas')],
              tx('sprites-frames.teksturi'),
            ),
            reset(),
          ),
          row(
            label(tx('sprites-frames.target')),
            sel(
              'target',
              [
                [30, '30 FPS'],
                [60, '60 FPS'],
                [120, '120 FPS'],
              ],
              tx('sprites-frames.target'),
            ),
          ),
          controls(
            range('n', tx('sprites-frames.spraytove'), 100, 1200, 100),
            range('layers', tx('sprites-frames.pokrivashti_sloeve'), 1, 6),
          ),
          stage(
            cat(
              label(tx('sprites-frames.parvi_9_sprayta_red_na')),
              nodes(Array.from({ length: 9 }, (_, i) => [tags[i % 3], ['live', 'sky', 'stale'][i % 3]])),
              cue(
                a
                  ? tx('sprites-frames.edin_atlas_razlichni_uv')
                  : tx('sprites-frames.vsyaka_smyana_na_tekstura'),
              ),
            ),
          ),
          stage(
            cat(
              track(tx('sprites-frames.cpu_podgotovka'), fmt(cpu) + ' ms', [[cpu, 'ocean']], mx),
              track(tx('sprites-frames.gpu_risuvane'), fmt(gpu) + ' ms', [[gpu, 'green']], mx),
              track(tx('sprites-frames.byudzhet'), fmt(budget) + ' ms', [[budget, 'steel']], mx),
            ),
          ),
          stats(
            [tx('sprites-frames.komandi'), calls],
            [tx('sprites-frames.ogranichenie'), cpu >= gpu ? 'CPU' : 'GPU'],
            [
              tx('sprites-frames.kapatsitet'),
              fmt(1000 / time, 1) + ' FPS',
              time > budget ? 'gold' : 'mint',
            ],
          ),
        ),
        time > budget
          ? tx('sprites-frames.over', { fps: s.target })
          : tx('sprites-frames.within', { ms: fmt(budget) }),
        cpu > gpu
          ? tx('sprites-frames.podavaneto_na_komandi_otnema')
          : tx('sprites-frames.gpu_e_po_bavniyat_etap'),
      );
    },
    [tx('sprites-frames.why.title'), tx('sprites-frames.why.body')],
    tx('sprites-frames.try'),
    [
      tx('sprites-frames.extra.title'),
      p(
        '<pre>CPU = 2 + 0.028 × draws + 0.002 × sprites\nGPU = 2 + layers × (2 + 0.003 × sprites)</pre>',
        tx('sprites-frames.extra.body.1'),
        tx('sprites-frames.extra.body.2'),
      ),
    ],
    defaultQ(
      tx('sprites-frames.quiz.question'),
      [
        tx('sprites-frames.quiz.options.0'),
        tx('sprites-frames.quiz.options.1'),
        tx('sprites-frames.quiz.options.2'),
      ],
      1,
      tx('sprites-frames.quiz.feedback.0'),
      tx('sprites-frames.quiz.feedback.1'),
      tx('sprites-frames.quiz.feedback.2'),
    ),
  );
}
