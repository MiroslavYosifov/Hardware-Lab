// One-time: assemble src/engines/lab/engine.js from the codemodded cpu-lab
// prelude + tail (the newest version of the lab engine). Replacements are asserted.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from './codemod.mjs';
const root = new URL('../../', import.meta.url);
const read = f => readFileSync(new URL(`scripts/port/out/${f}`, root), 'utf8');

function sub(src, pairs, name) {
  for (const [a, b, all] of pairs) {
    if (!src.includes(a)) throw new Error(`${name}: not found: ${a.slice(0, 100)}`);
    src = all ? src.split(a).join(b) : src.replace(a, () => b);
  }
  return src;
}

// prelude: keep only state-bound helpers; pure ones come from the shared kit
const PURE = new Set(['$', 'icons', 'ico', 'num', 'arr', 'hex', 'fmt', 'brand', 'lessons', 'id', 's', 'states', 'timer', 'answers', 'done', 'storageOK', 'key', 'narrow',
  'svg', 'band', 'legend', 'M', 'G', 'B', 'W', 'D', 'F', 'N', 'rect', 'dot', 'line', 'txt', 'defs', 'pins', 'screw', 'pad']);
const preSrc = read('lab-cpu-prelude.js');
const keep = [];
for (const s of parse(preSrc).body) {
  const names = s.type === 'FunctionDeclaration' ? [s.id.name] : s.declarations.map(d => d.id.name);
  if (names.every(n => PURE.has(n))) continue;
  keep.push(preSrc.slice(s.start, s.end));
}
let prelude = sub(keep.join('\n'), [
  ['tx("lab.cpu_ustroystvo")', 'tx("lab.ustroystvo_unit",{unit})'],
], 'prelude');

let tail = sub(read('lab-cpu-tail.js'), [
  ['tx("lab.izchisti_napredaka_za_cpu")', 'tx("lab.izchisti_napredaka_za",{unit})'],
  ['const guideHTML=`', 'const guideHTML=course.guide??`'],
  [`function save(){
 try{localStorage.setItem(key,JSON.stringify({done,id}));storageOK=true}catch{storageOK=false}`,
   `function save(){
 storageOK=store.update(d=>{
  d.last[mod]=id>=count?'review':lessons[id].slug;
  lessons.forEach((l,i)=>{const k=mod+'/'+l.slug;if(done.includes(i))d.done[k]=1;else delete d.done[k]});
 });`],
  [`function restore(){
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.done)){
 done=[...new Set(data.done.filter(n=>Number.isInteger(n)&&n>=0&&n<count))];
 if(Number.isInteger(data.id)&&data.id>=0&&data.id<=count)id=data.id;
 }}catch{}`,
   `function restore(){
 const x=store.get(),want=start||x.last[mod];
 done=lessons.map((l,i)=>x.done[mod+'/'+l.slug]?i:-1).filter(i=>i>=0);
 if(want==='review')id=count;else{const i=lessons.findIndex(l=>l.slug===want);if(i>=0)id=i}`],
  ['<span>CPU · ${num(id+1)} / ${count}</span>', '<span>${unit} · ${num(id+1)} / ${count}</span>'],
  ['function review(){\n', 'function review(){\n if(course.review){course.review({$,lessons,done,count,num,ico,next});return}\n'],
  ['tx("lab.cpu_rezultati")', 'tx("lab.rezultati_unit",{unit})'],
  ['<button class="back" data-go="4">${ico(\'back\')} ${tx("lab.tema_5")}</button>', '<button class="back" data-go="${count-1}">${ico(\'back\')} ${tx("lab.tema",{n:count})}</button>'],
  ['id=Math.max(0,Math.min(n,count));s=states[id];', 'id=Math.max(0,Math.min(n,count));setS(states[id]);'],
  ['save();updateNav();\n', 'save();updateNav();onRoute(id>=count?\'review\':lessons[id].slug);\n'],
  ['if(s[k]===v)return;', 'if(s[k]===v&&!l.always)return;'],
  ["done=[];answers={};states=lessons.map((_,i)=>fresh(i));", "done=[];answers={};states=lessons.map((_,i)=>fresh(i));setS(states[id]);"],
  ['else if(a===\'reset\'){states[id]=s=fresh(id)}', 'else if(a===\'reset\'){setS(states[id]=fresh(id))}'],
  [" const running=timer;stop();", " if(a==='nextModule'){onModule(next.slug);return}\n if(a==='lang'){onLang();return}\n const running=timer;stop();"],
  ['document.addEventListener(', 'on(document,', true],
  ['narrow.addEventListener(', 'on(narrow,'],
  ["matchMedia('(min-width:901px)').addEventListener(", "on(matchMedia('(min-width:901px)'),"],
  ["$('#topic').innerHTML=course.topic;", "$('#topic').innerHTML=course.topic??'';"],
], 'tail');

const header = `// "lab" lesson engine: free-form interactive scenes with steps, a "why / try / extra"
// section and a quiz. Ported from the legacy component labs (legacy/*-lab.html).
// Lesson modules export define(E): E carries the helpers below, bound to engine state.
import { scoped } from '../../core/i18n.js';
import { icons, ico, num, arr, hex, fmt, svg, band, legend, M, G, B, W, D, F, N, rect, dot, line, txt, defs, pins, screw, pad } from '../sim/kit.js';

const tx = scoped('ui:');

/**
 * opts: { mod, module, defs (define fn), next, unit, series, start, store, onRoute, onModule, onLang, home, langLabel }
 */
export function mount(root, opts) {
const { mod, defs: define, next, store, start, onRoute = () => {}, onModule = () => {}, onLang = () => {}, home = '#/' } = opts;
const unit = opts.unit;
const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
const $ = q => root.querySelector(q);
const brand = \`<a class="brandlink" href="\${home}"><span class="logo">\${ico('chip',25)}</span>Hardware Lab</a>\`;
const lessons = [];
let id=0,s,states=[],timer=0,answers={},done=[],storageOK=false;
const binders = [], setS = v => { s = v; binders.forEach(f => f(v)); };
const narrow=matchMedia('(max-width:620px)');

root.innerHTML=\`<div id="shell">
<div id="mobile"></div><div id="mask"></div>
<aside aria-label="\${tx('lab.sadarzhanie')}">
 <div class="brand" id="brand"></div>
 <div class="topic-wrap"><div class="group">\${opts.series??''}</div><h2>\${opts.heading??unit}</h2><p id="topic"></p></div><div class="progress-wrap"><div class="progress-label"><span>\${tx('lab.resheni_vaprosi')}</span><span id="score"></span></div><div class="progress" role="progressbar" aria-label="\${tx('lab.resheni_vaprosi')}" aria-valuemin="0" aria-valuemax="\${define.slugs.length}"><div id="bar"></div></div></div>
 <nav id="nav" aria-label="\${tx('lab.temi')}"></nav>
 <div class="aside-foot" id="saveNote"></div>
</aside>
<main><div class="page">
 <div class="topline"><div id="trail" class="eyebrow"></div><div class="row"><button class="utility" data-act="lang" lang="\${opts.langLabel?.code||''}">\${opts.langLabel?.text||''}</button><button class="utility" data-act="guide" id="guideBtn"></button></div></div>
 <div id="intro"></div>
 <div id="lab"></div>
 <div id="notes"></div>
 <div id="check"></div>
 <div id="bottom" class="bottom"></div>
</div></main>
</div>
<dialog id="guide" aria-labelledby="guidetitle">
 <div class="dialog-top row spread"><h2 id="guidetitle">\${tx('lab.spravochnik')}</h2><button class="icon" data-act="close" id="close" aria-label="\${tx('lab.zatvori_spravochnika')}"></button></div>
 <div class="guide-body" id="guideBody"></div>
</dialog>\`;

// ---------------------------------------------------------------- helpers bound to engine state
`;

const middle = `

// ---------------------------------------------------------------- lessons of this module
const E = { lessons, lesson, welcome, narrow, segment, range, stats, ib, reset, tools, strip, box, panel, more,
  stack, row, label, cue, status, sbar, controls, stage, code, p, sel, nodes, duo, track, route, table, stepHead, ticks, defaultQ,
  ico, num, arr, hex, fmt, svg, band, legend, M, G, B, W, D, F, N, rect, dot, line, txt, defs, pins, screw, pad, icons,
  tx: scoped('mod:' + mod + ':'), bind: f => binders.push(f) };
const course = define(E) ?? {};
lessons.forEach((l, i) => { l.slug = define.slugs[i]; });

// ---------------------------------------------------------------- engine
`;

const footer = `
return {
 go: slug => go(slug === 'review' ? count : Math.max(0, lessons.findIndex(l => l.slug === slug))),
 get lesson() { return id >= count ? 'review' : lessons[id].slug; },
 destroy() { stop(); ac.abort(); document.body.classList.remove('menu-open'); root.innerHTML = ''; },
};
}
`;

writeFileSync(new URL('src/engines/lab/engine.js', root), header + prelude + middle + tail + footer);
console.log('lab engine written');
