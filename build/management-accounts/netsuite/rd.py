import json,sys,collections
def load(f):
    d=json.loads(open(f).read())
    if isinstance(d,list): d=json.loads(d[0]['text'])
    return d
def vals(v):
    o={}
    for x in (v.get('summaryLineValues') or v.get('detailLineValues') or []): o.update(x)
    return {k.split(' >')[0]:val for k,val in o.items()}
def top(d):
    return {v['value']:vals(v) for k,v in sorted(d['reportData'].items(),key=lambda x:int(x[0])) if v['alias']=='finandim_srawfullname'}
def accts(d):
    res=[];cap=None
    for k,v in sorted(d['reportData'].items(),key=lambda x:int(x[0])):
        if v['alias']=='finandim_srawfullname': cap=v['value']
        elif v['alias']=='finandim_srawvalidname': res.append((cap,v['value'],vals(v)))
    return res
def leaves(d):
    """account rows that carry a detail line: (caption, code, name, values)"""
    items=sorted(d['reportData'].items(),key=lambda x:int(x[0]));res=[];cap=None
    for i,(k,v) in enumerate(items):
        if v['alias']=='finandim_srawfullname': cap=v['value']
        elif v['alias']=='finandim_srawvalidname' and v['value'] and i+1<len(items) and items[i+1][1]['isDetailLine']:
            code=v['value'].split(' ')[0];res.append((cap,code,v['value'],vals(items[i+1][1])))
    return res
