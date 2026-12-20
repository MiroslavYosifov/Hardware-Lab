const count=lessons.length;
const guideHTML=`<p>${tx("lab.work_through_the_labs_in")}</p>
<details open><summary>${tx("lab.units_and_quick_calculations")}<span class="chev">${ico('down')}</span></summary>
<dl>
<dt>${tx("lab.bits_and_bytes")}</dt><dd>${tx("lab.8_bits_b_1_byte_b_a_group_of")}</dd>
<dt>${tx("lab.capacity")}</dt><dd>${tx("lab.1_kb_1_000_b_1_kib_1_024_b_1")}</dd>
<dt>${tx("lab.rate_and_time")}</dt><dd>${tx("lab.1_gb_s_125_mb_s_before")}</dd>
<dt>CPU</dt><dd>${tx("lab.1_ghz_10_cycles_per_second")}</dd>
<dt>${tx("lab.rendering")}</dt><dd>${tx("lab.budget_in_ms_1_000_frames")}</dd>
</dl></details>
<details><summary>${tx("lab.parts_of_a_computer")}<span class="chev">${ico('down')}</span></summary><dl>
<dt>${tx("lab.motherboard_interconnects")}</dt><dd>${tx("lab.the_board_physically")}</dd>
<dt>${tx("lab.cpu_registers_and_caches")}</dt><dd>${tx("lab.the_central_processing_unit")}</dd>
<dt>${tx("lab.ram_and_storage")}</dt><dd>${tx("lab.main_memory_typically_uses")}</dd>
<dt>${tx("lab.gpu_and_vram")}</dt><dd>${tx("lab.a_graphics_processor_runs")}</dd>
<dt>${tx("lab.network_and_peripherals")}</dt><dd>${tx("lab.a_network_interface")}</dd>
<dt>${tx("lab.power_and_cooling")}</dt><dd>${tx("lab.a_power_supply_delivers")}</dd></dl></details>
<details><summary>${tx("lab.how_to_read_hardware")}<span class="chev">${ico('down')}</span></summary>
<dl>
<dt>${tx("lab.processor_8_cores_16_threads")}</dt><dd>${tx("lab.a_processor_with_this")}</dd>
<dt>${tx("lab.memory_32_gib_dual_channel_5")}</dt><dd>${tx("lab.capacity_tells_you_what_fits")}</dd>
<dt>${tx("lab.storage_1_tb_m_2_pcie_nvme")}</dt><dd>${tx("lab.m_2_describes_the_physical")}</dd>
<dt>${tx("lab.graphics_8_gib_vram")}</dt><dd>${tx("lab.a_single_3_840_2_160_frame")}</dd>
</dl></details>
<details><summary>${tx("lab.software_and_the_operating")}<span class="chev">${ico('down')}</span></summary><dl>
<dt>${tx("lab.process_and_thread")}</dt><dd>${tx("lab.a_process_has_resources_and")}</dd>
<dt>${tx("lab.stack_and_heap")}</dt><dd>${tx("lab.these_describe_how_software")}</dd>
<dt>${tx("lab.system_calls_and_drivers")}</dt><dd>${tx("lab.programs_use_os_interfaces")}</dd>
<dt>${tx("lab.memory_protection")}</dt><dd>${tx("lab.page_permissions_help_the")}</dd></dl></details>
<details><summary>${tx("lab.models_and_further_reading")}<span class="chev">${ico('down')}</span></summary>
<p>${tx("lab.the_labs_run_offline_they")}</p>
<ul>
<li><a href="https://computationstructures.org/" target="_blank" rel="noopener noreferrer">${tx("lab.mit_computation_structures")}</a> ${tx("lab.covers_circuits_processors")}</li>
<li><a href="https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html" target="_blank" rel="noopener noreferrer">${tx("lab.cornell_cs_3410_on_caches")}</a> ${tx("lab.explains_lines_misses_and")}</li>
<li><a href="https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf" target="_blank" rel="noopener noreferrer">${tx("lab.operating_systems_in_three")}</a> ${tx("lab.explores_page_replacement")}</li>
<li><a href="https://www.cs.cornell.edu/courses/cs5220/2020fa/lec/2020-09-10-arch.html" target="_blank" rel="noopener noreferrer">${tx("lab.cornell_cs_5220_on_single")}</a> ${tx("lab.connects_timing_and_memory")}</li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays" target="_blank" rel="noopener noreferrer">${tx("lab.mdn_on_typed_arrays")}</a> and <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add" target="_blank" rel="noopener noreferrer">${tx("lab.atomics_add")}</a> ${tx("lab.connect_low_level_concepts")}</li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices" target="_blank" rel="noopener noreferrer">${tx("lab.mdn_webgl_best_practices")}</a> ${tx("lab.discusses_batching_and")}</li>
</ul></details>
<details><summary>${tx("lab.your_progress")}<span class="chev">${ico('down')}</span></summary>
<p id="storageText"></p><button class="text-btn" data-act="clearAsk">${tx("lab.reset_course_progress")}</button>
<div id="clearConfirm" hidden><p>${tx("lab.clear_all_checks_and_return")}</p><div class="row"><button class="secondary" data-act="clearCancel">${tx("lab.keep_progress")}</button><button class="primary" data-act="clear">${tx("lab.clear_progress")}</button></div></div></details>`;
const fresh=(i)=>({...lessons[i].init,...(i===9?{log:[]}:{})});
function save(){
 try{localStorage.setItem(key,JSON.stringify({done,id}));storageOK=true}catch{storageOK=false}
 $('#saveNote').textContent=storageOK?tx("lab.progress_saved_in_this"):tx("lab.progress_kept_for_this");
 $('#storageText').textContent=storageOK?tx("lab.this_browser_stores_your"):tx("lab.local_storage_is_unavailable");
}
function restore(){
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.done)){
 done=[...new Set(data.done.filter(n=>Number.isInteger(n)&&n>=0&&n<count))];
 if(Number.isInteger(data.id)&&data.id>=0&&data.id<=count)id=data.id;
 }}catch{}
 states=lessons.map((_,i)=>fresh(i));
}
function updateNav(){
 const mark=i=>done.includes(i)?`<span class="nav-done" aria-label="Passed">${ico('check',16)}</span>`:'';
 let prev='';
 $('#nav').innerHTML=lessons.map(({group,name},i)=>{
 const title=prev===group?'':`<div class="group">${group}</div>`;prev=group;
 return title+`<button class="nav-btn" data-go="${i}" ${i===id?'aria-current="page"':''}><span class="nav-num">${num(i+1)}</span>${name}${mark(i)}</button>`;
 }).join('')+`<button data-go="${count}" class="nav-btn" ${id===count?'aria-current="page"':''}><span class="nav-num">${ico('check',16)}</span>${tx("lab.my_progress")}</button>`;
 $('#score').textContent=done.length+' / '+count;
 $('#bar').style.width=(done.length/count*100)+'%';
 $(tx("lab.progress")).setAttribute('aria-valuenow',done.length);
 $('#mobile').innerHTML=`<div class="brand">${brand}</div><button class="utility" data-act="menu" aria-haspopup="true">${ico('menu')} ${tx("lab.lessons",{p0:done.length,count})}</button>`;
}
function buildCheck(){
 const [question,choices,answer,reasons]=lessons[id].q,chosen=answers[id],correct=chosen===answer,passed=done.includes(id);
 $('#check').innerHTML=`<section class="check" aria-label="Check your understanding">
 <div class="row spread"><div class="tag">${passed?tx("lab.check_passed"):tx("lab.check_your_understanding")}</div>${chosen!==undefined?tx("lab.try_again"):''}</div>
 <div class="question">${question}</div>
 <div class="options">${choices.map((x,i)=>`<button data-answer="${i}" aria-pressed="${i===chosen}" class="choice ${chosen===i?(correct?'correct':'wrong'):''}"><span class="letter">${chosen===i?ico(correct?'tick':'cross',15):'ABC'[i]}</span><span>${x}</span></button>`).join('')}</div>
 <div aria-live="polite">${chosen===undefined?'':`<div class="feedback ${correct?'':'again'}"><strong>${correct?tx("lab.correct"):tx("lab.try_again_2")}</strong> ${reasons[chosen]}</div>`}</div>
 </section>`;
}
function choose(n){
 answers[id]=n;if(n===lessons[id].q[2]&&!done.includes(id)){done.push(id);save();updateNav()}
 buildCheck();$('#check [data-answer="'+n+'"]')?.focus({preventScroll:true});
}
function focusPath(el){
 if(!el||!el.dataset)return '';
 return Object.keys(el.dataset).map(k=>tx("lab.data")+k+'="'+el.dataset[k]+'"]').join('');
}
function draw(){
 if(id===count)return;
 const root=$('#lab'),focus=root.contains(document.activeElement)?focusPath(document.activeElement):'';
 const old=Array.from(root.querySelectorAll(tx("lab.input_type_range")));
 const area=document.createElement('div');area.innerHTML=lessons[id].render();
 // Keep the live range input mounted during pointer drags.
 if(old.length&&old.length===area.querySelectorAll(tx("lab.input_type_range")).length&&old.every(el=>area.querySelector(focusPath(el)))){
 
 const sync=(a,b)=>{
 if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
 if(a.nodeType!==1)return;
 if(a.tagName==='INPUT'){a.value=b.value;a.setAttribute('aria-valuetext',b.getAttribute('aria-valuetext'));return}
 if(!a.querySelector(tx("lab.input_type_range_2"))){if(!a.isEqualNode(b))a.replaceWith(b.cloneNode(true));return}
 for(let i=0;i<b.childNodes.length;i++){
 const c=a.childNodes[i],d=b.childNodes[i];
 if(!c)a.appendChild(d.cloneNode(true));else if(c.nodeName!==d.nodeName)c.replaceWith(d.cloneNode(true));else sync(c,d);
 }
 while(a.childNodes.length>b.childNodes.length)a.lastChild.remove();
 };
 sync(root.firstElementChild,area.firstElementChild);
 }else root.replaceChildren(...area.childNodes);
 if(focus){
 const next=root.querySelector(focus);
 if(next&&next!==document.activeElement&&!next.disabled)next.focus({preventScroll:true});
 }
}
function stop(){if(timer){clearInterval(timer);timer=0}}
function jump(t){
 const l=lessons[id];if(!l?.max)return;
 t=Math.max(0,Math.min(l.max(),t));
 if(l.jump)l.jump(t);else s.step=t;
}
function play(){
 if(timer){stop();draw();return}
 const l=lessons[id];if(!l.max)return;
 if(s.step===l.max())jump(0);
 timer=setInterval(()=>{jump(s.step+1);if(s.step===l.max())stop();draw()},l.delay||1400);
 draw();
}
function menu(show){
 document.body.classList.toggle('menu-open',show);
 $('main').inert=show;$('#mobile').inert=show;
 if(show)($('#nav [aria-current]')||$('#nav button')).focus();else if(innerWidth<=900)$('#mobile .utility')?.focus({preventScroll:true});
}
function review(){
 const left=lessons.map((_,i)=>i).filter(i=>!done.includes(i)),all=!left.length;
 $('#trail').textContent=tx("lab.hardware_lab_review");
 $('#intro').innerHTML=`<h1 tabindex="-1">${tx("lab.your_progress")}</h1><p class="lead">${tx("lab.you_ve_passed_of_checks",{p0:done.length,count,p1:all?tx("lab.try_explaining_the_entire"):tx("lab.each_correct_answer_records")})}</p>`;
 $('#notes').innerHTML=`<div class="review"><div class="tag">${all?tx("lab.all_checks_passed"):tx("lab.still_to_explore")}</div>
 ${all?`<h2>${tx("lab.explain_it_to_another")}</h2><p>${tx("lab.why_might_a_sprite_load")}</p>
 <details class="more"><summary>${tx("lab.compare_your_reasoning")} ${ico('down')}</summary><p>${tx("lab.a_cold_asset_may_require")}</p></details>`:left.map(i=>`<button class="nav-btn" data-go="${i}"><span class="nav-num">${num(i+1)}</span>${lessons[i].name}<span class="nav-done">${ico('arrow',16)}</span></button>`).join('')}
 </div>`;
 $('#bottom').innerHTML=`<button class="back" data-go="11">${ico('back')} ${tx("lab.final_challenge")}</button><button class="forward" data-go="${all?0:left[0]}">${all?tx("lab.revisit_the_course"):tx("lab.continue_learning")} ${ico('arrow')}</button>`;
}
function go(n,first=false){
 stop();if(document.body.classList.contains('menu-open'))menu(false);
 id=Math.max(0,Math.min(n,count));s=states[id];
 save();updateNav();
 for(const x of ['#intro','#notes','#check','#lab','#bottom'])$(x).innerHTML='';
 if(id===count)review();
 else{
 const l=lessons[id];
 $('#trail').innerHTML=`<span>${tx("lab.lab",{p0:num(id+1),count})}</span><span class="line"></span><span class="topic">${l.group}</span>`;
 $('#intro').innerHTML=`<h1 tabindex="-1">${l.title}</h1><p class="lead">${l.lead}</p>`;
 draw();
 $('#notes').innerHTML=`<section class="learn"><div><h2>${l.why[0]}</h2><p>${l.why[1]}</p></div><div class="try"><div class="tag">${ico('target',17)} ${tx("lab.try_it")}</div><p>${l.try}</p></div></section>${more(...l.extra)}`;
 buildCheck();
 $('#bottom').innerHTML=(id>0?`<button class="back" data-go="${id-1}">${ico('back',16)} ${tx("lab.previous")}</button>`:'')+`<button class="forward" data-go="${id+1}">${id===count-1?tx("lab.my_progress"):tx("lab.next")+lessons[id+1].name} ${ico('arrow',17)}</button>`;
 }
 if(!first){window.scrollTo(0,0);$('#intro h1').focus({preventScroll:true})}
}
function setValue(k,v){
 const l=lessons[id];
 if(s[k]===v&&id!==1)return;
 s[k]=v;
 if(id===1)s.last='';
 if(l.max&&!l.keepStep?.includes(k))jump(0);
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.range;if(!k)return;
 stop();setValue(k,+e.target.value);draw();
});
document.addEventListener('click',e=>{
 if(e.target===$('#mask')){menu(false);return}
 const bt=e.target.closest('button');
 if(!bt||bt.disabled)return;
 const {go:target,act:a,k,v,answer,step}=bt.dataset;
 if(target!==undefined){go(+target);return}
 if(a==='play'){play();return}
 const running=timer;stop();
 if(running&&!bt.closest('#lab'))draw();
 if(answer!==undefined){choose(+answer);return}
 if(a==='again'){delete answers[id];buildCheck();$('#check .choice').focus({preventScroll:true});return}
 if(a==='guide'){$('#guide').showModal();$('#guide').scrollTop=0;return}
 if(a==='menu'){menu(true);return}
 if(a==='close'){$('#guide').close();return}
 if(a==='clearAsk'||a==='clearCancel'){$('#clearConfirm').hidden=a==='clearCancel';return}
 if(a==='clear'){
 done=[];answers={};states=lessons.map((_,i)=>fresh(i));$('#clearConfirm').hidden=true;$('#guide').close();go(0);return;
 }
 if(id>=count)return;
 if(k)setValue(k,+v);
 else if(step!==undefined)jump(+step);
 else if(a==='next')jump(s.step+1);
 else if(a==='prev')jump(s.step-1);
 else if(a==='rewind')jump(0);
 else if(a==='end')jump(lessons[id].max());
 else if(a==='reset'){states[id]=s=fresh(id)}
 else lessons[id].action?.(a);
 draw();
});
document.addEventListener('keydown',e=>{if(e.key===tx("lab.escape")&&document.body.classList.contains('menu-open'))menu(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();draw()}});
narrow.addEventListener('change',()=>{if(id===0)draw()});
matchMedia(tx("lab.min_width_901px")).addEventListener('change',e=>{if(e.matches&&document.body.classList.contains('menu-open'))menu(false)});
$('#brand').innerHTML=brand;
$('#guideBtn').innerHTML=ico('book',17)+tx("lab.field_guide");
$('#close').innerHTML=ico('cross');
$('#guideBody').innerHTML=guideHTML;
restore();
go(id,true);