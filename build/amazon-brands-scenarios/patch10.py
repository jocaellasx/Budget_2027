p='/tmp/w/src/mk.py';s=open(p).read()
old="DD['L']=json.load(open('/tmp/w/data/ledger.json'))"
new="""DD['L']=json.load(open('/tmp/w/data/ledger.json'))
_N=json.load(open('/tmp/w/data/ledger_nohc.json'));_rk={x['id']:(x['r'],x['b']) for x in DD['skus']};_nh={}
for _n in ['100','50','20']:
    _nh[_n]={}
    for _h,_l in _N['sku'].items():
        if 'p' not in _l or _h not in _rk: continue
        _r,_b=_rk[_h]
        if _r<=int(_n): continue
        _v=_nh[_n].setdefault(_b,[0]*7)
        for _c in _l['p'][_n]:
            for _i in range(7): _v[_i]+=_c[_i]
DD['L']['nohc']=_nh;DD['L']['hc']=0.75"""
assert s.count(old)==1;s=s.replace(old,new);open(p,'w').write(s)

p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1,old;s=s.replace(old,new)
rep("  return{k,t,nk,nt};\n}","""  const t0=z();if(N&&L.nohc[K])for(const b of bs){const v=L.nohc[K][b];if(v)add(t0,v,f);}
  return{k,t,nk,nt,t0};
}""")
rep("""const tot=add(add(z(),x.k),x.t);return{s:s_,c:[[pl(x.k),x.nk],[pl(x.t),x.nt],[pl(tot),x.nk+x.nt]]};});""",
"""const tot=add(add(z(),x.k),x.t);return{s:s_,h:[pl(x.t),pl(x.t0)],c:[[pl(x.k),x.nk],[pl(x.t),x.nt],[pl(tot),x.nk+x.nt]]};});""")
rep("""<h3>Top SKUs and tail with stock</h3>""","""<h3>Top SKUs and tail with stock, tail at ${Math.round(L.hc*100)}% of budget rate of sale</h3>""")
rep("""<tr class="s"><td>SKUs sold</td>${SP.map(o=>o.c.map(c=>`<td class="${o.s[0]===S.n?"sel":""}">${c[1]}</td>`).join("")).join("")}</tr>`;""",
"""<tr class="s"><td>SKUs sold</td>${SP.map(o=>o.c.map(c=>`<td class="${o.s[0]===S.n?"sel":""}">${c[1]}</td>`).join("")).join("")}</tr>`;
    for(const [k,l] of [["nr","Tail haircut, net revenue"],["pc3","Tail haircut, PC3"]]){h+=`<tr class="s"><td>${l}</td>${SP.map(o=>{const d=o.h[0][k]-o.h[1][k];const c=o.s[0]===S.n?"sel":"";return`<td class="${c}"></td><td class="${c}">${fk(d)}</td><td class="${c}">${fk(d)}</td>`;}).join("")}</tr>`;}""")
# Excel
rep("""{const SP=SC.slice(1).map(s_=>{const x=splitN(b[2],s_[0]);return[pl(x.k),pl(x.t),pl(add(add(z(),x.k),x.t))];});r++;""",
"""{const SPx=SC.slice(1).map(s_=>splitN(b[2],s_[0]));const SP=SPx.map(x=>[pl(x.k),pl(x.t),pl(add(add(z(),x.k),x.t))]);r++;""")
rep("""        for(const [k,l,cl] of ROWS){const rw=ws.getRow(r);setv(rw,[l,...SP.flatMap(a=>a.map(p=>val(p,k)))]);style(rw,cl,[k.endsWith("%")?PCT:NUM]);r++;}}""",
"""        for(const [k,l,cl] of ROWS){const rw=ws.getRow(r);setv(rw,[l,...SP.flatMap(a=>a.map(p=>val(p,k)))]);style(rw,cl,[k.endsWith("%")?PCT:NUM]);r++;}
        for(const [k,l] of [["nr","Tail haircut, net revenue"],["pc3","Tail haircut, PC3"]]){const rw=ws.getRow(r);setv(rw,[l,...SPx.flatMap(x=>{const d=pl(x.t)[k]-pl(x.t0)[k];return[null,d,d];})]);style(rw,"",[NUM]);r++;}}""")
rep("""ws.getCell(r,1).value=b[1]+", top SKUs and tail with stock";""","""ws.getCell(r,1).value=b[1]+", top SKUs and tail with stock, tail at "+Math.round(L.hc*100)+"% of budget rate of sale";""")
open(p,'w').write(s)
