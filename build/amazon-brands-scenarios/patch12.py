p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new,c=1):
    global s
    assert s.count(old)==c,(old,s.count(old));s=s.replace(old,new)
rep("""const ADJ={BUG:-(18.93-18.03)/100,TRU:-(22.24-17.45)/100};
const adjPC3=(bs,N)=>bs.reduce((a,b)=>a+(ADJ[b]?ADJ[b]*agg27([b],N).t[1]:0),0);""",
"""const FEEUP=0.05;
const adjPC3=(bs,N)=>{const c=agg27(bs,N).ch[0];return FEEUP*((c[4]||0)+(c[5]||0));};""")
rep("""PC3 adjustment to NetSuite 2026""","""Amazon fulfilment fees +5%""",2)
rep(""" ["PC3 adjustment","Memo line. Where FY27 budget PC3 % is above NetSuite Jan-Oct 2026 PC3 % (warehouse below PC3), brought down to actual: Baby Uma -0.9 pts, Trunki -4.8 pts. Boba and Buzz budget is below actuals, not changed."]];""",
""" ["Adjusted PC3","Memo line. Amazon fulfilment fees (FBA fees and storage, Amazon channel) increased by 5% on the budget rate, for Amazon's annual fee rises. PC3 above is unchanged."]];""")
open(p,'w').write(s)
