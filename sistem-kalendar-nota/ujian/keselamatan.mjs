/* log keluar tidak meninggalkan data; polisi laman tidak menghalang fungsi; kod admin tidak dimuat pengguna biasa */
import {mula,ctx,hal,daftar,ok,G,U} from './asas.mjs';
const b=await mula(),c=await ctx(b),p=await hal(c),em=`k${Date.now()}@uji.my`,minta=[];p.on('request',r=>minta.push(r.url()));
await c.addInitScript(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
await daftar(p,em);await p.evaluate(async()=>{const W=await import('/js/awan.js');await W.simpan('notes','rahsia1',{html:'<h1>NOTA-RAHSIA-XYZ</h1>',reka:'kosong',dicipta:1,dikemas:1},false);});await p.waitForTimeout(1500);
const cari=()=>p.evaluate(async()=>{const J=[];for(const d of await indexedDB.databases()){const db=await new Promise((r,x)=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});for(const s of db.objectStoreNames){const v=await new Promise(r=>{const q=db.transaction(s).objectStore(s).getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])});const t=JSON.stringify(v,(k,x)=>x instanceof Uint8Array?new TextDecoder().decode(x):x);if(/NOTA-RAHSIA-XYZ|@uji\.my/.test(t))J.push(d.name+'/'+s)}db.close()}return J});
ok('sebelum: salinan luar talian ada',(await cari()).length>0);
ok('kod admin tidak dimuat',!minta.some(u=>u.includes('admin.js')));
await p.evaluate(()=>{location.hash='#tetapan/akaun'});await p.waitForSelector('#set-akaun');await p.click('#set-akaun .bahaya');await p.waitForTimeout(500);await p.click('.helai .btn.bahaya, .helai .btn.utama');await p.waitForSelector('#m-email');await p.waitForTimeout(1200);
const j=await cari();ok('selepas log keluar: tiada data pada peranti',j.length===0,j);ok('tiada tanda tertangguh',await p.evaluate(()=>!localStorage.kn_bersih));
if(await p.$('#m-sah'))await p.locator('.tab2 button').nth(1).click();await p.fill('#m-email',em);await p.fill('#m-kata','rahsia123');await p.click('.borang button[type=submit]');await p.waitForSelector('.kal');await p.waitForTimeout(1500);
ok('log masuk semula: nota kembali',await p.evaluate(async()=>(await import('/js/awan.js')).D.notes.get('rahsia1')?.html.includes('XYZ')));
/* skrip sisipan disekat */
await p.evaluate(()=>{const s=document.createElement('script');s.textContent='window.__jahat=1';document.body.append(s);const d=document.createElement('div');d.innerHTML='<img src=x onerror="window.__jahat=2">';document.body.append(d)});await p.waitForTimeout(500);ok('skrip sisipan disekat',await p.evaluate(()=>window.__jahat===undefined));
const v=await p.evaluate(()=>window.__csp);ok('tiada halangan lain',v.every(x=>/^script-src/.test(x)),v);
/* dua tab */
const q=await hal(c);await q.goto(U);await q.waitForSelector('.kal');await p.evaluate(async()=>(await import('/js/awan.js')).keluar());await q.waitForSelector('#m-email');ok('tab kedua turut keluar',true);await p.waitForTimeout(800);await q.close();await p.reload();await p.waitForSelector('#m-email');await p.waitForTimeout(1500);const j2=await cari();ok('dua tab: bersih selepas buka semula',j2.length===0,j2);
console.log(p.ralat.filter(x=>!/readback|__jahat|Content Security|violates|inline/.test(x)).slice(0,6));await b.close();
