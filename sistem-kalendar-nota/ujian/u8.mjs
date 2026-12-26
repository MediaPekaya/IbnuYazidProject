import {mula,ctx,hal,daftar,ok,G,U,masa} from './asas.mjs';
const b=await mula(),c=await ctx(b,{permissions:['notifications']});let versi='dev';await c.route('**/version.json*',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({v:versi})}));await c.addInitScript(()=>{localStorage.sw='1'});
const p=await hal(c),em=`r${Date.now()}@uji.my`;await daftar(p,em);
// peringatan: bunyi 1 minit lagi (guna masa sekarang)
{const sa=(Date.now()/1000)%60;if(sa>42)await p.waitForTimeout((61-sa)*1000)}const t=new Date(Date.now()+8*36e5),jm=t.toISOString().slice(11,16);await p.click('.kad-hari header .btn');await p.waitForTimeout(500);await p.fill('#ev-tajuk','Ambil ubat');await masa(p,jm);await p.click('.borang button[type=submit]');
const L=await p.waitForSelector('.dering',{timeout:12000}).catch(()=>null);ok('peringatan berbunyi',!!L);await p.waitForTimeout(700);await p.screenshot({path:G+'dering.png'});if(L){await p.click('.dering .utama');await p.waitForTimeout(700);ok('selesai ditanda',!!await p.$('.senarai-nota .siap'))}
// peranti kedua masa nyata
const c2=await ctx(b),q=await hal(c2);await q.goto(U);await q.click('[role=tab]:nth-child(2)');await q.waitForTimeout(500);await q.fill('#m-email',em);await q.fill('#m-kata','rahsia123');await q.click('.borang button[type=submit]');await q.waitForSelector('.kal');await q.waitForTimeout(800);ok('peranti 2 nampak nota',(await q.textContent('#kad-hari')).includes('Ambil ubat'));
await p.click('.kad-hari header .btn');await p.waitForTimeout(500);await p.fill('#ev-tajuk','Dari peranti satu');await p.click('.borang button[type=submit]');await q.waitForFunction(()=>document.querySelector('#kad-hari').textContent.includes('Dari peranti satu'),{timeout:5000}).then(()=>ok('segerak masa nyata',1)).catch(()=>ok('segerak masa nyata',0));
await c2.close();
// luar talian
await p.waitForTimeout(1500);await c.setOffline(true);await p.reload();await p.waitForSelector('.kal',{timeout:15000}).then(()=>ok('buka luar talian',1)).catch(()=>ok('buka luar talian',0));await p.waitForTimeout(800);ok('nota ada luar talian',(await p.textContent('#app')).includes('Dari peranti satu'));await c.setOffline(false);
// auto kemas kini tanpa sentuhan
versi='baru-1';await p.evaluate(()=>{window.lama=1;dispatchEvent(new Event('online'))});await p.waitForFunction(()=>!window.lama,{timeout:16000}).then(()=>ok('auto muat versi baharu',1)).catch(()=>ok('auto muat versi baharu',0));
console.log(p.ralat.filter(x=>!/readback|ERR_INTERNET|Could not reach|offline/i.test(x)).slice(0,6));await b.close();
