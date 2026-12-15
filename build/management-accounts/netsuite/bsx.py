import sys,json,glob;sys.path.insert(0,'/tmp/ma/ns2')
from rd import load,vals,top
def bsdict(f):
    d=load(f);items=sorted(d['reportData'].items(),key=lambda x:int(x[0]))
    cap={};acc={};cur=None
    for k,v in items:
        if v['isDetailLine'] or v['value'] is None: continue
        vv=list(vals(v).values());x=vv[0] if vv and vv[0] is not None else 0.0
        if v['alias']=='finandim_srawfullname':
            cur=v['value'];cap.setdefault(cur,x)
        else:
            code=v['value'].split(' ')[0]
            acc.setdefault(code,x)
    return cap,acc
def model(cap,acc):
    A=lambda c:-acc.get(c,0.0)   # asset accounts are shown with opposite sign
    L=lambda c:acc.get(c,0.0)
    C=lambda c:cap.get(c,0.0)
    r={}
    r['cash']=C('Bank')
    r['ar']=A('102000')
    r['inv']=A('120200')
    icc=A('121100')
    r['oca']=C('Other Current Asset')-r['inv']-icc+C('Unbilled Receivable')
    arother=C('Accounts Receivable')-r['ar']-A('120000')
    r['oca']+=arother
    r['tca']=r['cash']+r['ar']+r['inv']+r['oca']
    r['invst']=A('100000');r['gw']=A('101000');r['tm']=A('101300')
    r['ofa']=C('Fixed Assets')-r['invst']-r['gw']-r['tm']+C('Other Assets')
    r['tnca']=r['invst']+r['gw']+r['tm']+r['ofa']
    r['ic']=A('120000')+icc-L('200100')
    r['ap']=L('200000')
    r['aint']=L('200150')
    r['apo']=C('Accounts Payable')-r['ap']-L('200100')-r['aint']+C('Credit Card')
    r['tax']=L('202200')+L('210000')
    r['ocl']=C('Other Current Liability')-r['tax']+C('Payroll Liabilities')+C('Sales Tax Payable')
    r['tcl']=r['ap']+r['aint']+r['apo']+r['tax']+r['ocl']
    r['debt']=L('202402')
    r['oltl']=C('Long Term Liabilities')-r['debt']
    r['tltl']=r['debt']+r['oltl']
    r['na']=r['tca']+r['tnca']+r['ic']-r['tcl']-r['tltl']
    r['eq']=C('Total Capital and Reserves')
    return r
if __name__=='__main__':
    cap,acc=bsdict(sys.argv[1]);print(json.dumps({k:round(v/1000) for k,v in model(cap,acc).items()}))
    print([c for c in cap])
