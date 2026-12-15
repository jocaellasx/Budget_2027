import pickle,collections
d=pickle.load(open('data/cons.pkl','rb'))
h=d['Heroes_Budget_2027']; H=h[0]; ix={k:i for i,k in enumerate(H)}
CH={'Seller Central':'Amazon'}
hu=collections.Counter()
for r in h[1:]:
    if r[0] is None: continue
    hu[(r[1],r[3],r[4],r[5],r[7])]+=r[ix['Gross_Units']] or 0
gu=collections.Counter(); hidn=collections.Counter()
for b in ['BUG','BUZZ','Boba','SMO','Trunki']:
    g=pickle.load(open('data/%s.pkl'%b,'rb'))['4. Granular Output']
    for r in g[3:]:
        if r[0] is None: continue
        u=sum(x or 0 for x in r[12:24])
        if not u: continue
        gu[(r[0],r[8],r[4],r[3],CH.get(r[2],r[2]))]+=u
keys=set(hu)|set(gu)
bad=0
for k in sorted(keys,key=str):
    a,b=hu.get(k,0),gu.get(k,0)
    if abs(a-b)>max(5,0.02*max(a,b)): bad+=1; print(k,round(a),round(b))
print('bad',bad,'of',len(keys))
