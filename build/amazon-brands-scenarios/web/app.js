{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const C={g:"#3F5A3C",g2:"#5E7B5A",sage:"#7E9A78",mint:"#B9CDB3",cream:"#C9BFAF",gold:"#C9A66B",ink:"#2A2D28",mut:"#6F7469",rule:"#E4E1DA"};
const FX=D.fx;
const BN={};D.brands.forEach(b=>{BN[b[0]]=b[2];BN[b[0]+"|E"]=b[2];BN[b[0]+"|U"]=b[2];});
const BZ=[["ALL","Amazon brands",["BOB","BUG","TRU","BUZ"]],["BAG","BAG",["BOB","BUG","TRU"]],["AMZ","AMZ Wellness (Buzz)",["BUZ"]],["BOB","Boba",["BOB"]],["BUG","Baby Uma",["BUG"]],["TRU","Trunki",["TRU"]]];
const SC=[[0,"Budget worst case"],[100,"Top 100"],[50,"Top 50"],[20,"Top 20"]];
const MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CHN=["Amazon","DTC","B2B","Not by channel"];
const S={v:"sc",bz:"ALL",n:0,cu:"usd",q:"",rg:"",em:0,ee:"ALL",ia:0,ivs:""};
const RGN={"":"","E":"EU & UK","U":"US & Other"};
const RB=bs=>S.rg?bs.map(b=>b+"|"+S.rg):bs;
const rl=()=>S.rg?", "+RGN[S.rg]:"";
try{const h=location.hash.slice(1);if(["sc","yy","ch","pr","wc","sl","f8","en","iv"].includes(h))S.v=h;}catch(e){}
const biz=()=>{const b=BZ.find(b=>b[0]===S.bz);return[b[0],b[1]+rl(),RB(b[2])];};
const snm=n=>SC.find(s=>s[0]===n)[1];
const sym=()=>S.cu==="usd"?"$":"£";
const k27=()=>S.cu==="usd"?1:1/FX;

/* aggregation: vector [u,nr,cogs,comm,ful,fba,mkt] */
const z=()=>[0,0,0,0,0,0,0];
const live=s=>!s.b.includes("|")||s.ch.some(c=>c[0]||c[1]);
const add=(a,b,f=1)=>{a[0]+=b[0]||0;for(let i=1;i<7;i++)a[i]+=(b[i]||0)*f;return a;};
function agg27b(bs,N,cu){
  const f=cu===undefined?k27():(cu==="usd"?1:1/FX);
  const ch=[z(),z(),z(),z()],m=MN.map(()=>[0,0]);let n=0;
  for(const s of D.skus){if(!bs.includes(s.b)||(N&&s.r>N))continue;if(live(s))n++;s.ch.forEach((c,i)=>add(ch[i],c,f));s.m.forEach((x,i)=>{m[i][0]+=x[0]*f;m[i][1]+=x[1]*f;});}
  if(!N)for(const b of bs){const o=D.nb[b];o.ch.forEach((c,i)=>add(ch[i],c,f));add(ch[3],[0,...o.adj],f);o.m.forEach((x,i)=>{m[i][0]+=x[0]*f;m[i][1]+=x[1]*f;});}
  const t=z();ch.forEach(c=>add(t,c));return{ch,t,m,n};
}
const BEST=0.9/0.8;function aggBest(bs,cu){const a=agg27(bs,0,cu);const t=z();add(t,a.t,BEST);t[0]=a.t[0]*BEST;return{t};}
function aggO(bs,cu){const f=cu===undefined?k27():(cu==="usd"?1:1/FX);const t=z();for(const b of bs)add(t,D.orig[b],f);return{t};}
function agg26(bs,cu){
  cu=cu||S.cu;const t=z(),m=MN.map(()=>[0,0]),ch=[0,0,0];
  const op=OPX.ln.map(()=>0),om=MN.map(()=>OPX.ln.map(()=>0));
  for(const b of bs){const o=D.f26[cu][b];o.m.forEach((x,i)=>{add(t,[0,...x]);m[i][0]+=x[0];m[i][1]+=x.reduce((a,c)=>a+c,0);});o.ch.forEach((x,i)=>ch[i]+=x);(o.o||[]).forEach((x,i)=>x.forEach((v,j)=>{op[j]+=v;om[i][j]+=v;}));}
  return{t,m,ch,op,om};
}
function agg27(bs,N,cu){
  if(!N)return agg27b(bs,N,cu);
  const f=cu===undefined?k27():(cu==="usd"?1:1/FX);const K=String(N);
  const ch=[z(),z(),z(),z()],m=MN.map(()=>[0,0]);let n=0;
  for(const s of D.skus){if(!bs.includes(s.b))continue;if(s.r<=N&&live(s))n++;const l=L.sku[s.id];if(!l||!l.p)continue;l.p[K].forEach((c,i)=>add(ch[i],c,f));}
  for(const b of bs){const x=L.sc[K][b];if(!x)continue;x.nr.forEach((v,i)=>{m[i][0]+=v*f;m[i][1]+=x.pc3[i]*f;});}
  const t=z();ch.forEach(c=>add(t,c));return{ch,t,m,n};
}
function splitN(bs,N,cu){
  const f=cu===undefined?k27():(cu==="usd"?1:1/FX);const K=String(N);const k=z(),t=z();let nk=0,nt=0;
  for(const s of D.skus){if(!bs.includes(s.b))continue;const l=L.sku[s.id];if(!l||!l.p)continue;const v=z();l.p[K].forEach(c=>add(v,c,f));
    if(s.r<=N){add(k,v);if(v[1]||v[0])nk++;}else{add(t,v);if(v[1]||v[0])nt++;}}
  const k0=z();if(N&&L.nolist[K])for(const b of bs){const v=L.nolist[K][b];if(v)add(k0,v,f);}
  return{k,t,nk,nt,k0};
}
const NOTES=[
 ["Inventory","Physical stock at 30-Nov-26 by business segment (item brand, not legal entity): NetSuite MT - Stock Ledger at 30-Nov-26, ending quantity and value by item and location. Aging by FIFO against PO receipts and builds. Stock at risk = stock above 12 months of FY27 worst case demand plus stock with no FY27 demand. Balances from the 30-Nov-26 balance sheet in the US Reporting Book (same basis as the stock ledger), which ties to 120201 by entity after the provision journals. In transit and deposits: KGP = Buzz, BOB = Boba, ONC split by open POs; internal transit, pending Amazon and provision split by the entity's stock by segment; balances of other segments left out."],
 ["FY26 Actuals","Jan-Nov actuals, Dec reforecast (CIM 4+8). Jan-Oct from the Heroes portfolio dashboard (Oct 2026); Nov from the NetSuite P&L by brand (GBP; USD at 1.35). Opex = dashboard EBITDA excl. group costs lines (3PL to Other cost); central salaries, overheads and office leases are group costs and excluded."],
 ["All scenarios","FY27 Budget from Consolidated (70), split to SKU by Granular Output units; unit economics per unit as budget. Opening stock = NetSuite on hand 15-Dec less 16-31 Dec sales. Open NetSuite POs (raised from Jun-26, due from 15-Dec-26) arrive in Q1 by due date, paid in full 1 month before arrival (no supplier prepayments on them in NetSuite); overdue open POs (due before 15-Dec) ignored. Opening supplier prepayments = 0 (NetSuite). New POs from April to keep 4 months of cover. Payments: 30% deposit 3 months before arrival, 70% 1 month before, freight & duty on arrival. DSO Amazon 14, DTC 3, B2B 50 days."],
 ["Revenue cut","All FY27 scenarios start from FY26 net revenue x 2026 trend (NetSuite May-Oct yoy) less 20% for the reduced team: vs budget Boba -26%, Baby Uma -22%, Buzz -36%; Trunki budget -20% (team only, business model changed). Units and all variable costs to PC3 move with revenue."],
 ["Opex","Amazon brands view, all regions and EU & UK. FY27 opex from Beau (USD): 3PL & Warehouse 716k at 43.1m net revenue, scaled with revenue; all other opex fixed, same in every scenario. Central overheads: 500k buffer (all regions and EU & UK). EU & UK: salaries = org structure v2 + General Manager, insurance and other non-allocated COGS halved, rest unchanged. Below the line items (corporate support, severance, incentives) excluded."],
 ["FY28","Demand flat on FY27 (after the revenue cut), same unit economics with Amazon fees +5% again, opex flat (3PL with revenue). Top N: tail still not restocked, so most tail SKUs sell out during FY28; listing impact continues."],
 ["Entities","ONC = Baby Uma + Trunki, KGP = Buzz, BOB = Boba (business segments mapped to the cashflow legal entities). Opex is not in these entities. Model trading cash = weekly cash file for the cashflow. Downside = Heroes cash flow, week of 14-Dec-26, Nexxus off, 2027; its entities also carry other flows (B2B AR of other businesses, financing, VAT, intercompany, exceptionals)."],
 ["Tutti Bambini in entities","Tutti Bambini sold through ONC (Amazon EU) and BOB (Amazon US and wholesale US) as in the FY27 budget by legal entity (master budget v2), shown below PC3 in Entities; in the model cash as PC3 (no working capital). Costs paid in the entity (logistics, 3PL, opex) from the Downside."],
 ["Region","EU & UK = EU, UK and rest of Europe; US & Other = US, Canada, Australia and rest of world. Split by SKU, channel and month with the budget's regional mix; stock, purchases and working capital split by each SKU's budget units by region. Top N ranking stays by brand. FY26 actuals and opex are not split by region."],
 ["Original budget","Benchmark only: FY27 Budget as submitted (Consolidated 70), before the revenue cut and the Amazon fee rise."],
 ["Budget best case","Same as Budget worst case with a 10% team cut instead of 20% (revenue = FY26 x NetSuite trend x 0.9; Trunki team cut only): all P&L lines to PC3 x 0.9/0.8 = x1.125; 3PL & Warehouse opex scales with net revenue. Static, no stock ledger. Top 100 / 50 / 20 are built on the worst case."],
 ["Budget worst case","All SKUs restocked. Budget after the revenue cut and with Amazon fees +5%."],
 ["Amazon fulfilment fees","Amazon channel fulfilment fees (FBA fees and storage) 5% above the budget rate in all FY27 scenarios, for Amazon's annual fee rises."],
 ["Top 100 / 50 / 20","Top N SKUs by FY27 net revenue within each brand; only these are restocked from April. Other SKUs (tail) sell at the budget rate of sale from their existing stock and open POs until sold out; not restocked. No substitution of tail demand into top SKUs."],
 ["Listing impact","Top N only. Where a product family (variation) mixes top and tail SKUs, each month the top SKUs lose 50% of the share of family demand lost because tail SKUs are out of stock (lower conversion and ranking of the shared listing). Flows through sales, stock, purchases and cash."],
];
// Opex Amazon brands FY27 (Beau, 15-dec, USD at NR 43,127,950). 3PL & Warehouse scales with net revenue; rest fixed.
const OPX={nr0:43127950,ln:[["3PL & Warehouse",-716055,1],["Salaries",-825000],["Professional & Consultancy",-50000],["Audit & Tax Compliance",-25000],["Other Non-allocated COGS",-60000],["Systems & Software",-138400],["Office",0],["Insurance",-100000],["New Product Development",0],["Travel & Entertainment",-6000],["Other Marketing",0],["Bank Charges",-27519],["Other Cost",0],["Central Overheads",-500000]],btl:[["Corporate Support",-60000]]};
// Org structure Amazon brands (Joanna, 15-dec, USD per year). L3 = IC3 lead, L2 = IC2, VA = virtual assistant.
const ORG=[["Commercial",[["Commercial IC3",90000,3],["Commercial IC3",90000,3],["Brand Manager VA",19000,1],["PPC Manager VA",19000,1],["PPC Manager VA",19000,1],["Brand Manager VA",19000,1]]],
 ["Supply Chain",[["Supply Chain IC3",90000,3],["Supply Chain VA",19000,1],["Inventory & Replenishment VA",19000,1],["Freight VA",19000,1]]],
 ["Sourcing, Quality & Compliance",[["Sourcing, Quality & Compliance Manager IC3 (China)",75000,3],["Sourcing VA",19000,1]]],
 ["Finance",[["Finance Manager IC3",90000,3],["Finance VA",19000,1],["Finance VA",19000,1]]]];
const GM=200000;const ORGT=ORG.reduce((a,c)=>a+c[1].reduce((b,r)=>b+r[1],0),0);
const ORG2=[["Commercial",[["Commercial IC3",90000,3],["Commercial IC3",90000,3],["PPC Manager VA",19000,1],["Brand Manager VA",19000,1]]],
 ["Supply Chain",[["Supply Chain IC3",90000,3],["Supply Chain VA",19000,1],["Inventory & Replenishment VA",19000,1],["Freight VA",19000,1]]],
 ["Finance",[["Finance Manager IC3",90000,3],["Finance VA",19000,1]]]];
const ORG2T=ORG2.reduce((a,c)=>a+c[1].reduce((b,r)=>b+r[1],0),0);
const OPXE={nr0:OPX.nr0,ln:OPX.ln.map(([l,v,sc])=>[l,l==="Salaries"?-(ORG2T+GM):(l==="Insurance"||l==="Other Non-allocated COGS")?v/2:v,sc]),btl:OPX.btl};
const OK=()=>!S.rg||S.rg==="E";const OX=()=>S.rg==="E"?OPXE:OPX;
function orgBlk(ORG,ttl,OPX){ttl=ttl||"Org structure";OPX=OPX||OX();const ORGT=ORG.reduce((a,c)=>a+c[1].reduce((b,r)=>b+r[1],0),0);const f=S.cu==="usd"?1:1/FX;const bg=["","#E4ECE1","#B9CDB3","#3F5A3C"],fg=["","#2A2D28","#2A2D28","#fff"];
  let h=`<div class="blk"><h3>${ttl}</h3><div style="text-align:center;margin:4px 0 12px"><span style="display:inline-block;background:#6F7469;color:#fff;padding:10px 40px;border-radius:3px;font-weight:600">General Manager</span></div><div style="display:grid;grid-template-columns:repeat(${ORG.length},1fr);gap:12px">`;
  for(const [fn_,rs] of ORG){const t=rs.reduce((a,r)=>a+r[1],0);h+=`<div>`;
    for(const [n,v,l] of rs)h+=`<div style="background:${bg[l]};color:${fg[l]};padding:9px 10px;margin-bottom:6px;border-radius:3px;display:flex;justify-content:space-between;gap:8px;${l===3?"font-weight:600":""}"><span>${esc(n)}</span><span>${fk(v*f)}</span></div>`;
    h+=`<div style="display:flex;justify-content:space-between;border-top:1px solid var(--ink);padding:6px 10px;font-weight:600"><span>${esc(fn_)}, ${rs.length} roles</span><span>${fk(t*f)}</span></div></div>`;}
  const nR=ORG.reduce((a,c)=>a+c[1].length,0),sal=-OPX.ln.find(x=>x[0]==="Salaries")[1];
  h+=`</div><div class="tw" style="margin-top:12px"><table><tbody><tr><td>Org structure, ${nR} roles</td><td>${fk(ORGT*f)}</td></tr><tr><td>General Manager</td><td>${fk(GM*f)}</td></tr><tr class="t"><td>Salaries in opex</td><td>${fk(sal*f)}</td></tr></tbody></table></div></div>`;
  return h;}
function e26(a,p){const ln=OPX.ln.map(([l],j)=>[l,a.op[j]]);const op=ln.reduce((s,x)=>s+x[1],0);return{ln,op,g:p.pc3+op};}
function ebitda(p,cu){const f=(cu||S.cu)==="usd"?1:1/FX;const nrU=p.nr/f;
  const ln=OX().ln.map(([l,v,sc])=>[l,(sc?v*nrU/OX().nr0:v)*f]);const op=ln.reduce((a,x)=>a+x[1],0);const g=p.pc3+op;
  const btl=OX().btl.map(([l,v])=>[l,v*f]);const bt=btl.reduce((a,x)=>a+x[1],0);return{ln,op,g,btl,bt,n:g+bt};}
const pl=v=>{const nr=v[1],pc1=nr+v[2],pc2=pc1+v[3]+v[4]+v[5],pc3=pc2+v[6];return{u:v[0],nr,cogs:v[2],pc1,comm:v[3],ful:v[4],fba:v[5],pc2,mkt:v[6],pc3};};
const ROWS=[["nr","Net revenue","b"],["cogs","COGS",""],["pc1","PC1","t"],["pc1%","PC1 %","p"],["comm","Commission",""],["ful","Fulfilment",""],["fba","FBA storage & other",""],["pc2","PC2","t"],["pc2%","PC2 %","p"],["mkt","Marketing",""],["pc3","PC3","T"],["pc3%","PC3 %","p"]];
const val=(p,k)=>k.endsWith("%")?(p.nr?p[k.slice(0,-1)]/p.nr:0):p[k];

/* formats */
const grp=x=>Math.round(Math.abs(x)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",");
const fk=x=>{const r=Math.round(x/1000);return r===0?"-":r<0?"("+grp(r)+")":grp(r);};
const fn=x=>{const r=Math.round(x);return r===0?"-":r<0?"("+grp(r)+")":grp(r);};
const fp=x=>!isFinite(x)||Math.abs(x)<0.0005?"-":(x<0?"(":"")+(Math.abs(x)*100).toFixed(1)+"%"+(x<0?")":"");
const fv=x=>!isFinite(x)?"-":Math.abs(x)<0.0005?"-":(x>0?"+":"-")+(Math.abs(x)*100).toFixed(1)+"%";
const fpt=x=>Math.abs(x)<0.0005?"-":(x>0?"+":"-")+(Math.abs(x)*100).toFixed(1)+" pts";
const fm=x=>(x<0?"-":"")+sym()+(Math.abs(x)/1e6).toFixed(1)+"m";

/* chart: grouped bars */
function bars(id,cats,ser,opt={}){
  const el=$(id);if(!el)return;const W=Math.max(320,el.clientWidth||600),H=opt.h||260,L=8,R=8,T=22,B=opt.sub?40:26;
  const all=ser.flatMap(s=>s.v);const mx=Math.max(0,...all),mn=Math.min(0,...all);const sc=(H-T-B)/((mx-mn)||1);const y0=T+mx*sc;
  const gw=(W-L-R)/cats.length,bw=Math.min(46,(gw*0.72)/ser.length);let g="";
  g+=`<line x1="${L}" x2="${W-R}" y1="${y0}" y2="${y0}" stroke="${C.cream}"/>`;
  cats.forEach((c,i)=>{const x0=L+gw*i+(gw-bw*ser.length)/2;
    ser.forEach((s,j)=>{const v=s.v[i],h=Math.abs(v)*sc,x=x0+j*bw,y=v>=0?y0-h:y0;
      g+=`<rect x="${x+1}" y="${y}" width="${bw-2}" height="${Math.max(h,0.5)}" fill="${s.c}"${opt.hl===i?"":opt.hl!=null?' opacity=".55"':""}/>`;
      if(opt.lab!==false&&bw>16)g+=`<text x="${x+bw/2}" y="${v>=0?y-4:y+h+11}" text-anchor="middle" font-size="${bw>30?11:9}" fill="${C.ink}">${esc(opt.f?opt.f(v):fm(v))}</text>`;});
    g+=`<text x="${L+gw*i+gw/2}" y="${H-B+16}" text-anchor="middle" font-size="11" fill="${opt.hl===i?C.ink:C.mut}"${opt.hl===i?' font-weight="600"':""}>${esc(c)}</text>`;
    if(opt.sub)g+=`<text x="${L+gw*i+gw/2}" y="${H-B+31}" text-anchor="middle" font-size="11" fill="${C.g2}">${esc(opt.sub[i])}</text>`;});
  el.setAttribute("viewBox",`0 0 ${W} ${H}`);el.setAttribute("height",H);el.innerHTML=g;
}
const lg=ser=>`<div class="lg">${ser.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join("")}</div>`;
let draws=[];

/* tables */
function plTable(cols,hl){
  let h=`<div class="tw"><table><thead><tr><th>${sym()}k</th>${cols.map((c,i)=>`<th class="${i===hl?"sel":""}${c.bc?" bc":""}">${esc(c.n)}</th>`).join("")}</tr></thead><tbody>`;
  for(const [k,l,cl] of ROWS){h+=`<tr class="${cl}"><td>${l}</td>${cols.map((c,i)=>{const v=val(c.p,k);return`<td class="${i===hl?"sel":""}${c.bc?" bc":""}">${k.endsWith("%")?fp(v):fk(v)}</td>`;}).join("")}</tr>`;}
  return h;
}

function vSc(){
  const b=biz(),bs=b[2];const a26=agg26(bs);const sc=SC.map(s=>agg27(bs,s[0]));const bud=pl(sc[0].t);
  const cols=[{n:"FY26 Actuals",p:pl(a26.t)},{n:"FY27 Budget best case",p:pl(aggBest(bs).t),bc:1},{n:"FY27 "+SC[0][1],p:pl(sc[0].t),a:sc[0]},...sc.slice(1).map((a,i)=>({n:"FY27 "+SC[i+1][1],p:pl(a.t),a})),{n:"FY27 Original budget",p:pl(aggO(bs).t)}];
  const hl=SC.findIndex(s=>s[0]===S.n)+2;
  let h=`<h2>FY27 scenarios</h2><p class="per">${esc(b[1])}, ${sym()}k, top SKUs by FY27 net revenue within each brand; Top N also sells through existing stock of other SKUs</p>`;
  h+=`<div class="grid3"><div><h3>Net revenue and PC3</h3>${lg([{n:"Net revenue",c:C.g},{n:"PC3",c:C.gold}])}<svg class="chart" id="c1"></svg></div><div><h3>Retained vs budget</h3>`;
  h+=`<div class="tw"><table><thead><tr><th></th>${SC.slice(1).map(s=>`<th>${s[1]}</th>`).join("")}</tr></thead><tbody>`;
  const ret=(k)=>SC.slice(1).map((s,i)=>`<td>${fp(bud[k]?pl(sc[i+1].t)[k]/bud[k]:0)}</td>`).join("");
  h+=`<tr><td>SKUs</td>${SC.slice(1).map((s,i)=>`<td>${sc[i+1].n} of ${sc[0].n}</td>`).join("")}</tr>`;
  h+=`<tr><td>Units</td>${ret("u")}</tr><tr><td>Net revenue</td>${ret("nr")}</tr><tr><td>PC1</td>${ret("pc1")}</tr><tr class="T"><td>PC3</td>${ret("pc3")}</tr>`;
  h+=`<tr class="s"><td>PC3 lost vs budget</td>${SC.slice(1).map((s,i)=>`<td>${fk(pl(sc[i+1].t).pc3-bud.pc3)}</td>`).join("")}</tr></tbody></table></div></div></div>`;
  h+=`<div class="blk"><h3>P&amp;L to PC3</h3>${plTable(cols,hl)}`;
  if(b[0]==="ALL"&&OK()){const E=cols.map((c,i)=>i===0?(S.rg?null:e26(a26,c.p)):c.n!=="FY27 Original budget"?ebitda(c.p):null);const cl=i=>(i===hl?"sel":"")+(cols[i].bc?" bc":"");
    const r_=(l,fn_,c_="")=>`<tr class="${c_}"><td>${l}</td>${cols.map((c,i)=>`<td class="${cl(i)}">${E[i]?fn_(E[i],c.p):"-"}</td>`).join("")}</tr>`;
    h+=`<tr class="sp"><td colspan="7"></td></tr>`;
    OX().ln.forEach(([l],j)=>{h+=r_(l,e=>fk(e.ln[j][1]),"s");});
    h+=r_("Total opex",e=>fk(e.op),"t")+r_("EBITDA",e=>fk(e.g),"T")+r_("EBITDA %",(e,p)=>fp(p.nr?e.g/p.nr:0),"p");}
  h+=`<tr class="sp"><td colspan="7"></td></tr><tr class="s"><td>Units</td><td>-</td>${[aggBest(bs).t[0],sc[0].t[0],...sc.slice(1).map(a=>a.t[0])].map((u,i)=>`<td class="${i+1===hl?"sel":""}${i===0?" bc":""}">${fn(u)}</td>`).join("")}<td>-</td></tr>`;
  h+=`<tr class="s"><td>SKUs</td><td>-</td><td class="bc">-</td>${sc.map((a,i)=>`<td class="${i+2===hl?"sel":""}">${a.n}</td>`).join("")}<td>-</td></tr>`;
  h+=`<tr class="s"><td>PC3, kept SKUs only</td><td>-</td><td class="bc">-</td>${SC.map((s_,i)=>`<td class="${i+2===hl?"sel":""}">${fk(pl(agg27b(bs,s_[0]).t).pc3)}</td>`).join("")}<td>-</td></tr>`;
  {const W=SC.map(s=>wcRows(lagg(bs,s[0])).dwc);h+=`<tr class="sp"><td colspan="7"></td></tr><tr class="b"><td>Change in working capital</td><td></td><td class="bc"></td>${W.map((d,i)=>`<td class="${i+2===hl?"sel":""}"></td>`).join("")}<td></td></tr>`;
    QN.forEach((q,j)=>{h+=`<tr class="s"><td>${q}</td><td>-</td><td class="bc">-</td>${W.map((d,i)=>`<td class="${i+2===hl?"sel":""}">${fk(d[j])}</td>`).join("")}<td>-</td></tr>`;});
    h+=`<tr class="t"><td>FY27</td><td>-</td><td class="bc">-</td>${W.map((d,i)=>`<td class="${i+2===hl?"sel":""}">${fk(sum4(d))}</td>`).join("")}<td>-</td></tr>`;}
  h+=`</tbody></table></div></div>`;
  {const SP=SC.slice(1).map(s_=>{const x=splitN(bs,s_[0]);const tot=add(add(z(),x.k),x.t);return{s:s_,h:[pl(x.k),pl(x.k0)],c:[[pl(x.k),x.nk],[pl(x.t),x.nt],[pl(tot),x.nk+x.nt]]};});
    h+=`<div class="blk"><h3>Top SKUs and tail with stock</h3><div class="tw"><table><thead><tr class="grp"><th></th>${SP.map(o=>`<th colspan="3">${o.s[1]}</th>`).join("")}</tr><tr><th>${sym()}k</th>${SP.map(o=>`<th>${o.s[1]}</th><th>Tail</th><th>Total</th>`).join("")}</tr></thead><tbody>`;
    for(const [k,l,cl] of ROWS){h+=`<tr class="${cl}"><td>${l}</td>${SP.map(o=>o.c.map(c=>{const v=val(c[0],k);return`<td class="${o.s[0]===S.n?"sel":""}">${k.endsWith("%")?fp(v):fk(v)}</td>`;}).join("")).join("")}</tr>`;}
    h+=`<tr class="sp"><td colspan="10"></td></tr><tr class="s"><td>Units</td>${SP.map(o=>o.c.map(c=>`<td class="${o.s[0]===S.n?"sel":""}">${fn(c[0].u)}</td>`).join("")).join("")}</tr><tr class="s"><td>SKUs sold</td>${SP.map(o=>o.c.map(c=>`<td class="${o.s[0]===S.n?"sel":""}">${c[1]}</td>`).join("")).join("")}</tr>`;
    for(const [k,l] of [["nr","Listing impact, net revenue"],["pc3","Listing impact, PC3"]]){h+=`<tr class="s"><td>${l}</td>${SP.map(o=>{const d=o.h[0][k]-o.h[1][k];const c=o.s[0]===S.n?"sel":"";return`<td class="${c}">${fk(d)}</td><td class="${c}"></td><td class="${c}">${fk(d)}</td>`;}).join("")}</tr>`;}
    h+=`</tbody></table></div></div>`;}
  {const cnt=(x,N)=>D.skus.filter(s=>s.b===x&&live(s)&&(!N||s.r<=N)).length;
    h+=`<div class="blk"><h3>SKUs by brand</h3><div class="tw"><table><thead><tr class="grp"><th></th><th colspan="4">SKUs</th><th colspan="3">Share of FY27 net revenue</th></tr><tr><th></th><th>Total</th><th>Top 100</th><th>Top 50</th><th>Top 20</th><th>Top 100</th><th>Top 50</th><th>Top 20</th></tr></thead><tbody>`;
    const T=[0,0,0,0];
    for(const x of bs){const c=SC.map(s=>cnt(x,s[0]));c.forEach((v,i)=>T[i]+=v);const nb=agg27b([x],0).t[1];
      h+=`<tr><td>${esc(BN[x])}</td>${c.map(v=>`<td>${v}</td>`).join("")}${SC.slice(1).map(s=>`<td>${fp(nb?agg27b([x],s[0]).t[1]/nb:0)}</td>`).join("")}</tr>`;}
    if(bs.length>1){const nb=agg27b(bs,0).t[1];h+=`<tr class="T"><td>Total</td>${T.map(v=>`<td>${v}</td>`).join("")}${SC.slice(1).map(s=>`<td>${fp(nb?agg27b(bs,s[0]).t[1]/nb:0)}</td>`).join("")}</tr>`;}
    h+=`</tbody></table></div></div>`;}
  if(bs.length>1){
    h+=`<div class="blk"><h3>PC3 by brand</h3><div class="tw"><table><thead><tr><th>${sym()}k</th><th>FY26 Actuals</th>${SC.map(s=>`<th>FY27 ${s[1]}</th>`).join("")}<th>Top 20 PC3 %</th></tr></thead><tbody>`;
    for(const x of bs){const r=SC.map(s=>pl(agg27([x],s[0]).t));const f=pl(agg26([x]).t);h+=`<tr><td>${esc(BN[x])}</td><td>${fk(f.pc3)}</td>${r.map(p=>`<td>${fk(p.pc3)}</td>`).join("")}<td>${fp(r[3].nr?r[3].pc3/r[3].nr:0)}</td></tr>`;}
    h+=`<tr class="T"><td>Total</td><td>${fk(cols[0].p.pc3)}</td>${sc.map(a=>`<td>${fk(pl(a.t).pc3)}</td>`).join("")}<td>${fp(pl(sc[3].t).pc3/pl(sc[3].t).nr)}</td></tr></tbody></table></div></div>`;
  }
  if(b[0]==="ALL"&&!S.rg)h+=orgBlk(ORG,"Org structure",OPX);if(b[0]==="ALL"&&OK())h+=orgBlk(ORG2,"Org structure v2, EU & UK",OPXE);
  h+=`<div class="blk"><h3>Notes</h3><div class="tw"><table class="notes"><tbody>${NOTES.map(n=>`<tr><td style="text-align:left;white-space:nowrap;vertical-align:top;font-weight:600">${esc(n[0])}</td><td style="text-align:left;white-space:normal">${esc(n[1])}</td></tr>`).join("")}</tbody></table></div></div>`;
  $("main").innerHTML=h;
  draws=[()=>bars("c1",cols.map(c=>c.n.replace("FY27 ","")),[{c:C.g,v:cols.map(c=>c.p.nr)},{c:C.gold,v:cols.map(c=>c.p.pc3)}],{hl,sub:cols.map(c=>"PC3 "+fp(c.p.pc3/c.p.nr)),h:290})];
}

function vYy(){
  const b=biz(),bs=b[2];const a26=agg26(bs),a27=agg27(bs,S.n);const p6=pl(a26.t),p7=pl(a27.t);
  const nm="FY27 "+snm(S.n);
  let h=`<h2>FY26 vs FY27</h2><p class="per">${esc(b[1])}, ${sym()}k, ${esc(nm)}</p>`;
  h+=`<div class="grid2"><div><h3>Net revenue by month</h3>${lg([{n:"FY26 Actuals",c:C.mint},{n:nm,c:C.g}])}<svg class="chart" id="c1"></svg></div><div><h3>PC3 by month</h3>${lg([{n:"FY26 Actuals",c:C.cream},{n:nm,c:C.gold}])}<svg class="chart" id="c2"></svg></div></div>`;
  h+=`<div class="blk"><h3>P&amp;L to PC3</h3><div class="tw"><table><thead><tr><th>${sym()}k</th><th>FY26 Actuals</th><th>${esc(nm)}</th><th>Var</th><th>Var %</th></tr></thead><tbody>`;
  for(const [k,l,cl] of ROWS){const a=val(p6,k),c=val(p7,k);const pct=k.endsWith("%");
    h+=`<tr class="${cl}"><td>${l}</td><td>${pct?fp(a):fk(a)}</td><td>${pct?fp(c):fk(c)}</td><td>${pct?fpt(c-a):fk(c-a)}</td><td>${pct?"":fv(a?(c-a)/Math.abs(a):NaN)}</td></tr>`;}
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>By month</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${MN.map(m=>`<th>${m}</th>`).join("")}<th>FY</th></tr></thead><tbody>`;
  const r=(l,arr,cl="")=>`<tr class="${cl}"><td>${l}</td>${arr.map(x=>`<td>${fk(x)}</td>`).join("")}<td>${fk(arr.reduce((a,c)=>a+c,0))}</td></tr>`;
  h+=r("Net revenue FY26",a26.m.map(x=>x[0]))+r("Net revenue FY27",a27.m.map(x=>x[0]),"b")+r("PC3 FY26",a26.m.map(x=>x[1]))+r("PC3 FY27",a27.m.map(x=>x[1]),"T");
  h+=`</tbody></table></div></div>`;
  $("main").innerHTML=h;
  const fs=v=>(v<0?"-":"")+(Math.abs(v)/1e6).toFixed(1);
  draws=[()=>bars("c1",MN,[{c:C.mint,v:a26.m.map(x=>x[0])},{c:C.g,v:a27.m.map(x=>x[0])}],{f:fs,lab:false}),()=>bars("c2",MN,[{c:C.cream,v:a26.m.map(x=>x[1])},{c:C.gold,v:a27.m.map(x=>x[1])}],{f:fs,lab:false})];
}

function vCh(){
  const b=biz(),bs=b[2];const a26=agg26(bs),a27=agg27(bs,S.n);const nm="FY27 "+snm(S.n);
  const n26=a26.t[1],n27=a27.t[1];const oth26=n26-a26.ch.reduce((a,c)=>a+c,0);
  let h=`<h2>Channels</h2><p class="per">${esc(b[1])}, ${sym()}k, ${esc(nm)}</p>`;
  h+=`<div class="blk"><div class="tw"><table><thead><tr class="grp"><th></th><th colspan="3">Net revenue</th><th colspan="2">Mix</th><th colspan="4">${esc(nm)}</th></tr><tr><th>${sym()}k</th><th>FY26 Actuals</th><th>${esc(nm)}</th><th>Var %</th><th>FY26</th><th>FY27</th><th>PC1 %</th><th>PC2 %</th><th>PC3</th><th>PC3 %</th></tr></thead><tbody>`;
  const rows=[0,1,2,3].map(i=>({n:CHN[i],f:i<3?a26.ch[i]:oth26,p:pl(a27.ch[i])})).filter(r=>Math.abs(r.f)>=500||Math.abs(r.p.nr)>=500||Math.abs(r.p.pc3)>=500);
  const line=(n,f,p,cl="")=>`<tr class="${cl}"><td>${n}</td><td>${fk(f)}</td><td>${fk(p.nr)}</td><td>${fv(f&&p.nr?(p.nr-f)/Math.abs(f):NaN)}</td><td>${fp(n26?f/n26:0)}</td><td>${fp(n27?p.nr/n27:0)}</td><td>${p.nr?fp(p.pc1/p.nr):"-"}</td><td>${p.nr?fp(p.pc2/p.nr):"-"}</td><td>${fk(p.pc3)}</td><td>${p.nr?fp(p.pc3/p.nr):"-"}</td></tr>`;
  rows.forEach(r=>h+=line(r.n,r.f,r.p));h+=line("Total",n26,pl(a27.t),"T");
  h+=`</tbody></table></div></div>`;
  h+=`<div class="grid2"><div><h3>Net revenue by channel</h3>${lg([{n:"FY26 Actuals",c:C.mint},{n:nm,c:C.g}])}<svg class="chart" id="c1"></svg></div><div><h3>PC3 by channel and scenario</h3>${lg(SC.map((s,i)=>({n:s[1],c:[C.g,C.g2,C.sage,C.mint][i]})))}<svg class="chart" id="c2"></svg></div></div>`;
  $("main").innerHTML=h;
  const cs=[0,1,2];const alls=SC.map(s=>agg27(bs,s[0]));
  draws=[()=>bars("c1",cs.map(i=>CHN[i]),[{c:C.mint,v:cs.map(i=>a26.ch[i])},{c:C.g,v:cs.map(i=>a27.ch[i][1])}]),
         ()=>bars("c2",cs.map(i=>CHN[i]),alls.map((a,j)=>({c:[C.g,C.g2,C.sage,C.mint][j],v:cs.map(i=>pl(a.ch[i]).pc3)})),{lab:true})];
}

function tag(r){return r<=20?'<span class="tg t20">Top 20</span>':r<=50?'<span class="tg t50">Top 50</span>':r<=100?'<span class="tg t100">Top 100</span>':"";}
function vPr(){
  const b=biz(),bs=b[2];const f=k27();const q=S.q.trim().toLowerCase();const nm=snm(S.n);
  let h=`<h2>Products</h2><p class="per">${esc(b[1])}, ${sym()}k, SKUs kept in ${S.n?esc(nm):"the full budget"}, ranked by FY27 net revenue within each brand</p>`;
  h+=`<div style="margin:0 0 14px"><input class="srch" id="q" type="search" placeholder="Search SKU or description" value="${esc(S.q)}"></div>`;
  h+=`<div class="tw"><table><thead><tr><th>#</th><th style="text-align:left">SKU</th><th style="text-align:left">Description</th><th style="text-align:left">Variation</th><th>Units</th><th>Net revenue</th><th>PC1 %</th><th>PC3</th><th>PC3 %</th><th>Cum. % NR</th><th style="text-align:left">Scenario</th></tr></thead><tbody>`;
  let G=z(),cnt=0;
  for(const x of bs){
    const list=D.skus.filter(s=>s.b===x&&live(s)&&(!S.n||s.r<=S.n)).sort((a,c)=>a.r-c.r);const tot=agg27b([x],S.n).t;
    const bt=pl(tot);let cum=0,body="",shown=0;
    for(const s of list){const v=z();s.ch.forEach(c=>add(v,c,f));const p=pl(v);cum+=p.nr;
      if(q&&!(s.id.toLowerCase().includes(q)||String(s.d).toLowerCase().includes(q)||String(s.v).toLowerCase().includes(q)))continue;shown++;
      body+=`<tr><td>${s.r}</td><td class="l">${esc(s.id)}</td><td class="l">${esc(s.d)}</td><td class="l">${esc(s.v)}</td><td>${fn(p.u)}</td><td>${fk(p.nr)}</td><td>${p.nr?fp(p.pc1/p.nr):"-"}</td><td>${fk(p.pc3)}</td><td>${p.nr?fp(p.pc3/p.nr):"-"}</td><td>${fp(bt.nr?cum/bt.nr:0)}</td><td class="l">${tag(s.r)}</td></tr>`;}
    if(!S.n&&!q){const o=D.nb[x];o.items.forEach(it=>{const p=pl(add(z(),it[1],f));if(Math.abs(p.nr)<1&&Math.abs(p.pc3)<1)return;body+=`<tr class="s"><td></td><td class="l" colspan="3">Not by SKU: ${esc(it[0])}</td><td></td><td>${fk(p.nr)}</td><td></td><td>${fk(p.pc3)}</td><td></td><td></td><td></td></tr>`;});}
    cnt+=list.length;add(G,tot);
    h+=`<tr class="t"><td></td><td class="l" colspan="3">${esc(BN[x])}, ${list.length} SKUs${q?", "+shown+" shown":""}</td><td>${fn(bt.u)}</td><td>${fk(bt.nr)}</td><td>${fp(bt.pc1/bt.nr)}</td><td>${fk(bt.pc3)}</td><td>${fp(bt.pc3/bt.nr)}</td><td></td><td></td></tr>`+body;
  }
  if(bs.length>1){const p=pl(G);h+=`<tr class="T"><td></td><td class="l" colspan="3">Total, ${cnt} SKUs</td><td>${fn(p.u)}</td><td>${fk(p.nr)}</td><td>${fp(p.pc1/p.nr)}</td><td>${fk(p.pc3)}</td><td>${fp(p.pc3/p.nr)}</td><td></td><td></td></tr>`;}
  h+=`</tbody></table></div>`;
  $("main").innerHTML=h;draws=[];
  const qi=$("q");qi.addEventListener("input",()=>{S.q=qi.value;const pos=qi.selectionStart;vPr();const n=$("q");n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}});
}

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
    cpo:qs(o.cash_po),cdep:qs(o.cash_dep),cbal:qs(o.cash_bal),cfd:qs(o.cash_fd),dwc:wc.map((v,i)=>v-(i?wc[i-1]:wc0)),dinv:inv.map((v,i)=>v-(i?inv[i-1]:o.open.v)),dar:ar.map((v,i)=>v-(i?ar[i-1]:o.open.ar)),dpre:pre.map((v,i)=>v-(i?pre[i-1]:o.open.pre))};
}
const sum4=a=>a.reduce((x,y)=>x+y,0);
const COVK=[4,5,6,7];
function covSens(bs){const f=S.cu==="usd"?1:1/FX;return COVK.map(k=>SC.map(s=>{const o=lagg(bs,s[0]).open;const w0=o.v+o.ar+o.pre;let inv=0,ar=0,pr=0;for(const b of bs){const x=(D.CS[k][String(s[0])]||{})[b];if(!x)continue;inv+=x[0]*f;ar+=x[1]*f;pr+=x[2]*f;}return{inv,dwc:inv+ar+pr-w0};}));}
function vWc(){
  const b=biz(),bs=b[2];const all=SC.map(s=>wcRows(lagg(bs,s[0])));const i0=SC.findIndex(s=>s[0]===S.n);const r=all[i0];const nm="FY27 "+snm(S.n);
  const static_=SC.map(s=>pl(agg27b(bs,s[0]).t));
  let h=`<h2>Working capital</h2><p class="per">${esc(b[1])}, ${sym()}k, ${esc(nm)}, stock from NetSuite at 31-Dec, new POs from Q2 at 4 months cover</p>`;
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
  h+=row("Inventory",r.inv,fk,null,o.v)+row("Receivables",r.ar,fk,null,o.ar)+row("Supplier prepayments",r.pre,fk,null,o.pre)+row("Net working capital",r.wc,fk,null,r.wc0,"T")+`<tr class="sp"><td colspan="7"></td></tr>`+row("Change in inventory",r.dinv,fk,sum4(r.dinv),null,"s")+row("Change in receivables",r.dar,fk,sum4(r.dar),null,"s")+row("Change in supplier prepayments",r.dpre,fk,sum4(r.dpre),null,"s")+row("Change in working capital",r.dwc,fk,sum4(r.dwc),null,"t");
  h+=`<tr class="sp"><td colspan="7"></td></tr>`+row("Open POs, payment",r.cpo.map(x=>-x),fk,-sum4(r.cpo),null,"s")+row("New POs, deposit 30%",r.cdep.map(x=>-x),fk,-sum4(r.cdep),null,"s")+row("New POs, balance 70%",r.cbal.map(x=>-x),fk,-sum4(r.cbal),null,"s")+row("Freight & duty",r.cfd.map(x=>-x),fk,-sum4(r.cfd),null,"s")+row("Purchases cash out",r.cash.map(x=>-x),fk,-sum4(r.cash),null,"t");
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>Change in working capital by quarter, increase / (decrease)</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${QN.map(c=>`<th>${c}</th>`).join("")}<th>FY27</th></tr></thead><tbody>`;
  all.forEach((x,i)=>{h+=`<tr class="${i===i0?"b":""}"><td>${SC[i][1]}</td>${x.dwc.map(v=>`<td>${fk(v)}</td>`).join("")}<td>${fk(sum4(x.dwc))}</td></tr>`;});
  h+=`</tbody></table></div></div>`;
  {const CS=covSens(bs);h+=`<div class="blk"><h3>New PO cover sensitivity, FY27</h3><div class="tw"><table><thead><tr class="grp"><th></th>${SC.map(s=>`<th colspan="2">${s[1]}</th>`).join("")}</tr><tr><th>Months of cover, ${sym()}k</th>${SC.map(()=>`<th>Inventory 31-Dec-27</th><th>Change in WC</th>`).join("")}</tr></thead><tbody>`;
   CS.forEach((r,j)=>{h+=`<tr class="${COVK[j]===4?"b":""}"><td>${COVK[j]} months${COVK[j]===4?" (model)":""}</td>${r.map(x=>`<td>${fk(x.inv)}</td><td>${fk(x.dwc)}</td>`).join("")}</tr>`;});
   h+=`</tbody></table></div></div>`;}
  h+=`<div class="blk"><h3>Scenarios vs Budget</h3><div class="tw"><table><thead><tr class="grp"><th></th><th colspan="2">Stock-constrained FY27</th><th colspan="2">Kept SKUs only</th><th colspan="3">Working capital</th><th></th></tr><tr><th>${sym()}k</th><th>Net revenue</th><th>PC3</th><th>PC3</th><th>Served</th><th>31-Dec</th><th>Q4</th><th>Release vs Budget</th><th>Cash vs Budget</th></tr></thead><tbody>`;
  all.forEach((x,i)=>{const p3=sum4(x.pc3),pb=sum4(all[0].pc3);const rel=all[0].wc[3]-x.wc[3];
    h+=`<tr class="${i===i0?"b":""}"><td>${SC[i][1]}</td><td>${fk(sum4(x.nr))}</td><td>${fk(p3)}</td><td>${fk(static_[i].pc3)}</td><td>${fp(sum4(x.dem)?sum4(x.sal)/sum4(x.dem):0)}</td><td>${fk(x.wc0)}</td><td>${fk(x.wc[3])}</td><td>${fk(rel)}</td><td>${fk(p3-pb+rel)}</td></tr>`;});
  h+=`</tbody></table></div></div>`;
  $("main").innerHTML=h;
  const ps=SC.map((s,i)=>({c:[C.g,C.g2,C.sage,C.mint][i],v:[lagg(bs,s[0]).open.v,...all[i].inv]}));
  draws=[()=>bars("c1",["31-Dec",...QN],ps,{lab:false}),()=>bars("c2",QN,all.map((x,i)=>({c:[C.g,C.g2,C.sage,C.mint][i],v:x.dem.map((d,j)=>d?x.sal[j]/d:0)})),{f:v=>Math.round(v*100)+"%",lab:true,h:240})];
}
function f28(bs,n){const f=S.cu==="usd"?1:1/FX;const K=String(n);const t=z();const o={inv:[],ar:[],pre:[],sal:[],dem:[],cash:[]};
  for(const k of ["inv","ar","pre","sal","dem","cash"])o[k]=Array(24).fill(0);
  for(const b of bs){const x=D.L28[K][b];if(!x)continue;x.p28.forEach(c=>add(t,c,f));
    for(let m=0;m<24;m++){o.inv[m]+=x.inv[m]*f;o.ar[m]+=x.ar[m]*f;o.pre[m]+=x.pre[m]*f;o.sal[m]+=x.sal[m];o.dem[m]+=x.dem[m];o.cash[m]+=(x.cash_po[m]+x.cash_dep[m]+x.cash_bal[m]+x.cash_fd[m])*f;}}
  const wc=o.inv.map((v,i)=>v+o.ar[i]+o.pre[i]);const qe8=a=>[a[14],a[17],a[20],a[23]];const qs8=a=>[0,1,2,3].map(i=>a[12+i*3]+a[13+i*3]+a[14+i*3]);
  const w=qe8(wc);const dwc=w.map((v,i)=>v-(i?w[i-1]:wc[11]));
  return{t,p:pl(t),inv:qe8(o.inv),wc:w,wc0:wc[11],dwc,cash:qs8(o.cash),sal:qs8(o.sal),dem:qs8(o.dem)};}

// Entities (Joanna 15-dec): P&L and cash flow by cashflow legal entity vs the Downside. ONC = Baby Uma + Trunki, KGP = Buzz, BOB = Boba.
const ENT=[["ONC","ONC (Baby Uma + Trunki)",["BUG","TRU"]],["KGP","KGP (Buzz)",["BUZ"]],["BOB","BOB (Boba)",["BOB"]]];
function entData(n,cu){const f=(cu||S.cu)==="usd"?1:1/FX;const K=String(n);
  const P=ENT.map(e=>pl(agg27(RB(e[2]),n,cu).t));const tot=pl(agg27(RB(["BOB","BUG","TRU","BUZ"]),n,cu).t);const E=S.rg?null:ebitda(tot,cu);
  const M=ENT.map(e=>{const x=D.ENT.m[S.rg||""][K][e[0]];const o={};for(const k in x)if(k!=="mo")o[k]=x[k]*f;return o;});
  const N=S.rg?null:ENT.map(e=>{const x=D.ENT.dn[e[0]]||{};const o={};for(const k in x)if(k!=="mo")o[k]=x[k]*f;return o;});
  const TT=ENT.map(e=>{const t=z();const a=((D.ENT.tut[S.rg||""]||{})[e[0]])||[];a.forEach(v=>add(t,v,f));return pl(t);});
  return{P,tot,E,M,N,TT,f};}
const ENTCF=[["Receipts",m=>m.rec,d=>d.cobros||0],["Marketing, fulfilment and commissions",m=>m.mkt,d=>d.mkt||0],["Purchases (POs, freight and duty)",m=>m.po,d=>d.pos||0]];
const ENTDN=[["Logistics and 3PL","log"],["Opex paid in the entity","opex"],["Flexport financing (net)","fxpc"],["VAT","tax"],["Interest","int"],["Intercompany transfers","ic"],["Exceptionals","one"]];

const ENTBR=[["Trading cash, model (Top 20, incl. Tutti Bambini PC3)","model","t"],["Week of 28-Dec-26 counts in 2026 in the cashflow","wk53","s"],["Downside still has the previous weekly file (before the 16-Dec PO and prepayment changes)","old","s"],["DTC & B2B fulfilment sits in logistics in the Downside","ful","s"],["Tutti Bambini receipts less model Tutti PC3","tut","s"],["Tutti Bambini PPC and other marketing","mkt","s"],["Tutti Bambini stock purchases","po","s"],["Other","oth","s"],["Trading cash, Downside","dn","T"]];
function entBr(f){const B=D.ENT.br||{};return ENTBR.map(([l,k,cl])=>{const a=ENT.map(e=>((B[e[0]]||{})[k]||0)*f);return[l,[...a,a.reduce((s,v)=>s+v,0)],cl];});}
function entMonth(n,cu,ee){const f=(cu||S.cu)==="usd"?1:1/FX;const K=String(n);const es=ee==="ALL"?ENT.map(e=>e[0]):[ee];
  const z12=()=>MN.map(()=>0);const A={p:MN.map(()=>z()),pc3:z12(),dinv:z12(),dar:z12(),dpre:z12(),rec:z12(),mkt:z12(),po:z12()};
  for(const e of es){const mo=D.ENT.m[S.rg||""][K][e].mo;mo.p.forEach((v,m)=>add(A.p[m],v,f));for(const k of ["pc3","dinv","dar","dpre","rec","mkt","po"])mo[k].forEach((v,m)=>A[k][m]+=v*f);}
  A.tut=MN.map(()=>z());for(const e of es){const a=((D.ENT.tut[S.rg||""]||{})[e])||[];a.forEach((v,m)=>add(A.tut[m],v,f));}
  A.cash=MN.map((_,m)=>A.rec[m]+A.mkt[m]+A.po[m]);A.val=MN.map((_,m)=>A.cash[m]-A.pc3[m]-A.dinv[m]-A.dar[m]-A.dpre[m]);
  let DN=null;if(!S.rg){DN={};for(const e of es){const mo=(D.ENT.dn[e]||{}).mo||{};for(const k in mo){DN[k]=DN[k]||z12();mo[k].forEach((v,m)=>DN[k][m]+=v*f);}}
    const g=k=>DN[k]||z12();DN.trade=MN.map((_,m)=>g("cobros")[m]+g("mkt")[m]+g("pos")[m]);DN.net=MN.map((_,m)=>Object.keys(DN).filter(k=>!["trade","net"].includes(k)).reduce((s,k)=>s+DN[k][m],0));}
  return{A,DN};}
function vEnM(){const nm="FY27 "+snm(S.n);const {A,DN}=entMonth(S.n,S.cu,S.ee);const P=A.p.map(v=>pl(v));const PT=pl(A.p.reduce((t,v)=>add(t,v),z()));
  const sm=a=>a.reduce((s,v)=>s+v,0);const r=(l,a,cl,tot)=>`<tr class="${cl||""}"><td>${l}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td>${fk(tot===undefined?sm(a):tot)}</td></tr>`;
  let h=`<div class="tw"><table><thead><tr><th>${sym()}k</th>${MN.map(m=>`<th>${m}</th>`).join("")}<th>FY27</th></tr></thead><tbody>`;
  for(const [k,l,cl] of ROWS){h+=`<tr class="${cl}"><td>${l}</td>${P.map(p=>{const v=val(p,k);return`<td>${k.endsWith("%")?fp(v):fk(v)}</td>`;}).join("")}<td>${k.endsWith("%")?fp(val(PT,k)):fk(val(PT,k))}</td></tr>`;}
  h+=`<tr class="sp"><td colspan="14"></td></tr>`;
  {const tn=A.tut.map(v=>v[1]),tp=A.tut.map(v=>pl(v).pc3);h+=`<tr class="sp"><td colspan="14"></td></tr>`+r("Tutti Bambini in the entity, net revenue",tn,"s")+r("Tutti Bambini in the entity, PC3",tp,"s")+r("PC3 incl. Tutti Bambini",MN.map((_,m)=>P[m].pc3+tp[m]),"t");
   if(DN){const lg=DN.log||MN.map(()=>0),op=DN.opex||MN.map(()=>0);h+=r("Logistics and 3PL paid in the entity (Downside)",lg,"s")+r("Opex paid in the entity (Downside)",op,"s")+r("EBITDA in the entity",MN.map((_,m)=>P[m].pc3+tp[m]+lg[m]+op[m]),"t");}
   h+=`<tr class="sp"><td colspan="14"></td></tr>`;
   A.cashT=MN.map((_,m)=>A.cash[m]+tp[m]);A.tp=tp;}
  h+=r("Stock released",A.dinv,"s")+r("Receivables released",A.dar,"s")+r("Supplier prepayments released",A.dpre,"s")+r("Timing and stock valuation",A.val,"s");
  h+=r("Receipts",A.rec)+r("Marketing, fulfilment and commissions",A.mkt)+r("Purchases (POs, freight and duty)",A.po)+r("Tutti Bambini in the entity (PC3, no working capital)",A.tp,"s")+r("Trading cash, model",A.cashT,"t");
  if(DN){h+=r("Trading cash, Downside",DN.trade,"t")+r("Difference",MN.map((_,m)=>DN.trade[m]-A.cashT[m]),"s");h+=`<tr class="sp"><td colspan="14"></td></tr>`;
    for(const [l,k] of ENTDN)h+=r(l,DN[k]||MN.map(()=>0),"s");h+=r("Net cash, Downside",DN.net,"T");}
  return h+`</tbody></table></div>`;}
function vEn(){const x=entData(S.n);const nm="FY27 "+snm(S.n);const sl=i=>"";
  let h=`<h2>Entities</h2><p class="per">ONC, KGP and BOB, ${S.rg?esc(RGN[S.rg]):"all regions"}, ${sym()}k, ${esc(nm)}${S.rg?"; Downside and opex only shown for all regions":"; Downside from the Heroes cash flow (week of 14-Dec-26, Nexxus off), 2027"}</p>`;
  h+=`<div class="seg" id="em" style="margin:6px 12px 14px 0"><button data-v="0" aria-pressed="${!S.em}">Annual</button><button data-v="1" aria-pressed="${!!S.em}">Monthly</button></div>`;
  if(S.em){h+=`<div class="seg" id="ee" style="margin:6px 0 14px">${[["ALL","Total"],...ENT.map(e=>[e[0],e[0]])].map(([v,l])=>`<button data-v="${v}" aria-pressed="${S.ee===v}">${l}</button>`).join("")}</div>`;
    h+=`<div class="blk"><h3>P&amp;L and cash flow by month, ${S.ee==="ALL"?"ONC + KGP + BOB":esc(ENT.find(e=>e[0]===S.ee)[1])}</h3>${vEnM()}</div>`;
    $("main").innerHTML=h;draws=[];enBind();return;}
  h+=`<div class="blk"><h3>P&amp;L by entity</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${ENT.map(e=>`<th>${esc(e[1])}</th>`).join("")}<th>Opex outside the entities</th><th>Amazon brands</th></tr></thead><tbody>`;
  for(const [k,l,cl] of ROWS){h+=`<tr class="${cl}"><td>${l}</td>${x.P.map(p=>{const v=val(p,k);return`<td>${k.endsWith("%")?fp(v):fk(v)}</td>`;}).join("")}<td>-</td><td>${k.endsWith("%")?fp(val(x.tot,k)):fk(val(x.tot,k))}</td></tr>`;}
  h+=`<tr class="sp"><td colspan="6"></td></tr>`;
  {const S3=a=>a.reduce((s,v)=>s+v,0);const rw=(l,a,o,cl)=>`<tr class="${cl||""}"><td>${l}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td>${o===null?"-":fk(o)}</td><td>${fk(S3(a)+(o||0))}</td></tr>`;
   const tn=x.TT.map(p=>p.nr),tp=x.TT.map(p=>p.pc3),pc=x.P.map((p,i)=>p.pc3+tp[i]);
   h+=`<tr class="sp"><td colspan="6"></td></tr>`+rw("Tutti Bambini in the entity, net revenue",tn,null,"s")+rw("Tutti Bambini in the entity, PC3",tp,null,"s")+rw("PC3 incl. Tutti Bambini",pc,null,"t");
   let ent=pc;
   if(x.N){const lg=x.N.map(d=>d.log||0),op=x.N.map(d=>d.opex||0);ent=pc.map((v,i)=>v+lg[i]+op[i]);h+=rw("Logistics and 3PL paid in the entity (Downside)",lg,null,"s")+rw("Opex paid in the entity (Downside)",op,null,"s")+rw("EBITDA in the entity",ent,null,"t");}
   if(x.E){OX().ln.forEach(([l],j)=>{h+=`<tr class="s"><td>${l}</td><td>-</td><td>-</td><td>-</td><td>${fk(x.E.ln[j][1])}</td><td>${fk(x.E.ln[j][1])}</td></tr>`;});
     h+=`<tr class="t"><td>Total opex (Beau)</td><td>-</td><td>-</td><td>-</td><td>${fk(x.E.op)}</td><td>${fk(x.E.op)}</td></tr>`;
     h+=rw("EBITDA",ent,x.E.op,"T");
     h+=`<tr class="p"><td>Memo: EBITDA of this case in the cash flow (Downside)</td>${ENT.map(e=>`<td>${fk(((D.ENT.eb||{})[e[0]]||{}).ebc*x.f)}</td>`).join("")}<td>-</td><td>${fk(ENT.reduce((s,e)=>s+(((D.ENT.eb||{})[e[0]]||{}).ebc||0),0)*x.f)}</td></tr>`;}}
  h+=`</tbody></table></div></div>`;
  const T=a=>a.reduce((s,v)=>s+v,0);
  const cell=(v,c="")=>`<td class="${c}">${v===null?"-":fk(v)}</td>`;
  if(!x.N){const T2=a=>a.reduce((s,v)=>s+v,0);h+=`<div class="blk"><h3>Cash flow by entity</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${ENT.map(e=>`<th>${e[0]}</th>`).join("")}<th>Total</th></tr></thead><tbody>`;
    for(const [l,fm,cl] of [["PC3",m=>m.pc3,"s"],["Stock released",m=>m.dinv,"s"],["Receivables released",m=>m.dar,"s"],["Supplier prepayments released",m=>m.dpre,"s"],["Stock sold at NetSuite cost below budget COGS",m=>m.val,"s"],["Receipts",m=>m.rec,""],["Marketing, fulfilment and commissions",m=>m.mkt,""],["Purchases (POs, freight and duty)",m=>m.po,""],["Tutti Bambini in the entity (PC3, no working capital)",(m,i)=>x.TT[i].pc3,"s"],["Trading cash",(m,i)=>m.cash+x.TT[i].pc3,"T"]]){const a=x.M.map(fm);h+=`<tr class="${cl}"><td>${l}</td>${[...a,T2(a)].map(v=>`<td>${fk(v)}</td>`).join("")}</tr>`;}
    h+=`</tbody></table></div></div>`;$("main").innerHTML=h;draws=[];enBind();return;}
  h+=`<div class="blk"><h3>Cash flow by entity vs Downside</h3><div class="tw"><table><thead><tr class="grp"><th></th>${ENT.map(e=>`<th colspan="3">${e[0]}</th>`).join("")}<th colspan="3">Total</th></tr><tr><th>${sym()}k</th>${[...ENT,0].map(()=>`<th>Model</th><th>Downside</th><th>Diff</th>`).join("")}</tr></thead><tbody>`;
  const tri=(fm,fd,cl,dash)=>{const a=x.M.map(fm),b=x.N.map(fd);const A=[...a,T(a)],B=[...b,T(b)];return`<tr class="${cl||""}"><td>${"{L}"}</td>${A.map((v,i)=>cell(dash?null:v,"")+cell(B[i])+cell(dash?B[i]:B[i]-v,"sel")).join("")}</tr>`;};
  const rows=[["PC3",m=>m.pc3],["Stock released",m=>m.dinv],["Receivables released",m=>m.dar],["Supplier prepayments released",m=>m.dpre],["Stock sold at NetSuite cost below budget COGS",m=>m.val]];
  for(const [l,fm] of rows){const a=x.M.map(fm);h+=`<tr class="s"><td>${l}</td>${[...a,T(a)].map(v=>cell(v)+cell(null)+cell(null,"sel")).join("")}</tr>`;}
  h+=`<tr class="sp"><td colspan="13"></td></tr>`;
  for(const [l,fm,fd] of ENTCF)h+=tri(fm,fd).replace("{L}",l);
  {const tp=x.TT.map(p=>p.pc3);const a=[...tp,T(tp)];h+=`<tr class="s"><td>Tutti Bambini in the entity (PC3, no working capital)</td>${a.map(v=>cell(v)+cell(null)+cell(null,"sel")).join("")}</tr>`;
   x.M.forEach((m,i)=>m.cashT=m.cash+tp[i]);}
  h+=tri(m=>m.cashT,d=>(d.cobros||0)+(d.mkt||0)+(d.pos||0),"t").replace("{L}","Trading cash");
  h+=`<tr class="sp"><td colspan="13"></td></tr>`;
  for(const [l,k] of ENTDN)h+=tri(m=>0,d=>d[k]||0,"s",true).replace("{L}",l);
  h+=tri(m=>m.cashT,d=>Object.entries(d).reduce((s,[k,v])=>k==="mo"?s:s+v,0),"T").replace("{L}","Net cash 2027");
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>Bridge: model to Downside trading cash, Top 20</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${ENT.map(e=>`<th>${e[0]}</th>`).join("")}<th>Total</th></tr></thead><tbody>${entBr(x.f).map(([l,a,cl])=>`<tr class="${cl}"><td>${l}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  $("main").innerHTML=h;draws=[];enBind();}
function enBind(){const a=$("em"),b=$("ee");if(a)a.addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.em=+v.dataset.v;render();});if(b)b.addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.ee=v.dataset.v;render();});}
function vF8(){
  const b=biz(),bs=b[2];const all=b[0]==="ALL"&&OK();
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
function vSl(){
  const b=biz(),bs=b[2];const q=S.q.trim().toLowerCase();const nm=snm(S.n);const n=String(S.n);const f=S.cu==="usd"?1:1/FX;
  let h=`<h2>Stock ledger</h2><p class="per">${esc(b[1])}, units, ${esc("FY27 "+nm)}, opening = NetSuite on hand 15-Dec less Dec sales, open POs in Q1, new POs only for kept SKUs from Q2</p>`;
  h+=`<div style="margin:0 0 14px"><input class="srch" id="q" type="search" placeholder="Search SKU or description" value="${esc(S.q)}"></div>`;
  h+=`<div class="tw"><table><thead><tr class="grp"><th colspan="4"></th>${QN.map(x=>`<th colspan="3">${x}</th>`).join("")}<th colspan="3">FY27</th></tr><tr><th>#</th><th style="text-align:left">SKU</th><th style="text-align:left">Description</th><th>31-Dec</th>${QN.map(()=>"<th>In</th><th>Sold</th><th>Close</th>").join("")}<th>Lost</th><th>Served</th><th>${sym()}k stock 31-Dec</th></tr></thead><tbody>`;
  for(const x of bs){
    const list=D.skus.filter(s=>s.b===x&&live(s)).sort((a,c)=>a.r-c.r);let body="",T={o:0,rec:[0,0,0,0],sal:[0,0,0,0],clo:[0,0,0,0],lost:0,dem:0,v:0},shown=0;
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

/* ---- Inventory (Joanna 16-dec): physical stock at 30-Nov-26 by business segment, aging, location, in transit, deposits ---- */
const IV=D.INV;const AGE=["0-3 months","3-6 months","6-12 months","12-24 months","Over 24 months"];
const ivItems=()=>S.rg?IV.items.filter(x=>x.R&&x.R[S.rg]).map(x=>({...x,...x.R[S.rg]})):IV.items;
const IVI=Object.fromEntries(IV.items.map(x=>[x.id,x]));const lrg=r=>r==="UK & EU"?"E":"U";
function ivLocRows(segs,N){const f=ivF();return IV.locs.filter(l=>segs.includes(l[0])&&(!S.rg||lrg(l[3])===S.rg)).map(([s,ln,g,rg,it,q,v])=>{const x=IVI[it];const sh=x&&x.v?v/x.v:0;const rk=x?(x.d>0?x.v-x.cv:x.v):0;
  return{s,ln,g,rg:RGN[lrg(rg)],it,q,v:v*f,old:x?(x.a[3]+x.a[4])*sh*f:0,o24:x?x.a[4]*sh*f:0,risk:rk*sh*f,out:N&&x&&!(x.r>0&&x.r<=N)?v*f:0,d:x?x.d:0,mc:x&&x.d>0?x.q/(x.d/12):null};});}
function ivWh(segs,N){const m={};for(const r of ivLocRows(segs,N)){const k=r.s+"|"+r.ln;const o=m[k]||(m[k]={s:r.s,ln:r.ln,rg:r.rg,g:r.g,v:0,old:0,o24:0,risk:0,out:0,n:0});o.v+=r.v;o.old+=r.old;o.o24+=r.o24;o.risk+=r.risk;o.out+=r.out;if(r.risk>0.5)o.n++;}
  return Object.values(m).sort((a,b)=>a.rg===b.rg?b.risk-a.risk:(a.rg<b.rg?-1:1));}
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
    const L=IV.locs.filter(l=>l[4]===x.id&&(!S.rg||lrg(l[3])===S.rg)).sort((a,b)=>b[6]-a[6]);const X=IVI[x.id];const rk=X.d>0?X.v-X.cv:X.v;const rr=r=>X.v?rk*(((X.R||{})[r]||{}).v||0)/X.v*f:0;
    return{...x,risk:ex*f,vv:x.v*f,old:(x.a[3]+x.a[4])*f,mc:x.d>0?x.q/(x.d/12):null,loc:IV.gr[gi],wh:L.length?L[0][1]+(L.length>1?` (+${L.length-1})`:""):"-",rE:rr("E"),rU:rr("U"),out:N&&!(x.r>0&&x.r<=N)};}).filter(x=>x.risk>0.5).sort((a,b)=>b.risk-a.risk);}
const IA=[["All",0],["Over 3 months",1],["Over 6 months",2],["Over 12 months",3],["Over 24 months",4]];
function vIv(){
  const segs=ivSeg();const N=S.n;const o=ivAgg(segs,N);const cols=ivCols(segs);const K=cols[cols.length-1][0];const T=o[K];const bz=BZ.find(b=>b[0]===S.bz);
  let h=`<h2>Inventory</h2><p class="per">${esc(bz[1])}, ${sym()}k, physical stock at ${IV.asof} by business segment, ${S.rg?esc(RGN[S.rg])+" by stock location (China in US & Other; in transit, deposits and provision split by each segment's stock)":"all regions"}, NetSuite</p>`;
  h+=`<div id="iabar" style="position:sticky;top:0;z-index:4;background:var(--bg);display:flex;align-items:center;gap:10px;margin:0 -40px 12px;padding:8px 40px;border-bottom:1px solid var(--rule)"><span style="font-size:12px;color:#6F7469">Age</span><div class="seg" id="ia" style="margin:0">${IA.map(a=>`<button data-v="${a[1]}" aria-pressed="${S.ia===a[1]}">${a[0]}</button>`).join("")}</div></div>`;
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
  const LG={};{const f=ivF();for(const c of cols){const sg=c[0]==="T"?segs:[c[0]];const o_={g:IV.gr.map(()=>0),rg:IV.rgn.map(()=>0),v:0,all:0};
    for(const x of ivItems().filter(x=>sg.includes(x.s))){const sh=x.v?x.a.slice(S.ia).reduce((a,b)=>a+b,0)/x.v:0;o_.v+=x.v*sh*f;o_.all+=x.v*f;x.g.forEach((v,i)=>o_.g[i]+=v*sh*f);x.rg.forEach((v,i)=>o_.rg[i]+=v*sh*f);}LG[c[0]]=o_;}}
  const rowL=(l,fn,cl,fmt)=>`<tr class="${cl||""}"><td>${l}</td>${cols.map(c=>`<td>${(fmt||fk)(fn(LG[c[0]]))}</td>`).join("")}</tr>`;
  h+=`</tbody></table></div></div><div class="blk"><h3>Location by segment${S.ia?", stock "+esc(IA[S.ia][0].toLowerCase()):""}</h3><div class="tw"><table>${th}<tbody>`;
  IV.gr.forEach((g,i)=>{h+=rowL(g,x=>x.g[i],g==="Blocked stock"?"s":"");});h+=rowL(S.ia?"Total "+IA[S.ia][0].toLowerCase():"Physical stock",x=>x.v,"T");
  if(S.ia)h+=rowL("% of physical stock",x=>x.all?x.v/x.all:0,"p",fp);
  h+=`<tr class="sp"><td colspan="${cols.length+1}"></td></tr>`;IV.rgn.forEach((g,i)=>{h+=rowL(g,x=>x.rg[i],"s");});
  h+=`</tbody></table></div></div></div>`;
  {const f=ivF();const AL=IA[S.ia][0];const sgs=S.ivs&&segs.includes(S.ivs)?[S.ivs]:segs;
   const its=ivItems().filter(x=>sgs.includes(x.s)).map(x=>{const sel=x.a.slice(S.ia).reduce((p,q)=>p+q,0)*f;const risk=(x.d>0?x.v-x.cv:x.v)*f;return{...x,vv:x.v*f,sel,o12:(x.a[3]+x.a[4])*f,o24:x.a[4]*f,risk,mc:x.d>0?x.q/(x.d/12):null};});
   const G={};for(const x of its){const k=x.s+"|"+(x.vr||"Not in FY27 budget");const g=G[k]||(G[k]={k,s:x.s,vr:x.vr||"Not in FY27 budget",q:0,vv:0,sel:0,o12:0,o24:0,risk:0,it:[]});g.q+=x.q;g.vv+=x.vv;g.sel+=x.sel;g.o12+=x.o12;g.o24+=x.o24;g.risk+=x.risk;g.it.push(x);}
   const locOf=A=>{const m={};for(const x of A){const sh=x.vv?x.sel/x.vv:0;for(const l of IV.locs){if(l[4]!==x.id||(S.rg&&lrg(l[3])!==S.rg))continue;m[l[1]]=(m[l[1]]||0)+l[6]*f*sh;}}const L=Object.entries(m).filter(e=>e[1]>0.5).sort((p,q)=>q[1]-p[1]);const t=L.reduce((p,e)=>p+e[1],0);
     return L.length?esc(L[0][1]>=0?L[0][0]:"")+` <span style="color:#888">${fp(t?L[0][1]/t:0)}${L.length>1?`, +${L.length-1}`:""}</span>`:"-";};
   const GL=Object.values(G).filter(g=>g.sel>0.5).sort((p,q)=>q.sel-p.sel);const tot=GL.reduce((t,g)=>{for(const k of ["q","vv","sel","o12","o24","risk"])t[k]+=g[k];return t;},{q:0,vv:0,sel:0,o12:0,o24:0,risk:0});
   const td=o=>`<td>${fn(o.q)}</td><td>${fk(o.vv)}</td>${S.ia?`<td>${fk(o.sel)}</td><td>${fp(o.vv?o.sel/o.vv:0)}</td>`:""}<td>${fk(o.o12)}</td><td>${fk(o.o24)}</td><td>${fk(o.risk)}</td>`;
   h+=`<div class="blk"><h3>Stock by variation${S.ia?", "+esc(AL.toLowerCase()):""}</h3>`;
   if(segs.length>1)h+=`<div class="seg" id="ivs" style="margin:2px 0 10px"><button data-v="" aria-pressed="${!S.ivs||!segs.includes(S.ivs)}">All segments</button>${segs.map(x=>`<button data-v="${x}" aria-pressed="${S.ivs===x}">${esc(BN[x])}</button>`).join("")}</div>`;
   h+=`<div class="tw"><table id="ivv"><thead><tr><th style="text-align:left">Variation / SKU</th><th>Segment</th><th>SKUs</th><th>Units</th><th>Physical stock</th>${S.ia?`<th>${esc(AL)}</th><th>%</th>`:""}<th>Older than 12 months</th><th>Over 24 months</th><th>Stock at risk</th><th style="text-align:left">Main location${S.ia?" ("+esc(AL.toLowerCase())+")":""}</th><th>Last receipt</th></tr></thead><tbody>`;
   GL.forEach((g,gi)=>{h+=`<tr class="vrow" data-g="${gi}" style="cursor:pointer"><td style="text-align:left"><span class="tg">&#9656;</span> ${esc(g.vr)}</td><td>${esc(BN[g.s])}</td><td>${g.it.length}</td>${td(g)}<td style="text-align:left">${locOf(g.it)}</td><td>${esc(g.it.map(x=>x.lr||"").sort().slice(-1)[0]||"")}</td></tr>`;
     for(const x of g.it.sort((p,q)=>q.sel-p.sel)){if(x.sel<0.5&&S.ia)continue;const L=IV.locs.filter(l=>l[4]===x.id&&(!S.rg||lrg(l[3])===S.rg)).sort((p,q)=>q[6]-p[6]);
       h+=`<tr class="s sk g${gi}" style="display:none"><td style="text-align:left;padding-left:22px">${esc(x.id)} <span style="color:#888">${esc(x.n.slice(0,38))}</span></td><td></td><td></td>${td(x)}<td style="text-align:left">${locOf([x])}</td><td>${esc(x.lr)}</td></tr>`;}});
   h+=`<tr class="T"><td style="text-align:left">Total (${GL.length} variations)</td><td></td><td>${GL.reduce((p,g)=>p+g.it.length,0)}</td>${td(tot)}<td></td><td></td></tr></tbody></table></div></div>`;}
  if(!S.rg){const EN={ONC:"Onco (ONC)",KGP:"KG Physio (KGP)",BOB:"Boba Inc (BOB)",TFL:"Tutti Frutti Direct (TFL)",HUS:"Heroes US (HUS)",HAP:"Heroes Australia (HAP)"};const f=ivF();const T=[0,0,0,0,0,0,0];
   h+=`<div class="blk"><h3>Reconciliation to the general ledger by legal entity</h3><div class="tw"><table><thead><tr><th>${sym()}k</th><th>Stock ledger</th><th>Amazon brands</th><th>Other segments</th><th>Provision journals</th><th>Stock ledger net of provision</th><th>120201 Inventory</th><th>Difference</th></tr></thead><tbody>`;
   for(const r of IV.rec){r.slice(1).forEach((v,i)=>T[i]+=v);h+=`<tr><td>${esc(EN[r[0]])}</td>${r.slice(1).map(v=>`<td>${fk(v*f)}</td>`).join("")}</tr>`;}
   h+=`<tr class="T"><td>Total</td>${T.map(v=>`<td>${fk(v*f)}</td>`).join("")}</tr></tbody></table></div></div>`;}
  $("main").innerHTML=h;{const ib=$("iabar"),nb=document.querySelector("nav.bar");if(ib&&nb){const st=getComputedStyle(nb).position==="sticky";ib.style.top=(st?nb.offsetHeight:0)+"px";}}{const b=$("ia");if(b)b.addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.ia=+v.dataset.v;render();});const c=$("ivs");if(c)c.addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.ivs=v.dataset.v;render();});const t=$("ivv");if(t)t.addEventListener("click",e=>{const r=e.target.closest("tr.vrow");if(!r)return;const on=r.dataset.o!=="1";r.dataset.o=on?"1":"0";r.querySelector(".tg").innerHTML=on?"&#9662;":"&#9656;";t.querySelectorAll("tr.g"+r.dataset.g).forEach(x=>x.style.display=on?"":"none");});}
  draws=[()=>bars("c1",AGE.map(a=>a.replace(" months","m").replace("Over 24m","24m+")),[{c:C.g,v:T.a}],{h:250}),()=>bars("c2",IV.gr.map(g=>g.replace(", China","")),[{c:C.gold,v:T.g}],{h:250})];
}

function render(){
  document.querySelectorAll("#vw button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===S.v));
  document.querySelectorAll("#sn button").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.v===S.n));
  document.querySelectorAll("#cu button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===S.cu));
  $("sub").textContent=`FY27 Budget vs FY26 Actuals, ${S.cu.toUpperCase()}`;
  ({sc:vSc,yy:vYy,ch:vCh,pr:vPr,wc:vWc,sl:vSl,f8:vF8,en:vEn,iv:vIv})[S.v]();draws.forEach(f=>f());
}
$("bz").innerHTML=BZ.map(b=>`<option value="${b[0]}">${esc(b[1])}</option>`).join("");
$("bz").addEventListener("change",e=>{S.bz=e.target.value;render();});
$("vw").addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.v=v.dataset.v;try{history.replaceState(null,"","#"+S.v);}catch(x){}render();});
$("rg").addEventListener("change",e=>{S.rg=e.target.value;render();});
$("sn").addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.n=+v.dataset.v;render();});
$("cu").addEventListener("click",e=>{const v=e.target.closest("button");if(!v)return;S.cu=v.dataset.v;render();});
window.addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(["sc","yy","ch","pr","wc","sl","f8","en","iv"].includes(h)&&h!==S.v){S.v=h;render();}});
let rt;const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>draws.forEach(f=>f()),120);});ro.observe($("main"));
render();

/* Excel */
const CDN="https://cdnjs.cloudflare.com/ajax/libs/";let libP=null;
function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(()=>e.style.display="none",3500);}
function load(src){if(libP)return libP;libP=new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{libP=null;ko(new Error("load"));};document.head.appendChild(s);});return libP;}
let DL=null;
async function save(name,data){try{if(!DL)DL=await window.claude.use("downloads");if(!DL){toast("Download not available here");return;}await DL.save({filename:name,data});toast("Saved "+name);}catch(e){const c=e&&e.code;if(c==="declined")return;if(c==="rate_limited"){toast("Another download is waiting, try again in a moment");return;}toast("Download not available here");}}
async function excel(){
  const bx=$("bx");bx.disabled=true;bx.textContent="Preparing...";
  try{
    await load(CDN+"exceljs/4.4.0/exceljs.min.js");
    const wb=new ExcelJS.Workbook();wb.creator="Amazon Lite FY27 scenarios";wb.calcProperties.fullCalcOnLoad=true;
    const A=x=>"FF"+x.slice(1);const font={name:"Arial",size:10,color:{argb:A(C.ink)}};const cur=S.cu.toUpperCase();
    const NUM='#,##0,;(#,##0,);"-"',INT='#,##0;(#,##0);"-"',PCT='0.0%;(0.0%);"-"';
    const sheet=(n,tab)=>wb.addWorksheet(n,{views:[{showGridLines:false}],properties:{tabColor:{argb:A(tab)}}});
    const title=(ws,t,sub)=>{ws.getCell("A1").value=t;ws.getCell("A1").font={name:"Georgia",size:16,color:{argb:A(C.ink)}};ws.getCell("A2").value=sub;ws.getCell("A2").font={...font,color:{argb:A(C.mut)}};};
    const hdr=(ws,r,vals)=>{const row=ws.getRow(r);vals.forEach((v,i)=>{const c=row.getCell(i+1);c.value=v;c.font={...font,bold:true,color:{argb:"FFFFFFFF"}};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:A(C.g2)}};c.alignment={horizontal:i?"right":"left"};});};
    const style=(row,cl,fmts)=>{row.eachCell((c,i)=>{c.font={...font,bold:cl==="t"||cl==="T"||cl==="b"};if(i>1&&fmts)c.numFmt=fmts[i-2]||fmts[0];if(cl==="T")c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFE9E2D6"}};if(cl==="p")c.font={...font,italic:true,color:{argb:A(C.g)}};});};
    const setv=(row,arr)=>arr.forEach((v,i)=>{row.getCell(i+1).value=v;});
    /* Explorer */
    const ex=sheet("Explorer",C.g);
    /* Scenarios */
    const ws=sheet("Scenarios",C.g);title(ws,"FY27 scenarios to PC3",`${cur} thousands. FY26 = actuals Jan-Nov (dashboard Jan-Oct, NetSuite Nov) + reforecast Dec (CIM 4+8); FY26 opex = EBITDA excl. group costs lines of the dashboard. Top N = SKUs ranked by FY27 net revenue within each brand; Top N P&L includes sell-through of existing stock of other SKUs (Stock ledger).`);
    let r=4;
    for(const b of BZ.map(x=>[x[0],x[1]+rl(),RB(x[2])])){
      const a26=agg26(b[2]);const sc=SC.map(s=>agg27(b[2],s[0]));const cols=[pl(a26.t),pl(aggBest(b[2]).t),pl(sc[0].t),...sc.slice(1).map(a=>pl(a.t)),pl(aggO(b[2]).t)];const r0=r;
      ws.getCell(r,1).value=b[1];ws.getCell(r,1).font={name:"Georgia",size:12};r++;
      hdr(ws,r,[cur+" k","FY26 Actuals","FY27 Budget best case","FY27 "+SC[0][1],...SC.slice(1).map(s=>"FY27 "+s[1]),"FY27 Original budget"]);r++;
      for(const [k,l,cl] of ROWS){const row=ws.getRow(r);setv(row,[l,...cols.map(p=>val(p,k))]);style(row,cl,[k.endsWith("%")?PCT:NUM]);r++;}
      if(b[0]==="ALL"&&OK()){const E=cols.map((p,i)=>i===cols.length-1||(i===0&&S.rg)?{ln:OX().ln.map(()=>[0,null]),op:null,g:null}:i===0?e26(a26,p):ebitda(p,S.cu));const W_=(l,vals,cl,fm)=>{const rw=ws.getRow(r);setv(rw,[l,...vals]);style(rw,cl,[fm||NUM]);r++;};
        OX().ln.forEach(([l],j)=>W_(l,E.map(e=>e.ln[j][1]),""));W_("Total opex",E.map(e=>e.op),"t");W_("EBITDA",E.map(e=>e.g),"T");W_("EBITDA %",E.map((e,i)=>e.g!==null&&cols[i].nr?e.g/cols[i].nr:null),"p",PCT);}
      let row=ws.getRow(r);setv(row,["Units",null,aggBest(b[2]).t[0],sc[0].t[0],...sc.slice(1).map(a=>a.t[0])]);style(row,"",[INT]);r++;for(let q=r0+2;q<r;q++){const c_=ws.getRow(q).getCell(3);c_.font={...(c_.font||{}),color:{argb:"FF2F5D8A"}};}
      row=ws.getRow(r);setv(row,["SKUs",null,null,...sc.map(a=>a.n)]);style(row,"",[INT]);r++;
      row=ws.getRow(r);setv(row,["PC3, kept SKUs only",null,null,...SC.map(s_=>pl(agg27b(b[2],s_[0]).t).pc3)]);style(row,"",[NUM]);r++;
      {const W=SC.map(s=>wcRows(lagg(b[2],s[0])).dwc);QN.forEach((q,j)=>{const rw=ws.getRow(r);setv(rw,["Change in working capital "+q,null,null,...W.map(d=>d[j])]);style(rw,"",[NUM]);r++;});
        const rw=ws.getRow(r);setv(rw,["Change in working capital FY27",null,null,...W.map(d=>sum4(d))]);style(rw,"t",[NUM]);r++;}
      {const SPx=SC.slice(1).map(s_=>splitN(b[2],s_[0]));const SP=SPx.map(x=>[pl(x.k),pl(x.t),pl(add(add(z(),x.k),x.t))]);r++;
        ws.getCell(r,1).value=b[1]+", top SKUs and tail with stock";ws.getCell(r,1).font={name:"Georgia",size:11};r++;
        hdr(ws,r,[cur+" k",...SC.slice(1).flatMap(s_=>[s_[1],s_[1]+" tail",s_[1]+" total"])]);r++;
        for(const [k,l,cl] of ROWS){const rw=ws.getRow(r);setv(rw,[l,...SP.flatMap(a=>a.map(p=>val(p,k)))]);style(rw,cl,[k.endsWith("%")?PCT:NUM]);r++;}
        for(const [k,l] of [["nr","Listing impact, net revenue"],["pc3","Listing impact, PC3"]]){const rw=ws.getRow(r);setv(rw,[l,...SPx.flatMap(x=>{const d=pl(x.k)[k]-pl(x.k0)[k];return[d,null,d];})]);style(rw,"",[NUM]);r++;}}
      r++;
    }
    ws.getCell(r,1).value="SKUs by brand";ws.getCell(r,1).font={name:"Georgia",size:12};r++;
    hdr(ws,r,["Brand","Total SKUs","Top 100","Top 50","Top 20"]);r++;
    for(const b of D.brands){const row=ws.getRow(r);setv(row,[b[2],...SC.map(s=>D.skus.filter(k=>k.b===RB([b[0]])[0]&&(!s[0]||k.r<=s[0])).length)]);style(row,"",[INT]);r++;}
    {const row=ws.getRow(r);setv(row,["Total",...SC.map(s=>D.skus.filter(k=>!k.b.includes("|")&&(!s[0]||k.r<=s[0])).length)]);style(row,"T",[INT]);r++;}
    ws.getColumn(1).width=32;for(let i=2;i<=10;i++)ws.getColumn(i).width=15;
    /* Channels */
    const wc=sheet("Channels",C.g2);title(wc,"Net revenue and PC3 by channel",`${cur} thousands`);r=4;
    for(const b of BZ.map(x=>[x[0],x[1]+rl(),RB(x[2])])){
      const a26=agg26(b[2]);const sc=SC.map(s=>agg27(b[2],s[0]));
      wc.getCell(r,1).value=b[1];wc.getCell(r,1).font={name:"Georgia",size:12};r++;
      hdr(wc,r,[cur+" k","FY26 NR",...SC.flatMap(s=>[s[1]+" NR",s[1]+" PC3"])]);r++;
      const oth=a26.t[1]-a26.ch.reduce((a,c)=>a+c,0);
      [0,1,2,3].forEach(i=>{const row=wc.getRow(r);setv(row,[CHN[i],i<3?a26.ch[i]:oth,...sc.flatMap(a=>{const p=pl(a.ch[i]);return[p.nr,p.pc3];})]);style(row,"",[NUM]);r++;});
      const row=wc.getRow(r);setv(row,["Total",a26.t[1],...sc.flatMap(a=>{const p=pl(a.t);return[p.nr,p.pc3];})]);style(row,"T",[NUM]);r+=2;
    }
    wc.getColumn(1).width=18;for(let i=2;i<=10;i++)wc.getColumn(i).width=13;
    /* Products */
    const wp=sheet("Products",C.sage);title(wp,"SKUs and scenario membership",`${cur}, full values. Rank = FY27 net revenue within brand.`);
    const PH=["Group","Brand","Rank","SKU","Description","Variation","Units","Net revenue","COGS","PC1","Commission","Fulfilment","FBA storage & other","PC2","Marketing","PC3","Top 20","Top 50","Top 100"];
    hdr(wp,4,PH);const GR={BOB:"BAG",BUG:"BAG",TRU:"BAG",BUZ:"AMZ Wellness (Buzz)"};const f=k27();r=5;
    for(const b of D.brands){for(const s of D.skus.filter(x=>x.b===RB([b[0]])[0]).sort((a,c)=>a.r-c.r)){const v=z();s.ch.forEach(c=>add(v,c,f));const p=pl(v);
      const row=wp.getRow(r);setv(row,[GR[s.b],BN[s.b],s.r,s.id,s.d,s.v,p.u,p.nr,p.cogs,p.pc1,p.comm,p.ful,p.fba,p.pc2,p.mkt,p.pc3,s.r<=20?"Y":"",s.r<=50?"Y":"",s.r<=100?"Y":""]);
      row.eachCell((c,i)=>{c.font=font;if(i>=7&&i<=16)c.numFmt=INT;});r++;}}
    const pLast=r-1;
    [12,14,8,22,40,22].forEach((w,i)=>wp.getColumn(i+1).width=w);for(let i=7;i<=19;i++)wp.getColumn(i).width=13;wp.views=[{state:"frozen",ySplit:4,showGridLines:false}];
    wp.autoFilter={from:{row:4,column:1},to:{row:pLast,column:19}};
    /* Not by SKU */
    const wn=sheet("Not by SKU",C.mint);title(wn,"Budget lines not allocated to a SKU (full budget only)",`${cur}, full values`);
    hdr(wn,4,["Group","Brand","","Item","","","Units","Net revenue","COGS","PC1","Commission","Fulfilment","FBA storage & other","PC2","Marketing","PC3"]);r=5;
    for(const b of D.brands){for(const it of D.nb[b[0]].items){const p=pl(add(z(),it[1],f));if(Math.abs(p.nr)<1&&Math.abs(p.pc3)<1)continue;const row=wn.getRow(r);setv(row,[GR[b[0]],BN[b[0]],null,it[0],null,null,p.u,p.nr,p.cogs,p.pc1,p.comm,p.ful,p.fba,p.pc2,p.mkt,p.pc3]);row.eachCell((c,i)=>{c.font=font;if(i>=7)c.numFmt=INT;});r++;}}
    const nLast=Math.max(5,r-1);
    const wq=sheet("Products with stock",C.sage);title(wq,"P&L by SKU with stock, Top N scenarios",`${cur}, full values. Kept SKUs plus sell-through of existing stock of other SKUs.`);
    hdr(wq,4,["Scenario","Group","Brand","Rank","SKU","Description","Units","Net revenue","COGS","PC1","Commission","Fulfilment","FBA storage & other","PC2","Marketing","PC3"]);r=5;
    for(const s_ of SC.slice(1)){for(const b of D.brands){for(const k of D.skus.filter(x=>x.b===RB([b[0]])[0]).sort((a,c)=>a.r-c.r)){const l=L.sku[k.id];if(!l||!l.p)continue;const v=z();l.p[String(s_[0])].forEach(c=>add(v,c,f));const p=pl(v);if(!p.u&&!p.nr)continue;
      const row=wq.getRow(r);setv(row,[s_[1],GR[k.b],BN[k.b],k.r,k.id,k.d,p.u,p.nr,p.cogs,p.pc1,p.comm,p.ful,p.fba,p.pc2,p.mkt,p.pc3]);row.eachCell((c,i)=>{c.font=font;if(i>=7)c.numFmt=INT;});r++;}}}
    const qLast=r-1;[12,12,12,8,22,40].forEach((w,i)=>wq.getColumn(i+1).width=w);for(let i=7;i<=16;i++)wq.getColumn(i).width=13;wq.views=[{state:"frozen",ySplit:4,showGridLines:false}];
    wq.autoFilter={from:{row:4,column:1},to:{row:qLast,column:16}};wn.getColumn(4).width=48;wn.getColumn(1).width=20;wn.getColumn(2).width=12;for(let i=7;i<=16;i++)wn.getColumn(i).width=13;
    /* FY26 monthly */
    {const wo=sheet("Org structure",C.mint);title(wo,"Org structure","Amazon brands, USD per year");let rr=4;setv(wo.getRow(rr),["Function","Role","Level","USD"]);wo.getRow(rr).font={...font,bold:true};rr++;
      for(const [fn_,rs] of ORG){for(const [n,v,l] of rs){setv(wo.getRow(rr),[fn_,n,l===3?"IC3":l===2?"IC2":"VA",v]);rr++;}const row=wo.getRow(rr);setv(row,["Total "+fn_,"","",rs.reduce((a,r)=>a+r[1],0)]);row.font={...font,bold:true};rr++;}
      rr++;setv(wo.getRow(rr++),["General Manager","","",GM]);setv(wo.getRow(rr),["Total org structure","","",ORGT+GM]);wo.getRow(rr).font={...font,bold:true};rr++;
      const sal=-OPX.ln.find(x=>x[0]==="Salaries")[1];setv(wo.getRow(rr++),["Salaries in opex","","",sal]);setv(wo.getRow(rr),["Difference","","",sal-ORGT-GM]);wo.getRow(rr).font={...font,bold:true};rr+=3;
      setv(wo.getRow(rr),["Org structure v2, EU & UK"]);wo.getRow(rr).font={...font,bold:true};rr++;setv(wo.getRow(rr),["Function","Role","Level","USD"]);wo.getRow(rr).font={...font,bold:true};rr++;
      for(const [fn_,rs] of ORG2){for(const [n,v,l] of rs){setv(wo.getRow(rr),[fn_,n,l===3?"IC3":l===2?"IC2":"VA",v]);rr++;}const row=wo.getRow(rr);setv(row,["Total "+fn_,"","",rs.reduce((a,r)=>a+r[1],0)]);row.font={...font,bold:true};rr++;}
      rr++;setv(wo.getRow(rr++),["General Manager","","",GM]);setv(wo.getRow(rr),["Total org structure v2 = Salaries in EU & UK opex","","",ORG2T+GM]);wo.getRow(rr).font={...font,bold:true};rr++;
      wo.getColumn(4).numFmt="#,##0";wo.getColumn(1).width=34;wo.getColumn(2).width=48;wo.getColumn(3).width=8;wo.getColumn(4).width=12;}
    {const wn2=sheet("Notes",C.mint);title(wn2,"Notes","Assumptions by scenario");let rr=4;for(const n of NOTES){const row=wn2.getRow(rr);setv(row,n);row.getCell(1).font={...font,bold:true};row.getCell(2).font=font;row.getCell(2).alignment={wrapText:true,vertical:"top"};row.getCell(1).alignment={vertical:"top"};rr++;}wn2.getColumn(1).width=22;wn2.getColumn(2).width=110;}
    {const we=sheet("Entities",C.g2);const x=entData(S.n,S.cu);title(we,"Entities: P&L and cash flow by entity vs Downside",`${cur} thousands, FY27 ${snm(S.n)}, ${S.rg?RGN[S.rg]+" (Downside and opex only for all regions)":"all regions"}. ONC = Baby Uma + Trunki, KGP = Buzz, BOB = Boba. Downside = Heroes cash flow, week of 14-Dec-26, Nexxus off, 2027.`);let rr=4;
      hdr(we,rr,[cur+" k",...ENT.map(e=>e[1]),"Opex outside the entities","Amazon brands"]);rr++;
      for(const [k,l,cl] of ROWS){const row=we.getRow(rr);setv(row,[l,...x.P.map(p=>val(p,k)),null,val(x.tot,k)]);style(row,cl,[k.endsWith("%")?PCT:NUM]);rr++;}
      {const tp=x.TT.map(p=>p.pc3);const S3=a=>a.reduce((s,v)=>s+v,0);for(const [l,a,cl] of [["Tutti Bambini in the entity, net revenue",x.TT.map(p=>p.nr),""],["Tutti Bambini in the entity, PC3",tp,""],["PC3 incl. Tutti Bambini",x.P.map((p,i)=>p.pc3+tp[i]),"t"]]){const row=we.getRow(rr);setv(row,[l,...a,null,S3(a)]);style(row,cl,[NUM]);rr++;}
        if(x.N){const lg=x.N.map(d=>d.log||0),op=x.N.map(d=>d.opex||0);for(const [l,a,cl] of [["Logistics and 3PL paid in the entity (Downside)",lg,""],["Opex paid in the entity (Downside)",op,""],["EBITDA in the entity",x.P.map((p,i)=>p.pc3+tp[i]+lg[i]+op[i]),"t"]]){const row=we.getRow(rr);setv(row,[l,...a,null,S3(a)]);style(row,cl,[NUM]);rr++;}}}
      if(x.E){OX().ln.forEach(([l],j)=>{const row=we.getRow(rr);setv(row,[l,null,null,null,x.E.ln[j][1],x.E.ln[j][1]]);style(row,"",[NUM]);rr++;});
      {const tp=x.TT.map(p=>p.pc3);const en=x.P.map((p,i)=>p.pc3+tp[i]+(x.N?(x.N[i].log||0)+(x.N[i].opex||0):0));const row=we.getRow(rr);setv(row,["EBITDA",...en,x.E.op,en.reduce((s,v)=>s+v,0)+x.E.op]);style(row,"T",[NUM]);}}rr+=2;
      const T=a=>a.reduce((s,v)=>s+v,0);
      hdr(we,rr,[cur+" k",...[...ENT.map(e=>e[0]),"Total"].flatMap(e=>[e+" model",e+" Downside",e+" diff"])]);rr++;
      const put=(l,a,b,cl)=>{const A=a?[...a,T(a)]:null,B=b?[...b,T(b)]:null;const vals=[];for(let i=0;i<4;i++){vals.push(A?A[i]:null,B?B[i]:null,A&&B?B[i]-A[i]:(B&&!A?B[i]:null));}const row=we.getRow(rr);setv(row,[l,...vals]);style(row,cl||"",[NUM]);rr++;};
      for(const [l,fm] of [["PC3",m=>m.pc3],["Stock released",m=>m.dinv],["Receivables released",m=>m.dar],["Supplier prepayments released",m=>m.dpre],["Stock sold at NetSuite cost below budget COGS",m=>m.val]])put(l,x.M.map(fm),null);
      const XN=x.N||ENT.map(()=>({}));const g_=fn=>x.N?x.N.map(fn):null;
      for(const [l,fm,fd] of ENTCF)put(l,x.M.map(fm),g_(fd));
      put("Tutti Bambini in the entity (PC3, no working capital)",x.TT.map(p=>p.pc3),null);
      put("Trading cash",x.M.map((m,i)=>m.cash+x.TT[i].pc3),g_(d=>(d.cobros||0)+(d.mkt||0)+(d.pos||0)),"t");
      if(x.N){for(const [l,k] of ENTDN)put(l,null,x.N.map(d=>d[k]||0));
      put("Net cash 2027",x.M.map((m,i)=>m.cash+x.TT[i].pc3),x.N.map(d=>Object.entries(d).reduce((s,[k,v])=>k==="mo"?s:s+v,0)),"T");}
      if(x.N){rr++;hdr(we,rr,["Bridge: model to Downside trading cash, Top 20",...ENT.map(e=>e[0]),"Total"]);rr++;for(const [l,a,cl] of entBr(x.f)){const row=we.getRow(rr);setv(row,[l,...a]);style(row,cl==="s"?"":cl,[NUM]);rr++;}}
      we.getColumn(1).width=44;for(let i=2;i<=13;i++)we.getColumn(i).width=14;}
    {const wm=sheet("Entities monthly",C.g2);title(wm,"Entities by month",`${cur} thousands, FY27 ${snm(S.n)}, ${S.rg?RGN[S.rg]:"all regions"}. Weeks of the cash flow allocated to the month of their Thursday.`);let rr=4;const sm=a=>a.reduce((s,v)=>s+v,0);
      for(const ee of ["ALL",...ENT.map(e=>e[0])]){const {A,DN}=entMonth(S.n,S.cu,ee);const P=A.p.map(v=>pl(v));const PT=pl(A.p.reduce((t,v)=>add(t,v),z()));
        wm.getCell(rr,1).value=ee==="ALL"?"ONC + KGP + BOB":ENT.find(e=>e[0]===ee)[1];wm.getCell(rr,1).font={name:"Georgia",size:12};rr++;hdr(wm,rr,[cur+" k",...MN,"FY27"]);rr++;
        for(const [k,l,cl] of ROWS){const row=wm.getRow(rr);setv(row,[l,...P.map(p=>val(p,k)),val(PT,k)]);style(row,cl,[k.endsWith("%")?PCT:NUM]);rr++;}
        const W=(l,a,cl)=>{const row=wm.getRow(rr);setv(row,[l,...a,sm(a)]);style(row,cl||"",[NUM]);rr++;};
        W("Stock released",A.dinv);W("Receivables released",A.dar);W("Supplier prepayments released",A.dpre);W("Timing and stock valuation",A.val);
        const tp=A.tut.map(v=>pl(v).pc3);W("Tutti Bambini in the entity, net revenue",A.tut.map(v=>v[1]));W("Tutti Bambini in the entity, PC3",tp);
        W("Receipts",A.rec);W("Marketing, fulfilment and commissions",A.mkt);W("Purchases (POs, freight and duty)",A.po);W("Tutti Bambini in the entity (PC3, no working capital)",tp);const cT=MN.map((_,m)=>A.cash[m]+tp[m]);W("Trading cash, model",cT,"t");
        if(DN){W("Trading cash, Downside",DN.trade,"t");W("Difference",MN.map((_,m)=>DN.trade[m]-cT[m]));for(const [l,k] of ENTDN)W(l,DN[k]||MN.map(()=>0));W("Net cash, Downside",DN.net,"T");}
        rr++;}
      wm.getColumn(1).width=40;for(let i=2;i<=14;i++)wm.getColumn(i).width=11;}
    {const w8=sheet("FY28 vs FY27",C.g2);title(w8,"FY28 vs FY27 by scenario",`${cur} thousands. FY28 demand flat on FY27, tail not restocked, Amazon fees +5% again.`);let rr=4;
      for(const b of BZ.map(x=>[x[0],x[1]+rl(),RB(x[2])])){const all=b[0]==="ALL"&&OK();w8.getCell(rr,1).value=b[1];w8.getCell(rr,1).font={name:"Georgia",size:12};rr++;
        hdr(w8,rr,[cur+" k",...SC.flatMap(s_=>[s_[1]+" FY27",s_[1]+" FY28"])]);rr++;
        const R=SC.map(s_=>{const p7=pl(agg27(b[2],s_[0]).t);const x=f28(b[2],s_[0]);return{p7,p8:x.p,x,e7:all?ebitda(p7):null,e8:all?ebitda(x.p):null,L7:lagg(b[2],s_[0])};});
        const W=(l,g,cl,fm)=>{const rw=w8.getRow(rr);setv(rw,[l,...R.flatMap(g)]);style(rw,cl||"",[fm||NUM]);rr++;};
        W("Net revenue",x=>[x.p7.nr,x.p8.nr],"b");W("PC3",x=>[x.p7.pc3,x.p8.pc3],"T");W("PC3 %",x=>[x.p7.nr?x.p7.pc3/x.p7.nr:0,x.p8.nr?x.p8.pc3/x.p8.nr:0],"p",PCT);
        if(all){W("Opex",x=>[x.e7.op,x.e8.op]);W("EBITDA",x=>[x.e7.g,x.e8.g],"T");}
        W("Inventory at year end",x=>[x.L7.inv[11],x.x.inv[3]]);W("Change in working capital",x=>[sum4(wcRows(x.L7).dwc),sum4(x.x.dwc)],"t");rr++;}
      w8.getColumn(1).width=28;for(let i=2;i<=9;i++)w8.getColumn(i).width=14;}
    const wf=sheet("FY26 monthly",C.mint);title(wf,"FY26 Actuals by month",`${cur}, full values. Jan-Nov actuals: Jan-Oct Heroes portfolio dashboard, Nov NetSuite P&L by brand; Dec reforecast (CIM 4+8). Opex excludes group costs (central salaries, overheads, office leases).`);r=4;
    const L6=["Net revenue","COGS","Commission","Fulfilment","FBA storage & other","Marketing"];
    for(const b of D.brands){wf.getCell(r,1).value=b[2];wf.getCell(r,1).font={name:"Georgia",size:12};r++;hdr(wf,r,[cur,...MN,"FY"]);r++;
      const m=D.f26[S.cu][b[0]].m;
      L6.forEach((l,j)=>{const row=wf.getRow(r);setv(row,[l,...m.map(x=>x[j]),m.reduce((a,x)=>a+x[j],0)]);style(row,"",[INT]);r++;});
      const row=wf.getRow(r);setv(row,["PC3",...m.map(x=>x.reduce((a,c)=>a+c,0)),m.reduce((a,x)=>a+x.reduce((s,c)=>s+c,0),0)]);style(row,"T",[INT]);r++;
      const om=D.f26[S.cu][b[0]].o||[];OPX.ln.forEach(([l],j)=>{const rw=wf.getRow(r);setv(rw,[l,...om.map(x=>x[j]),om.reduce((a,x)=>a+x[j],0)]);style(rw,"",[INT]);r++;});
      const ot=om.map(x=>x.reduce((a,c)=>a+c,0));{const rw=wf.getRow(r);setv(rw,["Total opex",...ot,ot.reduce((a,c)=>a+c,0)]);style(rw,"t",[INT]);r++;}
      const eb=m.map((x,i)=>x.reduce((a,c)=>a+c,0)+(ot[i]||0));{const rw=wf.getRow(r);setv(rw,["EBITDA excl. group costs",...eb,eb.reduce((a,c)=>a+c,0)]);style(rw,"T",[INT]);r+=2;}}
    wf.getColumn(1).width=22;for(let i=2;i<=14;i++)wf.getColumn(i).width=12;
    /* Working capital + Stock ledger */
    const ww=sheet("Working capital",C.g2);title(ww,"Stock-constrained P&L and working capital by quarter",`${cur} thousands; units in units. Opening stock NetSuite 15-Dec less Dec sales; open POs land in Q1; new POs from Q2 at 4 months cover (Budget: all SKUs, Top N: kept SKUs only).`);r=4;
    for(const b of BZ.map(x=>[x[0],x[1]+rl(),RB(x[2])])){for(const s of SC){const o=lagg(b[2],s[0]);const x=wcRows(o);
      ww.getCell(r,1).value=b[1]+", "+s[1];ww.getCell(r,1).font={name:"Georgia",size:12};r++;hdr(ww,r,[cur+" k","31-Dec","Q1","Q2","Q3","Q4","FY27"]);r++;
      const L_=[["Demand (units)",null,x.dem,sum4(x.dem),INT],["Sold (units)",null,x.sal,sum4(x.sal),INT],["Net revenue",null,x.nr,sum4(x.nr),NUM],["PC3",null,x.pc3,sum4(x.pc3),NUM],["Closing stock (units)",o.open.u,x.clo,null,INT],["Inventory",o.open.v,x.inv,null,NUM],["Receivables",o.open.ar,x.ar,null,NUM],["Supplier prepayments",o.open.pre,x.pre,null,NUM],["Net working capital",x.wc0,x.wc,null,NUM],["Change in inventory",null,x.dinv,sum4(x.dinv),NUM],["Change in receivables",null,x.dar,sum4(x.dar),NUM],["Change in supplier prepayments",null,x.dpre,sum4(x.dpre),NUM],["Change in working capital",null,x.dwc,sum4(x.dwc),NUM],["Purchases cash out",null,x.cash.map(v=>-v),-sum4(x.cash),NUM]];
      for(const [l,o0,arr,fy,fm] of L_){const row=ww.getRow(r);setv(row,[l,o0,...arr,fy]);style(row,l==="Net working capital"||l==="PC3"||l==="Change in working capital"?"t":"",[fm]);r++;}
      r++;}}
    for(const b of BZ.map(x=>[x[0],x[1]+rl(),RB(x[2])])){const CS=covSens(b[2]);ww.getCell(r,1).value=b[1]+", new PO cover sensitivity, FY27";ww.getCell(r,1).font={name:"Georgia",size:12};r++;
      hdr(ww,r,["Months of cover, "+cur+" k",...SC.flatMap(s=>[s[1]+" inventory 31-Dec-27",s[1]+" change in WC"])]);r++;
      CS.forEach((x,j)=>{const row=ww.getRow(r);setv(row,[COVK[j]+" months"+(COVK[j]===4?" (model)":""),...x.flatMap(y=>[y.inv,y.dwc])]);style(row,COVK[j]===4?"t":"",[NUM]);r++;});r++;}
    ww.getColumn(1).width=32;for(let i=2;i<=9;i++)ww.getColumn(i).width=13;
    const wl=sheet("Stock ledger",C.sage);title(wl,"Stock ledger by SKU, quarterly units","Opening = NetSuite on hand 15-Dec less Dec sales. In = receipts (open POs + new POs).");
    hdr(wl,4,["Scenario","Brand","Rank","SKU","Description","Stock 15-Dec","Dec sales","Stock 31-Dec",...QN.flatMap(x=>[x+" in",x+" sold",x+" close"]),"Demand FY27","Lost FY27","Unit cost USD"]);r=5;
    for(const s of SC){for(const b of D.brands){for(const k of D.skus.filter(x=>x.b===RB([b[0]])[0]).sort((p,c)=>p.r-c.r)){const l=L.sku[k.id];if(!l)continue;const z_=l[String(s[0])];
      const row=wl.getRow(r);setv(row,[s[1],BN[k.b],k.r,k.id,k.d,l.o[0],l.o[1],l.o[2],...[0,1,2,3].flatMap(i=>[z_[0][i],z_[1][i],z_[3][i]]),l.d.reduce((p,c)=>p+c,0),z_[2].reduce((p,c)=>p+c,0),l.o[3]]);
      row.eachCell((c,i)=>{c.font=font;if(i>=6)c.numFmt=i===23?'0.00':INT;});r++;}}}
    wl.getColumn(4).width=22;wl.getColumn(5).width=40;wl.views=[{state:"frozen",ySplit:4,showGridLines:false}];wl.autoFilter={from:{row:4,column:1},to:{row:r-1,column:23}};
    /* Explorer content */
    title(ex,"Explorer",`${cur} thousands. Pick a business and a scenario; Budget from Products and Not by SKU, Top N from Products with stock.`);
    ex.getCell("A4").value="Business";ex.getCell("B4").value="Amazon brands";ex.getCell("A5").value="Scenario";ex.getCell("B5").value="Budget worst case";
    ["B4","B5"].forEach(a=>{ex.getCell(a).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFF4F0E9"}};ex.getCell(a).font={...font,bold:true};ex.getCell(a).border={bottom:{style:"thin",color:{argb:A(C.gold)}}};});
    ex.getCell("B4").dataValidation={type:"list",allowBlank:false,formulae:['"'+BZ.map(b=>b[1]).join(",")+'"']};
    ex.getCell("B5").dataValidation={type:"list",allowBlank:false,formulae:['"'+SC.map(s=>s[1]).join(",")+'"']};
    ex.getCell("A4").font=font;ex.getCell("A5").font=font;
    const P=(c)=>`Products!$${c}$5:$${c}$${pLast}`;
    const match=`((($B$4="Amazon brands")+(${P("A")}=$B$4)+(${P("B")}=$B$4))>0)`;
    const keep=`(($B$5="Budget worst case")+(${P("C")}<=IFERROR(VALUE(SUBSTITUTE($B$5,"Top ","")),100000))>0)`;
    const nbm=`((($B$4="Amazon brands")+(\'Not by SKU\'!$A$5:$A$${nLast}=$B$4)+(\'Not by SKU\'!$B$5:$B$${nLast}=$B$4))>0)`;
    hdr(ex,7,[cur+" k","FY27"]);
    const XR=[["Net revenue","H"],["COGS","I"],["PC1","J"],["Commission","K"],["Fulfilment","L"],["FBA storage & other","M"],["PC2","N"],["Marketing","O"],["PC3","P"]];
    r=8;const at={};
    const Q=(c)=>`'Products with stock'!$${c}$5:$${c}$${qLast}`;
    const matchQ=`((($B$4="Amazon brands")+(${Q("B")}=$B$4)+(${Q("C")}=$B$4))>0)*(${Q("A")}=$B$5)`;
    for(const [l,c] of XR){const fm=`IF($B$5="Budget worst case",SUMPRODUCT(${match}*${P(c)})+SUMPRODUCT(${nbm}*'Not by SKU'!$${c}$5:$${c}$${nLast}),SUMPRODUCT(${matchQ}*${Q(c)}))`;
      at[l]=r;const row=ex.getRow(r);row.getCell(1).value=l;row.getCell(2).value={formula:fm};style(row,["PC1","PC2","PC3"].includes(l)?"t":l==="Net revenue"?"b":"",[NUM]);r++;}
    ex.getCell(at["PC3"],1).font={...font,bold:true};
    const pr=(l,num)=>{const row=ex.getRow(r);row.getCell(1).value=l;row.getCell(2).value={formula:`IFERROR(B${at[num]}/B${at["Net revenue"]},0)`};style(row,"p",[PCT]);r++;};
    pr("PC1 %","PC1");pr("PC2 %","PC2");pr("PC3 %","PC3");
    const row=ex.getRow(r+1);row.getCell(1).value="SKUs";row.getCell(2).value={formula:`SUMPRODUCT(${match}*${keep}*(${P("C")}>0))`};style(row,"",[INT]);
    const row2=ex.getRow(r+2);row2.getCell(1).value="Units";row2.getCell(2).value={formula:`IF($B$5="Budget worst case",SUMPRODUCT(${match}*${P("G")}),SUMPRODUCT(${matchQ}*${Q("G")}))`};style(row2,"",[INT]);
    ex.getColumn(1).width=24;ex.getColumn(2).width=18;
    {const wi=sheet("Inventory",C.sage);const segs=["BOB","BUG","TRU","BUZ"];const o=ivAgg(segs,S.n);const cols=ivCols(segs);
      title(wi,"Inventory at "+IV.asof+" by business segment",`${cur} thousands. Physical stock from the NetSuite MT - Stock Ledger at ${IV.asof}, ${S.rg?RGN[S.rg]+" by stock location (China in US & Other; in transit, deposits and provision split by each segment's stock)":"all regions"}. In transit, deposits and provision from the 30-Nov balance sheet.`);let rr=4;
      const W=(l,fn,cl,fm)=>{const row=wi.getRow(rr);setv(row,[l,...cols.map(c=>fn(o[c[0]]))]);style(row,cl||"",[fm||NUM]);rr++;};
      const H=t=>{wi.getCell(rr,1).value=t;wi.getCell(rr,1).font={name:"Georgia",size:12};rr++;hdr(wi,rr,[cur+" k",...cols.map(c=>c[1])]);rr++;};
      H("Inventory position");W("Physical stock",x=>x.v,"b");W("External inventory in transit",x=>x.ext);W("Supplier deposits",x=>x.dep);W("Inventory and deposits",x=>x.v+x.ext+x.dep,"T");
      W("Internal transfers in transit",x=>x.tr);W("Pending Amazon receipt",x=>x.pa);W("Obsolescence provision in the books",x=>x.prov);W("Physical stock net of provision",x=>x.v+x.prov,"t");rr++;
      H("Stock at risk vs FY27 demand");W("Covered by FY27 demand",x=>x.cv);W("Excess over 12 months of FY27 demand",x=>x.ex);W("No FY27 demand",x=>x.nd);W("Physical stock",x=>x.v,"T");W("Stock at risk",x=>x.ex+x.nd,"t");W("Stock at risk %",x=>x.v?(x.ex+x.nd)/x.v:0,"p",PCT);
      if(S.n){W("Stock of SKUs outside "+snm(S.n),x=>x.out);}rr++;
      H("Aging");AGE.forEach((a_,i)=>W(a_,x=>x.a[i]));W("Physical stock",x=>x.v,"T");W("Older than 12 months %",x=>x.v?(x.a[3]+x.a[4])/x.v:0,"p",PCT);rr++;
      H("Location");IV.gr.forEach((g,i)=>W(g,x=>x.g[i]));W("Physical stock",x=>x.v,"T");IV.rgn.forEach((g,i)=>W(g,x=>x.rg[i]));rr++;
      if(!S.rg){const EN={ONC:"Onco (ONC)",KGP:"KG Physio (KGP)",BOB:"Boba Inc (BOB)",TFL:"Tutti Frutti Direct (TFL)",HUS:"Heroes US (HUS)",HAP:"Heroes Australia (HAP)"};const f=ivF();wi.getCell(rr,1).value="Reconciliation to the general ledger by legal entity (US Reporting Book)";wi.getCell(rr,1).font={name:"Georgia",size:12};rr++;
       hdr(wi,rr,[cur+" k","Stock ledger","Amazon brands","Other segments","Provision journals","Stock ledger net of provision","120201 Inventory","Difference"]);rr++;const r0=rr;
       for(const r of IV.rec){const row=wi.getRow(rr);setv(row,[EN[r[0]],...r.slice(1).map(v=>v*f)]);style(row,"",[NUM]);rr++;}
       const row=wi.getRow(rr);setv(row,["Total"]);for(let c=2;c<=8;c++){const L_=String.fromCharCode(64+c);row.getCell(c).value={formula:`SUM(${L_}${r0}:${L_}${rr-1})`};}style(row,"T",[NUM]);for(let c=7;c<=8;c++)wi.getColumn(c).width=14;}
      wi.getColumn(1).width=40;for(let i=2;i<=6;i++)wi.getColumn(i).width=14;}
    {const wk=sheet("Inventory by SKU",C.mint);const f=ivF();title(wk,"Inventory by SKU at "+IV.asof,`${cur}. Physical stock by business segment; aging by FIFO on receipts; FY27 demand = worst case budget units; rank = FY27 net revenue rank within brand.`);let rr=4;
      hdr(wk,rr,["SKU","Description","Segment","Variation","Units",cur+" stock",...AGE,...IV.gr,...IV.rgn,"FY27 demand units","Months of cover","Covered by FY27 demand","Stock at risk","FY27 rank","Last receipt"]);rr++;
      for(const x of ivItems()){const row=wk.getRow(rr);setv(row,[x.id,x.n,BN[x.s],x.vr||"",x.q,x.v*f,...x.a.map(v=>v*f),...x.g.map(v=>v*f),...x.rg.map(v=>v*f),x.d,x.d>0?x.q/(x.d/12):null,x.cv*f,(x.d>0?x.v-x.cv:x.v)*f,x.r||null,x.lr]);
        row.eachCell((c,i)=>{c.font=font;if(i>=5&&i<=24)c.numFmt=INT;if(i===25)c.numFmt='0.0;(0.0);"-"';if(i>=26&&i<=27)c.numFmt=INT;});rr++;}
      wk.getColumn(1).width=22;wk.getColumn(2).width=40;wk.getColumn(4).width=22;for(let i=5;i<=29;i++)wk.getColumn(i).width=13;wk.views=[{showGridLines:false,state:"frozen",xSplit:1,ySplit:4}];wk.autoFilter={from:{row:4,column:1},to:{row:rr-1,column:29}};}
    {const wl=sheet("Inventory by location",C.mint);const f=ivF();title(wl,"Inventory by NetSuite location at "+IV.asof,`${cur}. Business segment by item.`);let rr=4;
      hdr(wl,rr,["Segment","Location","Location group","Region","Model region","SKU","Units",cur+" stock","Older than 12 months","Over 24 months","Stock at risk","FY27 demand units (SKU)","Months of cover (SKU)",...(S.n?["Outside "+snm(S.n)]:[])]);rr++;
      for(const x of ivLocRows(["BOB","BUG","TRU","BUZ"],S.n)){const row=wl.getRow(rr);setv(row,[BN[x.s],x.ln,x.g,IV.locs.find(l=>l[1]===x.ln)[3],x.rg,x.it,x.q,x.v,x.old,x.o24,x.risk,x.d,x.mc,...(S.n?[x.out?"Out":"Kept"]:[])]);row.eachCell((c,i)=>{c.font=font;if(i>=7&&i<=12)c.numFmt=INT;if(i===13)c.numFmt='0.0;(0.0);"-"';});rr++;}
      [12,40,18,14,14,22,10,12,12,12,12,12,12,10].forEach((w,i)=>wl.getColumn(i+1).width=w);wl.autoFilter={from:{row:4,column:1},to:{row:rr-1,column:S.n?14:13}};}
    wb.eachSheet(w=>{const v=(w.views||[])[0]||{};if(v.state!=="frozen")w.views=[{...v,state:"frozen",xSplit:1,ySplit:4,showGridLines:v.showGridLines===undefined?false:v.showGridLines}];});
    const buf=await wb.xlsx.writeBuffer();
    await save(`Amazon Lite FY27 scenarios ${cur}.xlsx`,new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
  }catch(e){toast("Excel could not be prepared");}
  finally{bx.disabled=false;bx.textContent="Excel";}
}
$("bx").addEventListener("click",excel);
}
