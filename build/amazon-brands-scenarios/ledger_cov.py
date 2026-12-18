import json,pickle,collections,datetime,os
HC=float(os.environ.get('HC','1.0'))
OUT=os.environ.get('OUT','/tmp/w/data/ledger.json')
FX=1.342630597
D=json.load(open('/tmp/w/data/amz.json'))
hid,un,info,MET=pickle.load(open('/tmp/w/data/alloc2.pkl','rb'))
# MET: 0 gu,1 nu,2 nr,3 cogs,4 comm,5 ful(incl fba),6 fba,7 mkt,8 pc3,9 prod,10 freight,11 duty
SEG={'Boba':'BOB','Baby Uma Group':'BUG','Trunki':'TRU','Buzz':'BUZ'}
CH=['Amazon','DTC','Wholesale']; DSO={'Amazon':14,'DTC':3,'Wholesale':50}
skus=[s for s in D['skus']]; rank={s['id']:s['r'] for s in skus}; brand={s['id']:s['b'] for s in skus}
# per sku: v[ch] = MET x 12
V=collections.defaultdict(dict)
for (seg,h,ch),v in hid.items():
    if seg in SEG and h in rank: V[h][ch]=v
# Amazon fulfilment fees +5% (Joanna 15-dec)
UP=0.05
for h,cv in V.items():
    if 'Amazon' in cv:
        v=[list(x) for x in cv['Amazon']]
        d=[UP*x for x in v[5]]
        v[5]=[a+b for a,b in zip(v[5],d)]; v[6]=[x*(1+UP) for x in v[6]]; v[8]=[a+b for a,b in zip(v[8],d)]
        cv['Amazon']=v
# Revenue cut 25% for team reduction (Joanna 15-dec): demand and all P&L lines
CUT=json.load(open('/tmp/w/data/cut.json'))
for h,cv in V.items():
    k=1-CUT[brand[h]]
    for c in list(cv):
        cv[c]=[[x*k for x in arr] for arr in cv[c]]
# Region shares from budget (alloc with region): SH[h][c][rg][j][M], WU[h][rg][M] (gross units), WU0 annual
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
# NetSuite stock (avg cost in GBP -> USD)
inv={}
for i in range(3):
    for r in json.load(open(f'/tmp/w/ns/inv_p{i}.txt'))['data']: inv[r['itemid']]=r
rows=[]
for i in range(3): rows+=json.load(open(f'/tmp/w/ns/po_p{i}.txt'))['data']
P=lambda s: datetime.datetime.strptime(s,'%d/%m/%Y').date()
AUD=1.4236
po=collections.defaultdict(lambda:[[0.0]*12,[0.0]*12])  # units, fob value USD by arrival month 0..11
poinfo=[]
for r in rows:
    h=r['itemid']
    if h not in rank: continue
    td=P(r['trandate'])
    if td<datetime.date(2026,6,1): continue  # stale
    rem=r['q']-(r['qr'] or 0)
    if rem<=0: continue
    dd=P(r['dd']) if r['dd'] else td
    if dd<datetime.date(2026,12,15): continue  # overdue open POs ignored (Joanna 16-dic)
    m=0 if dd.year<=2026 else dd.month-1
    rate=(r['rate'] or 0)/(AUD if r['currency']==9 else 1)
    po[h][0][m]+=rem; po[h][1][m]+=rem*rate
    poinfo.append([h,r['tranid'],r['trandate'],r['dd'],rem,round(rate,4)])
# FY26 Dec NR by brand vs FY27 Dec NR (for Dec 16-31 roll-forward)
nr26dec={b:D['f26']['usd'][b]['m'][11][0] for b in SEG.values()}
nr27dec=collections.Counter()
for h,cv in V.items():
    for v in cv.values(): nr27dec[brand[h]]+=v[2][11]
SC=[0,100,50,20]
out={'sc':{},'sku':{},'po':{}}
def q(arr): return [sum(arr[i*3:i*3+3]) for i in range(4)]
agg={n:collections.defaultdict(lambda:collections.defaultdict(lambda:[0.0]*24)) for n in SC}
A28={n:collections.defaultdict(lambda:[[0.0]*7 for _ in range(3)]) for n in SC}
open31={}
CHI0={'Amazon':0,'DTC':1,'Wholesale':2}
MON={n:collections.defaultdict(lambda:[[[0.0]*7 for _ in range(12)] for _ in range(3)]) for n in SC}
# Listing impact (Joanna 15-dec): top SKUs lose LK x share of family demand lost because tail siblings are out of stock
COVK=int(os.environ.get('COVK','4'))
LK=float(os.environ.get('LK','0.5'))
var={s['id']:s['v'] for s in skus}
famdem=collections.defaultdict(lambda:[0.0]*12); famlost={n:collections.defaultdict(lambda:[0.0]*24) for n in SC}
for h,cv in V.items():
    b=brand[h]; dem=[sum(cv[c][0][m] for c in cv) for m in range(12)]; fk=(b,var[h])
    for m in range(12): famdem[fk][m]+=dem[m]
    r=inv.get(h); q0=max(0,(r or {}).get('qoh') or 0)
    dec=dem[11]*(nr26dec[b]/nr27dec[b] if nr27dec[b] else 1)*16/31; st=max(0.0,q0-dec); pu=po[h][0]
    for n in SC[1:]:
        if rank[h]<=n: continue
        st_=st
        for m in range(24):
            d_=dem[m%12]*HC; av=st_+(pu[m] if m<12 else 0); s_=min(d_,av); famlost[n][fk][m]+=d_-s_; st_=av-s_
def pen(n,fk,m):
    if n==0 or m>=24 or not famdem[fk][m%12]: return 1.0
    return 1.0-LK*famlost[n][fk][m]/famdem[fk][m%12]
for h,cv in V.items():
    b=brand[h]
    dem=[sum(cv[c][0][m] for c in cv) for m in range(12)]
    tu=sum(dem)
    sumc=lambda j: sum(sum(cv[c][j]) for c in cv)
    cost_u=(-sumc(3)/tu) if tu else 0
    prod_u=(-sumc(9)/tu) if tu else 0; fd_u=cost_u-prod_u
    r=inv.get(h); q0=max(0,(r or {}).get('qoh') or 0); avg=((r or {}).get('avgc') or 0)*FX or cost_u
    dec=dem[11]*(nr26dec[b]/nr27dec[b] if nr27dec[b] else 1)*16/31
    o=max(0.0,q0-dec)
    open31[h]=(q0,dec,o)
    pu,pv=po[h]
    for n in SC:
        keep=(n==0 or rank[h]<=n)
        st=o; val=o*avg; rec=[0.0]*24; recv=[0.0]*24; sal=[0.0]*24; lost=[0.0]*24; clo=[0.0]*24; cv_=[0.0]*24
        newu=[0.0]*24
        # new receipts from April (m>=3) to keep 3 months cover
        new28=[0.0]*3
        for m in range(27):
            d_full=dem[m%12]; d_=d_full*((pen(n,(b,var[h]),m) if keep else HC))
            ru=pu[m] if m<12 else 0; rv=(pv[m]+pu[m]*fd_u) if m<12 else 0
            if keep and m>=3:
                nxt=sum(dem[(m+k)%12]*pen(n,(b,var[h]),m+k) for k in range(1,COVK+1))  # Jan-Mar 2028 = Jan-Mar 2027
                need=d_+nxt-(st+ru)
                if need>0:
                    if m<24: newu[m]=need
                    else: new28[m-24]=need
                    ru+=need; rv+=need*cost_u
            avail=st+ru
            s=min(d_,avail)
            ac=(val+rv)/avail if avail>0 else cost_u
            st=avail-s; val=st*ac
            if m<24: rec[m]=ru; recv[m]=rv; sal[m]=s; lost[m]=d_-s; clo[m]=st; cv_[m]=val
        for bk,rg in [(b,None),(b+'|E','E'),(b+'|U','U')]:
            hk=h if rg is None else h+'|'+rg
            sh=(lambda c,j,M:1.0) if rg is None else (lambda c,j,M,rg=rg,h=h:SH[h][c][rg][j][M])
            wu=(lambda M:1.0) if rg is None else (lambda M,rg=rg,h=h:WU[h][rg][M])
            wu0=1.0 if rg is None else WU0[h][rg]
            # P&L served per channel and cash
            A=agg[n][bk]
            for m in range(24):
                M=m%12; f=sal[m]/dem[M] if dem[M] else 0
                for c,v in cv.items():
                    A['nr'][m]+=v[2][M]*sh(c,2,M)*f; A['pc3'][m]+=v[8][M]*sh(c,8,M)*f; A['cogs'][m]+=v[3][M]*sh(c,3,M)*f
                    A['ar_'+c][m]+=v[2][M]*sh(c,2,M)*f
                    if m<12 and f:
                        g=lambda j,c=c,M=M: v[j][M]*sh(c,j,M); ln=[g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]
                        tg=MON[n][bk][CHI0.get(c,2)][m]
                        for i,x in enumerate(ln): tg[i]+=x*f
                    if m>=12 and f:
                        g=lambda j,c=c,M=M: v[j][M]*sh(c,j,M); ln=[g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]
                        if c=='Amazon': ln[4]*=1+UP; ln[5]*=1+UP
                        tgt=A28[n][bk][CHI0.get(c,2)]
                        for i,x in enumerate(ln): tgt[i]+=x*f
                W=wu(M); A['dem'][m]+=dem[M]*W; A['sal'][m]+=sal[m]*W; A['rec'][m]+=rec[m]*W; A['recv'][m]+=recv[m]*W; A['clo'][m]+=clo[m]*W; A['inv'][m]+=cv_[m]*W
                A['newu'][m]+=newu[m]*W
                # cash: open POs: 70% balance month before arrival (min Jan), F&D at arrival; new POs: 30% at m-3, 70% at m-1, F&D at m
                if m<12: bm=max(0,m-1); A['cash_po'][bm]+=pv[m]*1.0*W; A['cash_fd'][m]+=pu[m]*fd_u*W; A['cash_fdl'][m]+=pu[m]*fd_u*W
                if newu[m]:
                    A['cash_dep'][m-3]+=newu[m]*prod_u*0.3*W; A['cash_bal'][m-1]+=newu[m]*prod_u*0.7*W; A['cash_fd'][m]+=newu[m]*fd_u*W
            for k in range(3):
                if new28[k]:
                    A['cash_dep'][21+k]+=new28[k]*wu(k)*prod_u*0.3
                    if k==0: A['cash_bal'][23]+=new28[k]*wu(k)*prod_u*0.7
                    A['dep28'][0]+=new28[k]*wu(k)*prod_u*(1.0 if k==0 else 0.3)
            A['open_u'][0]+=o*wu0; A['open_v'][0]+=o*avg*wu0
            A['po_open_v'][0]+=sum(pv)*wu0  # open PO FOB value
            CHI={'Amazon':0,'DTC':1,'Wholesale':2}; pch=[[0.0]*7 for _ in range(3)]
            for c,v in cv.items():
                for m in range(12):
                    f=sal[m]/dem[m] if dem[m] else 0
                    if not f: continue
                    g=lambda j,c=c,m=m: v[j][m]*sh(c,j,m)
                    for i,x in enumerate([g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]): pch[CHI.get(c,2)][i]+=x*f
            out['sku'].setdefault(hk,{}).setdefault('p',{})[str(n)]=[[round(x) for x in r_] for r_ in pch]
            out['sku'].setdefault(hk,{})[n]=[[round(x*wu0) for x in q(rec)],[round(x*wu0) for x in q(sal)],[round(x*wu0) for x in q(lost)],[round(clo[2]*wu0),round(clo[5]*wu0),round(clo[8]*wu0),round(clo[11]*wu0)]]
    out['sku'][h]['o']=[round(q0),round(dec),round(o),round(avg,2),round(cost_u,2)]
    out['sku'][h]['d']=[round(x) for x in q(dem)]
    for rg in 'EU':
        w=WU0[h][rg]; x=out['sku'][h+'|'+rg]
        x['o']=[round(q0*w),round(dec*w),round(o*w),round(avg,2),round(cost_u,2)]; x['d']=[round(v*w) for v in q(dem)]
# prepayments: deposits/balances paid for goods not yet received; open POs assumed 30% deposit already paid in 2026
for n in SC:
    for b,A in agg[n].items():
        pre=[0.0]*24
        dep0=0.0  # NetSuite: no supplier prepayments on open POs (Joanna 16-dic)
        # track: prepaid = dep0 + cumulative paid(open balances, new dep, new bal) - cumulative product value received
        recprod=[0.0]*12
        # product value received each month = recv - F&D part; approximate as recv - cash_fd
        paid=dep0; got=0
        for m in range(24):
            paid+=A['cash_po'][m]+A['cash_dep'][m]+A['cash_bal'][m]
            got+=A['recv'][m]-A['cash_fd'][m]
            pre[m]=max(0.0,paid-got)
        A['pre']=pre
        ar=[0.0]*24
        for m in range(24):
            for c in CH:
                d=DSO[c]; x=A['ar_'+c]
                ar[m]+=x[m]*min(d,30)/30+(x[m-1]*max(0,d-30)/30 if m>0 else 0)
        A['ar']=ar
        out['sc'].setdefault(str(n),{})[b]={k:[round(x) for x in A[k]] for k in ['nr','pc3','cogs','dem','sal','rec','recv','newu','clo','inv','cash_po','cash_dep','cash_bal','cash_fd','cash_fdl','pre','ar']}
        out['sc'][str(n)][b]['p28']=[[round(x) for x in r_] for r_ in A28[n][b]]
        out['sc'][str(n)][b]['open']=[round(A['open_u'][0]),round(A['open_v'][0]),round(dep0)]
# opening AR from FY26 Dec NR (blend: use FY27 Dec channel mix)
out['ar0']={}
for b in SEG.values():
    m=D['f26']['usd'][b]['m'][11][0]; ch=D['f26']['usd'][b]['ch']; tot=sum(ch) or 1
    out['ar0'][b]=round(m*(ch[0]/tot*14+ch[1]/tot*3)/30+m*ch[2]/tot*(30/30)+D['f26']['usd'][b]['m'][10][0]*ch[2]/tot*20/30)
for b in SEG.values():
    t=sum(out['sc']['0'][b]['ar'][:12]) or 1
    for rg in 'EU': out['ar0'][b+'|'+rg]=round(out['ar0'][b]*sum(out['sc']['0'][b+'|'+rg]['ar'][:12])/t)
if OUT=='/tmp/w/data/ledger.json': json.dump({'sc':out['sc'],'ar0':out['ar0']},open('/tmp/w/data/ledger28.json','w'),separators=(',',':'))
import copy
o12=copy.deepcopy(out)
for n_,bb in o12['sc'].items():
    for b_,A_ in bb.items():
        for k_ in list(A_):
            if isinstance(A_[k_],list) and len(A_[k_])==24: A_[k_]=A_[k_][:12]
        A_.pop('p28',None)
json.dump(o12,open(OUT,'w'),separators=(',',':'))

for n in SC:
    S=out['sc'][str(n)]
    nr27=sum(sum(S[b]['nr'][:12]) for b in S);pc27=sum(sum(S[b]['pc3'][:12]) for b in S)
    p=[sum(S[b]['p28'][c][i] for b in S for c in range(3)) for i in range(7)]
    json.dump({n:{b:[[[round(x) for x in mm] for mm in ch] for ch in v] for b,v in MON[n].items()} for n in SC} if True else 0,open('/tmp/w/sens/mch.json','w')) if n==SC[0] else None
    print(n,'FY27',round(nr27/1e3),round(pc27/1e3),'FY28 NR',round(p[1]/1e3),'PC3',round(sum(p[1:])/1e3),'inv Q4-27',round(sum(S[b]['inv'][11] for b in S)/1e3),'Q4-28',round(sum(S[b]['inv'][23] for b in S)/1e3))
