const {webkit,devices}=require('playwright');(async()=>{const base=process.argv[2]||'http://localhost:8787/';const b=await webkit.launch();const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:760}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const vis=async()=>p.evaluate(()=>{const n=document.querySelector('nav.bnav');return !!n&&getComputedStyle(n).display!=='none'&&n.getBoundingClientRect().height>0&&!document.body.classList.contains('kb')});const R=[];
await p.goto(base+'#/');await p.waitForTimeout(500);await p.click('nav.bnav >> text=Search');await p.waitForTimeout(400);R.push(['search',await vis()]);
await p.focus('input[aria-label="Search drugs"]');await p.waitForTimeout(400);R.push(['focused(no vv shrink)',await vis()]);
await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(400);R.push(['blur',await vis()]);
await p.focus('input[aria-label="Search drugs"]');for(const t of ['Learn','Review','Practice','Search','Me','Learn']){await p.click('nav.bnav >> text='+t);await p.waitForTimeout(500);R.push([t,await vis()])}
console.log(JSON.stringify(R),errs,R.every(r=>r[1])?'PASS':'FAIL');await b.close()})();
