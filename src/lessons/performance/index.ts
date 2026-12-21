// Lessons of module "performance". Text lives in src/content/<lang>/performance.json.
import { kit } from '../../engines/sim/kit';
import { cat, joined } from '../../engines/shared/markup';
import type { Run, SimLessonDef } from '../types';
const {
  R,
  end,
  bits,
  out,
  fmt,
  hex,
  arr,
  num,
  ico,
  svg,
  band,
  legend,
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
  ticks8,
  split,
  txtrow,
  list,
  seqBits,
  rail,
  obs,
  seg,
  opts,
  inverter,
  voltage,
  mux,
  matrix,
  bitsGrid,
  flow,
  chart,
  scope,
  ctx,
} = kit;
const tx = kit.scoped('performance');

export default [
  {
    id: '34',
    slug: 'cache-locality',
    model: (a, b) => {
      const n = 1 << b,
        seq = Array.from({ length: 16 }, (_, i) =>
          a === 1 ? i : a === 2 ? (i & 9) + ((i & 2) << 1) + ((i & 4) >> 1) : 4 * (i % 4) + (i >> 2),
        );
      let cache: number[] = [],
        miss = 0,
        r = [[tx('cache-locality.matritsa'), tx('cache-locality.vseki_indeks_zaema_4_b'), '—', '∅', 0]];
      for (let x of seq) {
        let k = x >> 2,
          hit = cache.includes(k),
          ev = cache[0];
        if (!hit) miss++;
        let why = hit
          ? tx('cache-locality.popadenie_redat_veche_e')
          : tx('cache-locality.propusk_zarezhdame_red', { k }) +
            (cache.length === n ? ` ${tx('cache-locality.zamenyame_red', { ev })}` : '');
        cache = [...cache.filter(y => y !== k), k].slice(-n);
        r.push([
          '[' + x + ']',
          tx('cache-locality.adres_b_obnovyavame_reda_na', { p0: 4 * x, why }),
          x,
          cache.join(' · '),
          miss,
        ]);
      }
      return R(16 + 9 * miss, 16 * n, ...r);
    },
    answer: [1, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow('Uint32Array · 4 × 4', tx('cache-locality.kesh') + y),
        matrix(
          Array.from({ length: 16 }, (_, i) => [
            i,
            x === i
              ? 'now'
              : String(y)
                    .split(' · ')
                    .includes('' + (i >> 2))
                ? 'on'
                : '',
          ]),
        ),
        legend([tx('cache-locality.v_kesha'), 'green'], [tx('cache-locality.tekusht_indeks'), 'amber']),
      );
    },
  },

  {
    id: '35',
    slug: 'data-layout',
    model: (a, b) => {
      let set = new Set(),
        r = [[tx('data-layout.bufer'), tx('data-layout.tseliyat_bufer_e_128_b'), 0, 0, 0]],
        nr = b === 1 ? 1 : 8,
        nf = [1, 4, 2][b];
      for (let i = 0; i < nr; i++)
        for (let f = 0; f < nf; f++) {
          const off = (a ? f * 8 + i : 4 * i + f) * 4,
            k = off >> 5,
            newL = !set.has(k),
            name = ['x', 'y', 'vx', 'vy'][f] + i;
          set.add(k);
          r.push([
            name,
            tx('data-layout.e_na_b', {
              name,
              off,
              p0: newL
                ? tx('data-layout.zarezhdame_liniya') + k + tx('data-layout.ot_32_b')
                : tx('data-layout.liniya') + k + tx('data-layout.veche_e_nalichna'),
            }),
            set.size * 32,
            r.length * 4,
            set.size,
          ]);
        }
      return R(set.size * 32, set.size * 32 - (r.length - 1) * 4, ...r);
    },
    answer: [1, 2],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const names = Array.from(
          { length: 32 },
          (_, i) => ['x', 'y', 'vx', 'vy'][a ? i >> 3 : i % 4] + (a ? i % 8 : i >> 2),
        ),
        q = rows.slice(1, t + 1).map(v => v[0]),
        lines = new Set(q.map(v => names.indexOf(v as string) >> 3));
      return obs(
        txtrow(tx('data-layout.4_linii_32_b'), tx('data-layout.polezni') + y + ' B'),
        ...[0, 1, 2, 3].map(n =>
          strip(8, i => {
            const k = names[n * 8 + i];
            return [k, '', q.includes(k) ? 'on' : lines.has(n) ? 'warn' : ''];
          }),
        ),
        legend([tx('data-layout.izpolzvani'), 'green'], [tx('data-layout.zaredeni'), 'amber']),
      );
    },
  },

  {
    id: '36',
    slug: 'parallel-tasks',
    model: (a, b) => {
      const w = 2 ** a,
        n = Math.min(w, 4),
        s = [8, 40, 72][b],
        p = (80 - s) / n,
        c = 2 * (w - 1),
        t = s + p + c;
      return R(
        t,
        w * 8,
        [tx('parallel-tasks.razdelyane'), tx('parallel-tasks.fiksirame_razmera_na'), 0, 0, 0],
        [tx('parallel-tasks.seriyno'), tx('parallel-tasks.nachalnata_zavisimost'), 1, s, s],
        [
          tx('parallel-tasks.paralelno'),
          tx('parallel-tasks.ms_rabota_se_delyat_na_yadra', {
            p0: 80 - s,
            n,
            p1: w > n ? tx('parallel-tasks.ostanalite_rabotnitsi') : '',
          }),
          n,
          p,
          s + p,
        ],
        [
          tx('parallel-tasks.sabirane'),
          tx('parallel-tasks.dobavyame_ms_za', { c, p0: out(80 / t) }),
          1,
          c,
          t,
        ],
      );
    },
    answer: [2, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(tx('parallel-tasks.cpu_4_yadra'), tx('parallel-tasks.izpalniteli') + 2 ** a),
        strip(4, i => [
          'C' + i,
          i < (x as number) ? tx('parallel-tasks.zaeto') : '—',
          i < (x as number) ? 'on' : '',
        ]),
        band(
          rows.slice(1, t + 1).map((r, i) => [r[3], ['ocean', 'green', 'amber'][i]]),
          100,
          tx('parallel-tasks.fazi_na_zadachata'),
        ),
        legend(
          [tx('parallel-tasks.seriya'), 'ocean'],
          [tx('parallel-tasks.paralelno'), 'green'],
          [tx('parallel-tasks.koordinatsiya'), 'amber'],
        ),
      );
    },
  },

  {
    id: '37',
    slug: 'throughput',
    model: (a, b, c) => {
      const i = [1, 4, 8][a],
        bw = b ? 40 : 20,
        p = c ? 200 : 100,
        m = bw * i,
        t = Math.min(p, m);
      return R(
        1000 / t,
        1000 / i,
        [tx('throughput.algoritam'), tx('throughput.obshtata_rabota_ostava_1_gop'), 0, 0, '—'],
        [
          tx('throughput.trafik'),
          tx('throughput.delim_1000_miliona_operatsii', { i }),
          1000 / i,
          0,
          '—',
        ],
        [
          tx('throughput.pamet'),
          tx('throughput.gb_s_operatsii_b_davat_gop_s', { bw, i, m }),
          1000 / i,
          m,
          '—',
        ],
        [
          tx('throughput.po_nisak_tavan'),
          tx('throughput.izbirame_po_malkoto_ot_i', { m, p, p0: out(1000 / t) }),
          1000 / i,
          t,
          m < p ? tx('throughput.pamet_2') : tx('throughput.izchisleniya_2'),
        ],
      );
    },
    answer: [2, 0, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const h = c ? 200 : 100,
        bw = b ? 40 : 20,
        i = [1, 4, 8][a],
        X = (x: number) => 53 + 48 * x,
        Y = (y: number) => 164 - y * 0.69;
      return obs(
        txtrow('Roofline · GOP/s', tx('throughput.operatsii_b')),
        svg(
          469,
          202,
          tx('throughput.tavan_na_smyatane_i'),
          cat(
            line('M53 15V164H450', D),
            joined(
              [0, 100, 200].map(k =>
                cat(line(`M53 ${Y(k)}H450`, F), txt(40, Y(k) + 5, k, D, 14, 'end')),
              ),
              '',
            ),
            arr(5, k => txt(X(k * 2), 186, 2 * k, D, 14)),
            line(`M53 ${Y(h)}H440`, G, 3),
            t >= 2 ? line(`M53 164L${X(Math.min(8, h / bw))} ${Y(Math.min(h, bw * 8))}`, M, 3) : '',
            line(`M${X(i)} 164V${Y(Math.min(h, bw * i))}`, B, 1.7),
            done ? dot(X(i), Y(Math.min(h, bw * i)), 6, B) : '',
          ),
        ),
        legend(
          [tx('throughput.izchisleniya'), 'amber'],
          [tx('throughput.transfer'), 'green'],
          [tx('throughput.rabotna_tochka'), 'ocean'],
        ),
      );
    },
  },

  {
    id: '38',
    slug: 'frame-budget',
    model: (a, b, c) => {
      const k = [1, 0.75, 0.5][b],
        x = a ? 5 : 11,
        y = 2 + 6 * k * k * (2 - c),
        z = Math.max(x, y);
      return R(
        z,
        k * k * 100,
        [tx('frame-budget.tsel'), tx('frame-budget.pri_120_hz_vseki_nov_kadar'), 0, 0, '—'],
        [
          'CPU',
          a
            ? tx('frame-budget.obshtite_komandi_namalyavat')
            : tx('frame-budget.otdelnoto_podavane_struva_11'),
          x,
          0,
          '—',
        ],
        ['GPU', tx('frame-budget.fiksirani_2_ms_plyus_6_za', { k, p0: 2 - c }), x, y, '—'],
        [
          tx('frame-budget.srok'),
          tx('frame-budget.intervalat_e_ms', { p0: out(z), p1: out(1000 / z) }),
          x,
          y,
          z <= 1000 / 120 ? tx('frame-budget.da') : tx('frame-budget.ne'),
        ],
      );
    },
    answer: [1, 0, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(tx('frame-budget.byudzhet_pri_120_hz'), '8,33 ms'),
        chart(
          [
            ['CPU', [0, x]],
            ['GPU', [0, y, 'ocean']],
            [tx('frame-budget.srok'), [0, 1000 / 120, 'amber']],
          ],
          15,
        ),
        txtrow(tx('frame-budget.vatreshna_rezolyutsiya'), ['100%', '75%', '50%'][b]),
      );
    },
  },

  {
    id: '39',
    slug: 'queues',
    model: (a, b) => {
      let w = Array(b + 1).fill(0),
        mx = 0,
        r = [[tx('queues.prazna_opashka'), tx('queues.vsichki_rabotnitsi_sa'), 0, 0, 0]],
        jobs: [number, number, number, number][] = [];
      for (let i = 0; i < 6; i++) {
        const t = i * (2 << a),
          k = w.indexOf(Math.min(...w)),
          s = Math.max(t, w[k]),
          f = s + 6;
        w[k] = f;
        mx = Math.max(mx, f - t);
        jobs.push([t, s, f, k]);
        r.push([
          'Q' + (i + 1),
          tx('queues.pristiga_v_ms_rabotnik', { t, p0: k + 1, s, f, p1: f - t }),
          s - t,
          f,
          mx,
        ]);
      }
      let z = R(6000 / Math.max(...w), b + 1, ...r);
      return Object.assign(z, { jobs });
    },
    answer: [0, 2],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const { jobs } = run as Run & { jobs: [number, number, number, number][] };
      return obs(
        txtrow(
          tx('queues.zayavki_0_do') + jobs.at(-1)![2] + ' ms',
          t ? tx('queues.rabotnik') + (jobs[t - 1][3] + 1) : tx('queues.nachalo'),
        ),
        chart(
          jobs.map(([s, start, f], i) => [
            'Q' + (i + 1),
            [s, i < t ? start - s : 0, 'amber'],
            [start, i < t ? 6 : 0],
          ]),
          jobs.at(-1)![2],
        ),
        legend([tx('queues.chakane'), 'amber'], [tx('queues.obsluzhvane'), 'green']),
      );
    },
  },

  {
    id: '40',
    slug: 'find-bottleneck',
    model: (a, b) => {
      let v = [
          [24, 4, 6],
          [4, 20, 12],
          [2, 14, 24],
        ][a],
        sum = v.reduce((x, y) => x + y),
        u = v.map((x, i) => (i === b - 1 ? x / 2 : x)),
        t = sum - u.reduce((x, y) => x + y);
      return R(
        sum - t,
        (100 * t) / sum,
        [tx('find-bottleneck.izmeri'), tx('find-bottleneck.parvata_sleda_pokazva_trite'), sum, 0, sum],
        [
          tx('find-bottleneck.hipoteza'),
          tx('find-bottleneck.nay_skapiyat_etap_e_s_ms', {
            p0: ['SSD', 'CPU', 'GPU'][v.indexOf(Math.max(...v))],
            p1: Math.max(...v),
          }),
          sum,
          0,
          sum,
        ],
        [
          tx('find-bottleneck.promyana'),
          b
            ? tx('find-bottleneck.namalyavame_ms_napolovina', { p0: v[b - 1] })
            : tx('find-bottleneck.kontrolen_opit_bez_promeni'),
          sum,
          t,
          sum - t,
        ],
        [
          tx('find-bottleneck.povtori'),
          tx('find-bottleneck.novata_suma_e_ms_nay_dalag', {
            p0: u.join(' + '),
            p1: ['SSD', 'CPU', 'GPU'][u.indexOf(Math.max(...u))],
          }),
          sum,
          t,
          sum - t,
        ],
      );
    },
    answer: [2, 3],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const u = [
        [24, 4, 6],
        [4, 20, 12],
        [2, 14, 24],
      ][a];
      return obs(
        ...[tx('find-bottleneck.baza'), tx('find-bottleneck.opit')].map((v, i) =>
          cat(
            txtrow(v, (i ? z : x) + ' ms'),
            band(
              u.map((k, j) => [
                k / (i && t >= 2 && b === j + 1 ? 2 : 1),
                ['amber', 'ocean', 'green'][j],
              ]),
              x as number,
              tx('find-bottleneck.vremena_po_etap'),
            ),
          ),
        ),
        legend(['SSD', 'amber'], ['CPU', 'ocean'], ['GPU', 'green']),
      );
    },
  },
] satisfies SimLessonDef[];
