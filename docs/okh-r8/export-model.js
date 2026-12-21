/*
 * Native rigid-box representation used by the Forge exporter and fracture cache.
 * R8's visible mesh retains its original four-weight skinning in the renderer.
 * This adapter instead assigns an occupied cell to its strongest source skin joint,
 * then merges contiguous equal-pigment cells without altering their outer shape.
 * The outer shell AND interior joint-contact surfaces are preserved for articulation.
 */
import {OKH_PIVOTS} from './rig.js?forgeRev=64ccdcdc7bb57466102c';
import {forgeMeta} from './data.js?forgeRev=ee2f935a4a8389143c36';
import {pigments,packets,voxelCounts,shellCounts} from './export-packets.js?forgeRev=f409740f9b1bd41499d2';

const UNIT=.0365, origin=[55,2,31];
// This is the approved rig's bone order. Bounds and cell centers share its origin.
const rig=[
 ['root',null],['pelvis','root'],['spine','pelvis'],['head','spine'],
 ['shoulderR','spine'],['elbowR','shoulderR'],['wristR','elbowR'],
 ['shoulderL','spine'],['elbowL','shoulderL'],['wristL','elbowL'],
 ['hipR','pelvis'],['kneeR','hipR'],['ankleR','kneeR'],
 ['hipL','pelvis'],['kneeL','hipL'],['ankleL','kneeL']
];
const name=k=>k==='root'?'Root':k;
const round=v=>Math.round(v*1e7)/1e7;
const rgb=pigments.map(p=>'#'+p.slice(0,6));
const glow=pigments.map(p=>[0,.42,.48][+p[6]]);
let native;
export function buildExportModel(data=forgeMeta){
 if(!native){
   const joints=rig.map(([k,p])=>{
     const v=OKH_PIVOTS[k], parent=p?OKH_PIVOTS[p]:[0,0,0];
     return {n:name(k),p:name(p),t:v.map((a,i)=>round(a-parent[i])),q:[0,0,0,1],br:[0,0,0]};
   });
   const baseEuler=Object.fromEntries(joints.map(j=>[j.n,[0,0,0]]));
   const bytes=atob(packets), parts=new Array(bytes.length/9), u=i=>bytes.charCodeAt(i);
   for(let i=0,n=0;i<bytes.length;i+=9,n++){
     const sx=u(i+3),sy=u(i+4),sz=u(i+5), jk=u(i+6), idx=jk&15;
     const cidx=u(i+7)+256*u(i+8), v=OKH_PIVOTS[rig[idx][0]], range=jk>>4;
     parts[n]={
       n:'Okh_'+n,j:joints[idx].n,
       c:[round((u(i)-origin[0]+(sx-1)/2)*UNIT-v[0]),round((u(i+1)-origin[1]+sy/2)*UNIT-v[1]),round((u(i+2)-origin[2]+(sz-1)/2)*UNIT-v[2])],
       s:[round(sx*UNIT),round(sy*UNIT),round(sz*UNIT)],
       col:rgb[cidx],em:glow[cidx],st:[1+range%3,1+Math.floor(range/3)]
     };
   }
   native={joints,parts,baseEuler};
 }
 return {...native,meta:{...data,...forgeMeta,exportSkin:'dominant-source-joint',sourceVoxelCounts:[...voxelCounts],exportShellVoxelCounts:[...shellCounts]}};
}
