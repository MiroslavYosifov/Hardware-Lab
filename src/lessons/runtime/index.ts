// Lessons of module "runtime". Text lives in src/content/<lang>/runtime.json.
import { kit } from '../../engines/sim/kit';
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
const tx = kit.scoped('runtime');

export default [
  {
    id: '25',
    slug: 'js-execution',
    model: (a, b) => {
      const v = [20, '"20"', -3][a],
        z = a === 1 ? '"1020"' : 10 + (v as number);
      return R(
        b ? (a === 1 ? 8 : 3) : 6,
        b ? 2 : 0,
        [tx('js-execution.izraz'), tx('js-execution.otsenyavame_const_result_a_b'), 10, v, '—'],
        [
          tx('js-execution.tipove'),
          b
            ? a === 1
              ? tx('js-execution.dopuskaneto_za_dve_chisla_se')
              : tx('js-execution.dvata_operanda_sa_malki')
            : tx('js-execution.obrabotchikat_na'),
          10,
          v,
          '—',
        ],
        [
          tx('js-execution.podgotovka'),
          a === 1
            ? tx('js-execution.pone_ediniyat_operand_e_niz')
            : tx('js-execution.zarezhdame_chislovite'),
          a === 1 ? '"10"' : 10,
          v,
          '—',
        ],
        [
          tx('js-execution.rezultat'),
          a === 1
            ? tx('js-execution.slepvame_znatsite_kavichkite')
            : tx('js-execution.alu_sabira_chislata_v'),
          a === 1 ? '"10"' : 10,
          v,
          z,
        ],
      );
    },
    answer: [0, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow('a + b', b ? 'JIT' : tx('js-execution.baytkod')),
        list([
          [x, 'a', t ? 'on' : ''],
          ['+', tx('js-execution.operator'), t === 2 ? 'now' : ''],
          [y, 'b', a === 1 ? 'warn' : 'on'],
          [z, 'result', done ? 'on' : ''],
        ]),
        flow(
          [
            tx('js-execution.proveri'),
            a === 1 ? tx('js-execution.tekst') : tx('js-execution.chisla'),
            a === 1 ? 'Concat' : 'ADD',
          ],
          Math.max(0, t - 1),
        ),
      );
    },
  },

  {
    id: '26',
    slug: 'v8-jit',
    model: (a, b, c) => {
      const n = [2, 8, 24][a],
        k = c ? 12 : 4,
        h = n >= k,
        t = Math.min(n, k) * 4 + (h ? 16 + n - k : 0),
        last = h ? (b ? 10 : 1) : 4;
      return R(
        t + last,
        h ? 16 : 0,
        [tx('v8-jit.parsvane'), tx('v8-jit.razpoznavame_funktsiyata_i'), 0, 0, tx('v8-jit.baytkod_2')],
        [
          tx('v8-jit.profil'),
          tx('v8-jit.vsyako_ranno_izvikvane'),
          Math.min(n, k),
          4 * Math.min(n, k),
          tx('v8-jit.baytkod_2'),
        ],
        [
          tx('v8-jit.prag_2'),
          h ? tx('v8-jit.plashtame_16_za_kompilatsiya') : tx('v8-jit.oshte_nyama_dostatachno'),
          n,
          t,
          h ? 'JIT' : tx('v8-jit.baytkod_2'),
        ],
        [
          tx('v8-jit.sledvasht_vhod'),
          h && b
            ? tx('v8-jit.proverkata_se_provalya')
            : h
              ? tx('v8-jit.dopuskaneto_ostava_validno')
              : tx('v8-jit.obshtiyat_obrabotchik_raboti'),
          n + 1,
          t + last,
          h ? (b ? tx('v8-jit.deoptimizatsiya') : 'JIT') : tx('v8-jit.baytkod_2'),
        ],
      );
    },
    answer: [1, 1, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        flow(
          [tx('v8-jit.baytkod'), tx('v8-jit.profil'), 'JIT', tx('v8-jit.vrashtane')],
          z === 'JIT' ? 2 : z === tx('v8-jit.deoptimizatsiya') ? 3 : t ? 1 : 0,
        ),
        rail(
          tx('v8-jit.izvikvaniya'),
          x as number,
          Math.max(c ? 12 : 4, x as number),
          x + tx('v8-jit.prag') + (c ? 12 : 4),
        ),
        txtrow(tx('v8-jit.tekusht_pat'), z),
      );
    },
  },

  {
    id: '27',
    slug: 'objects-arrays',
    model: (a, b) => {
      const share = !a || (a === 1 && !b);
      return R(
        [0, 2, 4][a],
        [0, 1, 3][a] + b,
        [tx('objects-arrays.original'), tx('objects-arrays.a_sadarzha_dve_tochki'), 1, '—', 1],
        [
          tx('objects-arrays.kopirane'),
          [
            tx('objects-arrays.b_poluchava_sashtata'),
            tx('objects-arrays.b_ima_nov_masiv_no_dvete'),
            tx('objects-arrays.b_poluchava_otdelen_masiv_i'),
          ][a],
          a ? 2 : 1,
          1,
          1,
        ],
        [
          tx('objects-arrays.zapis'),
          b
            ? tx('objects-arrays.smenyame_parviya_slot_v_b_s')
            : tx('objects-arrays.sledvame_parvata_prepratka_v'),
          a ? 2 : 1,
          9,
          share ? 9 : 1,
        ],
        [
          tx('objects-arrays.proverka'),
          share
            ? tx('objects-arrays.dvata_patya_dostigat_edna_i')
            : tx('objects-arrays.promeneniyat_obekt_ili_slot'),
          a ? 2 : 1,
          9,
          share ? 9 : 1,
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
      const sep = t && a,
        detached = t && (a === 2 || (a === 1 && b && t >= 2));
      return obs(
        txtrow(
          tx('objects-arrays.patishta_kam_parvata_tochka'),
          x + tx('objects-arrays.masiv') + ((x as number) > 1 ? tx('objects-arrays.a') : ''),
        ),
        flow(
          [
            'a',
            tx('objects-arrays.masiv_1'),
            !a && b && t >= 2 ? tx('objects-arrays.nova') : tx('objects-arrays.tochka_1'),
            'x = ' + z,
          ],
          t === 2 ? 3 : 1,
        ),
        flow(
          [
            'b',
            !t ? '—' : sep ? tx('objects-arrays.masiv_2') : tx('objects-arrays.masiv_1'),
            !t
              ? '—'
              : detached || (b && t >= 2)
                ? tx('objects-arrays.nova')
                : tx('objects-arrays.tochka_1'),
            'x = ' + y,
          ],
          t === 2 ? 3 : t ? 2 : 0,
        ),
      );
    },
  },

  {
    id: '28',
    slug: 'garbage-collection',
    model: (a, b, c) => {
      const n = c ? 5 : 1,
        k = 2 - a - b,
        m = k ? n : 0;
      return R(
        n * (a + b),
        m * 12,
        [
          tx('garbage-collection.ekran'),
          tx('garbage-collection.vsyaka_stsena_ima_pryaka'),
          3,
          n,
          12 * n,
        ],
        [tx('garbage-collection.zatvori'), tx('garbage-collection.nyama_vidimi_stseni'), k, n, 12 * n],
        [
          tx('garbage-collection.markiray'),
          k
            ? tx('garbage-collection.vse_oshte_ima_pat_do') +
              [!a && tx('garbage-collection.slushatelya'), !b && tx('garbage-collection.kesha')]
                .filter(Boolean)
                .join(tx('garbage-collection.i')) +
              '.'
            : tx('garbage-collection.lipsva_pat_ot_zhiv_koren'),
          k,
          n,
          12 * n,
        ],
        [
          tx('garbage-collection.pochisti'),
          k
            ? tx('garbage-collection.dostizhimite_buferi_se')
            : tx('garbage-collection.v_tozi_tsikal_sabirachat'),
          k,
          m,
          12 * m,
        ],
      );
    },
    answer: [1, 1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(
          tx('garbage-collection.patishta_kam_vsyaka_stsena'),
          tx('garbage-collection.aktivni') + x,
        ),
        list([
          [
            tx('garbage-collection.ekran'),
            t ? tx('garbage-collection.premahnat') : tx('garbage-collection.zhiv'),
            !t ? 'on' : '',
          ],
          [
            tx('garbage-collection.slushatel'),
            t && a ? tx('garbage-collection.premahnat') : tx('garbage-collection.zhiv'),
            t && a ? '' : 'on',
          ],
          [
            tx('garbage-collection.kesh'),
            t && b ? tx('garbage-collection.premahnat') : tx('garbage-collection.zhiv'),
            t && b ? '' : 'on',
          ],
        ]),
        rail(tx('garbage-collection.zadarzhani_buferi'), z as number, 60, z + ' MiB', 'amber'),
      );
    },
  },

  {
    id: '29',
    slug: 'event-loop',
    model: (a, b, c) => {
      const n = [2, 18, 50][a],
        t = b ? 1 : n,
        ready = t + c * 8,
        z = Math.max(6, ready);
      return R(
        z,
        b ? 1 : 0,
        [tx('event-loop.start'), tx('event-loop.v_t_0_startirame_cheteneto'), 0, '6 ms', '—'],
        [
          'JS',
          b
            ? tx('event-loop.otdelyame_1_ms_za_podavane', { n })
            : tx('event-loop.sinhronnoto_izchislenie'),
          t,
          '6 ms',
          '—',
        ],
        [
          'Microtasks',
          c ? tx('event-loop.gotovite_mikrozadachi') : tx('event-loop.opashkata_s_mikrozadachi_e'),
          ready,
          '6 ms',
          '—',
        ],
        [
          'I/O',
          ready > 6
            ? tx('event-loop.cheteneto_e_chakalo_ms_sega', { p0: ready - 6 })
            : tx('event-loop.izchakvame_sabitieto_ot_i_o'),
          ready,
          '6 ms',
          z,
        ],
      );
    },
    answer: [2, 1, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const n = [2, 18, 50][a],
        j = b ? 1 : n;
      return obs(
        txtrow(tx('event-loop.ednovremenno_vreme'), tx('event-loop.ms_ot_starta')),
        chart(
          [
            ['JS', [0, t ? j : 0], [j, t >= 2 ? 8 * c : 0, 'amber']],
            ['I/O', [0, 6, 'ocean']],
            ...(b ? [['Worker', [1, t ? n : 0]] as const] : []),
          ],
          Math.max(n + 1, j + 8 * c, 6),
        ),
        legend(
          [tx('event-loop.izchislenie'), 'green'],
          [tx('event-loop.mikrozadachi'), 'amber'],
          [tx('event-loop.chetene'), 'ocean'],
        ),
        txtrow(tx('event-loop.obrabotchik'), done ? 't = ' + z + ' ms' : tx('event-loop.chaka')),
      );
    },
  },

  {
    id: '29a',
    slug: 'readfile-to-ssd',
    model: (a, b, c) => {
      const n = a === 2 ? 100 : 1,
        w = Math.min(n, c ? 4 : b ? 8 : 4),
        p = c ? Math.min(n, 4) : n,
        h = a === 1,
        delay = a === 3 ? 10 : a === 4 ? 20 : h ? 0 : 4,
        io = 2 + delay,
        done = Math.ceil(n / w) * io,
        all = Math.max(a === 5 ? 50 : 0, done) + 1;
      const r = R(
        all,
        p,
        ['JS → API', tx('readfile-to-ssd.podavame_zayavki_s_maksimum', { n, p }), 0, 0, '—'],
        [
          tx('readfile-to-ssd.rabotnitsi'),
          tx('readfile-to-ssd.rabotnitsi_mogat_da_podadat', { w }),
          0,
          p,
          '—',
        ],
        [
          tx('readfile-to-ssd.sistemen_dostap'),
          h
            ? tx('readfile-to-ssd.tarsenite_stranitsi_sa_v')
            : a === 3
              ? tx('readfile-to-ssd.pametta_e_pod_natisk_os')
              : tx('readfile-to-ssd.stranitsite_ne_sa_v_kesha_os'),
          0,
          p,
          '—',
        ],
        [
          tx('readfile-to-ssd.prenos'),
          h
            ? tx('readfile-to-ssd.dannite_veche_sa_v_ram')
            : tx('readfile-to-ssd.kontrolerat_prenasya_dannite', { delay }),
          h ? 0 : n * 2,
          p,
          '—',
        ],
        [
          tx('readfile-to-ssd.bufer'),
          tx('readfile-to-ssd.kopirane_i_obsluzhvane', { p0: Math.ceil(n / w), io, done }),
          h ? 0 : n * 2,
          p,
          '—',
        ],
        [
          'Event loop',
          a === 5
            ? tx('readfile-to-ssd.dannite_sa_gotovi_no_js_e')
            : tx('readfile-to-ssd.tsikalat_priema_izvestieto'),
          h ? 0 : n * 2,
          p,
          '—',
        ],
        [
          tx('readfile-to-ssd.prodalzhi'),
          tx('readfile-to-ssd.dobavyame_1_ms_za_finalno'),
          h ? 0 : n * 2,
          p,
          all,
        ],
      );
      return Object.assign(r, {
        system: [
          ['await', '0', '—', 'API', tx('readfile-to-ssd.poday')],
          [
            tx('readfile-to-ssd.svoboden'),
            p + ' MiB',
            '—',
            tx('readfile-to-ssd.pul') + w,
            tx('readfile-to-ssd.izchakva'),
          ],
          [
            tx('readfile-to-ssd.yadro'),
            h ? 'hit' : 'miss',
            h ? '—' : tx('readfile-to-ssd.zayavka'),
            'read',
            tx('readfile-to-ssd.izchakva'),
          ],
          [
            h ? tx('readfile-to-ssd.kopira') : 'DMA',
            tx('readfile-to-ssd.kesh'),
            h ? '—' : tx('readfile-to-ssd.chete'),
            'I/O',
            tx('readfile-to-ssd.izchakva'),
          ],
          [
            tx('readfile-to-ssd.kopira'),
            'Buffer',
            tx('readfile-to-ssd.gotov'),
            't=' + done,
            a === 5 ? tx('readfile-to-ssd.zaet') : tx('readfile-to-ssd.svoboden'),
          ],
          [tx('readfile-to-ssd.sabitie'), 'Buffer', '—', tx('readfile-to-ssd.gotovo'), 'resolve'],
          ['JS', tx('readfile-to-ssd.danni'), '—', '—', 'data'],
        ],
      });
    },
    answer: [2, -1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const { system } = run as Run & { system: string[][] };
      return obs(
        txtrow('fs.readFile("./image.png")', tx('readfile-to-ssd.1_mib_fayl')),
        list(
          system[t].map((v, i) => [
            v,
            ['CPU', 'RAM', 'SSD', tx('readfile-to-ssd.os'), 'JS'][i],
            v === '—' ? '' : v === tx('readfile-to-ssd.zaet') || v === 'miss' ? 'warn' : 'on',
          ]),
        ),
        flow(['JS', 'libuv', tx('readfile-to-ssd.os'), 'RAM', 'JS'], [0, 1, 2, 2, 3, 4, 4][t]),
        txtrow(tx('readfile-to-ssd.rezultat'), done ? 'Buffer · ' + z + ' ms' : 'Promise · pending'),
      );
    },
  },

  {
    id: '30',
    slug: 'browser-rendering',
    model: (a, b, c) => {
      const layout = a ? 0 : 5,
        paint = a === 2 && b ? 0 : 7,
        total = 3 + layout + paint,
        hz = c ? 120 : 60;
      return R(
        total,
        b ? 8 : 0,
        ['DOM', tx('browser-rendering.promenyame_svoystvoto_s'), 'JS', 0, '—'],
        [
          tx('browser-rendering.stilove'),
          tx('browser-rendering.izchislyavame_zasegnatite'),
          'Style',
          1,
          '—',
        ],
        [
          tx('browser-rendering.geometriya'),
          layout
            ? tx('browser-rendering.novata_shirina_mesti')
            : tx('browser-rendering.promyanata_ne_zasyaga_potoka'),
          layout ? 'Layout' : tx('browser-rendering.propusnat'),
          1 + layout,
          '—',
        ],
        [
          tx('browser-rendering.raster'),
          paint
            ? tx('browser-rendering.prerisuvame_i_rasterizirame')
            : tx('browser-rendering.izpolzvame_gotovoto'),
          paint ? 'Paint' : tx('browser-rendering.gotov_sloy'),
          1 + layout + paint,
          '—',
        ],
        [
          tx('browser-rendering.pokazvane'),
          tx('browser-rendering.kompozirane_za_2_ms', { total, p0: out(1000 / hz) }),
          'Composite',
          total,
          total <= 1000 / hz ? tx('browser-rendering.da') : tx('browser-rendering.ne'),
        ],
      );
    },
    answer: [2, 1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        flow(
          ['DOM', 'Style', 'Layout', tx('browser-rendering.raster'), tx('browser-rendering.kadar')],
          t,
        ),
        txtrow(
          tx('browser-rendering.obshto') + out(y) + ' ms',
          tx('browser-rendering.srok') + out(1000 / (c ? 120 : 60)) + ' ms',
        ),
        band(
          rows
            .slice(1, t + 1)
            .map((r, i) => [
              (r[3] as number) - (rows[i][3] as number),
              ['ocean', 'amber', 'green', 'steel'][i],
            ]),
          1000 / (c ? 120 : 60),
          tx('browser-rendering.etapi_na_kadara'),
        ),
        legend(
          [tx('browser-rendering.stilove'), 'ocean'],
          [tx('browser-rendering.geometriya'), 'amber'],
          [tx('browser-rendering.raster'), 'green'],
          [tx('browser-rendering.kompozirane'), 'steel'],
        ),
      );
    },
  },

  {
    id: '31',
    slug: 'pixijs-webgl',
    model: (a, b, c) => {
      let seq = c ? 'TTTTTT' : a ? 'AAABBB' : 'ABABAB',
        batch = [''],
        r = [[tx('pixijs-webgl.stsena'), tx('pixijs-webgl.vseki_sprayt_e_pravoagalnik'), 0, 0, 0]];
      [...seq].forEach((x, i) => {
        let flush = new Set(batch.at(-1) + x).size > b + 1;
        if (flush) batch.push('');
        batch[batch.length - 1] += x;
        r.push([
          x + (i + 1),
          flush
            ? tx('pixijs-webgl.novata_tekstura_ne_se_pobira')
            : tx('pixijs-webgl.dobavyame_oshte_chetiri'),
          batch.length,
          2 * i + 2,
          batch.length - 1,
        ]);
      });
      return R(batch.length, c ? 10 : b ? 8 : 4, ...r, [
        tx('pixijs-webgl.izprashtane'),
        tx('pixijs-webgl.izprashtame_poslednata_grupa', { p0: batch.join(' / ') }),
        batch.length,
        12,
        batch.length,
      ]);
    },
    answer: [0, 0, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const s = c ? 'TTTTTT' : a ? 'AAABBB' : 'ABABAB';
      return obs(
        txtrow(tx('pixijs-webgl.spraytove') + s, tx('pixijs-webgl.grupi') + x),
        strip(6, i => [
          s[i],
          t > i ? '№' + rows[1 + i][2] : '',
          t === i + 1 ? 'now' : t > i ? (s[i] === 'B' ? 'warn' : 'on') : '',
        ]),
        flow([tx('pixijs-webgl.varhove'), 'Draw', 'GPU'], done ? 2 : z ? 1 : 0),
        txtrow(tx('pixijs-webgl.triagalnitsi'), y),
      );
    },
  },

  {
    id: '32',
    slug: 'fetch-network',
    model: (a, b, c) => {
      const n = a ? 16 : 8,
        k = [1, 4, 8][b],
        lat = (c ? 80 : 20) + k - 1;
      return R(
        lat,
        n / k,
        ['fetch', tx('fetch-network.otvaryame_potok_po'), '0', 0, '—'],
        ['TX', tx('fetch-network.os_podgotvya_dannite'), 0, 0, '—'],
        [
          'RX',
          tx('fetch-network.parviyat_paket_pristiga_sled', { p0: c ? 80 : 20 }),
          1,
          k === 1 ? 1 : 0,
          '—',
        ],
        [
          tx('fetch-network.izvestie'),
          tx('fetch-network.grupa_ot_e_gotova_pri_ms', { k, lat }),
          k,
          1,
          lat,
        ],
        [
          tx('fetch-network.otgovor'),
          tx('fetch-network.poluchihme_paketa_v_grupi', { n, p0: n / k }),
          n,
          n / k,
          lat,
        ],
      );
    },
    answer: [1, 1, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        flow(['fetch', 'TX', 'RX', 'IRQ', 'JS'], t),
        txtrow(tx('fetch-network.paketi_v_ram'), tx('fetch-network.grupa') + [1, 4, 8][b]),
        matrix(
          Array.from({ length: a ? 16 : 8 }, (_, i) => [
            'P' + (i + 1),
            i < +x ? (Math.floor(i / [1, 4, 8][b]) % 2 ? 'warn' : 'on') : '',
          ]),
        ),
        txtrow(tx('fetch-network.izvestiya'), y),
      );
    },
  },

  {
    id: '33',
    slug: 'sql-hardware',
    model: (a, b) => {
      const n = a ? 4 : 64,
        os = b === 2 ? 0 : n,
        s = b ? 0 : n;
      return R(
        n + os * 2 + s * (a ? 12 : 3),
        a ? 16 : 0,
        ['SQL', tx('sql-hardware.izbirame_plan_za_tarsene_po'), 0, 0, 0],
        [
          tx('sql-hardware.plan'),
          a
            ? tx('sql-hardware.poseshtavame_3_stranitsi_na')
            : tx('sql-hardware.proveryavame_vsichki_64'),
          n,
          0,
          0,
        ],
        [
          tx('sql-hardware.bufer'),
          os
            ? tx('sql-hardware.lipsva_kopie_v_bazata_iskame')
            : tx('sql-hardware.bazata_razpolaga_s_vsichki'),
          n,
          os,
          0,
        ],
        [
          tx('sql-hardware.os'),
          s
            ? tx('sql-hardware.keshat_na_os_e_studen_chetem')
            : os
              ? tx('sql-hardware.os_gi_kopira_ot_ram_bez')
              : tx('sql-hardware.ne_sa_nuzhni_zayavki_kam_os'),
          n,
          os,
          s,
        ],
        [tx('sql-hardware.red'), tx('sql-hardware.cpu_proveryava_uslovieto_i'), n, os, s],
      );
    },
    answer: [1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        flow(
          ['SQL', tx('sql-hardware.plan'), tx('sql-hardware.bufer'), tx('sql-hardware.os'), 'SSD'],
          t === 4 ? 0 : t === 3 && z ? 4 : t,
        ),
        rail(tx('sql-hardware.logicheski_stranitsi'), x as number, 64),
        rail(tx('sql-hardware.zayaveni_ot_os'), y as number, 64, '', 'ocean'),
        rail(tx('sql-hardware.ot_ssd'), z as number, 64, '', 'amber'),
      );
    },
  },
] satisfies SimLessonDef[];
