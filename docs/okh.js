/* Approved Okh #42 R8. Native actor on the shared Forge canvas; the existing
   camera, roster, backend, timeline and export all remain owned by Forge. */
import * as T from './puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {data} from './okh-r8/data.js?forgeRev=ee2f935a4a8389143c36';
import {buildExportModel} from './okh-r8/export-model.js?forgeRev=14798cc8e0a9b3e232f3';
import {makeOkh} from './okh-r8/model.js?forgeRev=0c18b243c60016be8d2a';
import {createOkhRig} from './okh-r8/rig.js?forgeRev=64ccdcdc7bb57466102c';
import {applyMotion,durations} from './okh-r8/motion.js?forgeRev=68a7c6bc21561f8cc83b';
import {createOkhPortals} from './okh-r8/portals.js?forgeRev=111ac4a4e368f2d2f277';
import {createOkhStrikeFx} from './okh-r8/attack-vfx.js?forgeRev=162fdf72cbc5a8ff4e3d';
import {createOkhAtmosphere} from './okh-r8/atmosphere.js?forgeRev=95fc75ca969c05f691a5';
import {createOkhAttackTarget} from './okh-r8/attack-target.js?forgeRev=18e7369987278bbc6d90';
import {createCastEnemies} from './okh-r8/cast-enemies.js?forgeRev=877b6ee4a4dc206bd4d7';
import {castImpact,CAST_EXIT_PHASE} from './okh-r8/cast-impact.js?forgeRev=d8527ee92f50a505c997';
import {makeSoftwarePainter} from './okh-r8/soft.js?forgeRev=a741fa962a63e1ad53a6';

const H='okh', using=()=>id===H, art=()=>using()&&clip!=='death';
const formNames=['','Лісовий дід','Лісовий знахар','Хранитель межі'];
const root=new T.Group(),forms=new Map(),viewport=$('#viewport');
root.name='Ох №42 · жива межа';root.visible=false;
const calibratedDistance=Math.hypot(.771,1.207);
function distance(){return training.preset==='custom'?clamp(+training.distance||calibratedDistance,.65,4.2):training.preset==='far'?3.55:training.preset==='near'?1.40:calibratedDistance;}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const secondary={hit:.66,stun:1.55,jump:1.00,knock:1.10,victory:2.55,death:1.85};
const duration=c=>durations[c]??secondary[c]??durations.idle;
const query=new URLSearchParams(location.search);
const seed=query.has('seed')&&/^\d+$/.test(query.get('seed'))?Number(query.get('seed'))>>>0:crypto.getRandomValues(new Uint32Array(1))[0];
let sceneKit,entry,exportModel,frame,key='',paint,lastPaint='',surface,softCamera,serial=0,quiet=false,cycleBase=0,lastLocal=-1,lastClip='';
const mats=new T.Matrix4(),lightPoint=new T.Vector3(),clipPlane=new T.Plane(new T.Vector3(0,1,0),.005);
function kit(){
 if(sceneKit)return sceneKit;
 const props=new T.Group();props.name='Лісові чари і цілі';root.add(props);
 const portals=createOkhPortals(T,props),enemies=createCastEnemies(T,props),target=createOkhAttackTarget(T,props),strike=createOkhStrikeFx(T,props),atmos=createOkhAtmosphere(T,props);
 const guard=props.getObjectByName('Загін нічних вартових');
 const lantern=new T.PointLight(0xffaf53,.4,1.55,2);root.add(lantern);
 return sceneKit={props,portals,enemies,target,strike,atmos,guard,lantern};
}
function form(r){
 if(entry?.r===r)return entry;
 if(!forms.has(r)){
  const model=makeOkh(T,r),rig=createOkhRig(T,model);model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model),sz=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;const m=o.material;m.clippingPlanes=[clipPlane];m.clipShadows=true;}});
  forms.set(r,{r,model,rig,bounds,sz,center});
 }
 if(entry)root.remove(entry.model);
 entry=forms.get(r);root.add(entry.model);if(using())$('#count').textContent=entry.model.userData.voxelCount+' ВОКСЕЛІВ · '+Object.keys(entry.rig.bones).length+' СУГЛОБІВ';paint=null;lastPaint=key='';return entry;
}
function reaction(c,t,e){
 const u=clamp(t/duration(c),0,1),b=Math.sin(u*Math.PI),node=e.model;
 node.position.set(0,0,0);node.rotation.set(0,0,0);
 if(c==='hit'){const k=Math.sin(Math.min(1,u*2.7)*Math.PI)*(1-u);node.rotation.x=-.19*k;node.position.z=-.11*k;}
 if(c==='stun')node.rotation.z=.074*Math.sin(4*Math.PI*u)*b;
 if(c==='jump'){node.position.y=.38*b;node.rotation.x=.095*b;}
 if(c==='knock'){node.position.set(.08*b,.18*b,-.24*b);node.rotation.z=.27*b;}
 if(c==='victory'){node.rotation.y=.27*b;node.rotation.z=.04*Math.sin(u*Math.PI*2);}
 if(c==='death'){node.rotation.z=-1.05*u*u;node.position.y=-.17*u;}
}
function sample(c,t,r,view=viewer){
 const e=form(r),k=kit(),local=Math.max(0,Number(t)||0);
 const d=duration(c),mainClip=Object.hasOwn(durations,c)?c:'idle';
 const mode=backend==='three'?'webgl':'software',time=local+((c==='cast'||c==='attack')?cycleBase*d:0);
 const tag=[r,c,time,mode,training.enabled,training.preset,training.distance].join('/');
 if(!frame||key!==tag){
  reaction(c,local,e);
  const st=applyMotion(e.rig,mainClip,time,seed);
  e.model.visible=!st.hidden;root.updateWorldMatrix(true,true);
  const extra={...st,clip:c,elapsed:time,duration:d,rank:r,rig:e.rig,phase:st.phase,cycle:Math.floor(time/d),playing:!paused,backend:mode};
  k.portals(local,extra);k.enemies(local,extra);if(k.guard&&!training.enabled)k.guard.visible=false;
  // The authored timber sits at a known contact. Preserve its calibrated
  // staging in auto mode; moving it beyond the reach must not report damage.
  const shift=distance()-calibratedDistance,hitValid=Math.abs(shift)<.25;
  let target=k.target(local,hitValid?extra:{...extra,phase:Math.min(extra.phase,(st.strike?.phase??.615)-.015)});
  if(target){const g=k.target.group;g.position.x+=shift*.771/calibratedDistance;g.position.z+=shift*1.207/calibratedDistance;target={...target,hitValid};}
  if(!training.enabled){k.target.group.visible=false;target=null;}
  k.strike(local,{...extra,target});k.atmos(local,extra);
  k.lantern.visible=!st.hidden&&mode==='webgl';k.lantern.position.copy(e.rig.getAnchor('staffAmber',lightPoint)).applyMatrix4(e.model.matrix);k.lantern.position.z+=.04;
  k.lantern.color.setHex([0,0xffa64c,0x68f5b5,0x22ffd2][r]);
  k.lantern.intensity=.36+r*.105+.12*(1+Math.sin(time*3.1))+(c==='attack'?.72*Math.max(0,1-Math.abs(st.phase-(st.impact??.615))/.07):0);
  frame={c,t:local,r,state:extra,target,impact:castImpact(extra),entry:e,backend:mode};
  key=tag;serial++;
 }
 if(view?.jidx?.Root!==undefined){
  for(const [name,bone] of Object.entries(e.rig.bones)){
   const i=view.jidx[name==='root'?'Root':name];if(i===undefined)continue;
   const dest=view.W[i]??(view.W[i]=Array(16));
   // The custom actor is a direct child in Forge world coordinates.
   mats.copy(bone.matrixWorld).toArray(dest);
  }
 }
 return frame;
}
info[H]=data;
Object.defineProperty(MODELS,H,{enumerable:true,configurable:true,get(){return exportModel??=buildExportModel(data);}});
for(const C of [DomViewer,SoftViewer]){
 const old=C.prototype._update;if(!old)continue;
 C.prototype._update=function(dt){if(using()&&this.model?.meta?.id===H){sample('idle',0,star,this);return;}return old.call(this,dt);};
}
const oldPose=forgeRawPose;forgeRawPose=function(t){return using()?sample(clip,t,star):oldPose(t);};
const oldSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){
 if(!using())return oldSample(t,d,repeat);
 if(clip!=='cast'&&clip!=='attack')cycleBase=0;
 else if(!paused&&lastClip===clip&&lastLocal>d*.70&&t<d*.30)cycleBase++;
 lastLocal=t;lastClip=clip;return sample(clip,Math.min(d,t),star);
};
const oldLen=clipDuration;clipDuration=function(){return using()?duration(clip):oldLen();};
const oldBridge=forgeBridge;forgeBridge=function(d){return using()?0:oldBridge(d);};
const oldBegin=forgeBeginTransition;forgeBeginTransition=function(c){if(using()){if(viewer)viewer._forgeTransition=null;cycleBase=lastClip===c&&c==='attack'?cycleBase+1:0;lastLocal=-1;key='';return;}return oldBegin(c);};
const oldFx=effects;effects=function(dt){if(art()){particles=[];flash=0;return;}return oldFx(dt);};
const oldScene=sceneParticles;sceneParticles=function(){
 if(!art()||!window.forgePhysicalScene)return oldScene();
 quiet=true;try{return window.forgePhysicalScene([]);}finally{quiet=false;}
};
function capture(f){
 if(quiet)return;
 const x=sample(f.clip,f.t,f.star),s=x.state,pal=['','#a6c45f','#6dd9af','#63f1c7'][f.star];
 if(f.clip==='cast'&&s.portalActive){
  s.portalCenters.forEach(([px,pz],n)=>{const a=n===s.exitIndex?.84:.40,rad=.58,pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[px+u*rad,.054,pz+v*rad]);f.ribbon(pts,.046,pal,a);});
  if(x.impact.contact)f.glow([x.impact.center[0],.25,x.impact.center[1]],.33,pal,.80);
 }else if(f.clip==='attack'&&s.strike){const b=1-clamp(Math.abs(s.phase-s.strike.phase)/.09,0,1);if(b>0&&x.target?.hitValid)f.glow(s.strike.point,.14,pal,b);}
}
const vfx=window.forgeVfxV2;if(vfx){if(!vfx.ids().includes(H))vfx.register(H,capture);vfx.replace(H,capture);}
const prevCapture=window.forgeSmoothQA?.capture;
if(prevCapture)window.forgeSmoothQA.capture=function(...args){if(art()&&window.forgePhysicalScene)return window.forgePhysicalScene([]);return prevCapture.apply(this,args);};
const oldContact=trainingContact;trainingContact=function(){
 if(!using())return oldContact();
 if(!training.enabled||!['cast','attack'].includes(clip))return training.contact=null;
 const x=sample(clip,clock,star),s=x.state;
 const instant=clip==='cast'?CAST_EXIT_PHASE:s.strike?.phase??.615,t=instant*duration(clip);
 if(x.t<t||(clip==='attack'&&!x.target?.hitValid))return training.contact=null;
 const center=clip==='cast'?s.portalCenters[s.exitIndex]:null;
 return training.contact={time:t,hit:true,point:center?[center[0],.18,center[1]]:s.strike.point};
};
const oldCam=forgeCamera;forgeCamera=function(dt){
 if(using()&&entry){
  const c=entry.center,b=entry.sz,ar=viewport.clientWidth/Math.max(1,viewport.clientHeight),base=Math.max(b.y*1.14,Math.hypot(b.x,b.z*.60)*1.12/ar);
  const extent=clip==='cast'?Math.max(b.y*1.68,7.8/ar):clip==='attack'?Math.max(base,(5.48+Math.max(0,distance()-calibratedDistance)*1.3)/ar):base;
  viewer.target=clip==='cast'?[0,c.y+.08,.12]:[c.x+(clip==='attack'?.36:0),c.y,c.z+(clip==='attack'?.28:0)];
  viewer.dist=extent/(2*Math.tan(.62*.5))+.66;
 }
 return oldCam(dt);
};
const oldInfo=renderInfo;renderInfo=function(){oldInfo();if(!using())return;
 const atk=$('#stats').querySelectorAll('strong')[1];if(atk)atk.textContent=data.attackRange[star-1].join('–');$('#refnote').textContent='Лісовий дід, Лісовий знахар і Хранитель межі.';if(entry)$('#count').textContent=entry.model.userData.voxelCount+' ВОКСЕЛІВ · '+Object.keys(entry.rig.bones).length+' СУГЛОБІВ';
};
const oldCatalog=renderCatalog;renderCatalog=function(){oldCatalog();const a=document.querySelector('[data-id="okh"] .avatar');if(a)a.textContent='ОХ';};
const oldSync=syncTraining;syncTraining=function(){const rv=oldSync();if(!using())return rv;
 const slider=$('#dummyDistance'),preset=$('#dummyPreset'),value=$('#dummyValue');
 if(clip==='attack'){slider.min='.65';slider.max='4.2';slider.step='.05';slider.value=distance();value.textContent=distance().toFixed(2)+' од.';}
 if(clip==='cast'){value.textContent='Загін';}
 const status=$('#trainingStatus');status.hidden=!training.enabled||!['attack','cast'].includes(clip);status.textContent=clip==='cast'?'Ох виринає біля загону вартових':Math.abs(distance()-calibratedDistance)<.25?'Мішень у межах удару посохом':'Посох не дістає мішені';return rv;
};
const oldLoad=load;load=function(n){root.visible=false;if(surface){surface.hidden=true;$('#cv').style.opacity='';}frame=null;key=lastPaint='';cycleBase=0;lastLocal=-1;lastClip='';
 const rv=oldLoad(n);
 if(n===H){if(!window.THREE&&typeof window.__gameMagpieArt!=='function'){window.THREE=T;enableThree();}
  auto=false;state.yaw=-24;state.pitch=14;state.zoom=1;if(viewer)viewer._forgeCamera=null;sample('idle',0,star);syncTraining();}
 return rv;
};
const oldSetClip=setClip;setClip=function(c){if(using()){if(viewer&&clip!==c)viewer._forgeCamera=null;if(['attack','cast'].includes(c)){training.enabled=true;training.cache='';}}return oldSetClip(c);};
let clippingHost=null,formerLocal=false;
window.okhNativeBody=art;
window.okhNativeDraw=function(THREE,scene,camera,renderer){
 if(surface)surface.hidden=true;
 if(!art()){root.visible=false;if(clippingHost){if(id!=='rusalka')clippingHost.localClippingEnabled=formerLocal;clippingHost=null;}return;}
 if(root.parent!==scene)scene.add(root);root.visible=true;
 if(clippingHost!==renderer){clippingHost=renderer;formerLocal=renderer.localClippingEnabled;renderer.localClippingEnabled=true;}
 sample(clip,frame?.c===clip?frame.t:clock,star);
};
function fallback(view){
 if(!art()||backend==='three'){if(surface){surface.hidden=true;$('#cv').style.opacity='';}return false;}
 if(!surface){surface=document.createElement('canvas');surface.setAttribute('aria-hidden','true');surface.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';viewport.append(surface);softCamera=new T.OrthographicCamera(-1,1,1,-1,.012,70);}
 surface.hidden=false;$('#cv').style.opacity='0';root.visible=true;
 const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight),ar=w/h;
 const f=sample(clip,frame?.c===clip?frame.t:clock,star),e=f.entry;
 if(!paint)paint=makeSoftwarePainter(T,surface,e.model,e.bounds,{rig:e.rig,portalGroup:sceneKit.props});
 const mark=[w,h,serial,state.yaw,state.pitch,state.zoom,view.dist].join('/');if(mark===lastPaint)return true;
 lastPaint=mark;const hh=Math.max(.5,view.dist-.66)*Math.tan(.31)/state.zoom;
 Object.assign(softCamera,{left:-hh*ar,right:hh*ar,top:hh,bottom:-hh});
 softCamera.updateProjectionMatrix();const look=view.target,[y,p]=[state.yaw,state.pitch].map(n=>n*Math.PI/180),d=14;
 softCamera.position.set(look[0]+d*Math.sin(y)*Math.cos(p),look[1]+d*Math.sin(p),look[2]+d*Math.cos(y)*Math.cos(p));softCamera.lookAt(...look);
 paint(softCamera,w,h,{poseKey:serial,playing:!paused,x:f.state.x,z:f.state.z});return true;
}
for(const C of [DomViewer,SoftViewer]){const old=C.prototype.render;C.prototype.render=function(...a){return this===viewer&&fallback(this)?undefined:old.apply(this,a);};}
// The default Forge outlines exported boxes. This actor has a weighted
// surface: render the same bones and positions into the same shared outline pass.
const masks=new Map();
window.okhSilhouetteScene=function(material){
 const wolf=window.vovkulakaR25SilhouetteScene?.(material);if(wolf)return wolf;
 if(!art()||!entry)return null;let x=masks.get(entry.r);
 if(!x){const scene=new T.Scene();scene.background=new T.Color(0);
  const links=[];entry.model.traverse(o=>{if(!o.isSkinnedMesh)return;const m=new T.SkinnedMesh(o.geometry,material);m.frustumCulled=false;m.matrixAutoUpdate=false;m.bind(o.skeleton,o.bindMatrix);scene.add(m);links.push([o,m]);});
  x={scene,links};masks.set(entry.r,x);}
 for(const [source,mask] of x.links){mask.visible=entry.model.visible&&source.visible;mask.matrix.copy(source.matrixWorld);mask.matrixWorldNeedsUpdate=true;}
 return x.scene;
};
window.okhForgeQA={data,duration,sample,seed,root,forms,formNames,get current(){return frame;},get kit(){return sceneKit;},meta:{id:H,no:42,native:true,revision:'R8'}};
renderCatalog();if(query.get('hero')===H)load(H);
