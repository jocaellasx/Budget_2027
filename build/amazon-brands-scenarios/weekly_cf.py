# Weekly cash lines (USD k) by cashflow entity for a scenario, from the Amazon brands ledger
import json,datetime,collections,sys
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
N=sys.argv[1] if len(sys.argv)>1 else '20'
L=json.load(open('/tmp/w/data/ledger.json'));M=json.load(open('/tmp/w/data/monthly_ch.json'))
E={'ONC':['BUG','TRU'],'KGP':['BUZ'],'BOB':['BOB']}
DSO={0:14,1:3,2:50}
d0=datetime.date(2026,12,28); weeks=[d0+datetime.timedelta(days=7*i) for i in range(53)]
def wk_of(d):
    i=(d-d0).days//7
    return i if 0<=i<53 else None
def spread(series_by_day):
    out=[0.0]*53
    for d,v in series_by_day.items():
        i=wk_of(d)
        if i is not None: out[i]+=v
    return out
def month_days(m):
    a=datetime.date(2027,m+1,1); b=datetime.date(2027,m+2,1) if m<11 else datetime.date(2028,1,1)
    return [a+datetime.timedelta(days=k) for k in range((b-a).days)]
def even(monthly,lag=0):
    day=collections.Counter()
    for m,v in enumerate(monthly):
        ds=month_days(m)
        for d in ds: day[d+datetime.timedelta(days=lag)]+=v/len(ds)
    return spread(day)
LINES=["Amazon receipts (net of Amazon fees)","DTC receipts","B2B receipts","Opening receivables collected","Amazon PPC","DTC marketing","B2B marketing","DTC & B2B fulfilment and commissions","Live POs - Balance","Live POs - Freight & Duty","New POs - Deposit","New POs - Balance","New POs - Freight & Duty"]
res={}
for e,bs in E.items():
    R={l:[0.0]*53 for l in LINES}
    for b in bs:
        ch0=M[N][b]; S=L['sc'][N][b]
        f=sum(S['nr'])/sum(ch0[c][m][1] for c in range(len(ch0)) for m in range(12))
        ch=[[[v*f for v in ch0[c][m]] for m in range(12)] for c in range(len(ch0))]
        amz=[ch[0][m][1]+ch[0][m][3]+ch[0][m][4]+ch[0][m][5] for m in range(12)]
        rb=[even(amz,DSO[0]),even([ch[1][m][1] for m in range(12)],DSO[1]),even([ch[2][m][1] for m in range(12)],DSO[2])]
        tgt=sum(amz)+sum(ch[c][m][1] for c in (1,2) for m in range(12))-S['ar'][11]
        k=tgt/sum(sum(w_) for w_ in rb)
        for j in range(3): R[LINES[j]]=[a+c*k for a,c in zip(R[LINES[j]],rb[j])]
        ar0=L['ar0'][b]; R[LINES[3]]=[a+c for a,c in zip(R[LINES[3]],even([ar0]+[0]*11))]
        for i,c in [(4,0),(5,1),(6,2)]: R[LINES[i]]=[a+x for a,x in zip(R[LINES[i]],even([ch[c][m][6] for m in range(12)]))]
        R[LINES[7]]=[a+x for a,x in zip(R[LINES[7]],even([sum(ch[c][m][3]+ch[c][m][4]+ch[c][m][5] for c in (1,2)) for m in range(12)]))]
        R[LINES[8]]=[a-x for a,x in zip(R[LINES[8]],even(S['cash_po']))]
        R[LINES[9]]=[a-x for a,x in zip(R[LINES[9]],even(S['cash_fdl']))]
        R[LINES[10]]=[a-x for a,x in zip(R[LINES[10]],even(S['cash_dep']))]
        R[LINES[11]]=[a-x for a,x in zip(R[LINES[11]],even(S['cash_bal']))]
        R[LINES[12]]=[a-x for a,x in zip(R[LINES[12]],even([f-l for f,l in zip(S['cash_fd'],S['cash_fdl'])]))]
    res[e]=R
wb=Workbook();ws0=wb.active;ws0.title="Summary"
G="3F5A3C";hdrf=PatternFill("solid",fgColor=G);wf=Font(name="Arial",size=9,color="FFFFFF",bold=True);f9=Font(name="Arial",size=9);fb=Font(name="Arial",size=9,bold=True)
nm={'20':'Top 20 SKUs','50':'Top 50 SKUs','100':'Top 100 SKUs','0':'Budget'}[N]
def wkno(i): return 53 if i==0 else i+1
ws0["A1"]=f"Amazon brands, {nm} scenario: weekly cash lines for the cashflow (USD k)";ws0["A1"].font=Font(name="Georgia",size=13,bold=True)
ws0["A2"]="Entities: ONC = Baby Uma + Trunki, KGP = Buzz, BOB = Boba (Amazon brands only, no Tutti). Weeks W/C Monday. Receipts by channel with DSO Amazon 14, DTC 3, B2B 50 days; Amazon receipts net of Amazon commission and FBA fees. Other lines spread evenly within the month.";ws0["A2"].font=f9
r=4
for c,v in enumerate(["USD k","ONC","KGP","BOB","Total"],1):
    x=ws0.cell(r,c,v);x.font=wf;x.fill=hdrf
r+=1
for l in LINES+["Net cash"]:
    ws0.cell(r,1,l).font=fb if l=="Net cash" else f9
    vals=[sum(res[e][l])/1e3 if l!="Net cash" else sum(sum(res[e][k]) for k in LINES)/1e3 for e in E]
    for j,v in enumerate(vals+[sum(vals)],2):
        x=ws0.cell(r,j,round(v,1));x.number_format='#,##0;(#,##0);"-"';x.font=fb if l=="Net cash" else f9
    r+=1
ws0.column_dimensions['A'].width=42
r+=1
for c,v in enumerate(["Reconciliation","ONC","KGP","BOB","Total"],1):
    x=ws0.cell(r,c,v);x.font=wf;x.fill=hdrf
r+=1
def q(e,fn_): return sum(fn_(L['sc'][N][b],b) for b in E[e])/1e3
rec=[("PC3 (as in the scenarios page)",lambda S,b:sum(S['pc3'])),
     ("Stock released",lambda S,b:S['open'][1]-S['inv'][11]),
     ("Receivables released (31-Dec-26 less 31-Dec-27)",lambda S,b:L['ar0'][b]-S['ar'][11]),
     ("Supplier prepayments released",lambda S,b:S['open'][2]-S['pre'][11])]
tot={e:0 for e in E}
for l,fn_ in rec:
    ws0.cell(r,1,l).font=f9;vals=[q(e,fn_) for e in E]
    for e,v in zip(E,vals): tot[e]+=v
    for j,v in enumerate(vals+[sum(vals)],2): x=ws0.cell(r,j,round(v,1));x.number_format='#,##0;(#,##0);"-"';x.font=f9
    r+=1
net={e:sum(sum(res[e][k]) for k in LINES)/1e3 for e in E}
vals=[net[e]-tot[e] for e in E]
ws0.cell(r,1,"Stock sold at NetSuite average cost below budget unit COGS").font=f9
for j,v in enumerate(vals+[sum(vals)],2): x=ws0.cell(r,j,round(v,1));x.number_format='#,##0;(#,##0);"-"';x.font=f9
r+=1;ws0.cell(r,1,"Net cash").font=fb
for j,v in enumerate([net[e] for e in E]+[sum(net.values())],2): x=ws0.cell(r,j,round(v,1));x.number_format='#,##0;(#,##0);"-"';x.font=fb
print('REC',{e:round(tot[e]) for e in E},'resid',[round(v) for v in vals])
for e in E:
    ws=wb.create_sheet(e);ws["A1"]=f"{e}, {nm}, weekly cash (USD k)";ws["A1"].font=Font(name="Georgia",size=12,bold=True)
    ws.cell(3,1,"Week").font=wf;ws.cell(3,1).fill=hdrf;ws.cell(4,1,"W/C").font=wf;ws.cell(4,1).fill=hdrf
    for i,w in enumerate(weeks):
        a=ws.cell(3,i+2,wkno(i));b=ws.cell(4,i+2,w);b.number_format="dd-mmm-yy"
        for x in (a,b): x.font=wf;x.fill=hdrf;x.alignment=Alignment(horizontal="center")
    x=ws.cell(3,55,"FY27");x.font=wf;x.fill=hdrf;ws.cell(4,55).fill=hdrf
    rr=5
    for l in LINES+["Net cash"]:
        ws.cell(rr,1,l).font=fb if l=="Net cash" else f9
        for i in range(53):
            col=ws.cell(rr,i+2).column_letter
            if l=="Net cash": ws.cell(rr,i+2,f"=SUM({col}5:{col}{rr-1})")
            else: ws.cell(rr,i+2,round(res[e][l][i]/1e3,2))
            ws.cell(rr,i+2).number_format='#,##0.0;(#,##0.0);"-"';ws.cell(rr,i+2).font=fb if l=="Net cash" else f9
        ws.cell(rr,55,f"=SUM(B{rr}:BB{rr})").number_format='#,##0;(#,##0);"-"';ws.cell(rr,55).font=fb
        rr+=1
    ws.column_dimensions['A'].width=40;ws.freeze_panes="B5"
    for i in range(2,56): ws.column_dimensions[ws.cell(1,i).column_letter].width=8
import os;os.makedirs('/mnt/project-files/amazon-brands-scenarios/out',exist_ok=True)
fn=f'/mnt/project-files/amazon-brands-scenarios/out/Amazon brands {nm} weekly cash for cashflow.xlsx';wb.save(fn);print(fn)
for e in E: print(e,{l:round(sum(res[e][l])/1e3) for l in LINES}, 'net',round(sum(sum(res[e][l]) for l in LINES)/1e3))
