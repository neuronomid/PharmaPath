const {chromium,devices}=require('playwright');const B='http://localhost:8787/';
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const R=[];const ok=(n,c)=>{R.push((c?'PASS ':'FAIL ')+n)};
await p.goto(B);await p.waitForSelector('text=Phase',{timeout:10000}).catch(()=>{});await p.screenshot({path:'/workspace/shots/home.png'});
// images: all drugs load
const bad=await p.evaluate(async()=>{const c=await (await fetch('/api/content')).json();const r=await Promise.all(c.drugs.map(d=>fetch(d.img).then(x=>x.ok?null:d.id)));return [c.drugs.length,r.filter(Boolean)]});ok(`images load ${bad[0]} drugs, broken=${bad[1]}`,!bad[1].length);
await p.goto(B+'#/lesson/ace');for(let i=0;i<4;i++)await p.click('text=Next →');await p.screenshot({path:'/workspace/shots/lesson.png'});ok('lesson',true);
const modes=['g2b','b2g','use2d','cls2d','d2cls','d2use','img2n'];
for(const m of modes){await p.goto(B+'#/quiz/run?modes='+m+'&n=3&x='+m);await p.waitForSelector('.opt');await p.locator('.opt').first().click();const t=await p.textContent('body');ok('mode '+m,/Correct|Not quite/.test(t));if(m==='img2n')await p.screenshot({path:'/workspace/shots/quiz_img.png'})}
await p.goto(B+'#/quiz/run?modes=match&n=1');await p.waitForSelector('.opt');ok('match',(await p.locator('.opt').count())>=6);
await p.goto(B+'#/dictation');await p.fill('input','abc');await p.click('text=Check');ok('dictation',/Answer:/.test(await p.textContent('body')));
await p.goto(B+'#/sig');await p.fill('input >> nth=0','1T PO QD');await p.fill('input >> nth=1','1');await p.fill('input >> nth=2','1');await p.fill('input >> nth=3','1');await p.click('text=Check');ok('sig',/Meaning/.test(await p.textContent('body')));await p.screenshot({path:'/workspace/shots/sig.png',fullPage:true});
await p.goto(B+'#/lesson/kroll');ok('kroll lesson',/Birth control/.test(await p.textContent('body')));
await p.goto(B+'#/scenarios');await p.locator('a.card').first().click();await p.locator('.opt').first().click();ok('scenario',/Continue/.test(await p.textContent('body')));
await p.goto(B+'#/phrases');ok('phrases',(await p.locator('.card').count())>=20);
await p.goto(B+'#/search');await p.fill('input','lipitor');await p.waitForTimeout(300);ok('search',/atorvastatin/i.test(await p.textContent('body')));
await p.goto(B+'#/drug/lipitor');await p.waitForTimeout(300);await p.screenshot({path:'/workspace/shots/drug.png'});
await p.goto(B+'#/me');ok('me',/Reset/.test(await p.textContent('body')));
const st=await (await p.request.get(B+'api/state')).json();ok('xp recorded '+st.xp,st.xp>0);
ok('no page errors '+errs.join('|'),!errs.length);console.log(R.join('\n'));await br.close()})();
