// Cross-links between lessons that teach the same idea at different depths.
// Each pair is shown on both lessons; the label comes from the direction:
//   → foundations        "Simpler version"
//   → a deep dive        "Deep dive"
//   foundations / deep dive → course   "In the course"
//   course → course      "Related"
export const LINKS: [string, string][] = [
  ['foundations/logic-gates', 'arithmetic/xor'],
  ['electronics/transistors', 'arithmetic/switch'],
  ['electronics/digital-logic', 'arithmetic/half-adder'],
  ['computer/full-adder', 'arithmetic/full-adder'],
  ['computer/eight-bits', 'arithmetic/byte'],
  ['electronics/alu', 'arithmetic/alu'],
  ['foundations/inside-a-computer', 'architecture/motherboard'],
  ['foundations/bits-bytes', 'ram/bytes-in-js'],
  ['foundations/logic-gates', 'electronics/digital-logic'],
  ['foundations/logic-gates', 'computer/logic-gate'],
  ['foundations/cpu-instructions', 'cpu/inside-the-core'],
  ['foundations/cpu-instructions', 'computer/program-the-cpu'],
  ['foundations/clocks-power', 'architecture/clock-sync'],
  ['foundations/clocks-power', 'architecture/thermals-power'],
  ['foundations/cache-locality', 'performance/cache-locality'],
  ['foundations/cache-locality', 'cpu/cache-organization'],
  ['foundations/virtual-memory', 'systems/virtual-memory'],
  ['foundations/storage-io', 'runtime/readfile-to-ssd'],
  ['foundations/storage-io', 'ssd/reading-from-ssd'],
  ['foundations/cores-speedup', 'performance/parallel-tasks'],
  ['foundations/race-conditions', 'systems/synchronization'],
  ['foundations/gpu-frames', 'performance/frame-budget'],
  ['foundations/gpu-frames', 'gpu/command-to-frame'],
  ['foundations/find-the-bottleneck', 'performance/find-bottleneck'],
  ['electronics/out-of-order-core', 'cpu/pipeline'],
  ['electronics/branch-prediction', 'cpu/branch-prediction'],
  ['electronics/cache-hierarchy', 'cpu/cache-organization'],
  ['electronics/cache-coherence', 'cpu/two-cores'],
  ['electronics/ram-controller', 'ram/rows-banks'],
  ['electronics/nand-channels', 'ssd/write-erase'],
  ['electronics/gpu-compute', 'gpu/parallel-threads'],
  ['electronics/gpu-divergence', 'gpu/parallel-threads'],
  ['runtime/objects-arrays', 'ram/bytes-in-js'],
  ['runtime/garbage-collection', 'ram/memory-peak'],
  ['runtime/readfile-to-ssd', 'ssd/reading-from-ssd'],
  ['runtime/pixijs-webgl', 'gpu/sprites-frames'],
  ['runtime/browser-rendering', 'display/fps-hz'],
  ['performance/frame-budget', 'display/vsync-vrr'],
  ['performance/queues', 'ssd/iops-queues'],
];

/** Links of one lesson: [{ mod, lesson }] in both directions. */
export function linksOf(mod: string, lesson: string) {
  const me = `${mod}/${lesson}`;
  return LINKS.flatMap(([a, b]) => (a === me ? [b] : b === me ? [a] : [])).map(x => {
    const [m, l] = x.split('/');
    return { mod: m, lesson: l };
  });
}
