import pickle,json
d=pickle.load(open('/tmp/ma/wb.pkl','rb'))
P=json.load(open('/tmp/ma/build/pl.json'))
num=lambda x: float(x) if isinstance(x,(int,float)) else 0.0
r0=lambda v: [round(x) if x is not None else None for x in v]
BIZ=['Group','TUT','SMO','BOB','BUG','TRU','BUZ','ILT','Tail','HoldCo']
LINES=['nr','cogs','pc1','comm','ful','sto','pc2','mkt','pc3','wh','onc','per','con','aud','sys','erp','off','ins','npd','te','gmk','bank','misc','opex','ebitda','exc','int','oac']
out={'biz':BIZ,'months':[f'{y}-{m:02d}' for y in (2024,2025,2026) for m in range(1,13)][:34]}
A={};B={};R={}
for b in BIZ:
    a=P['A'][b]; A[b]={k:r0(a[k]) for k in LINES+['gross','ret','gift','promo']}
    A[b]['ni']=r0([a['ebitda'][i]+a['exc'][i]+a['int'][i]+a['oac'][i] for i in range(34)])
    for src,dst in ((P['B'],B),(P['R'],R)):
        if b not in src: continue
        s=src[b]; o={k:r0(s[k]) for k in LINES if k in s}
        o['oac']=r0([ (s['tax'][i] or 0)+(s['mgf'][i] or 0)+(s['da'][i] or 0) if s['tax'][i] is not None else None for i in range(12)])
        o['ni']=r0(s['ni'])
        dst[b]=o
out['A']=A;out['B']=B;out['R']=R
# region
nr=d['NR by Region']
out['regM']=[nr[3][c].strftime('%Y-%m') for c in range(2,15)]
out['reg']={nr[i][1]:r0([num(x) for x in nr[i][2:15]]) for i in range(4,10)}
hdr=nr[27][2:11]  # TUT..Unallocated
out['regB']={nr[i][1]:{h:round(num(nr[i][2+j])) for j,h in enumerate(hdr)} for i in range(28,34)}
# channel
import collections
raw=json.load(open('/tmp/ma/build/chan_raw.json'))
cbm={'Principal':'gross','Returns':'ret','Giftwrap & shipping':'gift','Promotions / Discounts':'promo','Fully landed COGS':'cogs','Commission':'comm',
'Fulfillment Fees':'ful','Fulfillment fees':'ful','FBA Storage & Removal fees':'sto','Total marketing spend':'mkt'}
ch=collections.defaultdict(lambda: collections.defaultdict(float))
for p,seg,c,cb,v in raw:
    k=cbm.get(cb)
    if not k: continue
    if k not in ('gross','ret','gift','promo','cogs'): v=-v
    c={'- None -':'Unallocated'}.get(c,c)
    for b in (seg,'Group'):
        ch[(b,c)][k]+=v
CH={}
for (b,c),dd in ch.items():
    nrv=dd['gross']+dd['ret']+dd['gift']+dd['promo']
    pc1=nrv+dd['cogs']; pc2=pc1+dd['comm']+dd['ful']+dd['sto']; pc3=pc2+dd['mkt']
    CH.setdefault(b,{})[c]={'nr':round(nrv),'pc1':round(pc1),'pc2':round(pc2),'pc3':round(pc3)}
out['ch']=CH
# validate channel totals vs segment Oct
for b in BIZ:
    if b not in CH: print('no ch',b); continue
    t={k:sum(v[k] for v in CH[b].values()) for k in ('nr','pc1','pc3')}
    print('ch',b,{k:t[k]-A[b][k][33] for k in t})
# CF consolidated
cf=d['CF']; keys={9:'ebitda',10:'exc',11:'tax',12:'nwc',13:'cfo',15:'acq',16:'defp',17:'capex',18:'earn',19:'cfi',21:'draw',22:'repay',23:'int',24:'eq',25:'cff',26:'fx',28:'net',32:'open',34:'close'}
out['cfM']=[cf[4][c].strftime('%Y-%m') for c in range(2,36)]
out['cf']={k:r0([num(x) for x in cf[i-1][2:36]]) for i,k in keys.items()}
bs=d['BS']; out['bsRows']=[]
for i in range(9,58):
    r=bs[i]; lab=r[1]
    if not lab or lab in ('Assets','Current Liabilities','Equity'): continue
    out['bsRows'].append([lab,r0([num(x) for x in r[2:36]])])
# entity cf
E=json.load(open('/tmp/ma/ns/entcf.json'))
order=['21','1','10','11','17','18','19','12']
out['ent']=[{'id':s,'name':E['ent'][s][0],'cur':E['ent'][s][1],'cf':{k:r0(v) for k,v in E['cf'][s].items()}} for s in order]
out['names']=P['names']
s=json.dumps(out,separators=(',',':'))
open('/tmp/ma/build/data.json','w').write(s); print(len(s))
print([r[0] for r in out['bsRows']])
