/* R10 arrow ownership. One authored voxel shaft is used in each revealed quiver slot,
 * the draw fingers, on the string, and in the released projectile lane.
 * Pure replay/scrub state: this module never caches the prior animation frame.
 */
import {voxelArrow} from './equipment.mjs?forgeRev=16b4c4de7f84d5b3d6eb';
import {quiverSockets} from './rig-sockets.mjs?forgeRev=c73fe541106880be6568';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],EPS=1e-8;
export const ARROW_LENGTH=.99;
const fin=a=>a?.length===3&&a.every(Number.isFinite),plus=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),minus=(a,b)=>a.map((v,i)=>v-b[i]),mag=a=>Math.hypot(...a);
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a,b=X)=>fin(a)&&mag(a)>EPS?a.map(v=>v/mag(a)):b;
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const ix=(x,def=null)=>Number.isInteger(x)?x:Number.isInteger(x?.index)?x.index:Number.isInteger(x?.slotIndex)?x.slotIndex:def;
const inHold=p=>['extract','pull','transfer','nock','draw','aim','loaded'].includes(p);
const atNock=p=>['nock','draw','aim','loaded'].includes(p);

function endpoints(tail,tip,axis,ref,length=ARROW_LENGTH){
 if(!fin(tail)&&!fin(tip))return null;
 const direction=unit(fin(tail)&&fin(tip)?minus(tip,tail):axis,unit(axis));
 // The mesh authored on [-.99,0] takes its origin at the arrowhead, never at the fletching.
 // Preserve the exact supplied endpoints if they're prepared by the rig.
 const p=fin(tip)?tip:plus(tail,direction,length),f=fin(tail)?tail:plus(p,direction,-length);
 const nominal=mag(minus(p,f)),forward=nominal>EPS?unit(minus(p,f),direction):direction;
 const candidate=fin(ref)?ref:Y,upSource=Math.abs(dot(forward,unit(candidate,Y)))<.994?candidate:Math.abs(dot(forward,Z))<.994?Z:X;
 const z=unit(cross(forward,upSource),Z),y=unit(cross(z,forward),Y);
 return {tip:p,tail:f,direction:forward,up:y,right:z,length:nominal};
}
function slotEndpoint(slot){
 if(!slot)return null;
 return endpoints(slot.tail,slot.tip??slot.origin,slot.axis??slot.direction??slot.basis?.[0],slot.up??slot.basis?.[1]);
}
function reloadState(rank,q,anchors){
 const pack=quiverSockets(rank,q,anchors)||{},rack=Array.isArray(pack.rack)?pack.rack:[];
 const r=q?.retrieval??q?.reload??null,shot=q?.shot??{},bow=q?.bow??{};
 const phase=r?.phase??(shot.released?'flight':shot.visible?'nock':'idle');
 const slotIndex=ix(r?.slotIndex,ix(r?.slot,ix(r?.omitRackIndex,ix(pack.selected,ix(rack[0],0)))));
 const slot=(rack.find((s,i)=>ix(s,i)===slotIndex)||rack[slotIndex]||null);
 let inQuiver=r?.inQuiver??(r?.held===true?false:!inHold(phase));
 let held=(r?.held??inHold(phase))&&phase!=='flight'&&phase!=='spent'&&phase!=='idle'&&r?.visible!==false;
 if(r&&held)inQuiver=false;
 const nocked=held&&atNock(phase),state={phase,owner:held?(nocked?'nock':'hand'):shot.released&&(r?.owner==='flight'||phase==='flight'||phase==='spent')?'flight':inQuiver&&slot?'quiver':'none',slotIndex,held,inQuiver,nock:nocked?bow.nock:null,source:slotEndpoint(slot),rack,pack,retrieval:r,shot};
 if(held){
  const atBow=nocked&&(phase!=='nock'||r?.latched===true||r?.onString===true||!fin(r?.tail))&&fin(bow.shaftTail)&&fin(bow.shaftTip);
  const u=r.rollBlend??(atBow?1:phase==='transfer'?smooth(r.progress??.35):0),base=state.source?.up??Y;
  const ref=r.up??r.referenceUp??(atBow?bow.up:fin(bow.up)?mix(base,bow.up,u):base);
  const poised=atBow?endpoints(bow.shaftTail,bow.shaftTip,r.direction,ref):endpoints(r.tail,r.tip,r.direction,ref);
  if(poised)Object.assign(state,poised);
  else if(state.source&&phase==='extract'&&(r.progress??0)<EPS)Object.assign(state,state.source);
  else {state.held=false;state.owner='none';}
 }else if(!r&&shot.visible&&!shot.released&&fin(bow.shaftTail)&&fin(bow.shaftTip)){
  // Still poses ("aim") may carry one genuine staged shot without a reload phase.
  // Reserve that arrow from the top slot instead of duplicating a loose shaft.
  const e=endpoints(bow.shaftTail,bow.shaftTip,bow.direction,bow.up);
  Object.assign(state,e,{held:true,inQuiver:false,owner:'nock',nock:bow.nock});
 }else if(state.owner==='quiver'&&state.source)Object.assign(state,state.source);
 else if(state.owner==='flight'&&fin(shot.origin)&&fin(shot.direction)){
  const axis=unit(shot.direction),age=Math.max(0,shot.secondsSinceRelease||0),p=plus(shot.origin,axis,age*(shot.speed||0));
  Object.assign(state,endpoints(plus(p,axis,-ARROW_LENGTH),p,axis,shot.up??bow.up));
 }
 return state;
}
const clipped=new Map();
function restockMesh(tip,axis,origin){
 if(!fin(origin))return voxelArrow;
 // Leave the rising replacement's buried arrowhead behind the quiver floor.
 // Clip the same authored mesh, not a second renderable arrow or an animated scale.
 const x=Math.floor((dot(minus(origin,tip),axis)-.018)/.014)*.014;
 if(x>=0)return voxelArrow;if(x<=-.99)return null;
 if(!clipped.has(x)){const a=[];for(let i=0;i<voxelArrow.length;i+=30){
   const f=[0,10,20].map(j=>voxelArrow.subarray(i+j,i+j+10)),p=[];
   for(let j=0;j<3;j++){const v=f[j],w=f[(j+1)%3];if(v[0]<=x)p.push(v);
    if((v[0]<=x)!==(w[0]<=x))p.push(mix(v,w,(x-v[0])/(w[0]-v[0])));}
   for(let j=1;j+1<p.length;j++)a.push(...p[0],...p[j],...p[j+1]);
 }clipped.set(x,Float32Array.from(a));}
 return clipped.get(x);
}
export function arrowTransferState(rank,q,anchors){
 const s=reloadState(rank,q,anchors);
 const k=s.retrieval?.omitRackIndex;
 // Explicit omission persists post-release until a real visible restock is in progress.
 const removed=new Set([...(s.retrieval?.depletedRackIndices??[]),...(s.retrieval?.hiddenRackIndices??[])].map(v=>ix(v)).filter(Number.isInteger));
 if(Number.isInteger(k))removed.add(k);
 if(s.held||s.owner==='flight'&&!s.inQuiver)removed.add(s.slotIndex);
 const restock=s.retrieval?.restock,restockIndex=ix(restock),p=restock?.progress;
 let visibleQuiverCount=0;const items=[];
 for(let i=0;i<s.rack.length;i++){
  const slot=s.rack[i],j=ix(slot,i),a=slotEndpoint(slot);if(!a)continue;
  if(removed.has(j)&&!(restockIndex===j&&p>0))continue;
  if(s.held&&j===s.slotIndex)continue; // one owner only, even if a stale restock event exists.
  let tip=a.tip,part=voxelArrow;
  if(restockIndex===j&&Number.isFinite(p)&&p<1){
   // Reload a stored shaft from inside leather; its fletching is hidden at progress 0.
   const travel=Number.isFinite(restock.depth)?Math.max(.145,Math.min(.24,restock.depth)):.19;
   tip=plus(a.tip,a.direction,(1-smooth(p))*travel);part=restockMesh(tip,a.direction,s.pack.origin);
  }
  if(!part?.length)continue;
  items.push({part,origin:tip,basis:[a.direction,a.up,a.right],label:'quiver arrow '+(j+1),arrowOwner:'quiver',slotIndex:j});
  visibleQuiverCount++;
 }
 if(s.held&&fin(s.tip))items.push({part:voxelArrow,origin:s.tip,basis:[s.direction,s.up,s.right],label:s.owner==='nock'?'nocked arrow':'arrow held at fletching',arrowOwner:s.owner,slotIndex:s.slotIndex});
 return {...s,visibleQuiverCount,removed:[...removed],items};
}
export function arrowParts(rank,q,anchors){return arrowTransferState(rank,q,anchors).items;}
export function vfxArrowMotion(q){
 if(!q?.shot?.released)return q;
 const up=q.shot.up??q.shot.releaseUp;
 // Freeze the archived release roll: newly reaching behind the back must not roll
 // the old projectile in flight. Hit logic still sees the unmodified shot fields.
 return fin(up)?{...q,bow:{...q.bow,up}}:q;
}

