# builds ledger28.py (24-month horizon) from ledger.py by targeted replacements
s=open('/tmp/w/src/ledger.py').read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a,s.count(a));s=s.replace(a,b)
rep("agg={n:collections.defaultdict(lambda:collections.defaultdict(lambda:[0.0]*12)) for n in SC}",
    "agg={n:collections.defaultdict(lambda:collections.defaultdict(lambda:[0.0]*24)) for n in SC}\nA28={n:collections.defaultdict(lambda:[[0.0]*7 for _ in range(3)]) for n in SC}")
rep("famlost={n:collections.defaultdict(lambda:[0.0]*12) for n in SC}","famlost={n:collections.defaultdict(lambda:[0.0]*24) for n in SC}")
rep("""        for m in range(12):
            d_=dem[m]*HC; av=st_+pu[m]; s_=min(d_,av); famlost[n][fk][m]+=d_-s_; st_=av-s_""",
"""        for m in range(24):
            d_=dem[m%12]*HC; av=st_+(pu[m] if m<12 else 0); s_=min(d_,av); famlost[n][fk][m]+=d_-s_; st_=av-s_""")
rep("""    if n==0 or m>=12 or not famdem[fk][m]: return 1.0
    return 1.0-LK*famlost[n][fk][m]/famdem[fk][m]""","""    if n==0 or m>=24 or not famdem[fk][m%12]: return 1.0
    return 1.0-LK*famlost[n][fk][m]/famdem[fk][m%12]""")
rep("st=o; val=o*avg; rec=[0.0]*12; recv=[0.0]*12; sal=[0.0]*12; lost=[0.0]*12; clo=[0.0]*12; cv_=[0.0]*12","st=o; val=o*avg; rec=[0.0]*24; recv=[0.0]*24; sal=[0.0]*24; lost=[0.0]*24; clo=[0.0]*24; cv_=[0.0]*24")
rep("        newu=[0.0]*12\n","        newu=[0.0]*24\n")
rep("        for m in range(15):","        for m in range(27):")
rep("""                    if m<12: newu[m]=need
                    else: new28[m-12]=need""","""                    if m<24: newu[m]=need
                    else: new28[m-24]=need""")
rep("if m<12: rec[m]=ru;","if m<24: rec[m]=ru;")
rep("""        for m in range(12):
            f=sal[m]/dem[m] if dem[m] else 0
            for c,v in cv.items():
                A['nr'][m]+=v[2][m]*f; A['pc3'][m]+=v[8][m]*f; A['cogs'][m]+=v[3][m]*f
                A['ar_'+c][m]+=v[2][m]*f
            A['dem'][m]+=dem[m];""","""        for m in range(24):
            M=m%12; f=sal[m]/dem[M] if dem[M] else 0
            for c,v in cv.items():
                A['nr'][m]+=v[2][M]*f; A['pc3'][m]+=v[8][M]*f; A['cogs'][m]+=v[3][M]*f
                A['ar_'+c][m]+=v[2][M]*f
                if m>=12 and f:
                    g=lambda j: v[j][M]; ln=[g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]
                    if c=='Amazon': ln[4]*=1+UP; ln[5]*=1+UP
                    tgt=A28[n][b][CHI0.get(c,2)]
                    for i,x in enumerate(ln): tgt[i]+=x*f
            A['dem'][m]+=dem[M];""")
rep("            bm=max(0,m-1); A['cash_po'][bm]+=pv[m]*0.7; A['cash_fd'][m]+=pu[m]*fd_u","            if m<12: bm=max(0,m-1); A['cash_po'][bm]+=pv[m]*0.7; A['cash_fd'][m]+=pu[m]*fd_u")
rep("""                A['cash_dep'][9+k]+=new28[k]*prod_u*0.3
                if k==0: A['cash_bal'][11]+=new28[k]*prod_u*0.7""","""                A['cash_dep'][21+k]+=new28[k]*prod_u*0.3
                if k==0: A['cash_bal'][23]+=new28[k]*prod_u*0.7""")
rep("open31={}\n","open31={}\nCHI0={'Amazon':0,'DTC':1,'Wholesale':2}\n")
rep("""        pre=[0.0]*12""","""        pre=[0.0]*24""")
rep("""        for m in range(12):
            paid+=A['cash_po'][m]""","""        for m in range(24):
            paid+=A['cash_po'][m]""")
rep("""        ar=[0.0]*12
        for m in range(12):""","""        ar=[0.0]*24
        for m in range(24):""")
rep("""        out['sc'][str(n)][b]['open']=""","""        out['sc'][str(n)][b]['p28']=[[round(x) for x in r_] for r_ in A28[n][b]]
        out['sc'][str(n)][b]['open']=""")
rep("json.dump(out,open(OUT,'w'),separators=(',',':'))","""if OUT=='/tmp/w/data/ledger.json': json.dump({'sc':out['sc'],'ar0':out['ar0']},open('/tmp/w/data/ledger28.json','w'),separators=(',',':'))
import copy
o12=copy.deepcopy(out)
for n_,bb in o12['sc'].items():
    for b_,A_ in bb.items():
        for k_ in list(A_):
            if isinstance(A_[k_],list) and len(A_[k_])==24: A_[k_]=A_[k_][:12]
        A_.pop('p28',None)
json.dump(o12,open(OUT,'w'),separators=(',',':'))""")
rep("json.dump(poinfo,open('/tmp/w/data/poinfo.json','w'))","")
# drop debug print loop at end
i=s.index("for n in SC:\n    print('scenario',n)");s=s[:i]
s+="""for n in SC:
    S=out['sc'][str(n)]
    nr27=sum(sum(S[b]['nr'][:12]) for b in S);pc27=sum(sum(S[b]['pc3'][:12]) for b in S)
    p=[sum(S[b]['p28'][c][i] for b in S for c in range(3)) for i in range(7)]
    print(n,'FY27',round(nr27/1e3),round(pc27/1e3),'FY28 NR',round(p[1]/1e3),'PC3',round(sum(p[1:])/1e3),'inv Q4-27',round(sum(S[b]['inv'][11] for b in S)/1e3),'Q4-28',round(sum(S[b]['inv'][23] for b in S)/1e3))
"""
rep("CHI0={'Amazon':0,'DTC':1,'Wholesale':2}\n","CHI0={'Amazon':0,'DTC':1,'Wholesale':2}\nMON={n:collections.defaultdict(lambda:[[[0.0]*7 for _ in range(12)] for _ in range(3)]) for n in SC}\n")
rep("""                if m>=12 and f:""","""                if m<12 and f:
                    g=lambda j: v[j][M]; ln=[g(0),g(2),g(3),g(4),g(5)-g(6),g(6),g(7)]
                    tg=MON[n][b][CHI0.get(c,2)][m]
                    for i,x in enumerate(ln): tg[i]+=x*f
                if m>=12 and f:""")
rep("            if m<12: bm=max(0,m-1); A['cash_po'][bm]+=pv[m]*0.7; A['cash_fd'][m]+=pu[m]*fd_u","            if m<12: bm=max(0,m-1); A['cash_po'][bm]+=pv[m]*0.7; A['cash_fd'][m]+=pu[m]*fd_u; A['cash_fdl'][m]+=pu[m]*fd_u")
s=s.replace("print(n,'FY27'","json.dump({n:{b:[[[round(x) for x in mm] for mm in ch] for ch in v] for b,v in MON[n].items()} for n in SC} if True else 0,open('/tmp/w/data/monthly_ch.json','w')) if n==SC[0] else None\n    print(n,'FY27'",1)
s=s.replace("{k:[round(x) for x in A[k]] for k in ['nr','pc3','cogs','dem','sal','rec','recv','newu','clo','inv','cash_po','cash_dep','cash_bal','cash_fd','pre','ar']}","{k:[round(x) for x in A[k]] for k in ['nr','pc3','cogs','dem','sal','rec','recv','newu','clo','inv','cash_po','cash_dep','cash_bal','cash_fd','cash_fdl','pre','ar']}",1)
open('/tmp/w/src/ledger28.py','w').write(s)
