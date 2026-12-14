const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2];
const R=['','drug/accupril','lesson/ace','search','quiz','practice','sig','dictation','scenarios','phrases','me','lesson/kroll'];
for(const w of [390,360]){const c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:800}});const p=await c.newPage();
for(const r of R){await p.goto(base+'#/'+r);await p.waitForTimeout(600);if(r==='lesson/ace'){const n=await p.$('text=/Next|Start/');if(n){await n.click();await p.waitForTimeout(400)}}
if(r==='search'){await p.fill('input','pril');await p.waitForTimeout(300)}
const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const bad=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>W+1).map(e=>e.tagName+'.'+e.className.toString().slice(0,30));return [document.documentElement.scrollWidth-W,bad.slice(0,3)]});
if(o[0]>0||o[1].length)console.log(w,r,JSON.stringify(o));
if(w===390&&['drug/accupril','lesson/ace','search'].includes(r))await p.screenshot({path:`/workspace/shots/v2_${r.replace('/','_')}.png`,fullPage:true});
if(w===360&&r==='lesson/ace')await p.screenshot({path:'/workspace/shots/v2_lesson_360.png'});}
await c.close()}console.log('done');await b.close()})()
