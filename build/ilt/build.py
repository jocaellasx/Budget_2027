import openpyxl, collections, json, csv
MASTER = '/mnt/project-files/master-budget-fy27/TTBG FY2027 Master Budget v2.xlsx'
CSVF = '/mnt/project-files/uploads/hearth/655e75a1-b35f-46ca-812c-6c64837e4c02'
APF = '/tmp/ilt/ap.xlsx'
NXF = '/tmp/ilt/nx.xlsx'
SUMF = '/home/user/tb/summary.xlsx'
FXF = '/home/user/ilt/fx_ns.json'
M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
HA, TF = 'Heroes Australia Pty Ltd', 'Tutti Frutti Direct Ltd'
ENT = {'HEROES AUSTRALIA PTY LTD': HA, 'TUTTI FRUTTI DIRECT LIMITED': TF, 'ONCO GROUP LIMITED': 'Onco Group Ltd'}
wb = openpyxl.load_workbook(MASTER, read_only=True, data_only=True)

# ---------- FY27 AUD native (D_ILT_output) ----------
io = list(wb['D_ILT_output'].iter_rows(values_only=True))
aud = {}
for r in io[4:]:
    if r[0] in ('Yes', 'No') and r[1]:
        aud[(r[0], r[1].strip(), (r[2] or '').strip(), r[3], r[4], r[5])] = [x if isinstance(x,(int,float)) else 0.0 for x in r[6:18]]
def A(cap, ch, rg, item, con, isp='Yes'):
    return aud[(isp, cap, ch, rg, item, con)]

# ---------- FY27 GBP (D_Ventas) ----------
rows = list(wb['D_Ventas'].iter_rows(values_only=True)); H = rows[3]
R = [dict(zip(H, r)) for r in rows[4:] if r[0]]
T = [r for r in R if r['Negocio'] == 'iL Tutto']
CUS = {('DTC', 'AU'): ('Website AU', 'DTC', 'Australia'), ('ILT - Expo', 'AU'): ('Expos AU', 'DTC', 'Australia'),
       ('DTC', 'GB'): ('Website UK', 'DTC', 'UK'), ('ILT - Baby Bunting', 'AU'): ('Baby Bunting', 'Wholesale', 'Australia'),
       ('ILT - Indies excl BK', 'AU'): ('AU independents', 'Wholesale', 'Australia'),
       ('ILT - International', 'AU'): ('International distributors', 'Wholesale', 'Australia'),
       ('ILT - International', 'ROW'): ('International distributors', 'Wholesale', 'Australia'),
       ('ILT - Independents', 'GB'): ('UK wholesale', 'Wholesale', 'UK'),
       ('ILT - Inventory Adjustments', 'AU'): ('Inventory adjustments', 'Other', 'Australia'),
       ('ILT - Inventory Adjustments', 'GB'): ('Inventory adjustments', 'Other', 'UK'),
       ('ILT - Inventory Adjustments', 'US'): ('Inventory adjustments', 'Other', 'Australia'),
       ('DTC', 'US'): ('Website AU', 'DTC', 'Australia'), ('ILT - Babylist', 'US'): ('International distributors', 'Wholesale', 'Australia')}
F = ['Net revenue', 'Cost of goods', 'Channel commissions', 'Fulfilment and delivery', 'Marketing']
agg = collections.defaultdict(lambda: [0.0] * 72)
for r in T:
    tf = r['Tipo de fila']; m = r['Mes'] - 1; ent = ENT[r['Entidad legal']]
    if tf.startswith('Ajuste'):
        if 'FX' in tf: k = ('FX adjustment', 'Other', 'Australia', ent)
        elif 'comisiones' in tf: k = ('Website UK', 'DTC', 'UK', ent)
        else: k = ('Inventory adjustments', 'Other', 'Australia', ent)
    else:
        k = CUS[(r['Customer group'], r['Región'])] + (ent,)
    for j, f in enumerate(F):
        agg[k][j * 12 + m] += (r[f] or 0) / 1000
# expos marketing booked in D_Overheads (Marketing PC3)
ov = list(wb['D_Overheads'].iter_rows(values_only=True)); HO = ov[3]
OX = collections.defaultdict(lambda: [0.0] * 12)
for r in ov[4:]:
    d = dict(zip(HO, r))
    if d['Negocio'] != 'iL Tutto' or d['Incluido en P&L FY27'] != 'Yes': continue
    v = [float(x or 0) / 1000 for x in r[21:33]]
    if d['Bloque P&L'] == 'Marketing (PC3)':
        for i in range(12): agg[('Expos AU', 'DTC', 'Australia', HA)][48 + i] += v[i]
    elif d['Bloque P&L'] == 'Overheads (EBITDA)':
        item = 'Salaries' if d['Línea P&L'] == 'Salaries' else (d['Item'] or '-')
        k = (d['Línea P&L'], item, ENT[d['Entidad legal']])
        for i in range(12): OX[k][i] += v[i]
# rate FY27 (AUD per GBP)
au_nr = sum(sum(v) for k, v in aud.items() if k[0] == 'Yes' and k[1] == 'net_revenue')
gb_nr = sum(sum(v[:12]) for k, v in agg.items() if k[0] != 'FX adjustment')
R27 = au_nr / gb_nr
print('R27', R27, au_nr, gb_nr)
# gross for Baby Bunting: rebates (incl interest reclass) from D_ILT_output
reb = [a + b for a, b in zip(A('net_revenue', 'B2B', 'AU', 'Baby Bunting', 'Baby Bunting Rebates'),
                             A('net_revenue', 'B2B', 'AU', 'Baby Bunting Interest', 'Baby Bunting Interest (Reclass)'))]
for k, v in agg.items():
    for i in range(12):
        v[60 + i] = v[i] - (reb[i] / R27 if k[0] == 'Baby Bunting' else 0)
bud = [list(k) + [round(x, 4) for x in v] for k, v in agg.items() if any(abs(x) > 1e-6 for x in v)]
tot = [sum(sum(b[4 + j * 12:16 + j * 12]) for b in bud) for j in range(6)]
print('FY27 nr cogs com ful mkt gross', [round(x, 1) for x in tot], 'PC3', round(sum(tot[:5]), 1))
opex = [list(k) + [round(x, 4) for x in v] for k, v in OX.items() if any(abs(x) > 1e-6 for x in v)]
print('opex', round(sum(sum(o[3:]) for o in opex), 1))

# ---------- FX AUD per GBP by month (NetSuite consolidated average rate AUD->GBP) ----------
fxn = json.load(open(FXF))  # {'2025':[12 rates GBP per AUD], '2026':[...]}
FX = {'25': [1 / x for x in fxn['2025']], '26': [1 / x for x in fxn['2026']], '27': [R27] * 12}

# ---------- FY26: NetSuite Jan-Oct by customer ----------
ns = [r for r in csv.DictReader(open(CSVF)) if r['Brand'] == 'ILT']
def grp(r):
    ent = ENT[r['Subsidiary'].split(' : ')[-1]]; n = r['Name']; ch = r['Sale Channel']
    if ent == TF:
        if ch.startswith('DTC'): return ('Website UK', 'DTC', 'UK', ent)
        return ('UK wholesale', 'Wholesale', 'UK', ent)
    if 'Bunting' in n or (n == '- None -' and 'Big Box' in ch): return ('Baby Bunting', 'Wholesale', 'Australia', ent)
    if ch.startswith('DTC') or n.startswith('SHOPI016') or n.startswith('CUSTR'): return ('Website AU', 'DTC', 'Australia', ent)
    if n.startswith('BABYK'): return ('Baby Kingdom', 'Wholesale', 'Australia', ent)
    if 'Distributors' in ch or n.startswith('RECLI') or n.startswith('SUNBE'): return ('International distributors', 'Wholesale', 'Australia', ent)
    if n == '- None -' and ch == '- None -': return ('Inventory adjustments', 'Other', 'Australia', ent)
    return ('AU independents', 'Wholesale', 'Australia', ent)
a26 = collections.defaultdict(lambda: [0.0] * 24)
sub = collections.defaultdict(lambda: [0.0] * 24)
import re
MERGE = {'adoreu': 'AdoreU', 'adoreubaby': 'AdoreU', 'babyroad': 'Baby Road'}
def tc(x):
    return ' '.join(w.capitalize() if (w.isupper() and len(w) > 3) else w for w in x.split(' '))
def subname(cu, n):
    if n == '- None -': return 'Unassigned (journals)'
    code = n.split(' ')[0]; nm = re.sub(r'^[A-Z]{3,6}\d{3,4} ', '', n).strip()
    if cu == 'Baby Bunting':
        if code == 'BABYB266': return 'VIC Distribution Centre'
        if code in ('BABYB200', 'BABYB001'): return 'Head office'
        return 'Stores'
    if cu == 'Website AU':
        if code == 'SHOPI016': return 'Shopify AU'
        return 'Refunds and manual orders'
    if cu == 'Website UK':
        return {'ILTUT003': 'iL Tutto UK website', 'TFDLE001': 'TFDL exhibition orders', 'SHOPI001': 'Shopify UK'}.get(code, 'Other')
    if cu == 'Baby Kingdom': return nm.replace('Baby Kingdom - ', '')
    k = re.sub(r'[^a-z]', '', nm.lower())
    return {'WAYFAIR (UK) LTD': 'Wayfair (UK) Ltd'}.get(nm, MERGE.get(k, tc(nm)))
for r in ns:
    a = r['Account'][:6]; v = float(r['Sum of Amount in GBP'] or 0) / 1000
    if a == '400096': continue
    s = 1 if a.startswith('400') else -1 if a[:3] in ('401', '402') else 0
    if not s: continue
    k = grp(r); m = M.index(r['Period'][:3])
    a26[k][m] += s * v
    if not (k[0] == 'Baby Bunting' and s < 0): a26[k][12 + m] += s * v
    sk = (k[0], subname(k[0], r['Name']), k[3])
    sub[sk][m] += s * v
    if not (k[0] == 'Baby Bunting' and s < 0): sub[sk][12 + m] += s * v
# Expos AU Jan-Oct: AP reforecast (Rev Forecast row ILT/DTC/AU/Expo, AUD) at NetSuite monthly rate
apw = openpyxl.load_workbook(APF, read_only=True, data_only=True)['Rev Forecast']
expo = None
for r in apw.iter_rows(values_only=True):
    if len(r) > 17 and r[0] == 'ILT' and r[1] == 'DTC' and r[2] == 'AU' and r[3] == 'Expo': expo = [float(x or 0) / 1000 for x in r[5:17]]; break
print('AP expo AUD', expo)
kw, ke = ('Website AU', 'DTC', 'Australia', HA), ('Expos AU', 'DTC', 'Australia', HA)
for i in range(10):
    g = expo[i] / FX['26'][i]
    a26[kw][i] -= g; a26[kw][12 + i] -= g; a26[ke][i] += g; a26[ke][12 + i] += g
    for kk, sg in ((('Website AU', 'Expos reclassed to Expos AU', HA), -g), (('Expos AU', 'Expos (AP reforecast)', HA), g)):
        sub[kk][i] += sg; sub[kk][12 + i] += sg
# Nov-Dec: Summary ILT monthly NR split by CIM (Nexxus Data_Master_USD_CIM_IC) mix
sw = openpyxl.load_workbook(SUMF, read_only=True, data_only=True)['ILT monthly']
srows = list(sw.iter_rows(values_only=True))
def srow(lbl):
    for r in srows:
        if r[1] == lbl: return r
nrS = srow('Net revenue')
CIMK = {('AU', 'DTC', 'Ecomm'): kw, ('AU', 'DTC', 'Shipping'): kw, ('AU', 'DTC', 'Expo'): ke,
        ('AU', 'B2B', 'Baby Bunting'): ('Baby Bunting', 'Wholesale', 'Australia', HA),
        ('AU', 'B2B', 'Baby Bunting Rebates'): ('Baby Bunting', 'Wholesale', 'Australia', HA),
        ('AU', 'B2B', 'Independents'): ('AU independents', 'Wholesale', 'Australia', HA),
        ('GB/Other', 'B2B', 'International'): ('International distributors', 'Wholesale', 'Australia', HA),
        ('GB/Other', 'DTC', 'Ecomm'): ('Website UK', 'DTC', 'UK', TF)}
nx = openpyxl.load_workbook(NXF, read_only=True, data_only=True)['Data_Master_USD_CIM_IC']
cim = collections.defaultdict(float); cimg = collections.defaultdict(float)
for r in nx.iter_rows(min_row=2, values_only=True):
    if r[0] == 'CIM_2026' and r[1] == 'ILT' and r[4] == 'Net Revenue' and r[5] and r[5].month >= 11 and not isinstance(r[6], str) and r[6]:
        k = CIMK[(r[3], r[7], r[8])]; cim[(k, r[5].month - 1)] += r[6] / 1000
        if r[8] != 'Baby Bunting Rebates': cimg[(k, r[5].month - 1)] += r[6] / 1000
for m in (10, 11):
    tm = sum(v for (k, mm), v in cim.items() if mm == m); f = nrS[15 + m] / 1000 / tm
    for (k, mm), v in cim.items():
        if mm == m: a26[k][m] += v * f
    for (k, mm), v in cimg.items():
        if mm == m: a26[k][12 + m] += v * f
for k, v in a26.items():
    for m in (10, 11):
        sub[(k[0], 'Nov-Dec forecast', k[3])][m] += v[m]; sub[(k[0], 'Nov-Dec forecast', k[3])][12 + m] += v[12 + m]
# small sub-customers (<0.5k net Jan-Dec) into Other, except fixed lines
FIX = {'Nov-Dec forecast', 'Unassigned (journals)', 'Expos reclassed to Expos AU', 'Expos (AP reforecast)'}
sub2 = collections.defaultdict(lambda: [0.0] * 24)
for (cu, sn, en), v in sub.items():
    if sn not in FIX and abs(sum(v[:12])) < 0.5 and abs(sum(v[12:])) < 0.5 and cu not in ('Baby Bunting',): sn = 'Other'
    for i in range(24): sub2[(cu, sn, en)][i] += v[i]
SUB = [[cu, sn, en] + [round(x, 4) for x in v] for (cu, sn, en), v in sub2.items() if any(abs(x) > 1e-4 for x in v)]
# check: subs sum to customer
for k, v in a26.items():
    t = [sum(r[3 + i] for r in SUB if r[0] == k[0] and r[2] == k[3]) for i in range(24)]
    d = max(abs(t[i] - v[i]) for i in range(24))
    if d > 1e-3: print('SUB MISMATCH', k, d)
print('subs', len(SUB))
A26 = [list(k[:3]) + [round(x, 4) for x in v] + [k[3]] for k, v in a26.items() if any(abs(x) > 1e-6 for x in v)]
print('FY26 NR', round(sum(sum(r[3:15]) for r in A26), 1), 'Summary', round(sum(nrS[15:27]) / 1000, 1))
c = collections.defaultdict(float)
for r in A26: c[(r[2], r[1])] += sum(r[3:15])
c27 = collections.defaultdict(float)
for b in bud: c27[(b[2], b[1])] += sum(b[4:16])
for k in sorted(set(c) | set(c27)): print(k, round(c[k], 1), round(c27[k], 1), round(c27[k] - c[k], 1))
c = collections.defaultdict(float)
for r in A26: c[r[0]] += sum(r[3:15])
print({k: round(v, 1) for k, v in c.items()})

# ---------- P&L Summary monthly ----------
PLL = ['Net revenue', 'Cost of goods', 'Channel commissions', 'Fulfilment', 'FBA storage and other', 'Marketing', '3PL & Warehouse', 'Salaries',
       'Professional & Consultancy', 'Audit & Tax Compliance', 'Other Non-allocated COGS', 'Systems & Software', 'Office', 'Insurance',
       'New Product Development', 'Travel & Entertainment', 'Other Marketing', 'Bank Charges', 'Other Cost']
pl = {}
for l in PLL:
    r = srow(l); pl[l] = {'25': [round((x or 0) / 1000, 4) for x in r[2:14]], '26': [round((x or 0) / 1000, 4) for x in r[15:27]], '27': [round((x or 0) / 1000, 4) for x in r[28:40]]}
print('Summary FY27 NR', round(sum(pl['Net revenue']['27']), 1))
fxadj = [round(x, 4) for x in agg[('FX adjustment', 'Other', 'Australia', HA)][:12]]
json.dump({'bud': bud, 'a26': A26, 'opex': opex, 'sub': SUB, 'pl': pl, 'fx': FX, 'r27': R27}, open('/home/user/ilt/ilt_data.json', 'w'))

mo=[sum(r[3+i] for r in A26) for i in range(12)]
print('monthly diff vs Summary', [round(mo[i]-nrS[15+i]/1000,3) for i in range(12)])
g=[sum(r[15+i] for r in A26) for i in range(12)]
print('FY26 gross',round(sum(g),1),'BB rebates',round(sum(mo)-sum(g),1))
for k in ['Baby Bunting','Baby Kingdom','AU independents']: print(k,[round(sum(r[3:15]),1) for r in A26 if r[0]==k],[round(sum(r[15:27]),1) for r in A26 if r[0]==k])
