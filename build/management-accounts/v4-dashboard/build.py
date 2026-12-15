import pickle,json
from openpyxl.utils import column_index_from_string as ci
D=pickle.load(open('/tmp/pd/v.pkl','rb'))
SH={'CONSO':'CONSO','TTBG':'TTBG','TUT':'TUT','ILT':'ILT','SMO':'SMO','BAG':'BAG','BOB':'BOB','BUG':'BUG','TRU':'TRU','AMZ':'AMZ Wellness','HTL':'GROUP'}
ROWS={'nr':8,'cogs':9,'pc1':10,'comm':12,'ful':13,'fba':14,'pc2':15,'mkt':17,'pc3':18,
'wh':20,'sal':21,'prof':22,'aud':23,'onc':24,'sys':25,'off':26,'ins':27,'npd':28,'te':29,'omk':30,'bank':31,'oth':32,'whic':33,'whr':34,'csal':35,'coh':36,'clea':37,'ebitda':38,
'amz':62,'dtc':63,'b2b':64}
def cols(a,n=12):
    s=ci(a); return [s+i for i in range(n)]
def ser(d,r,c0):
    return [round(float(d[r-1][c-1] or 0),2) for c in cols(c0)]
out={}
for k,s in SH.items():
    d=D[s]; o={}
    for l,r in ROWS.items():
        o[l]={'ly':ser(d,r,'C'),'rf':ser(d,r,'P'),'cim':ser(d,r,'AC')}
    out[k]=o
# intra-group = CONSO - TTBG - BAG - AMZ - HTL
ig={}
for l in ROWS:
    ig[l]={t:[round(out['CONSO'][l][t][i]-sum(out[b][l][t][i] for b in ('TTBG','BAG','AMZ','HTL')),2) for i in range(12)] for t in ('ly','rf','cim')}
out['IGR']=ig
# checks
def fy(b,l,t): return sum(out[b][l][t])/1000
for b in out: print(b, round(fy(b,'nr','ly'),1), round(fy(b,'nr','rf'),1), round(fy(b,'ebitda','ly'),1), round(fy(b,'ebitda','rf'),1), round(fy(b,'ebitda','cim'),1))
# opex consistency
for b in out:
    for t in ('ly','rf'):
        for i in range(12):
            o=out[b]
            e=o['pc3'][t][i]+sum(o[x][t][i] for x in ['wh','sal','prof','aud','onc','sys','off','ins','npd','te','omk','bank','oth','whic','whr','csal','coh','clea'])
            if abs(e-o['ebitda'][t][i])>2: print('EBITDA mismatch',b,t,i,e,o['ebitda'][t][i])
            p1=o['nr'][t][i]+o['cogs'][t][i]
            if abs(p1-o['pc1'][t][i])>2: print('PC1 mismatch',b,t,i,p1,o['pc1'][t][i])
            p3=o['pc1'][t][i]+o['comm'][t][i]+o['ful'][t][i]+o['fba'][t][i]+o['mkt'][t][i]
            if abs(p3-o['pc3'][t][i])>2: print('PC3 mismatch',b,t,i)
json.dump(out,open('/tmp/ma/v4/pl.json','w'))
