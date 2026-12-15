import csv,collections
F='/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
rows=[r for r in csv.DictReader(open(F)) if r['Brand']=='TUT']
c=collections.Counter();sc=collections.Counter()
for r in rows:
  a=r['Account'][:6];v=float(r['Sum of Amount in GBP'] or 0)
  if a=='400096':continue
  s=1 if a.startswith('400') else -1 if a[:3] in('401','402') else 0
  if not s: continue
  sub=r['Subsidiary'].split(' : ')[-1]
  c[(r['Name'][:45],r['Sale Channel'],sub[:20])]+=s*v; sc[r['Sale Channel']]+=s*v
for k,v in sorted(sc.items(),key=lambda x:-x[1]): print(round(v/1000,1),k)
print(len(c))
for k,v in sorted(c.items(),key=lambda x:-abs(x[1]))[:120]: print(round(v/1000,1),k)
