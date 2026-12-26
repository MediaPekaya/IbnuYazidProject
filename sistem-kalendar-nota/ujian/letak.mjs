import {mula,ctx,hal,daftar,ok,G,U} from './asas.mjs';
const S={telefon:{viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2},tablet:{viewport:{width:1228,height:800},isMobile:true,hasTouch:true},pc:{viewport:{width:1366,height:860}}};
const nama=process.argv[2]||'pc',b=await mula(),c=await ctx(b,S[nama]),p=await hal(c);console.log(b.version());await daftar(p,`l${nama}${Date.now()}@uji.my`);
const reka=process.argv[3]?process.argv[3].split(','):await p.evaluate(async()=>(await import('/js/latar.js')).REKA.map(r=>r.id));let salah=0;
for(const r of reka){
 await p.click('[data-t=nota]');await p.waitForSelector('.kepala .btn.utama');await p.waitForTimeout(500);await p.click('.kepala .btn.utama');await p.waitForSelector(`[data-reka=${r}]`);await p.waitForTimeout(600);await p.click(`[data-reka=${r}]`);await p.waitForSelector('.teks');await p.waitForTimeout(900);
 const kosong=await p.evaluate(()=>{const k=document.querySelector('.kertas').getBoundingClientRect(),z=k.width/640,f=(e)=>{const g=document.createRange();g.selectNodeContents(e);const x=(e.querySelector('br')||e).getBoundingClientRect();return [Math.round((x.left-k.left)/z),Math.round((x.top-k.top)/z)]};return [...document.querySelectorAll('.teks>*')].map(f)});
 if(r===reka[0]||process.argv[3])await p.screenshot({path:G+`letak-${nama}-${r}-kosong.png`});
 await p.click('.teks h1');await p.keyboard.type('Mesyuarat penuh guru sekolah');await p.keyboard.press('Enter');await p.keyboard.type('Ayat isi pertama yang agak panjang supaya ia bersambung ke baris yang kedua dalam kertas.');for(let i=0;i<34;i++)await p.keyboard.press('Enter');await p.keyboard.type('Selepas baris kosong');await p.waitForTimeout(400);
 const L=await p.evaluate(()=>{const k=document.querySelector('.kertas').getBoundingClientRect(),z=k.width/640,o=[];for(const e of document.querySelectorAll('.teks>*')){const g=document.createRange();g.selectNodeContents(e);let R=[...g.getClientRects()];if(!R.length){const br=e.querySelector('br');R=[br.getBoundingClientRect()]}for(const x of R)o.push([Math.round((x.left-k.left)/z),Math.round((x.top-k.top)/z),Math.round((x.right-k.left)/z),Math.round((x.bottom-k.top)/z)])}return o});
 const j=L.filter(([l,t,rr,bt])=>l<57||l>70&&rr-l<2&&L.length||rr>584||t%931<55||bt%931>905-60);const kk=kosong.filter(([l,t])=>l!==58||t<60);
 if(j.length||kk.length){salah++;console.log('GAGAL',nama,r,'kosong',JSON.stringify(kosong),'baris',JSON.stringify(j.slice(0,4)),j.length)}
 if(r===reka[0]||process.argv[3])await p.screenshot({path:G+`letak-${nama}-${r}-isi.png`});
 await p.click('[title^="Kembali"]');await p.waitForTimeout(500);
}
ok(`${nama}: ${reka.length} templat, kedudukan betul`,!salah,salah);console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,5));await b.close();
