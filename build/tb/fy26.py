import csv,collections,json
F='/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
rm=json.load(open('/home/user/tb/regmap.json'))
reg={(r[1],r[2],r[3]):r[4] for r in rm}
ENT={'TUTTI FRUTTI DIRECT LIMITED':'TUTTI FRUTTI DIRECT LIMITED'}
rows=[r for r in csv.DictReader(open(F)) if r['Brand']=='TUT']
agg=collections.defaultdict(lambda:[0.0]*10)
miss=collections.Counter()
for r in rows:
  a=r['Account'][:6];v=float(r['Sum of Amount in GBP'] or 0)
  if a=='400096':continue
  s=1 if a.startswith('400') else -1 if a[:3] in('401','402') else 0
  if not s: continue
  ent=r['Subsidiary'].split(' : ')[-1]
  k=(ent,r['Name'],r['Sale Channel'])
  g=reg.get(k)
  if g is None: miss[k]+=s*v; g='?'
  agg[k+(g,)][M.index(r['Period'][:3])]+=s*v/1000
print('missing',{k:round(v) for k,v in miss.items() if abs(v)>100})
json.dump([list(k)+v for k,v in agg.items()],open('/home/user/tb/ns26.json','w'))
c=collections.Counter()
for k,v in agg.items(): c[(k[3],k[2])]+=sum(v)
for k,v in sorted(c.items()): print(k,round(v,1))
