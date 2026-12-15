import json,pickle
P=json.load(open('pl.json'));C=json.load(open('cf.json'))
D=pickle.load(open('/tmp/pd/v.pkl','rb'))
d=D['FY2026 Trading Summary VF']
T={}
for r in range(37,45):
    lab=d[r-1][1]; T[lab]=(d[r-1][2],d[r-1][7])
print(T)
tm={'TUT':'Tariffs TB','SMO':'Tariffs SMO','ILT':'Tariffs ILT','BOB':'Tariffs BOB','BUG':'Tariffs BUG','TRU':'Tariffs TRU','AMZ':'Tariffs AMZ Wellness'}
tar={k:[round(T[v][0]*1000),round(T[v][1]*1000)] for k,v in tm.items()}
tar['TTBG']=[sum(tar[k][i] for k in ('TUT','SMO','ILT')) for i in (0,1)]
tar['BAG']=[sum(tar[k][i] for k in ('BOB','BUG','TRU')) for i in (0,1)]
tar['HTL']=[0,0];tar['IGR']=[0,0]
tar['CONSO']=[round(T['Tariffs'][0]*1000),round(T['Tariffs'][1]*1000)]
print(tar)
L=['nr','cogs','pc1','comm','ful','fba','pc2','mkt','pc3','wh','sal','prof','aud','onc','sys','off','ins','npd','te','omk','bank','oth','ebitda','amz','dtc','b2b']
pl={b:{l:{t:[round(x) for x in P[b][l][t]] for t in ('ly','rf','cim')} for l in L} for b in P}
cf={k:[round(x) for x in v] for k,v in C['cf'].items()}
ent=[{'name':e['name'],'cur':e['cur'],'cf':{k:[round(x) for x in v] for k,v in e['cf'].items()}} for e in C['ent']]
json.dump({'pl':pl,'tar':tar,'cf':cf,'ent':ent},open('data4.json','w'),separators=(',',':'))
import os;print(os.path.getsize('data4.json'))
