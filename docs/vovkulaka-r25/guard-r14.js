/* Private R14 guard, authored for the existing R13 sculpture.
 * All visible takes start from the same pose. The two loaded pad contacts
 * stay fixed in world coordinates during breathing and eye focus; no old
 * idle animation or displayed-action lane is used here. */
import {vovkulakaCellDefinitions} from './vovkulaka-model-r13.js?forgeRev=a0544773502cbdbaadc4';
export const D=Math.PI/180, FULL_TURN=Math.PI*2;
export const X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
export const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,m)=>a.map(v=>v*m);
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const mag=a=>Math.hypot(a[0],a[1],a[2]);
export const unit=(a,f=Z)=>{const l=mag(a);return l>1e-8?mul(a,1/l):f;};
export const project=(a,n)=>sub(a,mul(n,dot(a,n)));
export const act=(A,v)=>[A[0][0]*v[0]+A[1][0]*v[1]+A[2][0]*v[2],A[0][1]*v[0]+A[1][1]*v[1]+A[2][1]*v[2],A[0][2]*v[0]+A[1][2]*v[1]+A[2][2]*v[2]];
export const inv=(A,v)=>A.map(a=>dot(a,v)), compose=(A,B)=>B.map(a=>act(A,a)), relative=(A,B)=>B.map(a=>inv(A,a));
export const phase01=t=>((t%1)+1)%1;
export const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*u*(10+u*(-15+6*u));};
export const basisR14=([x,y,z])=>{
 const a=x*D,b=y*D,c=z*D,cx=Math.cos(a),cy=Math.cos(b),cz=Math.cos(c),sx=Math.sin(a),sy=Math.sin(b),sz=Math.sin(c);
 return [[cy*cz,cx*sz+sx*sy*cz,sx*sz-cx*sy*cz],
 [-cy*sz,cx*cz-sx*sy*sz,sx*cz+cx*sy*sz],[sy,-sx*cy,cx*cy]];
};
export const eulerR14=([x,y,z])=>[Math.atan2(-z[1],z[2])/D,Math.asin(clamp(z[0],-1,1))/D,Math.atan2(-y[0],x[0])/D];
export function boneR14(y,z=Z){
 const x=unit(cross(y,z),X);return [x,y,unit(cross(x,y),z)];
}
export function pawAxesR14(yawDegrees,pitchDegrees,bankDegrees=0){
 return compose(basisR14([0,yawDegrees,0]),basisR14([pitchDegrees,0,bankDegrees]));
}
export const GUARD_PERIOD_R14=4.4;
export const GUARD_FLOOR_R14=.010;
export const GUARD_ROOT_R14=Object.freeze([-.037,2.727,.019]);
export const GUARD_LOCK_R14=Object.freeze({
 R:Object.freeze({x:-.883,z:.174,yaw:-5.75,pitch:7.4}),
 L:Object.freeze({x:.891,z:-.462,yaw:7.0,pitch:10.1})
});
const SOLE=new Map();
export function pawSoleR14(side,rank=1){
 const key=rank+side;if(SOLE.has(key))return SOLE.get(key);
 const d0=vovkulakaCellDefinitions(rank).find(d=>d.joint===side+'Foot'),d=d0.cell,
 l=d0.bounds[0].map(v=>Math.floor(v/d)),h=d0.bounds[1].map(v=>Math.ceil(v/d)),p=[];
 // Exact bottom outside corners of occupied cells in every x-z column. No
 // authored bare-box bottom assumption: the hooked claws are included.
 for(let x=l[0];x<h[0];++x)for(let z=l[2];z<h[2];++z){
  for(let y=l[1];y<h[1];++y){
   if(!d0.fill((x+.5)*d,(y+.5)*d,(z+.5)*d))continue;
   p.push([x*d,y*d,z*d],[(x+1)*d,y*d,z*d],[x*d,y*d,(z+1)*d],[(x+1)*d,y*d,(z+1)*d]);
   break;
  }
 }
 if(!p.length)throw Error('Missing R13 paw support '+side);
 SOLE.set(key,p);
 return p;
}
export function pawMinR14(side,A,rank=1){
 let min=Infinity,at=null;
 for(const p of pawSoleR14(side,rank)){
  const y=A[0][1]*p[0]+A[1][1]*p[1]+A[2][1]*p[2];
  if(y<min-1e-10||(Math.abs(y-min)<1e-10&&at&&Math.abs(p[0])<Math.abs(at[0]))){min=y;at=p;}
 }
 return {min,at};
}
export function guardPlantR14(side,rank=1){
 const {x,z,yaw,pitch}=GUARD_LOCK_R14[side],A=pawAxesR14(yaw,pitch);
 return {ankle:[x,GUARD_FLOOR_R14-pawMinR14(side,A,rank).min,z],A};
}
export const GUARD_PLANT_R14=Object.freeze({
 R:Object.freeze(guardPlantR14('R').ankle),L:Object.freeze(guardPlantR14('L').ankle)
});
export function solveLegR14(P,hips,hipOrigin,side,ankle,foot,kneeSpread=.18){
 const s=side==='R'?-1:1,hip=[.6*s,0,0],goal=inv(hips,sub(ankle,hipOrigin)),
 vector=sub(goal,hip),a=unit(vector),l=clamp(mag(vector),.60001,2.3999),target=add(hip,mul(a,l));
 const hint=inv(hips,[s*kneeSpread,0,1]),pole=unit(project(hint,a),Z);
 const f=(.9*.9-1.5*1.5+l*l)/(2*l),k=Math.sqrt(Math.max(0,.9*.9-f*f));
 const knee=add(add(hip,mul(a,f)),mul(pole,k));
 const A=boneR14(unit(sub(hip,knee),Y),hint),B=boneR14(unit(sub(knee,target),Y),hint);
 P(side+'UpperLeg').r=eulerR14(A);P(side+'LowerLeg').r=eulerR14(relative(A,B));P(side+'Foot').r=eulerR14(relative(B,relative(hips,foot)));
 return {knee:add(hipOrigin,act(hips,knee)),ankle:add(hipOrigin,act(hips,target)),reach:mag(vector),error:mag(vector)-l};
}
function breathR14(t){const p=phase01(t/GUARD_PERIOD_R14)*FULL_TURN;return {phase:p,pulse:Math.sin(p)*.76+Math.sin(2*p)*.12,watch:(Math.cos(p-.16)-Math.cos(.16))*.53};}
export function guardHandR14(t=0){
 const {pulse}=breathR14(t);
 return {R:{curl:.49+pulse*.024,spread:.34-pulse*.012,palm:0,wristFlex:1.9,wristDeviation:2.4,forearmRoll:0,phase:'ready',cut:0},
  L:{curl:.46+pulse*.021,spread:.31-pulse*.013,palm:0,wristFlex:1.2,wristDeviation:-2.1,forearmRoll:0,phase:'ready',cut:0}};
}
export function guardArmR14(P,chest,side,t=0,gaitDrive=0,roll=0){
 const left=side==='L',s=left?1:-1,{pulse}=breathR14(t),U=P(side+'UpperArm'),F=P(side+'LowerArm');
 // Chest translates under the humerus a few millimetres. Neither paw
 // projects its palmar face towards the camera or folds onto the wrist.
 const upperY=unit([s*(-.216+roll*.014),.957,left?.071+.224*gaitDrive:.182+.239*gaitDrive],Y),
  lowerY=unit([s*(-.080-roll*.015),.944,(left?-.311:-.373)+.269*gaitDrive],Y);
 const bicep=boneR14(upperY,unit([s*.38,.015,.92])),
  fore=boneR14(lowerY,unit([s*(.752+roll*.08),.018,.682]));
 U.t=[s*(.027+.008*pulse),.009+.009*pulse,left?.038-.018*gaitDrive:-.045-.024*gaitDrive];
 U.r=eulerR14(relative(chest,bicep));F.r=eulerR14(relative(bicep,fore));
}
export function writeGuardR14(pose,jointMap,t=0,rank=1){
 const P=n=>typeof jointMap==='function'?jointMap(n):pose[jointMap[n]];
 for(const p of pose){p.r=[0,0,0];p.t=[0,0,0];p.w=0;}
 const {pulse,watch,phase}=breathR14(t),root=P('Root'),hips=P('LowerTorso'),chest=P('UpperTorso'),head=P('Head'),jaw=P('WolfJaw');
 root.t=[GUARD_ROOT_R14[0],GUARD_ROOT_R14[1]-3.12,GUARD_ROOT_R14[2]];
 hips.r=[7.75,-5.80,-1.30];chest.r=[34.8+.66*pulse,9.20+watch*.24,-2.31];
 chest.t=[-.013,.003+.011*pulse,.001+.015*pulse];
 const HB=basisR14(hips.r),CB=compose(HB,basisR14(chest.r));
 head.r=eulerR14(relative(CB,basisR14([17.6+.34*pulse,-2.4+watch*1.7,-.85+watch*.3])));
 head.t=add([0,-.071,.032],inv(CB,[.012,-.184,.057+.011*watch]));
 jaw.r=[-6.1+.08*pulse,0,0];jaw.t=[0,.061,-.029];
 P('Tail').r=[-4.9+.38*pulse,-7.3+1.6*Math.sin(phase-.83),-.38+.58*Math.sin(phase-.29)];
 for(const s of ['R','L']){
  guardArmR14(P,CB,s,t);
  const a=guardPlantR14(s,rank);solveLegR14(P,HB,GUARD_ROOT_R14,s,a.ankle,a.A);
 }
 return guardHandR14(t);
}
export function applyGuardR14(viewer,t=0){
 viewer.hands=writeGuardR14(viewer.pose,viewer.jidx,t,viewer.star??1);
 viewer.scapula=null;viewer.gait=null;
 return viewer.hands;
}
