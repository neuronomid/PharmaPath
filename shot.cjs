const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();for(const w of [390,360]){const c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:844}});const p=await c.newPage();await p.goto('http://localhost:8787/#/lesson/ace');await p.waitForTimeout(600);
for(let i=0;i<5&&!(await p.$('text=/Drug 1 of/'));i++){await p.click('text=Next →');await p.waitForTimeout(300)}
await p.screenshot({path:`/workspace/shots/v2_lessondrug_${w}.png`,fullPage:true});console.log(w,await p.evaluate(()=>document.documentElement.scrollWidth));}await b.close()})()
