(function(){
const TABS=[["plan","Sales"],["marketing","Marketing"],["opex","Opex"],["detail","P&L"]];
const ENS=["Heroes Australia Pty Ltd","Tutti Frutti Direct Ltd","Onco Group Ltd"];
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CHS=["DTC","Wholesale","Other"];
const RGS=["Australia","UK"];
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const C={};function pal(){["--g1","--g2","--g3","--sage","--terra","--peach","--sand","--grey","--ink","--mut","--line","--fcink","--fc","--panel","--head"].forEach(k=>C[k.slice(2)]=css(k))}
const CC=()=>({DTC:C.g1,Wholesale:C.peach,Other:C.grey});
const RC=()=>({Australia:C.g1,UK:C.peach});
let D=null,D0=null,CU="k GBP",CS="£";
const st={cur:"GBP",tab:"plan",pn:{ch:"",rg:"",cu:"",en:"",m:"nr"},ox:{en:"",ln:""},plEn:"",va:{mo:-1,rows:"pl",en:""},det:"pl",plMode:"fy",plYear:"27",plChart:"Net revenue",brg:"ch",gr:{rg:"",v:"ch",m:"nr"},
  ex:{ch:"",rg:"",cu:"",en:"",ty:"",rows:"cu",meas:"nr",per:"m"},ac:{ch:"",rg:"",rows:"cu",m:"nr"},mk:{ch:"",rows:"act"}};
try{const s=JSON.parse(localStorage.getItem("ilt27")||"null");if(s&&s.ex)Object.assign(st.ex,s.ex);if(s&&s.cur)st.cur=s.cur}catch(e){}
function save(){try{localStorage.setItem("ilt27",JSON.stringify({ex:st.ex,cur:st.cur}))}catch(e){}}

function n0(v){return Math.round(Math.abs(v)).toLocaleString("en-GB")}
function fk(v){if(v==null||isNaN(v))return "";if(Math.abs(v)<0.5)return "-";return v<0?"("+n0(v)+")":n0(v)}
function fp(v,d){if(v==null||!isFinite(v))return "";d=d==null?1:d;const s=(Math.abs(v)*100).toFixed(d);if(+s===0)return "-";return v<0?"("+s+"%)":s+"%"}
function fs(v){if(Math.abs(v)<0.5)return "-";return (v<0?"-":"+")+n0(v)}
function fm(v){return CS+(v/1000).toFixed(1)+"m"}
const sum=a=>a.reduce((x,y)=>x+(y||0),0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cls=v=>v>0.5?"pos":v<-0.5?"neg":"";

function nav(){document.getElementById("nav").innerHTML=TABS.map(([k,l])=>`<a href="#${k}" class="${st.tab===k?"on":""}">${l}</a>`).join("")+`<span class="u"><span class="seg cur" id="cur">${["GBP","AUD"].map(c=>`<button type="button" data-v="${c}" class="${st.cur===c?"on":""}">${c}</button>`).join("")}</span></span>`;bindSeg("cur",v=>{if(v===st.cur)return;st.cur=v;save();setCur();nav();render()})}
function route(){const h=(location.hash||"").slice(1);st.tab=TABS.some(t=>t[0]===h)?h:"plan";nav();render()}
window.addEventListener("hashchange",route);

/* ---------- charts ---------- */
let pid=0;
function hatchDefs(colors){let s="<defs>";colors.forEach(c=>{s+=`<pattern id="h${pid}_${c.replace(/[^a-z0-9]/gi,"")}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${c}" opacity=".35"/><rect width="2" height="5" fill="${c}"/></pattern>`});return s+"</defs>"}
function hid(c){return `url(#h${pid}_${c.replace(/[^a-z0-9]/gi,"")})`}
function niceMax(m){if(m<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(m)));const r=m/p;const n=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(x=>r<=x);return n*p}
function stack(o){pid++;const W=o.W||1100,H=o.H||300,L=50,R=10,T=o.zones?26:14,B=28;
  const n=o.labels.length,cw=(W-L-R)/n,bw=Math.max(4,Math.min(cw*0.66,46));
  const tot=o.labels.map((_,i)=>sum(o.series.map(s=>Math.max(0,s.vals[i]||0))));
  const neg=o.labels.map((_,i)=>sum(o.series.map(s=>Math.min(0,s.vals[i]||0))));
  const mx=niceMax(Math.max(...tot)*1.08),mn=Math.min(0,Math.min(...neg));
  const y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn));
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img">`+hatchDefs(o.series.map(x=>x.color));
  if(o.zones)o.zones.forEach(z=>{const x0=L+z[0]*cw,x1=L+(z[1]+1)*cw;s+=`<rect x="${x0}" y="${T-18}" width="${x1-x0}" height="${H-B-T+18}" fill="${z[3]||"transparent"}" opacity=".5"/><text x="${x0+4}" y="${T-6}" style="font-weight:500">${esc(z[2])}</text><line x1="${x0}" x2="${x0}" y1="${T-18}" y2="${H-B}" class="ax"/>`});
  for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4;s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="ax" stroke-dasharray="${k?"2 3":""}"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${n0(v)}</text>`}
  o.labels.forEach((lb,i)=>{let up=0,dn=0;const x=L+i*cw+(cw-bw)/2,fc=o.fc&&o.fc.has(i);
    o.series.forEach(se=>{const v=se.vals[i]||0;if(!v)return;let y0,y1;if(v>0){y0=y(up+v);y1=y(up);up+=v}else{y0=y(dn);y1=y(dn+v);dn+=v}
      s+=`<rect x="${x}" y="${y0}" width="${bw}" height="${Math.max(0,y1-y0)}" fill="${fc?hid(se.color):se.color}"><title>${esc(lb)} · ${esc(se.name)}: ${fk(v)}${fc?" (forecast)":""}</title></rect>`});
    if(o.totals!==false&&up>0)s+=`<text x="${x+bw/2}" y="${y(up)-4}" text-anchor="middle" class="vl" style="font-size:${n>20?9:10.5}px">${fk(up)}</text>`;
    s+=`<text x="${L+i*cw+cw/2}" y="${H-B+15}" text-anchor="middle" style="font-size:${n>20?9.5:11}px">${esc(lb)}</text>`});
  return s+"</svg>"}
function legend(items){return `<div class="legend">${items.map(i=>`<span><i class="${i.ln?"ln":""}${i.fc?" fc":""}" style="${i.fc?"":"background:"+i.color}"></i>${esc(i.name)}</span>`).join("")}</div>`}
function lines(o){const W=o.W||1100,H=o.H||260,L=50,R=60,T=14,B=26,n=o.labels.length,cw=(W-L-R)/(n-1);
  const all=o.series.flatMap(s=>s.vals),mx=niceMax(Math.max(...all)*1.08),mn=Math.min(0,Math.min(...all));const y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn));
  let s=`<svg viewBox="0 0 ${W} ${H}">`;for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4;s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="ax" stroke-dasharray="${k?"2 3":""}"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${v<0?"-":""}${n0(v)}</text>`}
  o.labels.forEach((l,i)=>s+=`<text x="${L+i*cw}" y="${H-B+15}" text-anchor="middle">${l}</text>`);
  o.series.forEach(se=>{const P=se.vals.map((v,i)=>[L+i*cw,y(v)]);const f=se.fcFrom==null?P.length:se.fcFrom;
    const a=P.slice(0,f),b=P.slice(Math.max(0,f-1));
    s+=`<path d="${a.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join("")}" fill="none" stroke="${se.color}" stroke-width="${se.w||2.2}"/>`;
    if(f<P.length)s+=`<path d="${b.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join("")}" fill="none" stroke="${se.color}" stroke-width="${se.w||2.2}" stroke-dasharray="4 4"/>`;
    P.forEach((p,i)=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${i>=f?3:2.6}" fill="${i>=f?"var(--panel)":se.color}" stroke="${se.color}" stroke-width="1.5"><title>${esc(se.name)} ${o.labels[i]}: ${fk(se.vals[i])}${i>=f?" (forecast)":""}</title></circle>`);
    const lp=P[P.length-1];s+=`<text x="${lp[0]+8}" y="${lp[1]+4}" class="vl">${esc(se.short||se.name)}</text>`});
  return s+"</svg>"}
function water(steps,W,H){W=W||860;H=H||290;const L=8,R=8,T=20,B=40,n=steps.length,cw=(W-L-R)/n,bw=cw*0.62;
  let run=0;const bars=steps.map(s=>{if(s.tot){run=s.v;return {a:0,b:s.v,s}}const a=run;run+=s.v;return {a,b:run,s}});
  const mx=niceMax(Math.max(...bars.map(b=>Math.max(b.a,b.b)))*1.1);const y=v=>T+(H-T-B)*(1-v/mx);
  let s=`<svg viewBox="0 0 ${W} ${H}"><line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" class="ax"/>`;
  bars.forEach((b,i)=>{const x=L+i*cw+(cw-bw)/2,top=y(Math.max(b.a,b.b)),h=Math.abs(y(b.a)-y(b.b));const col=b.s.tot?C.g1:(b.s.v>=0?C.g3:C.peach);
    s+=`<rect x="${x}" y="${top}" width="${bw}" height="${Math.max(1,h)}" fill="${col}"><title>${esc(b.s.l)}: ${fk(b.s.v)}</title></rect>`;
    if(i<n-1)s+=`<line x1="${x+bw}" x2="${L+(i+1)*cw+(cw-bw)/2}" y1="${y(b.b)}" y2="${y(b.b)}" stroke="${C.mut}" stroke-dasharray="2 2"/>`;
    s+=`<text x="${x+bw/2}" y="${top-6}" text-anchor="middle" class="vl">${b.s.tot?fk(b.s.v):fs(b.s.v)}</text>`;
    const words=b.s.l.split(" ");let l1=words[0],l2=words.slice(1).join(" ");if(b.s.l.length<12){l1=b.s.l;l2=""}
    s+=`<text x="${x+bw/2}" y="${H-B+15}" text-anchor="middle">${esc(l1)}</text>${l2?`<text x="${x+bw/2}" y="${H-B+28}" text-anchor="middle">${esc(l2)}</text>`:""}`});
  return s+"</svg>"}
function combo(labels,bars,line,W,H){W=W||1100;H=H||260;const L=50,R=12,T=18,B=26,n=labels.length,cw=(W-L-R)/n,bw=Math.min(cw*.6,46);
  const mx=niceMax(Math.max(...bars,...(line||[0]))*1.12);const y=v=>T+(H-T-B)*(1-v/mx);
  let s=`<svg viewBox="0 0 ${W} ${H}">`;for(let k=0;k<=4;k++){const v=mx*k/4;s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="ax" stroke-dasharray="${k?"2 3":""}"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${n0(v)}</text>`}
  bars.forEach((v,i)=>{const x=L+i*cw+(cw-bw)/2;s+=`<rect x="${x}" y="${y(Math.max(0,v))}" width="${bw}" height="${Math.max(0,y(0)-y(Math.max(0,v)))}" fill="${C.g1}"><title>${labels[i]} FY27 Budget: ${fk(v)}</title></rect><text x="${x+bw/2}" y="${y(Math.max(0,v))-5}" text-anchor="middle" class="vl">${fk(v)}</text><text x="${L+i*cw+cw/2}" y="${H-B+15}" text-anchor="middle">${labels[i]}</text>`});
  if(line){const P=line.map((v,i)=>[L+i*cw+cw/2,y(v)]);const a=P.slice(0,10),b=P.slice(9);
    s+=`<path d="${a.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join("")}" fill="none" stroke="${C.peach}" stroke-width="2"/><path d="${b.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join("")}" fill="none" stroke="${C.peach}" stroke-width="2" stroke-dasharray="4 4"/>`;
    P.forEach((p,i)=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${i>=10?"var(--panel)":C.peach}" stroke="${C.peach}" stroke-width="1.5"><title>${labels[i]} FY26 ${i>=10?"forecast":"actual"}: ${fk(line[i])}</title></circle>`)}
  return s+"</svg>"}
function seg(id,opts,val){return `<div class="seg" id="${id}">${opts.map(([k,l])=>`<button type="button" data-v="${esc(k)}" class="${k===val?"on":""}">${esc(l)}</button>`).join("")}</div>`}
function bindSeg(id,fn){const el=document.getElementById(id);if(el)el.onclick=e=>{const b=e.target.closest("button");if(b)fn(b.dataset.v)}}
function sel(id,label,opts,val){return `<div class="f"><label for="${id}">${label}</label><select id="${id}">${opts.map(([k,l])=>`<option value="${esc(k)}"${k===val?" selected":""}>${esc(l)}</option>`).join("")}</select></div>`}

/* ---------- data helpers ---------- */
/* bud row: [customer, channel, region, entity, customer type, nr x12, cogs x12, commission x12, fulfilment x12, marketing x12, gross sales x12] */
const B0=5;
function mv(r,m,i){const g=k=>r[B0+k*12+i]||0;switch(m){case "nr":return g(0);case "cogs":return g(1);case "com":return g(2);case "ful":return g(3);case "mkt":return g(4);case "gs":return g(5);case "reb":return g(0)-g(5);
 case "pc1":return g(0)+g(1);case "pc2":return g(0)+g(1)+g(2)+g(3);case "pc3":return g(0)+g(1)+g(2)+g(3)+g(4)}}
const fyb=(r,m)=>{let s=0;for(let i=0;i<12;i++)s+=mv(r,m,i);return s};
/* a26 row: [customer, channel, region, net revenue x12, gross sales x12] */
const a26s=(r,m)=>{const o=m==="gs"?15:3;return sum(r.slice(o,o+12))};const a26i=(r,m,i)=>r[(m==="gs"?15:3)+i];
function a26(f,m){const a=Array(12).fill(0);let hit=false;D.a26.forEach(r=>{if(f.ch&&r[1]!==f.ch)return;if(f.rg&&r[2]!==f.rg)return;if(f.cu&&r[0]!==f.cu)return;if(f.en&&r[27]!==f.en)return;hit=true;for(let i=0;i<12;i++)a[i]+=a26i(r,m||"nr",i)});return hit?a:null}
const NOFY26=new Set(["FX adjustment"]);
function fy26For(p,m){if(p.cu&&NOFY26.has(p.cu))return null;return a26(p,m)||Array(12).fill(0)}
const ordCh=(a,b)=>CHS.indexOf(a)-CHS.indexOf(b);

/* ================= FY27 TARGETS ================= */
function renderPlan(){const p=st.pn;const rows=D.bud.filter(r=>(!p.ch||r[1]===p.ch)&&(!p.rg||r[2]===p.rg)&&(!p.cu||r[0]===p.cu)&&(!p.en||r[3]===p.en));
  const M=m=>{const a=Array(12).fill(0);rows.forEach(r=>{for(let i=0;i<12;i++)a[i]+=mv(r,m,i)});return a};
  const gs=M("gs"),rb=M("reb"),nr=M("nr"),cg=M("cogs"),p1=M("pc1"),cm=M("com"),fl=M("ful"),p2=M("pc2"),mk=M("mkt"),p3=M("pc3"),f26=fy26For(p),g26=fy26For(p,"gs");
  const NR=sum(nr),GS=sum(gs),P1=sum(p1),P2=sum(p2),MK=sum(mk),P3=sum(p3),F26=f26?sum(f26):null,G26=g26?sum(g26):null;const g=F26&&Math.abs(F26)>0.5?NR/F26-1:null,gg=G26&&Math.abs(G26)>0.5?GS/G26-1:null;
  const gr=v=>v==null?"":`<em>${v>=0?"+":"-"}${(Math.abs(v)*100).toFixed(1)}%</em>`;
  const name=[p.cu||p.ch||"iL Tutto",p.rg,p.en].filter(Boolean).join(" · ");
  const GM=p.m==="gs";
  const bN=GM?`<b>${CS}${fk(GS)}k</b><span>FY27 gross sales${gg!=null?` · FY26 ${CS}${fk(G26)}k ${gr(gg)}`:""}</span>`:`<b>${CS}${fk(NR)}k</b><span>FY27 net revenue${g!=null?` · FY26 ${CS}${fk(F26)}k ${gr(g)}`:""}</span>`;
  const sN=GM?`<b>${CS}${fk(NR)}k</b><span>Net revenue${g!=null?` · FY26 ${CS}${fk(F26)}k `+gr(g):""}</span>`:`<b>${CS}${fk(GS)}k</b><span>Gross sales${gg!=null?` · FY26 ${CS}${fk(G26)}k `+gr(gg):""}</span>`;
  const hl=`<div class="hl"><div class="big">${bN}</div>
   <div class="rest"><div>${sN}</div><div><b>${NR?fp(P1/NR):"-"}</b><span>PC1 %</span></div><div><b>${CS}${fk(-MK)}k</b><span>Marketing · ${NR?fp(-MK/NR):""}</span></div><div><b>${CS}${fk(P3)}k</b><span>PC3 · ${NR?fp(P3/NR):""}</span></div></div></div>`;
  const hd=`<tr><th>FY27 Budget</th>${MON.map(m=>`<th>${m}</th>`).join("")}<th class="fy">FY27</th></tr>`;
  const r=(l,a,f,c,tot)=>`<tr class="${c||""}"><td>${l}</td>${a.map(v=>`<td>${v==null?"":f(v)}</td>`).join("")}<td class="fy">${tot==null?"":f(tot)}</td></tr>`;
  const pc=(a)=>a.map((v,i)=>nr[i]?v/nr[i]:null);
  let tb=r("Gross sales",gs,fk,"",sum(gs))+r("Rebates",rb,fk,"",sum(rb))+r("Net revenue",nr,fk,"b t",NR)+r("Cost of goods",cg,fk,"",sum(cg))+r("PC1",p1,fk,"b t",P1)+r("PC1 %",pc(p1),v=>fp(v),"p",NR?P1/NR:null)
    +r("Channel commissions",cm,fk,"",sum(cm))+r("Fulfilment",fl,fk,"",sum(fl))+r("PC2",p2,fk,"b t",P2)+r("PC2 %",pc(p2),v=>fp(v),"p",NR?P2/NR:null)
    +r("Marketing",mk,fk,"",MK)+r("PC3",p3,fk,"b t",P3)+r("PC3 %",pc(p3),v=>fp(v),"p",NR?P3/NR:null);
  const A26=GM?g26:f26,A27=GM?gs:nr,T26=GM?G26:F26,LB=GM?"gross sales":"net revenue";
  if(A26)tb+=`<tr class="t"><td>FY26 Actuals ${LB}</td>${A26.map((v,i)=>`<td class="${i>=10?"fct":""}">${fk(v)}</td>`).join("")}<td class="fy">${fk(T26)}</td></tr>`+r((GM?"Gross sales":"Net revenue")+" growth vs FY26",A27.map((v,i)=>Math.abs(A26[i])>0.5?v/A26[i]-1:null),v=>fp(v,0),"p",GM?gg:g);
  /* customers grouped by channel */
  const cu={};rows.forEach(rw=>{const k=rw[0]+"|"+rw[1]+"|"+rw[2];if(!cu[k])cu[k]={cu:rw[0],ch:rw[1],rg:rw[2],gs:0,nr:0,p1:0,p2:0,mk:0,p3:0};const o=cu[k];o.gs+=fyb(rw,"gs");o.nr+=fyb(rw,"nr");o.p1+=fyb(rw,"pc1");o.p2+=fyb(rw,"pc2");o.mk+=fyb(rw,"mkt");o.p3+=fyb(rw,"pc3")});
  const chs=[...new Set(Object.values(cu).map(o=>o.ch).concat(!p.cu?D.a26.filter(x=>(!p.ch||x[1]===p.ch)&&(!p.rg||x[2]===p.rg)).map(x=>x[1]):[]))].sort(ordCh);
  const showRg=!p.rg;
  const ph=`<tr><th></th>${showRg?"<th></th>":""}<th colspan="4" style="text-align:center">${GM?"Gross sales":"Net revenue"}</th><th colspan="8" style="text-align:center">FY27 Budget</th></tr><tr><th>Customer</th>${showRg?"<th style='text-align:left'>Region</th>":""}<th class="fy">FY27</th><th>FY26</th><th>Var</th><th>Growth</th><th>${GM?"Net revenue":"Gross sales"}</th><th>Rebates %</th><th>PC1 %</th><th>PC2 %</th><th>Marketing</th><th>PC3</th><th>PC3 %</th><th>Share</th></tr>`;
  const gw=(a,b)=>b!=null&&Math.abs(b)>0.5&&Math.abs(a)>0.5?fp(a/b-1,0):"";
  const prow=(l,o,c,key,f,fg)=>`<tr class="${c}" ${key}><td>${esc(l)}</td>${showRg?`<td class="l">${esc(o.rg||"")}</td>`:""}${GM?`<td class="fy">${fk(o.gs)}</td><td>${fg==null?"":fk(fg)}</td><td class="${fg==null?"":cls(o.gs-fg)}">${fg==null?"":fk(o.gs-fg)}</td><td>${gw(o.gs,fg)}</td><td>${fk(o.nr)}</td>`:`<td class="fy">${fk(o.nr)}</td><td>${f==null?"":fk(f)}</td><td class="${f==null?"":cls(o.nr-f)}">${f==null?"":fk(o.nr-f)}</td><td>${gw(o.nr,f)}</td><td>${fk(o.gs)}</td>`}<td>${o.gs>0.5?fp((o.nr-o.gs)/o.gs):""}</td><td>${o.nr>0.5?fp(o.p1/o.nr):""}</td><td>${o.nr>0.5?fp(o.p2/o.nr):""}</td><td>${fk(o.mk)}</td><td>${fk(o.p3)}</td><td>${o.nr>0.5?fp(o.p3/o.nr):""}</td><td>${GM?(GS&&Math.abs(o.gs)>0.5?fp(o.gs/GS):""):(NR&&Math.abs(o.nr)>0.5?fp(o.nr/NR):"")}</td></tr>`;
  const SB=p.sub==="s",SLAST=["Expos reclassed to Expos AU","Unassigned (journals)","Other","Nov-Dec forecast"];
  const subRows=(cu)=>{if(!SB)return "";const z={};(D.sub||[]).forEach(x=>{if(x[0]!==cu||(p.en&&x[2]!==p.en))return;z[x[1]]=z[x[1]]||{n:x[1],a:0,g:0};z[x[1]].a+=sum(x.slice(3,15));z[x[1]].g+=sum(x.slice(15,27))});
    const l=Object.values(z).filter(o=>Math.abs(GM?o.g:o.a)>=0.5);if(l.length<2)return "";
    l.sort((x,y)=>{const a=SLAST.indexOf(x.n),b=SLAST.indexOf(y.n);if(a!==b)return a-b;return (GM?y.g-x.g:y.a-x.a)});
    return l.map(o=>`<tr class="s"><td>${esc(o.n)}</td>${showRg?"<td></td>":""}<td class="fy"></td><td>${fk(GM?o.g:o.a)}</td><td colspan="10"></td></tr>`).join("")};
  let pt="";chs.forEach(c=>{const it=Object.values(cu).filter(o=>o.ch===c).sort((a,b)=>GM?b.gs-a.gs:b.nr-a.nr);const t={gs:0,nr:0,p1:0,p2:0,mk:0,p3:0};it.forEach(o=>{t.gs+=o.gs;t.nr+=o.nr;t.p1+=o.p1;t.p2+=o.p2;t.mk+=o.mk;t.p3+=o.p3});
    const cf=p.cu?null:a26({ch:c,rg:p.rg,en:p.en}),cg2=p.cu?null:a26({ch:c,rg:p.rg,en:p.en},"gs");pt+=prow(c,t,"cat ck",`data-ch="${esc(c)}"`,cf?sum(cf):null,cg2?sum(cg2):null);if(p.cu)pt+=subRows(p.cu);
    if(!p.cu)it.forEach(o=>{if(Math.abs(o.nr)<0.5&&Math.abs(o.p3)<0.5)return;const f=NOFY26.has(o.cu)?null:a26({cu:o.cu,rg:o.rg,en:p.en}),fg=NOFY26.has(o.cu)?null:a26({cu:o.cu,rg:o.rg,en:p.en},"gs");pt+=prow(o.cu,o,"ck n",`data-cu="${esc(o.cu)}" data-ch="${esc(c)}"`,f?sum(f):null,fg?sum(fg):null)+subRows(o.cu)});
    if(!p.cu){const seen=new Set(it.map(o=>o.cu));const z={};D.a26.forEach(x=>{if(x[1]!==c||(p.rg&&x[2]!==p.rg)||(p.en&&x[27]!==p.en)||seen.has(x[0])||x[1]==="Independents")return;z[x[0]]=z[x[0]]||{cu:x[0],rg:x[2],gs:0,nr:0,p1:0,p2:0,mk:0,p3:0,a:0,g:0};z[x[0]].a+=a26s(x,"nr");z[x[0]].g+=a26s(x,"gs")});
      Object.values(z).filter(o=>Math.abs(o.a)>0.5).sort((x,y)=>y.a-x.a).forEach(o=>pt+=prow(o.cu,o,"n","",o.a,o.g)+subRows(o.cu))}});
  pt+=prow("Total",{gs:GS,nr:NR,p1:P1,p2:P2,mk:MK,p3:P3},"b t","",F26,G26);
  /* marketing by channel */
  const mc={};rows.forEach(rw=>{const c=rw[1];mc[c]=mc[c]||Array(12).fill(0);for(let i=0;i<12;i++)mc[c][i]-=mv(rw,"mkt",i)});
  const use=Object.keys(mc).filter(c=>sum(mc[c].map(Math.abs))>0.05).sort(ordCh);
  const mhd=`<tr><th>Spend, ${CU}</th>${MON.map(x=>`<th>${x}</th>`).join("")}<th class="fy">FY27</th><th>% of net revenue</th></tr>`;
  const chNR=c=>sum(rows.filter(rw=>rw[1]===c).map(rw=>fyb(rw,"nr")));
  const mrow=(l,a,c,base)=>`<tr class="${c||""}"><td>${esc(l)}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(a))}</td><td>${base?fp(sum(a)/base):""}</td></tr>`;
  const mtot=MON.map((_,i)=>sum(use.map(c=>mc[c][i])));
  let mtb=use.map(c=>mrow(c,mc[c],"",chNR(c))).join("")+mrow("Marketing in PC3",mtot,"b t",NR);
  const isAll=!p.ch&&!p.rg&&!p.cu;
  if(isAll){const om=D.pl["Other Marketing"]["27"].map(v=>-v);if(sum(om.map(Math.abs))>0.5)mtb+=mrow("Other marketing (brand overheads)",om,"",null)+mrow("Total marketing spend",mtot.map((v,i)=>v+om[i]),"b t",NR)}
  const CO=CC();
  /* bridge and region x channel */
  const MQ=p.m==="gs"?"gs":"nr",bv=!p.ch?"ch":"cu";let brS="",mxS="";
  if(!p.cu){const inF=(r,a)=>(!p.ch||r[1]===p.ch)&&(!p.rg||r[2]===p.rg)&&(!p.en||(a?r[27]:r[3])===p.en);const b27={},f26={},kf=r=>bv==="ch"?r[1]:r[0];
    if(bv){D.bud.forEach(r=>{if(inF(r))b27[kf(r)]=(b27[kf(r)]||0)+fyb(r,MQ)});D.a26.forEach(r=>{if(inF(r,1))f26[kf(r)]=(f26[kf(r)]||0)+a26s(r,MQ)});
      let ks=(bv==="ch"?CHS:[...new Set(Object.keys(b27).concat(Object.keys(f26)))]).filter(k=>Math.abs(b27[k]||0)>0.5||Math.abs(f26[k]||0)>0.5);
      if(bv==="cu"){ks.sort((x,y)=>((b27[y]||0)-(f26[y]||0))-((b27[x]||0)-(f26[x]||0)));if(ks.length>9){const keep=ks.slice(0,8),rest=ks.slice(8);b27["Other"]=sum(rest.map(k=>b27[k]||0));f26["Other"]=sum(rest.map(k=>f26[k]||0));ks=keep.concat(["Other"])}}
      const st2=[{l:"FY26 Actuals",v:sum(ks.map(k=>f26[k]||0)),tot:1}].concat(ks.map(k=>({l:k,v:(b27[k]||0)-(f26[k]||0)}))).concat([{l:"FY27 Budget",v:sum(ks.map(k=>b27[k]||0)),tot:1}]);
      brS=`<section><div class="sh"><h3>${bv==="ch"?"Growth by channel":"Growth by customer"}</h3><span class="src">${CU}</span></div><div class="sc">${water(st2,760,300)}</div></section>`}
    const cell={};const add=(r,c,y,v)=>{const k=r+"|"+c;cell[k]=cell[k]||[0,0];cell[k][y]+=v};
    D.bud.forEach(r=>{if(inF(r))add(r[2],r[1],1,fyb(r,MQ))});D.a26.forEach(r=>{if(inF(r,1))add(r[2],r[1],0,a26s(r,MQ))});
    const GT=[0,0];Object.values(cell).forEach(v=>{GT[0]+=v[0];GT[1]+=v[1]});const gro=GT[1]-GT[0];
    const mrow=(l,v,c,ck)=>{const d=v[1]-v[0];return `<tr class="${c||""}" ${ck||""}><td>${esc(l)}</td><td>${fk(v[0])}</td><td class="fy">${fk(v[1])}</td><td class="${cls(d)}">${fk(d)}</td><td class="${cls(d)}">${Math.abs(v[0])>0.5&&Math.abs(v[1])>0.5?fp(v[1]/v[0]-1):""}</td><td>${gro?fp(d/gro,0):""}</td><td>${GT[1]?fp(v[1]/GT[1]):""}</td></tr>`};
    let mt="";RGS.forEach(Rg=>{const cs=CHS.filter(c=>cell[Rg+"|"+c]&&(Math.abs(cell[Rg+"|"+c][0])>0.5||Math.abs(cell[Rg+"|"+c][1])>0.5));if(!cs.length)return;const t=[0,0];cs.forEach(c=>{t[0]+=cell[Rg+"|"+c][0];t[1]+=cell[Rg+"|"+c][1]});
      mt+=mrow(Rg,t,"cat ck",`data-rg="${esc(Rg)}"`);cs.forEach(c=>mt+=mrow(c,cell[Rg+"|"+c],"ck n",`data-rg="${esc(Rg)}" data-ch="${esc(c)}"`))});
    mt+=mrow("Total",GT,"b t");
    if(!p.ch)mxS=`<section><div class="sh"><h3>Region and channel</h3><span class="src">${CU}</span></div><div class="sc"><table><thead><tr><th></th><th>FY26 Actuals</th><th class="fy">FY27 Budget</th><th>Var</th><th>%</th><th>% of growth</th><th>Mix FY27</th></tr></thead><tbody>${mt}</tbody></table></div></section>`}
  /* selectors */
  const cuT={};D.bud.forEach(r0=>{if((!p.ch||r0[1]===p.ch)&&(!p.rg||r0[2]===p.rg)&&(!p.en||r0[3]===p.en)&&r0[1]!=="Other")cuT[r0[0]]=(cuT[r0[0]]||0)+fyb(r0,"nr")});
  const cuOpts=[["","All customers"]].concat(Object.keys(cuT).filter(k=>cuT[k]>0.5).sort((a,b)=>cuT[b]-cuT[a]).map(k=>[k,k]));if(p.cu&&!cuT[p.cu])cuOpts.push([p.cu,p.cu]);
  const rgOpts=[["","All regions"]].concat(RGS.map(x=>[x,x]));
  document.getElementById("app").innerHTML=`<div class="chips">${seg("pm",[["nr","Net revenue"],["gs","Gross sales"]],p.m)}${seg("pch",[["","All channels"]].concat(CHS.slice(0,2).map(c=>[c,c])),p.ch)}${sel("prg","Region",rgOpts,p.rg)}${sel("pcu","Customer",cuOpts,p.cu)}${sel("pen","Legal entity",[["","All entities"]].concat(ENS.filter(e=>D.bud.some(r=>r[3]===e&&Math.abs(fyb(r,"nr"))>0.5)).map(e=>[e,e])),p.en)}${p.ch||p.rg||p.cu||p.en?`<button class="reset" id="prs" type="button">Show all</button>`:""}</div>
  <h2>${esc(name)}</h2>${hl}
  ${brS||mxS?`<div class="${brS&&mxS?"two":""}" style="margin-top:14px">${brS}${mxS}</div>`:""}
  <section><div class="sh"><h3>${GM?"Gross sales":"Net revenue"} by month</h3><span class="src">${CU}</span></div>
   ${legend([{name:"FY27 Budget",color:C.g1}].concat(A26?[{name:"FY26 Actuals",color:C.peach,ln:true},{name:"Nov-Dec 26 forecast",fc:true}]:[]))}
   <div class="sc">${combo(MON,A27,A26)}</div>
   <div class="sc" style="margin-top:10px"><table><thead>${hd}</thead><tbody>${tb}</tbody></table></div></section>
  <section><div class="sh"><h3>By customer</h3>${seg("psub",[["","Customers"],["s","Sub-customers FY26"]],p.sub||"")}</div>
   <div class="sc"><table><thead>${ph}</thead><tbody>${pt}</tbody></table></div></section>
`;
  bindSeg("pm",v=>{st.pn.m=v;renderPlan()});bindSeg("psub",v=>{st.pn.sub=v;renderPlan()});bindSeg("pch",v=>{st.pn.ch=v;st.pn.cu="";renderPlan()});
  document.getElementById("prg").onchange=e=>{st.pn.rg=e.target.value;if(st.pn.cu&&!D.bud.some(x=>x[0]===st.pn.cu&&(!st.pn.rg||x[2]===st.pn.rg)))st.pn.cu="";renderPlan()};
  document.getElementById("pen").onchange=e=>{st.pn.en=e.target.value;renderPlan()};
  document.getElementById("pcu").onchange=e=>{st.pn.cu=e.target.value;if(e.target.value){const r0=D.bud.find(x=>x[0]===e.target.value);if(r0)st.pn.ch=r0[1]}renderPlan()};
  const rs=document.getElementById("prs");if(rs)rs.onclick=()=>{st.pn={ch:"",rg:"",cu:"",en:"",m:st.pn.m,sub:st.pn.sub};renderPlan()};
  document.querySelectorAll("tr.ck").forEach(tr=>tr.onclick=()=>{st.pn.ch=tr.dataset.ch||"";st.pn.cu=tr.dataset.cu||"";if(tr.dataset.rg)st.pn.rg=tr.dataset.rg;renderPlan();window.scrollTo({top:document.querySelector(".chips").offsetTop-60,behavior:"smooth"})})}

/* ================= CHANNEL GROWTH ================= */
function renderGR(){const g=st.gr,rg=g.rg,GM=g.m,A=r=>a26s(r,GM);
  const b27={},f26={};const key=(c,r)=>g.v==="ch"?c:r;
  D.bud.forEach(r=>{if(rg&&r[2]!==rg)return;const k=key(r[1],r[2]);b27[k]=(b27[k]||0)+fyb(r,GM)});
  D.a26.forEach(r=>{if(rg&&r[2]!==rg)return;const k=key(r[1],r[2]);f26[k]=(f26[k]||0)+A(r)});
  const ks=(g.v==="ch"?CHS:RGS).filter(k=>Math.abs(b27[k]||0)>0.5||Math.abs(f26[k]||0)>0.5);
  const T26=sum(ks.map(k=>f26[k]||0)),T27=sum(ks.map(k=>b27[k]||0));
  const steps=[{l:"FY26 Actuals",v:T26,tot:1}].concat(ks.map(k=>({l:k,v:(b27[k]||0)-(f26[k]||0)}))).concat([{l:"FY27 Budget",v:T27,tot:1}]);
  /* region x channel matrix */
  const cell={};const add=(r,c,y,v)=>{const k=r+"|"+c;cell[k]=cell[k]||[0,0];cell[k][y]+=v};
  D.bud.forEach(r=>add(r[2],r[1],1,fyb(r,GM)));D.a26.forEach(r=>add(r[2],r[1],0,A(r)));
  const GT=[0,0];Object.values(cell).forEach(v=>{GT[0]+=v[0];GT[1]+=v[1]});const growth=GT[1]-GT[0];
  const mrow=(l,v,c)=>{const d=v[1]-v[0];return `<tr class="${c||""}"><td>${esc(l)}</td><td>${fk(v[0])}</td><td class="fy">${fk(v[1])}</td><td class="${cls(d)}">${fk(d)}</td><td class="${cls(d)}">${Math.abs(v[0])>0.5&&Math.abs(v[1])>0.5?fp(v[1]/v[0]-1):""}</td><td>${growth?fp(d/growth,0):""}</td><td>${GT[1]?fp(v[1]/GT[1]):""}</td></tr>`};
  let mt="";RGS.forEach(R=>{if(rg&&R!==rg)return;const cs=CHS.filter(c=>cell[R+"|"+c]&&(Math.abs(cell[R+"|"+c][0])>0.5||Math.abs(cell[R+"|"+c][1])>0.5));const t=[0,0];cs.forEach(c=>{t[0]+=cell[R+"|"+c][0];t[1]+=cell[R+"|"+c][1]});
    mt+=mrow(R,t,"cat");cs.forEach(c=>mt+=mrow(c,cell[R+"|"+c],"n"))});
  if(!rg)mt+=mrow("iL Tutto",GT,"b t");
  /* 24 months by channel */
  const CO=CC(),RCo=RC();const lab=[];["26","27"].forEach(y=>MON.forEach(m=>lab.push(m+" "+y)));
  const ser={};const sk=g.v==="ch"?CHS:RGS;sk.forEach(k=>ser[k]=Array(24).fill(0));
  D.a26.forEach(r=>{if(rg&&r[2]!==rg)return;const k=key(r[1],r[2]);for(let i=0;i<12;i++)ser[k][i]+=a26i(r,GM,i)});
  D.bud.forEach(r=>{if(rg&&r[2]!==rg)return;const k=key(r[1],r[2]);for(let i=0;i<12;i++)ser[k][12+i]+=mv(r,GM,i)});
  const sUse=sk.filter(k=>sum(ser[k].map(Math.abs))>0.5);const colr=k=>g.v==="ch"?CO[k]:RCo[k];
  const ch24=stack({labels:lab,series:sUse.map(k=>({name:k,color:colr(k),vals:ser[k]})),fc:new Set([10,11]),W:1200,H:300,zones:[[0,9,"FY26 Actuals"],[10,11,"F",C.fc],[12,23,"FY27 Budget"]]});
  /* customer movers */
  const mv2={};D.bud.forEach(r=>{if(rg&&r[2]!==rg)return;if(NOFY26.has(r[0]))return;const k=r[0]+"|"+r[2];mv2[k]=mv2[k]||{cu:r[0],ch:r[1],rg:r[2],a:0,b:0};mv2[k].b+=fyb(r,GM)});
  D.a26.forEach(r=>{if(rg&&r[2]!==rg)return;if(r[1]==="Independents")return;const k=r[0]+"|"+r[2];mv2[k]=mv2[k]||{cu:r[0],ch:r[1],rg:r[2],a:0,b:0};mv2[k].a+=A(r)});
  {const ib=sum(D.bud.filter(r=>r[1]==="Independents"&&(!rg||r[2]===rg)).map(r=>fyb(r,GM))),ia=sum(D.a26.filter(r=>r[1]==="Independents"&&(!rg||r[2]===rg)).map(r=>A(r)));if(Math.abs(ib)+Math.abs(ia)>0.5)mv2["ind"]={cu:"Independents",ch:"Independents",rg:"UK",a:ia,b:ib}}
  const ml=Object.values(mv2).filter(o=>Math.abs(o.a)>0.5||Math.abs(o.b)>0.5).sort((x,y)=>(y.b-y.a)-(x.b-x.a));
  const ct=ml.map(o=>{const d=o.b-o.a;return `<tr><td>${esc(o.cu)}</td><td class="l">${esc(o.ch)}</td><td class="l">${esc(o.rg)}</td><td>${fk(o.a)}</td><td class="fy">${fk(o.b)}</td><td class="${cls(d)}">${fk(d)}</td><td class="${cls(d)}">${Math.abs(o.a)>0.5&&Math.abs(o.b)>0.5?fp(o.b/o.a-1,0):""}</td></tr>`}).join("");
  const tq=sum(ml.map(o=>o.a)),tb2=sum(ml.map(o=>o.b));
  document.getElementById("app").innerHTML=`<div class="chips">${seg("gm",[["nr","Net revenue"],["gs","Gross sales"]],GM)}${seg("gv",[["ch","By channel"],["rg","By region"]],g.v)}${sel("grg","Region",[["","All regions"]].concat(RGS.map(x=>[x,x])),rg)}</div>
  <h2>${GM==="gs"?"Gross sales":"Net revenue"} FY26 Actuals to FY27 Budget${rg?" · "+esc(rg):""}</h2>
  <div class="two" style="margin-top:14px">
   <section><div class="sh"><h3>${g.v==="ch"?"Growth by channel":"Growth by region"}</h3><span class="src">${CU}</span></div><div class="sc">${water(steps,760,300)}</div></section>
   <section><div class="sh"><h3>Region and channel</h3><span class="src">${CU}</span></div><div class="sc"><table><thead><tr><th></th><th>FY26 Actuals</th><th class="fy">FY27 Budget</th><th>Var</th><th>%</th><th>% of growth</th><th>Mix FY27</th></tr></thead><tbody>${mt}</tbody></table></div></section>
  </div>
  <section><div class="sh"><h3>${GM==="gs"?"Gross sales":"Net revenue"} by month, Jan 26 to Dec 27</h3><span class="src">${CU}</span></div>
   ${legend(sUse.map(k=>({name:k,color:colr(k)})).concat([{name:"Nov-Dec 26 forecast",fc:true}]))}<div class="sc">${ch24}</div></section>
  <section><div class="sh"><h3>By customer, largest growth first</h3><span class="src">${CU}</span></div>
   <div class="sc"><table><thead><tr><th>Customer</th><th style="text-align:left">Channel</th><th style="text-align:left">Region</th><th>FY26 Actuals</th><th class="fy">FY27 Budget</th><th>Var</th><th>%</th></tr></thead><tbody>${ct}<tr class="b t"><td>Total</td><td></td><td></td><td>${fk(tq)}</td><td class="fy">${fk(tb2)}</td><td class="${cls(tb2-tq)}">${fk(tb2-tq)}</td><td>${tq?fp(tb2/tq-1,1):""}</td></tr></tbody></table></div></section>`;
  bindSeg("gv",v=>{st.gr.v=v;renderGR()});bindSeg("gm",v=>{st.gr.m=v;renderGR()});document.getElementById("grg").onchange=e=>{st.gr.rg=e.target.value;renderGR()}}


/* ================= OPEX ================= */
const OXL=["Salaries","Office","Systems & Software","New Product Development","3PL & Warehouse","Travel & Entertainment","Bank Charges","Professional & Consultancy","Audit & Tax Compliance","Other Cost","Insurance","Other Non-allocated COGS","Other Marketing"];
function renderOX(){const o=st.ox;const L=D.opex.filter(r=>!o.en||r[2]===o.en);const m=r=>r.slice(3,15).map(v=>-v);
  const by={};L.forEach(r=>{by[r[0]]=by[r[0]]||{t:Array(12).fill(0),it:{}};const a=m(r);a.forEach((v,i)=>by[r[0]].t[i]+=v);const k=r[1];by[r[0]].it[k]=by[r[0]].it[k]||Array(12).fill(0);a.forEach((v,i)=>by[r[0]].it[k][i]+=v)});
  const lines=OXL.filter(l=>by[l]&&sum(by[l].t.map(Math.abs))>0.05);const tot=MON.map((_,i)=>sum(lines.map(l=>by[l].t[i])));const T=sum(tot);
  const NR=sum(D.bud.filter(r=>!o.en||r[3]===o.en).map(r=>fyb(r,"nr")));
  const f26=o.en?null:Object.keys(D.pl).filter(k=>!VAR.includes(k)).reduce((a,k)=>a.map((v,i)=>v-D.pl[k]["26"][i]),Array(12).fill(0));const F26=f26?sum(f26):null;
  const row=(l,a,c,ck)=>`<tr class="${c||""}" ${ck||""}><td>${esc(l)}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(a))}</td><td>${T?fp(sum(a)/T):""}</td><td>${NR?fp(sum(a)/NR):""}</td></tr>`;
  let tb="";lines.forEach(l=>{tb+=row(l,by[l].t,l===o.ln?"cat":"cat ck",`data-ln="${esc(l)}"`);if(o.ln===l||o.ln==="*")Object.keys(by[l].it).filter(k=>sum(by[l].it[k].map(Math.abs))>0.05).sort((a,b)=>sum(by[l].it[b])-sum(by[l].it[a])).forEach(k=>{if(k!==l)tb+=row(k,by[l].it[k],"n")})});
  tb+=row("Total opex",tot,"b t");
  if(f26)tb+=`<tr class="p"><td>FY26 Actuals</td>${f26.map((v,i)=>`<td class="${i>=10?"fct":""}">${fk(v)}</td>`).join("")}<td class="fy">${fk(F26)}</td><td></td><td>${fp(F26/sum(D.pl["Net revenue"]["26"]))}</td></tr>`;
  /* line x entity */
  const ens=ENS.filter(e=>Math.abs(sum(D.opex.filter(r=>r[2]===e).map(r=>sum(r.slice(3,15)))))>0.5);const cell={};D.opex.forEach(r=>{const k=r[0]+"|"+r[2];cell[k]=(cell[k]||0)-sum(r.slice(3,15))});
  const et=ens.map(e=>sum(OXL.map(l=>cell[l+"|"+e]||0)));
  let mx=`<table><thead><tr><th></th>${ens.map(e=>`<th>${esc(e)}</th>`).join("")}<th class="fy">Total</th></tr></thead><tbody>`+OXL.filter(l=>ens.some(e=>Math.abs(cell[l+"|"+e]||0)>0.05)).map(l=>`<tr><td>${esc(l)}</td>${ens.map(e=>`<td>${fk(cell[l+"|"+e]||0)}</td>`).join("")}<td class="fy">${fk(sum(ens.map(e=>cell[l+"|"+e]||0)))}</td></tr>`).join("")+`<tr class="b t"><td>Total opex</td>${et.map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(et))}</td></tr></tbody></table>`;
  const g=F26?T/F26-1:null;const top=lines.slice().sort((a,b)=>sum(by[b].t)-sum(by[a].t)).slice(0,4);
  document.getElementById("app").innerHTML=`<div class="chips">${sel("oen","Legal entity",[["","All entities"]].concat(ens.map(e=>[e,e])),o.en)}${seg("oln",[["","Lines"],["*","Lines and suppliers"]],o.ln==="*"?"*":"")}</div>
  <h2>Opex${o.en?" · "+esc(o.en):""}</h2>
  <div class="hl"><div class="big"><b>${CS}${fk(T)}k</b><span>FY27 opex${NR?" · "+fp(T/NR)+" of net revenue":""}${g!=null?` · FY26 ${CS}${fk(F26)}k <em>${g>=0?"+":"-"}${(Math.abs(g)*100).toFixed(1)}%</em>`:""}</span></div>
   <div class="rest">${top.map(l=>`<div><b>${CS}${fk(sum(by[l].t))}k</b><span>${esc(l)} · ${fp(sum(by[l].t)/T)}</span></div>`).join("")}</div></div>
  <section><div class="sh"><h3>Opex by month</h3><span class="src">FY27 Budget · ${CU}</span></div>
   <div class="sc"><table><thead><tr><th></th>${MON.map(x=>`<th>${x}</th>`).join("")}<th class="fy">FY27 Budget</th><th>Share</th><th>% of net revenue</th></tr></thead><tbody>${tb}</tbody></table></div></section>
  ${o.en?"":`<section><div class="sh"><h3>By legal entity</h3><span class="src">FY27 Budget · ${CU}</span></div><div class="sc">${mx}</div></section>`}`;
  document.getElementById("oen").onchange=e=>{st.ox.en=e.target.value;renderOX()};bindSeg("oln",v=>{st.ox.ln=v;renderOX()});
  document.querySelectorAll("tr.ck[data-ln]").forEach(tr=>tr.onclick=()=>{st.ox.ln=st.ox.ln===tr.dataset.ln?"":tr.dataset.ln;renderOX()});
  document.querySelectorAll("tr.cat[data-ln]").forEach(tr=>{if(!tr.classList.contains("ck"))tr.onclick=()=>{st.ox.ln="";renderOX()}})}


/* ================= BUDGET VS ACTUALS ================= */
function renderBVA(){const v=st.va;const A=D.act||{months:0,pl:{},cust:[]};const n=A.months||0;const mo=v.mo<0?Math.max(n-1,0):Math.min(v.mo,11);
  const B=D.bud.filter(r=>!v.en||r[3]===v.en);const AC=(A.cust||[]).filter(r=>!v.en||r[3]===v.en);
  const has=i=>i<n;const mS=(a,i)=>a[i]||0,yS=a=>sum(a.slice(0,mo+1));
  let rows=[];
  if(v.rows==="pl"){const L=[["Net revenue","nr","b"],["Cost of goods","cogs",""],["PC1","pc1","b t"],["Channel commissions","com",""],["Fulfilment","ful",""],["PC2","pc2","b t"],["Marketing","mkt",""],["PC3","pc3","b t"],["Total opex","ox",""],["EBITDA","eb","b t"]];
    const bm=k=>{if(k==="ox"){return MON.map((_,i)=>sum(D.opex.filter(r=>!v.en||r[2]===v.en).map(r=>r[3+i])))}if(k==="eb"){const p=bm("pc3"),o=bm("ox");return p.map((x,i)=>x+o[i])}return MON.map((_,i)=>sum(B.map(r=>mv(r,k,i))))};
    rows=L.map(([l,k,c])=>({l,c,b:bm(k),a:(A.pl&&A.pl[v.en||"All"]&&A.pl[v.en||"All"][k])||null}))}
  else{const di={ch:1,cu:0,rg:2,en:3}[v.rows];const g={};B.forEach(r=>{const k=r[di];g[k]=g[k]||{b:Array(12).fill(0),a:null};for(let i=0;i<12;i++)g[k].b[i]+=mv(r,"nr",i)});
    AC.forEach(r=>{const k=r[di];g[k]=g[k]||{b:Array(12).fill(0),a:null};g[k].a=g[k].a||Array(12).fill(0);for(let i=0;i<12;i++)g[k].a[i]+=r[4+i]||0});
    const ord=v.rows==="ch"?CHS:v.rows==="rg"?RGS:v.rows==="en"?ENS:Object.keys(g).sort((x,y)=>sum(g[y].b)-sum(g[x].b));
    rows=ord.filter(k=>g[k]&&(Math.abs(sum(g[k].b))>0.5||(g[k].a&&Math.abs(sum(g[k].a))>0.5))).map(k=>({l:k,c:"",b:g[k].b,a:g[k].a}));
    const tb=MON.map((_,i)=>sum(rows.map(r=>r.b[i]))),ta=rows.some(r=>r.a)?MON.map((_,i)=>sum(rows.map(r=>r.a?r.a[i]:0))):null;rows.push({l:"Total net revenue",c:"b t",b:tb,a:ta})}
  const cell=(b,a,ok)=>{if(!ok||!a)return `<td>${fk(b)}</td><td></td><td></td><td></td>`;const d=a-b;return `<td>${fk(b)}</td><td class="fy">${fk(a)}</td><td class="${cls(d)}">${fk(d)}</td><td class="${cls(d)}">${Math.abs(b)>0.5?fp(d/Math.abs(b)):""}</td>`};
  const tr=rows.map(r=>`<tr class="${r.c}"><td>${esc(r.l)}</td>${cell(mS(r.b,mo),r.a?mS(r.a,mo):null,has(mo)&&r.a)}${cell(yS(r.b),r.a?yS(r.a):null,has(mo)&&r.a)}<td>${fk(sum(r.b))}</td></tr>`).join("");
  const moOpts=MON.map((m,i)=>[String(i),m+" 27"]);
  const ttl=has(mo)?"":"";
  document.getElementById("app").innerHTML=`<div class="chips">${sel("vmo","Month",moOpts,String(mo))}${seg("vrw",[["pl","P&L"],["ch","Channel"],["rg","Region"],["cu","Customer"],["en","Legal entity"]],v.rows)}${sel("ven","Legal entity",[["","All entities"]].concat(ENS.filter(e=>D.bud.some(x=>x[3]===e&&Math.abs(fyb(x,"nr"))>0.5)).map(e=>[e,e])),v.en)}</div>
  <h2>FY27 Budget vs Actuals · ${MON[mo]} 27${v.en?" · "+esc(v.en):""}</h2>
  <section><div class="sh"><h3>${v.rows==="pl"?"P&amp;L":"Net revenue by "+{ch:"channel",rg:"region",cu:"customer",en:"legal entity"}[v.rows]}</h3><span class="src">Actuals: NetSuite, closed months ${n?"Jan-"+MON[n-1]+" 27":"none yet"} · ${CU}</span></div>
   <div class="sc"><table><thead><tr><th></th><th colspan="4" style="text-align:center">${MON[mo]} 27</th><th colspan="4" style="text-align:center">YTD ${MON[mo]} 27</th><th></th></tr>
   <tr><th></th><th>Budget</th><th class="fy">Actual</th><th>Var</th><th>%</th><th>Budget</th><th class="fy">Actual</th><th>Var</th><th>%</th><th>FY27 Budget</th></tr></thead><tbody>${tr}</tbody></table></div></section>`;
  document.getElementById("vmo").onchange=e=>{st.va.mo=+e.target.value;renderBVA()};bindSeg("vrw",x=>{st.va.rows=x;renderBVA()});document.getElementById("ven").onchange=e=>{st.va.en=e.target.value;renderBVA()}}

/* ================= P&L ================= */
const PLD=[["Net revenue","Net revenue","b"],["Cost of goods","Cost of goods",""],["PC1","PC1","b t"],["%PC1","PC1 %","p"],
 ["Channel commissions","Channel commissions",""],["Fulfilment","Fulfilment",""],["PC2","PC2","b t"],["%PC2","PC2 %","p"],
 ["Marketing","Marketing",""],["PC3","PC3","b t"],["%PC3","PC3 %","p"],["OH","Total opex",""],["EBITDA","EBITDA","b t"],["%EBITDA","EBITDA %","p"]];
const VAR=["Net revenue","Cost of goods","Channel commissions","Fulfilment","FBA storage and other","Marketing"];
function plMonthly(y){const P=D.pl,r={};Object.keys(P).forEach(k=>r[k]=P[k][y].slice());const add=(a,b)=>a.map((v,i)=>v+b[i]);
  r.PC1=add(r["Net revenue"],r["Cost of goods"]);r.PC2=add(add(add(r.PC1,r["Channel commissions"]),r["Fulfilment"]),r["FBA storage and other"]);r.PC3=add(r.PC2,r["Marketing"]);
  r.OH=Object.keys(P).filter(k=>!VAR.includes(k)).reduce((a,k)=>add(a,r[k]),Array(12).fill(0));r.EBITDA=add(r.PC3,r.OH);return r}
function plCols(r,y,mode){const out=[];const pick=f=>{const o={};Object.keys(r).forEach(k=>o[k]=f(r[k]));return o};
  if(mode==="m"){for(let i=0;i<12;i++)out.push({h:MON[i],F:y==="26"&&i>=10,v:pick(a=>a[i])})}
  else{for(let q=0;q<4;q++)out.push({h:"Q"+(q+1),F:y==="26"&&q===3,v:pick(a=>sum(a.slice(q*3,q*3+3)))})}
  out.push({h:"FY"+y+(y==="27"?" Budget":y==="26"?" Actuals":" Actual"),fy:true,v:pick(a=>sum(a))});return out}
function cell(k,col){const v=col.v;if(k.startsWith("%")){const b=k.slice(1);const d=v["Net revenue"];return d?fp(v[b]/d):""}return fk(v[k])}
function renderPLE(){const en=st.plEn;const B=D.bud.filter(r=>r[3]===en);const M=k=>MON.map((_,i)=>sum(B.map(r=>mv(r,k,i))));
  const nr=M("nr"),cg=M("cogs"),p1=M("pc1"),cm=M("com"),fl=M("ful"),p2=M("pc2"),mk=M("mkt"),p3=M("pc3");
  const ox={};D.opex.filter(r=>r[2]===en).forEach(r=>{ox[r[0]]=ox[r[0]]||Array(12).fill(0);r.slice(3,15).forEach((v,i)=>ox[r[0]][i]+=v)});
  const ol=OXL.filter(l=>ox[l]&&sum(ox[l].map(Math.abs))>0.05);const ot=MON.map((_,i)=>sum(ol.map(l=>ox[l][i])));const eb=p3.map((v,i)=>v+ot[i]);
  const f26=a26({en:en})||Array(12).fill(0);
  const r=(l,a,c)=>`<tr class="${c||""}"><td>${esc(l)}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(a))}</td></tr>`;
  const rp=(l,a)=>`<tr class="p"><td>${l}</td>${a.map((v,i)=>`<td>${nr[i]?fp(v/nr[i]):""}</td>`).join("")}<td class="fy">${sum(nr)?fp(sum(a)/sum(nr)):""}</td></tr>`;
  let tb=r("Net revenue",nr,"b")+r("Cost of goods",cg)+r("PC1",p1,"b t")+rp("PC1 %",p1)+r("Channel commissions",cm)+r("Fulfilment",fl)+r("PC2",p2,"b t")+rp("PC2 %",p2)+r("Marketing",mk)+r("PC3",p3,"b t")+rp("PC3 %",p3);
  ol.forEach(l=>tb+=r(l,ox[l],"n"));tb+=r("Total opex",ot)+r("EBITDA",eb,"b t")+rp("EBITDA %",eb);
  if(sum(f26.map(Math.abs))>0.5)tb+=`<tr class="t"><td>FY26 Actuals net revenue</td>${f26.map((v,i)=>`<td class="${i>=10?"fct":""}">${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(f26))}</td></tr>`;
  let hs="";
  if(en==="Tutti Frutti Direct Ltd"&&D.tfl){const T=D.tfl,ob=D.tflb;const g=k=>(T.find(x=>x[0]===k)||[]).slice(1,13);
    const P=new Set(["PC1","PC2","PC3","EBITDA","Operating profit (EBIT)","Profit before tax","Net profit","Net revenue"]);
    const ht=T.map(x=>`<tr class="${P.has(x[0])?"b"+(x[0]==="Net revenue"?"":" t"):""}"><td>${esc(x[0])}</td>${x.slice(1,13).map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(sum(x.slice(1,13)))}</td><td>${fk(x[13])}</td></tr>`).join("");
    const tbE=sum(eb),oth=ob["PC3"][1]+ob["PC3"][2]+ob["PC3"][3]+ob["PC3"][4],tflE=sum(g("EBITDA"));const sal=tflE-tbE-oth;
    const rc=[["Tutti Bambini EBITDA in Tutti Frutti Direct Ltd (budget)",tbE,"b"],["Other brands sold through the entity (PC3)",oth,""],["Salaries: group roles at full cost in the entity, AP-cost roles out",sal,""],["Tutti Frutti Direct Ltd EBITDA (HSBC)",tflE,"b t"]];
    hs=`<section><div class="sh"><h3>Tutti Frutti Direct Ltd P&amp;L as sent to HSBC</h3><span class="src">All brands · FY27 Budget · ${CU}</span></div>
     <div class="sc"><table><thead><tr><th></th>${MON.map(x=>`<th>${x}</th>`).join("")}<th class="fy">FY27 Budget</th><th>YTD Sep-26</th></tr></thead><tbody>${ht}</tbody></table></div></section>
     <section style="max-width:760px"><div class="sh"><h3>EBITDA reconciliation</h3><span class="src">FY27 Budget · ${CU}</span></div><table><tbody>${rc.map(([l,v,c])=>`<tr class="${c}"><td>${esc(l)}</td><td class="fy">${fk(v)}</td></tr>`).join("")}</tbody></table></section>`}
  out().innerHTML=`<h2>P&amp;L · ${esc(en)}</h2><div class="bar">${sel("ple","Legal entity",[["","All entities"]].concat(ENS.filter(e=>D.bud.some(x=>x[3]===e&&Math.abs(fyb(x,"nr"))>0.5)).map(e=>[e,e])),en)}</div>
  <section><div class="sh"><h3>iL Tutto in ${esc(en)}</h3><span class="src">FY27 Budget · ${CU}</span></div>
   <div class="sc"><table><thead><tr><th>${CU}</th>${MON.map(x=>`<th>${x}</th>`).join("")}<th class="fy">FY27 Budget</th></tr></thead><tbody>${tb}</tbody></table></div></section>${hs}`;
  document.getElementById("ple").onchange=e=>{st.plEn=e.target.value;renderPL()}}
function renderPL(){if(st.plEn)return renderPLE();const yrs=["25","26","27"],R={},F={};yrs.forEach(y=>{R[y]=plMonthly(y);const c=plCols(R[y],y,"q");F[y]=c[c.length-1].v});
  let cols;if(st.plMode==="fy")cols=[{h:"FY25 Actual",v:F["25"]},{h:"FY26 Actuals",v:F["26"],note:true},{h:"FY27 Budget",v:F["27"],fy:true},{h:"FY27 vs FY26",d:true},{h:"%",dp:true}];
  else if(st.plYear==="v"||st.plYear==="vp"){const c7=plCols(R["27"],"27",st.plMode),c6=plCols(R["26"],"26",st.plMode);cols=c7.map((c,i)=>({h:c.fy?"FY27 vs FY26":c.h,fy:c.fy,vv:true,pc:st.plYear==="vp",a:c.v,b:c6[i].v}))}
  else cols=plCols(R[st.plYear],st.plYear,st.plMode);
  const th=`<tr><th>${CU}</th>`+cols.map(c=>`<th class="${c.fy?"fy":""}${c.F?" fct":""}">${c.h}${c.F||c.note?'<span class="tag">F</span>':""}</th>`).join("")+"</tr>";
  let tb="";PLD.forEach(([k,l,c])=>{tb+=`<tr class="${c}"><td>${l}</td>`+cols.map(col=>{
      if(col.d){if(k.startsWith("%")){const b=k.slice(1);const a=F["27"][b]/F["27"]["Net revenue"]-F["26"][b]/F["26"]["Net revenue"];const bp=Math.round(a*10000);return `<td class="${cls(bp)}">${bp?(bp<0?"(":"")+Math.abs(bp).toLocaleString("en-GB")+" bps"+(bp<0?")":""):""}</td>`}
        const a=F["27"][k]-F["26"][k];return `<td class="${cls(a)}">${fk(a)}</td>`}
      if(col.dp){if(k.startsWith("%"))return "<td></td>";const b=F["26"][k];const a=F["27"][k]-b;return `<td class="${cls(a)}">${Math.abs(b)>0.5?fp(a/Math.abs(b)):""}</td>`}
      if(col.vv){if(k.startsWith("%")){const b=k.slice(1);const na=col.a["Net revenue"],nb=col.b["Net revenue"];if(!na||!nb)return `<td class="${col.fy?"fy":""}"></td>`;const bp=Math.round((col.a[b]/na-col.b[b]/nb)*10000);return `<td class="${col.fy?"fy ":""}${cls(bp)}">${bp?(bp<0?"(":"")+Math.abs(bp).toLocaleString("en-GB")+" bps"+(bp<0?")":""):"-"}</td>`}
        const a=col.a[k]-col.b[k];if(col.pc){const bb=col.b[k];return `<td class="${col.fy?"fy ":""}${cls(a)}">${Math.abs(bb)>0.5?fp(a/Math.abs(bb)):""}</td>`}return `<td class="${col.fy?"fy ":""}${cls(a)}">${fk(a)}</td>`}
      return `<td class="${col.fy?"fy":""}${col.F?" fct":""}">${cell(k,col)}</td>`}).join("")+"</tr>"});
  const ser=[{name:"FY25 Actual",short:"FY25",color:C.sand,vals:R["25"][st.plChart]},{name:"FY26 Actuals",short:"FY26",color:C.peach,vals:R["26"][st.plChart],fcFrom:10},{name:"FY27 Budget",short:"FY27",color:C.g1,vals:R["27"][st.plChart],w:3}];
  const b27={},a=r=>st.brg==="ch"?r[1]:r[2],f26={};D.bud.forEach(r=>b27[a(r)]=(b27[a(r)]||0)+fyb(r,"nr"));D.a26.forEach(r=>f26[a(r)]=(f26[a(r)]||0)+a26s(r,"nr"));
  const ks=(st.brg==="ch"?CHS:RGS).filter(k=>Math.abs((b27[k]||0)-(f26[k]||0))>0.5);
  const steps=[{l:"FY26 Actuals",v:F["26"]["Net revenue"],tot:1}].concat(ks.map(k=>({l:k,v:(b27[k]||0)-(f26[k]||0)}))).concat([{l:"FY27 Budget",v:F["27"]["Net revenue"],tot:1}]);
  out().innerHTML=`<h2>P&amp;L</h2><div class="bar">${sel("ple","Legal entity",[["","All entities"]].concat(ENS.filter(e=>D.bud.some(x=>x[3]===e&&Math.abs(fyb(x,"nr"))>0.5)).map(e=>[e,e])),"")}</div>
  <section><div class="sh"><h3>Brand P&amp;L</h3><div class="bar" style="margin:0">${seg("plm",[["fy","Full year"],["q","Quarters"],["m","Months"]],st.plMode)}${st.plMode==="fy"?"":seg("ply",[["27","FY27 Budget"],["26","FY26 Actuals"],["25","FY25 Actual"],["v","FY27 vs FY26"],["vp","FY27 vs FY26 %"]],st.plYear)}</div></div>
   <div class="sc"><table><thead>${th}</thead><tbody>${tb}</tbody></table></div></section>
  <section><div class="sh"><h3>Monthly trend</h3>${seg("plc",[["Net revenue","Net revenue"],["PC3","PC3"],["EBITDA","EBITDA"]],st.plChart)}</div>
   ${legend([{name:"FY25 Actual",color:C.sand},{name:"FY26 Actuals",color:C.peach},{name:"FY27 Budget",color:C.g1},{name:"Nov-Dec 26 forecast",fc:true}])}
   <div class="sc">${lines({labels:MON,series:ser})}</div></section>`;
  document.getElementById("ple").onchange=e=>{st.plEn=e.target.value;renderPL()};bindSeg("plc",v=>{st.plChart=v;renderPL()});bindSeg("plm",v=>{st.plMode=v;renderPL()});bindSeg("ply",v=>{st.plYear=v;renderPL()});bindSeg("brg",v=>{st.brg=v;renderPL()})}

/* ================= EXPLORER ================= */
const MEAS=[["gs","Gross sales"],["reb","Rebates"],["nr","Net revenue"],["cogs","Cost of goods"],["pc1","PC1"],["com","Channel commissions"],["ful","Fulfilment"],["pc2","PC2"],["mkt","Marketing"],["pc3","PC3"]];
const DIM={ch:[1,"Channel"],rg:[2,"Region"],cu:[0,"Customer"],en:[3,"Legal entity"]};
function exRows(skip){const e=st.ex;return D.bud.filter(r=>Object.keys(DIM).every(k=>k===skip||!e[k]||r[DIM[k][0]]===e[k]))}
function optsFor(k){const rows=exRows(k),t={};rows.forEach(r=>{const v=r[DIM[k][0]];t[v]=(t[v]||0)+fyb(r,"nr")});
  let keys=Object.keys(t).filter(x=>x!=="-");keys=k==="ch"?keys.sort(ordCh):k==="rg"?keys.sort((a,b)=>RGS.indexOf(a)-RGS.indexOf(b)):keys.sort((a,b)=>t[b]-t[a]);if(st.ex[k]&&!keys.includes(st.ex[k]))keys.unshift(st.ex[k]);
  return [["",{ch:"All channels",rg:"All regions",cu:"All customers",en:"All entities",ty:"All types"}[k]]].concat(keys.map(x=>[x,x]))}
function renderEX(){const e=st.ex,rows=exRows();const di=DIM[e.rows][0];const grp={};rows.forEach(r=>{const k=r[di];if(!grp[k])grp[k]=Array(12).fill(0);for(let i=0;i<12;i++)grp[k][i]+=mv(r,e.meas,i)});
  const keys=Object.keys(grp).filter(k=>sum(grp[k].map(Math.abs))>0.05).sort((a,b)=>Math.abs(sum(grp[b]))-Math.abs(sum(grp[a])));const tot=Array(12).fill(0);keys.forEach(k=>grp[k].forEach((v,i)=>tot[i]+=v));const T=sum(tot);
  const S={};["nr","pc1","pc2","mkt","pc3"].forEach(m=>S[m]=sum(rows.map(r=>fyb(r,m))));
  const strip=`<div class="sc"><table class="strip"><thead><tr><th>Selection</th><th>Net revenue</th><th>PC1</th><th>PC1 %</th><th>PC2</th><th>PC2 %</th><th>Marketing</th><th>PC3</th><th>PC3 %</th></tr></thead>
   <tbody><tr class="b"><td>${esc(selLabel())}</td><td>${fk(S.nr)}</td><td>${fk(S.pc1)}</td><td>${S.nr?fp(S.pc1/S.nr):""}</td><td>${fk(S.pc2)}</td><td>${S.nr?fp(S.pc2/S.nr):""}</td><td>${fk(S.mkt)}</td><td>${fk(S.pc3)}</td><td>${S.nr?fp(S.pc3/S.nr):""}</td></tr></tbody></table></div>`;
  const PAL=[C.g1,C.g2,C.peach,C.terra,C.sand,C.g3,C.mut];const top=keys.slice(0,6),rest=keys.slice(6);
  const per=e.per==="q";const lab=per?["Q1","Q2","Q3","Q4"]:MON;const agg=a=>per?[0,1,2,3].map(q=>sum(a.slice(q*3,q*3+3))):a;
  const series=top.map((k,i)=>({name:k,color:PAL[i],vals:agg(grp[k])}));if(rest.length)series.push({name:"All other",color:C.grey,vals:agg(MON.map((_,i)=>sum(rest.map(k=>grp[k][i]))))});
  const th=`<tr><th>${DIM[e.rows][1]}</th>${lab.map(c=>`<th>${c}</th>`).join("")}<th class="fy">FY27 Budget</th><th>Share</th></tr>`;
  let tb=keys.map(k=>{const a=agg(grp[k]),s=sum(a);return `<tr class="ck" data-k="${esc(k)}"><td>${esc(k)}</td>${a.map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(s)}</td><td>${T?fp(s/T):""}</td></tr>`}).join("");
  tb+=`<tr class="b t"><td>Total</td>${agg(tot).map(v=>`<td>${fk(v)}</td>`).join("")}<td class="fy">${fk(T)}</td><td>${T?"100.0%":""}</td></tr>`;
  if(e.meas!=="nr"&&e.meas!=="gs"){const nr=Array(12).fill(0);rows.forEach(r=>{for(let i=0;i<12;i++)nr[i]+=mv(r,"nr",i)});const an=agg(nr);tb+=`<tr class="p"><td>% of net revenue</td>${agg(tot).map((v,i)=>`<td>${an[i]?fp(v/an[i]):""}</td>`).join("")}<td class="fy">${sum(nr)?fp(T/sum(nr)):""}</td><td></td></tr>`}
  const anyF=Object.keys(DIM).some(k=>e[k]);const neg=["cogs","com","ful","mkt","reb"].includes(e.meas);
  out().innerHTML=`<h2>Budget explorer</h2>
  <section><div class="bar">${sel("fch","Channel",optsFor("ch"),e.ch)}${sel("frg","Region",optsFor("rg"),e.rg)}${sel("fcu","Customer",optsFor("cu"),e.cu)}${sel("fen","Legal entity",optsFor("en"),e.en)}
   ${anyF?`<button class="reset" id="rst" type="button">Clear filters</button>`:""}</div>${strip}</section>
  <section><div class="sh"><div class="bar" style="margin:0">${sel("frw","Rows",Object.keys(DIM).map(k=>[k,DIM[k][1]]),e.rows)}${sel("fms","Measure",MEAS,e.meas)}<div class="f"><label>Period</label>${seg("fpe",[["m","Months"],["q","Quarters"]],e.per)}</div></div><span class="src">FY27 Budget · ${CU}</span></div>
   ${legend(series.map(s=>({name:s.name,color:s.color})))}
   <div class="sc">${stack({labels:lab,series:neg?series.map(s=>({...s,vals:s.vals.map(v=>-v)})):series,H:per?240:280,W:per?700:1100})}</div>
   <div class="sc" style="margin-top:12px"><table><thead>${th}</thead><tbody>${tb}</tbody></table></div></section>`;
  const on=(id,k)=>{document.getElementById(id).onchange=ev=>{st.ex[k]=ev.target.value;save();renderEX()}};
  on("fch","ch");on("frg","rg");on("fcu","cu");on("fen","en");on("frw","rows");on("fms","meas");
  bindSeg("fpe",v=>{st.ex.per=v;save();renderEX()});
  const r=document.getElementById("rst");if(r)r.onclick=()=>{Object.keys(DIM).forEach(k=>st.ex[k]="");save();renderEX()};
  document.querySelectorAll("tr.ck").forEach(tr=>tr.onclick=()=>{const k=e.rows;st.ex[k]=tr.dataset.k;const nx={ch:"cu",rg:"ch",en:"cu",ty:"cu"}[k];if(nx)st.ex.rows=nx;save();renderEX()})}
function selLabel(){const e=st.ex,p=[e.ch,e.rg,e.cu,e.en].filter(Boolean);return p.length?p.join(" · "):"iL Tutto total"}

/* ================= FY26 ACTUALS ================= */
function renderAC(){const a=st.ac,fc=new Set([10,11]),AM=a.m;const L=D.a26.filter(r=>(!a.ch||r[1]===a.ch)&&(!a.rg||r[2]===a.rg));
  const byc={};L.forEach(r=>{byc[r[1]]=byc[r[1]]||Array(12).fill(0);for(let i=0;i<12;i++)byc[r[1]][i]+=a26i(r,AM,i)});const chs=Object.keys(byc).sort(ordCh);const CO=CC();
  const ns=stack({labels:MON,series:chs.map(c=>({name:c,color:CO[c],vals:byc[c]})),fc,H:260,W:1000});
  const di={cu:0,ch:1,rg:2}[a.rows];const g={};L.forEach(r=>{const k=r[di];g[k]=g[k]||Array(12).fill(0);for(let i=0;i<12;i++)g[k][i]+=a26i(r,AM,i)});
  const keys=Object.keys(g).sort((x,y)=>a.rows==="ch"?ordCh(x,y):sum(g[y])-sum(g[x]));const tot=MON.map((_,i)=>sum(keys.map(k=>g[k][i])));
  const hd=`<tr><th>${{cu:"Customer",ch:"Channel",rg:"Region"}[a.rows]}</th>${MON.map((m,i)=>`<th class="${fc.has(i)?"fct":""}">${m}${fc.has(i)?'<span class="tag">F</span>':""}</th>`).join("")}<th>Jan-Oct actual</th><th class="fct">Nov-Dec forecast</th><th class="fy">FY26 Actuals</th></tr>`;
  const r1=(l,v,c)=>`<tr class="${c||""}"><td>${esc(l)}</td>${v.map((x,i)=>`<td class="${fc.has(i)?"fct":""}">${fk(x)}</td>`).join("")}<td>${fk(sum(v.slice(0,10)))}</td><td class="fct">${fk(sum(v.slice(10)))}</td><td class="fy">${fk(sum(v))}</td></tr>`;
  out().innerHTML=`<h2>FY26 Actuals</h2>
  <section><div class="bar"><div class="f"><label>Measure</label>${seg("acm",[["nr","Net revenue"],["gs","Gross sales"]],AM)}</div>${sel("ach","Channel",[["","All channels"]].concat(CHS.map(c=>[c,c])),a.ch)}${sel("arg","Region",[["","All regions"]].concat(RGS.map(x=>[x,x])),a.rg)}${sel("arw","Rows",[["cu","Customer"],["ch","Channel"],["rg","Region"]],a.rows)}</div>
   <div class="sh"><h3>${AM==="gs"?"Gross sales":"Net revenue"} by channel</h3><span class="src">${CU} · NetSuite Jan-Oct · Nov-Dec forecast</span></div>
   ${legend(chs.map(c=>({name:c,color:CO[c]})).concat([{name:"Forecast",fc:true}]))}<div class="sc">${ns}</div>
   <div class="sc" style="margin-top:12px"><table><thead>${hd}</thead><tbody>${keys.map(k=>r1(k,g[k])).join("")+r1(AM==="gs"?"Gross sales":"Net revenue",tot,"b t")}</tbody></table></div></section>`;
  bindSeg("acm",v=>{st.ac.m=v;renderAC()});[["ach","ch"],["arg","rg"],["arw","rows"]].forEach(([id,k])=>{document.getElementById(id).onchange=e=>{st.ac[k]=e.target.value;renderAC()}})}


/* ================= MARKETING ================= */
function renderMK(){const m=st.mk;const R=D.bud.filter(r=>!m.ch||r[1]===m.ch);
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
function mkEN(){const c={},t={};D.bud.forEach(r=>{const k=r[3]+"|"+r[1];c[k]=c[k]||[0,0];c[k][0]-=fyb(r,"mkt");c[k][1]+=fyb(r,"nr");t[r[3]]=t[r[3]]||[0,0];t[r[3]][0]-=fyb(r,"mkt");t[r[3]][1]+=fyb(r,"nr")});
  const rw=(l,v,cl)=>`<tr class="${cl}"><td>${esc(l)}</td>${MON.length?"":""}<td>${fk(v[1])}</td><td class="fy">${fk(v[0])}</td><td>${v[1]>0.5?fp(v[0]/v[1]):""}</td></tr>`;
  let h=`<table><thead><tr><th></th><th>Net revenue</th><th class="fy">Marketing</th><th>% of net revenue</th></tr></thead><tbody>`,T=[0,0];
  ENS.forEach(e=>{if(!t[e]||(Math.abs(t[e][0])<0.05&&Math.abs(t[e][1])<0.5))return;T[0]+=t[e][0];T[1]+=t[e][1];h+=rw(e,t[e],"cat");CHS.forEach(ch=>{const v=c[e+"|"+ch];if(v&&Math.abs(v[0])>0.05)h+=rw(ch,v,"n")})});
  return h+rw("Total",T,"b t")+"</tbody></table>"}
function mkPL(){const c={};D.bud.forEach(r=>{const k=r[2]+"|"+r[1];c[k]=c[k]||[0,0];c[k][0]-=fyb(r,"mkt");c[k][1]+=fyb(r,"nr")});
  let t=`<table><thead><tr><th></th><th class="fy">Marketing</th><th>% of net revenue</th></tr></thead><tbody>`,T=[0,0];
  RGS.forEach(R=>{const cs=CHS.filter(x=>c[R+"|"+x]&&Math.abs(c[R+"|"+x][0])>0.05);if(!cs.length)return;const s=[0,0];CHS.forEach(x=>{if(c[R+"|"+x]){s[0]+=c[R+"|"+x][0];s[1]+=c[R+"|"+x][1]}});T[0]+=s[0];T[1]+=s[1];
    t+=`<tr class="cat"><td>${esc(R)}</td><td class="fy">${fk(s[0])}</td><td>${s[1]?fp(s[0]/s[1]):""}</td></tr>`+cs.map(x=>`<tr class="n"><td>${esc(x)}</td><td class="fy">${fk(c[R+"|"+x][0])}</td><td>${c[R+"|"+x][1]>0.5?fp(c[R+"|"+x][0]/c[R+"|"+x][1]):""}</td></tr>`).join("")});
  return t+`<tr class="b t"><td>iL Tutto</td><td class="fy">${fk(T[0])}</td><td>${fp(T[0]/T[1])}</td></tr></tbody></table>`}


function conv(src,cur){const o=JSON.parse(JSON.stringify(src));o.bud=o.bud.map(r=>[r[0],r[1],r[2],r[3],"-"].concat(r.slice(4)));if(cur==="GBP")return o;
  const f=o.fx,f7=f["27"][0];const fxr=o.bud.find(r=>r[0]==="FX adjustment")||null;
  o.bud.forEach(r=>{for(let k=0;k<6;k++)for(let i=0;i<12;i++){const j=5+k*12+i;r[j]=r[0]==="FX adjustment"?0:r[j]*f7}});
  o.a26.forEach(r=>{for(let i=0;i<12;i++){r[3+i]*=f["26"][i];r[15+i]*=f["26"][i]}});
  (o.sub||[]).forEach(r=>{for(let i=0;i<12;i++){r[3+i]*=f["26"][i];r[15+i]*=f["26"][i]}});
  o.opex.forEach(r=>{for(let i=0;i<12;i++)r[3+i]*=f7});
  const adj={"Net revenue":0,"Cost of goods":1,"Channel commissions":2,"Fulfilment":3,"Marketing":4};const src0=src.bud.find(r=>r[0]==="FX adjustment");
  Object.keys(o.pl).forEach(k=>{const P=o.pl[k];["25","26"].forEach(y=>{P[y]=P[y].map((v,i)=>v*f[y][i])});P["27"]=P["27"].map((v,i)=>(v-(src0&&adj[k]!=null?src0[4+adj[k]*12+i]:0))*f7)});
  return o}
function setCur(){CU="k "+st.cur;CS=st.cur==="AUD"?"A$":"£";D=conv(D0,st.cur)}
function out(){return document.getElementById("sub")||document.getElementById("app")}
function renderDet(){document.getElementById("app").innerHTML=`<div class="bar">${seg("dsg",[["pl","P&L"],["ex","Budget explorer"]],st.det)}</div><div id="sub"></div>`;
  bindSeg("dsg",v=>{st.det=v;renderDet()});if(st.det==="ac")st.det="pl";({pl:renderPL,ex:renderEX})[st.det]()}
function render(){if(!D)return;pal();({plan:renderPlan,marketing:renderMK,opex:renderOX,detail:renderDet})[st.tab]()}
const mq=window.matchMedia("(prefers-color-scheme: dark)");if(mq.addEventListener)mq.addEventListener("change",render);
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
nav();
try{D0=JSON.parse(document.getElementById("iltdata").textContent);setCur();route()}catch(e){document.getElementById("app").innerHTML=`<div class="load">The budget data could not be loaded. Reload the page to try again.</div>`}
})();
