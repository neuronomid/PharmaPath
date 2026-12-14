import {exportData} from './store.js';import * as Sync from './sync.js';
import React,{useEffect,useState,createContext,useContext,useMemo} from 'react';
import {api,brand,cap} from './lib.js';import {DrugCard,Img,Bar,FamChip,Ring,Info} from './ui.jsx';
import Review from './Review.jsx';
import {loadRef,toLearn,refBrand,placeholder,autoPron,ATCC,stemTip} from './ref.js';
import {Lesson,QuizBuilder,QuizRun,Dictation,Sig,Scenarios,Scenario,Phrases,Practice} from './Quiz.jsx';
export const Ctx=createContext();export const useApp=()=>useContext(Ctx);
const useHash=()=>{const [h,set]=useState(location.hash.slice(1)||'/');useEffect(()=>{const f=()=>{set(location.hash.slice(1)||'/');window.scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return h};
export const go=p=>location.hash=p;
const LEVEL=xp=>Math.floor(Math.sqrt(xp/50))+1;
export default function App(){const [c,setC]=useState(null),[st,setSt]=useState(null),h=useHash();
 const refresh=()=>api('state').then(setSt);const reload=()=>Promise.all([api('content').then(setC),refresh()]);useEffect(()=>{api('content').then(setC);refresh();Sync.setOnPulled(reload);Sync.pull()},[]);
 const ctx=useMemo(()=>c&&{...c,fam:Object.fromEntries(c.families.map(f=>[f.id,f])),st,refresh,reload,answer:(drugId,ok)=>api('answer',{drugId,ok}).then(refresh)},[c,st]);
 if(!ctx||!st)return <div className="min-h-screen grid place-items-center text-slate-400">Loading…</div>;
 const [path,qs]=h.split('?');const seg=path.split('/').filter(Boolean);const q=new URLSearchParams(qs||'');
 let V;switch(seg[0]){case'lesson':V=<Lesson id={seg[1]}/>;break;case'quiz':V=seg[1]==='run'?<QuizRun q={q}/>:<QuizBuilder/>;break;case'review':V=<Review key={h}/>;break;case'practice':V=<Practice/>;break;case'dictation':V=<Dictation/>;break;case'sig':V=<Sig/>;break;
 case'scenarios':V=<Scenarios/>;break;case'scenario':V=<Scenario id={seg[1]}/>;break;case'phrases':V=<Phrases/>;break;case'search':V=<Search/>;break;case'drug':V=<Drug id={seg[1]}/>;break;case'ref':V=<Ref id={seg[1]}/>;break;case'admin':V=<Admin/>;break;case'me':V=<Me/>;break;default:V=<Home/>}
 const tab=seg[0]||'';
 return <Ctx.Provider value={ctx}><div className="min-h-screen pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
 <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)] backdrop-blur bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800"><div className="max-w-3xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(.5rem,env(safe-area-inset-right))] h-14 flex items-center justify-between">
 <a href="#/" className="font-extrabold text-lg max-[374px]:text-base tracking-tight min-h-[44px] inline-flex items-center gap-2 shrink-0"><img src="mascot.png" alt="" className="w-8 h-8 rounded-lg"/><span className="whitespace-nowrap"><span className="text-teal-600">Pharma</span>Path</span></a>
 <div className="flex items-center gap-1 text-sm font-bold min-w-0 flex-nowrap"><span title="Day streak" className="chip whitespace-nowrap shrink-0 px-2 bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 text-xs">🔥{st.streak}</span><span title={"XP · level "+LEVEL(st.xp)} className="chip whitespace-nowrap shrink-0 px-2 bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 text-xs">⭐{st.xp>=1e4?(st.xp/1e3|0)+"k":st.xp}<span className="max-[359px]:hidden"> · Lv{LEVEL(st.xp)}</span></span>
 <button aria-label="Toggle dark mode" className="w-11 h-11 shrink-0 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" onClick={()=>{const d=document.documentElement.classList.toggle('dark');localStorage.theme=d?'dark':'light'}}>🌓</button></div></div></header>
 <main key={seg[0]+(seg[1]||'')} className="max-w-3xl mx-auto px-[max(1rem,env(safe-area-inset-left))] py-5 up">{V}</main>
 <nav className="bnav fixed bottom-0 inset-x-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]"><div className="max-w-3xl mx-auto grid grid-cols-5">
 {[['','🗺️','Learn',['','lesson']],['review','🔁','Review',['review']],['practice','🎧','Practice',['practice','quiz','dictation','sig','scenarios','scenario','phrases']],['search','🔎','Search',['search','drug']],['me','📈','Me',['me']]].map(([p,i,l,m])=>
 <a key={l} href={'#/'+p} className={'flex flex-col items-center justify-center min-h-[56px] text-xs font-semibold transition active:scale-90 '+(m.includes(tab)?'text-teal-600':'text-slate-500')}><span className="text-xl relative">{i}{p==='review'&&(st.srs.due+st.srs.fresh)>0&&<span data-badge className="absolute -top-1 -right-4 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-white text-[11px] leading-5 font-bold text-center">{Math.min(99,st.srs.due+st.srs.fresh)}</span>}</span>{l}</a>)}</div></nav></div></Ctx.Provider>}
function Home(){const {families,drugs,st,fam}=useApp();const phases=[...new Set(families.map(f=>f.phase))];const done=Object.keys(st.lessons).length;
 const next=families.find(f=>!st.lessons[f.id]);const due=st.srs.due+st.srs.fresh;
 const [open,setOpen_]=useState(()=>{try{return JSON.parse(localStorage.phaseOpen||'null')}catch(e){return null}});const setOpen=o=>{localStorage.phaseOpen=JSON.stringify(o);setOpen_(o)};
 const isOpen=p=>open&&p in open?open[p]:p===(next?next.phase:phases[0]);
 return <div className="space-y-5">
 <section className="card p-5 bg-gradient-to-br from-teal-600 to-cyan-700 text-white border-0"><div className="text-sm opacity-80">Your learning path</div><div className="text-2xl font-extrabold">{done}/{families.length} families · {drugs.length} drugs</div>
 <div className="mt-3"><Bar v={done/families.length} color="#fde68a"/></div>
 <div className="mt-4 flex flex-wrap gap-2">{next&&<a href={'#/lesson/'+next.id} className="btn bg-white text-teal-700">▶ Continue: {next.name}</a>}
 {due>0&&<a href="#/review" className="btn bg-teal-800/60 text-white">🔁 Daily review · {due}</a>}</div></section>
 <div className="flex justify-end gap-2"><button className="btn-g min-h-[44px] text-sm" onClick={()=>setOpen(Object.fromEntries(phases.map(p=>[p,1])))}>Expand all</button><button className="btn-g min-h-[44px] text-sm" onClick={()=>setOpen(Object.fromEntries(phases.map(p=>[p,0])))}>Collapse all</button></div>
 {phases.map(p=>{const fs=families.filter(f=>f.phase===p);const dn=fs.filter(f=>st.lessons[f.id]).length;const isO=isOpen(p);return <section key={p} data-phase={p}><h2><button aria-expanded={!!isO} aria-controls={'ph'+p} onClick={()=>setOpen({...open,[p]:isO?0:1})} className="w-full min-h-[44px] flex items-center gap-2 text-left font-bold text-slate-600 dark:text-slate-300 text-sm uppercase tracking-wide py-2">
 <span className={'transition-transform duration-300 '+(isO?'rotate-90':'')} aria-hidden><svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path d="M7 4l6 6-6 6" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span className="flex-1 min-w-0">Phase {p} · {fs[0].phaseName}</span><span className={'chip normal-case '+(dn===fs.length?'bg-emerald-100 text-emerald-700':'bg-slate-100 dark:bg-slate-800')}>{dn}/{fs.length} families</span></button></h2>
 <div id={'ph'+p} className="grid transition-[grid-template-rows] duration-300 ease-out" style={{gridTemplateRows:isO?'1fr':'0fr'}}><div className="overflow-hidden" inert={isO?undefined:''}><div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">{fs.map(f=>{const ds=drugs.filter(d=>d.family===f.id);const l=st.lessons[f.id];const fm=st.srs.fam[f.id];const m=fm?Math.round(fm.m/fm.n*ds.length):0;
 return <a key={f.id} href={'#/lesson/'+f.id} className="card p-4 flex gap-3 items-center min-w-0 hover:shadow-md transition">
 <Ring v={m/ds.length} color={f.color} size={52}><span className="text-2xl">{f.emoji}</span></Ring>
 <div className="min-w-0 flex-1"><div className="font-bold truncate">{f.name}</div><div className="text-xs text-slate-500">{ds.length} drugs {f.suffix&&'· '+f.suffix.split(' ')[0]}</div><div className="text-xs text-slate-500 mt-0.5">{m}/{ds.length} mastered</div></div>
 <div className="text-xl">{l?(l.best>=80?'🏆':'✅'):'›'}</div></a>})}</div></div></div></section>})}
 </div>}
const Row=({href,b,g,sub})=><li><a href={href} className="card block px-4 py-3 hover:shadow-md"><div className="text-xl font-black leading-tight break-words">{b}</div><div className="text-base font-semibold text-slate-600 dark:text-slate-300 break-words">{g}</div>{sub&&<div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{sub}</div>}</a></li>;
function Search(){const {drugs,fam}=useApp();const [t,setT]=useState(sessionStorage.q||'');const [ref,setRef]=useState(null);useEffect(()=>{loadRef().then(setRef)},[]);
 const s=t.toLowerCase().trim();sessionStorage.q=t;
 const r=useMemo(()=>{if(!s)return drugs;return drugs.map(d=>{const g=d.generic.toLowerCase(),b=(d.brands+' '+d.deckBrand).toLowerCase();const sc=g.startsWith(s)||brand(d).toLowerCase().startsWith(s)?3:g.includes(s)||b.includes(s)?2:(fam[d.family].name+' '+d.uses+' '+d.action+' '+fam[d.family].suffix).toLowerCase().includes(s)?1:0;return[sc,d]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])},[s,drugs]);
 const rr=useMemo(()=>{if(!s||!ref)return[];const byRef=Object.fromEntries(drugs.filter(d=>d.ref).map(d=>[d.ref,d]));const seen=new Set(r.map(d=>d.id));const out=[];
  for(const h of ref.ms.search(s).slice(0,60)){const e=ref.by[h.id];const L=byRef[e.id]||(e.learn&&drugs.find(d=>e.learn.includes(d.id)));if(L){if(!seen.has(L.id)){seen.add(L.id);out.push({L})}}else out.push({e})}return out},[s,ref,drugs,r]);
 const topL=s&&r.length&&(r[0].generic.toLowerCase().startsWith(s)||brand(r[0]).toLowerCase().startsWith(s))?r[0]:(!r.length&&rr[0]?.L)||null;const topR=!topL&&rr.length?rr[0].e:null;
 const n=r.length+rr.length;
 return <div><input autoFocus={!matchMedia('(pointer:coarse)').matches} value={t} onChange={e=>setT(e.target.value)} placeholder="Search generic, brand, class, use…" className="inp sticky top-16 z-10" aria-label="Search drugs"/>
 <div className="text-sm text-slate-500 my-2">{s?`${n} results`:`${drugs.length} learning drugs · type to search ${ref?ref.R.length.toLocaleString():'1,789'} Canadian reference drugs`}</div>
 {topL&&<a href={'#/drug/'+topL.id} className="block mb-3" data-top><DrugCard d={topL} f={fam[topL.family]}/></a>}
 {topR&&<div className="mb-3" data-top><RefCard e={topR}/></div>}
 <ul className="space-y-2">{r.filter(d=>d!==topL).slice(0,80).map(d=><Row key={d.id} href={'#/drug/'+d.id} b={brand(d)} g={cap(d.generic)} sub={s&&'📚 Learning · '+fam[d.family].name}/>)}
 {rr.filter(x=>x.e!==topR||!x.e).filter(x=>x.L!==topL).slice(0,50).map(({e,L})=>L?<Row key={L.id} href={'#/drug/'+L.id} b={brand(L)} g={cap(L.generic)} sub={'📚 Learning · '+fam[L.family].name}/>:<Row key={e.id} href={'#/ref/'+e.id} b={refBrand(e)} g={cap(e.g)} sub={'🔎 Reference · '+e.cls}/>)}</ul></div>}
function RefCard({e,full}){const {drugs,families,reload}=useApp();const [color,group]=ATCC[e.atc[0]]||ATCC.V;const b=refBrand(e);
 const linked=drugs.find(d=>d.ref===e.id)||(e.learn&&drugs.find(d=>e.learn.includes(d.id)));
 const add=async()=>{const {drug,fam}=toLearn(e,families);await api('addDrug',{drug,fam});await reload()};
 return <div className="card p-4 pop"><div className="break-words"><div className="text-[32px] font-black leading-tight" style={{color}}>{b}</div>
 <div className="text-base text-slate-500 italic flex items-center gap-2 flex-wrap">{autoPron(b)} <span className="text-xs not-italic">(auto)</span></div>
 <div className="text-2xl font-bold leading-snug mt-1">{cap(e.g)}</div><div className="text-base text-slate-500 italic flex items-center gap-2 flex-wrap mt-1">{autoPron(e.g)} <span className="text-xs not-italic">(auto)</span></div></div>
 <img src={placeholder(e,b)} alt={`${b} placeholder`} className="mt-3 w-full max-h-56 object-contain rounded-xl"/>
 <Info e={e} color={color} full={full} what={e.how} uses={e.uses}/>
 <div className="mt-4 flex gap-2 flex-wrap">{!full&&<a className="btn-g" href={'#/ref/'+e.id}>Full details</a>}
 {linked?<a className="btn-g" href={'#/drug/'+linked.id}>📚 In Learn: open card</a>:<button className="btn-p" data-add onClick={add}>➕ Add to Learn</button>}</div>
 {full&&<p className="mt-3 text-xs text-slate-400">Image is a placeholder. Study aid only — verify with the product monograph / pharmacist.</p>}</div>}
function Ref({id}){const [ref,setRef]=useState(null);useEffect(()=>{loadRef().then(setRef)},[]);if(!ref)return 'Loading…';const e=ref.by[id];if(!e)return 'Not found';
 return <div className="space-y-4"><button onClick={()=>history.back()} className="back">‹ Back</button><RefCard e={e} full/></div>}
function Drug({id}){const {drugs,fam,st}=useApp();const [ref,setRef]=useState(null);useEffect(()=>{loadRef().then(setRef)},[]);const d=drugs.find(x=>x.id===id);if(!d)return 'Not found';const f=fam[d.family];const s=st.stats[id];
 const sib=drugs.filter(x=>x.family===d.family&&x.id!==id);
 return <div className="space-y-4"><button onClick={()=>history.back()} className="back">‹ Back</button><DrugCard d={d} f={f} full e={ref&&(ref.R.find(x=>(x.learn||[]).includes(d.id))||(d.ref&&ref.by[d.ref]))}/>
 {d.added&&<RemoveAdded d={d}/>}
 {s&&<div className="card p-4 text-sm">Your record: ✅ {s.correct} · ❌ {s.wrong} · memory level {s.box}/6</div>}
 <div className="card p-4"><h3 className="font-bold mb-1">{f.emoji} About {f.name}</h3><p className="text-sm">{f.intro}</p><p className="text-sm mt-1"><b>How:</b> {f.mechanism}</p>{f.suffix&&<p className="text-sm mt-1"><b>Name trick:</b> {f.suffix}</p>}
 <ul className="mt-2 text-sm list-disc pl-5 space-y-0.5">{f.tips.map(t=><li key={t}>{t}</li>)}</ul></div>
 {sib.length>0&&<div><h3 className="font-bold mb-2">Same family</h3><div className="flex flex-wrap gap-2">{sib.map(x=><a key={x.id} href={'#/drug/'+x.id} className="chip bg-slate-100 dark:bg-slate-800">{brand(x)} · {x.generic}</a>)}</div></div>}</div>}
function RemoveAdded({d}){const {reload}=useApp();return <div className="card p-4 text-sm flex items-center justify-between gap-2"><span>➕ You added this from the reference DB.</span><button className="btn-g text-red-600" onClick={async()=>{if(!confirm('Remove '+d.generic+' from Learn? Its review cards are deleted.'))return;await api('removeDrug',{id:d.id});location.hash='#/search';await reload()}}>Remove</button></div>}
function Me(){const {drugs,st,fam,reload}=useApp();const refresh=reload;const S=Object.values(st.stats);const c=S.reduce((a,s)=>a+s.correct,0),w=S.reduce((a,s)=>a+s.wrong,0);
 const weak=drugs.filter(d=>st.stats[d.id]&&st.stats[d.id].wrong>0).sort((a,b)=>(st.stats[b.id].wrong-st.stats[b.id].correct)-(st.stats[a.id].wrong-st.stats[a.id].correct)).slice(0,12);
 const mastered=drugs.filter(d=>(st.stats[d.id]?.box||0)>=4).length;
 return <div className="space-y-4"><div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[['⭐','XP',st.xp],['🔥','Streak',st.streak+' d'],['🎯','Accuracy',c+w?Math.round(c/(c+w)*100)+'%':'—'],['🏅','Mastered',mastered+'/'+drugs.length]].map(([i,l,v])=><div key={l} className="card p-4 text-center"><div className="text-2xl">{i}</div><div className="text-xl font-extrabold">{v}</div><div className="text-xs text-slate-500">{l}</div></div>)}</div>
 <div className="card p-4"><div className="font-bold mb-2">Today: {st.today.xp} XP · {st.today.answers} answers</div><Bar v={Math.min(1,st.today.xp/200)}/><div className="text-xs text-slate-500 mt-1">Daily goal 200 XP</div></div>
 <div className="card p-4"><div className="flex justify-between items-center mb-2"><h3 className="font-bold">Weak spots</h3>{weak.length>0&&<a className="btn-p py-2 text-sm" href="#/quiz/run?weak=1">Drill these</a>}</div>
 {weak.length?<ul className="divide-y divide-slate-100 dark:divide-slate-800">{weak.map(d=><li key={d.id}><a href={'#/drug/'+d.id} className="flex justify-between py-2"><span>{brand(d)} · {d.generic}</span><span className="text-sm text-slate-500">❌{st.stats[d.id].wrong} ✅{st.stats[d.id].correct}</span></a></li>)}</ul>:<p className="text-sm text-slate-500">No weak spots yet. Take a quiz!</p>}</div>
 <Account/>
 <div className="card space-y-2"><b>💾 Backup</b><p className="text-xs text-slate-500">Progress is saved on this device. Export a backup file to keep it safe or move it to another phone.</p><div className="flex gap-2"><button className="btn-g flex-1" onClick={exportData}>Export</button><label className="btn-g flex-1 text-center cursor-pointer">Import<input type="file" accept=".json,application/json" className="hidden" onChange={async e=>{try{const j=JSON.parse(await e.target.files[0].text());await api('import',j);refresh();alert('Progress restored ✅')}catch(x){alert('Import failed: '+x.message)}}}/></label></div></div>
 <button className="btn-g w-full text-red-600" onClick={()=>confirm('Reset all progress?')&&api('reset',{}).then(refresh)}>Reset progress</button>
 <p className="text-xs text-slate-400">Study aid only. Brand availability changes; verify with Health Canada's Drug Product Database and your pharmacist. Clinical questions always go to the pharmacist.</p></div>}

const ago=t=>{const s=(Date.now()-t)/1e3;return s<60?'just now':s<3600?Math.floor(s/60)+' min ago':s<86400?Math.floor(s/3600)+' h ago':new Date(t).toLocaleDateString()};
function Account(){const {reload}=useApp();const [s,setS]=useState({});const [,tick]=useState(0);const [mode,setMode]=useState('in'),[em,setEm]=useState(''),[pw,setPw]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>Sync.subscribe(setS),[]);useEffect(()=>{const i=setInterval(()=>tick(x=>x+1),3e4);return()=>clearInterval(i)},[]);const a=Sync.account();
 const go=async e=>{e.preventDefault();setErr('');setBusy(true);try{await Sync.signIn(em.trim(),pw,mode==='up');setPw('');await reload()}catch(x){setErr(x.message)}setBusy(false)};
 const inp="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3 text-base";
 if(a){const label={syncing:'Syncing…',pending:'Saving changes…',offline:'Offline — will sync when back online',error:'Sync failed: '+(s.err||''),synced:'Synced '+ago(s.at)}[s.state]||(s.at?'Synced '+ago(s.at):'Not synced yet');
  return <div className="card p-4 space-y-3"><b>👤 Account</b><div className="text-sm break-all">Signed in as <b>{a.email}</b></div>
   <div className={'text-xs '+(s.state==='error'?'text-red-600':'text-slate-500')}>{s.state==='synced'||(!s.state||s.state==='idle')?'✅ ':''}{label}</div>
   <div className="flex gap-2"><button className="btn-g flex-1" onClick={()=>Sync.pull()}>Sync now</button><button className="btn-g flex-1" onClick={()=>Sync.signOut()}>Sign out</button></div>
   {a.admin&&<a className="btn-p w-full block text-center" href="#/admin">🛡️ Admin panel</a>}
   <button className="text-xs text-red-600 underline" onClick={async()=>{const p=prompt('Delete your account and cloud data? Progress on this device is kept. Enter your password to confirm:');if(!p)return;try{await Sync.deleteAccount(p);alert('Account deleted')}catch(x){alert(x.message)}}}>Delete account</button></div>}
 return <form className="card p-4 space-y-3" onSubmit={go}><b>👤 Account <span className="font-normal text-xs text-slate-500">(optional)</span></b><p className="text-xs text-slate-500">Sign in to sync your progress, settings and added drugs across devices. You can keep using PharmaPath as a guest.</p>
  {s.err&&!err&&<div className="text-xs text-amber-600">{s.err}</div>}
  <div className="flex gap-2">{[['in','Sign in'],['up','Create account']].map(([k,l])=><button type="button" key={k} className={(mode===k?'btn-p':'btn-g')+' flex-1 py-2 text-sm'} onClick={()=>{setMode(k);setErr('')}}>{l}</button>)}</div>
  <input className={inp} type="email" autoComplete="email" placeholder="Email" value={em} onChange={e=>setEm(e.target.value)} required/>
  <input className={inp} type="password" autoComplete={mode==='up'?'new-password':'current-password'} placeholder={mode==='up'?'Password (min 8 characters)':'Password'} minLength={8} value={pw} onChange={e=>setPw(e.target.value)} required/>
  {err&&<div className="text-sm text-red-600">{err}</div>}
  <button className="btn-p w-full" disabled={busy}>{busy?'Please wait…':mode==='up'?'Create account':'Sign in'}</button>
  <p className="text-[11px] text-slate-400">Forgot your password? Reset by email isn't available yet — keep an Export backup.</p></form>}

function Admin(){const [d,setD]=useState(null),[err,setErr]=useState(''),[q,setQ]=useState('');const a=Sync.account();
 const load=()=>Sync.adminCall('admin').then(setD).catch(e=>setErr(e.message));useEffect(()=>{if(a){load();const i=setInterval(load,6e4);return()=>clearInterval(i)}},[]);
 if(!a||!a.admin)return <div className="card p-4">Admins only. <a className="underline" href="#/me">Sign in</a></div>;
 if(err)return <div className="card p-4 text-red-600">{err}</div>;if(!d)return <div className="card p-4 text-slate-400">Loading…</div>;
 const T=({l,v,s})=><div className="card p-4 text-center"><div className="text-2xl font-extrabold">{v}</div><div className="text-xs text-slate-500">{l}</div>{s&&<div className="text-[11px] text-slate-400">{s}</div>}</div>;
 const dt=t=>t?new Date(t).toLocaleString('en-CA',{timeZone:'America/Edmonton',dateStyle:'medium',timeStyle:'short'}):'—';const V=d.visitors,U=d.users;const mx=Math.max(1,...U.signups.map(x=>x[1]));
 const list=d.list.filter(u=>u.email.includes(q.toLowerCase()));
 return <div className="space-y-4"><div className="flex justify-between items-center"><h2 className="text-xl font-extrabold">🛡️ Admin</h2><button className="btn-g py-2 text-sm" onClick={load}>Refresh</button></div>
  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3"><T l="Online now" v={V.online} s={V.onlineSignedIn+' signed in'}/><T l="Registered users" v={U.total}/><T l="Signed-in active today" v={U.activeToday}/><T l="Visitors today" v={V.today}/><T l="Visitors 7 days" v={V.d7}/><T l="Visitors 30 days" v={V.d30}/><T l="Unique visitors (all time)" v={V.total}/></div>
  <div className="card p-4"><b>Average per user</b><div className="grid grid-cols-2 gap-2 mt-2 text-sm"><div>⭐ {U.avg.xp} XP</div><div>📚 {U.avg.lessons} lessons</div><div>🧠 {U.avg.reviewed} cards studied</div><div>✍️ {U.avg.answers} answers</div></div></div>
  <div className="card p-4"><b>Signups by day</b>{U.signups.length?<div className="space-y-1 mt-2">{U.signups.slice(-14).map(([k,n])=><div key={k} className="flex items-center gap-2 text-xs"><span className="w-20 text-slate-500">{k}</span><div className="h-3 rounded bg-teal-500" style={{width:(n/mx*60)+'%'}}/><span>{n}</span></div>)}</div>:<p className="text-sm text-slate-500">None yet</p>}</div>
  {d.topAdded.length>0&&<div className="card p-4"><b>Most added drugs</b><ul className="text-sm mt-2">{d.topAdded.map(([k,n])=><li key={k} className="flex justify-between"><span>{k}</span><span>{n}</span></li>)}</ul></div>}
  <div className="card p-4 space-y-2"><b>Users ({d.list.length})</b><input className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-base" placeholder="Search email" value={q} onChange={e=>setQ(e.target.value)}/>
   <ul className="divide-y divide-slate-100 dark:divide-slate-800">{list.map(u=><li key={u.uid} className="py-3 text-sm space-y-1"><div className="flex justify-between gap-2"><b className="break-all">{u.email}{u.admin&&' 🛡️'}</b>{!u.admin&&<button className="text-xs text-red-600 underline shrink-0" onClick={async()=>{if(!confirm('Delete '+u.email+' and their cloud progress?'))return;try{await Sync.adminCall('admin-del',{uid:u.uid});load()}catch(e){alert(e.message)}}}>Delete</button>}</div>
    <div className="text-xs text-slate-500">Joined {dt(u.created)} · Last seen {dt(u.lastSeen)}</div><div className="text-xs">⭐{u.xp} XP · 📚{u.lessons} lessons · 🧠{u.reviewed}/{u.cards} cards · ✍️{u.answers} answers{u.added?' · ➕'+u.added+' added':''}</div></li>)}</ul></div>
  <p className="text-xs text-slate-400">Times in Edmonton time. Online = active in the last 3 minutes. Visitors counted per anonymous device.</p></div>}
