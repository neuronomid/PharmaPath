const {chromium,webkit}=require('playwright');const fs=require('fs');const B='https://silly-clafoutis-a1af8f.netlify.app/';
const R='reg'+Date.now()+'@example.com',AD='admintest-pp@example.com',P='testpass123';
const sign=async(p,e,up)=>{await p.goto(B+'#/me');await p.waitForSelector('text=Create account');if(up)await p.click('button:has-text("Create account")');await p.fill('input[type=email]',e);await p.fill('input[type=password]',P);await p.click('form button.btn-p.w-full');await p.waitForSelector('text=Signed in as')};
(async()=>{const b=await chromium.launch();
 // guest progress first, then sign up -> must upload, not wipe
 const G=await (await b.newContext()).newPage();await G.goto(B+'#/me');await G.waitForSelector('text=Create account');G.on('dialog',d=>d.accept());
 fs.writeFileSync('/tmp/g.json',JSON.stringify({app:'pharmapath',v:1,xp:777,stats:{},lessons:{},days:{},srs:{}}));await G.setInputFiles('input[type=file]','/tmp/g.json');await G.waitForSelector('text=777');
 await G.click('button:has-text("Create account")');await G.fill('input[type=email]',R);await G.fill('input[type=password]',P);await G.click('form button.btn-p.w-full');await G.waitForSelector('text=Signed in as');
 await G.waitForSelector('text=/Synced/');console.log('guest progress kept after signup:',await G.locator('text=777').count()>0, 'admin link (should be false):',await G.locator('text=Admin panel').count()>0);
 const tok=await G.evaluate(()=>JSON.parse(localStorage.ppAcct).token);const r=await G.evaluate(t=>fetch('/api/acct/admin',{headers:{authorization:'Bearer '+t}}).then(r=>r.status),tok);console.log('regular user /admin status:',r);
 const r2=await G.evaluate(()=>fetch('/api/acct/admin').then(r=>r.status));console.log('no token /admin status:',r2);
 const F=await (await b.newContext()).newPage();await sign(F,R);await F.waitForSelector('text=777',{timeout:15000});console.log('fresh device got 777 XP: true');
 await b.close();
 const w=await webkit.launch();const W=await (await w.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true})).newPage();
 try{await sign(W,AD,true)}catch(e){await sign(W,AD)}
 await W.waitForSelector('text=Admin panel');await W.click('text=Admin panel');await W.waitForSelector('text=Registered users');await W.waitForTimeout(500);
 await W.screenshot({path:'/workspace/shots/admin-webkit-390.png'});await W.screenshot({path:'/workspace/shots/admin-webkit-390-full.png',fullPage:true});
 console.log('stats:',(await W.textContent('.grid')).replace(/\s+/g,' '));
 W.on('dialog',d=>d.accept());await W.fill('input[placeholder="Search email"]',R);await W.click('li >> text=Delete');await W.waitForTimeout(3000);console.log('regular deleted via panel:',await W.locator('text='+R).count()===0);
 W.removeAllListeners('dialog');W.on('dialog',d=>d.type()==='prompt'?d.accept(P):d.accept());await W.goto(B+'#/me');await W.click('text=Delete account');await W.waitForSelector('text=Create account');console.log('admin test account deleted');
 await w.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
