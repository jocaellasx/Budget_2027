import json,re,sys,os
W='/home/user/w'
AV=open(f'{W}/avr.js').read()
def rep(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a[:60],s.count(a));return s.replace(a,b)
def common(s,tabname,dims,adapter):
    s=rep(s,'const st={','const AVR_Y="26";\nconst st={avr:{dim:"ch",ox:false},')
    s=re.sub(r'(const TABS=\[.*?)\];',lambda m:m.group(1)+f',["avr","{tabname}"]];',s,count=1)
    s=rep(s,'function render(){if(!D)return;pal();({','function render(){if(!D)return;pal();({avr:renderAVR,')
    s=rep(s,'</head>','<style>tr.n td:first-child{padding-left:18px}table.avr th.pc,table.avr td.pc{color:var(--mut);font-size:12px}table.avr tr.cat td{font-weight:600}</style></head>')
    i=s.index('function render(){if(!D)return;')
    s=s[:i]+AV+f'\nconst AVR_DIMS={json.dumps(dims)};\n'+adapter+'\n'+s[i:]
    return s
TB_AD='const AVR_CHO=CHS,AVR_RGO=RGS;'
SMO_AD='const AVR_CHO=["Wholesale","Amazon","DTC","Other"],AVR_RGO=[];'
def build(b,avr,avr_gbp=None):
    s=open(f'{W}/{b}/index.html').read()
    if b=='tb':
        s=common(s,'Actuals vs RF',[["ch","Channel"],["cu","Customer"],["rg","Region"]],TB_AD)
        m=re.search(r'(<script type="application/json" id="tbdata">)(.*?)(</script>)',s,re.S);d=json.loads(m.group(2));d['avr']=avr
        s=s[:m.start(2)]+json.dumps(d,separators=(',',':'))+s[m.end(2):]
        return s,None
    if b=='ilt':
        s=common(s,'Actuals vs RF',[["ch","Channel"],["cu","Customer"],["rg","Region"]],TB_AD)
        s=rep(s,'  return o}\n','  if(o.avr){Object.keys(o.avr.pl).forEach(k=>{o.avr.pl[k]=o.avr.pl[k].map((v,i)=>v*f["26"][i])});["rf","act","cg"].forEach(q=>(o.avr[q]||[]).forEach(r=>{for(let i=0;i<12;i++)r[3+i]*=f["26"][i]}))}\n  return o}\n')
        m=re.search(r'(<script type="application/json" id="iltdata">)(.*?)(</script>)',s,re.S);d=json.loads(m.group(2));d['avr']=avr
        s=s[:m.start(2)]+json.dumps(d,separators=(',',':'))+s[m.end(2):]
        return s,None
    if b=='smo':
        s=common(s,'Actuals vs RF',[["ch","Channel"],["cu","Customer"]],SMO_AD)
        s=rep(s,'if(!DU)DU={pl:D.pl,','if(!DU)DU={avr:D.avr,pl:D.pl,')
        s=rep(s,'DU.g={pl:D.gbp.pl,','DU.g={avr:D.gbp.avr,pl:D.gbp.pl,')
        d=json.load(open(f'{W}/smo/smo_data.json'));d['avr']=avr;d['gbp']['avr']=avr_gbp
        return s,d
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True)
    A=json.load(open(sys.argv[2]))
    for b in ['tb','ilt','smo']:
        s,d=build(b,A[b],A.get('smo_gbp'))
        os.makedirs(f'{out}/{b}',exist_ok=True)
        for ch in ['−','–','—']: assert ch not in AV
        open(f'{out}/{b}/index.html','w').write(s)
        if d is not None: json.dump(d,open(f'{out}/{b}/smo_data.json','w'),separators=(',',':'))
    print('ok')
