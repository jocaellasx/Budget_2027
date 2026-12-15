import json,pickle
D=json.load(open('data4.json'))
V=pickle.load(open('/tmp/pd/v.pkl','rb'))
from openpyxl.utils import column_index_from_string as ci
y=V['YTD Trading Summary']
g=lambda r,c:y[r-1][ci(c)-1]
key={'TB':'TUT','ILT':'ILT','SMO':'SMO','BOB':'BOB','BUG':'BUG','TRU':'TRU','BUZ (AMZ Wellness)':'AMZ','TTBG Total':'TTBG','BAG Total':'BAG','HTL Total':'HTL','TOTAL GROUP':'CONSO','Intra-group warehouse recharge':'IGR'}
def clean(s):
    if not s:return ''
    s=str(s).strip()
    for a,b in [('−','-'),('–','-'),('—','-'),("'-","-"),('’',"'"),('  ',' ')]: s=s.replace(a,b)
    return s
com={'nr':{},'ebitda':{}}
for r in range(9,20):
    k=key.get(g(r,'R'));c=clean(g(r,'AA'))
    if k and c: com['nr'][k]=c
for r in range(26,38):
    k=key.get(g(r,'R'));c=clean(g(r,'AA'))
    if k and c: com['ebitda'][k]=c
# tariffs: YTD (ly,cim,act) rows 39-46 cols C,D,E ; Oct cols S,T,U
tk={39:'CONSO',40:'TUT',41:'SMO',42:'ILT',43:'BOB',44:'BUG',45:'TRU',46:'AMZ'}
tar=D['tar']; tm={}
for r,k in tk.items():
    tm[k]={'Y':[round((g(r,c) or 0)*1000) for c in 'CDE'],'M':[round((g(r,c) or 0)*1000) for c in 'STU']}
for agg,parts in [('TTBG',['TUT','SMO','ILT']),('BAG',['BOB','BUG','TRU'])]:
    tm[agg]={p:[sum(tm[x][p][i] for x in parts) for i in range(3)] for p in 'YM'}
D['tarp']=tm
D['com']=com
B=json.load(open('/tmp/bud/bud.json'))
bm={'TTBG':'TTBG Brands','TUT':'Tutti Bambini','ILT':'iL Tutto','SMO':'Snuggle Me Organic'}
lm={'nr':'Net revenue','cogs':'Cost of goods','pc1':'PC1','comm':'Channel commissions','ful':'Fulfilment and delivery','pc2':'PC2','mkt':'Marketing','pc3':'PC3','wh':'3PL & Warehouse','sal':'Salaries','prof':'Professional & Consultancy','aud':'Audit & Tax Compliance','onc':'Other Non-allocated COGS','sys':'Systems & Software','off':'Office','ins':'Insurance','npd':'New Product Development','te':'Travel & Entertainment','omk':'Other Marketing','bank':'Bank Charges','oth':'Other Cost','ebitda':'EBITDA'}
for b,bn in bm.items():
    for l,ln in lm.items():
        D['pl'][b][l]['bud']=[round(x) for x in B[bn][ln]]
    D['pl'][b]['fba']['bud']=[0]*12
    for l in ('amz','dtc','b2b'): D['pl'][b][l]['bud']=[0]*12
    o=D['pl'][b];chk=[o['pc3']['bud'][i]+sum(o[x]['bud'][i] for x in ['wh','sal','prof','aud','onc','sys','off','ins','npd','te','omk','bank','oth'])-o['ebitda']['bud'][i] for i in range(12)]
    print(b,'ebitda chk',max(map(abs,chk)), 'Q1 NR',sum(o['nr']['bud'][:3]),'EBITDA',sum(o['ebitda']['bud'][:3]))
json.dump(D,open('data4.json','w'),separators=(',',':'))
print(json.dumps(com)[:600]); print(tm['TTBG'],tm['CONSO'])
