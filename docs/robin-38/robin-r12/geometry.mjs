/* R12 progressive Q charge only. Exact deployed R11 poses, meshes, shaft and rules.
 * New render streams overlay them; no changes to arms, arrow ownership, quiver,
 * 1.5s/Q or .4/.9s AA clocks, aim or gameplay. */
import {assembly,breakdown,sampleMotion,equipmentTrace,stats,damage,windrun,targetFrame} from '../robin-r10/geometry.mjs?forgeRev=b50e2684d777776050d5';
import {voxelArrow} from '../robin-r10/equipment.mjs?forgeRev=16b4c4de7f84d5b3d6eb';
import {vfxArrowMotion} from '../robin-r10/arrow-transfer.mjs?forgeRev=a0767e0d2634b6588b25';
import {RELOAD} from '../robin-r10/retrieve.mjs?forgeRev=4f7bb985223c22c1c04b';
import {createAutoVfx,autoFletchTag} from '../robin-r11/auto-vfx.mjs?forgeRev=9f34e0bce03e86ec4563';
import {createPowershotVfx} from './powershot-vfx.mjs?forgeRev=6b4f539d956b2285f596';
import {chargePhase} from './charge-phase.mjs?forgeRev=8860b2fe735594affc53';
export {assembly,breakdown,sampleMotion,equipmentTrace,stats,damage,windrun,targetFrame};
export const artRevision='R12-progressive-powershot-charge';
const autoFX=createAutoVfx(),powerFX=createPowershotVfx();
const isAuto=pose=>pose==='attack'||pose==='attack2'||pose==='attack3';
const EMPTY=new Float32Array(0);
const identity=[[1,0,0],[0,1,0],[0,0,1]],zero=[0,0,0];
let output=new Float32Array(400000),n=0;
function reserve(k){if(n+k<=output.length)return;let a=new Float32Array(Math.max(n+k,output.length*2));a.set(output);output=a}
function append({part,origin=zero,basis=identity,arrowAge}){
 if(!part?.length)return;
 const [x,y,z]=basis,[a,b,c]=origin,I=x===identity[0]&&y===identity[1]&&z===identity[2];
 reserve(part.length);
 if(I&&a===0&&b===0&&c===0){output.set(part,n);n+=part.length;return}
 const [x0,x1,x2]=x,[y0,y1,y2]=y,[z0,z1,z2]=z;
 // Vertex normals transformed from faceted local +/- axes, never averaged.
 const L=(x,y,z)=>Math.hypot(x,y,z)||1,
       dx=1/L(x0,x1,x2),dy=1/L(y0,y1,y2),dz=1/L(z0,z1,z2);
 const shadedFletch=Number.isFinite(arrowAge);let feather=null;
 for(let i=0,length=part.length;i<length;i+=10){
  if(shadedFletch&&i%30===0)feather=autoFletchTag(part,i,arrowAge);
  const u=part[i],v=part[i+1],w=part[i+2],nx=part[i+3]*dx,ny=part[i+4]*dy,nz=part[i+5]*dz;
  output[n++]=a+u*x0+v*y0+w*z0;output[n++]=b+u*x1+v*y1+w*z1;output[n++]=c+u*x2+v*y2+w*z2;
  output[n++]=nx*x0+ny*y0+nz*z0;output[n++]=nx*x1+ny*y1+nz*z1;output[n++]=nx*x2+ny*y2+nz*z2;
  output[n++]=part[i+6];output[n++]=part[i+7];output[n++]=part[i+8];output[n++]=feather??part[i+9];
 }
}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normalize=(a,fallback)=>{const length=Math.hypot(...a);return length>1e-8?a.map(x=>x/length):fallback;};
const plus=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s);
function shaft(clip,q,options){
 const a=q.shot;if(!a?.released||!a.origin||!a.direction)return;
 const age=a.secondsSinceRelease;if(!Number.isFinite(age)||age<0)return;
 const d=normalize(a.direction,[1,0,0]),p=a.origin,dist=age*a.speed,power=clip==='cast';
 const targets=Array.isArray(options.targetDistances)?options.targetDistances:[options.targetDistance];
 const at=!power&&d[0]>.0001?targets.filter(Number.isFinite).map(x=>(x-p[0])/d[0]).filter(v=>v>=0):[];
 if(dist>(power?6.75:4.15)||(!power&&at.some(x=>x<=dist)))return;
 const ref=a.up??a.releaseUp??q.bow.up??[0,1,0],z=normalize(cross(d,ref),[0,0,1]),y=normalize(cross(z,d),[0,1,0]);
 append({part:voxelArrow,origin:plus(p,d,dist),basis:[d,y,z],arrowAge:!power?age:undefined});
}
function effects(rank,pose,t,motion,options){
 const a=vfxArrowMotion(motion);
 if(isAuto(pose))return autoFX(rank,pose,t,a,options);
 if(pose==='cast'||Number.isFinite(options.elapsedSinceQ)){
  const start=RELOAD.power.nock,chargeVisualTime=pose==='cast'?Math.max(0,((t-start)/(RELOAD.power.release-start))*RELOAD.power.release):undefined;
  const phase=chargePhase(rank,pose,t,motion,options);
  return powerFX(rank,pose,t,a,{...options,chargeVisualTime,chargePhase:phase});
 }
 return EMPTY;
}
export function frame(rank,pose,t,options={}){
 if(!Number.isInteger(rank)||rank<1||rank>3||!Number.isFinite(t))throw Error('R12 pose rank/time');
 const {motion,groups}=assembly(rank,pose,t);n=0;
 for(const list of Object.values(groups))for(const item of list)append(item);
 if(pose==='cast'||isAuto(pose))shaft(pose,vfxArrowMotion(motion),options);
 const fx=effects(rank,pose,t,motion,options);reserve(fx.length);output.set(fx,n);n+=fx.length;
 return output.subarray(0,n);
}
export function effectReport(rank,pose,t,options={}){
 const q=sampleMotion(rank,pose,t),a=effects(rank,pose,t,q,options),tagged={opaque:0,aa:0,q:0,unclassified:0};
 for(let i=9;i<a.length;i+=10){const e=a[i],tag=e<=1?'opaque':e>=1.49&&e<2?'aa':e>=2&&e<3?'q':'unclassified';tagged[tag]++}
 return {triangles:a.length/30,...tagged};
}
