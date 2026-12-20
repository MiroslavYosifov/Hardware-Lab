import { scoped } from '../../core/i18n';
const tx = scoped('ui:');
export const examples = [
  `LOAD R1,10
LOAD R2,20
ADD R3,R1,R2
STORE R3,0xFF
HALT`,
  `LOAD R1,255
LOAD R2,1
ADD R3,R1,R2
STORE R3,255
HALT`,
  `LOAD R1,4
LOAD R2,1
ADD R3,R3,R1
SUB R1,R1,R2
JZ 6
JMP 2
STORE R3,255
HALT`,
  `LOAD R0,7
STORE R0,30
READ R1,30
XOR R3,R1,R0
STORE R3,255
HALT`,
];
export const defaultProgram = examples[0];

export function machineLabels() {
  const wiring = [
    tx('machine.izpravna_shema'),
    tx('machine.bez_prenos_c4'),
    tx('machine.bez_zapis_v_ram'),
    tx('machine.bez_zapis_v_registri'),
  ];
  const faults = [
    tx('machine.promeni_svarzvaneto_za_da'),
    tx('machine.prenosat_ot_bit_3_kam_bit_4'),
    tx('machine.adresat_i_dannite_sa'),
    tx('machine.pri_load_read_i_operatsii_na'),
  ];
  const instructions = `<details class="instructions"><summary>${tx('machine.instruktsii_i_kodirane')} ${ico('down', 15)}</summary><p>${tx('machine.registri_r0_r3_chisla_ot_0')}</p><div>${[tx('machine.halt_stop'), tx('machine.load_r1_10_konstanta'), tx('machine.add_r3_r1_r2_suma'), tx('machine.store_r3_255_zapis'), tx('machine.sub_r3_r1_r2_razlika'), tx('machine.and_r3_r1_r2_bitovo_i'), tx('machine.xor_r3_r1_r2_izklyuchvashto'), tx('machine.read_r1_255_chetene'), tx('machine.jmp_2_prehod'), tx('machine.jz_7_prehod_pri_z_1'), tx('machine.or_r3_r1_r2_bitovo_ili')].map((m, i) => `<p><b>${bits(i, 4)}</b> · ${m}</p>`).join('')}</div><p>${tx('machine.16_bitova_duma_kod_15_12_d')}</p></details>`;
  return { wiring, faults, instructions };
}
import { ico, bits } from '../../engines/sim/kit.js';
