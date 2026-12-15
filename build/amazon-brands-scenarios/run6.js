const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();
 p.on('pageerror',e=>console.error('ERR',e.message));await p.goto('file:///tmp/hcf2/index.html');
 const st=JSON.parse(fs.readFileSync('/tmp/hcfs/state2.json'));
 const out=await p.evaluate(({st})=>{window.__cfTest(Object.assign({},st,{scenario:'nosale',lev:{}}));
   const r={};try{r.ebE=window.__cfEbE('2026-12-14');}catch(e){r.e1=e.message}
   try{r.eb=window.__cfEb('2026-12-14');}catch(e){r.e2=e.message}
   return JSON.parse(JSON.stringify(r,(k,v)=>typeof v==='function'?undefined:v));},{st});
 fs.writeFileSync('/tmp/hcfs/out6.json',JSON.stringify(out));await b.close();})();
