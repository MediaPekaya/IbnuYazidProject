/* ukur tersekat: kerja panjang pada laluan utama (>50 ms) dan jeda bingkai terpanjang bagi setiap tindakan; CPU diperlahan 4x seperti telefon sederhana */
import {mula,ctx,hal,daftar,G,U} from './asas.mjs';
const b=await mula(),lat=process.argv[2]||'sakura',c=await ctx(b,{viewport:{width:1228,height:800},deviceScaleFactor:1.5,hasTouch:true}),p=await hal(c);await daftar(p,`x${Date.now()}${lat}@uji.my`);
await p.evaluate(async(r)=>{const W=await import('/js/awan.js');await W.simpanProfil({latar:r})},lat);await p.waitForTimeout(1500);
const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const ukur=async(n,f,ms=900)=>{await p.evaluate(()=>{window.__l=[];window.__f=[];window.__po?.disconnect();window.__po=new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__l.push(Math.round(e.duration))));window.__po.observe({entryTypes:['longtask']});let a=performance.now();window.__on=1;const g=()=>{const n=performance.now();window.__f.push(n-a);a=n;if(window.__on)requestAnimationFrame(g)};requestAnimationFrame(g)});await f();await p.waitForTimeout(ms);const r=await p.evaluate(()=>{window.__on=0;const f=window.__f.slice(1).sort((a,b)=>b-a);return {panjang:window.__l.reduce((a,b)=>a+b,0),terpanjang:Math.max(0,...window.__l),jeda:Math.round(f[0]||0),bingkai:f.length}});console.log(n.padEnd(22),JSON.stringify(r))};
await ukur('kalendar diam',async()=>{},1500);
await ukur('bulan seterusnya',()=>p.click('.kal header .bulat:last-child',{noWaitAfter:true}).catch(()=>p.click('[aria-label="Bulan depan"]')));
await ukur('buka borang nota',()=>p.click('.kad-hari header .btn'));await ukur('tutup borang',()=>p.keyboard.press('Escape'));
await ukur('tab Nota',()=>p.click('[data-t=nota]'));await ukur('pilih reka',()=>p.click('.kepala .btn.utama'),3500);await ukur('buka editor',()=>p.click('[data-reka=p-botani]'),2500);
await ukur('tukar reka (dialog)',()=>p.click('.kepala-editor .btn:has-text("Templat")'),3000);await ukur('tukar reka ke pantai',()=>p.click('[data-reka=p-laut]'),2500);
await p.evaluate(()=>{location.hash='#tetapan'});await p.waitForTimeout(1200);await ukur('tab Kalendar',()=>p.click('[data-t=kalendar]'),1500);await ukur('tab Tetapan',()=>p.click('[data-t=tetapan]'),1500);
console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,4));console.log(await p.evaluate(async()=>(await import('/js/latar-skrin.js')).status()));await b.close();
