import csv,json,re,sys,collections
sys.path.insert(0,'/home/user/scr')
from map2 import load,mapline
OLD='/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
NOV='/mnt/user-data/uploads/9217e327-JSPLbychannelmonthlyGBPResults647.csv'
MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
rows=[r for r in csv.DictReader(open(NOV)) if r['Period']=='Nov 2026']
allrows=[r for r in csv.DictReader(open(OLD))]+rows
RAW=json.load(open('/home/user/scr/nov_raw.json'))
MO=10
UNCH=('- None -','No Channel')
def sub_(r): return r['Subsidiary'].split(':')[-1].strip()
def art(a):
    return json.loads(re.search(r'<script type="application/json" id="[a-z]+data">(.*?)</script>',open(f'/home/user/w/{a}/index.html').read(),re.S).group(1))
def lines(rr,brand,line):
    """yield (row, month index, value k GBP in P&L sign) for rows mapping to line"""
    for r in rr:
        if r['Brand']!=brand: continue
        a=r['Account'][:6]
        if not a.isdigit() or a=='400096': continue
        if mapline(int(a),sub_(r))!=line: continue
        v=float(r['Sum of Amount in GBP'] or 0)/1000
        if line=='Net revenue': v=-v if a[:3] in('401','402') else v
        else: v=-v
        yield r,MON.index(r['Period'][:3]),v
def plblock(brand,d):
    rr=rows
    if brand=='SMO': rr=[r for r in rows if not (sub_(r)=='HEROES TECHNOLOGY (US) LLC' and r['Account'][:6].isdigit() and mapline(int(r['Account'][:6]),sub_(r))=='Audit & Tax Compliance')]
    ns=load(rr,brand);res=RAW[brand]['res_oct'];out={}
    for k in d['pl']:
        rf=d['pl'][k]['26'];v=ns.get(k,[0]*12)[MO]
        if k in('Salaries','Office'): v+=res.get(k,0)
        out[k]=[round(x,4) for x in rf[:MO]]+[round(v,4),0]
    return out
def rows_of(dd): return [list(k)+[round(x,4) for x in v] for k,v in dd.items()]
z=lambda:[0.0]*12
# ---- TB
d=art('tb');REG={};REGN={}
for b,ent,name,sc,rg,amt in json.load(open('/mnt/project-files/tb-artifact/src/regmap.json')):
    if b=='TUT': REG[(ent,name,sc)]=rg;REGN.setdefault(name,rg)
DEF={'BOBA INC':'US','HEROES AUSTRALIA PTY LTD':'AU','TUTTI BAMBINI (XIAMEN) LTD':'ROW','TUTTI FRUTTI DIRECT LIMITED':'GB','ONCO GROUP LIMITED':'GB'}
RG={'GB':'UK','EU':'Europe','US':'US & other','ROW':'US & other','AU':'Australia','?':'UK'}
NATP={'BOOTS':'Boots','SMYTH':'Smyths','JOHNL':'John Lewis','DUNEL':'Dunelm','SHOPD':'Very','ARGOS':'Argos','COSTC':'Costco','NEXTP':'Next','ASDAS':'Asda','EBEBE':'Ebebek','ROBER':'Robert Dyas','THEEN':'The Entertainer','HALFO':'Halfords','TESCO':'Tesco'}
def cell(sc,rg):
  if sc=='Marketplace : Amazon 3P':return 'Amazon'
  if sc.startswith('DTC') or (sc=='Marketplace : Other' and rg=='ROW'):return 'DTC'
  if sc in('- None -','Intercompany') and rg in('GB','?'):return 'Other'
  return 'Wholesale'
def tbk(r):
    ent=sub_(r);name=r['Name'];sc=r['Sale Channel']
    rg=REG.get((ent,name,sc)) or REGN.get(name) or ('ROW' if sc=='B2B  : Distributors' else DEF.get(ent,'GB'))
    reg=RG[rg];c=cell(sc,rg)
    if c=='Amazon': cu={'UK':'Amazon UK','Europe':'Amazon EU','US & other':'Amazon US','Australia':'Amazon US'}[reg];ch='Amazon'
    elif c=='DTC': cu={'UK':'Website UK','Australia':'Website Australia','US & other':'Tmall China','Europe':'Website UK'}[reg];ch='DTC'
    elif c=='Other': cu='Unallocated';ch='Other'
    else:
      if reg=='UK':
        if sc in ('B2B  : Nationals','B2B  : Big Box'):
          ch='Nationals';cu='Wayfair UK' if name.startswith('WAYFA') else NATP.get(name[:5],'Other nationals')
        else: cu='Independents';ch='Independents'
      elif reg=='Australia': cu='Baby Bunting (AU)' if name.startswith('BABYB') else 'Export AU';ch='Export B2B'
      elif reg=='Europe': cu='Export EU';ch='Export B2B'
      else: cu='Export US' if rg=='US' else 'Export ROW';ch='Export B2B'
    if ch=='Other': ch='Independents'
    if reg!='UK' and ch in('DTC','Amazon'): ch='Export digital'
    return (cu,ch,reg)
def brand_rev(d,brand,keyf,fixexpo=False):
    rf=collections.defaultdict(z);act=collections.defaultdict(z);cg=collections.defaultdict(z)
    for a in d['a26']:
        k=(a[0],a[1],a[2])
        for i in range(12): rf[k][i]+=a[3+i]
        for i in range(MO): act[k][i]+=a[3+i]
    nsnr=collections.defaultdict(z)
    for r,i,v in lines(rows,brand,'Net revenue'): act[keyf(r)][i]+=v
    for r,i,v in lines(allrows,brand,'Net revenue'): nsnr[keyf(r)][i]+=v
    for r,i,v in lines(allrows,brand,'Cost of goods'):
        if r['Sale Channel'] in UNCH: continue
        cg[keyf(r)][i]+=v
    if fixexpo:
        E=('Expos AU','DTC','Australia');W=('Website AU','DTC','Australia')
        e=rf[E][MO];act[E][MO]+=e;act[W][MO]-=e
        for i in range(MO+1):
            t=nsnr[W][i]
            if abs(t)>1e-6:
                x=cg[W][i]*act[E][i]/t;cg[E][i]+=x;cg[W][i]-=x
    return rf,act,cg
rf,act,cg=brand_rev(d,'TUT',tbk)
tb={'mo':MO,'pl':plblock('TUT',d),'rf':rows_of(rf),'act':rows_of(act),'cg':rows_of(cg)}
# ---- ILT
d=art('ilt')
def iltk(r):
    sub=sub_(r); n=r['Name']; ch=r['Sale Channel']
    if sub=='TUTTI FRUTTI DIRECT LIMITED':
        return ('Website UK','DTC','UK') if ch.startswith('DTC') else ('UK wholesale','Wholesale','UK')
    if 'Bunting' in n or (n=='- None -' and 'Big Box' in ch): return ('Baby Bunting','Wholesale','Australia')
    if ch.startswith('DTC') or n.startswith('SHOPI016') or n.startswith('CUSTR'): return ('Website AU','DTC','Australia')
    if n.startswith('BABYK'): return ('Baby Kingdom','Wholesale','Australia')
    if 'Distributors' in ch or n.startswith('RECLI') or n.startswith('SUNBE'): return ('International distributors','Wholesale','Australia')
    if n=='- None -' and ch=='- None -': return ('Inventory adjustments','Other','Australia')
    return ('AU independents','Wholesale','Australia')
rf,act,cg=brand_rev(d,'ILT',iltk,True)
ilt={'mo':MO,'pl':plblock('ILT',d),'rf':rows_of(rf),'act':rows_of(act),'cg':rows_of(cg)}
# ---- SMO
S=json.load(open('/home/user/w/smo/smo_data.json'));g=S['gbp']
CIM=json.load(open('/home/user/scr/smo_cim_nr.json'))
def smok(r):
    sc=r['Sale Channel'];n=r['Name']
    if 'Amazon' in sc: return ('Amazon','Amazon','')
    if sc.startswith('DTC'): return ('DTC','DTC','')
    if sc=='- None -' and n=='- None -': return ('Unallocated','Other','')
    cu='Babylist' if n.startswith('BABYL') else 'Target' if n.startswith('TARGE') else 'Walmart' if n.startswith('WALMA') else 'Other wholesale'
    return (cu,'Wholesale','')
fxm=[S['pl']['Net revenue']['26'][i]/g['pl']['Net revenue']['26'][i] for i in range(12)]
ns=collections.defaultdict(z);cgg=collections.defaultdict(z)
for r,i,v in lines(allrows,'SMO','Net revenue'): ns[smok(r)][i]+=v
for r,i,v in lines([r for r in allrows if r['Sale Channel'] not in UNCH],'SMO','Cost of goods'): cgg[smok(r)][i]+=v
def smo_rows(cur):
    src=S['ch26'] if cur=='USD' else g['ch26'];f=(lambda i:fxm[i]) if cur=='USD' else (lambda i:1)
    rf=collections.defaultdict(z);act=collections.defaultdict(z);cg=collections.defaultdict(z)
    W=[k for k in ns if k[1]=='Wholesale']
    for i in range(12):
        for c in ('Amazon','DTC'): rf[(c,c,'')][i]=src[c][i]
        if i<MO:
            tw=sum(ns[k][i] for k in W)
            for k in W: rf[k][i]=src['Wholesale'][i]*ns[k][i]/tw if tw else 0
        else:
            fx=1 if cur=='USD' else fxm[i]
            for cu,keys in (('Babylist',['Babylist']),('Target',['Target']),('Walmart',['Walmart']),('Other wholesale',['All other B2B','Other B2B'])):
                rf[(cu,'Wholesale','')][i]=sum(CIM[x][i] for x in keys)/fx
            for c in ('Amazon','DTC'): rf[(c,c,'')][i]=CIM[c][i]/fx
    for k,v in rf.items():
        for i in range(MO): act[k][i]=v[i]
    for k,v in ns.items(): act[k][MO]=v[MO]*f(MO)
    for k,v in cgg.items():
        for i in range(MO+1): cg[k][i]=v[i]*f(i)
    return {'rf':rows_of(rf),'act':rows_of(act),'cg':rows_of(cg)}
plg=plblock('SMO',g)
plu={k:[round(x,4) for x in S['pl'][k]['26'][:MO]]+[round(plg[k][MO]*fxm[MO],4),0] for k in S['pl']}
smo={'mo':MO,'pl':plu,**smo_rows('USD')};smo_gbp={'mo':MO,'pl':plg,**smo_rows('GBP')}
# checks
for nm,A in (('tb',tb),('ilt',ilt),('smo',smo),('smo_gbp',smo_gbp)):
    s=lambda key,i:sum(r[3+i] for r in A[key])
    print(nm,'Nov rf',round(s('rf',MO),1),'act',round(s('act',MO),1),'pl',round(A['pl']['Net revenue'][MO],1),'| cg Nov',round(s('cg',MO),1),'pl',round(A['pl']['Cost of goods'][MO],1),'| Oct act',round(s('act',9),1),'rf',round(s('rf',9),1))
json.dump({'tb':tb,'ilt':ilt,'smo':smo,'smo_gbp':smo_gbp},open('/home/user/scr/avr.json','w'))
