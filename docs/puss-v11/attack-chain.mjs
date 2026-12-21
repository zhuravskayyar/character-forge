/* Private studio: continuous, random-access attack reel. Only the neutral bookends
   are shortened. The two sides of each splice remain in motion at native speed. */
import * as THREE from './assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {getRig,sample,duration,point,clipEvents} from './native-rig.mjs?forgeRev=58546303713905de7f5a';
import {pinFencingAnkles} from './footwork.mjs?forgeRev=5db81197dc979ff9f0b4';
import {RAPIER_SAMPLE_HZ} from './rapier-path.mjs?forgeRev=dbb3d51781d7123b0e6d';
import {ATTACK_PERIOD} from './duel-rules.mjs?forgeRev=c77d6d6cafff93c833c3';
const EARLY=[.153,.201,.122],OVERLAP=.067,EXIT_AFTER_HIT=.347;
export const ATTACK_CONTACT_PERIOD=ATTACK_PERIOD;
const LOOP=3*ATTACK_CONTACT_PERIOD,EXACT=.075,RAMP=.12;
const layouts=new Map(),clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const wrap=(t,D)=>(t%D+D)%D,curve=u=>u*u*(3-2*u);

// Integral of a positive speed curve: 1× at both contacts, cosine ease to a
// flowing slower middle. Stretch the already-moving anticipation/recovery, not
// a duplicated rest frame. This preserves the raw hit-speed and each cut shape.
function sourceAdvance(t,gap){
 const T=ATTACK_CONTACT_PERIOD;
 if(t<=0)return 0;
 if(t>=T)return gap;
 if(t>T*.5)return gap-sourceAdvance(T-t,gap);
 if(t<=EXACT)return t;
 const speed=(gap-2*EXACT-RAMP)/(T-2*EXACT-RAMP);
 const q=t-EXACT;
 if(q<RAMP)return EXACT+((1+speed)*q+(1-speed)*RAMP/Math.PI*Math.sin(Math.PI*q/RAMP))*.5;
 return EXACT+(1+speed)*RAMP*.5+speed*(q-RAMP);
}
function displayAdvance(x,gap){
 if(x<=0)return 0;
 if(x>=gap)return ATTACK_CONTACT_PERIOD;
 let lo=0,hi=ATTACK_CONTACT_PERIOD;
 for(let i=0;i<34;i++){const m=(lo+hi)*.5;if(sourceAdvance(m,gap)<x)lo=m;else hi=m;}
 return (lo+hi)*.5;
}
export function attackChainLayout(rank){
 if(!layouts.has(rank)){
  let sourceTotal=0;
  const raw=EARLY.map((entry,variant)=>{
   const sourceHit=clipEvents('attack',rank,variant,1.47,true).find(e=>e.type==='hit').time;
   const sourceLength=duration('attack',rank,variant),exit=sourceHit+EXIT_AFTER_HIT;
   const sourceStart=sourceTotal,span=exit-entry;sourceTotal+=span;
   return {variant,entry,exit,sourceLength,sourceHit,sourceStart,sourceEnd:sourceTotal,contact:sourceStart+sourceHit-entry,span};
  });
  const contacts=raw.map(x=>x.contact),gaps=contacts.map((x,i)=>(contacts[i+1]??contacts[0]+sourceTotal)-x);
  // Start at the original 2→0 bridge midpoint, not on a cut or a frozen guard.
  const first=ATTACK_CONTACT_PERIOD-displayAdvance(sourceTotal-contacts[2],gaps[2]);
  const displayForSource=s=>{
   const round=Math.floor((s-contacts[0])/sourceTotal),x=s-round*sourceTotal;
   const i=x>=contacts[2]?2:x>=contacts[1]?1:0;
   return first+round*LOOP+i*ATTACK_CONTACT_PERIOD+displayAdvance(x-contacts[i],gaps[i]);
  };
  const sourceForDisplay=t=>{
   const q=(t-first)/ATTACK_CONTACT_PERIOD,nearest=Math.round(q);
   const k=Math.abs(q-nearest)<1e-12?nearest:Math.floor(q),round=Math.floor(k/3),i=k-round*3;
   return contacts[i]+round*sourceTotal+sourceAdvance(t-(first+k*ATTACK_CONTACT_PERIOD),gaps[i]);
  };
  const segments=raw.map((a,i)=>{
   const start=i===0?0:displayForSource(a.sourceStart),end=i===2?LOOP:displayForSource(a.sourceEnd);
   const contactTime=first+i*ATTACK_CONTACT_PERIOD;
   return {...a,start,end,length:end-start,hit:contactTime-start,contactTime};
  });
  layouts.set(rank,{segments,total:LOOP,sourceTotal,sourceForDisplay,displayForSource});
 }
 return layouts.get(rank);
}
function poseAtSource(t,rank,iHint){
 const {segments,sourceTotal}=attackChainLayout(rank);
 const clock=t>=0&&t<sourceTotal?t:wrap(t,sourceTotal);
 const i=iHint??segments.findIndex(x=>clock<x.sourceEnd),a=segments[i];
 const local=a.entry+clock-a.sourceStart;
 const prev=segments[(i+2)%3],next=segments[(i+1)%3],left=clock-a.sourceStart,right=a.sourceEnd-clock;
 let blend;
 if(left<OVERLAP)blend={from:prev.variant,tFrom:prev.exit+left,to:a.variant,tTo:local,k:curve((left+OVERLAP)/(2*OVERLAP))};
 else if(right<OVERLAP)blend={from:a.variant,tFrom:local,to:next.variant,tTo:next.entry-right,k:curve((OVERLAP-right)/(2*OVERLAP))};
 return {a,local,blend};
}
export function attackChainFrame(t,rank){
 const {segments,total,sourceForDisplay,sourceTotal}=attackChainLayout(rank),clock=t>=0&&t<total?t:wrap(t,total);
 const i=segments.findIndex(x=>clock<x.end),p=poseAtSource(clamp(sourceForDisplay(clock),0,sourceTotal-1e-13),rank,i);
 // Suppress sub-picosecond arithmetic error at exact strikes; timed FX and
 // collision should both switch on at this cadence anchor, never one frame late.
 const local=Math.abs(clock-p.a.contactTime)<1e-12?p.a.sourceHit:p.local;
 const since=local-p.a.sourceHit;
 return {clip:'attack',local,variant:p.a.variant,hit:p.a.sourceHit,clock,blend:p.blend,targetClip:since>=0&&since<.33?'hit':'idle',targetLocal:Math.max(0,since),cameraKick:0};
}
const source=getRig(),nextRig=getRig(),tipRig=getRig();
const inv=new THREE.Matrix4(),aM=new THREE.Matrix4(),bM=new THREE.Matrix4(),parent=new THREE.Matrix4();
const ap=new THREE.Vector3(),bp=new THREE.Vector3(),as=new THREE.Vector3(),bs=new THREE.Vector3(),aq=new THREE.Quaternion(),bq=new THREE.Quaternion();
export function sampleAttackChain(puppet,frame,rank,legacy=false){
 const x=frame.blend;
 if(!x)return sample(puppet,'attack',frame.local,rank,frame.variant,undefined,legacy);
 const A=sample(source,'attack',x.tFrom,rank,x.from,undefined,legacy),B=sample(nextRig,'attack',x.tTo,rank,x.to,undefined,legacy),W=puppet.W;
 for(let i=0;i<puppet.J.length;i++){
  const p=puppet.J[i].pi;
  aM.fromArray(A[i]);bM.fromArray(B[i]);
  if(p>=0){aM.premultiply(inv.fromArray(A[p]).invert());bM.premultiply(inv.fromArray(B[p]).invert());}
  aM.decompose(ap,aq,as);bM.decompose(bp,bq,bs);
  aM.compose(ap.lerp(bp,x.k),aq.slerp(bq,x.k),as.lerp(bs,x.k));
  if(p>=0)aM.premultiply(parent.fromArray(W[p]));
  W[i]=aM.toArray(W[i]??[]);
 }
 // Incoming anticipation finishes its blend before the next planted boot takes a step.
 // Until then use the departing boot from that actual, continuously sampled recovery.
 pinFencingAnkles(W,puppet.jidx,puppet.pose,[A[puppet.jidx.BootR],A[puppet.jidx.BootL]]);
 return W;
}
const trailCache=new Map();
export function chainedRapierAt(variant,t,rank,fallback){
 // The FX asks in raw native local seconds, so read directly from the same
 // source-space bridge. Applying the display retime twice would detach the wake.
 const {segments,sourceTotal}=attackChainLayout(rank),s=segments[variant],D=s.exit+OVERLAP;
 if(t<s.entry-OVERLAP||t>D)return fallback(t);
 const clock=s.sourceStart+t-s.entry,f=poseAtSource(clock,rank);
 if(!f.blend)return fallback(t);
 const tick=Math.round(wrap(clock,sourceTotal)*RAPIER_SAMPLE_HZ),key=rank+'/'+tick;
 if(trailCache.has(key))return trailCache.get(key);
 const p=poseAtSource(tick/RAPIER_SAMPLE_HZ,rank),W=sampleAttackChain(tipRig,{...p,variant:p.a.variant},rank),m=W[tipRig.jidx.Rapier];
 const value={base:point(m,0,0,.16),mid:point(m,0,0,.60),tip:point(m,0,0,1.02)};
 if(trailCache.size>1200)trailCache.delete(trailCache.keys().next().value);
 trailCache.set(key,value);return value;
}
