import {mula,ctx,hal,daftar,beriPro,ok,G,U} from './asas.mjs';import fs from 'fs';
const r=process.argv[2],b=await mula(),c=await ctx(b,{bahasa:null}),p=await hal(c);await daftar(p,`d${r}${Date.now()}@uji.my`);await beriPro(p);
await p.goto(U+'#nota');await p.waitForTimeout(700);await p.click('.kepala .btn.utama');await p.waitForSelector(`[data-reka=${r}]`);await p.waitForTimeout(700);await p.click(`[data-reka=${r}]`);await p.waitForSelector('.teks');await p.waitForTimeout(1200);
await p.keyboard.type('Weekly Meeting Minutes');await p.keyboard.press('Enter');for(let i=0;i<13;i++){await p.keyboard.type(`Item ${i+1}. The team reviewed the schedule, the budget and the list of tasks for next month, then agreed on the person in charge of each one.`);await p.keyboard.press('Enter')}await p.waitForTimeout(1200);
const hal1=await p.textContent('.bil-hal');
/* tulisan tidak bertindih gambar di kaki halaman */
const tindih=await p.evaluate(()=>{const k=document.querySelector('.kertas').getBoundingClientRect(),z=k.width/640,L=[];for(const e of document.querySelectorAll('.teks>*')){const g=document.createRange();g.selectNodeContents(e);for(const q of g.getClientRects()){const y=((q.bottom-k.top)/z)%(905+(window.JARAK||0));L.push(Math.round((q.bottom-k.top)/z))}}return L});
const z=await p.evaluate(()=>{const k=document.querySelector('.kertas');k.scrollIntoView();return k.getBoundingClientRect().height});
const [d]=await Promise.all([p.waitForEvent('download',{timeout:40000}),p.click('.kepala-editor .utama')]);await d.saveAs(G+`p3-${r}.pdf`);console.log(r,hal1,JSON.stringify(tindih));
await p.screenshot({path:G+`p3-${r}-skrin.png`});console.log(p.ralat.filter(x=>!/readback/.test(x)).slice(0,5));await b.close();
