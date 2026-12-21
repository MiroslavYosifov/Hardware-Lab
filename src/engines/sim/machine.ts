// 8-bit instruction encoding, arithmetic and execution trace. No DOM state.
import { scoped } from '../../core/i18n';
import { hex, bits } from './kit';
const tx = scoped('ui:');

/** One assembled line: machine word, source text and source line number. */
export interface Instruction {
  w: number;
  s: string;
  i: number;
}
/** Machine state after one phase (fetch, decode, execute) of one instruction. */
export interface Frame {
  label: string;
  reason: string;
  phase: number;
  pc: number;
  ip: number;
  ir: Instruction | null;
  r: number[];
  z: number;
  c: number;
  k: number;
  addr: number;
  ram: Uint8Array;
  chain: string;
}
export interface Program {
  wire: number;
  rows: Frame[];
  rom: Instruction[];
  error: string;
  halt: boolean;
  ans: string;
  ok: boolean;
  cost: number[];
  stores: number;
}
const opnames = ['HALT', 'LOAD', 'ADD', 'STORE', 'SUB', 'AND', 'XOR', 'READ', 'JMP', 'JZ', 'OR'];
const isALU = (op: number) => [2, 4, 5, 6, 10].includes(op);
function assemble(code: string) {
  const rom: Instruction[] = [];
  if (code.length > 4500) throw Error(tx('machine.nay_mnogo_4500_simvola'));
  code.split(/\r?\n/).forEach((line, i) => {
    let s = line.split(/[;#]/)[0].trim().toUpperCase();
    if (!s) return;
    const fail = (m: string): never => {
      throw Error(tx('machine.red') + (i + 1) + ' · ' + m);
    };
    const [name] = s.split(/\s+/),
      op = opnames.indexOf(name),
      rest = s.slice(name.length).trim(),
      p = rest ? rest.split(',').map(x => x.trim()) : [];
    if (op === -1) fail(tx('machine.nepoznata_komanda_vizh'));
    const reg = (i: number) =>
      /^R[0-3]$/.test(p[i]) ? +p[i][1] : fail(tx('machine.izberi_registar_r0_r1_r2_ili'));
    const val = (i: number) =>
      /^(?:\d+|0X[0-9A-F]+)$/.test(p[i]) && +p[i] < 256
        ? +p[i]
        : fail(tx('machine.ochakva_se_chislo_mezhdu_0_i'));
    const argc = op === 0 ? 0 : op === 8 || op === 9 ? 1 : isALU(op) ? 3 : 2;
    if (argc !== p.length)
      fail(name + tx('machine.ochakva') + argc + tx('machine.operanda_razdelyay_gi_sas'));
    let w = op << 12;
    if (argc >= 2) w |= reg(0) << 10;
    if (argc === 3) w |= (reg(1) << 8) | (reg(2) << 6);
    if (argc === 2) w |= val(1);
    if (argc === 1) w |= val(0);
    if (rom.length >= 256) fail(tx('machine.pametta_pobira_256_komandi'));
    rom.push({ w, s, i: i + 1 });
  });
  if (!rom.length) throw Error(tx('machine.vavedi_pone_edna'));
  return rom;
}
function ALU8(op: number, x: number, y: number, gap = false) {
  let c = +(op === 4),
    z = 0,
    chain = '';
  for (let i = 0; i < 8; i++) {
    if (i === 4 && gap) c = 0;
    const a = (x >> i) & 1,
      b = ((y >> i) & 1) ^ +(op === 4),
      sum = a ^ b ^ c;
    let v = op === 5 ? a & b : op === 6 ? a ^ b : op === 10 ? a | b : sum;
    c = op === 2 || op === 4 ? (a & b) | ((a ^ b) & c) : 0;
    chain = c + chain;
    z |= v << i;
  }
  return { z, c, chain };
}
export function execute(code: string, wire = 0): Program {
  const rom = assemble(code),
    ram = new Uint8Array(256),
    r = [0, 0, 0, 0],
    rows: Frame[] = [];
  let pc = 0,
    ip = 0,
    ir: Instruction | null = null,
    z = 0,
    c = 0,
    k = 0,
    halt = false,
    error = '',
    calc = false,
    stored = false,
    addr = 255,
    chain = '',
    stores = 0;
  function snap(label: string, reason: string, phase: number) {
    rows.push({ label, reason, phase, pc, ip, ir, r: [...r], z, c, k, addr, ram: ram.slice(), chain });
  }
  snap(tx('machine.gotovnost'), tx('machine.adresite_v_programata'), 0);
  while (!halt && k < 256) {
    ip = pc;
    ir = rom[ip];
    if (!ir) {
      error = tx('machine.nyama_komanda_na_adres') + ip + tx('machine.proveri_prehodite_i_dobavi');
      break;
    }
    pc = (pc + 1) & 255;
    k++;
    chain = '';
    snap(
      tx('machine.izvlichane') + ip,
      tx('machine.pc_socheshe_kam_duma', { ip, p0: hex(ir.w, 4), pc }),
      1,
    );
    let w = ir.w,
      op = w >> 12,
      d = (w >> 10) & 3,
      a = (w >> 8) & 3,
      b = (w >> 6) & 3,
      m = w & 255,
      x = r[a],
      y = r[b],
      name = opnames[op],
      why: string;
    const dec = isALU(op)
      ? tx('machine.r_i_r_se_podavat_kam_alu', { a, x, b, y, d })
      : op === 0
        ? tx('machine.upravlenieto_shte_spre')
        : op === 1
          ? tx('machine.bukvalnata_stoynost_shte', { m, d })
          : op === 3
            ? tx('machine.shte_podadem_r_i_adres_kam', { d, p0: r[d], m })
            : op === 7
              ? tx('machine.podavame_adres_na_ram_za', { m, d })
              : tx('machine.tseleviyat_adres_e', {
                  m,
                  p0:
                    op === 9
                      ? tx('machine.proveryavame_z') + z + '.'
                      : tx('machine.prehodat_e_bezusloven'),
                });
    if (op === 3 || op === 7) addr = m;
    snap(tx('machine.dekodirane') + name, tx('machine.kod', { p0: bits(op, 4), dec }), 2);
    if (isALU(op)) {
      let ans = ALU8(op, x, y, wire === 1);
      if (wire !== 3) r[d] = ans.z;
      c = ans.c;
      z = +(ans.z === 0);
      chain = ans.chain;
      if (d === 3)
        calc = op === 2 && a === 1 && b === 2 && Math.min(x, y) === 17 && Math.max(x, y) === 25;
      why = `${x} ${{ 2: '+', 4: '−', 5: 'AND', 6: 'XOR', 10: 'OR' }[op]} ${y} → R${d} = ${r[d]}. Z = ${z}, C = ${c}. ${op === 2 && c ? tx('machine.sumata_nadhvarlya_255') : op === 4 ? tx('machine.pri_izvazhdane_c_0_oznachava') : op === 2 ? tx('machine.vseki_prenos_otiva_v') : tx('machine.logicheskite_operatsii')}`;
      if (wire === 3) why = tx('machine.alu_dava_no_regwrite_0', { p0: ans.z, d, p1: r[d] });
      if (wire === 1 && (op === 2 || op === 4)) {
        const expected = ALU8(op, x, y).z;
        why = tx('machine.dolnata_polovina_ne_podava', {
          x,
          p0: op === 2 ? '+' : '−',
          y,
          p1: ans.z,
          d,
          expected,
          p2:
            expected === ans.z
              ? tx('machine.tezi_vhodove_ne_razkrivat')
              : tx('machine.tazi_komanda_pokazva_defekta'),
        });
      }
    } else if (op === 1 || op === 7) {
      if (d === 3) calc = false;
      if (wire !== 3) r[d] = op === 1 ? m : ram[m];
      why = tx('machine.r_priema_flagovete_se', {
        d,
        p0: r[d],
        p1: op === 1 ? tx('machine.ot_instruktsiyata') : tx('machine.ot_ram') + m + ']',
      });
      if (wire === 3) why = tx('machine.vhodat_poluchava_no_regwrite', { p0: op === 1 ? m : ram[m], d });
    } else if (op === 3) {
      if (wire !== 2) {
        ram[m] = r[d];
        stores++;
        if (m === 255) stored = d === 3 && calc;
      }
      why = tx('machine.razreshavame_zapis_samo_v', { m, p0: r[d], d });
      if (wire === 2) why = tx('machine.r_podava_kam_adres_signalat', { d, p0: r[d], m, p1: ram[m] });
    } else if (op === 8 || op === 9) {
      if (op === 8 || z) pc = m;
      why = tx('machine.sledvasht_pc', {
        p0:
          op === 8
            ? tx('machine.bezusloven_prehod')
            : z
              ? tx('machine.z_1_i_prehodat_se_izpalnyava')
              : tx('machine.z_0_prodalzhavame_po_red'),
        pc,
      });
    } else {
      halt = true;
      why = tx('machine.halt_spira_taktovete') + ram[255] + '.';
    }
    snap((halt ? tx('machine.stop') : tx('machine.izpalnenie')) + ' · ' + name, why, 3);
  }
  if (!halt && !error) error = tx('machine.dostignat_e_limitat_ot_256');
  if (error && rows.length > 1) rows.at(-1)!.reason += ' ' + error;
  return {
    wire,
    rows,
    rom,
    error,
    halt,
    ans: String(ram[255]),
    ok: wire === 0 && halt && stored && ram[255] === 42,
    cost: [rom.length * 2, k * 3],
    stores,
  };
}
