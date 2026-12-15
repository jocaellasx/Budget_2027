import csv,json,collections
F='/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct']
c=collections.Counter();cm=collections.defaultdict(lambda:[0]*10)
for r in csv.DictReader(open(F)):
  if r['Brand']!='TUT' or r['Account'][:6]!='400204':continue
  v=float(r['Sum of Amount in GBP'] or 0)/1000
  c[(r['Name'][:40],r['Sale Channel'],r['Subsidiary'].split(' : ')[-1][:12])]+=v;cm[r['Name'][:5]][M.index(r['Period'][:3])]+=v
for k,v in sorted(c.items(),key=lambda x:x[1]): print(k,round(v,1))
print(round(sum(c.values()),1))
