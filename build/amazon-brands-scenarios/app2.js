/* ---- stock ledger & working capital (inserted) ---- */
const L=D.L;const QN=["Q1","Q2","Q3","Q4"];
const qs=a=>[0,1,2,3].map(i=>a[i*3]+a[i*3+1]+a[i*3+2]);
const qe=a=>[a[2],a[5],a[8],a[11]];
function lagg(bs,n){
  const f=S.cu==="usd"?1:1/FX;const K=["nr","pc3","cogs","dem","sal","rec","recv","newu","clo","inv","cash_po","cash_dep","cash_bal","cash_fd","pre","ar"];
  const o={};K.forEach(k=>o[k]=MN.map(()=>0));let ou=0,ov=0,od=0,ar0=0;
  for(const b of bs){const x=L.sc[String(n)][b];if(!x)continue;K.forEach(k=>x[k].forEach((v,i)=>o[k][i]+=v*(["dem","sal","rec","newu","clo"].includes(k)?1:f)));ou+=x.open[0];ov+=x.open[1]*f;od+=x.open[2]*f;ar0+=L.ar0[b]*f;}
  o.open={u:ou,v:ov,pre:od,ar:ar0};return o;
}
function wcRows(o){
  const inv=qe(o.inv),ar=qe(o.ar),pre=qe(o.pre),wc=inv.map((v,i)=>v+ar[i]+pre[i]);const wc0=o.open.v+o.open.ar+o.open.pre;
  const dem=qs(o.dem),sal=qs(o.sal);const clo=qe(o.clo);const demN=[dem[1],dem[2],dem[3],dem[0]];
  const cash=qs(MN.map((_,m)=>o.cash_po[m]+o.cash_dep[m]+o.cash_bal[m]+o.cash_fd[m]));
  return{inv,ar,pre,wc,wc0,dem,sal,clo,cov:clo.map((c,i)=>demN[i]?c/(demN[i]/3):0),nr:qs(o.nr),pc3:qs(o.pc3),rec:qs(o.rec),cash,
    cpo:qs(o.cash_po),cdep:qs(o.cash_dep),cbal:qs(o.cash_bal),cfd:qs(o.cash_fd),dwc:wc.map((v,i)=>v-(i?wc[i-1]:wc0))};
}
const sum4=a=>a.reduce((x,y)=>x+y,0);
function vWc(){
  const b=biz(),bs=b[2];const all=SC.map(s=>wcRows(lagg(bs,s[0])));const i0=SC.findIndex(s=>s[0]===S.n);const r=all[i0];const nm="FY27 "+snm(S.n);
  const static_=SC.map(s=>pl(agg27(bs,s[0]).t));
  let h=`<h2>Working capital</h2><p class="per">${esc(b[1])}, ${sym()}k, ${esc(nm)}, stock from NetSuite at 31-Dec, new POs from Q2 at 3 months cover</p>`;
  h+=`<div class="grid2"><div><h3>Inventory at quarter end</h3>${lg(SC.map((s,i)=>({n:s[1],c:[C.g,C.g2,C.sage,C.mint][i]})))}<svg class="chart" id="c1"></svg></div><div><h3>Demand served</h3>${lg(SC.map((s,i)=>({n:s[1],c:[C.g,C.g2,C.sage,C.mint][i]})))}<svg class="chart" id="c2"></svg></div></div>`;
  const cols=["31-Dec",...QN,"FY27"];const td=(a,f,fy,o0)=>`<td>${o0==null?"":f(o0)}</td>${a.map(v=>`<td>${f(v)}</td>`).join("")}<td>${fy==null?"":f(fy)}</td>`;
  h+=`<div class="blk"><h3>${esc(nm)} by quarter</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>`;
  const row=(l,a,f,fy,o0,cl="")=>`<tr class="${cl}"><td>${l}</td>${td(a,f,fy,o0)}</tr>`;
  h+=row("Demand (units)",r.dem,fn,sum4(r.dem),null,"s")+row("Sold (units)",r.sal,fn,sum4(r.sal),null,"s")+`<tr class="p"><td>Demand served</td><td></td>${r.dem.map((d,i)=>`<td>${fp(d?r.sal[i]/d:0)}</td>`).join("")}<td>${fp(sum4(r.dem)?sum4(r.sal)/sum4(r.dem):0)}</td></tr>`;
  h+=row("Net revenue",r.nr,fk,sum4(r.nr),null,"b")+row("PC3",r.pc3,fk,sum4(r.pc3),null,"t");
  h+=`<tr class="sp"><td colspan="7"></td></tr>`+row("Receipts (units)",r.rec,fn,sum4(r.rec),null,"s")+row("Closing stock (units)",r.clo,fn,null,lagg(bs,S.n).open.u,"s");
  h+=`<tr class="s"><td>Months of cover</td><td></td>${r.cov.map(c=>`<td>${c?c.toFixed(1):"-"}</td>`).join("")}<td></td></tr>`;
  h+=`<tr class="sp"><td colspan="7"></td></tr>`;
  const o=lagg(bs,S.n).open;
  h+=row("Inventory",r.inv,fk,null,o.v)+row("Receivables",r.ar,fk,null,o.ar)+row("Supplier prepayments",r.pre,fk,null,o.pre)+row("Net working capital",r.wc,fk,null,r.wc0,"T")+row("Change in working capital",r.dwc.map(x=>-x),fk,-(r.wc[3]-r.wc0),null,"s");
  h+=`<tr class="sp"><td colspan="7"></td></tr>`+row("Open POs, balance",r.cpo.map(x=>-x),fk,-sum4(r.cpo),null,"s")+row("New POs, deposit 30%",r.cdep.map(x=>-x),fk,-sum4(r.cdep),null,"s")+row("New POs, balance 70%",r.cbal.map(x=>-x),fk,-sum4(r.cbal),null,"s")+row("Freight & duty",r.cfd.map(x=>-x),fk,-sum4(r.cfd),null,"s")+row("Purchases cash out",r.cash.map(x=>-x),fk,-sum4(r.cash),null,"t");
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>Scenarios vs Budget</h3><div class="tw"><table><thead><tr class="grp"><th></th><th colspan="2">Stock-constrained FY27</th><th colspan="2">Without stock</th><th colspan="3">Working capital</th><th></th></tr><tr><th>${sym()}k</th><th>Net revenue</th><th>PC3</th><th>PC3</th><th>Served</th><th>31-Dec</th><th>Q4</th><th>Release vs Budget</th><th>Cash vs Budget</th></tr></thead><tbody>`;
  all.forEach((x,i)=>{const p3=sum4(x.pc3),pb=sum4(all[0].pc3);const rel=all[0].wc[3]-x.wc[3];
    h+=`<tr class="${i===i0?"b":""}"><td>${SC[i][1]}</td><td>${fk(sum4(x.nr))}</td><td>${fk(p3)}</td><td>${fk(static_[i].pc3)}</td><td>${fp(sum4(x.dem)?sum4(x.sal)/sum4(x.dem):0)}</td><td>${fk(x.wc0)}</td><td>${fk(x.wc[3])}</td><td>${fk(rel)}</td><td>${fk(p3-pb+rel)}</td></tr>`;});
  h+=`</tbody></table></div></div>`;
  $("main").innerHTML=h;
  const ps=SC.map((s,i)=>({c:[C.g,C.g2,C.sage,C.mint][i],v:[lagg(bs,s[0]).open.v,...all[i].inv]}));
  draws=[()=>bars("c1",["31-Dec",...QN],ps,{lab:false}),()=>bars("c2",QN,all.map((x,i)=>({c:[C.g,C.g2,C.sage,C.mint][i],v:x.dem.map((d,j)=>d?x.sal[j]/d:0)})),{f:v=>Math.round(v*100)+"%",lab:true,h:240})];
}
function vSl(){
  const b=biz(),bs=b[2];const q=S.q.trim().toLowerCase();const nm=snm(S.n);const n=String(S.n);const f=S.cu==="usd"?1:1/FX;
  let h=`<h2>Stock ledger</h2><p class="per">${esc(b[1])}, units, ${esc("FY27 "+nm)}, opening = NetSuite on hand 15-Dec less Dec sales, open POs in Q1, new POs only for kept SKUs from Q2</p>`;
  h+=`<div style="margin:0 0 14px"><input class="srch" id="q" type="search" placeholder="Search SKU or description" value="${esc(S.q)}"></div>`;
  h+=`<div class="tw"><table><thead><tr class="grp"><th colspan="4"></th>${QN.map(x=>`<th colspan="3">${x}</th>`).join("")}<th colspan="3">FY27</th></tr><tr><th>#</th><th style="text-align:left">SKU</th><th style="text-align:left">Description</th><th>31-Dec</th>${QN.map(()=>"<th>In</th><th>Sold</th><th>Close</th>").join("")}<th>Lost</th><th>Served</th><th>${sym()}k stock 31-Dec</th></tr></thead><tbody>`;
  for(const x of bs){
    const list=D.skus.filter(s=>s.b===x).sort((a,c)=>a.r-c.r);let body="",T={o:0,rec:[0,0,0,0],sal:[0,0,0,0],clo:[0,0,0,0],lost:0,dem:0,v:0},shown=0;
    for(const s of list){const l=L.sku[s.id];if(!l)continue;const z_=l[n];const op=l.o[2];const dem=l.d.reduce((a,c)=>a+c,0);const lost=z_[2].reduce((a,c)=>a+c,0);
      T.o+=op;T.v+=op*l.o[3]*f;T.lost+=lost;T.dem+=dem;for(let i=0;i<4;i++){T.rec[i]+=z_[0][i];T.sal[i]+=z_[1][i];T.clo[i]+=z_[3][i];}
      if(q&&!(s.id.toLowerCase().includes(q)||String(s.d).toLowerCase().includes(q)))continue;shown++;
      const kept=!S.n||s.r<=S.n;
      body+=`<tr class="${kept?"":"out"}"><td>${s.r}</td><td class="l">${esc(s.id)}</td><td class="l">${esc(s.d)}</td><td>${fn(op)}</td>${[0,1,2,3].map(i=>`<td>${fn(z_[0][i])}</td><td>${fn(z_[1][i])}</td><td>${fn(z_[3][i])}</td>`).join("")}<td>${fn(lost)}</td><td>${fp(dem?1-lost/dem:0)}</td><td>${fk(op*l.o[3]*f)}</td></tr>`;}
    h+=`<tr class="t"><td></td><td class="l" colspan="2">${esc(BN[x])}${q?", "+shown+" shown":""}</td><td>${fn(T.o)}</td>${[0,1,2,3].map(i=>`<td>${fn(T.rec[i])}</td><td>${fn(T.sal[i])}</td><td>${fn(T.clo[i])}</td>`).join("")}<td>${fn(T.lost)}</td><td>${fp(T.dem?1-T.lost/T.dem:0)}</td><td>${fk(T.v)}</td></tr>`+body;
  }
  h+=`</tbody></table></div>`;
  $("main").innerHTML=h;draws=[];
  const qi=$("q");qi.addEventListener("input",()=>{S.q=qi.value;const pos=qi.selectionStart;vSl();const e=$("q");e.focus();try{e.setSelectionRange(pos,pos);}catch(x){}});
}
