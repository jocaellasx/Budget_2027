import json,pickle,collections
D='/tmp/claude-tool-results/440ed05f-518f-524b-8556-47422ee19026/'
def rd(fs):
    out=[]
    for f in fs: out+=json.loads(json.load(open(D+f))[0]['text'])['data']
    return out
stk=rd(['toolu_01F4zeEfemDPU4nSKBWeULmE-d55d7b95.json','toolu_01549DRrMftz9PRFQzdvphFY-da0114c1.json','toolu_01GWL3o69CW8dq5wApGnKM2g-ef077251.json','toolu_01Eac9MrAA5Rso2xbUxNj5oL-38676989.json','toolu_01Ups7RWKB7uuHmKv5GsVV8r-3ed155b7.json','toolu_01GhDMGYVszd1qoieicH6QTn-9f0fd00b.json'])
rcp=rd(['toolu_011HgEbUC4wX7LWecHneZAEu-33fb3034.json','toolu_01U5v6z3eC3eEMPkA6aWhsPT-aaae281e.json','toolu_01R7CkpG9posztujqzg1bytP-9e09f4d7.json'])
dec=rd(['toolu_011zf1gfhCYujDxZSvE8AqeV-710c563c.json'])
print(len(stk),len(rcp),len(dec))
json.dump({'stk':stk,'rcp':rcp,'dec':dec},open('/tmp/w/inv/raw.json','w'))
sl=pickle.load(open('/tmp/sl.pkl','rb'))
seg={};cls={};desc={}
for r in sl:
    if r and r[2]: seg[r[2]]=r[6]; cls[r[2]]=r[4]; desc[r[2]]=r[3]
json.dump({'seg':seg,'cls':cls,'desc':desc},open('/tmp/w/inv/itemmap.json','w'))
print(collections.Counter(seg.values()))
locs=collections.Counter()
for r in stk: locs[r['loc']]+=r['q']*(r['c'] or 0)
for l,v in locs.most_common(): print(round(v),l)
