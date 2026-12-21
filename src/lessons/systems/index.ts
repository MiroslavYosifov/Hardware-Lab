// Lessons of module "systems". Text lives in src/content/<lang>/systems.json.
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
const tx = kit.scoped('systems');

export default [
  {
    id: '18',
    slug: 'virtual-memory',
    model: (a, b, c, d) => {
      let ram: number[] = [],
        age: number[] = [],
        tlb: number[] = [],
        miss = 0,
        pf = 0,
        rows = [[tx('virtual-memory.nachalo'), tx('virtual-memory.ram_i_tlb_sa_prazni_tuk'), '∅', 0, 0]];
      for (const p of [
        [0, 1, 0, 2, 0, 1],
        [0, 1, 2, 0, 1, 2],
        [0, 0, 1, 1, 0, 0],
      ][a]) {
        let i = ram.indexOf(p),
          hit = tlb.includes(p),
          s = `VA ${4096 * p + 12}. `;
        if (!hit) miss++;
        s += hit
          ? tx('virtual-memory.tlb_dava_ramkata')
          : i >= 0
            ? tx('virtual-memory.tlb_propuska_no_tablitsata')
            : tx('virtual-memory.tlb_propuska_stranitsata');
        if (i < 0) {
          pf++;
          if (ram.length < b + 2) i = ram.length;
          else {
            let ev = age.shift()!;
            i = ram.indexOf(ev);
            s += `${tx('virtual-memory.izvazhdame_i_anulirame', { ev })} `;
            tlb = tlb.filter(x => x !== ev);
          }
          ram[i] = p;
          age.push(p);
        }
        if (d) age = [...age.filter(x => x !== p), p];
        tlb = [...tlb.filter(x => x !== p), p].slice(-c - 1);
        rows.push([
          'P' + p,
          s + tx('virtual-memory.fizicheski_adres_tlb_ot_star', { p0: 4096 * i + 12, tlb }),
          ram.join(' · '),
          miss,
          pf,
        ]);
      }
      return R(6 + miss * 4 + pf * 80, 4 * (2 + b), ...rows);
    },
    answer: (a, b, c, d) => !a && !b && c > 0 && d,
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      const seq = [
          [0, 1, 0, 2, 0, 1],
          [0, 1, 2, 0, 1, 2],
          [0, 0, 1, 1, 0, 0],
        ][a],
        inRam = String(x).split(' · '),
        cache = [];
      for (let i = 1; i <= t; i++) {
        const p = seq[i - 1],
          loc = String(rows[i][2]).split(' · ');
        for (let j = cache.length - 1; j >= 0; j--)
          if (!loc.includes('' + cache[j]) || cache[j] === p) cache.splice(j, 1);
        cache.push(p);
        if (cache.length > c + 1) cache.shift();
      }
      return obs(
        txtrow(
          tx('virtual-memory.virtualni_stranitsi'),
          t ? 'VA = ' + (4096 * seq[t - 1] + 12) : tx('virtual-memory.otmestvane_12_b'),
        ),
        strip(6, i => [
          'P' + seq[i],
          i < t
            ? rows[i + 1][4] !== rows[i][4]
              ? 'fault'
              : rows[i + 1][3] !== rows[i][3]
                ? 'RAM'
                : 'hit'
            : '',
          i + 1 === t ? 'now' : i < t ? 'on' : '',
        ]),
        txtrow(
          'MMU · TLB',
          cache.length
            ? cache.map(k => 'P' + k + '→F' + inRam.indexOf('' + k)).join('  ·  ')
            : tx('virtual-memory.prazen'),
        ),
        list(
          Array.from({ length: 2 + b }, (_, i) => [
            t && inRam[i] != null ? 'P' + inRam[i] : '—',
            tx('virtual-memory.ramka') + i,
            t && +inRam[i] === seq[t - 1] ? 'on' : '',
          ]),
        ),
      );
    },
  },
  {
    id: '15',
    slug: 'processes-threads',
    model: (a, b) => {
      const v = b ? 5 : 3,
        p = a ? 'F2' : 'F8',
        u = a ? 9 : v;
      return R(
        a ? 4 : 8,
        a === 1 ? 1 : 2,
        [
          tx('processes-threads.adres'),
          tx('processes-threads.a_i_b_zapochvat_s_ednakvo'),
          '—',
          '—',
          '—',
        ],
        [
          tx('processes-threads.karta'),
          a === 1
            ? tx('processes-threads.nishkite_izpolzvat_sashtata')
            : a
              ? tx('processes-threads.dvete_otdelni_karti_vodyat')
              : tx('processes-threads.vseki_protses_polzva'),
          'F2 · ' + v,
          p + ' · ' + v,
          '—',
        ],
        [
          tx('processes-threads.zapis'),
          tx('processes-threads.a_promenya_samo_ramka_f2_i'),
          'F2 · 9',
          p + ' · ' + u,
          '—',
        ],
        [
          tx('processes-threads.chetene'),
          a
            ? tx('processes-threads.b_stiga_do_promenenata_ramka')
            : tx('processes-threads.b_stiga_do_nepromenenata_f8'),
          'F2 · 9',
          p + ' · ' + u,
          u,
        ],
      );
    },
    answer: [2, -1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(
          tx('processes-threads.virtualen_adres_0x1000'),
          a === 1 ? tx('processes-threads.obshta_karta') : tx('processes-threads.dve_karti'),
        ),
        list([
          [x, tx('processes-threads.a_fizicheska_ramka'), t ? 'on' : ''],
          [y, tx('processes-threads.b_fizicheska_ramka'), t ? (a ? 'on' : 'warn') : ''],
        ]),
        flow(
          [tx('processes-threads.a_pishe'), a ? 'F2' : 'F2 / F8', tx('processes-threads.b_chete')],
          [0, 1, 0, 2][t],
        ),
      );
    },
  },
  {
    id: '16',
    slug: 'scheduling',
    model: (a, b) => {
      let left = [6, 2],
        t = 0,
        sw = 0,
        f: string | number = '—',
        who = a === 3 ? 1 : 0,
        old = who,
        rows = [[tx('scheduling.opashka'), tx('scheduling.dvete_zadachi_chakat_edno'), 6, 2, f]];
      while (left[0] + left[1]) {
        const name = 'AB'[who],
          n = Math.min(left[who], a === 1 || a === 2 ? a : 6),
          ch = old !== who ? b : 0;
        if (old !== who) sw++;
        t += ch + n;
        left[who] -= n;
        if (who && !left[1]) f = t;
        rows.push([
          name + ' · ' + t,
          tx('scheduling.raboti_edinitsi_do_t', {
            p0: ch ? tx('scheduling.smyanata_otnema_1') : '',
            name,
            n,
            t,
            p1: left[who]
              ? left[1 - who]
                ? tx('scheduling.kvantat_izteche_i_drugata')
                : tx('scheduling.nyama_drug_kandidat_zatova')
              : tx('scheduling.zadachata_priklyuchva'),
          }),
          ...left,
          f,
        ]);
        old = who;
        if (left[1 - who]) who = 1 - who;
      }
      return R(t, sw, ...rows);
    },
    answer: [2, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      let tr: [string, ...(string | number)[][]][] = [['A'], ['B'], [tx('scheduling.smyana')]],
        at = 0;
      for (let i = 1; i <= t; i++) {
        const j = (rows[i][0] as string)[0] === 'A' ? 0 : 1,
          span = (rows[i - 1][j + 2] as number) - (rows[i][j + 2] as number),
          u = parseInt((rows[i][0] as string).slice(4));
        if (u > at + span) tr[2].push([at, u - at - span, 'amber']);
        tr[j].push([u - span, span, j ? 'ocean' : 'green']);
        at = u;
      }
      return obs(
        txtrow(tx('scheduling.razpredelenie_po_taktove'), 't = ' + at),
        chart(tr, Math.max(8, run.cost[0])),
        txtrow(tx('scheduling.ostava_rabota'), 'A · ' + x + '   /   B · ' + y),
      );
    },
  },
  {
    id: '17',
    slug: 'context-switch',
    model: (a, b, c) => {
      const cost = 4 + a * 3,
        n = c ? 200 : 20,
        t = 2 * cost + b * 12;
      return R(
        t,
        (100 * t) / (2 * n + t),
        ['A', tx('context-switch.a_e_gotova_za_sledvashtata'), 12, 7, 0],
        [tx('context-switch.zapazi'), tx('context-switch.zapisvame_pc_12_sp_800_i_r0'), 12, 7, 2],
        [
          tx('context-switch.zaredi_b'),
          a
            ? tx('context-switch.zarezhdame_konteksta_na_b_i')
            : tx('context-switch.nishkite_polzvat_edna_karta'),
          40,
          3,
          cost,
        ],
        [tx('context-switch.izpalni_b'), tx('context-switch.za_polezni_takta_b', { n }), 41, 4, cost],
        [
          tx('context-switch.varni_a'),
          b
            ? tx('context-switch.a_prodalzhava_sas_7_no')
            : tx('context-switch.vazstanoveniyat_r0_na_a_e_7'),
          12,
          7,
          t,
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
        txtrow(
          tx('context-switch.sastoyanie_na_yadroto'),
          t === 2 || t === 3 ? tx('context-switch.nishka_b') : tx('context-switch.nishka_a'),
        ),
        list([
          [x, 'PC', 'on'],
          [t === 2 || t === 3 ? 400 : 800, 'SP'],
          [y, 'R0', 'now'],
        ]),
        flow(['A · 12', tx('context-switch.kontekst'), 'B · 40'], [0, 1, 2, 2, 0][t]),
        rail(
          tx('context-switch.sluzhebno_vreme'),
          z as number,
          26,
          z + tx('context-switch.takta'),
          'amber',
        ),
      );
    },
  },
  {
    id: '19',
    slug: 'stack-heap',
    model: (a, b) => {
      const n = [6, 4, 9][a],
        ok = n <= (b ? 8 : 4);
      return R(
        b ? 4 : 0,
        ok ? (b ? 8 - n : 4) : b ? 8 : 4,
        ['f()', tx('stack-heap.a_b_i_c_zaemat_po_4_bloka'), 'f', 0, '—'],
        ['g()', tx('stack-heap.g_osvobozhdava_a_i_c_b'), 'f → g', 4, '—'],
        [
          tx('stack-heap.vrashtane'),
          b ? tx('stack-heap.premestvame_b_i_obnovyavame') : tx('stack-heap.ramkata_na_g_izchezva'),
          'f',
          b ? 8 : 4,
          '—',
        ],
        [
          tx('stack-heap.zayavka'),
          ok
            ? tx('stack-heap.zadelyame_sasedni_bloka_v', { n })
            : n > 8
              ? tx('stack-heap.obshtiyat_kapatsitet_ne')
              : tx('stack-heap.svobodni_sa_8_no_nito_edin'),
          'f',
          ok ? (b ? 8 - n : 4) : b ? 8 : 4,
          ok ? tx('stack-heap.uspeshno') : tx('stack-heap.otkaz'),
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
      const n = [6, 4, 9][a],
        compact = t >= 2 && b,
        put = done && z === tx('stack-heap.uspeshno');
      return obs(
        txtrow(tx('stack-heap.kupchina_12_bloka'), tx('stack-heap.stek') + x),
        strip(12, i => {
          let v =
            i >= 4 * Number(!compact) && i < 4 * (1 + Number(!compact))
              ? 'B'
              : !t
                ? i < 4
                  ? 'A'
                  : 'C'
                : put && i >= 4 * Number(compact) && i < 4 * Number(compact) + n
                  ? 'N'
                  : '·';
          return [v, i, v === '·' ? '' : v === 'N' ? 'on' : 'warn'];
        }),
        legend(
          [tx('stack-heap.zaeti'), 'amber'],
          [tx('stack-heap.nova_zayavka'), 'green'],
          [tx('stack-heap.svobodni'), 'steel'],
        ),
      );
    },
  },
  {
    id: '20',
    slug: 'memory-management',
    model: (a, b, c) => {
      const n = +!b + c,
        keep = c || (!a && !b);
      return R(
        a ? 2 + (c ? 2 : 0) : 1 + (keep ? 0 : 1),
        keep ? 2 : 0,
        [
          tx('memory-management.sazday'),
          tx('memory-management.lokalna_promenliva_i_kesh') +
            (b ? '' : tx('memory-management.b_sashto_sochi_kam_a')),
          3 - b,
          1,
          2,
        ],
        [
          tx('memory-management.izlez'),
          tx('memory-management.lokalnata_prepratka_otpada') +
            (c
              ? tx('memory-management.keshat_ostava_koren')
              : tx('memory-management.premahvame_i_zapisa_v_kesha')),
          n,
          1,
          2,
        ],
        [
          tx('memory-management.obhod'),
          a
            ? c
              ? tx('memory-management.markirame_a_ot_kesha_i_b_ot')
              : tx('memory-management.nyama_koren_koyto_da_vodi_do')
            : n
              ? tx('memory-management.broyachat_na_a_ne_e_nula')
              : tx('memory-management.a_dostiga_nula_iztrivaneto'),
          n,
          1,
          2,
        ],
        [
          tx('memory-management.osvobodi'),
          keep
            ? c
              ? tx('memory-management.keshat_darzhi_grafa')
              : tx('memory-management.prostoto_broene_ne_otkriva')
            : tx('memory-management.i_dvata_obekta_sa_osvobodeni'),
          keep ? n : 0,
          keep ? 1 : 0,
          keep ? 2 : 0,
        ],
      );
    },
    answer: [1, 0, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(
          tx('memory-management.graf_ot_obekti'),
          a ? tx('memory-management.prosledyavane') : tx('memory-management.broyachi'),
        ),
        flow(
          [
            t ? (c ? tx('memory-management.kesh') : '∅') : tx('memory-management.kesh_lokalna'),
            'A',
            b ? 'B' : 'B ↺ A',
          ],
          [0, 0, 1, 2][t],
        ),
        list([
          [x, tx('memory-management.vhodove_kam_a'), x ? 'on' : ''],
          [y, tx('memory-management.vhodove_kam_b'), y ? 'on' : ''],
          [z, tx('memory-management.zhivi_obekti'), z ? 'warn' : ''],
        ]),
      );
    },
  },
  {
    id: '21',
    slug: 'file-system',
    model: (a, b) => {
      const r = [
        [
          tx('file-system.nameri'),
          b ? tx('file-system.stranitsata_veche_e_v_ram') : tx('file-system.imeto_vodi_kam_inode_7'),
          'v1',
          10,
          '—',
        ],
        ['write', tx('file-system.programata_vizhda_v2_v_kesha'), 'v2', 10, '—'],
      ];
      if (a > 0)
        r.push([
          tx('file-system.blok_11'),
          tx('file-system.zapisvame_v2_trayno_v_noviya'),
          'v2',
          10,
          '—',
        ]);
      if (a > 1) r.push(['Commit', tx('file-system.promyanata_10_11_e_trayno'), 'v2', 10, '—']);
      if (a > 2)
        r.push([
          tx('file-system.prilozhi'),
          tx('file-system.promenyame_i_osnovniya_inode'),
          'v2',
          11,
          '—',
        ]);
      return R(1 - b + a, a > 1 ? 1 : 0, ...r, [
        tx('file-system.restart'),
        a === 2
          ? tx('file-system.vazstanovyavaneto_preigrava')
          : a === 3
            ? tx('file-system.osnovniyat_inode_veche_e')
            : tx('file-system.nyama_potvardena_promyana'),
        '∅',
        a > 1 ? 11 : 10,
        a > 1 ? 'v2' : 'v1',
      ]);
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
        flow(
          ['logo', 'inode 7', tx('file-system.blok') + y, y === 10 ? 'v1' : 'v2'],
          [0, 1, 2, 3][Math.min(t, 3)],
        ),
        list([
          [x, 'RAM', x === '∅' ? '' : 'on'],
          [t >= 2 && a ? 'v2' : '—', tx('file-system.blok_11'), t >= 2 && a ? 'on' : ''],
          [t >= 3 && a >= 2 ? '✓' : '—', 'Commit', t >= 3 && a >= 2 ? 'on' : 'warn'],
        ]),
      );
    },
  },
  {
    id: '22',
    slug: 'system-calls',
    model: (a, b) => {
      let size = 1024 << a,
        n = b ? 1 : 4096 / size,
        r = [[tx('system-calls.podgotvi'), tx('system-calls.sazdavame_bufer_i_zadavame'), 'User', 0, 0]];
      for (let i = 0; i < n; i++)
        r.push(
          [
            tx('system-calls.vhod') + (i + 1),
            tx('system-calls.sistemnoto_izvikvane_smenya'),
            'Kernel',
            2 * i + 1,
            i * size,
          ],
          [
            tx('system-calls.proverka'),
            b
              ? tx('system-calls.nevaliden_deskriptor')
              : tx('system-calls.proveryavame_prava_i', { size }),
            'Kernel',
            2 * i + 1,
            i * size,
          ],
          [
            tx('system-calls.izhod'),
            b
              ? tx('system-calls.programata_vizhda_greshka_i')
              : tx('system-calls.vrashtame_broya_procheteni'),
            'User',
            2 * i + 2,
            b ? 0 : (i + 1) * size,
          ],
        );
      return R(2 * n, size / 1024, ...r);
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
        flow(['User', 'Kernel', 'User'], !t ? 0 : x === 'Kernel' ? 1 : 2),
        txtrow(tx('system-calls.prehodi') + y, tx('system-calls.bufer') + (1 << a) + ' KiB'),
        rail(tx('system-calls.obshto_procheteno'), z as number, 4096, z + ' B'),
      );
    },
  },
  {
    id: '23',
    slug: 'synchronization',
    model: (a, b) => {
      const r = [
        [
          tx('synchronization.start'),
          tx('synchronization.izpalnitelite_spodelyat_edin'),
          tx('synchronization.gotova'),
          tx('synchronization.gotova'),
          0,
        ],
      ];
      if (a === 4 && !b)
        return R(
          2,
          2,
          ...r,
          [
            tx('synchronization.vzemi'),
            tx('synchronization.vzemat_razlichni'),
            tx('synchronization.darzhi_x'),
            tx('synchronization.darzhi_y'),
            0,
          ],
          [
            tx('synchronization.tsikal'),
            tx('synchronization.vsyaka_iska_resursa_na'),
            tx('synchronization.chaka_y'),
            tx('synchronization.chaka_x'),
            tx('synchronization.blokiran'),
          ],
        );
      if (a === 3)
        return R(
          2,
          0,
          ...r,
          [
            'A + 1',
            tx('synchronization.a_atomarno_zamenya_0_s_1'),
            tx('synchronization.gotovo'),
            tx('synchronization.gotova'),
            1,
          ],
          [
            'B + 1',
            tx('synchronization.b_atomarno_uvelichava'),
            tx('synchronization.gotovo'),
            tx('synchronization.gotovo'),
            2,
          ],
        );
      const ok = b || a === 1;
      return R(
        4 + (a === 4 ? 8 : a ? 4 : 0),
        a === 1 && !b ? 1 : 0,
        ...r,
        [
          tx('synchronization.a_chete'),
          a === 1
            ? tx('synchronization.a_vzema_klyucha_b_tryabva_da')
            : tx('synchronization.a_chete_0_i_izchislyava'),
          1,
          a === 1 ? tx('synchronization.chaka') : tx('synchronization.gotova'),
          0,
        ],
        ...(ok
          ? [
              [
                tx('synchronization.a_pishe'),
                tx('synchronization.zapisat_stava_vidim_predi_b'),
                tx('synchronization.gotovo'),
                tx('synchronization.gotova'),
                1,
              ],
              [
                tx('synchronization.b_chete'),
                tx('synchronization.vizhda_1_i_podgotvya_2'),
                tx('synchronization.gotovo'),
                2,
                1,
              ],
            ]
          : [
              [tx('synchronization.b_chete'), tx('synchronization.i_dvamata_sa_vatre_b_chete'), 1, 1, 0],
              [
                tx('synchronization.a_pishe'),
                tx('synchronization.a_zapisva_svoya_rezultat_b'),
                tx('synchronization.gotovo'),
                1,
                1,
              ],
            ]),
        [
          tx('synchronization.b_pishe'),
          ok
            ? tx('synchronization.zapazeni_sa_dvete')
            : tx('synchronization.b_prezapisva_1_sas_sashtata'),
          tx('synchronization.gotovo'),
          tx('synchronization.gotovo'),
          ok ? 2 : 1,
        ],
      );
    },
    answer: [3, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        txtrow(tx('synchronization.paralelno_izpalnenie'), l.inputs[0][a + 1]),
        list([
          [
            x,
            'A',
            x === tx('synchronization.chaka') || String(x).startsWith(tx('synchronization.chaka'))
              ? 'warn'
              : 'on',
          ],
          [z, tx('synchronization.obshta_pamet'), 'now'],
          [y, 'B', String(y).startsWith(tx('synchronization.chaka')) ? 'warn' : 'on'],
        ]),
        txtrow(
          tx('synchronization.dostap'),
          a === 4
            ? 'A → X + Y / B → Y + X'
            : a === 1
              ? tx('synchronization.1_klyuch')
              : a === 2
                ? tx('synchronization.2_razresheniya')
                : a === 3
                  ? tx('synchronization.nedelimo_deystvie')
                  : tx('synchronization.svoboden'),
        ),
      );
    },
  },
  {
    id: '24',
    slug: 'memory-model',
    model: (a, b) => {
      const ok = a || b;
      return R(
        2 + a,
        ok ? 1 : 0,
        [tx('memory-model.nachalo'), tx('memory-model.i_dvete_yadra_zapochvat_s'), 0, 0, '—'],
        [tx('memory-model.proizvoditel'), tx('memory-model.programniyat_red_e_data'), 0, 0, '—'],
        [
          tx('memory-model.publikuvay'),
          b
            ? tx('memory-model.dannite_stigat_parvi')
            : a
              ? tx('memory-model.v_tazi_ilyustratsiya')
              : tx('memory-model.pri_relaxed_izbirame'),
          ok ? 0 : 1,
          ok ? 42 : 0,
          '—',
        ],
        [
          tx('memory-model.procheti'),
          a
            ? tx('memory-model.acquire_vizhda')
            : ok
              ? tx('memory-model.v_tozi_opit_dannite_sa')
              : tx('memory-model.flagat_e_1_no_vse_oshte_e'),
          1,
          ok ? 42 : 0,
          ok ? 42 : 0,
        ],
        [
          tx('memory-model.posleden_zapis'),
          tx('memory-model.i_dvete_stoynosti_veche_sa'),
          1,
          42,
          ok ? 42 : 0,
        ],
      );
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
        txtrow(tx('memory-model.proizvoditel'), t ? 'data = 42 → ready = 1' : 'data = 0 → ready = 0'),
        flow(
          [
            tx('memory-model.yadro_a'),
            a ? 'Release' : 'Relaxed',
            a ? 'Acquire' : 'Relaxed',
            tx('memory-model.yadro_b'),
          ],
          Math.max(0, t - 1),
        ),
        txtrow(tx('memory-model.potrebitel'), phase),
        states(),
      );
    },
  },
] satisfies SimLessonDef[];
