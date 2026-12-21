import type { LabKit, State } from '../types';
export default function bytesInJs(kit: LabKit) {
  const { tx, hex, range, stats, box, stack, row, code, p, sel, nodes, defaultQ, lesson } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('bytes-in-js.name'),
    tx('bytes-in-js.title'),
    tx('bytes-in-js.lead'),
    { offset: 0, little: 0, value: 0 },
    () => {
      const a = new Uint8Array(s.value ? [255, 128, 0, 1] : [18, 52, 171, 205]),
        dv = new DataView(a.buffer),
        o = s.offset,
        le = !!s.little,
        x = dv.getUint16(o, le),
        y = dv.getInt16(o, le),
        hi = a[o + Number(le)],
        lo = a[o + Number(!le)];
      return box(
        stack(
          row(
            sel(
              'value',
              [tx('bytes-in-js.bufer_a'), tx('bytes-in-js.bufer_b')],
              tx('bytes-in-js.primer'),
            ),
            sel('little', ['Big-endian', 'Little-endian'], tx('bytes-in-js.baytov_red')),
          ),
          nodes(Array.from(a, (v, i) => [hex(v), i >= o && i < o + 2 ? 'live' : '', '+' + i])),
          range('offset', tx('bytes-in-js.nachalno_otmestvane'), 0, 2, 1, ' B'),
          code(
            <>
              view.getUint16({o}
              {', '}
              {String(le)})<br />
              {hi}
              {' × 256 + '}
              {lo}
              {' = '}
              {x}
            </>,
          ),
          stats(['Uint16', x, 'mint'], ['Int16', y], ['Hex', hex(x, 4)]),
        ),
        le ? tx('bytes-in-js.mladshiyat_bayt_e_parvi') : tx('bytes-in-js.starshiyat_bayt_e_parvi'),
        tx('bytes-in-js.baytat_s_teglo_256_e', { p0: hex(hi) }),
      );
    },
    [tx('bytes-in-js.why.title'), tx('bytes-in-js.why.body')],
    tx('bytes-in-js.try'),
    [
      tx('bytes-in-js.extra.title'),
      p(
        '<pre>const a = new Uint8Array([0x12, 0x34, 0xAB, 0xCD])\nconst view = new DataView(a.buffer)\nview.getUint16(0, false) // 4660\nview.getUint16(0, true)  // 13330</pre>',
        tx('bytes-in-js.extra.body.1'),
      ),
    ],
    defaultQ(
      tx('bytes-in-js.quiz.question'),
      ['3', '2', '1'],
      1,
      tx('bytes-in-js.quiz.feedback.0'),
      tx('bytes-in-js.quiz.feedback.1'),
      tx('bytes-in-js.quiz.feedback.2'),
    ),
  );
}
