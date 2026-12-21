/* R12 local draw light — gameplay / mesh positions are not modified.
 * A two-lobe reflection on the lower riser and bow glove, emitted from the
 * actual loaded arrowhead after the arrow is nocked. No global scene light.
 * The steel/thread lane is an independent per-material helper in render.mjs. */
import {chargePhase,Q_PHASE} from './charge-phase.mjs?forgeRev=8860b2fe735594affc53';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],ZERO=[0,0,0];
export const R12_CHARGE=Object.freeze({nock:Q_PHASE.nock,release:Q_PHASE.release});
const off=Object.freeze({active:false,progress:0,gain:0,tail:ZERO,tip:ZERO,bowUpper:ZERO,bowLower:ZERO,grip:ZERO,axis:X,up:Y});
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,t)=>a+(b-a)*t,
 len=a=>Math.hypot(...a), clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n)),
 smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
const add=(a,b)=>a.map((v,i)=>a[i]+b[i]);
const unit=(a,b=X)=>len(a)>1e-8?a.map(v=>v/len(a)):b,fin=n=>n?.length===3&&n.every(Number.isFinite);
export function drawCharge(pose,t,q,reducedMotion=false,rank=q?.rank??1){
 const phase=chargePhase([1,2,3].includes(rank)?rank:1,pose,t,q,{reducedMotion});
 if(!phase.active)return off;
 const {shaftTip:tip,shaftTail:tail,upper:bowUpper,lower:bowLower,grip,up}=q.bow??{};
 if(![tip,tail,bowUpper,bowLower,grip,up].every(fin))return off;
 // Glints use the same clock, latch pose and intensity as the gathering air.
 // Lower cap simply conserves the original bronze/skin hues; no strobe.
 const gain=.793*phase.intensity*(reducedMotion?.72:1);
 return {active:true,phase:phase.phase,progress:phase.progress,gain,tail,tip,bowUpper,bowLower,grip,axis:phase.axis,up:unit(up,Y)};
}
/* Authored local bounce, separately clipped against the drawn bow axes; the
 * side + axial masks reject head/hair/cape instead of washing them blue. */
export const chargeBounceGLSL=`
vec3 robinChargeBounce(vec3 lit,vec3 albedo,vec3 P,vec3 normal,float gain,vec3 tip,vec3 grip,vec3 axis,vec3 up){
 if(gain<=0.0001)return lit;
 vec3 side=normalize(cross(axis,up)), d=P-grip;
 float a=dot(d,axis),h=dot(d,up),l=dot(d,side);
 if(a<-.238||a>.30||abs(h)>.67||abs(l)>.223)return lit;
 float f=smoothstep(-.238,-.117,a)*(1.-smoothstep(.211,.30,a));
 float lat=1.-smoothstep(.074,.224,abs(l));
 float limb=(1.-smoothstep(.194,.67,abs(h)))*lat*f;
 float glove=(1.-smoothstep(.056,.196,length(d*vec3(.87,1.1,.90))))*f;
 vec3 r=tip-P;
 float near=1.-smoothstep(.16,.56,length(r));
 float facing=.24+.76*max(0.,dot(normal,r/max(.0001,length(r))));
 float metal=smoothstep(.32,.68,albedo.r)*smoothstep(.19,.62,albedo.g)*(1.-smoothstep(.72,.93,albedo.b/max(.05,albedo.r)));
 float g=gain*near*facing*(.27*limb+.155*glove);
 vec3 tint=mix(vec3(.37,.63,.477),vec3(.78,.89,.608),metal*.60);
 return lit+g*tint*(.30+.68*albedo);
}
`;
export function chargeBounceCpu(lit,albedo,p,n,q){
 if(!q||q.gain<=.0001)return lit;
 const side=unit([q.axis[1]*q.up[2]-q.axis[2]*q.up[1],q.axis[2]*q.up[0]-q.axis[0]*q.up[2],q.axis[0]*q.up[1]-q.axis[1]*q.up[0]],Z),
   d=sub(p,q.grip),a=dot(d,q.axis),h=dot(d,q.up),l=dot(d,side);
 if(a<-.238||a>.30||Math.abs(h)>.67||Math.abs(l)>.223)return lit;
 const f=smooth(-.238,-.117,a)*(1-smooth(.211,.30,a)),lat=1-smooth(.074,.224,Math.abs(l)),r=sub(q.tip,p),rd=len(r),
  limb=(1-smooth(.194,.67,Math.abs(h)))*lat*f,
  glove=(1-smooth(.056,.196,len([d[0]*.87,d[1]*1.1,d[2]*.90])))*f,
  near=1-smooth(.16,.56,rd),facing=.24+.76*Math.max(0,dot(n,rd>.0001?r.map(v=>v/rd):ZERO)),
  metal=smooth(.32,.68,albedo[0])*smooth(.19,.62,albedo[1])*(1-smooth(.72,.93,albedo[2]/Math.max(.05,albedo[0]))),
  g=q.gain*near*facing*(.27*limb+.155*glove),
  tint=[.37,.63,.477].map((v,i)=>mix(v,[.78,.89,.608][i],metal*.60));
 return add(lit,tint.map((c,i)=>g*c*(.30+.68*albedo[i])));
}

