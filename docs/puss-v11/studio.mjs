/* Approved V11 playable pose transport, independent of the Forge renderer.
 * Source: private studio c4a692750a445a0514a5cee3900c70af7950d7e7.
 * Forge receives real joints and parts; the training opponent is not exported. */
import * as T from './assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {model,data,getRig,sample,duration,point,clipEvents} from './native-rig.mjs?forgeRev=58546303713905de7f5a&v=walk1';
import {createTailCape} from './tail-physics.mjs?forgeRev=629eb6470296a2d1c14d&v=walk1';
import {attackChainFrame,attackChainLayout,sampleAttackChain,chainedRapierAt} from './attack-chain.mjs?forgeRev=d2a3e9b66ee6ffe569ab';
import {createRapierPath} from './rapier-path.mjs?forgeRev=dbb3d51781d7123b0e6d';
import {createOpponentReaction,rivalReactionAt} from './opponent-motion.mjs?forgeRev=0c6642aa5d81e3ec4832';
import {planDuel,RIVAL_FIRST} from './duel-rules.mjs?forgeRev=c77d6d6cafff93c833c3';
import {duelistAt} from './duel-vfx.mjs?forgeRev=d94ba8064c5127d689ee';
export const HERO='pussInBoots',NEAR=1.47;
const recoveryDuration=.62,round=Math.round,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),mix=(a,b,k)=>a+(b-a)*k;
const smooth=k=>{const x=clamp(k,0,1);return x*x*(3-2*x)};
const fabricJoints=new Set(['Cape','CapeHem','Tails']);
export const rawModel=model;
export const exportModel=structuredClone(model);
export const fabricBindings=[];
for(let i=0;i<exportModel.parts.length;i++){
 const p=exportModel.parts[i];if(!fabricJoints.has(p.j))continue;
 const parent=p.j,n='PussFabric_'+i;fabricBindings.push({parent,n,key:p.n});
 exportModel.joints.push({n,p:parent,t:[0,0,0],q:[0,0,0,1],br:[0,0,0]});p.j=n;
}
exportModel.meta.version='11.0.1';exportModel.meta.source='approved V11';
exportModel.meta.skills.q.cooldown=40;
exportModel.meta.skills.q.retargetAgainstDuelistAtRank3=true;
exportModel.meta.skills.q.attacksOnly=true;
exportModel.meta.skills.p={id:'none',previewParry:true};
export const forgeData={...data,as:.8,p:'—',pt:'',
 qt:'Обидва атакують лише один одного. Тривалість 4 / 4,75 / 5,5 с. Єдиний переможець назавжди отримує +5 / +8 / +12 до атаки; за нічию бонусу немає.',
 e2:'Розділений бірюзовий камзол і широкополий капелюх.',
 e3:'Бордовий двопільний плащ, золотий наплічник і подвійний плюмаж.',
 notes:'Рапіра, три окремі бойові рухи і нативна пластика тканини. Один удар на 1,25 с. У кузні обирається результат постановчої дуелі, не результат гри.',
 ref:'./puss-v11/reference.webp?forgeRev=d46ec68325c01198890e'};
export function previewDuration(clip,rank,outcome='win'){
 return clip==='attack'?attackChainLayout(rank).total:clip==='cast'?planDuel(rank,outcome).duration+recoveryDuration:duration(clip,rank);
}
export function duelPoseFrame(t,rank,outcome){
 const d=planDuel(rank,outcome).duration,frame=duelistAt(Math.min(t,d),rank,outcome);
 frame.recovery=smooth((t-d)/recoveryDuration);return frame;
}
export function createPussStudio(){
 const hero=getRig(),foe=getRig(),history=getRig(),recoveryRig=getRig(),contactRig=getRig(),rivalContactRig=getRig(),heroContactRig=getRig();
 const cloth=createTailCape(model),rivalCloth=createTailCape(model),react=createOpponentReaction(foe),rapierPath=createRapierPath();
 const snapshots=new Map(),guards=new Map(),hitTargets=new Map(),rivalTargets=new Map();
 const inv=new T.Matrix4(),a=new T.Matrix4(),b=new T.Matrix4(),xv=new T.Vector3(),yv=new T.Vector3(),xs=new T.Vector3(),ys=new T.Vector3(),xq=new T.Quaternion(),yq=new T.Quaternion();
 function recover(puppet,readyClip,rank,variant,k){
  if(k<=0)return;const key=[readyClip,rank,variant].join('/');
  if(!snapshots.has(key))snapshots.set(key,sample(recoveryRig,readyClip,0,rank,variant).map(m=>m.slice()));
  const target=snapshots.get(key),W=puppet.W;
  if(k>=1){for(let i=0;i<target.length;i++)W[i]=target[i].slice();return;}
  const old=W.map(m=>m.slice());
  for(let i=0;i<old.length;i++){
   const p=puppet.J[i].pi;a.fromArray(old[i]);b.fromArray(target[i]);
   if(p>=0){a.premultiply(inv.fromArray(old[p]).invert());b.premultiply(inv.fromArray(target[p]).invert());}
   a.decompose(xv,xq,xs);b.decompose(yv,yq,ys);a.compose(xv.lerp(yv,k),xq.slerp(yq,k),xs.lerp(ys,k));
   if(p>=0)a.premultiply(inv.fromArray(W[p]));
   W[i]=a.toArray(W[i]);
  }
 }
 function previous(clip,t,rank,variant,aim,age=.145){
  const n=duration(clip,rank,variant),s=clip==='idle'||clip==='walk'?(t-age+n)%n:Math.max(0,t-age);
  const W=sample(history,clip,s,rank,variant,aim);
  return {age,root:W[history.jidx.Root].slice(12,15),hip:W[history.jidx.Hip].slice(12,15)};
 }
 function flex(puppet,solver,clip,t,rank,variant,aim,recovery,ready='cast'){
  const historyData=[previous(clip,t,rank,variant,aim)];
  const W=sample(puppet,clip,t,rank,variant,aim);recover(puppet,ready,rank,variant,recovery);
  if(recovery)for(const h of historyData){h.root=h.root.map((v,i)=>mix(v,W[puppet.jidx.Root][12+i],recovery));h.hip=h.hip.map((v,i)=>mix(v,W[puppet.jidx.Hip][12+i],recovery));}
  const dt=recovery>.98?0:t*(1-recovery);
  return solver.apply(W,puppet.jidx,rank,{clip:recovery>.98?ready:clip,t:dt,variant,history:recovery===1&&ready==='idle'?[previous('idle',0,rank,variant)]:historyData}).capeOffsets;
 }
 function attack(t,r){
  const frame=attackChainFrame(t,r),prev=sampleAttackChain(history,attackChainFrame(frame.clock-.145,r),r);
  const past={age:.145,root:prev[history.jidx.Root].slice(12,15),hip:prev[history.jidx.Hip].slice(12,15)};
  const W=sampleAttackChain(hero,frame,r);
  return [frame,cloth.apply(W,hero.jidx,r,{clip:'attack',t:frame.local,variant:frame.variant,history:[past],blend:frame.blend}).capeOffsets];
 }
 function parryAt(rank){
  if(rank<2)return undefined;
  if(!guards.has(rank)){const J=sample(contactRig,'cast',RIVAL_FIRST,rank);guards.set(rank,point(J[contactRig.jidx.Rapier],0,0,.39));}
  return guards.get(rank);
 }
 function rivalTarget(e,r){
  if(e.type==='parry')return parryAt(r);
  const key=r+'/'+e.time;
  if(!rivalTargets.has(key)){
   const W=sample(rivalContactRig,'cast',e.time,r);
   rivalTargets.set(key,point(W[rivalContactRig.jidx.Body],0,.235,.124));
  }
  return rivalTargets.get(key);
 }
 function heroTarget(e,r){
  const key=r+'/'+e.time;
  if(!hitTargets.has(key)){
   const W=sample(heroContactRig,'cast',e.time,r),m=W[heroContactRig.jidx.Rapier],a=point(m,0,0,.16),b=point(m,0,0,1.02),d=b[2]-a[2];
   const u=Math.abs(d)>.0001?clamp((1.34-a[2])/d,0,1):1;
   hitTargets.set(key,a.map((v,i)=>mix(v,b[i],u)));
  }
  return hitTargets.get(key);
 }
 const style=e=>e.type==='parry'?0:e.type==='counter'?2:e.i%3;
 const hitAt=v=>clipEvents('attack',1,v,NEAR,true)[0].time;
 function foeAim(e,rank,z){
  const p=rivalTarget(e,rank);return [-p[0]/.97,p[1]/.97,(z-p[2])/.97];
 }
 function foePose(frame,plan,t,z){
  const list=plan.strikes.filter(x=>x.actor==='rival'),e=list.findLast(x=>t>x.time-.39&&t<x.time+.405);
  let move=rivalReactionAt(plan,t),action=frame.targetClip,sec=frame.targetLocal,v=0,aim;
  if(move&&e){const blend=1-smooth((t-e.time+.21)/.15);for(const k of ['turn','bow','roll','yield','head','paw','back','wide','lift','magnitude'])move[k]*=blend;}
  if(e&&(frame.phase==='duel'||frame.phase==='windup')){
   action='attack';v=style(e);sec=hitAt(v)+t-e.time;aim=foeAim(e,plan.star,z);
  }else if(['attack','hit','idle'].includes(action)){action='idle';sec=t%duration('idle',1);}
  if(move?.kind==='fall'){const give=1-smooth((move.age-.09)/.082);for(const k of ['back','wide','lift'])move[k]*=give;}
  const distance=Math.min(...list.map(({time})=>Math.max(time-.39-t,t-time-.405,0)));
  const guard=action==='idle'?smooth(distance/.19):frame.recovery??0;
  const offsets=flex(foe,rivalCloth,action,clamp(sec||0,0,duration(action,1,v)),1,v,aim,frame.recovery,'idle');
  react(move,guard);
  return offsets;
 }
 let lastKey='',last;
 function frame(clip,time,rank,outcome='win',enabled=true,distance=NEAR){
  const isDuel=clip==='cast',isAtk=clip==='attack',t=clamp(time,0,previewDuration(clip,rank,outcome));
  const z=isDuel?NEAR:distance,valid=Boolean(enabled)&&z<=1.72;
  const key=[clip,t,rank,outcome,enabled,z].join('/');
  if(key===lastKey)return last;
  let poseFrame,offsets,rivalViewer,rivalOffsets,rivalWorld;
  if(isAtk){[poseFrame,offsets]=attack(t,rank);}
  else if(isDuel){
   const plan=planDuel(rank,outcome);
   poseFrame=duelPoseFrame(t,rank,outcome);
   offsets=flex(hero,cloth,poseFrame.clip,clamp(poseFrame.local,0,duration(poseFrame.clip,rank)),rank,0,undefined,poseFrame.recovery);
   if(valid){rivalOffsets=foePose(poseFrame,plan,Math.min(t,plan.duration),z);rivalViewer=foe;rivalWorld=[-.97,0,0,0, 0,.97,0,0, 0,0,-.97,0, 0,0,z,1];}
  }else{
   poseFrame={clip,local:t,recovery:0};
   offsets=flex(hero,cloth,clip,t,rank,0,undefined,0);
  }
  const m=hero.W[hero.jidx.Rapier],sockets={rapierBase:point(m,0,0,.16),rapierMid:point(m,0,0,.60),rapierTip:point(m,0,0,1.02),worldHero:[0,0,0],worldTarget:[0,0,z],parryContact:isDuel?parryAt(rank):undefined};
  const v=poseFrame.variant??0;
  if(isDuel){
   sockets.rapierAt=s=>rapierPath.at('cast',s,rank);
   sockets.rivalRapierAt=(s,e)=>{
    if(!e)return;const v=style(e),a=rapierPath.at('attack',hitAt(v)+s-e.time,1,v,foeAim(e,rank,z));
    const turn=p=>[-.97*p[0],.97*p[1],z-.97*p[2]];
    return a&&{base:turn(a.base),mid:turn(a.mid),tip:turn(a.tip)};
   };
  }
  if(isAtk)sockets.rapierAt=s=>chainedRapierAt(v,s,rank,d=>rapierPath.at('attack',d,rank,v));
  sockets.hitContactAt=(type,e)=>type==='parry'&&sockets.parryContact?sockets.parryContact:e?.actor==='rival'?rivalTarget(e,rank):e?.actor==='hero'?heroTarget(e,rank):[0,1.10,z-.13];
  if(isAtk)sockets.attack={time:poseFrame.local,hit:poseFrame.hit,variant:v};
  lastKey=key;return last={clip,time:t,star:rank,outcome,model,viewer:hero,poseFrame,sockets,rapierAt:sockets.rapierAt,rivalRapierAt:sockets.rivalRapierAt,attack:sockets.attack,offsets,capeOffsets:offsets,rivalViewer,rivalWorld,rivalOffsets,training:{enabled:Boolean(enabled),valid,distance:z}};
 }
 return {frame,model:exportModel};
}
export function applyExportPose(view,frame){
 const W=frame.viewer.W;
 for(let i=0;i<model.joints.length;i++)view.W[i]=W[i].slice();
 for(const j of fabricBindings){
  const i=view.jidx[j.n],p=view.jidx[j.parent],d=frame.offsets?.get(j.key),m=view.W[p].slice();
  if(d){m[12]+=d[0];m[13]+=d[1];m[14]+=d[2];}
  view.W[i]=m;
 }
 return view.W;
}
