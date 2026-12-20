function diagram(l,args,t,rows){
 const [a,b,c,d]=args,[phase,reason,x,y,z]=rows[t],done=t===rows.length-1,tag=l.id;
 const states=()=>list([x,y,z].map((v,i)=>[out(v),l.fields[i],v==='—'||v==='?'?'':i===2?'on':'']));
 const traces=(labels,step=t)=>obs(flow(labels,Math.min(labels.length-1,step)),states());
 const strip=(n,fn)=>list(Array.from({length:n},(_,i)=>fn(i)),true);
 switch(tag){
 case '01':return `<div class="scopes"><div>${inverter(a,t,b,c)}</div><div>${voltage(a,b,c,t)}</div></div>`;
 case '02':return obs(mux(a,1-b,c,t,d));
 case '03':case 'P4':{
 const simple=tag==='P4',u=simple?[15,31,255][a]:[127,255,42,0][a],v=simple?1:[1,15,42][b],sub=simple?b:c===1;
 return obs(txtrow('ALU · '+(simple?(b?'SUB':'ADD'):['ADD','SUB','AND','XOR'][c]),tx("draw.ot_bit_0_kam_bit_7")),bitsGrid([['A',bits(u)],[sub?'¬B':'B',bits(sub?255-v:v)],['Q',simple?t?'·'.repeat(8-t)+bits(z,t):'········':x]],t-1),txtrow(simple?tx("draw.vrazka_c4"):sub?tx("draw.nachalen_cin_1"):tx("draw.nachalen_cin_0"),simple?(c?tx("draw.ima"):tx("draw.nyama")):'C / V · '+y))}
 case '03a':return obs(txtrow('CLK · '+y+'   /   EN · '+(1-b),d?tx("draw.32_bita_v_bankata"):tx("draw.8_bita_v_bankata")),bitsGrid([['D',bits(x)],['Q',bits(z)]]),flow([tx("draw.vhod_d"),tx("draw.trigeri_8"),tx("draw.izhod_q")],t===2?1:t===1?0:2));
 case '04a':return obs(txtrow(tx("draw.uslovni_prehodi"),tx("draw.prognoza_rezultat")),strip(8,i=>[i<t?rows[i+1][2]:'?',rows[i+1][3],i<t?rows[i+1][2]===rows[i+1][3]?'on':'warn':'']),legend([tx("draw.pravilno"),'green'],[tx("draw.otmyana"),'amber']),txtrow(tx("draw.greshni_prognozi"),z));
 case '05a':{
 let history=run.history[t-1]||[[],[],[]];
 return obs(txtrow(tx("draw.danni_v_kesha"),t?tx("draw.iztochnik")+y:tx("draw.prazni_linii")),...[2,4,8].map((n,j)=>`<div class="cacheview"><b>L${j+1}</b>${strip(n,i=>{let v=history[j][i];return [v==null||v==='·'?'·':v,'',v!=null&&v!=='·'?v===Number(phase.slice(1))?'now':'on':'']})}</div>`),txtrow(tx("draw.vreme_za_tarsene"),z+tx("draw.takta")))}
 case '07a':return obs(txtrow(tx("draw.byudzhet_na_dekodera"),(b?8:4)+tx("draw.bita")),rail(tx("draw.greshni_bitove"),+x||0,14,x,x>(b?8:4)?'amber':'green'),flow(['NAND','ECC',y===2?'Retry':tx("draw.proverka"),done?z:tx("draw.danni")],done?3:t),txtrow(tx("draw.prochiti_na_kodovata_duma"),y));
 case '08a':return obs(txtrow(tx("draw.16_nishki_g0_i_g1"),t?tx("draw.maska")+run.masks[t]:tx("draw.izbor_na_klon")),...[0,1].map(g=>strip(8,i=>[run.seq[8*g+i],i,t&&g===x?run.masks[t][i]==='1'?'on now':'warn':''])),legend([tx("draw.aktivna_nishka"),'green'],[tx("draw.izchakva"),'amber']));

 case '04':{const k=c?6:2,start=rows[2][3];return obs(txtrow(tx("draw.izpalnenie_taktove"),'1 … '+(k+2)),chart([['LOAD',[0,t>1?k:0]],['ADD',[k,t>2?1:0,'ocean']],['XOR',[start-1,t>1?1:0,'amber']]],k+2),txtrow('R1 · '+x,t>0?tx("draw.add_chete_p1_xor_pishe_p2"):tx("draw.izchakva_dekodirane")))}
 case '05':return obs(txtrow('MESI',tx("draw.validni_kopiya")+z),list([[x,tx("draw.kesh_a"),x==='I'?'':'on'],[y,tx("draw.kesh_b"),y==='I'?'':'on']]),flow([tx("draw.yadro_a"),tx("draw.obshta_shina"),tx("draw.yadro_b")],[1,0,a?-1:2,b?2:0,c?-1:0][t]),legend([tx("draw.liniya_s_danni"),'green'],[tx("draw.i_nevalidna"),'steel']));
 case '06':return obs(txtrow(tx("draw.rangove_interval_0_16"),tx("draw.izbor_rang")+a),chart([[tx("draw.rang_0"),[0,8,'amber'],[8,t?4:0,'ocean'],[12,t>1&&!a?4:0]],[tx("draw.rang_1"),[b?0:12,t>1&&a?4:0]]],16),legend(['Refresh','amber'],[tx("draw.parva_zayavka"),'ocean'],[tx("draw.tselevo_chetene"),'green']),txtrow('SECDED',y));
 case '07':return obs(txtrow('NAND · '+(2**b)+tx("draw.kanala"),tx("draw.zapisi")+x),strip(x,i=>[i+1,done?'K'+(1+i%(2**b)):'',i<8?'on':i<8+(a?2:6)?'warn':'now']),legend([tx("draw.host"),'green'],[tx("draw.pochistvane"),'amber'],[tx("draw.dopalnitelno_mestene"),'steel']));
 case '08':return obs(txtrow(tx("draw.adres_v_baytove_8_nishki"),tx("draw.zaetost")+y),strip(8,i=>{let v=4*(b+i*[1,2,8][a]);return [t>1?v:'T'+i,t>1?'S'+(v>>5):tx("draw.nishka"),t>1?(v>>5)%2?'warn':'on':'']}),txtrow(tx("draw.edin_segment_32_b"),done?z+tx("draw.segmenta"):tx("draw.s_adres_32")));
 case '09':return obs(flow(['NIC',tx("draw.chipset"),'CPU','RAM'],t===1?1:t===3?3:0),flow(a?['SSD','CPU','RAM']:['SSD',tx("draw.chipset"),'CPU','RAM'],t===2?1:done?a?2:3:0),rail(tx("draw.tarsene_po_vrazkata_na"),x,Math.max(x,4),x+' / 4 GB/s',x>4?'amber':'green'));
 case '10':{const g=[8,4,2][a];return obs(txtrow(tx("draw.pcie_8_linii"),tx("draw.1_gb_s_na_liniya")),strip(8,i=>[i+1,i<g?'GPU':i<g+4?'SSD':'—',i<x?'on':i>=g&&i<g+y?'warn':'']),legend([tx("draw.aktivna_gpu"),'green'],[tx("draw.aktivna_ssd"),'amber'],[tx("draw.neizpolzvana"),'steel']))}
 case '11':return obs(flow([tx("draw.bufer"),a?'DMA':'CPU','RAM'],t===1?a?2:0:done?2:t===2?1:0),txtrow(tx("draw.gotovnost")+(9+8*c)+' µs',b===2?'IRQ':'Polling'),rail(tx("draw.vreme_do_zavarshvane"),done?z:t===2?9+8*c+y:t?9+8*c:0,26,(done?z:t===2?9+8*c+y:t?9+8*c:0)+' µs'));
 case '12':return obs(scope(a,b,c,t),legend([tx("draw.impuls"),'ocean'],[tx("draw.takt"),'amber'],[tx("draw.izhod"),'green']));
 case '13':return obs(txtrow(tx("draw.istoriya_c"),tx("draw.prag_80_c")),list(rows.map((r,i)=>[i<=t?out(r[2]):'…',i+' s',i===t?'now':i<t?r[2]>=80?'warn':'on':''])),rail(tx("draw.moshtnost"),y,110,y+' W',x>=80?'amber':'green'));
 case '14':return obs(flow(['Power','UEFI','Boot','OS'],t),list([[!t?'—':'OK','POST',t?'on':''],[t<2?'—':a?'OK':tx("draw.greshka"),tx("draw.disk_a"),t<2?'':a?'on':'warn'],[t<2||a?'—':b?'OK':tx("draw.lipsva"),tx("draw.rezerven"),t<2||a?'':b?'on':'warn']]),txtrow(tx("draw.izminalo_vreme"),y+' s'));

 case '15':return obs(txtrow(tx("draw.virtualen_adres_0x1000"),a===1?tx("draw.obshta_karta"):tx("draw.dve_karti")),list([[x,tx("draw.a_fizicheska_ramka"),t?'on':''],[y,tx("draw.b_fizicheska_ramka"),t?a?'on':'warn':'']]),flow([tx("draw.a_pishe"),a?'F2':'F2 / F8',tx("draw.b_chete")],[0,1,0,2][t]));
 case '16':{
 let tr=[['A'],['B'],[tx("draw.smyana")]],at=0;
 for(let i=1;i<=t;i++){
 const j=rows[i][0][0]==='A'?0:1,span=rows[i-1][j+2]-rows[i][j+2],u=parseInt(rows[i][0].slice(4));if(u>at+span)tr[2].push([at,u-at-span,'amber']);tr[j].push([u-span,span,j?'ocean':'green']);at=u}
 return obs(txtrow(tx("draw.razpredelenie_po_taktove"),'t = '+at),chart(tr,Math.max(8,run.cost[0])),txtrow(tx("draw.ostava_rabota"),'A · '+x+'   /   B · '+y))}
 case '17':return obs(txtrow(tx("draw.sastoyanie_na_yadroto"),t===2||t===3?tx("draw.nishka_b"):tx("draw.nishka_a")),list([[x,'PC','on'],[t===2||t===3?400:800,'SP'],[y,'R0','now']]),flow(['A · 12',tx("draw.kontekst"),'B · 40'],[0,1,2,2,0][t]),rail(tx("draw.sluzhebno_vreme"),z,26,z+tx("draw.takta"),'amber'));
 case '18':{
 const seq=[[0,1,0,2,0,1],[0,1,2,0,1,2],[0,0,1,1,0,0]][a],inRam=String(x).split(' · '),cache=[];
 for(let i=1;i<=t;i++){
 const p=seq[i-1],loc=String(rows[i][2]).split(' · ');for(let j=cache.length-1;j>=0;j--)if(!loc.includes(''+cache[j])||cache[j]===p)cache.splice(j,1);cache.push(p);if(cache.length>c+1)cache.shift()
 }
 return obs(txtrow(tx("draw.virtualni_stranitsi"),t?'VA = '+(4096*seq[t-1]+12):tx("draw.otmestvane_12_b")),strip(6,i=>['P'+seq[i],i<t?rows[i+1][4]!==rows[i][4]?'fault':rows[i+1][3]!==rows[i][3]?'RAM':'hit':'',i+1===t?'now':i<t?'on':'']),txtrow('MMU · TLB',cache.length?cache.map(k=>'P'+k+'→F'+inRam.indexOf(''+k)).join('  ·  '):tx("draw.prazen")),list(Array.from({length:2+b},(_,i)=>[t&&inRam[i]!=null?'P'+inRam[i]:'—',tx("draw.ramka")+i,t&&+inRam[i]===seq[t-1]?'on':''])));
 }
 case '19':{
 const n=[6,4,9][a],compact=t>=2&&b,put=done&&z===tx("draw.uspeshno");
 return obs(txtrow(tx("draw.kupchina_12_bloka"),tx("draw.stek")+x),strip(12,i=>{let v=i>=4*(!compact)&&i<4*(1+!compact)?'B':!t?i<4?'A':'C':put&&i>=4*compact&&i<4*compact+n?'N':'·';return [v,i,v==='·'?'':v==='N'?'on':'warn']}),legend([tx("draw.zaeti"),'amber'],[tx("draw.nova_zayavka"),'green'],[tx("draw.svobodni"),'steel']))}
 case '20':return obs(txtrow(tx("draw.graf_ot_obekti"),a?tx("draw.prosledyavane"):tx("draw.broyachi")),flow([t?c?tx("draw.kesh"):'∅':tx("draw.kesh_lokalna"),'A',b?'B':'B ↺ A'],[0,0,1,2][t]),list([[x,tx("draw.vhodove_kam_a"),x?'on':''],[y,tx("draw.vhodove_kam_b"),y?'on':''],[z,tx("draw.zhivi_obekti"),z?'warn':'']]));
 case '21':return obs(flow(['logo','inode 7',tx("draw.blok")+y,y===10?'v1':'v2'],[0,1,2,3][Math.min(t,3)]),list([[x,'RAM',x==='∅'?'':'on'],[t>=2&&a?'v2':'—',tx("draw.blok_11"),t>=2&&a?'on':''],[t>=3&&a>=2?'✓':'—','Commit',t>=3&&a>=2?'on':'warn']]));
 case '22':return obs(flow(['User','Kernel','User'],!t?0:x==='Kernel'?1:2),txtrow(tx("draw.prehodi")+y,tx("draw.bufer_2")+(1<<a)+' KiB'),rail(tx("draw.obshto_procheteno"),z,4096,z+' B'));
 case '23':return obs(txtrow(tx("draw.paralelno_izpalnenie"),l.inputs[0][a+1]),list([[x,'A',x===tx("draw.chaka")||String(x).startsWith(tx("draw.chaka"))?'warn':'on'],[z,tx("draw.obshta_pamet"),'now'],[y,'B',String(y).startsWith(tx("draw.chaka"))?'warn':'on']]),txtrow(tx("draw.dostap"),a===4?'A → X + Y / B → Y + X':a===1?tx("draw.1_klyuch"):a===2?tx("draw.2_razresheniya"):a===3?tx("draw.nedelimo_deystvie"):tx("draw.svoboden")));
 case '24':return obs(txtrow(tx("draw.proizvoditel"),t?'data = 42 → ready = 1':'data = 0 → ready = 0'),flow([tx("draw.yadro_a"),a?'Release':'Relaxed',a?'Acquire':'Relaxed',tx("draw.yadro_b")],Math.max(0,t-1)),txtrow(tx("draw.potrebitel"),phase),states());
 case '25':return obs(txtrow('a + b',b?'JIT':tx("draw.baytkod")),list([[x,'a',t?'on':''],['+',tx("draw.operator"),t===2?'now':''],[y,'b',a===1?'warn':'on'],[z,'result',done?'on':'']]),flow([tx("draw.proveri"),a===1?tx("draw.tekst"):tx("draw.chisla"),a===1?'Concat':'ADD'],Math.max(0,t-1)));
 case '26':return obs(flow([tx("draw.baytkod"),tx("draw.profil"),'JIT',tx("draw.vrashtane")],z==='JIT'?2:z===tx("draw.deoptimizatsiya")?3:t?1:0),rail(tx("draw.izvikvaniya"),x,Math.max(c?12:4,x),x+tx("draw.prag")+(c?12:4)),txtrow(tx("draw.tekusht_pat"),z));
 case '27':{
 const sep=t&&a,detached=t&&(a===2||(a===1&&b&&t>=2));
 return obs(txtrow(tx("draw.patishta_kam_parvata_tochka"),x+tx("draw.masiv")+(x>1?tx("draw.a"):'')),flow(['a',tx("draw.masiv_1"),!a&&b&&t>=2?tx("draw.nova"):tx("draw.tochka_1"),'x = '+z],t===2?3:1),flow(['b',!t?'—':sep?tx("draw.masiv_2"):tx("draw.masiv_1"),!t?'—':detached||b&&t>=2?tx("draw.nova"):tx("draw.tochka_1"),'x = '+y],t===2?3:t?2:0))}
 case '28':return obs(txtrow(tx("draw.patishta_kam_vsyaka_stsena"),tx("draw.aktivni")+x),list([[tx("draw.ekran"),t?tx("draw.premahnat"):tx("draw.zhiv"),!t?'on':''],[tx("draw.slushatel"),t&&a?tx("draw.premahnat"):tx("draw.zhiv"),t&&a?'':'on'],[tx("draw.kesh"),t&&b?tx("draw.premahnat"):tx("draw.zhiv"),t&&b?'':'on']]),rail(tx("draw.zadarzhani_buferi"),z,60,z+' MiB','amber'));
 case '29':{
 const n=[2,18,50][a],j=b?1:n;
 return obs(txtrow(tx("draw.ednovremenno_vreme"),tx("draw.ms_ot_starta")),chart([['JS',[0,t?j:0],[j,t>=2?8*c:0,'amber']],['I/O',[0,6,'ocean']],...(b?[['Worker',[1,t?n:0]]]:[])],Math.max(n+1,j+8*c,6)),legend([tx("draw.izchislenie"),'green'],[tx("draw.mikrozadachi"),'amber'],[tx("draw.chetene"),'ocean']),txtrow(tx("draw.obrabotchik"),done?'t = '+z+' ms':tx("draw.chaka")))}
 case '29a':return obs(txtrow('fs.readFile("./image.png")',tx("draw.1_mib_fayl")),list(run.system[t].map((v,i)=>[v,['CPU','RAM','SSD',tx("draw.os"),'JS'][i],v==='—'?'':v===tx("draw.zaet")||v==='miss'?'warn':'on'])),flow(['JS','libuv',tx("draw.os"),'RAM','JS'],[0,1,2,2,3,4,4][t]),txtrow(tx("draw.rezultat"),done?'Buffer · '+z+' ms':'Promise · pending'));
 case '30':return obs(flow(['DOM','Style','Layout',tx("draw.raster"),tx("draw.kadar")],t),txtrow(tx("draw.obshto")+out(y)+' ms',tx("draw.srok")+out(1000/(c?120:60))+' ms'),band(rows.slice(1,t+1).map((r,i)=>[r[3]-rows[i][3],['ocean','amber','green','steel'][i]]),1000/(c?120:60),tx("draw.etapi_na_kadara")),legend([tx("draw.stilove"),'ocean'],[tx("draw.geometriya"),'amber'],[tx("draw.raster"),'green'],[tx("draw.kompozirane"),'steel']));
 case '31':{const s=c?'TTTTTT':a?'AAABBB':'ABABAB';return obs(txtrow(tx("draw.spraytove")+s,tx("draw.grupi")+x),strip(6,i=>[s[i],t>i?'№'+rows[1+i][2]:'',t===i+1?'now':t>i?s[i]==='B'?'warn':'on':'']),flow([tx("draw.varhove"),'Draw','GPU'],done?2:z?1:0),txtrow(tx("draw.triagalnitsi"),y))}
 case '32':return obs(flow(['fetch','TX','RX','IRQ','JS'],t),txtrow(tx("draw.paketi_v_ram"),tx("draw.grupa")+[1,4,8][b]),matrix(Array.from({length:a?16:8},(_,i)=>['P'+(i+1),i<+x?(Math.floor(i/[1,4,8][b])%2?'warn':'on'):''])),txtrow(tx("draw.izvestiya"),y));
 case '33':return obs(flow(['SQL',tx("draw.plan"),tx("draw.bufer"),tx("draw.os"),'SSD'],t===4?0:t===3&&z?4:t),rail(tx("draw.logicheski_stranitsi"),x,64),rail(tx("draw.zayaveni_ot_os"),y,64,'','ocean'),rail(tx("draw.ot_ssd"),z,64,'','amber'));
 case '34':return obs(txtrow('Uint32Array · 4 × 4',tx("draw.kesh_2")+y),matrix(Array.from({length:16},(_,i)=>[i,x===i?'now':String(y).split(' · ').includes(''+(i>>2))?'on':''])),legend([tx("draw.v_kesha"),'green'],[tx("draw.tekusht_indeks"),'amber']));
 case '35':{const names=Array.from({length:32},(_,i)=>['x','y','vx','vy'][a?i>>3:i%4]+(a?i%8:i>>2)),q=rows.slice(1,t+1).map(v=>v[0]),lines=new Set(q.map(v=>names.indexOf(v)>>3));
 return obs(txtrow(tx("draw.4_linii_32_b"),tx("draw.polezni")+y+' B'),...[0,1,2,3].map(n=>strip(8,i=>{const k=names[n*8+i];return [k,'',q.includes(k)?'on':lines.has(n)?'warn':'']})),legend([tx("draw.izpolzvani"),'green'],[tx("draw.zaredeni"),'amber']))}
 case '36':return obs(txtrow(tx("draw.cpu_4_yadra"),tx("draw.izpalniteli")+2**a),strip(4,i=>['C'+i,i<x?tx("draw.zaeto"):'—',i<x?'on':'']),band(rows.slice(1,t+1).map((r,i)=>[r[3],['ocean','green','amber'][i]]),100,tx("draw.fazi_na_zadachata")),legend([tx("draw.seriya"),'ocean'],[tx("draw.paralelno"),'green'],[tx("draw.koordinatsiya"),'amber']));
 case '37':{
 const h=c?200:100,bw=b?40:20,i=[1,4,8][a],X=x=>53+48*x,Y=y=>164-y*.69;
 return obs(txtrow('Roofline · GOP/s',tx("draw.operatsii_b")),svg(469,202,tx("draw.tavan_na_smyatane_i"),line('M53 15V164H450',D)+[0,100,200].map(k=>line(`M53 ${Y(k)}H450`,F)+txt(40,Y(k)+5,k,D,14,'end')).join('')+arr(5,k=>txt(X(k*2),186,2*k,D,14))+line(`M53 ${Y(h)}H440`,G,3)+(t>=2?line(`M53 164L${X(Math.min(8,h/bw))} ${Y(Math.min(h,bw*8))}`,M,3):'')+line(`M${X(i)} 164V${Y(Math.min(h,bw*i))}`,B,1.7)+(done?dot(X(i),Y(Math.min(h,bw*i)),6,B):'')),legend([tx("draw.izchisleniya"),'amber'],[tx("draw.transfer"),'green'],[tx("draw.rabotna_tochka"),'ocean']))}
 case '38':return obs(txtrow(tx("draw.byudzhet_pri_120_hz"),'8,33 ms'),chart([['CPU',[0,x]],['GPU',[0,y,'ocean']],[tx("draw.srok_2"),[0,1000/120,'amber']]],15),txtrow(tx("draw.vatreshna_rezolyutsiya"),['100%','75%','50%'][b]));
 case '39':return obs(txtrow(tx("draw.zayavki_0_do")+run.jobs.at(-1)[2]+' ms',t?tx("draw.rabotnik")+(run.jobs[t-1][3]+1):tx("draw.nachalo")),chart(run.jobs.map(([s,start,f],i)=>['Q'+(i+1),[s,i<t?start-s:0,'amber'],[start,i<t?6:0]]),run.jobs.at(-1)[2]),legend([tx("draw.chakane"),'amber'],[tx("draw.obsluzhvane"),'green']));
 case '40':{const u=[[24,4,6],[4,20,12],[2,14,24]][a];return obs(...[tx("draw.baza"),tx("draw.opit")].map((v,i)=>txtrow(v,(i?z:x)+' ms')+band(u.map((k,j)=>[k/(i&&t>=2&&b===j+1?2:1),['amber','ocean','green'][j]]),x,tx("draw.vremena_po_etap"))),legend(['SSD','amber'],['CPU','ocean'],['GPU','green']))}
 case 'P1':return `<div class="scopes"><div>${inverter(0,t,0,0,a,b,true)}</div>${obs(txtrow(tx("draw.test_na_invertor"),tx("draw.vhod_izhod")),list([[0,t?a?'1':'Z':'?',t===1?'now':''],[1,t===2?b?'0':'Z':'?',t===2?'now':'']]),txtrow(tx("draw.logicheski_niva"),z))}</div>`;
 case 'P2':return obs(flow(['A, B','NAND',a?'NOT':tx("draw.baypas"),'Y'],done?3:t?2:0),strip(rows.length-1,i=>[t>i?String(z)[i]:'?',rows[i+1][0],t===i+1?'now':t>i?'on':'']),txtrow(tx("draw.tablitsa")+(b?tx("draw.4_reda"):tx("draw.2_reda")),tx("draw.vhodove_izhod")));
 case 'P3':return obs(flow(['A + B','HA 1',c?'HA 2':tx("draw.baypas"),'OR'],t),txtrow(tx("draw.vhoden_prenos"),b),states());
 case 'P5':return obs(txtrow(tx("draw.adres")+bits(1+a,2),'WE = '+b),list(Array.from({length:4},(_,i)=>[i===a+1&&b&&done?y:0,'R'+i,t&&i===a+1?(b?'on':'warn'):''])),bitsGrid([['D',bits(y)],['R3',bits(z)]]));
 case 'P6':{const k=[15,254,255][a];return obs(txtrow(tx("draw.izbrani_kletki_ram"),'WE = '+c),list([15,254,255].map(i=>[t>=2&&c&&i===k?b*30:0,hex(i),i===x?'now on':''])),bitsGrid([['Adr',t?bits(x):'········'],['Data',t?bits(y):'········']]))}
 case 'P7':return obs(txtrow(tx("draw.taktov_interval"),'0…14 ns'),chart([['CLK',[0,[8,10,14][a],'ocean']],['Q',[0,t?2:0]],['ALU',[2,t>=2?6+b*3:0]],['Setup',[[8,10,14][a]-2,2,'amber']]],14),txtrow(tx("draw.zapas"),y+' ns'));
 case 'P8':return obs(txtrow(tx("draw.programna_pamet"),'PC = '+z),strip(8,i=>[i,i===x?'IR':i===z?'PC':'',i===z?'now on':i===x?'warn':'']),txtrow(a?'JZ 7':'PC + 1','Z = '+y));
 case 'P9':case 'P11':{let w=tag==='P9'?((a+1)<<12)|((b?3:1)<<10)|[10,384,255][c]:(1<<12)|((a+1)<<10)|[10,20,255][b];
 return obs(txtrow(tx("draw.mashinna_duma_16_bita"),done?hex(w,4):'—'),list([[t?bits(w>>12,4):'????','OP','on'],[t?bits(w>>10&3,2):'??','D','warn'],[t>=2?bits(w>>8&3,2):'??','A / 00'],[t>=2?bits(w):'????????',tx("draw.mladsh_bayt"),'on']]),txtrow(tx("draw.dekodirano"),y))}
 case 'P10':return obs(flow(['IR','R1 + R'+(a+1),b?'ADD':'XOR','R3'],t),bitsGrid([['R1',bits(10)],['R'+(a+1),bits(a?20:10)],['ALU',t>=2?bits(y):'········'],['R3',bits(z)]]));
 default:return traces(rows.map(r=>r[0]));
 }
}