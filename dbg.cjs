const {webkit}=require('playwright');(async()=>{const b=await webkit.launch();const p=await b.newPage();p.on('console',m=>console.log('C',m.text()));
await p.addInitScript(()=>{window.__tts=0;if(window.SpeechSynthesis)SpeechSynthesis.prototype.speak=function(){__tts++;console.log('tts')};const A=window.Audio;window.Audio=function(...x){const a=new A(...x);for(const ev of ['error','stalled','playing','ended'])a.addEventListener(ev,()=>console.log(ev,a.error&&a.error.code,a.duration));return a}});
if(process.argv[3])await p.route('**/audio/**',r=>r.fulfill({status:404,body:''}));await p.goto(process.argv[2]+'#/phrases');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const a=new Audio();return [a.canPlayType('audio/mpeg'),'speechSynthesis' in window]});console.log(r);
await p.locator('button[aria-label^="Pronounce"]').first().click();await p.waitForTimeout(3000);console.log('tts',await p.evaluate(()=>__tts));await b.close()})();
