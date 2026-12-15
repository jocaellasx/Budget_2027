import json,collections
d=json.load(open('/home/user/tb/ns26.json'))
pl=json.load(open('/home/user/tb/pl.json'))
RG={'GB':'UK','EU':'Europe','US':'US & other','ROW':'US & other','AU':'Australia','?':'UK'}
NATP={'BOOTS':'Boots','SMYTH':'Smyths','JOHNL':'John Lewis','DUNEL':'Dunelm','SHOPD':'Very','ARGOS':'Argos','COSTC':'Costco','NEXTP':'Next','ASDAS':'Asda','EBEBE':'Ebebek','ROBER':'Robert Dyas','THEEN':'The Entertainer','HALFO':'Halfords','TESCO':'Tesco'}
def cell(sc,rg):
  if sc=='Marketplace : Amazon 3P':return 'Amazon'
  if sc.startswith('DTC') or (sc=='Marketplace : Other' and rg=='ROW'):return 'DTC'
  if sc in('- None -','Intercompany') and rg in('GB','?'):return 'Other'
  return 'Wholesale'
S={('UK','Amazon'):5051.1,('UK','DTC'):4710.8,('UK','Wholesale'):13917.9,('UK','Other'):63.0,('US & other','Amazon'):829.3,('US & other','DTC'):535.4,('US & other','Wholesale'):1756.6,('Europe','Amazon'):602.3,('Europe','Wholesale'):326.0,('Australia','DTC'):1311.7,('Australia','Wholesale'):956.4}
# exact Summary FY26 cell values: read precise from summary? use region totals check later
cust=collections.defaultdict(lambda:[0.0]*12); cellof={}
reb=collections.defaultdict(lambda:[0.0]*12)
RB=json.load(open('/home/user/tb/reb_raw.json'))
for ent,name,sc,rg,*m in d:
  reg=RG[rg];c=cell(sc,rg)
  if c=='Amazon': cu={'UK':'Amazon UK','Europe':'Amazon EU','US & other':'Amazon US'}[reg];ch='Amazon'
  elif c=='DTC': cu={'UK':'Website UK','Australia':'Website Australia','US & other':'Tmall China'}[reg];ch='DTC'
  elif c=='Other': cu='Unallocated';ch='Other'
  else:
    if reg=='UK':
      p=name[:5]
      if name.startswith('WAYFA') : cu='Wayfair UK';ch='Nationals'
      elif p in NATP: cu=NATP[p];ch='Nationals'
      else: cu='Independents';ch='Independents'
    elif reg=='Australia': cu='Baby Bunting (AU)' if name.startswith('BABYB') else 'Export AU';ch='Export B2B'
    elif reg=='Europe': cu='Export EU';ch='Export B2B'
    else: cu='Export US' if rg=='US' else 'Export ROW';ch='Export B2B'
  k=(cu,ch,reg);cellof[k]=(reg,c)
  for i in range(10): cust[k][i]+=m[i]
  if not name.startswith('XXXXX001'):
    for i in range(10): reb[k][i]+=RB.get('|'.join([ent,name,sc]),[0]*10)[i]
# Nov-Dec allocation
nd=pl['Net revenue']['26'][10:];ndt=sum(nd)
cj=collections.Counter()
for k,v in cust.items(): cj[cellof[k]]+=sum(v)
for k,v in cust.items():
  c=cellof[k];tot=S[c]-cj[c];sh=sum(v)/cj[c] if cj[c] else 0
  if k[0].startswith('Rebate accrual'): sh=0
  v[10]=tot*sh*nd[0]/ndt;v[11]=tot*sh*nd[1]/ndt
TG={'Boots':1882.7,'Smyths':1403.3,'John Lewis':991.1,'Wayfair UK':1193.7,'Dunelm':984.3,'Very':814.9,'Argos':623.4,'Costco':411.9,'Next':302.8}
OTH=585.3
oth=[k for k in cust if k[1]=='Nationals' and k[0] not in TG]
oj=sum(sum(cust[k][:10]) for k in oth)
for k in cust:
  if k[1]!='Nationals':continue
  t=TG.get(k[0])
  if t is None: t=OTH*sum(cust[k][:10])/oj
  r=t-sum(cust[k][:10]);cust[k][10]=r*nd[0]/ndt;cust[k][11]=r*nd[1]/ndt
ik=('Independents','Independents','UK')
r=S[('UK','Wholesale')]-sum(sum(v) for k,v in cust.items() if cellof[k]==('UK','Wholesale') and k!=ik)-sum(cust[ik][:10])
cust[ik][10]=r*nd[0]/ndt;cust[ik][11]=r*nd[1]/ndt
for k,v in cust.items():
  jn=sum(v[:10]);jr=sum(reb[k][:10]);rate=jr/jn if abs(jn)>1e-6 and k[1]!='Other' else 0
  reb[k][10]=v[10]*rate;reb[k][11]=v[11]*rate
def dch(k):
  if k[2]!='UK' and k[1] in ('DTC','Amazon'): return 'Export digital'
  return k[1]
out=[[k[0],dch(k),k[2]]+[round(x,4) for x in v]+[round(v[i]-reb[k][i],4) for i in range(12)] for k,v in cust.items()]
print('reb total',round(sum(sum(r) for r in reb.values()),1))
json.dump(out,open('/home/user/tb/a26.json','w'))
tot=sum(sum(o[3:15]) for o in out);print('FY26 total',round(tot,2),'summary',round(sum(pl['Net revenue']['26']),2))
mon=[round(sum(o[3+i] for o in out)-pl['Net revenue']['26'][i],2) for i in range(12)];print(mon)
c=collections.Counter()
for o in out: c[(o[1])]+=sum(o[3:15])
print({k:round(v,1) for k,v in c.items()})
for o in sorted(out,key=lambda o:-sum(o[3:15])): print(o[:3],round(sum(o[3:15]),1),'gross',round(sum(o[15:27]),1))
