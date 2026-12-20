// Move lessons inside a module: reorders src/lessons/<mod>/index.js (sim
// lesson array) and lessons in every content/<lang>/<mod>.json.
// Usage: node scripts/content/reorder.mjs <module> <slug,slug,...>  (the new full order)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parse } from 'acorn';

const [mod, list] = process.argv.slice(2);
const order = list.split(',');
const code = `src/lessons/${mod}/index.js`;
const src = readFileSync(code, 'utf8');
const ast = parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
const exp = ast.body.find(n => n.type === 'ExportDefaultDeclaration');
let arr = exp.declaration;
if (arr.type === 'Identifier') { // export default lessons; → find its declaration
  const d = ast.body.flatMap(n => n.type === 'VariableDeclaration' ? n.declarations : []).find(d => d.id.name === arr.name);
  arr = d.init;
}
if (arr.type !== 'ArrayExpression') throw new Error('default export is not a lesson array');
const slugOf = el => el.properties.find(p => p.key.name === 'slug').value.value;
const els = arr.elements;
const have = els.map(slugOf);
if (have.length !== order.length || !order.every(s => have.includes(s))) throw new Error(`order must list exactly: ${have.join(',')}`);
const text = el => src.slice(el.start, el.end);
const body = order.map(s => text(els[have.indexOf(s)])).join(',\n');
writeFileSync(code, src.slice(0, els[0].start) + body + src.slice(els.at(-1).end));

for (const l of ['bg', 'en']) {
  const f = `src/content/${l}/${mod}.json`;
  if (!existsSync(f)) continue;
  const data = JSON.parse(readFileSync(f, 'utf8'));
  const lessons = {};
  for (const s of order) if (data.lessons[s]) lessons[s] = data.lessons[s];
  data.lessons = lessons;
  writeFileSync(f, JSON.stringify(data, null, 2) + '\n');
}
console.log(mod, '→', order.join(' '));
