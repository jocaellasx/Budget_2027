function nav(){const pre=st.ver==="fc"?"fc/":"";document.getElementById("vnav").innerHTML=VERS.map(([k,l])=>`<a href="#${k==="fc"?"fc/":""}${st.tab}" class="${st.ver===k?"on":""}">${l}</a>`).join("")+`<div class="seg cur">${["GBP","USD"].map(c=>`<button data-cur="${c}" class="${CUR===c?"on":""}">${c}</button>`).join("")}</div>`;document.getElementById("nav").innerHTML=TABS.map(([k,l])=>`<a href="#${pre}${k}" class="${st.tab===k?"on":""}">${l}</a>`).join("");document.querySelectorAll("[data-cur]").forEach(b=>b.onclick=()=>{setCur(b.dataset.cur);nav();render()});const h=document.querySelector(".hero h1");if(h)h.textContent=st.ver==="fc"?"FY2027 Forecast":"FY2027 Budget"}
//--
function route(){let h=(location.hash||"").slice(1);const v=h.startsWith("fc")?"fc":"bud";h=h.replace(/^fc\/?/,"");const ch=v!==st.ver;st.ver=v;st.tab=TABS.some(t=>t[0]===h)?h:"plan";if(ch&&D)applyData();nav();render()}
//--
function applyData(){const F=D.fx;if(!DU.f)DU.f={bud:D.fcb,pl:D.fcpl};if(DU.g&&!DU.g.f){const mb=i=>(i>=6&&i<66)||(i>=90&&i<102);DU.g.f={bud:DU.f.bud.map(r=>r.map((v,i)=>mb(i)?v/F:v)),pl:D.gbp.fcpl}}Object.assign(D,CUR==="USD"?DU:DU.g);if(st.ver==="fc")Object.assign(D,CUR==="USD"?DU.f:DU.g.f)}
//--
function render(){if(!D)return;pal();rend0();fcLabels(st.ver==="fc")}
function fcLabels(on){const A=on?"FY27 Budget":"FY27 Forecast",B=on?"FY27 Forecast":"FY27 Budget";for(const el of [document.getElementById("app"),document.querySelector(".hero p")]){if(!el)continue;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.nodeValue.includes(A))n.nodeValue=n.nodeValue.split(A).join(B)}}}
//--
<style>nav .vbar{background:var(--slate)}nav .vbar a{color:#fff;font:500 15px var(--body);padding:13px 18px 11px;opacity:.72}nav .vbar a.on{opacity:1;border-bottom-color:#fff}nav .vbar .seg{border-color:rgba(255,255,255,.4)}</style>
