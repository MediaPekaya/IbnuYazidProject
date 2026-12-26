/* gambar skrin sebenar (Bahasa Melayu, data contoh) untuk carousel pelancaran. guna: node promo.mjs <bahagian> */
import {mula,ctx,hal,daftar,G} from './asas.mjs';
const O=G+'ss/',K=process.argv[2],b=await mula();
const EV=[['Mesyuarat ibu bapa','2027-01-09','10:00','#3fb4e6'],['Bayar bil elektrik','2027-01-05','09:00','#ff9f5a'],['Temu janji doktor gigi','2027-01-14','15:30','#8f7bf0'],['Latihan bola sepak','2027-01-16','17:00','#4cc38a'],['Kenduri di Temerloh','2027-01-23','12:00','#e36bd0'],['Hantar laporan bulanan','2027-01-29','11:00','#3fb4e6'],['Servis kereta','2027-01-19','09:30','#ff9f5a'],
 ['Beli barang raya','2027-02-27','10:00','#ff9f5a'],['Mesyuarat projek','2027-02-03','10:00','#3fb4e6'],['Servis kereta','2027-02-10','09:30','#ff9f5a'],['Iftar keluarga','2027-02-13','19:00','#4cc38a'],['Bayar zakat','2027-02-19','11:00','#8f7bf0'],['Latihan bola sepak','2027-02-06','17:00','#4cc38a'],
 ['Hantar laporan','2026-12-28','15:00','#3fb4e6'],['Beli buku sekolah anak','2026-12-28','17:30','#4cc38a']];
const NOTA={
 pejabat:`<h1>Laporan Projek Januari</h1><h2>Perkara utama</h2><ul><li><b>Bajet</b> diluluskan minggu ini</li><li>Lawatan tapak pada <u>14 Januari</u></li><li>Semak <i>draf akhir</i> sebelum Jumaat</li></ul><h2>Tindakan</h2><ol><li>Hubungi pembekal</li><li>Kemas kini jadual</li><li>Hantar laporan kepada pengurus</li></ol>`,
 gunung:`<h1>Senarai Perkhemahan</h1><h2>Barang wajib</h2><ul><li>Khemah dan tikar</li><li>Lampu suluh</li><li>Air minuman 5 liter</li></ul><h2>Jadual</h2><p>Bertolak jam 7 pagi, sampai sebelum tengah hari.</p>`,
 korporat:`<h1>Minit Mesyuarat</h1><h2>Kehadiran</h2><p>Semua ahli jawatankuasa hadir.</p><h2>Keputusan</h2><ul><li>Tarikh program disahkan</li><li>Bajet diluluskan</li></ul>`,
 sakura:`<h1>Resipi Kek Pandan</h1><h2>Bahan</h2><ul><li>2 cawan tepung</li><li>3 biji telur</li><li>1 cawan santan</li></ul>`,
 bola:`<h1>Jadual Latihan</h1><h2>Minggu ini</h2><ul><li>Isnin: larian</li><li>Rabu: hantaran</li><li>Sabtu: perlawanan</li></ul>`,
 pantai:`<h1>Percutian Keluarga</h1><h2>Rancangan</h2><ul><li>Tempah bilik</li><li>Snorkeling</li><li>Barbeku malam</li></ul>`};
async function sedia(o){const c=await ctx(b,{locale:'ms-MY',...o}),p=await hal(c);await daftar(p,`promo${K}${Date.now()}@contoh.my`);
 await p.evaluate(async({EV,NOTA})=>{const W=await import('/js/awan.js');let i=0;for(const [t,d,m,w] of EV)await W.simpan('events','e'+i++,{tajuk:t,tarikh:d,masa:m,warna:w,ulang:'tiada',ingat:0,butiran:'',siap:false,dicipta:Date.now()+i});i=0;for(const r in NOTA)await W.simpan('notes','n-'+r,{html:NOTA[r],reka:r,dicipta:Date.now()-i*6e4,dikemas:Date.now()-(i++)*6e4},false);},{EV,NOTA});
 await p.waitForTimeout(700);return p;}
const latar=(p,r)=>p.evaluate(async(r)=>{const W=await import('/js/awan.js');await W.simpanProfil({latar:r});},r);
const pergi=(p,t)=>p.evaluate(async(t)=>{const M=await import('/js/kalendar.js');M.pergi(t);},t);
const bersih=(p)=>p.evaluate(()=>{document.querySelectorAll('.toast,.toasts>*').forEach(e=>e.remove())});
const TAB={viewport:{width:1280,height:800},deviceScaleFactor:2},TEL={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3},LAP={viewport:{width:1440,height:900},deviceScaleFactor:2};
if(K==='tablet'){const p=await sedia(TAB);await p.clock.setFixedTime(new Date('2026-12-28T09:41:20+08:00'));for(const [r,t,n] of [['gunung','2027-02-08','feb'],['korporat','2027-01-09','jan'],['angkasa','2027-02-06','feb-angkasa']]){await latar(p,r);await pergi(p,t);await p.waitForTimeout(2600);await bersih(p);await p.mouse.move(2,2);await p.waitForTimeout(400);await p.screenshot({path:O+`tab-${n}.png`});}}
if(K==='telefon'){const p=await sedia(TEL);await latar(p,'korporat');await p.clock.setFixedTime(new Date('2026-12-28T09:41:20+08:00'));await pergi(p,'2026-12-28');await p.waitForTimeout(2600);await bersih(p);await p.screenshot({path:O+'tel-kal.png'});await pergi(p,'2027-02-08');await p.waitForTimeout(1500);await bersih(p);await p.screenshot({path:O+'tel-feb.png'});
 await p.locator('#kad-kini').screenshot({path:O+'kad-kini.png'});await p.locator('#kad-hari').screenshot({path:O+'kad-hari.png'});await p.locator('#kad-penting').screenshot({path:O+'kad-penting.png'});
 await p.evaluate(async()=>{const M=await import('/js/kalendar.js');M.semuaPenting();});await p.waitForTimeout(800);await p.screenshot({path:O+'tel-penting.png'});await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await p.evaluate(()=>{location.hash='#nota'});await p.waitForTimeout(1500);await bersih(p);await p.screenshot({path:O+'tel-nota.png'});
 await p.evaluate(()=>{location.hash='#nota/n-gunung'});await p.waitForTimeout(2200);await bersih(p);await p.screenshot({path:O+'tel-editor.png'});}
if(K==='borang'){const p=await sedia({...TEL,timezoneId:'America/Lima'});await latar(p,'minit');await pergi(p,'2027-01-09');await p.waitForTimeout(2200);await bersih(p);await p.tap('#kad-hari .badan');await p.waitForTimeout(1000);await p.screenshot({path:O+'tel-borang.png'});await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await p.evaluate(async()=>{const W=await import('/js/awan.js');const d=new Date(Date.now()-18e6),t=d.toISOString();await W.simpan('events','kini',{tajuk:'Mesyuarat ibu bapa',butiran:'Dewan sekolah, bawa buku rekod.',tarikh:t.slice(0,10),masa:t.slice(11,16),warna:'#3fb4e6',ulang:'tiada',ingat:0,siap:false,dicipta:Date.now()});});
 await p.waitForSelector('.dering',{timeout:40000}).catch(()=>console.log('tiada dering'));await p.waitForTimeout(900);await bersih(p);await p.screenshot({path:O+'tel-dering.png'});}
if(K==='laptop'){const p=await sedia(LAP);await latar(p,'gunung');await p.evaluate(()=>{location.hash='#nota/n-pejabat'});await p.waitForTimeout(3000);await bersih(p);await p.screenshot({path:O+'lap-editor.png'});await p.evaluate(()=>{location.hash='#nota'});await p.waitForTimeout(2000);await bersih(p);await p.screenshot({path:O+'lap-nota.png'});
 await p.evaluate(()=>{location.hash='#kalendar'});await p.clock.setFixedTime(new Date('2026-12-28T09:41:20+08:00'));await pergi(p,'2027-01-09');await p.waitForTimeout(2000);await bersih(p);await p.screenshot({path:O+'lap-kal.png'});}
if(K==='masuk'){const c=await ctx(b,TEL),p=await hal(c);await p.goto('http://127.0.0.1:5056/');await p.waitForSelector('#m-email');await p.waitForTimeout(2500);await p.screenshot({path:O+'tel-masuk.png'});}
await b.close();console.log('siap',K);
