import json,sys
D='/tmp/claude-tool-results/c4c8a84f-7763-5c66-bde9-0b579e67dc37/'
files={1:D+'mcp-NetSuite-ns_runReport-1797242695334-cs7ghy-72366620.txt',
10:D+'mcp-NetSuite-ns_runReport-1797242697428-aauebb-c60a9798.txt',
11:D+'toolu_01VrsBCf8MiX1JJMpWtYhQrG-3e68aef2.json',
17:D+'toolu_019hjo3RoVkQszDacxXcX5Ci-c6d0a4ae.json',
18:D+'toolu_01Seirom6BxJQS7njHfpUasn-6e438d00.json',
19:D+'toolu_01EHAGXByitQPXomfZQV796r-70ed17b4.json',
12:D+'toolu_019HNYTmmR6DUaJgVe7CsJit-a50d6310.json'}
MS=[f'2026-{m:02d}' for m in range(1,11)]
def load(p):
    j=json.loads(open(p).read())
    if isinstance(j,list): j=json.loads(j[0]['text'])
    return j['reportData']
def vals(r):
    L=r.get('summaryLineValues') or r.get('detailLineValues') or []
    d={}
    for x in L: d.update(x)
    return [d.get(m+' > Amount') for m in MS]
out={}
for sid,p in files.items():
    rd=load(p); sec=None; S={}; SUB={}
    for k in sorted(rd,key=int):
        r=rd[k]
        if r['isDetailLine'] or r['value'] is None: continue
        if r['label']=='Financial Row':
            sec=r['value']; S[sec]=vals(r)
        elif r['parent']=='finandim_srawfullname':
            SUB[(sec,r['value'])]=vals(r)
    out[sid]={'S':S,'SUB':{f'{a}|{b}':v for (a,b),v in SUB.items()}}
json.dump(out,open('/tmp/ma/ns/raw.json','w'))
for sid in out:
    print(sid, list(out[sid]['S'].keys()))
    print('  subs:', [k for k in out[sid]['SUB'] if 'Intercompany' in k or 'Inventory balance' in k])
