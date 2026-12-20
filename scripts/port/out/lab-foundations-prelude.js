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
const num=n=>String(n).padStart(2,'0'),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),hex=(n,len=2)=>'0x'+n.toString(16).toUpperCase().padStart(len,'0'),fmt=(n,d=2)=>Number(n.toFixed(d)).toString();
const brand=`<span class="logo">${ico('chip',25)}</span>${tx("lab.hardware_lab")}`;
const lessons=[];
let id=0,s,states=[],timer=0,answers={},done=[],storageOK=false;
const key=tx("lab.hardware_workbook_en_v1");
const narrow=matchMedia(tx("lab.max_width_620px"));
const segment=(key,values,label)=>`<div class="segments" role="group" aria-label="${label}">${values.map(([v,t])=>`<button data-k="${key}" data-v="${v}" aria-pressed="${s[key]===v}">${t}</button>`).join('')}</div>`;
const range=(key,title,min,max,step=1,unit='',fmtFn=x=>x)=>`<label class="slider"><span>${title}<output>${fmtFn(s[key])}${unit}</output></span><input aria-label="${title}" data-range="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}" aria-valuetext="${fmtFn(s[key])}${unit}"></label>`;
const stats=(...data)=>`<div class="stats">${data.map(([label,value,cls=''])=>`<div class="stat"><span>${label}</span><b class="${cls}">${value}</b></div>`).join('')}</div>`;
const ib=(a,i,label,off=false)=>`<button class="icon" data-act="${a}" title="${label}" aria-label="${label}" ${off?'disabled':''}>${ico(i,17)}</button>`;
const reset=()=>ib('reset','reset',tx("lab.reset_this_experiment"));
const tools=(max,options={})=>`<div class="playback">${ib('rewind','reset',tx("lab.return_to_the_beginning"),!s.step&&!timer)}${ib('prev','back',tx("lab.previous_step"),!s.step)}${ib('play',timer?'pause':'play',timer?tx("lab.pause"):s.step>=max?tx("lab.play_again"):tx("lab.play_steps"))}${options.fast?ib('end','end',tx("lab.jump_to_the_result"),s.step>=max):''}<button class="primary" data-act="${s.step>=max?'rewind':'next'}">${s.step>=max?tx("lab.replay"):options.label||tx("lab.next_step")} ${ico(s.step>=max?'reset':'arrow',16)}</button></div>`;
const strip=(seq,kinds=[])=>`<div class="stepstrip ${seq.length>=15?'long':''}" role="group" aria-label="${tx("lab.jump_to_a_step")}">${seq.map((l,i)=>`<button data-step="${i+1}" class="${i+1===s.step?'now':i<s.step?'past':''} ${kinds[i]||''}" aria-label="${tx("lab.step",{p0:i+1,l,p1:kinds[i]||''})}" ${s.step===i+1?'aria-current="step"':''}>${l}</button>`).join('')}</div>`;
const box=(inner,title,desc,buttons='',cls='')=>`<section class="labbox" aria-label="${tx("lab.interactive_experiment")}"><div class="dark ${cls}">${inner}</div><div class="explain"><div class="msg" aria-live="${timer?'off':'polite'}" aria-atomic="true"><h3>${title}</h3><p>${desc}</p></div>${buttons}</div></section>`;
function panel(title,content){return `<div class="plate stack sm"><div class="tiny">${title}</div>${content}</div>`}
const more=(title,body)=>`<details class="more"><summary>${ico('code',19)}${title}<span class="chev">${ico('down')}</span></summary><div class="body">${body}</div></details>`;
const svg=(w,h,desc,body,cls='')=>`<svg class="${cls}" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;