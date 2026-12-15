import sys,json,csv,glob,collections;sys.path.insert(0,'/tmp/ma/ns2')
from rd import load,vals,top
from bsx import bsdict,model
P=json.load(open('/tmp/ma/ns2/pl_by_biz.json'))
ACC=json.load(open('/tmp/ma/ns2/accs.json'))
MA=json.load(open('/tmp/ma/build/data.json'))
M=['2025-%02d'%i for i in range(1,13)]+['2026-%02d'%i for i in range(1,11)]
BIZ=['Group','TUT','SMO','BOB','BUG','TRU','BUZ','ILT','Tail','HoldCo']
OPEX=['wh','onc','per','con','aud','sys','erp','off','ins','npd','te','gmk','bank','misc']
# ---- rates GBP->USD (NetSuite consolidated exchange rates, USD sub -> HTL Holdco)
AV={'2025-01':0.810886268405778,'2025-02':0.797630248750983,'2025-03':0.775819733436256,'2025-04':0.759050985373396,'2025-05':0.749390823822379,'2025-06':0.738267786742838,'2025-07':0.74156373498053,'2025-08':0.745026092541734,'2025-09':0.741061336862807,
 '2025-10':0.754951927384627,'2025-11':0.760072364074441,'2025-12':0.746258180730282,'2026-01':0.73975160853465,'2026-02':0.736729922478429,'2026-03':0.749783778815546,'2026-04':0.74475219308376,'2026-05':0.793796,'2026-06':0.750192344282892,'2026-07':0.793796,'2026-08':0.739253032040096,'2026-09':0.749556074414881,'2026-10':0.750953218651538}
CU={'2025-12':0.743019,'2026-01':0.730733,'2026-02':0.74145,'2026-03':0.75757,'2026-04':0.742079,'2026-05':0.793796,'2026-06':0.755647,'2026-07':0.793796,'2026-08':0.738342,'2026-09':0.756086,'2026-10':0.747114}
# 2025 averages for Jan-Sep above come from (11->21) table rows; close enough (same rate table)
avg=[1/AV[m] for m in M]
LOC={'GBP':[1]*10,'USD':[AV['2026-%02d'%i] for i in range(1,11)],
 'AUD':[0.499674152394666,0.522357546708019,0.522955369517494,0.52662850925229,0.504327,0.524142878678293,0.504327,0.523518185223606,0.528765526860758,0.525380232901494],
 'EUR':[0.868190187728599,0.874531382373318,0.862276474991302,0.870725928403002,0.830085,0.865628156253523,0.830085,0.857805394271576,0.857199134431019,0.848880031643196]}
def line(b,l):
    return [ (P.get(m,{}).get(b,{}).get(l,0.0) if b!='Group' else sum(P.get(m,{}).get(x,{}).get(l,0.0) for x in BIZ[1:])) for m in M]
A={}
for b in BIZ:
    d={l:line(b,l) for l in ['nr','cogs','comm','ful','sto','mkt']+OPEX+['exc','int','da','fxo','tax','ic','miss','gross','promo','ret']}
    add=lambda *ks:[sum(x) for x in zip(*[d[k] for k in ks])]
    d['pc1']=add('nr','cogs');d['pc2']=add('pc1','comm','ful','sto');d['pc3']=add('pc2','mkt')
    d['opex']=add(*OPEX);d['ebitda']=add('pc3','opex');d['oth']=add('da','fxo','tax','ic','miss')
    d['ni']=add('ebitda','exc','int','oth')
    for k in ['da','fxo','tax','ic','miss','gift']: d.pop(k,None)
    A[b]={k:[round(x,2) for x in v] for k,v in d.items()}
# check vs report
t25=top(load('/tmp/ma/ns2/pl25.json'));t26=top(load('/tmp/ma/ns2/pl26.json'))
for k,l in [('Net Revenue','nr'),('Management EBITDA','ebitda'),('Net operating profit / (loss)','ni')]:
    rep=[(t25 if m<'2026' else t26)[k].get(m,0) for m in M]
    print('chk',l,round(max(abs(a-b) for a,b in zip(A['Group'][l],rep))))
# ---- budget / reforecast (USD in her file) -> GBP at NetSuite average rate
def conv(arr):
    return [None if v is None else round(v*AV['2026-%02d'%(i+1)] if i<10 else v*0.750953,2) for i,v in enumerate(arr)]
B={};R={}
for b in BIZ:
    for src,dst in [(MA['B'],B),(MA['R'],R)]:
        if b not in src: continue
        s=src[b];o={k:conv(s[k]) for k in s if k not in('oac',)}
        o['oth']=conv(s['oac']) if 'oac' in s else [0]*12
        dst[b]=o
# ---- channel (NetSuite search PL by channel, GBP) 2026 Jan-Oct
CH={'Marketplace : Amazon 3P':'Amazon','DTC  : Brand.com':'Brand.com','DTC  : DTC (Other)':'Brand.com','B2B  : Big Box':'Big box','B2B  : Nationals':'Nationals','B2B  : Other Retail':'Other retail','B2B  : Distributors':'Distributors','B2B  : Independents':'Independents','Marketplace : Other':'Other marketplaces'}
TOP={'- None -':'HoldCo','GROUP':'HoldCo','BOB':'BOB','BUG':'BUG','BUZ':'BUZ','ILT':'ILT','SMO':'SMO','TAIL':'Tail','TRU':'TRU','TUT':'TUT'}
LN={'Net Revenue':'nr','Inventory Cost':'pc1','Comission Cost':'pc2','Fulfillment Cost':'pc2','Marketing Cost':'pc3'}
MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
chd=collections.defaultdict(lambda:collections.defaultdict(lambda:collections.defaultdict(lambda:[0.0]*10)))
for r in csv.DictReader(open('/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02')):
    if r['Period'].startswith('Overall'): continue
    code=r['Account'].split(' ')[0]
    if code not in ACC: continue
    cap=ACC[code][0];k=LN.get(cap)
    if not k: continue
    mi=MON.index(r['Period'][:3]);v=float(r['Sum of Amount in GBP'] or 0)
    v=(-v if code[:3] in ('401','402') else v) if cap=='Net Revenue' else -v
    b=TOP.get(r['Brand'].split(' : ')[0],'HoldCo');c=CH.get(r['Sale Channel'],'Unallocated')
    for bb in (b,'Group'):
        for kk in (['nr','pc1','pc2','pc3'] if k=='nr' else ['pc1','pc2','pc3'][['pc1','pc2','pc3'].index(k):]):
            chd[bb][c][kk][mi]+=v
for bb in list(chd.keys()):
    for k in ['nr','pc1','pc2','pc3']:
        for mi in range(10):
            tot=sum(chd[bb][c][k][mi] for c in list(chd[bb].keys()) if c!='Unallocated')
            chd[bb]['Unallocated'][k][mi]=A[bb][k][12+mi]-tot
CHN={b:{c:{k:[round(x,2) for x in v] for k,v in dd.items()} for c,dd in cc.items()} for b,cc in chd.items()}
# ---- balance sheet (NetSuite Balance Sheet, HTL Holdco consolidated)
BSF={}
for f in glob.glob('/tmp/ma/ns2/bs/*'):
    cap,acc=bsdict(f);ni=list(top(load(f))['Net Income'].values())[0];BSF[ni]=model(cap,acc)
cum={};s=0
for i,m in enumerate(M):
    if m>='2026': s+=A['Group']['ni'][i];cum[m]=s
cum['2025-12']=t25['Net operating profit / (loss)']['empty']
BS={}
for m,c in cum.items():
    k=min(BSF,key=lambda x:abs(x-c));assert abs(k-c)<5000,(m,k,c);BS[m]={kk:round(v,2) for kk,v in BSF[k].items()}
BSM=sorted(BS)
# ---- cash flow group (management view built from P&L and balance sheet), 2026
def d(k,m,p): return BS[m][k]-BS[p][k]
CF={k:[] for k in ['ebitda','exc','tax','wc','cfo','capex','cfi','debt','int','cff','oth','net','open','close']}
iM=lambda m:M.index(m)
for i in range(1,11):
    m='2026-%02d'%i;p=BSM[BSM.index(m)-1];j=iM(m);G=A['Group']
    wc=-(d('ar',m,p)+d('inv',m,p)+d('oca',m,p))+d('ap',m,p)+d('apo',m,p)+d('ocl',m,p)
    taxp=P[m]
    tx=sum(P[m].get(b,{}).get('tax',0) for b in BIZ[1:])+d('tax',m,p)
    capex=-d('tnca',m,p)+sum(P[m].get(b,{}).get('da',0) for b in BIZ[1:])
    debt=d('tltl',m,p)+d('aint',m,p)
    it=G['int'][j]
    net=d('cash',m,p)
    cfo=G['ebitda'][j]+G['exc'][j]+tx+wc;cfi=capex;cff=debt+it
    row=dict(ebitda=G['ebitda'][j],exc=G['exc'][j],tax=tx,wc=wc,cfo=cfo,capex=capex,cfi=cfi,debt=debt,int=it,cff=cff,oth=net-cfo-cfi-cff,net=net,open=BS[p]['cash'],close=BS[m]['cash'])
    for k in CF: CF[k].append(round(row[k],2))
# ---- entity CF from NetSuite (local currency) -> keep local and GBP factors
E=json.load(open('/tmp/ma/ns/entcf.json'))
ENT=[{'id':sid,'name':E['ent'][sid][0],'cur':E['ent'][sid][1],'cf':{k:[round(x,2) for x in v] for k,v in E['cf'][sid].items()},'fx':LOC[E['ent'][sid][1]]} for sid in ['21','1','10','11','17','18','19','12']]
out=dict(months=M,biz=BIZ,A=A,B=B,R=R,ch=CHN,bs=BS,bsm=BSM,cf=CF,ent=ENT,avg=[round(x,6) for x in avg],close={m:round(1/CU[m],6) for m in CU})
json.dump(out,open('/tmp/ma/ns2/data2.json','w'),separators=(',',':'))
print('ok',len(json.dumps(out)))
print({k:round(sum(v)/1000) for k,v in CF.items() if k not in('open','close')}, round(CF['open'][0]/1000), round(CF['close'][-1]/1000))
