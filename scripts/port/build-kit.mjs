// One-time: assemble src/engines/sim/kit.js from the codemodded legacy prelude + draw helpers.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parse } from './codemod.mjs';
const root = new URL('../../', import.meta.url);
const read = f => readFileSync(new URL(`scripts/port/out/${f}`, root), 'utf8');
const prelude = read('sim-prelude.js'), draw = read('sim-draw.js');
const SKIP = new Set(['$', 'brand', 'lessons', 'group', 'levels', 'key', 'L', 'nar']);
const keep = [], names = [];
for (const s of parse(prelude).body) {
  if (s.type === 'FunctionDeclaration') { if (!SKIP.has(s.id.name)) { keep.push(prelude.slice(s.start, s.end)); names.push(s.id.name); } continue; }
  if (s.type === 'ExpressionStatement') continue; // 'use strict'
  const decls = s.declarations.filter(d => !SKIP.has(d.id.name));
  if (!decls.length) continue;
  keep.push(`${s.kind} ${decls.map(d => prelude.slice(d.start, d.end)).join(',')};`);
  names.push(...decls.map(d => d.id.name));
}
for (const s of parse(draw).body) {
  keep.push(draw.slice(s.start, s.end));
  names.push(...(s.type === 'FunctionDeclaration' ? [s.id.name] : s.declarations.map(d => d.id.name)));
}
const engineState = new Set(['active', 'st', 'playing', 'topic', 'run', 'completed', 'mem', 'storage', 'guideType']);
const exported = names.filter(n => !engineState.has(n));
let code = keep.filter(k => !/^let active=0/.test(k)).join('\n')
  .replace("fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',',')", "fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',decimalSep())");
code = `// Shared drawing + formatting helpers for "sim" lessons (ported from the legacy pages).
import { scoped, decimalSep } from '../../core/i18n.js';
const tx = scoped('ui:draw');

${code}

/** Locals every legacy diagram case relied on. */
const ctx=(l,args,t,rows)=>{
 const [a,b,c,d]=args,[phase,reason,x,y,z]=rows[t],done=t===rows.length-1,tag=l.id;
 const states=()=>list([x,y,z].map((v,i)=>[out(v),l.fields[i],v==='—'||v==='?'?'':i===2?'on':'']));
 const traces=(labels,step=t)=>obs(flow(labels,Math.min(labels.length-1,step)),states());
 const strip=(n,fn)=>list(Array.from({length:n},(_,i)=>fn(i)),true);
 return {a,b,c,d,phase,reason,x,y,z,done,tag,states,traces,strip};
};
/** Fallback diagram for lessons without their own. */
const defaultDiagram=(l,args,t,rows)=>ctx(l,args,t,rows).traces(rows.map(r=>r[0]));

export const kit = { ${[...exported, 'ctx', 'defaultDiagram'].join(', ')}, scoped: m => scoped('mod:' + m) };
export { ${[...exported, 'ctx', 'defaultDiagram'].join(', ')} };
`;
mkdirSync(new URL('src/engines/sim/', root), { recursive: true });
writeFileSync(new URL('src/engines/sim/kit.js', root), code);
console.log(exported.join(','));
