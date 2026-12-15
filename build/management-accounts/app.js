(function(){
"use strict";
const D=JSON.parse(document.getElementById("data").textContent);
const $=id=>document.getElementById(id);
const MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MF=["January","February","March","April","May","June","July","August","September","October","November","December"];
const NAMES={Group:"Group",TUT:"Tutti Bambini",SMO:"Snuggle Me",BOB:"Boba",BUG:"Bugaboo brands",TRU:"Trunki",BUZ:"BUZZ",ILT:"iL Tutto",Tail:"Tail brands",HoldCo:"HoldCo"};
Object.keys(D.names||{}).forEach(k=>{if(!NAMES[k])NAMES[k]=D.names[k];});
NAMES.SMO="SMO";NAMES.BUG="BUG";NAMES.ILT="ILT";NAMES.Tail="Tail";
const BIZ=D.biz;
const LAST=D.months.length; // 34 -> Oct-26
const LASTM=LAST-24; // 10
const S={biz:"Group",m:LASTM,per:"M",cmp:"B",view:"sum",ent:"G",open:false};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function f0(v){if(v==null||isNaN(v))return "-";const r=Math.round(v/1000);if(r===0)return "-";const s=Math.abs(r).toLocaleString("en-GB");return r<0?"("+s+")":s;}
function fk(v){if(v==null||isNaN(v))return "-";const r=Math.round(v);if(r===0)return "-";const s=Math.abs(r).toLocaleString("en-GB");return r<0?"("+s+")":s;}
function fp(v){if(v==null||!isFinite(v))return "-";const r=Math.round(v*1000)/10;if(r===0)return "-";return r<0?"("+Math.abs(r).toFixed(1)+"%)":r.toFixed(1)+"%";}
function fm(v){if(Math.abs(v)<1e6){const k=Math.round(v/1000);return (k<0?"-":"")+"$"+Math.abs(k).toLocaleString("en-GB")+"k";}const r=Math.round(v/1e5)/10;return (r<0?"-":"")+"$"+Math.abs(r).toFixed(1)+"m";}
const rt_=(a,n)=>(n==null||a==null||Math.abs(n)<10000)?null:a/n;
const mlab=i=>MN[i%12]+"-"+String(24+Math.floor(i/12)).padStart(2,"0"); // index in A
const ml26=m=>MN[m-1]+"-26";

/* ---------- period maths ---------- */
function months(){const m=S.m;if(S.per==="M")return [m];const s=S.per==="Q"?Math.floor((m-1)/3)*3+1:1;const a=[];for(let i=s;i<=m;i++)a.push(i);return a;}
function actM(b,l,m){const a=D.A[b]&&D.A[b][l];if(!a)return 0;return a[23+m]||0;}
function actI(b,l,i){const a=D.A[b]&&D.A[b][l];if(!a||i<0)return 0;return a[i]||0;}
function budM(b,l,m){const a=D.B[b]&&D.B[b][l];if(!a)return null;return a[m-1]==null?null:a[m-1];}
function rfM(b,l,m){if(m<5)return actM(b,l,m);const a=D.R[b]&&D.R[b][l];if(!a)return null;return a[m-1]==null?null:a[m-1];}
function act(b,l){return months().reduce((s,m)=>s+actM(b,l,m),0);}
function cmpv(b,l,c){c=c||S.cmp;const ms=months();if(c==="P")return ms.reduce((s,m)=>s+actI(b,l,23+m-12),0);let s=0,any=false;for(const m of ms){const v=c==="B"?budM(b,l,m):rfM(b,l,m);if(v!=null){s+=v;any=true;}}return any?s:null;}
const CL={B:"Budget",R:"Reforecast",P:"Prior year"};
function perLabel(){const m=S.m;if(S.per==="M")return MF[m-1]+" 2026";if(S.per==="Q")return "Q"+(Math.floor((m-1)/3)+1)+" 2026 to "+MN[m-1];return "YTD "+MN[m-1]+" 2026";}

/* ---------- P&L rows ---------- */
const OPEX=[["wh","Warehouse / 3PL"],["onc","Other non-allocated COGS"],["per","Personnel costs"],["con","Consulting & legal"],["aud","Audit & tax compliance"],["sys","Systems & software"],["erp","ERP & systems infrastructure"],["off","Office"],["ins","Insurance"],["npd","New product development"],["te","Travel & entertainment"],["gmk","Group marketing & PR"],["bank","Bank charges"],["misc","Miscellaneous"]];
const PL=[["nr","Net revenue","b"],["cogs","Fully-landed COGS"],["pc1","PC1","b"],["comm","Commission"],["ful","Fulfillment fees"],["sto","Storage"],["pc2","PC2","b"],["mkt","Marketing"],["pc3","PC3","b"],["opex","Total OpEx","x"],["ebitda","Adjusted EBITDA","b"],["exc","Exceptional items"],["int","Interest"],["oac","Tax, D&A and other"],["ni","Net income","b"]];

/* ---------- selectors ---------- */
function fillSel(){
  $("sbiz").innerHTML=BIZ.map(b=>`<option value="${b}">${esc(NAMES[b]||b)}</option>`).join("");
  let o="";for(let m=LASTM;m>=1;m--)o+=`<option value="${m}">${MF[m-1]} 2026</option>`;$("smon").innerHTML=o;
  $("sent").innerHTML=`<option value="G">Group consolidated</option>`+D.ent.map((e,i)=>`<option value="${i}">${esc(e.name)} (${e.cur})</option>`).join("");
}
function seg(id,key){$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;S[key]=b.dataset.v;render();});}
function syncSeg(id,v){[...$(id).querySelectorAll("button")].forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v?"true":"false"));}

/* ---------- key figures ---------- */
function kfig(){
  const b=S.biz,nr=act(b,"nr"),pc3=act(b,"pc3"),eb=act(b,"ebitda"),c=S.cmp;
  const cn=cmpv(b,"nr"),ce=cmpv(b,"ebitda");
  const vs=(a,x)=>x==null?"":(a-x>=0?"+":"-")+"$"+Math.abs(Math.round((a-x)/1000)).toLocaleString("en-GB")+"k vs "+CL[c].toLowerCase();
  const cash=D.cf.close[23+S.m];
  $("kf").innerHTML=
   `<div><div class="k">Net revenue</div><div class="v">${fm(nr)}</div><div class="d">${vs(nr,cn)}</div></div>`+
   `<div><div class="k">PC3</div><div class="v">${fm(pc3)}</div><div class="d">${fp(rt_(pc3,nr))} of net revenue</div></div>`+
   `<div class="hot"><div class="k">Adjusted EBITDA</div><div class="v"><span>${fm(eb)}</span></div><div class="d">${vs(eb,ce)}</div></div>`+
   `<div><div class="k">Group closing cash</div><div class="v">${fm(cash)}</div><div class="d">${MN[S.m-1]}-26 month end</div></div>`;
}

/* ---------- summary ---------- */
function summary(){
  const c=S.cmp,cl=CL[c];
  let h=`<thead><tr><th>Business</th><th>Net revenue</th><th>${cl}</th><th>Var</th><th>PC3</th><th>PC3 %</th><th>EBITDA</th><th>${cl}</th><th>Var</th></tr></thead><tbody>`;
  for(const b of BIZ){
    const nr=act(b,"nr"),cn=cmpv(b,"nr"),p3=act(b,"pc3"),eb=act(b,"ebitda"),ce=cmpv(b,"ebitda");
    h+=`<tr class="click${b==="Group"?" b":""}${b===S.biz?" sel":""}" data-b="${b}"><td>${esc(NAMES[b])}</td><td>${f0(nr)}</td><td>${f0(cn)}</td><td>${cn==null?"-":f0(nr-cn)}</td><td>${f0(p3)}</td><td>${fp(rt_(p3,nr))}</td><td>${f0(eb)}</td><td>${f0(ce)}</td><td>${ce==null?"-":f0(eb-ce)}</td></tr>`;
  }
  $("tbiz").innerHTML=h+"</tbody>";
  $("t-biz").textContent="By business, "+perLabel();
  $("t-ch1").textContent=NAMES[S.biz]+" net revenue by month";
  $("t-ch2").textContent=NAMES[S.biz]+" adjusted EBITDA by month";
  $("lg1").innerHTML=`<span><i style="background:var(--ink)"></i>2026 actual</span><span><i style="background:var(--bar2)"></i>2025 actual</span><span><i style="background:var(--y)"></i>2026 ${S.cmp==="R"?"reforecast":"budget"}</span>`;
  barChart($("c1"),"nr");barChart($("c2"),"ebitda");
}
function barChart(svg,l){
  const b=S.biz,W=svg.clientWidth||600,H=+svg.getAttribute("height"),pl=8,pr=8,pt=20,pb=24;
  const a=[],p=[],t=[];
  for(let m=1;m<=12;m++){a.push(m<=LASTM?actM(b,l,m):null);p.push(actI(b,l,11+m));t.push(S.cmp==="R"?(m>=5?rfM(b,l,m):null):budM(b,l,m));}
  const all=[...a,...p,...t].filter(v=>v!=null);const mx=Math.max(0,...all),mn=Math.min(0,...all);const rng=(mx-mn)||1;
  const y=v=>pt+(mx-v)/rng*(H-pt-pb);const gw=(W-pl-pr)/12,bw=Math.min(16,gw*0.32);
  let s=`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--rule)"/>`;
  for(let i=0;i<12;i++){
    const x=pl+gw*i+gw/2;
    const r=(v,xx,fill)=>{if(v==null)return "";const y0=y(0),y1=y(v);return `<rect x="${xx}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" fill="${fill}"/>`;};
    s+=r(p[i],x-bw-1,"var(--bar2)")+r(a[i],x+1,"var(--ink)");
    if(t[i]!=null)s+=`<line x1="${x-bw-3}" x2="${x+bw+3}" y1="${y(t[i])}" y2="${y(t[i])}" stroke="var(--y)" stroke-width="3"/>`;
    if(a[i]!=null&&W>520&&Math.abs(a[i])>=5e4){const v=a[i];s+=`<text x="${x+1+bw/2}" y="${v>=0?y(v)-5:y(v)+13}" text-anchor="middle" style="font-size:10.5px;font-weight:700">${(Math.round(v/1e5)/10).toFixed(1).replace("-0.0","0.0")}</text>`;}
    s+=`<text class="m" x="${x}" y="${H-6}" text-anchor="middle">${MN[i]}</text>`;
  }
  svg.innerHTML=s;
}

/* ---------- P&L ---------- */
function pl(){
  const b=S.biz,cl=CL[S.cmp];
  const nrA=act(b,"nr"),nrC=cmpv(b,"nr");
  let h=`<thead><tr><th>$'000</th><th>Actual</th><th>${cl}</th><th>Var</th><th>Var %</th><th>% of NR</th><th>${cl} % of NR</th></tr></thead><tbody>`;
  const row=(l,lab,cls)=>{
    if(l[0]==="%"){const k=l.slice(1),a=act(b,k),c=cmpv(b,k);const pa=rt_(a,nrA),pc=c==null?null:rt_(c,nrC);
      return `<tr class="p"><td>${lab}</td><td>${fp(pa)}</td><td>${fp(pc)}</td><td>${pa!=null&&pc!=null?fp(pa-pc).replace("%"," pts"):"-"}</td><td></td><td></td><td></td></tr>`;}
    const a=act(b,l),c=cmpv(b,l),v=c==null?null:a-c;
    const vp=(c==null||!c)?null:v/Math.abs(c);
    return `<tr class="${cls||""}"><td${cls==="x"?` class="x${S.open?" open":""}"`:""}>${lab}</td><td>${f0(a)}</td><td>${f0(c)}</td><td>${f0(v)}</td><td>${fp(vp)}</td><td>${fp(rt_(a,nrA))}</td><td>${fp(c==null?null:rt_(c,nrC))}</td></tr>`;
  };
  for(const [l,lab,cls] of PL){
    h+=row(l,lab,cls==="b"?"b":cls==="p"?"p":cls==="x"?"x":"");
    if(cls==="x"&&S.open)for(const [k,n] of OPEX)h+=row(k,n,"sub");
  }
  $("tpl").innerHTML=h+"</tbody>";
  $("t-pl").textContent=NAMES[b]+" P&L, "+perLabel()+" vs "+cl.toLowerCase();
}

/* ---------- revenue ---------- */
function revenue(){
  const b=S.biz,ai=23+S.m;
  const ri=D.regM.indexOf(D.months[ai]);
  let regs=[],tit;
  if(b==="Group"&&ri>=0&&S.per==="M"){regs=Object.keys(D.reg).map(r=>[r,D.reg[r][ri]]);tit="Group net revenue by region, "+MF[S.m-1]+" 2026";}
  else{regs=Object.keys(D.regB).map(r=>[r,b==="Group"?Object.values(D.regB[r]).reduce((s,v)=>s+v,0):(D.regB[r][b]||0)]);tit=NAMES[b]+" net revenue by region, October 2026";}
  regs=regs.filter(r=>Math.round(r[1]/1000)!==0).sort((x,y)=>y[1]-x[1]);
  const tot=regs.reduce((s,r)=>s+r[1],0),mx=Math.max(1,...regs.map(r=>Math.abs(r[1])));
  $("reg").innerHTML=`<h3>${esc(tit)}</h3><div class="rows">`+regs.map(r=>`<div class="rw"><div>${esc(r[0])}</div><div class="bar"><b style="width:${Math.max(0,r[1])/mx*100}%"></b></div><div class="n">${f0(r[1])}</div><div class="s">${fp(tot?r[1]/tot:null)}</div></div>`).join("")+`</div>`;
  // monthly group by region
  let h=`<thead><tr><th>$'000</th>${D.regM.map(m=>`<th>${mlab(D.months.indexOf(m))}</th>`).join("")}</tr></thead><tbody>`;
  const rk=Object.keys(D.reg);
  for(const r of rk)h+=`<tr><td>${esc(r)}</td>${D.reg[r].map(v=>`<td>${f0(v)}</td>`).join("")}</tr>`;
  h+=`<tr class="b tot"><td>Total</td>${D.regM.map((m,i)=>`<td>${f0(rk.reduce((s,r)=>s+D.reg[r][i],0))}</td>`).join("")}</tr>`;
  $("tregm").innerHTML=h+"</tbody>";
  // channel
  const ch=D.ch[b]||{};const ck=Object.keys(ch).sort((x,y)=>x==="Unallocated"?1:y==="Unallocated"?-1:ch[y].nr-ch[x].nr);
  let c=`<thead><tr><th>October 2026, $'000</th><th>Net revenue</th><th>PC1 %</th><th>PC2 %</th><th>PC3 %</th><th>PC3</th></tr></thead><tbody>`;
  const T={nr:0,pc1:0,pc2:0,pc3:0};
  for(const k of ck){const v=ch[k];for(const x in T)T[x]+=v[x];const ok=Math.abs(v.nr)>=1000;
    c+=`<tr><td>${esc(k)}</td><td>${f0(v.nr)}</td><td>${ok?fp(v.pc1/v.nr):"-"}</td><td>${ok?fp(v.pc2/v.nr):"-"}</td><td>${ok?fp(v.pc3/v.nr):"-"}</td><td>${f0(v.pc3)}</td></tr>`;}
  c+=`<tr class="b tot"><td>Total</td><td>${f0(T.nr)}</td><td>${fp(T.nr?T.pc1/T.nr:null)}</td><td>${fp(T.nr?T.pc2/T.nr:null)}</td><td>${fp(T.nr?T.pc3/T.nr:null)}</td><td>${f0(T.pc3)}</td></tr>`;
  $("tch").innerHTML=c+"</tbody>";
  // bridge
  const L=[["gross","Gross sales"],["ret","Returns"],["gift","Giftwrap"],["promo","Promotions"],["nr","Net revenue"]];
  let g=`<thead><tr><th>${esc(perLabel())}, $'000</th><th>Actual</th><th>Prior year</th><th>Var</th><th>Var %</th></tr></thead><tbody>`;
  for(const [k,n] of L){const a=act(b,k),p=cmpv(b,k,"P");g+=`<tr${k==="nr"?' class="b tot"':""}><td>${n}</td><td>${f0(a)}</td><td>${f0(p)}</td><td>${f0(a-p)}</td><td>${fp(p?(a-p)/Math.abs(p):null)}</td></tr>`;}
  $("tgr").innerHTML=g+"</tbody>";
}

/* ---------- cash flow ---------- */
const CFG=[["ebitda","Adjusted EBITDA"],["exc","Exceptional items"],["tax","Tax paid"],["nwc","Change in net working capital"],["cfo","Cash from operations","b"],["acq","Acquisitions"],["defp","Deferred payments"],["capex","Capex"],["earn","Earn-outs"],["cfi","Cash from investing","b"],["draw","Debt drawdowns"],["repay","Debt repayments"],["int","Interest paid"],["eq","Equity"],["cff","Cash from financing","b"],["fx","FX on cash"],["net","Net change in cash","b"],["open","Opening cash"],["close","Closing cash","b"]];
const CFE=[["ni","Net income"],["ar","Trade receivables"],["inv","Inventory"],["oca","Other current assets"],["ap","Trade payables"],["tax","VAT and sales taxes"],["ocl","Other current liabilities"],["ic","Intercompany"],["cfo","Cash from operations","b"],["cfi","Investing activities","b"],["cff","Financing activities","b"],["fx","FX on cash"],["net","Net change in cash","b"],["beg","Opening cash"],["end","Closing cash","b"]];
function cfModel(ent){
  const g=ent==="G",e=g?null:D.ent[+ent];
  const rows=g?CFG:CFE,cur=g?"USD":e.cur;
  const get=(k,m)=>g?(D.cf[k][23+m]||0):(e.cf[k][m-1]||0);
  const ms=[];for(let m=1;m<=S.m;m++)ms.push(m);
  const out=rows.map(([k,n,c])=>{const v=ms.map(m=>get(k,m));let y;
    if(k==="open"||k==="beg")y=v[0];else if(k==="close"||k==="end")y=v[v.length-1];else y=v.reduce((s,x)=>s+x,0);
    return {k,n,c,v,y};});
  return {rows:out,ms,cur,name:g?"Group consolidated":e.name};
}
function cash(){
  const M=cfModel(S.ent);
  let h=`<thead><tr><th>${M.cur} '000</th>${M.ms.map(m=>`<th>${ml26(m)}</th>`).join("")}<th>YTD</th></tr></thead><tbody>`;
  for(const r of M.rows)h+=`<tr class="${r.c==="b"?"b":""}${["cfo","net","close","end"].includes(r.k)?" tot":""}"><td>${r.n}</td>${r.v.map(v=>`<td>${f0(v)}</td>`).join("")}<td>${f0(r.y)}</td></tr>`;
  $("tcf").innerHTML=h+"</tbody>";
  $("t-cf").textContent=M.name+" cash flow, January to "+MF[S.m-1]+" 2026";
  // closing cash chart
  const svg=$("c3"),W=svg.clientWidth||600,H=+svg.getAttribute("height"),pt=22,pb=24;
  let vals,labs;
  if(S.ent==="G"){vals=[];labs=[];for(let i=23+S.m-12;i<=23+S.m;i++){vals.push(D.cf.close[i]);labs.push(mlab(i));}}
  else{const c=M.rows.find(r=>r.k==="end");vals=c.v;labs=M.ms.map(ml26);}
  const mx=Math.max(1,...vals),mn=Math.min(0,...vals),rng=mx-mn,y=v=>pt+(mx-v)/rng*(H-pt-pb),gw=W/vals.length,bw=Math.min(34,gw*0.6);
  let s="";
  vals.forEach((v,i)=>{const x=gw*i+gw/2,last=i===vals.length-1;s+=`<rect x="${x-bw/2}" y="${Math.min(y(v),y(0))}" width="${bw}" height="${Math.max(1,Math.abs(y(0)-y(v)))}" fill="${last?"var(--y)":"var(--ink)"}"/>`;
    if(W>480||last)s+=`<text x="${x}" y="${y(Math.max(v,0))-6}" text-anchor="middle" style="font-size:10.5px;font-weight:700">${(Math.round(v/1e5)/10).toFixed(1)}</text>`;
    s+=`<text class="m" x="${x}" y="${H-6}" text-anchor="middle">${labs[i]}</text>`;});
  svg.innerHTML=s;
  $("t-cc").textContent="Closing cash, "+M.cur+"m";
}

/* ---------- balance sheet ---------- */
const LIAB0=D.bsRows.findIndex(r=>r[0]==="Current Debt Facility");
function bsModel(){
  const i=23+S.m,cols=[[i,MN[S.m-1]+"-26"],[i-1,mlab(i-1)],[23,"Dec-25"],[i-12,mlab(i-12)]];
  const rows=D.bsRows.map((r,k)=>{const fl=k>=LIAB0?-1:1;return {n:r[0],b:/^Total/.test(r[0]),v:cols.map(c=>fl*(r[1][c[0]]||0))};});
  return {cols,rows};
}
function bs(){
  const M=bsModel();
  let h=`<thead><tr><th>USD '000</th>${M.cols.map(c=>`<th>${c[1]}</th>`).join("")}<th>Movement in month</th><th>Movement YTD</th></tr></thead><tbody>`;
  for(const r of M.rows){if(r.n==="Total Liabilities"||r.n==="Current Debt Facility"||r.n==="Capital and Reserves"){}
    h+=`<tr class="${r.b?"b":""}${/^Total (Assets|Liabilities|Equity)/.test(r.n)?" tot":""}"><td>${esc(r.n)}</td>${r.v.map(v=>`<td>${f0(v)}</td>`).join("")}<td>${f0(r.v[0]-r.v[1])}</td><td>${f0(r.v[0]-r.v[2])}</td></tr>`;}
  $("tbs").innerHTML=h+"</tbody>";
  $("t-bs").textContent="Consolidated balance sheet, "+MF[S.m-1]+" 2026";
}

/* ---------- render ---------- */
function render(){
  const ms=months();
  const rfOk=true;
  syncSeg("sper",S.per);syncSeg("scmp",S.cmp);
  $("sbiz").value=S.biz;$("smon").value=String(S.m);$("sent").value=S.ent;
  const cv=S.view==="cash",bv=S.view==="bs";
  $("lbiz").hidden=cv||bv;$("lent").hidden=!cv;$("sper").hidden=cv||bv;$("scmp").hidden=cv||bv;
  $("kf").hidden=cv||bv;
  document.querySelectorAll("nav.views button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===S.view?"true":"false"));
  document.querySelectorAll("section.view").forEach(s=>s.classList.toggle("on",s.id==="v-"+S.view));
  const cur=cv?(S.ent==="G"?"USD":D.ent[+S.ent].cur):"USD";
  $("sub").textContent=(cv?MF[S.m-1]+" 2026":perLabel())+" · "+cur+" '000";
  kfig();
  if(S.view==="sum")summary();else if(S.view==="pl")pl();else if(S.view==="rev")revenue();else if(S.view==="cash")cash();else bs();
}
fillSel();
$("sbiz").addEventListener("change",e=>{S.biz=e.target.value;render();});
$("smon").addEventListener("change",e=>{S.m=+e.target.value;render();});
$("sent").addEventListener("change",e=>{S.ent=e.target.value;render();});
seg("sper","per");seg("scmp","cmp");
document.querySelector("nav.views").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S.view=b.dataset.v;render();});
$("tbiz").addEventListener("click",e=>{const r=e.target.closest("tr[data-b]");if(!r)return;S.biz=r.dataset.b;S.view="pl";render();window.scrollTo({top:0});});
$("tpl").addEventListener("click",e=>{if(e.target.closest("td.x")){S.open=!S.open;pl();}});
let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>{if(S.view==="sum"){barChart($("c1"),"nr");barChart($("c2"),"ebitda");}if(S.view==="cash")cash();},120);}).observe(document.body);
render();

/* ---------- downloads ---------- */
function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(()=>e.style.display="none",3500);}
const libs={};
function load(src){if(libs[src])return libs[src];libs[src]=new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete libs[src];ko(new Error("load"));};document.head.appendChild(s);});return libs[src];}
const CDN="https://cdnjs.cloudflare.com/ajax/libs/";
let DL=null;
(async()=>{try{DL=await window.claude.use("downloads");}catch(e){DL=null;}if(DL){$("bx").hidden=false;$("bp").hidden=false;}})();
async function save(name,data){try{await DL.save({filename:name,data});toast("Saved "+name);}catch(e){const c=e&&e.code;if(c==="declined")return;if(c==="rate_limited"){toast("Another download is waiting, try again in a moment");return;}if(c==="host_unavailable"){toast("Open this page in a browser to download");return;}toast("Download not available here");}}
const fname=ext=>"Heroes management accounts "+MN[S.m-1]+"-26."+ext;

/* Excel */
const NUM='#,##0;(#,##0);"-"',PCT='0.0%;(0.0%);"-"';
const HDR=[];for(let i=0;i<36;i++)HDR.push(mlab(i));
const LINES=[...PL.filter(r=>r[0][0]!=="%").map(r=>[r[0],r[1],r[2]]),...OPEX.map(r=>[r[0],r[1],"sub"])];
async function excel(){
  const bx=$("bx");bx.disabled=true;bx.textContent="Preparing...";
  try{
  await load(CDN+"exceljs/4.4.0/exceljs.min.js");
  const wb=new ExcelJS.Workbook();wb.creator="Management accounts";wb.calcProperties.fullCalcOnLoad=true;
  const ink="FF101418",yel="FFFFD84A",soft="FFF3F5F7",mut="FF5B6670";
  const font={name:"Arial",size:10};
  const W=(ws,widths)=>widths.forEach((w,i)=>ws.getColumn(i+1).width=w);
  const hdrRow=(r)=>{r.eachCell(c=>{c.font={...font,bold:true,color:{argb:"FFFFFFFF"}};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:ink}};c.alignment={horizontal:c.col===1?"left":"right"};});};
  const pl_=wb.addWorksheet("P&L",{views:[{showGridLines:false}],properties:{tabColor:{argb:ink}}});
  const sm=wb.addWorksheet("Summary",{views:[{showGridLines:false}],properties:{tabColor:{argb:ink}}});
  const cf=wb.addWorksheet("Cash flow",{views:[{showGridLines:false}],properties:{tabColor:{argb:"FF5B6670"}}});
  const bsw=wb.addWorksheet("Balance sheet",{views:[{showGridLines:false,state:"frozen",xSplit:1,ySplit:3}],properties:{tabColor:{argb:"FF5B6670"}}});
  const da=wb.addWorksheet("Data",{properties:{tabColor:{argb:"FFC9D0D6"}}});
  const li=wb.addWorksheet("Lists",{state:"hidden"});
  const cd=wb.addWorksheet("CF data",{properties:{tabColor:{argb:"FFC9D0D6"}}});

  // Lists
  li.getCell("A1").value="Business";li.getCell("B1").value="Code";li.getCell("C1").value="Month";li.getCell("D1").value="Period";li.getCell("E1").value="Compare";li.getCell("F1").value="Type";li.getCell("G1").value="Entity";li.getCell("H1").value="Key";
  BIZ.forEach((b,i)=>{li.getCell(i+2,1).value=NAMES[b];li.getCell(i+2,2).value=b;});
  for(let m=1;m<=LASTM;m++)li.getCell(m+1,3).value=ml26(m);
  ["Month","Quarter","YTD"].forEach((v,i)=>li.getCell(i+2,4).value=v);
  [["Budget","B"],["Reforecast","R"],["Prior year","A"]].forEach((v,i)=>{li.getCell(i+2,5).value=v[0];li.getCell(i+2,6).value=v[1];});
  const ENTS=[["Group consolidated","G"],...D.ent.map((e,i)=>[e.name+" ("+e.cur+")",String(i)])];
  ENTS.forEach((e,i)=>{li.getCell(i+2,7).value=e[0];li.getCell(i+2,8).value=e[1];});

  // Data sheet, '000
  const dh=da.addRow(["Key",...HDR]);hdrRow(dh);da.getColumn(1).width=22;
  const put=(key,arr)=>{const r=da.addRow([key,...arr.map(v=>v==null?null:Math.round(v)/1000)]);for(let c=2;c<=37;c++)r.getCell(c).numFmt='#,##0.0;(#,##0.0);"-"';};
  const keys=[...LINES.map(x=>x[0]),"gross","ret","gift","promo"];
  for(const b of BIZ){for(const l of keys){
    put(b+"|"+l+"|A",(D.A[b][l]||[]).concat([null,null]));
    const bu=new Array(24).fill(null),rf=new Array(24).fill(null);
    for(let m=1;m<=12;m++){bu.push(budM(b,l,m));rf.push(m<5?(m<=LASTM?actM(b,l,m):null):rfM(b,l,m));}
    put(b+"|"+l+"|B",bu);put(b+"|"+l+"|R",rf);
  }}
  da.views=[{state:"frozen",xSplit:1,ySplit:1}];

  // P&L sheet
  W(pl_,[34,14,14,14,11,11,13,3,10,10,10,10]);
  pl_.getCell("A1").value="Management accounts - P&L";pl_.getCell("A1").font={...font,size:16,bold:true};
  const selC=(addr,lab,val,list)=>{const r=pl_.getCell(addr).row;pl_.getCell(r,1).value=lab;pl_.getCell(r,1).font={...font,color:{argb:mut},bold:true};const c=pl_.getCell(addr);c.value=val;c.font={...font,bold:true};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:yel}};c.dataValidation={type:"list",allowBlank:false,formulae:[list],showErrorMessage:true};c.alignment={horizontal:"left"};};
  selC("B3","Business",NAMES[S.biz],"Lists!$A$2:$A$"+(BIZ.length+1));
  selC("B4","Month",ml26(S.m),"Lists!$C$2:$C$"+(LASTM+1));
  selC("B5","Period",{M:"Month",Q:"Quarter",Y:"YTD"}[S.per],"Lists!$D$2:$D$4");
  selC("B6","Compare",CL[S.cmp],"Lists!$E$2:$E$4");
  pl_.getCell("D3").value="Pick from the yellow cells";pl_.getCell("D3").font={...font,italic:true,color:{argb:mut}};
  // helpers (hidden col I..L)
  const ms=months(),endCol=23+S.m+2,stCol=23+ms[0]+2,ctype={B:"B",R:"R",P:"A"}[S.cmp],sh=S.cmp==="P"?12:0;
  const H=(a,f,r)=>{pl_.getCell(a).value={formula:f,result:r};};
  pl_.getCell("I2").value="code";pl_.getCell("J2").value="end col";pl_.getCell("K2").value="start col";pl_.getCell("L2").value="cmp type";pl_.getCell("M2").value="shift";
  H("I3","INDEX(Lists!$B:$B,MATCH($B$3,Lists!$A:$A,0))",S.biz);
  H("J3","MATCH($B$4,Data!$1:$1,0)",endCol);
  H("K3",'IF($B$5="Month",J3,IF($B$5="Quarter",J3-MOD(J3-26,3),J3-(J3-26)))',stCol);
  H("L3","INDEX(Lists!$F:$F,MATCH($B$6,Lists!$E:$E,0))",ctype);
  H("M3",'IF($B$6="Prior year",12,0)',sh);
  ["I","J","K","L","M"].forEach(c=>pl_.getColumn(c).hidden=true);
  pl_.getCell("A7").value={formula:'$B$3&" - "&IF($B$5="Month",$B$4,IF($B$5="Quarter","Quarter to "&$B$4,"YTD "&$B$4))&" vs "&$B$6&" - USD \'000"',result:NAMES[S.biz]+" - "+perLabel()+" vs "+CL[S.cmp]+" - USD '000"};
  pl_.getCell("A7").font={...font,bold:true,size:12};
  const hr=pl_.getRow(9);hr.values=["$'000","Actual",{formula:"$B$6",result:CL[S.cmp]},"Var","Var %","% of NR",{formula:'$B$6&" % of NR"',result:CL[S.cmp]+" % of NR"}];hdrRow(hr);
  const sumF=(key,typ,shift)=>`IFERROR(SUM(INDEX(Data!$A:$AK,MATCH($I$3&"|${key}|"&${typ},Data!$A:$A,0),$K$3-${shift}):INDEX(Data!$A:$AK,MATCH($I$3&"|${key}|"&${typ},Data!$A:$A,0),$J$3-${shift})),0)`;
  const order=[];for(const p of PL){order.push(p);if(p[2]==="x")OPEX.forEach(o=>order.push([o[0],o[1],"sub"]));}
  let r=10;const pos={};
  for(const [l] of order){pos[l]=r;r++;}
  for(const [l,lab,cls] of order){
    const rr=pos[l],row=pl_.getRow(rr);row.getCell(1).value=lab;
    if(l[0]==="%"){const k=l.slice(1),kr=pos[k],nr=pos.nr;const a=act(S.biz,k),c=cmpv(S.biz,k),na=act(S.biz,"nr"),nc=cmpv(S.biz,"nr");
      row.getCell(2).value={formula:`IFERROR(B${kr}/B${nr},0)`,result:na?a/na:0};
      row.getCell(3).value={formula:`IFERROR(C${kr}/C${nr},0)`,result:(nc&&c!=null)?c/nc:0};
      row.getCell(4).value={formula:`B${rr}-C${rr}`,result:(na?a/na:0)-((nc&&c!=null)?c/nc:0)};
      for(let c2=2;c2<=4;c2++){row.getCell(c2).numFmt=PCT;row.getCell(c2).font={...font,italic:true,color:{argb:mut}};}
      row.getCell(1).font={...font,italic:true,color:{argb:mut}};
      continue;}
    const a=act(S.biz,l),c=cmpv(S.biz,l),na=act(S.biz,"nr"),nc=cmpv(S.biz,"nr");
    row.getCell(2).value={formula:sumF(l,'"A"',0),result:a/1000};
    row.getCell(3).value={formula:sumF(l,"$L$3","$M$3"),result:(c||0)/1000};
    row.getCell(4).value={formula:`B${rr}-C${rr}`,result:(a-(c||0))/1000};
    row.getCell(5).value={formula:`IFERROR(D${rr}/ABS(C${rr}),0)`,result:c?(a-c)/Math.abs(c):0};
    row.getCell(6).value={formula:`IFERROR(B${rr}/B$${pos.nr},0)`,result:na?a/na:0};
    row.getCell(7).value={formula:`IFERROR(C${rr}/C$${pos.nr},0)`,result:(nc&&c!=null)?c/nc:0};
    for(let c2=2;c2<=4;c2++)row.getCell(c2).numFmt=NUM;for(let c2=5;c2<=7;c2++)row.getCell(c2).numFmt=PCT;
    const bold=cls==="b"||cls==="x";
    for(let c2=1;c2<=7;c2++){row.getCell(c2).font={...font,bold,color:{argb:cls==="sub"?mut:ink}};if(bold)row.getCell(c2).border={top:{style:"thin",color:{argb:"FFDFE3E7"}}};}
    if(cls==="sub"){row.getCell(1).alignment={indent:2};row.outlineLevel=1;}
    if(l==="ebitda")for(let c2=1;c2<=7;c2++)row.getCell(c2).fill={type:"pattern",pattern:"solid",fgColor:{argb:yel}};
  }
  pl_.properties.outlineProperties={summaryBelow:false};
  pl_.views=[{showGridLines:false,state:"frozen",ySplit:9}];

  // Summary sheet: by business, follows P&L selectors
  W(sm,[24,13,13,13,13,10,13,13,13]);
  sm.getCell("A1").value="Management accounts - summary by business";sm.getCell("A1").font={...font,size:16,bold:true};
  sm.getCell("A2").value={formula:"'P&L'!A7",result:perLabel()+" vs "+CL[S.cmp]};sm.getCell("A2").font={...font,color:{argb:mut}};
  sm.getCell("A3").value="Change month, period and comparison in the P&L tab";sm.getCell("A3").font={...font,italic:true,color:{argb:mut}};
  const sh2=sm.getRow(5);sh2.values=["Business","Net revenue",{formula:"'P&L'!$B$6",result:CL[S.cmp]},"Var","PC3","PC3 %","EBITDA",{formula:"'P&L'!$B$6",result:CL[S.cmp]},"Var"];hdrRow(sh2);
  const sF=(code,key,typ,shift)=>`IFERROR(SUM(INDEX(Data!$A:$AK,MATCH("${code}|${key}|"&${typ},Data!$A:$A,0),'P&L'!$K$3-${shift}):INDEX(Data!$A:$AK,MATCH("${code}|${key}|"&${typ},Data!$A:$A,0),'P&L'!$J$3-${shift})),0)`;
  BIZ.forEach((b,i)=>{const rr=6+i,row=sm.getRow(rr);row.getCell(1).value=NAMES[b];
    const nr=act(b,"nr"),cn=cmpv(b,"nr")||0,p3=act(b,"pc3"),eb=act(b,"ebitda"),ce=cmpv(b,"ebitda")||0;
    row.getCell(2).value={formula:sF(b,"nr",'"A"',0),result:nr/1000};
    row.getCell(3).value={formula:sF(b,"nr","'P&L'!$L$3","'P&L'!$M$3"),result:cn/1000};
    row.getCell(4).value={formula:`B${rr}-C${rr}`,result:(nr-cn)/1000};
    row.getCell(5).value={formula:sF(b,"pc3",'"A"',0),result:p3/1000};
    row.getCell(6).value={formula:`IFERROR(E${rr}/B${rr},0)`,result:nr?p3/nr:0};
    row.getCell(7).value={formula:sF(b,"ebitda",'"A"',0),result:eb/1000};
    row.getCell(8).value={formula:sF(b,"ebitda","'P&L'!$L$3","'P&L'!$M$3"),result:ce/1000};
    row.getCell(9).value={formula:`G${rr}-H${rr}`,result:(eb-ce)/1000};
    for(let c=2;c<=9;c++)row.getCell(c).numFmt=c===6?PCT:NUM;
    for(let c=1;c<=9;c++){row.getCell(c).font={...font,bold:b==="Group"};row.getCell(c).border={bottom:{style:"thin",color:{argb:"FFDFE3E7"}}};}
  });

  // CF data: key ent|rowno ; label in B ; months Jan..Oct-26 in C..L
  const cdh=cd.addRow(["Key","Line",...Array.from({length:LASTM},(_,i)=>ml26(i+1))]);hdrRow(cdh);cd.getColumn(1).width=10;cd.getColumn(2).width=30;
  const ents=["G",...D.ent.map((_,i)=>String(i))];
  const saveM=S.m;S.m=LASTM;
  for(const e of ents){const M=cfModel(e);M.rows.forEach((x,i)=>{const rr=cd.addRow([e+"|"+(i+1),x.n,...x.v.map(v=>Math.round(v)/1000)]);for(let c=3;c<=2+LASTM;c++)rr.getCell(c).numFmt='#,##0.0;(#,##0.0);"-"';});}
  S.m=saveM;
  // Cash flow sheet
  W(cf,[32,...new Array(LASTM+1).fill(11)]);
  cf.getCell("A1").value="Cash flow by entity";cf.getCell("A1").font={...font,size:16,bold:true};
  cf.getCell("A3").value="Entity";cf.getCell("A3").font={...font,bold:true,color:{argb:mut}};
  const curName=S.ent==="G"?ENTS[0][0]:ENTS[+S.ent+1][0];
  const ec=cf.getCell("B3");ec.value=curName;ec.font={...font,bold:true};ec.fill={type:"pattern",pattern:"solid",fgColor:{argb:yel}};ec.dataValidation={type:"list",allowBlank:false,formulae:["Lists!$G$2:$G$"+(ENTS.length+1)]};
  cf.mergeCells("B3:E3");
  cf.getCell("A4").value="Group in USD '000; entities in local currency '000 (NetSuite)";cf.getCell("A4").font={...font,italic:true,color:{argb:mut}};
  cf.getCell("P3").value={formula:"INDEX(Lists!$H:$H,MATCH($B$3,Lists!$G:$G,0))",result:S.ent};cf.getColumn("P").hidden=true;
  const ch2=cf.getRow(6);ch2.values=["",...Array.from({length:LASTM},(_,i)=>ml26(i+1)),"YTD"];hdrRow(ch2);
  const Mc=cfModel(S.ent);const MS=(()=>{const s=S.m;S.m=LASTM;const x=cfModel(S.ent);S.m=s;return x;})();
  for(let i=1;i<=19;i++){const rr=6+i,row=cf.getRow(rr),x=MS.rows[i-1];
    const key=`$P$3&"|${i}"`;
    row.getCell(1).value={formula:`IFERROR(INDEX('CF data'!$B:$B,MATCH(${key},'CF data'!$A:$A,0)),"")`,result:x?x.n:""};
    for(let m=1;m<=LASTM;m++){const col=m+2;row.getCell(m+1).value={formula:`IFERROR(INDEX('CF data'!$A:$Z,MATCH(${key},'CF data'!$A:$A,0),${col}),"")`,result:x?Math.round(x.v[m-1])/1000:""};row.getCell(m+1).numFmt=NUM;}
    const L=String.fromCharCode(65+LASTM);
    row.getCell(LASTM+2).value={formula:`IF(A${rr}="","",IF(OR(A${rr}="Opening cash"),B${rr},IF(A${rr}="Closing cash",${L}${rr},SUM(B${rr}:${L}${rr}))))`,result:x?Math.round(x.y)/1000:""};
    row.getCell(LASTM+2).numFmt=NUM;
    const b=x&&x.c==="b";for(let c=1;c<=LASTM+2;c++)row.getCell(c).font={...font,bold:b};
  }
  cf.views=[{showGridLines:false,state:"frozen",xSplit:1,ySplit:6}];

  // Balance sheet: all months
  bsw.getCell("A1").value="Consolidated balance sheet - USD '000";bsw.getCell("A1").font={...font,size:16,bold:true};
  const bh=bsw.getRow(3);bh.values=["",...D.months.map((_,i)=>mlab(i))];hdrRow(bh);bsw.getColumn(1).width=36;for(let c=2;c<=LAST+1;c++)bsw.getColumn(c).width=10;
  D.bsRows.forEach((x,k)=>{const fl=k>=LIAB0?-1:1,row=bsw.getRow(4+k);row.getCell(1).value=x[0];x[1].forEach((v,i)=>{const c=row.getCell(i+2);c.value=fl*(v||0)/1000;c.numFmt=NUM;});const b=/^Total/.test(x[0]);for(let c=1;c<=LAST+1;c++)row.getCell(c).font={...font,bold:b};});

  [pl_,sm,cf,bsw,da,cd].forEach(ws=>ws.eachRow(r=>r.eachCell(c=>{if(!c.font)c.font=font;})));
  const buf=await wb.xlsx.writeBuffer();
  await save(fname("xlsx"),new Blob([buf]));
  }catch(e){toast("Could not build the Excel file");console.error(e);}
  finally{bx.disabled=false;bx.textContent="Download Excel";}
}

/* PDF */
async function pdf(){
  const bp=$("bp");bp.disabled=true;bp.textContent="Preparing...";
  try{
  await load(CDN+"jspdf/2.5.1/jspdf.umd.min.js");await load(CDN+"jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
  const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:"landscape",unit:"pt",format:"a4"});
  const INK=[16,20,24],MUT=[91,102,112],Y=[255,216,74];
  const title=(t,s)=>{doc.setFont("helvetica","bold");doc.setFontSize(18);doc.setTextColor(...INK);doc.text(t,40,46);doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(...MUT);doc.text(s,40,62);};
  const tbl=(head,body,opts)=>doc.autoTable(Object.assign({head:[head],body,startY:76,theme:"plain",styles:{font:"helvetica",fontSize:8.5,cellPadding:3,textColor:INK,lineColor:[223,227,231],lineWidth:{bottom:.5}},headStyles:{fontStyle:"bold",textColor:MUT,lineColor:INK,lineWidth:{bottom:.8}},columnStyles:{0:{halign:"left"}},
    didParseCell:d=>{if(d.column.index>0)d.cell.styles.halign="right";const raw=d.row.raw;if(d.section==="body"&&raw&&raw._b)d.cell.styles.fontStyle="bold";if(d.section==="body"&&raw&&raw._p){d.cell.styles.textColor=MUT;d.cell.styles.fontStyle="italic";}if(d.section==="body"&&raw&&raw._y)d.cell.styles.fillColor=Y;}},opts||{}));
  const mk=(arr,f)=>{Object.assign(arr,f||{});return arr;};
  const cl=CL[S.cmp];
  // summary
  title("Management accounts - summary by business",perLabel()+" vs "+cl.toLowerCase()+"  ·  USD '000");
  tbl(["Business","Net revenue",cl,"Var","PC3","PC3 %","EBITDA",cl,"Var"],BIZ.map(b=>{const nr=act(b,"nr"),cn=cmpv(b,"nr"),p3=act(b,"pc3"),eb=act(b,"ebitda"),ce=cmpv(b,"ebitda");return mk([NAMES[b],f0(nr),f0(cn),cn==null?"-":f0(nr-cn),f0(p3),fp(rt_(p3,nr)),f0(eb),f0(ce),ce==null?"-":f0(eb-ce)],{_b:b==="Group"});}));
  // P&L
  doc.addPage();const b=S.biz,nrA=act(b,"nr"),nrC=cmpv(b,"nr");
  title(NAMES[b]+" P&L",perLabel()+" vs "+cl.toLowerCase()+"  ·  USD '000");
  const body=[];for(const [l,lab,cls] of PL){
    if(l[0]==="%"){const k=l.slice(1),a=act(b,k),c=cmpv(b,k);body.push(mk([lab,fp(nrA?a/nrA:null),fp(c!=null&&nrC?c/nrC:null),"","","",""],{_p:1}));continue;}
    const a=act(b,l),c=cmpv(b,l),v=c==null?null:a-c;
    body.push(mk([lab,f0(a),f0(c),f0(v),fp(c?v/Math.abs(c):null),fp(nrA?a/nrA:null),fp(c!=null&&nrC?c/nrC:null)],{_b:cls==="b"||cls==="x",_y:l==="ebitda"}));
    if(cls==="x")for(const [k,n] of OPEX){const a2=act(b,k),c2=cmpv(b,k),v2=c2==null?null:a2-c2;body.push(["   "+n,f0(a2),f0(c2),f0(v2),fp(c2?v2/Math.abs(c2):null),fp(nrA?a2/nrA:null),fp(c2!=null&&nrC?c2/nrC:null)]);}
  }
  tbl(["USD '000","Actual",cl,"Var","Var %","% of NR",cl+" % of NR"],body,{styles:{font:"helvetica",fontSize:8,cellPadding:2.2,textColor:INK,lineColor:[223,227,231],lineWidth:{bottom:.5}}});
  // cash flow
  doc.addPage();const M=cfModel(S.ent);
  title(M.name+" cash flow","January to "+MF[S.m-1]+" 2026  ·  "+M.cur+" '000"+(S.ent==="G"?"":"  ·  NetSuite"));
  tbl(["",...M.ms.map(ml26),"YTD"],M.rows.map(r=>mk([r.n,...r.v.map(f0),f0(r.y)],{_b:r.c==="b"})));
  // BS
  doc.addPage();const B=bsModel();
  title("Consolidated balance sheet",MF[S.m-1]+" 2026  ·  USD '000");
  tbl(["",...B.cols.map(c=>c[1]),"Movement in month","Movement YTD"],B.rows.map(r=>mk([r.n,...r.v.map(f0),f0(r.v[0]-r.v[1]),f0(r.v[0]-r.v[2])],{_b:r.b})),{styles:{font:"helvetica",fontSize:7.6,cellPadding:1.8,textColor:INK,lineColor:[223,227,231],lineWidth:{bottom:.5}}});
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(...MUT);doc.text("Heroes management accounts  ·  "+i+" / "+n,40,doc.internal.pageSize.getHeight()-20);}
  await save(fname("pdf"),new Blob([doc.output("arraybuffer")]));
  }catch(e){toast("Could not build the PDF");console.error(e);}
  finally{bp.disabled=false;bp.textContent="Download PDF";}
}
$("bx").addEventListener("click",()=>{if(DL)excel();});
$("bp").addEventListener("click",()=>{if(DL)pdf();});
})();
