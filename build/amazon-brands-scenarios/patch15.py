p='/tmp/w/web/head.html';s=open(p).read()
old='    <button data-v="wc">Working capital</button>'
assert s.count(old)==1;s=s.replace(old,old+'\n    <button data-v="f8">FY28 vs FY27</button>');open(p,'w').write(s)

p='/tmp/w/src/mk.py';s=open(p).read()
old="DD['L']['nolist']=_nh;DD['L']['lk']=0.5"
new=old+"""
_L28=json.load(open('/tmp/w/data/ledger28.json'));DD['L28']={}
for _n,_bb in _L28['sc'].items():
    DD['L28'][_n]={}
    for _b,_A in _bb.items():
        DD['L28'][_n][_b]={k:[round(x) for x in _A[k]] for k in ['nr','pc3','dem','sal','inv','ar','pre','cash_po','cash_dep','cash_bal','cash_fd']}
        DD['L28'][_n][_b]['p28']=_A['p28']"""
assert s.count(old)==1;s=s.replace(old,new);open(p,'w').write(s)

p='/tmp/w/web/app.js';s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a;s=s.replace(a,b)
rep("({sc:vSc,yy:vYy,ch:vCh,pr:vPr,wc:vWc,sl:vSl})[S.v]();","({sc:vSc,yy:vYy,ch:vCh,pr:vPr,wc:vWc,sl:vSl,f8:vF8})[S.v]();")
rep("function vSl(){","""function f28(bs,n){const f=S.cu==="usd"?1:1/FX;const K=String(n);const t=z();const o={inv:[],ar:[],pre:[],sal:[],dem:[],cash:[]};
  for(const k of ["inv","ar","pre","sal","dem","cash"])o[k]=Array(24).fill(0);
  for(const b of bs){const x=D.L28[K][b];if(!x)continue;x.p28.forEach(c=>add(t,c,f));
    for(let m=0;m<24;m++){o.inv[m]+=x.inv[m]*f;o.ar[m]+=x.ar[m]*f;o.pre[m]+=x.pre[m]*f;o.sal[m]+=x.sal[m];o.dem[m]+=x.dem[m];o.cash[m]+=(x.cash_po[m]+x.cash_dep[m]+x.cash_bal[m]+x.cash_fd[m])*f;}}
  const wc=o.inv.map((v,i)=>v+o.ar[i]+o.pre[i]);const qe8=a=>[a[14],a[17],a[20],a[23]];const qs8=a=>[0,1,2,3].map(i=>a[12+i*3]+a[13+i*3]+a[14+i*3]);
  const w=qe8(wc);const dwc=w.map((v,i)=>v-(i?w[i-1]:wc[11]));
  return{t,p:pl(t),inv:qe8(o.inv),wc:w,wc0:wc[11],dwc,cash:qs8(o.cash),sal:qs8(o.sal),dem:qs8(o.dem)};}
function vF8(){
  const b=biz(),bs=b[2];const all=b[0]==="ALL";
  const R=SC.map(s_=>{const p7=pl(agg27(bs,s_[0]).t);const x=f28(bs,s_[0]);const e7=all?ebitda(p7):null,e8=all?ebitda(x.p):null;return{s:s_,p7,p8:x.p,x,e7,e8};});
  const i0=SC.findIndex(s_=>s_[0]===S.n);const r=R[i0];const nm=snm(S.n);
  let h=`<h2>FY28 vs FY27</h2><p class="per">${esc(b[1])}, ${sym()}k, FY28 demand flat on FY27, tail not restocked, Amazon fees +5% again</p>`;
  h+=`<div class="grid2"><div><h3>PC3 by scenario</h3>${lg([{n:"FY27",c:C.g2},{n:"FY28",c:C.gold}])}<svg class="chart" id="c1"></svg></div><div><h3>${all?"EBITDA":"Net revenue"} by scenario</h3>${lg([{n:"FY27",c:C.g2},{n:"FY28",c:C.gold}])}<svg class="chart" id="c2"></svg></div></div>`;
  h+=`<div class="blk"><h3>Scenarios, FY27 vs FY28</h3><div class="tw"><table><thead><tr class="grp"><th></th>${SC.map(s_=>`<th colspan="3">${s_[1]}</th>`).join("")}</tr><tr><th>${sym()}k</th>${SC.map(()=>"<th>FY27</th><th>FY28</th><th>Var</th>").join("")}</tr></thead><tbody>`;
  const row=(l,g7,g8,cl="",pct=false)=>`<tr class="${cl}"><td>${l}</td>${R.map((x,i)=>{const a=g7(x),c=g8(x);const sel=i===i0?"sel":"";return pct?`<td class="${sel}">${fp(a)}</td><td class="${sel}">${fp(c)}</td><td class="${sel}">${((c-a)*100>=0?"+":"")+((c-a)*100).toFixed(1)} pts</td>`:`<td class="${sel}">${fk(a)}</td><td class="${sel}">${fk(c)}</td><td class="${sel}">${fk(c-a)}</td>`;}).join("")}</tr>`;
  h+=row("Net revenue",x=>x.p7.nr,x=>x.p8.nr,"b")+row("PC1",x=>x.p7.pc1,x=>x.p8.pc1,"t")+row("PC2",x=>x.p7.pc2,x=>x.p8.pc2,"t")+row("PC3",x=>x.p7.pc3,x=>x.p8.pc3,"T")+row("PC3 %",x=>x.p7.nr?x.p7.pc3/x.p7.nr:0,x=>x.p8.nr?x.p8.pc3/x.p8.nr:0,"p",true);
  if(all)h+=row("Opex",x=>x.e7.op,x=>x.e8.op,"s")+row("EBITDA",x=>x.e7.g,x=>x.e8.g,"T")+row("EBITDA %",x=>x.p7.nr?x.e7.g/x.p7.nr:0,x=>x.p8.nr?x.e8.g/x.p8.nr:0,"p",true);
  h+=`<tr class="sp"><td colspan="13"></td></tr>`;
  h+=`<tr class="s"><td>Demand served</td>${R.map((x,i)=>{const L7=lagg(bs,x.s[0]);const a=sum4(qs(L7.sal))/Math.max(1,sum4(qs(L7.dem))),c=sum4(x.x.sal)/Math.max(1,sum4(x.x.dem));const sel=i===i0?"sel":"";return`<td class="${sel}">${fp(a)}</td><td class="${sel}">${fp(c)}</td><td class="${sel}"></td>`;}).join("")}</tr>`;
  h+=row("Purchases cash out",x=>-sum4(qs(MN.map((_,m)=>{const o=lagg(bs,x.s[0]);return o.cash_po[m]+o.cash_dep[m]+o.cash_bal[m]+o.cash_fd[m];}))),x=>-sum4(x.x.cash),"s");
  h+=row("Inventory at year end",x=>lagg(bs,x.s[0]).inv[11],x=>x.x.inv[3],"s");
  h+=row("Change in working capital",x=>{const w=wcRows(lagg(bs,x.s[0]));return sum4(w.dwc);},x=>sum4(x.x.dwc),"t");
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>FY28 ${esc(nm)} by quarter</h3><div class="tw"><table><thead><tr><th>${sym()}k</th><th>31-Dec-27</th>${QN.map(q=>`<th>${q}-28</th>`).join("")}<th>FY28</th></tr></thead><tbody>`;
  const x=r.x;h+=`<tr class="s"><td>Demand served</td><td></td>${x.dem.map((d,i)=>`<td>${fp(d?x.sal[i]/d:0)}</td>`).join("")}<td>${fp(sum4(x.sal)/Math.max(1,sum4(x.dem)))}</td></tr>`;
  h+=`<tr class="t"><td>Net working capital</td><td>${fk(x.wc0)}</td>${x.wc.map(v=>`<td>${fk(v)}</td>`).join("")}<td></td></tr><tr class="s"><td>Change in working capital</td><td></td>${x.dwc.map(v=>`<td>${fk(v)}</td>`).join("")}<td>${fk(sum4(x.dwc))}</td></tr><tr class="s"><td>Purchases cash out</td><td></td>${x.cash.map(v=>`<td>${fk(-v)}</td>`).join("")}<td>${fk(-sum4(x.cash))}</td></tr>`;
  h+=`</tbody></table></div></div>`;
  $("main").innerHTML=h;
  const lab=SC.map(s_=>s_[1]);
  draws=[()=>bars("c1",lab,[{c:C.g2,v:R.map(x=>x.p7.pc3)},{c:C.gold,v:R.map(x=>x.p8.pc3)}],{h:260}),()=>bars("c2",lab,[{c:C.g2,v:R.map(x=>all?x.e7.g:x.p7.nr)},{c:C.gold,v:R.map(x=>all?x.e8.g:x.p8.nr)}],{h:260})];
}
function vSl(){""")
# notes
rep(""" ["Budget","All SKUs restocked.""",""" ["FY28","Demand flat on FY27 (after the revenue cut), same unit economics with Amazon fees +5% again, opex flat (3PL with revenue). Top N: tail still not restocked, so most tail SKUs sell out during FY28; listing impact continues."],
 ["Budget","All SKUs restocked.""")
# Excel sheet FY28
rep("""    const wf=sheet("FY26 monthly",""","""    {const w8=sheet("FY28 vs FY27",C.g2);title(w8,"FY28 vs FY27 by scenario",`${cur} thousands. FY28 demand flat on FY27, tail not restocked, Amazon fees +5% again.`);let rr=4;
      for(const b of BZ){const all=b[0]==="ALL";w8.getCell(rr,1).value=b[1];w8.getCell(rr,1).font={name:"Georgia",size:12};rr++;
        hdr(w8,rr,[cur+" k",...SC.flatMap(s_=>[s_[1]+" FY27",s_[1]+" FY28"])]);rr++;
        const R=SC.map(s_=>{const p7=pl(agg27(b[2],s_[0]).t);const x=f28(b[2],s_[0]);return{p7,p8:x.p,x,e7:all?ebitda(p7):null,e8:all?ebitda(x.p):null,L7:lagg(b[2],s_[0])};});
        const W=(l,g,cl,fm)=>{const rw=w8.getRow(rr);setv(rw,[l,...R.flatMap(g)]);style(rw,cl||"",[fm||NUM]);rr++;};
        W("Net revenue",x=>[x.p7.nr,x.p8.nr],"b");W("PC3",x=>[x.p7.pc3,x.p8.pc3],"T");W("PC3 %",x=>[x.p7.nr?x.p7.pc3/x.p7.nr:0,x.p8.nr?x.p8.pc3/x.p8.nr:0],"p",PCT);
        if(all){W("Opex",x=>[x.e7.op,x.e8.op]);W("EBITDA",x=>[x.e7.g,x.e8.g],"T");}
        W("Inventory at year end",x=>[x.L7.inv[11],x.x.inv[3]]);W("Change in working capital",x=>[sum4(wcRows(x.L7).dwc),sum4(x.x.dwc)],"t");rr++;}
      w8.getColumn(1).width=28;for(let i=2;i<=9;i++)w8.getColumn(i).width=14;}
    const wf=sheet("FY26 monthly",""")
open(p,'w').write(s)
