p='/tmp/w/web/app.js';s=open(p).read()
# wcRows: add per-component changes
old="dwc:wc.map((v,i)=>v-(i?wc[i-1]:wc0))};"
new="dwc:wc.map((v,i)=>v-(i?wc[i-1]:wc0)),dinv:inv.map((v,i)=>v-(i?inv[i-1]:o.open.v)),dar:ar.map((v,i)=>v-(i?ar[i-1]:o.open.ar)),dpre:pre.map((v,i)=>v-(i?pre[i-1]:o.open.pre))};"
assert s.count(old)==1;s=s.replace(old,new)
# page quarter table
old='+row("Cash from working capital",r.dwc.map(x=>-x),fk,-(r.wc[3]-r.wc0),null,"s");'
new='''+`<tr class="sp"><td colspan="7"></td></tr>`+row("Change in inventory",r.dinv,fk,sum4(r.dinv),null,"s")+row("Change in receivables",r.dar,fk,sum4(r.dar),null,"s")+row("Change in supplier prepayments",r.dpre,fk,sum4(r.dpre),null,"s")+row("Change in working capital",r.dwc,fk,sum4(r.dwc),null,"t");'''
assert s.count(old)==1;s=s.replace(old,new)
# new block across scenarios, before Scenarios vs Budget
old='h+=`<div class="blk"><h3>Scenarios vs Budget</h3>'
new='''h+=`<div class="blk"><h3>Change in working capital by quarter</h3><div class="tw"><table><thead><tr><th>${sym()}k</th>${QN.map(c=>`<th>${c}</th>`).join("")}<th>FY27</th></tr></thead><tbody>`;
  all.forEach((x,i)=>{h+=`<tr class="${i===i0?"b":""}"><td>${SC[i][1]}</td>${x.dwc.map(v=>`<td>${fk(v)}</td>`).join("")}<td>${fk(sum4(x.dwc))}</td></tr>`;});
  h+=`</tbody></table></div></div>`;
  h+=`<div class="blk"><h3>Scenarios vs Budget</h3>'''
assert s.count(old)==1;s=s.replace(old,new)
# excel
old='["Net working capital",x.wc0,x.wc,null,NUM],'
new='["Net working capital",x.wc0,x.wc,null,NUM],["Change in inventory",null,x.dinv,sum4(x.dinv),NUM],["Change in receivables",null,x.dar,sum4(x.dar),NUM],["Change in supplier prepayments",null,x.dpre,sum4(x.dpre),NUM],["Change in working capital",null,x.dwc,sum4(x.dwc),NUM],'
assert s.count(old)==1;s=s.replace(old,new)
old='style(row,l==="Net working capital"||l==="PC3"?"t":"",[fm]);'
new='style(row,l==="Net working capital"||l==="PC3"||l==="Change in working capital"?"t":"",[fm]);'
assert s.count(old)==1;s=s.replace(old,new)
old='ww.getColumn(1).width=26;'
new='ww.getColumn(1).width=32;'
assert s.count(old)==1;s=s.replace(old,new)
open(p,'w').write(s)
