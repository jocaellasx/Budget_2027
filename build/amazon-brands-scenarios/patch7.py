import re
p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(old,s.count(old));s=s.replace(old,new)
rep("function agg27(bs,N,cu){","function agg27b(bs,N,cu){")
rep("const pl=v=>{","""function agg27(bs,N,cu){
  if(!N)return agg27b(bs,N,cu);
  const f=cu===undefined?k27():(cu==="usd"?1:1/FX);const K=String(N);
  const ch=[z(),z(),z(),z()],m=MN.map(()=>[0,0]);let n=0;
  for(const s of D.skus){if(!bs.includes(s.b))continue;if(s.r<=N)n++;const l=L.sku[s.id];if(!l||!l.p)continue;l.p[K].forEach((c,i)=>add(ch[i],c,f));}
  for(const b of bs){const x=L.sc[K][b];if(!x)continue;x.nr.forEach((v,i)=>{m[i][0]+=v*f;m[i][1]+=x.pc3[i]*f;});}
  const t=z();ch.forEach(c=>add(t,c));return{ch,t,m,n};
}
const pl=v=>{""")
# static uses
rep("const nb=agg27([x],0).t[1];","const nb=agg27b([x],0).t[1];")
rep("${SC.slice(1).map(s=>`<td>${fp(nb?agg27([x],s[0]).t[1]/nb:0)}</td>`).join(\"\")}</tr>`;}","${SC.slice(1).map(s=>`<td>${fp(nb?agg27b([x],s[0]).t[1]/nb:0)}</td>`).join(\"\")}</tr>`;}")
rep("const nb=agg27(bs,0).t[1];","const nb=agg27b(bs,0).t[1];")
rep("${fp(nb?agg27(bs,s[0]).t[1]/nb:0)}","${fp(nb?agg27b(bs,s[0]).t[1]/nb:0)}")
rep("const tot=agg27([x],S.n).t;","const tot=agg27b([x],S.n).t;")
rep("const static_=SC.map(s=>pl(agg27(bs,s[0]).t));","const static_=SC.map(s=>pl(agg27b(bs,s[0]).t));")
# memo row in Scenarios P&L: PC3 kept SKUs only
rep("""h+=`<tr class="s"><td>SKUs</td><td>-</td>${sc.map((a,i)=>`<td class="${i+1===hl?"sel":""}">${a.n}</td>`).join("")}</tr>`;""",
"""h+=`<tr class="s"><td>SKUs</td><td>-</td>${sc.map((a,i)=>`<td class="${i+1===hl?"sel":""}">${a.n}</td>`).join("")}</tr>`;
  h+=`<tr class="s"><td>PC3, kept SKUs only</td><td>-</td>${SC.map((s_,i)=>`<td class="${i+1===hl?"sel":""}">${fk(pl(agg27b(bs,s_[0]).t).pc3)}</td>`).join("")}</tr>`;""")
rep("top SKUs by FY27 net revenue within each brand</p>","top SKUs by FY27 net revenue within each brand; Top N also sells through existing stock of other SKUs</p>")
# Excel Scenarios: memo row
rep("""row=ws.getRow(r);setv(row,["SKUs",null,...sc.map(a=>a.n)]);style(row,"",[INT]);r++;""",
"""row=ws.getRow(r);setv(row,["SKUs",null,...sc.map(a=>a.n)]);style(row,"",[INT]);r++;
      row=ws.getRow(r);setv(row,["PC3, kept SKUs only",null,...SC.map(s_=>pl(agg27b(b[2],s_[0]).t).pc3)]);style(row,"",[NUM]);r++;""")
rep("Top N = SKUs ranked by FY27 net revenue within each brand.`);","Top N = SKUs ranked by FY27 net revenue within each brand; Top N P&L includes sell-through of existing stock of other SKUs (Stock ledger).`);")
# Excel: Products with stock sheet after Not by SKU
rep("const nLast=Math.max(5,r-1);","""const nLast=Math.max(5,r-1);
    const wq=sheet("Products with stock",C.sage);title(wq,"P&L by SKU with stock, Top N scenarios",`${cur}, full values. Kept SKUs plus sell-through of existing stock of other SKUs.`);
    hdr(wq,4,["Scenario","Group","Brand","Rank","SKU","Description","Units","Net revenue","COGS","PC1","Commission","Fulfilment","FBA storage & other","PC2","Marketing","PC3"]);r=5;
    for(const s_ of SC.slice(1)){for(const b of D.brands){for(const k of D.skus.filter(x=>x.b===b[0]).sort((a,c)=>a.r-c.r)){const l=L.sku[k.id];if(!l||!l.p)continue;const v=z();l.p[String(s_[0])].forEach(c=>add(v,c,f));const p=pl(v);if(!p.u&&!p.nr)continue;
      const row=wq.getRow(r);setv(row,[s_[1],GR[k.b],BN[k.b],k.r,k.id,k.d,p.u,p.nr,p.cogs,p.pc1,p.comm,p.ful,p.fba,p.pc2,p.mkt,p.pc3]);row.eachCell((c,i)=>{c.font=font;if(i>=7)c.numFmt=INT;});r++;}}}
    const qLast=r-1;[12,12,12,8,22,40].forEach((w,i)=>wq.getColumn(i+1).width=w);for(let i=7;i<=16;i++)wq.getColumn(i).width=13;wq.views=[{state:"frozen",ySplit:4,showGridLines:false}];
    wq.autoFilter={from:{row:4,column:1},to:{row:qLast,column:16}};""")
open(p,'w').write(s)
