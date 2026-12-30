/* Semua templat terkini: kedudukan tulisan ikut ruang, tidak menindih hiasan, dan sama dalam mod Pen.
   node templat.mjs <telefon|tablet|pc> <bahagian 0-2> */
import {mula,ctx,hal,daftar,beriPro,ok,G,U} from './asas.mjs';
const S={telefon:{viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2},tablet:{viewport:{width:1228,height:800},isMobile:true,hasTouch:true},pc:{viewport:{width:1366,height:1000}}};
const nama=process.argv[2]||'pc',bah=+(process.argv[3]||0),b=await mula(),c=await ctx(b,S[nama]),p=await hal(c);await daftar(p,`t${nama}${bah}${Date.now()}@uji.my`);await beriPro(p);await p.click('[data-t=nota]');
const reka=(await p.evaluate(async()=>{const R=await import('/js/reka-senarai.js');return R.REKA_NOTA.map(r=>[r.id,R.ruang(r.id)])})).filter((_,i)=>i%3===bah);let salah=0;
for(const [r,m] of reka){
 await p.waitForSelector('.kepala .btn.utama');await p.waitForTimeout(350);await p.click('.kepala .btn.utama');await p.waitForSelector(`[data-reka=${r}]`);await p.waitForTimeout(450);await p.click(`[data-reka=${r}]`);await p.waitForSelector('.teks');await p.waitForTimeout(700);
 const garis=()=>p.evaluate(()=>{const k=document.querySelector('.kertas').getBoundingClientRect(),z=k.width/640,o=[];for(const e of document.querySelectorAll('.teks>*')){const g=document.createRange();g.selectNodeContents(e);let R=[...g.getClientRects()];if(!R.length){const br=e.querySelector('br');R=[(br||e).getBoundingClientRect()]}for(const x of R)o.push([x.left-k.left,x.top-k.top,x.right-k.left,x.bottom-k.top].map(v=>Math.round(v/z)))}return o});
 const kosong=await garis();
 await p.click('.teks h1');await p.keyboard.type('Mesyuarat Penuh Guru');await p.keyboard.press('Enter');await p.keyboard.insertText('Ayat isi yang agak panjang supaya ia bersambung ke baris yang kedua dalam kertas, mengikut jidar templat ini sepenuhnya.');for(let i=0;i<9;i++){await p.keyboard.press('Enter');await p.keyboard.insertText(`Perkara ${i+1}: semak jadual, sahkan tempat dan maklumkan kepada semua ahli jawatankuasa sebelum hari Khamis minggu hadapan supaya kerja lancar.`)}await p.waitForTimeout(350);
 const L=await garis();
 /* hiasan di bawah tulisan: bandingkan warna gambar templat di bawah setiap baris dengan warna kertas */
 const tindih=await p.evaluate(async([r,L])=>{const i=new Image();i.src=`/aset/kertas/${r}.webp`;await i.decode();const k=new OffscreenCanvas(640,905),x=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,640,905);const q=(X,Y,w,h)=>x.getImageData(X,Y,Math.max(1,w),Math.max(1,h)).data,kt=q(320,450,1,1);let t=0,mk=0;for(const [l,a,rr,bb] of L){const y=a%931;if(y>905||rr-l<4)continue;const d=q(l,y,rr-l,Math.min(bb-a,905-y));let n=0;for(let j=0;j<d.length;j+=4){const e=Math.abs(d[j]-kt[0])+Math.abs(d[j+1]-kt[1])+Math.abs(d[j+2]-kt[2]);if(e>110)n++}const f=n/(d.length/4);mk=Math.max(mk,f);if(f>.02)t++}return [t,+mk.toFixed(3)]},[r,L]);
 const luar=L.filter(([l,t,rr,bb])=>l<m.kr-2||rr>640-m.kn+3||t%931<m.a-10||bb%931>905-m.b+8);
 if(luar.length||tindih[0]||Math.abs(kosong[0][0]-m.kr)>2){salah++;console.log('GAGAL',nama,r,JSON.stringify(m),'kosong',JSON.stringify(kosong[0]),'luar',JSON.stringify(luar.slice(0,3)),luar.length,'tindih',tindih)}
 await p.evaluate(()=>{document.activeElement?.blur();getSelection().removeAllRanges()});const k=await p.$('.kertas');if(nama==='pc'){await p.evaluate(()=>{document.documentElement.scrollTop=0});await p.screenshot({path:G+`tp-${r}.png`,clip:await k.boundingBox().then(q=>({x:q.x,y:Math.max(0,q.y),width:q.width,height:Math.min(q.width*905/640,1000-Math.max(0,q.y))}))})}
 /* mod Pen memakai kertas yang sama */
 const latar=()=>p.evaluate(()=>getComputedStyle(document.querySelector('.helaian i')).backgroundImage),tp=await latar();await p.click('.tab-mod button:nth-of-type(2), .kepala-editor .tab2 button:nth-of-type(2)');await p.waitForTimeout(450);const pn=await latar();if(tp!==pn||!tp.includes(r+'.')){salah++;console.log('GAGAL pen',r,tp.slice(-60),pn.slice(-60))}await p.click('.tab-mod button:nth-of-type(1), .kepala-editor .tab2 button:nth-of-type(1)');await p.waitForTimeout(250);
 await p.click('[title^="Kembali"]');
}
ok(`${nama} ${bah}: ${reka.length} templat, tulisan dalam ruang dan tidak menindih hiasan, Pen sama`,!salah,salah);console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,5));await b.close();
