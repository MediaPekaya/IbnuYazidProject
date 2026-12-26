import {mula,ctx,hal,daftar,ok,G,U} from './asas.mjs';
const b=await mula(),c=await ctx(b),p=await hal(c);
await p.goto(U);await p.waitForSelector('#m-email');await p.waitForTimeout(1500);await p.screenshot({path:G+'masuk.png'});
await p.fill('#m-kata','abc12345');ok('kata tersembunyi',await p.getAttribute('#m-kata','type')==='password');await p.click('#m-kata ~ .mata');ok('mata tunjuk',await p.getAttribute('#m-kata','type')==='text');await p.click('#m-kata ~ .mata');ok('mata sembunyi',await p.getAttribute('#m-kata','type')==='password');
await p.fill('#m-email','x@y.com');await p.fill('#m-sah','lain12345');await p.click('.borang button[type=submit]');ok('tak sama ditolak',(await p.textContent('.ralat')).includes('tidak sama'));
await daftar(p,`a${Date.now()}@uji.my`);await p.waitForTimeout(4000);ok('tiada popup kata utk manual',!await p.$('.popup-kata'));await p.screenshot({path:G+'kal.png'});
console.log(await p.textContent('#kad-kini'));console.log(p.ralat.slice(0,12));await b.close();
