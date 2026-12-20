let annotations={};
const noteTopics=()=>lessons.filter(l=>(annotations[l.id]||'').trim());
function noteStats(){
 const n=noteTopics().length;
 for(const v of document.querySelectorAll('[data-act="saveNotes"]')){
  v.textContent=tx("sim.iztegli_vsichki_belezhki")+n;v.disabled=!n;
 }
 const status=$('#noteStatus');if(status)status.textContent=storage?tx("sim.belezhkite_ostavat_v_tozi"):tx("sim.brauzarat_ne_pazi_promenite");
}
function notePanel(){
 $('#feedback').innerHTML=`<details><summary>${ico('book',16)} ${tx("sim.belezhki_po_temata",{p0:(annotations[topic.id]||'').trim()?'· 1':''})}<span class="chev">${ico('down',16)}</span></summary>
 <label for="thought">${tx("sim.kakvo_nauchi_i_kakvo_ostana")}</label><textarea id="thought" rows="3" maxlength="4000" placeholder="${tx("sim.naprimer_koya_stapka_ima")}"></textarea>
 <div class="row spread"><span class="mini" id="noteStatus"></span><button class="utility" data-act="saveNotes"></button></div></details>`;
 $('#thought').value=annotations[topic.id]||'';
 $('#thought').oninput=e=>{annotations[topic.id]=e.target.value;save();noteStats()};
 noteStats();
}
function saveNotes(){
 const items=noteTopics();if(!items.length)return;
 const report=items.map(l=>(l.id==='asm'?'P12':l.id)+' · '+l.title+'\n'+annotations[l.id].trim()).join('\n\n');
 const url=URL.createObjectURL(new Blob([tx("sim.hardware_lab_belezhki")+report+'\n'],{type:'text/plain;charset=utf-8'}));
 const el=document.createElement('a');el.href=url;el.download='hardware-notes-bg.txt';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
const sourceGroups=[
 [[tx("sim.mit_cmos_i_tsifrova_logika"),'https://computationstructures.org/videos/cmos/lecture.html'],[tx("sim.cornell_protsesor_i_pat_na"),'https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/proc.html'],[tx("sim.nvidia_rabota_s_pametta"),'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html'],[tx("sim.ostep_flash_pamet"),'https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf']],
 [['Linux · DMA','https://docs.kernel.org/core-api/dma-api.html'],[tx("sim.uefi_spetsifikatsii"),'https://uefi.org/specifications'],[tx("sim.mit_kompyutarna_arhitektura"),'https://computationstructures.org/']],
 [[tx("sim.ostep_operatsionni_sistemi"),'https://pages.cs.wisc.edu/~remzi/OSTEP/'],[tx("sim.linux_tablitsi_na"),'https://docs.kernel.org/mm/page_tables.html'],[tx("sim.linux_sinhronizatsiya"),'https://docs.kernel.org/locking/spinlocks.html']],
 [[tx("sim.v8_maglev_i_optimizatsii"),'https://v8.dev/blog/maglev'],[tx("sim.v8_sabirane_na_otpadatsi"),'https://v8.dev/blog/concurrent-marking'],[tx("sim.node_js_event_loop_i_worker"),'https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop'],[tx("sim.mdn_kak_raboti_brauzarat"),'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work'],['Linux · NAPI','https://docs.kernel.org/networking/napi.html'],[tx("sim.postgresql_traynost_na"),'https://www.postgresql.org/docs/current/wal-reliability.html']],
 [[tx("sim.cornell_keshove"),'https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html'],['MDN · WebGL','https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices']],
 [['MIT · Computation Structures','https://computationstructures.org/'],[tx("sim.cornell_kontrolni_signali"),'https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/proc.html']]
];
const groups=[...new Set(lessons.map(l=>l.group))];
const terms=lessons.flatMap((l,i)=>l.terms.map(([name,def,ex])=>({name,def,ex,i})));
const termBtn=x=>`<button class="term" data-term="${terms.indexOf(x)}">${ico('book',15)}${x.name}</button>`;
const fresh=l=>({args:l.inputs.map(()=>0),base:l.inputs.map(()=>0),step:0,guess:null,checked:false,open:false});
function save(){
 try{localStorage.setItem(key,JSON.stringify({completed,last:topic.id,code:asmText,annotations}));storage=true}catch{storage=false}
 $('#saveNote').textContent=storage?tx("sim.napredakat_se_pazi_v_tozi"):tx("sim.napredakat_se_pazi_do");
}
function readProgress(){
 try{
 const x=JSON.parse(localStorage.getItem(key));if(!x)return;
 if(Array.isArray(x.completed))completed=x.completed.filter(a=>typeof a==='string');
 if(x.annotations&&typeof x.annotations==='object')annotations=Object.fromEntries(Object.entries(x.annotations).filter(([k,v])=>typeof v==='string'&&v.length<=4000));
 if(typeof x.code==='string'&&x.code.length<5000)asmText=x.code;
 active=Math.max(0,lessons.findIndex(l=>l.id===x.last));
 }catch{}
}
function nav(){
 const n=lessons.filter(l=>completed.includes(l.id)).length;
 $('#score').textContent=n+' / '+lessons.length;
 $('#bar').style.width=n/lessons.length*100+'%';$('.progress').setAttribute('aria-valuemax',lessons.length);$('.progress').setAttribute('aria-valuenow',n);
 $('#mobile').innerHTML=`<div class="brand">${brand}</div><button class="utility" data-act="menu">${ico('menu')} ${tx("sim.temi",{n,p0:lessons.length})}</button>`;
 $('#nav').innerHTML=groups.map(g=>`<details ${topic.group===g?'open':''}><summary><span>${g<5?num(g+2):'★'}</span><span>${levels[g]}</span>${ico('down',15)}</summary>${lessons.map((l,i)=>l.group!==g?'':`<button class="nav-btn" data-go="${i}" ${i===active?'aria-current="page"':''}><span class="nav-num">${l.id==='asm'?'P12':l.id}</span>${l.name}${completed.includes(l.id)?`<span class="nav-done">${ico('check',15)}</span>`:''}</button>`).join('')}</details>`).join('')+`<div class="navsearch"><button class="utility" data-act="review">${ico('target',16)} ${tx("sim.zadachi")}</button><button class="utility" data-act="find">${ico('menu',15)} ${tx("sim.tarsi")}</button></div>`;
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
 save();nav();
 $('#trail').innerHTML=`<span>${topic.group===5?tx("sim.proekt"):tx("sim.nivo")+(2+topic.group)} · ${topic.id==='asm'?'CPU':topic.id}</span><span class="line"></span><span class="topic">${levels[topic.group]}</span>`;
 $('#intro').innerHTML=`<h1 tabindex="-1">${topic.title}</h1>
 <div class="theory"><details open><summary>${ico('book',16)} ${tx("sim.teoriya")} <span class="chev">${ico('down',16)}</span></summary><p>${topic.theory}</p></details></div>
 <div class="termbar">${terms.filter(t=>t.i===active).map(termBtn).join('')}${topic.sample?`<button class="term" data-act="example">${ico('code',16)} ${tx("sim.primer")}</button>`:''}</div>`;
 $('#notes').innerHTML='';$('#check').innerHTML='';
 notePanel();
 $('#bottom').innerHTML=(n?`<button class="back" data-go="${n-1}">${ico('back')} ${tx("sim.nazad")}</button>`:'')+(active+1<lessons.length?`<button class="forward" data-go="${active+1}">${tx("sim.napred",{p0:lessons[n+1].name})} ${ico('arrow',16)}</button>`:`<button class="forward" data-act="review">${tx("sim.rezultati")} ${ico('arrow')}</button>`);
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
 const choices=[...others,answer].sort((a,b)=>a.localeCompare(b,'bg',{numeric:true}));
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
 ${settings(l,a)}<div class="draw">${l.visual?l.visual(a,t,rows):diagram(l,a,t,rows)}</div>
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
 title=tx("sim.zadachi_za_samoproverka");body=`<button class="utility" data-act="saveNotes"></button><p>${tx("sim.natisni_tema_za_da_otvorish")}</p>`+lessons.map((l,i)=>`<button class="nav-btn" data-go="${i}">${completed.includes(l.id)?ico('check'):ico('target')} ${l.id} · ${l.name}</button>`).join('')+details(tx("sim.zapazvane_i_nulirane"),`<p>${tx("sim.pazyat_se_reshenite_zadachi")}</p><button class="text-btn" data-act="clear">${tx("sim.nuliray_napredaka_v_tozi")}</button><div id="confirm" hidden><p>${tx("sim.shte_se_iztriyat_otmetkite_i")}</p><button class="secondary" data-act="clearall">${tx("sim.potvarzhdavam")}</button></div>`);
 }else{
 body=`<p>${tx("sim.parvo_procheti_teoriyata")}</p>`+
 details(tx("sim.iztochnitsi_i_granitsi"),`<p>${tx("sim.simulatsiite_sa_oprosteni")}</p><ul>${groups.flatMap(g=>sourceGroups[g]).map(([a,b])=>`<li><a href="${b}" rel="noopener noreferrer" target="_blank">${a}</a></li>`).join('')}</ul>`)+
 `<input type="search" id="search" placeholder="${tx("sim.tarsi_tema_ili_termin")}" aria-label="${tx("sim.tarsi")}"><div id="results"></div>`;
 }
 $('#guidetitle').textContent=title;$('#guideBody').innerHTML=body;
 if(mode==='review')noteStats();if(!modal.open)modal.showModal();modal.scrollTop=0;
 if($('#search')){
 const update=()=>{const q=$('#search').value.toLowerCase().trim();$('#results').innerHTML=lessons.map((l,i)=>{
 const glossary=terms.filter(t=>t.i===i);if(![l.name,l.title,l.theory,...glossary.flatMap(x=>[x.name,x.def])].join(' ').toLowerCase().includes(q))return '';
 return details((l.id==='asm'?'P12':l.id)+' · '+l.name,`<button class="text-btn" data-go="${i}">${tx("sim.otvori_temata")}</button><dl>${glossary.map(term).join('')}</dl>`)
 }).join('')||tx("sim.nyama_savpadeniya")};$('#search').oninput=update;update();if(mode==='find')$('#search').focus();
 }
}
document.addEventListener('click',e=>{
 if(e.target===$('#mask')){menu(false);return}
 const button=e.target.closest('button');if(!button||button.disabled)return;
 const ds=button.dataset,a=ds.act,sel=Object.entries(ds).map(([k,v])=>'[data-'+k+'="'+CSS.escape(v)+'"]').join('');
 if(a==='play'){play();focused(sel);return}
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open'))menu(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();draw()}});
nar.addEventListener('change',()=>{if(topic.id!=='asm')draw()});
matchMedia('(min-width:901px)').addEventListener('change',e=>{if(e.matches&&document.body.classList.contains('menu-open'))menu(false)});
$('#brand').innerHTML=brand;
$('.topic-wrap .group').textContent=groups.length>1?tx("sim.interaktiven_kurs"):tx("sim.chast")+(groups[0]===5?'★':num(2+groups[0]));
$('#heading').textContent=groups.length>1?tx("sim.kompyutarni_sistemi"):levels[groups[0]];
$('#topic').textContent=groups.length>1?tx("sim.ot_tranzistora_do"):lessons.length+tx("sim.interaktivni_temi");
$('#guideBtn').innerHTML=ico('book',17)+tx("sim.rechnik");
$('#close').innerHTML=ico('cross');
readProgress();
$('#bottom').insertAdjacentHTML('beforebegin','<div id="feedback"></div>');
go(active,true);