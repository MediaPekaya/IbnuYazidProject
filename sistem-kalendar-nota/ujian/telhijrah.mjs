/* skrin telefon: Februari & Januari 2027 (Melayu + Inggeris) untuk semakan mata */
import {mula,ctx,hal,daftar,G} from './asas.mjs';
const b=await mula();
await Promise.all(['ms','en'].map(async bh=>{const c=await ctx(b,{viewport:{width:393,height:851},deviceScaleFactor:2,hasTouch:true,isMobile:true,...(bh==='en'?{bahasa:'en'}:{})}),p=await hal(c);await daftar(p,`th${bh}${Date.now()}@uji.my`);
for(let i=0;i<2;i++){await p.click('[aria-label="'+(bh==='en'?'Next month':'Bulan seterusnya')+'"]');await p.waitForTimeout(900);}
await p.waitForTimeout(800);await p.screenshot({path:G+`th-${bh}.png`,fullPage:false});
console.log(bh,await p.$$eval('.no small.awal',e=>e.map(x=>[x.textContent,x.scrollWidth>x.clientWidth+1])),await p.$eval('.petunjuk',e=>e.innerText.replace(/\n/g,' | ')));await c.close()}));await b.close();
