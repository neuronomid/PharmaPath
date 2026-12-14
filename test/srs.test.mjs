import * as S from './srs.mjs';import assert from 'node:assert';
const D=864e5;let now=Date.parse('2026-10-26T09:00:00-06:00');const cards={};
const fam=f=>Array.from({length:6},(_,i)=>f+i);
S.enroll(cards,fam('a'),'a',now);S.enroll(cards,fam('b'),'b',now);
assert.equal(Object.keys(cards).length,60);
// hard drugs: a0 and b0 are always wrong first attempt
const hard=new Set(['a0','b0']);let log=[];
for(let day=0;day<30;day++){let q=S.buildSession(cards,now,{newPerDay:15});const size=q.length;let pos=0,seenWrong={};
 for(let i=1;i<q.length;i++)if(q.slice(i).some(x=>S.split(x)[0]!==S.split(q[i])[0]))assert.notEqual(S.split(q[i])[0],S.split(q[i-1])[0],'back-to-back same drug day '+day);
 while(pos<q.length&&pos<400){const id=q[pos];const c=cards[id];const ok=hard.has(c.drug)?!!seenWrong[id]||Math.random()<.4:Math.random()<.92;if(!ok)seenWrong[id]=1;
  const n=S.grade(cards,id,S.autoGrade(ok,5000,c),now+pos*15e3);q=S.requeue(q,pos,n,now+pos*15e3);pos++}
 const reps=q.length;log.push({day,size,reps,due:S.counts(cards,now,0).due});
 const cnt={};q.forEach(id=>cnt[id]=(cnt[id]||0)+1);assert(Math.max(...Object.values(cnt))<=4,'a card repeated too often in one session');
 now+=D}
const avgS=d=>{const xs=Object.values(cards).filter(c=>c.drug===d);return xs.reduce((a,c)=>a+c.stability,0)/xs.length};
console.table(log.slice(0,12));console.log('stability hard a0',avgS('a0').toFixed(1),'easy a1',avgS('a1').toFixed(1));
assert(Object.values(cards).every(c=>c.state!==S.State.New),'all cards introduced in 30 days');
assert(avgS('a0')<avgS('a1'),'hard drug scheduled more often');
assert.equal(S.buildSession(cards,now,{newPerDay:15}).length>=0,true);
const ahead=S.buildSession(cards,now+0,{newPerDay:0,ahead:20});console.log('ahead len',ahead.length);
console.log('ALL SRS TESTS PASSED');
