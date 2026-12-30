/* kelakuan kalendar statik: tukar bulan, leret, "Lihat semua", hari penting, nota/tetapan masih boleh gulung, telefon tidak berubah, pusing skrin, papan kekunci, siaran */
import {mula,ctx,hal,daftar,ok,G} from './asas.mjs';
const b=await mula(),kes=process.argv[2];
const isi=(p,n)=>p.evaluate(async(n)=>{const W=await import('/js/awan.js');for(let i=0;i<n;i++)await W.simpan('events','n'+i,{tajuk:'Mesyuarat penting nombor '+(i+1),tarikh:new Date(Date.now()+288e5).toISOString().slice(0,10),masa:'10:'+(10+i),warna:'#3fb4e6',ulang:'tiada',ingat:0,butiran:'Bawa dokumen dan laporan bulanan',siap:false});},n);
const g=(p)=>p.evaluate(()=>[document.documentElement.scrollHeight-innerHeight,scrollY]);
if(kes==='tablet'){
  const c=await ctx(b,{viewport:{width:1280,height:752},isMobile:true,hasTouch:true,deviceScaleFactor:1.5}),p=await hal(c);await daftar(p,`t${Date.now()}@uji.my`);await isi(p,8);await p.waitForTimeout(900);
  let y=await g(p);ok('tablet sentuh: tiada gulung',y[0]<=0,y);
  const s=await c.newCDPSession(p);await s.send('Input.synthesizeScrollGesture',{x:400,y:500,yDistance:-400,speed:2000});y=await g(p);ok('tablet: tarik ke atas, halaman kekal',y[1]===0,y);
  const tj=()=>p.$eval('#tajuk-bulan',e=>e.textContent),t0=await tj();await p.tap('[aria-label="Bulan seterusnya"]');await p.waitForTimeout(700);ok('tukar bulan',await tj()!==t0,await tj());await p.tap('.hari-ini');await p.waitForTimeout(700);ok('hari ini',await tj()===t0);
  await p.tap('.lihat-semua');await p.waitForTimeout(600);ok('Lihat semua: 8 nota',await p.$$eval('.helai .senarai-nota li',e=>e.length)===8);await p.screenshot({path:G+'st-semua.png'});
  await p.tap('.helai .tik');await p.waitForTimeout(700);ok('tanda siap terus dalam helaian',await p.$$eval('.helai .senarai-nota li.siap',e=>e.length)===1);
  await p.tap('.helai .badan');await p.waitForTimeout(700);ok('buka borang dari helaian',await p.$$eval('.helai',e=>e.length)===2);await p.keyboard.press('Escape');await p.waitForTimeout(500);await p.keyboard.press('Escape');await p.waitForTimeout(500);ok('helaian ditutup',!await p.$('.helai'));
  await p.tap('.semua-btn');await p.waitForTimeout(600);ok('semua hari penting',await p.$$eval('.helai .brs-penting',e=>e.length)>20);await p.keyboard.press('Escape');await p.waitForTimeout(500);
  await p.setViewportSize({width:800,height:1232});await p.waitForTimeout(500);y=await g(p);ok('pusing ke tegak',y[0]<=0,y);await p.setViewportSize({width:1280,height:752});await p.waitForTimeout(500);y=await g(p);ok('pusing ke melintang',y[0]<=0,y);
  await p.setViewportSize({width:1280,height:380});await p.waitForTimeout(400);await p.setViewportSize({width:1280,height:752});await p.waitForTimeout(500);y=await g(p);const n=await p.$$eval('#kad-hari .senarai-nota li:not([hidden])',e=>e.length);ok('papan kekunci buka/tutup, kembali statik',y[0]<=0&&y[1]===0&&n>=1,[y,n]);
  await p.evaluate(()=>{const s=document.querySelector('#siaran');s.hidden=false;s.innerHTML='<div class="kaca"><span>Pengumuman admin: ujian siaran</span></div>';});await p.waitForTimeout(400);y=await g(p);const m=await p.evaluate(()=>[document.querySelector('.kal-utama').getBoundingClientRect().bottom,document.querySelector('.bar-tab').getBoundingClientRect().top]);ok('dengan siaran admin masih muat',y[0]<=0&&m[0]<=m[1]+1,[y,m]);
  console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,5));
}else if(kes==='lain'){
  const c=await ctx(b,{viewport:{width:1280,height:752}}),p=await hal(c);await daftar(p,`l${Date.now()}@uji.my`);
  await p.evaluate(()=>{location.hash='#tetapan/paparan'});await p.waitForTimeout(800);await p.mouse.move(600,400);await p.mouse.wheel(0,500);await p.waitForTimeout(500);let y=await g(p);ok('tetapan masih boleh digulung',y[0]>0&&y[1]>0,y);
  await p.evaluate(()=>{location.hash='#kalendar'});await p.waitForTimeout(800);y=await g(p);ok('balik ke kalendar: di atas & statik',y[0]<=0&&y[1]===0,y);
  await p.evaluate(()=>{location.hash='#nota'});await p.waitForTimeout(800);ok('halaman nota terbuka',!!await p.$('.muka'));
  console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,5));
}else{
  for(const [n,w,h] of [['telefon',390,844],['telefon-besar',430,932],['telefon-melintang',844,390],['telefon-melintang-besar',932,430]]){const c=await ctx(b,{viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2}),p=await hal(c);await daftar(p,`f${w}${Date.now()}@uji.my`);await isi(p,5);await p.waitForTimeout(800);
    const u=await p.evaluate(()=>({lebih:document.documentElement.scrollHeight-innerHeight,nota:document.querySelectorAll('#kad-hari .senarai-nota:not(.nanti)>li:not([hidden])').length,semua:getComputedStyle(document.querySelector('.lihat-semua')).display,penuh:!!document.querySelector('.kad-penting .penuh')?.offsetParent,cip:document.querySelectorAll('.sel.kini .cips .cip:not([hidden])').length,lagi:document.querySelector('.sel.kini .lagi')?.textContent}));
    ok(n+' kekal seperti asal (boleh gulung, semua nota)',u.lebih>0&&u.nota===5&&u.semua==='none'&&u.penuh&&u.cip===3&&u.lagi==='+2',u);await p.screenshot({path:G+`st-${n}.png`});const r=p.ralat.filter(x=>!/readback/.test(x));if(r.length)console.log(r.slice(0,3));await c.close();}
}
await b.close();
