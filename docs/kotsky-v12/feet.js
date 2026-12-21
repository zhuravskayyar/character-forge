import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';

// Staged footwork only; keep control clock, BALANCE.interval and STAGE untouched.
// Looking down on the tile, +z is toward the target and side is the throwing paw.
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const smooth=u=>{u=clamp(u);return u*u*u*(10+u*(-15+6*u));};
function rise(t,a,b){return smooth((t-a)/(b-a));}
function drop(t,a,b){return 1-rise(t,a,b);}
function stamp(t,a,b){let u=clamp((t-a)/(b-a));return 16*u*u*(1-u)*(1-u);}
function hold(t,a,b,c,d){return rise(t,a,b)*drop(t,c,d);}
const attacks=Object.freeze([
 {frontZ:.108,frontX:.031,front:[.050,.252,.774,.908],rearX:.109,rearZ:.106,rear:[.596,.754,.927,1.043],toe:.145},
 {frontZ:.084,frontX:.070,front:[.037,.240,.765,.906],rearX:.088,rearZ:.129,rear:[.582,.744,.925,1.041],toe:.160},
 {frontZ:.141,frontX:.040,front:[.065,.271,.792,.911],rearX:.124,rearZ:.102,rear:[.614,.779,.930,1.046],toe:.176}
]);
// Toe leads the touchdown; then the heel bears weight gradually. Quintic tails
// make both pitch and derivative zero at the end of each settle.
function landing(t,a,b,settle,angle){
 const prep=Math.max(a,b-(b-a)*.49);
 return angle*hold(t,prep,b,b,b+settle);
}
const FLOOR=.008;
const hx=-.30,kx=.53;
const localX=new T.Vector3(1,0,0),localY=new T.Vector3(0,1,0),hindBend=new T.Vector3(0,0,-1);
const baseHipQ=new T.Quaternion().setFromAxisAngle(localX,hx);
const baseHockQ=new T.Quaternion().setFromAxisAngle(localX,hx+kx);
const rigCache=new WeakMap();

export function combatWeight({mode,p,t,side,variant=0}){
 if(mode==='attack'){
  const load=hold(p,.025,.225,.304,.472),send=hold(p,.271,.470,.567,.977);
  const local=(variant%3+3)%3,k=[.92,.84,1][local];
  const rearTrack=hold(p,.566,.787,.871,1.083),land=hold(p,.689,.797,.832,.934);
  return {x:side*(.055*load-.085*send-.034*rearTrack)*k,
   y:-.044*load-.018*send-.021*land,
   z:-.041*load+.084*send*k+.023*rearTrack};
 }
 if(mode==='cast'){
  const load=hold(t,.13,1.29,1.346,1.529),push=hold(t,1.335,1.44,1.523,2.38);
  return {x:0,y:-.083*load-.016*push,z:-.032*load+.063*push};
 }
 return {x:0,y:0,z:0};
}

function footPlan({mode,p,t,side,variant=0},legSide){
 if(mode==='attack'){
  const v=attacks[(variant%3+3)%3], front=legSide===-side;
  if(front){
   const [a,b,c,d]=v.front,u=hold(p,a,b,c,d);
   return {x:legSide*v.frontX*u,z:v.frontZ*u,lift:.042*stamp(p,a,b)+.029*stamp(p,c,d),
    yaw:legSide*.058*u,pitch:landing(p,a,b,.073,.270)+landing(p,c,d,.062,.197),
    pivot:.198,planted:!((p>a&&p<b)||(p>c&&p<d))};
  }
  // Trailing toes hold a world tile pivot through release. Only then does
  // the hind paw follow diagonally under the barrel; the fore paw has planted.
  const [a,b,c,d]=v.rear,u=hold(p,a,b,c,d);
  return {x:-legSide*v.rearX*u,z:v.rearZ*u,lift:.041*stamp(p,a,b)+.030*stamp(p,c,d),
   yaw:legSide*(v.toe*hold(p,.233,.474,.532,.672)-.095*u),
   pitch:.112*hold(p,.291,.476,.554,.662)+landing(p,a,b,.067,.256)+landing(p,c,d,.050,.199),
   pivot:.198,planted:!((p>a&&p<b)||(p>c&&p<d))};
 }
 if(mode==='cast'){
  // Alternate before and after the roar; never pick up both heavy feet.
  const limits=legSide<0?[.25,.62,2.20,2.556]:[.67,1.017,2.61,3.073];
  const [a,b,c,d]=limits,u=hold(t,a,b,c,d);
  return {x:legSide*.091*u,z:-.024*u,lift:.037*stamp(t,a,b)+.029*stamp(t,c,d),
   yaw:legSide*(.104*u+.048*hold(t,1.33,1.479,1.62,2.176)),
   pitch:landing(t,a,b,.096,.230)+landing(t,c,d,.076,.187),pivot:.198,
   planted:!((t>a&&t<b)||(t>c&&t<d))};
 }
 return null;
}

// The front-bearing edge migrates along the stepped voxel envelope while
// the heel settles. Cache the lowest corner of each local z-column once.
const voxelMatrix=new T.Matrix4();
function soleColumns(paw){
 const mesh=paw.children.find(o=>o.isInstancedMesh),columns=new Map();
 if(!mesh)return [];
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,voxelMatrix);
  const a=voxelMatrix.elements,y=a[13]-.5*Math.abs(a[5]),zf=a[14]+.5*Math.abs(a[10]);
  columns.set(zf,Math.min(columns.get(zf)??Infinity,y));
 }
 return [...columns];
}
function support(leg){
 let c=rigCache.get(leg.a);
 if(c)return c;
 const first=leg.b.position.clone(), second=leg.foot.position.clone();
 const h=first.clone().applyQuaternion(baseHipQ),k=second.clone().applyQuaternion(baseHockQ);
 const baseZ=-.182;
 c={firstLen:first.length(),secondLen:second.length(),hRef:h.clone().normalize(),kRef:k.clone().normalize(),
  anchorX:leg.a.position.x,anchorY:FLOOR-leg.bottom-h.y-k.y,anchorZ:baseZ,
  soleZ:baseZ+h.z+k.z,columns:soleColumns(leg.foot) };
 rigCache.set(leg.a,c);
 return c;
}
function tiltedSole(c,pitch,bottom){
 if(pitch<1e-8||!c.columns.length)return bottom;
 const sine=Math.sin(pitch),cos=Math.cos(pitch);let lo=Infinity;
 for(const [zf,y] of c.columns)lo=Math.min(lo,y*cos-zf*sine);
 return lo;
}

const H=new T.Vector3(),K=new T.Vector3(),P=new T.Vector3(),axis=new T.Vector3(),bend=new T.Vector3();
const firstDir=new T.Vector3(),secondDir=new T.Vector3(),pivot=new T.Vector3(),restPivot=new T.Vector3();
const hipQ=new T.Quaternion(),hockQ=new T.Quaternion(),pawQ=new T.Quaternion(),pitchQ=new T.Quaternion(),qInv=new T.Quaternion();
/** A two-link hindleg solution with fixed-world paw contact.
    Rear-angle and distance corrections retain the authored hock. Safe to seek or loop. */
export function applyCombatFeet(s){
 if(s.mode!=='attack'&&s.mode!=='cast')return false;
 const {root,legs}=s;
 for(const leg of legs){
  const c=support(leg),goal=footPlan(s,leg.side);
  pawQ.setFromAxisAngle(localY,goal.yaw).multiply(pitchQ.setFromAxisAngle(localX,goal.pitch));
  restPivot.set(0,0,goal.pivot);
  pivot.copy(restPivot).applyQuaternion(pawQ);
  P.set(c.anchorX+goal.x+restPivot.x-pivot.x,FLOOR-tiltedSole(c,goal.pitch,leg.bottom)+goal.lift,c.soleZ+goal.z+restPivot.z-pivot.z);
  H.set(c.anchorX,c.anchorY,c.anchorZ).add(root.position);
  axis.subVectors(P,H);
  let length=axis.length();
  axis.divideScalar(Math.max(length,1e-8));
  const reach=clamp(length,Math.abs(c.firstLen-c.secondLen)+.008,c.firstLen+c.secondLen-.012);
  if(reach!==length){H.addScaledVector(axis,length-reach);length=reach;}
  const projection=(c.firstLen*c.firstLen-c.secondLen*c.secondLen+length*length)/(2*length);
  const perpendicular=Math.sqrt(Math.max(0,c.firstLen*c.firstLen-projection*projection));
  bend.copy(hindBend).addScaledVector(axis,-hindBend.dot(axis)).normalize();
  K.copy(H).addScaledVector(axis,projection).addScaledVector(bend,perpendicular);
  hipQ.setFromUnitVectors(c.hRef,firstDir.subVectors(K,H).normalize()).multiply(baseHipQ);
  hockQ.setFromUnitVectors(c.kRef,secondDir.subVectors(P,K).normalize()).multiply(baseHockQ);
  leg.a.position.copy(H).sub(root.position);
  leg.a.quaternion.copy(hipQ);
  leg.b.quaternion.copy(qInv.copy(hipQ).invert()).multiply(hockQ);
  leg.foot.quaternion.copy(qInv.copy(hockQ).invert()).multiply(pawQ);
 }
 return true;
}
export {footPlan as combatSupportPlan};
