p='/tmp/w/web/app.js';s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1,old;s=s.replace(old,new)
rep("const pl=v=>{","""const ADJ={BUG:-(18.93-18.03)/100,TRU:-(22.24-17.45)/100};
const adjPC3=(bs,N)=>bs.reduce((a,b)=>a+(ADJ[b]?ADJ[b]*agg27([b],N).t[1]:0),0);
const NOTES=[
 ["All scenarios","FY27 Budget from Consolidated (70), split to SKU by Granular Output units; unit economics per unit as budget. Opening stock = NetSuite on hand 15-Dec less 16-31 Dec sales. Open NetSuite POs (raised from Jun-26) arrive in Q1 by due date. New POs from April to keep 4 months of cover. Payments: 30% deposit 3 months before arrival, 70% 1 month before, freight & duty on arrival. DSO Amazon 14, DTC 3, B2B 50 days."],
 ["Budget","All SKUs restocked. P&L = budget, no changes."],
 ["Top 100 / 50 / 20","Top N SKUs by FY27 net revenue within each brand; only these are restocked from April. Other SKUs (tail) sell their existing stock and open POs until sold out, at 75% of the budget rate of sale (25% haircut on units). No substitution of tail demand into top SKUs."],
 ["PC3 adjustment","Memo line. Where FY27 budget PC3 % is above NetSuite Jan-Oct 2026 PC3 % (warehouse below PC3), brought down to actual: Baby Uma -0.9 pts, Trunki -4.8 pts. Boba and Buzz budget is below actuals, not changed."]];
const pl=v=>{""")
rep("""  h+=`<tr class="s"><td>PC3, kept SKUs only</td>""","""  {const A=SC.map(s_=>adjPC3(bs,s_[0]));h+=`<tr class="s"><td>PC3 adjustment to NetSuite 2026</td><td>-</td>${A.map((a,i)=>`<td class="${i+1===hl?"sel":""}">${fk(a)}</td>`).join("")}</tr><tr class="t"><td>Adjusted PC3</td><td>-</td>${A.map((a,i)=>`<td class="${i+1===hl?"sel":""}">${fk(pl(sc[i].t).pc3+a)}</td>`).join("")}</tr><tr class="p"><td>Adjusted PC3 %</td><td></td>${A.map((a,i)=>{const p=pl(sc[i].t);return`<td class="${i+1===hl?"sel":""}">${fp(p.nr?(p.pc3+a)/p.nr:0)}</td>`;}).join("")}</tr>`;}
  h+=`<tr class="s"><td>PC3, kept SKUs only</td>""")
# notes block at end of Scenarios, before $("main").innerHTML=h in vSc: find vSc end
i=s.index("function vSc(){");j=s.index('  $("main").innerHTML=h;',i)
s=s[:j]+"""  h+=`<div class="blk"><h3>Notes</h3><div class="tw"><table class="notes"><tbody>${NOTES.map(n=>`<tr><td style="text-align:left;white-space:nowrap;vertical-align:top;font-weight:600">${esc(n[0])}</td><td style="text-align:left;white-space:normal">${esc(n[1])}</td></tr>`).join("")}</tbody></table></div></div>`;
"""+s[j:]
# Excel
rep("""      row=ws.getRow(r);setv(row,["PC3, kept SKUs only",""","""      {const A=SC.map(s_=>adjPC3(b[2],s_[0]));row=ws.getRow(r);setv(row,["PC3 adjustment to NetSuite 2026",null,...A]);style(row,"",[NUM]);r++;
        row=ws.getRow(r);setv(row,["Adjusted PC3",null,...A.map((a,i)=>pl(sc[i].t).pc3+a)]);style(row,"t",[NUM]);r++;}
      row=ws.getRow(r);setv(row,["PC3, kept SKUs only",""")
rep("""    const wf=sheet("FY26 monthly",""","""    {const wn2=sheet("Notes",C.mint);title(wn2,"Notes","Assumptions by scenario");let rr=4;for(const n of NOTES){const row=wn2.getRow(rr);setv(row,n);row.getCell(1).font={...font,bold:true};row.getCell(2).font=font;row.getCell(2).alignment={wrapText:true,vertical:"top"};row.getCell(1).alignment={vertical:"top"};rr++;}wn2.getColumn(1).width=22;wn2.getColumn(2).width=110;}
    const wf=sheet("FY26 monthly",""")
open(p,'w').write(s)
