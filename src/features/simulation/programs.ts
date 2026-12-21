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
  return { wiring, faults };
}
