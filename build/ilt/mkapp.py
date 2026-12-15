import re
s = open('/home/user/tb/art/app.js').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)

# constants
s = re.sub(r'const ENS=\[[^\]]*\];', 'const ENS=["Heroes Australia Pty Ltd","Tutti Frutti Direct Ltd","Onco Group Ltd"];', s, 1)
rep('const CHS=["Nationals","Independents","DTC","Amazon","Export B2B","Export digital","Other"];', 'const CHS=["DTC","Wholesale","Other"];')
rep('const RGS=["UK","Australia","US & other","Europe"];', 'const RGS=["Australia","UK"];')
rep('const CC=()=>({Nationals:C.g1,Independents:C.g2,DTC:C.peach,Amazon:C.terra,"Export B2B":C.sand,"Export digital":C.g3,Other:C.grey});', 'const CC=()=>({DTC:C.g1,Wholesale:C.peach,Other:C.grey});')
rep('const RC=()=>({UK:C.g1,Australia:C.peach,"US & other":C.terra,Europe:C.sand});', 'const RC=()=>({Australia:C.g1,UK:C.peach});')
rep('let D=null;const CU="k GBP";', 'let D=null,D0=null,CU="k GBP",CS="£";')
rep('const st={tab:"plan",', 'const st={cur:"GBP",tab:"plan",')
rep('localStorage.getItem("tb27")', 'localStorage.getItem("ilt27")')
rep('localStorage.setItem("tb27",JSON.stringify({ex:st.ex}))', 'localStorage.setItem("ilt27",JSON.stringify({ex:st.ex,cur:st.cur}))')
rep('if(s&&s.ex)Object.assign(st.ex,s.ex)', 'if(s&&s.ex)Object.assign(st.ex,s.ex);if(s&&s.cur)st.cur=s.cur')
# currency symbol
rep('£${', '${CS}${', 16)
rep('function fm(v){return "£"+(v/1000).toFixed(1)+"m"}', 'function fm(v){return CS+(v/1000).toFixed(1)+"m"}')
# nav with currency toggle
rep('`<span class="u">${CU}</span>`', '`<span class="u"><span class="seg cur" id="cur">${["GBP","AUD"].map(c=>`<button type="button" data-v="${c}" class="${st.cur===c?"on":""}">${c}</button>`).join("")}</span></span>`;bindSeg("cur",v=>{if(v===st.cur)return;st.cur=v;save();setCur();nav();render()})')
# brand names
rep('p.cu||p.ch||"Tutti Bambini"', 'p.cu||p.ch||"iL Tutto"')
rep('mrow("Tutti Bambini",GT,"b t")', 'mrow("iL Tutto",GT,"b t")')
rep('<h3>Tutti Bambini in ${esc(en)}</h3>', '<h3>iL Tutto in ${esc(en)}</h3>')
rep('"Tutti Bambini total"', '"iL Tutto total"')
rep('<td>Tutti Bambini</td><td class="fy">${fk(T[0])}', '<td>iL Tutto</td><td class="fy">${fk(T[0])}')
rep('document.getElementById("tbdata")', 'document.getElementById("iltdata")')
# FY26 coverage
rep('const NOFY26=new Set(["Key independents","Other independents","Inventory and other adjustments"]);', 'const NOFY26=new Set(["FX adjustment"]);')
rep('kf=r=>bv==="ch"?r[1]:(NOFY26.has(r[0])?"Independents":r[0]);', 'kf=r=>bv==="ch"?r[1]:r[0];')
rep('CHS.slice(0,6).map(c=>[c,c])', 'CHS.slice(0,2).map(c=>[c,c])')
# explorer: no customer type
rep(',ty:[4,"Customer type"]};', '};')
rep('${sel("fty","Customer type",optsFor("ty"),e.ty)}', '')
rep('on("fty","ty");', '')
rep('[e.ch,e.rg,e.cu,e.en,e.ty]', '[e.ch,e.rg,e.cu,e.en]')
# render map
rep('detail:renderDet,bva:renderBVA}', 'detail:renderDet}')
# marketing tab: replace renderMK
a = s.index('/* mkt row:'); b = s.index('function mkEN(){')
MK = r'''function renderMK(){const m=st.mk;const R=D.bud.filter(r=>!m.ch||r[1]===m.ch);
  const cu={};R.forEach(r=>{const k=r[0];cu[k]=cu[k]||{ch:r[1],rg:r[2],v:Array(12).fill(0),nr:0};for(let i=0;i<12;i++)cu[k].v[i]-=mv(r,"mkt",i);cu[k].nr+=fyb(r,"nr")});
  const ks=Object.keys(cu).filter(k=>sum(cu[k].v.map(Math.abs))>0.05).sort((a,b)=>sum(cu[b].v)-sum(cu[a].v));
  const tot=MON.map((_,i)=>sum(ks.map(k=>cu[k].v[i])));const T=sum(tot);const NR=sum(R.map(r=>fyb(r,"nr")));
  const om=D.pl["Other Marketing"]["27"].map(v=>-v),OM=sum(om);const f26=D.pl.Marketing["26"].map(v=>-v),F26=sum(f26);const o26=D.pl["Other Marketing"]["26"].map(v=>-v);
  const PAL=[C.g1,C.peach,C.g2,C.terra,C.sand,C.g3,C.grey];
  const row=(l,a,c,b,rg)=>`<tr class="${c||""}"><td>${esc(l)}</td><td class="l">${esc(rg||"")}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(a))}</td><td>${T&&c!=="p"?fp(sum(a)/T):""}</td><td>${b>0.5?fp(sum(a)/b):""}</td></tr>`;
  let tb="";CHS.forEach(ch=>{const it=ks.filter(k=>cu[k].ch===ch);if(!it.length)return;const t=MON.map((_,i)=>sum(it.map(k=>cu[k].v[i])));
    tb+=row(ch,t,"cat",sum(it.map(k=>cu[k].nr)));it.forEach(k=>tb+=row(k,cu[k].v,"n",cu[k].nr,cu[k].rg))});
  tb+=row(m.ch?m.ch+" marketing in PC3":"Marketing in PC3",tot,"b t",NR);
  if(!m.ch){tb+=row("Other marketing (brand overheads)",om,"",null)+row("Total marketing spend",tot.map((v,i)=>v+om[i]),"b t",NR);
    tb+=`<tr class="p"><td>FY26 Actuals marketing in PC3</td><td></td>${f26.map((v,i)=>`<td class="${i>=10?"fct":""}">${fk(v)}</td>`).join("")}<td class="fy">${fk(F26)}</td><td></td><td>${fp(F26/sum(D.pl["Net revenue"]["26"]))}</td></tr>`;
    tb+=`<tr class="p"><td>FY26 Actuals other marketing</td><td></td>${o26.map((v,i)=>`<td class="${i>=10?"fct":""}">${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(o26))}</td><td></td><td></td></tr>`}
  const g=!m.ch&&F26?T/F26-1:null;const top=ks.slice(0,4);
  const ser=ks.slice(0,6).map((k,i)=>({name:k,color:PAL[i],vals:cu[k].v}));if(ks.length>6)ser.push({name:"All other",color:C.grey,vals:MON.map((_,i)=>sum(ks.slice(6).map(k=>cu[k].v[i])))});
  document.getElementById("app").innerHTML=`<div class="chips">${seg("mch",[["","All channels"]].concat(CHS.slice(0,2).map(c=>[c,c])),m.ch)}</div>
  <h2>${m.ch?esc(m.ch)+" marketing":"Marketing"}</h2>
  <div class="hl"><div class="big"><b>${CS}${fk(T)}k</b><span>FY27 marketing in PC3${NR?" · "+fp(T/NR)+" of net revenue":""}${g!=null?` · FY26 ${CS}${fk(F26)}k <em>${g>=0?"+":"-"}${(Math.abs(g)*100).toFixed(1)}%</em>`:""}</span></div>
   <div class="rest">${top.map(k=>`<div><b>${CS}${fk(sum(cu[k].v))}k</b><span>${esc(k)}${cu[k].nr>0.5?" · "+fp(sum(cu[k].v)/cu[k].nr)+" of NR":""}</span></div>`).join("")}${!m.ch&&top.length<4?`<div><b>${CS}${fk(OM)}k</b><span>Other marketing (brand overheads)</span></div>`:""}</div></div>
  <section><div class="sh"><h3>Spend by month</h3><span class="src">FY27 Budget · ${CU}</span></div>
   ${legend(ser.map(x=>({name:x.name,color:x.color})))}<div class="sc">${stack({labels:MON,series:ser,H:240})}</div></section>
  <section><div class="sh"><h3>By customer</h3><span class="src">FY27 Budget · ${CU}</span></div>
   <div class="sc"><table><thead><tr><th></th><th style="text-align:left">Region</th>${MON.map(x=>`<th>${x}</th>`).join("")}<th class="fy">FY27 Budget</th><th>Share</th><th>% of net revenue</th></tr></thead><tbody>${tb}</tbody></table></div></section>
  <div class="two"><section><div class="sh"><h3>Marketing in PC3 by region and channel</h3><span class="src">FY27 Budget · ${CU}</span></div><div class="sc">${mkPL()}</div></section>
   <section><div class="sh"><h3>Marketing in PC3 by legal entity</h3><span class="src">FY27 Budget · ${CU}</span></div><div class="sc">${mkEN()}</div></section></div>`;
  bindSeg("mch",v=>{st.mk.ch=v;renderMK()})}
'''
s = s[:a] + MK + s[b:]
# currency conversion on load
CONV = r'''
function conv(src,cur){const o=JSON.parse(JSON.stringify(src));o.bud=o.bud.map(r=>[r[0],r[1],r[2],r[3],"-"].concat(r.slice(4)));if(cur==="GBP")return o;
  const f=o.fx,f7=f["27"][0];const fxr=o.bud.find(r=>r[0]==="FX adjustment")||null;
  o.bud.forEach(r=>{for(let k=0;k<6;k++)for(let i=0;i<12;i++){const j=5+k*12+i;r[j]=r[0]==="FX adjustment"?0:r[j]*f7}});
  o.a26.forEach(r=>{for(let i=0;i<12;i++){r[3+i]*=f["26"][i];r[15+i]*=f["26"][i]}});
  o.opex.forEach(r=>{for(let i=0;i<12;i++)r[3+i]*=f7});
  const adj={"Net revenue":0,"Cost of goods":1,"Channel commissions":2,"Fulfilment":3,"Marketing":4};const src0=src.bud.find(r=>r[0]==="FX adjustment");
  Object.keys(o.pl).forEach(k=>{const P=o.pl[k];["25","26"].forEach(y=>{P[y]=P[y].map((v,i)=>v*f[y][i])});P["27"]=P["27"].map((v,i)=>(v-(src0&&adj[k]!=null?src0[4+adj[k]*12+i]:0))*f7)});
  return o}
function setCur(){CU="k "+st.cur;CS=st.cur==="AUD"?"A$":"£";D=conv(D0,st.cur)}
'''
rep('function out(){return', CONV + 'function out(){return')
rep('D=JSON.parse(document.getElementById("iltdata").textContent);route()', 'D0=JSON.parse(document.getElementById("iltdata").textContent);setCur();route()')
print([s[m.start()-40:m.start()+20] for m in re.finditer('£', s)])
print([s[m.start()-40:m.start()+20] for m in re.finditer('Tutti Bambini', s)])
rep('const g=F26?T/F26-1:null;const top=lines.slice(0,4);','const g=F26?T/F26-1:null;const top=lines.slice().sort((a,b)=>sum(by[b].t)-sum(by[a].t)).slice(0,4);')
rep('const ens=ENS.filter(e=>D.opex.some(r=>r[2]===e&&Math.abs(sum(r.slice(3,15)))>0.05));','const ens=ENS.filter(e=>Math.abs(sum(D.opex.filter(r=>r[2]===e).map(r=>sum(r.slice(3,15)))))>0.5);')
rep('<td>${v[1]?fp(v[0]/v[1]):""}</td></tr>`;','<td>${v[1]>0.5?fp(v[0]/v[1]):""}</td></tr>`;')
rep('const s=[0,0];cs.forEach(x=>{s[0]+=c[R+"|"+x][0];s[1]+=c[R+"|"+x][1]});', 'const s=[0,0];CHS.forEach(x=>{if(c[R+"|"+x]){s[0]+=c[R+"|"+x][0];s[1]+=c[R+"|"+x][1]}});')
open('/home/user/ilt/art/app.js', 'w').write(s)
print('ok', len(s))
