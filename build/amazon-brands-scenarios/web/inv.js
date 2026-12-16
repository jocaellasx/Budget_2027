/* ---- Inventory (Joanna 16-dec): physical stock at 30-Nov-26 by business segment, aging, location, in transit, deposits ---- */
const IV=D.INV;const AGE=["0-3 months","3-6 months","6-12 months","12-24 months","Over 24 months"];
const ivItems=()=>S.rg?IV.items.filter(x=>x.R&&x.R[S.rg]).map(x=>({...x,...x.R[S.rg]})):IV.items;
const ivF=()=>S.cu==="usd"?1:1/FX;
const ivSeg=()=>{const b=BZ.find(b=>b[0]===S.bz);return b[2];};
function ivAgg(segs,N){const f=ivF();const o={};
  for(const s of segs){const it=ivItems().filter(x=>x.s===s);const t={v:0,q:0,a:[0,0,0,0,0],g:IV.gr.map(()=>0),rg:IV.rgn.map(()=>0),cv:0,ex:0,nd:0,out:0,n:it.length};
    for(const x of it){t.v+=x.v*f;t.q+=x.q;x.a.forEach((v,i)=>t.a[i]+=v*f);x.g.forEach((v,i)=>t.g[i]+=v*f);x.rg.forEach((v,i)=>t.rg[i]+=v*f);
      if(x.d>0){t.cv+=x.cv*f;t.ex+=(x.v-x.cv)*f;}else t.nd+=x.v*f;if(N&&!(x.r>0&&x.r<=N))t.out+=x.v*f;}
    const b=(S.rg?IV.bsR[S.rg]:IV.bs)[s];["ext","dep","tr","pa","prov"].forEach(k=>t[k]=b[k]*f);o[s]=t;}
  if(segs.length>1){const T={v:0,q:0,a:[0,0,0,0,0],g:IV.gr.map(()=>0),rg:IV.rgn.map(()=>0),cv:0,ex:0,nd:0,out:0,n:0,ext:0,dep:0,tr:0,pa:0,prov:0};
    for(const s of segs){const x=o[s];for(const k of Object.keys(T)){if(Array.isArray(T[k]))x[k].forEach((v,i)=>T[k][i]+=v);else T[k]+=x[k];}}o.T=T;}
  return o;}
const ivCols=segs=>segs.length>1?[...segs.map(s=>[s,BN[s]]),["T","Total"]]:[[segs[0],BN[segs[0]]]];
function ivRisk(N){const f=ivF();const segs=ivSeg();
  return ivItems().filter(x=>segs.includes(x.s)).map(x=>{const ex=x.d>0?x.v-x.cv:x.v;const gi=x.g.indexOf(Math.max(...x.g));
    return{...x,risk:ex*f,vv:x.v*f,old:(x.a[3]+x.a[4])*f,mc:x.d>0?x.q/(x.d/12):null,loc:IV.gr[gi],out:N&&!(x.r>0&&x.r<=N)};}).filter(x=>x.risk>0.5).sort((a,b)=>b.risk-a.risk);}
function vIv(){
  const segs=ivSeg();const N=S.n;const o=ivAgg(segs,N);const cols=ivCols(segs);const K=cols[cols.length-1][0];const T=o[K];const bz=BZ.find(b=>b[0]===S.bz);
  let h=`<h2>Inventory</h2><p class="per">${esc(bz[1])}, ${sym()}k, physical stock at ${IV.asof} by business segment, ${S.rg?esc(RGN[S.rg])+" by stock location (China in US & Other; in transit, deposits and provision split by each segment's stock)":"all regions"}, NetSuite</p>`;
  const th=`<thead><tr><th>${sym()}k</th>${cols.map(c=>`<th>${esc(c[1])}</th>`).join("")}</tr></thead>`;
  const row=(l,fn,cl,fmt)=>`<tr class="${cl||""}"><td>${l}</td>${cols.map(c=>`<td>${(fmt||fk)(fn(o[c[0]]))}</td>`).join("")}</tr>`;
  h+=`<div class="grid2"><div class="blk"><h3>Inventory position</h3><div class="tw"><table>${th}<tbody>`;
  h+=row("Physical stock",x=>x.v,"b")+row("External inventory in transit",x=>x.ext)+row("Supplier deposits",x=>x.dep)+row("Inventory and deposits",x=>x.v+x.ext+x.dep,"T");
  h+=`<tr class="sp"><td colspan="${cols.length+1}"></td></tr>`+row("Internal transfers in transit",x=>x.tr,"s")+row("Pending Amazon receipt",x=>x.pa,"s")+row("Obsolescence provision in the books",x=>x.prov,"s")+row("Physical stock net of provision",x=>x.v+x.prov,"t");
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>Stock at risk vs FY27 demand</h3><div class="tw"><table>${th}<tbody>`;
  h+=row("Covered by FY27 demand",x=>x.cv)+row("Excess over 12 months of FY27 demand",x=>x.ex)+row("No FY27 demand",x=>x.nd)+row("Physical stock",x=>x.v,"T")+row("Stock at risk",x=>x.ex+x.nd,"t")+row("Stock at risk %",x=>x.v?(x.ex+x.nd)/x.v:0,"p",fp);
  h+=row("Older than 12 months",x=>x.a[3]+x.a[4],"s")+row("Older than 12 months %",x=>x.v?(x.a[3]+x.a[4])/x.v:0,"p",fp);
  if(N)h+=row(`Stock of SKUs outside ${esc(snm(N))}`,x=>x.out,"s")+row(`Outside ${esc(snm(N))} %`,x=>x.v?x.out/x.v:0,"p",fp);
  h+=`</tbody></table></div></div></div>`;
  h+=`<div class="grid2"><div><h3>Aging</h3>${lg([{n:"Physical stock",c:C.g}])}<svg class="chart" id="c1"></svg></div><div><h3>Location</h3>${lg([{n:"Physical stock",c:C.gold}])}<svg class="chart" id="c2"></svg></div></div>`;
  h+=`<div class="grid2"><div class="blk"><h3>Aging by segment</h3><div class="tw"><table>${th}<tbody>`;
  AGE.forEach((a,i)=>{h+=row(a,x=>x.a[i],i>=3?"s":"");});h+=row("Physical stock",x=>x.v,"T")+row("Older than 12 months %",x=>x.v?(x.a[3]+x.a[4])/x.v:0,"p",fp);
  h+=`</tbody></table></div></div><div class="blk"><h3>Location by segment</h3><div class="tw"><table>${th}<tbody>`;
  IV.gr.forEach((g,i)=>{h+=row(g,x=>x.g[i],g==="Blocked stock"?"s":"");});h+=row("Physical stock",x=>x.v,"T");
  h+=`<tr class="sp"><td colspan="${cols.length+1}"></td></tr>`;IV.rgn.forEach((g,i)=>{h+=row(g,x=>x.rg[i],"s");});
  h+=`</tbody></table></div></div></div>`;
  const R=ivRisk(N).slice(0,25);
  h+=`<div class="blk"><h3>SKUs with the most stock at risk</h3><div class="tw"><table><thead><tr><th>SKU</th><th style="text-align:left">Description</th><th>Segment</th><th>Units</th><th>Physical stock</th><th>Older than 12 months</th><th>FY27 demand units</th><th>Months of cover</th><th>Stock at risk</th><th>Main location</th><th>Last receipt</th>${N?`<th>${esc(snm(N))}</th>`:""}</tr></thead><tbody>`;
  for(const x of R)h+=`<tr><td>${esc(x.id)}</td><td style="text-align:left">${esc(x.n.slice(0,44))}</td><td>${esc(BN[x.s])}</td><td>${fn(x.q)}</td><td>${fk(x.vv)}</td><td>${fk(x.old)}</td><td>${fn(x.d)}</td><td>${x.mc===null?"-":x.mc>99?"99+":x.mc.toFixed(1)}</td><td>${fk(x.risk)}</td><td>${esc(x.loc)}</td><td>${esc(x.lr)}</td>${N?`<td>${x.out?"Out":"Kept"}</td>`:""}</tr>`;
  h+=`</tbody></table></div></div>`;
  $("main").innerHTML=h;
  draws=[()=>bars("c1",AGE.map(a=>a.replace(" months","m").replace("Over 24m","24m+")),[{c:C.g,v:T.a}],{h:250}),()=>bars("c2",IV.gr.map(g=>g.replace(", China","")),[{c:C.gold,v:T.g}],{h:250})];
}
