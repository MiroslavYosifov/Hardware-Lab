import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function fpsHz(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    narrow,
    stats,
    tools,
    box,
    svg,
    legend,
    M,
    G,
    B,
    W,
    D,
    rect,
    dot,
    txt,
    stack,
    row,
    cue,
    stage,
    p,
    sel,
    route,
    ticks,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  function frameCadence() {
    const { fps, hz, step: t } = s,
      n = 12,
      frames = Array.from({ length: n }, (_, i) => Math.floor((i * fps) / hz)),
      reps = frames.slice(0, t + 1).filter((x, i) => i && x === frames[i - 1]).length;
    const pic = svg(
      555,
      163,
      tx('_.nomer_na_kadara_pri_vsyako'),
      arr(n, i => {
        const x = 6 + i * 45,
          f = frames[i],
          cur = t === i,
          repeat = i && f === frames[i - 1];
        return cat(
          rect(x, 16, 40, 114, cur ? '#244d47' : '#142f35', cur ? M : '#375961', 4, 1.4),
          dot(x + 20, 113 - f * 3.5, 7, repeat ? G : B),
          txt(x + 20, 39, f, W, narrow.matches ? 23 : 17),
          txt(x + 20, 154, i + 1, cur ? M : D, narrow.matches ? 23 : 15),
        );
      }),
      'diagram',
    );
    return box(
      stack(
        row(
          sel(
            'fps',
            [
              [24, '24 FPS'],
              [30, '30 FPS'],
              [60, '60 FPS'],
              [90, '90 FPS'],
            ],
            tx('_.sadarzhanie'),
          ),
          sel(
            'hz',
            [
              [60, '60 Hz'],
              [120, '120 Hz'],
              [144, '144 Hz'],
            ],
            tx('_.displey'),
          ),
        ),
        stage(
          cat(
            legend([tx('_.nov_kadar'), 'ocean'], [tx('_.povtoren_kadar'), 'amber']),
            pic,
            cue(tx('_.gore_e_nomerat_na_pokazaniya')),
          ),
        ),
        route(ticks(n), t),
        stats(
          [tx('_.vreme'), fmt((t * 1000) / hz) + ' ms'],
          [tx('_.kadar'), frames[t], 'mint'],
          [tx('_.povtoreniya'), reps],
        ),
      ),
      t === 0
        ? tx('_.nachalo_na_poreditsata')
        : frames[t] === frames[t - 1]
          ? tx('_.edin_kadar_se_pokazva_otnovo')
          : frames[t] > frames[t - 1] + 1
            ? tx('_.mezhdinen_kadar_e_propusnat')
            : tx('_.nov_kadar_na_ekrana'),
      tx('_.pokazvame_nay_noviya', {
        p0: fmt(1000 / hz),
        p1: fmt(1000 / fps),
        p2: hz % fps === 0 ? tx('_.vseki_kadar_se_zadarzha') : tx('_.saotnoshenieto_ne_e_tsyalo_i'),
      }),
      tools(11),
    );
  }
  lesson(
    tx('fps-hz.name'),
    tx('fps-hz.title'),
    tx('fps-hz.lead'),
    { fps: 24, hz: 60, step: 0 },
    frameCadence,
    [tx('fps-hz.why.title'), tx('fps-hz.why.body')],
    tx('fps-hz.try'),
    [
      tx('fps-hz.extra.title'),
      p(
        '<pre>let x = 0\nlet previous\nfunction frame(now) {\n  const dt = (now - (previous ?? now)) / 1000\n  previous = now\n  x += 240 * dt\n  requestAnimationFrame(frame)\n}\nrequestAnimationFrame(frame)</pre>',
        tx('fps-hz.extra.body.1'),
        tx('fps-hz.extra.body.2'),
      ),
    ],
    defaultQ(
      tx('fps-hz.quiz.question'),
      ['5', fmt(2.5), '24'],
      0,
      tx('fps-hz.quiz.feedback.0'),
      tx('fps-hz.quiz.feedback.1'),
      tx('fps-hz.quiz.feedback.2'),
    ),
    { max: () => 11, keepStep: ['fps', 'hz'], delay: 950 },
  );
}
