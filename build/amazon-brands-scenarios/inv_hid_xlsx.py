# HID-level aged inventory (Joanna 17-dic): no demand/risk; Summary filterable by region, location type, warehouse and age
import json
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter as CL
from openpyxl.worksheet.datavalidation import DataValidation
I=json.load(open('/tmp/w/data/inv.json'))
BN={'BOB':'Boba','BUG':'Baby Uma','TRU':'Trunki','BUZ':'Buzz'}
AGE=['0-3 months','3-6 months','6-12 months','12-24 months','Over 24 months']
wb=Workbook();H=Font(name='Arial',bold=True,color='FFFFFF',size=9);F=PatternFill('solid',fgColor='3F5A3C');T=Font(name='Georgia',size=13,bold=True)
NUM='#,##0;(#,##0);"-"'
def sheet(ws,title,sub,hdr,rows,fmt):
    ws['A1']=title;ws['A1'].font=T;ws['A2']=sub;ws['A2'].font=Font(name='Arial',italic=True,size=9)
    for j,h in enumerate(hdr,1):
        c=ws.cell(4,j,h);c.font=H;c.fill=F;c.alignment=Alignment(wrap_text=True,vertical='center')
    for i,r in enumerate(rows,5):
        for j,v in enumerate(r,1):
            c=ws.cell(i,j,v);c.font=Font(name='Arial',size=9)
            if j in fmt:c.number_format=fmt[j]
    tr=5+len(rows);ws.cell(tr,1,'Total').font=Font(name='Arial',size=9,bold=True)
    for j,f in fmt.items():
        if f==NUM:
            L=CL(j);c=ws.cell(tr,j,f'=SUBTOTAL(9,{L}5:{L}{tr-1})');c.number_format=NUM;c.font=Font(name='Arial',size=9,bold=True)
    ws.freeze_panes='C5';ws.auto_filter.ref=f"A4:{CL(len(hdr))}{tr-1}"
    ws.row_dimensions[4].height=42;ws.sheet_view.showGridLines=False
    for j in range(1,len(hdr)+1):ws.column_dimensions[CL(j)].width=12
    ws.column_dimensions['A'].width=20;ws.column_dimensions['B'].width=44
IT={x['id']:x for x in I['items']}
# HID sheet
rows=[]
for x in sorted(I['items'],key=lambda x:-(x['a'][3]+x['a'][4])):
    R=x.get('R',{})
    rows.append([x['id'],x['n'],BN.get(x['s'],x['s']),x['q'],x['v'],x['v']/x['q'] if x['q'] else None,*x['a'],x['a'][3]+x['a'][4],*x['g'],R.get('E',{}).get('v',0),R.get('U',{}).get('v',0),x['lr'] or None])
hdr=['HID','Description','Business segment','Units','Stock USD','Avg cost USD',*AGE,'Older than 12 months',*I['gr'],'Stock EU & UK','Stock US & Other','Last receipt']
fmt={j:NUM for j in range(4,len(hdr))};fmt[6]='#,##0.00'
ws=wb.active;ws.title='Aged inventory by HID'
sheet(ws,'Aged inventory by HID at '+I['asof'],'USD. NetSuite MT - Stock Ledger at 30-Nov-26 (US Reporting Book), Amazon brands by business segment. Aging by FIFO against PO receipts and builds, valued at the HID 30-Nov average cost. China stock in US & Other.',hdr,rows,fmt)
# HID x warehouse sheet (+ helper column for the Summary age filter)
rows2=[]
for s,ln,g,rg,it,q,v in I['locs']:
    x=IT.get(it)
    if not x: continue
    sh=v/x['v'] if x['v'] else 0
    rows2.append([it,x['n'],BN.get(s,s),ln,g,rg,'EU & UK' if rg=='UK & EU' else 'US & Other',q,v,*[a*sh for a in x['a']],(x['a'][3]+x['a'][4])*sh])
rows2.sort(key=lambda r:(r[2],r[6],r[3],-r[-1]))
hdr2=['HID','Description','Business segment','Warehouse (NetSuite location)','Location type','Location region','Model region','Units','Stock USD',*AGE,'Older than 12 months','Selected age (Summary filter)']
ws2=wb.create_sheet('Aged by HID and warehouse')
fmt2={j:NUM for j in range(8,len(hdr2)+1)}
sheet(ws2,'Aged inventory by HID and warehouse at '+I['asof'],'USD. Aging of each HID split across its warehouses by stock value. Last column follows the Age filter on the Summary sheet.',hdr2,rows2,fmt2)
last2=4+len(rows2);SC=len(hdr2)  # P
for i in range(5,last2+1):
    c=ws2.cell(i,SC,f'=IF(Summary!$B$7="All",I{i},INDEX(J{i}:O{i},MATCH(Summary!$B$7,$J$4:$O$4,0)))');c.number_format=NUM;c.font=Font(name='Arial',size=9)
ws2.column_dimensions['D'].width=40;ws2.column_dimensions['E'].width=16
# Lists
wl=wb.create_sheet('Lists');wl.sheet_state='hidden'
WH=sorted(set(r[3] for r in rows2));TY=list(I['gr']);RGS=['EU & UK','US & Other'];AG=[*AGE,'Older than 12 months']
LS=[RGS,TY,WH,AG]
for k,vals in enumerate(LS,1):
    for n_,v in enumerate(['All',*vals],2):wl.cell(n_,k,v)
# Summary
wsS=wb.create_sheet('Summary',0);wsS.sheet_view.showGridLines=False
wsS['A1']='Aged inventory summary at '+I['asof'];wsS['A1'].font=T
wsS['A2']='USD thousands, Amazon brands by business segment. With all filters on "All" it ties to the Inventory tab of Amazon Lite FY27 scenarios. In transit, deposits and provision come from the 30-Nov balance sheet (US Reporting Book) and are not filtered.';wsS['A2'].font=Font(name='Arial',italic=True,size=9)
FL=['Region','Location type','Warehouse','Age']
for k,h in enumerate(FL):
    wsS.cell(4+k,1,h).font=Font(name='Arial',size=9,bold=True);x=wsS.cell(4+k,2,'All');x.font=Font(name='Arial',size=9,bold=True,color='2F5D8A');x.fill=PatternFill('solid',fgColor='EEF2EC')
    L=CL(k+1);dv=DataValidation(type='list',formula1=f'=Lists!${L}$2:${L}${len(LS[k])+2}',allow_blank=False);wsS.add_data_validation(dv);dv.add(f'B{4+k}')
SEG=['BOB','BUG','TRU','BUZ'];W="'Aged by HID and warehouse'!"
crit=f'{W}$G$5:$G${last2},IF($B$4="All","*",$B$4),{W}$E$5:$E${last2},IF($B$5="All","*",$B$5),{W}$D$5:$D${last2},IF($B$6="All","*",$B$6)'
r=9
def hd(t):
    global r
    wsS.cell(r,1,t).font=Font(name='Georgia',size=11,bold=True);r+=1
    for j,h in enumerate(['USD k',*[BN[x] for x in SEG],'Total'],1):
        c=wsS.cell(r,j,h);c.font=H;c.fill=F;c.alignment=Alignment(horizontal='center' if j>1 else 'left')
    r+=1
def ln(lab,f,bold=False,pct=False):
    global r
    wsS.cell(r,1,lab).font=Font(name='Arial',size=9,bold=bold)
    for j,sg in enumerate(SEG+[None],2):
        c=wsS.cell(r,j,f(sg,CL(j)));c.number_format='0.0%' if pct else NUM;c.font=Font(name='Arial',size=9,bold=bold)
    r+=1;return r-1
def sf(colL,extra=''):
    return lambda sg,c:(f'=SUMIFS({W}{colL}$5:{colL}${last2},{W}$C$5:$C${last2},"{BN[sg]}",{crit}{extra})/1000' if sg else f'=SUM(B{r}:E{r})')
hd('Aging (FIFO)')
a0=r
for k,a in enumerate(AGE): ln(a,sf(CL(10+k)))
p_=ln('Physical stock',lambda sg,c:f'=SUM({c}{a0}:{c}{r-1})',True)
o12=ln('Older than 12 months',lambda sg,c:f'={c}{a0+3}+{c}{a0+4}')
ln('Older than 12 months %',lambda sg,c:f'=IF({c}{p_}=0,0,{c}{o12}/{c}{p_})',pct=True);r+=1
wsS.cell(r,1,'Stock of the selected age:').font=Font(name='Arial',size=9,italic=True);wsS.cell(r,2,'=B7').font=Font(name='Arial',size=9,bold=True,color='2F5D8A');r+=1
hd('Selected age by location')
g0=r
for g in TY: ln(g,lambda sg,c,g=g:(f'=SUMIFS({W}$P$5:$P${last2},{W}$C$5:$C${last2},"{BN[sg]}",{W}$E$5:$E${last2},"{g}",{crit})/1000' if sg else f'=SUM(B{r}:E{r})'))
sel=ln('Total selected age',lambda sg,c:f'=SUM({c}{g0}:{c}{r-1})',True)
ln('% of physical stock',lambda sg,c:f'=IF({c}{p_}=0,0,{c}{sel}/{c}{p_})',pct=True)
for g in RGS: ln(g+(' (incl. China)' if g!='EU & UK' else ''),lambda sg,c,g=g:(f'=SUMIFS({W}$P$5:$P${last2},{W}$C$5:$C${last2},"{BN[sg]}",{W}$G$5:$G${last2},"{g}",{crit})/1000' if sg else f'=SUM(B{r}:E{r})'))
r+=1
hd('Balance sheet, all locations (not filtered)')
def bs(k): return lambda sg,c:(I['bs'][sg][k]/1000 if sg else f'=SUM(B{r}:E{r})')
ln('External inventory in transit',bs('ext'));ln('Supplier deposits',bs('dep'))
ln('Internal transfers in transit',bs('tr'));ln('Pending Amazon receipt',bs('pa'));ln('Obsolescence provision in the books',bs('prov'))
wsS.column_dimensions['A'].width=40;wsS.column_dimensions['B'].width=30
for c in 'CDEF':wsS.column_dimensions[c].width=13
wsS.freeze_panes='A9'
p='/mnt/project-files/amazon-brands-scenarios/out/Aged inventory by HID 30-Nov-26.xlsx';wb.save(p)
print(len(rows),len(rows2))
