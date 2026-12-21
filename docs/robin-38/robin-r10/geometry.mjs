/* Robin Hood R10 longbow and retrievable arrow: independent local voxel groups, existing skeletal motion,
 * verified Underlords rules, original wind effects. No smooth R5 body mesh. */
import {sampleMotion as deployedMotion} from '../robin-r9/geometry.mjs?forgeRev=aa74970baeff6dd9d45a';
import {sampleRetrieval,RELOAD} from './retrieve.mjs?forgeRev=4f7bb985223c22c1c04b';
import {arrowParts,arrowTransferState,vfxArrowMotion} from './arrow-transfer.mjs?forgeRev=a0767e0d2634b6588b25';
import {quiverSockets,bowSockets} from './rig-sockets.mjs?forgeRev=c73fe541106880be6568';
import {createWindVFX} from './wind-vfx.mjs?forgeRev=fbe066bb31d35569435a';
import {bodyParts,bodyBases} from '../robin-r7/body.mjs?forgeRev=7b78c295d85148c1a10d';
import {headParts} from '../robin-r8/head.mjs?forgeRev=15e12c6d9c96127126da';
import {limbParts} from './limbs.mjs?forgeRev=6208ee09432108cc9cec';
import {equipmentParts,voxelArrow} from './equipment.mjs?forgeRev=16b4c4de7f84d5b3d6eb';
import {partInfo} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
export {stats,damage,windrun} from '../robin-r5/rules.mjs?forgeRev=138adc14272af0064def';
export {targetFrame} from '../robin-r4/geometry.mjs?forgeRev=9cda23a2b57a7d3ab56a';
export const artRevision='R10-longbow-quiver-retrieval';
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
 const motion=sampleMotion(rank,pose,t),anchors=bodyBases(motion);
 return {motion,groups:{body:bodyParts(rank,motion),head:headParts(rank,motion),limbs:limbParts(rank,motion),
    gear:equipmentParts(rank,motion,anchors),arrows:arrowParts(rank,motion,anchors)}};
}
export function frame(rank,pose,t,options={}){
 if(!Number.isInteger(rank)||rank<1||rank>3||!Number.isFinite(t))throw Error('R10 pose rank/time');
 const {motion,groups}=assembly(rank,pose,t);n=0;
 for(const list of Object.values(groups))for(const item of list)append(item);
 const start=RELOAD.power.nock,chargeVisualTime=pose==='cast'?Math.max(0,((t-start)/(RELOAD.power.release-start))*RELOAD.power.release):undefined;
 const fx=effects(rank,pose,t,vfxArrowMotion(motion),{...options,chargeVisualTime});reserve(fx.length);output.set(fx,n);n+=fx.length;
 return output.subarray(0,n);
}
export function breakdown(rank,pose,t){
 const {groups}=assembly(rank,pose,t);
 return Object.fromEntries(Object.entries(groups).map(([k,parts])=>[k,parts.map(({part,label,voxelInfo})=>({label,triangles:(part?.length||0)/30,...(partInfo(part)??voxelInfo)}))]));
}

const shooting=new Set(['attack','attack2','attack3','cast']);
export function sampleMotion(rank,pose,t){
 const q=shooting.has(pose)?sampleRetrieval(rank,pose,t,deployedMotion,quiverSockets):deployedMotion(rank,pose,t);
 return {...q,bow:bowSockets(rank,q)??q.bow};
}
export function equipmentTrace(rank,pose,t){
 const q=sampleMotion(rank,pose,t),anchors=bodyBases(q),arrow=arrowTransferState(rank,q,anchors);
 return {bow:q.bow,quiver:quiverSockets(rank,q,anchors),shot:q.shot,retrieval:q.retrieval,arrow};
}
