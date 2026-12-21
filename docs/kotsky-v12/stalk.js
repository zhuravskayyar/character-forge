import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {STALK_DURATION} from './rules.js?forgeRev=6811564c1045e3ac2532&v=7-grace';

// Four-beat low prowl. The preview has no locomotion grid displacement:
// each planted pad owns a fixed contact, and its small return happens in air.
const TAU=Math.PI*2,FLOOR=.008;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const smooth=u=>{u=clamp(u);return u*u*u*(10+u*(-15+6*u));};
const rise=(t,a,b)=>smooth((t-a)/(b-a));
const pulse=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
const frac=x=>x-Math.floor(x);
const arch=(t,a,b)=>{t=clamp((t-a)/(b-a));return 16*t*t*(1-t)*(1-t);};

function padStep(time,side,front){
 // The hind paw follows the forepaw on its side rather than moving in rigid pairs.
 const offset=front?(side<0?.755:.255):(side<0?.505:.005),u=frac(time/STALK_DURATION-offset);
 const placed=rise(u,.035,.275)*(1-rise(u,.590,.864));
 const transfer=arch(u,.035,.275),returnStep=arch(u,.590,.864);
 const landingA=pulse(u,.183,.264,.284,.330),landingB=pulse(u,.765,.856,.880,.929);
 const span=front?.21:.175;
 return {x:side*((front?.475:.413)+(front?.045:.032)*placed+.021*(transfer+returnStep)),z:(front?.532:-.248)+span*(placed-.43),
  lift:(front?.077:.07)*transfer+(front?.059:.050)*returnStep,pitch:.225*(landingA+landingB)-.11*(transfer+returnStep),yaw:side*(front?.092:.074),
  pivot:front?.183:.211,air:(u>.035&&u<.275)||(u>.590&&u<.864)};
}
const cache=new WeakMap();
const A=new T.Matrix4(),B=new T.Matrix4(),I=new T.Matrix4(),M=new T.Matrix4();
const sh=new T.Vector3(),knee=new T.Vector3(),axis=new T.Vector3(),bend=new T.Vector3(),d0=new T.Vector3(),d1=new T.Vector3(),goal=new T.Vector3(),pin=new T.Vector3();
const qa=new T.Quaternion(),qb=new T.Quaternion(),qp=new T.Quaternion(),qParent=new T.Quaternion(),qTmp=new T.Quaternion();
const yawPitch=new T.Euler(0,0,0,'YXZ');

function legData(base,mid,pad){
 let c=cache.get(pad);if(c)return c;
 // Called with neutral toe joints at first use. Record actual pad extremities,
 // so the pad (not just the bone) meets the floor under a landing pitch.
 pad.updateWorldMatrix(true,true); I.copy(pad.matrixWorld).invert(); const centers=[];
 const add=m=>{const s=m.elements;centers.push([s[12],s[13],s[14],s[1],s[2],s[5],s[6],s[9],s[10]]);};
 pad.traverseVisible(o=>{
  if(!o.isMesh)return;
  A.multiplyMatrices(I,o.matrixWorld);
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,B);add(M.multiplyMatrices(A,B));}}
  else add(A);
 });
 const a=mid.position.clone(),b=pad.position.clone();
 c={aLen:a.length(),bLen:b.length(),aUnit:a.normalize(),bUnit:b.normalize(),centers};cache.set(pad,c);return c;
}
function bottom(c,a){
 const s=Math.sin(a),q=Math.cos(a);let y=Infinity;
 for(const row of c.centers){const [,y0,z0,yx,zx,yy,zy,yz,zz]=row;
  y=Math.min(y,q*y0-s*z0-.5*(Math.abs(q*yx-s*zx)+Math.abs(q*yy-s*zy)+Math.abs(q*yz-s*zz)));}
 return y;
}
function solve(base,mid,pad,step){
 const c=legData(base,mid,pad),parent=base.parent;
 parent.getWorldQuaternion(qParent);I.copy(parent.matrixWorld).invert();
 // World toe pivot is known; rotate the foot around that point while cushioning the heel.
 qp.setFromEuler(yawPitch.set(step.pitch,step.yaw,0));
 const parentScaleY=parent.getWorldScale(d0).y;
 pin.set(0,0,step.pivot).applyQuaternion(qp).multiplyScalar(parentScaleY);
 goal.set(step.x-pin.x,FLOOR+step.lift-bottom(c,step.pitch)*parentScaleY,step.z+step.pivot*parentScaleY-pin.z).applyMatrix4(I);
 sh.copy(base.position);axis.subVectors(goal,sh);let l=axis.length();axis.divideScalar(Math.max(l,1e-8));
 const reach=clamp(l,Math.abs(c.aLen-c.bLen)+.008,c.aLen+c.bLen-.008);
 if(reach!==l){sh.addScaledVector(axis,l-reach);l=reach;}
 const u=(c.aLen*c.aLen-c.bLen*c.bLen+l*l)/(2*l);
 bend.set(0,0,-1).applyQuaternion(qTmp.copy(qParent).invert());bend.addScaledVector(axis,-bend.dot(axis)).normalize();
 knee.copy(sh).addScaledVector(axis,u).addScaledVector(bend,Math.sqrt(Math.max(0,c.aLen*c.aLen-u*u)));
 qa.setFromUnitVectors(c.aUnit,d0.subVectors(knee,sh).normalize());qb.setFromUnitVectors(c.bUnit,d1.subVectors(goal,knee).normalize());
 base.position.copy(sh);base.quaternion.copy(qa);
 mid.quaternion.copy(qTmp.copy(qa).invert()).multiply(qb);
 pad.quaternion.copy(qTmp.copy(qb).invert()).multiply(qParent.invert()).multiply(qp);
}

export function applyStalk({root,torso,arms,legs,t}){
 const p=t/STALK_DURATION,phase=p*TAU,headLift=Math.cos(phase*2-.45);
 root.position.set(.027*Math.sin(phase),0,.020*Math.sin(2*phase-.2));
 torso.position.set(.008*Math.sin(phase+.42),.870+.013*headLift,.088+.025*Math.sin(phase*2));
 torso.rotation.set(.517+.029*Math.sin(phase*2-.3),.084*Math.sin(phase-.29),.056*Math.sin(phase+.69));
 root.updateMatrixWorld(true);
 for(const arm of arms){
  const {a,fore,paw,side:s,digits}=arm,step=padStep(t,s,true),reach=step.z-.52;
  a.position.set(s*.574,-.055-.028*Math.sin(phase+Math.PI*(s<0?1:0)),.128+reach*.35);
  for(const {joint,nail} of digits){joint.rotation.set(0,0,0);nail.position.z=.09;}
  solve(a,fore,paw,step);
 }
 for(const leg of legs){
  const {a,b,foot,side:s,digits}=leg,step=padStep(t,s,false);
  a.position.set(s*.404,.667+.020*Math.sin(phase+Math.PI*(s>0?1:0)),-.210);
  for(const {joint,nail} of digits){joint.rotation.set(0,0,0);nail.position.z=.09;}
  solve(a,b,foot,step);
 }
 return {head:[-.54+.034*Math.sin(phase*2-1),-.29*torso.rotation.y,.017*Math.sin(phase-.62)]};
}
export {padStep as stalkPadPlan};
