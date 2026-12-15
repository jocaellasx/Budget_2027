import openpyxl,json,collections
wb=openpyxl.load_workbook('/home/user/tb/master.xlsx',read_only=True,data_only=True)
rows=list(wb['D_TUT_detalle'].iter_rows(values_only=True));H=rows[3]
NAT={'Boots','Smyths Toys','John Lewis','Wayfair (UK)','Dunelm','Shop Direct (Very)','Argos','Costco','Next','Asda','Ebebek','Robert Dyas','Entertainer','Halfords','Tescos'}
def sl(cg,rg):
  if cg=='Amazon 3P': return {'GB':'AMAZON UK','EU':'AMAZON EU','US':'AMAZON US'}[rg]
  if cg=='DTC': return 'TUTTI.COM' if rg=='GB' else None
  n=cg.replace('TUT - ','')
  if n in NAT: return 'NATIONALS'
  if n in('Retail Key Independents','Retail Independents'): return 'INDEPENDENTS'
  return None
bg=collections.defaultdict(lambda:[0]*12);bn=collections.defaultdict(lambda:[0]*12)
for r in rows[4:]:
  if not r[0]:continue
  d=dict(zip(H,r));s=sl(d['Customer Group'],d['Region'])
  if s: bg[s][d['Mes']-1]+=(d['Gross_revenue GBP'] or 0)/1000
print({k:round(sum(v),1) for k,v in bg.items()})
# budget NR per slice from bud.json (post Tmall split)
b=json.load(open('/home/user/tb/bud.json'))
SL={('Nationals','UK'):'NATIONALS',('Independents','UK'):'INDEPENDENTS',('DTC','UK'):'TUTTI.COM',('Amazon','UK'):'AMAZON UK',('Amazon','Europe'):'AMAZON EU',('Amazon','US & other'):'AMAZON US'}
for r in b:
  s=SL.get((r[1],r[2]))
  if s and r[0]!='Inventory and other adjustments':
    for i in range(12): bn[s][i]+=r[5+i]
print({k:round(sum(v),1) for k,v in bn.items()})
# Tmall gross inside DTC GB: subtract Tmall NR (DTC gross==NR check)
tm=[0]*12
for r in b:
  if r[0]=='Tmall China':
    for i in range(12): tm[i]+=r[5+i]
bg['TUTTI.COM']=[bg['TUTTI.COM'][i]-tm[i] for i in range(12)]
print('dtc gross-nr',round(sum(bg['TUTTI.COM'])-sum(bn['TUTTI.COM']),2))
rows=list(wb['D_TUT_SKU'].iter_rows(values_only=True))
R=[r for r in rows[4:] if r[2] and r[7]!='EXPORTS AUS']
eg=collections.defaultdict(lambda:[0]*12)
for r in R:
  for i in range(12): eg[r[7]][i]+=(r[24+i] or 0)/1000
zero=[(k,i) for k in bn for i in range(12) if abs(bn[k][i])>0.5 and eg[k][i]<=0]
print('months with NR but no SKU gross',zero)
out=[]
for r in R:
  c=r[7];nr=[];u=[];gs=[]
  for i in range(12):
    g=(r[24+i] or 0)/1000
    sh=g/eg[c][i] if eg[c][i] else 0
    k=bg[c][i]/eg[c][i] if eg[c][i] else 0
    nr.append(round(sh*bn[c][i],4));gs.append(round(g*k,4));u.append(round((r[11+i] or 0)*k,2))
  if not any(abs(x)>1e-4 for x in nr) and not any(u): continue
  cat=r[3] if r[3] else 'Other'
  out.append([cat,r[4] or '',r[5] or '',str(r[2]).strip(),c,nr,u,gs])
print(len(out))
t=collections.Counter()
for o in out: t[o[4]]+=sum(o[5])
print({k:round(v,1) for k,v in t.items()})
c2=collections.Counter()
for o in out: c2[o[0]]+=sum(o[5])
print({k:round(v,1) for k,v in c2.items()})
json.dump(out,open('/home/user/tb/prod.json','w'))
