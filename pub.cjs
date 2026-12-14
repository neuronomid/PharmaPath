const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.argv[2]);const pw=await p.$('input[type=password]');if(pw){await pw.fill('My-Drop-Site');await p.keyboard.press('Enter');await p.waitForLoadState('networkidle');}
await p.waitForTimeout(2500);const t=await p.innerText('body');console.log(t.slice(0,300).replace(/\n+/g,' | '));
const idb=await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('pharmapath');q.onsuccess=()=>r([...q.result.objectStoreNames].join())}));console.log('idb',idb,'errs',errs);await p.screenshot({path:'/workspace/shots/public.png'});await b.close()})()
