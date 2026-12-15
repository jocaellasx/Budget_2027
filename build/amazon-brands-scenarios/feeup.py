# Amazon fulfilment fees +5% (Joanna 15-dec): applied in the model to Amazon channel Fulfilment (incl FBA storage)
import json,pickle,shutil,os
UP=0.05
src='/tmp/w/data/amz_prefee.json'
if not os.path.exists(src): shutil.copy('/tmp/w/data/amz.json',src)
D=json.load(open(src))
# Original budget (before Amazon fee rise and revenue cut) by brand, vector [u,nr,cogs,comm,ful,fba,mkt], USD
ORIG={}
for s_ in D['skus']:
    o=ORIG.setdefault(s_['b'],[0]*7)
    for c in s_['ch']:
        for i in range(7): o[i]+=c[i]
for b_,o_ in D['nb'].items():
    o=ORIG.setdefault(b_,[0]*7)
    for c in o_['ch']:
        for i in range(7): o[i]+=c[i]
    for i,x in enumerate(o_['adj']): o[i+1]+=x
hid,un,info,MET=pickle.load(open('/tmp/w/data/alloc.pkl','rb'))
SEG={'Boba':'BOB','Baby Uma Group':'BUG','Trunki':'TRU','Buzz':'BUZ'}
idx={(s['b'],s['id']):s for s in D['skus']}
tot=0
for (seg,h,ch),v in hid.items():
    if ch!='Amazon' or seg not in SEG: continue
    s=idx.get((SEG[seg],h))
    if not s: continue
    ful=sum(v[5])-sum(v[6]); fba=sum(v[6])
    s['ch'][0][4]=round(s['ch'][0][4]+UP*ful); s['ch'][0][5]=round(s['ch'][0][5]+UP*fba)
    for m in range(12): s['m'][m][1]=round(s['m'][m][1]+UP*v[5][m])
    tot+=UP*sum(v[5])
# Revenue cut 25% for team reduction (Joanna 15-dec): all SKUs, all lines and units, all FY27 scenarios
CUT=json.load(open('/tmp/w/data/cut.json'))  # by brand: 2026 trend (NetSuite May-Oct yoy) + 15% team, vs budget; Trunki team only
for s in D['skus']:
    k=1-CUT[s['b']]
    s['ch']=[[round(x*k) for x in c] for c in s['ch']]
    s['m']=[[round(x*k) for x in mm] for mm in s['m']]
# Region copies (Joanna 15-dec: filter EU & UK / US & Other): brand|E, brand|U with budget region shares by SKU, channel, metric
HR=pickle.load(open('/tmp/w/data/hidR.pkl','rb'));hid=pickle.load(open('/tmp/w/data/alloc2.pkl','rb'))[0];RSEG={v:k for k,v in SEG.items()};CHN={0:'Amazon',1:'DTC',2:'Wholesale'}
JM=[0,2,3,4,None,6,7]
def rsh(seg,h,c,rg,j,months=range(12)):
    base=hid.get((seg,h,c));x=HR.get((seg,h,c,rg))
    if not base or not x: return 0.0 if base else 0.5
    if j is None:
        num=sum(x[5][m]-x[6][m] for m in months);den=sum(base[5][m]-base[6][m] for m in months)
    else:
        num=sum(x[j][m] for m in months);den=sum(base[j][m] for m in months)
    return num/den if abs(den)>1e-9 else 0.0
def expand(DD):
    new=[]
    for s_ in DD['skus']:
        seg=RSEG[s_['b']]
        for rg in 'EU':
            c_=dict(s_);c_['b']=s_['b']+'|'+rg;c_['id']=s_['id']+'|'+rg
            c_['ch']=[[round(s_['ch'][ci][i]*rsh(seg,s_['id'],CHN[ci],rg,JM[i])) for i in range(7)] for ci in range(len(s_['ch']))]
            mm=[]
            for m in range(12):
                tn=sum((hid.get((seg,s_['id'],CHN[ci])) or [[0]*12]*12)[2][m] for ci in range(3));tp=sum((hid.get((seg,s_['id'],CHN[ci])) or [[0]*12]*12)[8][m] for ci in range(3))
                rn=sum((HR.get((seg,s_['id'],CHN[ci],rg)) or [[0]*12]*12)[2][m] for ci in range(3));rp=sum((HR.get((seg,s_['id'],CHN[ci],rg)) or [[0]*12]*12)[8][m] for ci in range(3))
                mm.append([round(s_['m'][m][0]*(rn/tn if tn else 0.5)),round(s_['m'][m][1]*(rp/tp if tp else 0.5))])
            c_['m']=mm;new.append(c_)
    DD['skus']+=new
    for b in list(DD['nb']):
        for rg in 'EU': DD['nb'][b+'|'+rg]=json.loads(json.dumps(DD['nb'][b]))
    for cu in DD['f26']:
        for b in list(DD['f26'][cu]):
            o=DD['f26'][cu][b]
            for rg in 'EU': DD['f26'][cu][b+'|'+rg]={'m':[[0]*len(x) for x in o['m']],'ch':[0]*len(o['ch'])}
expand(D)
P0=json.load(open(src));
expand(P0)
for b in ['BOB','BUG','TRU','BUZ']:
    for rg in 'EU':
        o=ORIG.setdefault(b+'|'+rg,[0]*7)
        for s_ in P0['skus']:
            if s_['b']==b+'|'+rg:
                for c in s_['ch']:
                    for i in range(7): o[i]+=c[i]
D['feeup']=UP;D['orig']=ORIG;D['cut']=CUT
json.dump(D,open('/tmp/w/data/amz.json','w'),separators=(',',':'))
print('pc3 delta',round(tot))
