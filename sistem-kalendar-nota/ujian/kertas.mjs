/* muka surat nota contoh (elemen .kertas) dan editor pada komputer riba */
import {mula,ctx,hal,daftar,G} from './asas.mjs'; import fs from 'fs';
const O=G+'ss/',src=fs.readFileSync('./promo.mjs','utf8'),NOTA=eval('('+src.match(/const NOTA=(\{[\s\S]*?\});/)[1]+')');
const b=await mula(),c=await ctx(b,{locale:'ms-MY',viewport:{width:1120,height:700},deviceScaleFactor:2}),p=await hal(c);await daftar(p,`kertas${Date.now()}@contoh.my`);
await p.evaluate(async(NOTA)=>{const W=await import('/js/awan.js');for(const r in NOTA)await W.simpan('notes','n-'+r,{html:NOTA[r],reka:r,dicipta:Date.now(),dikemas:Date.now()},false);await W.simpanProfil({latar:'gunung'});},NOTA);await p.waitForTimeout(600);
await p.evaluate(()=>{location.hash='#nota/n-pejabat'});await p.waitForTimeout(3000);await p.evaluate(()=>document.querySelectorAll('.toast,.toasts>*').forEach(e=>e.remove()));await p.screenshot({path:O+'lap-editor2.png'});
await p.setViewportSize({width:1120,height:1750});for(const r in NOTA){await p.evaluate(r=>{location.hash='#nota/n-'+r},r);await p.waitForTimeout(2600);await p.evaluate(()=>document.querySelectorAll('.toast,.toasts>*').forEach(e=>e.remove()));await p.locator('.kertas').first().screenshot({path:O+`k-${r}.png`});}
console.log('siap');await b.close();
