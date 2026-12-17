# FY26 = dashboard Jan-Oct (actuals) + NetSuite 1195 Nov + CIM 4+8 Dec; opex = dashboard rows 20-32 (EBITDA excl. group costs: central salaries/overheads/leases are group costs, excluded); P&L to PC3 + opex excl. group costs
import json,pickle
NS=json.load(open('/tmp/w/ns/pl_1195_octnov26.json'))
RT={'2026-10':1.331641,'2026-11':1.35}
OPL=["3PL & Warehouse","Salaries","Professional & Consultancy","Audit & Tax Compliance","Other Non-allocated COGS","Systems & Software","Office","Insurance","New Product Development","Travel & Entertainment","Other Marketing","Bank Charges","Other Cost","Central Overheads"]
NSMAP={'wh':0,'per':1,'con':2,'aud':3,'onc':4,'sys':5,'erp':5,'off':6,'ins':7,'npd':8,'te':9,'gmk':10,'bank':11,'misc':12}
out={}
for cur in ['usd','gbp']:
    dd=pickle.load(open('/tmp/w/data/%s.pkl'%cur,'rb'));out[cur]={}
    for b in ['BOB','BUG','TRU','BUZ']:
        s=dd[b];g=lambda r:[float(s[r-1][15+m] or 0) for m in range(12)]
        L=[g(8),g(9),g(12),g(13),g(14),g(17)]
        O=[g(r) for r in range(20,33)]  # 13 lines rows 20-32
        cs,co,cl=g(35),g(36),g(37)
        O.append([0]*12)
        chm=[g(62),g(63),g(64)]
        for mi,mk in [(10,'2026-11')]:
            x=NS[mk][b];f=1 if cur=='gbp' else RT[mk]
            nr0=L[0][mi]
            for j,k in enumerate(['nr','cogs','comm','ful','sto','mkt']):L[j][mi]=x.get(k,0)*f
            for o in O:o[mi]=0
            for k,j in NSMAP.items():O[j][mi]+=x.get(k,0)*f
            tot=sum(c[mi] for c in chm)
            for c in chm:c[mi]=c[mi]/tot*L[0][mi] if tot else 0
        out[cur][b]={'m':[[round(x[m]) for x in L] for m in range(12)],'o':[[round(o[m]) for o in O] for m in range(12)],'ch':[round(sum(c)) for c in chm]}
for cur in out:
    for b in list(out[cur]):
        o=out[cur][b]
        for rg in 'EU': out[cur][b+'|'+rg]={'m':[[0]*6 for _ in range(12)],'o':[[0]*len(OPL) for _ in range(12)],'ch':[0,0,0]}
json.dump({'f26':out,'ol':OPL},open('/tmp/w/data/f26act.json','w'))
for b in ['BOB','BUG','TRU','BUZ']:
    x=out['usd'][b];nr=sum(m[0] for m in x['m']);pc3=sum(sum(m) for m in x['m']);op=sum(sum(o) for o in x['o'])
    print(b,'NR',round(nr/1e3),'PC3',round(pc3/1e3),'opex',round(op/1e3),'EBITDA',round((pc3+op)/1e3))
