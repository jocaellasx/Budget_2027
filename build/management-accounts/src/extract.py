import pickle,json,datetime
d=pickle.load(open('/tmp/ma/wb.pkl','rb'))
BIZ=['TUT','SMO','BOB','BUG','TRU','BUZ','ILT','Tail','HoldCo']
# actual rows in segment sheets
AR={'gross':6,'ret':7,'gift':8,'promo':9,'nr':10,'cogs':12,'pc1':13,'comm':16,'ful':18,'sto':20,'pc2':22,'mkt':25,'pc3':27,
'wh':30,'onc':31,'per':32,'con':33,'aud':34,'sys':35,'erp':36,'off':37,'ins':38,'npd':39,'te':40,'gmk':41,'bank':42,'misc':43,'opex':44,
'ebitda':47,'exc':50,'int':51,'oac':52,'ic':53,'nop':54}
BR={'nr':5,'cogs':7,'pc1':8,'comm':11,'ful':13,'sto':15,'pc2':19,'mkt':22,'pc3':26,'wh':29,'onc':30,'per':31,'con':32,'aud':33,'sys':34,'erp':35,
'off':36,'ins':37,'npd':38,'te':39,'gmk':40,'bank':41,'misc':42,'opex':43,'ebitda':46,'exc':49,'int':50,'tax':51,'mgf':52,'da':53,'ni':54}
def num(x):
    return float(x) if isinstance(x,(int,float)) else 0.0
M0=36  # col offset: D=index3 is 2021-01; 2024-01 is index 3+36
A={}
names={}
for b in BIZ:
    rows=d[b]; names[b]=rows[1][2]
    A[b]={k:[num(rows[r-1][3+36+i]) for i in range(34)] for k,r in AR.items()}  # 2024-01..2026-10
def bud(s,first):
    rows=d[s]; out={}
    for k,r in BR.items():
        row=rows[r-1]
        if first=='B': out[k]=[num(row[3+i]) for i in range(12)]
        else: out[k]=[None]*4+[num(row[3+i]) for i in range(8)]
    return out
B={b:bud(f'{b} Budget','B') for b in BIZ if f'{b} Budget' in d}
R={b:bud(f'{b} Reforecast','R') for b in BIZ if f'{b} Reforecast' in d}
B['Group']=bud('Group Budget','B'); R['Group']=bud('Group Reforecast','R')
# group actual = sum
A['Group']={k:[sum(A[b][k][i] for b in BIZ) for i in range(34)] for k in AR}
json.dump({'A':A,'B':B,'R':R,'names':names},open('/tmp/ma/build/pl.json','w'))
# validation vs MtM Compare (Group) col D (actual Oct), F budget, J RF, N PY, R YTD
mt=d['MtM Compare']
lab={r[1]:r for r in mt if len(r)>1 and isinstance(r[1],str)}
m=lambda k,i: A['Group'][k][i]
oct=33; py=21
chk=[('Net Revenue','nr'),('Fully-landed COGS','cogs'),('Profit Contribution 3','pc3'),('Personnel costs','per'),('Total OpEx','opex'),('Adjusted EBITDA','ebitda'),('Exceptional Cost','exc'),('Interest Cost','int'),('Other Accounting Cost','oac'),('Net Income',None)]
for L,k in chk:
    r=lab[L]
    if k: a=m(k,oct); p=m(k,py); y=sum(A['Group'][k][24:34])
    else: a=m('ebitda',oct)+m('exc',oct)+m('int',oct)+m('oac',oct); p=sum(m(x,py) for x in ['ebitda','exc','int','oac']); y=sum(sum(A['Group'][x][24:34]) for x in ['ebitda','exc','int','oac'])
    bk={'nr':'nr','cogs':'cogs','pc3':'pc3','per':'per','opex':'opex','ebitda':'ebitda','exc':'exc','int':'int','oac':None,None:'ni'}[k]
    bv=B['Group'][bk][9] if bk else 0
    rv=R['Group'][bk][9] if bk else 0
    print(f'{L:24} A {a-r[3]:10.1f} B {bv-num(r[5]):10.1f} RF {rv-num(r[9]):10.1f} PY {p-num(r[13]):10.1f} YTD {y-num(r[17]):10.1f} YTDB {(sum(B["Group"][bk][:10]) if bk else 0)-num(r[19]):10.1f}')
print(names)
