// Spaced repetition (FSRS via ts-fsrs). Pure functions over a plain `cards` map so they're unit-testable.
import {fsrs,createEmptyCard,Rating,State} from 'ts-fsrs';
export {Rating,State};
export const FACETS=[['g2b','Generic → Brand'],['b2g','Brand → Generic'],['d2use','What it\'s for'],['d2cls','Drug class'],['sp','Spelling']];
export const sched=fsrs({request_retention:.9,maximum_interval:365,enable_fuzz:true,enable_short_term:true,learning_steps:['10m'],relearning_steps:['10m']});
const toMs=c=>({...c,due:+new Date(c.due),last_review:c.last_review?+new Date(c.last_review):null});
const toCard=c=>({...c,due:new Date(c.due),last_review:c.last_review?new Date(c.last_review):undefined});
export const cid=(drug,facet)=>drug+':'+facet;
export const split=id=>{const i=id.lastIndexOf(':');return [id.slice(0,i),id.slice(i+1)]};
// Enrol every facet of every drug (as New) — called when a family's lesson is done.
export function enroll(cards,drugIds,fam,now){for(const d of drugIds)for(const [f] of FACETS){const k=cid(d,f);if(!cards[k])cards[k]={...toMs(createEmptyCard(new Date(now))),drug:d,facet:f,fam,isNew:1}}return cards}
// Auto grade: wrong → Again; slow → Hard; very fast on a known card → Easy; else Good.
export function autoGrade(ok,ms,card){if(!ok)return Rating.Again;if(ms>15000)return Rating.Hard;if(ms<3500&&card&&card.state===State.Review)return Rating.Easy;return Rating.Good}
export function grade(cards,id,rating,now){const c=cards[id];const r=sched.next(toCard(c),new Date(now),rating);const n={...c,...toMs(r.card),isNew:0};if(rating===Rating.Again&&c.state===State.Review)n.leech=(n.lapses>=6)?1:0;cards[id]=n;return n}
export const retr=(c,now)=>c.state===State.New?0:sched.get_retrievability(toCard(c),new Date(now),false);
export const isDue=(c,now)=>c.state!==State.New&&c.due<=now;
// Interleave: round-robin across families, never the same drug twice in a row.
export function interleave(list){const byF={};for(const c of list)(byF[c.fam]??=[]).push(c);const qs=Object.values(byF);const out=[];while(qs.some(q=>q.length))for(const q of qs)if(q.length)out.push(q.shift());return spread(out)}
export function spread(a){const out=[],rest=[...a];while(rest.length){const last=out[out.length-1];const cnt={};rest.forEach(c=>cnt[c.drug]=(cnt[c.drug]||0)+1);
 // prefer keeping original order, but if one drug dominates the remainder, pull it forward so it can be separated
 let i=rest.findIndex(c=>(!last||c.drug!==last.drug)&&cnt[c.drug]*2>rest.length);if(i<0)i=rest.findIndex(c=>!last||c.drug!==last.drug);if(i<0)i=0;out.push(rest.splice(i,1)[0])}return out}
export function newToday(meta,day){return meta.day===day?meta.newDone:0}
// Build today's session: all due cards (weakest first) + limited new cards.
export function buildSession(cards,now,{newPerDay=15,newDone=0,ahead=0}={}){const all=Object.values(cards);
 let due=all.filter(c=>isDue(c,now)).sort((a,b)=>retr(a,now)-retr(b,now));
 const freshAll=all.filter(c=>c.state===State.New);const fresh=interleave(freshAll.sort((a,b)=>FACETS.findIndex(x=>x[0]===a.facet)-FACETS.findIndex(x=>x[0]===b.facet))).slice(0,Math.max(0,newPerDay-newDone));
 if(ahead&&!due.length&&!fresh.length)due=all.filter(c=>c.state!==State.New).sort((a,b)=>retr(a,now)-retr(b,now)).slice(0,ahead);
 // weakest due first, but mix new cards in evenly
 const out=[];const step=fresh.length?Math.max(1,Math.floor(due.length/fresh.length)):0;let j=0;due.forEach((c,i)=>{out.push(c);if(step&&(i+1)%step===0&&j<fresh.length)out.push(fresh[j++])});while(j<fresh.length)out.push(fresh[j++]);
 return spread(out).map(c=>cid(c.drug,c.facet))}
// After an answer: if the card is due again within this sitting (learning/relearning step), reinsert it a few cards later.
export function requeue(queue,pos,card,now,gap=4){const id=cid(card.drug,card.facet);if(card.due-now>20*60e3||queue.filter(x=>x===id).length>=3)return queue;const q=[...queue];let at=Math.min(q.length,pos+1+gap);while(at<q.length&&(split(q[at-1])[0]===card.drug||split(q[at]||'')[0]===card.drug))at++;q.splice(at,0,cid(card.drug,card.facet));return q}
export function counts(cards,now,newLeft){const all=Object.values(cards),D=864e5;const nx=t=>all.filter(c=>c.state!==State.New&&c.due<=t).length;
 return{due:nx(now),fresh:Math.min(newLeft,all.filter(c=>c.state===State.New).length),tomorrow:nx(now+D),week:nx(now+7*D),enrolled:all.length,mastered:all.filter(c=>c.stability>=21).length}}
export function famMastery(cards){const m={};for(const c of Object.values(cards)){const x=m[c.fam]??={n:0,m:0};x.n++;if(c.stability>=21&&c.state===State.Review)x.m++}return m}
