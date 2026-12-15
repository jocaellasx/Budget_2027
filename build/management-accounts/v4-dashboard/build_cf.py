import json
P=json.load(open('pl.json'));D=json.load(open('/tmp/ma/ns2/data2.json'))
BS=D['bs'];BSM=D['bsm'];C=D['cf']
d=lambda k,m,p:BS[m][k]-BS[p][k]
cf={k:[] for k in ['ebd','adj','exc','ar','inv','oca','ap','oap','tax','cfo','capex','int','debt','oth','net','open','close','borr']}
for i in range(10):
    m='2026-%02d'%(i+1);p=BSM[BSM.index(m)-1]
    ebd=P['CONSO']['ebitda']['rf'][i]
    r=dict(ebd=ebd,adj=C['ebitda'][i]-ebd,exc=C['exc'][i],ar=-d('ar',m,p),inv=-d('inv',m,p),oca=-d('oca',m,p),ap=d('ap',m,p),oap=d('apo',m,p)+d('ocl',m,p),tax=C['tax'][i],capex=C['capex'][i],int=C['int'][i]+d('aint',m,p),debt=d('tltl',m,p),oth=C['oth'][i],net=C['net'][i],open=C['open'][i],close=C['close'][i],borr=BS[m]['tltl']+BS[m]['aint'])
    wc=r['ar']+r['inv']+r['oca']+r['ap']+r['oap']
    assert abs(wc-C['wc'][i])<5,(i,wc,C['wc'][i])
    r['cfo']=r['ebd']+r['adj']+r['exc']+wc+r['tax']
    chk=r['cfo']+r['capex']+r['int']+r['debt']+r['oth']-r['net']
    assert abs(chk)<5,(i,chk)
    for k in cf: cf[k].append(round(r[k],2))
print({k:round(sum(v)/1000) for k,v in cf.items()})
print('borr',[round(x/1000) for x in cf['borr']])
print('bs keys tltl,aint,debt', [round(BS['2026-10'][k]/1000) for k in ('tltl','aint','debt','oltl','cash')])
ent=[]
for e in D['ent']:
    fx=e['fx'];c=e['cf']
    g={k:[round(v*fx[i],2) for i,v in enumerate(c[k])] for k in c}
    ent.append({'id':e['id'],'name':e['name'],'cur':e['cur'],'cf':g})
    print(e['name'],list(c.keys()))
json.dump({'cf':cf,'ent':ent},open('cf.json','w'))
