// One-time migration: legacy/hardware-systems-bg.html → src/lessons/<module>/index.js
// + src/content/bg/<module>.json. Engine/machine parts are emitted to
// scripts/port/out/ for hand-assembly.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parse, makeRewriter, Strings, staticValue } from './codemod.mjs';

const root = new URL('../../', import.meta.url);
const html = readFileSync(new URL('legacy/hardware-systems-bg.html', root), 'utf8');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
const ast = parse(script);
const iife = ast.body.find(s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression').expression.callee;
const body = iife.body.body;

export const MODULES = ['electronics', 'architecture', 'systems', 'runtime', 'performance', 'computer'];
export const SLUGS = {
  '01': 'transistors', '02': 'digital-logic', '03': 'alu', '03a': 'registers', '04': 'out-of-order-core', '04a': 'branch-prediction',
  '05': 'cache-coherence', '05a': 'cache-hierarchy', '06': 'ram-controller', '07': 'nand-channels', '07a': 'ssd-error-correction',
  '08': 'gpu-compute', '08a': 'gpu-divergence',
  '09': 'motherboard', '10': 'pcie-lanes', '11': 'dma-interrupts', '12': 'clock-sync', '13': 'thermals-power', '14': 'boot',
  '15': 'processes-threads', '16': 'scheduling', '17': 'context-switch', '18': 'virtual-memory', '19': 'stack-heap',
  '20': 'memory-management', '21': 'file-system', '22': 'system-calls', '23': 'synchronization', '24': 'memory-model',
  '25': 'js-execution', '26': 'v8-jit', '27': 'objects-arrays', '28': 'garbage-collection', '29': 'event-loop',
  '29a': 'readfile-to-ssd', '30': 'browser-rendering', '31': 'pixijs-webgl', '32': 'fetch-network', '33': 'sql-hardware',
  '34': 'cache-locality', '35': 'data-layout', '36': 'parallel-tasks', '37': 'throughput', '38': 'frame-budget',
  '39': 'queues', '40': 'find-bottleneck',
  P1: 'two-transistors', P2: 'logic-gate', P3: 'full-adder', P4: 'eight-bits', P5: 'register-file', P6: 'ram-256x8',
  P7: 'clock-generator', P8: 'program-counter', P9: 'decoder', P10: 'cpu-control', P11: 'assembler', asm: 'program-the-cpu',
};

const src = n => script.slice(n.start, n.end);
const isL = s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression' && s.expression.callee.name === 'L';
const isGroup = s => s.type === 'ExpressionStatement' && s.expression.type === 'AssignmentExpression' && s.expression.left.name === 'group';
const named = name => body.findIndex(s => (s.type === 'FunctionDeclaration' && s.id.name === name) || (s.type === 'VariableDeclaration' && s.declarations.some(d => d.id.name === name)));

const iFirstGroup = body.findIndex(isGroup);
const iInverter = named('inverter');
const iDiagram = named('diagram');
const iExamples = named('examples');
const iAnnot = named('annotations');
console.log({ iFirstGroup, iInverter, iDiagram, iExamples, iAnnot, total: body.length });

// ---------- lessons ----------
const lessons = []; let group = -1;
for (const s of body.slice(iFirstGroup, iInverter)) {
  if (isGroup(s)) { group = s.expression.right.value; continue; }
  if (isL(s)) {
    const a = s.expression.arguments;
    const v = i => { const x = staticValue(a[i], script); if (x === undefined && a[i]) throw new Error(`non-static arg ${i} in ${src(a[0])}`); return x; };
    const id = v(0);
    lessons.push({
      id, group, slug: SLUGS[id],
      text: {
        name: v(1), title: v(2), theory: v(3),
        terms: v(4).split(';').map(x => { const [name, def, example] = x.split('|'); return { name, def, example }; }),
        inputs: v(5).split(';').map(x => { const [label, ...options] = x.split('|'); return { label, options }; }),
        fields: v(6).split('|'),
        target: v(8), hint: v(9),
        trade: (([a, b, text]) => ({ a, b, text }))(v(11).split('|')),
        ...(a[12] && v(12) ? { sample: v(12) } : {}),
      },
      code: { model: a[7], answer: a[10], visual: a[13] && !(a[13].type === 'Literal' && a[13].value === null) ? a[13] : null },
    });
    continue;
  }
  if (s.type === 'ExpressionStatement' && src(s).startsWith('lessons.push')) { lessons.push({ id: 'asm', group: 5, slug: SLUGS.asm, push: s }); continue; }
  throw new Error('unexpected statement in lesson block: ' + src(s).slice(0, 80));
}
console.log('lessons', lessons.length);

// ---------- diagram cases ----------
const diagramFn = body[iDiagram];
const sw = diagramFn.body.body.find(s => s.type === 'SwitchStatement');
const caseBody = {}; let pendingIds = [];
for (const c of sw.cases) {
  if (!c.test) continue; // default handled by engine
  pendingIds.push(c.test.value);
  if (!c.consequent.length) continue;
  for (const id of pendingIds) caseBody[id] = c.consequent;
  pendingIds = [];
}

// ---------- generate per module ----------
mkdirSync(new URL('scripts/port/out/', root), { recursive: true });
const KIT = 'R,end,bits,out,fmt,hex,arr,num,ico,svg,band,legend,M,G,B,W,D,F,N,rect,dot,line,txt,defs,pins,screw,pad,ticks8,split,esc,txtrow,list,seqBits,rail,obs,seg,opts,inverter,voltage,mux,matrix,bitsGrid,flow,chart,scope,ctx';

for (const [g, mod] of MODULES.entries()) {
  const content = { lessons: {} };
  const parts = [];
  for (const l of lessons.filter(x => x.group === g)) {
    const strings = new Strings(l.slug);
    const rw = makeRewriter(script, ast, strings);
    if (l.push) { content.lessons[l.slug] = { strings: {} }; writeFileSync(new URL('scripts/port/out/asm-push.js', root), rw.render(l.push.start, l.push.end)); continue; }
    const code = n => rw.render(n.start, n.end);
    let diagram = '';
    if (caseBody[l.id]) {
      const stmts = caseBody[l.id];
      const inner = stmts.length === 1 && stmts[0].type === 'BlockStatement' ? stmts[0].body : stmts;
      diagram = `(l,args,t,rows,run)=>{const {a,b,c,d,phase,reason,x,y,z,done,tag,states,traces,strip}=ctx(l,args,t,rows);\n${inner.map(code).join('\n')}\n}`;
    }
    parts.push(`{id:${JSON.stringify(l.id)},slug:${JSON.stringify(l.slug)},\nmodel:${code(l.code.model)},\nanswer:${code(l.code.answer)}${l.code.visual ? `,\nvisual:${code(l.code.visual)}` : ''}${diagram ? `,\ndiagram:${diagram}` : ''}}`);
    content.lessons[l.slug] = { id: l.id, ...l.text, strings: strings.texts };
  }
  const js = `// Lessons of module "${mod}". Text lives in src/content/<lang>/${mod}.json.\nimport { kit } from '../../engines/sim/kit.js';\nconst {${KIT}}=kit;\nconst tx=kit.scoped(${JSON.stringify(mod)});\n\nexport default [\n${parts.join(',\n\n')}\n];\n`;
  mkdirSync(new URL(`src/lessons/${mod}/`, root), { recursive: true });
  mkdirSync(new URL('src/content/bg/', root), { recursive: true });
  writeFileSync(new URL(`src/lessons/${mod}/index.js`, root), js);
  writeFileSync(new URL(`src/content/bg/${mod}.json`, root), JSON.stringify(content, null, 2) + '\n');
  console.log(mod, parts.length, 'lessons');
}

// ---------- engine pieces for hand assembly ----------
const dump = (name, from, to, ns) => {
  const strings = new Strings(ns); const rw = makeRewriter(script, ast, strings);
  const out = body.slice(from, to).map(s => rw.render(s.start, s.end)).join('\n');
  writeFileSync(new URL(`scripts/port/out/${name}.js`, root), out);
  writeFileSync(new URL(`scripts/port/out/${name}.strings.json`, root), JSON.stringify(strings.texts, null, 1));
};
dump('sim-prelude', 0, iFirstGroup, 'sim');
dump('sim-draw', iInverter, iDiagram, 'draw');
dump('sim-diagram', iDiagram, iDiagram + 1, 'draw');
dump('sim-machine', iExamples, iAnnot, 'machine');
dump('sim-engine', iAnnot, body.length, 'sim');
