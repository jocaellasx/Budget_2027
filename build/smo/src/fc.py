import json,copy,re,sys
OUT='/home/user/w/out/smo'
d=json.load(open(f'{OUT}/smo_data.json'))
b=copy.deepcopy(d['bud'])
MK=6+4*12
def mk(r): return -sum(r[MK:MK+12])
# 1) Target Wave: January order -> February (all measures)
n=0
for r in b:
    if r[0]=='Wave' and r[4]=='Target':
        for k in range(8):
            j=6+k*12;r[j+1]+=r[j];r[j]=0
        n+=1
assert n==1
tot0=sum(mk(r) for r in d['bud'])
BR=632/3
T={'Amazon':474.983+BR,'DTC':773.909+BR}
def scale(rows,target):
    s=sum(mk(r) for r in rows)
    for r in rows:
        for i in range(12): r[MK+i]*=target/s
for ch,t in T.items(): scale([r for r in b if r[2]==ch],t)
bl=[r for r in b if r[2]=='Wholesale' and r[4]=='Babylist']
scale([r for r in bl if mk(r)>0],170.749)
for r in bl:
    if mk(r)<=0:
        for i in range(12): r[MK+i]=0
ws=[r for r in b if r[2]=='Wholesale']
for r in ws:
    if r[4]!='Babylist':
        for i in range(12): r[MK+i]=0
rest=140+BR
nrt=sum(max(r[6+i],0) for r in ws for i in range(12))
for r in ws:
    for i in range(12): r[MK+i]-=rest*max(r[6+i],0)/nrt
oth=[r for r in b if r[2] not in('Amazon','DTC','Wholesale')]
scale([r for r in oth if mk(r)>0],tot0-sum(mk(r) for r in b if r[2] in('Amazon','DTC','Wholesale')))
import collections
c=collections.Counter()
for r in b: c[r[2]]+=mk(r)
print({k:round(v,3) for k,v in c.items()},'total',round(sum(c.values()),3),'budget',round(tot0,3))
cu=collections.Counter()
for r in b:
    if r[2]=='Wholesale': cu[r[4]]+=mk(r)
print({k:round(v,1) for k,v in cu.items() if abs(v)>0.05})
d['fcb']=[[round(x,4) if isinstance(x,float) else x for x in r] for r in b]
# forecast P&L = budget P&L + (forecast rows - budget rows)
LN={0:'Net revenue',1:'Cost of goods',2:'Channel commissions',3:'Fulfilment',4:'Marketing'}
F=d['fx']
def fcpl(pl,f):
    o=copy.deepcopy(pl)
    for k,ln in LN.items():
        for i in range(12):
            dl=sum(r[6+k*12+i] for r in d['fcb'])-sum(r[6+k*12+i] for r in d['bud'])
            o[ln]['27'][i]+=dl/f
    return o
d['fcpl']=fcpl(d['pl'],1);d['gbp']['fcpl']=fcpl(d['gbp']['pl'],F)
print('fc NR',round(sum(d['fcpl']['Net revenue']['27']),1),'Jan/Feb',round(d['fcpl']['Net revenue']['27'][0],1),round(d['fcpl']['Net revenue']['27'][1],1),'mkt',round(sum(d['fcpl']['Marketing']['27']),1))
json.dump(d,open(f'{OUT}/smo_data.json','w'),separators=(',',':'))
s=open(f'{OUT}/index.html').read()
def rep(a,bb,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:50],s.count(a));s=s.replace(a,bb)
P=open('/home/user/fc/page.js').read().split('\n//--\n')
NAV,ROUTE,APPLY,RENDER,CSS=P
rep('const st={','const st={ver:"bud",')
rep('const MON=[','const VERS=[["bud","Budget 2027"],["fc","Forecast 2027"]];\nconst MON=[')
i=s.index('function nav(){');j=s.index('\n',i)
s=s[:i]+NAV.strip()+s[j:]
rep('function route(){const h=(location.hash||"").slice(1);st.tab=TABS.some(t=>t[0]===h)?h:"plan";nav();render()}',ROUTE.strip())
rep('if(c==="USD"){Object.assign(D,DU);return}','if(c==="USD"){applyData();return}')
rep(' Object.assign(D,DU.g)}',' applyData()}\n'+APPLY.strip())
rep('function render(){if(!D)return;pal();({',RENDER.strip()+'\nfunction rend0(){({')
rep('<nav><div class="in" id="nav"></div></nav>','<nav><div class="vbar"><div class="in" id="vnav"></div></div><div class="in" id="nav"></div></nav>')
rep('</head>',CSS.strip()+'</head>')
for ch in ['−','–','—']: assert ch not in ''.join(P)
open(f'{OUT}/index.html','w').write(s)
print('ok')
