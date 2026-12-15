import csv,collections,json
F='/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
pl=json.load(open('/home/user/tb/pl.json'))
M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
rows=[r for r in csv.DictReader(open(F)) if r['Brand']=='TUT']
accs=collections.Counter()
for r in rows:
  a=r['Account'][:6]
  if a.startswith('4'): accs[r['Account'][:60]]+=float(r['Sum of Amount in GBP'] or 0)
for k,v in sorted(accs.items()): print(k,round(v))
def nr(var):
  m=[0]*12
  for r in rows:
    a=r['Account'][:6]
    ok=False
    if var==1: ok=a.startswith('4000') and a!='400096'
    if var==2: ok=(a.startswith('4000') and a!='400096') or a[:3] in('401','402')
    if var==3: ok=a.startswith('4')
    if ok: m[M.index(r['Period'][:3])]+=float(r['Sum of Amount in GBP'] or 0)
  return m
for v in (1,2,3):
  m=nr(v); print(v,[round(m[i]/1000-pl['Net revenue']['26'][i],1) for i in range(10)])
def nr2(excl=('400096',),incl201=True):
  m=[0]*12
  for r in rows:
    a=r['Account'][:6];v=float(r['Sum of Amount in GBP'] or 0)
    if a in excl: continue
    if a.startswith('400'):
      if a.startswith('4002') and not incl201: continue
      m[M.index(r['Period'][:3])]+=v
    elif a[:3] in('401','402'): m[M.index(r['Period'][:3])]-=v
  return m
for ex in [('400096',),('400096','400201'),('400096','400204'),()]:
  m=nr2(ex); print(ex,[round(m[i]/1000-pl['Net revenue']['26'][i],1) for i in range(10)], round(sum(m[:10])/1000-sum(pl['Net revenue']['26'][:10]),1))
