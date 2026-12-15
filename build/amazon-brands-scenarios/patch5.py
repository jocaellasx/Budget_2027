p='/tmp/w/web/app.js';s=open(p).read()
old='''h+=`<tr class="s"><td>SKUs</td><td>-</td>${sc.map((a,i)=>`<td class="${i+1===hl?"sel":""}">${a.n}</td>`).join("")}</tr></tbody></table></div></div>`;'''
new='''h+=`<tr class="s"><td>SKUs</td><td>-</td>${sc.map((a,i)=>`<td class="${i+1===hl?"sel":""}">${a.n}</td>`).join("")}</tr>`;
  {const W=SC.map(s=>wcRows(lagg(bs,s[0])).dwc);h+=`<tr class="sp"><td colspan="6"></td></tr><tr class="b"><td>Change in working capital</td><td></td>${W.map((d,i)=>`<td class="${i+1===hl?"sel":""}"></td>`).join("")}</tr>`;
    QN.forEach((q,j)=>{h+=`<tr class="s"><td>${q}</td><td>-</td>${W.map((d,i)=>`<td class="${i+1===hl?"sel":""}">${fk(d[j])}</td>`).join("")}</tr>`;});
    h+=`<tr class="t"><td>FY27</td><td>-</td>${W.map((d,i)=>`<td class="${i+1===hl?"sel":""}">${fk(sum4(d))}</td>`).join("")}</tr>`;}
  h+=`</tbody></table></div></div>`;'''
assert s.count(old)==1;s=s.replace(old,new)
old='''row=ws.getRow(r);setv(row,["SKUs",null,...sc.map(a=>a.n)]);style(row,"",[INT]);r+=2;'''
new='''row=ws.getRow(r);setv(row,["SKUs",null,...sc.map(a=>a.n)]);style(row,"",[INT]);r++;
      {const W=SC.map(s=>wcRows(lagg(b[2],s[0])).dwc);QN.forEach((q,j)=>{const rw=ws.getRow(r);setv(rw,["Change in working capital "+q,null,...W.map(d=>d[j])]);style(rw,"",[NUM]);r++;});
        const rw=ws.getRow(r);setv(rw,["Change in working capital FY27",null,...W.map(d=>sum4(d))]);style(rw,"t",[NUM]);r++;}
      r++;'''
assert s.count(old)==1;s=s.replace(old,new)
s=s.replace('ws.getColumn(1).width=26;for(let i=2;i<=6;i++)ws.getColumn(i).width=15;','ws.getColumn(1).width=32;for(let i=2;i<=6;i++)ws.getColumn(i).width=15;')
open(p,'w').write(s)
