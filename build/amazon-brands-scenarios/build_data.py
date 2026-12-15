import pickle,collections,json
hid,un,info,MET=pickle.load(open('data/alloc.pkl','rb'))
FX=1.342630597
B=[('BOB','Boba','Boba','BAG'),('BUG','Baby Uma Group','Baby Uma','BAG'),('TRU','Trunki','Trunki','BAG'),('BUZ','Buzz','Buzz','AMZ'),('SMO','Snuggle Me Organic','Snuggle Me','SMO')]
SEG={b[1]:b[0] for b in B}
CHN={'Amazon':0,'DTC':1,'Wholesale':2}
# MET idx: 0 gu,1 nu,2 nr,3 cogs,4 comm,5 fulfil(incl fba),6 fba,7 mkt,8 pc3
def lines(v,m=None):
    g=lambda j: (v[j][m] if m is not None else sum(v[j]))
    return [g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]  # u,nr,cogs,comm,ful,fba,mkt
sk=collections.defaultdict(lambda:{'ch':[[0]*7 for _ in range(3)],'m':[[0,0] for _ in range(12)]})
for (seg,h,ch),v in hid.items():
    s=sk[(seg,h)]; c=CHN[ch]
    l=lines(v)
    s['ch'][c]=[a+b for a,b in zip(s['ch'][c],l)]
    for m in range(12): s['m'][m][0]+=v[2][m]; s['m'][m][1]+=v[8][m]
# check pc3 consistency
for (seg,h,ch),v in hid.items():
    l=lines(v); p=sum(l[1:]); assert abs(p-sum(v[8]))<1,(seg,h,ch,p,sum(v[8]))
skus=[]
for seg in SEG:
    items=[(k,v) for k,v in sk.items() if k[0]==seg]
    items.sort(key=lambda kv:-sum(c[1] for c in kv[1]['ch']))
    for r,(k,v) in enumerate(items,1):
        desc,var,brand=info[k]
        skus.append({'b':SEG[seg],'id':k[1],'d':desc,'v':var,'r':r,
          'ch':[[round(x) for x in c] for c in v['ch']],'m':[[round(a),round(b)] for a,b in v['m']]})
# not by SKU: heroes unallocated + SMO Output adjustments
nb={b[0]:{'ch':[[0]*7 for _ in range(3)],'m':[[0,0] for _ in range(12)],'items':[]} for b in B}
for (seg,var,ch,reg),v in un.items():
    o=nb[SEG[seg]]; c=CHN.get(ch,2); l=lines(v)
    o['ch'][c]=[a+b for a,b in zip(o['ch'][c],l)]
    for m in range(12): o['m'][m][0]+=v[2][m]; o['m'][m][1]+=v[8][m]
    o['items'].append([var+' ('+ch+', '+reg+')',[round(x) for x in l]])
d=pickle.load(open('data/cons.pkl','rb'))
so=d['SMO Output']
row={r[3]:r for r in so if r and r[3]}
def orow(name): return [row[name][30+m] or 0 for m in range(12)]
tot={k:[0]*12 for k in ['nr','cogs','comm','ful','fba','mkt']}
for (seg,h,ch),v in list(hid.items())+[((k[0],None,k[2]),v) for k,v in un.items()]:
    if seg!='Snuggle Me Organic': continue
    for m in range(12):
        tot['nr'][m]+=v[2][m];tot['cogs'][m]+=v[3][m];tot['comm'][m]+=v[4][m];tot['ful'][m]+=v[5][m]-v[6][m];tot['fba'][m]+=v[6][m];tot['mkt'][m]+=v[7][m]
adj={'nr':orow('Net Revenue'),'cogs':orow('Inventory Cost'),'comm':orow('Commission'),'ful':orow('Fulfillment'),'fba':orow('FBA Storage & Other'),'mkt':orow('Marketing Cost')}
diff={k:[adj[k][m]-tot[k][m] for m in range(12)] for k in adj}
print({k:round(sum(v)) for k,v in diff.items()})
o=nb['SMO']
for k,j in [('nr',1),('cogs',2),('comm',3),('ful',4),('fba',5),('mkt',6)]:
    # put commission/marketing adjustments on B2B line? keep separate as channel index 3 -> use 'adj'
    pass
o['adj']=[round(sum(diff[k])) for k in ['nr','cogs','comm','ful','fba','mkt']]
for m in range(12):
    o['m'][m][0]+=diff['nr'][m]; o['m'][m][1]+=sum(diff[k][m] for k in diff)
o['items'].append(['Budget-level adjustments in SMO Output (commission, marketing)',[0]+o['adj']])
for b in nb.values():
    b['ch']=[[round(x) for x in c] for c in b['ch']]; b['m']=[[round(a),round(c)] for a,c in b['m']]
    b.setdefault('adj',[0]*6)
# FY26
f26={}
for cur in ['usd','gbp']:
    dd=pickle.load(open('data/%s.pkl'%cur,'rb')); f26[cur]={}
    for b in B:
        s=dd[b[0]]
        g=lambda r:[float(s[r-1][15+m] or 0) for m in range(12)]
        L=[g(8),g(9),g(12),g(13),g(14),g(17)]
        pc3=g(18)
        for m in range(12): assert abs(sum(x[m] for x in L)-pc3[m])<2,(cur,b,m)
        f26[cur][b[0]]={'m':[[round(x[m]) for x in L] for m in range(12)],'ch':[round(sum(g(62))),round(sum(g(63))),round(sum(g(64)))]}
D={'fx':FX,'brands':[list(b) for b in B],'skus':skus,'nb':nb,'f26':f26}
json.dump(D,open('data/amz.json','w'),separators=(',',':'))
# summaries
for b in B:
    S=[s for s in skus if s['b']==b[0]]
    def tt(n):
        ss=[s for s in S if s['r']<=n]
        nr=sum(c[1] for s in ss for c in s['ch']); pc=sum(sum(c[1:]) for s in ss for c in s['ch']); return round(nr/1e3),round(pc/1e3),len(ss)
    full_nr=tt(9999)[0]+sum(c[1] for c in nb[b[0]]['ch'])/1e3+nb[b[0]]['adj'][0]/1e3
    full_pc=tt(9999)[1]+sum(sum(c[1:]) for c in nb[b[0]]['ch'])/1e3+sum(nb[b[0]]['adj'])/1e3
    print(b[0],'full',round(full_nr),round(full_pc),'allSKU',tt(9999),'t100',tt(100),'t50',tt(50),'t20',tt(20))
import os;print(os.path.getsize('data/amz.json'))
