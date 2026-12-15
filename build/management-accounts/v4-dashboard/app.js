"use strict";
const $=id=>document.getElementById(id);
const P=D.pl,LASTM=10,YR=2026;
const MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MF=["January","February","March","April","May","June","July","August","September","October","November","December"];
const NM={CONSO:"Total group",TTBG:"TTBG",TUT:"TB",ILT:"ILT",SMO:"SMO",BAG:"BAG",BOB:"BOB",BUG:"BUG",TRU:"TRU",AMZ:"AMZ Wellness",HTL:"HTL",IGR:"Intra-group warehouse recharge"};
const SC={
  T:{biz:["TTBG","TUT","ILT","SMO"],rows:[["TUT",""],["ILT",""],["SMO",""],["TTBG","t"]],tot:"TTBG",segs:["TUT","ILT","SMO"]},
  G:{biz:["CONSO","TTBG","BAG","AMZ","HTL","TUT","ILT","SMO","BOB","BUG","TRU"],
     rows:[["TTBG","b"],["TUT","i"],["ILT","i"],["SMO","i"],["BAG","b"],["BOB","i"],["BUG","i"],["TRU","i"],["AMZ","b"],["HTL","b"],["IGR","b"],["CONSO","t"]],
     tot:"CONSO",segs:["TTBG","BAG","AMZ","HTL","IGR"]}
};
const OH=[["wh","3PL & warehouse"],["sal","Salaries"],["prof","Professional & consultancy"],["aud","Audit & tax compliance"],["onc","Other non-allocated COGS"],["sys","Systems & software"],["off","Office"],["ins","Insurance"],["npd","New product development"],["te","Travel & entertainment"],["omk","Other marketing"],["bank","Bank charges"],["oth","Other cost"]];
const PLR=[["nr","Net revenue","b"],["cogs","Inventory cost",""],["pc1","PC1","b"],["%pc1","PC1 %","p"],["comm","Commission",""],["ful","Fulfilment",""],["fba","FBA storage & other",""],["pc2","PC2","b"],["%pc2","PC2 %","p"],["mkt","Marketing",""],["pc3","PC3","b"],["%pc3","PC3 %","p"],["oh","Overheads","x"],["ebitda","EBITDA","t"],["%ebitda","EBITDA %","p"]];
const S={v:"sum",sc:"T",per:"M",m:LASTM,biz:"TTBG",ent:"G",ohOpen:true};
const C={g:"#3F5A3C",g2:"#5E7B5A",sage:"#7E9A78",mint:"#B9CDB3",cream:"#C9BFAF",gold:"#C9A66B",ink:"#2A2D28",mut:"#6F7469",rule:"#E4E1DA",band:"#EEF3EC",terr:"#B77758"};
const IMG={sum:"img/pl.jpg",pl:"img/hero.jpg",rev:"img/rev.jpg",cf:"img/cash.jpg"};

/* format */
function fk(v){if(v==null||!isFinite(v))return "-";const r=Math.round(v/1000);if(r===0)return "-";const s=Math.abs(r).toLocaleString("en-GB");return r<0?"("+s+")":s;}
function fp(v){if(v==null||!isFinite(v))return "-";const r=Math.round(v*1000)/10;if(r===0)return "-";return r<0?"("+Math.abs(r).toFixed(1)+"%)":r.toFixed(1)+"%";}
function fpt(v){if(v==null||!isFinite(v))return "-";const r=Math.round(v*1000)/10;if(r===0)return "-";return r<0?"("+Math.abs(r).toFixed(1)+" pts)":r.toFixed(1)+" pts";}
function fv(c){if(c==null)return "";if(typeof c==="string")return c;if(c.f==="p")return fp(c.v);if(c.f==="pt")return fpt(c.v);if(c.f==="t")return c.v;return fk(c.v);}
const K=v=>({v,f:"k"}),PC=v=>({v,f:"p"}),PT=v=>({v,f:"pt"});
const dv=(a,b)=>(b==null||Math.abs(b)<1000)?null:(a-b)/Math.abs(b);
const rt=(a,b)=>(b&&Math.abs(b)>=100000)?a/b:null;

/* data access */
function months(){if(S.per==="M")return [S.m];if(S.per==="Q")return [1,2,3];if(S.per==="Y")return Array.from({length:S.m},(_,i)=>i+1);return Array.from({length:12},(_,i)=>i+1);}
function line(b,l,t,ms){const o=P[b];if(!o)return 0;if(l==="oh")return line(b,"ebitda",t,ms)-line(b,"pc3",t,ms);if(l==="oth_ch")return line(b,"nr",t,ms)-line(b,"amz",t,ms)-line(b,"dtc",t,ms)-line(b,"b2b",t,ms);const a=o[l]&&o[l][t];if(!a)return 0;return ms.reduce((s,m)=>s+(a[m-1]||0),0);}
const FY=()=>S.per==="F"||S.per==="Q";
function md(){if(S.per==="F")return {two:true,a:"rf",l:"ly",la:"FY26 reforecast",ll:"FY25",sa:"FY26",sl:"FY25"};if(S.per==="Q")return {two:true,a:"bud",l:"rf",la:"Q1 27 budget",ll:"Q1 26 actual",sa:"Q1 27",sl:"Q1 26"};return {two:false,a:"rf",r:"cim",l:"ly"};}
function perLabel(){if(S.per==="Q")return "Q1 2027 budget";if(S.per==="M")return MF[S.m-1]+" "+YR;if(S.per==="Y")return "Year to "+MF[S.m-1]+" "+YR;return "Full year "+YR+" reforecast";}
function cmpLabel(){return S.per==="Q"?"Budget vs Q1 2026 actual":S.per==="F"?"FY26 reforecast vs FY25":"Actual vs reforecast and last year";}
function tariff(b){const t=D.tar[b];return t?{ly:t[0],rf:t[1]}:{ly:0,rf:0};}

/* table models: {grp:[[label,span]], head:[..], rows:[{c,cells:[..]}]} */
function plModel(b){
  const ms=months(),M=md();
  const head=M.two?["",M.la,M.ll,"Var","Var %"]:["","Actual","Reforecast","Var","Var %","Last year","Var","Var %"];
  const rows=[];
  const nrA=line(b,"nr",M.a,ms),nrR=M.two?0:line(b,"nr",M.r,ms),nrL=line(b,"nr",M.l,ms);
  const push=(key,lab,cls)=>{
    if(key[0]==="%"){const k=key.slice(1);const a=rt(line(b,k,M.a,ms),nrA),l=rt(line(b,k,M.l,ms),nrL);
      if(M.two){rows.push({c:"p",cells:[lab,PC(a),PC(l),PT(a!=null&&l!=null?a-l:null),""]});return;}
      const r=rt(line(b,k,M.r,ms),nrR);rows.push({c:"p",cells:[lab,PC(a),PC(r),PT(a!=null&&r!=null?a-r:null),"",PC(l),PT(a!=null&&l!=null?a-l:null),""]});return;}
    const a=line(b,key,M.a,ms),l=line(b,key,M.l,ms);
    if(M.two){rows.push({c:cls,k:key,cells:[lab,K(a),K(l),K(a-l),PC(dv(a,l))]});return;}
    const r=line(b,key,M.r,ms);rows.push({c:cls,k:key,cells:[lab,K(a),K(r),K(a-r),PC(dv(a,r)),K(l),K(a-l),PC(dv(a,l))]});
  };
  for(const [k,lab,cls] of PLR){push(k,lab,cls);if(k==="oh")for(const [ok,ol] of OH)push(ok,ol,"s");}
  const t=tarFor(b);
  if(t){const a=line(b,"ebitda",M.a,ms)+t.a,l=line(b,"ebitda",M.l,ms)+t.l;
    if(M.two){rows.push({c:"",cells:["Tariffs added back",K(t.a),K(t.l),K(t.a-t.l),PC(dv(t.a,t.l))]});rows.push({c:"b",cells:["EBITDA incl. tariffs",K(a),K(l),K(a-l),PC(dv(a,l))]});}
    else{const r=line(b,"ebitda",M.r,ms)+t.r;rows.push({c:"",cells:["Tariffs added back",K(t.a),K(t.r),K(t.a-t.r),PC(dv(t.a,t.r)),K(t.l),K(t.a-t.l),PC(dv(t.a,t.l))]});rows.push({c:"b",cells:["EBITDA incl. tariffs",K(a),K(r),K(a-r),PC(dv(a,r)),K(l),K(a-l),PC(dv(a,l))]});}}
  return {head,rows};
}
// tariffs: FY from VF, YTD/Month for October from YTD Trading Summary
function tarFor(b){
  if(S.per==="F"){const t=D.tar[b];return t&&(t[0]||t[1])?{a:t[1],l:t[0]}:null;}
  if(S.per==="Q"||S.m!==LASTM)return null;
  const t=D.tarp[b];if(!t)return null;const x=t[S.per==="M"?"M":"Y"];if(!x[0]&&!x[1]&&!x[2])return null;return {l:x[0],r:x[1],a:x[2]};
}
// dashboard-style trading summary: one block per metric
const SUMROWS={T:[["TUT",""],["ILT",""],["SMO",""],["TTBG","t"]],
  G:[["TUT",""],["ILT",""],["SMO",""],["TTBG","t"],["BOB",""],["BUG",""],["TRU",""],["BAG","t"],["AMZ","t"],["HTL","t"],["IGR","t"],["CONSO","T"]]};
function tsModel(metric){
  const ms=months(),M=md(),sc=S.per==="Q"?"T":S.sc;let rows=SUMROWS[sc];
  if(metric==="nr")rows=rows.filter(([b])=>b!=="IGR");
  const com=S.per==="M"&&S.m===LASTM&&D.com[metric];
  let head;
  if(S.per==="F")head=["","FY25 actual","YTD Jan-Oct","YTG Nov-Dec","FY26 reforecast","Var vs FY25","Var %"];
  else if(S.per==="Q")head=["","Q1 26 actual","Jan 27","Feb 27","Mar 27","Q1 27 budget","Var vs Q1 26","Var %"];
  else head=["","Last year","Reforecast","Actual","Var vs RF","Var %","Var vs LY","Var %"].concat(com?["Commentary"]:[]);
  const out=[];
  const one=(b,c,lab,f)=>{
    const g=(t,mm)=>f?f(b,t,mm):line(b,metric,t,mm);
    if(S.per==="F"){const l=g("ly",ms),y=g("rf",[1,2,3,4,5,6,7,8,9,10]),n=g("rf",[11,12]),a=y+n;out.push({c,cells:[lab,K(l),K(y),K(n),K(a),K(a-l),PC(dv(a,l))]});}
    else if(S.per==="Q"){const l=g("rf",ms),m=[1,2,3].map(x=>g("bud",[x])),a=m[0]+m[1]+m[2];out.push({c,cells:[lab,K(l),...m.map(K),K(a),K(a-l),PC(dv(a,l))]});}
    else{const l=g("ly",ms),r=g("cim",ms),a=g("rf",ms);const cells=[lab,K(l),K(r),K(a),K(a-r),PC(dv(a,r)),K(a-l),PC(dv(a,l))];if(com)cells.push({v:(D.com[metric]||{})[b]||"",f:"t"});out.push({c,cells});}
  };
  for(const [b,c] of rows)one(b,c,NM[b]==="Total group"?"Total group":NM[b]==="TTBG"?"TTBG total":NM[b]==="BAG"?"BAG total":NM[b]==="HTL"?"HTL total":NM[b]);
  if(metric==="ebitda"){const tb=sc==="T"?"TTBG":"CONSO";const t=tarFor(tb);
    if(t){const tf=(b,ty)=>ty==="rf"&&S.per==="F"?null:null;
      if(S.per==="F")out.push({c:"",cells:["Tariffs added back",K(t.l),"","",K(t.a),K(t.a-t.l),PC(dv(t.a,t.l))]});
      else out.push({c:"",cells:["Tariffs added back",K(t.l),K(t.r),K(t.a),K(t.a-t.r),PC(dv(t.a,t.r)),K(t.a-t.l),PC(dv(t.a,t.l))].concat(com?[""]:[])});
      const e=(ty)=>line(tb,"ebitda",ty,ms);
      if(S.per==="F"){const a=e("rf")+t.a,l=e("ly")+t.l;out.push({c:"T",cells:["EBITDA incl. tariffs",K(l),"","",K(a),K(a-l),PC(dv(a,l))]});}
      else{const a=e("rf")+t.a,r=e("cim")+t.r,l=e("ly")+t.l;out.push({c:"T",cells:["EBITDA incl. tariffs",K(l),K(r),K(a),K(a-r),PC(dv(a,r)),K(a-l),PC(dv(a,l))].concat(com?[""]:[])});}}}
  return {head,rows:out};
}
function pctModel(){ // PC3 % and EBITDA % by business, like the dashboard margin block
  const ms=months(),M=md(),sc=S.per==="Q"?"T":S.sc;const rows=SUMROWS[sc].filter(([b])=>b!=="IGR"&&b!=="HTL");
  const head=M.two?["",M.sl+" PC3 %",M.sa+" PC3 %","Var",M.sl+" EBITDA %",M.sa+" EBITDA %","Var"]:["","PC3 % LY","PC3 % RF","PC3 % actual","vs RF","vs LY","EBITDA % LY","EBITDA % RF","EBITDA % actual","vs RF","vs LY"];
  const out=rows.map(([b,c])=>{const p=(k,t)=>rt(line(b,k,t,ms),line(b,"nr",t,ms));const d=(x,y)=>x!=null&&y!=null?x-y:null;
    if(M.two){const a3=p("pc3",M.a),l3=p("pc3",M.l),ae=p("ebitda",M.a),le=p("ebitda",M.l);return {c,cells:[NM[b]==="Total group"?"Total group":NM[b],PC(l3),PC(a3),PT(d(a3,l3)),PC(le),PC(ae),PT(d(ae,le))]};}
    const l3=p("pc3","ly"),r3=p("pc3","cim"),a3=p("pc3","rf"),le=p("ebitda","ly"),re=p("ebitda","cim"),ae=p("ebitda","rf");
    return {c,cells:[NM[b],PC(l3),PC(r3),PC(a3),PT(d(a3,r3)),PT(d(a3,l3)),PC(le),PC(re),PC(ae),PT(d(ae,re)),PT(d(ae,le))]};});
  return {head,rows:out};
}
function sumModel(){return tsModel("ebitda");}
function chModel(b){
  const ms=months(),fy=S.per==="F";
  const ch=[["amz","Amazon"],["dtc","DTC"],["b2b","B2B"],["oth_ch","Other"]];
  const nrA=line(b,"nr","rf",ms),nrL=line(b,"nr","ly",ms);
  const head=fy?["","FY26 reforecast","Mix","FY25","Var","Var %"]:["","Actual","Reforecast","Var","Var %","Mix","Last year","Var","Var %"];
  const rows=[];
  for(const [k,lab] of ch){const a=line(b,k,"rf",ms),r=line(b,k,"cim",ms);
    if(k==="oth_ch"&&Math.abs(a)<500&&Math.abs(r)<500)continue;
    rows.push({c:"",cells:fy?[lab,K(a),PC(rt(a,nrA)),"","",""]:[lab,K(a),K(r),K(a-r),PC(dv(a,r)),PC(rt(a,nrA)),"","",""]});}
  const r=line(b,"nr","cim",ms);
  rows.push({c:"t",cells:fy?["Net revenue",K(nrA),PC(1),K(nrL),K(nrA-nrL),PC(dv(nrA,nrL))]:["Net revenue",K(nrA),K(r),K(nrA-r),PC(dv(nrA,r)),PC(1),K(nrL),K(nrA-nrL),PC(dv(nrA,nrL))]});
  return {head,rows};
}
function brandModel(){
  const sc=S.per==="Q"?SC.T:SC[S.sc],ms=months(),M=md();
  const grp=M.two?[["",1],["Net revenue",4],["PC1 %",2],["PC3 %",2]]:[["",1],["Net revenue",5],["PC1 %",2],["PC3 %",2]];
  const head=M.two?["",M.sa,M.sl,"Var","Var %",M.sa,M.sl,M.sa,M.sl]:["","Actual","Reforecast","Var %","Last year","Var %","Actual","Last year","Actual","Last year"];
  const rows=[];
  for(const [b,c] of sc.rows){if(b==="IGR")continue;
    const a=line(b,"nr",M.a,ms),l=line(b,"nr",M.l,ms);
    const p1a=rt(line(b,"pc1",M.a,ms),a),p1l=rt(line(b,"pc1",M.l,ms),l),p3a=rt(line(b,"pc3",M.a,ms),a),p3l=rt(line(b,"pc3",M.l,ms),l);
    if(M.two)rows.push({c,cells:[NM[b],K(a),K(l),K(a-l),PC(dv(a,l)),PC(p1a),PC(p1l),PC(p3a),PC(p3l)]});
    else{const r=line(b,"nr","cim",ms);rows.push({c,cells:[NM[b],K(a),K(r),PC(dv(a,r)),K(l),PC(dv(a,l)),PC(p1a),PC(p1l),PC(p3a),PC(p3l)]});}}
  return {grp,head,rows};
}
const CFG=[["ebd","EBITDA",""],["adj","Tariffs and other P&L adjustments",""],["exc","Exceptional items",""],["ar","Receivables","s"],["inv","Inventory","s"],["oca","Other current assets","s"],["ap","Payables","s"],["oap","Other payables and accruals","s"],["wc","Working capital","b"],["tax","Tax and VAT",""],["cfo","Cash from operations","t"],["capex","Capex",""],["int","Interest paid",""],["debt","Debt drawn / (repaid)",""],["oth","FX, intercompany and other",""],["net","Net cash flow","t"],["open","Opening cash",""],["close","Closing cash","b"],["borr","Borrowings incl. accrued interest","s"]];
const CFE=[["ni","Net income",""],["ar","Receivables","s"],["inv","Inventory","s"],["oca","Other current assets","s"],["ap","Payables","s"],["tax","Tax","s"],["ocl","Other liabilities","s"],["ic","Intercompany","s"],["cfo","Cash from operations","t"],["cfi","Investing",""],["cff","Financing",""],["fx","FX",""],["net","Net cash flow","t"],["beg","Opening cash",""],["end","Closing cash","b"]];
function cfSeries(ent,k){
  if(ent==="G"){const c=D.cf;if(k==="wc")return c.ar.map((_,i)=>c.ar[i]+c.inv[i]+c.oca[i]+c.ap[i]+c.oap[i]);return c[k];}
  const c=D.ent[+ent].cf;return c[k==="open"?"beg":k==="close"?"end":k];
}
function cfModel(ent,upto){
  upto=upto||S.m;const defs=ent==="G"?CFG:CFE;
  const head=["",...MN.slice(0,upto).map(m=>m+" "+String(YR).slice(2)),"YTD"];
  const rows=defs.map(([k,lab,c])=>{const s=cfSeries(ent,k).slice(0,upto);
    const y=(k==="open"||k==="beg")?s[0]:(k==="close"||k==="end"||k==="borr")?s[upto-1]:s.reduce((a,b)=>a+b,0);
    return {c,k,cells:[lab,...s.map(K),K(y)]};});
  return {head,rows};
}

/* html table */
function tableHTML(M,opts){
  opts=opts||{};let h='<div class="tw"><table><thead>';
  if(M.grp)h+='<tr class="grp">'+M.grp.map(([l,s])=>`<th colspan="${s}">${l}</th>`).join("")+"</tr>";
  h+="<tr>"+M.head.map(x=>`<th${x==="Commentary"?' style="text-align:left"':""}>${x}</th>`).join("")+"</tr></thead><tbody>";
  const gs=[];if(M.grp){let c=0;for(const [,s] of M.grp){gs.push(c);c+=s;}}
  for(const r of M.rows){
    if(r.c==="s"&&opts.oh===false)continue;
    const cls=[r.c==="x"?"x b"+(opts.oh!==false?" open":""):r.c].join(" ");
    h+=`<tr class="${cls}">`+r.cells.map((c,i)=>`<td class="${gs.includes(i)&&i>0?"gl":""}${c&&c.f==="t"?" cm":""}">${fv(c)}</td>`).join("")+"</tr>";
  }
  return h+"</tbody></table></div>";
}

/* charts (SVG) */
function nice(mx){if(mx<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(mx)));const n=mx/p;return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p;}
function unit(mx){return mx>=1e6?{d:1e6,s:"£m",fmt:v=>(v/1e6).toFixed(1)}:{d:1e3,s:"£k",fmt:v=>Math.round(v/1e3).toLocaleString("en-GB")};}
function lab(u,v){const s=u.fmt(Math.abs(v));if(/^[0.,]+$/.test(s))return "-";return v<0?"("+s+")":s;}
function monthChart(b,l,title){
  const M=md(),q=S.per==="Q";
  const A=P[b][l][M.a]||new Array(12).fill(0),R=q?null:P[b][l].cim,L=P[b][l][q?"rf":"ly"];
  const all=[...A,...(R||[]),...L],mx=Math.max(0,...all),mn=Math.min(0,...all);const u=unit(Math.max(mx,-mn));
  const W=640,H=260,pl=8,pr=8,pt=22,pb=26,top=nice(mx),bot=mn<0?-nice(-mn):0;
  const y=v=>pt+(top-v)/(top-bot)*(H-pt-pb),bw=(W-pl-pr)/12;
  const sel=new Set(months());
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">`;
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="${C.cream}"/>`;
  A.forEach((v,i)=>{const x=pl+i*bw+bw*.18,w=bw*.64,fc=!q&&i>=LASTM;const y0=y(Math.max(v,0)),h=Math.abs(y(v)-y(0));const op=sel.has(i+1)||S.per==="F"?1:.38;
    s+=`<rect x="${x}" y="${y0}" width="${w}" height="${Math.max(h,.5)}" fill="${q?C.g2:fc?C.mint:C.g}" opacity="${op}"><title>${MN[i]}: ${fk(v)}k</title></rect>`;
    s+=`<text x="${x+w/2}" y="${v>=0?y0-5:y0+h+11}" text-anchor="middle" font-size="10" fill="${C.ink}" opacity="${op}">${lab(u,v)}</text>`;
    if(R)s+=`<line x1="${x-2}" x2="${x+w+2}" y1="${y(R[i])}" y2="${y(R[i])}" stroke="${C.ink}" stroke-width="1.6" opacity="${op*.8}"><title>Reforecast ${MN[i]}: ${fk(R[i])}k</title></line>`;
    s+=`<text x="${pl+i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="10" fill="${C.mut}">${MN[i]}</text>`;});
  s+=`<polyline points="${L.map((v,i)=>`${pl+i*bw+bw/2},${y(v)}`).join(" ")}" fill="none" stroke="${C.gold}" stroke-width="2"/>`;
  L.forEach((v,i)=>s+=`<circle cx="${pl+i*bw+bw/2}" cy="${y(v)}" r="2.6" fill="${C.gold}"><title>${MN[i]} ${q?YR:YR-1}: ${fk(v)}k</title></circle>`);
  const lg=q?`<span><i style="background:${C.g2}"></i>2027 budget</span><span><i class="ln" style="background:${C.gold}"></i>2026 actual and forecast</span>`
    :`<span><i style="background:${C.g}"></i>Actual</span><span><i style="background:${C.mint}"></i>Forecast</span><span><i class="ln" style="background:${C.ink}"></i>Reforecast</span><span><i class="ln" style="background:${C.gold}"></i>Last year</span>`;
  return `<h3>${title}${q?" 2027":""}, ${u.s}</h3><div class="lg">${lg}</div>`+s+"</svg>";
}
function waterfall(items,title){
  // items: [{n,v,t:'tot'|'d'}]
  let run=0;const bars=items.map(it=>{if(it.t==="tot"){run=it.v;return {...it,a:0,b:it.v};}const a=run;run+=it.v;return {...it,a,b:run};});
  const vals=bars.flatMap(x=>[x.a,x.b]);const mx=Math.max(0,...vals),mn=Math.min(0,...vals);const u=unit(Math.max(mx,-mn));
  const W=640,H=270,pl=8,pr=8,pt=22,pb=44,top=nice(mx),bot=mn<0?-nice(-mn):0;
  const y=v=>pt+(top-v)/(top-bot)*(H-pt-pb),bw=(W-pl-pr)/bars.length;
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">`;
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="${C.cream}"/>`;
  bars.forEach((x,i)=>{const X=pl+i*bw+bw*.16,w=bw*.68,t=Math.min(y(x.a),y(x.b)),h=Math.max(Math.abs(y(x.a)-y(x.b)),.8);
    const col=x.t==="tot"?C.g:(x.v>=0?C.sage:C.gold);
    s+=`<rect x="${X}" y="${t}" width="${w}" height="${h}" fill="${col}"><title>${x.n}: ${fk(x.v)}k</title></rect>`;
    if(i<bars.length-1)s+=`<line x1="${X+w}" x2="${X+bw}" y1="${y(x.b)}" y2="${y(x.b)}" stroke="${C.cream}" stroke-dasharray="2 2"/>`;
    const lv=x.t==="tot"?x.v:x.v;const ly=(x.t==="tot"?(x.v>=0?t-5:t+h+11):(x.v>=0?t-5:t+h+11));
    s+=`<text x="${X+w/2}" y="${ly}" text-anchor="middle" font-size="10" fill="${C.ink}" font-weight="${x.t==="tot"?600:400}">${x.t==="tot"?lab(u,lv):(/^[0.,]+$/.test(u.fmt(Math.abs(lv)))?"-":(lv>=0?"+":"-")+u.fmt(Math.abs(lv)))}</text>`;
    const words=x.n.split(" ");const l1=[],l2=[];words.forEach(wd=>((l1.join(" ")+" "+wd).length<=12&&!l2.length?l1:l2).push(wd));
    s+=`<text x="${X+w/2}" y="${H-28}" text-anchor="middle" font-size="10" fill="${C.mut}">${l1.join(" ")}</text>`;
    if(l2.length)s+=`<text x="${X+w/2}" y="${H-16}" text-anchor="middle" font-size="10" fill="${C.mut}">${l2.join(" ")}</text>`;});
  return `<h3>${title}, ${u.s}</h3>`+s+"</svg>";
}
function stackChart(b){
  const ks=[["b2b","B2B",C.g],["dtc","DTC",C.sage],["amz","Amazon",C.gold]];
  const tot=P[b].nr.rf,L=P[b].nr.ly,R=P[b].nr.cim;const mx=Math.max(...tot,...L,...R,0);const u=unit(mx);
  const W=640,H=260,pl=8,pr=8,pt=22,pb=26,top=nice(mx);const y=v=>pt+(top-v)/top*(H-pt-pb),bw=(W-pl-pr)/12;const sel=new Set(months());
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Net revenue by channel">`;
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="${C.cream}"/>`;
  for(let i=0;i<12;i++){const x=pl+i*bw+bw*.18,w=bw*.64;let acc=0;const op=(sel.has(i+1)||FY())?(i>=LASTM?.55:1):.35;
    const oth=tot[i]-ks.reduce((a,[k])=>a+P[b][k].rf[i],0);
    for(const [k,n,c] of ks){const v=Math.max(P[b][k].rf[i]+(k==="b2b"?oth:0),0);s+=`<rect x="${x}" y="${y(acc+v)}" width="${w}" height="${y(acc)-y(acc+v)}" fill="${c}" opacity="${op}"><title>${MN[i]} ${n}: ${fk(v)}k</title></rect>`;acc+=v;}
    s+=`<text x="${x+w/2}" y="${y(tot[i])-5}" text-anchor="middle" font-size="10" fill="${C.ink}" opacity="${op<1?.7:1}">${lab(u,tot[i])}</text>`;
    s+=`<text x="${pl+i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="10" fill="${C.mut}">${MN[i]}</text>`;}
  s+=`<polyline points="${L.map((v,i)=>`${pl+i*bw+bw/2},${y(v)}`).join(" ")}" fill="none" stroke="${C.ink}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
  return `<h3>Net revenue by channel, ${u.s}</h3><div class="lg">${ks.map(([,n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join("")}<span><i class="ln" style="background:${C.ink}"></i>Last year</span><span>Nov and Dec forecast</span></div>`+s+"</svg>";
}

/* views */
function head(t){return `<h2>${t}</h2><div class="per">${perLabel()} · ${cmpLabel()} · £'000</div>`;}
function vSum(){
  const q=S.per==="Q",sc=q?SC.T:SC[S.sc],ms=months(),tb=sc.tot,M=md();
  const segs=sc.segs.filter(b=>!(q&&b==="IGR"));
  const nm=b=>NM[b]==="Intra-group warehouse recharge"?"Intra-group":NM[b];
  const la=S.per==="F"?"FY26 RF":q?"Q1 27 budget":"Actual",ll=S.per==="F"?"FY25":q?"Q1 26":"Last year";
  const wfE=[{n:ll,v:line(tb,"ebitda",M.l,ms),t:"tot"},...segs.map(b=>({n:nm(b),v:line(b,"ebitda",M.a,ms)-line(b,"ebitda",M.l,ms),t:"d"})),{n:la,v:line(tb,"ebitda",M.a,ms),t:"tot"}];
  const wfR=[{n:ll,v:line(tb,"nr",M.l,ms),t:"tot"},...segs.filter(b=>b!=="IGR").map(b=>({n:nm(b),v:line(b,"nr",M.a,ms)-line(b,"nr",M.l,ms),t:"d"})),{n:la,v:line(tb,"nr",M.a,ms),t:"tot"}];
  return `<h2>Trading summary</h2><div class="per">${perLabel()} · ${cmpLabel()} · £'000</div>`+
   `<div class="blk"><h3>Net revenue</h3>${tableHTML(tsModel("nr"),{ts:1})}</div>`+
   `<div class="blk"><h3>PC3</h3>${tableHTML(tsModel("pc3"),{ts:1})}</div>`+
   `<div class="blk"><h3>EBITDA</h3>${tableHTML(tsModel("ebitda"),{ts:1})}</div>`+
   `<div class="blk"><h3>Margins</h3>${tableHTML(pctModel(),{ts:1})}</div>`+
   `<div class="grid2"><div>${monthChart(tb,"nr","Net revenue by month")}</div><div>${monthChart(tb,"ebitda","EBITDA by month")}</div>`+
   `<div>${waterfall(wfR,"Net revenue vs "+(q?"Q1 2026":S.per==="F"?"FY25":"last year"))}</div><div>${waterfall(wfE,"EBITDA vs "+(q?"Q1 2026":S.per==="F"?"FY25":"last year"))}</div></div>`;
}
function vPL(){
  const b=S.biz;
  return head("P&L, "+NM[b])+`<div class="grid2" style="margin-top:0"><div>${monthChart(b,"nr","Net revenue by month")}</div><div>${monthChart(b,"ebitda","EBITDA by month")}</div></div>`+`<div id="plt">${tableHTML(plModel(b),{oh:S.ohOpen})}</div>`;
}
function vRev(){
  const b=S.biz,q=S.per==="Q";
  const top=q?`<div class="grid2" style="margin-top:0"><div>${monthChart(b,"nr","Net revenue by month")}</div><div></div></div>`
    :`<div class="grid3" style="margin-top:0"><div>${stackChart(b)}</div><div><h3>By channel</h3>${tableHTML(chModel(b))}</div></div>`;
  return head("Revenue, "+NM[b])+top+`<h3>By brand, ${NM[(q?SC.T:SC[S.sc]).tot]}</h3>`+tableHTML(brandModel());
}
function vCF(){
  const e=S.ent,m=S.m,nm=e==="G"?"Group":D.ent[+e].name;
  const g=k=>cfSeries(e,k).slice(0,m);const sum=k=>g(k).reduce((a,b)=>a+b,0);
  let items;
  if(e==="G")items=[{n:"Opening cash",v:g("open")[0],t:"tot"},{n:"EBITDA",v:sum("ebd"),t:"d"},{n:"P&L adjustments",v:sum("adj"),t:"d"},{n:"Exceptional items",v:sum("exc"),t:"d"},{n:"Working capital",v:sum("wc"),t:"d"},{n:"Tax and VAT",v:sum("tax"),t:"d"},{n:"Capex",v:sum("capex"),t:"d"},{n:"Interest paid",v:sum("int"),t:"d"},{n:"Debt",v:sum("debt"),t:"d"},{n:"Other",v:sum("oth"),t:"d"},{n:"Closing cash",v:g("close")[m-1],t:"tot"}];
  else items=[{n:"Opening cash",v:g("beg")[0],t:"tot"},{n:"Net income",v:sum("ni"),t:"d"},{n:"Working capital",v:["ar","inv","oca","ap","tax","ocl"].reduce((a,k)=>a+sum(k),0),t:"d"},{n:"Intercompany",v:sum("ic"),t:"d"},{n:"Investing",v:sum("cfi"),t:"d"},{n:"Financing",v:sum("cff"),t:"d"},{n:"FX",v:sum("fx"),t:"d"},{n:"Closing cash",v:g("end")[m-1],t:"tot"}];
  const cl=g(e==="G"?"close":"end");
  const mx=Math.max(...cl,0),mn=Math.min(...cl,0);const u=unit(Math.max(mx,-mn));
  const W=640,H=270,pl=8,pr=8,pt=22,pb=44,top=nice(mx),bot=mn<0?-nice(-mn):0;const y=v=>pt+(top-v)/(top-bot)*(H-pt-pb),bw=(W-pl-pr)/m;
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Closing cash"><line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="${C.cream}"/>`;
  cl.forEach((v,i)=>{const x=pl+i*bw+bw*.2,w=bw*.6,t=Math.min(y(v),y(0)),h=Math.abs(y(v)-y(0));s+=`<rect x="${x}" y="${t}" width="${w}" height="${Math.max(h,.5)}" fill="${i===m-1?C.g:C.sage}"/><text x="${x+w/2}" y="${v>=0?t-5:t+h+11}" text-anchor="middle" font-size="10">${lab(u,v)}</text><text x="${x+w/2}" y="${H-28}" text-anchor="middle" font-size="10" fill="${C.mut}">${MN[i]}</text>`;});
  s+="</svg>";
  return `<h2>Cash flow, ${nm}</h2><div class="per">Year to ${MF[m-1]} ${YR} · Actual · £'000</div>`+
   `<div class="grid2" style="margin-top:0"><div>${waterfall(items,"Cash bridge, year to "+MN[m-1])}</div><div><h3>Closing cash by month, ${u.s}</h3>${s}</div></div>`+tableHTML(cfModel(e,m));
}

/* controls */
function fill(){
  $("mo").innerHTML=Array.from({length:LASTM},(_,i)=>`<option value="${i+1}">${MF[i]} ${YR}</option>`).join("");$("mo").value=S.m;
  if(S.per==="Q")S.sc="T";const bl=SC[S.sc].biz;if(!bl.includes(S.biz))S.biz=bl[0];
  $("bz").innerHTML=bl.map(b=>`<option value="${b}">${NM[b]}</option>`).join("");$("bz").value=S.biz;
  $("en").innerHTML=`<option value="G">Group</option>`+D.ent.map((e,i)=>`<option value="${i}">${e.name}</option>`).join("");$("en").value=S.ent;
}
function sync(id,v){[...$(id).querySelectorAll("button")].forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v?"true":"false"));}
function render(){
  fill();sync("vw",S.v);sync("sc",S.sc);sync("pe",S.per);
  $("hero").style.backgroundImage=`url(${IMG[S.v]})`;
  $("sub").textContent=MF[S.m-1]+" "+YR+" · GBP";
  const cf=S.v==="cf";
  $("lb").hidden=!(S.v==="pl"||S.v==="rev");$("le").hidden=!cf;$("sc").hidden=cf;$("pe").hidden=cf;$("lm").hidden=((S.per==="F"||S.per==="Q")&&!cf);$("sc").querySelector('[data-v="G"]').disabled=S.per==="Q";
  $("main").innerHTML=S.v==="sum"?vSum():S.v==="pl"?vPL():S.v==="rev"?vRev():vCF();
}
function seg(id,k){$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S[k]=b.dataset.v;if(k==="sc")S.biz=SC[S.sc].biz[0];render();});}
(location.hash||"").slice(1).split("&").forEach(p=>{const [k,v]=p.split("=");if(k&&v!=null&&k in S)S[k]=k==="m"?+v:v;});
seg("vw","v");seg("sc","sc");seg("pe","per");
$("mo").addEventListener("change",e=>{S.m=+e.target.value;render();});
$("bz").addEventListener("change",e=>{S.biz=e.target.value;render();});
$("en").addEventListener("change",e=>{S.ent=e.target.value;render();});
$("main").addEventListener("click",e=>{const tr=e.target.closest("tr.x");if(!tr)return;S.ohOpen=!S.ohOpen;$("plt").innerHTML=tableHTML(plModel(S.biz),{oh:S.ohOpen});});
render();

/* downloads */
const CDN="https://cdnjs.cloudflare.com/ajax/libs/";const libs={};
function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(()=>e.style.display="none",3500);}
function load(src){if(libs[src])return libs[src];libs[src]=new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete libs[src];ko(new Error("load"));};document.head.appendChild(s);});return libs[src];}
let DL=null;
async function save(name,data){try{if(!DL)DL=await window.claude.use("downloads");await DL.save({filename:name,data});toast("Saved "+name);}catch(e){const c=e&&e.code;if(c==="declined")return;if(c==="rate_limited"){toast("Another download is waiting, try again in a moment");return;}if(c==="host_unavailable"){toast("Open this page in a browser to download");return;}toast("Download not available here");}}
const fname=x=>`Management accounts ${MN[S.m-1]} ${YR} ${S.sc==="T"?"TTBG":"Group"}.${x}`;
function withS(o,fn){const k=Object.keys(o),old=k.map(x=>S[x]);k.forEach(x=>S[x]=o[x]);try{return fn();}finally{k.forEach((x,i)=>S[x]=old[i]);}}

async function excel(){
  const bx=$("bx");bx.disabled=true;bx.textContent="Preparing...";
  try{
    await load(CDN+"exceljs/4.4.0/exceljs.min.js");
    const wb=new ExcelJS.Workbook();wb.creator="Management accounts";
    const A=x=>"FF"+x.slice(1);const font={name:"Arial",size:10,color:{argb:A(C.ink)}};
    const NUM='#,##0;(#,##0);"-"',PCT='0.0%;(0.0%);"-"',PTS='0.0" pts";(0.0" pts");"-"';
    const sheet=(n,tab)=>wb.addWorksheet(n,{views:[{showGridLines:false}],properties:{tabColor:{argb:A(tab)}}});
    const title=(ws,t,sub)=>{ws.getCell("A1").value=t;ws.getCell("A1").font={name:"Georgia",size:16,color:{argb:A(C.ink)}};ws.getCell("A2").value=sub;ws.getCell("A2").font={...font,color:{argb:A(C.mut)}};};
    const put=(ws,M,r0)=>{let r=r0;
      if(M.grp){let c=1;const row=ws.getRow(r);for(const [l,s] of M.grp){if(s>1)ws.mergeCells(r,c,r,c+s-1);const cell=row.getCell(c);cell.value=l;for(let k=c;k<c+s;k++){const x=row.getCell(k);x.fill={type:"pattern",pattern:"solid",fgColor:{argb:A(C.g)}};x.font={...font,bold:true,color:{argb:"FFFFFFFF"}};x.alignment={horizontal:"center"};}c+=s;}r++;}
      const hr=ws.getRow(r);M.head.forEach((h,i)=>{const c=hr.getCell(i+1);c.value=h;c.font={...font,bold:true,color:{argb:"FFFFFFFF"}};c.fill={type:"pattern",pattern:"solid",fgColor:{argb:A(C.g2)}};c.alignment={horizontal:i?"right":"left"};});r++;
      for(const x of M.rows){const row=ws.getRow(r);
        x.cells.forEach((c,i)=>{const cell=row.getCell(i+1);
          if(c==null||c===""){cell.value=null;}else if(typeof c==="string"){cell.value=c;}else if(c.f==="t"){cell.value=c.v;cell.alignment={wrapText:true,vertical:"top"};}
          else if(c.v==null||!isFinite(c.v)){cell.value=null;}
          else if(c.f==="k"){cell.value=Math.round(c.v)/1000;cell.numFmt=NUM;}
          else if(c.f==="p"){cell.value=c.v;cell.numFmt=PCT;}
          else if(c.f==="pt"){cell.value=Math.round(c.v*1000)/10;cell.numFmt=PTS;}
          const bold=["b","t","x","T"].includes(x.c);cell.font={...font,bold,italic:x.c==="p",color:{argb:A(x.c==="s"?C.mut:x.c==="p"?C.g:C.ink)}};
          cell.border={bottom:{style:"thin",color:{argb:A(C.rule)}}};
          if(x.c==="t")cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFF4F0E9"}};if(x.c==="T")cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFE9E2D6"}};
          if(x.c==="p")cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:A(C.band)}};
          if(i===0&&(x.c==="s"||x.c==="i"))cell.alignment={indent:2};});
        if(x.c==="s")row.outlineLevel=1;r++;}
      return r+1;};
    const W=(ws,first,n,w)=>{ws.getColumn(1).width=first;for(let i=2;i<=n;i++)ws.getColumn(i).width=w||12;};
    // Summary + P&L for each period type
    for(const sc of ["T","G"]){
      const nmS=sc==="T"?"TTBG":"Group";
      const ws=sheet("Summary "+nmS,C.g);W(ws,30,12,11);
      title(ws,"Trading summary, "+NM[SC[sc].tot],"£'000 · actual vs reforecast and last year");
      let r=4;for(const per of (sc==="T"?["M","Y","F","Q"]:["M","Y","F"]))for(const [mt,mn] of [["nr","Net revenue"],["pc3","PC3"],["ebitda","EBITDA"]]){withS({sc,per},()=>{ws.getCell(r,1).value=mn+" · "+perLabel();ws.getCell(r,1).font={...font,bold:true,size:11};r=put(ws,tsModel(mt),r+1);});}
      ws.getColumn(9).width=70;
      const wp=sheet("P&L "+nmS,C.g2);W(wp,32,8,13);
      title(wp,"P&L by business, "+NM[SC[sc].tot],"£'000 · "+MF[S.m-1]+" "+YR);
      r=4;for(const b of SC[sc].biz)for(const per of (sc==="T"?["M","Y","F","Q"]:["M","Y","F"])){withS({sc,per,biz:b},()=>{wp.getCell(r,1).value=NM[b]+" · "+perLabel();wp.getCell(r,1).font={...font,bold:true,size:11};r=put(wp,plModel(b),r+1);});}
    }
    // Monthly P&L
    const wm=sheet("P&L monthly",C.sage);W(wm,32,17,11);
    title(wm,"P&L by month, "+YR+" actual and forecast","£'000 · Jan to "+MN[LASTM-1]+" actual, Nov and Dec forecast");
    let r=4;
    for(const b of SC.G.biz.concat(["IGR"])){
      const head=["",...MN.map((m,i)=>m+(i>=LASTM?" F":"")),"FY26 RF","FY25","4+8"];
      const rows=[];for(const [k,lab,c] of PLR){
        if(k[0]==="%"){const kk=k.slice(1);rows.push({c:"p",cells:[lab,...MN.map((_,i)=>PC(rt(line(b,kk,"rf",[i+1]),line(b,"nr","rf",[i+1])))),PC(rt(line(b,kk,"rf",months12()),line(b,"nr","rf",months12()))),PC(rt(line(b,kk,"ly",months12()),line(b,"nr","ly",months12()))),PC(rt(line(b,kk,"cim",months12()),line(b,"nr","cim",months12())))]});continue;}
        const add=(kk,ll,cc)=>rows.push({c:cc,cells:[ll,...MN.map((_,i)=>K(line(b,kk,"rf",[i+1]))),K(line(b,kk,"rf",months12())),K(line(b,kk,"ly",months12())),K(line(b,kk,"cim",months12()))]});
        add(k,lab,c==="x"?"b":c);if(k==="oh")OH.forEach(([ok,ol])=>add(ok,ol,"s"));}
      wm.getCell(r,1).value=NM[b];wm.getCell(r,1).font={...font,bold:true,size:11};r=put(wm,{head,rows},r+1);
    }
    // Revenue
    const wr=sheet("Revenue",C.sage);W(wr,32,10,12);title(wr,"Net revenue by channel and brand","£'000 · "+MF[S.m-1]+" "+YR);
    r=4;for(const b of SC.G.biz)for(const per of ["M","Y","F"]){withS({per},()=>{wr.getCell(r,1).value=NM[b]+" · "+perLabel();wr.getCell(r,1).font={...font,bold:true,size:11};r=put(wr,chModel(b),r+1);});}
    for(const per of ["M","Y","F"]){withS({per,sc:"G"},()=>{wr.getCell(r,1).value="By brand · "+perLabel();wr.getCell(r,1).font={...font,bold:true,size:11};r=put(wr,brandModel(),r+1);});}
    // Cash flow
    const wc=sheet("Cash flow",C.gold);W(wc,36,LASTM+2,11);title(wc,"Cash flow, "+YR+" year to "+MF[S.m-1],"£'000 · NetSuite, EBITDA as per the dashboard");
    r=4;for(const e of ["G",...D.ent.map((_,i)=>String(i))]){wc.getCell(r,1).value=e==="G"?"Group":D.ent[+e].name+(D.ent[+e].cur!=="GBP"?" (in GBP)":"");wc.getCell(r,1).font={...font,bold:true,size:11};r=put(wc,cfModel(e,S.m),r+1);}
    wb.worksheets.forEach(ws=>ws.views=[{showGridLines:false}]);
    const buf=await wb.xlsx.writeBuffer();await save(fname("xlsx"),new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
  }catch(e){console.error(e);toast("Could not build the Excel file");}
  finally{bx.disabled=false;bx.textContent="Excel";}
}
function months12(){return [1,2,3,4,5,6,7,8,9,10,11,12];}

async function pdf(){
  const bp=$("bp");bp.disabled=true;bp.textContent="Preparing...";
  try{
    await load(CDN+"jspdf/2.5.1/jspdf.umd.min.js");await load(CDN+"jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
    const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:"landscape",unit:"pt",format:"a4"});
    const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
    let first=true;
    const page=(t,sub)=>{if(!first)doc.addPage();first=false;doc.setFillColor(...rgb(C.g));doc.rect(0,0,842,6,"F");doc.setFont("times","normal");doc.setFontSize(20);doc.setTextColor(...rgb(C.ink));doc.text(t,36,44);doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(...rgb(C.mut));doc.text(sub,36,62);};
    const tbl=(M,y)=>{const head=[];if(M.grp)head.push(M.grp.map(([l,s])=>({content:l,colSpan:s,styles:{halign:"center",fillColor:rgb(C.g)}})));head.push(M.head);
      doc.autoTable({startY:y,head,body:M.rows.filter(r=>r.c!=="s"||S.ohOpen).map(r=>r.cells.map(fv)),theme:"plain",margin:{left:36,right:36},
        styles:{font:"helvetica",fontSize:8,cellPadding:3.2,textColor:rgb(C.ink),halign:"right",lineColor:rgb(C.rule),lineWidth:{bottom:.5}},
        headStyles:{fillColor:rgb(C.g2),textColor:255,fontStyle:"bold",fontSize:7.5},columnStyles:{0:{halign:"left",cellWidth:150}},
        didParseCell:d=>{if(d.section!=="body")return;const r=M.rows.filter(x=>x.c!=="s"||S.ohOpen)[d.row.index];if(["b","t","x","T"].includes(r.c))d.cell.styles.fontStyle="bold";if(r.c==="T")d.cell.styles.fillColor=[233,226,214];const cv=r.cells[d.column.index];if(cv&&cv.f==="t"){d.cell.styles.halign="left";d.cell.styles.fontSize=6.5;d.cell.styles.textColor=rgb(C.mut);}if(r.c==="t")d.cell.styles.fillColor=[244,240,233];if(r.c==="p"){d.cell.styles.fillColor=rgb(C.band);d.cell.styles.textColor=rgb(C.g);d.cell.styles.fontStyle="italic";}if(r.c==="s"){d.cell.styles.textColor=rgb(C.mut);if(d.column.index===0)d.cell.styles.cellPadding={left:14,top:3.2,bottom:3.2,right:3.2};}}});
      return doc.lastAutoTable.finalY+18;};
    const sc=SC[S.sc];
    page("Trading summary",perLabel()+" · "+cmpLabel()+" · £'000");{let y=80;for(const mt of ["nr","pc3","ebitda"]){doc.setFont("times","normal");doc.setFontSize(12);doc.setTextColor(...rgb(C.ink));doc.text({nr:"Net revenue",pc3:"PC3",ebitda:"EBITDA"}[mt],36,y);y=tbl(tsModel(mt),y+6);if(y>470&&mt!=="ebitda"){page("Trading summary",perLabel()+" · £'000");y=80;}}}
    for(const b of sc.biz){page("P&L, "+NM[b],perLabel()+" · "+cmpLabel()+" · £'000");tbl(plModel(b),80);}
    page("Revenue, "+NM[sc.tot],perLabel()+" · £'000");if(S.per==="Q")tbl(brandModel(),80);else{let y=tbl(chModel(sc.tot),80);tbl(brandModel(),y);}
    page("Cash flow, Group","Year to "+MF[S.m-1]+" "+YR+" · £'000");tbl(cfModel("G",S.m),80);
    await save(fname("pdf"),new Blob([doc.output("arraybuffer")],{type:"application/pdf"}));
  }catch(e){console.error(e);toast("Could not build the PDF");}
  finally{bp.disabled=false;bp.textContent="PDF";}
}
$("bx").addEventListener("click",excel);$("bp").addEventListener("click",pdf);
