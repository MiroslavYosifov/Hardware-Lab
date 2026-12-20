const $=q=>document.querySelector(q);
const icons={
 chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/><rect x="9" y="9" width="6" height="6" rx=".8"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
 book:'<path d="M12 6c-3-2-7-2-10-1v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
 tick:'<path d="m5 12 4 4L19 6"/>',cross:'<path d="m6 6 12 12M6 18 18 6"/>',menu:'<path d="M3 6h18M3 12h13M3 18h18"/>',
 reset:'<path d="M3 10a9 9 0 1 1 2.4 8.6M3 4v6h6"/>',
 play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 end:'<path d="m5 5 10 7-10 7Z" fill="currentColor"/><path d="M19 5v14"/>',
 code:'<path d="m7 7-5 5 5 5M17 7l5 5-5 5m-4-13-3 16"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12h.1"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
};
const ico=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;
const num=n=>String(n).padStart(2,'0'),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),hex=(n,len=2)=>'0x'+n.toString(16).toUpperCase().padStart(len,'0'),fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',',');
const brand=`<span class="logo">${ico('chip',25)}</span>Hardware Lab`;
const lessons=[];
let id=0,s,states=[],timer=0,answers={},done=[],storageOK=false;
const key='hardware-lab.bg.Display.v1';
const narrow=matchMedia('(max-width:620px)');
const segment=(key,values,label)=>`<div class="segments" role="group" aria-label="${label}">${values.map(([v,t])=>`<button data-k="${key}" data-v="${v}" aria-pressed="${s[key]===v}">${t}</button>`).join('')}</div>`;
const range=(key,title,min,max,step=1,unit='',fmtFn=x=>fmt(x,3))=>`<label class="slider"><span>${title}<output>${fmtFn(s[key])}${unit}</output></span><input aria-label="${title}" data-range="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}" aria-valuetext="${fmtFn(s[key])}${unit}"></label>`;
const stats=(...data)=>`<div class="stats">${data.map(([label,value,cls=''])=>`<div class="stat"><span>${label}</span><b class="${cls}">${value}</b></div>`).join('')}</div>`;
const ib=(a,i,label,off=false)=>`<button class="icon" data-act="${a}" title="${label}" aria-label="${label}" ${off?'disabled':''}>${ico(i,17)}</button>`;
const reset=()=>ib('reset','reset',tx("lab.nachalni_nastroyki"));
const tools=(max,options={})=>`<div class="playback">${ib('rewind','reset',tx("lab.varni_v_nachaloto"),!s.step&&!timer)}${ib('prev','back',tx("lab.predishna_stapka"),!s.step)}${ib('play',timer?'pause':'play',timer?tx("lab.pauza"):s.step>=max?tx("lab.pusni_otnachalo"):tx("lab.avtomatichno_izpalnenie"))}${options.fast?ib('end','end',tx("lab.kam_rezultata"),s.step>=max):''}<button class="primary" data-act="${s.step>=max?'rewind':'next'}">${s.step>=max?tx("lab.otnachalo"):options.label||tx("lab.napred")} ${ico(s.step>=max?'reset':'arrow',16)}</button></div>`;
const strip=(seq,kinds=[])=>`<div class="stepstrip ${seq.length>=15?'long':''}" role="group" aria-label="${tx("lab.izberi_stapka")}">${seq.map((l,i)=>`<button data-step="${i+1}" class="${i+1===s.step?'now':i<s.step?'past':''} ${kinds[i]||''}" aria-label="${tx("lab.stapka",{p0:i+1,l,p1:kinds[i]||''})}" ${s.step===i+1?'aria-current="step"':''}>${l}</button>`).join('')}</div>`;
const box=(inner,title,desc,buttons='',cls='')=>`<section class="labbox" aria-label="${tx("lab.interaktiven_model")}"><div class="dark ${cls}">${inner}</div><div class="explain"><div class="msg" aria-live="${timer?'off':'polite'}" aria-atomic="true"><h3>${title}</h3><p>${desc}</p></div>${buttons}</div></section>`;
function panel(title,content){return `<div class="plate stack sm"><div class="tiny">${title}</div>${content}</div>`}
const more=(title,body)=>`<details class="more"><summary>${ico('code',19)}${title}<span class="chev">${ico('down')}</span></summary><div class="body">${body}</div></details>`;
const svg=(w,h,desc,body,cls='')=>`<svg class="${cls}" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const band=(parts,total,desc)=>`<div class="band" role="img" aria-label="${desc}">${parts.map(([v,cls])=>`<i class="${cls}" style="width:${100*v/Math.max(.00001,total)}%"></i>`).join('')}</div>`;
const legend=(...items)=>`<div class="legend">${items.map(([t,c])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div>`;
const M='#71edbc',G='#ffcb78',B='#8bc8fc',W='#edf7f6',D='#adc5c7',F='#24424b',N='#0b1c22';
const rect=(x,y,w,h,fill=F,stroke='none',r=6,sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot=(x,y,r=3,fill=M)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line=(path,c='#557982',sw=2,pulse=false)=>`<path d="${path}" stroke="${c}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${pulse?`<path class="pulse" d="${path}" stroke="#fff9cd" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 29" fill="none"/>`:''}`;
const txt=(x,y,t,c=W,f=17,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-family="ui-monospace,Consolas,monospace" font-size="${f}" font-weight="550">${t}</text>`;
const defs=`<defs><linearGradient id="steel" x2="1" y2="1"><stop stop-color="#f6f7e9"/><stop offset=".46" stop-color="#97b1b8"/><stop offset=".56" stop-color="#d2dfd7"/><stop offset="1" stop-color="#70868f"/></linearGradient><linearGradient id="pcb" x2="0.8" y2="1"><stop stop-color="#287061"/><stop offset="1" stop-color="#133936"/></linearGradient><linearGradient id="chip" x2=".6" y2="1"><stop stop-color="#324b58"/><stop offset="1" stop-color="#0b151d"/></linearGradient><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5086ba"/><stop offset=".64" stop-color="#f8c892"/></linearGradient><linearGradient id="gold" x2="0.7" y2="1"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#b68b49"/></linearGradient></defs>`;
const pins=(x,y,n,pitch,width,h,fill='url(#gold)')=>arr(n,k=>rect(x+k*pitch,y,width,h,fill,'none',1));
const screw=(x,y)=>dot(x,y,7,'#8eacaa')+dot(x,y,5,'#132c30')+line(`M${x-3} ${y}h6M${x} ${y-3}v6`,'#9baca5',1.5);
const pad=(on,x,y,w,h)=>on?rect(x,y,w,h,'#77f1bd13',M,8,2.6):'';
const stack=(...rows)=>`<div class="stack">${rows.join('')}</div>`;
const row=(...rows)=>`<div class="row spread">${rows.join('')}</div>`;
const label=t=>`<span class="unit">${t}</span>`;
const cue=t=>`<div class="cue">${t}</div>`;
const status=t=>`<span class="status">${t}</span>`;
const sbar=(left,right)=>`<div class="scene-label"><span>${left}</span><b>${right}</b></div>`;
const controls=(...rows)=>`<div class="range-list">${rows.join('')}</div>`;
const stage=(x,cls='')=>`<div class="plate stack sm ${cls}">${x}</div>`;
const code=t=>`<div class="state">${t}</div>`;
const p=(...ps)=>ps.map(v=>v.startsWith('<pre>')?v:`<p>${v}</p>`).join('');
const sel=(k,opts,name)=>segment(k,opts.map((t,i)=>Array.isArray(t)?t:[i,t]),name);
const nodes=(list,cols=list.length)=>`<div class="hlist" style="--n:${cols}">${list.map(([val,cls='',subtitle=''])=>`<div class="node ${cls}"><b>${val}</b>${subtitle!==''?`<span>${subtitle}</span>`:''}</div>`).join('')}</div>`;
const duo=(a,b,equal=true)=>`<div class="figure-row ${equal?'equal':''}">${a}${b}</div>`;
const track=(name,value,parts,max)=>`<div class="track">${sbar(name,value)}${band(parts,max,name+' '+value)}</div>`;
const route=(labels,step)=>`<div class="route">${labels.map((n,i)=>`<button class="routebtn ${i<step?'past':''}" data-step="${i}" ${step===i?'aria-current="step"':''}><span></span>${n}</button>`).join('')}</div>`;
function table(head,rows){
 const r=(vals,cls='')=>`<div class="trow ${cls}" style="--n:${head.length}">${vals.map(v=>Array.isArray(v)?`<div class="${v[1]}">${v[0]}</div>`:`<div>${v}</div>`).join('')}</div>`;
 return `<div class="tablegrid">${r(head,'head')}${rows.map(x=>r(x)).join('')}</div>`;
}
const stepHead=(name,n)=>row(`<div class="tag">${name}</div>`,status(tx("lab.stapka_2",{p0:s.step+1,n})));
const ticks=n=>Array.from({length:n},(_,i)=>i+1);
const defaultQ=(q,ch,ans,a,b,c)=>[q,ch,ans,[a,b,c]];
function lesson(name,title,lead,init,render,why,task,extra,q,props={}){
 const group=[tx("lab.ustroystvo"),tx("lab.mehanizmi"),tx("lab.mehanizmi"),tx("lab.prilozhenie"),tx("lab.prilozhenie")][lessons.length];
 lessons.push({name,title,lead,init,render,why,try:task,extra,q,group,...props});
}
function welcome(name,title,lead,diagram,phases,why,task,extra,q,custom={}){
 lesson(name,title,lead,{step:0,...custom.init},()=>{
 const step=s.step,phase=phases[step];
 return box(stack(custom.header?custom.header():stepHead(tx("lab.display_ustroystvo"),phases.length),`<div class="hero-frame">${diagram(step)}</div>`,route(phases.map(x=>x[0]),step)),
 phase[1],typeof phase[2]==='function'?phase[2]():phase[2],tools(phases.length-1),'map');
 },why,task,extra,q,{max:()=>phases.length-1,delay:5100,...(custom.opts||{})});
}