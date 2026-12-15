import json
D=json.load(open('/tmp/w/data/amz.json'))
ren={'smo - inventory adj (Wholesale, US)':'Inventory adjustment (B2B, US)','smo - inventory adj (No Channel, US)':'Inventory adjustment (no channel, US)','all products (Wholesale, US)':'All products (B2B, US)','Budget-level adjustments in SMO Output (commission, marketing)':'SMO Output adjustments (commission, marketing)'}
for b in D['nb'].values():
    for it in b['items']: it[0]=ren.get(it[0],it[0])
json.dump(D,open('/tmp/w/data/amz.json','w'),separators=(',',':'))
a=open('/tmp/w/web/app.js').read()
def rep(old,new):
    global a
    assert old in a, old[:60]
    a=a.replace(old,new)
rep("""o.items.forEach(it=>{if(Math.abs(it[1])<1&&Math.abs(it[2])<1)return;body+=`<tr class="s"><td></td><td class="l" colspan="3">Not by SKU: ${esc(it[0])}</td><td></td><td>${fk(it[1]*f)}</td><td></td><td>${fk(it[2]*f)}</td><td></td><td></td><td></td></tr>`;});""",
"""o.items.forEach(it=>{const p=pl(add(z(),it[1],f));if(Math.abs(p.nr)<1&&Math.abs(p.pc3)<1)return;body+=`<tr class="s"><td></td><td class="l" colspan="3">Not by SKU: ${esc(it[0])}</td><td></td><td>${fk(p.nr)}</td><td></td><td>${fk(p.pc3)}</td><td></td><td></td><td></td></tr>`;});""")
old_nb=a[a.index("    /* Not by SKU */"):a.index("    /* FY26 monthly */")]
new_nb='''    /* Not by SKU */
    const wn=sheet("Not by SKU",C.mint);title(wn,"Budget lines not allocated to a SKU (full budget only)",`${cur}, full values`);
    hdr(wn,4,["Group","Brand","","Item","","","Units","Net revenue","COGS","PC1","Commission","Fulfilment","FBA storage & other","PC2","Marketing","PC3"]);r=5;
    for(const b of D.brands){for(const it of D.nb[b[0]].items){const p=pl(add(z(),it[1],f));if(Math.abs(p.nr)<1&&Math.abs(p.pc3)<1)continue;const row=wn.getRow(r);row.values=[GR[b[0]],BN[b[0]],null,it[0],null,null,p.u,p.nr,p.cogs,p.pc1,p.comm,p.ful,p.fba,p.pc2,p.mkt,p.pc3];row.eachCell((c,i)=>{c.font=font;if(i>=7)c.numFmt=INT;});r++;}}
    const nLast=Math.max(5,r-1);wn.getColumn(4).width=48;wn.getColumn(1).width=20;wn.getColumn(2).width=12;for(let i=7;i<=16;i++)wn.getColumn(i).width=13;
'''
a=a.replace(old_nb,new_nb)
rep('''const XR=[["Net revenue","H","D"],["COGS","I",null],["PC1","J",null],["Commission","K",null],["Fulfilment","L",null],["FBA storage & other","M",null],["PC2","N",null],["Marketing","O",null],["PC3","P","E"]];''','''const XR=[["Net revenue","H"],["COGS","I"],["PC1","J"],["Commission","K"],["Fulfilment","L"],["FBA storage & other","M"],["PC2","N"],["Marketing","O"],["PC3","P"]];''')
rep('''for(const [l,c,n] of XR){let fm=`SUMPRODUCT(${match}*${keep}*${P(c)})`;if(n)fm+=`+IF($B$5="Budget",SUMPRODUCT(${nbm}*'Not by SKU'!$${n}$5:$${n}$${nLast}),0)`;''','''for(const [l,c] of XR){const fm=`SUMPRODUCT(${match}*${keep}*${P(c)})+IF($B$5="Budget",SUMPRODUCT(${nbm}*'Not by SKU'!$${c}$5:$${c}$${nLast}),0)`;''')
rep('''+(($B$4="Snuggle Me")*(${P("B")}="Snuggle Me"))''','')
rep("    // PC3 = PC2 + Marketing + not-by-SKU adjustments: shown from PC3 column directly\n","")
open('/tmp/w/web/app.js','w').write(a)
print('ok')
