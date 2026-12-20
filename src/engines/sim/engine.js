// "sim" lesson engine: parameters → model rows → prediction → challenge → trade-off.
// Ported from the legacy systems pages (legacy/0*-*.html); markup and behaviour
// are kept identical so tests/parity.test.js can compare against the originals.
import { scoped, lang, collator } from '../../core/i18n.js';
import { ico, num, hex, esc, out, end, bits, list, seqBits, txtrow, seg, defaultDiagram } from './kit.js';

const tx = scoped('ui:');

/**
 * Mount one module into `root`.
 * opts: { mod, lessons (prepared), store, sources, part, title, next, start, onRoute, onModule, onLang, langLabel }
 */
export function mount(root, opts) {
const { mod, lessons, store, sources, part, title, next, seeAlso = () => '', readMore = () => '', start, onRoute = () => {}, onModule = () => {}, onLang = () => {}, home = '#/' } = opts;
const ac = new AbortController(), on = (t, ev, fn) => t.addEventListener(ev, fn, { signal: ac.signal });
const $ = q => root.querySelector(q);
const coll = collator();
const brand = `<a class="brandlink" href="${home}"><span class="logo">${ico('chip',25)}</span>Hardware Lab</a>`;
const allTopics = `<a class="all-topics" href="${home}">${ico('back',18)} ${tx('shell.home')}</a>`;
let active=0,st,playing=0,topic,run,completed=[],mem={},storage=true,guideType='';
const nar=matchMedia('(max-width:680px)');

root.innerHTML=`<div id="shell">
<div id="mobile"></div><div id="mask"></div>
<aside aria-label="${tx('sim.sadarzhanie')}">
 <div class="brand" id="brand"></div>
 ${allTopics}
 <div class="topic-wrap"><div class="group"></div><h2 id="heading"></h2><p id="topic"></p></div><div class="progress-wrap"><div class="progress-label"><span>${tx('sim.resheni_zadachi')}</span><span id="score"></span></div><div class="progress" role="progressbar" aria-label="${tx('sim.resheni_zadachi')}" aria-valuemin="0" aria-valuemax="${lessons.length}"><div id="bar"></div></div></div>
 <nav id="nav" aria-label="${tx('sim.temi_nav')}"></nav>
 <div class="aside-foot" id="saveNote"></div>
</aside>
<main><div class="page">
 <div class="topline"><div id="trail" class="eyebrow"></div><div class="row"><button class="utility" data-act="lang" lang="${opts.langLabel?.code||''}">${opts.langLabel?.text||''}</button><button class="utility" data-act="guide" id="guideBtn"></button></div></div>
 <div id="intro"></div>
 <div id="study"></div>
 <div id="lab"></div>
 <div id="notes"></div>
 <div id="check"></div>
 <div id="bottom" class="bottom"></div>
</div></main>
</div>
<dialog id="guide" aria-labelledby="guidetitle">
 <div class="dialog-top row spread"><h2 id="guidetitle">${tx('sim.spravochnik')}</h2><button class="icon" data-act="close" id="close" aria-label="${tx('sim.zatvori_spravochnika')}"></button></div>
 <div class="guide-body" id="guideBody"></div>
</dialog>`;

// ---------------------------------------------------------------- 8-bit computer (asm lesson)
const examples=[`LOAD R1,10
LOAD R2,20
ADD R3,R1,R2
STORE R3,0xFF
HALT`,`LOAD R1,255
LOAD R2,1
ADD R3,R1,R2
STORE R3,255
HALT`,`LOAD R1,4
LOAD R2,1
ADD R3,R3,R1
SUB R1,R1,R2
JZ 6
JMP 2
STORE R3,255
HALT`,`LOAD R0,7
STORE R0,30
READ R1,30
XOR R3,R1,R0
STORE R3,255
HALT`];
const defaultProgram=examples[0],opnames=['HALT','LOAD','ADD','STORE','SUB','AND','XOR','READ','JMP','JZ','OR'];
let asmText=defaultProgram;
const wiring=[tx("machine.izpravna_shema"),tx("machine.bez_prenos_c4"),tx("machine.bez_zapis_v_ram"),tx("machine.bez_zapis_v_registri")];
const faults=[tx("machine.promeni_svarzvaneto_za_da"),tx("machine.prenosat_ot_bit_3_kam_bit_4"),tx("machine.adresat_i_dannite_sa"),tx("machine.pri_load_read_i_operatsii_na")];
function assemblyPanel(){
 const topics=lessons.filter(l=>l.group===5),n=topics.filter(l=>completed.includes(l.id)).length;
 return `<section class="exercise project"><div class="row spread"><h2>${tx("machine.proverki_na_kompyutara")}</h2><strong>${n} / ${topics.length}</strong></div><div class="mini">${tx("machine.otmetkata_pokazva_uspeshen")}</div><div class="partlist">${topics.map((l,i)=>`<button data-go="${lessons.indexOf(l)}" class="${completed.includes(l.id)?'ok':''}" ${topic===l?'aria-current="true"':''}>${completed.includes(l.id)?'✓':num(i+1)} · ${l.name}</button>`).join('')}</div></section>`;
}
const isALU=op=>[2,4,5,6,10].includes(op);
function assemble(code){
 const rom=[];
 if(code.length>4500)throw Error(tx("machine.nay_mnogo_4500_simvola"));
 code.split(/\r?\n/).forEach((line,i)=>{
  let s=line.split(/[;#]/)[0].trim().toUpperCase();if(!s)return;
  const fail=m=>{throw Error(tx("machine.red")+(i+1)+' · '+m)};
  const [name]=s.split(/\s+/),op=opnames.indexOf(name),rest=s.slice(name.length).trim(),p=rest?rest.split(',').map(x=>x.trim()):[];
  if(op===-1)fail(tx("machine.nepoznata_komanda_vizh"));
  const reg=i=>/^R[0-3]$/.test(p[i])?+p[i][1]:fail(tx("machine.izberi_registar_r0_r1_r2_ili"));
  const val=i=>/^(?:\d+|0X[0-9A-F]+)$/.test(p[i])&&+p[i]<256?+p[i]:fail(tx("machine.ochakva_se_chislo_mezhdu_0_i"));
  const argc=op===0?0:op===8||op===9?1:isALU(op)?3:2;
  if(argc!==p.length)fail(name+tx("machine.ochakva")+argc+tx("machine.operanda_razdelyay_gi_sas"));
  let w=op<<12;if(argc>=2)w|=reg(0)<<10;
  if(argc===3)w|=reg(1)<<8|reg(2)<<6;
  if(argc===2)w|=val(1);if(argc===1)w|=val(0);
  if(rom.length>=256)fail(tx("machine.pametta_pobira_256_komandi"));
  rom.push({w,s,i:i+1});
 });
 if(!rom.length)throw Error(tx("machine.vavedi_pone_edna"));
 return rom;
}
function ALU8(op,x,y,gap=false){
 let c=+(op===4),z=0,chain='';
 for(let i=0;i<8;i++){
 if(i===4&&gap)c=0;
 const a=x>>i&1,b=(y>>i&1)^+(op===4),sum=a^b^c;
 let v=op===5?a&b:op===6?a^b:op===10?a|b:sum;
 c=op===2||op===4?(a&b)|((a^b)&c):0;
 chain=c+chain;z|=v<<i;
 }return {z,c,chain};
}
function execute(code,wire=0){
 const rom=assemble(code),ram=new Uint8Array(256),r=[0,0,0,0],rows=[];
 let pc=0,ip=0,ir=null,z=0,c=0,k=0,halt=false,error='',calc=false,stored=false,addr=255,chain='',stores=0;
 function snap(label,reason,phase){rows.push({label,reason,phase,pc,ip,ir,r:[...r],z,c,k,addr,ram:ram.slice(),chain})}
 snap(tx("machine.gotovnost"),tx("machine.adresite_v_programata"),0);
 while(!halt&&k<256){
  ip=pc;ir=rom[ip];if(!ir){error=tx("machine.nyama_komanda_na_adres")+ip+tx("machine.proveri_prehodite_i_dobavi");break}
  pc=(pc+1)&255;k++;chain='';
  snap(tx("machine.izvlichane")+ip,tx("machine.pc_socheshe_kam_duma",{ip,p0:hex(ir.w,4),pc}),1);
  let w=ir.w,op=w>>12,d=w>>10&3,a=w>>8&3,b=w>>6&3,m=w&255,x=r[a],y=r[b],name=opnames[op],why;
  const dec=isALU(op)?tx("machine.r_i_r_se_podavat_kam_alu",{a,x,b,y,d}):
   op===0?tx("machine.upravlenieto_shte_spre"):op===1?tx("machine.bukvalnata_stoynost_shte",{m,d}):op===3?tx("machine.shte_podadem_r_i_adres_kam",{d,p0:r[d],m}):op===7?tx("machine.podavame_adres_na_ram_za",{m,d}):tx("machine.tseleviyat_adres_e",{m,p0:op===9?tx("machine.proveryavame_z")+z+'.':tx("machine.prehodat_e_bezusloven")});
  if(op===3||op===7)addr=m;
  snap(tx("machine.dekodirane")+name,tx("machine.kod",{p0:bits(op,4),dec}),2);
  if(isALU(op)){
   let ans=ALU8(op,x,y,wire===1);if(wire!==3)r[d]=ans.z;c=ans.c;z=+(ans.z===0);chain=ans.chain;
   if(d===3)calc=op===2&&a===1&&b===2&&Math.min(x,y)===17&&Math.max(x,y)===25;
   why=`${x} ${({2:'+',4:'−',5:'AND',6:'XOR',10:'OR'})[op]} ${y} → R${d} = ${r[d]}. Z = ${z}, C = ${c}. ${op===2&&c?tx("machine.sumata_nadhvarlya_255"):op===4?tx("machine.pri_izvazhdane_c_0_oznachava"):op===2?tx("machine.vseki_prenos_otiva_v"):tx("machine.logicheskite_operatsii")}`;
   if(wire===3)why=tx("machine.alu_dava_no_regwrite_0",{p0:ans.z,d,p1:r[d]});
   if(wire===1&&(op===2||op===4)){
    const expected=ALU8(op,x,y).z;
    why=tx("machine.dolnata_polovina_ne_podava",{x,p0:op===2?'+':'−',y,p1:ans.z,d,expected,p2:expected===ans.z?tx("machine.tezi_vhodove_ne_razkrivat"):tx("machine.tazi_komanda_pokazva_defekta")});
   }
  }else if(op===1||op===7){
   if(d===3)calc=false;if(wire!==3)r[d]=op===1?m:ram[m];
   why=tx("machine.r_priema_flagovete_se",{d,p0:r[d],p1:op===1?tx("machine.ot_instruktsiyata"):tx("machine.ot_ram")+m+']'});
   if(wire===3)why=tx("machine.vhodat_poluchava_no_regwrite",{p0:op===1?m:ram[m],d});
  }else if(op===3){
   if(wire!==2){ram[m]=r[d];stores++;if(m===255)stored=d===3&&calc}
   why=tx("machine.razreshavame_zapis_samo_v",{m,p0:r[d],d});
   if(wire===2)why=tx("machine.r_podava_kam_adres_signalat",{d,p0:r[d],m,p1:ram[m]});
  }else if(op===8||op===9){if(op===8||z)pc=m;why=tx("machine.sledvasht_pc",{p0:op===8?tx("machine.bezusloven_prehod"):z?tx("machine.z_1_i_prehodat_se_izpalnyava"):tx("machine.z_0_prodalzhavame_po_red"),pc})}
  else {halt=true;why=tx("machine.halt_spira_taktovete")+ram[255]+'.'}
  snap((halt?tx("machine.stop"):tx("machine.izpalnenie"))+' · '+name,why,3);
 }
 if(!halt&&!error)error=tx("machine.dostignat_e_limitat_ot_256");
 if(error&&rows.length>1)rows.at(-1).reason+=' '+error;
 return {wire,rows,rom,error,halt,ans:String(ram[255]),ok:wire===0&&halt&&stored&&ram[255]===42,cost:[rom.length*2,k*3],stores};
}
function machineInit(){
 if(!st.cpu){
  try{st.cpu=execute(asmText)}catch{asmText=defaultProgram;st.cpu=execute(asmText)}
  st.draft=asmText;st.wire=0;st.baseline=execute(defaultProgram);st.readAddr=255;st.follow=true;
 }
 machineDraw();
}
const instructions=`<details class="instructions"><summary>${tx("machine.instruktsii_i_kodirane")} ${ico('down',15)}</summary><p>${tx("machine.registri_r0_r3_chisla_ot_0")}</p><div>${[tx("machine.halt_stop"),tx("machine.load_r1_10_konstanta"),tx("machine.add_r3_r1_r2_suma"),tx("machine.store_r3_255_zapis"),tx("machine.sub_r3_r1_r2_razlika"),tx("machine.and_r3_r1_r2_bitovo_i"),tx("machine.xor_r3_r1_r2_izklyuchvashto"),tx("machine.read_r1_255_chetene"),tx("machine.jmp_2_prehod"),tx("machine.jz_7_prehod_pri_z_1"),tx("machine.or_r3_r1_r2_bitovo_ili")].map((m,i)=>`<p><b>${bits(i,4)}</b> · ${m}</p>`).join('')}</div><p>${tx("machine.16_bitova_duma_kod_15_12_d")}</p></details>`;
function machineDraw(){
 run=st.cpu;st.step=Math.min(st.step,run.rows.length-1);
 const t=st.step,max=run.rows.length-1,done=t===max,x=run.rows[t],old=run.rows[Math.max(0,t-1)],y=x.ir,which=st.follow?x.addr:st.readAddr;
 const opts=Array.from(new Set(['0','30','42',run.ans]));
 const changed=x.r.findIndex((v,i)=>v!==old.r[i]);
 const now=changed>=0?changed:(!y||y.w>>12===0?3:y.w>>10&3);
 const partial=st.draft!==asmText;
 const detailsOpen=!!$('#lab .instructions[open]');
 $('#lab').innerHTML=`<section class="labbox"><div class="dark">
 <div class="labhead"><div class="tag">8-bit CPU · RAM 256 B</div><div class="row"><span class="status">${tx("machine.takt_komanda",{t,p0:x.k})}</span>${icoBtn('reset','reset',tx("machine.restartiray_protsesora"))}</div></div>
 <div class="wiring"><div class="segments" role="group" aria-label="${tx("machine.svarzvane_na_shemata")}">${wiring.map((v,i)=>`<button data-wire="${i}" aria-pressed="${st.wire===i}">${v}</button>`).join('')}</div>
 <div class="wirehint">${faults[st.wire]}</div></div>
 <div class="machine"><div><div class="segments">${[tx("machine.suma"),tx("machine.prenos"),tx("machine.tsikal"),'RAM'].map((v,i)=>`<button data-program="${i}" aria-pressed="${st.draft===examples[i]}">${v}</button>`).join('')}</div>
 <label for="asm">${tx("machine.asembler_primeri_i_sobstven")}</label><textarea autocapitalize="off" autocomplete="off" spellcheck="false" id="asm" maxlength="4500">${esc(st.draft)}</textarea><div class="row spread"><button data-act="compile" class="primary">${tx("machine.sglobi_i_zaredi")}</button><span id="dirty" class="tiny">${partial?tx("machine.ima_promeni"):tx("machine.zaredeno")}</span></div><div role="alert" id="asmError" class="fail">${esc(st.buildError||run.error)}</div>${instructions}</div>
 <div>${txtrow(tx("machine.dekoder"),y?tx("machine.red_2")+y.i+tx("machine.adres")+x.ip:tx("machine.nachalo"))}<div class="asmline"><b>${esc(y?y.s:'—')}</b><span>${y?hex(y.w,4)+' · '+bits(y.w,16):tx("machine.ir_prazen")}</span></div>
 ${list([['PC '+x.pc,tx("machine.adres_2"),'on'],['Z '+x.z,tx("machine.nula"),x.z?'on':''],['C '+x.c,tx("machine.prenos_2"),x.c?'warn':'']])}
 ${list(x.r.map((v,i)=>[v,'R'+i,v!==old.r[i]?'on now':i===now?'on':'']))}
 ${txtrow('R'+now+tx("machine.bitove"),hex(x.r[now]))}${seqBits(x.r[now])}
 ${x.chain?txtrow(tx("machine.prenosi_ot_b7_do_b0"),x.chain):''}
 <div class="ramwatch"><label for="watch">${tx("machine.ram_adres")}</label><input id="watch" type="number" min="0" max="255" value="${which}"><strong id="watched">${x.ram[which]}</strong><button class="watchbtn" data-act="follow">${tx("machine.sledi_shinata")}</button></div>
 ${txtrow('RAM[255]',x.ram[255]+' · '+hex(x.ram[255]))}</div></div>
 <div class="path">${[tx("machine.izvlichane_2"),tx("machine.dekodirane_2"),tx("machine.izpalnenie")].map((n,i)=>`<button data-phase="${i+1}" ${x.phase===i+1?'aria-current="step"':''}><span>0${i+1}</span> ${n}</button>`).join('')}</div>
 </div><div class="stepbody"><div class="msg" aria-live="polite"><h3>${esc(x.label)}</h3><p>${esc(x.reason)}</p></div>
 <span class="tiny">${t?(st.whole?tx("machine.nachalo_sega"):tx("machine.predi_sled")):tx("machine.nachalno_sastoyanie")}</span>${compare(['PC','R'+now,'RAM['+which+']'],[old.pc,old.r[now],old.ram[which]],[x.pc,x.r[now],x.ram[which]],[0,0,0])}
 ${run.halt?predict('RAM[255]',run.ans,opts,done):tx("machine.bez_uspeshno_spirane_nyama")}
 <div class="row spread"><button class="utility" data-act="prevop" ${!t?'disabled':''}>${tx("machine.predishna_komanda")}</button><button class="utility" data-act="nextop" ${done?'disabled':''}>${tx("machine.tsyala_komanda")}</button></div>
 ${playback(t,max)}</div></section>`;
 if(detailsOpen)$('#lab .instructions').open=true;
 $('#notes').innerHTML=challenge(topic,done)+tradeBox([tx("machine.kod_b"),tx("machine.taktove"),tx("machine.tsikalat_mozhe_da_sakrati")],st.baseline.cost,run.cost,wiring[st.baseline.wire]+' · '+st.baseline.rom.length+tx("machine.dumi_ram_255")+st.baseline.ans,wiring[run.wire]+' · '+run.rom.length+tx("machine.dumi_ram_255_2")+(done?'= '+run.ans:tx("machine.sled_izpalnenie")))+
 `<details class="machinecode"><summary>${tx("machine.programna_pamet_dumi",{p0:run.rom.length})} ${ico('down')}</summary>${run.rom.map((ins,i)=>`<p class="${y===ins?'good':''}">${hex(i)} · ${hex(ins.w,4)} · ${esc(ins.s)}</p>`).join('')}</details>`;
 $('#check').innerHTML=assemblyPanel();
}
function compile(src){
 st.draft=src;st.buildError='';st.checked=false;
 try{st.cpu=execute(src,st.wire);asmText=src;st.guess=null;st.step=0;save();return true}catch(e){st.buildError=e.message+tx("machine.predishniyat_kod_ostava");return false}
}
function machineAction(ds){
 const a=ds.act;
 if(ds.wire!=null){
  st.wire=+ds.wire;st.cpu=execute(asmText,st.wire);st.step=0;st.guess=null;st.checked=false;
 }
 else if(ds.program!=null){compile(examples[+ds.program])}
 else if(ds.phase!=null){move(Math.floor((Math.max(1,st.step)-1)/3)*3+Number(ds.phase));return true}
 else if(a==='compile'){compile(st.draft)}
 else if(a==='follow'){st.follow=true}
 else if(a==='nextop'||a==='prevop'){move(a==='nextop'?3*(1+Math.floor(st.step/3)):3*Math.floor((st.step-1)/3));return true}
 else if(a==='reset'){move(0);return true}
 else if(a==='baseline'){st.baseline=run}
 else if(a==='verify'){
  if(st.draft!==asmText&&!compile(st.draft)){machineDraw();return true}
  st.step=st.cpu.rows.length-1;st.passed=st.cpu.ok;st.checked=true;st.reason=st.cpu.error||(st.wire?tx("machine.vazstanovi_izpravnata_shema"):tx("machine.proveri_r1_r2_add_v_r3_i"));
  if(st.passed)finish();
 }else return false;
 machineDraw();return true;
}
on(document,'input',e=>{
 if(e.target.id==='asm'){
  stop();st.draft=e.target.value;st.buildError='';$('#asmError').textContent='';$('#dirty').textContent=st.draft!==asmText?tx("machine.promeni_sglobi_otnovo"):tx("machine.zaredeno");
 }
 if(e.target.id==='watch'){
 const x=e.target.valueAsNumber;if(x>=0&&x<=255&&Number.isInteger(x)){st.follow=false;st.readAddr=x;$('#watched').textContent=run.rows[st.step].ram[x]}else $('#watched').textContent='—';
 }
});
on(document,'change',e=>{if(e.target.id==='watch'&&topic.id==='asm'){const i=st.follow?run.rows[st.step].addr:st.readAddr;e.target.value=i;$('#watched').textContent=run.rows[st.step].ram[i]}});

// ---------------------------------------------------------------- engine
let annotations={};
const noteTopics=()=>lessons.filter(l=>(annotations[l.id]||'').trim());
function noteStats(){
 const n=noteTopics().length;
 for(const v of root.querySelectorAll('[data-act="saveNotes"]')){
  v.textContent=tx("notes.export")+n;v.disabled=!n;
 }
 const status=$('#noteStatus');if(status)status.textContent=storage?tx("notes.stored"):tx("notes.not_stored");
}
function notePanel(){
 $('#feedback').innerHTML=`<details><summary>${ico('book',16)} ${tx("notes.title",{p0:(annotations[topic.id]||'').trim()?'· 1':''})}<span class="chev">${ico('down',16)}</span></summary>
 <label for="thought">${tx("notes.prompt")}</label><textarea id="thought" rows="3" maxlength="4000" placeholder="${tx("notes.placeholder")}"></textarea>
 <div class="row spread"><span class="mini" id="noteStatus"></span><button class="utility" data-act="saveNotes"></button></div></details>`;
 $('#thought').value=annotations[topic.id]||'';
 $('#thought').oninput=e=>{annotations[topic.id]=e.target.value;save();noteStats()};
 noteStats();
}
function recap(){
 const {takeaways,where,quiz}=topic,k=mod+'/'+topic.slug,more=readMore(topic.slug);
 if(!takeaways&&!where&&!quiz&&!more){$('#recap').innerHTML='';return}
 const chosen=store.get().answers[k],right=quiz&&chosen===quiz.answer;
 $('#recap').innerHTML=`<section class="recap">${takeaways?`<h2>${tx("lesson.takeaways")}</h2><ul class="takeaways">${takeaways.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${where?`<p class="where"><strong>${tx("lesson.where")}</strong> ${where}</p>`:''}${more}</section>`+(quiz?`<section class="check quiz" aria-label="${tx("lesson.quiz")}">
 <div class="row spread"><div class="tag">${right?tx("lesson.solved"):tx("lesson.quiz")}</div></div>
 <div class="question">${quiz.question}</div>
 <div class="options">${quiz.options.map((x,i)=>`<button data-answer="${i}" aria-pressed="${i===chosen}" class="choice ${chosen===i?(right?'correct':'wrong'):''}"><span class="letter">${chosen===i?ico(right?'tick':'cross',15):'ABCD'[i]}</span><span>${x}</span></button>`).join('')}</div>
 <div aria-live="polite">${chosen===undefined?'':`<div class="qfeedback ${right?'':'again'}"><strong>${right?tx("lesson.right"):tx("lesson.again")}</strong> ${quiz.feedback[chosen]}</div>`}</div>
 </section>`:'');
}
function saveNotes(){
 const items=noteTopics();if(!items.length)return;
 const report=items.map(l=>l.label+' · '+l.title+'\n'+annotations[l.id].trim()).join('\n\n');
 const url=URL.createObjectURL(new Blob([tx("notes.file_header")+report+'\n'],{type:'text/plain;charset=utf-8'}));
 const el=document.createElement('a');el.href=url;el.download='hardware-notes-'+lang()+'.txt';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
const groups=[...new Set(lessons.map(l=>l.group))];
const terms=lessons.flatMap((l,i)=>l.terms.map(([name,def,ex])=>({name,def,ex,i})));
// Glossary names read "Term (English term)"; the lesson's term buttons show the short part only.
const short=name=>name.replace(/\s*\([^)]*\)$/,'');
const termBtn=x=>`<button class="term" data-term="${terms.indexOf(x)}" title="${x.name}">${ico('book',15)}${short(x.name)}</button>`;
const fresh=l=>({args:l.inputs.map(()=>0),base:l.inputs.map(()=>0),step:0,guess:null,checked:false,open:false});
function save(){
 storage=store.update(d=>{
  d.last[mod]=topic.slug;
  d.recent=mod+'/'+topic.slug;
  for(const l of lessons){const k=mod+'/'+l.slug,n=annotations[l.id];
   if(completed.includes(l.id))d.done[k]=1;else delete d.done[k];
   if(n&&n.trim())d.notes[k]=n;else delete d.notes[k]}
  if(lessons.some(l=>l.id==='asm'))d.code=asmText===defaultProgram?null:asmText;
 });
 $('#saveNote').textContent=storage?tx("sim.napredakat_se_pazi_v_tozi"):tx("sim.napredakat_se_pazi_do");
}
function readProgress(){
 const x=store.get(),k=l=>mod+'/'+l.slug;
 completed=lessons.filter(l=>x.done[k(l)]).map(l=>l.id);
 annotations=Object.fromEntries(lessons.filter(l=>x.notes[k(l)]).map(l=>[l.id,x.notes[k(l)]]));
 if(x.code&&lessons.some(l=>l.id==='asm'))asmText=x.code;
 active=Math.max(0,lessons.findIndex(l=>l.slug===(start||x.last[mod])));
}
function nav(){
 const n=lessons.filter(l=>completed.includes(l.id)).length;
 $('#score').textContent=n+' / '+lessons.length;
 $('#bar').style.width=n/lessons.length*100+'%';$('.progress').setAttribute('aria-valuemax',lessons.length);$('.progress').setAttribute('aria-valuenow',n);
 $('#mobile').innerHTML=`${allTopics}<button class="utility" data-act="menu" aria-controls="nav">${ico('menu')} ${tx("sim.temi",{n,p0:lessons.length})}</button>`;
 $('#nav').innerHTML=groups.map(g=>`<details ${topic.group===g?'open':''}><summary><span>${part}</span><span>${title}</span>${ico('down',15)}</summary>${lessons.map((l,i)=>l.group!==g?'':`<button class="nav-btn" data-go="${i}" ${i===active?'aria-current="page"':''}><span class="nav-num">${l.label}</span>${l.name}${completed.includes(l.id)?`<span class="nav-done">${ico('check',15)}</span>`:''}</button>`).join('')}</details>`).join('')+`<div class="navsearch"><button class="utility" data-act="review">${ico('target',16)} ${tx("sim.zadachi")}</button><button class="utility" data-act="find">${ico('menu',15)} ${tx("sim.tarsi")}</button></div>`;
 const a=$('#nav [aria-current]'),side=$('aside');if(a&&a.offsetTop+a.clientHeight>side.scrollTop+side.clientHeight-70)side.scrollTop=Math.max(0,a.offsetTop-175);
}
function menu(on){
 document.body.classList.toggle('menu-open',on);$('main').inert=on;$('#mobile').inert=on;
 if(on)$('#nav [aria-current]').focus();else if(innerWidth<=900)$('#mobile .utility').focus({preventScroll:true});
}
function finish(){
 if(!completed.includes(topic.id)){completed.push(topic.id);save();nav()}
}
function go(n,first=false){
 stop();if($('#guide').open)$('#guide').close();
 if(document.body.classList.contains('menu-open'))menu(false);
 active=Math.max(0,Math.min(lessons.length-1,n));topic=lessons[active];st=mem[topic.id]??=fresh(topic);
 save();nav();onRoute(topic.slug);
 $('#trail').innerHTML=`<span>${tx("shell.part")} ${part} · ${topic.label}</span><span class="line"></span><span class="topic">${title}</span>`;
 $('#intro').innerHTML=`<h1 tabindex="-1">${topic.title}</h1>
 <div class="theory"><details open><summary>${ico('book',16)} ${tx("sim.teoriya")} <span class="chev">${ico('down',16)}</span></summary>${topic.core?`<p>${topic.core}</p>${topic.assume?`<p class="assume"><strong>${tx("lesson.assume")}</strong> ${topic.assume}</p>`:''}`:`<p>${topic.theory}</p>`}</details></div>
 <div class="termbar">${terms.filter(t=>t.i===active).map(termBtn).join('')}${topic.sample?`<button class="term" data-act="example">${ico('code',16)} ${tx("sim.primer")}</button>`:''}</div>${seeAlso(topic.slug)}`;
 $('#notes').innerHTML='';$('#check').innerHTML='';
 opts.study?.($('#study'),topic.slug);
 notePanel();recap();
 $('#bottom').innerHTML=(active?`<button class="back" data-go="${active-1}">${ico('back')} ${tx("sim.nazad")}</button>`:'')+(active+1<lessons.length?`<button class="forward" data-go="${active+1}">${tx("sim.napred",{p0:lessons[active+1].name})} ${ico('arrow',16)}</button>`:next?`<button class="forward" data-act="nextModule">${tx("shell.next_part",{name:next.title})} ${ico('arrow')}</button>`:`<button class="forward" data-act="review">${tx("sim.rezultati")} ${ico('arrow')}</button>`);
 if(topic.id==='asm')machineInit();else draw();
 if(!first){window.scrollTo(0,0);$('#intro h1').focus({preventScroll:true})}
}
const curBtn=()=>document.activeElement?.closest('button')?.outerHTML||'';
function focused(selector){
 const el=selector?$(selector):null;if(el&&!el.disabled)el.focus({preventScroll:true});
}
function compare(fields,old,cur,first){
 if(st.whole&&first)old=first;
 const button=st.step>1?`<button class="period" data-act="span" aria-pressed="${!!st.whole}">${st.whole?tx("sim.sravni_s_predishnata_stapka"):tx("sim.sravni_s_nachaloto")}</button>`:'';
 
 return `<div><div class="compare">${fields.map((f,i)=>{
 const v=esc(out(cur[i])),x=esc(out(old[i]));
 return `<div class="${x===v?'':'diff'}"><span>${f}</span><b>${x!==v?`<span class="before">${x}</span> <i>→</i> ${v}`:v}</b></div>`;
 }).join('')}</div>${button}</div>`;
}
const settings=(l,params)=>`<div class="settings">${l.inputs.map(([name,...options],i)=>`<div class="field"><span>${name}</span>${seg(i,options,params[i],name)}</div>`).join('')}</div>`;
const icoBtn=(act,icon,hint,off=false)=>`<button class="icon" data-act="${act}" aria-label="${hint}" title="${hint}" ${off?'disabled':''}>${ico(icon,17)}</button>`;
function playback(i,max){
 return `<div class="actions">${icoBtn('rewind','reset',tx("sim.kam_nachaloto"),!i&&!playing)}${icoBtn('prev','back',tx("sim.nazad_s_edna_stapka"),!i)}${icoBtn('play',playing?'pause':'play',playing?tx("sim.pauza"):tx("sim.avtomatichno_izpalnenie")) }${icoBtn('end','end',tx("sim.kam_rezultata"),i===max)}<button class="primary" data-act="next">${i===max?tx("sim.otnachalo"):i?tx("sim.napred_2"):tx("sim.start")} ${ico(i===max?'reset':'arrow',16)}</button></div>`;
}
function predict(question,answer,options,hasRun){
 let pool=options.filter(v=>v!==answer),start=pool.length?options.indexOf(answer)%pool.length:0;let others=pool.slice(start).concat(pool.slice(0,start)).slice(0,2);
 const choices=[...others,answer].sort(coll.compare);
 if(hasRun){
 if(st.guess===null)return `<div class="mini">${tx("sim.izpalneno_bez_prognoza")} <button class="text-btn" data-act="rewind">${tx("sim.nov_opit")}</button></div>`;
 const ok=st.guess===answer;
 return `<div class="pred"><span class="${ok?'good':'bad'}">${ok?tx("sim.vyarna_prognoza"):tx("sim.prognozata_ti_beshe")+esc(st.guess)} · ${question} → ${esc(answer)}</span><span class="mini">${tx("sim.varni_edna_stapka_nazad_za")}</span></div>`;
 }
 if(st.step)return st.guess===null?'':`<span class="mini">${tx("sim.tvoyata_prognoza_za_e",{question})} <b>${esc(st.guess)}</b>${tx("sim.proveri_ya_v_kraya")}</span>`;
 return `<div class="pred"><b>${tx("sim.kakvo_predvizhdash_za_v",{question})}</b><div class="answers">${choices.map(x=>`<button data-predict="${esc(x)}" aria-pressed="${st.guess===x}">${esc(x)}</button>`).join('')}<span class="mini">${st.guess===null?tx("sim.izberi_otgovor_predi_starta"):tx("sim.izpalni_opita_za_da")}</span></div></div>`;
}
function tradeBox(info,cost0,cost1,ref,live){
 return `<section class="trade"><div class="row spread"><h2>${tx("sim.kakvo_pechelish_i_kakvo")}</h2><button class="utility" data-act="baseline">${ico('tick',15)} ${tx("sim.zapazi_za_sravnenie")}</button></div>
 <div class="mini">A · ${esc(ref)}<br>${tx("sim.b",{p0:esc(live)})}</div>
 <div class="pairs">${info.slice(0,2).map((name,i)=>`<div><strong>${name}</strong>${[cost0[i],cost1[i]].map((v,j)=>`<div class="mline">${j?tx("sim.b_2"):'A'}<div class="progress"><div class="${j?'':'ref'}" style="width:${100*v/Math.max(cost0[i],cost1[i],.001)}%"></div></div><strong>${out(v)}</strong></div>`).join('')}</div>`).join('')}</div><p>${info[2]}</p><div class="mini">${tx("sim.sravnenieto_e_za_tseliya")}</div></section>`;
}
function challenge(l,done){
 const prev=completed.includes(l.id);
 let detail='';
 if(st.checked&&!st.passed&&l.test){
 const candidates=l.combos.filter(l.test).map(v=>v.flatMap((x,i)=>x===st.args[i]?[]:[l.inputs[i][0]])).sort((a,b)=>a.length-b.length);
 detail=tx("sim.proveri")+candidates[0].map(v=>'„'+v+'“').join(tx("sim.i"))+tx("sim.sravni_rezultata_s_uslovieto");
 }
 return `<section class="exercise"><div class="challengeHead"><div class="tag">${ico('target')} ${tx("sim.samostoyatelna_zadacha")}</div>${prev?tx("sim.reshena"):''}</div>
 <p>${l.target}</p><div class="row"><button class="primary" data-act="verify">${done?tx("sim.proveri_reshenieto"):tx("sim.izpalni_i_proveri")}</button><button class="text-btn" data-act="hint">${st.open?tx("sim.skriy_podskazkata"):tx("sim.podskazka")}</button></div>${st.open?`<p class="example">${l.hint}</p>`:''}
 <div role="status">${st.checked?st.passed?tx("sim.uspya_vsichki_usloviya_sa"):`<p class="bad">${tx("sim.oshte_ne",{p0:st.reason||detail})}</p>`:''}</div></section>`;
}
function draw(){
 if(topic.id==='asm'){machineDraw();return}
 const a=st.args,l=topic;run=l.model(...a);
 const rows=run.rows,max=rows.length-1,t=st.step=Math.min(st.step,max),item=rows[t],prior=rows[Math.max(0,t-1)],done=t===max;
 const dark=`<div class="dark"><div class="labhead"><div class="tag">${l.name}</div><div class="row"><span class="status">${t?tx("sim.stapka",{t,max}):tx("sim.gotovnost")}</span>${icoBtn('reset','reset',tx("sim.varni_nachalnite_nastroyki"))}</div></div>
 ${settings(l,a)}<div class="draw">${l.visual?l.visual(a,t,rows):(l.diagram||defaultDiagram)(l,a,t,rows,run)}</div>
 <div class="path">${rows.map(([name],i)=>`<button class="${i<t?'trail':''}" data-step="${i}" ${i===t?'aria-current="step"':''}><span>${num(i)}</span>${name}</button>`).join('')}</div></div>`;
 $('#lab').innerHTML=`<section class="labbox">${dark}<div class="stepbody">
 <div class="msg" aria-live="${playing?'off':'polite'}"><h3>${item[0]}</h3><p>${item[1]}</p></div>
 <div class="row spread"><span class="tiny">${t?tx("sim.predi_sled"):tx("sim.nachalno_sastoyanie")}</span><span class="nowstep">${t?num(st.whole?0:t-1)+' → '+num(t):'00'}</span></div>
 ${compare(l.fields,prior.slice(2),item.slice(2),rows[0].slice(2))}
 ${predict(l.fields[2],String(out(end(run)[4])),l.answers,done)}
 ${playback(t,max)}</div></section>`;
 const desc=x=>l.inputs.map((v,i)=>v[x[i]+1]).join(' · ');
 $('#notes').innerHTML=challenge(l,done)+tradeBox(l.trade,l.model(...st.base).cost,run.cost,desc(st.base),desc(st.args));
 if(l.group===5)$('#check').innerHTML=assemblyPanel();
}
function stop(){if(playing){clearInterval(playing);playing=0}}
function move(step){
 st.checked=false;
 st.step=Math.max(0,Math.min(run.rows.length-1,step));if(!st.step)st.guess=null;
 if(st.step===run.rows.length-1)stop();draw();
}
function play(){
 if(playing){stop();draw();return}
 if(st.step===run.rows.length-1)move(0);
 playing=setInterval(()=>move(st.step+1),topic.id==='asm'?950:2600);draw();
}
function showGuide(mode,index=null){
 const modal=$('#guide');guideType=mode;
 const term=x=>`<dt>${x.name}</dt><dd>${x.def}<p class="example"><strong>${tx("sim.primer")}</strong> · ${x.ex}</p></dd>`;
 const details=(title,body)=>`<details><summary>${title}${ico('down')}</summary>${body}</details>`;
 let title=tx("sim.spravochnik"),body='';
 if(mode==='term'){
 const x=terms[index];title=x.name;body=`<dl>${term(x)}</dl><button class="text-btn" data-act="guide">${tx("sim.kam_rechnika")}</button>`;
 }else if(mode==='example'){
 title=topic.name;body=`<pre class="src-code">${esc(topic.sample)}</pre><p>${tx("sim.primer_kam_temata_promeni")}</p>`;
 }else if(mode==='review'){
 title=tx("sim.zadachi_za_samoproverka");body=`<button class="utility" data-act="saveNotes"></button><p>${tx("sim.natisni_tema_za_da_otvorish")}</p>`+lessons.map((l,i)=>`<button class="nav-btn" data-go="${i}">${completed.includes(l.id)?ico('check'):ico('target')} ${l.label} · ${l.name}</button>`).join('')+details(tx("sim.zapazvane_i_nulirane"),`<p>${tx("sim.pazyat_se_reshenite_zadachi")}</p><button class="text-btn" data-act="clear">${tx("sim.nuliray_napredaka_v_tozi")}</button><div id="confirm" hidden><p>${tx("sim.shte_se_iztriyat_otmetkite_i")}</p><button class="secondary" data-act="clearall">${tx("sim.potvarzhdavam")}</button></div>`);
 }else{
 body=`<p>${tx("sim.parvo_procheti_teoriyata")}</p>`+
 details(tx("sim.iztochnitsi_i_granitsi"),`<p>${tx("sim.simulatsiite_sa_oprosteni")}</p><ul>${sources.map(({label:a,url:b})=>`<li><a href="${b}" rel="noopener noreferrer" target="_blank">${a}</a></li>`).join('')}</ul>`)+
 `<input type="search" id="search" placeholder="${tx("sim.tarsi_tema_ili_termin")}" aria-label="${tx("sim.tarsi")}"><div id="results"></div>`;
 }
 $('#guidetitle').textContent=title;$('#guideBody').innerHTML=body;
 if(mode==='review')noteStats();if(!modal.open)modal.showModal();modal.scrollTop=0;
 if($('#search')){
 const update=()=>{const q=$('#search').value.toLowerCase().trim();$('#results').innerHTML=lessons.map((l,i)=>{
 const glossary=terms.filter(t=>t.i===i);if(![l.name,l.title,l.theory,l.core,l.assume,...glossary.flatMap(x=>[x.name,x.def])].join(' ').toLowerCase().includes(q))return '';
 return details(l.label+' · '+l.name,`<button class="text-btn" data-go="${i}">${tx("sim.otvori_temata")}</button><dl>${glossary.map(term).join('')}</dl>`)
 }).join('')||tx("sim.nyama_savpadeniya")};$('#search').oninput=update;update();if(mode==='find')$('#search').focus();
 }
}
on(document,'click',e=>{
 if(e.target===$('#mask')){menu(false);return}
 const button=e.target.closest('button');if(!button||button.disabled)return;
 const ds=button.dataset,a=ds.act,sel=Object.entries(ds).map(([k,v])=>'[data-'+k+'="'+CSS.escape(v)+'"]').join('');
 if(a==='play'){play();focused(sel);return}
 if(a==='nextModule'){onModule(next.slug);return}
 if(a==='lang'){onLang();return}
 const was=!!playing;stop();
 if(ds.go!=null){go(+ds.go);return}
 if(was&&!button.closest('#lab'))draw();
 if(a==='span'){st.whole=!st.whole;draw();focused(sel);return}
 if(a==='menu'){menu(true);return}
 if(a==='close'){$('#guide').close();return}
 if(a==='saveNotes'){saveNotes();return}
 if(a==='clear'){$('#confirm').hidden=false;return}
 if(a==='clearall'){completed=[];mem={};asmText=defaultProgram;go(0);return}
 if(['guide','review','find','example'].includes(a)){if(document.body.classList.contains('menu-open'))menu(false);showGuide(a);return}
 if(ds.term!=null){showGuide('term',+ds.term);return}
 if(ds.answer!=null&&topic.quiz){const n=+ds.answer;store.update(d=>{d.answers[mod+'/'+topic.slug]=n});recap();$('#recap [data-answer="'+n+'"]')?.focus({preventScroll:true});return}
 if(topic.id==='asm'&&machineAction(ds))return;
 if(ds.opt!=null){st.args[+ds.opt]=+ds.val;st.guess=null;st.checked=false;st.step=0;draw()}
 else if(ds.predict!=null){st.guess=ds.predict;draw()}
 else if(ds.step!=null)move(+ds.step);
 else if(a==='reset'){st=mem[topic.id]=fresh(topic);draw()}
 else if(a==='next')move(st.step===run.rows.length-1?0:st.step+1);
 else if(a==='prev')move(st.step-1);
 else if(a==='end')move(run.rows.length-1);
 else if(a==='rewind')move(0);
 else if(a==='hint'){st.open=!st.open;draw()}
 else if(a==='baseline'){st.base=[...st.args];draw()}
 else if(a==='verify'){
 st.step=run.rows.length-1;st.checked=true;st.passed=topic.test(st.args);
 if(st.passed)finish();draw();
 }
 if(sel)focused(sel);
});
on(document,'keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open'))menu(false)});
on(document,'visibilitychange',()=>{if(document.hidden&&playing){stop();draw()}});
on(nar,'change',()=>{if(topic.id!=='asm')draw()});
on(matchMedia('(min-width:901px)'),'change',e=>{if(e.matches&&document.body.classList.contains('menu-open'))menu(false)});
$('#brand').innerHTML=brand;
$('.topic-wrap .group').textContent=tx("shell.part")+' '+part;
$('#heading').textContent=title;
$('#topic').textContent=tx("sim.interaktivni_temi",{n:lessons.length});
$('#guideBtn').innerHTML=ico('book',17)+tx("sim.rechnik");
$('#close').innerHTML=ico('cross');
readProgress();
$('#bottom').insertAdjacentHTML('beforebegin','<div id="recap"></div><div id="feedback"></div>');
go(active,true);
return {
 go: slug => go(Math.max(0, lessons.findIndex(l => l.slug === slug))),
 get lesson() { return topic.slug; },
 destroy() { stop(); ac.abort(); document.body.classList.remove('menu-open'); root.innerHTML = ''; },
};
}
