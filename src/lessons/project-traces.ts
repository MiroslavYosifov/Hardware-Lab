import { scoped } from '../core/i18n';
const ui = scoped('ui:experiment.');

type Cell = string | number;
/** A reference table: column headers and one row per state. */
export interface Trace {
  headers: string[];
  rows: Cell[][];
}

// Reference traces for the five capstone specifications. They are independent
// of the two-factor calculators so learners can check intermediate states.
export function pipelineTrace(reordered: boolean): Trace {
  const ops = reordered ? ['LOAD', 'XOR₁', 'ADD', 'XOR₂'] : ['LOAD', 'ADD', 'XOR₁', 'XOR₂'];
  const rows = ops.map((op, i) => {
    const start = i + 1;
    const stall = !reordered && i > 0;
    // The dependent ADD repeats D, so the first XOR repeats F. A later
    // instruction cannot enter fetch until the front end advances again.
    return [
      op,
      start + Number(stall && i > 2),
      start + 1 + Number(stall && i > 1),
      start + 2 + Number(stall),
      start + 3 + Number(stall),
      start + 4 + Number(stall),
    ];
  });
  return { headers: ['Op', 'F', 'D', 'E', 'M', 'W'], rows };
}

export function arenaTrace(merge: boolean): Trace {
  // 64 KiB reserved, initially free range [64,256).
  const areas: { start: number; size: number; id: string | null }[] = [
    { start: 64, size: 192, id: null },
  ];
  const rows: Cell[][] = [];
  function record(op: string) {
    const holes = areas.filter(r => !r.id).map(r => r.size);
    rows.push([
      op,
      areas.map(r => (r.id ?? '·') + r.size).join(' '),
      holes.reduce((a, b) => a + b, 0),
      Math.max(0, ...holes),
    ]);
  }
  function allocate(id: string, size: number) {
    const i = areas.findIndex(r => !r.id && r.size >= size);
    if (i < 0) return record(id + ' ' + size + ' ✗');
    const r = areas[i];
    areas.splice(i, 1, { start: r.start, size, id });
    if (r.size > size) areas.splice(i + 1, 0, { start: r.start + size, size: r.size - size, id: null });
    record(id + ' ' + size + ' ✓');
  }
  function release(id: string) {
    areas.find(r => r.id === id)!.id = null;
    if (merge)
      for (let i = areas.length - 1; i > 0; i--) {
        if (!areas[i].id && !areas[i - 1].id) {
          areas[i - 1].size += areas[i].size;
          areas.splice(i, 1);
        }
      }
    record('−' + id);
  }
  for (const id of ['A', 'B', 'C']) allocate(id, 64);
  release('A');
  release('C');
  allocate('D', 96);
  release('B');
  allocate('D', 96);
  return { headers: [ui('operation'), 'KiB', ui('free'), ui('largest')], rows };
}

export function flashTrace(trim: boolean): Trace {
  const old = Array.from('ABCDEFGH'),
    next: string[] = [],
    rows: Cell[][] = [];
  const snapshot = (action: string) =>
    rows.push([action, old.join(''), next.join('') || '—', next.length]);
  snapshot('0');
  for (let i = 0; i < 6; i++) {
    next.push(old[i].toLowerCase());
    old[i] = '·';
    snapshot('LBA ' + i);
  }
  if (trim) {
    old[6] = '·';
    snapshot('TRIM G');
  }
  for (const page of old) if (page !== '·') next.push(page);
  old.fill('·');
  snapshot('GC');
  return { headers: [ui('operation'), 'Block 0', 'Block 1', 'NAND'], rows };
}

export function coverageTrace(inclusive: boolean): Trace {
  const rows: number[][] = [];
  for (let y = 0; y < 64; y++) {
    let a = 0,
      b = 0,
      both = 0;
    for (let x = 0; x < 64; x++) {
      // Sample centers, diagonal from (0,0) to (64,64). Use a half-open
      // partition for the shared edge and compare with two closed tests.
      const first = x + 0.5 >= y + 0.5;
      const second = inclusive ? x + 0.5 <= y + 0.5 : x + 0.5 < y + 0.5;
      a += Number(first);
      b += Number(second);
      both += Number(first && second);
    }
    rows.push([y, a, b, both]);
  }
  const total = ['Σ', ...[1, 2, 3].map(i => rows.reduce((n, r) => n + r[i], 0))];
  return { headers: ['y', '△ A', '△ B', 'A ∩ B'], rows: [...rows, total] };
}

export function frameTrace(hz: number): Trace {
  const period = 1000 / hz;
  const rows = Array.from({ length: 120 }, (_, i) => {
    const render = i % 2 ? 17 : 16.5;
    const scan = Math.ceil(render / period) * period;
    return [i + 1, render, scan, scan + period / 2 + 4];
  });
  const latency = rows.map(r => r[3]).sort((a, b) => a - b);
  const summary = [
    ['p50', '—', '—', (latency[59] + latency[60]) / 2],
    ['p95', '—', '—', latency[113]],
  ];
  return { headers: ['#', ui('render'), ui('scan'), ui('visible')], rows: [...rows, ...summary] };
}

const projects: Record<string, [(mode: boolean) => Trace, string, string, string]> = {
  'pipeline-project': [pipelineTrace, 'loadOrder', 'reorder', 'pipelineNote'],
  'memory-project': [arenaTrace, 'noMerge', 'merge', 'arenaNote'],
  'ftl-project': [flashTrace, 'keep', 'trim', 'flashNote'],
  'renderer-project': [coverageTrace, 'halfOpen', 'bothClosed', 'coverageNote'],
  'presentation-project': [(v: boolean) => frameTrace(v ? 120 : 60), 'hz60', 'hz120', 'frameNote'],
};

export function projectTrace(slug: string, mode: number) {
  const [trace, left, right, note] = projects[slug];
  return { ...trace(Boolean(mode)), left: ui(left), right: ui(right), note: ui(note) };
}
