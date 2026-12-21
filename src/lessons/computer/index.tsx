// Lessons of module "computer". Text lives in src/content/<lang>/computer.json.
import { kit } from '../../engines/sim/kit';
import type { SimLessonDef } from '../types';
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
const tx = kit.scoped('computer');

export default [
  {
    id: 'P1',
    slug: 'two-transistors',
    model: (a, b) =>
      R(
        a + b,
        2 - a - b,
        [tx('two-transistors.kontakti'), tx('two-transistors.oshte_ne_sme_podali_vhod'), '—', '—', '—'],
        [
          tx('two-transistors.nisak_vhod'),
          a
            ? tx('two-transistors.pmos_provezhda_svarzvame')
            : tx('two-transistors.bez_gorniya_klyuch_nikoy_ne'),
          0,
          a ? 'pMOS' : tx('two-transistors.nyama'),
          a ? '1, …' : 'Z, …',
        ],
        [
          tx('two-transistors.visok_vhod'),
          b
            ? tx('two-transistors.nmos_provezhda_kam_masa')
            : tx('two-transistors.pri_vhod_1_nyama_pat_kam'),
          1,
          b ? 'nMOS' : tx('two-transistors.nyama'),
          (a ? '1' : 'Z') + ', ' + (b ? '0' : 'Z'),
        ],
      ),
    answer: [1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return (
        <div className="scopes">
          <div>{inverter(0, t, 0, 0, a, b, true)}</div>
          {obs(
            txtrow(tx('two-transistors.test_na_invertor'), tx('two-transistors.vhod_izhod')),
            list([
              [0, t ? (a ? '1' : 'Z') : '?', t === 1 ? 'now' : ''],
              [1, t === 2 ? (b ? '0' : 'Z') : '?', t === 2 ? 'now' : ''],
            ]),
            txtrow(tx('two-transistors.logicheski_niva'), z),
          )}
        </div>
      );
    },
  },

  {
    id: 'P2',
    slug: 'logic-gate',
    model: (a, b) => {
      const tests = b ? [0, 1, 2, 3] : [0, 3];
      let s = '';
      return R(
        a ? 6 : 4,
        tests.length,
        [tx('logic-gate.podgotovka'), tx('logic-gate.dvata_vhoda_sa_nezavisimi'), '—', '—', '—'],
        ...tests.map(x => {
          const n = +(x !== 3);
          s += a ? 1 - n : n;
          return [
            bits(x, 2),
            tx('logic-gate.nand_dava', {
              n,
              p0: a
                ? tx('logic-gate.invertorat_obrashta_nivoto')
                : tx('logic-gate.izvezhdame_go_direktno'),
            }),
            bits(x, 2),
            n,
            s,
          ];
        }),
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
        flow(['A, B', 'NAND', a ? 'NOT' : tx('logic-gate.baypas'), 'Y'], done ? 3 : t ? 2 : 0),
        strip(rows.length - 1, i => [
          t > i ? String(z)[i] : '?',
          rows[i + 1][0],
          t === i + 1 ? 'now' : t > i ? 'on' : '',
        ]),
        txtrow(
          tx('logic-gate.tablitsa') + (b ? tx('logic-gate.4_reda') : tx('logic-gate.2_reda')),
          tx('logic-gate.vhodove_izhod'),
        ),
      );
    },
  },

  {
    id: 'P3',
    slug: 'full-adder',
    model: (a, b, c) => {
      const u = a & 1,
        v = a >> 1,
        s = u ^ (b * c),
        q = v | (u & b & c);
      return R(
        c ? 5 : 2,
        c ? 3 : 1,
        [tx('full-adder.bitove'), tx('full-adder.sabirame_dvata_osnovni_bita'), '—', '—', '—'],
        [tx('full-adder.xor_i_and'), tx('full-adder.parva_suma_i_prenos', { u, v }), u, v, '—'],
        [
          tx('full-adder.vtori_etap'),
          c
            ? tx('full-adder.dobavyame_cin_vtoriyat', { b, p0: u & b })
            : tx('full-adder.patyat_ot_cin_e_izklyuchen'),
          s,
          v,
          '—',
        ],
        ['OR', tx('full-adder.obedinyavame_prenosite'), s, q, '' + q + s],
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
        flow(['A + B', 'HA 1', c ? 'HA 2' : tx('full-adder.baypas'), 'OR'], t),
        txtrow(tx('full-adder.vhoden_prenos'), b),
        states(),
      );
    },
  },

  {
    id: 'P4',
    slug: 'eight-bits',
    model: (a, b, c) => {
      const x = [15, 31, 255][a],
        y = b ? 254 : 1;
      let u = b,
        v = 0,
        r = [
          [
            tx('eight-bits.vhodove'),
            tx('eight-bits.a_vtoriyat_vhod_e_i_cin', { p0: bits(x), p1: bits(y), u }),
            '—',
            0,
            '—',
          ],
        ];
      for (let i = 0; i < 8; i++) {
        const gap = i === 4 && !c;
        if (gap) u = 0;
        let left = (x >> i) & 1,
          right = (y >> i) & 1,
          carry = u,
          d = left ^ right,
          z = d ^ u;
        u = (left & right) | (d & u);
        v |= z << i;
        r.push([
          'b' + i,
          tx('eight-bits.bit_i_prenos', {
            p0: gap ? tx('eight-bits.vrazkata_e_prekasnata_cin') : '',
            left,
            right,
            carry,
            z,
            u,
          }),
          i,
          u,
          v,
        ]);
      }
      return R(c ? 8 : 4, 7 + c, ...r);
    },
    answer: [0, 0, 1],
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
          tx('eight-bits.ot_bit_0_kam_bit_7'),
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
          simple
            ? tx('eight-bits.vrazka_c4')
            : sub
              ? tx('eight-bits.nachalen_cin_1')
              : tx('eight-bits.nachalen_cin_0'),
          simple ? (c ? tx('eight-bits.ima') : tx('eight-bits.nyama')) : 'C / V · ' + y,
        ),
      );
    },
  },

  {
    id: 'P5',
    slug: 'register-file',
    model: (a, b, c) => {
      const k = a + 1,
        v = c ? 30 : 16,
        e = bits(1 << k, 4);
      return R(
        b * 8,
        b ? 1 : 0,
        [tx('register-file.nuliray'), tx('register-file.r0_r3_sadarzhat_nuli'), '0000', 0, 0],
        [
          tx('register-file.izberi'),
          tx('register-file.adres_aktivira_r_redat_na', { p0: bits(k, 2), k }),
          e,
          v,
          0,
        ],
        [
          tx('register-file.razreshi'),
          b
            ? tx('register-file.propuskame_izbranata_liniya')
            : tx('register-file.we_0_izklyuchva_vsichki'),
          b ? e : '0000',
          v,
          0,
        ],
        [
          tx('register-file.front'),
          b
            ? tx('register-file.samo_r_priema', { k, v })
            : tx('register-file.vsichki_registri_zadarzhat'),
          b ? e : '0000',
          v,
          k === 3 && b ? v : 0,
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
        txtrow(tx('register-file.adres') + bits(1 + a, 2), 'WE = ' + b),
        list(
          Array.from({ length: 4 }, (_, i) => [
            i === a + 1 && b && done ? y : 0,
            'R' + i,
            t && i === a + 1 ? (b ? 'on' : 'warn') : '',
          ]),
        ),
        bitsGrid([
          ['D', bits(y as number)],
          ['R3', bits(z as number)],
        ]),
      );
    },
  },

  {
    id: 'P6',
    slug: 'ram-256x8',
    model: (a, b, c) => {
      const k = [15, 254, 255][a],
        v = b * 30,
        z = c && k === 255 ? v : 0;
      return R(
        c + 1,
        8 * c,
        [tx('ram-256x8.nachalo'), tx('ram-256x8.vsichki_kletki_sadarzhat_0'), '—', '—', 0],
        [tx('ram-256x8.shini'), tx('ram-256x8.dvoichniyat_adres_izbira', { p0: bits(k), k }), k, v, 0],
        [
          tx('ram-256x8.zapis'),
          c ? tx('ram-256x8.pri_fronta_ram_priema', { k, v }) : tx('ram-256x8.we_e_0_i_vhodat_ne_se'),
          k,
          v,
          z,
        ],
        [tx('ram-256x8.chetene'), tx('ram-256x8.svarzvame_adres_255_i_chetem'), 255, z, z],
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
      const k = [15, 254, 255][a];
      return obs(
        txtrow(tx('ram-256x8.izbrani_kletki_ram'), 'WE = ' + c),
        list(
          [15, 254, 255].map(i => [
            t >= 2 && c && i === k ? b * 30 : 0,
            hex(i),
            i === x ? 'now on' : '',
          ]),
        ),
        bitsGrid([
          ['Adr', t ? bits(x as number) : '········'],
          ['Data', t ? bits(y as number) : '········'],
        ]),
      );
    },
  },

  {
    id: 'P7',
    slug: 'clock-generator',
    model: (a, b) => {
      const p = [8, 10, 14][a],
        t = 8 + 3 * b,
        m = p - t - 2;
      return R(
        1000 / p,
        Math.max(0, m),
        [tx('clock-generator.front_0'), tx('clock-generator.podavame_novata_stoynost_kam'), 0, '—', '—'],
        [tx('clock-generator.izhod'), tx('clock-generator.sled_2_ns_registarat_podava'), 2, '—', '—'],
        ['ALU', tx('clock-generator.kombinatsionnata_logika', { p0: t - 2, p1: p - 2 }), t, m, '—'],
        [
          tx('clock-generator.front_1'),
          m < 0
            ? tx('clock-generator.uslovieto_e_narusheno_ne')
            : tx('clock-generator.vremevoto_uslovie_e_pokrito'),
          t,
          m,
          m < 0 ? tx('clock-generator.bez_garantsiya') : tx('clock-generator.v_srok'),
        ],
      );
    },
    answer: [2, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(tx('clock-generator.taktov_interval'), '0…14 ns'),
        chart(
          [
            ['CLK', [0, [8, 10, 14][a], 'ocean']],
            ['Q', [0, t ? 2 : 0]],
            ['ALU', [2, t >= 2 ? 6 + b * 3 : 0]],
            ['Setup', [[8, 10, 14][a] - 2, 2, 'amber']],
          ],
          14,
        ),
        txtrow(tx('clock-generator.zapas'), y + ' ns'),
      );
    },
  },

  {
    id: 'P8',
    slug: 'program-counter',
    model: (a, b, c) => {
      const p = c ? 5 : 3,
        j = a && b;
      return R(
        3,
        j ? 2 : 1,
        [tx('program-counter.nachalo'), tx('program-counter.pc_sadarzha_adres_izmeren_v'), '—', b, p],
        [
          tx('program-counter.izvlichane'),
          tx('program-counter.chetem_programnata_pamet_i'),
          p,
          b,
          p + 1,
        ],
        [
          tx('program-counter.dekodirane'),
          a
            ? tx('program-counter.jz_proveryava_flaga_ot')
            : tx('program-counter.tazi_komanda_ne_promenya'),
          p,
          b,
          p + 1,
        ],
        [
          tx('program-counter.izpalnenie'),
          j
            ? tx('program-counter.z_e_1_zatova_vhodat_na_pc')
            : tx('program-counter.ostava_veche_izchisleniyat'),
          p,
          b,
          j ? 7 : p + 1,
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
        txtrow(tx('program-counter.programna_pamet'), 'PC = ' + z),
        strip(8, i => [
          i,
          i === x ? 'IR' : i === z ? 'PC' : '',
          i === z ? 'now on' : i === x ? 'warn' : '',
        ]),
        txtrow(a ? 'JZ 7' : 'PC + 1', 'Z = ' + y),
      );
    },
  },

  {
    id: 'P9',
    slug: 'decoder',
    model: (a, b, c) => {
      const op = a + 1,
        id = b ? 3 : 1,
        arg = [10, 384, 255][c],
        w = (op << 12) | (id << 10) | arg,
        z = ['LOAD', 'ADD', 'STORE'][a],
        s = a === 2 ? 'RAM[' + (w & 255) + ']' : 'R' + id;
      return R(
        a === 1 ? 2 : +(a === 2),
        a === 2 ? 1 : 0,
        [
          tx('decoder.duma'),
          tx('decoder.prochitame_instruktsiyata_za'),
          '0x' + w.toString(16).toUpperCase(),
          '—',
          '—',
        ],
        [
          tx('decoder.kod'),
          tx('decoder.gornite_chetiri_bita_izbirat') + z + '.',
          bits(w >> 12, 4),
          z,
          '—',
        ],
        [
          tx('decoder.operandi'),
          a === 1
            ? tx('decoder.sabirame_r_i_r', { p0: (w >> 8) & 3, p1: (w >> 6) & 3 })
            : tx('decoder.mladshiyat_bayt_e_poleto_d', { p0: w & 255, id }),
          bits(w, 16),
          z,
          '—',
        ],
        [
          tx('decoder.kontrol'),
          a === 2
            ? tx('decoder.izvezhdame_r_i_vklyuchvame', { id })
            : tx('decoder.razreshavame_zapis_v'),
          bits(w, 16),
          z,
          s,
        ],
      );
    },
    answer: [2, 1, 2],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      let w =
        tag === 'P9'
          ? ((a + 1) << 12) | ((b ? 3 : 1) << 10) | [10, 384, 255][c]
          : (1 << 12) | ((a + 1) << 10) | [10, 20, 255][b];
      return obs(
        txtrow(tx('decoder.mashinna_duma_16_bita'), done ? hex(w, 4) : '—'),
        list([
          [t ? bits(w >> 12, 4) : '????', 'OP', 'on'],
          [t ? bits((w >> 10) & 3, 2) : '??', 'D', 'warn'],
          [t >= 2 ? bits((w >> 8) & 3, 2) : '??', 'A / 00'],
          [t >= 2 ? bits(w) : '????????', tx('decoder.mladsh_bayt'), 'on'],
        ]),
        txtrow(tx('decoder.dekodirano'), y),
      );
    },
  },

  {
    id: 'P10',
    slug: 'cpu-control',
    model: (a, b, c) => {
      const v = a ? 20 : 10,
        z = b ? 10 + v : 10 ^ v;
      return R(
        b ? 8 : 1,
        c * 8,
        ['Fetch', tx('cpu-control.v_ir_vliza_0x2d80_pc_se'), '—', '—', 0],
        ['Decode', tx('cpu-control.ochakvame_r1_i_r2'), '10 / ' + v, '—', 0],
        [
          'ALU',
          b ? tx('cpu-control.prenosite_svarzvat_vsichki') : tx('cpu-control.xor_sravnyava_vseki_chift'),
          '10 / ' + v,
          z,
          0,
        ],
        [
          tx('cpu-control.front'),
          c ? tx('cpu-control.zapisvame_izhoda_na_alu_v_r3') : tx('cpu-control.bez_regwrite_rezultatat'),
          '10 / ' + v,
          z,
          c ? z : 0,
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
        flow(['IR', 'R1 + R' + (a + 1), b ? 'ADD' : 'XOR', 'R3'], t),
        bitsGrid([
          ['R1', bits(10)],
          ['R' + (a + 1), bits(a ? 20 : 10)],
          ['ALU', t >= 2 ? bits(y as number) : '········'],
          ['R3', bits(z as number)],
        ]),
      );
    },
  },

  {
    id: 'P11',
    slug: 'assembler',
    model: (a, b, c) => {
      const n = [10, 20, 255][b],
        k = a + 1,
        v = c ? '0x' + n.toString(16).toUpperCase() : '' + n,
        s = 'LOAD R' + k + ', ' + v,
        word = (1 << 12) | (k << 10) | n;
      return R(
        s.length,
        2,
        [tx('assembler.tekst'), tx('assembler.imeto_i_chislata_sa_udobni'), '—', s, '—'],
        [
          tx('assembler.kodiray'),
          tx('assembler.load_0001_r_dobavyame_00', { k, p0: bits(k, 2) }),
          '0001',
          s,
          '—',
        ],
        [
          tx('assembler.bayt'),
          tx('assembler.zaema_osemte_mladshi_bita', { v, p0: bits(n) }),
          '0001',
          s,
          bits(word, 16),
        ],
        [
          tx('assembler.duma'),
          tx('assembler.obedinyavame_poletata'),
          '0001',
          s,
          '0x' + word.toString(16).toUpperCase(),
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
      let w =
        tag === 'P9'
          ? ((a + 1) << 12) | ((b ? 3 : 1) << 10) | [10, 384, 255][c]
          : (1 << 12) | ((a + 1) << 10) | [10, 20, 255][b];
      return obs(
        txtrow(tx('assembler.mashinna_duma_16_bita'), done ? hex(w, 4) : '—'),
        list([
          [t ? bits(w >> 12, 4) : '????', 'OP', 'on'],
          [t ? bits((w >> 10) & 3, 2) : '??', 'D', 'warn'],
          [t >= 2 ? bits((w >> 8) & 3, 2) : '??', 'A / 00'],
          [t >= 2 ? bits(w) : '????????', tx('assembler.mladsh_bayt'), 'on'],
        ]),
        txtrow(tx('assembler.dekodirano'), y),
      );
    },
  },

  // The CPU programming project: see features/simulation/Computer.tsx and engines/sim/machine.js.
  { id: 'asm', slug: 'program-the-cpu' },
] satisfies SimLessonDef[];
