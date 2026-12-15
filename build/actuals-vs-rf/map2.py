import csv,json,re,sys,collections
sys.path.insert(0,'/home/user/scr')
from cal import m,CAP,MON
CENTRAL={'HEROES TECHNOLOGY LTD','HTL HOLDCO LIMITED'}
EXC_CENTRAL={'Audit & Tax Compliance','Insurance','Systems & Software','Professional & Consultancy'}
def mapline(a,sub):
    ln=CAP.get(m.get(a))
    if a==551011: ln='Marketing'
    if ln=='FBA storage and other': ln='Fulfilment'
    if ln in EXC_CENTRAL and sub in CENTRAL: return None
    if a==600002 and sub=='TUTTI FRUTTI DIRECT LIMITED': return None
    return ln
def sign(a,ln,v): 
    if ln=='Net revenue': return -v if str(a)[:3] in('401','402') else v
    return -v
def load(rows,brand):
    out=collections.defaultdict(lambda:[0.0]*12)
    for r in rows:
        if r['Brand']!=brand or not r['Account'][:6].isdigit():continue
        a=int(r['Account'][:6]);sub=r['Subsidiary'].split(':')[-1].strip();ln=mapline(a,sub)
        if not ln:continue
        out[ln][MON.index(r['Period'][:3])]+=sign(a,ln,float(r['Sum of Amount in GBP'] or 0))/1000
    return out
if __name__=='__main__':
    brand,art=sys.argv[1],sys.argv[2]
    if art=='smo': d=json.load(open('/home/user/w/smo/smo_data.json'))['gbp']
    else:
        s=open(f'/home/user/w/{art}/index.html').read()
        d=json.loads(re.search(r'<script type="application/json" id="[a-z]+data">(.*?)</script>',s,re.S).group(1))
    o=load(csv.DictReader(open('/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02')),brand)
    for k in d['pl']:
        a=o.get(k,[0]*12)[:10];b=d['pl'][k]['26'][:10]
        print(f"{k:28s} NS {sum(a):9.1f} RF {sum(b):9.1f} d {sum(a)-sum(b):7.1f} |",' '.join(f"{x-y:6.1f}" for x,y in zip(a,b)))
    print([k for k in o if k not in d['pl']])
