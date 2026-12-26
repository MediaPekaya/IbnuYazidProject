import {bake} from './bake.mjs';import fs from 'fs';import * as T from 'three';
const D={};
function qmul(yaw,A){for(let i=0;i<A.length;i+=4){const q=new T.Quaternion(A[i],A[i+1],A[i+2],A[i+3]).premultiply(yaw);A[i]=q.x;A[i+1]=q.y;A[i+2]=q.z;A[i+3]=q.w}}
function sl(a,i,b,j,t){let d=0;for(let k=0;k<4;k++)d+=a[i+k]*b[j+k];const s=d<0?-1:1,o=[];let n=0;for(let k=0;k<4;k++){o[k]=a[i+k]*(1-t)+s*b[j+k]*t;n+=o[k]*o[k]}n=Math.sqrt(n);for(let k=0;k<4;k++)a[i+k]=o[k]/n}
function loop(name,f,a,b,L=18,walk=false){const c=bake(f,a-L*4,b),n=c.n-L;const o={n,fps:30,loop:1,q:{},p:c.p.slice(L*3)};let v=0;
 if(walk){v=(c.p[(c.n-1)*3+2]-c.p[L*3+2])/(n-1);for(let i=0;i<c.n;i++){c.p[i*3+2]-=v*i;}const dx=(c.p[(c.n-1)*3]-c.p[L*3])/(n-1);for(let i=0;i<c.n;i++)c.p[i*3]-=dx*i;o.p=c.p.slice(L*3);o.v=v*30}
 for(const k in c.q)o.q[k]=c.q[k].slice(L*4);
 for(let i=0;i<L;i++){const t=(i+1)/L,j=n-L+i,e=t*t*(3-2*t);for(const k in o.q)sl(o.q[k],j*4,c.q[k],i*4,e);for(let d=0;d<3;d++)o.p[j*3+d]=o.p[j*3+d]*(1-e)+c.p[i*3+d]*e}
 {let sx=0,sz=0;if(walk){const c0=bake(f,a,b,{fps:30});sx=c0.p[(c0.n-1)*3];sz=c0.p[(c0.n-1)*3+2]}else for(let i=0;i<n;i++){const y=yawAt(o.q.hips,i);sx+=Math.sin(y);sz+=Math.cos(y)}const y=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(sx,sz));qmul(y,o.q.hips);for(let j=0;j<n;j++){const v=new T.Vector3(o.p[j*3],0,o.p[j*3+2]).applyQuaternion(y);o.p[j*3]=v.x;o.p[j*3+2]=v.z}if(walk)o.v=Math.hypot(sx,sz)/(n/30)}
 let mx=0,mz=0;for(let i=0;i<n;i++){mx+=o.p[i*3]/n;mz+=o.p[i*3+2]/n}for(let i=0;i<n;i++){o.p[i*3]-=mx;o.p[i*3+2]-=mz}D[name]=o}
function yawAt(A,i){const d=new T.Vector3(0,0,1).applyQuaternion(new T.Quaternion(A[i*4],A[i*4+1],A[i*4+2],A[i*4+3]));return Math.atan2(d.x,d.z)}
function once(name,f,a,b,anchor){const c=bake(f,a,b);const i=anchor=='end'?c.n-1:0;const y=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-yawAt(c.q.hips,i));const ox=c.p[i*3],oz=c.p[i*3+2];for(let j=0;j<c.n;j++){const v=new T.Vector3(c.p[j*3]-ox,0,c.p[j*3+2]-oz).applyQuaternion(y);c.p[j*3]=v.x;c.p[j*3+2]=v.z}qmul(y,c.q.hips);D[name]={n:c.n,fps:30,q:c.q,p:c.p}}
loop('jalan','07_01',63,195,8,true);
loop('dengar','18_08',160,1560);loop('tunggu','40_10',4300,5500);
loop('cakap1','19_08',160,1000);loop('cakap2','19_08',1000,1980);
once('regang','14_06',2350,3300);once('gelak','14_18',120,620);
once('duduk','14_31',120,420,'end');loop('dudukdiam','14_31',470,840);once('bangun','14_31',800,985,'start');
loop('silang','14_30',2150,2290);
const J={};for(const k in D){const c=D[k];const Q={};for(const b in c.q)Q[b]=Buffer.from(new Int16Array(c.q[b].map(x=>Math.round(x*32767))).buffer).toString('base64');J[k]={n:c.n,loop:c.loop||0,v:c.v||0,q:Q,p:Buffer.from(new Int16Array(c.p.map(x=>Math.round(Math.max(-4,Math.min(4,x))*8000))).buffer).toString('base64')};
 console.log(k,c.n,(c.n/30).toFixed(1)+'s','v',(c.v||0).toFixed(2),'hipY',c.p[1].toFixed(2),c.p[(c.n-1)*3+1].toFixed(2),'start',c.p[0].toFixed(2),c.p[2].toFixed(2),'yaw0',yawAt(c.q.hips,0).toFixed(2),'yawEnd',yawAt(c.q.hips,c.n-1).toFixed(2),'end',c.p[(c.n-1)*3].toFixed(2),c.p[(c.n-1)*3+2].toFixed(2))}
fs.writeFileSync('gerak.json',JSON.stringify(J));fs.writeFileSync('cand2.json',JSON.stringify(D));
