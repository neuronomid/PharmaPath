const {webkit,devices}=require('playwright');(async()=>{const base=process.argv[2]||'http://localhost:8787/';const b=await webkit.launch();const c=await b.newContext({viewport:{width:390,height:800},userAgent:devices['iPhone 13'].userAgent});
await c.addInitScript(()=>{window.__n=0;window.__clip=0;window.__tts=0;if(!window.speechSynthesis)window.speechSynthesis={getVoices:()=>[],cancel(){},speak(){}};if(!window.SpeechSynthesisUtterance)window.SpeechSynthesisUtterance=function(t){this.text=t};if(window.SpeechSynthesis)SpeechSynthesis.prototype.speak=function(){__tts++};speechSynthesis.speak=u=>{__tts++};HTMLMediaElement.prototype.play=function(){__clip++;return Promise.resolve()}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const out={};
const pages=['drug/accupril','drug/altace','lesson/ace','phrases','dictation',...['phone-refill','insurer-reject','doctor-fax','dropoff','pickup','otc'].map(x=>'scenario/'+x)];
for(const r of pages){await p.goto(base+'#/'+r);await p.waitForTimeout(500);const bs=await p.locator('button[aria-label^="Pronounce"], button:has-text("🔊 Play"), button:has-text("🐢")').all();let silent=0,clip=0,tts=0;
for(const bt of bs){const before=await p.evaluate(()=>[__clip,__tts]);await bt.click();await p.waitForTimeout(80);const a=await p.evaluate(()=>[__clip,__tts]);if(a[0]>before[0])clip++;else if(a[1]>before[1])tts++;else silent++}
out[r]={buttons:bs.length,clip,tts,silent}}
console.log(JSON.stringify(out),errs);await b.close()})();
