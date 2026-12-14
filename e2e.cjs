const {webkit,devices}=require('playwright');const fs=require('fs');
(async()=>{const base=process.argv[2]||'http://localhost:8787/';const b=await webkit.launch();const errs=[];const R={};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:devices['iPhone 13'].userAgent,acceptDownloads:true});
await c.addInitScript(()=>{window.__said=[];const S=window.speechSynthesis||(window.speechSynthesis={getVoices:()=>[],cancel(){},speak(){}});S.speak=u=>__said.push(u.text);if(!window.SpeechSynthesisUtterance)window.SpeechSynthesisUtterance=function(t){this.text=t};const oc=URL.createObjectURL;URL.createObjectURL=b=>{window.__blob=b;return oc(b)};const r=Math.random;Math.random=()=>window.__r!=null?window.__r:r()});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const idb=()=>p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('pharmapath',1);q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('state');g.onsuccess=()=>r(g.result)}}));
const idbPut=v=>p.evaluate(v=>new Promise(r=>{const q=indexedDB.open('pharmapath',1);q.onsuccess=()=>{const t=q.result.transaction('kv','readwrite');t.objectStore('kv').put(v,'state');t.oncomplete=r}}),v);
const cards=(st,id)=>Object.values(st.cards||{}).filter(x=>x.drug===id);
const lesson=async f=>{await p.goto(base+'#/lesson/'+f);await p.waitForTimeout(500);for(let i=0;i<30&&!(await p.$('text=/Mini-quiz/'));i++){await p.click('button.btn-p');await p.waitForTimeout(120)}
 for(let k=0;k<10;k++){const o=await p.$$('button.opt');if(!o.length)break;await o[0].click();await p.waitForTimeout(150);const n=await p.$('text=Next →');if(n){await n.click();await p.waitForTimeout(200)}}await p.waitForTimeout(500)};
const add=async id=>{await p.goto(base+'#/ref/'+id);await p.waitForSelector('[data-add]');await p.click('[data-add]');await p.waitForTimeout(600)};
await p.goto(base);await p.waitForTimeout(800);
// path A: family lesson done BEFORE adding (addDrug must enrol)
await lesson('benzo');await add('zopiclone');
// path B: new family; add first, then lesson enrols
await add('clotrimazole');let st=await idb();const NF=st.added.fams[0]?.id;R.newFam=NF;R.zopFam=st.added.drugs.find(d=>d.id==='x-zopiclone')?.family;
R.cardsAfterAdd={zop:cards(st,'x-zopiclone').length,clo:cards(st,'x-clotrimazole').length};
await p.goto(base+'#/');await p.waitForTimeout(500);R.homePhase12=await p.locator('text=My added classes').count();
await lesson(NF);st=await idb();R.cardsAfterLesson={clo:cards(st,'x-clotrimazole').length,lessonDone:!!st.lessons[NF],graded:cards(st,'x-clotrimazole').filter(x=>!x.isNew).length};
await p.screenshot({path:'/workspace/shots/v7_newfam_lesson_done.png'});
// quiz builder modes
R.modes={};for(const m of ['g2b','b2g','use2d','cls2d','d2cls','d2use','img2n','match']){await p.goto(base+'#/quiz/run?modes='+m+'&fams='+NF+'&n=2');await p.waitForTimeout(500);const t=(await p.innerText('main')).toLowerCase();const dataImg=await p.locator('main img[src^="data:"]').count();R.modes[m]=(/clotrimazole|canesten/.test(t)?'ok':'MISSING')+(m==='img2n'?(dataImg?' (shows placeholder!)':' (no placeholder img)'):'')}
await p.goto(base+'#/quiz/run?modes=g2b,b2g&fams=benzo&n=40');await p.waitForTimeout(500);R.zopInBenzoQuiz=/zopiclone|imovane/i.test(await p.innerText('main'))||'(check later q)';
// SRS review: allow many new
st=await idb();st.srs.newPerDay=60;await idbPut(st);await p.reload();await p.goto(base+'#/review');await p.waitForTimeout(800);await p.click('[data-start]');await p.waitForTimeout(400);
let saw=new Set();for(let k=0;k<200;k++){const t=await p.innerText('main');if(!/End session/.test(t))break;if(/clotrimazole|canesten/i.test(t))saw.add('clo');if(/zopiclone|imovane/i.test(t))saw.add('zop');
 if(await p.$('form input')){await p.fill('form input','zz');await p.click('form button');await p.waitForTimeout(150);const n=await p.$('text=Next →');if(n)await n.click();else{const g=await p.$('text=Good');if(g)await g.click()}}
 else{const o=await p.$$('button.opt');if(o.length){await o[0].click();await p.waitForTimeout(120)}const n=await p.$('text=Next →');if(n)await n.click()}await p.waitForTimeout(150)}
st=await idb();const now=Date.now();const rs=id=>{const cs=cards(st,id);return{total:cs.length,reviewed:cs.filter(x=>x.reps>0).length,futureDue:cs.filter(x=>x.due>now).length}};
R.review={seen:[...saw],zop:rs('x-zopiclone'),clo:rs('x-clotrimazole')};await p.screenshot({path:'/workspace/shots/v7_review_end.png',fullPage:true});
// dictation
R.dict=[];for(let i=0;i<400&&!R.dict.flat().some(x=>/clotrimazole|zopiclone/.test(x));i++){const r=i/400;R.dict=[];await p.goto(base+'#/practice');await p.evaluate(r=>{window.__said=[];localStorage.dictKind='generic'},r);await p.goto(base+'#/practice');await p.click('a:has-text("Dictation")');await p.waitForSelector('text=🔊 Play',{timeout:5000}).catch(()=>{});await p.evaluate(()=>{window.__said=[];speechSynthesis.speak=u=>__said.push(u.text)});if(!await p.locator('text=🔊 Play').count()){R.dictCrash=errs.slice(-3);await p.screenshot({path:'/tmp/dc.png'});break}await p.click('text=🔊 Play');R.dict.push(await p.evaluate(()=>__said.slice()));}
await p.evaluate(()=>{window.__r=undefined});
// reload persistence
await p.reload();await p.goto(base+'#/search');await p.fill('input[aria-label="Search drugs"]','clotrim');await p.waitForTimeout(500);R.afterReload=await p.locator('a[href="#/drug/x-clotrimazole"]').count();
console.log('PRE',JSON.stringify(R));
// export -> reset -> import
await p.goto(base+'#/me');await p.waitForTimeout(400);await p.click('button:has-text("Export")');await p.waitForTimeout(500);const fp='/tmp/pp_backup.json';fs.writeFileSync(fp,await p.evaluate(()=>window.__blob.text()));const bk=JSON.parse(fs.readFileSync(fp));R.backupHasAdded=(bk.added?.drugs||[]).length;
await p.click('text=Reset progress');await p.waitForTimeout(500);st=await idb();R.afterReset=(st.added?.drugs||[]).length;
await p.reload();await p.goto(base+'#/me');await p.waitForTimeout(400);await p.setInputFiles('input[type=file]',fp);await p.waitForTimeout(800);st=await idb();R.afterImport={added:st.added?.drugs.length,cards:cards(st,'x-clotrimazole').length+cards(st,'x-zopiclone').length};
await p.goto(base+'#/');await p.waitForTimeout(400);R.phase12AfterImport=await p.locator('text=My added classes').count();
// remove
console.log('MID',JSON.stringify(R),errs);
for(const id of ['x-zopiclone','x-clotrimazole']){await p.goto(base+'#/drug/'+id);await p.waitForTimeout(400);await p.screenshot({path:'/tmp/rm.png'});await p.click('text=Remove',{timeout:5000});await p.waitForTimeout(600)}
st=await idb();R.afterRemove={added:st.added.drugs.length,fams:st.added.fams.length,cards:Object.keys(st.cards).filter(k=>k.startsWith('x-')).length,stats:Object.keys(st.stats).filter(k=>k.startsWith('x-')).length,lesson:!!st.lessons[NF]};
await p.goto(base+'#/review');await p.waitForTimeout(500);await p.goto(base+'#/');await p.waitForTimeout(400);R.phase12AfterRemove=await p.locator('text=My added classes').count();
console.log(JSON.stringify(R,null,1));console.log('errs',errs);await b.close()})();
