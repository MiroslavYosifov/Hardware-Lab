import { landscape } from '../landscape';
import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function vsyncVrr(kit: LabKit) {
  const {
    tx,
    fmt,
    range,
    stats,
    reset,
    box,
    svg,
    legend,
    G,
    rect,
    line,
    defs,
    stack,
    row,
    label,
    p,
    sel,
    duo,
    track,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('vsync-vrr.name'),
    tx('vsync-vrr.title'),
    tx('vsync-vrr.lead'),
    { mode: 0, ready: 12 },
    () => {
      const { mode: m, ready: r } = s,
        period = 1000 / 120,
        change = m === 0 ? r : m === 1 ? Math.ceil(r / period - 1e-8) * period : Math.max(period, r),
        fract = m === 0 ? (r / period) % 1 : 0,
        cut = fract > 1e-6 && fract < 0.999999,
        top = cut ? fract : 0;
      const scene = (x: number) =>
        cat(
          <g transform="translate(163 103)">{landscape(300, 170)}</g>,
          rect(x, 18, 19, 170, '#fffada', '#1d3840', 0, 2),
        );
      const image = svg(
        326,
        209,
        cut ? tx('vsync-vrr.gornata_chast_e_ot_stariya') : tx('vsync-vrr.tseliyat_kadar_e_nov'),
        cat(
          defs,
          <clipPath id="old">
            <rect x="12" y="18" width="302" height={170 * top} />
          </clipPath>,
          scene(218),
          cut
            ? cat(<g clipPath="url(#old)">{scene(92)}</g>, line('M7 ' + (18 + 170 * top) + 'h312', G, 2))
            : '',
          rect(11, 16, 304, 174, 'none', '#a0b7bc', 4, 3),
        ),
        'diagram',
      );
      return box(
        stack(
          row(
            sel('mode', [tx('vsync-vrr.bez_vsync'), 'VSync', 'VRR'], tx('vsync-vrr.sinhronizatsiya')),
            reset(),
          ),
          duo(
            image,
            stack(
              label(m === 2 ? 'VRR · 48–120 Hz' : tx('vsync-vrr.fiksirani_120_hz')),
              range('ready', tx('vsync-vrr.gotov_nov_kadar_sled'), 1, 20, 0.5, ' ms'),
              track(tx('vsync-vrr.izchislenie'), fmt(r) + ' ms', [[r, 'ocean']], 25),
              track(
                tx('vsync-vrr.smyana_na_bufera'),
                fmt(change) + ' ms',
                [
                  [r, 'ocean'],
                  [change - r, 'amber'],
                ],
                25,
              ),
              legend([tx('vsync-vrr.gotovnost'), 'ocean'], [tx('vsync-vrr.chakane'), 'amber']),
            ),
          ),
          stats(
            [tx('vsync-vrr.izchakvane'), fmt(change - r) + ' ms', 'gold'],
            [tx('vsync-vrr.razkasvane'), cut ? tx('vsync-vrr.da') : tx('vsync-vrr.ne')],
            [tx('vsync-vrr.granitsa'), cut ? fmt(top * 100, 1) + '%' : '—', 'mint'],
          ),
        ),
        cut
          ? tx('vsync-vrr.edin_obhod_chasti_ot_dva')
          : m === 2
            ? tx('vsync-vrr.promenliv_moment_na')
            : tx('vsync-vrr.nov_kadar_na_granitsata'),
        cut
          ? tx('vsync-vrr.byalata_kolona_se_e')
          : m === 2
            ? tx('vsync-vrr.v_poddarzhaniya_diapazon')
            : tx('vsync-vrr.smyanata_savpada_s_nachaloto'),
      );
    },
    [tx('vsync-vrr.why.title'), tx('vsync-vrr.why.body')],
    tx('vsync-vrr.try'),
    [tx('vsync-vrr.extra.title'), p(tx('vsync-vrr.extra.body.0'), tx('vsync-vrr.extra.body.1'))],
    defaultQ(
      tx('vsync-vrr.quiz.question'),
      [fmt(8.33) + ' ms', '12 ms', fmt(16.67) + ' ms'],
      2,
      tx('vsync-vrr.quiz.feedback.0'),
      tx('vsync-vrr.quiz.feedback.1'),
      tx('vsync-vrr.quiz.feedback.2'),
    ),
  );
}
