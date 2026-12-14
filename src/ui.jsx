import React from 'react';import {ATCC} from './ref.js';import {speak,brand,cap,bp} from './lib.js';
export const Speak=({text,say,label='Hear it',small})=><button aria-label={'Pronounce '+text} onClick={e=>{e.stopPropagation();speak(say||text)}} className={(small?'w-11 h-11 justify-center text-lg ':'px-3 min-h-[44px] ')+'rounded-full bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-sm font-semibold inline-flex items-center gap-1 hover:bg-teal-100'}>🔊{!small&&<span>{label}</span>}</button>;
export const Img=({d,className=''})=><img src={d.img} alt={`${brand(d)} (${d.generic}) package`} loading="lazy" className={'w-full object-contain bg-white rounded-xl '+className}/>;
export const FamChip=({f})=>f?<span className="chip text-white" style={{background:f.color}}>{f.emoji} {f.name}</span>:null;
export const Bar=({v,color='#0d9488'})=>{const p=Math.max(0,Math.min(100,v>1?v:v*100));return <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"><div className="h-full rounded-full transition-all" style={{width:Math.round(p)+'%',background:color}}/></div>};
export const Ring=({v,color='#0d9488',size=48,children})=>{const r=size/2-4,C=2*Math.PI*r;return <div className="relative shrink-0 grid place-items-center" style={{width:size,height:size}}><svg width={size} height={size} className="absolute inset-0 -rotate-90"><circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="4" className="stroke-slate-200 dark:stroke-slate-800"/><circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="4" stroke={color} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C*(1-Math.min(1,v))} style={{transition:'stroke-dashoffset .8s ease'}}/></svg><span className="relative">{children}</span></div>};
export const Confetti=()=><div aria-hidden className="confetti">{Array.from({length:28},(_,i)=><i key={i} style={{left:(i*37%100)+'%',background:['#14b8a6','#f59e0b','#e11d48','#6366f1','#22c55e'][i%5],animationDelay:(i%7)*.08+'s'}}/>)}</div>;
export const BrandPron=({d,b,className=''})=>{b=b||bp(d);return b?<div data-bpron className={'text-base text-slate-500 dark:text-slate-400 italic flex items-center gap-2 flex-wrap '+className}>{b.pron} <Speak text={b.name} say={b.tts} small/></div>:null};
export function DrugCard({d,f,full,e}){return <div className="card p-4 pop">
 <div className="break-words"><div className="text-[32px] font-black leading-tight" style={{color:f?.color}}>{brand(d)}</div>
 <BrandPron d={d}/>
 <div className="text-2xl font-bold leading-snug mt-1">{cap(d.generic)}</div>
 <div className="text-base text-slate-500 dark:text-slate-400 italic flex items-center gap-2 flex-wrap mt-1">{d.pron} <Speak text={d.generic} small/></div></div>
 <Img d={d} className="mt-3 h-auto max-h-72 border border-slate-100 dark:border-slate-800"/>
 <div className="mt-3 flex flex-wrap gap-2"><FamChip f={f}/></div>
 <Info e={full?e:null} color={f?.color} full={full} what={d.action} uses={d.uses} brands={full&&<>{d.brands}{(d.brandList||[]).length>0&&<ul className="mt-1 space-y-1">{d.brandList.map(b=><li key={b.name} className="flex items-center gap-2 flex-wrap"><b>{b.name}</b><BrandPron b={b}/></li>)}</ul>}</>}>
 {full&&d.deckBrand&&<Sec l="Brand in your Anki deck (often US)" color={f?.color}>{d.deckBrand} — <span className="text-slate-500">{d.deckClass}</span></Sec>}
 {d.note&&<div className="rounded-lg bg-sky-50 dark:bg-sky-900/30 text-sky-900 dark:text-sky-200 p-3 text-sm">💡 {d.note}</div>}</Info>
 {full&&<p className="mt-3 text-xs text-slate-400">Image: {d.imgSrc==='generated'?'illustrated placeholder (not real packaging)':d.imgSrc==='Anki deck'?'from your Anki deck':<a className="underline" href={d.imgSrc} target="_blank" rel="noreferrer">Wikimedia Commons ({d.imgLic})</a>}</p>}
 </div>}

// Shared section header + body, used by every drug detail (learning & reference).
export const Sec=({l,color,flag,children})=>children?<div className="pt-3 border-t border-slate-100 dark:border-slate-800 first:border-0 first:pt-0"><dt className="text-[13px] font-extrabold uppercase tracking-wider mb-1" style={{color:color||'#0d9488'}}>{l}{flag&&<span className="ml-2 normal-case font-semibold tracking-normal text-amber-600" title="uncertain / class-level">⚠︎ {flag}</span>}</dt><dd className="text-[16px] leading-relaxed text-slate-800 dark:text-slate-100">{children}</dd></div>:null;
export function Info({e,color,full,what,uses,brands,children}){const fl=k=>e&&e.fl.find(x=>x.startsWith(k));const [c2,group]=e?ATCC[e.atc[0]]||ATCC.V:[];
 return <>{e&&<div className="mt-3 flex flex-wrap gap-2"><span className="chip text-white" style={{background:c2}}>{group}</span><span className="chip bg-slate-100 dark:bg-slate-800">{/OTC/.test(e.rx)?'OTC':'Rx'}</span><span className="chip bg-slate-100 dark:bg-slate-800">NAPRA {e.sch}</span></div>}
 <dl className="mt-4 space-y-3">{e&&<Sec l="Class" color={color}>{e.cls}{e.atc&&<span className="text-slate-500 text-sm"> · ATC {e.atc}{e.atc4?` (${e.atc4})`:''}</span>}</Sec>}
 <Sec l="What it does" color={color}>{what}</Sec><Sec l="Common uses" color={color} flag={fl('uses')&&'class-level'}><span className="font-semibold">{uses}</span></Sec>
 {full&&(brands||e)&&<Sec l="Canadian brands" color={color}>{brands||(e.b.join(', ')||'Generic only')}{e&&e.gb>0&&<span className="text-slate-500"> + {e.gb} generic-named products</span>}</Sec>}
 {full&&e&&<><Sec l="Strengths & forms" color={color}>{e.str.slice(0,8).join(', ')}{e.str.length?' · ':''}{e.form.join(', ')}{e.route.length?` (${e.route.join(', ')})`:''}</Sec>
 <Sec l="Usual adult dose" color={color} flag={(fl('dose auto')&&'auto-summary, US label')||(!e.dose&&'not available')}>{e.dose||'—'}</Sec>
 <Sec l="Common side effects" color={color} flag={fl('side')&&'class-level'}>{e.se}</Sec>
 <Sec l="Rx / OTC · NAPRA schedule" color={color} flag={fl('sched')&&'check'}>{e.rx} · {e.schN}</Sec>
 {e.fl.filter(x=>x!=='manual entry'&&!/^(uses|side|dose|schedule)/.test(x)).map(x=><p key={x} className="text-sm text-amber-700">⚠︎ {x}</p>)}</>}
 {children}
 {e&&e.warn&&<div className="rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-900 dark:text-amber-200 p-3 text-[15px]"><b>⚠️ Key warning:</b> {e.warn}</div>}</dl>
 {full&&e&&<p className="mt-3 text-xs text-slate-500">Sources: {e.manual?'manual entry (US/Canadian product info; not in Health Canada DPD marketed set)':`Health Canada DPD (${e.n} marketed DIN${e.n>1?'s':''}), NAPRA NDS, WHO ATC`}{e.fda&&<>, <a className="underline inline-flex items-center min-h-[44px] px-1" target="_blank" rel="noreferrer" href={'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid='+e.fda}>DailyMed label</a> (US)</>}.</p>}</>}
