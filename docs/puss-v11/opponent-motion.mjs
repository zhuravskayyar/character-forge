/* V6 private studio: deterministic reactions articulated on the existing FK puppet.
   No gameplay state. Opponent local +Z faces the hero. All impacts start at contact. */
import * as THREE from './assets/three.module.js?forgeRev=10cea56ae6e08b838847';

const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u));};
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const RAD=Math.PI/180;
const plans={
 outside:{turn:28,bow:9,roll:-16,yield:.10,neck:-12,arm:-15,step:-.105,widen:.070,apex:.086,length:.46},
 overhead:{turn:-17,bow:27,roll:12,yield:.12,neck:9,arm:14,step:-.125,widen:-.053,apex:.090,length:.48},
 thrust:{turn:-10,bow:-14,roll:3,yield:.13,neck:4,arm:6,step:-.073,widen:.018,apex:.055,length:.39},
 rising:{turn:21,bow:-26,roll:14,yield:.10,neck:-13,arm:-16,step:-.114,widen:.051,apex:.096,length:.49},
 reverse:{turn:-33,bow:6,roll:20,yield:.10,neck:16,arm:17,step:-.132,widen:-.078,apex:.08,length:.48},
 fall:{turn:-34,bow:24,roll:19,yield:.14,neck:13,arm:20,step:-.147,widen:-.045,apex:.106,length:.51}
};
const finishTypes=new Set(['cut','riposte','finisher']);
const kinds=['outside','overhead','rising','reverse','overhead'];
export function rivalReactionAt(plan,time){
 const event=plan.strikes.findLast(e=>e.time<=time&&finishTypes.has(e.type));
 if(!event)return null;
 const kind=event.type==='finisher'?'fall':event.type==='riposte'?'thrust':kinds[event.i]??'reverse';
 const age=time-event.time,d=plans[kind];if(age>=d.length)return null;
 const check=pulse(age,0,.088,.155,d.length*.87);
 const breath=pulse(age,.055,.178,.223,d.length);
 const turn=check*(1-.23*breath);
 // The rear boot opens after impact, catches the weight, then returns on the
 // second lifted arc. The other boot is an exact immutable plant mark.
 const out=smooth(.026,.168,age),back=smooth(.194,d.length-.017,age);
 const step=out-back;
 const lift=(a,b)=>(age<=a||age>=b)?0:Math.sin(Math.PI*(age-a)/(b-a))**1.55;
 const rises=d.apex*(lift(.026,.168)+.61*lift(.194,d.length-.017));
 return {kind,age,at:event.time,magnitude:check,turn:d.turn*turn,
  bow:d.bow*check,roll:d.roll*turn,yield:d.yield*breath,head:d.neck*check,paw:d.arm*turn,
  back:step*d.step,wide:step*d.widen,lift:rises};
}
function hierarchy(rig,name){
 const base=rig.jidx[name];
 return rig.J.map((j,i)=>{for(let p=i;p>=0;p=rig.J[p].pi)if(p===base)return i;return -1;}).filter(i=>i>=0);
}

export function createOpponentReaction(rig){
 const W=rig.W,I=rig.jidx,bodyTree=hierarchy(rig,'Body'),neckTree=hierarchy(rig,'Neck'),armTree=hierarchy(rig,'ArmL'),guardTree=hierarchy(rig,'PawR');
 const defense=new THREE.Vector3(-.44,.78,.39).normalize(),bladeDirection=new THREE.Vector3();
 const guardTurn=new THREE.Quaternion(),rotateBy=new THREE.Quaternion();
 const delta=new THREE.Matrix4(),mat=new THREE.Matrix4(),pivot=new THREE.Vector3(),push=new THREE.Vector3();
 const euler=new THREE.Euler(),nose=new THREE.Vector3(),hip=new THREE.Vector3(),knee=new THREE.Vector3(),foot=new THREE.Vector3(),bone=new THREE.Vector3(),plane=new THREE.Vector3(),ax=new THREE.Vector3(),side=new THREE.Vector3(),up=new THREE.Vector3(),trail=new THREE.Vector3();
 const at=(m,v)=>v.set(m[12],m[13],m[14]);
 const turnTree=(which,id,pitch,yaw,roll,yieldBack=0)=>{
  at(W[I[id]],pivot);delta.makeRotationFromEuler(euler.set(pitch*RAD,yaw*RAD,roll*RAD,'YXZ'));
  push.copy(pivot).applyMatrix4(delta).multiplyScalar(-1).add(pivot);
  push.y-=yieldBack*.29;push.z-=yieldBack;delta.setPosition(push);
  for(const i of which)mat.fromArray(W[i]).premultiply(delta).toArray(W[i]);
 };
 const orient=(dest,location,to,hinge)=>{
  up.copy(to).sub(location).normalize().negate();trail.crossVectors(hinge,up).normalize();side.crossVectors(up,trail).normalize();
  mat.makeBasis(side,up,trail).setPosition(location).toArray(dest);
 };
 const moveBoot=(r)=>{
  if(Math.abs(r.back)+Math.abs(r.wide)+r.lift<1e-8)return;
  // Only the rear boot (L) changes mark. The two leg segments retain their
  // authored lengths; the rigid boot is just translated during the lifted step.
  const A=W[I.ThighL],B=W[I.ShinL],F=W[I.BootL];
  at(A,hip);at(B,knee);at(F,foot);
  const a=hip.distanceTo(knee),b=knee.distanceTo(foot);
  bone.copy(knee).sub(hip);plane.copy(foot).sub(hip).normalize();
  nose.copy(bone).addScaledVector(plane,-bone.dot(plane));
  if(nose.lengthSq()<.00002)nose.set(.11,0,1);
  foot.x+=r.wide;foot.y+=r.lift;foot.z+=r.back;
  plane.copy(foot).sub(hip);const wanted=plane.length(),d=clamp(wanted,Math.abs(a-b)+.02,a+b-.004);
  plane.normalize();if(wanted>d)foot.copy(hip).addScaledVector(plane,d);
  nose.addScaledVector(plane,-nose.dot(plane)).normalize();
  const along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
  knee.copy(hip).addScaledVector(plane,along).addScaledVector(nose,height);
  ax.crossVectors(bone.copy(knee).sub(hip),up.copy(foot).sub(knee)).normalize();
  orient(A,hip,knee,ax);orient(B,knee,foot,ax);
  F[12]=foot.x;F[13]=foot.y;F[14]=foot.z;
 };
 return (r,guard=0)=>{
  if(r){
   turnTree(bodyTree,'Body',r.bow,r.turn,r.roll,r.yield);
   turnTree(neckTree,'Neck',-r.bow*.24,r.head,-r.roll*.50);
   turnTree(armTree,'ArmL',r.paw*.67,r.paw*.73,-r.paw*.66);
   moveBoot(r);
  }
  if(guard>.0001){
   // Stand with blade up and outside, not parked through the opponent. This is
   // a wrist-only change: the elbow, forearm and actual attack samples stay put.
   const rap=W[I.Rapier];bladeDirection.set(rap[8],rap[9],rap[10]).normalize();
   rotateBy.setFromUnitVectors(bladeDirection,defense);guardTurn.identity().slerp(rotateBy,.88*guard);
   at(W[I.PawR],pivot);delta.makeRotationFromQuaternion(guardTurn);
   push.copy(pivot).applyMatrix4(delta).multiplyScalar(-1).add(pivot);delta.setPosition(push);
   for(const i of guardTree)mat.fromArray(W[i]).premultiply(delta).toArray(W[i]);
  }
 };
}

