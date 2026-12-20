// One-time: move the bespoke EN guide + review page of hardware-lab.html into
// the foundations module as course hooks, and its strings into en/foundations.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from './codemod.mjs';
const root = new URL('../../', import.meta.url);
const tail = readFileSync(new URL('scripts/port/out/lab-foundations-tail.js', root), 'utf8');
const texts = JSON.parse(readFileSync(new URL('scripts/port/out/lab-foundations.strings.json', root), 'utf8'));
const get = name => { for (const s of parse(tail).body) {
  const n = s.type === 'FunctionDeclaration' ? s.id.name : s.type === 'VariableDeclaration' ? s.declarations[0].id.name : '';
  if (n === name) return s.type === 'FunctionDeclaration' ? tail.slice(s.body.start + 1, s.body.end - 1) : tail.slice(s.declarations[0].init.start, s.declarations[0].init.end);
} throw new Error(name); };
const fj = new URL('src/content/en/foundations.json', root), data = JSON.parse(readFileSync(fj, 'utf8'));
// keys already used by the module for a different text get a guide_ prefix
const rename = k => (k in data.strings && data.strings[k] !== texts[k] ? 'guide_' + k : k);
const used = new Map();
const move = src => src.replace(/tx\("lab\.([^"]+)"/g, (m, k) => { used.set(rename(k), texts[k]); return `tx("_.${rename(k)}"`; });
let guide = move(get('guideHTML')).replace('</a> and <a', '</a> ${tx("_.and")} <a');
const review = move(get('review'));
const fjs = new URL('src/lessons/foundations/index.js', root);
let js = readFileSync(fjs, 'utf8');
js = js.replace('\nreturn null;\n}', `
// Bespoke guide and review page of this module (the deep dives use the engine defaults).
const course={
guide:${guide},
review({$,lessons,done,count,num,ico,next}){${review}}
};
return course;
}`);
// quirks of the legacy foundations engine, now expressed as lesson props
js = js.replace('init:{byte:65,last:\'\'},', 'init:{byte:65,last:\'\'},always:true,change(){s.last=\'\'},');
writeFileSync(fjs, js);
for (const [k, v] of used) data.strings[k] = v;
data.strings.and = 'and';
writeFileSync(fj, JSON.stringify(data, null, 2) + '\n');
console.log('moved', used.size, 'strings');
