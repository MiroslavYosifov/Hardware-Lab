// Lessons of module "architecture". Text lives in src/content/<lang>/architecture.json.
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
const tx = kit.scoped('architecture');

export default [
  {
    id: '09',
    slug: 'motherboard',
    model: (d, n, s) => {
      const net = 1 + 2 * n,
        disk = 2 + 2 * s,
        rem = d ? 4 : 4 - net,
        x = Math.min(rem, disk);
      return R(
        x + net,
        4 * d,
        [tx('motherboard.vhod'), tx('motherboard.i_dvata_potoka_sa_kam_ram'), 0, '—', '?'],
        [
          tx('motherboard.mrezha'),
          tx('motherboard.mrezhoviyat_kontroler_polzva', { net }),
          net,
          4 - net,
          '?',
        ],
        [
          tx('motherboard.marshrut'),
          d
            ? tx('motherboard.otdelniyat_port_za_ssd_ima')
            : tx('motherboard.ostanalata_chast_ot_vrazkata'),
          net + disk * (1 - d),
          rem,
          '?',
        ],
        [
          tx('motherboard.dostavka'),
          tx('motherboard.dostavkata_ot_ssd_e_po', { disk, rem }),
          net + disk * (1 - d),
          rem,
          x,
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
        flow(['NIC', tx('motherboard.chipset'), 'CPU', 'RAM'], t === 1 ? 1 : t === 3 ? 3 : 0),
        flow(
          a ? ['SSD', 'CPU', 'RAM'] : ['SSD', tx('motherboard.chipset'), 'CPU', 'RAM'],
          t === 2 ? 1 : done ? (a ? 2 : 3) : 0,
        ),
        rail(
          tx('motherboard.tarsene_po_vrazkata_na'),
          x as number,
          Math.max(x as number, 4),
          (x as number) + ' / 4 GB/s',
          (x as number) > 4 ? 'amber' : 'green',
        ),
      );
    },
  },

  {
    id: '10',
    slug: 'pcie-lanes',
    model: (a, b, c) => {
      const g = [8, 4, 2][a],
        x = Math.min(g, 3 + 4 * b),
        y = Math.min(a === 0 ? 0 : 4, 1 + 3 * c);
      return R(
        x,
        y,
        [tx('pcie-lanes.resurs'), tx('pcie-lanes.imame_osem_linii_v_uchebna'), 0, 0, '?'],
        ['GPU', tx('pcie-lanes.gpu_poluchava_no_iska_samo', { g, p0: 3 + 4 * b }), x, 0, '?'],
        [
          'SSD',
          a
            ? tx('pcie-lanes.ssd_izpolzva_4', {
                p0:
                  a === 2
                    ? tx('pcie-lanes.dve_linii_ostavat_za_drug')
                    : tx('pcie-lanes.vsichki_linii_sa'),
              })
            : tx('pcie-lanes.nyama_aktiven_vtori_port'),
          x,
          y,
          '?',
        ],
        [tx('pcie-lanes.sbor'), tx('pcie-lanes.nezaetata_lenta_v_edin'), x, y, x + y],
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
      const g = [8, 4, 2][a];
      return obs(
        txtrow(tx('pcie-lanes.pcie_8_linii'), tx('pcie-lanes.1_gb_s_na_liniya')),
        strip(8, i => [
          i + 1,
          i < g ? 'GPU' : i < g + 4 ? 'SSD' : '—',
          i < (x as number) ? 'on' : i >= g && i < g + (y as number) ? 'warn' : '',
        ]),
        legend(
          [tx('pcie-lanes.aktivna_gpu'), 'green'],
          [tx('pcie-lanes.aktivna_ssd'), 'amber'],
          [tx('pcie-lanes.neizpolzvana'), 'steel'],
        ),
      );
    },
  },

  {
    id: '11',
    slug: 'dma-interrupts',
    model: (d, p, g) => {
      const t = 9 + 8 * g,
        seen = p === 2 ? t + 2 : p === 1 ? Math.ceil(t / 4) * 4 : t,
        copy = d ? 0 : 6,
        cpu = (d ? 1 : 0) + copy + (p === 2 ? 1 : (0.2 * seen) / (p ? 4 : 1));
      return R(
        cpu,
        seen + copy,
        [tx('dma-interrupts.zayavka'), tx('dma-interrupts.pri_dma_nastroykata_struva_1'), 0, 0, '?'],
        [
          tx('dma-interrupts.gotovnost_2'),
          tx('dma-interrupts.v_t_s_dannite_sa', {
            t,
            p0: d ? tx('dma-interrupts.v_ram_chrez_dma') : tx('dma-interrupts.v_bufer_na_ustroystvoto'),
          }),
          0,
          0,
          '?',
        ],
        [
          tx('dma-interrupts.signal'),
          tx('dma-interrupts.cpu_zabelyazva_kraya_v_t_s', { seen }),
          0,
          seen - t,
          '?',
        ],
        [
          tx('dma-interrupts.rezultat'),
          d
            ? tx('dma-interrupts.drayverat_ima_gotov_bufer_ne')
            : tx('dma-interrupts.v_tozi_variant_protsesorat'),
          copy,
          seen - t,
          seen + copy,
        ],
      );
    },
    answer: [1, 2, 0],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        flow(
          [tx('dma-interrupts.bufer'), a ? 'DMA' : 'CPU', 'RAM'],
          t === 1 ? (a ? 2 : 0) : done ? 2 : t === 2 ? 1 : 0,
        ),
        txtrow(tx('dma-interrupts.gotovnost') + (9 + 8 * c) + ' µs', b === 2 ? 'IRQ' : 'Polling'),
        rail(
          tx('dma-interrupts.vreme_do_zavarshvane'),
          done ? (z as number) : t === 2 ? 9 + 8 * c + (y as number) : t ? 9 + 8 * c : 0,
          26,
          (done ? z : t === 2 ? 9 + 8 * c + (y as number) : t ? 9 + 8 * c : 0) + ' µs',
        ),
      );
    },
  },

  {
    id: '12',
    slug: 'clock-sync',
    model: (i, w, d) => {
      const t = i ? 7 : 2,
        width = w ? 12 : 2,
        edge = Math.ceil(t / 8) * 8,
        ok = t + width > edge;
      return R(
        (d + 1) * 8,
        d + 1,
        [
          tx('clock-sync.iztochnik'),
          tx('clock-sync.signalat_e_visok_v_intervala', { t, p0: t + width }),
          width,
          '—',
          '?',
        ],
        [
          tx('clock-sync.proba'),
          tx('clock-sync.priemashtiyat_chasovnik_ima'),
          width,
          ok ? tx('clock-sync.da') : tx('clock-sync.ne'),
          '?',
        ],
        [
          tx('clock-sync.sinhronizatsiya'),
          ok
            ? d
              ? tx('clock-sync.vtoriyat_triger_ulavya')
              : tx('clock-sync.s_edin_triger_dannite_sa')
            : tx('clock-sync.mezhdu_frontovete_impulsat_e'),
          width,
          ok ? tx('clock-sync.da') : tx('clock-sync.ne'),
          ok ? edge + 8 * d + ' ns' : tx('clock-sync.propusnat'),
        ],
      );
    },
    answer: [0, 1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        scope(a, b, c, t),
        legend(
          [tx('clock-sync.impuls'), 'ocean'],
          [tx('clock-sync.takt'), 'amber'],
          [tx('clock-sync.izhod'), 'green'],
        ),
      );
    },
  },

  {
    id: '13',
    slug: 'thermals-power',
    model: (m, c, p) => {
      const req = m ? 100 : 60,
        limit = p ? 110 : 70,
        remove = c ? 50 : 20;
      let hot = false,
        temp = 50,
        work = 0,
        energy = 0,
        rows = [
          [tx('thermals-power.nachalo'), tx('thermals-power.toplinniyat_kapatsitet_e_4_j'), temp, 0, 0],
        ];
      for (let i = 1; i <= 5; i++) {
        const watts = hot ? 30 : Math.min(req, limit),
          d = (watts - remove) / 4;
        temp = Math.max(25, temp + d);
        work += watts === 30 ? 3 : watts === 100 ? 8 : watts === 70 ? 6 : 5;
        energy += watts;
        rows.push([
          i + ' s',
          tx('thermals-power.za_tazi_sekunda_t_4_c', {
            p0: hot
              ? tx('thermals-power.aktivno_ogranichavane')
              : watts < req
                ? tx('thermals-power.byudzhetat_ogranichava')
                : tx('thermals-power.normalen_rezhim'),
            watts,
            remove,
            p1: fmt(d),
            p2: !hot && temp >= 80 ? tx('thermals-power.ot_sledvashtata_stapka') : '',
          }),
          temp,
          watts,
          work,
        ]);
        hot ||= temp >= 80;
      }
      return R(work, energy, ...rows);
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
        txtrow(tx('thermals-power.istoriya_c'), tx('thermals-power.prag_80_c')),
        list(
          rows.map((r, i) => [
            i <= t ? out(r[2]) : '…',
            i + ' s',
            i === t ? 'now' : i < t ? ((r[2] as number) >= 80 ? 'warn' : 'on') : '',
          ]),
        ),
        rail(
          tx('thermals-power.moshtnost'),
          y as number,
          110,
          y + ' W',
          (x as number) >= 80 ? 'amber' : 'green',
        ),
      );
    },
  },

  {
    id: '14',
    slug: 'boot',
    model: (a, b, f) => {
      const base = f ? 1 : 4,
        ok = a || b,
        n = a || !b ? 1 : 2,
        t = base + n;
      return R(
        t + (ok ? 2 : 0),
        f ? 1 : 4,
        [tx('boot.zahranvane'), tx('boot.sled_stabilizirane_na'), 0, 0, '?'],
        ['UEFI', tx('boot.izpalnyavat_se_uchebni', { base }), 0, base, '?'],
        [
          tx('boot.izbor'),
          a
            ? tx('boot.osnovniyat_zapis_vodi_do')
            : b
              ? tx('boot.parviyat_opit_e_neuspeshen')
              : tx('boot.nyama_rabotesht_zapis_za'),
          n,
          t,
          '?',
        ],
        [
          tx('boot.yadro'),
          ok ? tx('boot.zarezhdashtata_programa') : tx('boot.modelat_spira_vav_farmuera'),
          n,
          t + (ok ? 2 : 0),
          ok ? tx('boot.startira') : tx('boot.spira'),
        ],
      );
    },
    answer: [0, 1, 1],
    diagram: (l, args, t, rows, run) => {
      const { a, b, c, d, phase, reason, x, y, z, done, tag, states, traces, strip } = ctx(
        l,
        args,
        t,
        rows,
      );
      return obs(
        flow(['Power', 'UEFI', 'Boot', 'OS'], t),
        list([
          [!t ? '—' : 'OK', 'POST', t ? 'on' : ''],
          [
            t < 2 ? '—' : a ? 'OK' : tx('boot.greshka'),
            tx('boot.disk_a'),
            t < 2 ? '' : a ? 'on' : 'warn',
          ],
          [
            t < 2 || a ? '—' : b ? 'OK' : tx('boot.lipsva'),
            tx('boot.rezerven'),
            t < 2 || a ? '' : b ? 'on' : 'warn',
          ],
        ]),
        txtrow(tx('boot.izminalo_vreme'), y + ' s'),
      );
    },
  },
] satisfies SimLessonDef[];
