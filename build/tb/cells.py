import json,collections
d=json.load(open('/home/user/tb/ns26.json'))
def ch(sc,rg):
  if sc=='Marketplace : Amazon 3P':return 'Amazon'
  if sc.startswith('DTC') or (sc=='Marketplace : Other' and rg=='ROW'):return 'DTC'
  if sc in('- None -','Intercompany') and rg=='GB':return 'Other'
  return 'Wholesale'
RG={'GB':'UK','EU':'Europe','US':'US & other','ROW':'US & other','AU':'Australia','?':'UK'}
c=collections.Counter()
for r in d: c[(RG[r[3]],ch(r[2],r[3]))]+=sum(r[4:])
S={('UK','Amazon'):5051.1,('UK','DTC'):4710.8,('UK','Wholesale'):13917.9,('UK','Other'):63.0,('US & other','Amazon'):829.3,('US & other','DTC'):535.4,('US & other','Wholesale'):1756.6,('Europe','Amazon'):602.3,('Europe','Wholesale'):326.0,('Australia','DTC'):1311.7,('Australia','Wholesale'):956.4}
for k in sorted(set(S)|set(c)): print(k, round(c[k],1), S.get(k), round((S.get(k,0)-c[k])/max(c[k],1)*100))
