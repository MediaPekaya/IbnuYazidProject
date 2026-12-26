import {mula,ctx,hal,G} from './asas.mjs';
const b=await mula(),c=await ctx(b,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),p=await hal(c);
const gagal=[];p.on('response',r=>{if(r.status()>=400)gagal.push(r.status()+' '+r.url())});
await p.goto('http://127.0.0.1:5056/');await p.waitForSelector('#m-email');await p.waitForTimeout(1500);
console.log('logo login',await p.$eval('img[src*=logo-192]',i=>i.naturalWidth));
for(const f of ['manifest.webmanifest','sw.js','masuk-app.html','index.html']){const t=await (await p.request.get('http://127.0.0.1:5056/'+f)).text();for(const m of new Set(t.match(/aset\/ikon\/[\w.-]+/g)||[])){const r=await p.request.get('http://127.0.0.1:5056/'+m);console.log(f,m,r.status())}}
await p.screenshot({path:G+'ss/tel-masuk2.png'});console.log('gagal',gagal);await b.close();
