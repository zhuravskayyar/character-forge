// Scene assembly and deterministic VFX preview clocks; no live combat rules here.
import {createRusalka} from './model.js?forgeRev=e0bf2aa8cafd1bdb896f&v=bog-water';
import {createHairClearance} from './modules/hair-clearance.js?forgeRev=02d596878a4111f435f8&v=water-arrow';
import {createMermaidTail} from './modules/mermaid-tail.js?forgeRev=af6961c70d441cee49be&v=water-arrow';
import {createMarsh} from './modules/marsh.js?forgeRev=33df1e6cef72bedbab19&v=flowing-pool';
import {createWetTrail} from './modules/marsh-wet-trail.js?forgeRev=32aa7157a8d84aafcdf9&v=flowing-pool';
import {createLocomotion,throwTiming} from './modules/locomotion.js?forgeRev=52fd84303ba28af1b63e&v=reed-thorn';
import {createReedStem} from './modules/reed-geometry.js?forgeRev=1d0152fe06bcd3e373c5&v=reed-thorn';
import {createReedFlight} from './modules/reed-flight.js?forgeRev=b96fd367186b31ff4d88&v=reed-thorn';
import {createReedBranches} from './modules/reed-branches.js?forgeRev=56a0d6aab9ffaaf48bb4&v=reed-thorn';
import {createReedImpact} from './modules/reed-impact.js?forgeRev=fa3bad99032713950ec8&v=reed-thorn';
import {createUltBreath} from './modules/ult-breath.js?forgeRev=d3ff9371d624e859069f&v=moonlit-tide';
import {createUltBasin} from './modules/ult-basin.js?forgeRev=713757921c74343ddaf2&v=floating-song';
import {createFloatingAura} from './modules/ult-floating-aura.js?forgeRev=e5fdc98f5e7b1ba49d87&v=floating-song';
import {createUltCurrents} from './modules/ult-currents.js?forgeRev=61d4a88ccb2dbdc9a5e3&v=moonlit-tide';
import {createUltAfterglow} from './modules/ult-afterglow.js?forgeRev=118dad47ef8bea3d2dff&v=moonlit-tide';
import {createTargetVfx} from './modules/vfx-targets.js?forgeRev=57f72bc550e5dcc812b3&v=moonlit-tide';
import {createMaterialVfx} from './modules/vfx-materials.js?forgeRev=1db274c5f676372038c2&v=moonlit-tide';

const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const reedReach=3;
export const timings=Object.freeze({attack:throwTiming.cycle,release:throwTiming.release,flight:.40,song:9.4,cast:1,sustain:7});
const releaseTime=timings.attack*timings.release;

export function createCrawler(T,data){
 const rig=createRusalka(T,data),{root,joints}=rig;
 const tail=createMermaidTail(T,root,joints),hair=createHairClearance(T,rig),
       marsh=createMarsh(T,root,joints),wetTrail=createWetTrail(T,root),locomotion=createLocomotion(T,root,joints);
 const fx=new T.Group();fx.name='Бойові ефекти · прев’ю';root.add(fx);
 const systems={
  bolt:createReedFlight(T,fx),split:createReedBranches(T,fx),impact:createReedImpact(T,fx),
  basin:createUltBasin(T,fx),aura:createFloatingAura(T,fx),currents:createUltCurrents(T,fx),breath:createUltBreath(T,fx),afterglow:createUltAfterglow(T,fx),
  targets:createTargetVfx(T,fx),material:createMaterialVfx(T,rig)
 };
 const stem=createReedStem(T);fx.add(stem.group);stem.group.name='Очерет у долоні / на мілководді';
 const point=(...args)=>new T.Vector3(...args);
 const targets=[point(.13,.33,2.37),point(.92,.34,1.83),point(-.94,.31,1.76),point(.96,.34,2.57)];
 const songTargets=[point(.13,.33,1.93),point(.91,.34,1.65),point(-.87,.31,1.58),point(.93,.34,2.13)];
 const defaultTargets=targets.map(p=>p.z), defaultSong=songTargets.map(p=>p.z);
 // Keep the carved targets where the training slider put them. A missed reed
 // still travels, but never snaps to a distant target or peels tracking fibres.
 const flightTarget=targets[0].clone();
 let practice=true, reachable=true, lastTraining=null;
 function setTraining(enabled=true,cells=3){
   practice=!!enabled;
   const requested=clamp(Number(cells)||reedReach,.5,4.2);
   reachable=requested<=reedReach;
   const shift=(requested-reedReach)*.65;
   if(lastTraining===shift)return;
   lastTraining=shift;
   targets.forEach((v,i)=>{v.z=Math.max(.65,defaultTargets[i]+shift);});
   songTargets.forEach((v,i)=>{v.z=Math.max(.58,defaultSong[i]+shift);});
   flightTarget.copy(targets[0]);
   if(!reachable)flightTarget.z=defaultTargets[0];
   releaseDirection.copy(flightTarget).sub(releaseOrigin).normalize();
 }
 const releaseOrigin=point(),origin=point(),muzzle=point(),mouth=point(),palm=point(),wrist=point(),scoop=point(),mouthForward=point();
 const palmOffset=point(0,-.015,.058),lipOffset=point(.004,-.126,.196);
 const upLip=point(),lowLip=point(),tmp=point(),forward=point(0,0,.2), pickup=point(),releaseDirection=point(),stemDirection=point();
 const plantedDirection=point(.17,1,.24).normalize(),unitZ=point(0,0,1);
 const pickupPhase=throwTiming.scoop??.095;
 const handPoint=out=>{
  joints.digitL1Tip.getWorldPosition(out);joints.digitL0Tip.getWorldPosition(tmp);
  return root.worldToLocal(out.lerp(tmp,.5));
 };
 const waist=point();
 const attack={p:0,age:0,launched:false,progress:0},song={p:0,age:0,casting:false,active:false,fade:0};
 for(const crest of tail.wake.children)crest.visible=false; // surface crests now live on the marsh sheet
 const tailContact={position:tail.wake.position,active:false,lift:0,u:0,sign:0};
 const impacts=[],impactStates=targets.map((position,index)=>({position,index,age:0}));
 const fxState={t:0,mode:'crawl',attack:null,song:null,songActing:null,throwActing:null,origin,muzzle,mouth,mouthForward,palm,wrist,scoop,targets,flightTarget,hasReedTarget:true,impacts,rank:1,releaseDirection,waist};
 locomotion.update(pickupPhase*throwTiming.cycle,'attack');handPoint(pickup);scoop.copy(pickup);scoop.y=.016;
 locomotion.update(releaseTime,'attack');handPoint(releaseOrigin);
 releaseDirection.copy(targets[0]).sub(releaseOrigin).normalize();

 function poseStem(p,launched){
  const planted=p<=pickupPhase||launched;
  const scale=launched?smooth((p-.83)/.145):1;
  stem.group.visible=scale>.002;
  if(!stem.group.visible)return;
  stem.group.scale.setScalar(scale);
  stem.group.position.copy(planted?pickup:muzzle);
  if(launched)stem.group.position.y-=.036*(1-scale);
  if(planted){
   const bend=Math.sin(p*Math.PI*4)*smooth(Math.abs(p-pickupPhase)*7)*.035;
   stemDirection.copy(plantedDirection);stemDirection.x+=bend;stemDirection.normalize();
  }else{
   // The reed pulls away upright, leans with the collecting hand, then settles
   // along the same axis used by the first rendered flight frame.
   tmp.copy(muzzle).sub(wrist).normalize();tmp.y=Math.max(.10,tmp.y+.22);tmp.normalize();
   stemDirection.copy(plantedDirection).lerp(tmp,smooth((p-pickupPhase)/.16)).normalize();
   stemDirection.lerp(releaseDirection,smooth((p-.26)/.18)).normalize();
  }
  stem.group.quaternion.setFromUnitVectors(unitZ,stemDirection);
 }

 function update(seconds,mode='crawl',rank=1){
  const t=Math.max(0,Number(seconds)||0),debug=locomotion.update(t,mode);
  fxState.hasReedTarget=practice&&reachable;fxState.t=t;fxState.mode=mode;fxState.targets=mode==='song'?songTargets:targets;fxState.rank=clamp(Math.trunc(Number(rank)||1),1,3);
  rig.setRank(fxState.rank);hair.update();
  const fin=tail.update(t,mode,debug,fxState.rank);
  tailContact.active=Boolean(fin.active&&tail.wake.visible);tailContact.u=fin.u;tailContact.lift=fin.lift;tailContact.sign=fin.sign;
  root.worldToLocal(joints.pelvis.getWorldPosition(waist));
  debug.scoopPoint=scoop;marsh.update(t,mode,debug,tailContact);
  debug.marshFlow=marsh.water.userData.flow;wetTrail.update(t,mode,debug,waist);
  fxState.attack=fxState.song=null;fxState.songActing=debug.songActing??null;fxState.throwActing=debug.throwActing??null;impacts.length=0;stem.group.visible=false;fx.visible=mode==='attack'||mode==='song';
  if(mode==='attack'){
   const k=t%timings.attack;attack.p=k/timings.attack;attack.age=k-releaseTime;
   attack.launched=attack.age>=-1e-10;attack.progress=clamp(attack.age/timings.flight);
   handPoint(muzzle);root.worldToLocal(joints.handL.localToWorld(palm.copy(palmOffset)));root.worldToLocal(joints.handL.getWorldPosition(wrist));origin.copy(attack.launched?releaseOrigin:muzzle);fxState.attack=attack;poseStem(attack.p,attack.launched);
   if(attack.launched&&fxState.hasReedTarget){
    for(let i=0;i<=fxState.rank;i++){
     const hit=impactStates[i],age=attack.age-timings.flight;
     if(age>=0&&age<.67){hit.age=age;impacts.push(hit);}
    }
   }
  }else if(mode==='song'){
   const k=t%timings.song; song.p=k/timings.song;song.age=k-1;
   song.casting=k<1;song.active=k>=1&&k<8;
   song.fade=k<1?smooth(k):k<8?1:1-smooth((k-8)/1.20);
   if(joints.upperLip&&joints.lowerLip){
    joints.upperLip.getWorldPosition(upLip);joints.lowerLip.getWorldPosition(lowLip);
    root.worldToLocal(mouth.copy(upLip).lerp(lowLip,.5));
   }else root.worldToLocal(joints.head.localToWorld(mouth.copy(lipOffset)));
   root.worldToLocal(joints.head.localToWorld(mouthForward.copy(forward))).sub(root.worldToLocal(joints.head.getWorldPosition(tmp))).normalize();
   origin.copy(mouth);muzzle.copy(mouth);fxState.song=song;
  }
  for(const name of ['basin','aura','currents','targets','bolt','split','impact','breath','afterglow','material'])systems[name].update(fxState);
  if(!practice)systems.targets.group.visible=false;
  root.updateMatrixWorld(true);return debug;
 }
 function dispose(){stem.dispose();for(const system of Object.values(systems))system.dispose();root.remove(fx);tail.dispose();wetTrail.dispose();rig.dispose();marsh.dispose()}
 update(0);return {...rig,tail,marsh,wetTrail,water:marsh.water,fx,fxState,systems,stem,contacts:marsh.contacts,gait:locomotion.gait,setTraining,update,dispose};
}
