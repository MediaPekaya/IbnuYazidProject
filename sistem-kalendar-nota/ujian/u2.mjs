import {mula,ctx,hal,daftar,beriPro,ok,G,U,masa} from './asas.mjs';import fs from 'fs';
const b=await mula(),c=await ctx(b),p=await hal(c);await daftar(p,`n${Date.now()}@uji.my`);await beriPro(p);
// nota kalendar
await p.click('.kad-hari header .btn');await p.waitForTimeout(600);await p.fill('#ev-tajuk','Mesyuarat guru');await masa(p,'09:30');await p.fill('#ev-butiran','Bilik gerakan');await p.screenshot({path:G+'borang.png'});await p.click('.borang button[type=submit]');await p.waitForTimeout(900);
ok('nota muncul',(await p.textContent('#kad-hari')).includes('Mesyuarat guru'));ok('cip grid',await p.$eval('.sel.pilih',e=>e.textContent.includes('Mesyuarat')));
// nota
await p.click('[data-t=nota]');await p.waitForTimeout(700);await p.click('.kepala .btn.utama');await p.waitForTimeout(1700);await p.screenshot({path:G+'reka.png'});
await p.click('[data-reka=p-botani]');await p.waitForSelector('.teks');await p.waitForTimeout(1200);
await p.keyboard.type('Resipi 2026 Mak');await p.keyboard.press('Enter');await p.keyboard.type('Bahan-bahan utama ada 12 jenis dan semuanya mudah didapati di pasar berdekatan, jadi tidak perlu risau untuk mencarinya. Sediakan lebih awal supaya kerja lancar.');
await p.click('[data-k=justifyFull]');await p.keyboard.press('Enter');await p.selectOption('.gaya-teks','sub');await p.keyboard.type('Langkah 1');await p.keyboard.press('Enter');await p.click('[data-k=insertUnorderedList]');for(const t of ['Tepung 500 gram','Gula 2 cawan','Telur 3 biji']){await p.keyboard.type(t);await p.keyboard.press('Enter')}await p.keyboard.press('Enter');
await p.click('[data-k=insertOrderedList]');for(const t of ['Gaul semua','Bakar 180 darjah']){await p.keyboard.type(t);await p.keyboard.press('Enter')}await p.keyboard.press('Enter');
await p.click('[data-k=bold]');await p.keyboard.type('Teks tebal ');await p.click('[data-k=bold]');await p.click('[data-k=italic]');await p.keyboard.type('condong ');await p.click('[data-k=italic]');await p.click('[data-k=underline]');await p.keyboard.type('garis bawah');await p.click('[data-k=underline]');
await p.click('.fon-teks');await p.waitForTimeout(500);await p.click('.fon-pilih[data-f="Bangers"]');await p.waitForTimeout(400);await p.keyboard.type(' FON LAIN 789');await p.selectOption('.saiz-teks','28');await p.keyboard.type(' BESAR');
await p.waitForTimeout(500);ok('fon tersimpan',await p.$eval('.teks',e=>!!e.querySelector('[data-f=Bangers]')),await p.$eval('.teks',e=>e.innerHTML.slice(-500)));ok('saiz 28pt',await p.$eval('.teks',e=>[...e.querySelectorAll('span')].some(x=>Math.abs(parseFloat(x.style.fontSize)-30.1)<.3)),await p.$eval('.teks',e=>e.innerHTML.slice(-500)));
await p.keyboard.press('Enter');for(let i=0;i<14;i++){await p.keyboard.type(`Perenggan ${i+1}: cuaca pagi ini sangat nyaman dan burung berkicau di luar tingkap dapur rumah kami.`);await p.keyboard.press('Enter')}
const bh=parseInt(await p.textContent('.bil-hal'));ok('lebih satu halaman',bh>=2,await p.textContent('.bil-hal'));
// gambar
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('[title^="Tambah gambar"]')]);await fc.setFiles(U.length?'../public/aset/ikon/logo-512.png':'');await p.waitForSelector('.gbr.pilih img[src]');await p.waitForTimeout(400);
const g=await p.$('.gbr');const r=await g.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width/2+130,r.y+r.height/2+120,{steps:6});await p.mouse.up();
const br=await (await p.$('.pemegang-g.br')).boundingBox();await p.mouse.move(br.x+10,br.y+10);await p.mouse.down();await p.mouse.move(br.x-60,br.y-60,{steps:6});await p.mouse.up();await p.screenshot({path:G+'edit.png'});await p.click('.alat-g [title=Selesai]');
await p.waitForTimeout(1300);ok('tersimpan',(await p.textContent('.status')).includes('Tersimpan'),await p.textContent('.status'));
// undo
const s1=await p.$eval('.teks',e=>e.textContent.length);await p.click('.teks p');await p.keyboard.type('XYZ');await p.waitForTimeout(600);await p.click('[title="Buat asal"]');ok('undo',await p.$eval('.teks',(e,n)=>e.textContent.length===n,s1));
// tangkap kertas & PDF
await p.evaluate(()=>{const m=document.querySelector('.meja');m.scrollTop=0;});await p.setViewportSize({width:1366,height:2300});await p.waitForTimeout(700);await (await p.$('.kertas')).screenshot({path:G+'kertas.png'});
const [d]=await Promise.all([p.waitForEvent('download',{timeout:40000}),p.click('.kepala-editor .btn.utama')]);await d.saveAs(G+'nota.pdf');console.log(d.suggestedFilename(),fs.statSync(G+'nota.pdf').size);
await p.setViewportSize({width:1366,height:860});await p.evaluate(()=>{window.print=()=>{window.dicetak=document.querySelectorAll('#cetak img').length}});await p.click('.kepala-editor [aria-label=Cetak]');await p.waitForFunction(()=>window.dicetak,{timeout:30000});ok('cetakan sama bilangan halaman dengan skrin',await p.evaluate(()=>window.dicetak)===parseInt(await p.textContent('.bil-hal')));await p.emulateMedia({media:'print'});await p.pdf({path:G+'cetak.pdf',preferCSSPageSize:true,printBackground:true});await p.emulateMedia({media:'screen'});await p.evaluate(()=>dispatchEvent(new Event('afterprint')));
await p.click('[title^="Kembali"]');await p.waitForTimeout(900);await p.screenshot({path:G+'senarai.png'});
// muat semula → kekal
await p.reload();await p.waitForSelector('.kad');ok('kekal lepas refresh',(await p.textContent('.kad')).includes('Resipi 2026 Mak'));
await p.click('.alat [aria-label=Pilih]');await p.click('[aria-label="Pilih semua"]');await p.click('.alat .bahaya');await p.waitForTimeout(500);await p.click('.helai .bahaya');await p.waitForTimeout(700);ok('padam semua',!await p.$('.kad'));await p.click('.toast .pautan');await p.waitForTimeout(600);ok('buat asal padam',!!await p.$('.kad'));
console.log(p.ralat.slice(0,10));await b.close();
