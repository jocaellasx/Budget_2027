# Inventory obsolescence tab data (Joanna 16-dec): physical stock at 30-Nov-26 by business segment, aging, location, in transit, deposits
import json,pickle,collections,openpyxl
R=json.load(open('/tmp/w/inv/raw.json'));M=json.load(open('/tmp/w/inv/itemmap.json'))
FX=1.342630597;SEG=['BOB','BUG','TRU','BUZ']
PFX={'BOB':'BOB','BEC':'BOB','SLP':'BOB','CDB':'BOB','YME':'BOB','BOP':'BOB','ONC':'BUG','BBU':'BUG','NIM':'BUG','BUM':'BUG','CHE':'BUG','TRU':'TRU','TRP':'TRU','CDS':'Tail','FNI':'Tail','TUT':'TUT','SMO':'SMO','ILT':'ILT'}
for p in 'EAP THF OLJ GDN JNW KGP DRK AMP PRC CLY IPP SPL LVW RES'.split(): PFX[p]='BUZ'
seg=lambda i:M['seg'].get(i) or PFX.get(i[:3],'Other')
# 16-dec v2: quantities and values at 30-Nov-26 straight from Joanna's NetSuite "MT - Stock Ledger" (1-Sep-25 to 30-Nov-26), same cost basis as her Stock Position
h_,MT=pickle.load(open('/tmp/mtsl.pkl','rb'))
Q=collections.defaultdict(dict);VAL=collections.defaultdict(dict)
for r in MT:
    if not r[18]: continue
    l=r[0].split(':')[-1];i=r[1]
    Q[i][l]=Q[i].get(l,0)+r[18];VAL[i][l]=VAL[i].get(l,0)+(r[20] or 0)
    if r[1] not in M['seg'] and r[3]: M['seg'][i]=str(r[3]).split(':')[0].strip()
    M['desc'].setdefault(i,r[2] or '')
cost={i:(sum(VAL[i].values())/sum(Q[i].values()) if sum(Q[i].values()) else 0) for i in Q}
CAL={s:1.0 for s in SEG}
rc={r['itemid']:r for r in R['rcp']}
L=json.load(open('/tmp/w/data/ledger.json'));A=json.load(open('/tmp/w/data/amz.json'))
rank={x['id']:x['r'] for x in A['skus'] if '|' not in x['b']}
def grp(l):
    if l.startswith('Amazon FBA'): return 'Amazon FBA'
    if 'Blocked' in l: return 'Blocked stock'
    if l.endswith('CN') or 'factory' in l.lower() or 'Hing Tai' in l or 'Unico' in l: return 'Factory, China'
    if 'Distributor' in l or 'Yunige' in l: return 'Distributor stock'
    return '3PL and prep'
def reg(l):
    t=l.replace(' ','').split('-')[-1]
    if t in ('US','CA'): return 'US & Canada'
    if t in ('GB','DE','EU'): return 'UK & EU'
    if t=='CN': return 'China'
    return 'Other'
GR=['Amazon FBA','3PL and prep','Distributor stock','Blocked stock','Factory, China'];RG=['US & Canada','UK & EU','China','Other']
items=[];locs=[]
for i,d in Q.items():
    s=seg(i)
    if s not in SEG: continue
    qt=sum(d.values());v=sum(VAL[i].values());uc=v/qt if qt else 0
    if v<1: continue
    r=rc.get(i,{});left=qt;age=[]
    for k in ['r3','r6','r12','r24']:
        a=min(left,max(0,r.get(k) or 0));age.append(a);left-=a
    age.append(left);age=[a*uc for a in age]  # FIFO units at item average
    g=[0]*5;rg=[0]*4
    for l,x in d.items():
        vx=VAL[i][l];g[GR.index(grp(l))]+=vx;rg[RG.index(reg(l))]+=vx;locs.append([s,l,grp(l),reg(l),i,round(x),round(vx)])
    dem=sum(L['sku'][i]['d']) if i in L['sku'] and 'd' in L['sku'][i] else 0
    cov=min(qt,dem)*uc if dem>0 else 0
    items.append({'id':i,'s':s,'n':M['desc'].get(i,''),'q':round(qt),'v':round(v),'a':[round(x) for x in age],'g':[round(x) for x in g],'rg':[round(x) for x in rg],
                  'd':round(dem),'cv':round(cov),'r':rank.get(i,0),'lr':r.get('lastr') or ''})
tot=collections.defaultdict(float)
for x in items: tot[x['s']]+=x['v']
print({k:round(v) for k,v in tot.items()},round(sum(tot.values())))
# balance sheet 30-Nov (GBP for ONC/KGP, USD for BOB)
BS={'ONC':{'dep':72672,'tr':176448,'pa':187717,'ext':339273,'fx':FX},'KGP':{'dep':51446,'tr':83771,'pa':-8923,'ext':251319,'fx':FX},'BOB':{'dep':170138,'tr':116537,'pa':-205719,'ext':76207,'fx':1}}
PROV={'BOB':292021.47,'KGP':546314.22,'ONC':285267.47}
# ONC split weights from Oct Stock Position RAW_POs (ONCO, arrivals Nov-Dec)
wb=openpyxl.load_workbook('/mnt/user-data/uploads/6d43bfbc-Stock_Position_october.xlsx',read_only=True,data_only=True)
wt=collections.defaultdict(float);wd=collections.defaultdict(float)
for r in list(wb['RAW_POs'].iter_rows(values_only=True))[1:]:
    if not str(r[4]).startswith('ONCO') or r[0] not in('2026-11','2026-12'): continue
    sg=r[1] if r[1] in SEG else 'Other'
    if r[6]=='In Transit': wt[sg]+=r[12] or 0
    elif r[6] in('Awaiting Shipment',None): wd[sg]+=r[12] or 0
ns=lambda w:{k:v/sum(w.values()) for k,v in w.items()}
wt,wd=ns(wt),ns(wd);print('ONC transit w',wt,'dep w',wd)
# ONC stock weights (items in ONC locations, all segments)
ws=collections.defaultdict(float)
for i,d in Q.items():
    for l,x in d.items():
        if '- ONC -' in l or l.endswith('- ONC'): ws[seg(i) if seg(i) in SEG else 'Other']+=VAL[i][l]
ws=ns(ws);print('ONC stock w',ws)
O={s:{'ext':0,'dep':0,'tr':0,'pa':0,'prov':0} for s in SEG+['Other']}
for e,ent in BS.items():
    for k in ['ext','dep','tr','pa']:
        val=ent[k]*ent['fx']
        if e=='KGP': O['BUZ'][k]+=val
        elif e=='BOB': O['BOB'][k]+=val
        else:
            w={'ext':wt,'dep':wd}.get(k,ws)
            for s,x in w.items(): O[s][k]+=val*x
O['BOB']['prov']-=PROV['BOB'];O['BUZ']['prov']-=PROV['KGP']
for s,x in ws.items(): O[s]['prov']-=PROV['ONC']*x
O={s:{k:round(v) for k,v in d.items()} for s,d in O.items()}
print(O)
out={'asof':'30-Nov-26','seg':SEG,'gr':GR,'rgn':RG,'items':sorted(items,key=lambda x:-x['v']),'bs':O,'cal':CAL,'locs':locs}
json.dump(out,open('/tmp/w/data/inv.json','w'),separators=(',',':'))
