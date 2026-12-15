import json,glob
F={'weeks':'1797363425293','items':['1797363428194','1797363435486'],'entdetail':'1797363428613','scen':'1797363429793','src':'1797363430726','recon':'1797363431485'}
D='/tmp/claude-tool-results/440ed05f-518f-524b-8556-47422ee19026/'
def rd(k):
    out=[]
    for f in glob.glob(D+f'mcp-claude-artifacts-blob-{k}-*.txt'):
        for line in open(f):
            line=line.strip()
            if not line.startswith('{'): continue
            try: o=json.loads(line)
            except: continue
            if 'id' in o and 'data' in o: out.append(o)
    return out
o={'weeks':[],'items':[],'entdetail':{},'scen':{},'src':{},'recon':{}}
for c,ks in F.items():
    for k in (ks if isinstance(ks,list) else [ks]):
        for r in rd(k):
            i,d=r['id'],r['data']
            if c=='weeks': o['weeks'].append(dict(d,id=i))
            elif c=='items':
                if d and isinstance(d.get('pay'),dict) and d.get('kind') in ["exc","tax","adj","ic","upl","fund","tim","memo"] and isinstance(d.get('week'),str): o['items'].append(dict(d,id=i))
            else: o[c][i]=d
json.dump(o,open('/tmp/hcfs/state2.json','w'))
print(len(o['items']),[w['id'] for w in o['weeks']],list(o['scen']),list(o['src']),list(o['recon']),list(o['entdetail']))
