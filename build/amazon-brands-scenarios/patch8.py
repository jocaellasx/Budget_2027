p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1,old;s=s.replace(old,new)
rep("""    for(const [l,c] of XR){const fm=`SUMPRODUCT(${match}*${keep}*${P(c)})+IF($B$5="Budget",SUMPRODUCT(${nbm}*'Not by SKU'!$${c}$5:$${c}$${nLast}),0)`;""",
"""    const Q=(c)=>`'Products with stock'!$${c}$5:$${c}$${qLast}`;
    const matchQ=`((($B$4="Amazon brands")+(${Q("B")}=$B$4)+(${Q("C")}=$B$4))>0)*(${Q("A")}=$B$5)`;
    for(const [l,c] of XR){const fm=`IF($B$5="Budget",SUMPRODUCT(${match}*${P(c)})+SUMPRODUCT(${nbm}*'Not by SKU'!$${c}$5:$${c}$${nLast}),SUMPRODUCT(${matchQ}*${Q(c)}))`;""")
rep("""row2.getCell(2).value={formula:`SUMPRODUCT(${match}*${keep}*${P("G")})`};""","""row2.getCell(2).value={formula:`IF($B$5="Budget",SUMPRODUCT(${match}*${P("G")}),SUMPRODUCT(${matchQ}*${Q("G")}))`};""")
rep("""title(ex,"Explorer",`${cur} thousands. Pick a business and a scenario; figures recalculate from the Products and Not by SKU sheets.`);""","""title(ex,"Explorer",`${cur} thousands. Pick a business and a scenario; Budget from Products and Not by SKU, Top N from Products with stock.`);""")
open(p,'w').write(s)
