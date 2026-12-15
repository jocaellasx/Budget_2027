import pickle,collections
d=pickle.load(open('data/cons.pkl','rb'))
h=d['Heroes_Budget_2027']; H=h[0]; ix={k:i for i,k in enumerate(H)}
agg=collections.defaultdict(lambda:[0]*5)
srcs=collections.Counter()
for r in h[1:]:
    if r[0] is None: continue
    k=(r[1],)
    a=agg[k]
    for j,c in enumerate(['Gross_Units','net_revenue','pc1','pc2','pc3']):
        a[j]+= r[ix[c]] or 0
    srcs[(r[1],r[8],r[7])]+=1
for k,v in agg.items(): print(k,[round(x) for x in v])
for k,v in sorted(srcs.items(),key=str): print(k,v)
