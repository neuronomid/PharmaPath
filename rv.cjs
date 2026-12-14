const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2]||'http://localhost:8787/';const S=process.argv[3]||'loc';
const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ov=async()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
await p.goto(base+'#/review');await p.waitForTimeout(700);console.log('empty msg',/Finish a lesson first/.test(await p.innerText('main')));
await p.goto(base+'#/lesson/ace');await p.waitForTimeout(500);
for(let i=0;i<14&&!(await p.$('text=/Mini-quiz/'));i++){await p.click('button.btn-p');await p.waitForTimeout(200)}
for(let k=0;k<8;k++){const o=await p.$$('button.opt');if(!o.length)break;await o[k%2].click();await p.waitForTimeout(200);await p.click('text=Next →');await p.waitForTimeout(250)}
await p.goto(base+'#/review');await p.waitForTimeout(800);
console.log('badge',await p.textContent('[data-badge]').catch(()=>null),'nav',await p.innerText('nav'));
await p.screenshot({path:`/workspace/shots/v4_review_start_${S}.png`});console.log('overflow start',await ov());
await p.click('[data-start]');await p.waitForTimeout(400);const seen=[];
for(let k=0;k<80;k++){const t=await p.innerText('main');if(!/End session/.test(t))break;const pr=await p.textContent('[data-prog]');
 const head=(await p.$('h2'))?await p.textContent('h2'):'';seen.push(head);
 if(await p.$('form input')){await p.fill('form input',k%3?'xx':'');const inp=await p.$('form input');await inp.type(k%3?'zz':'a');await p.click('form button');await p.waitForTimeout(200);const n=await p.$('text=Next →');if(n)await n.click();else await p.click('text=Good');}
 else{const o=await p.$$('button.opt');await o[k%3===0?1:0].click();await p.waitForTimeout(150);if(k===1){await p.screenshot({path:`/workspace/shots/v4_review_card_${S}.png`});console.log('overflow card',await ov())}await p.click('text=Next →')}
 await p.waitForTimeout(220);if(k%10==0)console.log('prog',pr)}
await p.waitForTimeout(500);const end=await p.innerText('main');console.log('summary',/retention/.test(end),/due tomorrow/.test(end));
await p.screenshot({path:`/workspace/shots/v4_review_end_${S}.png`,fullPage:true});
await p.goto(base+'#/practice');await p.waitForTimeout(400);console.log('builder link',!!(await p.$('a[href="#/quiz"]')),'daily link',!!(await p.$('a[href="#/review"]')));
console.log('errs',errs);await b.close()})()
