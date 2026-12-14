import {SYN,SIG} from './extra.js';
import {local} from './store.js';
import {diff,checkAns,normAns} from './answer.js';export {diff,checkAns,normAns};
export const api=(p,b)=>local(p,b);
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const pick=(a,n)=>shuffle(a).slice(0,n);
export const bp=d=>{const l=d.brandList||[];const n=brand(d);return l.find(b=>b.name===n)||l.find(b=>n.startsWith(b.name))||null};
export const brand=d=>{let s=d.brands.split(/[;,]/)[0].trim();const m=s.match(/^Generics?\s*\(([^,)]+)/i);if(m)return m[1].replace(/e\.g\.\s*/,'').trim();return s.replace(/\(.*?\)/g,'').trim()};
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
import CLIPS from './clips.json';const CL=new Set(CLIPS);
export const clipId=t=>{let x=5381;for(let i=0;i<t.length;i++)x=(x*33+t.charCodeAt(i))>>>0;return x.toString(16)};
let voice;function getVoice(){const vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'));const sc=v=>(/premium|enhanced|natural|neural/i.test(v.name)?8:0)+(/Samantha|Ava|Allison|Google US|Jenny|Aria/i.test(v.name)?4:0)+(/en-(CA|US)/.test(v.lang)?2:0)+(v.localService?1:0);return vs.sort((a,b)=>sc(b)-sc(a))[0]}
let au;export function speak(t,rate=.85){const id=clipId(t);if(!CL.has(id))return speakTTS(t,rate);
 if('speechSynthesis'in window)speechSynthesis.cancel();if(au){au.pause();au.onerror=au.onstalled=null}
 const el=new Audio();au=el;let done=0;const fb=()=>{if(done||au!==el)return;done=1;el.pause();speakTTS(t,rate)};
 el.preload='auto';el.onerror=fb;el.onstalled=fb;el.onplaying=()=>{done=1};el.src=import.meta.env.BASE_URL+'audio/'+id+'.mp3';
 if(rate<.7){el.preservesPitch=true;el.playbackRate=.75}
 const p=el.play();if(p&&p.catch)p.catch(fb);setTimeout(()=>{if(!done&&(el.paused||el.readyState<3))fb()},2000)}
function speakTTS(t,rate){if(!('speechSynthesis'in window))return alert('Speech not supported in this browser');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\//g,' and '));voice=voice||getVoice();if(voice)u.voice=voice;u.lang='en-CA';u.rate=rate;speechSynthesis.speak(u)}
if(typeof window!=='undefined'&&'speechSynthesis'in window)speechSynthesis.onvoiceschanged=()=>{voice=getVoice()};
// Levenshtein with alignment for diff display

// ---------- sig ----------
const SIGMAP=Object.fromEntries(SIG.map(s=>[s[0].split(' ')[0],s[2]]));
export function sigTokens(s){s=s.toUpperCase().replace(/[.,]/g,' ').replace(/[()]/g,' ').replace(/\b(?:X|F|FOR)\s*(\d+)\s*(D|DAYS?)\b/g,'F$1D').replace(/\b(?:X|F|FOR)\s*(\d+)\s*(W|WEEKS?|WKS?)\b/g,'F$1W').replace(/\bQ\s*(\d+(-\d+)?)\s*H(RS?|OURS?)?\b/g,'Q$1H').replace(/\b(\d+(?:\/\d+|-\d+|\.\d+)?)\s*(TABS?|TABLETS?|T|CAPS?|CAPSULES?|C)\b/g,'$1 $2').replace(/\b(\d+(?:\.\d+)?)\s*(MG|ML|UNITS?|U)\b/g,'$1 $2')
 .replace(/\bWITH FOOD\b/g,'WF').replace(/\bAT BEDTIME\b/g,'QHS').replace(/\bAS NEEDED\b/g,'PRN');
 return s.split(/\s+/).filter(Boolean).map(t=>SYN[t]||t)}
export function sigCheck(input,ans){const a=sigTokens(input).sort().join(' '),b=sigTokens(ans).sort().join(' ');if(a===b)return 2;
 const A=new Set(sigTokens(input)),B=sigTokens(ans);const miss=B.filter(t=>!A.has(t));return miss.length===1&&miss[0]==='PO'?1:0}
const NUMW={'1':'1','2':'2','1/2':'one-half'};
export function sigExpand(s){const t=sigTokens(s);const out=[];let verb='';for(let i=0;i<t.length;i++){const k=t[i];
 if(/^[\d./-]+$/.test(k)){const nx=t[i+1];const n=k;if(nx==='T'){out.push((verb||'Take')+' '+(NUMW[n]||n)+' '+(n==='1'||n==='1/2'?'tablet':'tablet(s)'));i++;verb='x'}else if(nx==='C'){out.push('Take '+n+' capsule'+(n==='1'?'':'s'));i++;verb='x'}else if(nx==='PUFF'){out.push(n+' puff'+(n==='1'?'':'s'));i++}else if(nx==='GTT'){out.push(n+' drop'+(n==='1'?'':'s'));i++}else if(nx==='SPR'){out.push(n+' spray'+(n==='1'?'':'s'));i++}else if(nx==='ML'){out.push('Take '+n+' mL');i++}else if(nx==='UNITS'){out.push(n+' units');i++}else if(nx==='MG'){out.push(n+' mg');i++}else out.push(n);continue}
 if(k==='MAX'){out.push('do not exceed');continue}if(/^X(\d+)D$/.test(k)){out.push('for '+k.slice(1,-1)+' days');continue}if(/^Q([\d-]+)H$/.test(k)){out.push('every '+k.slice(1,-1).replace('-',' to ')+' hours');continue}
 if(k==='T'){out.push('tablet');continue}if(k==='THEN'||k==='TODAY'){out.push(k.toLowerCase());continue}
 out.push(SIGMAP[k]||k.toLowerCase())}
 let r=out.join(' ').replace(/^(\d+ puffs?) inhale/,'Inhale $1').replace(/^(\d+ drops?) (in .*?eye)/,'Instill $1 $2').replace(/^(\d+ sprays?)/,'Use $1').replace(/^(\d+ units) inject/,'Inject $1').replace(/^(\d+ mg) inject/,'Inject $1').replace(/Take (.*?) under the tongue/,'Dissolve $1 under the tongue');return cap(r)}
// ---------- quiz ----------
export const MODES=[['g2b','Generic → Brand'],['b2g','Brand → Generic'],['use2d','Use → Drug'],['cls2d','Class → Drug'],['d2cls','Drug → Class'],['d2use','Drug → Use'],['img2n','Image → Name'],['match','Matching pairs']];
const opts=(ans,pool,f,n=3)=>{const seen=new Set([f(ans).toLowerCase()]),r=[];for(const d of pool){const v=f(d);if(!seen.has(v.toLowerCase())){seen.add(v.toLowerCase());r.push(d)}if(r.length>=n)break}return r};
function distractorPool(d,all,fams){const fam=all.filter(x=>x.family===d.family&&x.id!==d.id);const ph=fams.find(f=>f.id===d.family).phase;const same=all.filter(x=>x.family!==d.family&&fams.find(f=>f.id===x.family).phase===ph);return [...shuffle(fam),...shuffle(same),...shuffle(all)]}
export function makeQ(mode,d,all,fams){const P=distractorPool(d,all,fams);const fam=fams.find(f=>f.id===d.family);
 const mk=(prompt,f,sub,img)=>{const ds=opts(d,P,f);return{mode,drug:d,prompt,sub,img,choices:shuffle([d,...ds]).map(x=>({id:x.id,label:f(x)})),answer:d.id}};
 switch(mode){case'g2b':return mk(cap(d.generic),brand,'What is the Canadian brand?');
 case'b2g':return mk(brand(d),x=>x.generic,'What is the generic name?');
 case'use2d':return mk(d.uses,x=>`${x.generic} (${brand(x)})`,'Which drug is commonly used for this?');
 case'd2use':return mk(`${cap(d.generic)} (${brand(d)})`,x=>x.uses,'What is it commonly used for?');
 case'cls2d':{const pool=all.filter(x=>x.family!==d.family);const ds=opts(d,shuffle(pool.filter(x=>fams.find(f=>f.id===x.family).phase===fam.phase)).concat(shuffle(pool)),x=>x.generic);return{mode,drug:d,prompt:fam.name,sub:'Which drug belongs to this class?',choices:shuffle([d,...ds]).map(x=>({id:x.id,label:`${x.generic} (${brand(x)})`})),answer:d.id}}
 case'd2cls':{const others=shuffle(fams.filter(f=>f.id!==fam.id).sort((a,b)=>Math.abs(a.phase-fam.phase)-Math.abs(b.phase-fam.phase)).slice(0,6)).slice(0,3);return{mode,drug:d,prompt:`${cap(d.generic)} (${brand(d)})`,sub:'Which class / family?',choices:shuffle([fam,...others]).map(f=>({id:f.id===fam.id?d.id:'x'+f.id,label:f.name})),answer:d.id}}
 case'img2n':return mk('',x=>`${brand(x)} · ${x.generic}`,'Which drug is this?',d.img);}}
export function buildQuiz(modes,drugs,all,fams,n,stats={}){const now=Date.now();
 const w=d=>{const s=stats[d.id];if(!s)return 1+Math.random();return (s.due<now?2:0)+(s.wrong-s.correct*.5)*.5+Math.random()};
 const order=[...drugs].sort((a,b)=>w(b)-w(a));const qs=[];let i=0;
 while(qs.length<n&&order.length){const mode=modes[qs.length%modes.length];if(mode==='match'){const set=pick(drugs,Math.min(4,drugs.length));if(set.length>=3)qs.push({mode:'match',pairs:set});else qs.push(makeQ('g2b',order[i%order.length],all,fams))}
  else{let d=order[i%order.length];if(mode==='img2n'){const real=order.filter(x=>!x.img.endsWith('.svg')&&!x.img.startsWith('data:'));d=real.length?real[i%real.length]:d;if(!real.length){qs.push(makeQ('b2g',d,all,fams));i++;continue}}qs.push(makeQ(mode,d,all,fams));i++}}
 return shuffle(qs)}

let ac;export function fx(ok){try{navigator.vibrate&&navigator.vibrate(ok?25:[50,40,50])}catch(e){}
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime;(ok?[660,880]:[220,180]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ok?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.09);g.gain.exponentialRampToValueAtTime(.12,t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.16);o.connect(g).connect(ac.destination);o.start(t+i*.09);o.stop(t+i*.09+.18)})}catch(e){}}
