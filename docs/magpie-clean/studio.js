/* Approved Magpie atelier. All time, rank, camera and user input belong to Character Forge. */
import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {nativeMagpie} from './forge-native.js?forgeRev=82014bc2326182651462';
import {polishMagpieModel} from './model-polish.js?forgeRev=2cac4922cbc6d363e718';
import {createMagpieTargets} from './combat-targets.js?forgeRev=ef1010c0f9629a7bf9d4';
import {createCombatShot,shotWindow} from './combat-shot.js?forgeRev=90678418793d38a22c11';
import {createMagpieWaveVFX} from './combat-wave-vfx.js?forgeRev=c77f7693674abfb477ae';
import {createMagpieGraveVFX} from './combat-grave-vfx.js?forgeRev=a41b873b6495d5209b72';
export const ID='magpie',SOURCE='f4c599b63022c6118c936c8dfccf971c26b39047',stature=1.19;
export function createStudio(){
 const rig=polishMagpieModel(nativeMagpie({dazzleStance:true,showCombat:true})),data={...rig.data,
 colors:['#282635','#454053','#654770','#eee3d7','#9c75a9','#c781e1','#564047','#aa8998'],ref:'./magpie-clean/forms.webp?forgeRev=e76cc9f976533fc2cfc0',
 notes:'Три послідовні атаки з посоха. Тіньова хвиля перестрибує між союзниками, а Хрест життя захищає від смертельного удару.'};
 const times=Object.fromEntries(rig.meta.animations.map(c=>[c,rig.duration(c)])),dur=c=>(times[c]??1.2)*(c==='attack'?3:1);
 const meta={...rig.meta,version:'5.0.0',source:SOURCE,deathEffect:'voxel_fracture_v1'};
 const scale=v=>v.map(k=>k*stature);
 const model={joints:rig.joints.map(j=>({...j,t:scale(j.t)})),parts:rig.parts.map(p=>({...p,c:scale(p.c),s:scale(p.s)})),
 baseEuler:Object.fromEntries(rig.joints.map(j=>[j.n,j.br??[0,0,0]])),meta};
 const scene=new T.Scene(),carrier=new T.Group();scene.add(carrier);carrier.name='Сорока-білобока · ритуальний посох';
 const W=new T.Matrix4(),result=new T.Matrix4(),S=new T.Matrix4().makeScale(stature,stature,stature),o=new T.Object3D(),col=new T.Color(),cube=new T.BoxGeometry(1,1,1),idx=rig.viewer.jidx;
 const mats=[new T.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:.055}),new T.MeshBasicMaterial({color:0xffffff})];
 const batches=mats.map((mat,k)=>{
   const list=rig.parts.filter(p=>Number(p.em>.38)===k).map(p=>{o.position.set(...p.c);o.scale.set(...p.s);o.updateMatrix();return {p,local:o.matrix.clone(),joint:idx[p.j]};});
   const mesh=new T.InstancedMesh(cube,mat,list.length);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.name=k?'crystals':'plumage';mesh.count=0;carrier.add(mesh);return {list,mesh,active:[]};
 });
 const targets=createMagpieTargets({THREE:T,scene:carrier}),shot=createCombatShot({THREE:T,scene:carrier}),wave=createMagpieWaveVFX({THREE:T,scene:carrier}),grave=createMagpieGraveVFX({THREE:T,scene:carrier});
 const origin=new T.Vector3(),direction=new T.Vector3(0,0,1),staffTip=new T.Vector3(),handTip=new T.Vector3(),launchTip=new T.Vector3(),miss=new T.Vector3();
 let rank=0,poses,launchKey='';
 function frame(c,t,r){
  const duration=times[c]??1.2;t=Math.max(0,Math.min(dur(c),t));
  const cycle=c==='attack'?Math.min(2,Math.floor(t/duration+1e-10)):0,elapsed=Math.max(0,t-duration*cycle),variation=cycle+1,release=rig.fire(c,variation);
  const k=[c,r,variation].join('/');
  if((c==='attack'||c==='cast')&&k!==launchKey){const hit=rig.poseAt(c,release,r,variation);launchTip.setFromMatrixPosition(W.fromArray(hit[idx.Crystal])).multiplyScalar(stature);launchKey=k;}
  poses=rig.poseAt(c,elapsed,r,variation);
  if(r!==rank){rank=r;for(const b of batches){b.active=b.list.filter(n=>n.p.st[0]<=r&&r<=n.p.st[1]);b.mesh.count=b.active.length;for(let i=0;i<b.active.length;i++)b.mesh.setColorAt(i,col.set(b.active[i].p.col));if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true;}}
  for(const b of batches){for(let i=0;i<b.active.length;i++){const n=b.active[i];W.fromArray(poses[n.joint]);result.multiplyMatrices(W,n.local).premultiply(S);b.mesh.setMatrixAt(i,result);}b.mesh.instanceMatrix.needsUpdate=true;}
  staffTip.setFromMatrixPosition(W.fromArray(poses[idx.Crystal])).multiplyScalar(stature);
  handTip.setFromMatrixPosition(W.fromArray(poses[idx.WingTipR])).multiplyScalar(stature);
  return {c,t,r,variation,cycle,elapsed,release,duration,hitTime:c==='attack'?shotWindow(duration,release).impact:c==='cast'?release+.24:1.15};
 }
 function matrices(view){
  for(let i=0;i<poses.length;i++){let p=poses[i],out=view.W[i]??(view.W[i]=Array(16));for(let j=0;j<16;j++)out[j]=j>=12&&j<=14?p[j]*stature:p[j];}
  return view.W;
 }
 function effects(f,enabled,distance,camera){
  const {c,t,r,elapsed,duration,variation,release,hitTime,cycle}=f,battle=enabled&&['attack','cast','hit'].includes(c),inRange=distance<=data.range;
  const ctx={clip:battle?c:'idle',phase:elapsed/duration,elapsed,duration,rank:r,time:t,release,hitTime:c==='attack'&&!inRange?1e6:hitTime,origin,direction,camera,staffTip,handTip,variant:variation-1,cycle,targetDistance:distance};
  camera?.updateMatrixWorld(true);scene.userData.magpieBattle=battle;
  targets.setVisible(battle);targets.update(ctx);
  miss.copy(launchTip).addScaledVector(direction,Math.max(.5,data.range-launchTip.z));
  const a=targets.anchors;shot.update({...ctx,launchTip,target:a.enemyRest,contactPoint:inRange?a.enemyShieldRest:miss,hit:inRange});
  wave.update({...ctx,launchTip,anchors:a});grave.update({...ctx,anchors:a});return ctx;
 }
 return {rig,model,data,scene,carrier,frame,matrices,effects,duration:dur,times,targets,shot,wave,grave,staffTip,launchTip,batches};
}
