(function(){
"use strict";
const D=JSON.parse(document.getElementById("data").textContent);
const $=id=>document.getElementById(id);
const MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MF=["January","February","March","April","May","June","July","August","September","October","November","December"];
const NAMES={Group:"Group",TUT:"Tutti Bambini",SMO:"SMO",BOB:"Boba",BUG:"BUG",TRU:"Trunki",BUZ:"BUZZ",ILT:"ILT",Tail:"Tail",HoldCo:"HoldCo"};
const BIZ=D.biz,LASTM=10,I0=12; // index of Jan-26 in D.months
const S={biz:"Group",m:LASTM,per:"M",cmp:"B",cur:"GBP",view:"sum",ent:"G",open:false};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SYM=()=>S.cur==="USD"?"$":"£";
function f0(v){if(v==null||isNaN(v))return "-";const r=Math.round(v/1000);if(r===0)return "-";const s=Math.abs(r).toLocaleString("en-GB");return r<0?"("+s+")":s;}
function fp(v){if(v==null||!isFinite(v))return "-";const r=Math.round(v*1000)/10;if(r===0)return "-";return r<0?"("+Math.abs(r).toFixed(1)+"%)":r.toFixed(1)+"%";}
function fpts(v){if(v==null||!isFinite(v))return "-";const r=Math.round(v*1000)/10;if(r===0)return "-";return r<0?"("+Math.abs(r).toFixed(1)+" pts)":r.toFixed(1)+" pts";}
function fm(v){const a=Math.abs(v),sg=v<0?"-":"";if(a<1e6)return sg+SYM()+Math.round(a/1000).toLocaleString("en-GB")+"k";return sg+SYM()+(a/1e6).toFixed(1)+"m";}
const rt=(a,n)=>(n==null||a==null||Math.abs(n)<10000)?null:a/n;
const mlab=i=>MN[i%12]+"-"+String(25+Math.floor(i/12)).padStart(2,"0");
const ml26=m=>MN[m-1]+"-26";
const fxA=i=>S.cur==="USD"?D.avg[Math.min(i,D.avg.length-1)]:1;            // P&L / flows, by month index
const fxC=m=>S.cur==="USD"?D.close[m]:1;          // balance sheet, by "YYYY-MM"

/* ---------- period maths ---------- */
function months(){const m=S.m;if(S.per==="M")return [m];const s=S.per==="Q"?Math.floor((m-1)/3)*3+1:1;const a=[];for(let i=s;i<=m;i++)a.push(i);return a;}
const actI=(b,l,i)=>{const a=D.A[b]&&D.A[b][l];return a&&i>=0&&a[i]!=null?a[i]*fxA(i):0;};
function planM(src,b,l,m){const a=src[b]&&src[b][l];if(!a)return null;const v=a[m-1];return v==null?null:v*fxA(I0+m-1);}
const budM=(b,l,m)=>planM(D.B,b,l,m);
const rfM=(b,l,m)=>m<5?actI(b,l,I0+m-1):planM(D.R,b,l,m);
const act=(b,l)=>months().reduce((s,m)=>s+actI(b,l,I0+m-1),0);
function cmpv(b,l,c){c=c||S.cmp;const ms=months();if(c==="P")return ms.reduce((s,m)=>s+actI(b,l,I0+m-13),0);let s=0,any=false;for(const m of ms){const v=c==="B"?budM(b,l,m):rfM(b,l,m);if(v!=null){s+=v;any=true;}}return any?s:null;}
const CL={B:"Budget",R:"Reforecast",P:"Prior year"};
function perLabel(){const m=S.m;if(S.per==="M")return MF[m-1]+" 2026";if(S.per==="Q")return "Q"+(Math.floor((m-1)/3)+1)+" 2026 to "+MN[m-1];return "Year to "+MF[m-1]+" 2026";}

/* ---------- P&L rows ---------- */
const OPEX=[["wh","Warehouse / 3PL"],["onc","Other non-allocated COGS"],["per","Staff costs"],["con","Professional & consultancy"],["aud","Audit & tax compliance"],["sys","Systems & software"],["erp","ERP & systems infrastructure"],["off","Office"],["ins","Insurance"],["npd","New product development"],["te","Travel & entertainment"],["gmk","Group marketing & PR"],["bank","Bank charges"],["misc","Miscellaneous"]];
const PL=[["nr","Net revenue","b"],["cogs","Inventory cost"],["pc1","PC1","b"],["comm","Commission"],["ful","Fulfilment"],["sto","Storage"],["pc2","PC2","b"],["mkt","Marketing"],["pc3","PC3","b"],["opex","Overheads","x"],["ebitda","Adjusted EBITDA","h"],["exc","Exceptional items"],["int","Interest"],["oth","D&A, FX, tax and other"],["ni","Net income","b"]];

/* ---------- selectors ---------- */
function fillSel(){
  $("sbiz").innerHTML=BIZ.map(b=>`<option value="${b}">${esc(NAMES[b])}</option>`).join("");
  let o="";for(let m=LASTM;m>=1;m--)o+=`<option value="${m}">${MF[m-1]} 2026</option>`;$("smon").innerHTML=o;
  $("sent").innerHTML=`<option value="G">Group</option>`+D.ent.map((e,i)=>`<option value="${i}">${esc(e.name)}</option>`).join("");
}
function seg(id,key){$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S[key]=b.dataset.v;render();});}
function syncSeg(id,v){[...$(id).querySelectorAll("button")].forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v?"true":"false"));}

/* ---------- lead figures ---------- */
function vsTxt(a,x){if(x==null)return "";const d=a-x;return (d>=0?"+":"-")+SYM()+Math.abs(Math.round(d/1000)).toLocaleString("en-GB")+"k vs "+CL[S.cmp].toLowerCase();}
function lead(){
  const b=S.biz,nr=act(b,"nr"),pc3=act(b,"pc3"),eb=act(b,"ebitda");
  const mk=ml(S.m),cash=D.bs[mk].cash*fxC(mk);
  $("kf").innerHTML=
   `<div><div class="k">Adjusted EBITDA</div><div class="v">${fm(eb)}</div><div class="d">${vsTxt(eb,cmpv(b,"ebitda"))}</div></div>`+
   `<div><div class="k">Net revenue</div><div class="v">${fm(nr)}</div><div class="d">${vsTxt(nr,cmpv(b,"nr"))}</div></div>`+
   `<div><div class="k">PC3 margin</div><div class="v">${fp(rt(pc3,nr))}</div><div class="d">${fm(pc3)} PC3</div></div>`+
   `<div><div class="k">Group cash</div><div class="v">${fm(cash)}</div><div class="d">${MN[S.m-1]}-26 month end</div></div>`;
}
const ml=m=>"2026-"+String(m).padStart(2,"0");

/* ---------- summary ---------- */
function summary(){
  const cl=CL[S.cmp];
  let h=`<thead><tr><th></th><th class="grp" colspan="3">Net revenue</th><th class="grp c" colspan="2">PC3</th><th class="grp c" colspan="3">Adjusted EBITDA</th></tr><tr><th>${SYM()}'000</th><th>Actual</th><th>${cl}</th><th>Var</th><th class="c">Actual</th><th>%</th><th class="c">Actual</th><th>${cl}</th><th>Var</th></tr></thead><tbody>`;
  for(const b of BIZ){
    const nr=act(b,"nr"),cn=cmpv(b,"nr"),p3=act(b,"pc3"),eb=act(b,"ebitda"),ce=cmpv(b,"ebitda");
    h+=`<tr class="click${b==="Group"?" b":""}${b===S.biz&&b!=="Group"?" sel":""}" data-b="${b}"><td>${esc(NAMES[b])}</td><td>${f0(nr)}</td><td>${f0(cn)}</td><td>${cn==null?"-":f0(nr-cn)}</td><td class="c">${f0(p3)}</td><td>${fp(rt(p3,nr))}</td><td class="c">${f0(eb)}</td><td>${f0(ce)}</td><td>${ce==null?"-":f0(eb-ce)}</td></tr>`;
    if(b==="Group")h+="";
  }
  $("tbiz").innerHTML=h+"</tbody>";
  $("t-biz").textContent="By business";
  $("t-ch1").textContent=(S.biz==="Group"?"Net revenue":NAMES[S.biz]+" net revenue")+", "+SYM()+"m";
  $("t-ch2").textContent=(S.biz==="Group"?"Adjusted EBITDA":NAMES[S.biz]+" adjusted EBITDA")+", "+SYM()+"m";
  $("lg1").innerHTML=`<span><i style="background:var(--g)"></i>2026</span><span><i style="background:var(--py)"></i>2025</span><span><i class="t" style="background:var(--t)"></i>${S.cmp==="R"?"Reforecast":"Budget"} 2026</span>`;
  barChart($("c1"),"nr");barChart($("c2"),"ebitda");
}
function barChart(svg,l){
  const b=S.biz,W=svg.clientWidth||600,H=+svg.getAttribute("height"),pt=18,pb=22;
  const a=[],p=[],t=[];
  for(let m=1;m<=12;m++){a.push(m<=LASTM?actI(b,l,I0+m-1):null);p.push(actI(b,l,m-1));t.push(S.cmp==="R"?(m>=5?planM(D.R,b,l,m):null):budM(b,l,m));}
  const all=[...a,...p,...t].filter(v=>v!=null);const mx=Math.max(0,...all),mn=Math.min(0,...all),rng=(mx-mn)||1;
  const y=v=>pt+(mx-v)/rng*(H-pt-pb),gw=W/12,bw=Math.min(15,gw*0.3);
  let s=`<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="#c8cdca"/>`;
  for(let i=0;i<12;i++){
    const x=gw*i+gw/2;
    const r=(v,xx,fill)=>{if(v==null)return "";const y0=y(0),y1=y(v);return `<rect x="${xx}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" fill="${fill}"/>`;};
    s+=r(p[i],x-bw-1,"var(--py)")+r(a[i],x+1,i===S.m-1?"var(--ink)":"var(--g)");
    if(t[i]!=null)s+=`<line x1="${x-bw-4}" x2="${x+bw+4}" y1="${y(t[i])}" y2="${y(t[i])}" stroke="var(--t)" stroke-width="2"/>`;
    if(a[i]!=null&&W>480){const v=a[i],top=Math.max(v,t[i]==null?v:Math.max(v,t[i]));s+=`<text x="${x+1+bw/2}" y="${v>=0?y(top)-5:y(v)+12}" text-anchor="middle" style="font-size:10.5px;font-weight:600">${(Math.abs(v)<5e4?"":(v<0?"-":"")+(Math.abs(v)/1e6).toFixed(1))}</text>`;}
    s+=`<text class="m" x="${x}" y="${H-5}" text-anchor="middle">${MN[i]}</text>`;
  }
  svg.innerHTML=s;
}

/* ---------- P&L ---------- */
function pl(){
  const b=S.biz,cl=CL[S.cmp],nrA=act(b,"nr"),nrC=cmpv(b,"nr");
  let h=`<thead><tr><th>${SYM()}'000</th><th>Actual</th><th>${cl}</th><th>Var</th><th>Var %</th><th class="c">% of NR</th><th>${cl}</th></tr></thead><tbody>`;
  const row=(l,lab,cls)=>{
    const a=act(b,l),c=cmpv(b,l),v=c==null?null:a-c;const vp=(c==null||!c)?null:v/Math.abs(c);
    const k=cls==="h"?"b hl":cls==="x"?"b":cls||"";
    return `<tr class="${k}"><td${cls==="x"?` class="x${S.open?" open":""}"`:""}>${lab}</td><td>${f0(a)}</td><td>${f0(c)}</td><td>${f0(v)}</td><td>${fp(vp)}</td><td class="c">${fp(rt(a,nrA))}</td><td>${fp(c==null?null:rt(c,nrC))}</td></tr>`;
  };
  for(const [l,lab,cls] of PL){h+=row(l,lab,cls);if(cls==="x"&&S.open)for(const [k,n] of OPEX)h+=row(k,n,"sub");}
  $("tpl").innerHTML=h+"</tbody>";
  $("t-pl").textContent=(b==="Group"?"Group":NAMES[b])+" P&L, "+perLabel();
}

/* ---------- revenue ---------- */
function revenue(){
  const b=S.biz,ms=months(),ch=D.ch[b]||{};
  const sumc=(c,k)=>ms.reduce((s,m)=>s+((ch[c]&&ch[c][k]?ch[c][k][m-1]:0)*fxA(I0+m-1)),0);
  let ck=Object.keys(ch).map(c=>({c,nr:sumc(c,"nr"),pc1:sumc(c,"pc1"),pc2:sumc(c,"pc2"),pc3:sumc(c,"pc3")})).filter(x=>Math.abs(x.nr)>=500||Math.abs(x.pc3)>=500);
  ck.sort((x,y)=>x.c==="Unallocated"?1:y.c==="Unallocated"?-1:y.nr-x.nr);
  const pos=ck.filter(x=>x.c!=="Unallocated"&&x.nr>0),tot=ck.reduce((s,x)=>s+x.nr,0),mx=Math.max(1,...pos.map(x=>x.nr));
  $("chb").innerHTML=`<div class="rows">`+pos.map(x=>`<div class="rw"><div>${esc(x.c)}</div><div class="bar"><b style="width:${x.nr/mx*100}%"></b></div><div class="n">${f0(x.nr)}</div><div class="s">${fp(rt(x.nr,tot))}</div></div>`).join("")+`</div>`;
  $("t-chb").textContent="Net revenue by channel, "+SYM()+"'000";
  let c=`<thead><tr><th>${SYM()}'000</th><th>Net revenue</th><th>PC1 %</th><th>PC2 %</th><th>PC3 %</th><th>PC3</th></tr></thead><tbody>`;
  const T={nr:0,pc1:0,pc2:0,pc3:0};
  for(const x of ck){for(const k in T)T[k]+=x[k];c+=`<tr><td>${esc(x.c)}</td><td>${f0(x.nr)}</td><td>${fp(rt(x.pc1,x.nr))}</td><td>${fp(rt(x.pc2,x.nr))}</td><td>${fp(rt(x.pc3,x.nr))}</td><td>${f0(x.pc3)}</td></tr>`;}
  c+=`<tr class="b tot"><td>Total</td><td>${f0(T.nr)}</td><td>${fp(rt(T.pc1,T.nr))}</td><td>${fp(rt(T.pc2,T.nr))}</td><td>${fp(rt(T.pc3,T.nr))}</td><td>${f0(T.pc3)}</td></tr>`;
  $("tch").innerHTML=c+"</tbody>";
  $("t-tch").textContent="Margin by channel, "+perLabel();
  const L=[["gross","Gross sales"],["promo","Discounts & promotions"],["ret","Refunds & chargebacks"],["nr","Net revenue"]];
  let g=`<thead><tr><th>${SYM()}'000</th><th>Actual</th><th>Prior year</th><th>Var</th><th>Var %</th></tr></thead><tbody>`;
  for(const [k,n] of L){const a=act(b,k),p=cmpv(b,k,"P");g+=`<tr${k==="nr"?' class="b tot"':""}><td>${n}</td><td>${f0(a)}</td><td>${f0(p)}</td><td>${f0(a-p)}</td><td>${fp(p?(a-p)/Math.abs(p):null)}</td></tr>`;}
  $("tgr").innerHTML=g+"</tbody>";
  $("t-gr").textContent="Net revenue bridge vs prior year";
  // NR by business, Jan-26 to selected month
  let n=`<thead><tr><th>${SYM()}'000</th>${Array.from({length:S.m},(_,i)=>`<th>${MN[i]}</th>`).join("")}<th class="c">YTD</th><th>YTD 2025</th><th>Var %</th></tr></thead><tbody>`;
  for(const bb of BIZ){if(bb==="Group")continue;const v=Array.from({length:S.m},(_,i)=>actI(bb,"nr",I0+i));const y=v.reduce((s,x)=>s+x,0),py=Array.from({length:S.m},(_,i)=>actI(bb,"nr",i)).reduce((s,x)=>s+x,0);
    n+=`<tr class="click${bb===S.biz?" sel":""}" data-b="${bb}"><td>${esc(NAMES[bb])}</td>${v.map(x=>`<td>${f0(x)}</td>`).join("")}<td class="c">${f0(y)}</td><td>${f0(py)}</td><td>${fp(py?(y-py)/Math.abs(py):null)}</td></tr>`;}
  const gv=Array.from({length:S.m},(_,i)=>actI("Group","nr",I0+i)),gy=gv.reduce((s,x)=>s+x,0),gp=Array.from({length:S.m},(_,i)=>actI("Group","nr",i)).reduce((s,x)=>s+x,0);
  n+=`<tr class="b tot"><td>Group</td>${gv.map(x=>`<td>${f0(x)}</td>`).join("")}<td class="c">${f0(gy)}</td><td>${f0(gp)}</td><td>${fp(gp?(gy-gp)/Math.abs(gp):null)}</td></tr>`;
  $("tnrm").innerHTML=n+"</tbody>";
}

/* ---------- cash flow ---------- */
const CFG=[["ebitda","Adjusted EBITDA"],["exc","Exceptional items"],["tax","Tax and VAT"],["wc","Working capital"],["cfo","Operating cash flow","b"],["capex","Capex and intangibles"],["cfi","Investing cash flow","b"],["debt","Debt drawn and interest accrued"],["int","Interest charge"],["cff","Financing cash flow","b"],["oth","FX, intercompany and other"],["net","Net change in cash","b"],["open","Opening cash"],["close","Closing cash","b"]];
const CFE=[["ni","Net income"],["ar","Trade receivables"],["inv","Inventory"],["oca","Other current assets"],["ap","Trade payables"],["tax","VAT and sales taxes"],["ocl","Other current liabilities"],["ic","Intercompany"],["cfo","Operating cash flow","b"],["cfi","Investing cash flow","b"],["cff","Financing cash flow","b"],["fx","FX on cash"],["net","Net change in cash","b"],["beg","Opening cash"],["end","Closing cash","b"]];
function cfModel(ent,upto){
  upto=upto||S.m;const g=ent==="G",e=g?null:D.ent[+ent];
  const rows=g?CFG:CFE;
  const get=(k,m)=>{if(g){if(k==="open"||k==="close"){const mk=k==="open"?D.bsm[D.bsm.indexOf(ml(m))-1]:ml(m);return D.cf[k][m-1]*fxC(mk);}return D.cf[k][m-1]*fxA(I0+m-1);}
    return (e.cf[k][m-1]||0)*e.fx[m-1]*fxA(I0+m-1);};
  const ms=[];for(let m=1;m<=upto;m++)ms.push(m);
  const out=rows.map(([k,n,c])=>{const v=ms.map(m=>get(k,m));let y;
    if(k==="open"||k==="beg")y=v[0];else if(k==="close"||k==="end")y=v[v.length-1];else y=v.reduce((s,x)=>s+x,0);return {k,n,c,v,y};});
  return {rows:out,ms,name:g?"Group":e.name};
}
function cash(){
  const M=cfModel(S.ent);
  let h=`<thead><tr><th>${SYM()}'000</th>${M.ms.map(m=>`<th>${MN[m-1]}</th>`).join("")}<th class="c">YTD</th></tr></thead><tbody>`;
  for(const r of M.rows)h+=`<tr class="${r.c==="b"?"b":""}${["cfo","net"].includes(r.k)?" tot":""}${["close","end"].includes(r.k)?" hl":""}"><td>${r.n}</td>${r.v.map(v=>`<td>${f0(v)}</td>`).join("")}<td class="c">${f0(r.y)}</td></tr>`;
  $("tcf").innerHTML=h+"</tbody>";
  $("t-cf").textContent=M.name+" cash flow, 2026";
  const svg=$("c3"),W=svg.clientWidth||400,H=+svg.getAttribute("height"),pt=20,pb=22;
  let vals,labs;
  if(S.ent==="G"){labs=[];vals=[];for(const mk of D.bsm){if(mk>ml(S.m))break;vals.push(D.bs[mk].cash*fxC(mk));labs.push(MN[+mk.slice(5)-1]);}}
  else{vals=M.rows.find(r=>r.k==="end").v;labs=M.ms.map(m=>MN[m-1]);}
  const mx=Math.max(1,...vals),mn=Math.min(0,...vals),rng=mx-mn,y=v=>pt+(mx-v)/rng*(H-pt-pb),gw=W/vals.length,bw=Math.min(26,gw*0.62);
  let s=`<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="#c8cdca"/>`;
  vals.forEach((v,i)=>{const x=gw*i+gw/2,last=i===vals.length-1;s+=`<rect x="${x-bw/2}" y="${Math.min(y(v),y(0))}" width="${bw}" height="${Math.max(1,Math.abs(y(0)-y(v)))}" fill="${last?"var(--ink)":"var(--g2)"}"/>`;
    if(gw>26||last)s+=`<text x="${x}" y="${y(Math.max(v,0))-5}" text-anchor="middle" style="font-size:10.5px;font-weight:600">${(v/1e6).toFixed(1)}</text>`;
    s+=`<text class="m" x="${x}" y="${H-5}" text-anchor="middle">${labs[i]}</text>`;});
  svg.innerHTML=s;
  $("t-cc").textContent="Closing cash, "+SYM()+"m";
}

/* ---------- balance sheet ---------- */
const BSR=[["cash","Cash"],["ar","Trade receivables"],["inv","Inventory"],["oca","Other current assets"],["tca","Current assets","b"],["invst","Investments"],["gw","Goodwill"],["tm","Trademarks and brands"],["ofa","Other intangibles and fixed assets"],["tnca","Non-current assets","b"],["ic","Intercompany, net","b"],["ap","Trade payables"],["aint","Accrued interest"],["apo","Other payables"],["tax","Tax and VAT"],["ocl","Accruals and other"],["tcl","Current liabilities","b"],["debt","Debt facility"],["oltl","Leases, hedging and other"],["tltl","Long-term liabilities","b"],["na","Net assets","h"]];
function bsModel(){
  const mk=ml(S.m),pm=D.bsm[D.bsm.indexOf(mk)-1],cols=[[mk,MN[S.m-1]+"-26"],[pm,mlab(D.months.indexOf(pm))],["2025-12","Dec-25"]];
  const rows=BSR.map(([k,n,c])=>({k,n,c,v:cols.map(x=>D.bs[x[0]][k]*fxC(x[0]))}));
  return {cols,rows};
}
function bs(){
  const M=bsModel();
  let h=`<thead><tr><th>${SYM()}'000</th>${M.cols.map(c=>`<th>${c[1]}</th>`).join("")}<th class="c">Month</th><th>YTD</th></tr></thead><tbody>`;
  for(const r of M.rows)h+=`<tr class="${r.c==="b"?"b":r.c==="h"?"b hl tot":""}"><td>${esc(r.n)}</td>${r.v.map(v=>`<td>${f0(v)}</td>`).join("")}<td class="c">${f0(r.v[0]-r.v[1])}</td><td>${f0(r.v[0]-r.v[2])}</td></tr>`;
  $("tbs").innerHTML=h+"</tbody>";
  $("t-bs").textContent="Group balance sheet, "+MF[S.m-1]+" 2026";
}

/* ---------- render ---------- */
function render(){
  syncSeg("sper",S.per);syncSeg("scmp",S.cmp);syncSeg("scur",S.cur);
  $("sbiz").value=S.biz;$("smon").value=String(S.m);$("sent").value=S.ent;
  const cv=S.view==="cash",bv=S.view==="bs",rv=S.view==="rev";
  $("lbiz").hidden=cv||bv;$("lent").hidden=!cv;$("sper").hidden=cv||bv;$("sep1").hidden=cv||bv;$("scmp").hidden=cv||bv||rv;$("sep2").hidden=cv||bv||rv;
  $("kf").hidden=cv||bv||rv||S.view==="pl";
  document.querySelectorAll("nav.views button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===S.view?"true":"false"));
  document.querySelectorAll("section.view").forEach(s=>s.classList.toggle("on",s.id==="v-"+S.view));
  $("ttl").textContent=(cv||bv)?MF[S.m-1]+" 2026":perLabel();
  $("eb").textContent="Heroes · Management accounts · "+S.cur+" '000";
  lead();
  if(S.view==="sum")summary();else if(S.view==="pl")pl();else if(S.view==="rev")revenue();else if(S.view==="cash")cash();else bs();
}
fillSel();
$("sbiz").addEventListener("change",e=>{S.biz=e.target.value;render();});
$("smon").addEventListener("change",e=>{S.m=+e.target.value;render();});
$("sent").addEventListener("change",e=>{S.ent=e.target.value;render();});
seg("sper","per");seg("scmp","cmp");seg("scur","cur");
document.querySelector("nav.views").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S.view=b.dataset.v;render();});
$("tbiz").addEventListener("click",e=>{const r=e.target.closest("tr[data-b]");if(!r)return;S.biz=r.dataset.b;S.view="pl";render();window.scrollTo({top:0});});
$("tnrm").addEventListener("click",e=>{const r=e.target.closest("tr[data-b]");if(!r)return;S.biz=r.dataset.b;render();});
$("tpl").addEventListener("click",e=>{if(e.target.closest("td.x")){S.open=!S.open;pl();}});
let rtm;new ResizeObserver(()=>{clearTimeout(rtm);rtm=setTimeout(()=>{if(S.view==="sum"){barChart($("c1"),"nr");barChart($("c2"),"ebitda");}if(S.view==="cash")cash();},120);}).observe(document.body);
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
function withCur(c,fn){const o=S.cur;S.cur=c;try{return fn();}finally{S.cur=o;}}

/* Excel */
const NUM='#,##0;(#,##0);"-"',PCT='0.0%;(0.0%);"-"',N1='#,##0.0;(#,##0.0);"-"';
const HDR=[];for(let i=0;i<24;i++)HDR.push(mlab(i));
async function excel(){
  const bx=$("bx");bx.disabled=true;bx.textContent="Preparing...";
  try{
  await load(CDN+"exceljs/4.4.0/exceljs.min.js");
  const wb=new ExcelJS.Workbook();wb.creator="Management accounts";wb.calcProperties.fullCalcOnLoad=true;
  const ink="FF1F2523",g="FF446553",mint="FFEAF0EB",mut="FF6B736F",rule="FFE3E6E4";
  const font={name:"Arial",size:10,color:{argb:ink}};
  const W=(ws,w)=>w.forEach((x,i)=>ws.getColumn(i+1).width=x);
  const hdr=r=>r.eachCell(c=>{c.font={...font,bold:true,color:{argb:"FFFFFFFF"}};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:g}};c.alignment={horizontal:c.col===1?"left":"right"};});
  const pick=c=>{c.font={...font,bold:true};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:mint}};c.border={bottom:{style:"thin",color:{argb:g}}};c.alignment={horizontal:"left"};};
  const pl_=wb.addWorksheet("P&L",{views:[{showGridLines:false}],properties:{tabColor:{argb:g}}});
  const sm=wb.addWorksheet("Summary",{views:[{showGridLines:false}],properties:{tabColor:{argb:g}}});
  const cf=wb.addWorksheet("Cash flow",{views:[{showGridLines:false}],properties:{tabColor:{argb:"FF758E77"}}});
  const bsw=wb.addWorksheet("Balance sheet",{views:[{showGridLines:false}],properties:{tabColor:{argb:"FF758E77"}}});
  const da=wb.addWorksheet("Data",{properties:{tabColor:{argb:"FFC9D3CB"}}});
  const cd=wb.addWorksheet("CF data",{properties:{tabColor:{argb:"FFC9D3CB"}}});
  const bd=wb.addWorksheet("BS data",{properties:{tabColor:{argb:"FFC9D3CB"}}});
  const li=wb.addWorksheet("Lists",{state:"hidden"});
  // lists
  li.getRow(1).values=["Business","Code","Month","Period","Compare","Type","Entity","Key","Currency"];
  BIZ.forEach((b,i)=>{li.getCell(i+2,1).value=NAMES[b];li.getCell(i+2,2).value=b;});
  for(let m=1;m<=LASTM;m++)li.getCell(m+1,3).value=ml26(m);
  ["Month","Quarter","YTD"].forEach((v,i)=>li.getCell(i+2,4).value=v);
  [["Budget","B"],["Reforecast","R"],["Prior year","A"]].forEach((v,i)=>{li.getCell(i+2,5).value=v[0];li.getCell(i+2,6).value=v[1];});
  const ENTS=[["Group","G"],...D.ent.map((e,i)=>[e.name,String(i)])];
  ENTS.forEach((e,i)=>{li.getCell(i+2,7).value=e[0];li.getCell(i+2,8).value=e[1];});
  ["GBP","USD"].forEach((v,i)=>li.getCell(i+2,9).value=v);
  // data ('000), both currencies
  hdr(da.addRow(["Key",...HDR]));da.getColumn(1).width=24;
  const LINES=[...PL.map(r=>r[0]),...OPEX.map(r=>r[0]),"gross","promo","ret"];
  const put=(ws,key,arr,n)=>{const r=ws.addRow([key,...arr.map(v=>v==null?null:Math.round(v)/1000)]);for(let c=2;c<=n+1;c++)r.getCell(c).numFmt=N1;};
  for(const cur of ["GBP","USD"])withCur(cur,()=>{for(const b of BIZ)for(const l of LINES){
    put(da,`${b}|${l}|A|${cur}`,Array.from({length:24},(_,i)=>i<22?actI(b,l,i):null),24);
    const bu=new Array(12).fill(null),rf=new Array(12).fill(null);
    for(let m=1;m<=12;m++){bu.push(budM(b,l,m));rf.push(m<5?(m<=LASTM?actI(b,l,I0+m-1):null):planM(D.R,b,l,m));}
    put(da,`${b}|${l}|B|${cur}`,bu,24);put(da,`${b}|${l}|R|${cur}`,rf,24);}});
  da.views=[{state:"frozen",xSplit:1,ySplit:1}];
  // P&L
  W(pl_,[32,13,13,13,10,10,10]);
  pl_.getCell("A1").value="Management accounts - P&L";pl_.getCell("A1").font={name:"Georgia",size:16,bold:true,color:{argb:ink}};
  const sel=(r,lab,val,list)=>{pl_.getCell(r,1).value=lab;pl_.getCell(r,1).font={...font,color:{argb:mut}};const c=pl_.getCell(r,2);c.value=val;pick(c);c.dataValidation={type:"list",allowBlank:false,formulae:[list]};};
  sel(3,"Business",NAMES[S.biz],"Lists!$A$2:$A$"+(BIZ.length+1));
  sel(4,"Month",ml26(S.m),"Lists!$C$2:$C$"+(LASTM+1));
  sel(5,"Period",{M:"Month",Q:"Quarter",Y:"YTD"}[S.per],"Lists!$D$2:$D$4");
  sel(6,"Compare",CL[S.cmp],"Lists!$E$2:$E$4");
  sel(7,"Currency",S.cur,"Lists!$I$2:$I$3");
  const ms=months(),endCol=13+S.m,stCol=13+ms[0],ctype={B:"B",R:"R",P:"A"}[S.cmp],sh=S.cmp==="P"?12:0;
  const H=(a,f,r)=>pl_.getCell(a).value={formula:f,result:r};
  H("I3","INDEX(Lists!$B:$B,MATCH($B$3,Lists!$A:$A,0))",S.biz);
  H("J3","MATCH($B$4,Data!$1:$1,0)",endCol);
  H("K3",'IF($B$5="Month",J3,IF($B$5="Quarter",J3-MOD(J3-14,3),14))',stCol);
  H("L3","INDEX(Lists!$F:$F,MATCH($B$6,Lists!$E:$E,0))",ctype);
  H("M3",'IF($B$6="Prior year",12,0)',sh);
  ["I","J","K","L","M"].forEach(c=>pl_.getColumn(c).hidden=true);
  pl_.getCell("A9").value={formula:'$B$3&" - "&IF($B$5="Month",$B$4,IF($B$5="Quarter","Quarter to "&$B$4,"YTD "&$B$4))&" vs "&$B$6&" - "&$B$7&" \'000"',result:NAMES[S.biz]+" - "+perLabel()+" vs "+CL[S.cmp]+" - "+S.cur+" '000"};
  pl_.getCell("A9").font={...font,bold:true,size:11};
  const hr=pl_.getRow(11);hr.values=["","Actual",{formula:"$B$6",result:CL[S.cmp]},"Var","Var %","% of NR",{formula:'$B$6&" %"',result:CL[S.cmp]+" %"}];hdr(hr);
  const F=(code,key,typ,shift,cs,cur)=>`IFERROR(SUM(INDEX(Data!$A:$Y,MATCH(${code}&"|${key}|"&${typ}&"|"&${cur},Data!$A:$A,0),${cs}$K$3-${shift}):INDEX(Data!$A:$Y,MATCH(${code}&"|${key}|"&${typ}&"|"&${cur},Data!$A:$A,0),${cs}$J$3-${shift})),0)`;
  const order=[];for(const p of PL){order.push(p);if(p[2]==="x")OPEX.forEach(o=>order.push([o[0],o[1],"sub"]));}
  const pos={};order.forEach(([l],i)=>pos[l]=12+i);
  const na=act(S.biz,"nr"),nc=cmpv(S.biz,"nr");
  for(const [l,lab,cls] of order){
    const rr=pos[l],row=pl_.getRow(rr),a=act(S.biz,l),c=cmpv(S.biz,l);
    row.getCell(1).value=lab;
    row.getCell(2).value={formula:F("$I$3",l,'"A"',0,"","$B$7"),result:a/1000};
    row.getCell(3).value={formula:F("$I$3",l,"$L$3","$M$3","","$B$7"),result:(c||0)/1000};
    row.getCell(4).value={formula:`B${rr}-C${rr}`,result:(a-(c||0))/1000};
    row.getCell(5).value={formula:`IFERROR(D${rr}/ABS(C${rr}),0)`,result:c?(a-c)/Math.abs(c):0};
    row.getCell(6).value={formula:`IFERROR(B${rr}/B$${pos.nr},0)`,result:na?a/na:0};
    row.getCell(7).value={formula:`IFERROR(C${rr}/C$${pos.nr},0)`,result:(nc&&c!=null)?c/nc:0};
    for(let k=2;k<=4;k++)row.getCell(k).numFmt=NUM;for(let k=5;k<=7;k++)row.getCell(k).numFmt=PCT;
    const bold=["b","x","h"].includes(cls);
    for(let k=1;k<=7;k++){row.getCell(k).font={...font,bold,color:{argb:cls==="sub"?mut:ink}};row.getCell(k).border={bottom:{style:"thin",color:{argb:rule}}};if(cls==="h")row.getCell(k).fill={type:"pattern",pattern:"solid",fgColor:{argb:mint}};}
    if(cls==="sub"){row.getCell(1).alignment={indent:2};row.outlineLevel=1;}
  }
  pl_.views=[{showGridLines:false,state:"frozen",ySplit:11}];
  // Summary (follows P&L selectors)
  W(sm,[20,13,13,13,13,9,13,13,13]);
  sm.getCell("A1").value="Management accounts - by business";sm.getCell("A1").font={name:"Georgia",size:16,bold:true,color:{argb:ink}};
  sm.getCell("A2").value={formula:"'P&L'!A9",result:""};sm.getCell("A2").font={...font,color:{argb:mut}};
  const s5=sm.getRow(4);s5.values=["","Net revenue",{formula:"'P&L'!$B$6",result:CL[S.cmp]},"Var","PC3","PC3 %","EBITDA",{formula:"'P&L'!$B$6",result:CL[S.cmp]},"Var"];hdr(s5);
  const SF=(b,k,typ,shift)=>F(`"${b}"`,k,typ,shift,"'P&L'!","'P&L'!$B$7");
  BIZ.forEach((b,i)=>{const rr=5+i,row=sm.getRow(rr);row.getCell(1).value=NAMES[b];
    const nr=act(b,"nr"),cn=cmpv(b,"nr")||0,p3=act(b,"pc3"),eb=act(b,"ebitda"),ce=cmpv(b,"ebitda")||0;
    row.getCell(2).value={formula:SF(b,"nr",'"A"',0),result:nr/1000};
    row.getCell(3).value={formula:SF(b,"nr","'P&L'!$L$3","'P&L'!$M$3"),result:cn/1000};
    row.getCell(4).value={formula:`B${rr}-C${rr}`,result:(nr-cn)/1000};
    row.getCell(5).value={formula:SF(b,"pc3",'"A"',0),result:p3/1000};
    row.getCell(6).value={formula:`IFERROR(E${rr}/B${rr},0)`,result:nr?p3/nr:0};
    row.getCell(7).value={formula:SF(b,"ebitda",'"A"',0),result:eb/1000};
    row.getCell(8).value={formula:SF(b,"ebitda","'P&L'!$L$3","'P&L'!$M$3"),result:ce/1000};
    row.getCell(9).value={formula:`G${rr}-H${rr}`,result:(eb-ce)/1000};
    for(let c=2;c<=9;c++)row.getCell(c).numFmt=c===6?PCT:NUM;
    for(let c=1;c<=9;c++){row.getCell(c).font={...font,bold:b==="Group"};row.getCell(c).border={bottom:{style:"thin",color:{argb:rule}}};}});
  // CF data + sheet
  hdr(cd.addRow(["Key","Line",...Array.from({length:LASTM},(_,i)=>ml26(i+1))]));cd.getColumn(1).width=12;cd.getColumn(2).width=32;
  const ents=["G",...D.ent.map((_,i)=>String(i))];
  for(const cur of ["GBP","USD"])withCur(cur,()=>{for(const e of ents){const Mx=cfModel(e,LASTM);Mx.rows.forEach((x,i)=>{const r=cd.addRow([`${e}|${cur}|${i+1}`,x.n,...x.v.map(v=>Math.round(v)/1000)]);for(let c=3;c<=2+LASTM;c++)r.getCell(c).numFmt=N1;});}});
  W(cf,[34,...new Array(LASTM+1).fill(10)]);
  cf.getCell("A1").value="Cash flow";cf.getCell("A1").font={name:"Georgia",size:16,bold:true,color:{argb:ink}};
  cf.getCell("A3").value="Entity";cf.getCell("A3").font={...font,color:{argb:mut}};
  const ec=cf.getCell("B3");ec.value=S.ent==="G"?"Group":D.ent[+S.ent].name;pick(ec);ec.dataValidation={type:"list",allowBlank:false,formulae:["Lists!$G$2:$G$"+(ENTS.length+1)]};cf.mergeCells("B3:E3");
  cf.getCell("A4").value="Currency";cf.getCell("A4").font={...font,color:{argb:mut}};
  const cc=cf.getCell("B4");cc.value=S.cur;pick(cc);cc.dataValidation={type:"list",allowBlank:false,formulae:["Lists!$I$2:$I$3"]};
  cf.getCell("P3").value={formula:"INDEX(Lists!$H:$H,MATCH($B$3,Lists!$G:$G,0))&\"|\"&$B$4",result:S.ent+"|"+S.cur};cf.getColumn("P").hidden=true;
  const ch6=cf.getRow(6);ch6.values=["",...Array.from({length:LASTM},(_,i)=>ml26(i+1)),"YTD"];hdr(ch6);
  const MS=cfModel(S.ent,LASTM);const LC=String.fromCharCode(65+LASTM);
  for(let i=1;i<=15;i++){const rr=6+i,row=cf.getRow(rr),x=MS.rows[i-1];const key=`$P$3&"|${i}"`;
    row.getCell(1).value={formula:`IFERROR(INDEX('CF data'!$B:$B,MATCH(${key},'CF data'!$A:$A,0)),"")`,result:x?x.n:""};
    for(let m=1;m<=LASTM;m++){row.getCell(m+1).value={formula:`IFERROR(INDEX('CF data'!$A:$Z,MATCH(${key},'CF data'!$A:$A,0),${m+2}),"")`,result:x?Math.round(x.v[m-1])/1000:""};row.getCell(m+1).numFmt=NUM;}
    row.getCell(LASTM+2).value={formula:`IF(A${rr}="","",IF(A${rr}="Opening cash",B${rr},IF(A${rr}="Closing cash",${LC}${rr},SUM(B${rr}:${LC}${rr}))))`,result:x?Math.round(x.y)/1000:""};row.getCell(LASTM+2).numFmt=NUM;
    for(let c=1;c<=LASTM+2;c++){row.getCell(c).font={...font,bold:!!(x&&x.c==="b")};row.getCell(c).border={bottom:{style:"thin",color:{argb:rule}}};}}
  cf.views=[{showGridLines:false,state:"frozen",xSplit:1,ySplit:6}];
  // BS data + sheet
  hdr(bd.addRow(["Key","Line",...D.bsm.map(m=>mlab(D.months.indexOf(m)))]));bd.getColumn(1).width=12;bd.getColumn(2).width=32;
  for(const cur of ["GBP","USD"])withCur(cur,()=>BSR.forEach(([k,n],i)=>{const r=bd.addRow([`${cur}|${i+1}`,n,...D.bsm.map(m=>Math.round(D.bs[m][k]*fxC(m))/1000)]);for(let c=3;c<=2+D.bsm.length;c++)r.getCell(c).numFmt=N1;}));
  W(bsw,[34,...new Array(D.bsm.length).fill(10)]);
  bsw.getCell("A1").value="Group balance sheet";bsw.getCell("A1").font={name:"Georgia",size:16,bold:true,color:{argb:ink}};
  bsw.getCell("A3").value="Currency";bsw.getCell("A3").font={...font,color:{argb:mut}};
  const bc=bsw.getCell("B3");bc.value=S.cur;pick(bc);bc.dataValidation={type:"list",allowBlank:false,formulae:["Lists!$I$2:$I$3"]};
  const bh=bsw.getRow(5);bh.values=["",...D.bsm.map(m=>mlab(D.months.indexOf(m)))];hdr(bh);
  BSR.forEach(([k,n,c],i)=>{const rr=6+i,row=bsw.getRow(rr);row.getCell(1).value=n;
    D.bsm.forEach((m,j)=>{row.getCell(j+2).value={formula:`IFERROR(INDEX('BS data'!$A:$Z,MATCH($B$3&"|${i+1}",'BS data'!$A:$A,0),${j+3}),0)`,result:Math.round(D.bs[m][k]*fxC(m))/1000};row.getCell(j+2).numFmt=NUM;});
    for(let x=1;x<=D.bsm.length+1;x++){row.getCell(x).font={...font,bold:!!c};row.getCell(x).border={bottom:{style:"thin",color:{argb:rule}}};if(c==="h")row.getCell(x).fill={type:"pattern",pattern:"solid",fgColor:{argb:mint}};}});
  bsw.views=[{showGridLines:false,state:"frozen",xSplit:1,ySplit:5}];
  const buf=await wb.xlsx.writeBuffer();
  await save(fname("xlsx"),new Blob([buf]));
  }catch(e){toast("Could not build the Excel file");console.error(e);}
  finally{bx.disabled=false;bx.textContent="Excel";}
}

/* PDF */
async function pdf(){
  const bp=$("bp");bp.disabled=true;bp.textContent="Preparing...";
  try{
  await load(CDN+"jspdf/2.5.1/jspdf.umd.min.js");await load(CDN+"jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
  const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:"landscape",unit:"pt",format:"a4"});
  const INK=[31,37,35],MUT=[107,115,111],G=[68,101,83],MINT=[234,240,235],RULE=[227,230,228];
  const title=(t,s)=>{doc.setFont("times","bold");doc.setFontSize(19);doc.setTextColor(...INK);doc.text(t,40,48);doc.setFont("helvetica","normal");doc.setFontSize(9.5);doc.setTextColor(...MUT);doc.text(s,40,64);};
  const st=(fs,cp)=>({font:"helvetica",fontSize:fs||8.5,cellPadding:cp||3,textColor:INK,lineColor:RULE,lineWidth:{bottom:.5}});
  const tbl=(head,body,o)=>doc.autoTable(Object.assign({head:[head],body,startY:80,theme:"plain",styles:st(),headStyles:{fontStyle:"normal",textColor:MUT,lineColor:INK,lineWidth:{bottom:.8}},
    didParseCell:d=>{if(d.column.index>0)d.cell.styles.halign="right";const raw=d.row.raw;if(d.section!=="body"||!raw)return;if(raw._b)d.cell.styles.fontStyle="bold";if(raw._s)d.cell.styles.textColor=MUT;if(raw._h)d.cell.styles.fillColor=MINT;}},o||{}));
  const mk=(a,f)=>Object.assign(a,f||{});const cl=CL[S.cmp],u=S.cur+" '000";
  title("Management accounts",perLabel()+" vs "+cl.toLowerCase()+"  ·  "+u);
  tbl(["","Net revenue",cl,"Var","PC3","PC3 %","EBITDA",cl,"Var"],BIZ.map(b=>{const nr=act(b,"nr"),cn=cmpv(b,"nr"),p3=act(b,"pc3"),eb=act(b,"ebitda"),ce=cmpv(b,"ebitda");return mk([NAMES[b],f0(nr),f0(cn),cn==null?"-":f0(nr-cn),f0(p3),fp(rt(p3,nr)),f0(eb),f0(ce),ce==null?"-":f0(eb-ce)],{_b:b==="Group",_h:b==="Group"});}));
  doc.addPage();const b=S.biz,nrA=act(b,"nr"),nrC=cmpv(b,"nr");
  title((b==="Group"?"Group":NAMES[b])+" P&L",perLabel()+" vs "+cl.toLowerCase()+"  ·  "+u);
  const body=[];const pr=(l,lab,f)=>{const a=act(b,l),c=cmpv(b,l),v=c==null?null:a-c;body.push(mk([lab,f0(a),f0(c),f0(v),fp(c?v/Math.abs(c):null),fp(rt(a,nrA)),fp(c==null?null:rt(c,nrC))],f));};
  for(const [l,lab,cls] of PL){pr(l,lab,{_b:["b","x","h"].includes(cls),_h:cls==="h"});if(cls==="x")OPEX.forEach(([k,n])=>pr(k,"   "+n,{_s:1}));}
  tbl(["","Actual",cl,"Var","Var %","% of NR",cl+" %"],body,{styles:st(8,2.2)});
  doc.addPage();const M=cfModel(S.ent);
  title(M.name+" cash flow","2026 to "+MN[S.m-1]+"  ·  "+u);
  tbl(["",...M.ms.map(m=>MN[m-1]),"YTD"],M.rows.map(r=>mk([r.n,...r.v.map(f0),f0(r.y)],{_b:r.c==="b",_h:r.k==="close"||r.k==="end"})));
  doc.addPage();const B=bsModel();
  title("Group balance sheet",MF[S.m-1]+" 2026  ·  "+u);
  tbl(["",...B.cols.map(c=>c[1]),"Month","YTD"],B.rows.map(r=>mk([r.n,...r.v.map(f0),f0(r.v[0]-r.v[1]),f0(r.v[0]-r.v[2])],{_b:!!r.c,_h:r.c==="h"})));
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(7.5);doc.setTextColor(...MUT);doc.text("Heroes  ·  Management accounts  ·  Source: NetSuite  ·  "+i+" / "+n,40,doc.internal.pageSize.getHeight()-20);}
  await save(fname("pdf"),new Blob([doc.output("arraybuffer")]));
  }catch(e){toast("Could not build the PDF");console.error(e);}
  finally{bp.disabled=false;bp.textContent="PDF";}
}
$("bx").addEventListener("click",()=>{if(DL)excel();});
$("bp").addEventListener("click",()=>{if(DL)pdf();});
})();
