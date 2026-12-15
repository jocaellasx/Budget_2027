# Entity view: model trading cash per entity and scenario + Downside lines (ONC, KGP, BOB, 2027, USD k)
import json,collections
src=open('/tmp/w/src/weekly_cf.py').read().split("wb=Workbook()")[0]
OUT={}
for N in ['0','100','50','20']:
    g={'__name__':'x','N':N}
    import sys; sys.argv=['x',N]
    exec(src,g)
    L,res,E,LINES=g['L'],g['res'],g['E'],g['LINES']
    OUT[N]={}
    for e,bs in E.items():
        S=[L['sc'][N][b] for b in bs]
        pc3=sum(sum(s['pc3']) for s in S)
        dinv=sum(s['open'][1]-s['inv'][11] for s in S)
        dar=sum(L['ar0'][b]-L['sc'][N][b]['ar'][11] for b in bs)
        dpre=sum(s['open'][2]-s['pre'][11] for s in S)
        lines={l:sum(res[e][l]) for l in LINES}
        cash=sum(lines.values())
        OUT[N][e]={'pc3':pc3,'dinv':dinv,'dar':dar,'dpre':dpre,'val':cash-pc3-dinv-dar-dpre,'cash':cash,
                   'rec':sum(lines[l] for l in LINES[:4]),'mkt':sum(lines[l] for l in LINES[4:8]),'po':sum(lines[l] for l in LINES[8:])}
dn=json.load(open('/tmp/w/data/downside.json'))['down']
DN={}
for e,ls in dn.items():
    c=collections.Counter()
    for l in ls:
        k=l['g']
        if k=='pos' and 'FXPC' in l['label']: k='fxpc'
        c[k]+=l['y27']*1000
    DN[e]=dict(c)
json.dump({'m':OUT,'dn':DN,'asof':'Heroes Cash Flow, week of 14-Dec-26, Downside (Nexxus off), 2027'},open('/tmp/w/data/ent.json','w'))
for e in DN: print(e,{k:round(v/1e3) for k,v in DN[e].items()},{k:round(v/1e3) for k,v in OUT['20'][e].items()})
