import openpyxl,json,collections
wb=openpyxl.load_workbook('/home/user/tb/master.xlsx',read_only=True,data_only=True)
rows=list(wb['D_TUT_detalle'].iter_rows(values_only=True));H=rows[3]
NAT={'Boots','Smyths Toys','John Lewis','Wayfair (UK)','Dunelm','Shop Direct (Very)','Argos','Costco','Next','Asda','Ebebek','Robert Dyas','Entertainer','Halfords','Tescos'}
REN={'Retail Key Independents':'Key independents','Retail Independents':'Other independents','Export AU - BBU':'Baby Bunting (AU)','Smyths Toys':'Smyths','Shop Direct (Very)':'Very','Wayfair (UK)':'Wayfair UK','Tescos':'Tesco','Entertainer':'The Entertainer','Retail Export Ireland':'Export EU'}
g=collections.defaultdict(lambda:[0.0]*12);nr=collections.defaultdict(lambda:[0.0]*12)
for r in rows[4:]:
  if not r[0]:continue
  d=dict(zip(H,r));cg=d['Customer Group'];rg=d['Region'];m=d['Mes']-1
  if cg=='Inventory Adj.':continue
  if cg=='Amazon 3P':cu={'GB':'Amazon UK','EU':'Amazon EU','US':'Amazon US'}[rg]
  elif cg=='DTC':cu={'GB':'Website UK','AU':'Website Australia'}[rg]
  else:cu=REN.get(cg.replace('TUT - ',''),cg.replace('TUT - ',''))
  g[cu][m]+=(d['Gross_revenue GBP'] or 0)/1000
b=json.load(open('/home/user/tb/bud.json'))
for r in b:
  for i in range(12): nr[r[0]][i]+=r[5+i]
# Tmall split from Website UK (DTC: gross = net)
for i in range(12):
  g['Website UK'][i]-=nr['Tmall China'][i];g['Tmall China'][i]=nr['Tmall China'][i]
for k in sorted(set(g)|set(nr)): print(k,round(sum(g[k]),1),round(sum(nr[k]),1),round(sum(g[k])-sum(nr[k]),1))
print(round(sum(sum(v) for v in g.values()),1))
# attach gross to bud rows pro rata NR by customer-month (customers have one row except adj)
cnt=collections.Counter(r[0] for r in b)
for r in b:
  gr=[]
  for i in range(12):
    tot=nr[r[0]][i]
    gr.append(round(g[r[0]][i]*(r[5+i]/tot) if abs(tot)>1e-9 else (g[r[0]][i] if cnt[r[0]]==1 else 0),4))
  r+=gr
json.dump(b,open('/home/user/tb/bud.json','w'))
print('multi-row customers',[k for k,v in cnt.items() if v>1])
