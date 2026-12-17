# Region split of the Inventory tab (Joanna 16-dic): by physical location; EU & UK = UK & EU locations; US & Other = US & Canada + China + Other
import json
I=json.load(open('/tmp/w/data/inv.json'));L=json.load(open('/tmp/w/data/ledger.json'))
RM={'US & Canada':'U','UK & EU':'E','China':'U','Other':'U'}
GI={g:i for i,g in enumerate(I['gr'])};RI={g:i for i,g in enumerate(I['rgn'])}
loc={}
for s,ln,g,rg,it,q,v in I['locs']:
    r=RM[rg];o=loc.setdefault(it,{}).setdefault(r,{'q':0,'v':0,'g':[0]*len(GI),'rg':[0]*len(RI)})
    o['q']+=q;o['v']+=v;o['g'][GI[g]]+=v;o['rg'][RI[rg]]+=v
segv={}
for x in I['items']:
    R={}
    for r in 'EU':
        o=loc.get(x['id'],{}).get(r)
        sh=x['v'] and (o['v']/x['v'] if o else 0) or 0
        if not o or (abs(o['v'])<1 and abs(o['q'])<1): continue
        q=x['q']*sh;v=x['v']*sh;uc=x['v']/x['q'] if x['q'] else 0
        k=x['id']+'|'+r;dem=sum(L['sku'][k]['d']) if k in L['sku'] and 'd' in L['sku'][k] else 0
        cv=x['cv']*sh  # risk at SKU level (total FY27 demand), allocated pro rata to stock by region
        R[r]={'q':round(q),'v':round(v),'a':[round(a*sh) for a in x['a']],'g':[round(g) for g in o['g']],'rg':[round(g) for g in o['rg']],'d':round(x['d']*sh),'cv':round(cv)}
        sv=segv.setdefault(x['s'],{'E':0,'U':0});sv[r]+=v
    x['R']=R
bsR={'E':{},'U':{}}
for s,b in I['bs'].items():
    sv=segv.get(s);tot=sum(sv.values()) if sv else 0
    for r in 'EU':
        sh=sv[r]/tot if tot else 0.5
        bsR[r][s]={k:round(v*sh) for k,v in b.items()}
I['bsR']=bsR
json.dump(I,open('/tmp/w/data/inv.json','w'),separators=(',',':'))
for r in 'EU':
    print(r,{s:round(v[r]/1e3) for s,v in segv.items()},{s:round(b['ext']/1e3) for s,b in bsR[r].items()})
# Variation (product family) per item (Joanna 17-dic): budget field "Variation"; else by SKU prefix (first two code parts) of a budget SKU; else "Not in FY27 budget"
A=json.load(open('/tmp/w/data/amz.json'));V={s['id']:s['v'] for s in A['skus'] if '|' not in s['id'] and s.get('v')}
import collections
PF=collections.defaultdict(collections.Counter)
for k,v in V.items(): PF['-'.join(k.split('-')[:2])][v]+=1
I=json.load(open('/tmp/w/data/inv.json'))
nm=0
for x in I['items']:
    v=V.get(x['id'])
    if not v:
        c=PF.get('-'.join(x['id'].split('-')[:2]))
        v=c.most_common(1)[0][0] if c else 'Not in FY27 budget'
        if not c: nm+=x['v']
    x['vr']=v
json.dump(I,open('/tmp/w/data/inv.json','w'),separators=(',',':'))
print('no variation',round(nm))
