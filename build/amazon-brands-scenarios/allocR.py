import pickle,collections,json
d=pickle.load(open('data/cons.pkl','rb'))
h=d['Heroes_Budget_2027']; H=h[0]; ix={k:i for i,k in enumerate(H)}
CH={'Seller Central':'Amazon'}
MET=['Gross_Units','net_units','net_revenue','COGS','Commission_and_Terms','Fulfilment_Fees','fba_storage','marketing_spend','pc3','Total Production Cost','Total Freight Costs','Duty Cost']
def n(s): return (s or '').strip().lower()
# heroes cells by level-1 key
cells=collections.defaultdict(lambda: [[0.0]*12 for _ in MET])
for r in h[1:]:
    if r[0] is None: continue
    k=(r[1],n(r[3]),r[7],r[4] or '')
    m=r[0].month-1
    for j,c in enumerate(MET): cells[k][j][m]+= r[ix[c]] or 0
# granular hid units
G=collections.defaultdict(float); info={}
for b in ['BUG','BUZZ','Boba','SMO','Trunki']:
    g=pickle.load(open('data/%s.pkl'%b,'rb'))['4. Granular Output']
    for r in g[3:]:
        if r[0] is None: continue
        u=sum(x or 0 for x in r[12:24])
        if not u: continue
        G[(r[0],n(r[8]),CH.get(r[2],r[2]),r[4] or '',r[7])]+=u
        info.setdefault((r[0],r[7]),(r[5],r[8],r[1]))
def shares(keyfn):
    tot=collections.defaultdict(float); by=collections.defaultdict(lambda:collections.defaultdict(float))
    for k,u in G.items():
        kk=keyfn(k); by[kk][k[4]]+=u
    return by
L=[lambda k:k[:4], lambda k:k[:3], lambda k:k[:2]]
S=[shares(f) for f in L]
hid=collections.defaultdict(lambda: [[0.0]*12 for _ in MET])
RG=lambda r:'E' if r in ('EU','GB','ROE','UK') else 'U'
hidR=collections.defaultdict(lambda: [[0.0]*12 for _ in MET])
un=collections.defaultdict(lambda: [[0.0]*12 for _ in MET]); lvl=collections.Counter()
for k,v in cells.items():
    done=False
    for li,f in enumerate(L):
        kk=k[:4-li]
        if kk in S[li] and sum(S[li][kk].values())>0:
            tot=sum(S[li][kk].values())
            for hd,u in S[li][kk].items():
                w=u/tot; t=hid[(k[0],hd,k[2])]; t2=hidR[(k[0],hd,k[2],RG(k[3]))]
                for j in range(len(MET)):
                    for m in range(12): t[j][m]+=w*v[j][m]; t2[j][m]+=w*v[j][m]
            lvl[li]+=sum(v[2]); done=True; break
    if not done:
        lvl['un']+=sum(v[2])
        t=un[(k[0],k[1],k[2],k[3])]
        for j in range(len(MET)):
            for m in range(12): t[j][m]+=v[j][m]
print({k:round(v) for k,v in lvl.items()})
for k,v in un.items():
    if abs(sum(v[2]))>1 or abs(sum(v[8]))>1: print('UN',k,round(sum(v[0])),round(sum(v[2])),round(sum(v[8])))
pickle.dump((dict(hid),dict(un),info,MET),open('data/alloc2_chk.pkl','wb'));pickle.dump(dict(hidR),open('data/hidR.pkl','wb'))
