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
EM=collections.defaultdict(lambda:collections.defaultdict(lambda:[0.0]*10))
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
      if sc in ('B2B  : Nationals','B2B  : Big Box'):
        ch='Nationals'
        if name.startswith('WAYFA'): cu='Wayfair UK'
        elif p in NATP: cu=NATP[p]
        else: cu='Other nationals'
      else: cu='Independents';ch='Independents'
    elif reg=='Australia': cu='Baby Bunting (AU)' if name.startswith('BABYB') else 'Export AU';ch='Export B2B'
    elif reg=='Europe': cu='Export EU';ch='Export B2B'
    else: cu='Export US' if rg=='US' else 'Export ROW';ch='Export B2B'
  k=(cu,ch,reg);cellof[k]=(reg,c)
  for i in range(10): EM[k][ent][i]+=m[i]
  for i in range(10): cust[k][i]+=m[i]
  rk=None
  if ch=='Nationals': rk=k
  elif reg=='UK' and (name[:5] in NATP or name.startswith('WAYFA')):
    nm='Wayfair UK' if name.startswith('WAYFA') else NATP[name[:5]]
    rk=(nm,'Nationals','UK'); cellof[rk]=('UK','Wholesale')
  if rk and not name.startswith('XXXXX001'):
    for i in range(10): reb[rk][i]+=RB.get('|'.join([ent,name,sc]),[0]*10)[i]
# Nov-Dec allocation
nd=pl['Net revenue']['26'][10:];ndt=sum(nd)
cj=collections.Counter()
for k,v in cust.items(): cj[cellof[k]]+=sum(v)
RF=json.load(open('/home/user/tb/rf_nd.json'))
NATS=[k for k in cust if k[1]=='Nationals' and k[0] in RF]
bt=sum(sum(RF[k[0]]) for k in NATS)
W={}
for k in cust:
  if k[0] in RF and not (k[1]=='Nationals' and k[0] not in RF):
    w=list(RF[k[0]])
    if k[1]=='Nationals': w=[w[m]+RF['REBBUF'][m]*sum(RF[k[0]])/bt for m in range(2)]
    if k[0]=='Independents' and k[2]!='UK': continue
    W[k]=w
cw=collections.Counter()
for k,w in W.items(): cw[cellof[k]]+=sum(w)
for k,v in cust.items():
  c=cellof[k];tot=S[c]-cj[c]
  if cw[c]:
    w=W.get(k,[0,0]);t=tot*sum(w)/cw[c];v[10]=t*nd[0]/ndt;v[11]=t*nd[1]/ndt;continue
  sh=sum(v)/cj[c] if cj[c] else 0
  v[10]=tot*sh*nd[0]/ndt;v[11]=tot*sh*nd[1]/ndt
for k,v in cust.items():
  jn=sum(v[:10]);jr=sum(reb[k][:10]);rate=jr/jn if abs(jn)>1e-6 and k[1]=='Nationals' else 0
  reb[k][10]=v[10]*rate;reb[k][11]=v[11]*rate
def dch(k):
  if k[1]=='Other': return 'Independents'
  if k[2]!='UK' and k[1] in ('DTC','Amazon'): return 'Export digital'
  return k[1]
EN={'TUTTI FRUTTI DIRECT LIMITED':'Tutti Frutti Direct Ltd','TUTTI BAMBINI (XIAMEN) LTD':'Tutti Bambini (Xiamen) Ltd','HEROES AUSTRALIA PTY LTD':'Heroes Australia Pty Ltd','BOBA INC':'Boba Inc','ONCO GROUP LIMITED':'Onco Group Ltd'}
out=[]
for k,v in cust.items():
  g=[v[i]-reb[k][i] for i in range(12)]
  em={e:a for e,a in EM[k].items() if abs(sum(a))>0.05}
  if not em: em={'TUTTI FRUTTI DIRECT LIMITED':[1.0]*10}
  tj=sum(sum(a) for a in em.values())
  for e,a in em.items():
    sh=sum(a)/tj if abs(tj)>1e-9 else 1/len(em)
    if len(em)==1: nrm=v[:];gm=g[:]
    else:
      nrm=[a[i] for i in range(10)]+[v[10]*sh,v[11]*sh]
      gm=[nrm[i]+(g[i]-v[i])*(nrm[i]/v[i] if abs(v[i])>1e-9 else sh) for i in range(12)]
    out.append([k[0],dch(k),k[2]]+[round(x,4) for x in nrm]+[round(x,4) for x in gm]+[EN.get(e,e)])
print('reb total',round(sum(sum(r) for r in reb.values()),1))
json.dump(out,open('/home/user/tb/a26.json','w'))
tot=sum(sum(o[3:15]) for o in out);print('FY26 total',round(tot,2),'summary',round(sum(pl['Net revenue']['26']),2))
mon=[round(sum(o[3+i] for o in out)-pl['Net revenue']['26'][i],2) for i in range(12)];print(mon)
c=collections.Counter()
for o in out: c[(o[1])]+=sum(o[3:15])
print({k:round(v,1) for k,v in c.items()})
for o in sorted(out,key=lambda o:-sum(o[3:15])): print(o[:3],round(sum(o[3:15]),1),'gross',round(sum(o[15:27]),1))
