const express=require('express'),compression=require('compression'),Database=require('better-sqlite3'),fs=require('fs'),path=require('path');
const db=new Database(path.join(__dirname,'data','app.db'));db.pragma('journal_mode=WAL');
db.exec(`create table if not exists families(id text primary key,phase int,data text);
create table if not exists drugs(id text primary key,generic text,brands text,family text,data text);
create table if not exists stats(drug_id text primary key,seen int default 0,correct int default 0,wrong int default 0,box int default 0,due int default 0,last int);
create table if not exists lessons(fam text primary key,done int,best int,ts int);
create table if not exists days(day text primary key,xp int default 0,answers int default 0);
create table if not exists meta(k text primary key,v text);`);
// seed content (refresh each start from JSON so content edits apply)
const fams=JSON.parse(fs.readFileSync(path.join(__dirname,'content/families.json')));const drugs=JSON.parse(fs.readFileSync(path.join(__dirname,'content/drugs.json')));
db.transaction(()=>{db.exec('delete from families;delete from drugs');const f=db.prepare('insert into families values(?,?,?)'),d=db.prepare('insert into drugs values(?,?,?,?,?)');
fams.forEach(x=>f.run(x.id,x.phase,JSON.stringify(x)));drugs.forEach(x=>d.run(x.id,x.generic,x.brands,x.family,JSON.stringify(x)));})();
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Edmonton'});
const getMeta=(k,d)=>{const r=db.prepare('select v from meta where k=?').get(k);return r?JSON.parse(r.v):d};
const setMeta=(k,v)=>db.prepare('insert into meta values(?,?) on conflict(k) do update set v=excluded.v').run(k,JSON.stringify(v));
function addXp(n){const t=today();db.prepare('insert into days(day,xp,answers) values(?,?,1) on conflict(day) do update set xp=xp+excluded.xp,answers=answers+1').run(t,n);setMeta('xp',getMeta('xp',0)+n);}
function streak(){const ds=new Set(db.prepare('select day from days where answers>0').all().map(r=>r.day));let s=0,d=new Date(today()+'T12:00:00');if(!ds.has(today()))d.setDate(d.getDate()-1);
 while(ds.has(d.toISOString().slice(0,10))){s++;d.setDate(d.getDate()-1)}return s}
const content=JSON.stringify({families:db.prepare('select data from families order by phase').all().map(r=>JSON.parse(r.data)),drugs:db.prepare('select data from drugs order by generic').all().map(r=>JSON.parse(r.data))});
const app=express();app.use(compression());app.use(express.json());
app.get('/api/content',(q,r)=>{r.type('json').set('Cache-Control','no-cache').send(content)});
app.get('/api/state',(q,r)=>r.json({xp:getMeta('xp',0),streak:streak(),today:db.prepare('select * from days where day=?').get(today())||{xp:0,answers:0},
 lessons:Object.fromEntries(db.prepare('select * from lessons').all().map(x=>[x.fam,x])),stats:Object.fromEntries(db.prepare('select * from stats').all().map(x=>[x.drug_id,x])),
 week:db.prepare('select * from days order by day desc limit 7').all()}));
const BOX=[0,1,3,7,16,35,90];
app.post('/api/answer',(q,r)=>{const{drugId,ok}=q.body;if(!drugId)return r.status(400).end();const now=Date.now();
 const s=db.prepare('select * from stats where drug_id=?').get(drugId)||{box:0};const box=ok?Math.min((s.box||0)+1,6):Math.max(0,(s.box||0)-2);
 db.prepare(`insert into stats(drug_id,seen,correct,wrong,box,due,last) values(?,1,?,?,?,?,?) on conflict(drug_id) do update set seen=seen+1,correct=correct+excluded.correct,wrong=wrong+excluded.wrong,box=excluded.box,due=excluded.due,last=excluded.last`)
 .run(drugId,ok?1:0,ok?0:1,box,now+BOX[box]*864e5,now);addXp(ok?10:2);r.json({box,xp:getMeta('xp',0)})});
app.post('/api/xp',(q,r)=>{addXp(Math.min(+q.body.n||0,50));r.json({xp:getMeta('xp',0)})});
app.post('/api/lesson',(q,r)=>{const{fam,score}=q.body;db.prepare('insert into lessons values(?,1,?,?) on conflict(fam) do update set best=max(best,excluded.best),ts=excluded.ts').run(fam,score|0,Date.now());addXp(25);r.json({ok:1})});
app.post('/api/reset',(q,r)=>{db.exec('delete from stats;delete from lessons;delete from days;delete from meta');r.json({ok:1})});
const dist=path.join(__dirname,'dist');
app.use('/img',express.static(path.join(dist,'img'),{maxAge:'30d',immutable:true}));
app.use(express.static(dist,{maxAge:'1h',setHeaders:(res,p)=>{if(p.includes('/assets/'))res.set('Cache-Control','public,max-age=31536000,immutable')}}));
app.get(/.*/,(q,r)=>r.sendFile(path.join(dist,'index.html')));
app.listen(process.env.PORT||8787,()=>console.log('pharmapp on',process.env.PORT||8787));
