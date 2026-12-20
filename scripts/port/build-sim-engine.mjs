// One-time: assemble src/engines/sim/engine.js from the codemodded legacy
// engine + machine. Every replacement is asserted so nothing silently drifts.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url);
const read = f => readFileSync(new URL(`scripts/port/out/${f}`, root), 'utf8');

function sub(src, pairs, name) {
  for (const [a, b, all] of pairs) {
    if (!src.includes(a)) throw new Error(`${name}: not found: ${a.slice(0, 90)}`);
    src = all ? src.split(a).join(b) : src.replace(a, () => b);
  }
  return src;
}

let machine = sub(read('sim-machine.js'), [
  ['<strong>${n} / 12</strong>', '<strong>${n} / ${topics.length}</strong>'],
  ['document.addEventListener(', 'on(document,', true],
], 'machine');

let engine = sub(read('sim-engine.js'), [
  // progress goes through the storage adapter
  [`function save(){
 try{localStorage.setItem(key,JSON.stringify({completed,last:topic.id,code:asmText,annotations}));storage=true}catch{storage=false}`,
  `function save(){
 storage=store.update(d=>{
  d.last[mod]=topic.slug;
  for(const l of lessons){const k=mod+'/'+l.slug,n=annotations[l.id];
   if(completed.includes(l.id))d.done[k]=1;else delete d.done[k];
   if(n&&n.trim())d.notes[k]=n;else delete d.notes[k]}
  if(lessons.some(l=>l.id==='asm'))d.code=asmText===defaultProgram?null:asmText;
 });`],
  [`function readProgress(){
 try{
 const x=JSON.parse(localStorage.getItem(key));if(!x)return;
 if(Array.isArray(x.completed))completed=x.completed.filter(a=>typeof a==='string');
 if(x.annotations&&typeof x.annotations==='object')annotations=Object.fromEntries(Object.entries(x.annotations).filter(([k,v])=>typeof v==='string'&&v.length<=4000));
 if(typeof x.code==='string'&&x.code.length<5000)asmText=x.code;
 active=Math.max(0,lessons.findIndex(l=>l.id===x.last));
 }catch{}
}`, `function readProgress(){
 const x=store.get(),k=l=>mod+'/'+l.slug;
 completed=lessons.filter(l=>x.done[k(l)]).map(l=>l.id);
 annotations=Object.fromEntries(lessons.filter(l=>x.notes[k(l)]).map(l=>[l.id,x.notes[k(l)]]));
 if(x.code&&lessons.some(l=>l.id==='asm'))asmText=x.code;
 active=Math.max(0,lessons.findIndex(l=>l.slug===(start||x.last[mod])));
}`],
  // per-module sources from content instead of the hard-coded table
  [/const sourceGroups=\[[\s\S]*?\n\];\n/.exec(read('sim-engine.js'))[0], ''],
  ['groups.flatMap(g=>sourceGroups[g]).map(([a,b])=>', 'sources.map(({label:a,url:b})=>'],
  ["el.download='hardware-notes-bg.txt'", "el.download='hardware-notes-'+lang()+'.txt'"],
  // go(): use the clamped index (legacy used the raw argument n)
  ['(n?`<button class="back" data-go="${n-1}">', '(active?`<button class="back" data-go="${active-1}">'],
  ['{p0:lessons[n+1].name}', '{p0:lessons[active+1].name}'],
  // end of a module: continue with the next part of the path
  [':`<button class="forward" data-act="review">${tx("sim.rezultati")} ${ico(\'arrow\')}</button>`);',
   ':next?`<button class="forward" data-act="nextModule">${tx("shell.next_part",{name:next.title})} ${ico(\'arrow\')}</button>`:`<button class="forward" data-act="review">${tx("sim.rezultati")} ${ico(\'arrow\')}</button>`);'],
  ['save();nav();\n $(\'#trail\')', 'save();nav();onRoute(topic.slug);\n $(\'#trail\')'],
  [".sort((a,b)=>a.localeCompare(b,'bg',{numeric:true}))", '.sort(coll.compare)'],
  ["for(const v of document.querySelectorAll('[data-act=\"saveNotes\"]'))", "for(const v of root.querySelectorAll('[data-act=\"saveNotes\"]'))"],
  ['l.visual?l.visual(a,t,rows):diagram(l,a,t,rows)', 'l.visual?l.visual(a,t,rows):(l.diagram||defaultDiagram)(l,a,t,rows,run)'],
  // shell actions
  [" const was=!!playing;stop();", " if(a==='nextModule'){onModule(next.slug);return}\n if(a==='lang'){onLang();return}\n const was=!!playing;stop();"],
  ['document.addEventListener(', 'on(document,', true],
  ['nar.addEventListener(', 'on(nar,'],
  ["matchMedia('(min-width:901px)').addEventListener(", "on(matchMedia('(min-width:901px)'),"],
], 'engine');

const header = `// "sim" lesson engine: parameters → model rows → prediction → challenge → trade-off.
// Ported from the legacy systems pages (legacy/0*-*.html); markup and behaviour
// are kept identical so tests/parity.test.js can compare against the originals.
import { scoped, lang, collator } from '../../core/i18n.js';
import { ico, num, hex, esc, out, end, bits, list, seqBits, txtrow, seg, defaultDiagram } from './kit.js';

const tx = scoped('ui:');

/**
 * Mount one module into \`root\`.
 * opts: { mod, lessons (prepared), store, sources, levels, next, start, onRoute, onModule, onLang, langLabel }
 */
export function mount(root, opts) {
const { mod, lessons, store, sources, levels, next, start, onRoute = () => {}, onModule = () => {}, onLang = () => {}, home = '#/' } = opts;
const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
const $ = q => root.querySelector(q);
const coll = collator();
const brand = \`<a class="brandlink" href="\${home}"><span class="logo">\${ico('chip',25)}</span>Hardware Lab</a>\`;
let active=0,st,playing=0,topic,run,completed=[],mem={},storage=true,guideType='';
const nar=matchMedia('(max-width:680px)');

root.innerHTML=\`<div id="shell">
<div id="mobile"></div><div id="mask"></div>
<aside aria-label="\${tx('sim.sadarzhanie')}">
 <div class="brand" id="brand"></div>
 <div class="topic-wrap"><div class="group">\${tx('sim.interaktiven_kurs')}</div><h2 id="heading"></h2><p id="topic"></p></div><div class="progress-wrap"><div class="progress-label"><span>\${tx('sim.resheni_zadachi')}</span><span id="score"></span></div><div class="progress" role="progressbar" aria-label="\${tx('sim.resheni_zadachi')}" aria-valuemin="0" aria-valuemax="\${lessons.length}"><div id="bar"></div></div></div>
 <nav id="nav" aria-label="\${tx('sim.temi_nav')}"></nav>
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
 <div class="dialog-top row spread"><h2 id="guidetitle">\${tx('sim.spravochnik')}</h2><button class="icon" data-act="close" id="close" aria-label="\${tx('sim.zatvori_spravochnika')}"></button></div>
 <div class="guide-body" id="guideBody"></div>
</dialog>\`;

// ---------------------------------------------------------------- 8-bit computer (asm lesson)
`;

const footer = `
return {
 go: slug => go(Math.max(0, lessons.findIndex(l => l.slug === slug))),
 get lesson() { return topic.slug; },
 destroy() { stop(); ac.abort(); document.body.classList.remove('menu-open'); root.innerHTML = ''; },
};
}
`;

writeFileSync(new URL('src/engines/sim/engine.js', root), header + machine + '\n\n// ---------------------------------------------------------------- engine\n' + engine + footer);
console.log('engine.js written');
