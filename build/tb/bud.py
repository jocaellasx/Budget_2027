import openpyxl,collections,json
wb=openpyxl.load_workbook('/home/user/tb/master.xlsx',read_only=True,data_only=True)
rows=list(wb['D_Ventas'].iter_rows(values_only=True))
H=rows[3];R=[dict(zip(H,r)) for r in rows[4:] if r[0]]
T=[r for r in R if r['Negocio']=='Tutti Bambini']
NAT={'Boots','Smyths Toys','John Lewis','Wayfair (UK)','Dunelm','Shop Direct (Very)','Argos','Costco','Next','Asda','Ebebek','Robert Dyas','Entertainer','Halfords','Tescos'}
RG={'GB':'UK','EU':'Europe','US':'US & other','ROW':'US & other','AU':'Australia'}
ENT={'TUTTI FRUTTI DIRECT LIMITED':'Tutti Frutti Direct Ltd (UK)','HEROES AUSTRALIA PTY LTD':'Heroes Australia Pty Ltd','BOBA INC':'Boba Inc (US)','ONCO GROUP LIMITED':'Onco Group Ltd (EU Amazon)','TUTTI BAMBINI (XIAMEN) LTD':'Tutti Bambini (Xiamen) Ltd','HEROES TECHNOLOGY LTD':'Heroes Technology Ltd'}
agg=collections.defaultdict(lambda:[0.0]*60)
for r in T:
  cg=r['Customer group'];rg=r['Región'];chn=r['Canal'];tf=r['Tipo de fila']
  if tf.startswith('Ajuste') or cg=='Inventory Adj.':
    cu='Inventory and other adjustments';ch='Other';reg='UK' if rg in('(ajuste)','GB') else RG.get(rg,'UK')
  else:
    reg=RG[rg]
    if chn=='Amazon': cu={'UK':'Amazon UK','Europe':'Amazon EU','US & other':'Amazon US'}[reg];ch='Amazon'
    elif chn=='DTC': cu={'UK':'Website UK','Australia':'Website Australia'}.get(reg,'Tmall China') if cg!='TUT - Tmall' else 'Tmall China';ch='DTC'
    else:
      n=cg.replace('TUT - ','')
      n={'Retail Key Independents':'Key independents','Retail Independents':'Other independents','Export AU - BBU':'Baby Bunting (AU)','Smyths Toys':'Smyths','Shop Direct (Very)':'Very','Wayfair (UK)':'Wayfair UK','Tescos':'Tesco','Entertainer':'The Entertainer','Retail Export Ireland':'Export EU'}.get(n,n)
      cu=n
      if rg=='GB': ch='Nationals' if cg.replace('TUT - ','') in NAT else 'Independents'
      else: ch='Export B2B'
  m=r['Mes']-1
  k=(cu,ch,reg,ENT[r['Entidad legal']],r['Tipo de cliente'] if not tf.startswith('Ajuste') else '-')
  for j,f in enumerate(['Net revenue','Cost of goods','Channel commissions','Fulfilment and delivery','Marketing']):
    agg[k][j*12+m]+=(r[f] or 0)/1000
out=[list(k)+[round(x,4) for x in v] for k,v in agg.items() if any(abs(x)>1e-6 for x in v)]
json.dump(out,open('/home/user/tb/bud.json','w'))
c=collections.Counter();t=[0]*5
for o in out:
  c[(o[1],o[2])]+=sum(o[5:17])
  for j in range(5): t[j]+=sum(o[5+j*12:17+j*12])
for k,v in sorted(c.items()): print(k,round(v,1))
print([round(x,1) for x in t], round(sum(t),1))
for o in out:
  if o[1]=='Other': print(o[:5],[round(sum(o[5+j*12:17+j*12]),1) for j in range(5)])
print(len(out))
