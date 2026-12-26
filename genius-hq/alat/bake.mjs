import * as T from 'three'; import fs from 'fs'; import {load,MAP,PAR} from './bvh.mjs';
const ID={leftUpperArm:[1,0,0,'leftLowerArm'],leftLowerArm:[1,0,0,'leftHand'],rightUpperArm:[-1,0,0,'rightLowerArm'],rightLowerArm:[-1,0,0,'rightHand'],leftUpperLeg:[0,-1,0,'leftLowerLeg'],leftLowerLeg:[0,-1,0,'leftFoot'],rightUpperLeg:[0,-1,0,'rightLowerLeg'],rightLowerLeg:[0,-1,0,'rightFoot']};
const cache={};
export function bake(f,a,b,{fps=30,face=true}={}){ // frames a..b (120fps source)
  const m=cache[f]??=load(f);b=Math.min(b,m.n-1);m.set(0);const inv={},rest={},K=Object.keys(MAP);
  for(const k of K){inv[k]=m.wq(k).invert();if(ID[k]){const d=m.wp(ID[k][3]).sub(m.wp(k)).normalize();inv[k].multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(...ID[k].slice(0,3)),d))}}
  const h0=m.wp('hips').y-Math.min(m.wp('leftFoot').y,m.wp('rightFoot').y);const foot0=Math.min(m.wp('leftFoot').y,m.wp('rightFoot').y);
  const step=1/fps/m.dt,n=Math.floor((b-a)/step)+1;const q={},p=[];K.forEach(k=>q[k]=[]);let yaw=null,o=null;const w={},Y=new T.Vector3(0,1,0);
  for(let i=0;i<n;i++){m.set(Math.round(a+i*step));for(const k of K)w[k]=m.wq(k).multiply(inv[k]);
    if(!yaw){const d=new T.Vector3(0,0,1).applyQuaternion(w.hips);yaw=new T.Quaternion().setFromAxisAngle(Y,-Math.atan2(d.x,d.z));o=m.wp('hips')}
    const P=m.wp('hips');const v=new T.Vector3(P.x-o.x,0,P.z-o.z).applyQuaternion(yaw);p.push(v.x/h0,(P.y-foot0)/h0,v.z/h0);
    if(face)for(const k of K)w[k].premultiply(yaw);
    for(const k of K){const l=PAR[k]?w[PAR[k]].clone().invert().multiply(w[k]):w[k].clone();const A=q[k];if(i){const j=A.length-4;if(A[j]*l.x+A[j+1]*l.y+A[j+2]*l.z+A[j+3]*l.w<0){l.x*=-1;l.y*=-1;l.z*=-1;l.w*=-1}}A.push(l.x,l.y,l.z,l.w)}}
  return {n,fps,q,p}}
