import {mula,ctx,hal,ok,U} from './asas.mjs';
const b=await mula(),siap=async(mod)=>{const c=await ctx(b,{viewport:{width:400,height:800}});await c.addInitScript(m=>{window.KNApp={bukaLuar:u=>{window.luar=u},jadual(){},sedia(){},statusNotif:()=>true,izinNotif(){},google:()=>setTimeout(()=>{if(m==='ok')window.knGoogle(JSON.stringify({sub:'g'+Date.now(),email:'tel'+Date.now()+'@gmail.com',email_verified:true,name:'Ali'}),'');else window.knGoogle(null,m)},200)}},mod);const p=await hal(c);await p.goto(U);await p.waitForSelector('.google');await p.click('.google');await p.waitForTimeout(1800);return p};
let p=await siap('ok');ok('pilih akaun telefon → terus popup buat kata laluan',!!await p.$('.popup-kata'));await p.fill('#p-kata','abcd1234');await p.fill('#p-sah','abcd1234');await p.click('.popup-kata [type=submit]');await p.waitForSelector('.kal');ok('masuk kalendar',1);
p=await siap('batal');ok('batal → kekal, tiada ralat',(await p.textContent('.kad-masuk .ralat'))===''&&!await p.evaluate(()=>window.luar)&&!await p.$('.google.sibuk'));
p=await siap('gagal');ok('tiada Google → pelayar',/masuk-app/.test(await p.evaluate(()=>window.luar||'')));
await b.close();
