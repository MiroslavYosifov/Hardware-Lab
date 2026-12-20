// Lessons of module "ram". Text lives in src/content/<lang>/ram.json.
// define(E) runs on every mount; E holds the lab engine's helpers (see engines/lab/engine.js).
import { addExperiments, experimentFields } from '../experiments.js';
import models from './models.js';
export default function define(E) {
const {ico,num,arr,hex,fmt,lessons,narrow,segment,range,stats,ib,reset,tools,strip,box,panel,more,svg,band,legend,M,G,B,W,D,F,N,rect,dot,line,txt,defs,pins,screw,pad,stack,row,label,cue,status,sbar,controls,stage,code,p,sel,nodes,duo,track,route,table,stepHead,ticks,defaultQ,lesson,welcome}=E;
const tx=E.tx;
let s;E.bind(v=>{s=v});
const course={
 topic:tx("course.topic"),
 terms:[['DRAM',tx("course.terms.0.1")],[tx("course.terms.1.0"),tx("course.terms.1.1")],[tx("course.terms.2.0"),tx("course.terms.2.1")],['DDR · MT/s',tx("course.terms.3.1")],[tx("course.terms.4.0"),tx("course.terms.4.1")]],
 refs:[[tx("course.refs.0.0"),'https://www.cs.cmu.edu/~gpekhime/Papers/chang_sigmetrics16.pdf'],[tx("course.refs.1.0"),'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays'],[tx("course.refs.2.0"),'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf']],
 final:[tx("course.final.0"),tx("course.final.1"),tx("course.final.2")]
};
function dram(t){
 const sm=narrow.matches;
 if(t===0||t===4)return svg(610,218,tx("_.modul_dimm_i_kontakti_kam"),defs+rect(18,34,574,140,'url(#pcb)','#5c9d8b',7,2)+pins(29,160,52,5,3.8,25)+pins(301,160,56,5,3.8,25)+arr(8,i=>{
 const x=35+i*68;
 return arr(4,j=>line(`M${x+8+j*11} 166v-12l5-8v-9`,'#77ad92',1.2))+rect(x,60,55,78,'url(#chip)','#10262e',5,2)+pins(x+8,112,6,6,3,4,'#68878c')+dot(x+9,69,2,'#83adc1')+txt(x+27,98,i,D,sm?22:17)+pad(t===0&&i===3,x-4,56,63,86);
 })+pins(49,44,33,15,7,5,'#adbb9a')+pad(t===4,22,153,565,38)+txt(304,24,t===0?'DIMM  /  DRAM':'DDR  /  DATA',M,sm?21:17),'diagram');
 const r=2,c=4;
 return svg(570,245,tx("_.shema_na_banka_s_aktiven_red"),defs+
 arr(5,y=>arr(8,x=>rect(34+47*x,12+32*y,41,26,y===r?(t===2&&x===c?M:'#275848'):F,'none',4)+txt(54+47*x,31+32*y,(y*11+x*3+1)%2,y===r?(t===2&&x===c?N:M):D,18)))+
 arr(8,x=>line(`M${54+47*x} 166v27`,t===2&&x===c?G:'#538278',2)+rect(34+47*x,192,41,32,t===2&&x===c?G:'#306151','none',4)+txt(54+47*x,214,(r*11+x*3+1)%2,t===2&&x===c?N:W,19))+
 txt(483,93,'ROW 2',M,21)+txt(483,213,'BUFFER',G,19)+
 (t===3?line('M258 190V104',M,3,true):''),'diagram');
}
welcome(tx("inside-dram.name"),tx("inside-dram.title"),tx("inside-dram.lead"),dram,[
 [tx("inside-dram.phases.0.label"),tx("inside-dram.phases.0.title"),tx("inside-dram.phases.0.text")],
 [tx("inside-dram.phases.1.label"),tx("inside-dram.phases.1.title"),tx("inside-dram.phases.1.text")],
 [tx("inside-dram.phases.2.label"),tx("inside-dram.phases.2.title"),tx("inside-dram.phases.2.text")],
 [tx("inside-dram.phases.3.label"),tx("inside-dram.phases.3.title"),tx("inside-dram.phases.3.text")],
 [tx("inside-dram.phases.4.label"),tx("inside-dram.phases.4.title"),tx("inside-dram.phases.4.text")]
 ],[tx("inside-dram.why.title"),tx("inside-dram.why.body")],
 tx("inside-dram.try"),
 [tx("inside-dram.extra.title"),p(tx("inside-dram.extra.body.0"),tx("inside-dram.extra.body.1"))],
 defaultQ(tx("inside-dram.quiz.question"),[tx("inside-dram.quiz.options.0"),tx("inside-dram.quiz.options.1"),tx("inside-dram.quiz.options.2")],1,tx("inside-dram.quiz.feedback.0"),tx("inside-dram.quiz.feedback.1"),tx("inside-dram.quiz.feedback.2")));
lesson(tx("rows-banks.name"),tx("rows-banks.title"),tx("rows-banks.lead"),
 {step:0,pattern:0},()=>{
 const {step:t,pattern:p}=s,seq=Array.from({length:8},(_,i)=>p===1?(i>>2):i%2),open=[null,null],events=[];
 seq.slice(0,t).forEach(r=>{const bank=p===2?r:0,prev=open[bank],cost=prev===null?20:prev===r?10:30;events.push({r,bank,prev,cost});open[bank]=r});
 const e=events.at(-1),time=events.reduce((a,b)=>a+b.cost,0),hits=events.filter(x=>x.cost===10).length;
 return box(stack(row(sel('pattern',[tx("rows-banks.reduvane"),tx("rows-banks.grupirane"),tx("rows-banks.dve_banki")],tx("rows-banks.shema")),status(t+' / 8')),duo(...open.map((r,b)=>stage(sbar(tx("rows-banks.banka")+b,r===null?tx("rows-banks.zatvorena"):tx("rows-banks.red")+r)+nodes([0,1].map(i=>[tx("rows-banks.red")+i,r===i?'live':'dead']))))),strip(seq.map(x=>'R'+x),events.map(e=>e.cost===10?'hit':'miss')),legend(['PRE · 10 ns','amber'],['ACT · 10 ns','ocean'],[tx("rows-banks.read_danni_10_ns"),'green']),track(tx("rows-banks.posledno_chetene"),(e?.cost||0)+' ns',[[e?.cost===30?10:0,'amber'],[e?.cost>=20?10:0,'ocean'],[e?10:0,'green']],30),stats([tx("rows-banks.savpadeniya"),hits],[tx("rows-banks.obshto"),time+' ns','mint'],[tx("rows-banks.sredno"),t?fmt(time/t)+' ns':'—'])),
 !e?tx("rows-banks.nyama_aktiven_red"):e.cost===10?tx("rows-banks.popadenie_v_otvoren_red"):e.cost===20?tx("rows-banks.parvo_aktivirane"):tx("rows-banks.konflikt_na_redove"),
 !e?tx("rows-banks.procheti_parvite_dve"):tx("rows-banks.v_banka",{p0:e.bank,p1:e.cost===30?tx("rows-banks.zatvaryame_stariya_red_pre"):e.cost===10?tx("rows-banks.red")+e.r+tx("rows-banks.e_aktiven_i_mozhem_vednaga"):tx("rows-banks.aktivirame_red")+e.r+tx("rows-banks.posle_izdavame_read")}),tools(8,{fast:true}));
 },[tx("rows-banks.why.title"),tx("rows-banks.why.body")],
 tx("rows-banks.try"),
 [tx("rows-banks.extra.title"),p(tx("rows-banks.extra.body.0"),tx("rows-banks.extra.body.1"))],
 defaultQ(tx("rows-banks.quiz.question"),['30 ns','50 ns','60 ns'],2,tx("rows-banks.quiz.feedback.0"),tx("rows-banks.quiz.feedback.1"),tx("rows-banks.quiz.feedback.2")),{max:()=>8,keepStep:['pattern'],delay:1500});
lesson(tx("ddr-timings.name"),tx("ddr-timings.title"),tx("ddr-timings.lead"),
 {speed:6000,cl:30,ch:1},()=>{
 const {speed:v,cl,ch}=s,ns=2000*cl/v,bw=v*8*ch/1000;
 return box(stack(row(label(tx("ddr-timings.referentsiya_3200_mt_s_cl16")),reset()),controls(range('speed',tx("ddr-timings.skorost"),2400,8000,200,' MT/s'),range('cl','CAS latency',12,48,1,tx("ddr-timings.tsikala"))),row(label(tx("ddr-timings.obshta_shirina_na_dannite")),sel('ch',[[1,tx("ddr-timings.64_bita")],[2,tx("ddr-timings.128_bita")]],tx("ddr-timings.shirina"))),
 stage(track(tx("ddr-timings.cas_po_malko_e_po_dobre"),fmt(ns)+' ns',[[ns,'amber']],Math.max(10,ns))+track(tx("ddr-timings.referentno_cas"),'10 ns',[[10,'steel']],Math.max(10,ns))+track(tx("ddr-timings.prenos_teoretichen"),fmt(bw)+' GB/s',[[bw,'green']],Math.max(25.6,bw))+track(tx("ddr-timings.referenten_prenos"),fmt(25.6)+' GB/s',[[25.6,'steel']],Math.max(25.6,bw))),
 cue(tx("ddr-timings.transfer64",{ns:fmt(64/bw,3)})),stats([tx("ddr-timings.takt_na_shinata"),v/2+' MHz'],[tx("ddr-timings.edin_tsikal"),fmt(2000/v,3)+' ns'],['CAS',fmt(ns)+' ns','mint'])),Math.abs(ns-10)<.001?tx("ddr-timings.ednakva_cas_latentnost"):ns<10?tx("ddr-timings.po_kratko_chakane_sled_read"):tx("ddr-timings.po_dalgo_chakane_sled_read"),tx("ddr-timings.2000_ns_prenosat_e_miliona",{cl,v,p0:fmt(ns),p1:8*ch}));
 },[tx("ddr-timings.why.title"),tx("ddr-timings.why.body")],
 tx("ddr-timings.try"),
 [tx("ddr-timings.extra.title"),p(tx("ddr-timings.extra.body.0"),tx("ddr-timings.extra.body.1"))],
 defaultQ(tx("ddr-timings.quiz.question"),['10 ns','5 ns','24 ns'],0,'24 × 2000 / 4800 = 10 ns.',tx("ddr-timings.quiz.feedback.1"),tx("ddr-timings.quiz.feedback.2")));
lesson(tx("bytes-in-js.name"),tx("bytes-in-js.title"),tx("bytes-in-js.lead"),
 {offset:0,little:0,value:0},()=>{
 const a=new Uint8Array(s.value?[255,128,0,1]:[18,52,171,205]),dv=new DataView(a.buffer),o=s.offset,le=!!s.little,x=dv.getUint16(o,le),y=dv.getInt16(o,le),hi=a[o+Number(le)],lo=a[o+Number(!le)];
 return box(stack(row(sel('value',[tx("bytes-in-js.bufer_a"),tx("bytes-in-js.bufer_b")],tx("bytes-in-js.primer")),sel('little',['Big-endian','Little-endian'],tx("bytes-in-js.baytov_red"))),nodes(Array.from(a,(v,i)=>[hex(v),i>=o&&i<o+2?'live':'','+'+i])),range('offset',tx("bytes-in-js.nachalno_otmestvane"),0,2,1,' B'),code(`view.getUint16(${o}, ${le})<br>${hi} × 256 + ${lo} = ${x}`),stats(['Uint16',x,'mint'],['Int16',y],['Hex',hex(x,4)])),
 le?tx("bytes-in-js.mladshiyat_bayt_e_parvi"):tx("bytes-in-js.starshiyat_bayt_e_parvi"),tx("bytes-in-js.baytat_s_teglo_256_e",{p0:hex(hi)}));
 },[tx("bytes-in-js.why.title"),tx("bytes-in-js.why.body")],
 tx("bytes-in-js.try"),
 [tx("bytes-in-js.extra.title"),p('<pre>const a = new Uint8Array([0x12, 0x34, 0xAB, 0xCD])\nconst view = new DataView(a.buffer)\nview.getUint16(0, false) // 4660\nview.getUint16(0, true)  // 13330</pre>',tx("bytes-in-js.extra.body.1"))],
 defaultQ(tx("bytes-in-js.quiz.question"),['3','2','1'],1,tx("bytes-in-js.quiz.feedback.0"),tx("bytes-in-js.quiz.feedback.1"),tx("bytes-in-js.quiz.feedback.2")));
lesson(tx("memory-peak.name"),tx("memory-peak.title"),tx("memory-peak.lead"),
 {side:2048,n:8,copy:1,budget:256},()=>{
 const {side,n,copy,budget}=s,one=side*side*4/1048576,peak=64+n*one*(copy+1),limit=Math.floor((budget-64)/(one*(copy+1))),mx=Math.max(budget,peak);
 return box(stack(row(sel('side',[[1024,'1024²'],[2048,'2048²'],[4096,'4096²']],tx("memory-peak.razmer_v_pikseli")),reset()),controls(range('n',tx("memory-peak.ednovremenno_aktivni"),1,24),range('budget',tx("memory-peak.byudzhet"),128,1024,64,' MiB')),sel('copy',[tx("memory-peak.bez_kopie"),tx("memory-peak.s_vtoro_kopie")],tx("memory-peak.buferi")),stage(legend([tx("memory-peak.prilozhenie"),'ocean'],[tx("memory-peak.pikseli"),'green'],[tx("memory-peak.kopiya"),'amber'])+track(tx("memory-peak.pik"),peak+' MiB',[[64,'ocean'],[n*one,'green'],[copy*n*one,'amber']],mx)+track(tx("memory-peak.byudzhet"),budget+' MiB',[[budget,'steel']],mx)),stats([tx("memory-peak.edna_snimka"),one+' MiB'],[tx("memory-peak.maks_aktivni"),Math.min(24,limit),'mint'],[peak>budget?tx("memory-peak.nedostig"):tx("memory-peak.ostavat"),Math.abs(budget-peak)+' MiB',peak>budget?'gold':'mint'])),
 peak>budget?tx("memory-peak.pikat_nadhvarlya_byudzheta"):tx("memory-peak.pikat_e_v_byudzheta"),tx("memory-peak.izobrazheniya_mib_bufera_64",{n,one,p0:copy+1,p1:limit===0?tx("memory-peak.namali_razmera_ili_premahni"):limit>=24?tx("memory-peak.vsichki_24_se_pobirat"):tx("memory-peak.pri_tezi_nastroyki_mozhesh")+Math.ceil(24/limit)+tx("memory-peak.grupi")}));
 },[tx("memory-peak.why.title"),tx("memory-peak.why.body")],
 tx("memory-peak.try"),
 [tx("memory-peak.extra.title"),p(tx("memory-peak.extra.body.0"),tx("memory-peak.extra.body.1"))],
 defaultQ(tx("memory-peak.quiz.question"),['8','12','6'],2,tx("memory-peak.quiz.feedback.0"),tx("memory-peak.quiz.feedback.1"),tx("memory-peak.quiz.feedback.2")));
course.intro = addExperiments(E, models);
return course;
}
define.slugs=["inside-dram","rows-banks","ddr-timings","bytes-in-js","memory-peak", ...Object.keys(models)];
define.experiments = models;
define.experimentFields = experimentFields;
