const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2]||'http://localhost:8787/';
const R=['','drug/accupril','lesson/ace','search','quiz','quiz/run?modes=g2b,match&n=5','practice','sig','dictation','scenarios','scenario/1','phrases','me','lesson/kroll'];
const issues={};for(const w of [360,390,430]){const c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:780},hasTouch:true,isMobile:true});const p=await c.newPage();
for(const r of R){await p.goto(base+'#/'+r);await p.waitForTimeout(500);
const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const res={ov:document.documentElement.scrollWidth-W,small:[],font:[]};
document.querySelectorAll('a,button,input,select,textarea,[role=button]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.height<44||r.width<44))res.small.push((e.innerText||e.ariaLabel||e.tagName).slice(0,18)+` ${r.width|0}x${r.height|0}`)});
document.querySelectorAll('body *').forEach(e=>{if(e.children.length===0&&e.innerText&&e.innerText.trim()){const f=parseFloat(getComputedStyle(e).fontSize);if(f<12)res.font.push(e.innerText.slice(0,15)+' '+f)}});
window.scrollTo(0,1e6);const nav=document.querySelector('nav').getBoundingClientRect().top;const m=document.querySelector('main').lastElementChild?.getBoundingClientRect().bottom;res.navOverlap=m>nav+1?Math.round(m-nav):0;return res});
const k=r||'home';(issues[k]??={})[w]={ov:o.ov,nav:o.navOverlap,small:[...new Set(o.small)].slice(0,8),font:[...new Set(o.font)].slice(0,4)};}await c.close()}
for(const k in issues){console.log('##',k);for(const w in issues[k])console.log(' ',w,JSON.stringify(issues[k][w]))}await b.close()})()
