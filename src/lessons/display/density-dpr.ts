import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function densityDpr(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    range,
    stats,
    reset,
    box,
    svg,
    N,
    rect,
    stack,
    row,
    label,
    cue,
    sbar,
    stage,
    code,
    p,
    sel,
    duo,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  const resolutions = [
    [1920, 1080],
    [2560, 1440],
    [3840, 2160],
  ];
  lesson(
    tx('density-dpr.name'),
    tx('density-dpr.title'),
    tx('density-dpr.lead'),
    { res: 1, inch: 27, dpr: 2 },
    () => {
      const { res, inch, dpr: k } = s,
        [w, h] = resolutions[res],
        ppi = Math.hypot(w, h) / inch,
        bw = 400 * k,
        bh = 225 * k;
      const fig = svg(
        340,
        195,
        tx('density-dpr.chetiri_na_dva_css_piksela_i') + k * k + tx('density-dpr.probi_vav_vseki'),
        arr(8, i => {
          const x = (i % 4) * 81 + 8,
            y = (i >> 2) * 82 + 14;
          return cat(
            rect(x, y, 78, 78, N, '#aecfc9', 3, 1),
            arr(k * k, j =>
              rect(
                x + 3 + ((j % k) * 73) / k,
                y + 3 + (Math.floor(j / k) * 73) / k,
                71 / k - 1,
                71 / k - 1,
                ['#539f9c', '#4bb892', '#deac61', '#6283b5'][i % 4],
                'none',
                2,
              ),
            ),
          );
        }),
        'diagram',
      );
      return box(
        stack(
          row(sel('res', ['Full HD', 'QHD', '4K UHD'], tx('density-dpr.panel')), reset()),
          duo(
            stack(
              sbar(tx('density-dpr.panel'), w + ' × ' + h),
              range('inch', tx('density-dpr.diagonal'), 13, 40, 1, '″'),
              label(tx('density-dpr.dpr_v_primera')),
              sel(
                'dpr',
                [
                  [1, '1×'],
                  [2, '2×'],
                  [3, '3×'],
                ],
                'DPR',
              ),
              code('canvas.width = ' + bw + '<br>canvas.height = ' + bh),
            ),
            stage(
              cat(
                label(tx('density-dpr.uvelichenie_na_4_2_css_px')),
                fig,
                cue(tx('density-dpr.edna_ramka_e_1_css_px_vatre')),
              ),
            ),
          ),
          stats(
            [tx('density-dpr.platnost'), fmt(ppi, 1) + ' PPI'],
            [tx('density-dpr.pikseli_v_bufera'), fmt(bw * bh, 0), 'mint'],
            ['RGBA8', fmt((bw * bh * 4) / 1048576, 2) + ' MiB'],
          ),
        ),
        tx('density-dpr.fizicheska_platnost_i'),
        tx('density-dpr.panelat_ima_piksela_na_inch', { p0: fmt(ppi, 1), k, p1: k * k, p2: k * k }),
      );
    },
    [tx('density-dpr.why.title'), tx('density-dpr.why.body')],
    tx('density-dpr.try'),
    [
      tx('density-dpr.extra.title'),
      p(
        '<pre>const dpr = window.devicePixelRatio || 1\ncanvas.style.width = "400px"\ncanvas.style.height = "225px"\ncanvas.width = Math.round(400 * dpr)\ncanvas.height = Math.round(225 * dpr)\nconst ctx = canvas.getContext("2d")\nctx.setTransform(dpr, 0, 0, dpr, 0, 0)</pre>',
        tx('density-dpr.extra.body.1'),
      ),
    ],
    defaultQ(
      tx('density-dpr.quiz.question'),
      ['90 000', '180 000', '360 000'],
      2,
      tx('density-dpr.quiz.feedback.0'),
      tx('density-dpr.quiz.feedback.1'),
      tx('density-dpr.quiz.feedback.2'),
    ),
  );
}
