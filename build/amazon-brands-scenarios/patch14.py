p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1,old;s=s.replace(old,new)
rep("const pl=v=>{","""// Opex Amazon brands FY27 (Beau, 15-dec, USD at NR 43,127,950). 3PL & Warehouse scales with net revenue; rest fixed.
const OPX={nr0:43127950,ln:[["3PL & Warehouse",-716055,1],["Salaries",-1188000],["Professional & Consultancy",-50000],["Audit & Tax Compliance",-203467],["Other Non-allocated COGS",-125905],["Systems & Software",-138400],["Office",-40000],["Insurance",-302677],["New Product Development",0],["Travel & Entertainment",-6000],["Other Marketing",0],["Bank Charges",-27519],["Other Cost",-20000]],btl:[["Severance",0],["Corporate Support",-60000],["Incentives",-125000]]};
function ebitda(p,cu){const f=(cu||S.cu)==="usd"?1:1/FX;const nrU=p.nr/f;
  const ln=OPX.ln.map(([l,v,sc])=>[l,(sc?v*nrU/OPX.nr0:v)*f]);const op=ln.reduce((a,x)=>a+x[1],0);const g=p.pc3+op;
  const btl=OPX.btl.map(([l,v])=>[l,v*f]);const bt=btl.reduce((a,x)=>a+x[1],0);return{ln,op,g,btl,bt,n:g+bt};}
const pl=v=>{""")
rep("""  h+=`<tr class="sp"><td colspan="6"></td></tr><tr class="s"><td>Units</td>""","""  if(b[0]==="ALL"){const E=cols.map((c,i)=>i?ebitda(c.p):null);const cl=i=>i===hl?"sel":"";
    const r_=(l,fn_,c_="")=>`<tr class="${c_}"><td>${l}</td>${cols.map((c,i)=>`<td class="${cl(i)}">${i?fn_(E[i],c.p):"-"}</td>`).join("")}</tr>`;
    h+=`<tr class="sp"><td colspan="6"></td></tr>`;
    OPX.ln.forEach(([l],j)=>{h+=r_(l,e=>fk(e.ln[j][1]),"s");});
    h+=r_("Total opex",e=>fk(e.op),"t")+r_("Gross EBITDA",e=>fk(e.g),"T")+r_("Gross EBITDA %",(e,p)=>fp(p.nr?e.g/p.nr:0),"p");
    OPX.btl.forEach(([l],j)=>{h+=r_(l,e=>fk(e.btl[j][1]),"s");});
    h+=r_("Below the line opex",e=>fk(e.bt),"t")+r_("Net EBITDA",e=>fk(e.n),"T")+r_("EBITDA %",(e,p)=>fp(p.nr?e.n/p.nr:0),"p");}
  h+=`<tr class="sp"><td colspan="6"></td></tr><tr class="s"><td>Units</td>""")
rep("""      let row=ws.getRow(r);setv(row,["Units",""","""      if(b[0]==="ALL"){const E=cols.map(p=>ebitda(p,S.cu));const W_=(l,vals,cl,fm)=>{const rw=ws.getRow(r);setv(rw,[l,null,...vals.slice(1)]);style(rw,cl,[fm||NUM]);r++;};
        OPX.ln.forEach(([l],j)=>W_(l,E.map(e=>e.ln[j][1]),""));W_("Total opex",E.map(e=>e.op),"t");W_("Gross EBITDA",E.map(e=>e.g),"T");W_("Gross EBITDA %",E.map((e,i)=>cols[i].nr?e.g/cols[i].nr:0),"p",PCT);
        OPX.btl.forEach(([l],j)=>W_(l,E.map(e=>e.btl[j][1]),""));W_("Below the line opex",E.map(e=>e.bt),"t");W_("Net EBITDA",E.map(e=>e.n),"T");W_("EBITDA %",E.map((e,i)=>cols[i].nr?e.n/cols[i].nr:0),"p",PCT);}
      let row=ws.getRow(r);setv(row,["Units",""")
rep(""" ["Budget","All SKUs restocked.""",""" ["Opex","Amazon brands view only. FY27 opex from Beau (USD): 3PL & Warehouse 716k at 43.1m net revenue, scaled with revenue; all other opex fixed (2.10m) and below the line 185k, same in every scenario."],
 ["Budget","All SKUs restocked.""")
open(p,'w').write(s)
