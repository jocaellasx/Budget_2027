import sys,json,re,collections;sys.path.insert(0,'/tmp/ma/ns2')
from rd import load,vals
TOP={'- No Brand -':'HoldCo','GROUP':'HoldCo','BOB':'BOB','BUG':'BUG','BUZ':'BUZ','ILT':'ILT','SMO':'SMO','TAIL':'Tail','TRU':'TRU','TUT':'TUT'}
CAP={'Net Revenue':'nr','Inventory Cost':'cogs','Comission Cost':'comm','Fulfillment Cost':'ful','Marketing Cost':'mkt','3PL Warehousing':'wh','Other Non-allocated COGS':'onc','Staff Related Cost':'per','Professional & Consultancy Cost':'con','Audit & Tax Compliance':'aud','Systems & Software Cost':'sys','ERP & Systems Infrastructure':'erp','Office Cost':'off','Insurance':'ins','New Product Development':'npd','Travel & Entertainment':'te','Group Marketing & PR':'gmk','Bank Charges':'bank','Miscellaneous':'misc','Exceptional Cost':'exc','Interest Cost':'int','Other Accounting Cost':'oac','Intercompany amounts':'ic','Missing Accounts':'miss'}
def parse(files):
    out=collections.defaultdict(lambda:collections.defaultdict(lambda:collections.defaultdict(float)))  # month->biz->line
    accs={};unk=collections.Counter()
    for f in files:
        d=load(f);items=sorted(d['reportData'].items(),key=lambda x:int(x[0]))
        cap=acc=brand=None
        for i,(k,v) in enumerate(items):
            a=v['alias'];val=v['value']
            if a=='finandim_srawfullname': cap=val;acc=None;brand=None;continue
            if a!='finandim_srawvalidname' or val is None: continue
            if re.match(r'^\d{6} ',val): acc=val;brand=None
            elif val in TOP: brand=TOP[val]
            leaf=i+1<len(items) and items[i+1][1]['isDetailLine']
            if not leaf: continue
            b=brand if (brand and not re.match(r'^\d{6} ',val)) else 'HoldCo'
            if re.match(r'^\d{6} ',val): b='HoldCo'
            ln=CAP.get(cap)
            if ln is None: unk[cap]+=1;continue
            code=acc.split(' ')[0];name=acc
            if ln=='ful' and 'torage' in name: ln='sto'
            if ln=='oac': ln='da' if code.startswith('8000') else 'tax' if code.startswith('8905') else 'fxo'
            accs[code]=(cap,name)
            for m,x in vals(items[i+1][1]).items():
                if m=='empty' or not x: continue
                out[m][b][ln]+=x
                if ln=='nr':
                    sub='promo' if code.startswith('401') else 'ret' if code.startswith('402') else 'gross'
                    out[m][b][sub]+=x
    return out,accs,unk
if __name__=='__main__':
    out,accs,unk=parse(sys.argv[1:])
    print(unk)
    json.dump({m:{b:dict(l) for b,l in bb.items()} for m,bb in out.items()},open('/tmp/ma/ns2/pl_by_biz.json','w'))
    json.dump(accs,open('/tmp/ma/ns2/accs.json','w'),indent=0)
    print(sorted(out))
