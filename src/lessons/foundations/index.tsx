// Lessons of module "foundations". Text lives in src/content/<lang>/foundations.json.
// define(E) runs on every mount; E holds the lab kit (see engines/lab/kit.tsx).
import { child, joined } from '../../engines/shared/markup';
import { GuideProgress } from '../../engines/lab/catalog';
import type { CourseDefinition, LabKit, Markup, State } from '../types';

/** Bits & bytes keeps the last action, race conditions a log of worker turns. */
type FoundationState = State & { last: string; log: number[] };
export default function define(E: LabKit) {
  const {
    ico,
    num,
    arr,
    hex,
    fmt,
    lessons,
    narrow,
    segment,
    range,
    stats,
    ib,
    reset,
    tools,
    strip,
    box,
    panel,
    more,
    svg,
    M,
    G,
    B,
    W,
    D,
    F,
    N,
    rect,
    dot,
    line,
    txt,
    defs,
    pins,
    screw,
    pad,
    stack,
    row,
    label,
    cue,
    status,
    sbar,
    controls,
    stage,
    code,
    p,
    sel,
    nodes,
    duo,
    track,
    route,
    table,
    stepHead,
    ticks,
    defaultQ,
    lesson,
    welcome,
  } = E;
  const tx = E.tx;
  let s: FoundationState;
  E.bind(v => {
    s = v as FoundationState;
  });
  const cold = [
    ['SSD', tx('_.read_the_sprite_file'), tx('_.the_file_starts_on_a_solid')],
    ['RAM', tx('_.bring_the_bytes_into_ram'), tx('_.the_drive_controller')],
    ['CPU', tx('_.decode_the_image'), tx('_.the_central_processing_unit')],
    ['RAM', tx('_.keep_the_decoded_pixels'), tx('_.the_decoder_writes_a_pixel')],
    ['GPU', tx('_.upload_and_draw'), tx('_.the_image_is_uploaded_to_a')],
    ['Display', tx('_.scan_out_the_frame'), tx('_.at_presentation_time_the')],
  ];
  const warm = [
    ['CPU', tx('_.submit_another_draw'), tx('_.the_existing_texture_is')],
    ['GPU', tx('_.reuse_the_texture'), tx('_.the_gpu_samples_the_resident')],
    ['Display', tx('_.present_the_new_frame'), tx('_.the_display_engine_scans_out')],
  ];
  const parts = [
    ['SSD', tx('_.ssd_persistent_storage'), tx('_.a_solid_state_drive_stores')],
    ['RAM', tx('_.ram_working_memory'), tx('_.dynamic_ram_holds_bits_as')],
    ['CPU', tx('_.cpu_general_purpose'), tx('_.a_processor_core_runs')],
    ['GPU', tx('_.gpu_parallel_computation'), tx('_.a_gpu_runs_many_operations')],
    ['Display', tx('_.display_visible_output'), tx('_.resolution_counts_pixels')],
  ];
  function landscape(w: number, h: number, draw = true) {
    return (
      <svg
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        viewBox="0 0 120 68"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <rect width="120" height="68" fill={draw ? 'url(#sky)' : '#122e38'} />
        {draw ? (
          <>
            <circle cx="85" cy="24" r="11" fill="#ffe59e" />
            <path d="M0 41 25 19 51 41 66 27 89 47 108 33 120 39V68H0" fill="#567f95" />
            <path d="M13 30 25 19 36 29 28 26 23 29 21 26Z" fill="#d2e7dd" />
            <path d="M0 49 25 39 36 45 67 22 101 49 120 41V68H0" fill="#295368" />
            <path d="M53 33 67 22 83 34 71 30 65 34 62 30Z" fill="#d3eddf" />
            <path d="M0 46 36 51 57 45 78 51 120 43V68H0" fill="#1e736b" />
            <path d="M0 53H120V68H0Z" fill="#64c8b3" />
            <path d="M0 51 43 57 28 60 15 62 38 68H0M120 45 77 57 96 62 84 68H120" fill="#0c4247" />
            {joined(
              [3, 12, 17, 28, 95, 101, 110, 117].map((x, i) => (
                <path d={`M${x} ${i % 2 ? 34 : 44}l-5 14h2l-5 8h16l-5-8h2Z`} fill="#103740" />
              )),
              '',
            )}
            <path d="M49 57h22m-10 4h16m-35 3h13" stroke="#d7f0cc" strokeWidth="1.5" />
          </>
        ) : (
          <>
            <path stroke="#406171" d="M8 58h104M8 10h104M8 34h104M60 10v48M34 10v48M86 10v48" />
            <path d="M34 44 55 23 69 37 78 28 89 40" fill="none" stroke="#60828c" strokeWidth="2" />
          </>
        )}
      </svg>
    );
  }
  function machineArt(steps: string[][], i: number) {
    const mob = narrow.matches,
      w = mob ? 400 : 900,
      h = mob ? 445 : 294;
    const positions: Record<string, [number, number]> = mob
      ? { SSD: [94, 60], RAM: [303, 60], CPU: [94, 216], GPU: [303, 216], Display: [199, 361] }
      : { SSD: [107, 136], RAM: [350, 61], CPU: [350, 206], GPU: [593, 136], Display: [802, 136] };
    const paths = mob
      ? [
          'M94 60H303',
          'M303 60v78H94V216',
          'M94 216V138H303V60',
          'M303 60V216',
          'M303 216H382V316L337 361H199',
          'M94 216H303',
        ]
      : [
          'M107 136H216L291 61H350',
          'M350 61V206',
          'M350 206V61',
          'M350 61H426L501 136H593',
          'M593 136H802',
          'M350 206H431L501 136H593',
        ];
    const inspecting = steps === parts,
      active = steps[i][0],
      trail = inspecting ? [] : steps === cold ? [-1, 0, 1, 2, 3, 4] : [-1, 5, 4],
      prev = inspecting ? [] : steps.slice(0, i + 1).map(z => z[0]);
    const pinrow = (
      x: number,
      y: number,
      n: number,
      pitch: number,
      width: number,
      height: number,
      color = '#debc75',
    ) =>
      arr(n, k => <rect x={x + pitch * k} y={y} width={width} height={height} rx=".65" fill={color} />);
    const fan = (x: number) => (
      <g transform={`translate(${x} 0)`}>
        <circle r="30" fill="#0a141b" stroke="#61757c" strokeWidth="2" />
        {arr(11, j => (
          <path
            d="M5 -4 Q11 -24 25 -15 Q19 -14 14 -2 L6 3Z"
            fill="url(#blade)"
            transform={`rotate(${(j * 360) / 11})`}
          />
        ))}
        <circle r="8" fill="#182e36" stroke="#6b8488" strokeWidth="2" />
        <circle r="3" fill="#425d65" />
      </g>
    );
    const art: Record<string, Markup> = {
      SSD: (
        <>
          <rect x="-72" y="-25" width="144" height="50" rx="4" fill="url(#pcb)" stroke="#59a593" />
          <circle cx="-64" r="5" stroke="#e8c776" strokeWidth="3" fill="#0b2424" />
          {pinrow(-58, -26, 18, 6, 2.7, 3, '#77c1b2')}
          {arr(2, k => (
            <g transform={`translate(${-53 + k * 38} -18)`}>
              <rect width="34" height="36" rx="3" fill="url(#chip)" stroke="#0f2026" />
              <path d="M4 23h21m-21 4h13" stroke="#405157" strokeWidth="1.2" />
              <circle cx="5" cy="5" r="1.5" fill="#7e8a82" />
            </g>
          ))}
          <rect x="28" y="-15" width="26" height="30" rx="2" fill="url(#steel)" stroke="#0b2a34" />
          <path stroke="#183134" strokeWidth="2" d="M36 -5h11m-11 5h11m-11 5h5" />
          <g transform="rotate(90)">{pinrow(-22, -74, 12, 3.8, 2.5, 10)}</g>
        </>
      ),
      RAM: arr(2, k => (
        <g transform={`translate(0 ${k ? 5 : -31})`}>
          <rect x="-73" y="0" width="146" height="30" rx="2.5" fill="url(#pcb)" stroke="#589f8a" />
          {arr(8, a => (
            <>
              <rect
                x={-66 + a * 17}
                y="4"
                width="14"
                height="18"
                rx="1"
                fill="url(#chip)"
                stroke="#0d2429"
              />
              <rect x={-64 + a * 17} y="6" width="2" height="2" fill="#849394" />
            </>
          ))}
          {pinrow(-68, 26, 19, 3.3, 2.3, 6)}
          {pinrow(0, 26, 21, 3.3, 2.3, 6)}
        </g>
      )),
      CPU: (
        <>
          <rect
            x="-49"
            y="-49"
            width="98"
            height="98"
            rx="7"
            fill="#18383e"
            stroke="#50737a"
            strokeWidth="2"
          />
          {arr(4, k => (
            <g transform={`rotate(${k * 90})`}>{pinrow(-38, -51, 20, 3.9, 2, 10)}</g>
          ))}
          <rect x="-41" y="-41" width="82" height="82" rx="5" fill="url(#pcb)" stroke="#86c8ad" />
          <path
            d="M-31 -35H31L35 -31V31L31 35H-31L-35 31V-31Z"
            fill="url(#steel)"
            stroke="#bbd0ca"
            strokeWidth="1.5"
          />
          <path d="M-29 -29h12l-12 12Z" fill="#fbdd92" />
          <g transform="translate(-13 -13)" stroke="#45636a">
            <rect width="26" height="26" rx="2" fill="#89a2a3" />
            <path d="M0 13h26M13 0v26" strokeWidth="2" />
            <path d="M4 4h5v5H4zm13 13h5v5h-5z" fill="#46636c" />
          </g>
        </>
      ),
      GPU: (
        <>
          <rect x="-74" y="-40" width="148" height="80" rx="4" fill="url(#pcb)" stroke="#628b7e" />
          {pinrow(-60, 39, 7, 3.4, 2.4, 7)}
          {pinrow(-32, 39, 23, 3.4, 2.4, 7)}
          <path d="M-80 -49H-71V48h-6V-42h-10v-7Z" fill="url(#steel)" />
          <rect
            x="-69"
            y="-36"
            width="139"
            height="72"
            rx="8"
            fill="url(#chip)"
            stroke="#526c73"
            strokeWidth="2"
          />
          {pinrow(-62, -32, 41, 3, 1, 64, '#29414b')}
          {fan(-34)}
          {fan(34)}
          <path d="M-68-22v-12h21M68 22v12H47" stroke="#68c7ac" strokeWidth="2" fill="none" />
        </>
      ),
      Display: (
        <>
          <path d="M-8 26H8l3 25h21v5h-64v-5h21Z" fill="url(#steel)" stroke="#17272e" />
          <rect
            x="-73"
            y="-49"
            width="146"
            height="92"
            rx="6"
            fill="#0a171e"
            stroke="#91aaa9"
            strokeWidth="2"
          />
          <g transform="translate(0 -5)">
            {landscape(132, 75, active === 'Display' || steps === warm || inspecting)}
          </g>
          <circle cy="38" cx="62" r="1.6" fill="#88ffbf" />
        </>
      ),
    };
    const names: Record<string, string> = {
      SSD: 'SSD',
      RAM: 'RAM',
      CPU: 'CPU',
      GPU: 'GPU',
      Display: 'DISPLAY',
    };
    const offsets: Record<string, number> = { SSD: 51, RAM: 61, CPU: 73, GPU: 70, Display: 76 };
    const hotspots: Record<string, [number, number]> = {
      SSD: [34, 59],
      RAM: [43, 69],
      CPU: [54, 81],
      GPU: [51, 78],
      Display: [55, 84],
    };
    const spots = joined(
      parts.map(([k], j) => {
        const [x, y] = positions[k],
          rx = k === 'CPU' ? 56 : 82,
          ry = hotspots[k][0],
          dy = hotspots[k][1];
        return (
          <button
            className="hotspot"
            data-act={`inspect${j}`}
            title={tx('_.inspect', { k })}
            aria-label={tx('_.inspect', { k })}
            style={{
              left: `${((x - rx) * 100) / w}%`,
              top: `${((y - ry) * 100) / h}%`,
              width: `${(rx * 200) / w}%`,
              height: `${((ry + dy) * 100) / h}%`,
            }}
          ></button>
        );
      }),
      '',
    );
    return (
      <div className="map-picture">
        {svg(
          w,
          h,
          tx('_.desktop_computer_highlighted') + active + '. ' + steps[i][1],
          <>
            <defs>
              <linearGradient id="steel" x2="1" y2="1">
                <stop stopColor="#f2f7e9" />
                <stop offset=".46" stopColor="#92a9ac" />
                <stop offset=".58" stopColor="#d2dcd7" />
                <stop offset="1" stopColor="#72898e" />
              </linearGradient>
              <linearGradient id="sky" x2="0" y2="1">
                <stop stopColor="#5a97c8" />
                <stop offset=".64" stopColor="#f6c092" />
              </linearGradient>
              <linearGradient id="chip" x2="0.5" y2="1">
                <stop stopColor="#374c57" />
                <stop offset="1" stopColor="#0c171f" />
              </linearGradient>
              <linearGradient id="pcb" x2=".8" y2="1">
                <stop stopColor="#317e65" />
                <stop offset="1" stopColor="#174c42" />
              </linearGradient>
              <linearGradient id="blade" x2=".4" y2="1">
                <stop stopColor="#72858e" />
                <stop offset="1" stopColor="#172833" />
              </linearGradient>
              <radialGradient id="halo">
                <stop stopColor="#5effbb" stopOpacity=".29" />
                <stop offset="1" stopColor="#5effbb" stopOpacity="0" />
              </radialGradient>
              <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r=".85" fill="#2b4851" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <g stroke="#265153" strokeWidth="1.1" fill="none" opacity=".8">
              {arr(4, k => (
                <g
                  transform={`translate(${k % 2 ? w : 0} ${k > 1 ? h : 0}) scale(${k % 2 ? -1 : 1} ${k > 1 ? -1 : 1})`}
                >
                  {arr(5, j => (
                    <>
                      <path
                        d={`M-1 ${18 + j * 6}h${53 - j * 4}l21 21h${30 + j * 10}l24 -24h${44 + j * 2}`}
                      />
                      <circle cx={171 + j * 8} cy={15 + j * 6} r="2" />
                    </>
                  ))}
                  <path d="M0 93h10l23-23h62l38 38h36m-169-9h13l23-23h53l38 38h34" />
                  <circle cx="169" cy="108" r="2" />
                </g>
              ))}
            </g>
            {joined(
              [0, 1, 3, 4, 5].map(k =>
                arr(3, j => (
                  <path
                    d={paths[k]}
                    transform={`translate(${(j - 1) * 4} ${(j - 1) * 4})`}
                    fill="none"
                    stroke="#3b6469"
                    strokeWidth="1.6"
                  />
                )),
              ),
              '',
            )}
            {joined(
              trail
                .slice(1, i + 1)
                .map((k, j) => (
                  <path
                    d={paths[k]}
                    fill="none"
                    stroke={j === i - 1 ? '#73f6bb' : '#479483'}
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                )),
              '',
            )}
            {i && !inspecting ? (
              <path
                className="pulse"
                d={paths[trail[i]]}
                stroke="#fffed5"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="4 28"
                fill="none"
              />
            ) : (
              ''
            )}
            {joined(
              Object.entries(positions).map(([k, [x, y]]) => {
                const act = active === k,
                  r = k === 'CPU' ? 56 : 82,
                  ry = k === 'SSD' ? 33 : k === 'RAM' ? 43 : k === 'Display' ? 56 : 55,
                  lab = offsets[k],
                  lw = k === 'Display' ? 103 : 64;
                return (
                  <g transform={`translate(${x} ${y})`}>
                    {act ? (
                      <>
                        <ellipse rx="120" ry="115" fill="url(#halo)" />
                        <rect
                          x={-r}
                          y={-ry}
                          width={r * 2}
                          height={ry * 2}
                          rx="9"
                          stroke="#72f5ba"
                          strokeWidth="2"
                          fill="#173c36"
                        />
                      </>
                    ) : (
                      ''
                    )}
                    {art[k]}
                    <rect
                      x={-lw / 2}
                      y={lab - 16}
                      rx="5"
                      width={lw}
                      height="24"
                      fill={act ? '#71edbc' : '#0d2127'}
                    />
                    <text
                      textAnchor="middle"
                      y={lab + 1}
                      fontFamily="monospace"
                      fontSize={mob ? 16 : 16.5}
                      fontWeight="bold"
                      letterSpacing="1.5"
                      fill={act ? '#0c312b' : prev.includes(k) ? '#8adbc4' : '#c3d4d7'}
                    >
                      {names[k]}
                    </text>
                  </g>
                );
              }),
              '',
            )}
          </>,
          'board',
        )}
        {spots}
      </div>
    );
  }
  lessons.push({
    name: tx('inside-a-computer.name'),
    title: tx('inside-a-computer.title'),
    group: tx('inside-a-computer.group'),
    lead: tx('inside-a-computer.lead'),
    init: { warm: 0, step: 0 },
    max: () => [5, 2, 4][s.warm],
    delay: 5300,
    action(k) {
      if (k.startsWith('inspect')) {
        s.warm = 2;
        s.step = Number(k.slice(7));
      }
    },
    render() {
      const seq = [cold, warm, parts][s.warm],
        step = seq[s.step],
        labels = [
          [
            tx('inside-a-computer.read'),
            tx('inside-a-computer.transfer'),
            tx('inside-a-computer.decode'),
            tx('inside-a-computer.buffer'),
            tx('inside-a-computer.draw'),
            tx('inside-a-computer.present'),
          ],
          [
            tx('inside-a-computer.submit'),
            tx('inside-a-computer.draw'),
            tx('inside-a-computer.present'),
          ],
          parts.map(p => p[0]),
        ][s.warm];
      return box(
        <>
          <div className="row spread">
            {segment(
              'warm',
              [
                [0, tx('inside-a-computer.first_load')],
                [1, tx('inside-a-computer.texture_cached')],
                [2, tx('inside-a-computer.parts')],
              ],
              tx('inside-a-computer.walkthrough_mode'),
            )}
            <div className="status">
              {s.warm === 2 ? tx('inside-a-computer.part') : tx('inside-a-computer.step')} {s.step + 1}
              {' / '}
              {seq.length}
            </div>
          </div>
          {machineArt(seq, s.step)}
          <div className="route">
            {joined(
              seq.map(([part, title], i) => (
                <button
                  className={`routebtn ${i < s.step ? 'past' : ''}`}
                  data-step={i}
                  aria-label={tx('inside-a-computer.step_2', { p0: i + 1, title })}
                  aria-current={i === s.step ? 'step' : undefined}
                >
                  <span></span>
                  {labels[i]}
                </button>
              )),
              '',
            )}
          </div>
        </>,
        step[1],
        step[2],
        tools(seq.length - 1, {
          label: s.warm === 2 ? tx('inside-a-computer.next_part') : tx('inside-a-computer.next_step'),
        }),
        'map',
      );
    },
    why: [tx('inside-a-computer.why.title'), tx('inside-a-computer.why.body')],
    try: tx('inside-a-computer.try'),
    extra: [
      tx('inside-a-computer.extra.title'),
      <>
        <p>{tx('inside-a-computer.javascript_asks_a_browser_or')}</p>
        <p>{tx('inside-a-computer.this_example_assumes_a_local')}</p>
        <p>{tx('inside-a-computer.the_motherboard_connects')}</p>
      </>,
    ],
    q: [
      tx('inside-a-computer.quiz.question'),
      [
        tx('inside-a-computer.quiz.options.0'),
        tx('inside-a-computer.quiz.options.1'),
        tx('inside-a-computer.quiz.options.2'),
      ],
      0,
      [
        tx('inside-a-computer.quiz.feedback.0'),
        tx('inside-a-computer.quiz.feedback.1'),
        tx('inside-a-computer.quiz.feedback.2'),
      ],
    ],
  });
  lessons.push({
    name: tx('bits-bytes.name'),
    group: tx('bits-bytes.group'),
    title: tx('bits-bytes.title'),
    lead: tx('bits-bytes.lead'),
    init: { byte: 65, last: '' },
    always: true,
    change() {
      s.last = '';
    },
    action(k) {
      if (k.startsWith('bit')) s.byte ^= 1 << Number(k.slice(3));
      else s.byte = (s.byte + (k === 'inc' ? 1 : 255)) & 255;
      s.last = k;
    },
    render() {
      const b = s.byte,
        ascii =
          b === 32
            ? tx('bits-bytes.space')
            : b >= 33 && b <= 126
              ? String.fromCharCode(b)
              : b < 32 || b === 127
                ? tx('bits-bytes.control')
                : tx('bits-bytes.outside_ascii'),
        signed = b > 127 ? b - 256 : b;
      const parts = Array.from({ length: 8 }, (_, i) => 128 >> i).filter(x => b & x);
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="tag">8-bit register</div>
            <div className="row">
              <button className="btn-sm" data-act="dec">
                − 1
              </button>
              <button className="btn-sm" data-act="inc">
                + 1
              </button>
              {reset()}
            </div>
          </div>
          <div className="bits">
            {arr(8, i => (
              <button
                data-act={`bit${7 - i}`}
                aria-label={tx('bits-bytes.bit_weight', { p0: 7 - i, p1: 128 >> i })}
                aria-pressed={!!(b & (128 >> i))}
              >
                <span>{128 >> i}</span>
                <b>{(b >> (7 - i)) & 1}</b>
              </button>
            ))}
          </div>
          <div className="sum mono center">
            {parts.length ? parts.join(' + ') : '0'}
            {' = '}
            <b className="mint">{b}</b>
          </div>
          <div className="hair"></div>
          {stats(
            [tx('bits-bytes.unsigned'), b, 'mint'],
            [tx('bits-bytes.signed'), signed],
            [tx('bits-bytes.hexadecimal'), hex(b)],
          )}
          <div className="pair">
            <div className="plate">
              <div className="tiny">ASCII</div>
              <div className="readout">{ascii}</div>
            </div>
            <div className="plate">
              <div className="tiny">{tx('bits-bytes.gray_level')}</div>
              <div className="row">
                <span className="swatch" style={{ background: `rgb(${b},${b},${b})` }}></span>
                <span className="mono">{fmt((100 * b) / 255, 1)}%</span>
              </div>
            </div>
          </div>
          <div className="row spread">
            <span className="faint">{tx('bits-bytes.presets')}</span>
            {segment(
              'byte',
              [0, 65, 127, 255].map(n => [n, n]),
              tx('bits-bytes.byte_presets'),
            )}
          </div>
        </div>,
        b === 42
          ? tx('bits-bytes.you_built_42')
          : b === 0 && s.last === 'inc'
            ? tx('bits-bytes.the_byte_wrapped_to_zero')
            : b >= 128
              ? tx('bits-bytes.the_high_bit_is_set')
              : tx('bits-bytes.add_the_weights_of_the_1s'),
        b === 0 && s.last === 'inc'
          ? tx('bits-bytes.255_1_needs_a_ninth_bit_an')
          : b >= 128
            ? tx('bits-bytes.unsigned_this_byte_is_in_two', { b, signed })
            : tx('bits-bytes.the_leftmost_bit_is_zero_so', { b }),
      );
    },
    why: [tx('bits-bytes.why.title'), tx('bits-bytes.why.body')],
    try: tx('bits-bytes.try'),
    extra: [
      tx('bits-bytes.extra.title'),
      <>
        <p>
          {tx('bits-bytes.javascript_s')} <code>{tx('bits-bytes.number')}</code>{' '}
          {tx('bits-bytes.uses_binary64_semantics')} <code>Uint8Array</code>{' '}
          {tx('bits-bytes.keeps_it_modulo_256_two')}
        </p>
        <pre>{tx('bits-bytes.const_u_new_uint8array_255')}</pre>
        <p>
          {tx('bits-bytes.a_larger_integer_spans')} <code>DataView</code>{' '}
          {tx('bits-bytes.when_a_file_or_network')}
        </p>
      </>,
    ],
    q: [
      tx('bits-bytes.quiz.question'),
      ['260', '255', '4'],
      2,
      [
        tx('bits-bytes.quiz.feedback.0'),
        tx('bits-bytes.quiz.feedback.1'),
        tx('bits-bytes.quiz.feedback.2'),
      ],
    ],
  });
  function gates(a: number, b: number) {
    const sum = a ^ b,
      carry = a & b,
      col = (x: number) => (x ? '#71edbc' : '#68828a');
    const wire = (v: number, path: string) => (
      <path d={path} fill="none" stroke={col(v)} strokeWidth="3" strokeLinejoin="round" />
    );
    const label = (x: number, y: number, t: Markup, c = '#e1eeec', size = 17) => (
      <text x={x} y={y} fill={c} fontSize={size} textAnchor="middle" fontFamily="monospace">
        {t}
      </text>
    );
    return svg(
      412,
      205,
      tx('_.a_plus_b_produces_sum_bit', { a, b, sum, carry }),
      <>
        {wire(a, 'M41 54H182 M80 54V144H179')}
        {wire(b, 'M41 163H70Q80 151 90 163H179 M119 163V73H182')}
        <circle cx="80" cy="54" r="4.6" fill={col(a)} />
        <circle cx="119" cy="163" r="4.6" fill={col(b)} />
        {label(21, 59, 'A ' + a, col(a))}
        {label(21, 168, 'B ' + b, col(b))}
        {wire(sum, 'M279 64H338')}
        {wire(carry, 'M279 154H338')}
        <g stroke={col(sum)} strokeWidth="2.5">
          <path d="M170 32Q199 64 170 96" fill="none" />
          <path d="M180 32Q209 64 180 96Q246 99 279 64Q246 29 180 32Z" fill="#18353c" />
        </g>
        <path
          d="M179 122H247A32 32 0 0 1 247 186H179Z"
          fill="#18353c"
          stroke={col(carry)}
          strokeWidth="2.5"
        />
        {label(227, 70, 'XOR')}
        {label(226, 160, 'AND')}
        {joined(
          [sum, carry].map((v, i) => (
            <>
              <circle cx="358" cy={64 + i * 90} r="20" fill="#0b1c21" stroke={col(v)} strokeWidth="2" />
              {label(358, 71 + i * 90, v, col(v), 22)}
              {label(358, 31 + i * 90, i ? 'CARRY' : 'SUM', '#c3d6d5', 15)}
            </>
          )),
          '',
        )}
      </>,
      'gates',
    );
  }
  lessons.push({
    name: tx('logic-gates.name'),
    group: tx('logic-gates.group'),
    title: tx('logic-gates.title'),
    lead: tx('logic-gates.lead'),
    init: { a: 1, b: 0 },
    action(k) {
      if (k === 'a' || k === 'b') s[k] ^= 1;
      else {
        s.a = Number(k[1]);
        s.b = Number(k[2]);
      }
    },
    render() {
      const { a, b } = s,
        n = a + b;
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="row">
              {joined(
                ['a', 'b'].map(k => (
                  <button className="toggle" aria-pressed={!!s[k]} data-act={k}>
                    <i></i>
                    {k.toUpperCase()}
                    {' = '}
                    {s[k]}
                  </button>
                )),
                '',
              )}
            </div>
            {reset()}
          </div>
          <div className="gate-grid">
            <div>{gates(a, b)}</div>
            <div>
              <div className="tiny">{tx('logic-gates.truth_table')}</div>
              <div className="truth heading">
                <span>A</span>
                <span>B</span>
                <span>{tx('logic-gates.carry')}</span>
                <span>{tx('logic-gates.sum')}</span>
              </div>
              {arr(4, i => (
                <button
                  aria-label={tx('logic-gates.a_equals_b_equals', { p0: i >> 1, p1: i % 2 })}
                  className="truth"
                  data-act={`g${i >> 1}${i % 2}`}
                  aria-pressed={i === 2 * a + b}
                >
                  <span>{i >> 1}</span>
                  <span>{i % 2}</span>
                  <span>{i === 3 ? 1 : 0}</span>
                  <span>{(i >> 1) ^ i % 2}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="hair"></div>
          {stats(
            [tx('logic-gates.inputs'), a + ' + ' + b],
            [tx('logic-gates.binary_result'), String(a & b) + String(a ^ b), 'mint'],
            [tx('logic-gates.decimal'), n],
          )}
        </div>,
        n === 2
          ? tx('logic-gates.one_column_overflows')
          : n === 1
            ? tx('logic-gates.exactly_one_input_is_high')
            : tx('logic-gates.both_inputs_are_low'),
        n === 2
          ? tx('logic-gates.1_1_is_10_in_binary_xor')
          : n === 1
            ? tx('logic-gates.xor_outputs_1_when_the')
            : tx('logic-gates.neither_gate_has_an_active'),
      );
    },
    why: [tx('logic-gates.why.title'), tx('logic-gates.why.body')],
    try: tx('logic-gates.try'),
    extra: [
      tx('logic-gates.extra.title'),
      <>
        <p>{tx('logic-gates.voltage_measures_electrical')}</p>
        <p>{tx('logic-gates.a_cmos_inverter_uses')}</p>
        <pre>{child(tx('logic-gates.const_sum_a_b_carryin_const'))}</pre>
        <p>{tx('logic-gates.these_are_combinational')}</p>
      </>,
    ],
    q: [
      tx('logic-gates.quiz.question'),
      [
        tx('logic-gates.quiz.options.0'),
        tx('logic-gates.quiz.options.1'),
        tx('logic-gates.quiz.options.2'),
      ],
      1,
      [
        tx('logic-gates.quiz.feedback.0'),
        tx('logic-gates.quiz.feedback.1'),
        tx('logic-gates.quiz.feedback.2'),
      ],
    ],
  });
  lessons.push({
    name: tx('cpu-instructions.name'),
    group: tx('cpu-instructions.group'),
    title: tx('cpu-instructions.title'),
    lead: tx('cpu-instructions.lead'),
    init: { step: 0, start: 41 },
    max: () => 9,
    delay: 2200,
    render() {
      const { step: t, start: v } = s,
        n = (v + 1) & 255,
        program = [tx('cpu-instructions.load_0x10'), 'ADD 1', tx('cpu-instructions.store_0x10')],
        i = t ? Math.floor((t - 1) / 3) : 0,
        phase = (t - 1) % 3,
        reg = t >= 6 ? n : t >= 3 ? v : 0;
      const explain: [Markup, Markup][] = [
        [
          tx('cpu-instructions.ready_to_fetch'),
          tx('cpu-instructions.the_program_counter_pc_holds') + v + '.',
        ],
        [tx('cpu-instructions.fetch_load'), tx('cpu-instructions.copy_instruction_0_into_the')],
        [tx('cpu-instructions.decode_load'), tx('cpu-instructions.the_control_circuit')],
        [tx('cpu-instructions.execute_load'), tx('cpu-instructions.copy_from_memory_into', { v })],
        [tx('cpu-instructions.fetch_add'), tx('cpu-instructions.read_instruction_1_into_the')],
        [tx('cpu-instructions.decode_add'), tx('cpu-instructions.the_control_circuit_selects')],
        [
          tx('cpu-instructions.execute_add'),
          tx('cpu-instructions.the_alu_computes_1_r0', {
            v,
            n,
            p0: n === 0 ? tx('cpu-instructions.after_the_ninth_bit_is') : '',
          }),
        ],
        [tx('cpu-instructions.fetch_store'), tx('cpu-instructions.instruction_2_enters_the_ir')],
        [tx('cpu-instructions.decode_store'), tx('cpu-instructions.the_control_circuit_selects_2')],
        [
          tx('cpu-instructions.execute_store'),
          tx('cpu-instructions.the_memory_byte_becomes_the', { n }),
        ],
      ];
      return box(
        <div className="stack">
          <div className="row spread">
            {segment(
              'start',
              [
                [41, tx('cpu-instructions.start_at_41')],
                [255, tx('cpu-instructions.start_at_255')],
              ],
              tx('cpu-instructions.initial_byte'),
            )}
            <span className="status">{tx('cpu-instructions.step_9', { t })}</span>
          </div>
          <div className="cpugrid">
            <div className="stack sm">
              <div className="tiny">{tx('cpu-instructions.program')}</div>
              <div className="listing">
                {joined(
                  program.map((x, j) => (
                    <div className={i === j ? 'lit' : ''}>
                      <span>{num(j)}</span> {x}
                    </div>
                  )),
                  '',
                )}
              </div>
              <div className={`plate ${[3, 9].includes(t) ? 'active' : ''}`}>
                <div className="row spread">
                  <span className="unit">{tx('cpu-instructions.memory_0x10')}</span>
                  <strong className="readout">{t === 9 ? n : v}</strong>
                </div>
              </div>
            </div>
            <div className="plate stack">
              <div className="row spread">
                <span className="tiny">{tx('cpu-instructions.cpu_core')}</span>
                <span className="unit">8-bit data</span>
              </div>
              <div className="stages">
                {joined(
                  [
                    tx('cpu-instructions.fetch'),
                    tx('cpu-instructions.decode'),
                    tx('cpu-instructions.execute'),
                  ].map((x, j) => <div className={phase === j ? 'on' : ''}>{x}</div>),
                  '',
                )}
              </div>
              <div className="reglist">
                {joined(
                  [
                    ['PC', Math.ceil(t / 3), phase === 0],
                    ['IR', t ? program[i] : '—', phase === 0 || phase === 1],
                    ['R0', reg, t === 3 || t === 6 || t === 9],
                    [
                      'ALU',
                      t === 6
                        ? v + ' + 1 → ' + n
                        : t === 5
                          ? tx('cpu-instructions.add_selected')
                          : 'idle',
                      t === 5 || t === 6,
                    ],
                  ].map(([k, x, on]) => (
                    <div className={on ? 'lit' : ''}>
                      <span>{k}</span>
                      <b>{x}</b>
                    </div>
                  )),
                  '',
                )}
              </div>
            </div>
          </div>
          {strip([1, 2, 3, 4, 5, 6, 7, 8, 9])}
        </div>,
        ...explain[t],
        tools(9, { fast: true }),
      );
    },
    why: [tx('cpu-instructions.why.title'), tx('cpu-instructions.why.body')],
    try: tx('cpu-instructions.try'),
    extra: [
      tx('cpu-instructions.extra.title'),
      <>
        <p>{tx('cpu-instructions.a_javascript_engine_can')}</p>
        <pre>{tx('cpu-instructions.const_bytes_new_uint8array')}</pre>
        <p>{tx('cpu-instructions.we_use_separate_instruction')}</p>
      </>,
    ],
    q: [
      tx('cpu-instructions.quiz.question'),
      [
        tx('cpu-instructions.quiz.options.0'),
        tx('cpu-instructions.quiz.options.1'),
        tx('cpu-instructions.quiz.options.2'),
      ],
      0,
      [
        tx('cpu-instructions.quiz.feedback.0'),
        tx('cpu-instructions.quiz.feedback.1'),
        tx('cpu-instructions.quiz.feedback.2'),
      ],
    ],
  });
  const band = (parts: [number, string][], total: number, desc: string) => (
    <div className="band" role="img" aria-label={desc}>
      {joined(
        parts.map(([v, cls]) => (
          <i className={cls} style={{ width: `${(100 * v) / Math.max(0.00001, total)}%` }}></i>
        )),
        '',
      )}
    </div>
  );
  const legend = (...items: [Markup, string][]) => (
    <div className="legend">
      {joined(
        items.map(([t, c]) => (
          <span>
            <i className={c}></i>
            {t}
          </span>
        )),
        '',
      )}
    </div>
  );
  lessons.push({
    name: tx('clocks-power.name'),
    group: tx('clocks-power.group'),
    title: tx('clocks-power.title'),
    lead: tx('clocks-power.lead'),
    init: { ghz: 3, ipc: 2, wait: 4, cap: 40 },
    render() {
      const { ghz: f, ipc, wait, cap } = s,
        eff = Math.min(f, cap / 10),
        power = eff * 10,
        cpu = 24 / (eff * ipc),
        base = 24 / (2 * ipc),
        total = cpu + wait,
        axis = Math.max(base, cpu) + wait;
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="tag">{tx('clocks-power.24_million_instructions')}</div>
            {reset()}
          </div>
          <div className="grid2">
            {range('ghz', tx('clocks-power.requested_clock'), 1, 5, 0.25, tx('clocks-power.ghz'))}
            {range('ipc', tx('clocks-power.active_instructions_cycle'), 0.5, 4, 0.5)}
            {range('wait', tx('clocks-power.fixed_wait'), 0, 20, 1, ' ms')}
            {range('cap', tx('clocks-power.dynamic_power_limit'), 20, 50, 5, ' W')}
          </div>
          <div className="plate stack sm">
            {legend([tx('clocks-power.computing'), 'green'], [tx('clocks-power.waiting'), 'amber'])}
            <div className="row spread">
              <span className="unit">{tx('clocks-power.reference_2_ghz')}</span>
              <span className="mono">
                {fmt(base + wait)}
                {' ms'}
              </span>
            </div>
            {band(
              [
                [base, 'green'],
                [wait, 'amber'],
              ],
              axis,
              tx('clocks-power.reference_time_in') +
                fmt(base) +
                tx('clocks-power.computing_2') +
                wait +
                tx('clocks-power.waiting_suffix'),
            )}
            <div className="row spread">
              <span className="unit">{tx('clocks-power.current_ghz', { p0: fmt(eff) })}</span>
              <span className="mono">
                {fmt(total)}
                {' ms'}
              </span>
            </div>
            {band(
              [
                [cpu, 'green'],
                [wait, 'amber'],
              ],
              axis,
              tx('clocks-power.current_time_in_milliseconds') +
                fmt(cpu) +
                tx('clocks-power.computing_2') +
                wait +
                tx('clocks-power.waiting_suffix'),
            )}
          </div>
          {stats(
            [
              tx('clocks-power.effective_clock'),
              fmt(eff) + tx('clocks-power.ghz'),
              eff < f ? 'gold' : 'mint',
            ],
            [tx('clocks-power.dynamic_power'), fmt(power) + ' W'],
            [tx('clocks-power.vs_2_ghz'), fmt((base + wait) / total) + '×', 'mint'],
          )}
        </div>,
        eff < f
          ? tx('clocks-power.the_power_limit_caps_the')
          : wait > cpu
            ? tx('clocks-power.waiting_takes_longer_than')
            : tx('clocks-power.count_cycles_and_work_per'),
        tx('clocks-power.computing_takes_ms_at_ghz', {
          p0: fmt(cpu),
          p1: fmt(eff),
          ipc,
          wait,
          p2: fmt(total),
          p3:
            eff < f
              ? tx('clocks-power.the_model_caps_the_clock_at') +
                fmt(eff) +
                tx('clocks-power.ghz_to_stay_within') +
                cap +
                ' W.'
              : tx('clocks-power.the_fixed_wait_is'),
        }),
      );
    },
    why: [tx('clocks-power.why.title'), tx('clocks-power.why.body')],
    try: tx('clocks-power.try'),
    extra: [
      tx('clocks-power.extra.title'),
      <>
        <p>
          <b>{tx('clocks-power.compute_time')}</b> {tx('clocks-power.instruction_count_active_ipc')}
        </p>
        <p>
          <b>{tx('clocks-power.power')}</b> {tx('clocks-power.is_energy_per_second_one')}
        </p>
        <p>{tx('clocks-power.higher_frequencies_can')}</p>
      </>,
    ],
    q: [
      tx('clocks-power.quiz.question'),
      ['10 ms', '17.5 ms', '20 ms'],
      1,
      [
        tx('clocks-power.quiz.feedback.0'),
        tx('clocks-power.quiz.feedback.1'),
        tx('clocks-power.quiz.feedback.2'),
      ],
    ],
  });
  interface Access {
    v: number;
    hit: boolean;
    slot: number;
    evicted: number | null;
    slots: (number | null)[];
  }
  function lru(keys: number[], capacity: number) {
    const slots: (number | null)[] = Array(capacity).fill(null),
      times: number[] = Array(capacity).fill(-1),
      history: Access[] = [];
    keys.forEach((v, t) => {
      let slot = slots.indexOf(v),
        hit = slot >= 0;
      if (!hit) slot = times.indexOf(Math.min(...times));
      let evicted = hit ? null : slots[slot];
      slots[slot] = v;
      times[slot] = t;
      history.push({ v, hit, slot, evicted, slots: [...slots] });
    });
    return history;
  }
  const outcome = (h: Access[]) => h.map(x => (x.hit ? 'hit' : 'miss'));
  const traceCost = (h: Access[]) => h.reduce((a, x) => a + (x.hit ? 1 : 20), 0);
  const indices = (order: number) =>
    Array.from({ length: 16 }, (_, i) => (order ? 4 * (i % 4) + Math.floor(i / 4) : i));
  lessons.push({
    name: tx('cache-locality.name'),
    group: tx('cache-locality.group'),
    title: tx('cache-locality.title'),
    lead: tx('cache-locality.lead'),
    init: { order: 0, cap: 2, step: 0 },
    max: () => 16,
    delay: 820,
    keepStep: ['order', 'cap'],
    render() {
      const { order, cap, step: t } = s,
        seq = indices(order),
        data = seq.slice(0, t),
        hist = lru(
          data.map(x => x >> 2),
          cap,
        ),
        cur = hist.at(-1),
        slots: (number | null)[] = cur ? cur.slots : Array(cap).fill(null),
        index = data.at(-1),
        hits = hist.filter(x => x.hit).length;
      const other = traceCost(
          lru(
            indices(1 - order)
              .slice(0, t)
              .map(x => x >> 2),
            cap,
          ),
        ),
        cost = traceCost(hist);
      return box(
        <div className="stack">
          <div className="row spread">
            {segment(
              'order',
              [
                [0, tx('cache-locality.by_row')],
                [1, tx('cache-locality.by_column')],
              ],
              tx('cache-locality.access_order'),
            )}
            <div className="row">
              <span className="unit">{tx('cache-locality.cache_lines')}</span>
              {segment(
                'cap',
                [
                  [1, 1],
                  [2, 2],
                  [4, 4],
                ],
                tx('cache-locality.cache_lines'),
              )}
            </div>
          </div>
          <div className="matrixpair">
            <div className="stack sm">
              <div className="tiny">{tx('cache-locality.ram_array_indices')}</div>
              <div className="cells">
                {arr(16, i => (
                  <div
                    className={`${slots.includes(i >> 2) ? 'resident' : ''} ${data.includes(i) ? 'seen' : ''} ${i === index ? 'picked' : ''}`}
                  >
                    {i}
                  </div>
                ))}
              </div>
            </div>
            <div className="stack sm">
              <div className="tiny">{tx('cache-locality.cpu_cache_lines', { cap })}</div>
              {joined(
                slots.map((block, i) => (
                  <div className="cells">
                    {arr(4, j => (
                      <div
                        className={`${block !== null ? 'resident' : ''} ${cur && cur.slot === i && (block as number) * 4 + j === index ? 'picked' : ''}`}
                      >
                        {block === null ? '·' : block * 4 + j}
                      </div>
                    ))}
                  </div>
                )),
                '',
              )}
              <span className="faint">{tx('cache-locality.each_line_holds_four')}</span>
            </div>
          </div>
          <div className="row spread">
            <span className="unit">{tx('cache-locality.access_16', { t })}</span>
            {legend([tx('cache-locality.hit'), 'green'], [tx('cache-locality.miss'), 'amber'])}
          </div>
          {strip(seq, outcome(hist))}
          {stats(
            [tx('cache-locality.hits_misses'), hits + ' / ' + (t - hits)],
            [tx('cache-locality.cost'), cost + tx('cache-locality.cycles_suffix'), 'mint'],
            [
              order ? tx('cache-locality.by_row') : tx('cache-locality.by_column'),
              other + tx('cache-locality.cycles_suffix'),
            ],
          )}
        </div>,
        !t
          ? tx('cache-locality.start_with_an_empty_cache')
          : tx('cache-locality.at_index', {
              what: cur!.hit ? tx('cache-locality.hit') : tx('cache-locality.miss'),
              index,
            }) + (t === 16 ? tx('cache-locality.loop_complete') : ''),
        !t
          ? tx('cache-locality.one_read_costs_1_cycle_on_a')
          : (cur!.hit
              ? tx('cache-locality.index_is_already_cached_so', { index })
              : tx('cache-locality.load_indices_for_20_cycles', {
                  p0: cur!.v * 4,
                  p1: cur!.v * 4 + 3,
                  p2:
                    cur!.evicted !== null
                      ? tx('cache-locality.evict_indices') +
                        4 * cur!.evicted +
                        '–' +
                        (4 * cur!.evicted + 3) +
                        '.'
                      : '',
                })) +
              (t === 16
                ? ` ${other === cost ? tx('cache-locality.both_orders_now_cost_the') : order ? tx('cache-locality.column_order_keeps_replacing') : tx('cache-locality.row_order_uses_all_four')}`
                : ''),
        tools(16, { fast: true, label: tx('cache-locality.read') }),
      );
    },
    why: [tx('cache-locality.why.title'), tx('cache-locality.why.body')],
    try: tx('cache-locality.try'),
    extra: [
      tx('cache-locality.extra.title'),
      <>
        <p>{tx('cache-locality.registers_hold_immediate')}</p>
        <pre>{child(tx('cache-locality.const_a_new_uint32array_16'))}</pre>
        <p>{tx('cache-locality.we_assume_a_16_byte_aligned')}</p>
      </>,
    ],
    q: [
      tx('cache-locality.quiz.question'),
      [
        tx('cache-locality.quiz.options.0'),
        tx('cache-locality.quiz.options.1'),
        tx('cache-locality.quiz.options.2'),
      ],
      2,
      [
        tx('cache-locality.quiz.feedback.0'),
        tx('cache-locality.quiz.feedback.1'),
        tx('cache-locality.quiz.feedback.2'),
      ],
    ],
  });
  const pageSeq = [0, 1, 2, 0, 1, 2, 0, 1, 2],
    offsets = [24, 64, 16, 24, 64, 16, 24, 64, 16];
  lessons.push({
    name: tx('virtual-memory.name'),
    group: tx('virtual-memory.group'),
    title: tx('virtual-memory.title'),
    lead: tx('virtual-memory.lead'),
    init: { frames: 2, step: 0 },
    max: () => 9,
    delay: 1500,
    keepStep: ['frames'],
    render() {
      const { frames, step: t } = s,
        hist = lru(pageSeq.slice(0, t), frames),
        cur = hist.at(-1),
        slots: (number | null)[] = cur ? cur.slots : Array(frames).fill(null),
        faults = hist.filter(x => !x.hit).length,
        letter = (n: number) => 'ABC'[n];
      const offset = offsets[t - 1],
        physical = cur ? hex(cur.slot * 4096 + offset, 4) : '—',
        virt = cur ? hex((cur.v + 4) * 4096 + offset, 4) : '—';
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="row">
              <span className="unit">{tx('virtual-memory.ram_frames')}</span>
              {segment(
                'frames',
                [
                  [2, 2],
                  [3, 3],
                ],
                tx('virtual-memory.physical_frames'),
              )}
            </div>
            <span className="status">{tx('virtual-memory.4_kib_pages')}</span>
          </div>
          <div className="matrixpair">
            <div className="stack sm">
              <div className="tiny">{tx('virtual-memory.page_table')}</div>
              {arr(3, i => (
                <div className={`pagecell ${cur?.v === i ? 'focuscell' : ''}`}>
                  <b>{letter(i)}</b> <span>{hex((i + 4) * 4096, 4)}</span>
                  <span className={slots.includes(i) ? 'mint' : 'faint'}>
                    {slots.includes(i)
                      ? tx('virtual-memory.frame') + slots.indexOf(i)
                      : tx('virtual-memory.absent')}
                  </span>
                </div>
              ))}
            </div>
            <div className="stack sm">
              <div className="tiny">{tx('virtual-memory.physical_ram')}</div>
              {joined(
                slots.map((v, i) => (
                  <div className={`pagecell ${cur?.slot === i ? 'focuscell' : ''}`}>
                    <b>{i}</b>
                    <span>{hex(i * 4096, 4)}</span>
                    <span>
                      {v === null ? tx('virtual-memory.free') : tx('virtual-memory.page') + letter(v)}
                    </span>
                  </div>
                )),
                '',
              )}
            </div>
          </div>
          <div className="row spread">
            <span className="unit">{tx('virtual-memory.read_9', { t })}</span>
            {legend(
              [tx('virtual-memory.resident'), 'green'],
              [tx('virtual-memory.page_fault'), 'amber'],
            )}
          </div>
          {strip(pageSeq.map(letter), outcome(hist))}
          {stats(
            [tx('virtual-memory.virtual_address'), virt],
            [tx('virtual-memory.physical_address'), physical, 'mint'],
            [tx('virtual-memory.page_faults'), faults, 'gold'],
          )}
        </div>,
        cur
          ? cur.hit
            ? tx('virtual-memory.page') + letter(cur.v) + tx('virtual-memory.is_already_present')
            : tx('virtual-memory.page_fault_on') + letter(cur.v)
          : tx('virtual-memory.three_pages', { n: frames }),
        cur
          ? tx('virtual-memory.the_page_offset_stays_the', {
              p0: cur.hit
                ? tx('virtual-memory.use_the_existing_mapping')
                : (cur.evicted !== null
                    ? tx('virtual-memory.drop_clean_page') + letter(cur.evicted) + '. '
                    : '') + tx('virtual-memory.the_os_loads', { page: letter(cur.v), frame: cur.slot }),
              p1: hex(offset, 3),
              p2:
                t === 9
                  ? frames === 2
                    ? tx('virtual-memory.with_two_frames_every_read')
                    : tx('virtual-memory.after_the_first_three_reads')
                  : '',
            })
          : tx('virtual-memory.a_b_and_c_are_read_only'),
        tools(9, { fast: true, label: tx('virtual-memory.read') }),
      );
    },
    why: [tx('virtual-memory.why.title'), tx('virtual-memory.why.body')],
    try: tx('virtual-memory.try'),
    extra: [
      tx('virtual-memory.extra.title'),
      <>
        <p>{tx('virtual-memory.in_this_model_a_page_holds_4')}</p>
        <p>{tx('virtual-memory.a_tlb_miss_can_require_a')}</p>
        <p>{tx('virtual-memory.our_clean_file_pages_can_be')}</p>
      </>,
    ],
    q: [
      tx('virtual-memory.quiz.question'),
      [
        tx('virtual-memory.quiz.options.0'),
        tx('virtual-memory.quiz.options.1'),
        tx('virtual-memory.quiz.options.2'),
      ],
      1,
      [
        tx('virtual-memory.quiz.feedback.0'),
        tx('virtual-memory.quiz.feedback.1'),
        tx('virtual-memory.quiz.feedback.2'),
      ],
    ],
  });
  lessons.push({
    name: tx('storage-io.name'),
    group: tx('storage-io.group'),
    title: tx('storage-io.title'),
    lead: tx('storage-io.lead'),
    init: { parts: 16, mb: 4, bw: 500, lat: 1 },
    action(k) {
      Object.assign(s, k === 'file' ? { bw: 1000, lat: 0.1 } : { bw: 25, lat: 20 });
    },
    render() {
      const { parts: n, mb, bw, lat } = s,
        move = (mb / bw) * 1000,
        waiting = n * lat,
        total = waiting + move,
        one = lat + move;
      const line = (k: number) =>
        band(
          Array.from({ length: k }, (): [number, string][] => [
            [lat, 'amber'],
            [move / k, 'green'],
          ]).flat(),
          total,
          tx('storage-io.requests_milliseconds', { k, p0: fmt(k * lat), p1: fmt(move) }),
        );
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="row">
              <button className="btn-sm" data-act="file">
                {tx('storage-io.ssd_example')}
              </button>
              <button className="btn-sm" data-act="net">
                {tx('storage-io.network_example')}
              </button>
            </div>
            {reset()}
          </div>
          <div className="grid2">
            {range('mb', tx('storage-io.total_data'), 1, 32, 1, ' MB')}
            {range('bw', tx('storage-io.bandwidth'), 25, 1500, 25, tx('storage-io.mb_s'))}
            {range('lat', tx('storage-io.start_delay_per_request'), 0, 40, 0.1, ' ms')}
            <div className="stack sm">
              <span className="unit">{tx('storage-io.sequential_requests')}</span>
              {segment(
                'parts',
                [1, 4, 16, 32].map(x => [x, x]),
                tx('storage-io.requests'),
              )}
            </div>
          </div>
          <div className="plate stack sm">
            {legend([tx('storage-io.start_delay'), 'amber'], [tx('storage-io.transfer'), 'green'])}
            <div className="row spread">
              <span className="unit">{tx('storage-io.one_request')}</span>
              <span className="mono">
                {fmt(one)}
                {' ms'}
              </span>
            </div>
            {line(1)}
            <div className="row spread">
              <span className="unit">{tx('storage-io.kb', { n, p0: fmt((mb * 1000) / n, 3) })}</span>
              <span className="mono">
                {fmt(total)}
                {' ms'}
              </span>
            </div>
            {line(n)}
          </div>
          {stats(
            [tx('storage-io.total_waiting'), fmt(waiting) + ' ms', 'gold'],
            [tx('storage-io.moving_bytes'), fmt(move) + ' ms', 'mint'],
            [tx('storage-io.effective_rate'), fmt((mb * 1000) / total, 1) + tx('storage-io.mb_s')],
          )}
        </div>,
        n === 1
          ? tx('storage-io.one_request_pays_the_delay')
          : waiting > move
            ? tx('storage-io.start_delays_dominate')
            : tx('storage-io.moving_the_data_dominates'),
        tx('storage-io.ms_of_startup_plus_ms_of', {
          n,
          lat,
          p0: fmt(move),
          p1: fmt(total),
          p2:
            n > 1 && lat > 0
              ? tx('storage-io.combining_the_requests_would') +
                fmt(total - one) +
                tx('storage-io.ms_in_this_model')
              : tx('storage-io.there_is_no_extra_startup'),
        }),
      );
    },
    why: [tx('storage-io.why.title'), tx('storage-io.why.body')],
    try: tx('storage-io.try'),
    extra: [
      tx('storage-io.extra.title'),
      <>
        <p>{tx('storage-io.for_a_local_read_the_os')}</p>
        <p>
          {tx('storage-io.a_network_interface')} <code>await</code>{' '}
          {tx('storage-io.calls_can_still_pay_each')}
        </p>
        <pre>{tx('storage-io.for_const_part_of_parts')}</pre>
        <p>{tx('storage-io.the_model_assumes_identical')}</p>
      </>,
    ],
    q: [
      tx('storage-io.quiz.question'),
      ['16 ms', '10 ms', '8 ms'],
      0,
      [
        tx('storage-io.quiz.feedback.0'),
        tx('storage-io.quiz.feedback.1'),
        tx('storage-io.quiz.feedback.2'),
      ],
    ],
  });
  lessons.push({
    name: tx('cores-speedup.name'),
    group: tx('cores-speedup.group'),
    title: tx('cores-speedup.title'),
    lead: tx('cores-speedup.lead'),
    init: { cores: 4, serial: 20, over: 0 },
    render() {
      const { cores: n, serial: a, over: o } = s,
        b = (100 - a) / n,
        c = o * (n - 1),
        total = a + b + c,
        axis = Math.max(100, total),
        f = (x: number) => fmt((100 * x) / axis, 4);
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="row">
              <span className="unit">{tx('cores-speedup.cores')}</span>
              {segment(
                'cores',
                [1, 2, 4, 8].map(x => [x, x]),
                tx('cores-speedup.cpu_cores'),
              )}
            </div>
            {reset()}
          </div>
          <div className="grid2">
            {range('serial', tx('cores-speedup.serial_fraction'), 0, 100, 5, '%')}
            {range('over', tx('cores-speedup.setup_per_extra_core'), 0, 5, 0.5, ' ms')}
          </div>
          <div className="plate stack sm">
            {legend(
              [tx('cores-speedup.serial'), 'amber'],
              [tx('cores-speedup.setup'), 'ocean'],
              [tx('cores-speedup.parallel'), 'green'],
            )}
            <div className="row spread">
              <span className="unit">{tx('cores-speedup.one_core')}</span>
              <span className="mono">100 ms</span>
            </div>
            {band(
              [
                [a, 'amber'],
                [100 - a, 'green'],
              ],
              axis,
              tx('cores-speedup.one_core_100_milliseconds'),
            )}
            <div className="row spread">
              <span className="unit">
                {n}
                {' active core'}
                {n > 1 ? 's' : ''}
              </span>
              <span className="mono">
                {fmt(total)}
                {' ms'}
              </span>
            </div>
            <div
              className="lanes"
              role="img"
              aria-label={tx('cores-speedup.cores_each_has_milliseconds', {
                n,
                p0: fmt(b),
                p1: fmt(a + c),
              })}
            >
              {arr(n, i => (
                <div className="band">
                  {i === 0 ? (
                    <>
                      <i className="amber" style={{ width: `${f(a)}%` }}></i>
                      <i className="ocean" style={{ width: `${f(c)}%` }}></i>
                    </>
                  ) : (
                    <i style={{ width: `${f(a + c)}%` }}></i>
                  )}
                  <i className="green" style={{ width: `${f(b)}%` }}></i>
                </div>
              ))}
            </div>
          </div>
          {stats(
            [tx('cores-speedup.time'), fmt(total) + ' ms'],
            [tx('cores-speedup.speedup'), fmt(100 / total) + '×', 'mint'],
            [tx('cores-speedup.ideal_ceiling'), a ? fmt(100 / a) + '×' : '∞'],
          )}
        </div>,
        total > 100
          ? tx('cores-speedup.setup_costs_more_than_you')
          : a === 100
            ? tx('cores-speedup.the_whole_job_is_serial')
            : tx('cores-speedup.the_serial_part_sets_a_limit'),
        tx('cores-speedup.ms_in_order_ms_of_setup_ms', {
          a,
          p0: fmt(c),
          p1: fmt(b),
          p2: fmt(total),
          p3: a
            ? tx('cores-speedup.even_unlimited_cores_cannot') + a + tx('cores-speedup.ms_serial_section')
            : tx('cores-speedup.with_no_serial_work_the'),
        }),
      );
    },
    why: [tx('cores-speedup.why.title'), tx('cores-speedup.why.body')],
    try: tx('cores-speedup.try'),
    extra: [
      tx('cores-speedup.extra.title'),
      <>
        <p>{tx('cores-speedup.a_cpu_core_has_execution')}</p>
        <p>{tx('cores-speedup.javascript_work_on_one')}</p>
        <p>{tx('cores-speedup.the_chart_assigns_one_worker')}</p>
      </>,
    ],
    q: [
      tx('cores-speedup.quiz.question'),
      ['4×', tx('cores-speedup.quiz.options.1'), '1.75×'],
      1,
      [
        tx('cores-speedup.quiz.feedback.0'),
        tx('cores-speedup.quiz.feedback.1'),
        tx('cores-speedup.quiz.feedback.2'),
      ],
    ],
  });
  function raceTrace(log: number[], atomic: number) {
    const ws: { r: number | null; i: number }[] = [
        { r: null, i: 0 },
        { r: null, i: 0 },
      ],
      events = [];
    let mem = 0;
    for (const id of log) {
      const w = ws[id],
        name = 'AB'[id],
        old = mem;
      let title, detail;
      if (atomic) {
        w.r = mem++;
        title = tx('_.atomic_add');
        detail = tx('_.worker_reads_and_writes_as', { name, old, mem });
      } else if (w.i === 0) {
        w.r = mem;
        title = tx('_.load');
        detail = tx('_.worker_copies_the_shared', { name, mem });
      } else if (w.i === 1) {
        w.r = (w.r as number) + 1;
        title = tx('_.add');
        detail = tx('_.worker_adds_1_to_its_private', { name, mem });
      } else {
        mem = w.r as number;
        title = tx('_.store');
        detail = tx('_.worker_writes_to_shared', { name, mem, old });
      }
      w.i++;
      events.push({ name, title, detail, mem });
    }
    return { ws, mem, events };
  }
  const schedule = () => (s.atomic ? [0, 1] : s.order ? [0, 0, 0, 1, 1, 1] : [0, 1, 0, 1, 0, 1]);
  const raceMax = () => (s.atomic ? 2 : 6);
  lessons.push({
    name: tx('race-conditions.name'),
    group: tx('race-conditions.group'),
    title: tx('race-conditions.title'),
    lead: tx('race-conditions.lead'),
    init: { atomic: 0, order: 0, log: [], step: 0 },
    max: raceMax,
    delay: 1700,
    action(k) {
      if (k === 'runA' || k === 'runB') {
        const id = Number(k === 'runB');
        if (s.log.filter(v => v === id).length < (s.atomic ? 1 : 3)) s.log.push(id);
      }
      s.step = s.log.length;
    },
    jump(k) {
      s.log = s.log.slice(0, k);
      while (s.log.length < k) {
        let want = schedule()[s.log.length];
        if (s.log.filter(v => v === want).length >= (s.atomic ? 1 : 3)) want = 1 - want;
        s.log.push(want);
      }
      s.step = s.log.length;
    },
    render() {
      const { atomic, log } = s,
        { ws, mem, events } = raceTrace(log, atomic),
        last = events.at(-1),
        max = raceMax(),
        finish = log.length === max,
        ops = atomic
          ? [tx('race-conditions.atomic_add')]
          : [tx('race-conditions.load'), tx('race-conditions.add'), tx('race-conditions.store')];
      const prescribed = schedule(),
        manual = log.some((v, i) => v !== prescribed[i]);
      return box(
        <div className="stack">
          <div className="row spread">
            {segment(
              'atomic',
              [
                [0, tx('race-conditions.read_add_write')],
                [1, tx('race-conditions.atomic_add')],
              ],
              tx('race-conditions.increment_method'),
            )}
            {reset()}
          </div>
          <div className="plate row spread">
            <div>
              <div className="tiny">{tx('race-conditions.shared_counter')}</div>
              <div className="readout">{mem}</div>
            </div>
            <div className="unit">{tx('race-conditions.expected_after_both_2')}</div>
          </div>
          <div className="pair workers">
            {joined(
              ws.map(({ r, i }, j) => (
                <div className={`plate stack sm ${log.at(-1) === j ? 'active' : ''}`}>
                  <div className="row spread">
                    <b>{tx('race-conditions.worker', { p0: 'AB'[j] })}</b>
                    <span className="unit">
                      {i}
                      {' / '}
                      {ops.length}
                    </span>
                  </div>
                  <span className="mono">
                    {atomic ? tx('race-conditions.old') : tx('race-conditions.local')}
                    {' = '}
                    {r ?? '—'}
                  </span>
                  <button
                    className="btn-sm"
                    data-act={`run${'AB'[j]}`}
                    disabled={i === ops.length ? true : undefined}
                  >
                    {i === ops.length ? tx('race-conditions.done') : 'AB'[j] + ' · ' + ops[i]}
                  </button>
                </div>
              )),
              '',
            )}
          </div>
          <div className="row spread">
            <span className="tiny">
              {manual ? tx('race-conditions.custom_schedule') : tx('race-conditions.schedule')}
            </span>
            {!atomic
              ? segment(
                  'order',
                  [
                    [0, tx('race-conditions.interleaved')],
                    [1, tx('race-conditions.serial')],
                  ],
                  tx('race-conditions.playback_schedule'),
                )
              : ''}
          </div>
          <div className="race-log" style={{ '--n': `${max}` }}>
            {arr(max, i => (
              <div className={i < log.length ? 'used' : ''}>
                <b>{events[i]?.name || '·'}</b>
                <span>{events[i]?.title || '—'}</span>
              </div>
            ))}
          </div>
        </div>,
        finish
          ? mem === 1
            ? tx('race-conditions.lost_update_final_value_1')
            : tx('race-conditions.both_increments_survived')
          : last
            ? tx('race-conditions.worker_2', { p0: last.name, p1: last.title })
            : tx('race-conditions.pick_a_worker_or_play_the'),
        finish
          ? mem === 1
            ? tx('race-conditions.both_workers_loaded_0')
            : atomic
              ? tx('race-conditions.each_atomic_add_observes_the')
              : tx('race-conditions.the_second_worker_loaded_1')
          : last
            ? last.detail
            : tx('race-conditions.use_the_buttons_inside_each'),
        tools(max),
      );
    },
    why: [tx('race-conditions.why.title'), tx('race-conditions.why.body')],
    try: tx('race-conditions.try'),
    extra: [
      tx('race-conditions.extra.title'),
      <>
        <p>
          {tx('race-conditions.imagine_two_workers_sharing')} <code>SharedArrayBuffer</code>
          {tx('race-conditions.each_has_an_int32array_view')} <code>counter</code>
          {tx('race-conditions.these_are_alternative')}
        </p>
        <pre>{tx('race-conditions.multiple_operations')}</pre>
        <p>{tx('race-conditions.this_is_a_simulation_of_a')}</p>
        <p>{tx('race-conditions.an_atomic_increment_covers')}</p>
      </>,
    ],
    q: [
      tx('race-conditions.quiz.question'),
      [
        tx('race-conditions.quiz.options.0'),
        tx('race-conditions.quiz.options.1'),
        tx('race-conditions.quiz.options.2'),
      ],
      2,
      [
        tx('race-conditions.quiz.feedback.0'),
        tx('race-conditions.quiz.feedback.1'),
        tx('race-conditions.quiz.feedback.2'),
      ],
    ],
  });
  const frameModel = (n: number, r: number, batch: number) => {
    const calls = batch ? Math.ceil(n / 50) : n,
      cpu = 2 + 0.003 * n + 0.03 * calls,
      gpu = 1.5 + 0.003 * n + 4 * r * r;
    return { calls, cpu, gpu, interval: Math.max(cpu, gpu) };
  };
  function timeline(items: [string, number, string][], target: number, unit = 'ms') {
    const max = Math.max(target, ...items.map(x => x[1])) * 1.04;
    return (
      <div className="stack sm">
        {joined(
          items.map(([name, time, c]) => (
            <div>
              <div className="row spread">
                <span className="unit">{name}</span>
                <span className="mono">
                  {fmt(time)} {unit}
                </span>
              </div>
              <div className="timeplot">
                {band([[time, c]], max, tx('_.target', { name, p0: fmt(time), unit, p1: fmt(target) }))}
                <i className="marker" style={{ left: `${(target / max) * 100}%` }}></i>
              </div>
            </div>
          )),
          '',
        )}
        <div className="unit target-line">{tx('_.target_2', { p0: fmt(target), unit })}</div>
      </div>
    );
  }
  function scene(n: number, r: number) {
    const art = landscape(256, 144, true);
    const flakes = arr(n, i => {
      let x = ((i * 17.1347 + i * i * 0.137) % 252) + 2,
        y = 2 + ((i * 11.11 + i * i * 0.0203) % 137);
      return (
        <rect
          x={fmt(x, 1)}
          y={fmt(y, 1)}
          width={((i % 3) + 1) * 0.84}
          height={((i % 3) + 1) * 0.84}
          fill={i % 4 ? '#f0fcf8' : '#fff7cd'}
          opacity={((i % 5) + 5) / 10}
        />
      );
    });
    return svg(
      256,
      144,
      tx('_.a_mountain_scene_with_snow', { n, p0: 800 * r, p1: 450 * r }),
      <>
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#5086ba" />
            <stop offset=".64" stopColor="#f8c892" />
          </linearGradient>
        </defs>
        <g transform="translate(128 72)">{art}</g>
        {flakes}
      </>,
      'scenery',
    );
  }
  lessons.push({
    name: tx('gpu-frames.name'),
    group: tx('gpu-frames.group'),
    title: tx('gpu-frames.title'),
    lead: tx('gpu-frames.lead'),
    init: { n: 600, r: 1, batch: 0, hz: 60 },
    render() {
      const { n, r, batch, hz } = s,
        { calls, cpu, gpu, interval } = frameModel(n, r, batch),
        target = 1000 / hz,
        met = interval <= target;
      return box(
        <div className="stack">
          <div className="row spread">
            {segment(
              'batch',
              [
                [0, tx('gpu-frames.one_draw_per_sprite')],
                [1, tx('gpu-frames.batch_50')],
              ],
              tx('gpu-frames.draw_submission'),
            )}
            {reset()}
          </div>
          <div className="framegrid">
            <div className="stack sm">
              {scene(n, r)}
              <div className="row spread">
                <span className="unit">{tx('gpu-frames.pixels', { p0: 800 * r, p1: 450 * r })}</span>
                <span className="unit">
                  {calls}
                  {' draws'}
                </span>
              </div>
            </div>
            <div className="stack">
              {range('n', tx('gpu-frames.snow_sprites'), 100, 1200, 50)}
              {range('r', tx('gpu-frames.resolution_scale'), 0.5, 2, 0.25, '×')}
              <div className="row spread">
                <span className="unit">{tx('gpu-frames.target_fps')}</span>
                {segment(
                  'hz',
                  [
                    [30, 30],
                    [60, 60],
                    [120, 120],
                  ],
                  tx('gpu-frames.target_frames_per_second'),
                )}
              </div>
            </div>
          </div>
          <div className="plate">
            {timeline(
              [
                [tx('gpu-frames.cpu_simulation_submission'), cpu, 'ocean'],
                [tx('gpu-frames.gpu_render'), gpu, 'green'],
              ],
              target,
            )}
          </div>
          {stats(
            [tx('gpu-frames.frame_interval'), fmt(interval) + ' ms'],
            [tx('gpu-frames.throughput'), fmt(1000 / interval, 1) + ' fps', met ? 'mint' : 'gold'],
            [tx('gpu-frames.slower_stage'), cpu >= gpu ? 'CPU' : 'GPU'],
          )}
        </div>,
        tx('gpu-frames.the_fps_budget', {
          p0: met ? tx('gpu-frames.within') : tx('gpu-frames.over'),
          hz,
        }),
        tx('gpu-frames.with_overlapping_frames_the', {
          p0:
            cpu > gpu
              ? batch
                ? tx('gpu-frames.the_cpu_still_has_more_work')
                : tx('gpu-frames.submitting', { calls, ms: fmt(0.03 * calls) })
              : tx('gpu-frames.the_gpu_takes_longer'),
        }),
      );
    },
    why: [tx('gpu-frames.why.title'), tx('gpu-frames.why.body')],
    try: tx('gpu-frames.try'),
    extra: [
      tx('gpu-frames.extra.title'),
      <>
        <p>{tx('gpu-frames.the_cpu_prepares_commands')}</p>
        <p>{tx('gpu-frames.the_illustrated_scene_is_a')}</p>
        <pre>{tx('gpu-frames.cpu_ms_2_0_003_sprites_0_03')}</pre>
        <p>{tx('gpu-frames.a_high_device_pixel_ratio')}</p>
      </>,
    ],
    q: [
      tx('gpu-frames.quiz.question'),
      [
        tx('gpu-frames.quiz.options.0'),
        tx('gpu-frames.quiz.options.1'),
        tx('gpu-frames.quiz.options.2'),
      ],
      1,
      [
        tx('gpu-frames.quiz.feedback.0'),
        tx('gpu-frames.quiz.feedback.1'),
        tx('gpu-frames.quiz.feedback.2'),
      ],
    ],
  });
  interface Case {
    name: string;
    unit: string;
    target: number;
    base: number;
    signal: string;
    plans: [string, number, string][];
    hint: string;
    link: number;
  }
  const cases: Case[] = [
    {
      name: tx('_.cold_start'),
      unit: 'ms',
      target: 100,
      base: 340,
      signal: tx('_.16_sequential_file_reads_4'),
      plans: [
        [tx('_.double_bandwidth'), 330, tx('_.only_the_20_ms_transfer_time')],
        [tx('_.bundle_into_one_read'), 40, tx('_.pay_startup_once_the_bytes')],
        [tx('_.halve_the_file_sizes'), 330, tx('_.moving_2_mb_takes_10_ms_the')],
      ],
      hint: tx('_.each_request_pays_a_delay'),
      link: 7,
    },
    {
      name: tx('_.texture_scan'),
      unit: 'cycles',
      target: 100,
      base: 320,
      signal: tx('_.16_values_column_order_2'),
      plans: [
        [tx('_.add_one_cache_line'), 320, tx('_.the_loop_visits_four')],
        [tx('_.halve_the_miss_cost'), 160, tx('_.sixteen_misses_at_10_cycles')],
        [tx('_.switch_to_row_order'), 92, tx('_.each_group_of_four_adjacent')],
      ],
      hint: tx('_.assume_the_same_fully'),
      link: 5,
    },
    {
      name: tx('_.slow_frames'),
      unit: 'ms',
      target: 1000 / 60,
      base: 19.3,
      signal: tx('_.600_sprites_12_batched_draws'),
      plans: [
        [tx('_.render_at_1_5'), 12.3, tx('_.the_pixel_term_falls_from_4')],
        [tx('_.halve_cpu_work'), 19.3, tx('_.the_cpu_now_finishes_in_2_08')],
        [tx('_.double_the_batch_size'), 19.3, tx('_.the_cpu_submits_fewer_calls')],
      ],
      hint: tx('_.use_the_frame_model_and'),
      link: 10,
    },
  ];
  lessons.push({
    name: tx('find-the-bottleneck.name'),
    group: tx('find-the-bottleneck.group'),
    title: tx('find-the-bottleneck.title'),
    lead: tx('find-the-bottleneck.lead'),
    init: { trial: 0, fix: -1, solved: 0 },
    action(k) {
      if (k.startsWith('trial')) {
        s.trial = +k.slice(5);
        s.fix = -1;
      } else if (k.startsWith('fix')) {
        s.fix = +k.slice(3);
        const x = cases[s.trial];
        if (x.plans[s.fix][1] <= x.target) s.solved |= 1 << s.trial;
      }
    },
    render() {
      const { trial, fix, solved } = s,
        c = cases[trial],
        plan = c.plans[fix],
        ok = plan && plan[1] <= c.target,
        number = [0, 1, 2].filter(i => solved & (1 << i)).length;
      const rows: [string, number, string][] = [[tx('find-the-bottleneck.before'), c.base, 'steel']];
      if (plan) rows.push([tx('find-the-bottleneck.after'), plan[1], ok ? 'green' : 'amber']);
      return box(
        <div className="stack">
          <div className="row spread">
            <div className="segments" role="group" aria-label={tx('find-the-bottleneck.case')}>
              {joined(
                cases.map(({ name }, i) => (
                  <button data-act={`trial${i}`} aria-pressed={i === trial}>
                    {solved & (1 << i) ? '✓ ' : ''}
                    {name}
                  </button>
                )),
                '',
              )}
            </div>
            <span className="status">{tx('find-the-bottleneck.of_3_solved', { number })}</span>
          </div>
          <div className="plate stack">
            <div className="tiny">{tx('find-the-bottleneck.observed_workload')}</div>
            <b>{c.signal}</b>
            <p>{c.hint}</p>
            <div className="hair"></div>
            {timeline(rows, c.target, c.unit)}
          </div>
          <span className="tiny">{tx('find-the-bottleneck.choose_one_change')}</span>
          <div className="actions3">
            {joined(
              c.plans.map(([text], i) => (
                <button className="btn-sm" data-act={`fix${i}`} aria-pressed={i === fix}>
                  {text}
                </button>
              )),
              '',
            )}
          </div>
        </div>,
        !plan
          ? tx('find-the-bottleneck.make_your_prediction')
          : ok
            ? tx('find-the-bottleneck.target_reached')
            : tx('find-the-bottleneck.still_over_budget'),
        !plan
          ? tx('find-the-bottleneck.the_measured_quantity_must') +
              fmt(c.target) +
              ' ' +
              c.unit +
              tx('find-the-bottleneck.or_less_each_choice_starts')
          : plan[2],
        ok && number < 3 ? (
          <button className="primary" data-act={`trial${[0, 1, 2].find(i => !(solved & (1 << i)))}`}>
            {tx('find-the-bottleneck.next_case')} {ico('arrow')}
          </button>
        ) : (
          <button className="secondary" data-go={c.link}>
            {tx('find-the-bottleneck.review_lab', { p0: num(c.link + 1) })}
          </button>
        ),
      );
    },
    why: [tx('find-the-bottleneck.why.title'), tx('find-the-bottleneck.why.body')],
    try: tx('find-the-bottleneck.try'),
    extra: [
      tx('find-the-bottleneck.extra.title'),
      <>
        <p>{tx('find-the-bottleneck.reproduce_the_slow_action')}</p>
        <p>{tx('find-the-bottleneck.for_a_browser_workload')}</p>
        <p>{tx('find-the-bottleneck.make_one_change_retest_and')}</p>
      </>,
    ],
    q: [
      tx('find-the-bottleneck.quiz.question'),
      [
        tx('find-the-bottleneck.quiz.options.0'),
        tx('find-the-bottleneck.quiz.options.1'),
        tx('find-the-bottleneck.quiz.options.2'),
      ],
      1,
      [
        tx('find-the-bottleneck.quiz.feedback.0'),
        tx('find-the-bottleneck.quiz.feedback.1'),
        tx('find-the-bottleneck.quiz.feedback.2'),
      ],
    ],
  });
  // Bespoke guide and review page of this module (the deep dives use the engine defaults).
  const course: CourseDefinition = {
    guide: props => (
      <>
        <p>{tx('_.work_through_the_labs_in')}</p>
        <details open>
          <summary>
            {tx('_.units_and_quick_calculations')}
            <span className="chev">{ico('down')}</span>
          </summary>
          <dl>
            <dt>{tx('_.bits_and_bytes')}</dt>
            <dd>{tx('_.8_bits_b_1_byte_b_a_group_of')}</dd>
            <dt>{tx('_.capacity')}</dt>
            <dd>{tx('_.1_kb_1_000_b_1_kib_1_024_b_1')}</dd>
            <dt>{tx('_.rate_and_time')}</dt>
            <dd>{tx('_.1_gb_s_125_mb_s_before')}</dd>
            <dt>CPU</dt>
            <dd>{tx('_.1_ghz_10_cycles_per_second')}</dd>
            <dt>{tx('_.rendering')}</dt>
            <dd>{tx('_.budget_in_ms_1_000_frames')}</dd>
          </dl>
        </details>
        <details>
          <summary>
            {tx('_.parts_of_a_computer')}
            <span className="chev">{ico('down')}</span>
          </summary>
          <dl>
            <dt>{tx('_.motherboard_interconnects')}</dt>
            <dd>{tx('_.the_board_physically')}</dd>
            <dt>{tx('_.cpu_registers_and_caches')}</dt>
            <dd>{tx('_.guide_the_central_processing_unit')}</dd>
            <dt>{tx('_.ram_and_storage')}</dt>
            <dd>{tx('_.main_memory_typically_uses')}</dd>
            <dt>{tx('_.gpu_and_vram')}</dt>
            <dd>{tx('_.a_graphics_processor_runs')}</dd>
            <dt>{tx('_.network_and_peripherals')}</dt>
            <dd>{tx('_.a_network_interface')}</dd>
            <dt>{tx('_.power_and_cooling')}</dt>
            <dd>{tx('_.a_power_supply_delivers')}</dd>
          </dl>
        </details>
        <details>
          <summary>
            {tx('_.how_to_read_hardware')}
            <span className="chev">{ico('down')}</span>
          </summary>
          <dl>
            <dt>{tx('_.processor_8_cores_16_threads')}</dt>
            <dd>{tx('_.a_processor_with_this')}</dd>
            <dt>{tx('_.memory_32_gib_dual_channel_5')}</dt>
            <dd>{tx('_.capacity_tells_you_what_fits')}</dd>
            <dt>{tx('_.storage_1_tb_m_2_pcie_nvme')}</dt>
            <dd>{tx('_.m_2_describes_the_physical')}</dd>
            <dt>{tx('_.graphics_8_gib_vram')}</dt>
            <dd>{tx('_.a_single_3_840_2_160_frame')}</dd>
          </dl>
        </details>
        <details>
          <summary>
            {tx('_.software_and_the_operating')}
            <span className="chev">{ico('down')}</span>
          </summary>
          <dl>
            <dt>{tx('_.process_and_thread')}</dt>
            <dd>{tx('_.a_process_has_resources_and')}</dd>
            <dt>{tx('_.stack_and_heap')}</dt>
            <dd>{tx('_.these_describe_how_software')}</dd>
            <dt>{tx('_.system_calls_and_drivers')}</dt>
            <dd>{tx('_.programs_use_os_interfaces')}</dd>
            <dt>{tx('_.memory_protection')}</dt>
            <dd>{tx('_.page_permissions_help_the')}</dd>
          </dl>
        </details>
        <details>
          <summary>
            {tx('_.models_and_further_reading')}
            <span className="chev">{ico('down')}</span>
          </summary>
          <p>{tx('_.the_labs_run_offline_they')}</p>
          <ul>
            <li>
              <a href="https://computationstructures.org/" target="_blank" rel="noopener noreferrer">
                {tx('_.mit_computation_structures')}
              </a>{' '}
              {tx('_.covers_circuits_processors')}
            </li>
            <li>
              <a
                href="https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx('_.cornell_cs_3410_on_caches')}
              </a>{' '}
              {tx('_.explains_lines_misses_and')}
            </li>
            <li>
              <a
                href="https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx('_.operating_systems_in_three')}
              </a>{' '}
              {tx('_.explores_page_replacement')}
            </li>
            <li>
              <a
                href="https://www.cs.cornell.edu/courses/cs5220/2020fa/lec/2020-09-10-arch.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx('_.cornell_cs_5220_on_single')}
              </a>{' '}
              {tx('_.connects_timing_and_memory')}
            </li>
            <li>
              <a
                href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx('_.mdn_on_typed_arrays')}
              </a>{' '}
              {tx('_.and')}{' '}
              <a
                href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx('_.atomics_add')}
              </a>{' '}
              {tx('_.connect_low_level_concepts')}
            </li>
            <li>
              <a
                href="https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx('_.mdn_webgl_best_practices')}
              </a>{' '}
              {tx('_.discusses_batching_and')}
            </li>
          </ul>
        </details>
        <details>
          <summary>
            {tx('_.your_progress')}
            <span className="chev">{ico('down')}</span>
          </summary>
          <GuideProgress
            {...props}
            reset={tx('_.reset_course_progress')}
            question={tx('_.clear_all_checks_and_return')}
            keep={tx('_.keep_progress')}
            clear={tx('_.clear_progress')}
          />
        </details>
      </>
    ),
    review({ lessons, done, count }) {
      const left = lessons.map((_, i) => i).filter(i => !done.includes(i)),
        all = !left.length;
      const trail = tx('_.hardware_lab_review');
      const intro = (
        <>
          <h1 tabIndex={-1}>{tx('_.your_progress')}</h1>
          <p className="lead">
            {tx('_.you_ve_passed_of_checks', {
              p0: done.length,
              count,
              p1: all ? tx('_.try_explaining_the_entire') : tx('_.each_correct_answer_records'),
            })}
          </p>
        </>
      );
      const notes = (
        <div className="review">
          <div className="tag">{all ? tx('_.all_checks_passed') : tx('_.still_to_explore')}</div>
          {all ? (
            <>
              <h2>{tx('_.explain_it_to_another')}</h2>
              <p>{tx('_.why_might_a_sprite_load')}</p>
              <details className="more">
                <summary>
                  {tx('_.compare_your_reasoning')} {ico('down')}
                </summary>
                <p>{tx('_.a_cold_asset_may_require')}</p>
              </details>
            </>
          ) : (
            joined(
              left.map(i => (
                <button className="nav-btn" data-go={i}>
                  <span className="nav-num">{num(i + 1)}</span>
                  {lessons[i].name}
                  <span className="nav-done">{ico('arrow', 16)}</span>
                </button>
              )),
              '',
            )
          )}
        </div>
      );
      const bottom = (
        <>
          <button className="back" data-go="11">
            {ico('back')} {tx('_.final_challenge')}
          </button>
          <button className="forward" data-go={all ? 0 : left[0]}>
            {all ? tx('_.revisit_the_course') : tx('_.continue_learning')} {ico('arrow')}
          </button>
        </>
      );
      return { trail, intro, notes, bottom };
    },
  };
  return course;
}
define.slugs = [
  'inside-a-computer',
  'bits-bytes',
  'logic-gates',
  'cpu-instructions',
  'clocks-power',
  'cache-locality',
  'virtual-memory',
  'storage-io',
  'cores-speedup',
  'race-conditions',
  'gpu-frames',
  'find-the-bottleneck',
];
