p='/tmp/w/src/ledger.py';s=open(p).read()
old="""        out['sku'].setdefault(h,{})[n]="""
new="""        CHI={'Amazon':0,'DTC':1,'Wholesale':2}; pch=[[0.0]*7 for _ in range(3)]
        for c,v in cv.items():
            for m in range(12):
                f=sal[m]/dem[m] if dem[m] else 0
                if not f: continue
                g=lambda j: v[j][m]
                for i,x in enumerate([g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]): pch[CHI.get(c,2)][i]+=x*f
        out['sku'].setdefault(h,{}).setdefault('p',{})[str(n)]=[[round(x) for x in r_] for r_ in pch]
        out['sku'].setdefault(h,{})[n]="""
assert s.count(old)==1;s=s.replace(old,new)
open(p,'w').write(s)
