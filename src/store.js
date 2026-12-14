// On-device progress store (IndexedDB, single record). Mirrors the old server API.
import fams from '../content/families.json';import drugsRaw from '../content/drugs.json';
const baseDrugs=drugsRaw.map(d=>({...d,img:d.img.replace(/^\//,'')}));let drugs=[...baseDrugs].sort((a,b)=>a.generic.localeCompare(b.generic));
import * as S from './srs.js';
let families=[...fams].sort((a,b)=>a.phase-b.phase);
// User-added drugs/families (from the reference DB) live in mem.added and are merged in.
function merge(){const a=mem.added||{drugs:[],fams:[]};drugs=[...baseDrugs,...a.drugs].sort((x,y)=>x.generic.localeCompare(y.generic));families=[...fams,...a.fams].sort((x,y)=>x.phase-y.phase)}
const K='state',BOX=[0,1,3,7,16,35,90];
const blank=()=>({xp:0,stats:{},lessons:{},days:{},cards:{},srs:{day:'',newDone:0,newPerDay:15}});
const famDrugs=f=>drugs.filter(d=>d.family===f).map(d=>d.id);
// Migrate pre-FSRS progress: enrol finished families; seed the brand card from the old Leitner box.
function migrate(){if(mem.cards&&mem.srs)return;mem.cards={};mem.srs={day:'',newDone:0,newPerDay:15};const now=Date.now();
 for(const f of Object.keys(mem.lessons||{}))S.enroll(mem.cards,famDrugs(f),f,now);
 for(const st of Object.values(mem.stats||{})){const k=S.cid(st.drug_id,'g2b');if(!mem.cards[k]||!st.last)continue;S.grade(mem.cards,k,st.box>0?S.Rating.Good:S.Rating.Again,st.last);if(st.box>=3)S.grade(mem.cards,k,S.Rating.Good,Math.min(now,st.last+864e5))}}
const newLeft=()=>{const r=mem.srs;return Math.max(0,r.newPerDay-(r.day===today()?r.newDone:0))};
let dbp;const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('pharmapath',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const tx=(mode,f)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv',mode),s=t.objectStore('kv'),r=f(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}));
let mem=null;
const load=async()=>{if(mem)return mem;try{mem=(await tx('readonly',s=>s.get(K)))||blank()}catch(e){mem=JSON.parse(localStorage.pp||'null')||blank()}migrate();merge();return mem};
let onChange=()=>{};export const setOnChange=f=>onChange=f;
const save=async(remote)=>{if(!remote){mem.updatedAt=Date.now();onChange()}try{await tx('readwrite',s=>s.put(mem,K))}catch(e){localStorage.pp=JSON.stringify(mem)}};
const bumpNew=()=>{const r=mem.srs,t=today();if(r.day!==t){r.day=t;r.newDone=0}r.newDone++};
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Edmonton'});
const addXp=n=>{const t=today(),d=mem.days[t]||(mem.days[t]={day:t,xp:0,answers:0});d.xp+=n;d.answers++;mem.xp+=n};
const streak=()=>{const ds=mem.days;const has=k=>ds[k]&&ds[k].answers>0;let s=0,d=new Date(today()+'T12:00:00');if(!has(today()))d.setDate(d.getDate()-1);while(has(d.toISOString().slice(0,10))){s++;d.setDate(d.getDate()-1)}return s};
export async function local(p,b){await load();const now=Date.now();
 switch(p){case'content':return{families,drugs};
 case'state':return{xp:mem.xp,streak:streak(),today:mem.days[today()]||{xp:0,answers:0},lessons:mem.lessons,stats:mem.stats,srs:{...S.counts(mem.cards,now,newLeft()),newPerDay:mem.srs.newPerDay,fam:S.famMastery(mem.cards)},week:Object.values(mem.days).sort((a,b)=>b.day.localeCompare(a.day)).slice(0,7)};
 case'answer':{const{drugId,ok}=b;const s=mem.stats[drugId]||(mem.stats[drugId]={drug_id:drugId,seen:0,correct:0,wrong:0,box:0,due:0,last:0});s.box=ok?Math.min(s.box+1,6):Math.max(0,s.box-2);s.seen++;ok?s.correct++:s.wrong++;s.due=now+BOX[s.box]*864e5;s.last=now;addXp(ok?10:2);break}
 case'xp':addXp(Math.min(+b.n||0,50));break;
 case'lesson':{const l=mem.lessons[b.fam];mem.lessons[b.fam]={fam:b.fam,done:1,best:Math.max(l?.best||0,b.score|0),ts:now};addXp(25);S.enroll(mem.cards,famDrugs(b.fam),b.fam,now);for(const r of b.results||[]){const k=S.cid(r.drug,r.facet);const c=mem.cards[k];if(c){if(c.isNew)bumpNew();S.grade(mem.cards,k,r.ok?S.Rating.Good:S.Rating.Again,now)}}break}
 case'session':return{cards:mem.cards,queue:S.buildSession(mem.cards,now,{newPerDay:mem.srs.newPerDay,newDone:mem.srs.newPerDay-newLeft(),ahead:b&&b.ahead?20:0})};
 case'grade':{const c=mem.cards[b.id];if(!c)return{};if(c.isNew)bumpNew();const n=S.grade(mem.cards,b.id,b.rating,now);if(b.xp)addXp(b.rating>1?10:2);await save();return{card:n}}
 case'srsset':mem.srs.newPerDay=Math.max(0,Math.min(60,b.n|0));break;
 case'addDrug':{const a=mem.added||(mem.added={drugs:[],fams:[]});const d=b.drug;if(drugs.some(x=>x.id===d.id))break;if(b.fam&&!families.some(f=>f.id===b.fam.id))a.fams.push(b.fam);a.drugs.push(d);merge();if(mem.lessons[d.family])S.enroll(mem.cards,[d.id],d.family,now);break}
 case'removeDrug':{const a=mem.added;if(!a)break;const d=a.drugs.find(x=>x.id===b.id);if(!d)break;a.drugs=a.drugs.filter(x=>x.id!==b.id);for(const k of Object.keys(mem.cards||{}))if(k.startsWith(b.id+':'))delete mem.cards[k];delete mem.stats[b.id];
  if(a.fams.some(f=>f.id===d.family)&&!a.drugs.some(x=>x.family===d.family)){a.fams=a.fams.filter(f=>f.id!==d.family);delete mem.lessons[d.family]}merge();break}
 case'reset':mem=blank();merge();break;
 case'import':if(!b||typeof b.xp!=='number'||!b.stats)throw new Error('Not a PharmaPath backup');mem={...blank(),...b};if(!b.cards)delete mem.cards;migrate();merge();break}
 await save();return{ok:1,xp:mem.xp}}
export const exportData=async()=>{await load();const blob=new Blob([JSON.stringify({app:'pharmapath',v:1,...mem})],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`pharmapath-backup-${today()}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},1000)};
export const getRaw=async()=>{await load();return mem};
export const isEmpty=m=>!m||(!m.xp&&!Object.keys(m.cards||{}).length&&!Object.keys(m.lessons||{}).length&&!(m.added?.drugs||[]).length);
// Replace local state with a (merged) cloud copy without marking it as a local change.
export const setRaw=async m=>{mem={...blank(),...m};migrate();merge();await save(true)};
