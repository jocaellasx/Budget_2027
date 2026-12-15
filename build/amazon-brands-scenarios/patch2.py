import json
a=open('/tmp/w/web/app.js').read()
def rep(old,new,cnt=1):
    global a
    assert a.count(old)==cnt,(old[:60],a.count(old))
    a=a.replace(old,new)
a2=open('/tmp/w/web/app2.js').read()
rep("function render(){",a2+"\nfunction render(){")
rep('({sc:vSc,yy:vYy,ch:vCh,pr:vPr})[S.v]();','({sc:vSc,yy:vYy,ch:vCh,pr:vPr,wc:vWc,sl:vSl})[S.v]();')
rep('["sc","yy","ch","pr"].includes(h)','["sc","yy","ch","pr","wc","sl"].includes(h)',2)
xl='''    /* Working capital + Stock ledger */
    const ww=sheet("Working capital",C.g2);title(ww,"Stock-constrained P&L and working capital by quarter",`${cur} thousands; units in units. Opening stock NetSuite 15-Dec less Dec sales; open POs land in Q1; new POs from Q2 at 3 months cover (Budget: all SKUs, Top N: kept SKUs only).`);r=4;
    for(const b of BZ){for(const s of SC){const o=lagg(b[2],s[0]);const x=wcRows(o);
      ww.getCell(r,1).value=b[1]+", "+s[1];ww.getCell(r,1).font={name:"Georgia",size:12};r++;hdr(ww,r,[cur+" k","31-Dec","Q1","Q2","Q3","Q4","FY27"]);r++;
      const L_=[["Demand (units)",null,x.dem,sum4(x.dem),INT],["Sold (units)",null,x.sal,sum4(x.sal),INT],["Net revenue",null,x.nr,sum4(x.nr),NUM],["PC3",null,x.pc3,sum4(x.pc3),NUM],["Closing stock (units)",o.open.u,x.clo,null,INT],["Inventory",o.open.v,x.inv,null,NUM],["Receivables",o.open.ar,x.ar,null,NUM],["Supplier prepayments",o.open.pre,x.pre,null,NUM],["Net working capital",x.wc0,x.wc,null,NUM],["Purchases cash out",null,x.cash.map(v=>-v),-sum4(x.cash),NUM]];
      for(const [l,o0,arr,fy,fm] of L_){const row=ww.getRow(r);setv(row,[l,o0,...arr,fy]);style(row,l==="Net working capital"||l==="PC3"?"t":"",[fm]);r++;}
      r++;}}
    ww.getColumn(1).width=26;for(let i=2;i<=7;i++)ww.getColumn(i).width=13;
    const wl=sheet("Stock ledger",C.sage);title(wl,"Stock ledger by SKU, quarterly units","Opening = NetSuite on hand 15-Dec less Dec sales. In = receipts (open POs + new POs).");
    hdr(wl,4,["Scenario","Brand","Rank","SKU","Description","Stock 15-Dec","Dec sales","Stock 31-Dec",...QN.flatMap(x=>[x+" in",x+" sold",x+" close"]),"Demand FY27","Lost FY27","Unit cost USD"]);r=5;
    for(const s of SC){for(const b of D.brands){for(const k of D.skus.filter(x=>x.b===b[0]).sort((p,c)=>p.r-c.r)){const l=L.sku[k.id];if(!l)continue;const z_=l[String(s[0])];
      const row=wl.getRow(r);setv(row,[s[1],BN[k.b],k.r,k.id,k.d,l.o[0],l.o[1],l.o[2],...[0,1,2,3].flatMap(i=>[z_[0][i],z_[1][i],z_[3][i]]),l.d.reduce((p,c)=>p+c,0),z_[2].reduce((p,c)=>p+c,0),l.o[3]]);
      row.eachCell((c,i)=>{c.font=font;if(i>=6)c.numFmt=i===23?'0.00':INT;});r++;}}}
    wl.getColumn(4).width=22;wl.getColumn(5).width=40;wl.views=[{state:"frozen",ySplit:4,showGridLines:false}];wl.autoFilter={from:{row:4,column:1},to:{row:r-1,column:23}};
    /* Explorer content */'''
rep("    /* Explorer content */",xl)
open('/tmp/w/web/app.js','w').write(a)
h=open('/tmp/w/web/head.html').read()
old='<button data-v="pr">Products</button>'
assert old in h
h=h.replace(old,old+'\n    <button data-v="sl">Stock ledger</button>\n    <button data-v="wc">Working capital</button>')
h=h.replace("see FY26 actuals against FY27, channel split and the SKU list kept in each scenario.","see FY26 actuals against FY27, channel split, the SKU list kept in each scenario, a stock ledger from NetSuite stock and working capital by quarter.")
open('/tmp/w/web/head.html','w').write(h)
m=open('/tmp/w/src/mk.py').read()
if 'ledger' not in m:
    m=m.replace("d=open('/tmp/w/data/amz.json').read().replace('<','\\\\u003c')","import json\nDD=json.load(open('/tmp/w/data/amz.json'));DD['L']=json.load(open('/tmp/w/data/ledger.json'))\nd=json.dumps(DD,separators=(',',':')).replace('<','\\\\u003c')")
open('/tmp/w/src/mk.py','w').write(m)
print('ok')
