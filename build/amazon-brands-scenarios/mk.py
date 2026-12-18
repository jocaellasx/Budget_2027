import json
DD=json.load(open('/tmp/w/data/amz.json'));DD['L']=json.load(open('/tmp/w/data/ledger.json'))
_N=json.load(open('/tmp/w/data/ledger_nolist.json'));_rk={x['id']:(x['r'],x['b']) for x in DD['skus']};_nh={}
for _n in ['100','50','20']:
    _nh[_n]={}
    for _h,_l in _N['sku'].items():
        if 'p' not in _l or _h not in _rk: continue
        _r,_b=_rk[_h]
        if _r>int(_n): continue
        _v=_nh[_n].setdefault(_b,[0]*7)
        for _c in _l['p'][_n]:
            for _i in range(7): _v[_i]+=_c[_i]
DD['L']['nolist']=_nh;DD['L']['lk']=0.5
_L28=json.load(open('/tmp/w/data/ledger28.json'));DD['L28']={}
for _n,_bb in _L28['sc'].items():
    DD['L28'][_n]={}
    for _b,_A in _bb.items():
        DD['L28'][_n][_b]={k:[round(x) for x in _A[k]] for k in ['nr','pc3','dem','sal','inv','ar','pre','cash_po','cash_dep','cash_bal','cash_fd']}
        DD['L28'][_n][_b]['p28']=_A['p28']
DD['ENT']=json.load(open('/tmp/w/data/ent.json'))
DD['INV']=json.load(open('/tmp/w/data/inv.json'))
DD['f26']=json.load(open('/tmp/w/data/f26act.json'))['f26']
DD['CS']=json.load(open('/tmp/w/data/covsens.json'))
d=json.dumps(DD,separators=(',',':')).replace('<','\\u003c')
h=open('/tmp/w/web/head.html').read();a=open('/tmp/w/web/app.js').read()
html=h+'<script>const D='+d+';</script>\n<script>\n'+a+'\n</script>\n</body>\n</html>\n'
for ch in ['−','–','—']:
    assert ch not in html,repr(ch)
open('/tmp/w/web/index.html','w').write(html)
print(len(html))
