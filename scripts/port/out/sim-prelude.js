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
const ticks8=Array.from({length:8},(_,i)=>i);
let group,active=0,st,playing=0,topic,run,completed=[],mem={},storage=true,guideType='';
const split=x=>x.split('|'), nar=matchMedia('(max-width:680px)');
const levels=[tx("sim.elektronika"),tx("sim.arhitektura"),tx("sim.operatsionni_sistemi"),tx("sim.ot_koda_do_harduera"),tx("sim.optimizatsiya"),tx("sim.8_bitov_kompyutar")];
const key='hardware-journey-bg-v2';
const R=(m,n,...rows)=>({cost:[m,n],rows});
const end=result=>result.rows.at(-1), bits=(x,n=8)=>(x>>>0).toString(2).padStart(n,'0').slice(-n);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const out=x=>typeof x==='number'?fmt(x,3):x;
const txtrow=(a,b)=>`<div class="visual-title"><span>${a}</span><strong>${b}</strong></div>`;
const list=(items,compact=false)=>`<div class="seq ${compact?'compact':''}">${items.map(([v,w='',c=''])=>`<div class="${c}"><b>${v}</b>${w!==''?`<small>${w}</small>`:''}</div>`).join('')}</div>`;
const seqBits=(x,k=-1)=>list([...bits(x)].map((v,i)=>[v,7-i,i===7-k?'now on':v==='1'?'on':'']),true);
const rail=(name,v,max,tag='',colour='green')=>`<div class="railrow">${txtrow(name,tag||out(v))}${band([[v,colour]],Math.max(max,v,1),name+' '+out(v))}</div>`;
const obs=(...a)=>`<div class="obs">${a.join('')}</div>`;
const seg=(key,items,sel,title)=>`<div class="segments" role="group" aria-label="${esc(title)}">${items.map((v,i)=>`<button data-opt="${key}" data-val="${i}" aria-pressed="${sel===i}">${v}</button>`).join('')}</div>`;
const opts=(a)=>a.split(';').map(x=>split(x));
function L(id,name,title,theory,gloss,settings,fields,model,target,hint,answer,trade,sample='',visual=null){
 const inputs=opts(settings),combos=inputs.reduce((acc,[_,...values])=>acc.flatMap(x=>values.map((z,i)=>[...x,i])),[[]]);
 const test=a=>typeof answer==='function'?answer(...a):answer.every((n,i)=>n===-1||n===a[i]);
 const alt=combos.map(a=>String(out(end(model(...a))[4])));
 lessons.push({id,group,name,title,theory,terms:opts(gloss),inputs,fields:split(fields),model,target,hint,test,trade:split(trade),sample,visual,combos,answers:[...new Set(alt)]});
}