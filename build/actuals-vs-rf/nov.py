import csv,json,re,sys
sys.path.insert(0,'/home/user/scr')
from map2 import load
OLD='/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
NOV='/mnt/user-data/uploads/9217e327-JSPLbychannelmonthlyGBPResults647.csv'
rows=[r for r in csv.DictReader(open(OLD))]+[r for r in csv.DictReader(open(NOV)) if r['Period']=='Nov 2026']
out={}
for brand,art in [('TUT','tb'),('ILT','ilt'),('SMO','smo')]:
    if art=='smo': d=json.load(open('/home/user/w/smo/smo_data.json'))['gbp']
    else: d=json.loads(re.search(r'<script type="application/json" id="[a-z]+data">(.*?)</script>',open(f'/home/user/w/{art}/index.html').read(),re.S).group(1))
    o=load(rows,brand)
    print('###',brand)
    res={}
    for k in d['pl']:
        a=o.get(k,[0]*12);b=d['pl'][k]['26']
        res[k]=b[9]-a[9]
        print(f"{k:28s} Oct NS {a[9]:8.1f} RF {b[9]:8.1f} | Nov NS {a[10]:8.1f} RF {b[10]:8.1f}")
    out[brand]={'ns':{k:v for k,v in o.items()},'res_oct':res}
json.dump(out,open('/home/user/scr/nov_raw.json','w'))
