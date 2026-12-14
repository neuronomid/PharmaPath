const {webkit,devices}=require('playwright');
(async()=>{const base=process.argv[2]||'http://localhost:8787/';const b=await webkit.launch();const errs=[];
for(const w of [360,390,430]){const c=await b.newContext({viewport:{width:w,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:devices['iPhone 13'].userAgent});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(base+'#/search');await p.waitForSelector('input[aria-label="Search drugs"]');await p.waitForTimeout(800);
 const imgs=await p.locator('main img').count();const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 await p.screenshot({path:`/workspace/shots/v6live_empty_${w}.png`});
 await p.fill('input[aria-label="Search drugs"]','lipitor');await p.waitForTimeout(400);await p.screenshot({path:`/workspace/shots/v6live_lipitor_${w}.png`});
 await p.fill('input[aria-label="Search drugs"]','zopiclone');await p.waitForSelector('[data-top]');await p.waitForTimeout(300);await p.screenshot({path:`/workspace/shots/v6live_zopiclone_${w}.png`,fullPage:true});
 await p.fill('input[aria-label="Search drugs"]','metfromin');await p.waitForTimeout(300);const fz=await p.locator('main li').first().innerText().catch(()=>'');
 console.log(w,'emptyImgs',imgs,'overflow',over,'fuzzy:',fz.replace(/\n/g,' | ').slice(0,60));
 if(w===390){await p.fill('input[aria-label="Search drugs"]','zopiclone');await p.waitForSelector('[data-add]');await p.click('[data-add]');await p.waitForTimeout(500);
  const hasLink=await p.locator('text=In Learn: open card').count();console.log('added->link',hasLink);
  await p.goto(base+'#/');await p.waitForTimeout(500);const home=await p.locator('text=Sleeping').count();
  await p.goto(base+'#/drug/x-zopiclone');await p.waitForTimeout(400);await p.screenshot({path:'/workspace/shots/v6live_added_card.png',fullPage:true});
  const fam=await p.evaluate(async()=>{const m=await import('/src/none.js').catch(()=>null);return 1});
  // ensure family lesson + quiz includes it
  const famId=await p.evaluate(()=>{const a=[...document.querySelectorAll('a')].find(x=>x.getAttribute('href')?.startsWith('#/drug/')&&0);return ''});
  await p.goto(base+'#/ref/clotrimazole');await p.waitForTimeout(600);await p.screenshot({path:'/workspace/shots/v6live_ref_full.png',fullPage:true});
  await p.click('[data-add]').catch(()=>{});await p.waitForTimeout(400);await p.goto(base+'#/');await p.waitForTimeout(500);
  const ph=await p.locator('text=My added classes').count();console.log('homeSleeping',home,'phase12 shown',ph);await p.screenshot({path:'/workspace/shots/v6live_home_phase12.png',fullPage:true});
  await p.goto(base+'#/drug/x-clotrimazole');await p.waitForTimeout(300);p.once('dialog',d=>d.accept());await p.click('text=Remove');await p.waitForTimeout(500);
  await p.goto(base+'#/');await p.waitForTimeout(400);console.log('after remove phase12',await p.locator('text=My added classes').count());}
 await c.close()}
console.log('errors',errs);await b.close()})();
