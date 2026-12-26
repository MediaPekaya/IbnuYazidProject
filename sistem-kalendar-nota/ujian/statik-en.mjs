/* Kalendar mesti muat satu skrin (tanpa scroll) pada tablet/laptop/PC; telefon kekal boleh scroll. guna: node statik.mjs [ukur] */
import {mula,ctx,hal,daftar,ok,G} from './asas.mjs';
const SAIZ=[['tab-lanskap',1280,800,1],['tab-huawei',1280,752,1],['ipad-lanskap',1024,768,1],['ipad-potret',768,1024,1],['tab-potret',800,1280,1],['tab-kecil',962,601,1],['tab-7',600,960,1],['laptop-kecil',1366,625,0],['laptop',1440,789,0],['pc',1920,969,0],['pc-2k',2560,1300,0],['rendah',1024,505,1],['ipad-safari',768,900,1],['potret-min',600,862,1]];
const pilih=process.argv[2]?.split(',');
const b=await mula();
const nota=(n)=>`(async()=>{const W=await import('/js/awan.js');for(let i=0;i<${n};i++)await W.simpan('events','n'+i,{tajuk:'Mesyuarat penting nombor '+(i+1),tarikh:new Date(Date.now()+288e5).toISOString().slice(0,10),masa:'10:'+(10+i),warna:'#3fb4e6',ulang:'tiada',ingat:0,butiran:'Bawa dokumen dan laporan bulanan',siap:false});})()`;
const c=await ctx(b,{bahasa:process.env.BH==='en'?null:'ms',viewport:{width:1280,height:800}}),p=await hal(c);await daftar(p,`s${Date.now()}@uji.my`);
const ukur=()=>p.evaluate(()=>{const de=document.documentElement,R=(e)=>e.getBoundingClientRect(),tab=R(document.querySelector('.bar-tab')).top,V=[...document.querySelectorAll('.kal-utama,.kal-sisi>*')].filter(e=>e.offsetParent!==null).map(e=>[e.className.split(' ').at(-1)||e.id,Math.round(R(e).bottom)]);
 const potong=[...document.querySelectorAll('.sel:not(.luar)')].filter(s=>[...s.querySelectorAll('.no,.cip')].some(e=>{const r=R(e),q=R(s);return e.offsetParent&&r.height&&(r.bottom>q.bottom+1||r.right>q.right+1)})).map(s=>s.dataset.t);
 const tanpaNama=[...document.querySelectorAll('.sel:not(.luar)')].filter(s=>{const N=[...s.querySelectorAll('.cip-cuti,.cip-penting')];return N.length&&!N.some(e=>e.offsetParent)}).map(s=>s.dataset.t);const NK=[...document.querySelectorAll('#kad-hari .senarai-nota:not(.nanti)>li')];
 return {tanpaNama,nota:NK.filter(e=>e.offsetParent).length,kini:Math.round(R(document.querySelector('.kad-kini')).height),scroll:de.scrollHeight-innerHeight,tab:Math.round(tab),lebih:V.filter(x=>x[1]>tab+1),sel:Math.round(R(document.querySelector('.sel')).height),selW:Math.round(R(document.querySelector('.sel')).width),potong,dalam:[...document.querySelectorAll('.kal-sisi>*,.kal-sisi .gulung')].filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>(e.id||e.className)+':'+(e.scrollHeight-e.clientHeight))}});
for(const fasa of ['kosong','8nota']){ if(fasa==='8nota'){await p.evaluate(nota(8));await p.waitForTimeout(900);}
 for(const [n,w,h] of SAIZ){ if(pilih&&!pilih.includes(n))continue; await p.setViewportSize({width:w,height:h});await p.waitForTimeout(350);
  for(const [bl,t] of [['kini',null],['6baris','2027-05-03'],['4baris','2027-02-08']]){ await p.evaluate(async(t)=>{const K=await import('/js/kalendar.js'),L=await import('/js/lokasi.js');K.pergi(t||L.hariIni());},t);await p.waitForTimeout(620);const u=await ukur();
   await p.mouse.move(w/3,h/2);await p.mouse.wheel(0,600);await p.waitForTimeout(120);const y=await p.evaluate(()=>{const y=scrollY;scrollTo(0,0);return y});
   ok(`${fasa} ${n} ${w}x${h} ${bl} (petak ${u.selW}x${u.sel}, nota ${u.nota}, jam ${u.kini})`,u.scroll<=0&&y===0&&!u.lebih.length&&!u.potong.length&&!u.tanpaNama.filter(t=>h>=560||t!=='2026-12-25').length&&(fasa==='kosong'||bl!=='kini'||u.nota>0||h<560)&&u.sel>=44,u);
   if(bl!=='4baris')await p.screenshot({path:G+`st-en-${fasa}-${n}-${bl}.png`}); } } }
console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,5));await b.close();
