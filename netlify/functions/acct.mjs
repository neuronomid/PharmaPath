import {getStore} from '@netlify/blobs';import crypto from 'node:crypto';
const j=(s,b)=>new Response(JSON.stringify(b),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const users=()=>getStore({name:'users',consistency:'strong'}),states=()=>getStore({name:'states',consistency:'strong'}),rl=()=>getStore({name:'ratelimit',consistency:'strong'});
let SEC;const SECRET=()=>SEC;async function loadSecret(){if(SEC)return;if(process.env.PP_SESSION_SECRET){SEC=process.env.PP_SESSION_SECRET;return}const c=getStore({name:'config',consistency:'strong'});let s=await c.get('hmac');if(!s){s=crypto.randomBytes(32).toString('hex');await c.set('hmac',s,{onlyIfNew:true}).catch(()=>{});s=await c.get('hmac')}SEC=s}
const b64=b=>Buffer.from(b).toString('base64url');
const sign=p=>{const body=b64(JSON.stringify(p));return body+'.'+crypto.createHmac('sha256',SECRET()).update(body).digest('base64url')};
const verify=t=>{if(!t)return null;const[b,s]=t.split('.');if(!b||!s)return null;const e=crypto.createHmac('sha256',SECRET()).update(b).digest('base64url');if(e.length!==s.length||!crypto.timingSafeEqual(Buffer.from(e),Buffer.from(s)))return null;const p=JSON.parse(Buffer.from(b,'base64url'));return p.exp>Date.now()?p:null};
const hash=(pw,salt)=>new Promise((r,x)=>crypto.scrypt(pw,salt,64,{N:16384,r:8,p:1},(e,k)=>e?x(e):r(k.toString('hex'))));
const key=e=>crypto.createHash('sha256').update(e).digest('hex');
const ADMINS=()=>(process.env.ADMIN_EMAILS||DEFAULT_ADMINS).split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const DEFAULT_ADMINS='omidraft@gmail.com';
const isAdmin=e=>ADMINS().includes(e);
const visits=()=>getStore({name:'visitors',consistency:'strong'});
const all=async st=>{const {blobs}=await st.list();return (await Promise.all(blobs.map(async b=>[b.key,await st.get(b.key,{type:'json'}).catch(()=>null)]))).filter(x=>x[1])};
const DAY=864e5;const ymd=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Edmonton'});
const EMAIL=/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
async function limited(ip,email){const k=key('rl|'+email),s=rl(),now=Date.now();const r=(await s.get(k,{type:'json'}))||{n:0,t:now};if(now-r.t>15*60e3){r.n=0;r.t=now}return{k,r,s,bad:r.n>=8}}
async function auth(req){const t=(req.headers.get('authorization')||'').replace(/^Bearer /,'');const p=verify(t);if(!p)return null;const u=await users().get(p.uid,{type:'json'});return u&&u.ver===p.ver?{...p,u}:null}
export default async(req)=>{const op=new URL(req.url).pathname.split('/').pop();
 try{await loadSecret();const body=req.method==='POST'||req.method==='PUT'?await req.json().catch(()=>({})):{};
 if(op==='signup'||op==='login'){const email=String(body.email||'').trim().toLowerCase(),pw=String(body.password||'');
  if(!EMAIL.test(email)||email.length>254)return j(400,{error:'Enter a valid email'});if(pw.length<8||pw.length>200)return j(400,{error:'Password must be at least 8 characters'});
  const uid=key(email),U=users();
  if(op==='signup'){if(await U.get(uid))return j(409,{error:'An account with this email already exists'});const salt=crypto.randomBytes(16).toString('hex');await U.setJSON(uid,{email,salt,hash:await hash(pw,salt),ver:1,created:Date.now()});return j(200,{token:sign({uid,ver:1,exp:Date.now()+90*864e5}),email,admin:isAdmin(email)})}
  const ip=req.headers.get('x-nf-client-connection-ip')||'?';const L=await limited(ip,email);if(L.bad)return j(429,{error:'Too many attempts. Try again in 15 minutes.'});
  const u=await U.get(uid,{type:'json'});const h=u?await hash(pw,u.salt):await hash(pw,'x');
  if(!u||!crypto.timingSafeEqual(Buffer.from(h),Buffer.from(u.hash))){L.r.n++;await L.s.setJSON(L.k,L.r);return j(401,{error:'Wrong email or password'})}
  await L.s.delete(L.k);return j(200,{token:sign({uid,ver:u.ver,exp:Date.now()+90*864e5}),email,admin:isAdmin(email)})}
 if(op==='hb'&&req.method==='POST'){const did=String(body.did||'').slice(0,64);if(!/^[\w-]{8,64}$/.test(did))return j(400,{error:'bad id'});const a=await auth(req).catch(()=>null);const V=visits(),now=Date.now();const v=(await V.get(did,{type:'json'}))||{first:now,days:[]};v.last=now;const d=ymd(now);if(!v.days.includes(d))v.days=[...v.days.slice(-40),d];if(a)v.uid=a.uid;await V.setJSON(did,v);
  if(a&&now-(a.u.lastSeen||0)>5*60e3){a.u.lastSeen=now;await users().setJSON(a.uid,a.u)}return j(200,{ok:1,admin:a?isAdmin(a.u.email):false})}
 const a=await auth(req);if(!a)return j(401,{error:'Signed out'});
 if(op==='me')return j(200,{email:a.u.email,admin:isAdmin(a.u.email)});
 if(op.startsWith('admin')){if(!isAdmin(a.u.email))return j(403,{error:'Admins only'});
  if(op==='admin-del'&&req.method==='POST'){const id=String(body.uid||'');if(id===a.uid)return j(400,{error:"Can't delete yourself here"});await states().delete(id);await users().delete(id);return j(200,{ok:1})}
  if(op==='admin'){const now=Date.now(),t=ymd(now),[V,U,S]=await Promise.all([all(visits()),all(users()),all(states())]);const sm=Object.fromEntries(S);
   const inDays=(v,n)=>v.days.some(d=>d>=ymd(now-(n-1)*DAY));const sum=st=>{const c=Object.values(st?.cards||{});return{xp:st?.xp||0,lessons:Object.keys(st?.lessons||{}).length,cards:c.length,reviewed:c.filter(x=>!x.isNew).length,answers:Object.values(st?.stats||{}).reduce((a,x)=>a+(x.seen||0),0),added:(st?.added?.drugs||[]).length}};
   const users_=U.map(([uid,u])=>({uid,email:u.email,created:u.created,lastSeen:u.lastSeen||0,admin:isAdmin(u.email),...sum(sm[uid]?.state),synced:sm[uid]?.updatedAt||0})).sort((x,y)=>y.created-x.created);
   const su={};for(const u of users_){const d=ymd(u.created);su[d]=(su[d]||0)+1}
   const addc={};for(const[,s]of S)for(const d of s.state?.added?.drugs||[])addc[d.generic||d.id]=(addc[d.generic||d.id]||0)+1;
   const n=users_.length||1,avg=k=>Math.round(users_.reduce((a,u)=>a+u[k],0)/n);
   const vs=V.map(x=>x[1]);
   return j(200,{visitors:{total:vs.length,today:vs.filter(v=>v.days.includes(t)).length,d7:vs.filter(v=>inDays(v,7)).length,d30:vs.filter(v=>inDays(v,30)).length,online:vs.filter(v=>now-v.last<3*60e3).length,onlineSignedIn:vs.filter(v=>v.uid&&now-v.last<3*60e3).length},
    users:{total:users_.length,activeToday:new Set(vs.filter(v=>v.uid&&v.days.includes(t)).map(v=>v.uid)).size,signups:Object.entries(su).sort(),avg:{xp:avg('xp'),lessons:avg('lessons'),reviewed:avg('reviewed'),answers:avg('answers')}},
    topAdded:Object.entries(addc).sort((a,b)=>b[1]-a[1]).slice(0,10),list:users_})}}
 if(op==='state'){const S=states();if(req.method==='GET'){const s=await S.get(a.uid,{type:'json'});return j(200,{state:s?.state||null,updatedAt:s?.updatedAt||0,email:a.u.email})}
  if(req.method==='PUT'){if(!body.state||typeof body.state!=='object')return j(400,{error:'bad state'});const str=JSON.stringify(body.state);if(str.length>5e6)return j(413,{error:'too large'});const updatedAt=+body.updatedAt||Date.now();await S.setJSON(a.uid,{state:body.state,updatedAt});return j(200,{ok:1,updatedAt})}}
 if(op==='delete'&&req.method==='POST'){const h=await hash(String(body.password||''),a.u.salt);if(!crypto.timingSafeEqual(Buffer.from(h),Buffer.from(a.u.hash)))return j(401,{error:'Wrong password'});await states().delete(a.uid);await users().delete(a.uid);return j(200,{ok:1})}
 return j(404,{error:'not found'})}catch(e){return j(500,{error:'Server error'})}};
export const config={path:'/api/acct/*'};
