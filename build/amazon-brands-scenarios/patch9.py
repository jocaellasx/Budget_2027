p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1,old;s=s.replace(old,new)
rep("const pl=v=>{","""function splitN(bs,N,cu){
  const f=cu===undefined?k27():(cu==="usd"?1:1/FX);const K=String(N);const k=z(),t=z();let nk=0,nt=0;
  for(const s of D.skus){if(!bs.includes(s.b))continue;const l=L.sku[s.id];if(!l||!l.p)continue;const v=z();l.p[K].forEach(c=>add(v,c,f));
    if(s.r<=N){add(k,v);if(v[1]||v[0])nk++;}else{add(t,v);if(v[1]||v[0])nt++;}}
  return{k,t,nk,nt};
}
const pl=v=>{""")
rep("""  {const cnt=(x,N)=>D.skus.filter(s=>s.b===x&&(!N||s.r<=N)).length;""","""  {const SP=SC.slice(1).map(s_=>{const x=splitN(bs,s_[0]);const tot=add(add(z(),x.k),x.t);return{s:s_,c:[[pl(x.k),x.nk],[pl(x.t),x.nt],[pl(tot),x.nk+x.nt]]};});
    h+=`<div class="blk"><h3>Top SKUs and tail with stock</h3><div class="tw"><table><thead><tr class="grp"><th></th>${SP.map(o=>`<th colspan="3">${o.s[1]}</th>`).join("")}</tr><tr><th>${sym()}k</th>${SP.map(o=>`<th>${o.s[1]}</th><th>Tail</th><th>Total</th>`).join("")}</tr></thead><tbody>`;
    for(const [k,l,cl] of ROWS){h+=`<tr class="${cl}"><td>${l}</td>${SP.map(o=>o.c.map(c=>{const v=val(c[0],k);return`<td class="${o.s[0]===S.n?"sel":""}">${k.endsWith("%")?fp(v):fk(v)}</td>`;}).join("")).join("")}</tr>`;}
    h+=`<tr class="sp"><td colspan="10"></td></tr><tr class="s"><td>Units</td>${SP.map(o=>o.c.map(c=>`<td class="${o.s[0]===S.n?"sel":""}">${fn(c[0].u)}</td>`).join("")).join("")}</tr><tr class="s"><td>SKUs sold</td>${SP.map(o=>o.c.map(c=>`<td class="${o.s[0]===S.n?"sel":""}">${c[1]}</td>`).join("")).join("")}</tr>`;
    h+=`</tbody></table></div></div>`;}
  {const cnt=(x,N)=>D.skus.filter(s=>s.b===x&&(!N||s.r<=N)).length;""")
# Excel Scenarios sheet: per business split table
rep("""      row=ws.getRow(r);setv(row,["PC3, kept SKUs only",null,...SC.map(s_=>pl(agg27b(b[2],s_[0]).t).pc3)]);style(row,"",[NUM]);r++;""",
"""      row=ws.getRow(r);setv(row,["PC3, kept SKUs only",null,...SC.map(s_=>pl(agg27b(b[2],s_[0]).t).pc3)]);style(row,"",[NUM]);r++;
      {const SP=SC.slice(1).map(s_=>{const x=splitN(b[2],s_[0]);return[pl(x.k),pl(x.t),pl(add(add(z(),x.k),x.t))];});r++;
        ws.getCell(r,1).value=b[1]+", top SKUs and tail with stock";ws.getCell(r,1).font={name:"Georgia",size:11};r++;
        hdr(ws,r,[cur+" k",...SC.slice(1).flatMap(s_=>[s_[1],s_[1]+" tail",s_[1]+" total"])]);r++;
        for(const [k,l,cl] of ROWS){const rw=ws.getRow(r);setv(rw,[l,...SP.flatMap(a=>a.map(p=>val(p,k)))]);style(rw,cl,[k.endsWith("%")?PCT:NUM]);r++;}}""")
rep("ws.getColumn(1).width=32;for(let i=2;i<=6;i++)ws.getColumn(i).width=15;","ws.getColumn(1).width=32;for(let i=2;i<=10;i++)ws.getColumn(i).width=15;")
open(p,'w').write(s)
