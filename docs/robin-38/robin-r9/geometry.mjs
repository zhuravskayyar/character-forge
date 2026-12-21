/* Robin Hood R9 purposeful walk: independent local voxel groups, existing skeletal motion,
 * verified Underlords rules, original wind effects. No smooth R5 body mesh. */
import {sampleMotion as deployedMotion,assembly as deployedAssembly,frame as deployedFrame,breakdown as deployedBreakdown} from '../robin-r8/geometry.mjs?forgeRev=3c40975625b21456dd6a';
import {sampleMotion as legacyRig} from '../robin-r5/motion.mjs?forgeRev=10cef19778a6c678064c';
import {walkMotion} from './walk.mjs?forgeRev=373370ca8dc7dff70168';
import {applyWalkCarry} from '../robin-r7/walk-carry.mjs?forgeRev=64b7ff12e1ca0383716a';
import {createWindVFX} from '../robin-r5/wind-vfx.mjs?forgeRev=fdf5340def3b15835b12&v=r7-shot';
import {bodyParts} from '../robin-r7/body.mjs?forgeRev=7b78c295d85148c1a10d';
import {headParts} from '../robin-r8/head.mjs?forgeRev=15e12c6d9c96127126da';
import {limbParts} from '../robin-r8/limbs.mjs?forgeRev=eec3485b8b41e207911f';
import {equipmentParts,voxelArrow} from '../robin-r7/equipment.mjs?forgeRev=ce30d5e8799c8629f612';
import {partInfo} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
export {stats,damage,windrun} from '../robin-r5/rules.mjs?forgeRev=138adc14272af0064def';
export {targetFrame} from '../robin-r4/geometry.mjs?forgeRev=9cda23a2b57a7d3ab56a';
export const artRevision='R9-purposeful-walk';
const effects=createWindVFX({boltMesh:voxelArrow});
const identity=[[1,0,0],[0,1,0],[0,0,1]],zero=[0,0,0];
let output=new Float32Array(400000),n=0;
function reserve(k){if(n+k<=output.length)return;let a=new Float32Array(Math.max(n+k,output.length*2));a.set(output);output=a}
function append({part,origin=zero,basis=identity}){
 if(!part?.length)return;
 const [x,y,z]=basis,[a,b,c]=origin,I=x===identity[0]&&y===identity[1]&&z===identity[2];
 reserve(part.length);
 if(I&&a===0&&b===0&&c===0){output.set(part,n);n+=part.length;return}
 const [x0,x1,x2]=x,[y0,y1,y2]=y,[z0,z1,z2]=z;
 // Vertex normals transformed from faceted local +/- axes, never averaged.
 const L=(x,y,z)=>Math.hypot(x,y,z)||1,
       dx=1/L(x0,x1,x2),dy=1/L(y0,y1,y2),dz=1/L(z0,z1,z2);
 for(let i=0,length=part.length;i<length;i+=10){
  const u=part[i],v=part[i+1],w=part[i+2],nx=part[i+3]*dx,ny=part[i+4]*dy,nz=part[i+5]*dz;
  output[n++]=a+u*x0+v*y0+w*z0;output[n++]=b+u*x1+v*y1+w*z1;output[n++]=c+u*x2+v*y2+w*z2;
  output[n++]=nx*x0+ny*y0+nz*z0;output[n++]=nx*x1+ny*y1+nz*z1;output[n++]=nx*x2+ny*y2+nz*z2;
  output[n++]=part[i+6];output[n++]=part[i+7];output[n++]=part[i+8];output[n++]=part[i+9];
 }
}
export function assembly(rank,pose,t){
 if(pose!=='walk')return deployedAssembly(rank,pose,t);
 const motion=sampleMotion(rank,pose,t);
 return {motion,groups:{body:bodyParts(rank,motion),head:headParts(rank,motion),limbs:limbParts(rank,motion),gear:equipmentParts(rank,motion)}};
}
export function frame(rank,pose,t,options={}){
 if(pose!=='walk')return deployedFrame(rank,pose,t,options);
 if(!Number.isInteger(rank)||rank<1||rank>3||!Number.isFinite(t))throw Error('R9 walk rank/time');
 const {motion,groups}=assembly(rank,pose,t);n=0;
 for(const list of Object.values(groups))for(const item of list)append(item);
 const fx=effects(rank,pose,t,motion,options);reserve(fx.length);output.set(fx,n);n+=fx.length;
 return output.subarray(0,n);
}
export function breakdown(rank,pose,t){
 if(pose!=='walk')return deployedBreakdown(rank,pose,t);
 const {groups}=assembly(rank,pose,t);
 return Object.fromEntries(Object.entries(groups).map(([k,parts])=>[k,parts.map(({part,label,voxelInfo})=>({label,triangles:(part?.length||0)/30,...(partInfo(part)??voxelInfo)}))]));
}

export function sampleMotion(rank,pose,t){
 if(pose!=='walk')return deployedMotion(rank,pose,t);
 const q=walkMotion(rank,t,legacyRig(rank,'idle',0));return applyWalkCarry(q,rank,pose,t);
}
