import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import {fileURLToPath} from 'url';import fs from 'fs';
export const G=fileURLToPath(new URL('./keluar/',import.meta.url));fs.mkdirSync(G+'ss',{recursive:true});export const PROKSI=process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}}:{};
export const U='http://127.0.0.1:5056/';
export const mula=async(o={})=>{const b=await chromium.launch({...PROKSI,args:['--autoplay-policy=no-user-gesture-required']});return b;};
export const ctx=async(b,{bahasa='ms',...o}={})=>{const c=await b.newContext({viewport:{width:1366,height:860},locale:'ms-MY',timezoneId:'Asia/Kuala_Lumpur',ignoreHTTPSErrors:true,acceptDownloads:true,...o});await c.addInitScript((bh)=>{localStorage.emu='1';localStorage.kn_kk??='9999';localStorage.kn_tanya??='1';if('Notification' in self)Object.defineProperty(Notification,'permission',{get:()=>self.__izin||'granted'});if(bh&&!sessionStorage.tb){sessionStorage.tb=1;localStorage.kn_bahasa??=bh;sessionStorage.kn_pilih_bahasa=bh;}},bahasa);return c;};
export const hal=async(c)=>{const p=await c.newPage();p.setDefaultTimeout(12000);p.ralat=[];p.on('pageerror',e=>p.ralat.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(['error','warning'].includes(m.type()))p.ralat.push(m.type()+': '+m.text().slice(0,220))});return p;};
export const daftar=async(p,em,k='rahsia123')=>{await p.goto(U);await p.waitForSelector('#m-email');if(!await p.$('#m-sah'))await p.click('.tab2 button:first-child');await p.fill('#m-email',em);await p.fill('#m-kata',k);await p.fill('#m-sah',k);await p.click('.borang button[type=submit]');await p.waitForSelector('.kal',{timeout:15000});await p.waitForTimeout(900);};
export const ok=(n,v,x='')=>console.log((v?'LULUS ':'GAGAL ')+n+(v?'':' → '+JSON.stringify(x)));

export const masa=async(p,t)=>{const [j,m]=t.split(':').map(Number);await p.selectOption('.masa-pilih [aria-label=Jam]',String(j%12||12));await p.selectOption('.masa-pilih [aria-label=Minit]',String(m));await p.selectOption('.masa-pilih [aria-label^=Pagi]',j<12?'am':'pm');};
