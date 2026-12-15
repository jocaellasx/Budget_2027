a=open('/tmp/w/web/app.js').read()
def rep(old,new):
    global a
    assert a.count(old)==1,old[:70]
    a=a.replace(old,new)
# SKUs by brand block on Scenarios tab (always shown)
rep("""  if(bs.length>1){
    h+=`<div class="blk"><h3>PC3 by brand</h3>""","""  {const cnt=(x,N)=>D.skus.filter(s=>s.b===x&&(!N||s.r<=N)).length;
    h+=`<div class="blk"><h3>SKUs by brand</h3><div class="tw"><table><thead><tr class="grp"><th></th><th colspan="4">SKUs</th><th colspan="3">Share of FY27 net revenue</th></tr><tr><th></th><th>Total</th><th>Top 100</th><th>Top 50</th><th>Top 20</th><th>Top 100</th><th>Top 50</th><th>Top 20</th></tr></thead><tbody>`;
    const T=[0,0,0,0];
    for(const x of bs){const c=SC.map(s=>cnt(x,s[0]));c.forEach((v,i)=>T[i]+=v);const nb=agg27([x],0).t[1];
      h+=`<tr><td>${esc(BN[x])}</td>${c.map(v=>`<td>${v}</td>`).join("")}${SC.slice(1).map(s=>`<td>${fp(nb?agg27([x],s[0]).t[1]/nb:0)}</td>`).join("")}</tr>`;}
    if(bs.length>1){const nb=agg27(bs,0).t[1];h+=`<tr class="T"><td>Total</td>${T.map(v=>`<td>${v}</td>`).join("")}${SC.slice(1).map(s=>`<td>${fp(nb?agg27(bs,s[0]).t[1]/nb:0)}</td>`).join("")}</tr>`;}
    h+=`</tbody></table></div></div>`;}
  if(bs.length>1){
    h+=`<div class="blk"><h3>PC3 by brand</h3>""")
# Excel: SKU counts on Scenarios sheet
rep("""    ws.getColumn(1).width=26;for(let i=2;i<=6;i++)ws.getColumn(i).width=15;""","""    ws.getCell(r,1).value="SKUs by brand";ws.getCell(r,1).font={name:"Georgia",size:12};r++;
    hdr(ws,r,["Brand","Total SKUs","Top 100","Top 50","Top 20"]);r++;
    for(const b of D.brands){const row=ws.getRow(r);setv(row,[b[2],...SC.map(s=>D.skus.filter(k=>k.b===b[0]&&(!s[0]||k.r<=s[0])).length)]);style(row,"",[INT]);r++;}
    {const row=ws.getRow(r);setv(row,["Total",...SC.map(s=>D.skus.filter(k=>!s[0]||k.r<=s[0]).length)]);style(row,"T",[INT]);r++;}
    ws.getColumn(1).width=26;for(let i=2;i<=6;i++)ws.getColumn(i).width=15;""")
# setv must exist before Scenarios sheet: move definition up
rep("    const setv=(row,arr)=>arr.forEach((v,i)=>{row.getCell(i+1).value=v;});\n","")
rep("    /* Explorer */","    const setv=(row,arr)=>arr.forEach((v,i)=>{row.getCell(i+1).value=v;});\n    /* Explorer */")
open('/tmp/w/web/app.js','w').write(a)
print('ok')
