const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2]||'http://localhost:8787/';const S=process.argv[3]||'loc';
const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});await c.addInitScript(()=>{window.__said=[];const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{__said.push(u.text);try{o(u)}catch(e){}}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const ov=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
await p.goto(base+'#/drug/'+(await (await p.goto(base),p.evaluate(()=>0)),'')); 
await p.goto(base+'#/drug/'+process.argv[4]);await p.waitForTimeout(500);
console.log('detail bpron',await p.$$eval('[data-bpron]',e=>e.map(x=>x.innerText).slice(0,3)),'ov',await ov());
await p.click('[data-bpron] button');await p.waitForTimeout(200);console.log('said',await p.evaluate(()=>__said));
await p.screenshot({path:`/workspace/shots/v5_brandpron_${S}.png`});
await p.goto(base+'#/lesson/ace');await p.waitForTimeout(400);await p.click('button.btn-p');await p.click('button.btn-p');await p.waitForTimeout(400);console.log('lesson bpron',await p.$$eval('[data-bpron]',e=>e.length));
await p.goto(base+'#/quiz/run?modes=g2b&n=3');await p.waitForTimeout(500);await (await p.$$('button.opt'))[0].click();await p.waitForTimeout(300);console.log('feedback bpron',await p.$$eval('[data-bpron]',e=>e.length));
await p.goto(base+'#/dictation');await p.waitForTimeout(500);await p.click('text=Both');await p.click('text=Brand');await p.waitForTimeout(600);console.log('dict',await p.textContent('[data-kind]'),await p.evaluate(()=>__said.slice(-1)));
console.log('errs',errs);await b.close()})()
