// Lessons of module "gpu". Text lives in src/content/<lang>/gpu.json.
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
 terms:[['GPU · VRAM',tx("course.terms.0.1")],['Draw call',tx("course.terms.1.1")],['Vertex · fragment',tx("course.terms.2.1")],['Texel · UV',tx("course.terms.3.1")],['Shader · SIMT',tx("course.terms.4.1")]],
 refs:[['MDN · WebGL tutorial','https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial'],[tx("course.refs.1.0"),'https://webgl2fundamentals.org/webgl/lessons/webgl-shaders-and-glsl.html'],[tx("course.refs.2.0"),'https://webgl2fundamentals.org/webgl/lessons/webgl-3d-textures.html'],[tx("course.refs.3.0"),'https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html'],[tx("course.refs.4.0"),'https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices']],
 final:[tx("course.final.0"),tx("course.final.1"),tx("course.final.2")]
};
function card(t){
 const sm=narrow.matches;
 const vertices=[[407,171],[492,59],[567,171]];
 const pic=t===4?`<g transform="translate(487 116)">${landscape(179,108)}</g>`:
 (t===0?txt(485,123,'DRAW',M,sm?24:20):arr(10,x=>arr(7,y=>{
 const ok=y>=Math.abs(4.5-x)*1.3;
 return rect(401+x*17,62+y*16,15,14,t>1&&ok?(t===2?'#4c8f82':`hsl(${165+7*x} 61% ${38+3*y}%)`):'#173338','none',1);
 }))+line('M407 171L492 59L567 171Z',G,2.4)+vertices.map(([x,y])=>dot(x,y,5,G)).join(''));
 return svg(615,245,tx("_.grafichen_protsesor_pamet_i"),defs+
 rect(15,31,323,168,'url(#pcb)','#54968a',9,2)+rect(8,17,11,201,'url(#steel)','none',2)+rect(25,57,20,45,'url(#steel)')+rect(25,116,20,45,'url(#steel)')+pins(64,194,10,5,4,18)+pins(131,194,31,5,4,18)+
 arr(6,i=>line(`M${153+i*5} 195v-31L${249+i*5} 74V37`,'#62a18f',1.2))+
 arr(2,i=>arr(3,j=>rect(58+i*212,49+j*45,46,36,'url(#chip)','#102026',3)+pins(64+i*212,57+j*45,5,6,3,4,'#586e72')))+
 rect(124,48,127,131,'url(#steel)','#bdced1',7)+rect(135,59,105,109,'#0b1821','#39595e',4)+
 arr(4,x=>arr(4,y=>rect(141+x*24,65+y*25,20,21,t===1?B:t===2?G:t===3?M:'#3a5f69','#2c4951',2)))+
 pad(t===0,58,187,234,32)+pad(t>0&&t<4,116,41,143,145)+pad(t===4,263,42,60,142)+
 txt(187,24,'GPU',W,sm?22:17)+txt(285,24,'VRAM',W,sm?20:16)+txt(172,237,'PCIe',D,sm?20:16)+
 line('M339 116H384',M,2.5,true)+rect(387,40,204,147,N,'#526e71',10,2)+pic+txt(487,219,['COMMAND','VERTEX','RASTER','FRAGMENT','FRAME'][t],M,sm?22:18),'diagram');
}
welcome(tx("command-to-frame.name"),tx("command-to-frame.title"),tx("command-to-frame.lead"),card,[
 [tx("command-to-frame.phases.0.label"),tx("command-to-frame.phases.0.title"),tx("command-to-frame.phases.0.text")],
 [tx("command-to-frame.phases.1.label"),'2 · Vertex shader',tx("command-to-frame.phases.1.text")],
 [tx("command-to-frame.phases.2.label"),tx("command-to-frame.phases.2.title"),tx("command-to-frame.phases.2.text")],
 [tx("command-to-frame.phases.3.label"),'4 · Fragment shader',tx("command-to-frame.phases.3.text")],
 [tx("command-to-frame.phases.4.label"),tx("command-to-frame.phases.4.title"),tx("command-to-frame.phases.4.text")]
 ],[tx("command-to-frame.why.title"),tx("command-to-frame.why.body")],
 tx("command-to-frame.try"),
 [tx("command-to-frame.extra.title"),p(tx("command-to-frame.extra.body.0"),tx("command-to-frame.extra.body.1"))],
 defaultQ(tx("command-to-frame.quiz.question"),[tx("command-to-frame.quiz.options.0"),tx("command-to-frame.quiz.options.1"),tx("command-to-frame.quiz.options.2")],1,tx("command-to-frame.quiz.feedback.0"),tx("command-to-frame.quiz.feedback.1"),tx("command-to-frame.quiz.feedback.2")));
function triangle(){
 const {x,y,top,density:n}=s,ax=1.1,ay=7.8,bx=top,by=.7,cx=11.2,cy=7.8,weights=(u,v)=>{
 const b=(ay-v)/(ay-by),c=(u-ax-(bx-ax)*b)/(cx-ax),a=1-b-c;return [a,b,c];
 };
 const accepted=w=>w.every(i=>i>=-1e-10);
 const rgb=ws=>`rgb(${[0,1,2].map(j=>Math.round(ws.reduce((sum,w,k)=>sum+w*[[255,154,88],[91,231,173],[84,152,255]][k][j],0))).join(',')})`;
 const cell=30/n;let count=0;
 const squares=arr(12*n,i=>arr(9*n,j=>{
 const ws=weights((i+.5)/n,(j+.5)/n),yes=accepted(ws);if(yes)count++;
 return rect(i*cell,j*cell,cell-1,cell-1,yes?rgb(ws):'#19353c','none',1)+dot((i+.5)*cell,(j+.5)*cell,n===1?1.7:1,yes?N:'#40606a');
 }));
 const probe=weights((x+.5)/n,(y+.5)/n),yes=accepted(probe);
 const fig=svg(360,270,tx("_.triagalnik_i_pikselna_mrezha"),squares+line(`M${ax*30} ${ay*30}L${bx*30} ${by*30}L${cx*30} ${cy*30}Z`,W,1.5)+[[ax,ay,'A',G],[bx,by,'B',M],[cx,cy,'C',B]].map(([u,v,k,c])=>dot(u*30,v*30,10,N)+txt(u*30,v*30+5,k,c,15)).join('')+rect(x*cell+1,y*cell+1,cell-3,cell-3,'none',G,1,3),'diagram');
 return box(stack(row(sel('density',[[1,'12 × 9'],[2,'24 × 18']],tx("_.mrezha")),reset()),duo(fig,stack(range('top',tx("_.horizontalna_pozitsiya_na_b"),2,10,.5),range('x',tx("_.proba_x"),0,12*n-1),range('y',tx("_.proba_y"),0,9*n-1),code(probe.map((w,i)=>'ABC'[i]+' = '+fmt(w,3)).join('<br>')))),stats([tx("_.pokriti"),count,'mint'],[tx("_.vsichki"),108*n*n],[tx("_.dyal"),fmt(100*count/(108*n*n),1)+'%'])),
 yes?tx("_.probata_e_vatre"):tx("_.probata_e_otvan"),yes?tx("_.i_trite_tegla_sa"):tx("_.pone_edno_teglo_e"));
}
lesson(tx("rasterization.name"),tx("rasterization.title"),tx("rasterization.lead"),
 {top:5.5,density:1,x:5,y:4},triangle,
 [tx("rasterization.why.title"),tx("rasterization.why.body")],
 tx("rasterization.try"),
 [tx("rasterization.extra.title"),p(tx("rasterization.extra.body.0"),tx("rasterization.extra.body.1"))],
 defaultQ(tx("rasterization.quiz.question"),[tx("rasterization.quiz.options.0"),tx("rasterization.quiz.options.1"),tx("rasterization.quiz.options.2")],1,tx("rasterization.quiz.feedback.0"),tx("rasterization.quiz.feedback.1"),tx("rasterization.quiz.feedback.2")),{change(k){if(k==='density'){s.x=Math.min(12*s.density-1,Math.floor((s.x+.5)*(s.density===2?2:.5)));s.y=Math.min(9*s.density-1,Math.floor((s.y+.5)*(s.density===2?2:.5)))}}});
lesson(tx("textures-uv.name"),tx("textures-uv.title"),tx("textures-uv.lead"),
 {u:40,v:60,filter:1},()=>{
 const a=[[248,148,94],[97,216,169],[74,127,231],[242,217,137]],f=(x)=>Math.min(1,Math.max(0,2*x/100-.5)),u=f(s.u),v=f(s.v);
 const weights=(x,y)=>s.filter?[(1-x)*(1-y),x*(1-y),(1-x)*y,x*y]:[0,1,2,3].map(i=>Number(i===Number(x>=.5)+2*Number(y>=.5)));
 const mix=w=>[0,1,2].map(j=>Math.round(w.reduce((acc,k,i)=>acc+k*a[i][j],0)));
 const w=weights(u,v),rgb=mix(w);
 const source=svg(218,218,tx("textures-uv.chetiri_teksela_i_tochka_na"),arr(4,i=>rect(9+i%2*100,9+(i>>1)*100,100,100,`rgb(${a[i]})`,'none',1)+txt(59+i%2*100,65+(i>>1)*100,fmt(w[i]*100,1)+'%',N,17))+dot(9+s.u*2,9+s.v*2,8,N)+dot(9+s.u*2,9+s.v*2,4,W),'diagram');
 const field=svg(218,218,tx("textures-uv.uvelichena_tekstura_sled"),arr(32,i=>arr(32,j=>rect(9+i*6.25,9+j*6.25,6.65,6.65,`rgb(${mix(weights(f((i+.5)*100/32),f((j+.5)*100/32)))})`,'none',0)))+dot(9+s.u*2,9+s.v*2,8,N)+dot(9+s.u*2,9+s.v*2,4,W),'diagram');
 return box(stack(row(sel('filter',['Nearest','Linear'],tx("textures-uv.filtar")),reset()),`<div class="pair"><div class="center">${label(tx("textures-uv.tegla"))+source}</div><div class="center">${label(tx("textures-uv.rezultat"))+field}</div></div>`,controls(range('u','U',0,100,1,'',x=>fmt(x/100)),range('v','V',0,100,1,'',x=>fmt(x/100))),row(code(`RGB (${rgb.join(', ')})`),`<span style="display:block;width:24%;height:46px;border-radius:8px;background:rgb(${rgb})"></span>`)),
 s.filter?tx("textures-uv.do_chetiri_sasedni_teksela"):tx("textures-uv.edin_nay_blizak_teksel"),s.filter?tx("textures-uv.parvo_smesvame_lyav_i_desen"):tx("textures-uv.na_granitsata_mezhdu"));
 },[tx("textures-uv.why.title"),tx("textures-uv.why.body")],
 tx("textures-uv.try"),
 [tx("textures-uv.extra.title"),p('<pre>gl.texParameteri(gl.TEXTURE_2D,\n  gl.TEXTURE_MAG_FILTER, gl.LINEAR)</pre>',tx("textures-uv.extra.body.1"),tx("textures-uv.extra.body.2"))],
 defaultQ(tx("textures-uv.quiz.question"),['25%','50%','100%'],0,tx("textures-uv.quiz.feedback.0"),tx("textures-uv.quiz.feedback.1"),tx("textures-uv.quiz.feedback.2")));
lesson(tx("parallel-threads.name"),tx("parallel-threads.title"),tx("parallel-threads.lead"),
 {mode:0,heavy:6},()=>{
 const {mode,heavy:h}=s,seq=mode?'AAAAAAAABBBBBBBB':'ABABABABABABABAB';
 let cost=0;
 const groups=[0,1].map(g=>{
 const a=seq.slice(8*g,8*g+8),c=Number(a.includes('A'))*h+Number(a.includes('B'))*2;cost+=c;
 return stage(sbar(tx("parallel-threads.grupa")+(g+1),tx("parallel-threads.stapki",{n:c}))+['A','B'].map(k=>a.includes(k)?`<div class="cue">${tx("parallel-threads.pat",{k,p0:k==='A'?h:2})}</div>`+nodes([...a].map(v=>[v===k?k:'·',v===k?k==='A'?'live':'sky':'dead'])):'').join(''));
 });
 const occ=(h+2)/cost;
 return box(stack(row(sel('mode',[tx("parallel-threads.smeseni"),tx("parallel-threads.grupirani")],tx("parallel-threads.razpredelenie")),reset()),range('heavy',tx("parallel-threads.operatsii_po_pat_a"),1,12),...groups,stats([tx("parallel-threads.polezni_operatsii"),8*(h+2)],[tx("parallel-threads.grupovi_stapki"),cost],[tx("parallel-threads.aktivni_pozitsii"),fmt(100*occ,1)+'%','mint'])),mode?tx("parallel-threads.vsyaka_grupa_vzema_edin_pat"):tx("parallel-threads.dvata_patya_se_izpalnyavat_s"),tx("parallel-threads.tochkata_e_neaktivna"));
 },[tx("parallel-threads.why.title"),tx("parallel-threads.why.body")],
 tx("parallel-threads.try"),
 [tx("parallel-threads.extra.title"),p(tx("parallel-threads.extra.body.0"),tx("parallel-threads.extra.body.1"))],
 defaultQ(tx("parallel-threads.quiz.question"),['6','4','8'],2,tx("parallel-threads.quiz.feedback.0"),tx("parallel-threads.quiz.feedback.1"),tx("parallel-threads.quiz.feedback.2")));
lesson(tx("sprites-frames.name"),tx("sprites-frames.title"),tx("sprites-frames.lead"),
 {atlas:0,n:600,layers:2,target:60},()=>{
 const {atlas:a,n,layers:l}=s,calls=a?Math.ceil(n/100):n,cpu=2+.028*calls+.002*n,gpu=2+l*(2+.003*n),time=Math.max(cpu,gpu),budget=1000/s.target,mx=Math.max(time,budget),
 tags=['A','B','C'];
 return box(stack(row(sel('atlas',[tx("sprites-frames.tri_teksturi"),tx("sprites-frames.obsht_atlas")],tx("sprites-frames.teksturi")),reset()),row(label(tx('sprites-frames.target')),sel('target',[[30,'30 FPS'],[60,'60 FPS'],[120,'120 FPS']],tx('sprites-frames.target'))),controls(range('n',tx("sprites-frames.spraytove"),100,1200,100),range('layers',tx("sprites-frames.pokrivashti_sloeve"),1,6)),
 stage(label(tx("sprites-frames.parvi_9_sprayta_red_na"))+nodes(Array.from({length:9},(_,i)=>[tags[i%3],['live','sky','stale'][i%3]]))+cue(a?tx("sprites-frames.edin_atlas_razlichni_uv"):tx("sprites-frames.vsyaka_smyana_na_tekstura"))),
 stage(track(tx("sprites-frames.cpu_podgotovka"),fmt(cpu)+' ms',[[cpu,'ocean']],mx)+track(tx("sprites-frames.gpu_risuvane"),fmt(gpu)+' ms',[[gpu,'green']],mx)+track(tx("sprites-frames.byudzhet"),fmt(budget)+' ms',[[budget,'steel']],mx)),
 stats([tx("sprites-frames.komandi"),calls],[tx("sprites-frames.ogranichenie"),cpu>=gpu?'CPU':'GPU'],[tx("sprites-frames.kapatsitet"),fmt(1000/time,1)+' FPS',time>budget?'gold':'mint'])),
 time>budget?tx("sprites-frames.over",{fps:s.target}):tx("sprites-frames.within",{ms:fmt(budget)}),cpu>gpu?tx("sprites-frames.podavaneto_na_komandi_otnema"):tx("sprites-frames.gpu_e_po_bavniyat_etap"));
 },[tx("sprites-frames.why.title"),tx("sprites-frames.why.body")],
 tx("sprites-frames.try"),
 [tx("sprites-frames.extra.title"),p('<pre>CPU = 2 + 0.028 × draws + 0.002 × sprites\nGPU = 2 + layers × (2 + 0.003 × sprites)</pre>',tx("sprites-frames.extra.body.1"),tx("sprites-frames.extra.body.2"))],
 defaultQ(tx("sprites-frames.quiz.question"),[tx("sprites-frames.quiz.options.0"),tx("sprites-frames.quiz.options.1"),tx("sprites-frames.quiz.options.2")],1,tx("sprites-frames.quiz.feedback.0"),tx("sprites-frames.quiz.feedback.1"),tx("sprites-frames.quiz.feedback.2")));
course.intro = addExperiments(E, models);
return course;
}
define.slugs=["command-to-frame","rasterization","textures-uv","parallel-threads","sprites-frames", ...Object.keys(models)];
define.experiments = models;
define.experimentFields = experimentFields;
