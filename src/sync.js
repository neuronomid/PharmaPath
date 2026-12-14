// Account + cloud sync (Netlify Functions /api/acct/*). Local IndexedDB stays the source of truth; cloud is mirrored.
import {getRaw,setRaw,isEmpty,setOnChange} from './store.js';
const LS='ppAcct';let acct=JSON.parse(localStorage[LS]||'null');// {email,token,syncedAt,pushedAt}
let status={state:acct?'idle':'guest',at:acct?.syncedAt||0,err:''};const subs=new Set();
const emit=(p)=>{status={...status,...p};subs.forEach(f=>f(status))};
export const subscribe=f=>{subs.add(f);f(status);return()=>subs.delete(f)};
export const account=()=>acct;let onPulled=()=>{};export const setOnPulled=f=>onPulled=f;
const saveAcct=()=>acct?localStorage[LS]=JSON.stringify(acct):localStorage.removeItem(LS);
async function call(op,method='GET',body){const r=await fetch('/api/acct/'+op,{method,headers:{'content-type':'application/json',...(acct?.token?{authorization:'Bearer '+acct.token}:{})},body:body&&JSON.stringify(body),cache:'no-store'});
 const d=await r.json().catch(()=>({error:'Network error'}));if(r.status===401&&op!=='login'&&op!=='delete'){acct=null;saveAcct();emit({state:'guest',err:'Session expired — sign in again'})}if(!r.ok)throw new Error(d.error||'Request failed');return d}
const mx=(a,b,f)=>{const o={...a};for(const[k,v]of Object.entries(b||{}))o[k]=o[k]?f(o[k],v):v;return o};
// Union merge: per card keep the most recent review; stats/days keep the larger; settings from the newer copy.
export function mergeState(L,C){if(isEmpty(C))return L;if(isEmpty(L))return C;const nw=(L.updatedAt||0)>=(C.updatedAt||0)?L:C;
 const ad=(a,b)=>{const ids=new Set((a||[]).map(x=>x.id));return[...(a||[]),...(b||[]).filter(x=>!ids.has(x.id))]};
 return{...nw,xp:Math.max(L.xp||0,C.xp||0),cards:mx(L.cards,C.cards,(a,b)=>((b.last_review||0)>(a.last_review||0)||((b.last_review||0)===(a.last_review||0)&&(b.reps||0)>(a.reps||0)))?b:a),
  stats:mx(L.stats,C.stats,(a,b)=>(b.seen||0)>(a.seen||0)?b:a),days:mx(L.days,C.days,(a,b)=>(b.answers||0)>(a.answers||0)?b:a),
  lessons:mx(L.lessons,C.lessons,(a,b)=>({...a,best:Math.max(a.best||0,b.best||0),ts:Math.max(a.ts||0,b.ts||0)})),
  added:{drugs:ad(L.added?.drugs,C.added?.drugs),fams:ad(L.added?.fams,C.added?.fams)},updatedAt:Date.now()}}
let busy=false,again=false,timer;
async function push(){if(!acct)return;if(!navigator.onLine){emit({state:'offline'});return}if(busy){again=true;return}busy=true;emit({state:'syncing'});
 try{const m=await getRaw();await call('state','PUT',{state:m,updatedAt:m.updatedAt||Date.now()});acct.syncedAt=Date.now();saveAcct();emit({state:'synced',at:acct.syncedAt,err:''})}catch(e){emit({state:'error',err:e.message})}busy=false;if(again){again=false;push()}}
export async function pull(){if(!acct)return;if(!navigator.onLine){emit({state:'offline'});return}emit({state:'syncing'});
 try{const d=await call('state');const L=await getRaw();if(d.state){const m=mergeState(L,{...d.state,updatedAt:d.updatedAt});if(m!==L){await setRaw(m);onPulled()}}
  const L2=await getRaw();if(!d.state||JSON.stringify(L2)!==JSON.stringify(d.state))await push();else{acct.syncedAt=Date.now();saveAcct();emit({state:'synced',at:acct.syncedAt,err:''})}}catch(e){if(acct)emit({state:'error',err:e.message})}}
setOnChange(()=>{if(!acct)return;acct.dirty=1;saveAcct();clearTimeout(timer);timer=setTimeout(push,2000);emit({state:navigator.onLine?'pending':'offline'})});
export async function signIn(email,password,isNew){const d=await call(isNew?'signup':'login','POST',{email,password});acct={email:d.email,token:d.token,admin:!!d.admin,syncedAt:0};hb();saveAcct();await pull();return acct}
export function signOut(){acct=null;saveAcct();emit({state:'guest',at:0,err:''})}
export async function deleteAccount(password){await call('delete','POST',{password});signOut()}
if(typeof window!=='undefined'){addEventListener('online',()=>acct&&pull());addEventListener('focus',()=>acct&&pull());document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&acct&&pull())}
export const adminCall=(op,body)=>call(op,body?'POST':'GET',body);
// Anonymous heartbeat (~60s while visible) for visitor/online counts; also refreshes the admin flag.
const did=()=>localStorage.ppDid||(localStorage.ppDid=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)));
async function hb(){if(!navigator.onLine||document.visibilityState==='hidden')return;try{const d=await call('hb','POST',{did:did()});if(acct&&acct.admin!==d.admin){acct.admin=d.admin;saveAcct();emit({})}}catch(e){}}
if(typeof window!=='undefined'){hb();setInterval(hb,6e4);document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&hb())}
