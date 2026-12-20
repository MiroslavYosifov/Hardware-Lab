// Lessons of module "display". Text lives in src/content/<lang>/display.json.
// define(E) runs on every mount; E holds the lab engine's helpers (see engines/lab/engine.js).
import { addExperiments, experimentFields } from '../experiments.js';
import models from './models.js';
export default function define(E) {
const {ico,num,arr,hex,fmt,lessons,narrow,segment,range,stats,ib,reset,tools,strip,box,panel,more,svg,band,legend,M,G,B,W,D,F,N,rect,dot,line,txt,defs,pins,screw,pad,stack,row,label,cue,status,sbar,controls,stage,code,p,sel,nodes,duo,track,route,table,stepHead,ticks,defaultQ,lesson,welcome}=E;
const tx=E.tx;
let s;E.bind(v=>{s=v});
function landscape(w,h,draw=true){
 return `<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="0 0 120 68" preserveAspectRatio="none" shape-rendering="crispEdges">
 <rect width="120" height="68" fill="${draw?'url(#sky)':'#122e38'}"/>
 ${draw?`<circle cx="85" cy="24" r="11" fill="#ffe59e"/><path d="M0 41 25 19 51 41 66 27 89 47 108 33 120 39V68H0" fill="#567f95"/>
 <path d="M13 30 25 19 36 29 28 26 23 29 21 26Z" fill="#d2e7dd"/><path d="M0 49 25 39 36 45 67 22 101 49 120 41V68H0" fill="#295368"/>
 <path d="M53 33 67 22 83 34 71 30 65 34 62 30Z" fill="#d3eddf"/>
 <path d="M0 46 36 51 57 45 78 51 120 43V68H0" fill="#1e736b"/>
 <path d="M0 53H120V68H0Z" fill="#64c8b3"/><path d="M0 51 43 57 28 60 15 62 38 68H0M120 45 77 57 96 62 84 68H120" fill="#0c4247"/>
 ${[3,12,17,28,95,101,110,117].map((x,i)=>`<path d="M${x} ${i%2?34:44}l-5 14h2l-5 8h16l-5-8h2Z" fill="#103740"/>`).join('')}<path d="M49 57h22m-10 4h16m-35 3h13" stroke="#d7f0cc" stroke-width="1.5"/>`:`<path stroke="#406171" d="M8 58h104M8 10h104M8 34h104M60 10v48M34 10v48M86 10v48"/><path d="M34 44 55 23 69 37 78 28 89 40" fill="none" stroke="#60828c" stroke-width="2"/>`}</svg>`;
}
const course={
 topic:tx("course.topic"),
 terms:[[tx("course.terms.0.0"),tx("course.terms.0.1")],['CSS px · DPR',tx("course.terms.1.1")],['FPS · Hz',tx("course.terms.2.1")],['VSync · VRR',tx("course.terms.3.1")],['Input lag · GtG',tx("course.terms.4.1")]],
 refs:[['MDN · Window.devicePixelRatio','https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio'],['MDN · requestAnimationFrame','https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame'],['VESA · Adaptive-Sync','https://vesa.org/featured-articles/vesa-adds-adaptive-sync-to-popular-displayport-video-standard/'],[tx("course.refs.3.0"),'https://www.rtings.com/monitor/learn/monitor-refresh-rate-does-it-matter'],[tx("course.refs.4.0"),'https://www.rtings.com/monitor/tests/motion/motion-blur-and-response-time']],
 final:[tx("course.final.0"),tx("course.final.1"),tx("course.final.2")]
};
function monitor(t){
 const sm=narrow.matches;
 const frac=[0,.18,.60,1,1][t];
 return svg(570,252,tx("_.monitor_i_uvelichen_piksel")+Math.round(frac*100)+tx("_.protsenta"),defs+
 `<clipPath id="scan"><rect x="34" y="24" width="302" height="${170*frac}"/></clipPath>`+
 rect(158,195,53,39,'url(#steel)','none',2)+rect(115,230,139,8,'url(#steel)')+rect(22,12,326,196,N,'#98b5b4',11,3)+
 `<g transform="translate(185 109)">${landscape(302,170,false)}</g><g clip-path="url(#scan)"><g transform="translate(185 109)">${landscape(302,170)}</g></g>`+
 (t===1||t===2?line('M34 '+(24+170*frac)+'h302',M,3):'')+dot(329,201,2.4)+
 rect(251,77,21,21,'#ffeaa922',G,1,2)+line('M272 77L383 42 M272 98L383 181','#729398',1.6)+
 rect(381,39,164,146,N,'#648889',9,2)+
 arr(3,i=>rect(394+47*i,52,43,119,t<2?'#20343e':['#ed6358','#60d69a','#57a3fc'][i],'none',5)+txt(416+47*i,121,'RGB'[i],t<2?D:N,sm?24:20))+
 txt(462,216,'1 px',W,sm?24:19),'diagram');
}
welcome(tx("frame-to-panel.name"),tx("frame-to-panel.title"),tx("frame-to-panel.lead"),monitor,[
 [tx("frame-to-panel.phases.0.label"),tx("frame-to-panel.phases.0.title"),tx("frame-to-panel.phases.0.text")],
 [tx("frame-to-panel.phases.1.label"),tx("frame-to-panel.phases.1.title"),tx("frame-to-panel.phases.1.text")],
 [tx("frame-to-panel.phases.2.label"),tx("frame-to-panel.phases.2.title"),tx("frame-to-panel.phases.2.text")],
 [tx("frame-to-panel.phases.3.label"),tx("frame-to-panel.phases.3.title"),tx("frame-to-panel.phases.3.text")],
 [tx("frame-to-panel.phases.4.label"),tx("frame-to-panel.phases.4.title"),tx("frame-to-panel.phases.4.text")]
 ],[tx("frame-to-panel.why.title"),tx("frame-to-panel.why.body")],
 tx("frame-to-panel.try"),
 [tx("frame-to-panel.extra.title"),p(tx("frame-to-panel.extra.body.0"),tx("frame-to-panel.extra.body.1"))],
 defaultQ(tx("frame-to-panel.quiz.question"),[tx("frame-to-panel.quiz.options.0"),tx("frame-to-panel.quiz.options.1"),tx("frame-to-panel.quiz.options.2")],1,tx("frame-to-panel.quiz.feedback.0"),tx("frame-to-panel.quiz.feedback.1"),tx("frame-to-panel.quiz.feedback.2")));
const resolutions=[[1920,1080],[2560,1440],[3840,2160]];
lesson(tx("density-dpr.name"),tx("density-dpr.title"),tx("density-dpr.lead"),
 {res:1,inch:27,dpr:2},()=>{
 const {res,inch,dpr:k}=s,[w,h]=resolutions[res],ppi=Math.hypot(w,h)/inch,bw=400*k,bh=225*k;
 const fig=svg(340,195,tx("density-dpr.chetiri_na_dva_css_piksela_i")+k*k+tx("density-dpr.probi_vav_vseki"),arr(8,i=>{
 const x=i%4*81+8,y=(i>>2)*82+14;
 return rect(x,y,78,78,N,'#aecfc9',3,1)+arr(k*k,j=>rect(x+3+(j%k)*73/k,y+3+Math.floor(j/k)*73/k,71/k-1,71/k-1,['#539f9c','#4bb892','#deac61','#6283b5'][i%4],'none',2))
 }),'diagram');
 return box(stack(row(sel('res',['Full HD','QHD','4K UHD'],tx("density-dpr.panel")),reset()),duo(stack(sbar(tx("density-dpr.panel"),w+' × '+h),range('inch',tx("density-dpr.diagonal"),13,40,1,'″'),label(tx("density-dpr.dpr_v_primera")),sel('dpr',[[1,'1×'],[2,'2×'],[3,'3×']],'DPR'),code('canvas.width = '+bw+'<br>canvas.height = '+bh)),stage(label(tx("density-dpr.uvelichenie_na_4_2_css_px"))+fig+cue(tx("density-dpr.edna_ramka_e_1_css_px_vatre")))),stats([tx("density-dpr.platnost"),fmt(ppi,1)+' PPI'],[tx("density-dpr.pikseli_v_bufera"),fmt(bw*bh,0),'mint'],['RGBA8',fmt(bw*bh*4/1048576,2)+' MiB'])),
 tx("density-dpr.fizicheska_platnost_i"),tx("density-dpr.panelat_ima_piksela_na_inch",{p0:fmt(ppi,1),k,p1:k*k,p2:k*k}));
 },[tx("density-dpr.why.title"),tx("density-dpr.why.body")],
 tx("density-dpr.try"),
 [tx("density-dpr.extra.title"),p('<pre>const dpr = window.devicePixelRatio || 1\ncanvas.style.width = "400px"\ncanvas.style.height = "225px"\ncanvas.width = Math.round(400 * dpr)\ncanvas.height = Math.round(225 * dpr)\nconst ctx = canvas.getContext("2d")\nctx.setTransform(dpr, 0, 0, dpr, 0, 0)</pre>',tx("density-dpr.extra.body.1"))],
 defaultQ(tx("density-dpr.quiz.question"),['90 000','180 000','360 000'],2,tx("density-dpr.quiz.feedback.0"),tx("density-dpr.quiz.feedback.1"),tx("density-dpr.quiz.feedback.2")));
function frameCadence(){
 const {fps,hz,step:t}=s,n=12,frames=Array.from({length:n},(_,i)=>Math.floor(i*fps/hz)),reps=frames.slice(0,t+1).filter((x,i)=>i&&x===frames[i-1]).length;
 const pic=svg(555,163,tx("_.nomer_na_kadara_pri_vsyako"),arr(n,i=>{
 const x=6+i*45,f=frames[i],cur=t===i,repeat=i&&f===frames[i-1];
 return rect(x,16,40,114,cur?'#244d47':'#142f35',cur?M:'#375961',4,1.4)+dot(x+20,113-f*3.5,7,repeat?G:B)+txt(x+20,39,f,W,narrow.matches?23:17)+txt(x+20,154,i+1,cur?M:D,narrow.matches?23:15);
 }),'diagram');
 return box(stack(row(sel('fps',[[24,'24 FPS'],[30,'30 FPS'],[60,'60 FPS'],[90,'90 FPS']],tx("_.sadarzhanie")),sel('hz',[[60,'60 Hz'],[120,'120 Hz'],[144,'144 Hz']],tx("_.displey"))),stage(legend([tx("_.nov_kadar"),'ocean'],[tx("_.povtoren_kadar"),'amber'])+pic+cue(tx("_.gore_e_nomerat_na_pokazaniya"))),route(ticks(n),t),stats([tx("_.vreme"),fmt(t*1000/hz)+' ms'],[tx("_.kadar"),frames[t],'mint'],[tx("_.povtoreniya"),reps])),
 t===0?tx("_.nachalo_na_poreditsata"):frames[t]===frames[t-1]?tx("_.edin_kadar_se_pokazva_otnovo"):frames[t]>frames[t-1]+1?tx("_.mezhdinen_kadar_e_propusnat"):tx("_.nov_kadar_na_ekrana"),tx("_.pokazvame_nay_noviya",{p0:fmt(1000/hz),p1:fmt(1000/fps),p2:hz%fps===0?tx("_.vseki_kadar_se_zadarzha"):tx("_.saotnoshenieto_ne_e_tsyalo_i")}),tools(11));
}
lesson(tx("fps-hz.name"),tx("fps-hz.title"),tx("fps-hz.lead"),{fps:24,hz:60,step:0},frameCadence,
 [tx("fps-hz.why.title"),tx("fps-hz.why.body")],
 tx("fps-hz.try"),
 [tx("fps-hz.extra.title"),p('<pre>let x = 0\nlet previous\nfunction frame(now) {\n  const dt = (now - (previous ?? now)) / 1000\n  previous = now\n  x += 240 * dt\n  requestAnimationFrame(frame)\n}\nrequestAnimationFrame(frame)</pre>',tx("fps-hz.extra.body.1"),tx("fps-hz.extra.body.2"))],
 defaultQ(tx("fps-hz.quiz.question"),['5',fmt(2.5),'24'],0,tx("fps-hz.quiz.feedback.0"),tx("fps-hz.quiz.feedback.1"),tx("fps-hz.quiz.feedback.2")),{max:()=>11,keepStep:['fps','hz'],delay:950});
lesson(tx("vsync-vrr.name"),tx("vsync-vrr.title"),tx("vsync-vrr.lead"),
 {mode:0,ready:12},()=>{
 const {mode:m,ready:r}=s,period=1000/120,change=m===0?r:m===1?Math.ceil(r/period-1e-8)*period:Math.max(period,r),fract=m===0?(r/period)%1:0,cut=fract>1e-6&&fract<.999999,top=cut?fract:0;
 const scene=x=>`<g transform="translate(163 103)">${landscape(300,170)}</g>`+rect(x,18,19,170,'#fffada','#1d3840',0,2);
 const image=svg(326,209,cut?tx("vsync-vrr.gornata_chast_e_ot_stariya"):tx("vsync-vrr.tseliyat_kadar_e_nov"),defs+`<clipPath id="old"><rect x="12" y="18" width="302" height="${170*top}"/></clipPath>`+scene(218)+(cut?`<g clip-path="url(#old)">${scene(92)}</g>`+line('M7 '+(18+170*top)+'h312',G,2):'')+rect(11,16,304,174,'none','#a0b7bc',4,3),'diagram');
 return box(stack(row(sel('mode',[tx("vsync-vrr.bez_vsync"),'VSync','VRR'],tx("vsync-vrr.sinhronizatsiya")),reset()),duo(image,stack(label(m===2?'VRR · 48–120 Hz':tx("vsync-vrr.fiksirani_120_hz")),range('ready',tx("vsync-vrr.gotov_nov_kadar_sled"),1,20,.5,' ms'),track(tx("vsync-vrr.izchislenie"),fmt(r)+' ms',[[r,'ocean']],25),track(tx("vsync-vrr.smyana_na_bufera"),fmt(change)+' ms',[[r,'ocean'],[change-r,'amber']],25),legend([tx("vsync-vrr.gotovnost"),'ocean'],[tx("vsync-vrr.chakane"),'amber']))),
 stats([tx("vsync-vrr.izchakvane"),fmt(change-r)+' ms','gold'],[tx("vsync-vrr.razkasvane"),cut?tx("vsync-vrr.da"):tx("vsync-vrr.ne")],[tx("vsync-vrr.granitsa"),cut?fmt(top*100,1)+'%':'—','mint'])),
 cut?tx("vsync-vrr.edin_obhod_chasti_ot_dva"):m===2?tx("vsync-vrr.promenliv_moment_na"):tx("vsync-vrr.nov_kadar_na_granitsata"),
 cut?tx("vsync-vrr.byalata_kolona_se_e"):m===2?tx("vsync-vrr.v_poddarzhaniya_diapazon"):tx("vsync-vrr.smyanata_savpada_s_nachaloto"));
 },[tx("vsync-vrr.why.title"),tx("vsync-vrr.why.body")],
 tx("vsync-vrr.try"),
 [tx("vsync-vrr.extra.title"),p(tx("vsync-vrr.extra.body.0"),tx("vsync-vrr.extra.body.1"))],
 defaultQ(tx("vsync-vrr.quiz.question"),[fmt(8.33)+' ms','12 ms',fmt(16.67)+' ms'],2,tx("vsync-vrr.quiz.feedback.0"),tx("vsync-vrr.quiz.feedback.1"),tx("vsync-vrr.quiz.feedback.2")));
lesson(tx("input-latency.name"),tx("input-latency.title"),tx("input-latency.lead"),
 {hz:60,phase:6,render:10,y:50,gtg:4},()=>{
 const {hz,phase,render,y,gtg}=s,T=1000/hz,wait=phase,display=Math.ceil(render/T-1e-9)*T,queue=display-render,scan=y/100*T,total=wait+display+scan+gtg;
 const items=[[tx("input-latency.vhod"),wait,'steel'],[tx("input-latency.kadar"),render,'ocean'],['VSync',queue,'amber'],[tx("input-latency.do_reda"),scan,'green'],[tx("input-latency.prehod"),gtg,'response']];
 return box(stack(row(sel('hz',[[60,'60 Hz'],[120,'120 Hz'],[144,'144 Hz']],tx("input-latency.chestota")),reset()),
 `<div class="grid2">${range('phase',tx("input-latency.do_sledvashto_chetene_na"),0,6,.5,' ms')}${range('render',tx("input-latency.podgotovka_na_kadara"),1,25,.5,' ms')}${range('y',tx("input-latency.pozitsiya_ot_gorniya_kray"),0,100,5,'%')}${range('gtg',tx("input-latency.prehod_na_piksela"),1,12,.5,' ms')}</div>`,
 stage(track(tx("input-latency.obshto_zakasnenie"),fmt(total)+' ms',items.map(([a,v,c])=>[v,c]),Math.max(total,32))+legend(...items.map(([a,v,c])=>[a+' '+fmt(v)+' ms',c]))),
 cue(tx("input-latency.periods",{n:Math.round(display/T),ms:fmt(Math.max(0,queue))})),stats([tx("input-latency.tsikal"),fmt(T)+' ms'],[tx("input-latency.do_skanirane"),fmt(wait+display)+' ms'],[tx("input-latency.do_promyanata"),fmt(total)+' ms','mint'])),
 tx("input-latency.vremeto_za_reaktsiya_e_samo"),tx("input-latency.ot_prochita_na_vhoda_do",{p0:fmt(display),y,p1:fmt(scan),p2:fmt(gtg)}));
 },[tx("input-latency.why.title"),tx("input-latency.why.body")],
 tx("input-latency.try"),
 [tx("input-latency.extra.title"),p(tx("input-latency.extra.body.0"),tx("input-latency.extra.body.1"))],
 defaultQ(tx("input-latency.quiz.question"),['29 ms','14 ms',fmt(20.67)+' ms'],0,tx("input-latency.quiz.feedback.0"),tx("input-latency.quiz.feedback.1"),tx("input-latency.quiz.feedback.2")));
course.intro = addExperiments(E, models);
return course;
}
define.slugs=["frame-to-panel","density-dpr","fps-hz","vsync-vrr","input-latency", ...Object.keys(models)];
define.experiments = models;
define.experimentFields = experimentFields;
