/* Native render sampler adapted from approved private R25 a804a66. No UI/RAF, camera, fixed target, or stage plate. */
/* Private Vovkulaka studio. R20 separates pelvis, thigh and cloth weighting without changing the motion track.
 * No match/health simulation and no shipped board.
 */
import * as live from './vovkulaka-poses\.js?v=r24-combat';
import {GUARD_PERIOD_R14} from './guard-r14\.js';
import {WALK_R14,gaitFootR14} from './gait-r14\.js?v=r21-gait';
import {vovkulakaCellDefinitions} from './vovkulaka-model-r13\.js?v=r13-fit';
import {applyRitualRegaliaR13} from './ritual-regalia-r13\.js?v=r13-fit';
import {sculptArmDefinitionsR16} from './arm-mesh-r16\.js';
import {sculptMuscleDefinitionsR17} from './muscle-r17\.js';
import {splitHeadNeckR18,writeHeadNeckR18} from './head-neck-r19\.js';
import {sculptManeDefinitionsR19} from './mane-r19\.js';
import {applyStarStyleR22} from './star-style-r22\.js?v=r22-forms';
import {makeHipThighPartR19,writeHipSkinnedR19,HIP_GROUP_R19} from './hip-thigh-r19\.js?v=r20-anchor';
import {connectedArmModelParts,writeArmSkinned} from './arm-skin-r16\.js?v=r16-arms-final';
import {makeHandDeformer} from './finger-flex-r9\.js';
import {writeHandSurface} from './hand-surface-r9\.js';
import {drawBloodRiteInk} from './blood-rite-forge.js?forgeRev=84a5b8b28de894e3af2f';
import {drawHuntBlade} from './combat-vfx-r24\.js?v=r24-combat';
import {drawHuntEyes24,EYE_LOCAL_R24} from './eye-vfx-r24\.js?v=r24-combat';
import {drawHuntAtmosphere} from './hunt-atmosphere-r23\.js?v=r23-embers';
import {drawStanceVFX25} from './stance-vfx-r25\.js?v=r25-forest';
import {drawWalkFX25} from './walk-vfx-r25\.js?v=r25-forest';
import {drawThirstVFX25,woundReveal25} from './thirst-vfx-r25\.js?v=r25-forest';
import {studioVFXGLSL,studioVFXOpacity} from './studio-shaders-r25\.js?v=r25-forest';
import {surfaceMaterialGLSL,surfaceMaterialCpu} from './vovkulaka-material-r13\.js?v=r13-fit';

export {studioVFXGLSL,studioVFXOpacity,surfaceMaterialGLSL,surfaceMaterialCpu};
export {live};
export const SCALE=.53;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const track=WALK_R14.displaySpeed, D=live.DURATIONS;
const Y=[0,1,0],Z=[0,0,1],X=[1,0,0];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),plus=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a,b=X)=>{const L=Math.hypot(...a);return L>1e-8?a.map(v=>v/L):b;};
const cssColor=hex=>typeof hex==='string'&&/^#[a-f0-9]{6}$/i.test(hex)?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255):[.73,.19,.19];
const transposeUV=(m,x,y,z,n=false)=>[0,1,2].map(j=>(n?0:m[12+j])+m[j]*x+m[j+4]*y+m[j+8]*z);

let output=new Float32Array(400000),n=0,footing=new Map(),topByRank=new Map();
let rank=1,clip='idle',thirst=false,showTarget=false,solo=false,DUMMY_DISTANCE=3;
let elapsed=0,shownFX=true;
const ident=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],jointNames=live.JOINTS??[];
function matrix(pose,name){
 const W=pose?.W;if(W?.[name]?.length===16)return W[name];
 if(Array.isArray(W)&&typeof name==='number')return W[name]??ident;
 if(Array.isArray(W)){const i=jointNames.findIndex(j=>(typeof j==='string'?j:j.n??j.name)===name);return i>=0?W[i]:ident;}
 return ident;
}
const connected=new Map();
function partsAt(r){
 if(!connected.has(r)){
  const full=applyRitualRegaliaR13(sculptMuscleDefinitionsR17(sculptArmDefinitionsR16(vovkulakaCellDefinitions(r),r),r),r);
  const {body,headNeck}=splitHeadNeckR18(applyStarStyleR22(sculptManeDefinitionsR19(full,r),r),r);
  const hip=makeHipThighPartR19(body);
  const originals=new Set(HIP_GROUP_R19);
  connected.set(r,[...connectedArmModelParts(r,body.filter(part=>!originals.has(part.joint))),hip,headNeck]);
 }
 return connected.get(r);
}
function offset(r){
 if(!footing.has(r)){
  const pose=live.sampleVovkulaka(r,'idle',0,0);let floor=Infinity,top=-Infinity;
  for(const a of partsAt(r)){
   if(a.headNeckR18){
    // Frame the actual blended skull/collar, not a rigid joint proxy.
    const shaped=new Float32Array(a.part.length);
    writeHeadNeckR18(a,pose,shaped,0,1,0);
    for(let i=1;i<shaped.length;i+=10){floor=Math.min(floor,shaped[i]);top=Math.max(top,shaped[i]);}
    continue;
   }
   const m=matrix(pose,a.joint),p=a.part;for(let i=0;i<p.length;i+=10)
     {const h=transposeUV(m,p[i],p[i+1],p[i+2])[1];floor=Math.min(floor,h);top=Math.max(top,h);}
  }
  const dy=Number.isFinite(floor)?Math.max(-.11,Math.min(.24,-floor*SCALE+.010)):0;footing.set(r,dy);topByRank.set(r,Number.isFinite(top)?referenceHeight(top*SCALE+dy):3.75);
 }return footing.get(r);
}
// Preserve the tested joint/impact coordinates, then apply one smooth,
 // grounded art-proportion transform to the entire rendered scene. Lengthens
 // the digitigrade lower silhouette, without translating floor contacts.
const LEG_LINE=1.38,LEG_LIFT=.315;
function referenceHeight(y){
 const u=clamp(y/LEG_LINE,0,1);
 return y+LEG_LIFT*(u+u*u-u*u*u);
}
function referenceProportions(v){
 const k=LEG_LIFT/LEG_LINE;
 for(let i=0;i<v.length;i+=10){
  const y=v[i+1];
  if(y<=0)continue;
  if(y>=LEG_LINE){v[i+1]=y+LEG_LIFT;continue;}
  const u=y/LEG_LINE,u2=u*u,j=1+k*(1+2*u-3*u2);
  v[i+1]=y+LEG_LIFT*(u+u2-u2*u);
  const a=v[i+3],b=v[i+4]/j,c=v[i+5],d=Math.sqrt(a*a+b*b+c*c);
  if(d>1e-8){const k=1/d;v[i+3]=a*k;v[i+4]=b*k;v[i+5]=c*k;}
 }
 return v;
}
function reserve(k){if(n+k<=output.length)return;const s=new Float32Array(Math.max(n+k,output.length*2));s.set(output);output=s;}
function vtx(p,no,co,e){reserve(10);output[n++]=p[0];output[n++]=p[1];output[n++]=p[2];output[n++]=no[0];output[n++]=no[1];output[n++]=no[2];output[n++]=co[0];output[n++]=co[1];output[n++]=co[2];output[n++]=e;}
function tri(a,b,c,co,e=0,other=null,no=null){const d=no??unit(cross(sub(b,a),sub(c,a)),Y);for(const [i,p] of [a,b,c].entries())vtx(p,d,other?.[i]??co,Array.isArray(e)?e[i]:e);}
function form(r,pose){
 const start=n,y0=offset(r);
 for(const a of partsAt(r)){
  if(a.headNeckR18){reserve(a.part.length);n=writeHeadNeckR18(a,pose,output,n,SCALE,y0);continue;}
  if(a.hipWeights){reserve(a.part.length);n=writeHipSkinnedR19(a,pose,output,n,SCALE,y0);continue;}
  if(a.armSkinR16){reserve(a.part.length);n=writeArmSkinned(a,pose,output,n,SCALE,y0);continue;}
  const p=a.part,m=matrix(pose,a.joint);
  if(a.joint==='RLowerArm'||a.joint==='LLowerArm'){
   const side=a.joint[0],h=pose.hands?.[side]??{curl:.44,spread:.40};
   reserve(p.length);n=writeHandSurface(p,makeHandDeformer(side,h),m,output,n,SCALE,y0);continue;
  }
  const [m0,m1,m2,,m4,m5,m6,,m8,m9,m10,,mx,my,mz]=m;
  reserve(p.length);
  for(let i=0;i<p.length;i+=10){
   const x=p[i],y=p[i+1],z=p[i+2],a0=p[i+3],a1=p[i+4],a2=p[i+5];
   output[n++]=(mx+m0*x+m4*y+m8*z)*SCALE;
   output[n++]=(my+m1*x+m5*y+m9*z)*SCALE+y0;
   output[n++]=(mz+m2*x+m6*y+m10*z)*SCALE;
   output[n++]=m0*a0+m4*a1+m8*a2;output[n++]=m1*a0+m5*a1+m9*a2;output[n++]=m2*a0+m6*a1+m10*a2;
   output[n++]=p[i+6];output[n++]=p[i+7];output[n++]=p[i+8];output[n++]=clamp(p[i+9]||0,0,.92);
  }
 }return (n-start)/30;
}
const scaled=p=>[p[0]*SCALE,p[1]*SCALE+offset(rank),p[2]*SCALE];
function target(loss=0){
 for(const b of live.trainingDummy?.(DUMMY_DISTANCE)??[]){
  if(loss>=.999&&!b.base)continue;
  const [x,y0,z]=b.c.map(v=>v*SCALE), raw=cssColor(b.col),y=b.base?y0:y0*(1-loss*.82),mul=b.base?1:1-loss*.99,
  [hx,hy,hz]=b.s.map(v=>v*SCALE*.5*mul),col=b.base?raw:raw.map((v,i)=>v*(1-loss*.43)+[.11,.02,.027][i]*loss),p=[
   [x-hx,y-hy,z-hz],[x+hx,y-hy,z-hz],[x+hx,y+hy,z-hz],[x-hx,y+hy,z-hz],
   [x-hx,y-hy,z+hz],[x+hx,y-hy,z+hz],[x+hx,y+hy,z+hz],[x-hx,y+hy,z+hz]];
  for(const [a,b,c,d] of [[1,0,3,2],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]]){
   tri(p[a],p[b],p[c],col);tri(p[a],p[c],p[d],col);
  }
 }
}
const huntTracks=new Map(),huntContacts=new Map(),eyeHistory=new Map();
const huntTags={atmosphere:2.04,cut:3.04,edge:4.04,ruby:5.04,mist:6.04,dust:7.04,thirst:8.04};
function emitVFX(a,b,c,rgb,opacity,mat){
 if(Math.max(...opacity)<.012)return;
 tri(a,b,c,rgb,opacity.map(x=>(huntTags[mat]??huntTags.edge)+.68*clamp(x,0,1)));
}
const needTarget=()=>showTarget&&(clip==='attack'||clip==='cast');
const hasThirst=()=>shownFX&&thirst&&needTarget();
function getFinish(variant,contacts){
 return hasThirst()&&((clip==='cast'&&contacts.length>=2)||(clip==='attack'&&(solo||variant===2)))?contacts.at(-1)??null:null;
}
function drawAmbient(t,pose,view,low){
 const start=n;
 if(clip==='idle'){
  const head=matrix(pose,'Head'),body=matrix(pose,'UpperTorso'),root=matrix(pose,'Root');
  drawStanceVFX25({t,period:GUARD_PERIOD_R14,rank,head:scaled(transposeUV(head,0,.435,1.555)),
   ground:[root[12]*SCALE,.019,root[14]*SCALE],back:scaled(transposeUV(body,0,1.55,-.89)),
   forward:unit(transposeUV(head,0,0,1,true),Z),view,emit:emitVFX,reduced:low});
 }else if(clip==='walk'){
  const sampleFeet=birth=>{
   const out={};for(const side of ['R','L']){const p=gaitFootR14(side,birth,rank).pad;out[side]=[p[0]*SCALE,.019,p[2]*SCALE];}
   return out;
  };
  drawWalkFX25({t:elapsed,period:WALK_R14.period,rank,view,emit:emitVFX,reduced:low,sampleFeet,groundY:.019,speed:track});
 }
 return {triangles:(n-start)/30,light:null};
}
function eyeSampler(variant){
 const key=clip+'/'+variant;
 if(!eyeHistory.has(key)){
  const end=D[clip]??1,steps=Math.ceil(end*90),frames=[];
  for(let i=0;i<=steps;i++){
   const h=matrix(live.sampleVovkulaka(3,clip,i/steps*end,variant),'Head');
   const points=EYE_LOCAL_R24.map(point=>scaled(transposeUV(h,...point)));
   points.forward=unit(transposeUV(h,0,0,1,true),Z);frames.push(points);
  }
  eyeHistory.set(key,{end,steps,frames});
 }
 const {end,steps,frames}=eyeHistory.get(key);
 return t=>{
  const z=clamp(t/end,0,1)*steps,i=Math.min(steps-1,Math.floor(z)),u=z-i,a=frames[i],b=frames[i+1];
  const points=a.map((p,j)=>plus(p,sub(b[j],p),u));points.forward=unit(plus(a.forward,sub(b.forward,a.forward),u),Z);return points;
 };
}
function combatFX(t,variant,pose,view,low,contacts){
 const start=n,cast=clip==='cast';
 const emit=emitVFX;
 if(cast){
  const head=matrix(pose,'Head'),root=matrix(pose,'Root');
  const mouth=scaled(transposeUV(head,0,.427,1.562)),forward=unit(transposeUV(head,0,0,1,true),Z);
  drawHuntAtmosphere({t,rank,head:mouth,ground:[root[12]*SCALE,.019,root[14]*SCALE],forward,view,emit,reduced:low});
  const first=contacts[0];
  if(first)drawBloodRiteInk({t,rank,center:[first.point[0]*SCALE,.019,first.point[2]*SCALE],impact:first.time,low,emit});
 }
 const key=[rank,clip,variant].join('/');
 if(!huntTracks.has(key))huntTracks.set(key,live.makeHuntNailTracks(rank,120,clip,variant));
 let light=drawHuntBlade({t,tracks:huntTracks.get(key),contacts,scale:SCALE,shift:offset(rank),view,emit,reduced:low,targetZ:DUMMY_DISTANCE,mode:clip,rank,variant});
 if(rank===3){
  let history;const sampleEyes=x=>(history??=eyeSampler(variant))(x);
  drawHuntEyes24({t,clip,variant,rank,scale:SCALE,shift:offset(rank),view,emit,reduced:low,sampleEyes});
 }
 if(hasThirst()){
  const body=matrix(pose,'UpperTorso'),head=matrix(pose,'Head');
  const thirstLight=drawThirstVFX25({t,variant,clip,rank,contacts,finish:getFinish(variant,contacts),chest:scaled(transposeUV(body,0,1.42,.99)),
   eyeRoot:scaled(transposeUV(head,0,1.0675,.681)),view,emit,reduced:low,scale:SCALE,targetZ:DUMMY_DISTANCE,duration:D[clip]});
  if(thirstLight)light=thirstLight;
 }
 if(light)light.position[1]=referenceHeight(light.position[1]);
 return {triangles:(n-start)/30,light};
}

export const skinDefinitions=r=>applyStarStyleR22(sculptManeDefinitionsR19(applyRitualRegaliaR13(sculptMuscleDefinitionsR17(sculptArmDefinitionsR16(vovkulakaCellDefinitions(r),r),r),r),r),r);
export const nativeFormHeight=r=>(offset(r),topByRank.get(r));
export const modelFooting=offset;
export {referenceHeight};
export function getContacts(r,c,v,d,on=true){
 if(!on||!['cast','attack'].includes(c))return [];
 const key=[r,c,v,d].join('/');
 if(!huntContacts.has(key))huntContacts.set(key,live.sampleVovkulakaContacts(r,c,0,v,d,true));
 return huntContacts.get(key);
}
let lastBodyKey='',lastBody=null,lastFxKey='',lastFx=null;
export function frameVovkulaka({r=1,c='idle',t=0,walkElapsed=t,variant=0,dist=3,targetOn=false,thirstOn=false,single=false,view=[0,.18,1],low=false,vfx=true,pose=live.sampleVovkulaka(r,c,t,variant)}={}){
 rank=r;clip=c;elapsed=walkElapsed;DUMMY_DISTANCE=dist;thirst=thirstOn;showTarget=targetOn;solo=single;shownFX=vfx;
 const contacts=getContacts(r,c,variant,dist,targetOn),finish=getFinish(variant,contacts);
 const bodyKey=[r,c,t,variant,dist,targetOn,thirstOn,finish?.time??-1].join('/');
 if(bodyKey!==lastBodyKey){
  n=0;form(r,pose);if(needTarget())target(woundReveal25(t,finish,D[c]));
  lastBody=referenceProportions(output.slice(0,n));lastBodyKey=bodyKey;
 }
 const fxKey=[bodyKey,...view,low,vfx,c==='walk'?walkElapsed:0].join('/');
 if(fxKey!==lastFxKey){
  n=0;const stage=!shownFX?null:['cast','attack'].includes(c)?combatFX(t,variant,pose,view,low,contacts):drawAmbient(t,pose,view,low);
  lastFx={soft:referenceProportions(output.slice(0,n)),light:stage?.light||null};lastFxKey=fxKey;
 }
 return {body:lastBody,...lastFx,contacts,finish,pose};
}
