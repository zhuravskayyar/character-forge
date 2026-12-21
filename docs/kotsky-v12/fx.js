import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {A,clamp,ease,beat,STAGE,BALANCE,waveHit,auraOn,inAttack,duration} from './rules.js?forgeRev=6811564c1045e3ac2532';
import {createAttackVFX,attackPoint} from './attack-vfx.js?forgeRev=841dcc8780efd3f7663d&v=10-guardian';
import {createRequiemVFX} from './requiem-vfx.js?forgeRev=69ed6810a10183a823c3';
import {createAuraVFX} from './aura-vfx.js?forgeRev=5e9a172d370dc6497950';
import {createFearVFX} from './fear-vfx.js?forgeRev=86e8fc2a48b8ea5d7a5e&v=12-fed-fire';
import {createFearForks,fearReaction} from './fear-react.js?forgeRev=67ae08f38df7e00876e1';

const v=()=>new T.Vector3(),matte=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:.1});
const box=new T.BoxGeometry(1,1,1);
const dummyMat=matte('#4c5456'),baseMat=matte('#333a3e'),wood=matte('#5b4336'),prong=matte('#a59780');
const EPS=1e-8;
function dummy(scene){
 const target=new T.Group();target.name='kotsky-target';scene.add(target);
 const top=new T.Group(),recoil=new T.Group(),upper=new T.Group();target.add(top);top.add(recoil);
 // Both hit and fear brace pivot at the actual contact; the post and feet
 // stay fixed. Shield shudder uses the same pivot so projectiles still hit it.
 recoil.name='kotsky-target-reaction';top.position.set(0,.79,-.178);
 upper.position.copy(top.position).multiplyScalar(-1);recoil.add(upper);
 const shieldTilt=new T.Group(),shield=new T.Group();shieldTilt.position.copy(top.position);upper.add(shieldTilt);
 shield.name='kotsky-target-shield';shield.position.copy(top.position).multiplyScalar(-1);shieldTilt.add(shield);
 function B(parent,x,y,z,w,h,d,m){
  const n=new T.Mesh(box,m);n.position.set(x,y,z);n.scale.set(w,h,d);n.castShadow=true;n.receiveShadow=true;parent.add(n);return n;
 }
 B(target,0,.055,0,.62,.11,.68,baseMat);B(target,0,.57,0,.123,1.05,.15,wood);
 B(upper,0,.99,0,.59,.19,.156,wood);B(upper,0,1.20,0,.26,.26,.22,dummyMat);
 B(shield,0,.75,-.10,.57,.45,.11,dummyMat);B(shield,0,.48,-.10,.40,.102,.11,dummyMat);
 for(const side of [-1,1]){B(shield,side*.26,.75,-.18,.047,.36,.065,prong);B(shield,side*.21,.515,-.18,.053,.16,.065,prong);}
 return {target,top,shield,recoil,shieldTilt};
}
export function makeFX(scene){
 const {target,top,shield,recoil,shieldTilt}=dummy(scene);
 const attack=createAttackVFX(T,scene),requiem=createRequiemVFX(T,scene),aura=createAuraVFX(T,scene,shield);
 const fear=createFearVFX(T,scene),forks=createFearForks(T,shield);
 // Inspectable native event anchors. The effects render their surfaces separately;
 // these do not add boxes, overlays, or duplicated hit geometry.
 const projectile=new T.Group(),contact=new T.Group(),opening=new T.Group();
 projectile.name='kotsky-projectile';contact.name='kotsky-contact';opening.name='kotsky-requiem-start';
 projectile.visible=contact.visible=opening.visible=false;scene.add(projectile,contact,opening);
 const lamp=new T.PointLight(0xff9b58,0,3.8,2);scene.add(lamp);
 const hand=v(),origin=v(),goal=v(),point=v(),tangent=v(),pathPrev=v(),pathNext=v(),chargeOrigin=v(),hitPoint=v(),heroGround=v();
 const s={hand,origin,goal,point,tangent,chargeOrigin,hitPoint,heroGround,fearRadius:BALANCE.aura.range*A,maxRadius:STAGE.castReach*A,phase:0,variant:0,side:1,reducedMotion:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false};
 s.flightAt=(out,u)=>attackPoint(out,origin,goal,clamp(u),s.variant);
 scene.userData.kotskyCanvasPaint=(ctx,project,pass)=>{
  let n=fear.paint?.(ctx,project,pass)??0;if(s.mode==='attack')n+=attack.paint?.(ctx,project,pass)??0;
  if(s.mode==='cast')n+=requiem.paint?.(ctx,project,pass)??0;
  if(s.auraOn){n+=aura.paint?.(ctx,project,pass)??0;n+=forks.paint?.(ctx,project,pass)??0;}
  return n;
 };
 function step(mode,t,rank,dist,actor,takeOrigin,hasTarget=true){
  const isAtk=mode==='attack',isCast=mode==='cast',canHit=hasTarget&&inAttack(dist);
  const cycle=Math.max(0,Math.floor((t+EPS)/BALANCE.interval)),phase=Math.max(0,t-cycle*BALANCE.interval);
  const variant=cycle%3,side=variant===1?-1:1,launch=STAGE.attackRelease,arrival=STAGE.attackLand;
  const afterLaunch=phase+EPS>=launch,ageA=phase-arrival;
  const shot=isAtk&&afterLaunch&&ageA< -EPS;
  const ageHitA=isAtk&&canHit&&ageA>=-EPS?Math.max(0,ageA):-1;
  const event=isCast?waveHit(rank,dist):null,ageQ=event?t-event.time:-1;
  const ageHitQ=event&&ageQ>=-EPS?Math.max(0,ageQ):-1;
  const age=ageHitA>=0?ageHitA:ageHitQ;
  const attackImpact=ageHitA>=0?1-ease(.021,.305,ageHitA):0;
  const castImpact=ageHitQ>=0?1-ease(.043,.39,ageHitQ):0;
  const castAge=isCast?(t+EPS>=STAGE.castRelease?Math.max(0,t-STAGE.castRelease):t-STAGE.castRelease):-1;
  const uCast=clamp(castAge/STAGE.castTravel);
  const castAlpha=castAge>=0&&isCast?(.52+.48*ease(0,.085,castAge))*(1-ease(.66,.97,castAge)):0;
  const prime=isAtk&&!afterLaunch?beat(phase,launch-.185,launch-.060,launch-.004,launch):0;
  const uFlight=shot?clamp((phase-launch)/(arrival-launch)):0;
  target.visible=hasTarget&&(isAtk||isCast||mode==='aura');target.position.z=dist*A;
  const debuff=target.visible&&auraOn(rank,dist);
  top.rotation.x=(attackImpact*.20+castImpact*.25)*Math.cos(age*7.2);
  top.rotation.z=attackImpact*(variant===1?-1:1)*.059*Math.cos(age*10.0);
  top.rotation.y=castImpact*.079*Math.cos(age*11.0);
  hand.copy(actor.origin());
  chargeOrigin.copy(actor.chargeOrigin?.()??hand);
  const ground=actor.fearOrigin?.();if(ground)heroGround.copy(ground);else heroGround.set(0,.018,0);
  hitPoint.set(0,.79,dist*A-.178);
  goal.set(0,.79,canHit?hitPoint.z:BALANCE.range*A);
  origin.copy(isAtk&&afterLaunch?(takeOrigin?.(cycle)||hand):hand);
  s.variant=variant;s.side=side;
  s.flightAt(point,uFlight);
  s.flightAt(pathPrev,uFlight-.0016);s.flightAt(pathNext,uFlight+.0016);
  tangent.subVectors(pathNext,pathPrev).normalize();
  projectile.visible=shot;projectile.position.copy(point);
  contact.visible=attackImpact>.01||castImpact>.01;contact.position.copy(hitPoint);
  opening.visible=castAlpha>.018;opening.position.copy(chargeOrigin);
  Object.assign(s,{mode,t,rank,dist,duration:duration(mode),variant,side,phase,shot,prime,uFlight,miss:!canHit,canHit,attackImpact,impactAge:age,castAge,uCast,castAlpha,castImpact,gather:isCast?(actor.gather??0):0,auraOn:debuff,charge:chargeOrigin});
  const brace=fearReaction(s);recoil.rotation.set(brace.rx,brace.ry,brace.rz);shieldTilt.rotation.set(brace.srx,brace.sry,brace.srz);
  attack.step(isAtk?s:null);requiem.step(isCast?s:null);fear.step(s);aura.step(s);forks.step(s);
  if(shot){lamp.color.set(0xe93047);lamp.position.copy(point);lamp.intensity=1.35*(1-.37*uFlight);}
  else if(prime>.001){lamp.color.set(0xc73553);lamp.position.copy(hand);lamp.intensity=prime*1.43;}
  else if(attackImpact>.001||castImpact>.001){lamp.color.set(castImpact>0?0xea644d:0xff5264);lamp.position.copy(hitPoint);lamp.intensity=(attackImpact+castImpact)*2.12;}
  else if(isCast){lamp.color.set(0xff653e);lamp.position.copy(chargeOrigin);lamp.intensity=(actor.gather??0)*2.1+castAlpha*1.2;}
  else lamp.intensity=0;
 }
 return {step,fireStats:fear.stats,anchors:{projectile,contact,opening,target,shield,recoil},diagnostics:()=>({mode:s.mode,attack:s.mode==='attack'&&(s.shot||s.prime>0||s.attackImpact>0),cast:s.mode==='cast'&&(s.gather>0||s.castAlpha>0),debuff:s.auraOn,fear:s.rank===3&&['attack','cast','aura'].includes(s.mode),variant:s.variant})};
}
