// One-time: derive English lab UI strings by aligning the codemodded cpu-lab (BG)
// and hardware-lab (EN) engine code: same statement → same tx() call order.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from './codemod.mjs';
const root = new URL('../../', import.meta.url);
const read = f => readFileSync(new URL(`scripts/port/out/${f}`, root), 'utf8');
const enText = JSON.parse(read('lab-foundations.strings.json'));
const stmts = src => {
  const m = {};
  for (const s of parse(src).body) {
    const name = s.type === 'FunctionDeclaration' ? s.id.name : s.type === 'VariableDeclaration' ? s.declarations[0].id.name : null;
    if (name) m[name] = src.slice(s.start, s.end);
  }
  return m;
};
const bg = { ...stmts(read('lab-cpu-prelude.js')), ...stmts(read('lab-cpu-tail.js')) };
const en = { ...stmts(read('lab-foundations-prelude.js')), ...stmts(read('lab-foundations-tail.js')) };
const keys = s => [...s.matchAll(/tx\("lab\.([^"]+)"/g)].map(m => m[1]);
const skel = s => s.replace(/tx\("lab\.[^"]+"(,\{[^}]*\})?\)/g, 'TX').replace(/'[^']*'/g, "''");
const pairs = {}, conflicts = [];
for (const name of Object.keys(bg)) {
  if (!en[name]) continue;
  const a = keys(bg[name]), b = keys(en[name]);
  if (a.length !== b.length) { console.log('skip (count)', name, a.length, b.length); continue; }
  a.forEach((k, i) => {
    const t = enText[b[i]];
    if (pairs[k] && pairs[k] !== t) conflicts.push([k, pairs[k], t]);
    pairs[k] = t;
  });
}
const bgLab = JSON.parse(readFileSync(new URL('src/content/bg/ui.json', root), 'utf8')).lab;
console.log('paired', Object.keys(pairs).length, 'of', Object.keys(bgLab).length, 'conflicts', conflicts);
console.log('unpaired:', Object.keys(bgLab).filter(k => !(k in pairs)).map(k => `${k}=${bgLab[k].slice(0, 60)}`).join('\n'));
writeFileSync(new URL('scripts/port/out/lab-en-pairs.json', root), JSON.stringify(pairs, null, 1));
