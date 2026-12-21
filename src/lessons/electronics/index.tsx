// Lessons of module "electronics". Text lives in src/content/<lang>/electronics.json.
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
const tx = kit.scoped('electronics');

export default [
  {
    id: '01',
    slug: 'transistors',
    model: (a, b, c) => {
      const C = b ? 40 : 10,
        res = c ? 5 : 10,
        rc = (res * C) / 1000,
        side = a ? 'nMOS' : 'pMOS',
        q = 1 - a;
      return R(
        0.69 * rc,
        1000 / res,
        [
          tx('transistors.vhod'),
          tx('transistors.predi_starta_vhodat_e_v_a', { p0: 1 - a, a }),
          a ? 'pMOS' : 'nMOS',
          a + ' V',
          '?',
        ],
        [
          tx('transistors.kanal'),
          a ? tx('transistors.pri_nov_vhod_1_v_pmos_se') : tx('transistors.pri_nov_vhod_0_v_nmos_se'),
          side,
          '≈ ' + a + ' V',
          '?',
        ],
        [
          tx('transistors.zaryad'),
          tx('transistors.tovarat_se_pri_postoyanno', {
            p0: a ? tx('transistors.razrezhda') : tx('transistors.zarezhda'),
            p1: fmt(0.69 * rc, 3),
          }),
          side,
          '≈ 0,5 V',
          '?',
        ],
        [
          tx('transistors.ustanovyavane'),
          tx('transistors.sled_dostatachno_vreme', { q }),
          side,
          '≈ ' + q + ' V',
          q,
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
      return (
        <div className="scopes">
          <div>{inverter(a, t, b, c)}</div>
          <div>{voltage(a, b, c, t)}</div>
        </div>
      );
    },
  },
  {
    id: '02',
    slug: 'digital-logic',
    model: (a, b, k, fast) => {
      b = 1 - b;
      const left = a & (1 - k),
        right = b & k;
      return R(
        fast ? 1 : 3,
        fast ? 5 : 4,
        [
          tx('digital-logic.signali'),
          tx('digital-logic.podavame_a_b_s_vhodat_s', { a, b, k }),
          '—',
          '—',
          '?',
        ],
        [
          'NOT',
          tx('digital-logic.obarnatiyat_izbor_e_klon_a_e', { p0: 1 - k }),
          '¬S = ' + (1 - k),
          'S = ' + k,
          '?',
        ],
        ['AND', tx('digital-logic.a_s_dava_b_s_dava', { left, right }), left, right, '?'],
        [
          'OR',
          tx('digital-logic.obedinyavame_klonovete_s_or', { p0: k ? 'B' : 'A' }),
          left,
          right,
          left | right,
        ],
      );
    },
    answer: [0, 0, 1, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(mux(a, 1 - b, c, t, d));
    },
  },
  {
    id: '03',
    slug: 'alu',
    model: (i, j, op, fast) => {
      const a = [127, 255, 42, 0][i],
        b = [1, 15, 42][j],
        sub = op === 1,
        y = sub ? 255 - b : b;
      let c = +sub,
        x = 0;
      const trace = [
        [
          tx('alu.operandi'),
          `A = ${bits(a)}, B = ${bits(b)}. ${sub ? tx('alu.obrashtame_bitovete_na_b_i') : tx('alu.zapochvame_ot_bit_0_vdyasno')}`,
          '········',
          c + ' / —',
          '?',
        ],
      ];
      for (let k = 0; k < 8; k++) {
        const u = (a >> k) & 1,
          v = (y >> k) & 1,
          ci = c,
          sum = u + v + c,
          z = op < 2 ? sum & 1 : op === 2 ? u & v : u ^ v;
        c = op < 2 ? sum >> 1 : 0;
        x |= z << k;
        trace.push([
          tx('alu.bit') + k,
          op < 2
            ? tx('alu.zapisvame_na_pozitsiya', { u, v, ci, sum, z, k, c })
            : tx('alu.dava_tuk_bitovete_ne_si', { u, p0: op === 2 ? 'AND' : 'XOR', v, z }),
          '·'.repeat(7 - k) + bits(x as number, k + 1),
          c + ' / —',
          '?',
        ]);
      }
      const ov = op < 2 ? Number(((a ^ x) & (y ^ x) & 128) !== 0) : 0;
      return R(op >= 2 ? 1 : fast ? 4 : 8, op >= 2 ? 8 : fast ? 22 : 14, ...trace, [
        tx('alu.flagove'),
        tx('alu.bez_znak_poluchavame_sas', { x, p0: x >= 128 ? x - 256 : x, c, ov, p1: +(x === 0) }),
        bits(x as number),
        c + ' / ' + ov,
        x,
      ]);
    },
    answer: (a, b, c) => a === 1 && b === 0 && c === 0,
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const simple = tag === 'P4',
        u = simple ? [15, 31, 255][a] : [127, 255, 42, 0][a],
        v = simple ? 1 : [1, 15, 42][b],
        sub = simple ? b : c === 1;
      return obs(
        txtrow(
          'ALU · ' + (simple ? (b ? 'SUB' : 'ADD') : ['ADD', 'SUB', 'AND', 'XOR'][c]),
          tx('alu.ot_bit_0_kam_bit_7'),
        ),
        bitsGrid(
          [
            ['A', bits(u)],
            [sub ? '¬B' : 'B', bits(sub ? 255 - v : v)],
            ['Q', simple ? (t ? '·'.repeat(8 - t) + bits(z as number, t) : '········') : x],
          ],
          t - 1,
        ),
        txtrow(
          simple ? tx('alu.vrazka_c4') : sub ? tx('alu.nachalen_cin_1') : tx('alu.nachalen_cin_0'),
          simple ? (c ? tx('alu.ima') : tx('alu.nyama')) : 'C / V · ' + y,
        ),
      );
    },
  },
  {
    id: '03a',
    slug: 'registers',
    model: (a, b, c, d) => {
      const x = [99, 7, 255][a],
        z = b || c ? 42 : x;
      return R(
        d ? 32 : 8,
        d ? 2 : 0,
        [tx('registers.pamet'), tx('registers.parviyat_registar_sadarzha'), 42, c, 42],
        [tx('registers.nov_vhod'), tx('registers.promenyame_d_predi_fronta_i'), x, c, 42],
        [
          tx('registers.front'),
          c
            ? tx('registers.padashtiyat_front_ne')
            : b
              ? tx('registers.ima_narastvasht_front_no_en')
              : tx('registers.en_e_1_pri_narastvasht_front'),
          x,
          1 - c,
          z,
        ],
        [tx('registers.zadarzhane'), tx('registers.vrashtame_vhoda_d_na_0_bez'), 0, 1 - c, z],
      );
    },
    answer: [2, 1, 0, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(
          'CLK · ' + y + '   /   EN · ' + (1 - b),
          d ? tx('registers.32_bita_v_bankata') : tx('registers.8_bita_v_bankata'),
        ),
        bitsGrid([
          ['D', bits(x as number)],
          ['Q', bits(z as number)],
        ]),
        flow(
          [tx('registers.vhod_d'), tx('registers.trigeri_8'), tx('registers.izhod_q')],
          t === 2 ? 1 : t === 1 ? 0 : 2,
        ),
      );
    },
  },
  {
    id: '04',
    slug: 'out-of-order-core',
    model: (o, w, m) => {
      const load = m ? 6 : 2,
        start = o ? (w ? 1 : 2) : load + 1 + (w ? 0 : 1),
        finish = Math.max(start, load + 1);
      return R(
        finish,
        2 + o * 3 + w * 2,
        [
          tx('out-of-order-core.dekodirane'),
          tx('out-of-order-core.load_zapisva_r1_add_chaka'),
          'P0',
          '—',
          '?',
        ],
        [
          tx('out-of-order-core.versii'),
          tx('out-of-order-core.novoto_ime_za_load_e_p1_add'),
          'P1 → P2',
          '—',
          '?',
        ],
        [
          tx('out-of-order-core.izdavane'),
          tx('out-of-order-core.load_zapochva_v_takt_1_xor', {
            p0: o
              ? tx('out-of-order-core.planirovchikat_namira')
              : tx('out-of-order-core.redat_na_izdavane_zadarzha'),
            start,
          }),
          'P2',
          start,
          '?',
        ],
        [
          tx('out-of-order-core.zavarshvane'),
          tx('out-of-order-core.add_mozhe_da_polzva_p1_v', { p0: load + 1, finish }),
          'P2',
          start,
          finish,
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
      const k = c ? 6 : 2,
        start = rows[2][3];
      return obs(
        txtrow(tx('out-of-order-core.izpalnenie_taktove'), '1 … ' + (k + 2)),
        chart(
          [
            ['LOAD', [0, t > 1 ? k : 0]],
            ['ADD', [k, t > 2 ? 1 : 0, 'ocean']],
            ['XOR', [(start as number) - 1, t > 1 ? 1 : 0, 'amber']],
          ],
          k + 2,
        ),
        txtrow(
          'R1 · ' + x,
          t > 0
            ? tx('out-of-order-core.add_chete_p1_xor_pishe_p2')
            : tx('out-of-order-core.izchakva_dekodirane'),
        ),
      );
    },
  },
  {
    id: '04a',
    slug: 'branch-prediction',
    model: (a, b, c) => {
      const pat = ['TTTNTTTN', 'TNTNTNTN', 'NNNNTTTT'][a];
      let miss = 0,
        counter = b === 2 ? 1 : 0,
        r = [
          [tx('branch-prediction.start'), tx('branch-prediction.zapochvame_s_prognoza_n'), 'N', '—', 0],
        ];
      [...pat].forEach((ch, i) => {
        const pred = counter >= (b === 2 ? 2 : 1) ? 'T' : 'N',
          bad = pred !== ch;
        miss += +bad;
        counter = !b
          ? 0
          : b === 1
            ? +(ch === 'T')
            : Math.min(3, Math.max(0, counter + (ch === 'T' ? 1 : -1)));
        r.push([
          'B' + (i + 1),
          `${bad ? tx('branch-prediction.otmenyame_greshniya_pat_i') + (c ? 8 : 2) + tx('branch-prediction.takta') : tx('branch-prediction.prodalzhavame_bez_nakazanie')} ${b === 2 ? tx('branch-prediction.sled_promyanata_broyachat_e') + counter + '.' : b ? tx('branch-prediction.zapomnyame') + ch + '.' : tx('branch-prediction.statichnata_prognoza_ostava')}`,
          pred,
          ch,
          miss,
        ]);
      });
      return R(8 + miss * (c ? 8 : 2), b, ...r);
    },
    answer: [0, 2, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(tx('branch-prediction.uslovni_prehodi'), tx('branch-prediction.prognoza_rezultat')),
        strip(8, i => [
          i < t ? rows[i + 1][2] : '?',
          rows[i + 1][3],
          i < t ? (rows[i + 1][2] === rows[i + 1][3] ? 'on' : 'warn') : '',
        ]),
        legend([tx('branch-prediction.pravilno'), 'green'], [tx('branch-prediction.otmyana'), 'amber']),
        txtrow(tx('branch-prediction.greshni_prognozi'), z),
      );
    },
  },
  {
    id: '05a',
    slug: 'cache-hierarchy',
    model: (a, b, c) => {
      const pat = [
        [0, 2, 0, 2, 0, 2],
        [0, 1, 0, 2, 0, 1],
        [0, 1, 2, 3, 4, 0],
      ][a];
      let l1: (string | number)[] = ['·', '·'],
        age: number[] = [],
        l2: number[] = [],
        l3: number[] = [],
        cost = 0,
        traffic = 0,
        history: (string | number)[][][] = [],
        r = [
          [tx('cache-hierarchy.start'), tx('cache-hierarchy.prazni_keshove_tsenata_na'), '· ·', '—', 0],
        ];
      const touch = <T,>(ar: T[], n: T) => [...ar.filter(x => x !== n), n],
        lower = (n: number) => {
          if (!l3.includes(n)) {
            traffic++;
            l3.push(n);
          }
          l2 = touch(l2, n);
          if (l2.length > 4) {
            let ev = l2.shift()!,
              j = l1.indexOf(ev);
            if (j >= 0) {
              l1[j] = '·';
              age = age.filter(x => x !== ev);
            }
          }
        };
      for (let n of pat) {
        let idx = l1.includes(n) ? 0 : l2.includes(n) ? 1 : l3.includes(n) ? 2 : 3,
          src = ['L1', 'L2', 'L3', 'RAM'][idx];
        cost += [1, 4, 12, 60][idx];
        let s = `${tx('cache-hierarchy.liniya_idva_ot', { n, src })} `;
        lower(n);
        if (idx) {
          let j = b ? (l1.includes('·') ? l1.indexOf('·') : l1.indexOf(age[0])) : n % 2;
          if (l1[j] !== '·') {
            s += `${tx('cache-hierarchy.liniya_napuska_l1', { p0: l1[j] })} `;
            age = age.filter(x => x !== l1[j]);
          }
          l1[j] = n;
          age.push(n);
        } else if (b === 2) {
          age = touch(age, n);
          s += tx('cache-hierarchy.podnovyavame_reda_na');
        }
        if (c) {
          lower(n + 1);
          s += `${tx('cache-hierarchy.podgotvyame_i_v_l2', { p0: n + 1 })} `;
        }
        history.push([[...l1], [...l2], [...l3]]);
        r.push([
          'L' + n,
          s + tx('cache-hierarchy.obshto_procheteni_linii_ot') + traffic + '.',
          l1.join(' · '),
          src,
          cost,
        ]);
      }
      return Object.assign(R(cost, traffic, ...r), { history });
    },
    answer: (a, b, c) => !a && b && !c,
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      let history = (run as Run & { history: (string | number)[][][] }).history[t - 1] || [[], [], []];
      return obs(
        txtrow(
          tx('cache-hierarchy.danni_v_kesha'),
          t ? tx('cache-hierarchy.iztochnik') + y : tx('cache-hierarchy.prazni_linii'),
        ),
        ...[2, 4, 8].map((n, j) => (
          <div className="cacheview">
            <b>L{j + 1}</b>
            {strip(n, i => {
              let v = history[j][i];
              return [
                v == null || v === '·' ? '·' : v,
                '',
                v != null && v !== '·' ? (v === Number((phase as string).slice(1)) ? 'now' : 'on') : '',
              ];
            })}
          </div>
        )),
        txtrow(tx('cache-hierarchy.vreme_za_tarsene'), z + tx('cache-hierarchy.takta')),
      );
    },
  },
  {
    id: '05',
    slug: 'cache-coherence',
    model: (skip, w, stay) => {
      const invaded = !skip || w,
        readback = w && !stay;
      return R(
        1 + Number(!skip) + Number(invaded) + Number(readback),
        readback ? 2 : 1,
        ['RAM', tx('cache-coherence.nyama_keshirani_kopiya'), 'I', 'I', 0],
        [tx('cache-coherence.chete_a'), tx('cache-coherence.pri_propusk_a_poluchava'), 'E · 7', 'I', 1],
        [
          tx('cache-coherence.deystvie_b'),
          skip
            ? tx('cache-coherence.nyama_vtori_chitatel_i_a')
            : tx('cache-coherence.cheteneto_ot_b_pravi_dvete'),
          skip ? 'E · 7' : 'S · 7',
          skip ? 'I' : 'S · 7',
          skip ? 1 : 2,
        ],
        [
          tx('cache-coherence.zapis'),
          invaded
            ? tx('cache-coherence.pisheshtoto_yadro_vzema')
            : tx('cache-coherence.a_ima_e_zatova_preminava_v_m'),
          w ? 'I' : 'M · 9',
          w ? 'M · 9' : 'I',
          1,
        ],
        [
          tx('cache-coherence.proverka'),
          readback
            ? tx('cache-coherence.a_chete_otnovo_promenenata')
            : tx('cache-coherence.ne_e_neobhodimo_novo'),
          readback ? 'S · 9' : w ? 'I' : 'M · 9',
          readback ? 'S · 9' : w ? 'M · 9' : 'I',
          readback ? 2 : 1,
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
        txtrow('MESI', tx('cache-coherence.validni_kopiya') + z),
        list([
          [x, tx('cache-coherence.kesh_a'), x === 'I' ? '' : 'on'],
          [y, tx('cache-coherence.kesh_b'), y === 'I' ? '' : 'on'],
        ]),
        flow(
          [
            tx('cache-coherence.yadro_a'),
            tx('cache-coherence.obshta_shina'),
            tx('cache-coherence.yadro_b'),
          ],
          [1, 0, a ? -1 : 2, b ? 2 : 0, c ? -1 : 0][t],
        ),
        legend(
          [tx('cache-coherence.liniya_s_danni'), 'green'],
          [tx('cache-coherence.i_nevalidna'), 'steel'],
        ),
      );
    },
  },
  {
    id: '06',
    slug: 'ram-controller',
    model: (r, p, e) => {
      const wait = r && p ? 0 : 12,
        n = wait + 4 + (e === 1 ? 1 : 0);
      return R(
        wait,
        1 + p * 2,
        [
          tx('ram-controller.opresnyavane'),
          tx('ram-controller.v_nachaloto_rang_0_zapochva'),
          '—',
          '—',
          '?',
        ],
        [
          tx('ram-controller.izbor'),
          wait
            ? tx('ram-controller.vtorata_zayavka_chaka_osem')
            : tx('ram-controller.vtorata_zayavka_mozhe_da'),
          wait,
          '—',
          '?',
        ],
        [
          tx('ram-controller.chetene'),
          tx('ram-controller.modelat_otdelya_chetiri'),
          wait,
          e + tx('ram-controller.gr'),
          '?',
        ],
        [
          'ECC',
          [
            tx('ram-controller.dumata_preminava_proverkata'),
            tx('ram-controller.korigirame_edinichna_greshka'),
            tx('ram-controller.dvete_greshki_sa_otkriti_ne'),
          ][e],
          wait,
          ['OK', tx('ram-controller.popravena'), tx('ram-controller.otkaz')][e],
          n,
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
        txtrow(tx('ram-controller.rangove_interval_0_16'), tx('ram-controller.izbor_rang') + a),
        chart(
          [
            [
              tx('ram-controller.rang_0'),
              [0, 8, 'amber'],
              [8, t ? 4 : 0, 'ocean'],
              [12, t > 1 && !a ? 4 : 0],
            ],
            [tx('ram-controller.rang_1'), [b ? 0 : 12, t > 1 && a ? 4 : 0]],
          ],
          16,
        ),
        legend(
          ['Refresh', 'amber'],
          [tx('ram-controller.parva_zayavka'), 'ocean'],
          [tx('ram-controller.tselevo_chetene'), 'green'],
        ),
        txtrow('SECDED', y),
      );
    },
  },
  {
    id: '07',
    slug: 'nand-channels',
    model: (r, c, m) => {
      const copies = r ? 2 : 6,
        n = 8 + copies + 2 * m;
      return R(
        Math.ceil(n / 2 ** c),
        90 - 10 * r,
        [tx('nand-channels.host'), tx('nand-channels.ot_obshto_100_stranitsi'), 8, 1, '?'],
        [
          tx('nand-channels.pochistvane'),
          tx('nand-channels.v_tozi_primer_izbraniyat', { copies }),
          8 + copies,
          (8 + copies) / 8,
          '?',
        ],
        [
          tx('nand-channels.iznosvane'),
          m
            ? tx('nand-channels.premestvame_oshte_dve_ryadko')
            : tx('nand-channels.sega_razpredelyame_samo'),
          n,
          n / 8,
          '?',
        ],
        [
          tx('nand-channels.kanali'),
          tx('nand-channels.razpredelyame_programiraniya', { n, p0: 2 ** c }),
          n,
          n / 8,
          Math.ceil(n / 2 ** c),
        ],
      );
    },
    answer: [1, 2, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow('NAND · ' + 2 ** b + tx('nand-channels.kanala'), tx('nand-channels.zapisi') + x),
        strip(x as number, i => [
          i + 1,
          done ? 'K' + (1 + (i % 2 ** b)) : '',
          i < 8 ? 'on' : i < 8 + (a ? 2 : 6) ? 'warn' : 'now',
        ]),
        legend(
          [tx('nand-channels.host'), 'green'],
          [tx('nand-channels.pochistvane'), 'amber'],
          [tx('nand-channels.dopalnitelno_mestene'), 'steel'],
        ),
      );
    },
  },
  {
    id: '07a',
    slug: 'ssd-error-correction',
    model: (a, b, c) => {
      const n = [3, 7, 10, 14][a],
        budget = b ? 8 : 4,
        retry = +(n > budget && !!c),
        left = n - retry * 3,
        ok = left <= budget;
      const steps = [
        [
          tx('ssd-error-correction.stranitsa'),
          tx('ssd-error-correction.kontrolerat_poluchava'),
          '—',
          0,
          '—',
        ],
        [
          tx('ssd-error-correction.parvo_chetene'),
          tx('ssd-error-correction.priemame_greshni_bita_v_edna', { n, budget }),
          n,
          1,
          '—',
        ],
      ];
      if (retry)
        steps.push([
          tx('ssd-error-correction.nov_prag'),
          tx('ssd-error-correction.vtoroto_prochitane_namalyava'),
          left,
          2,
          '—',
        ]);
      return R((1 + retry) * (10 + (b ? 3 : 1)), b ? 20 : 10, ...steps, [
        tx('ssd-error-correction.dekodirane'),
        ok
          ? tx('ssd-error-correction.dekoderat_vazstanovyava')
          : tx('ssd-error-correction.tuk_priemame_che_neuspehat'),
        ok ? 0 : left,
        1 + retry,
        ok ? tx('ssd-error-correction.vazstanoveno') : tx('ssd-error-correction.greshka'),
      ]);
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
        txtrow(
          tx('ssd-error-correction.byudzhet_na_dekodera'),
          (b ? 8 : 4) + tx('ssd-error-correction.bita'),
        ),
        rail(
          tx('ssd-error-correction.greshni_bitove'),
          +x || 0,
          14,
          x,
          (x as number) > (b ? 8 : 4) ? 'amber' : 'green',
        ),
        flow(
          [
            'NAND',
            'ECC',
            y === 2 ? 'Retry' : tx('ssd-error-correction.proverka'),
            done ? z : tx('ssd-error-correction.danni'),
          ],
          done ? 3 : t,
        ),
        txtrow(tx('ssd-error-correction.prochiti_na_kodovata_duma'), y),
      );
    },
  },
  {
    id: '08',
    slug: 'gpu-compute',
    model: (a, b, c) => {
      const stride = [1, 2, 8][a],
        addr = ticks8.map(i => 4 * (b + i * stride)),
        n = new Set(addr.map(x => x >> 5)).size,
        occ = 100 / 2 ** c;
      return R(
        n * 32,
        occ,
        [tx('gpu-compute.grupa'), tx('gpu-compute.osem_nishki_iskat_po_edno_4'), '—', '—', '?'],
        [
          tx('gpu-compute.registri'),
          tx('gpu-compute.ima_256_registara_i_maksimum', { p0: 32 * 2 ** c }),
          '—',
          occ + '%',
          '?',
        ],
        [
          tx('gpu-compute.adresi'),
          tx('gpu-compute.adresite_v_baytove_sa_vseki', { p0: addr.join(', ') }),
          addr[0] + '…' + addr.at(-1),
          occ + '%',
          '?',
        ],
        [
          tx('gpu-compute.prenos'),
          tx('gpu-compute.nuzhni_sa_b_prenos_poleznata', { p0: n * 32, p1: fmt(100 / n, 1) }),
          8,
          occ + '%',
          n,
        ],
      );
    },
    answer: (a, b, c) => !a && !b && c === 1,
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(tx('gpu-compute.adres_v_baytove_8_nishki'), tx('gpu-compute.zaetost') + y),
        strip(8, i => {
          let v = 4 * (b + i * [1, 2, 8][a]);
          return [
            t > 1 ? v : 'T' + i,
            t > 1 ? 'S' + (v >> 5) : tx('gpu-compute.nishka'),
            t > 1 ? ((v >> 5) % 2 ? 'warn' : 'on') : '',
          ];
        }),
        txtrow(
          tx('gpu-compute.edin_segment_32_b'),
          done ? z + tx('gpu-compute.segmenta') : tx('gpu-compute.s_adres_32'),
        ),
      );
    },
  },
  {
    id: '08a',
    slug: 'gpu-divergence',
    model: (a, b, c) => {
      const seq = b ? 'A'.repeat(a ? 12 : 8) + 'B'.repeat(a ? 4 : 8) : (a ? 'AAAB' : 'ABAB').repeat(4);
      let cost = b ? (c ? 10 : 2) : 0,
        n = 0,
        r = [
          [
            tx('gpu-divergence.podredi'),
            b
              ? tx('gpu-divergence.grupirame_po_klon', { cost })
              : tx('gpu-divergence.zapazvame_vhodniya_red_na'),
            '—',
            '—',
            cost,
          ],
        ],
        masks = [''];
      for (let g of [0, 1])
        for (let q of 'AB') {
          let mask = [...seq.slice(g * 8, g * 8 + 8)].map(v => +(v === q));
          if (!mask.includes(1)) continue;
          cost += 4;
          n++;
          masks.push(mask.join(''));
          r.push([
            'G' + g + q,
            tx('gpu-divergence.izpalnyavame_chetiri', { q, p0: mask.join('') }),
            g,
            mask.reduce((x, y) => x + y),
            cost,
          ]);
        }
      return Object.assign(R(cost, (100 * 16) / (n * 8), ...r), { seq, masks });
    },
    answer: [0, 1, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const { seq, masks } = run as Run & { seq: string; masks: string[] };
      return obs(
        txtrow(
          tx('gpu-divergence.16_nishki_g0_i_g1'),
          t ? tx('gpu-divergence.maska') + masks[t] : tx('gpu-divergence.izbor_na_klon'),
        ),
        ...[0, 1].map(g =>
          strip(8, i => [
            seq[8 * g + i],
            i,
            t && g === x ? (masks[t][i] === '1' ? 'on now' : 'warn') : '',
          ]),
        ),
        legend([tx('gpu-divergence.aktivna_nishka'), 'green'], [tx('gpu-divergence.izchakva'), 'amber']),
      );
    },
  },
] satisfies SimLessonDef[];
