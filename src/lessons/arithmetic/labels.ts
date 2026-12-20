import { scoped } from '../../core/i18n';
import type { Labels } from './model';
const tx = scoped(`mod:arithmetic:`);
export function getLabels() {
  const probes: Labels = {
    ground: tx('_.ground'),
    voltage: tx('_.voltage'),
    unknown: tx('_.unknown'),
    level: tx('_.level'),
    on: tx('_.on'),
    off: tx('_.off'),
    invert: tx('_.invert'),
    nand: tx('_.nand'),
    nor: tx('_.nor'),
    not: tx('_.not'),
    or: tx('_.or'),
    and: tx('_.and'),
    parity: tx('_.parity'),
    generate: tx('_.generate'),
    propagate: tx('_.propagate'),
    merge: tx('_.merge'),
    complement: tx('_.complement'),
    stage: tx('_.stage'),
    overflow: tx('_.overflow'),
    parallel: tx('_.parallel'),
    select: tx('_.select'),
  };
  return {
    probes,
    source: tx('_.source'),
    operation: tx('_.operation'),
    probe: tx('_.probe'),
    result: tx('_.result'),
  };
}
