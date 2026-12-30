/* Makluman kemas kini: kad, sejarah, daftar peranti, push semasa aplikasi ditutup, log keluar */
import {mula,ctx,hal,daftar,ok,G,U} from './asas.mjs';
const telefon=process.argv[2]==='telefon',b=await mula(),c=await ctx(b,telefon?{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800},deviceScaleFactor:2});
await c.grantPermissions(['notifications'],{origin:new URL(U).origin});await c.addInitScript(()=>{localStorage.sw='1';if(!sessionStorage.uji_kk){delete localStorage.kn_kk;delete localStorage.kn_tanya}sessionStorage.uji_kk=1;window.__tolak='alamat-ujian-'+'z'.repeat(140)});
const p=await hal(c),n=telefon?'t-':'';await daftar(p,`mk${n}${Date.now()}@uji.my`);await p.waitForTimeout(3200);
const peranti=()=>p.evaluate(async()=>{const W=await import('/js/awan.js');return (await W.F.getDocs(W.F.collection(W.db,'users',W.D.uid,'peranti'))).docs.map(d=>({id:d.id,...d.data()}))});
ok('akaun baharu: tiada kad kemas kini',!(await p.$('.kad-makluman'))&&await p.evaluate(()=>+localStorage.kn_kk)>=1);let L=await peranti();ok('peranti didaftarkan untuk push',L.length===1&&L[0].b==='ms'&&L[0].j==='web'&&/^[0-9a-f]{40}$/.test(L[0].id),L.map(x=>({...x,t:x.t.length})));
/* pengguna lama: belum melihat kemas kini terbaharu */
await p.evaluate(async()=>{const W=await import('/js/awan.js');await W.F.setDoc(W.dok('users',W.D.uid),{email:W.D.user.email,aktif:Date.now()},{merge:true});W.D.profil.dicipta=1});
await p.evaluate(()=>{localStorage.kn_kk='0'});await p.route('**/kemas-kini.json*',async r=>{const j=await(await r.fetch()).json();j[0].tarikh='2099-01-01';r.fulfill({json:j})});
await p.evaluate(()=>{sessionStorage.uji_kk=1});const lamaUji=await p.evaluate(async()=>{const M=await import('/js/makluman.js'),W=await import('/js/awan.js');W.D.profil.dicipta=Date.now()-30*864e5;W.D.sedia=true;M.mulaMakluman();return 1});await p.waitForTimeout(2800);
ok('pengguna lama: kad kemas kini keluar',await p.isVisible('.kad-makluman')||false);await p.screenshot({path:G+n+'mk-kad.png'});
if(await p.$('.kad-makluman')){await p.click('.kad-makluman .btn.utama');await p.waitForTimeout(900)}ok('butiran terbuka',await p.isVisible('.apa-baharu .kk li'));await p.screenshot({path:G+n+'mk-butiran.png'});await p.click('.apa-baharu .btn.utama');await p.waitForTimeout(700);ok('ditutup dan tidak berulang',!(await p.$('.kad-makluman'))&&await p.evaluate(()=>+localStorage.kn_kk)>=1);
await p.evaluate(()=>{location.hash='#tetapan/pasang'});await p.waitForTimeout(900);ok('ada dalam Tetapan',await p.isVisible('#set-pasang >> text=Apa yang baharu'));
/* push: tutup semua halaman aplikasi, kemudian hantar ke service worker */
const reg=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return [r.scope,r.active?.state]});ok('service worker hidup',reg[1]==='activated',reg);
/* pelayar tanpa skrin tiada bar notifikasi: rakam apa yang diminta oleh service worker */
const sw=c.serviceWorkers()[0];await sw.evaluate(()=>{self.__N=new Map();self.registration.showNotification=async(t,o)=>{self.__N.set(o.tag,[t,o.body,o.tag,o.data])}});const bar=()=>sw.evaluate(()=>[...self.__N.values()]);const lain=await c.newPage();await lain.goto('about:blank');const X=await c.newCDPSession(p);let id=null;X.on('ServiceWorker.workerRegistrationUpdated',e=>{id=e.registrations.at(-1)?.registrationId??id});await X.send('ServiceWorker.enable');await p.waitForTimeout(500);
await X.send('ServiceWorker.deliverPushMessage',{origin:new URL(U).origin,registrationId:id,data:JSON.stringify({data:{kk:'1',tajuk:'Kemas kini baharu: Menulis dengan pen',isi:'Ringkasan.'},from:'635813719046',fcmMessageId:'x'})});await p.waitForTimeout(700);
const N=await bar();ok('push keluar sebagai notifikasi peranti',N.length===1&&N[0][0].startsWith('Kemas kini baharu')&&N[0][2]==='kk-1',N);
await X.send('ServiceWorker.deliverPushMessage',{origin:new URL(U).origin,registrationId:id,data:JSON.stringify({data:{kk:'1',tajuk:'Kemas kini baharu: Menulis dengan pen',isi:'Ringkasan.'}})});await p.waitForTimeout(500);ok('push berulang tidak bertindih',(await bar()).length===1,id);
/* ketik notifikasi → butiran dibuka */
await p.evaluate(()=>navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{kk:1}})));await p.waitForTimeout(900);ok('ketik notifikasi membuka butiran',await p.isVisible('.apa-baharu'));await p.click('.apa-baharu .btn.utama');await p.waitForTimeout(600);
/* log keluar: alamat push akaun ini dibuang */
const uid=await p.evaluate(async()=>(await import('/js/awan.js')).D.uid);await p.evaluate(()=>{location.hash='#tetapan/akaun'});await p.waitForSelector('#set-akaun .bahaya');await p.click('#set-akaun .bahaya');await p.waitForTimeout(500);await p.click('.helai .btn.bahaya, .helai .btn.utama');await p.waitForSelector('#m-email',{timeout:15000});
const r=await fetch(`http://127.0.0.1:8080/v1/projects/kalendar-nota-bayu/databases/(default)/documents/users/${uid}/peranti`,{headers:{Authorization:'Bearer owner'}}).then(r=>r.json());ok('log keluar: alamat push dibuang',!(r.documents||[]).length,r);
await p.goto(U+'#baharu').catch(()=>{});await p.reload();await p.waitForTimeout(1500);ok('pautan #baharu tidak rosak sebelum log masuk',await p.isVisible('#m-email'));
console.log(p.ralat.filter(x=>!/readback|Google Maps/.test(x)).slice(0,6));await b.close();
