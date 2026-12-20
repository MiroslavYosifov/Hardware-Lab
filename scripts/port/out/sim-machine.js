const examples=[`LOAD R1,10
LOAD R2,20
ADD R3,R1,R2
STORE R3,0xFF
HALT`,`LOAD R1,255
LOAD R2,1
ADD R3,R1,R2
STORE R3,255
HALT`,`LOAD R1,4
LOAD R2,1
ADD R3,R3,R1
SUB R1,R1,R2
JZ 6
JMP 2
STORE R3,255
HALT`,`LOAD R0,7
STORE R0,30
READ R1,30
XOR R3,R1,R0
STORE R3,255
HALT`];
const defaultProgram=examples[0],opnames=['HALT','LOAD','ADD','STORE','SUB','AND','XOR','READ','JMP','JZ','OR'];
let asmText=defaultProgram;
const wiring=[tx("machine.izpravna_shema"),tx("machine.bez_prenos_c4"),tx("machine.bez_zapis_v_ram"),tx("machine.bez_zapis_v_registri")];
const faults=[tx("machine.promeni_svarzvaneto_za_da"),tx("machine.prenosat_ot_bit_3_kam_bit_4"),tx("machine.adresat_i_dannite_sa"),tx("machine.pri_load_read_i_operatsii_na")];
function assemblyPanel(){
 const topics=lessons.filter(l=>l.group===5),n=topics.filter(l=>completed.includes(l.id)).length;
 return `<section class="exercise project"><div class="row spread"><h2>${tx("machine.proverki_na_kompyutara")}</h2><strong>${n} / 12</strong></div><div class="mini">${tx("machine.otmetkata_pokazva_uspeshen")}</div><div class="partlist">${topics.map((l,i)=>`<button data-go="${lessons.indexOf(l)}" class="${completed.includes(l.id)?'ok':''}" ${topic===l?'aria-current="true"':''}>${completed.includes(l.id)?'✓':num(i+1)} · ${l.name}</button>`).join('')}</div></section>`;
}
const isALU=op=>[2,4,5,6,10].includes(op);
function assemble(code){
 const rom=[];
 if(code.length>4500)throw Error(tx("machine.nay_mnogo_4500_simvola"));
 code.split(/\r?\n/).forEach((line,i)=>{
  let s=line.split(/[;#]/)[0].trim().toUpperCase();if(!s)return;
  const fail=m=>{throw Error(tx("machine.red")+(i+1)+' · '+m)};
  const [name]=s.split(/\s+/),op=opnames.indexOf(name),rest=s.slice(name.length).trim(),p=rest?rest.split(',').map(x=>x.trim()):[];
  if(op===-1)fail(tx("machine.nepoznata_komanda_vizh"));
  const reg=i=>/^R[0-3]$/.test(p[i])?+p[i][1]:fail(tx("machine.izberi_registar_r0_r1_r2_ili"));
  const val=i=>/^(?:\d+|0X[0-9A-F]+)$/.test(p[i])&&+p[i]<256?+p[i]:fail(tx("machine.ochakva_se_chislo_mezhdu_0_i"));
  const argc=op===0?0:op===8||op===9?1:isALU(op)?3:2;
  if(argc!==p.length)fail(name+tx("machine.ochakva")+argc+tx("machine.operanda_razdelyay_gi_sas"));
  let w=op<<12;if(argc>=2)w|=reg(0)<<10;
  if(argc===3)w|=reg(1)<<8|reg(2)<<6;
  if(argc===2)w|=val(1);if(argc===1)w|=val(0);
  if(rom.length>=256)fail(tx("machine.pametta_pobira_256_komandi"));
  rom.push({w,s,i:i+1});
 });
 if(!rom.length)throw Error(tx("machine.vavedi_pone_edna"));
 return rom;
}
function ALU8(op,x,y,gap=false){
 let c=+(op===4),z=0,chain='';
 for(let i=0;i<8;i++){
 if(i===4&&gap)c=0;
 const a=x>>i&1,b=(y>>i&1)^+(op===4),sum=a^b^c;
 let v=op===5?a&b:op===6?a^b:op===10?a|b:sum;
 c=op===2||op===4?(a&b)|((a^b)&c):0;
 chain=c+chain;z|=v<<i;
 }return {z,c,chain};
}
function execute(code,wire=0){
 const rom=assemble(code),ram=new Uint8Array(256),r=[0,0,0,0],rows=[];
 let pc=0,ip=0,ir=null,z=0,c=0,k=0,halt=false,error='',calc=false,stored=false,addr=255,chain='',stores=0;
 function snap(label,reason,phase){rows.push({label,reason,phase,pc,ip,ir,r:[...r],z,c,k,addr,ram:ram.slice(),chain})}
 snap(tx("machine.gotovnost"),tx("machine.adresite_v_programata"),0);
 while(!halt&&k<256){
  ip=pc;ir=rom[ip];if(!ir){error=tx("machine.nyama_komanda_na_adres")+ip+tx("machine.proveri_prehodite_i_dobavi");break}
  pc=(pc+1)&255;k++;chain='';
  snap(tx("machine.izvlichane")+ip,tx("machine.pc_socheshe_kam_duma",{ip,p0:hex(ir.w,4),pc}),1);
  let w=ir.w,op=w>>12,d=w>>10&3,a=w>>8&3,b=w>>6&3,m=w&255,x=r[a],y=r[b],name=opnames[op],why;
  const dec=isALU(op)?tx("machine.r_i_r_se_podavat_kam_alu",{a,x,b,y,d}):
   op===0?tx("machine.upravlenieto_shte_spre"):op===1?tx("machine.bukvalnata_stoynost_shte",{m,d}):op===3?tx("machine.shte_podadem_r_i_adres_kam",{d,p0:r[d],m}):op===7?tx("machine.podavame_adres_na_ram_za",{m,d}):tx("machine.tseleviyat_adres_e",{m,p0:op===9?tx("machine.proveryavame_z")+z+'.':tx("machine.prehodat_e_bezusloven")});
  if(op===3||op===7)addr=m;
  snap(tx("machine.dekodirane")+name,tx("machine.kod",{p0:bits(op,4),dec}),2);
  if(isALU(op)){
   let ans=ALU8(op,x,y,wire===1);if(wire!==3)r[d]=ans.z;c=ans.c;z=+(ans.z===0);chain=ans.chain;
   if(d===3)calc=op===2&&a===1&&b===2&&Math.min(x,y)===17&&Math.max(x,y)===25;
   why=`${x} ${({2:'+',4:'−',5:'AND',6:'XOR',10:'OR'})[op]} ${y} → R${d} = ${r[d]}. Z = ${z}, C = ${c}. ${op===2&&c?tx("machine.sumata_nadhvarlya_255"):op===4?tx("machine.pri_izvazhdane_c_0_oznachava"):op===2?tx("machine.vseki_prenos_otiva_v"):tx("machine.logicheskite_operatsii")}`;
   if(wire===3)why=tx("machine.alu_dava_no_regwrite_0",{p0:ans.z,d,p1:r[d]});
   if(wire===1&&(op===2||op===4)){
    const expected=ALU8(op,x,y).z;
    why=tx("machine.dolnata_polovina_ne_podava",{x,p0:op===2?'+':'−',y,p1:ans.z,d,expected,p2:expected===ans.z?tx("machine.tezi_vhodove_ne_razkrivat"):tx("machine.tazi_komanda_pokazva_defekta")});
   }
  }else if(op===1||op===7){
   if(d===3)calc=false;if(wire!==3)r[d]=op===1?m:ram[m];
   why=tx("machine.r_priema_flagovete_se",{d,p0:r[d],p1:op===1?tx("machine.ot_instruktsiyata"):tx("machine.ot_ram")+m+']'});
   if(wire===3)why=tx("machine.vhodat_poluchava_no_regwrite",{p0:op===1?m:ram[m],d});
  }else if(op===3){
   if(wire!==2){ram[m]=r[d];stores++;if(m===255)stored=d===3&&calc}
   why=tx("machine.razreshavame_zapis_samo_v",{m,p0:r[d],d});
   if(wire===2)why=tx("machine.r_podava_kam_adres_signalat",{d,p0:r[d],m,p1:ram[m]});
  }else if(op===8||op===9){if(op===8||z)pc=m;why=tx("machine.sledvasht_pc",{p0:op===8?tx("machine.bezusloven_prehod"):z?tx("machine.z_1_i_prehodat_se_izpalnyava"):tx("machine.z_0_prodalzhavame_po_red"),pc})}
  else {halt=true;why=tx("machine.halt_spira_taktovete")+ram[255]+'.'}
  snap((halt?tx("machine.stop"):tx("machine.izpalnenie"))+' · '+name,why,3);
 }
 if(!halt&&!error)error=tx("machine.dostignat_e_limitat_ot_256");
 if(error&&rows.length>1)rows.at(-1).reason+=' '+error;
 return {wire,rows,rom,error,halt,ans:String(ram[255]),ok:wire===0&&halt&&stored&&ram[255]===42,cost:[rom.length*2,k*3],stores};
}
function machineInit(){
 if(!st.cpu){
  try{st.cpu=execute(asmText)}catch{asmText=defaultProgram;st.cpu=execute(asmText)}
  st.draft=asmText;st.wire=0;st.baseline=execute(defaultProgram);st.readAddr=255;st.follow=true;
 }
 machineDraw();
}
const instructions=`<details class="instructions"><summary>${tx("machine.instruktsii_i_kodirane")} ${ico('down',15)}</summary><p>${tx("machine.registri_r0_r3_chisla_ot_0")}</p><div>${[tx("machine.halt_stop"),tx("machine.load_r1_10_konstanta"),tx("machine.add_r3_r1_r2_suma"),tx("machine.store_r3_255_zapis"),tx("machine.sub_r3_r1_r2_razlika"),tx("machine.and_r3_r1_r2_bitovo_i"),tx("machine.xor_r3_r1_r2_izklyuchvashto"),tx("machine.read_r1_255_chetene"),tx("machine.jmp_2_prehod"),tx("machine.jz_7_prehod_pri_z_1"),tx("machine.or_r3_r1_r2_bitovo_ili")].map((m,i)=>`<p><b>${bits(i,4)}</b> · ${m}</p>`).join('')}</div><p>${tx("machine.16_bitova_duma_kod_15_12_d")}</p></details>`;
function machineDraw(){
 run=st.cpu;st.step=Math.min(st.step,run.rows.length-1);
 const t=st.step,max=run.rows.length-1,done=t===max,x=run.rows[t],old=run.rows[Math.max(0,t-1)],y=x.ir,which=st.follow?x.addr:st.readAddr;
 const opts=Array.from(new Set(['0','30','42',run.ans]));
 const changed=x.r.findIndex((v,i)=>v!==old.r[i]);
 const now=changed>=0?changed:(!y||y.w>>12===0?3:y.w>>10&3);
 const partial=st.draft!==asmText;
 const detailsOpen=!!$('#lab .instructions[open]');
 $('#lab').innerHTML=`<section class="labbox"><div class="dark">
 <div class="labhead"><div class="tag">8-bit CPU · RAM 256 B</div><div class="row"><span class="status">${tx("machine.takt_komanda",{t,p0:x.k})}</span>${icoBtn('reset','reset',tx("machine.restartiray_protsesora"))}</div></div>
 <div class="wiring"><div class="segments" role="group" aria-label="${tx("machine.svarzvane_na_shemata")}">${wiring.map((v,i)=>`<button data-wire="${i}" aria-pressed="${st.wire===i}">${v}</button>`).join('')}</div>
 <div class="wirehint">${faults[st.wire]}</div></div>
 <div class="machine"><div><div class="segments">${[tx("machine.suma"),tx("machine.prenos"),tx("machine.tsikal"),'RAM'].map((v,i)=>`<button data-program="${i}" aria-pressed="${st.draft===examples[i]}">${v}</button>`).join('')}</div>
 <label for="asm">${tx("machine.asembler_primeri_i_sobstven")}</label><textarea autocapitalize="off" autocomplete="off" spellcheck="false" id="asm" maxlength="4500">${esc(st.draft)}</textarea><div class="row spread"><button data-act="compile" class="primary">${tx("machine.sglobi_i_zaredi")}</button><span id="dirty" class="tiny">${partial?tx("machine.ima_promeni"):tx("machine.zaredeno")}</span></div><div role="alert" id="asmError" class="fail">${esc(st.buildError||run.error)}</div>${instructions}</div>
 <div>${txtrow(tx("machine.dekoder"),y?tx("machine.red_2")+y.i+tx("machine.adres")+x.ip:tx("machine.nachalo"))}<div class="asmline"><b>${esc(y?y.s:'—')}</b><span>${y?hex(y.w,4)+' · '+bits(y.w,16):tx("machine.ir_prazen")}</span></div>
 ${list([['PC '+x.pc,tx("machine.adres_2"),'on'],['Z '+x.z,tx("machine.nula"),x.z?'on':''],['C '+x.c,tx("machine.prenos_2"),x.c?'warn':'']])}
 ${list(x.r.map((v,i)=>[v,'R'+i,v!==old.r[i]?'on now':i===now?'on':'']))}
 ${txtrow('R'+now+tx("machine.bitove"),hex(x.r[now]))}${seqBits(x.r[now])}
 ${x.chain?txtrow(tx("machine.prenosi_ot_b7_do_b0"),x.chain):''}
 <div class="ramwatch"><label for="watch">${tx("machine.ram_adres")}</label><input id="watch" type="number" min="0" max="255" value="${which}"><strong id="watched">${x.ram[which]}</strong><button class="watchbtn" data-act="follow">${tx("machine.sledi_shinata")}</button></div>
 ${txtrow('RAM[255]',x.ram[255]+' · '+hex(x.ram[255]))}</div></div>
 <div class="path">${[tx("machine.izvlichane_2"),tx("machine.dekodirane_2"),tx("machine.izpalnenie")].map((n,i)=>`<button data-phase="${i+1}" ${x.phase===i+1?'aria-current="step"':''}><span>0${i+1}</span> ${n}</button>`).join('')}</div>
 </div><div class="stepbody"><div class="msg" aria-live="polite"><h3>${esc(x.label)}</h3><p>${esc(x.reason)}</p></div>
 <span class="tiny">${t?(st.whole?tx("machine.nachalo_sega"):tx("machine.predi_sled")):tx("machine.nachalno_sastoyanie")}</span>${compare(['PC','R'+now,'RAM['+which+']'],[old.pc,old.r[now],old.ram[which]],[x.pc,x.r[now],x.ram[which]],[0,0,0])}
 ${run.halt?predict('RAM[255]',run.ans,opts,done):tx("machine.bez_uspeshno_spirane_nyama")}
 <div class="row spread"><button class="utility" data-act="prevop" ${!t?'disabled':''}>${tx("machine.predishna_komanda")}</button><button class="utility" data-act="nextop" ${done?'disabled':''}>${tx("machine.tsyala_komanda")}</button></div>
 ${playback(t,max)}</div></section>`;
 if(detailsOpen)$('#lab .instructions').open=true;
 $('#notes').innerHTML=challenge(topic,done)+tradeBox([tx("machine.kod_b"),tx("machine.taktove"),tx("machine.tsikalat_mozhe_da_sakrati")],st.baseline.cost,run.cost,wiring[st.baseline.wire]+' · '+st.baseline.rom.length+tx("machine.dumi_ram_255")+st.baseline.ans,wiring[run.wire]+' · '+run.rom.length+tx("machine.dumi_ram_255_2")+(done?'= '+run.ans:tx("machine.sled_izpalnenie")))+
 `<details class="machinecode"><summary>${tx("machine.programna_pamet_dumi",{p0:run.rom.length})} ${ico('down')}</summary>${run.rom.map((ins,i)=>`<p class="${y===ins?'good':''}">${hex(i)} · ${hex(ins.w,4)} · ${esc(ins.s)}</p>`).join('')}</details>`;
 $('#check').innerHTML=assemblyPanel();
}
function compile(src){
 st.draft=src;st.buildError='';st.checked=false;
 try{st.cpu=execute(src,st.wire);asmText=src;st.guess=null;st.step=0;save();return true}catch(e){st.buildError=e.message+tx("machine.predishniyat_kod_ostava");return false}
}
function machineAction(ds){
 const a=ds.act;
 if(ds.wire!=null){
  st.wire=+ds.wire;st.cpu=execute(asmText,st.wire);st.step=0;st.guess=null;st.checked=false;
 }
 else if(ds.program!=null){compile(examples[+ds.program])}
 else if(ds.phase!=null){move(Math.floor((Math.max(1,st.step)-1)/3)*3+Number(ds.phase));return true}
 else if(a==='compile'){compile(st.draft)}
 else if(a==='follow'){st.follow=true}
 else if(a==='nextop'||a==='prevop'){move(a==='nextop'?3*(1+Math.floor(st.step/3)):3*Math.floor((st.step-1)/3));return true}
 else if(a==='reset'){move(0);return true}
 else if(a==='baseline'){st.baseline=run}
 else if(a==='verify'){
  if(st.draft!==asmText&&!compile(st.draft)){machineDraw();return true}
  st.step=st.cpu.rows.length-1;st.passed=st.cpu.ok;st.checked=true;st.reason=st.cpu.error||(st.wire?tx("machine.vazstanovi_izpravnata_shema"):tx("machine.proveri_r1_r2_add_v_r3_i"));
  if(st.passed)finish();
 }else return false;
 machineDraw();return true;
}
document.addEventListener('input',e=>{
 if(e.target.id==='asm'){
  stop();st.draft=e.target.value;st.buildError='';$('#asmError').textContent='';$('#dirty').textContent=st.draft!==asmText?tx("machine.promeni_sglobi_otnovo"):tx("machine.zaredeno");
 }
 if(e.target.id==='watch'){
 const x=e.target.valueAsNumber;if(x>=0&&x<=255&&Number.isInteger(x)){st.follow=false;st.readAddr=x;$('#watched').textContent=run.rows[st.step].ram[x]}else $('#watched').textContent='—';
 }
});
document.addEventListener('change',e=>{if(e.target.id==='watch'&&topic.id==='asm'){const i=st.follow?run.rows[st.step].addr:st.readAddr;e.target.value=i;$('#watched').textContent=run.rows[st.step].ram[i]}});