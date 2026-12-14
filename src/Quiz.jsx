import {useState,useMemo,useEffect,useRef} from 'react';
import {useApp,go} from './App.jsx';
import {bp,fx,api,shuffle,pick,brand,cap,speak,diff,checkAns,normAns,sigCheck,sigTokens,MODES,makeQ,buildQuiz} from './lib.js';
import {Speak,Img,FamChip,Bar,DrugCard,Ring,Confetti,BrandPron} from './ui.jsx';
import {SIG,SIGQ,SIGRULES,SCEN,PHRASES} from './extra.js';

const Back=({to='#/practice',t='Back'})=><a href={to} className="back text-sm">← {t}</a>;
const xp=n=>api('xp',{n});

// ---------- Multiple-choice question ----------
export function MCQ({q,onDone,onPick,tag}){const {answer}=useApp();const [sel,setSel]=useState(null);const ok=sel===q.answer;const t0=useRef(Date.now());
 const choose=id=>{if(sel)return;setSel(id);fx(id===q.answer);answer(q.drug.id,id===q.answer);onPick&&onPick(id===q.answer,Date.now()-t0.current)};
 return <div className="space-y-3 pop">
  <p className="text-xs uppercase tracking-wide text-slate-500">{q.sub}{tag}</p>
  {q.img?<Img d={q.drug} className="h-56"/>:<h2 className="text-xl font-bold">{q.prompt}</h2>}
  <div className="grid gap-2">{q.choices.map(c=><button key={c.id} onClick={()=>choose(c.id)} className={'opt '+(sel?(c.id===q.answer?'!border-green-500 !bg-green-50 dark:!bg-green-900/30 glow':c.id===sel?'!border-red-500 !bg-red-50 dark:!bg-red-900/30 shake':'opacity-60'):'')}>{c.label}</button>)}</div>
  {sel&&<div className={'card p-4 text-sm up '+(ok?'border-green-400':'border-red-400')}>
   <div className="flex justify-between items-center"><b className="text-base">{ok?'✅ Correct!':'❌ Not quite.'}</b>{ok&&<span className="text-amber-500 font-bold xpfly">+10 XP</span>}</div><div className="text-2xl font-black leading-tight mt-1 break-words">{brand(q.drug)}</div><BrandPron d={q.drug}/><div className="text-xl font-bold break-words">{cap(q.drug.generic)}</div><div className="text-sm italic opacity-80">{q.drug.pron}</div><div className="mt-1">{q.drug.action}</div>
   <div className="mt-1"><Speak text={q.drug.generic} small/></div>
   <button className="btn-p w-full mt-3" onClick={()=>onDone(ok)}>Next →</button></div>}
 </div>}

function Match({q,onDone}){const {answer}=useApp();const L=useMemo(()=>shuffle(q.pairs),[q]),R=useMemo(()=>shuffle(q.pairs),[q]);
 const [a,setA]=useState(null),[done,setDone]=useState({}),[bad,setBad]=useState(null),[miss,setMiss]=useState(0);
 const tap=d=>{if(!a||done[d.id])return;if(a.id===d.id){const n={...done,[d.id]:1};setDone(n);setA(null);fx(true);answer(d.id,true);if(Object.keys(n).length===q.pairs.length)setTimeout(()=>onDone(miss===0),500)}else{fx(false);setBad(d.id);setMiss(m=>m+1);answer(a.id,false);setTimeout(()=>setBad(null),400)}};
 return <div className="space-y-3"><p className="text-xs uppercase text-slate-500">Match generic ↔ brand</p>
  <div className="grid grid-cols-2 gap-2"><div className="space-y-2">{L.map(d=><button key={d.id} disabled={done[d.id]} onClick={()=>setA(d)} className={'opt w-full text-sm '+(done[d.id]?'opacity-40 !border-green-500':a?.id===d.id?'!border-teal-500 ring-2 ring-teal-400':'')}>{d.generic}</button>)}</div>
  <div className="space-y-2">{R.map(d=><button key={d.id} disabled={done[d.id]} onClick={()=>tap(d)} className={'opt w-full text-sm '+(done[d.id]?'opacity-40 !border-green-500':bad===d.id?'!border-red-500 shake':'')}>{brand(d)}</button>)}</div></div>
  <p className="text-xs text-slate-500">Tap a generic, then its brand. Misses: {miss}</p></div>}

function Runner({qs,onFinish,title,extra}){const [i,setI]=useState(0),[score,setScore]=useState(0),[end,setEnd]=useState(false);const res=useRef([]);
 if(!qs.length)return <div className="card p-5 text-center space-y-2"><img src="mascot.png" alt="" className="w-24 h-24 mx-auto rounded-2xl"/><p>Nothing to quiz yet. 🎉</p><a className="btn-p" href="#/">Go learn</a></div>;
 const next=ok=>{const s=score+(ok?1:0);setScore(s);if(qs[i].drug)res.current.push({drug:qs[i].drug.id,facet:qs[i].mode,ok});if(i+1>=qs.length){setEnd(true);onFinish&&onFinish(s,qs.length,res.current)}else setI(i+1)};
 if(end){const pct=Math.round(score/qs.length*100);return <div className="card p-5 text-center space-y-3 pop">{pct>=80&&<Confetti/>}<div className="flex justify-center"><Ring v={pct/100} size={120} color={pct>=80?'#22c55e':pct>=50?'#f59e0b':'#e11d48'}><div><div className="text-3xl font-black">{pct}%</div><div className="text-xs text-slate-500">{score}/{qs.length}</div></div></Ring></div><div className="text-4xl">{pct>=80?'🏆':pct>=50?'👍':'💪'}</div><p className="font-bold text-amber-600">+{score*10+(qs.length-score)*2+(extra?25:0)} XP earned</p>{extra}<p>{pct>=80?'Excellent!':pct>=50?'Good progress — keep going.':'Misses come back sooner in Review.'}</p><a href="#/" className="btn-p block">Home</a></div>}
 const q=qs[i];return <div className="space-y-3">{title&&<h2 className="font-bold">{title}</h2>}<Bar v={i/qs.length}/><p className="text-xs text-slate-500">{i+1} / {qs.length}</p>
  {q.mode==='match'?<Match key={i} q={q} onDone={next}/>:<MCQ key={i} q={q} onDone={next}/>}</div>}

// ---------- Lesson ----------
export function Lesson({id}){if(id==='kroll')return <KrollLesson/>;const {drugs,families,fam,refresh,st}=useApp();const f=fam[id];const ds=useMemo(()=>drugs.filter(d=>d.family===id),[id]);
 const [step,setStep_]=useState(0),[dir,setDir]=useState(1),tx=useRef(null);const qs=useMemo(()=>{const m=['g2b','b2g','d2use'];return shuffle(ds).slice(0,6).map((d,i)=>makeQ(m[i%3],d,drugs,families))},[id]);
 if(!f)return 'Not found';const n=ds.length,total=n+3;
 const setStep=s=>{if(s<0||s>total)return;setDir(s>step?1:-1);setStep_(s);try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
 const sw={onTouchStart:e=>{tx.current=e.touches[0].clientX},onTouchEnd:e=>{if(tx.current==null)return;const dx=e.changedTouches[0].clientX-tx.current;tx.current=null;if(Math.abs(dx)>60)setStep(step+(dx<0?1:-1))}};
 const nav=<div className="flex gap-2"><button aria-label="Previous" className="btn-g flex-1" disabled={!step} onClick={()=>setStep(step-1)}>←</button><button className="btn-p flex-[3]" onClick={()=>setStep(step+1)}>{step===total-1?'Start mini-quiz 🎯':'Next →'}</button></div>;
 const H=({t})=><h3 className="font-bold text-xs uppercase tracking-wide text-slate-500">{t}</h3>;
 let body;
 if(step===0)body=<div className="card p-5 space-y-3"><FamChip f={f}/><h2 className="text-3xl font-black leading-tight">{f.emoji} {f.name}</h2><p className="text-[17px]">{f.intro}</p>{f.suffix&&<p className="rounded-xl bg-amber-100 dark:bg-amber-900/40 p-3 font-semibold">🔤 Name clue: {f.suffix}</p>}<p className="text-xs text-slate-500">{n} drugs · swipe or tap Next</p></div>;
 else if(step===1)body=<div className="card p-5 space-y-3"><H t="⚙️ How it works"/><p className="text-[17px]">{f.mechanism}</p><H t="🎯 Helps with"/><p className="text-[17px]">{f.helps}</p>{f.memory&&<div className="rounded-xl bg-violet-50 dark:bg-violet-900/30 text-violet-900 dark:text-violet-200 p-3"><b>🧠 Memory trick:</b> {f.memory}</div>}</div>;
 else if(step<n+2)body=<div><p className="text-xs text-slate-500 mb-1">Drug {step-1} of {n}</p><DrugCard d={ds[step-2]} f={f}/></div>;
 else if(step===n+2)body=<div className="card p-5 space-y-3"><H t="💬 Counter tips & warnings"/><ul className="space-y-2">{f.tips.map((t,i)=><li key={i} className="flex gap-2"><span>⚠️</span><span>{t}</span></li>)}</ul><p className="text-xs text-slate-500">Clinical questions → always the pharmacist.</p></div>;
 else{const ni=families.findIndex(x=>x.id===id),nx=families[ni+1];return <div className="space-y-3"><Back to="#/" t="Home"/><Runner title={'Mini-quiz: '+f.name} qs={qs} onFinish={(s,t,r)=>api('lesson',{fam:id,score:Math.round(s/t*100),results:r}).then(refresh)}
  extra={<div className="text-left space-y-2"><b className="block text-center">🎓 Lesson complete: {f.name}</b><ul className="text-sm divide-y divide-slate-100 dark:divide-slate-800">{ds.map(d=><li key={d.id} className="py-1.5 flex justify-between gap-2"><span className="font-bold">{brand(d)}</span><span className="text-slate-500">{d.generic}</span></li>)}</ul>{f.memory&&<p className="text-sm rounded-xl bg-violet-50 dark:bg-violet-900/30 p-3">🧠 {f.memory}</p>}{nx&&<a href={'#/lesson/'+nx.id} className="btn-p w-full">Next lesson: {nx.emoji} {nx.name} →</a>}<button className="btn-g w-full" onClick={()=>setStep(0)}>Review this lesson</button></div>}/></div>}
 return <div className="space-y-3"><Back to="#/" t="Home"/><Bar v={step/total} color={f.color}/><div key={step} {...sw} className={(dir>0?'inR':'inL')+' touch-pan-y'}>{body}</div>{nav}</div>}

function KrollLesson(){const [i,setI]=useState(0);const ex=SIGQ[[0,4,7,11,18][i%5]];
 return <div className="space-y-3"><Back/><div className="card space-y-2"><h2 className="text-xl font-bold">🧾 Kroll SIG basics</h2><p className="text-sm">Practice approximating Kroll entry. For every Rx you fill in <b>SIG · Auth · Disp · Days Supply</b>. Always confirm with the pharmacist.</p></div>
  {SIGRULES.map(([t,b])=><div key={t} className="card"><b>{t}</b><p className="text-sm mt-1">{b}</p></div>)}
  <div className="card border-teal-400 space-y-1"><b>Worked example</b><p className="text-sm italic">{ex.rx}</p><p className="font-mono text-sm">SIG: {ex.sig}</p><p className="text-sm">{ex.meaning}</p><p className="text-sm">Auth {ex.auth} · Disp {ex.disp} · DS {ex.ds}</p><p className="text-xs text-slate-500">{ex.calc}</p><button className="btn-g w-full mt-2" onClick={()=>setI(i+1)}>Another example</button></div>
  <a href="#/sig" className="btn-p block text-center">Start the SIG quiz →</a></div>}

// ---------- Quiz builder / run ----------
export function QuizBuilder(){const {families}=useApp();const [m,setM]=useState(['g2b','b2g']),[fs,setFs]=useState([]),[n,setN]=useState(10);
 const tog=(a,s,v)=>s(a.includes(v)?a.filter(x=>x!==v):[...a,v]);
 return <div className="space-y-4"><Back/><h2 className="text-xl font-bold">🛠️ Build a quiz</h2>
  <div className="card"><b>Question types</b><div className="flex flex-wrap gap-2 mt-2">{MODES.map(([k,l])=><button key={k} onClick={()=>tog(m,setM,k)} className={'chip border '+(m.includes(k)?'bg-teal-600 text-white':'')}>{l}</button>)}</div></div>
  <div className="card"><b>Families</b> <span className="text-xs text-slate-500">(none = all)</span><div className="flex flex-wrap gap-2 mt-2 max-h-56 overflow-auto">{families.map(f=><button key={f.id} onClick={()=>tog(fs,setFs,f.id)} className={'chip border '+(fs.includes(f.id)?'text-white':'')} style={fs.includes(f.id)?{background:f.color}:{}}>{f.emoji} {f.name}</button>)}</div></div>
  <div className="card"><b>Questions: {n}</b><input type="range" min="5" max="40" step="5" value={n} onChange={e=>setN(+e.target.value)} className="w-full h-11 accent-teal-600"/></div>
  <button className="btn-p w-full" disabled={!m.length} onClick={()=>go(`#/quiz/run?modes=${m}&fams=${fs}&n=${n}`)}>Start ▶</button></div>}

export function QuizRun({q}){const {drugs,families,st}=useApp();const key=q.toString();
 const qs=useMemo(()=>{const now=Date.now();let pool=drugs,modes=(q.get('modes')||'g2b,b2g,d2use,use2d').split(',').filter(Boolean),n=+q.get('n')||10;
  const fs=(q.get('fams')||'').split(',').filter(Boolean);if(fs.length)pool=drugs.filter(d=>fs.includes(d.family));
  if(q.get('review'))pool=drugs.filter(d=>st.stats[d.id]&&st.stats[d.id].due<=now);
  if(q.get('weak'))pool=drugs.filter(d=>{const s=st.stats[d.id];return s&&s.wrong>0&&s.wrong>=s.correct*.5});
  return pool.length?buildQuiz(modes,pool,drugs,families,n,st.stats):[]},[key]);
 return <div className="space-y-3"><Back/><Runner qs={qs} title={q.get('review')?'🔁 Review due':q.get('weak')?'🎯 Weak spots':'Quiz'}/></div>}

// ---------- Dictation ----------
export function Dictation(){const {drugs,answer}=useApp();const [d,setD]=useState(()=>pick(drugs,1)[0]),[kind,setKind_]=useState(()=>localStorage.dictKind||'generic'),[flip,setFlip]=useState(0),[t,setT]=useState(''),[res,setRes]=useState(null);
 const setKind=k=>{localStorage.dictKind=k;setKind_(k)};const B=bp(d);const isB=B&&(kind==='brand'||(kind==='both'&&flip));const target=isB?B.name:d.generic,say=isB?B.tts:d.generic,pron=isB?B.pron:d.pron;useEffect(()=>{setTimeout(()=>speak(say),300)},[d,kind,flip]);
 const check=()=>{const c=checkAns(t,target,isB?[]:[]);const r=diff(normAns(t),normAns(target));const ok=c.ok;setRes({...r,ok,almost:c.almost});fx(ok);answer(d.id,ok);if(ok)xp(5)};
 const next=()=>{setD(pick(drugs,1)[0]);setFlip(Math.random()<.5?1:0);setT('');setRes(null)};
 return <div className="space-y-3"><Back/><h2 className="text-xl font-bold">🎧 Dictation</h2>
  <div className="flex gap-2">{['generic','brand','both'].map(k=><button key={k} onClick={()=>{setKind(k);setT('');setRes(null)}} className={'chip border '+(kind===k?'bg-teal-600 text-white':'')}>{cap(k)}</button>)}</div>
  <p className="text-sm text-slate-500" data-kind>Spell the {isB?'brand':'generic'} name</p><div className="card space-y-3 text-center"><button className="btn-p text-2xl w-full" onClick={()=>speak(say)}>🔊 Play</button><button className="btn-g w-full" onClick={()=>speak(say,.55)}>🐢 Slow</button>
  <input className="inp" autoCapitalize="none" autoCorrect="off" spellCheck="false" placeholder="Type what you hear" value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&(res?next():check())}/>
  {!res?<button className="btn-p w-full" onClick={check} disabled={!t.trim()}>Check</button>:<div className="space-y-2 pop">
   <div className="text-xl">{res.ok?(res.almost?'✅ Almost — counted correct (1 typo):':'✅ Perfect!'):'Close? Here is the diff:'}</div>
   <div className="font-mono text-lg tracking-wide">{res.out.map((c,i)=><span key={i} className={c.t==='ok'?'':c.t==='miss'?'bg-amber-200 dark:bg-amber-700 underline':'bg-red-200 dark:bg-red-800 line-through'}>{c.c}</span>)}</div>
   <p className="text-xs text-slate-500">yellow = missing letter, red = extra/wrong</p><p>Answer: <b>{target}</b> ({pron})</p><button className="btn-p w-full" onClick={next}>Next →</button></div>}</div></div>}

// ---------- Kroll SIG (multi-field) ----------
const num=s=>{const m=String(s).replace(/,/g,'').match(/\d+(\.\d+)?/);return m?+m[0]:NaN};
export function Sig(){const [order,setOrder]=useState(()=>shuffle(SIGQ.map((_,i)=>i))),[i,setI]=useState(0),[v,setV]=useState({sig:'',auth:'',disp:'',ds:''}),[res,setRes]=useState(null),[score,setScore]=useState(0);
 const c=SIGQ[order[i%order.length]];
 const check=()=>{const r={sig:sigCheck(v.sig,c.sig),auth:num(v.auth)===num(c.auth),disp:num(v.disp)===num(c.disp),ds:num(v.ds)===num(c.ds)};r.all=r.sig>0&&r.auth&&r.disp&&r.ds;setRes(r);fx(r.all);if(r.all){setScore(score+1);xp(10)}};
 const next=()=>{setI(i+1);setV({sig:'',auth:'',disp:'',ds:''});setRes(null)};
 const F=(k,l,ph)=><label className="block"><span className="text-xs font-semibold">{l}</span><input className={'inp '+(res?(res[k]?'!border-green-500':'!border-red-500'):'')} placeholder={ph} value={v[k]} autoCapitalize="characters" autoCorrect="off" spellCheck="false" onChange={e=>setV({...v,[k]:e.target.value})}/></label>;
 return <div className="space-y-3"><div className="flex justify-between"><Back/><a href="#/lesson/kroll" className="back text-sm">📘 Rules</a></div>
  <h2 className="text-xl font-bold">🧾 Kroll SIG practice <span className="text-sm font-normal text-slate-500">(approximates Kroll)</span></h2><p className="text-xs text-slate-500">Case {i+1} · ✔ {score}</p>
  <div className="card"><p className="font-medium">{c.rx}</p></div>
  <div className="card space-y-2">{F('sig','Kroll SIG','e.g. 1T PO QD F3W')}<div className="grid grid-cols-3 gap-2">{F('auth','Auth (total)','')}{F('disp','Disp','')}{F('ds','Days supply','')}</div>
  {!res?<button className="btn-p w-full" onClick={check} disabled={!v.sig.trim()}>Check</button>:<div className="space-y-2 pop text-sm">
   <b className="text-base">{res.all?'✅ All correct!':'Review:'}</b>{res.sig===1&&<p>SIG accepted — but add the route (PO).</p>}
   <p className="font-mono">SIG: {c.sig}</p><p>📝 <b>Meaning:</b> {c.meaning}</p><p><b>Auth</b> {c.auth} · <b>Disp</b> {c.disp} · <b>DS</b> {c.ds}</p><p className="bg-slate-100 dark:bg-slate-800 rounded-lg p-2">🧮 {c.calc}</p>
   <button className="btn-p w-full" onClick={next}>Next case →</button></div>}</div>
  <details className="card text-sm"><summary className="font-semibold">Code cheat sheet</summary><div className="grid grid-cols-2 gap-1 mt-2">{SIG.map(s=><div key={s[0]}><b className="font-mono">{s[0]}</b> {s[2]}</div>)}</div></details></div>}

// ---------- Scenarios & phrases ----------
export function Scenarios(){return <div className="space-y-3"><Back/><h2 className="text-xl font-bold">🎭 Counter scenarios</h2><p className="text-sm text-slate-500">Choose what you'd say. Clinical questions always go to the pharmacist.</p>
 {SCEN.map(s=><a key={s.id} href={'#/scenario/'+s.id} className="card block"><span className="chip bg-slate-100 dark:bg-slate-800">{s.cat}</span><b className="block mt-1">{s.title}</b></a>)}</div>}

export function Scenario({id}){const s=SCEN.find(x=>x.id===id);const [i,setI]=useState(0),[pick_,setPick]=useState(null),[pts,setPts]=useState(0);if(!s)return 'Not found';
 const max=s.steps.length*2;
 if(i>=s.steps.length){if(!s._x){s._x=1;xp(pts*3)}return <div className="space-y-3"><Back to="#/scenarios"/><div className="card text-center space-y-2 pop"><div className="text-4xl">{pts===max?'🌟':'👍'}</div><h2 className="text-xl font-bold">{pts}/{max}</h2><b>Key takeaways</b><ul className="text-left list-disc pl-5 text-sm">{s.keys.map((k,j)=><li key={j}>{k}</li>)}</ul><a href="#/scenarios" className="btn-p block">More scenarios</a></div></div>}
 const st=s.steps[i];
 return <div className="space-y-3"><Back to="#/scenarios"/><h2 className="font-bold">{s.title}</h2>{i===0&&<div className="card text-sm flex items-start justify-between gap-3"><span>{s.setup}</span><Speak text={s.setup} small/></div>}
  <div className="card space-y-2"><div className="flex items-start justify-between gap-3"><p className="font-medium">{st.q}</p><Speak text={st.q} small/></div>{st.o.map((o,j)=><button key={j} onClick={()=>{if(pick_==null){setPick(j);fx(o[1]===2);setPts(pts+o[1])}}} className={'opt w-full text-left '+(pick_!=null?(o[1]===2?'!border-green-500':j===pick_?'!border-red-500':'opacity-60'):'')}>{o[0]}</button>)}
  {pick_!=null&&<div className="pop text-sm"><p>{['❌','🟡','✅'][st.o[pick_][1]]} {st.o[pick_][2]}</p><button className="btn-p w-full mt-2" onClick={()=>{setI(i+1);setPick(null)}}>Continue →</button></div>}</div></div>}

export function Phrases(){return <div className="space-y-3"><Back/><h2 className="text-xl font-bold">💬 Phrasebook</h2><p className="text-sm bg-amber-100 dark:bg-amber-900/40 rounded-xl p-3">Assistants handle the logistics; anything clinical ("Can I take this with…?", side effects, dosing) → "Let me get the pharmacist for you."</p>
 {PHRASES.map(([t,x])=><div key={t} className="card"><div className="flex justify-between items-center gap-2"><b>{t}</b><Speak text={x} small/></div><p className="text-sm mt-1">{x}</p></div>)}</div>}

export function Practice(){const L=[['#/quiz','🛠️','Quiz builder','Pick types & families'],['#/review','🔁','Daily review','Spaced repetition'],['#/quiz/run?weak=1','🎯','Weak spots','Drugs you miss'],['#/dictation','🎧','Dictation','Hear it, spell it'],['#/lesson/kroll','📘','Kroll SIG lesson','Auth, Disp, Days supply rules'],['#/sig','🧾','Kroll SIG quiz','Enter SIG + quantities'],['#/scenarios','🎭','Scenarios','Real counter situations'],['#/phrases','💬','Phrasebook','What to say']];
 return <div className="space-y-3"><h2 className="text-xl font-bold">Practice</h2><div className="grid grid-cols-2 gap-3">{L.map(([h,e,t,s])=><a key={h} href={h} className="card block hover:scale-[1.02] transition"><div className="text-3xl">{e}</div><b className="block">{t}</b><span className="text-xs text-slate-500">{s}</span></a>)}</div></div>}
