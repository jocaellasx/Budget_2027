/* ================= ACTUALS VS REFORECAST ================= */
const AVR_OX=["3PL & Warehouse","Salaries","Professional & Consultancy","Audit & Tax Compliance","Other Non-allocated COGS","Systems & Software","Office","Insurance","New Product Development","Travel & Entertainment","Other Marketing","Bank Charges","Other Cost"];
function avrPL(P){const z=()=>Array(12).fill(0),g=k=>(P[k]||z()).slice(),add=(a,b)=>a.map((v,i)=>v+b[i]);const r={};
  ["Net revenue","Cost of goods","Channel commissions","Fulfilment","FBA storage and other","Marketing"].concat(AVR_OX).forEach(k=>r[k]=g(k));
  r.Fulfilment=add(r.Fulfilment,r["FBA storage and other"]);r.PC1=add(r["Net revenue"],r["Cost of goods"]);r.PC2=add(add(r.PC1,r["Channel commissions"]),r.Fulfilment);r.PC3=add(r.PC2,r.Marketing);
  r.OX=AVR_OX.reduce((a,k)=>add(a,r[k]),z());r.EBITDA=add(r.PC3,r.OX);return r}
function avrGrp(dim){const di={cu:0,ch:1,rg:2}[dim],A=D.avr,g={},z=()=>Array(12).fill(0);
  const put=(rows,j)=>(rows||[]).forEach(r=>{const k=dim==="cu"?r[1]+"\u0001"+r[0]:r[di];g[k]=g[k]||[z(),z(),z()];for(let i=0;i<12;i++)g[k][j][i]+=r[3+i]||0});
  put(A.rf,0);put(A.act,1);put(A.cg,2);return g}
function renderAVR(){const v=st.avr,A=D.avr,mo=A.mo,mn=MON[mo],ytd=x=>sum(x.slice(0,mo+1));
  if(!AVR_DIMS.some(x=>x[0]===v.dim))v.dim=AVR_DIMS[0][0];
  const pc=(a,n)=>Math.abs(n)>0.05?fp(a/n):"";
  /* P&L */
  const R=avrPL(Object.fromEntries(Object.keys(D.pl).map(k=>[k,D.pl[k][AVR_Y]]))),X=avrPL(A.pl),NR="Net revenue";
  const L=[[NR,NR,"b"],["Cost of goods","Cost of goods",""],["PC1","PC1","b t"],["Channel commissions","Channel commissions",""],["Fulfilment","Fulfilment",""],["PC2","PC2","b t"],["Marketing","Marketing",""],["PC3","PC3","b t"],["OX","Total opex","ck"]].concat(v.ox?AVR_OX.filter(k=>Math.abs(sum(R[k]))+Math.abs(sum(X[k]))>0.5).map(k=>[k,k,"n"]):[]).concat([["EBITDA","EBITDA","b t"]]);
  const pcell=(P,Q,f)=>{const b=f(P),a=f(Q),nb=f(R[NR]),na=f(X[NR]),d=a-b;return `<td>${fk(b)}</td><td class="pc">${pc(b,nb)}</td><td class="fy">${fk(a)}</td><td class="pc fy">${pc(a,na)}</td><td class="${cls(d)}">${fk(d)}</td>`};
  const plr=L.map(([k,l,c])=>`<tr class="${c}"${k==="OX"?' data-ox="1"':""}><td>${esc(l)}${k==="OX"?(v.ox?" &#9662;":" &#9656;"):""}</td>${pcell(R[k],X[k],x=>x[mo])}${pcell(R[k],X[k],ytd)}</tr>`).join("");
  /* Net revenue */
  const g=avrGrp(v.dim),live=k=>g[k]&&(Math.abs(g[k][0][mo])+Math.abs(g[k][1][mo])+Math.abs(ytd(g[k][0]))+Math.abs(ytd(g[k][1])))>0.5;
  const ncell=(t,f)=>{const b=f(t[0]),a=f(t[1]),d=a-b,c=f(t[2]);if(Math.abs(c)<Math.max(0.05,Math.abs(a)*0.05))return `<td>${fk(b)}</td><td class="fy">${fk(a)}</td><td class="${cls(d)}">${fk(d)}</td><td class="${cls(d)}">${Math.abs(b)>0.5?fp(d/Math.abs(b)):""}</td><td class="pc"></td>`;return `<td>${fk(b)}</td><td class="fy">${fk(a)}</td><td class="${cls(d)}">${fk(d)}</td><td class="${cls(d)}">${Math.abs(b)>0.5?fp(d/Math.abs(b)):""}</td><td class="pc">${pc(a+c,a)}</td>`};
  const both=t=>ncell(t,x=>x[mo])+ncell(t,ytd);
  const addT=(a,b)=>a.map((x,j)=>x.map((y,i)=>y+b[j][i]));const Z=()=>[0,1,2].map(()=>Array(12).fill(0));
  let nrr="",bars=[],tot=Z();
  const chOrd=ks=>AVR_CHO.filter(c=>ks.includes(c)).concat(ks.filter(c=>!AVR_CHO.includes(c)));
  if(v.dim==="cu"){const by={};Object.keys(g).filter(live).forEach(k=>{const [ch,cu]=k.split("\u0001");(by[ch]=by[ch]||[]).push([cu,g[k]])});
    chOrd(Object.keys(by)).forEach(ch=>{const it=by[ch].sort((x,y)=>Math.abs(y[1][0][mo])-Math.abs(x[1][0][mo])||Math.abs(y[1][1][mo])-Math.abs(x[1][1][mo]));
      const st0=it.reduce((a,x)=>addT(a,x[1]),Z());tot=addT(tot,st0);
      if(it.length>1||it[0][0]!==ch){nrr+=`<tr class="cat"><td>${esc(ch)}</td>${both(st0)}</tr>`;it.forEach(([cu,t])=>{nrr+=`<tr class="n"><td>${esc(cu)}</td>${both(t)}</tr>`;bars.push({l:cu,d:t[1][mo]-t[0][mo]})})}
      else{nrr+=`<tr class="b"><td>${esc(ch)}</td>${both(st0)}</tr>`;bars.push({l:ch,d:st0[1][mo]-st0[0][mo]})}});
    bars=bars.sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,15)}
  else{const ks=Object.keys(g).filter(live),ord=v.dim==="ch"?chOrd(ks):v.dim==="rg"?AVR_RGO.filter(c=>ks.includes(c)).concat(ks.filter(c=>!AVR_RGO.includes(c))):ks;
    ord.forEach(k=>{tot=addT(tot,g[k]);nrr+=`<tr><td>${esc(k)}</td>${both(g[k])}</tr>`;bars.push({l:k,d:g[k][1][mo]-g[k][0][mo]})})}
  tot[2]=X["Cost of goods"].slice();nrr+=`<tr class="b t"><td>Net revenue</td>${both(tot)}</tr>`;
  const hd=(a,b)=>`<thead><tr><th></th><th colspan="5" style="text-align:center">${mn} 26</th><th colspan="5" style="text-align:center">YTD ${mn} 26</th></tr><tr><th></th>${(a+b).repeat(1)}</tr></thead>`;
  const plh=`<th>Reforecast</th><th class="pc">%</th><th class="fy">Actual</th><th class="pc fy">%</th><th>Var</th>`,nrh=`<th>Reforecast</th><th class="fy">Actual</th><th>Var</th><th>Var %</th><th class="pc">PC1 %</th>`;
  document.getElementById("app").innerHTML=`<h2>${mn} 26 Actuals vs Reforecast</h2>
  <section><div class="sh"><h3>P&amp;L</h3><span class="src">${CU}</span></div>
   <div class="sc"><table class="avr">${hd(plh,plh)}<tbody>${plr}</tbody></table></div></section>
  <section><div class="sh"><h3>Net revenue</h3><span class="src">${CU}</span></div><div class="chips">${seg("avrd",AVR_DIMS,v.dim)}</div>
   <div class="sc"><table class="avr">${hd(nrh,nrh)}<tbody>${nrr}</tbody></table></div>
   <div class="sh" style="margin-top:18px"><h3>${mn} 26 net revenue variance vs reforecast</h3><span class="src">${CU}</span></div>${avrBars(bars)}</section>`;
  bindSeg("avrd",x=>{st.avr.dim=x;renderAVR()});const ox=document.querySelector("tr[data-ox]");if(ox){ox.style.cursor="pointer";ox.onclick=()=>{st.avr.ox=!st.avr.ox;renderAVR()}}}
function avrBars(b){if(!b.length)return "";const W=720,rh=24,L=190,R=70,H=b.length*rh+10,mx=Math.max(1,...b.map(x=>Math.abs(x.d)));const c=(W-L-R)/2+L,s=(W-L-R)/2/mx;
  let o=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:auto"><line x1="${c}" x2="${c}" y1="0" y2="${H}" stroke="currentColor" stroke-opacity=".25"/>`;
  b.forEach((x,i)=>{const y=i*rh+5,w=Math.abs(x.d)*s,pos=x.d>=0;o+=`<text x="${L-10}" y="${y+15}" text-anchor="end" font-size="12" fill="currentColor">${esc(x.l)}</text><rect x="${pos?c:c-w}" y="${y+3}" width="${Math.max(w,0.5)}" height="${rh-8}" fill="var(${pos?"--good":"--bad"})" opacity=".85"><title>${esc(x.l)}: ${fk(x.d)}</title></rect><text x="${pos?c+w+6:c-w-6}" y="${y+15}" text-anchor="${pos?"start":"end"}" font-size="12" fill="currentColor">${fk(x.d)}</text>`});
  return o+"</svg>"}
