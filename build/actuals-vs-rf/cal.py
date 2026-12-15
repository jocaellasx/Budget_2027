import csv,json,re,sys,collections
m={int(k):v for k,v in json.load(open('/home/user/scr/accmap.json')).items()}
CAP={'Net Revenue':'Net revenue','Inventory Cost':'Cost of goods','Comission Cost':'Channel commissions','Fulfillment Cost':'Fulfilment','FBA Storage & Removal fees':'FBA storage and other','Marketing Cost':'Marketing','3PL Warehousing':'3PL & Warehouse','Staff Related Cost':'Salaries','Professional & Consultancy Cost':'Professional & Consultancy','Audit & Tax Compliance':'Audit & Tax Compliance','Other Non-allocated COGS':'Other Non-allocated COGS','Systems & Software Cost':'Systems & Software','Office Cost':'Office','Insurance':'Insurance','New Product Development':'New Product Development','Travel & Entertainment':'Travel & Entertainment','Group Marketing & Branding Cost':'Other Marketing','Group Marketing & PR':'Other Marketing','Bank charges':'Bank Charges','Miscellaneous':'Other Cost','Other Cost':'Other Cost'}
MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
def load(path,brand):
    out=collections.defaultdict(lambda:[0.0]*12);unm=collections.Counter()
    for r in csv.DictReader(open(path)):
        if r['Brand']!=brand:continue
        mo=MON.index(r['Period'][:3])
        if not r['Account'][:6].isdigit(): unm[r['Account'][:20]]+=float(r['Sum of Amount in GBP'] or 0);continue
        a=int(r['Account'][:6]);v=float(r['Sum of Amount in GBP'] or 0)
        cap=m.get(a);ln=CAP.get(cap)
        if not ln: unm[(cap)]+=v;continue
        out[ln][mo]+= v if ln=='Net revenue' else -v
    return out,unm
if __name__=='__main__':
    brand,art=sys.argv[1],sys.argv[2]
    s=open(f'/home/user/w/{art}/index.html').read()
    d=json.loads(re.search(r'<script type="application/json" id="[a-z]+data">(.*?)</script>',s,re.S).group(1))
    o,u=load('/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02',brand)
    for k in d['pl']:
        a=[x/1000 for x in o.get(k,[0]*12)][:10];b=d['pl'][k]['26'][:10]
        print(f"{k:28s} NS {sum(a):9.1f}  RF {sum(b):9.1f}  diff {sum(a)-sum(b):8.1f}  | Oct {a[9]:7.1f} {b[9]:7.1f}")
    print({k:round(v/1000,1) for k,v in u.items()})
