const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2]||'http://localhost:8787/';const S=process.argv[3]||'loc';
const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});await c.addInitScript(()=>{window.__said=[];window.__vib=0;navigator.vibrate=()=>{__vib++;return true};const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{__said.push(u.text);try{o(u)}catch(e){}}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'#/lesson/ace');await p.waitForTimeout(500);
const swipe=async dx=>{await p.evaluate(dx=>{const el=document.querySelector('.touch-pan-y');const mk=(t,x)=>{const tt=new Touch({identifier:1,target:el,clientX:x,clientY:300});el.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[tt],changedTouches:[tt],bubbles:true}))};mk('touchstart',300);mk('touchend',300+dx)},dx);await p.waitForTimeout(350)};
await swipe(-150);await swipe(-150);const t1=await p.innerText('main');console.log('swipe->drug1',/Drug 1 of/.test(t1));
await p.click('button[aria-label^=Pronounce]');await p.screenshot({path:`/workspace/shots/v3_lessondrug_${S}.png`});
for(let i=0;i<12&&!(await p.$('text=/Mini-quiz/'));i++){await p.click('button.btn-p');await p.waitForTimeout(250)}
await p.screenshot({path:`/workspace/shots/v3_lesson_tips_${S}.png`}).catch(()=>{});
for(let k=0;k<8;k++){const o=await p.$$('button.opt');if(!o.length)break;await o[k%2?0:1].click();await p.waitForTimeout(300);if(k==0)await p.screenshot({path:`/workspace/shots/v3_feedback_${S}.png`});await p.click('text=Next →');await p.waitForTimeout(300)}
await p.waitForTimeout(500);console.log('summary',/Lesson complete/.test(await p.innerText('main')));await p.screenshot({path:`/workspace/shots/v3_summary_${S}.png`,fullPage:true});
await p.goto(base+'#/dictation');await p.waitForTimeout(800);await p.focus('input.inp');await p.waitForTimeout(500);
console.log('kb nav hidden',await p.evaluate(()=>getComputedStyle(document.querySelector('nav')).display==='none'));
console.log('tts',await p.evaluate(()=>__said.length),'vib',await p.evaluate(()=>__vib),'errs',errs);await b.close()})()
