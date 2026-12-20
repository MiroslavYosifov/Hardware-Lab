// Lessons of module "cpu". Text lives in src/content/<lang>/cpu.json.
// define(E) runs on every mount; E holds the lab engine's helpers (see engines/lab/engine.js).
import { addExperiments, experimentFields } from '../experiments.js';
import models from './models.js';
export default function define(E) {
const {ico,num,arr,hex,fmt,lessons,narrow,segment,range,stats,ib,reset,tools,strip,box,panel,more,svg,band,legend,M,G,B,W,D,F,N,rect,dot,line,txt,defs,pins,screw,pad,stack,row,label,cue,status,sbar,controls,stage,code,p,sel,nodes,duo,track,route,table,stepHead,ticks,defaultQ,lesson,welcome}=E;
const tx=E.tx;
let s;E.bind(v=>{s=v});
const course={
 topic:tx("course.topic"),
 terms:[[tx("course.terms.0.0"),tx("course.terms.0.1")],[tx("course.terms.1.0"),tx("course.terms.1.1")],[tx("course.terms.2.0"),tx("course.terms.2.1")],['IPC · CPI',tx("course.terms.3.1")],[tx("course.terms.4.0"),tx("course.terms.4.1")]],
 refs:[['MIT · Pipelining the Beta','https://computationstructures.org/lectures/pbeta/pbeta.html'],[tx("course.refs.1.0"),'https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html'],['MDN · Atomics.add','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add']],
 final:[tx("course.final.0"),tx("course.final.1"),tx("course.final.2")]
};
function core(t){
 const sm=narrow.matches;
 const units=[['L1-I',75,46,129,54],['DECODE',234,46,151,54],['REG',75,142,129,55],['ALU',234,142,151,55],['PC',423,46,100,54]];
 return svg(600,265,tx("_.logicheska_shema_na_yadro_s"),defs+
 arr(2,i=>pins(59,10+229*i,60,8,4,16))+rect(27,21,546,224,'url(#pcb)','#84b49f',12,2)+rect(46,31,507,183,'url(#chip)','#3a625f',8)+
 line('M423 67H402V36H138V45 M205 73H232 M304 101v20H138v20 M205 169H234 M386 169H451V101','#698f8c',3)+
 units.map(([l,x,y,w,h],i)=>rect(x,y,w,h,t===i?'#28635a':N,t===i?M:'#4c696a',7,2)+txt(x+w/2,y+34,l,t===i?M:W,sm?23:19)).join('')+
 txt(95,127,t>=2?'7 + 5':'R1 R2',t===2?M:D,18)+txt(473,147,'R3',D,20)+txt(473,184,t>=4?'12':'—',t===4?M:W,26)+
 txt(300,235,['FETCH','ADD R3, R1, R2','R1 = 7   R2 = 5','ALU → 12','R3 = 12'][t],M,sm?21:17)+
 line(['M423 67H402V36H138V45','M205 73H232','M304 101v20H138v20','M205 169H234','M386 169H448'][t],M,3,true),'diagram');
}
welcome(tx("inside-the-core.name"),tx("inside-the-core.title"),tx("inside-the-core.lead"),core,[
 [tx("inside-the-core.phases.0.label"),'1 · Fetch',tx("inside-the-core.phases.0.text")],
 [tx("inside-the-core.phases.1.label"),'2 · Decode',tx("inside-the-core.phases.1.text")],
 [tx("inside-the-core.phases.2.label"),tx("inside-the-core.phases.2.title"),tx("inside-the-core.phases.2.text")],
 ['ALU',tx("inside-the-core.phases.3.title"),tx("inside-the-core.phases.3.text")],
 [tx("inside-the-core.phases.4.label"),tx("inside-the-core.phases.4.title"),tx("inside-the-core.phases.4.text")]
 ],[tx("inside-the-core.why.title"),tx("inside-the-core.why.body")],
 tx("inside-the-core.try"),
 [tx("inside-the-core.extra.title"),p('<pre>function add(a, b) { return a + b }</pre>',tx("inside-the-core.extra.body.1"),tx("inside-the-core.extra.body.2"))],
 defaultQ(tx("inside-the-core.quiz.question"),['LOAD','ADD','STORE'],2,tx("inside-the-core.quiz.feedback.0"),tx("inside-the-core.quiz.feedback.1"),tx("inside-the-core.quiz.feedback.2")));
lesson(tx("pipeline.name"),tx("pipeline.title"),tx("pipeline.lead"),
 {step:0,order:0},()=>{
 const {step:t,order:o}=s,rows=o?[['LOAD R1','FDEMW..'],['XOR R6','.FDEMW.'],['ADD R3','..FDEMW']]:[['LOAD R1','FDEMW...'],['ADD R3','.FDDEMW.'],['XOR R6','..FFDEMW']],n=o?7:8;
 const colors={F:'#264550',D:'#3e5475',E:'#235549',M:'#624d32',W:'#38544f'};
 const pic=svg(525,165,tx("pipeline.tri_instruktsii_za")+n+tx("pipeline.takta_aktiven_takt")+t,arr(n,j=>txt(140+48*j,21,j+1,t===j+1?M:D,18))+rows.map(([inst,seq],i)=>txt(6,56+41*i,inst,W,19,'start')+arr(n,j=>{
 const c=seq[j],stall=!o&&j===3&&i>0,cur=t===j+1;
 return rect(119+48*j,32+41*i,42,35,c==='.'?N:colors[c],cur?M:stall?G:'none',5,2)+txt(140+48*j,56+41*i,c==='.'?'·':c,stall?G:cur?M:t>j?W:D,19);
 })).join(''),'diagram');
 const count=rows.filter(([,a])=>a.indexOf('W')<t).length;
 return box(stack(row(sel('order',[tx("pipeline.zavisimi_edna_sled_druga"),tx("pipeline.xor_mezhdu_tyah")],tx("pipeline.podredba")),status(tx("pipeline.takt")+t+' / '+n)),stage(pic+cue(tx("pipeline.f_izvlichane_d_dekodirane_e"))),code(o?'LOAD R1, [A] → XOR R6, R4, R5 → ADD R3, R1, R2':'LOAD R1, [A] → ADD R3, R1, R2 → XOR R6, R4, R5'),stats([tx("pipeline.priklyuchili"),count+' / 3'],[tx("pipeline.prazni_taktove"),!o&&t>=4?1:0,'gold'],[tx("pipeline.obshta_dalzhina"),n+tx("pipeline.takta"),'mint'])),
 t===0?tx("pipeline.prognoza_za_tseliya_konveyer"):t===n?tx("pipeline.trite_instruktsii"):t===4&&!o?tx("pipeline.add_chaka_stoynostta_na_r1"):tx("pipeline.takt")+t,
 t===0?tx("pipeline.premini_do_takt_4_v_tozi"):t===4?(o?tx("pipeline.xor_zaema_e_add_shte"):tx("pipeline.add_ostava_v_d_a_xor_v_f")):t===n?tx("pipeline.pri_tazi_podredba_3",{n,p0:fmt(3/n)}):rows.map(([a,v])=>a+' · '+v[t-1]).filter(x=>!x.endsWith('.')).join('　'),tools(n,{fast:true}));
 },[tx("pipeline.why.title"),tx("pipeline.why.body")],
 tx("pipeline.try"),
 [tx("pipeline.extra.title"),p(tx("pipeline.extra.body.0"),tx("pipeline.extra.body.1"))],
 defaultQ(tx("pipeline.quiz.question"),['8','5','20'],0,tx("pipeline.quiz.feedback.0"),tx("pipeline.quiz.feedback.1"),tx("pipeline.quiz.feedback.2")),{max:()=>s.order?7:8,delay:1800});
function guesses(){
 const seq=['111111000000','101010101010','111011101110'][s.mode];
 let x=s.bits===1?0:1;
 return [...seq].map(v=>{const guess=x>=(s.bits===1?1:2),hit=+guess===+v,old=x;x=s.bits===1?+v:Math.max(0,Math.min(3,x+(+v?1:-1)));return {v:+v,hit,guess:+guess,x,old}});
}
lesson(tx("branch-prediction.name"),tx("branch-prediction.title"),tx("branch-prediction.lead"),
 {mode:0,step:0,bits:1,penalty:4},()=>{
 const {step:t,bits:b}=s,h=guesses(),past=h.slice(0,t),e=past.at(-1),miss=past.filter(x=>!x.hit).length,cur=e?.x??(b-1);
 return box(stack(row(sel('mode',[tx("branch-prediction.na_grupi"),tx("branch-prediction.reduvane"),tx("branch-prediction.tsikal")],tx("branch-prediction.vhod")),sel('bits',[[1,tx("branch-prediction.1_bit")],[2,tx("branch-prediction.2_bita")]],tx("branch-prediction.prediktor"))),range("penalty",tx("branch-prediction.penalty"),1,20),sbar(tx("branch-prediction.realen_rezultat_1_oznachava"),t+' / 12'),strip(h.map(x=>x.v),past.map(x=>x.hit?'hit':'miss')),legend([tx("branch-prediction.vyarno"),'green'],[tx("branch-prediction.greshno"),'amber']),stage(label(tx("branch-prediction.sastoyanie_sled_stapkata"))+nodes((b===1?['0','1']:['00','01','10','11']).map((v,i)=>[v,i===cur?'hot':'',i<b?tx("branch-prediction.bez_skok"):tx("branch-prediction.skok")]))+cue(b===1?tx("branch-prediction.pomni_posledniya_rezultat"):tx("branch-prediction.pri_skok_uvelichava_broyacha"))),stats([tx("branch-prediction.vyarno"),t-miss],[tx("branch-prediction.greshki"),miss,'gold'],[tx("branch-prediction.zagubeni_taktove"),miss*s.penalty])),
 e?tx("branch-prediction.prognoza_rezultat",{p0:e.guess,p1:e.v}):tx("branch-prediction.sledvashtata_prognoza_e_0"),
 e?(e.hit?tx("branch-prediction.yadroto_e_tragnalo_po"):tx("branch-prediction.rabotata_po_greshniya_pat_se",{n:s.penalty}))+tx("branch-prediction.sledvashta_prognoza_pri_nov")+Number(cur>=b)+'.':tx("branch-prediction.zapochvame_ot_bez_skok_pri"),tools(12,{fast:true}));
 },[tx("branch-prediction.why.title"),tx("branch-prediction.why.body")],
 tx("branch-prediction.try"),
 [tx("branch-prediction.extra.title"),p(tx("branch-prediction.extra.body.0"),tx("branch-prediction.extra.body.1"))],
 defaultQ(tx("branch-prediction.quiz.question"),['0','1',tx("branch-prediction.quiz.options.2")],1,tx("branch-prediction.quiz.feedback.0"),tx("branch-prediction.quiz.feedback.1"),tx("branch-prediction.quiz.feedback.2")),{max:()=>12,keepStep:['bits','mode','penalty'],delay:1050});
lesson(tx("cache-organization.name"),tx("cache-organization.title"),tx("cache-organization.lead"),
 {step:0,ways:1,dist:256},()=>{
 const {step:t,ways:w,dist:d}=s,sets=4/w,slots=Array(4).fill(null),age=Array(4).fill(-1),history=[],seq=Array.from({length:8},(_,i)=>i%2?d:0);
 seq.slice(0,t).forEach((a,i)=>{
 const block=a/64,set=block%sets,tag=Math.floor(block/sets),ids=Array.from({length:w},(_,j)=>set*w+j);
 let ix=ids.find(k=>slots[k]===a),hit=ix!==undefined;
 if(!hit)ix=ids.reduce((x,y)=>age[x]<age[y]?x:y);
 const prev=slots[ix];slots[ix]=a;age[ix]=i;history.push({a,set,tag,hit,prev,ix});
 });
 const e=history.at(-1),hits=history.filter(x=>x.hit).length;
 return box(stack(row(sel('ways',[[1,tx("cache-organization.direkten")],[2,'2-way'],[4,'4-way']],tx("cache-organization.asotsiativnost")),sel('dist',[[64,'+64 B'],[128,'+128 B'],[256,'+256 B']],tx("cache-organization.adres_b"))),stage(sbar('A = 0 B · B = '+d+' B',(sets===1?tx("cache-organization.1_grupa"):sets+tx("cache-organization.grupi"))+' × '+w)+nodes(slots.map((v,i)=>[v===null?'·':v===0?'A':'B',i===e?.ix?'hot':v===null?'dead':'live',tx("cache-organization.grupa")+Math.floor(i/w)]))+cue(tx("cache-organization.grupa_adres_64_zakragleno"))),strip(seq.map(x=>x?'B':'A'),history.map(x=>x.hit?'hit':'miss')),stats([tx("cache-organization.popadeniya"),hits,'mint'],[tx("cache-organization.propuski"),t-hits,'gold'],[tx("cache-organization.kapatsitet"),'256 B'])),
 !e?tx("cache-organization.prazen_kesh"):e.hit?tx("cache-organization.popadenie"):e.prev===null?tx("cache-organization.parvo_zarezhdane"):tx("cache-organization.konflikt_i_izmestvane"),e?tx("cache-organization.adres_b_popada_v_grupa_s",{p0:e.a,p1:e.set,p2:e.tag,p3:e.hit?tx("cache-organization.liniyata_veche_e_tam"):e.prev===null?tx("cache-organization.ima_svobodno_myasto"):tx("cache-organization.predishnata_liniya_za_adres")+e.prev+tx("cache-organization.b_se_izhvarlya")}):tx("cache-organization.v_direktniya_kesh_vsyaka"),tools(8,{fast:true}));
 },[tx("cache-organization.why.title"),tx("cache-organization.why.body")],
 tx("cache-organization.try"),
 [tx("cache-organization.extra.title"),p(tx("cache-organization.extra.body.0"),tx("cache-organization.extra.body.1"))],
 defaultQ(tx("cache-organization.quiz.question"),['64','128','256'],2,tx("cache-organization.quiz.feedback.0"),tx("cache-organization.quiz.feedback.1"),tx("cache-organization.quiz.feedback.2")),{max:()=>8,keepStep:['ways','dist']});
lesson(tx("two-cores.name"),tx("two-cores.title"),tx("two-cores.lead"),
 {step:0,gap:4,alt:0},()=>{
 const {step:t,gap:g,alt:a}=s,seq=a?'AAAABBBB':'ABABABAB',own=['—','—'],counts=[0,0],hist=[],words=g/4;
 for(const who of seq.slice(0,t)){const j=Number(who==='B'),idx=j&&g===64?1:0,old=own[idx];hist.push({who,idx,switch:old!=='—'&&old!==who});own[idx]=who;counts[j]++}
 const e=hist.at(-1),moves=hist.filter(x=>x.switch).length;
 return box(stack(row(sel('gap',[[4,tx("two-cores.sasedni")],[64,tx("two-cores.na_64_b")]],tx("two-cores.razstoyanie")),sel('alt',[tx("two-cores.reduvane"),tx("two-cores.na_grupi")],tx("two-cores.grafik"))),code(`Atomics.add(view, 0, 1)　 // A<br>Atomics.add(view, ${words}, 1)　 // B`),
 ...[0,1].map(i=>stage(sbar(tx("two-cores.liniya")+i+' · '+(64*i)+'–'+(64*i+63)+' B',tx("two-cores.sobstvenik")+own[i])+`<div class="numbers" style="--n:16">${arr(16,j=>{const x=i*16+j;return `<span style="display:grid;place-items:center;min-height:26px;background:${x===0?M:x===words?B:F};color:${N};border-radius:3px;font:13px var(--mono)">${x===0?'A':x===words?'B':''}</span>`})}</div>`)),
 strip([...seq],hist.map(e=>e.switch?'miss':'hit')),stats([tx("two-cores.broyach_a"),counts[0]],[tx("two-cores.broyach_b"),counts[1]],[tx("two-cores.smeni"),moves,'gold'])),
 !e?tx("two-cores.dve_razlichni_promenlivi"):e.switch?tx("two-cores.smyana_na_sobstvenostta"):tx("two-cores.zapis_ot_yadro")+e.who,e?tx("two-cores.za_zapis_v_liniya_yadro",{p0:e.idx,p1:e.who,p2:e.switch?tx("two-cores.iziskva_prava_ot_drugoto"):tx("two-cores.ima_prava_sled_tazi_stapka")}):tx("two-cores.parvoto_pridobivane_ne_se"),tools(8,{fast:true}));
 },['False sharing',tx("two-cores.why.body")],
 tx("two-cores.try"),
 [tx("two-cores.extra.title"),p(tx("two-cores.extra.body.0"),tx("two-cores.extra.body.1"))],
 defaultQ(tx("two-cores.quiz.question"),['3','4','0'],0,tx("two-cores.quiz.feedback.0"),tx("two-cores.quiz.feedback.1"),tx("two-cores.quiz.feedback.2")),{max:()=>8,keepStep:['gap','alt'],delay:1400});
course.intro = addExperiments(E, models);
return course;
}
define.slugs=["inside-the-core","pipeline","branch-prediction","cache-organization","two-cores", ...Object.keys(models)];
define.experiments = models;
define.experimentFields = experimentFields;
