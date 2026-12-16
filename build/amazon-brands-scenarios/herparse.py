# weekly cash file (xlsx) -> {entity:{line:{week:USDk}}}, same shape as the cashflow's her.json
import openpyxl,json
wb=openpyxl.load_workbook('/mnt/project-files/amazon-brands-scenarios/out/Amazon brands Top 20 SKUs weekly cash for cashflow.xlsx',data_only=True)
H={}
for e in ['ONC','KGP','BOB']:
    ws=wb[e];R=list(ws.iter_rows(values_only=True));W=[c.date().isoformat() if c else None for c in R[3][1:]]
    H[e]={r[0]:{w:float(v or 0) for w,v in zip(W,r[1:]) if w} for r in R[4:] if r[0] and r[0]!='Net cash'}
json.dump(H,open('/tmp/w/data/her_new.json','w'))
