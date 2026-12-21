import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function texturesUv(kit: LabKit) {
  const {
    tx,
    arr,
    fmt,
    range,
    reset,
    box,
    svg,
    W,
    N,
    rect,
    dot,
    txt,
    stack,
    row,
    label,
    controls,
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
    tx('textures-uv.name'),
    tx('textures-uv.title'),
    tx('textures-uv.lead'),
    { u: 40, v: 60, filter: 1 },
    () => {
      const a = [
          [248, 148, 94],
          [97, 216, 169],
          [74, 127, 231],
          [242, 217, 137],
        ],
        f = (x: number) => Math.min(1, Math.max(0, (2 * x) / 100 - 0.5)),
        u = f(s.u),
        v = f(s.v);
      const weights = (x: number, y: number) =>
        s.filter
          ? [(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y]
          : [0, 1, 2, 3].map(i => Number(i === Number(x >= 0.5) + 2 * Number(y >= 0.5)));
      const mix = (w: number[]) =>
        [0, 1, 2].map(j => Math.round(w.reduce((acc, k, i) => acc + k * a[i][j], 0)));
      const w = weights(u, v),
        rgb = mix(w);
      const source = svg(
        218,
        218,
        tx('textures-uv.chetiri_teksela_i_tochka_na'),
        cat(
          arr(4, i =>
            cat(
              rect(9 + (i % 2) * 100, 9 + (i >> 1) * 100, 100, 100, `rgb(${a[i]})`, 'none', 1),
              txt(59 + (i % 2) * 100, 65 + (i >> 1) * 100, fmt(w[i] * 100, 1) + '%', N, 17),
            ),
          ),
          dot(9 + s.u * 2, 9 + s.v * 2, 8, N),
          dot(9 + s.u * 2, 9 + s.v * 2, 4, W),
        ),
        'diagram',
      );
      const field = svg(
        218,
        218,
        tx('textures-uv.uvelichena_tekstura_sled'),
        cat(
          arr(32, i =>
            arr(32, j =>
              rect(
                9 + i * 6.25,
                9 + j * 6.25,
                6.65,
                6.65,
                `rgb(${mix(weights(f(((i + 0.5) * 100) / 32), f(((j + 0.5) * 100) / 32)))})`,
                'none',
                0,
              ),
            ),
          ),
          dot(9 + s.u * 2, 9 + s.v * 2, 8, N),
          dot(9 + s.u * 2, 9 + s.v * 2, 4, W),
        ),
        'diagram',
      );
      return box(
        stack(
          row(sel('filter', ['Nearest', 'Linear'], tx('textures-uv.filtar')), reset()),
          <div className="pair">
            <div className="center">{cat(label(tx('textures-uv.tegla')), source)}</div>
            <div className="center">{cat(label(tx('textures-uv.rezultat')), field)}</div>
          </div>,
          controls(
            range('u', 'U', 0, 100, 1, '', x => fmt(x / 100)),
            range('v', 'V', 0, 100, 1, '', x => fmt(x / 100)),
          ),
          row(
            code(`RGB (${rgb.join(', ')})`),
            <span
              style={{
                display: 'block',
                width: '24%',
                height: '46px',
                borderRadius: '8px',
                background: `rgb(${rgb})`,
              }}
            ></span>,
          ),
        ),
        s.filter
          ? tx('textures-uv.do_chetiri_sasedni_teksela')
          : tx('textures-uv.edin_nay_blizak_teksel'),
        s.filter
          ? tx('textures-uv.parvo_smesvame_lyav_i_desen')
          : tx('textures-uv.na_granitsata_mezhdu'),
      );
    },
    [tx('textures-uv.why.title'), tx('textures-uv.why.body')],
    tx('textures-uv.try'),
    [
      tx('textures-uv.extra.title'),
      p(
        '<pre>gl.texParameteri(gl.TEXTURE_2D,\n  gl.TEXTURE_MAG_FILTER, gl.LINEAR)</pre>',
        tx('textures-uv.extra.body.1'),
        tx('textures-uv.extra.body.2'),
      ),
    ],
    defaultQ(
      tx('textures-uv.quiz.question'),
      ['25%', '50%', '100%'],
      0,
      tx('textures-uv.quiz.feedback.0'),
      tx('textures-uv.quiz.feedback.1'),
      tx('textures-uv.quiz.feedback.2'),
    ),
  );
}
