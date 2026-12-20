// One-time migration of the "lab" family (component labs + EN foundations):
// legacy/<file>.html → src/lessons/<module>/index.js + src/content/<lang>/<module>.json
// Engine prelude/tail are dumped to scripts/port/out/ for hand assembly.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import * as walk from 'acorn-walk';
import { parse, makeRewriter, Strings, CYR } from './codemod.mjs';

const root = new URL('../../', import.meta.url);

export const LAB = {
  ssd: { file: 'ssd-lab', lang: 'bg', slugs: ['reading-from-ssd', 'bits-per-cell', 'write-erase', 'iops-queues', 'sustained-write'] },
  ram: { file: 'ram-lab', lang: 'bg', slugs: ['inside-dram', 'rows-banks', 'ddr-timings', 'bytes-in-js', 'memory-peak'] },
  cpu: { file: 'cpu-lab', lang: 'bg', slugs: ['inside-the-core', 'pipeline', 'branch-prediction', 'cache-organization', 'two-cores'] },
  gpu: { file: 'gpu-lab', lang: 'bg', slugs: ['command-to-frame', 'rasterization', 'textures-uv', 'parallel-threads', 'sprites-frames'] },
  display: { file: 'display-lab', lang: 'bg', slugs: ['frame-to-panel', 'density-dpr', 'fps-hz', 'vsync-vrr', 'input-latency'] },
  foundations: { file: 'hardware-lab', lang: 'en', slugs: ['inside-a-computer', 'bits-bytes', 'logic-gates', 'cpu-instructions', 'clocks-power', 'cache-locality', 'virtual-memory', 'storage-io', 'cores-speedup', 'race-conditions', 'gpu-frames', 'find-the-bottleneck'] },
};

// Strings in the EN source that look like words but are identifiers / data keys.
export const EN_CODE = new Set(['SSD', 'RAM', 'CPU', 'GPU', 'Display', 'PNG', 'VRAM']);
export function isTextEn(s) {
  const plain = s.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  if (EN_CODE.has(plain)) return false;
  if (!/[A-Za-z]{2,}/.test(plain)) return false;
  if (/^[A-Z0-9 &·/+×\-.:()]+$/.test(plain)) return false;                     // acronyms, units
  if (/^[MLHVCSQTAZmlhvcsqtaz0-9 .,\-]+$/.test(plain)) return false;           // svg paths
  if (/^(#|url\(|rgba?\(|ui-monospace|data-)/.test(plain)) return false;
  if (/^(translate|rotate|scale|matrix)\(/.test(plain)) return false;            // svg transforms
  if (/^[a-z-]+:[^\s]/.test(plain)) return false;                                 // css declarations
  if (/^[\w-]+=["']/.test(plain)) return false;                                  // attributes
  if (/^[a-z]+[A-Z]\w*$/.test(plain) || /^[A-Z]\w*[a-z]\w*[A-Z]\w*$/.test(plain)) return false; // camelCase ids, JS types
  if (/^[a-z0-9_\-]+( [a-z0-9_\-]+)*$/.test(plain) && plain.split(' ').length < 3) return false; // class names, keys
  return true;
}

const SIG = {
  lesson: ['name', 'title', 'lead', 'init', 'render', 'why', 'try', 'extra', 'quiz', 'props'],
  welcome: ['name', 'title', 'lead', 'diagram', 'phases', 'why', 'try', 'extra', 'quiz', 'custom'],
  defaultQ: ['question', 'options', 'answer', 'feedback.0', 'feedback.1', 'feedback.2'],
};
const TUPLE = { why: ['title', 'body'], extra: ['title', 'body'], quiz: ['question', 'options', 'answer', 'feedback'], phase: ['label', 'title', 'text'] };
const PROP = { q: 'quiz' };

/** Structured path of a literal inside a lesson definition, or null for code. */
function pathOf(anc) {
  const segs = [];
  for (let i = 1; i < anc.length; i++) {
    const parent = anc[i - 1], node = anc[i];
    if (parent.type === 'CallExpression') {
      if (parent.callee.type === 'MemberExpression' && parent.callee.property.name === 'push') continue; // lessons.push({...})
      const name = parent.callee.name, k = parent.arguments.indexOf(node);
      if (k < 0) return null;
      if (SIG[name]) segs.push(...SIG[name][k].split('.'));
      else if (name === 'p') segs.push(String(k));
      else return null;
    } else if (parent.type === 'ArrayExpression') {
      const k = parent.elements.indexOf(node), last = segs.at(-1);
      if (last === '@phase') { segs.pop(); segs.push(TUPLE.phase[k] ?? String(k)); }
      else if (last === 'phases') segs.push(String(k), '@phase');
      else if (TUPLE[last]) segs.push(TUPLE[last][k] ?? String(k));
      else segs.push(String(k));
    } else if (parent.type === 'ObjectExpression') continue;
    else if (parent.type === 'Property') {
      if (node !== parent.value) return null;
      segs.push(PROP[parent.key.name] ?? parent.key.name);
    } else if (parent.type === 'ExpressionStatement' || parent.type === 'MemberExpression') continue;
    else return null;
  }
  if (segs.includes('@phase')) return null;
  return segs.join('.');
}

function setPath(obj, path, val) {
  const segs = path.split('.');
  let o = obj;
  segs.forEach((s, i) => {
    const last = i === segs.length - 1;
    const nextIsIdx = !last && /^\d+$/.test(segs[i + 1]);
    if (last) o[s] = val;
    else o = o[s] ??= nextIsIdx ? [] : {};
  });
}

export function convertLab(mod) {
  const { file, lang, slugs } = LAB[mod];
  const isText = lang === 'en' ? isTextEn : s => CYR.test(s);
  const html = readFileSync(new URL(`legacy/${file}.html`, root), 'utf8');
  const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  const ast = parse(script);
  const body = ast.body.find(s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression').expression.callee.body.body;
  const src = n => script.slice(n.start, n.end);
  const iCount = body.findIndex(s => /^const count=/.test(src(s)));
  const iLessonStart = body.findIndex(s => /^(const course=|const cold=)/.test(src(s)));

  // engine helper names = declarations in the cpu-lab prelude
  const declared = s => s.type === 'FunctionDeclaration' ? [s.id.name] : s.type === 'VariableDeclaration' ? s.declarations.map(d => d.id.name) : [];
  const ENGINE_NAMES = new Set(['$', 'icons', 'ico', 'num', 'arr', 'hex', 'fmt', 'brand', 'lessons', 'id', 's', 'states', 'timer', 'answers', 'done', 'storageOK', 'key', 'narrow',
    'segment', 'range', 'stats', 'ib', 'reset', 'tools', 'strip', 'box', 'panel', 'more', 'svg', 'band', 'legend', 'M', 'G', 'B', 'W', 'D', 'F', 'N', 'rect', 'dot', 'line', 'txt', 'defs',
    'pins', 'screw', 'pad', 'stack', 'row', 'label', 'cue', 'status', 'sbar', 'controls', 'stage', 'code', 'p', 'sel', 'nodes', 'duo', 'track', 'route', 'table', 'stepHead', 'ticks',
    'defaultQ', 'lesson', 'welcome']);
  const lessonCode = [];
  body.slice(0, iCount).forEach((s, i) => {
    if (s.type === 'ExpressionStatement' && s.expression.type === 'Literal') return; // 'use strict'
    const names = declared(s);
    if (i < iLessonStart && names.length && names.every(n => ENGINE_NAMES.has(n))) return;
    lessonCode.push(s);
  });

  // ---- keys: structured paths inside lesson definitions, translit elsewhere
  const content = { course: {}, strings: {}, lessons: {} };
  const shared = new Strings('_');
  const per = slugs.map(sl => new Strings(sl));
  const fixed = new Map(); // literal node → full key
  let li = 0;
  const isLessonDef = s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression' &&
    (['lesson', 'welcome'].includes(s.expression.callee.name) || src(s.expression.callee) === 'lessons.push');
  const owner = new Map(); // statement → lesson index
  for (const s of lessonCode) {
    if (isLessonDef(s)) owner.set(s, li++);
    if (s.type === 'VariableDeclaration' && s.declarations[0].id.name === 'course') owner.set(s, 'course');
  }
  if (li !== slugs.length) throw new Error(`${mod}: found ${li} lessons, expected ${slugs.length}`);

  for (const [s, who] of owner) {
    walk.ancestor(s, {
      Literal(n, _, anc) {
        if (typeof n.value !== 'string' || !isText(n.value)) return;
        if (who === 'course') {
          const segs = []; // course object path
          for (let i = 1; i < anc.length; i++) {
            const pa = anc[i - 1], no = anc[i];
            if (pa.type === 'Property' && pa.value === no) segs.push(pa.key.name);
            else if (pa.type === 'ArrayExpression') segs.push(String(pa.elements.indexOf(no)));
          }
          if (segs.length) { fixed.set(n, `course.${segs.join('.')}`); setPath(content.course, segs.join('.'), n.value); }
          return;
        }
        const path = pathOf(anc.slice(anc.indexOf(s)));
        if (!path) return;
        const slug = slugs[who];
        fixed.set(n, `${slug}.${path}`);
        setPath(content.lessons[slug] ??= {}, path, n.value);
      },
    });
  }

  // rewrite: fixed keys first, otherwise per-lesson / shared translit keys
  let current = shared;
  const router = { full: text => current.full(text) };
  const rw = makeRewriter(script, ast, router, isText);
  const origRender = rw.render;
  const outParts = [];
  for (const s of lessonCode) {
    const who = owner.get(s);
    current = typeof who === 'number' ? per[who] : shared;
    // temporarily map fixed literals
    let code = '', pos = s.start;
    const lits = [...fixed.keys()].filter(n => n.start >= s.start && n.end <= s.end).sort((a, b) => a.start - b.start);
    for (const n of lits) {
      code += origRender(pos, n.start) + `tx(${JSON.stringify(fixed.get(n))})`;
      pos = n.end;
    }
    code += origRender(pos, s.end);
    outParts.push(code);
  }
  for (const [i, st] of per.entries()) {
    const l = content.lessons[slugs[i]] ??= {};
    if (Object.keys(st.texts).length) l.strings = st.texts;
  }
  content.strings = shared.texts;
  if (!Object.keys(content.course).length) delete content.course;

  const ownNames = new Set(lessonCode.flatMap(declared));
  const EXCLUDE = new Set(["$", "brand", "id", "s", "states", "timer", "answers", "done", "storageOK", "key", "icons"]);
  const js = `// Lessons of module "${mod}". Text lives in src/content/<lang>/${mod}.json.
// define(E) runs on every mount; E holds the lab engine's helpers (see engines/lab/engine.js).
export default function define(E) {
const {${[...ENGINE_NAMES].filter(n => !EXCLUDE.has(n) && !ownNames.has(n)).join(',')}}=E;
const tx=E.tx;
let s;E.bind(v=>{s=v});
${outParts.join('\n')}
${owner.size && [...owner.values()].includes('course') ? 'return course;' : 'return null;'}
}
define.slugs=${JSON.stringify(slugs)};
`;
  mkdirSync(new URL(`src/lessons/${mod}/`, root), { recursive: true });
  mkdirSync(new URL(`src/content/${lang}/`, root), { recursive: true });
  writeFileSync(new URL(`src/lessons/${mod}/index.js`, root), js);
  writeFileSync(new URL(`src/content/${lang}/${mod}.json`, root), JSON.stringify(content, null, 2) + '\n');

  // engine pieces (prelude helpers + tail) for reference / assembly
  const ns = new Strings('lab'), erw = makeRewriter(script, ast, ns, isText);
  const pre = body.slice(0, iLessonStart).filter(s => !lessonCode.includes(s)).map(s => erw.render(s.start, s.end)).join('\n');
  const tail = body.slice(iCount).map(s => erw.render(s.start, s.end)).join('\n');
  mkdirSync(new URL('scripts/port/out/', root), { recursive: true });
  writeFileSync(new URL(`scripts/port/out/lab-${mod}-prelude.js`, root), pre);
  writeFileSync(new URL(`scripts/port/out/lab-${mod}-tail.js`, root), tail);
  writeFileSync(new URL(`scripts/port/out/lab-${mod}.strings.json`, root), JSON.stringify(ns.texts, null, 1));
  return { lessons: li, shared: Object.keys(shared.texts).length };
}

for (const mod of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LAB)) console.log(mod, convertLab(mod));
