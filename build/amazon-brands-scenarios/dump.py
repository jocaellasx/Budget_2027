import openpyxl,sys,pickle,os
f=sys.argv[1]; out=sys.argv[2]; sheets=sys.argv[3:]
wb=openpyxl.load_workbook(f,read_only=True,data_only=True)
d={}
for s in sheets:
    if s not in wb.sheetnames: continue
    ws=wb[s]; rows=[]
    for r in ws.iter_rows(values_only=True):
        rows.append(r)
    # trim trailing empty
    while rows and all(v is None for v in rows[-1]): rows.pop()
    d[s]=rows; print(s,len(rows),max((len(r) for r in rows),default=0),flush=True)
pickle.dump(d,open(out,'wb'))
