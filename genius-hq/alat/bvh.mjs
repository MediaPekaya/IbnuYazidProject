import * as T from 'three'; import {BVHLoader} from 'three/examples/jsm/loaders/BVHLoader.js'; import fs from 'fs';
export const MAP={hips:'Hips',spine:'LowerBack',chest:'Spine',upperChest:'Spine1',neck:'Neck',head:'Head',leftShoulder:'LeftShoulder',leftUpperArm:'LeftArm',leftLowerArm:'LeftForeArm',leftHand:'LeftHand',rightShoulder:'RightShoulder',rightUpperArm:'RightArm',rightLowerArm:'RightForeArm',rightHand:'RightHand',leftUpperLeg:'LeftUpLeg',leftLowerLeg:'LeftLeg',leftFoot:'LeftFoot',rightUpperLeg:'RightUpLeg',rightLowerLeg:'RightLeg',rightFoot:'RightFoot'};
export const PAR={spine:'hips',chest:'spine',upperChest:'chest',neck:'upperChest',head:'neck',leftShoulder:'upperChest',leftUpperArm:'leftShoulder',leftLowerArm:'leftUpperArm',leftHand:'leftLowerArm',rightShoulder:'upperChest',rightUpperArm:'rightShoulder',rightLowerArm:'rightUpperArm',rightHand:'rightLowerArm',leftUpperLeg:'hips',leftLowerLeg:'leftUpperLeg',leftFoot:'leftLowerLeg',rightUpperLeg:'hips',rightLowerLeg:'rightUpperLeg',rightFoot:'rightLowerLeg'};
export function load(f){
  const r=new BVHLoader().parse(fs.readFileSync('bvh/'+f+'.bvh','utf8')),root=r.skeleton.bones[0],by={};r.skeleton.bones.forEach(b=>by[b.name]??=b);
  const tr=r.clip.tracks,n=tr[0].times.length,dt=tr[0].times[1]-tr[0].times[0];
  const set=i=>{for(const t of tr){const m=t.name.match(/([^.\[\]]+)\]?\.(\w+)$/),b=by[m[1]];if(!b)continue;t.name.includes('quaternion')?b.quaternion.fromArray(t.values,i*4):(b===root&&b.position.fromArray(t.values,i*3))}root.updateMatrixWorld(true)};
  const wq=k=>by[MAP[k]].getWorldQuaternion(new T.Quaternion()),wp=k=>by[MAP[k]].getWorldPosition(new T.Vector3());
  return {n,dt,by,set,wq,wp,r};
}
