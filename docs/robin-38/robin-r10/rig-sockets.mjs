/* Single physical socket contract for R10 mesh, ammunition and rig.
 * Coordinates are local to the same body/chest frame as the costume. No timers,
 * rack state, clip look-ahead or collision defaults live in these helpers. */
import {bodyBases} from '../robin-r7/body.mjs?forgeRev=7b78c295d85148c1a10d';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n);
const sum=(a,b,n)=>add(a,mul(b,n)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a,fb=Y)=>{const l=Math.hypot(...a);return l>1e-8?mul(a,1/l):fb};
const at=(anchor,v)=>{const b=anchor.basis;return [0,1,2].map(i=>anchor.origin[i]+v[0]*b[0][i]+v[1]*b[1][i]+v[2]*b[2][i])};
function basisUp(dir){const y=unit(dir),x=unit(cross(y,Math.abs(y[2])>.94?X:Z),X);return [x,y,unit(cross(x,y),Z)]}
function arrowBasis(axis){const d=mul(axis,-1),z=unit(cross(d,Z),Z);return [d,unit(cross(z,d),Y),z]}
export const SHAFT_LENGTH=.99;
export const SLOT_PULL=.145;
export function quiverSockets(rank,q,anchors=bodyBases(q)){
 const rankN=Math.max(1,Math.min(3,rank)),a=anchors.torso;
 const z=(rankN-1)*-.034;
 // Narrow back-mounted shell; broad side guide breaks the outer lip so a
 // short upward pull frees the ready arrow before an outward swing.
 const origin=at(a,[-.428,1.236,-.559+z]),rim=at(a,[-.440,2.184,-.327+z]);
 const axis=unit(sub(rim,origin));
 const basis=basisUp(axis);
 const mountBasis=[basis[0],mul(axis,Math.hypot(...sub(rim,origin))/.957),basis[2]];
 const rack=[];
 const readyMouth=sum(sum(rim,basis[0],-.132),basis[2],.013);
 for(let i=0;i<rankN+2;i++){
  const slotX=i===0?-.132:([0,.045,-.045,.02,-.023][i]);
  const slotZ=i===0?.013:([0,.017,.024,-.043,-.043][i]);
  const mouth=sum(sum(rim,basis[0],slotX),basis[2],slotZ);
  const stackAxis=i===0?axis:unit(sum(sum(axis,basis[0],(i%2?.031:-.028)),basis[2],(i<3?.025:-.03)));
  const tail=sum(mouth,stackAxis,i===0?.162:((i%2?.148:.21)+rankN*.015));
  const tip=sum(tail,stackAxis,-SHAFT_LENGTH);
  rack.push({index:i,slotIndex:i,mouth,tail,nock:tail,grab:tail,tip,shaftTip:tip,axis:stackAxis,
    origin:tip,basis:arrowBasis(stackAxis),lift:SLOT_PULL});
 }
 return {origin,rim,mouth:rim,readyMouth,axis,basis:mountBasis,
  rack,selected:0,slotIndex:0,nock:rack[0].tail,grab:rack[0].tail,
  shaftTip:rack[0].tip,extractLength:SLOT_PULL};
}
export function bowSockets(rank,q){
 const b=q.bow;if(!b)return null;if(Number.isFinite(b.tipScale))return b;
 const rankN=Math.max(1,Math.min(3,rank));
 const m=rankN===1?1.235:rankN===2?1.235:1.215;
 // Physical growth localized to the limbs. Preserve exact grip, shoulder,
 // nock, arrow trajectory, charge and release times from existing motion.
 const up=b.up,span=Math.max(0,sub(b.upper,b.lower).reduce((s,v,i)=>s+v*up[i],0));
 const delta=span*(m-1)*.5;
 const growth=q.walkCarry ? add(up,mul(b.lateral,.042)):up;
 const upper=sum(b.upper,growth,delta),lower=sum(b.lower,up,-delta);
 return {...b,upper,lower,tipScale:m};
}
