# Entity view: model trading cash per entity and scenario + Downside lines (ONC, KGP, BOB, 2027, USD k)
import json,collections
src=open('/tmp/w/src/weekly_cf.py').read().split("wb=Workbook()")[0]
OUT={}
E0="E={'ONC':['BUG','TRU'],'KGP':['BUZ'],'BOB':['BOB']}"
assert src.count(E0)==1
for RG in ['','E','U']:
  sfx='|'+RG if RG else ''
  srcR=src.replace(E0,"E={'ONC':['BUG%s','TRU%s'],'KGP':['BUZ%s'],'BOB':['BOB%s']}"%((sfx,)*4))
  for N in ['0','100','50','20']:
    g={'__name__':'x','N':N}
    import sys; sys.argv=['x',N]
    exec(srcR,g)
    L,res,E,LINES=g['L'],g['res'],g['E'],g['LINES']
    OUT.setdefault(RG,{})[N]={}
    for e,bs in E.items():
        S=[L['sc'][N][b] for b in bs]
        pc3=sum(sum(s['pc3']) for s in S)
        dinv=sum(s['open'][1]-s['inv'][11] for s in S)
        dar=sum(L['ar0'][b]-L['sc'][N][b]['ar'][11] for b in bs)
        dpre=sum(s['open'][2]-s['pre'][11] for s in S)
        lines={l:sum(res[e][l]) for l in LINES}
        cash=sum(lines.values())
        # monthly: P&L 7-vectors (scaled to ledger NR like the weekly file), balances, cash lines by month (week -> month of W/C+3 days; first week to Jan)
        Mch=g['M'];PM=[[0.0]*7 for _ in range(12)]
        for b in bs:
            ch0=Mch[N][b];Sb=L['sc'][N][b];fb=sum(Sb['nr'])/(sum(ch0[c][m][1] for c in range(len(ch0)) for m in range(12)) or 1)
            for c in range(len(ch0)):
                for m in range(12):
                    for i in range(7): PM[m][i]+=ch0[c][m][i]*fb
        import datetime
        wm=[max(0,min(11,((w+datetime.timedelta(days=3)).month-1) if (w+datetime.timedelta(days=3)).year==2027 else (0 if (w+datetime.timedelta(days=3)).year<2027 else 11))) for w in g['weeks']]
        cm={k:[0.0]*12 for k in ('rec','mkt','po')}
        for k,ls in (('rec',LINES[:4]),('mkt',LINES[4:8]),('po',LINES[8:])):
            for l in ls:
                for i,v in enumerate(res[e][l]): cm[k][wm[i]]+=v
        inv=[sum(s['inv'][m] for s in S) for m in range(12)];ar=[sum(L['sc'][N][b]['ar'][m] for b in bs) for m in range(12)];pre=[sum(s['pre'][m] for s in S) for m in range(12)]
        o_inv=sum(s['open'][1] for s in S);o_ar=sum(L['ar0'][b] for b in bs);o_pre=sum(s['open'][2] for s in S)
        MO={'p':[[round(x) for x in r] for r in PM],'pc3':[round(sum(s['pc3'][m] for s in S)) for m in range(12)],
            'dinv':[round((o_inv if m==0 else inv[m-1])-inv[m]) for m in range(12)],'dar':[round((o_ar if m==0 else ar[m-1])-ar[m]) for m in range(12)],
            'dpre':[round((o_pre if m==0 else pre[m-1])-pre[m]) for m in range(12)],**{k:[round(x) for x in v] for k,v in cm.items()}}
        OUT[RG][N][e]={'pc3':pc3,'dinv':dinv,'dar':dar,'dpre':dpre,'val':cash-pc3-dinv-dar-dpre,'cash':cash,
                   'rec':sum(lines[l] for l in LINES[:4]),'mkt':sum(lines[l] for l in LINES[4:8]),'po':sum(lines[l] for l in LINES[8:]),'mo':MO}
dn=json.load(open('/tmp/w/data/downside.json'))['down']
DN={}
for e,ls in dn.items():
    c=collections.Counter()
    for l in ls:
        k=l['g']
        if k=='pos' and 'FXPC' in l['label']: k='fxpc'
        c[k]+=l['y27']*1000
    DN[e]=dict(c)
    WK=json.load(open('/tmp/w/data/downside.json'))['WK']
    import datetime as _d
    mon=[(lambda t:(t.year,t.month))(_d.date.fromisoformat(w)+_d.timedelta(days=3)) for w in WK]
    DM={}
    for l in ls:
        k=l['g']
        if k=='pos' and 'FXPC' in l['label']: k='fxpc'
        arr=DM.setdefault(k,[0.0]*12)
        for i,v in enumerate(l.get('v',[])):
            y,mm=mon[i]
            if WK[i]>='2027-01-01' and WK[i]<'2028-01-01': arr[min(11,mm-1) if y==2027 else 11]+=v*1000
    DN[e]['mo']={k:[round(x) for x in v] for k,v in DM.items()}
# Tutti Bambini sold through ONC (Amazon EU) and BOB (Amazon US + wholesale US), FY27 budget by legal entity (master v2 D_Ventas, USD)
import pickle
TH,TR=pickle.load(open('/tmp/w/data/tut_rows.pkl','rb'));tx={h:i for i,h in enumerate(TH)}
EMAP={'ONCO GROUP LIMITED':'ONC','BOBA INC':'BOB'};TUT={}
for r in TR:
    e=EMAP.get(r[8])
    if not e: continue
    rg='E' if r[10] in ('EU','GB','ROE') else 'U'
    m=int(r[0])-1
    v=[0,r[tx['Net revenue USD']] or 0,r[tx['Cost of goods USD']] or 0,r[tx['Channel commissions USD']] or 0,r[tx['Fulfilment and delivery USD']] or 0,0,r[tx['Marketing USD']] or 0]
    for R_ in ('',rg):
        a_=TUT.setdefault(R_,{}).setdefault(e,[[0.0]*7 for _ in range(12)])
        for i in range(7): a_[m][i]+=v[i]
TUT={R_:{e:[[round(x) for x in mm] for mm in v] for e,v in d.items()} for R_,d in TUT.items()}
EBD=json.load(open('/tmp/w/data/downside_eb.json'))['ebE'];cols=EBD['cols'];EB={}
for r in EBD['rows']:
    if r['k'] in ('eb0','sv','cv','ebc'):
        for e,c in (('ONC','Onco Group'),('KGP','KG Physio'),('BOB','Boba')): EB.setdefault(e,{})[r['k']]=round(r['v'][cols.index(c)]*1000)
# Bridge model (Top 20, all regions) -> Downside trading cash, USD
ARD={'ONC':907e3,'KGP':776.6e3,'BOB':627.2e3}  # Downside: receivables 2026 collected in 2027 (its file)
HO=json.load(open('/tmp/w/data/her_up22.json'));HN=json.load(open('/tmp/w/data/her_new.json'))  # weekly file loaded in the Downside (up22) / current file
RECL=['Amazon receipts (net of Amazon fees)','DTC receipts','B2B receipts','Opening receivables collected'];MKTL=['Amazon PPC','DTC marketing','B2B marketing'];FUL='DTC & B2B fulfilment and commissions'
def ysum(H,e,ls,lo='2027-01-04',hi='2028-01-03'): return 1e3*sum(v for l in ls for w,v in H[e].get(l,{}).items() if lo<=w<hi)
BR={}
for e in ['ONC','KGP','BOB']:
    m=OUT['']['20'][e];d=DN[e];AL=list(HN[e])
    tp=sum(sum(x[1:]) for x in TUT[''].get(e,[[0]*7])) if e in TUT[''] else 0
    POL=[l for l in AL if l not in RECL+MKTL+[FUL]]
    b={'model':m['cash']+tp,'wk53':-ysum(HN,e,AL,'2026-12-28','2027-01-04'),'old':ysum(HO,e,AL)-ysum(HN,e,AL),'ful':-ysum(HO,e,[FUL]),
       'tut':d['cobros']-ysum(HO,e,RECL)-tp,'mkt':d['mkt']-ysum(HO,e,MKTL),'po':d['pos']-ysum(HO,e,POL)}
    b['dn']=d['cobros']+d['mkt']+d['pos'];b['oth']=b['dn']-sum(b[k] for k in ('model','wk53','old','ful','tut','mkt','po'))
    BR[e]={k:round(v) for k,v in b.items()}
print('BR',{e:{k:round(v/1e3) for k,v in x.items()} for e,x in BR.items()})
json.dump({'m':OUT,'dn':DN,'tut':TUT,'eb':EB,'br':BR,'asof':'Heroes Cash Flow, week of 14-Dec-26, Downside (Nexxus off), 2027'},open('/tmp/w/data/ent.json','w'))
for e in DN: print(e,{k:round(v/1e3) for k,v in DN[e].items() if k!='mo'},{k:round(v/1e3) for k,v in OUT[''][  '20'][e].items() if k!='mo'})
