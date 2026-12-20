// Shared drawing + formatting helpers for "sim" lessons (ported from the legacy pages).
import { scoped, decimalSep } from '../../core/i18n.js';
const tx = scoped('ui:');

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
const num=n=>String(n).padStart(2,'0'),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),hex=(n,len=2)=>'0x'+n.toString(16).toUpperCase().padStart(len,'0'),fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',decimalSep());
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
const split=x=>x.split('|');
const R=(m,n,...rows)=>({cost:[m,n],rows});
const end=result=>result.rows.at(-1),bits=(x,n=8)=>(x>>>0).toString(2).padStart(n,'0').slice(-n);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const out=x=>typeof x==='number'?fmt(x,3):x;
const txtrow=(a,b)=>`<div class="visual-title"><span>${a}</span><strong>${b}</strong></div>`;
const list=(items,compact=false)=>`<div class="seq ${compact?'compact':''}">${items.map(([v,w='',c=''])=>`<div class="${c}"><b>${v}</b>${w!==''?`<small>${w}</small>`:''}</div>`).join('')}</div>`;
const seqBits=(x,k=-1)=>list([...bits(x)].map((v,i)=>[v,7-i,i===7-k?'now on':v==='1'?'on':'']),true);
const rail=(name,v,max,tag='',colour='green')=>`<div class="railrow">${txtrow(name,tag||out(v))}${band([[v,colour]],Math.max(max,v,1),name+' '+out(v))}</div>`;
const obs=(...a)=>`<div class="obs">${a.join('')}</div>`;
const seg=(key,items,sel,title)=>`<div class="segments" role="group" aria-label="${esc(title)}">${items.map((v,i)=>`<button data-opt="${key}" data-val="${i}" aria-pressed="${sel===i}">${v}</button>`).join('')}</div>`;
const opts=(a)=>a.split(';').map(x=>split(x));
function inverter(a,t,cap,res,p=true,n=true,build=false){
 let u=build?t===2?1:0:t?a:1-a;
 let top=p&&!u&&(!build||t),bottom=n&&u&&(!build||t);
 const pc=top?M:'#637d82',nc=bottom?M:'#637d82',qc=top||bottom?M:D;
 const lead=(y,up,connected,col)=>{
 return line(`M72 120V${y}H${up?118:128}`,B,2)+(up?dot(123,y,5,N)+`<circle cx="123" cy="${y}" r="5" stroke="${col}" fill="none" stroke-width="2"/>`:'')+
 line(`M128 ${y-18}v36`,col,3)+line(`M137 ${y-19}v38`,col,4)+
 (connected?line(`M138 ${y-14}H166V${up?33:120} M138 ${y+14}H166V${up?120:207}`,col,2.7):'')+
 txt(185,y-4,up?'pMOS':'nMOS',connected?W:D,16,'start')+
 txt(185,y+15,!connected?tx("draw.bez_vrazka"):col===M?tx("draw.provezhda"):tx("draw.izklyuchen"),col===M?M:D,13,'start')
 };
 let s=txt(166,20,'VDD · 1 V',W,15)+line('M138 32H194',pc,3)+
 txt(33,104,build||t?'IN':tx("draw.predi"),B,14)+rect(8,110,48,30,N,B,7)+txt(32,131,build&&!t?'—':u+' V',B,16)+line('M56 120H72',B,2)+dot(72,120,4,B)+
 lead(74,true,p,pc)+lead(165,false,n,nc)+
 line('M166 120H261',qc,2.6)+dot(166,120,4,qc)+
 rect(255,103,63,34,N,qc,8,2)+txt(286,96,'OUT',D,13)+txt(286,125,build?!t?'—':top?'1':bottom?'0':'Z':t===2?'0,5 V':(t===3?1-a:a)+' V',qc,15)+
 line('M146 207H186 M153 213H179 M160 219H172',nc,2.4)+txt(206,216,'0 V',D,14);
 return svg(330,234,tx("draw.invertor_s_dva_upravlyavani"),s)
}
function voltage(a,b,c,t){
 const rc=(b?40:10)*(c?5:10)/1000,max=rc*5,span=Math.min([0,0,.693,5][t]*rc,max);
 const X=v=>49+249*v/max,Y=v=>178-126*v;
 let s=txt(17,24,tx("draw.naprezhenie_na_izhoda"),W,15,'start')+txt(312,24,'V',D,15,'end')+arr(3,i=>line(`M49 ${Y(i/2)}H300`,F,1.5)+txt(37,Y(i/2)+4,out(i/2),D,13,'end'))+
 line('M49 42V178H300',D,1.6)+arr(6,i=>txt(X(i*rc),198,out(i*rc),D,13))+txt(300,220,tx("draw.vreme_ns"),D,13,'end')+
 txt(49,220,`RC = ${out(rc)} ns`,B,13,'start');
 const value=x=>a?Math.exp(-x/rc):1-Math.exp(-x/rc);
 const path=end=>arr(65,i=>(i?'L':'M')+X(i*end/64)+' '+Y(value(i*end/64)));
 if(t>=2)s+=line(`M${X(rc*.693)} 178V115H49`,G,1.8)+txt(292,108,'½ VDD',G,13,'end');
 if(t)s+=line(path(span),M,3.8);
 return svg(330,234,tx("draw.izhodnoto_naprezhenie_se"),s+dot(X(span),Y(value(span)),5,M));
}
function mux(a,b,k,t,fast){
 const left=!k?a:0,right=k?b:0,sel=t?M:D,c1=(!k?sel:D),c2=(k?sel:D);
 let s=txt(28,53,'A '+a,B,18)+txt(28,163,'B '+b,B,18)+
 line('M54 48H165',c1,2.6)+line('M54 158H165',c2,2.6)+
 rect(165,21,118,62,N,c1,12,2)+rect(165,131,118,62,N,c2,12,2)+
 txt(224,49,'A ∧ ¬S',c1,18)+txt(224,72,t>=2?left:'?',W,19)+
 txt(224,159,'B ∧ S',c2,18)+txt(224,182,t>=2?right:'?',W,19)+
 txt(27,107,'S '+k,G,17)+line('M52 101H89V70H102 M89 101V138H165',G)+dot(89,101,3,G)+line('M102 57L126 70L102 83Z',G,2)+dot(131,70,4,G)+line('M135 70H165',G)+
 line('M283 50H327V94H361',c1,3,!!(t===2&&!k))+line('M283 161H327V124H361',c2,3,!!(t===2&&k))+
 rect(361,75,78,66,N,t>=3?M:D,13,2)+txt(400,114,'OR',W,20)+line('M439 108H481',t===3?M:D,3)+
 rect(481,82,84,53,F,t>=3?M:D,10,2)+txt(523,115,'Y '+(t>=3?(left|right):'?'),W,20);
 return svg(585,214,tx("draw.and_za_vseki_vhod_i_or_za"),s)+txtrow(fast?tx("draw.logika_v_gotov_mux"):tx("draw.shema_ot_4_elementa"),t?tx("draw.izbran_vhod")+(k?'B':'A'):tx("draw.s_upravlyava_dvata_patya"))
}
const matrix=cells=>`<div class="matrix">${cells.map(([v,c])=>`<b class="${c||''}">${v}</b>`).join('')}</div>`;
const bitsGrid=(items,hit=-1)=>`<div class="bitgrid">${[[tx("draw.bit"),'76543210'],...items].map(([label,s],j)=>`<b>${label}</b>`+[...String(s)].map((v,i)=>`<i class="${j&&v==='1'?'bit1':''} ${7-i===hit?'hit':''}">${v}</i>`).join('')).join('')}</div>`;
const flow=(a,k)=>`<div class="flow">${a.map((v,i)=>(i?'<i>→</i>':'')+`<strong class="${i===k?'hot':''}">${v}</strong>`).join('')}</div>`;
const chart=(tracks,max)=>`<div class="tline">${tracks.map(([name,...segments])=>`<div><span>${name}</span><div class="axis" style="--unit:${100/max}%">${segments.map(([s,d,c='green'])=>`<i class="${c}" style="left:${100*s/max}%;width:${100*d/max}%"></i>`).join('')}</div></div>`).join('')}</div>`;
const scope=(a,b,c,t)=>{
 const x=k=>73+k*16,begin=a?7:2,end=begin+(b?12:2),coord=i=>161-i*51;
 const wave=(name,i,j,k,col,visible)=>txt(58,coord(i)-9,name,D,15,'end')+line(`M73 ${coord(i)}H${x(25)}`,F,2)+(visible?line(`M73 ${coord(i)}H${x(j)}v-26H${x(k)}v26H${x(25)}`,col,3):'');
 return svg(502,203,tx("draw.vhoden_impuls_i_semplirane"),arr(4,i=>line(`M${x(i*8)} 18V172`,F,2)+txt(x(i*8),192,8*i+' ns',D,14))+wave('IN',2,begin,end,B,true)+
 txt(58,101,'CLK',D,15,'end')+line('M73 109h128v-26h64v26h64v-26h64v26h64v-26h16',G,2.5)+
 wave('OUT',0,c?16:8,Math.min(25,(end>16?24:16)+8*c),M,t>1&&end>8));
};

/** Locals every legacy diagram case relied on. */
const ctx=(l,args,t,rows)=>{
 const [a,b,c,d]=args,[phase,reason,x,y,z]=rows[t],done=t===rows.length-1,tag=l.id;
 const states=()=>list([x,y,z].map((v,i)=>[out(v),l.fields[i],v==='—'||v==='?'?'':i===2?'on':'']));
 const traces=(labels,step=t)=>obs(flow(labels,Math.min(labels.length-1,step)),states());
 const strip=(n,fn)=>list(Array.from({length:n},(_,i)=>fn(i)),true);
 return {a,b,c,d,phase,reason,x,y,z,done,tag,states,traces,strip};
};
/** Fallback diagram for lessons without their own. */
const defaultDiagram=(l,args,t,rows)=>ctx(l,args,t,rows).traces(rows.map(r=>r[0]));

export const kit = { icons, ico, num, arr, hex, fmt, svg, band, legend, M, G, B, W, D, F, N, rect, dot, line, txt, defs, pins, screw, pad, ticks8, split, R, end, bits, esc, out, txtrow, list, seqBits, rail, obs, seg, opts, inverter, voltage, mux, matrix, bitsGrid, flow, chart, scope, ctx, defaultDiagram, scoped: m => scoped('mod:' + m + ':') };
export { icons, ico, num, arr, hex, fmt, svg, band, legend, M, G, B, W, D, F, N, rect, dot, line, txt, defs, pins, screw, pad, ticks8, split, R, end, bits, esc, out, txtrow, list, seqBits, rail, obs, seg, opts, inverter, voltage, mux, matrix, bitsGrid, flow, chart, scope, ctx, defaultDiagram };
