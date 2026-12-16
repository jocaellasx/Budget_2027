# ledger28.py -> ledger28r.py: adds region variants (brand|E = EU & UK, brand|U = US & Other)
s=open('/tmp/w/src/ledger28.py').read()
L=s.split('\n')
i0=next(i for i,l in enumerate(L) if l=="        # P&L served per channel and cash")
i1=next(i for i,l in enumerate(L) if l.startswith("    out['sku'][h]['o']="))
blk='\n'.join(L[i0:i1])
def rep(a,b,c=None):
    global blk
    n=blk.count(a); assert n>0 and (c is None or n==c),(a,n); blk=blk.replace(a,b)
rep("A=agg[n][b]","A=agg[n][bk]",1)
rep("v[2][M]*f","v[2][M]*sh(c,2,M)*f"); rep("v[8][M]*f","v[8][M]*sh(c,8,M)*f"); rep("v[3][M]*f","v[3][M]*sh(c,3,M)*f")
rep("g=lambda j: v[j][M]","g=lambda j,c=c,M=M: v[j][M]*sh(c,j,M)")
rep("g=lambda j: v[j][m]","g=lambda j,c=c,m=m: v[j][m]*sh(c,j,m)")
rep("tg=MON[n][b]","tg=MON[n][bk]"); rep("tgt=A28[n][b]","tgt=A28[n][bk]")
rep("A['dem'][m]+=dem[M]; A['sal'][m]+=sal[m]; A['rec'][m]+=rec[m]; A['recv'][m]+=recv[m]; A['clo'][m]+=clo[m]; A['inv'][m]+=cv_[m]",
    "W=wu(M); A['dem'][m]+=dem[M]*W; A['sal'][m]+=sal[m]*W; A['rec'][m]+=rec[m]*W; A['recv'][m]+=recv[m]*W; A['clo'][m]+=clo[m]*W; A['inv'][m]+=cv_[m]*W")
rep("A['newu'][m]+=newu[m]","A['newu'][m]+=newu[m]*W")
rep("A['cash_po'][bm]+=pv[m]*1.0; A['cash_fd'][m]+=pu[m]*fd_u; A['cash_fdl'][m]+=pu[m]*fd_u","A['cash_po'][bm]+=pv[m]*1.0*W; A['cash_fd'][m]+=pu[m]*fd_u*W; A['cash_fdl'][m]+=pu[m]*fd_u*W")
rep("A['cash_dep'][m-3]+=newu[m]*prod_u*0.3; A['cash_bal'][m-1]+=newu[m]*prod_u*0.7; A['cash_fd'][m]+=newu[m]*fd_u","A['cash_dep'][m-3]+=newu[m]*prod_u*0.3*W; A['cash_bal'][m-1]+=newu[m]*prod_u*0.7*W; A['cash_fd'][m]+=newu[m]*fd_u*W")
rep("new28[k]*prod_u","new28[k]*wu(k)*prod_u")
rep("A['open_u'][0]+=o; A['open_v'][0]+=o*avg","A['open_u'][0]+=o*wu0; A['open_v'][0]+=o*avg*wu0")
rep("A['po_open_v'][0]+=sum(pv)","A['po_open_v'][0]+=sum(pv)*wu0")
rep("out['sku'].setdefault(h,{})","out['sku'].setdefault(hk,{})")
for a in ["q(rec)","q(sal)","q(lost)"]: rep(f"[round(x) for x in {a}]",f"[round(x*wu0) for x in {a}]")
for k in ["clo[2]","clo[5]","clo[8]","clo[11]"]: rep(f"round({k})",f"round({k}*wu0)")
blk='\n'.join(('    '+l if l.strip() else l) for l in blk.split('\n'))
head='''        for bk,rg in [(b,None),(b+'|E','E'),(b+'|U','U')]:
          hk=h if rg is None else h+'|'+rg
          sh=(lambda c,j,M:1.0) if rg is None else (lambda c,j,M,rg=rg,h=h:SH[h][c][rg][j][M])
          wu=(lambda M:1.0) if rg is None else (lambda M,rg=rg,h=h:WU[h][rg][M])
          wu0=1.0 if rg is None else WU0[h][rg]'''
# python needs consistent indent: body lines indented 12, header loop at 8 with body at 10 -> use 12 for body
head=head.replace('\n          ','\n            ')
L=L[:i0]+head.split('\n')+blk.split('\n')+L[i1:]
s='\n'.join(L)
# sku o/d for region copies
a="    out['sku'][h]['d']=[round(x) for x in q(dem)]"
assert s.count(a)==1
s=s.replace(a,a+'''
    for rg in 'EU':
        w=WU0[h][rg]; x=out['sku'][h+'|'+rg]
        x['o']=[round(q0*w),round(dec*w),round(o*w),round(avg,2),round(cost_u,2)]; x['d']=[round(v*w) for v in q(dem)]''')
# shares
a="# NetSuite stock"
assert s.count(a)==1
s=s.replace(a,'''# Region shares from budget (alloc with region): SH[h][c][rg][j][M], WU[h][rg][M] (gross units), WU0 annual
HR=pickle.load(open('/tmp/w/data/hidR.pkl','rb'))
RSEG={v:k for k,v in SEG.items()}
SH={};WU={};WU0={}
for h,cv in V.items():
    seg=RSEG[brand[h]];SH[h]={}
    for c in cv:
        base=hid[(seg,h,c)];SH[h][c]={}
        for rg in 'EU':
            x=HR.get((seg,h,c,rg))
            SH[h][c][rg]=[[(x[j][M]/base[j][M] if x and abs(base[j][M])>1e-9 else (0.0 if x is None else 0.5)) for M in range(12)] for j in range(len(MET))]
    WU[h]={};WU0[h]={}
    for rg in 'EU':
        num=[sum((HR.get((seg,h,c,rg)) or [[0]*12])[0][M] for c in cv) for M in range(12)]
        den=[sum(hid[(seg,h,c)][0][M] for c in cv) for M in range(12)]
        WU[h][rg]=[(num[M]/den[M] if den[M] else 0.5) for M in range(12)]
        WU0[h][rg]=sum(num)/sum(den) if sum(den) else 0.5
a="# NetSuite stock"'''.replace('a="# NetSuite stock"','# NetSuite stock'))
# ar0 for region keys: brand ar0 x region share of Budget AR at Dec
a="if OUT=='/tmp/w/data/ledger.json':"
assert s.count(a)==1
s=s.replace(a,'''for b in SEG.values():
    t=sum(out['sc']['0'][b]['ar'][:12]) or 1
    for rg in 'EU': out['ar0'][b+'|'+rg]=round(out['ar0'][b]*sum(out['sc']['0'][b+'|'+rg]['ar'][:12])/t)
'''+a)
open('/tmp/w/src/ledger28r.py','w').write(s)
