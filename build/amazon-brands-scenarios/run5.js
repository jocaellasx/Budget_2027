const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const p=await b.newPage();
 p.on('pageerror',e=>console.error('ERR',e.message));
 await p.goto('file:///tmp/hcf2/index.html');
 const st=JSON.parse(fs.readFileSync('/tmp/hcfs/state2.json'));
 const out=await p.evaluate(({st})=>{
   const res={};const W=st.weeks.find(x=>x.id==='2026-12-14').weeks;
   for(const [nm,sc,lev] of [['down','nosale',{}]]){
     window.__cfTest(Object.assign({},st,{scenario:sc,lev}));
     const c=window.__cfC('2026-12-14');const r={};
     for(const e of ['ONC','KGP','BOB']){const E=c.ed[e];r[e]=Object.entries(E.lines).flatMap(([g,ls])=>(ls||[]).map(l=>Object.assign({g},l))).map(l=>{let y27=0,dec26=0;W.forEach((w,i)=>{const v=+(l.v||[])[i]||0;if(w>='2027-01-01'&&w<'2028-01-01')y27+=v;else dec26+=v});return {g:l.g,label:l.label,y27:Math.round(y27*10)/10,other:Math.round(dec26*10)/10,v:(l.v||[]).map(x=>+x||0)}})}
     res[nm]=r;
   }
   res.W=[W[0],W[W.length-1],W.length];res.WK=W;
   return res;
 },{st});
 fs.writeFileSync('/tmp/hcfs/out5.json',JSON.stringify(out,null,1));
 await b.close();
})();
