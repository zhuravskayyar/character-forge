/* R10 draw-hand retrieval. Reuse the approved R8 occupied-cell arm and
 * joint skinning; swap only the hand and pronation while the arrow is fetched. */
import {limbParts as approvedLimbs} from '../robin-r8/limbs.mjs?forgeRev=eec3485b8b41e207911f';
import {anatomicalArm} from '../robin-r8/anatomy.mjs?forgeRev=382839f3f373a3582dfc';
import {voxelPart} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a);
const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),smooth=(t)=>clamp(t)**2*(3-2*clamp(t)),unit=(a,d=X)=>{let l=length(a);return l<1e-8?d:mul(a,1/l);},mix=(a,b,t)=>add(a,mul(sub(b,a),t));
function orient(a,b,c){let x=unit(a);let y=unit(sub(b,mul(x,dot(b,x))),unit(cross(c,x),Y));let z=unit(cross(x,y),c);return [x,y,z];}
function blendBasis(a,b,t){return orient(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t));}
const skin={skin:'#c58b67',knuckle:'#dca278',pad:'#d29970',inner:'#ab7358',crease:'#925c48',nail:'#e0ae8d'};
const cell=.013,cache=new Map();
const cap=(p,a,b,r)=>{const axis=sub(b,a),us=sub(p,a),d=dot(axis,axis),f=d?clamp(dot(axis,us)/d):0;return length(sub(us,mul(axis,f)))-r;};
const el=(x,y,z,at,scale)=>Math.sqrt(((x-at[0])/scale[0])**2+((y-at[1])/scale[1])**2+((z-at[2])/scale[2])**2)-1;
const smin=(a,b,k)=>Math.min(a,b)-Math.max(0,k-Math.abs(a-b))**2/(4*k);
function retrievalGlove(lvl){
 const level=Math.round(clamp(lvl,0,7));if(cache.has(level))return cache.get(level);
 const c=level/7,made=voxelPart({cell,bounds:[[-.171,-.115,-.068],[.117,.115,.132]],materials:skin,maxMerge:5,fill(x,y,z){
  const p=[x,y,z];let d=el(x,y,z,[-.075,-.010,.061],[.070,.064,.061])*.056;
  d=smin(d,el(x,y,z,[-.117,-.029,.056],[.034,.039,.037])*.035,.009);
  let finger=-1,tip=false;
  // Index and middle close on the quiver shaft; ring/pinky form a shallower
  // group instead of each twisting backward with the bow forearm.
  for(let j=0;j<4;j++){
   const Y=.037-j*.032,r=j===3?.016:j===0?.019:.018,
         a=[-.037,Y,.074],kn=[.021+j*-.004,Y+.003,.061-(j>1?.006:0)],
         bend=mix([.065-j*.007,Y+.004,.046-j*.004],[.034-j*.004,Y-.002,.024],c),
         tipP=mix([.084-j*.011,Y+.004,.041-j*.003],[.008-j*.004,Y+.005,-.013+(j>1?.014:0)],c);
   const dp=Math.min(cap(p,a,kn,r),cap(p,kn,bend,r-.0012),cap(p,bend,tipP,r-.0035));if(dp<d){finger=j;tip=length(sub(p,tipP))<r;}
   d=smin(d,dp,.0062);
  }
  const pad=mix([-.044,.091,.012],[-.016,.031,-.018],c),th1=[-.086,.058,.031],th2=mix([-.066,.091,.015],[-.054,.058,.012],c);
  const td=Math.min(cap(p,[-.110,.033,.049],th1,.024),cap(p,th1,th2,.023),cap(p,th2,pad,.020));
  if(td<d){finger=4;tip=length(sub(p,pad))<.021;}
  d=smin(d,td,.0082);if(d>0)return null;
  // Keep the central shaft saddle as real empty cells. The stacked contiguous
  // fingertips retain a visible opening around the actual ~.008 radius shaft.
  if(c>.56&&Math.abs(z)<.012&&Math.abs(x)<.012&&y>-.032&&y<.042)return null;
  if(finger>=0&&tip&&z<.028)return 'pad';
  if(x<-.113||y<-.059)return 'inner';
  if(z>.073)return 'knuckle';if(finger>=0&&z<.016)return 'crease';return 'skin';
 }});cache.set(level,made);return made;
}
function toWorld(B,o,p){return p.reduce((v,n,i)=>add(v,mul(B[i],n)),o);}
function validBasis(B){return Array.isArray(B)&&B.length===3&&B.every(v=>v?.length===3&&v.every(Number.isFinite));}
function amount(v,fallback){return Number.isFinite(v)?clamp(v):fallback;}
function shotBasis(b){let u=unit(b.up,Y),d=unit(cross(u,b.lateral),X),z=unit(cross(d,u),Z);return [d,u,z];}
// Useful in tests and as a diagnostic anchor: no FK forks past q.RS,q.RE,q.R.
export function retrievalHandFit(q){
 const r=q.retrieval;if(!r||r.active===false||q.walkCarry||!q.bow)return null;
 const supplied=r.handBasis||r.drawHandBasis||r.rightBasis||r.basis;
 const phase=r.phase||r.state||'',old=shotBasis(q.bow);
 const active=amount(r.handWeight,amount(r.weight,amount(r.reachWeight,phase&&phase!=='idle'?1:0)));
 if(active<1e-4&&!validBasis(supplied))return null;
 const rs=q.RS,re=q.RE,hand=q.R;
 let B;
 if(validBasis(supplied))B=active>.995||r.handWeight==null?orient(...supplied):blendBasis(old,orient(...supplied),active);
 else{
   const palm=unit(sub(hand,re),old[0]), lift=unit(sub(Y,mul(palm,dot(Y,palm))),old[1]);
   let ortho=orient(palm,lift,old[2]);if(dot(ortho[2],old[2])<0)ortho=[ortho[0],mul(ortho[1],-1),mul(ortho[2],-1)];
   B=blendBasis(old,ortho,smooth(active));
 }
 const curl=amount(r.fingerCurl,amount(r.curl, r.gripping||r.held ? 1 : r.visible ? .80 : 1-amount(q.rightFingers?.open,.28)));
 const wrist=r.wrist&&r.wrist.every(Number.isFinite)?r.wrist:toWorld(B,hand,[-.088,0,.056]);
 const ox=r.meshHandOrigin||hand;
 return {hand:ox,wrist,basis:B,curl,phase,active,shoulder:rs,elbow:re};
}
export function limbParts(rank,q){
 const parts=approvedLimbs(rank,q),fit=retrievalHandFit(q);if(!fit)return parts;
 const {shoulder,elbow,wrist,hand,basis,curl}=fit;
 const arm=anatomicalArm(rank,false,shoulder,elbow,wrist,basis);
 // The deformed arm still uses the original face-connected voxel source;
 // replacing it rather than appending avoids drawing a duplicate elbow.
 const glove={part:retrievalGlove(curl*7),origin:hand,basis,label:'draw gripping fingers',gripFit:fit};
 return parts.map(item=>item.label==='draw anatomical arm'?arm:item.label==='draw gripping fingers'?glove:item);
}
export function inspectRetrievalGlove(curl){return retrievalGlove(curl*7);}
