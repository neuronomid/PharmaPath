import {useState,useEffect,useRef} from 'react';
import {useApp} from './App.jsx';
import {api,makeQ,brand,cap,diff,fx,speak,checkAns} from './lib.js';
import {Bar,FamChip,Ring,Confetti,Speak,BrandPron} from './ui.jsx';
import {MCQ} from './Quiz.jsx';
import * as S from './srs.js';

const RL=['','Again','Hard','Good','Easy'];
function Spell({d,onPick,onDone}){const [t,setT]=useState(''),[res,setRes]=useState(null),t0=useRef(Date.now()),[ms,setMs]=useState(0),[alm,setAlm]=useState(false);
 const check=e=>{e.preventDefault();if(res)return;const r=checkAns(t,d.generic);const ok=r.ok;setAlm(r.almost);setRes(ok);setMs(Date.now()-t0.current);fx(ok);if(!ok)onPick(S.Rating.Again)};
 return <div className="space-y-3 pop"><p className="text-xs uppercase tracking-wide text-slate-500">Spell the generic name</p><h2 className="text-2xl font-black">{brand(d)}</h2><BrandPron d={d}/><p className="text-sm">{d.action}</p>
  <div className="flex gap-2"><Speak text={d.generic} small/></div>
  <form onSubmit={check} className="flex gap-2"><input value={t} onChange={e=>setT(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck="false" placeholder="Type generic name" className="flex-1 min-w-0 rounded-xl border px-3 py-3 text-lg bg-white dark:bg-slate-900" disabled={res!=null}/><button className="btn-p" disabled={!t||res!=null}>Check</button></form>
  {res!=null&&<div className={'card p-4 up '+(res?'border-green-400':'border-red-400')}><b>{res?(alm?'✅ Almost — counted correct. Exact spelling:':'✅ Correct!'):'❌ It\'s spelled:'}</b><div className="text-xl font-bold">{cap(d.generic)}</div><div className="text-sm italic">{d.pron}</div>
   {res?<><p className="text-sm mt-2">How hard was that?</p><div className="grid grid-cols-3 gap-2 mt-1">{[2,3,4].map(r=><button key={r} className={r===S.autoGrade(true,ms,{state:2})?'btn-p':'btn-g'} onClick={()=>{onPick(r);onDone()}}>{RL[r]}</button>)}</div></>
   :<button className="btn-p w-full mt-3" onClick={onDone}>Next →</button>}</div>}</div>}

export default function Review(){const {drugs,families,fam,st,refresh}=useApp();const [ses,setSes]=useState(null),[pos,setPos]=useState(0),[phase,setPhase]=useState('start'),log=useRef({first:{},seen:new Set(),fams:new Set()}),[ahead,setAhead]=useState(0),qc=useRef({});
 const D=Object.fromEntries(drugs.map(d=>[d.id,d]));
 useEffect(()=>{api('session',{ahead}).then(r=>{setSes(r);setPos(0)})},[ahead]);
 if(!ses)return <p className="text-slate-500">Loading…</p>;
 const {queue,cards}=ses;const sr=st.srs;
 const setN=n=>api('srsset',{n}).then(()=>{refresh();return api('session',{})}).then(setSes);
 if(phase==='start'){const none=!queue.length;
  return <div className="space-y-4"><h2 className="text-2xl font-black">🔁 Daily review</h2>
   {!sr.enrolled?<div className="card p-5 space-y-2"><p>Finish a lesson first — every drug in that family then joins your review deck.</p><a href="#/" className="btn-p block text-center">Go to lessons</a></div>:<>
   <div className="card p-5 space-y-3">{none&&!ahead?<><div className="text-4xl text-center">🎉</div><p className="text-center font-bold">All caught up for now!</p><p className="text-sm text-center text-slate-500">Due tomorrow: {sr.tomorrow} · this week: {sr.week}</p><button className="btn-p w-full" onClick={()=>{setAhead(1)}}>💪 Review ahead · weakest first</button></>
    :<><div className="grid grid-cols-3 text-center"><div><div className="text-3xl font-black text-rose-600">{ahead?0:sr.due}</div><div className="text-xs text-slate-500">due</div></div><div><div className="text-3xl font-black text-sky-600">{ahead?0:Math.min(sr.fresh,queue.length)}</div><div className="text-xs text-slate-500">new</div></div><div><div className="text-3xl font-black">{queue.length}</div><div className="text-xs text-slate-500">cards · ~{Math.max(1,Math.round(queue.length*10/60))} min</div></div></div>
    {ahead?<p className="text-sm text-slate-500">Extra practice: your {queue.length} weakest cards.</p>:null}
    <button data-start className="btn-p w-full" onClick={()=>setPhase('run')}>Start ▶</button></>}</div>
   <div className="card p-4 text-sm space-y-2"><b>New cards per day: {sr.newPerDay}</b><div className="flex flex-wrap gap-2">{[5,10,15,20,30].map(n=><button key={n} onClick={()=>setN(n)} className={'chip border '+(sr.newPerDay===n?'bg-teal-600 text-white':'')}>{n}</button>)}</div>
    <p className="text-slate-500">Each drug has 5 cards (brand, generic, use, class, spelling). Wrong answers come back a few cards later and sooner in the coming days; easy ones fade out to weeks and months.</p></div>
   <div className="card p-4 text-sm"><b>Deck</b><p className="text-slate-500">{sr.enrolled} cards · {sr.mastered} mastered (remembered 3+ weeks)</p></div></>}</div>}
 if(phase==='end'||pos>=queue.length){const L=log.current;const keys=Object.keys(L.first);const rev=keys.filter(k=>!L.first[k].wasNew);const ret=rev.length?Math.round(rev.filter(k=>L.first[k].ok).length/rev.length*100):null;const okAll=keys.filter(k=>L.first[k].ok).length;
  const fm=sr.fam;
  return <div className="card p-5 space-y-4 pop text-center">{(ret??100)>=85&&<Confetti/>}<div className="flex justify-center"><Ring v={keys.length?okAll/keys.length:0} size={120} color="#14b8a6"><div><div className="text-3xl font-black">{keys.length}</div><div className="text-xs text-slate-500">reviewed</div></div></Ring></div>
   <div className="grid grid-cols-3 gap-2"><div><div className="text-2xl font-black">{ret==null?(keys.length?Math.round(okAll/keys.length*100):0)+'%':ret+'%'}</div><div className="text-xs text-slate-500">{ret==null?'first-try correct':'retention'}</div></div><div><div className="text-2xl font-black">{sr.tomorrow}</div><div className="text-xs text-slate-500">due tomorrow</div></div><div><div className="text-2xl font-black">{sr.week}</div><div className="text-xs text-slate-500">this week</div></div></div>
   <div className="text-left space-y-2">{[...L.fams].map(f=>fam[f]&&fm[f]&&<div key={f}><div className="flex justify-between text-sm"><span>{fam[f].emoji} {fam[f].name}</span><span className="text-slate-500">{fm[f].m}/{fm[f].n} mastered</span></div><Bar v={fm[f].m/fm[f].n} color={fam[f].color}/></div>)}</div>
   <button className="btn-g w-full" onClick={()=>{log.current={first:{},seen:new Set(),fams:new Set()};setPhase('start');setAhead(a=>a+1)}}>💪 Extra practice · weakest first</button><a href="#/" className="btn-p block">Home</a></div>}
 const id=queue[pos];const c=cards[id];const d=D[c.drug];const f=fam[c.fam];
 const onPick=rating=>{const L=log.current;if(!L.first[id])L.first[id]={ok:rating>1,wasNew:c.state===S.State.New};L.fams.add(c.fam);
  api('grade',{id,rating}).then(r=>{const nc=r.card;setSes(s=>({cards:{...s.cards,[id]:nc},queue:S.requeue(s.queue,pos,nc,Date.now())}))})};
 const next=()=>{setPos(p=>p+1);refresh()};
 const qk=pos+id;const q=c.facet==='sp'?null:(qc.current[qk]??=makeQ(c.facet,d,drugs,families));
 const tag=<>{c.state===S.State.New&&<span className="ml-2 chip bg-sky-100 text-sky-700 !min-h-0 !py-0">NEW</span>}{c.leech?<span className="ml-2 chip bg-rose-100 text-rose-700 !min-h-0 !py-0">tricky</span>:null}</>;
 return <div className="space-y-3"><div className="flex items-center justify-between gap-2"><b className="truncate">🔁 Review</b><span className="text-sm text-slate-500" data-prog>{Math.min(pos+1,queue.length)} / {queue.length}</span></div><Bar v={pos/queue.length}/>
  {f&&<FamChip f={f}/>}
  <div key={pos+id}>{c.facet==='sp'?<Spell d={d} onPick={onPick} onDone={next}/>:<MCQ q={q} tag={tag} onPick={(ok,ms)=>onPick(S.autoGrade(ok,ms,c))} onDone={next}/>}</div>
  <button className="text-sm text-slate-500 underline min-h-[44px]" onClick={()=>setPhase('end')}>End session</button></div>}
