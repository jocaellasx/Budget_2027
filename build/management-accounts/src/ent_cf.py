import json
raw=json.load(open('/tmp/ma/ns/raw.json'))
z=lambda v:[x or 0.0 for x in v]
def add(*a): return [sum(t) for t in zip(*a)]
def neg(a): return [-x for x in a]
ENT={'21':('HTL Holdco Ltd','GBP'),'1':('Heroes Technology Ltd','GBP'),'10':('Heroes Technology (US) LLC','USD'),'11':('Boba Inc','USD'),
'17':('Tutti Frutti Direct Ltd','GBP'),'18':('Tutti Bambini (Xiamen) Ltd','GBP'),'19':('Heroes Australia Pty Ltd','AUD'),'12':('Heroes Iberia S.L.U.','EUR')}
res={}
for sid,d in raw.items():
    S={k:z(v) for k,v in d['S'].items()}; SUB={k:z(v) for k,v in d['SUB'].items()}
    g=lambda k:SUB.get(k,[0.0]*10)
    icr=g('Accounts Receivable|120000 - Intercompany Receivables Total')
    icp=g('Accounts Payable|200100 - Intercompany Payables Total')
    icc=add(g('Other Current Asset|121100 - Intercompany Clearing Account'),g('Other Current Asset|Intercompany Clearing Account (2)'),g('Other Current Asset|IC Netting Clearing Account'))
    inv=add(g('Other Current Asset|120200 - Inventory balance Total'),S['Inventory Asset'])
    L={}
    L['ni']=S['Net Income']
    L['ar']=add(S['Accounts Receivable'],neg(icr),S['Unbilled Receivable'])
    L['inv']=inv
    L['oca']=add(S['Other Current Asset'],neg(g('Other Current Asset|120200 - Inventory balance Total')),neg(icc))
    L['ap']=add(S['Accounts Payable'],neg(icp))
    L['tax']=S['Sales Tax Payable']
    L['ocl']=add(S['Other Current Liabilities'],S['Payroll Liabilities'])
    L['ic']=add(icr,icp,icc)
    L['cfo']=S['Total Operating Activities']
    L['cfi']=S['Total Investing Activities']
    L['cff']=S['Total Financing Activities']
    L['fx']=S['Effect of Exchange Rate on Cash']
    L['net']=S['Net Change in Cash for Period']
    L['end']=S['Cash at End of Period']
    L['beg']=[e-n-f for e,n,f in zip(L['end'],L['net'],L['fx'])]
    chk=[a-b for a,b in zip(add(L['ni'],L['ar'],L['inv'],L['oca'],L['ap'],L['tax'],L['ocl'],L['ic']),L['cfo'])]
    chk2=[a-b for a,b in zip(add(L['cfo'],L['cfi'],L['cff']),L['net'])]
    begns=d['S']['Cash at Beginning of Period']
    print(sid, ENT[sid][0], 'chk ops',max(map(abs,chk)),'chk net',max(map(abs,chk2)),'beg vs ns',[round(a-(b or 0)) for a,b in zip(L['beg'],begns)])
    res[sid]=L
# HTL Holdco manual (inline result)
H={'ni':[-88020.85,-12818.35,-152234.44,-607412.8,-207726.49,1238535.9,-255243.66,15942.71,274514.83,101889.63],
'arIC':[0,0,0,0,0,-1159274.97,125062.32,50025.94,-187877.32,-166758.81],
'oca':[-37520.97,46874.91,167359.32,98314.8,-212143.9,1631.35,39647.78,1631.35,1631.35,1631.35],
'icc':[-19576.16,45243.56,91424.4,96683.45,-213775.25,0,0,0,0,0],
'ap':[142819.72,-31819.16,5259.05,630254.29,461089.42,-368912.85,145005.54,-21372,86520,0],
'icp':[316505.36,0,0,0,213775.25,-493900.61,0,0,0,0],
'tax':[-17277.9,-2237.4,-20383.93,-121156.29,191823.72,248020.57,-319543.81,30086.36,75858.73,-6621.09],
'ocl':[0,0,0,0,-233042.75,43271.89,268690.1,-76198.3,-247851.42,63237.05],
'cfo':[0,0,0,0,0,3271.89,3618.27,116.06,2796.17,-6621.87],
'end':[0,0,0,0,0,3271.89,6890.16,7006.22,9802.39,3180.52]}
L={'ni':H['ni'],'ar':[0]*10,'inv':[0]*10,'oca':[a-b for a,b in zip(H['oca'],H['icc'])],'ap':[a-b for a,b in zip(H['ap'],H['icp'])],
'tax':H['tax'],'ocl':H['ocl'],'ic':add(H['arIC'],H['icc'],H['icp']),'cfo':H['cfo'],'cfi':[0]*10,'cff':[0]*10,'fx':[0]*10,'net':H['cfo'],'end':H['end']}
L['beg']=[e-n for e,n in zip(L['end'],L['net'])]
chk=[a-b for a,b in zip(add(L['ni'],L['ar'],L['inv'],L['oca'],L['ap'],L['tax'],L['ocl'],L['ic']),L['cfo'])]
print('21 chk',max(map(abs,chk)))
res['21']=L
json.dump({'ent':ENT,'cf':res},open('/tmp/ma/ns/entcf.json','w'))
for sid,L in res.items():
    print(sid, ENT[sid], 'YTD ni',round(sum(L['ni'])),'cfo',round(sum(L['cfo'])),'cfi',round(sum(L['cfi'])),'cff',round(sum(L['cff'])),'beg',round(L['beg'][0]),'end',round(L['end'][-1]))
