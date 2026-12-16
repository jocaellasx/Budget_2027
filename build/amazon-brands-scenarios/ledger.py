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
agg={n:collections.defaultdict(lambda:collections.defaultdict(lambda:[0.0]*12)) for n in SC}
open31={}
# Listing impact (Joanna 15-dec): top SKUs lose LK x share of family demand lost because tail siblings are out of stock
LK=float(os.environ.get('LK','0.5'))
var={s['id']:s['v'] for s in skus}
famdem=collections.defaultdict(lambda:[0.0]*12); famlost={n:collections.defaultdict(lambda:[0.0]*12) for n in SC}
for h,cv in V.items():
    b=brand[h]; dem=[sum(cv[c][0][m] for c in cv) for m in range(12)]; fk=(b,var[h])
    for m in range(12): famdem[fk][m]+=dem[m]
    r=inv.get(h); q0=max(0,(r or {}).get('qoh') or 0)
    dec=dem[11]*(nr26dec[b]/nr27dec[b] if nr27dec[b] else 1)*16/31; st=max(0.0,q0-dec); pu=po[h][0]
    for n in SC[1:]:
        if rank[h]<=n: continue
        st_=st
        for m in range(12):
            d_=dem[m]*HC; av=st_+pu[m]; s_=min(d_,av); famlost[n][fk][m]+=d_-s_; st_=av-s_
def pen(n,fk,m):
    if n==0 or m>=12 or not famdem[fk][m]: return 1.0
    return 1.0-LK*famlost[n][fk][m]/famdem[fk][m]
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
        st=o; val=o*avg; rec=[0.0]*12; recv=[0.0]*12; sal=[0.0]*12; lost=[0.0]*12; clo=[0.0]*12; cv_=[0.0]*12
        newu=[0.0]*12
        # new receipts from April (m>=3) to keep 3 months cover
        new28=[0.0]*3
        for m in range(15):
            d_full=dem[m%12]; d_=d_full*((pen(n,(b,var[h]),m) if keep else HC))
            ru=pu[m] if m<12 else 0; rv=(pv[m]+pu[m]*fd_u) if m<12 else 0
            if keep and m>=3:
                nxt=sum(dem[(m+k)%12]*pen(n,(b,var[h]),m+k) for k in range(1,5))  # Jan-Mar 2028 = Jan-Mar 2027
                need=d_+nxt-(st+ru)
                if need>0:
                    if m<12: newu[m]=need
                    else: new28[m-12]=need
                    ru+=need; rv+=need*cost_u
            avail=st+ru
            s=min(d_,avail)
            ac=(val+rv)/avail if avail>0 else cost_u
            st=avail-s; val=st*ac
            if m<12: rec[m]=ru; recv[m]=rv; sal[m]=s; lost[m]=d_-s; clo[m]=st; cv_[m]=val
        # P&L served per channel and cash
        A=agg[n][b]
        for m in range(12):
            f=sal[m]/dem[m] if dem[m] else 0
            for c,v in cv.items():
                A['nr'][m]+=v[2][m]*f; A['pc3'][m]+=v[8][m]*f; A['cogs'][m]+=v[3][m]*f
                A['ar_'+c][m]+=v[2][m]*f
            A['dem'][m]+=dem[m]; A['sal'][m]+=sal[m]; A['rec'][m]+=rec[m]; A['recv'][m]+=recv[m]; A['clo'][m]+=clo[m]; A['inv'][m]+=cv_[m]
            A['newu'][m]+=newu[m]
            # cash: open POs: 70% balance month before arrival (min Jan), F&D at arrival; new POs: 30% at m-3, 70% at m-1, F&D at m
            bm=max(0,m-1); A['cash_po'][bm]+=pv[m]*1.0; A['cash_fd'][m]+=pu[m]*fd_u
            if newu[m]:
                A['cash_dep'][m-3]+=newu[m]*prod_u*0.3; A['cash_bal'][m-1]+=newu[m]*prod_u*0.7; A['cash_fd'][m]+=newu[m]*fd_u
        for k in range(3):
            if new28[k]:
                A['cash_dep'][9+k]+=new28[k]*prod_u*0.3
                if k==0: A['cash_bal'][11]+=new28[k]*prod_u*0.7
                A['dep28'][0]+=new28[k]*prod_u*(1.0 if k==0 else 0.3)
        A['open_u'][0]+=o; A['open_v'][0]+=o*avg
        A['po_open_v'][0]+=sum(pv)  # open PO FOB value
        CHI={'Amazon':0,'DTC':1,'Wholesale':2}; pch=[[0.0]*7 for _ in range(3)]
        for c,v in cv.items():
            for m in range(12):
                f=sal[m]/dem[m] if dem[m] else 0
                if not f: continue
                g=lambda j: v[j][m]
                for i,x in enumerate([g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]): pch[CHI.get(c,2)][i]+=x*f
        out['sku'].setdefault(h,{}).setdefault('p',{})[str(n)]=[[round(x) for x in r_] for r_ in pch]
        out['sku'].setdefault(h,{})[n]=[[round(x) for x in q(rec)],[round(x) for x in q(sal)],[round(x) for x in q(lost)],[round(clo[2]),round(clo[5]),round(clo[8]),round(clo[11])]]
    out['sku'][h]['o']=[round(q0),round(dec),round(o),round(avg,2),round(cost_u,2)]
    out['sku'][h]['d']=[round(x) for x in q(dem)]
# prepayments: deposits/balances paid for goods not yet received; open POs assumed 30% deposit already paid in 2026
for n in SC:
    for b,A in agg[n].items():
        pre=[0.0]*12
        dep0=0.0  # NetSuite: no supplier prepayments on open POs (Joanna 16-dic)
        # track: prepaid = dep0 + cumulative paid(open balances, new dep, new bal) - cumulative product value received
        recprod=[0.0]*12
        # product value received each month = recv - F&D part; approximate as recv - cash_fd
        paid=dep0; got=0
        for m in range(12):
            paid+=A['cash_po'][m]+A['cash_dep'][m]+A['cash_bal'][m]
            got+=A['recv'][m]-A['cash_fd'][m]
            pre[m]=max(0.0,paid-got)
        A['pre']=pre
        ar=[0.0]*12
        for m in range(12):
            for c in CH:
                d=DSO[c]; x=A['ar_'+c]
                ar[m]+=x[m]*min(d,30)/30+(x[m-1]*max(0,d-30)/30 if m>0 else 0)
        A['ar']=ar
        out['sc'].setdefault(str(n),{})[b]={k:[round(x) for x in A[k]] for k in ['nr','pc3','cogs','dem','sal','rec','recv','newu','clo','inv','cash_po','cash_dep','cash_bal','cash_fd','pre','ar']}
        out['sc'][str(n)][b]['open']=[round(A['open_u'][0]),round(A['open_v'][0]),round(dep0)]
# opening AR from FY26 Dec NR (blend: use FY27 Dec channel mix)
out['ar0']={}
for b in SEG.values():
    m=D['f26']['usd'][b]['m'][11][0]; ch=D['f26']['usd'][b]['ch']; tot=sum(ch) or 1
    out['ar0'][b]=round(m*(ch[0]/tot*14+ch[1]/tot*3)/30+m*ch[2]/tot*(30/30)+D['f26']['usd'][b]['m'][10][0]*ch[2]/tot*20/30)
json.dump(out,open(OUT,'w'),separators=(',',':'))
json.dump(poinfo,open('/tmp/w/data/poinfo.json','w'))
for n in SC:
    print('scenario',n)
    for b in SEG.values():
        A=out['sc'][str(n)][b]
        print(' ',b,'open',A['open'],'NR',round(sum(A['nr'])/1e3),'PC3',round(sum(A['pc3'])/1e3),'served %.1f%%'%(100*sum(A['sal'])/sum(A['dem'])),
              'Qserved',[round(100*sum(A['sal'][i*3:i*3+3])/max(1,sum(A['dem'][i*3:i*3+3]))) for i in range(4)],
              'inv Q',[round(A['inv'][i]/1e3) for i in (2,5,8,11)],'buy cash',round(sum(A['cash_po'][m]+A['cash_dep'][m]+A['cash_bal'][m]+A['cash_fd'][m] for m in range(12))/1e3))
print(len(json.dumps(out)))
