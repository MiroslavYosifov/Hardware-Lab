// Lessons of module "ssd". Text lives in src/content/<lang>/ssd.json.
// define(E) runs on every mount; E holds the lab engine's helpers (see engines/lab/engine.js).
import { addExperiments, experimentFields } from '../experiments.js';
import models from './models.js';
export default function define(E) {
const {ico,num,arr,hex,fmt,lessons,narrow,segment,range,stats,ib,reset,tools,strip,box,panel,more,svg,band,legend,M,G,B,W,D,F,N,rect,dot,line,txt,defs,pins,screw,pad,stack,row,label,cue,status,sbar,controls,stage,code,p,sel,nodes,duo,track,route,table,stepHead,ticks,defaultQ,lesson,welcome}=E;
const tx=E.tx;
let s;E.bind(v=>{s=v});
const course={
 topic:tx("course.topic"),
 terms:[['M.2 · PCIe · NVMe',tx("course.terms.0.1")],[tx("course.terms.1.0"),tx("course.terms.1.1")],['FTL · Flash Translation Layer',tx("course.terms.2.1")],['IOPS · QD',tx("course.terms.3.1")],['WAF · Write amplification factor',tx("course.terms.4.1")],[tx("course.terms.5.0"),tx("course.terms.5.1")]],
 refs:[['Operating Systems: Three Easy Pieces · Flash-based SSDs','https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf'],['Kingston · Flash Memory Guide','https://media.kingston.com/pdfs/MKF-283.3-Flash-Memory-Guide_EN.pdf'],[tx("course.refs.2.0"),'https://spdk.io/doc/nvme_spec.html']],
 final:[tx("course.final.0"),tx("course.final.1"),tx("course.final.2")]
};
function drive(t){
 const sm=narrow.matches;
 return svg(620,238,tx("_.nvme_ssd_s_konektor"),defs+
 rect(22,39,560,159,'url(#pcb)','#549a88',9,2)+rect(575,50,27,135,'#87642f','#b7ab82',3)+
 `<g transform="translate(602 54) rotate(90)">${pins(0,0,14,7,5,21)}${pins(105,0,4,7,5,21)}</g>`+
 arr(6,i=>line(`M565 ${70+i*11}H${518-i*3}l-24 24H411L350 ${63+i*9}H80`,'#448975',1.7))+
 arr(7,i=>line(`M548 ${154+i*5}H${440-i*5}l-12 -12H60`,'#4a8374',1))+
 screw(38,118)+pins(54,48,38,7,4,5,'#abc3a2')+pins(64,184,30,7,4,5,'#abc3a2')+
 [62,202].map((x,i)=>rect(x,66,120,105,'url(#chip)','#051820',6,2)+txt(x+60,119,'NAND',t===2?M:W,sm?22:17)+pins(x+15,145,9,7,4,3,'#587079')+dot(x+10,76,2,'#9babb0')).join('')+
 arr(2,i=>pins(367,61+i*99,15,7,3,14))+
 rect(359,72,118,92,'url(#chip)','#91aea8',5,2)+txt(418,125,'FTL',t===1?M:W,sm?24:20)+
 rect(502,85,54,67,'url(#chip)','#879b93',3)+txt(529,125,'I/O',W,sm?20:15)+
 [pad(t===0,570,43,38,148),pad(t===1,351,63,134,110),pad(t===2,54,58,277,121),pad(t===3,493,77,70,83),pad(t===4,570,43,38,148)].join('')+
 (t===1?line('M593 40V24H419V62',M,3,true):t===2?line('M351 116H330',M,3,true):t===3?line('M195 180V213H531V161',M,3,true):t===4?line('M559 119H606',M,3,true):'')+
 txt(47,25,'M.2',D,sm?21:15,'start')+txt(568,229,'PCIe',t===0||t===4?M:D,sm?21:15),'diagram');
}
welcome(tx("reading-from-ssd.name"),tx("reading-from-ssd.title"), tx("reading-from-ssd.lead"),
 drive,[
 [tx("reading-from-ssd.phases.0.label"),tx("reading-from-ssd.phases.0.title"),tx("reading-from-ssd.phases.0.text")],
 [tx("reading-from-ssd.phases.1.label"),tx("reading-from-ssd.phases.1.title"),tx("reading-from-ssd.phases.1.text")],
 ['NAND',tx("reading-from-ssd.phases.2.title"),tx("reading-from-ssd.phases.2.text")],
 [tx("reading-from-ssd.phases.3.label"),tx("reading-from-ssd.phases.3.title"),tx("reading-from-ssd.phases.3.text")],
 ['RAM',tx("reading-from-ssd.phases.4.title"),tx("reading-from-ssd.phases.4.text")]
 ],[tx("reading-from-ssd.why.title"),tx("reading-from-ssd.why.body")],
 tx("reading-from-ssd.try"),
 [tx("reading-from-ssd.extra.title"),p(tx("reading-from-ssd.extra.body.0"),tx("reading-from-ssd.extra.body.1"))],
 defaultQ(tx("reading-from-ssd.quiz.question"),[tx("reading-from-ssd.quiz.options.0"),tx("reading-from-ssd.quiz.options.1"),tx("reading-from-ssd.quiz.options.2")],0,tx("reading-from-ssd.quiz.feedback.0"),tx("reading-from-ssd.quiz.feedback.1"),tx("reading-from-ssd.quiz.feedback.2")));
lesson(tx("bits-per-cell.name"),tx("bits-per-cell.title"),tx("bits-per-cell.lead"),
 {b:3,shift:0},()=>{
 const {b,shift}=s,k=2**b,i=Math.floor(k/2)-1,origin=(i+.5)/k,v=Math.max(.001,Math.min(.999,origin+shift/100)),j=Math.floor(v*k),ok=j===i;
 const pic=svg(560,142,tx("bits-per-cell.izhodno_nivo")+i+tx("bits-per-cell.otcheteno_nivo")+j,arr(k,a=>rect(10+a*540/k,46,540/k-2,48,a===j&&!ok?'#86582a':a===i?'#28685b':F,'none',3)+txt(10+(a+.5)*540/k,76,a,a===i?M:W,19))+
 line(`M${10+540*origin} 97v24`,M,3)+dot(10+540*origin,117,6,M)+line(`M${10+540*v} 21v23`,ok?M:G,3)+dot(10+540*v,19,6,ok?M:G)+txt(10,131,'−',D,20,'start')+txt(550,131,'+',D,20,'end'),'diagram');
 return box(stack(row(sel('b',[[1,'SLC'],[2,'MLC'],[3,'TLC'],[4,'QLC']],tx("bits-per-cell.kletka")),reset()),stage(legend([tx("bits-per-cell.zapisano_nivo_otdolu"),'green'],[tx("bits-per-cell.greshno_razcheteno_nivo"),'amber'])+pic+cue(tx("bits-per-cell.chislata_sa_indeksi_na"))),range('shift',tx("bits-per-cell.otklonenie_ot_tsentara_na"),-20,20,.5,tx("bits-per-cell.ot_skalata")),stats([tx("bits-per-cell.bitove"),b],[tx("bits-per-cell.niva"),k],[tx("bits-per-cell.do_granitsata"),fmt(50/k,3)+'%','mint'])),
 ok?tx("bits-per-cell.izmervaneto_e_v_pravilnata"):tx("bits-per-cell.sasedno_nivo"),tx("bits-per-cell.zapisano_e_nivo_procheteno_e",{i,j,p0:ok?tx("bits-per-cell.otklonenieto_zasega_e"):tx("bits-per-cell.kodat_za_korektsiya_mozhe_da")}));
 },[tx("bits-per-cell.why.title"),tx("bits-per-cell.why.body")],
 tx("bits-per-cell.try"),
 [tx("bits-per-cell.extra.title"),p(tx("bits-per-cell.extra.body.0"),tx("bits-per-cell.extra.body.1"))],
 defaultQ(tx("bits-per-cell.quiz.question"),['3','8','6'],1,tx("bits-per-cell.quiz.feedback.0"),tx("bits-per-cell.quiz.feedback.1"),tx("bits-per-cell.quiz.feedback.2")));
lesson(tx("write-erase.name"),tx("write-erase.title"), tx("write-erase.lead"),
 {step:0,trim:0},()=>{
 const {step:t,trim}=s,move=trim?1:2,copy=t>=4?move:0,host=Math.min(t,2),nand=host+copy;
 const old=['A','B','C','D'].map((l,i)=>[t===5?'·':l,t===5?'dead':(i<t&&i<2)||(i===2&&trim&&t>=3)||t>=4?'stale':'live']);
 const fresh=[t>=1?'A′':'·',t>=2?'B′':'·',t>=4?(trim?'D':'C'):'·',t>=4&&!trim?'D':'·'].map(a=>[a,a==='·'?'dead':'live']);
 const phases=[[tx("write-erase.palen_blok"),tx("write-erase.a_b_c_i_d_sa_validni")],[tx("write-erase.nova_versiya_na_a"),tx("write-erase.ftl_zapisva_a_na_svobodno")],[tx("write-erase.nova_versiya_na_b"),tx("write-erase.starata_b_veche_e_nevalidna")],trim?[tx("write-erase.trim_za_c"),tx("write-erase.operatsionnata_sistema")]:[tx("write-erase.c_ostava_nuzhna"),tx("write-erase.bez_podskazka_za")],[tx("write-erase.sabirane_na_validnite"),tx("write-erase.kontrolerat_kopira_i",{p0:trim?tx("write-erase.samo_d"):tx("write-erase.c_i_d"),move})],[tx("write-erase.iztrivane_na_blok_0"),tx("write-erase.edna_operatsiya_po_iztrivane")]];
 return box(stack(row(sel('trim',[tx("write-erase.zapazi_c"),tx("write-erase.trim_za_c")],tx("write-erase.sadba_na_c")),status(tx("write-erase.waf_nand_host"))),duo(stage(label(tx("write-erase.blok_0"))+nodes(old)),stage(label(tx("write-erase.blok_1"))+nodes(fresh))),legend([tx("write-erase.validna"),'green'],[tx("write-erase.nevalidna"),'amber'],[tx("write-erase.svobodna"),'steel']),route([tx("write-erase.start"),'A′','B′','C',tx("write-erase.kopie"),tx("write-erase.iztriy")],t),stats([tx("write-erase.ot_hosta"),host],[tx("write-erase.v_nand"),nand],['WAF',host?fmt(nand/host)+'×':'—','mint'])),...phases[t],tools(5));
 },[tx("write-erase.why.title"),tx("write-erase.why.body")],
 tx("write-erase.try"),
 [tx("write-erase.extra.title"),p(tx("write-erase.extra.body.0"),tx("write-erase.extra.body.1"))],
 defaultQ(tx("write-erase.quiz.question"),['0,5×','3×','1,5×'],2,tx("write-erase.quiz.feedback.0"),tx("write-erase.quiz.feedback.1"),tx("write-erase.quiz.feedback.2")),{max:()=>5,keepStep:['trim'],delay:2800});
lesson(tx("iops-queues.name"),tx("iops-queues.title"),tx("iops-queues.lead"),
 {size:4,qd:1,us:100},()=>{
 const {size,qd,us}=s,bytes=size*1024,cap=3500,raw=qd*bytes/us,mb=Math.min(cap,raw),iops=mb*1e6/bytes,lat=qd*bytes/mb;
 return box(stack(row(sel('size',[[4,'4 KiB'],[64,'64 KiB'],[128,'128 KiB'],[1024,'1 MiB']],tx("iops-queues.razmer_na_zayavka")),reset()),
 controls(range('qd',tx("iops-queues.zayavki_v_polet_qd"),1,32),range('us',tx("iops-queues.bazovo_vreme_za_operatsiya"),50,500,10,' µs')),
 stage(sbar(tx("iops-queues.nezavarsheni_zayavki"),qd)+`<div class="numbers" style="--n:16">${arr(32,i=>`<i style="height:16px;border-radius:3px;background:${i>=qd?F:i*bytes/us<cap?M:G}"></i>`)}</div>`+track(tx("iops-queues.prenos_tavan_3500_mb_s"),fmt(mb,1)+' MB/s',[[mb,'green']],cap)),
 stats([tx("iops-queues.operatsii_s"),fmt(iops,0)],[tx("iops-queues.sredno_vreme"),fmt(lat,1)+' µs'],[tx("iops-queues.izpolzvane"),fmt(100*mb/cap,1)+'%','mint'])),
 raw>=cap?tx("iops-queues.vrazkata_e_nasitena"):tx("iops-queues.ima_myasto_za_paralelizam"),raw>=cap?tx("iops-queues.dopalnitelnite_zayavki"):tx("iops-queues.pri_dostatachno_nezavisimi"));
 },[tx("iops-queues.why.title"),tx("iops-queues.why.body")],
 tx("iops-queues.try"),
 [tx("iops-queues.extra.title"),p(tx("iops-queues.extra.body.0"),tx("iops-queues.extra.body.1"))],
 defaultQ(tx("iops-queues.quiz.question"),['409,6 MB/s','100 MB/s','4096 MB/s'],0,tx("iops-queues.quiz.feedback.0"),tx("iops-queues.quiz.feedback.1"),tx("iops-queues.quiz.feedback.2")));
lesson(tx("sustained-write.name"),tx("sustained-write.title"),tx("sustained-write.lead"),
 {gb:40,cache:8,slow:600},()=>{
 const {gb,cache,slow}=s,a=Math.min(gb,cache),b=gb-a,t1=a/3,t2=b*1000/slow,total=t1+t2;
 return box(stack(row(label(tx("sustained-write.skorost_v_barzata_zona_3000")),reset()),controls(range('gb',tx("sustained-write.arhiv"),1,100,1,' GB'),range('cache',tx("sustained-write.svoboden_barz_kesh"),0,32,1,' GB'),range('slow',tx("sustained-write.sled_kesha"),200,1500,100,' MB/s')),
 stage(legend([tx("sustained-write.barza_zona"),'green'],[tx("sustained-write.sled_zapalvane"),'amber'])+track(tx("sustained-write.dyal_ot_dannite"),a+' + '+b+' GB',[[a,'green'],[b,'amber']],gb)+track(tx("sustained-write.dyal_ot_vremeto"),fmt(t1)+' + '+fmt(t2)+' s',[[t1,'green'],[t2,'amber']],total)),
 stats([tx("sustained-write.obshto"),fmt(total)+' s'],[tx("sustained-write.sredno"),fmt(gb*1000/total,0)+' MB/s','mint'],[tx("sustained-write.v_bavnata_faza"),fmt(t2/total*100,1)+'%'])),b?tx("sustained-write.pikat_ne_se_zapazva"):tx("sustained-write.arhivat_se_pobira_v_kesha"),tx("sustained-write.ot_obshto_gb_v_barzata_zona",{gb,a,p0:b?tx("sustained-write.ostanalite")+b+tx("sustained-write.gb_opredelyat_oshte")+fmt(t2)+tx("sustained-write.s_ot_vremeto"):tx("sustained-write.tseliyat_zapis_zavarshva_v")}));
 },[tx("sustained-write.why.title"),tx("sustained-write.why.body")],
 tx("sustained-write.try"),
 [tx("sustained-write.extra.title"),p(tx("sustained-write.extra.body.0"),tx("sustained-write.extra.body.1"))],
 defaultQ(tx("sustained-write.quiz.question"),['27 GB','28 GB','29 GB'],1,tx("sustained-write.quiz.feedback.0"),tx("sustained-write.quiz.feedback.1"),tx("sustained-write.quiz.feedback.2")));
course.intro = addExperiments(E, models);
return course;
}
define.slugs=["reading-from-ssd","bits-per-cell","write-erase","iops-queues","sustained-write", ...Object.keys(models)];
define.experiments = models;
define.experimentFields = experimentFields;
