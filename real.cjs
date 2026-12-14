const {webkit,devices}=require('playwright');(async()=>{const b=await webkit.launch();const c=await b.newContext({userAgent:devices['iPhone 13'].userAgent});
await c.addInitScript(()=>{window.__tts=0;window.__ok=0;if(window.SpeechSynthesis)SpeechSynthesis.prototype.speak=function(){__tts++};document.addEventListener('playing',()=>__ok++,true)});
const p=await c.newPage();await p.goto(process.argv[2]+'#/phrases');await p.waitForTimeout(800);await p.reload();await p.waitForTimeout(800);
const bs=await p.locator('button[aria-label^="Pronounce"]').all();for(const x of bs.slice(0,5)){await x.click();await p.waitForTimeout(2600)}
console.log('real playback: playing',await p.evaluate(()=>__ok),'tts',await p.evaluate(()=>__tts),'of 5');await b.close()})();
