/* Native Character Forge catalog adapter for approved #39 V11.
 * No standalone HTML, iframe, gameplay state, or common renderer changes. */
import * as T from './puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {HERO as H,NEAR,forgeData,exportModel,rawModel,createPussStudio,previewDuration,applyExportPose} from './puss-v11/studio.mjs?forgeRev=1356a99aacd7fe0b6ce1&v=walk1';
import {planDuel} from './puss-v11/duel-rules.mjs?forgeRev=c77d6d6cafff93c833c3';
import {attackChainLayout} from './puss-v11/attack-chain.mjs?forgeRev=d2a3e9b66ee6ffe569ab';
import {createPussForgePresentation,createPussAtelierBatch} from './puss-v11-render.mjs?forgeRev=7cda48cf773d620a5d11';
import {atelierProfile} from './puss-v11/atelier-materials.mjs?forgeRev=e6d7acaf3f584a3b221e';

const studio=createPussStudio(),viewport=$('#viewport');
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
let outcome='win',visibleTime=0,current=null,materialScene=null,nativeVisual=null,samplingRenderer=false;
const dist=()=>clip==='cast'?NEAR:training.preset==='custom'?Math.max(.5,Math.min(3.55,Number(training.distance)||NEAR)):training.preset==='far'?3.45:NEAR;
const getFrame=()=>id===H?(current||makeFrame(visibleTime)):null;
const presentation=createPussForgePresentation({getFrame,viewport,getBackend:()=>backend});
const playback=(which,rank=star)=>previewDuration(which,rank,outcome);
function makeFrame(t){const f=studio.frame(clip,t,star,outcome,training.enabled,dist());f.id=H;return f;}
function poseAt(t){
 visibleTime=t;const next=makeFrame(t);
 if(viewer?.jidx?.Rapier!==undefined)applyExportPose(viewer,next);
 current=next;return current;
}
info[H]=forgeData;MODELS[H]=exportModel;

const prevUpdate=DomViewer.prototype._update;
DomViewer.prototype._update=function(dt){
 if(id!==H||this.jidx.Rapier===undefined)return prevUpdate.call(this,dt);
 const f=studio.frame('idle',0,star,outcome,false,NEAR);applyExportPose(this,f);
};
const prevPose=forgeRawPose;
forgeRawPose=function(t){return id===H?poseAt(t):prevPose(t);};
const prevSample=forgeSamplePose;
forgeSamplePose=function(t,d,repeat=false){
 if(id!==H)return prevSample(t,d,repeat);
 return poseAt(Math.max(0,Math.min(d,t)));
};
const prevDuration=clipDuration;clipDuration=function(){return id===H?playback(clip):prevDuration();};
const prevBridge=forgeBridge;forgeBridge=function(d){return id===H?0:prevBridge(d);};
// The Cat's native pose drives both material meshes and the Forge outline.
// Do not mix a second global transition only into the outline on clip changes.
const prevBegin=forgeBeginTransition;forgeBeginTransition=function(c){
 if(id!==H)return prevBegin(c);
 if(viewer)viewer._forgeTransition=null;
};
const prevDistance=trainingDistance;trainingDistance=function(){return id===H?dist():prevDistance();};
const prevEffects=effects;effects=function(dt){if(id===H){particles=[];flash=0;}else return prevEffects(dt);};
const prevCamera=forgeCamera;
forgeCamera=function(dt){
 if(id===H){
  const r=viewport.getBoundingClientRect(),fight=training.enabled&&['attack','cast'].includes(clip),aspect=r.width/Math.max(1,r.height);
  viewer.target=[0,1.10,fight?Math.min(3.55,dist())*.40:0];
  viewer.dist=(fight?(dist()>2.4?5.9:5.25):4.65)*Math.max(r.width<470?1.12:1,1.03/Math.max(.4,aspect));
 }
 return prevCamera(dt);
};
const prevCatalog=renderCatalog,avatar=()=>{const el=document.querySelector('[data-id="pussInBoots"] .avatar');if(el)el.textContent='КЧ';};
renderCatalog=function(){prevCatalog();avatar();};
$('#search').addEventListener('input',avatar);
const mobile=document.createElement('option');mobile.value=H;mobile.textContent=forgeData.name+' · 3 золота';$('#mobilePick').append(mobile);
const prevInfo=renderInfo;
renderInfo=function(){
 prevInfo();
 if(id!==H)return;
 $('#abilities').innerHTML='<div class="eyebrow">УМІННЯ</div><h3><b>Q</b> · '+forgeData.q+'</h3><p class="info">'+forgeData.qt+'</p><p class="info"><b>★2</b> '+forgeData.e2+'</p><p class="info"><b>★3</b> '+forgeData.e3+'</p>';
};
const duelSelect=document.createElement('select');duelSelect.id='pussDuelOutcome';duelSelect.setAttribute('aria-label','Постановчий результат дуелі');duelSelect.hidden=true;
for(const [v,label] of [['win','Перемога'],['lose','Поразка'],['timeout','Нічия']]){
 const el=document.createElement('option');el.value=v;el.textContent=label;duelSelect.append(el);
}
$('#dummyToggle').parentElement.append(duelSelect);
duelSelect.addEventListener('change',()=>{
 if(id!==H)return;
 outcome=duelSelect.value;current=null;if(clip==='cast')setClip('cast');else seekTo(0);
});
const slider=$('#dummyDistance'),presetSelector=$('#dummyPreset'),range={min:slider.min,max:slider.max,step:slider.step};
let catFixedDistance=false,wasSliderDisabled=false,wasPresetDisabled=false;
const prevSync=syncTraining;
syncTraining=function(){
 duelSelect.hidden=id!==H||clip!=='cast';
 const fixed=id===H&&clip==='cast';
 if(fixed&&!catFixedDistance){wasSliderDisabled=slider.disabled;wasPresetDisabled=presetSelector.disabled;}
 if(fixed){slider.disabled=true;presetSelector.disabled=true;}
 else if(catFixedDistance){slider.disabled=wasSliderDisabled;presetSelector.disabled=wasPresetDisabled;}
 catFixedDistance=fixed;
 if(id!==H){slider.min=range.min;slider.max=range.max;slider.step=range.step;return prevSync();}
 slider.min='.5';slider.max='3.55';slider.step='.01';
 const z=dist(),btn=$('#dummyToggle'),label=$('#trainingStatus');slider.value=z;
 $('#dummyValue').textContent=z.toFixed(2)+' u';btn.classList.toggle('active',training.enabled);btn.setAttribute('aria-pressed',String(training.enabled));
 label.hidden=!training.enabled;
 const f=getFrame();
 label.textContent=z>1.72?'ПОЗА ДАЛЬНІСТЮ':clip==='cast'?(f?.poseFrame?.phase==='win'?'ПЕРЕМОГА':f?.poseFrame?.phase==='lose'?'ПОРАЗКА':f?.poseFrame?.phase==='timeout'?'НІЧИЯ':'ДУЕЛЬ'):'ЦІЛЬ · '+z.toFixed(2)+' u';
 trainingContact();
};
const prevContact=trainingContact;
trainingContact=function(){
 if(id!==H)return prevContact();
 const f=getFrame();let e;
 if(!f?.training.valid)return training.contact=null;
 if(clip==='attack'&&f.attack){const age=f.attack.time-f.attack.hit;if(age>=0&&age<.34)e={type:'hit',time:f.time-age,point:f.sockets.hitContactAt(),preview:true};}
 if(clip==='cast'){const p=planDuel(star,outcome),hit=p.strikes.findLast(e=>e.actor==='hero'&&e.time<=f.time);if(hit&&f.time-hit.time<.33)e={type:hit.type,time:hit.time,point:f.sockets.hitContactAt(hit.type,hit),preview:true};}
 return training.contact=e||null;
};
const prevLoad=load;
load=function(n){
 current=null;visibleTime=0;
 if(n!==H)duelSelect.hidden=true;
 const out=prevLoad(n);
 if(n===H){if(!window.THREE){window.THREE=T;enableThree();}auto=false;state.yaw=-48;state.pitch=10;state.zoom=1;if(viewer)viewer._forgeCamera=null;poseAt(0);syncTraining();}
 return out;
};
const prevSetClip=setClip;
setClip=function(c){
 if(id===H){current=null;visibleTime=0;if(c==='cast'){training.enabled=true;training.preset='auto';training.cache='';}}
 const out=prevSetClip(c);if(id===H){poseAt(0);syncTraining();}return out;
};

const dummyDefinitions=[[[0,.037,0],[.45,.09,.43],'#384948'],[[0,.48,0],[.115,.86,.12],'#655645'],[[0,1.04,0],[.335,.43,.235],'#8e7258'],[[0,1.324,.012],[.237,.235,.22],'#b18f70'],[[.199,1.037,0],[.115,.32,.11],'#7d6854'],[[-.199,1.037,0],[.115,.32,.11],'#7d6854']];
function bodyBox(p,s,col,rot){return {p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true,rot};}
const fallbackParts=rawModel.parts.filter(p=>p.st[0]<=1&&p.st[1]>=1&&!['Vane','Quill'].includes(p.j)).map(p=>{
 const c=new T.Color(p.col),h={};c.getHSL(h);
 if(h.s>.19&&h.h>.25&&h.h<.65)c.setHSL(.077,.43,Math.max(.14,h.l*.81));
 else if(h.s>.28&&(h.h>.78||h.h<.035))c.setHSL(.58,.16,hslClamp(h.l*.83));
 else if(h.l>.48&&h.s>.12&&!['#eaf0e8','#b6c0c4','#efcb82','#bf8f4d'].includes(p.col))c.lerp(new T.Color('#a9a7a5'),.36);
 const col='#'+c.getHexString(),s=p.s.map(x=>x*.97),mat=mvTRS([0,0,0],[0,0,0,1]);
 return {p,col,soft:{mesh:'box',s,mat,col:mvHex(col),em:0}};
});
function hslClamp(x){return Math.max(0,Math.min(1,x));}
const fallbackMeshes=fallbackParts.map(x=>x.soft),zeros=[0,0,0];
let spareFrame,exportBoxesFrame,spareBoxes=[];
function updateRivalMatrices(f){
 if(spareFrame===f)return;
 const W=f.rivalViewer.W,I=f.rivalViewer.jidx,z=f.rivalWorld[14];
 // The source host uses a uniform .97 model scale and a half turn. Descriptor
 // allocations and per-part quaternion extraction are not needed by Canvas.
 for(const {p,soft} of fallbackParts){
  const m=W[I[p.j]],a=soft.mat,o=f.rivalOffsets?.get(p.n)??zeros,c=p.c;
  for(let i=0;i<12;i+=4){a[i]=-m[i];a[i+1]=m[i+1];a[i+2]=-m[i+2];}
  a[12]=-.97*(m[0]*c[0]+m[4]*c[1]+m[8]*c[2]+m[12]+o[0]);
  a[13]= .97*(m[1]*c[0]+m[5]*c[1]+m[9]*c[2]+m[13]+o[1]);
  a[14]=z-.97*(m[2]*c[0]+m[6]*c[1]+m[10]*c[2]+m[14]+o[2]);
 }
 spareFrame=f;
}
window.pussV11SoftwareProps=()=>{
 const f=getFrame();
 if(backend==='three'||f?.clip!=='cast'||!f.rivalViewer)return null;
 // Empty the legacy command list so a prior hero’s overlay cannot leak.
 samplingRenderer=true;try{window.forgePhysicalScene([]);}finally{samplingRenderer=false;}
 updateRivalMatrices(f);return fallbackMeshes;
};
function solids(f){
 if(!f?.training.enabled)return [];
 if(f.clip==='attack')return dummyDefinitions.map(([p,s,c])=>bodyBox([p[0],p[1],p[2]+f.training.distance],s,c));
 if(f.clip!=='cast'||!f.rivalViewer||backend==='three')return [];
 if(exportBoxesFrame===f)return spareBoxes;
 updateRivalMatrices(f);
 const rotationByJoint=new Map();
 spareBoxes=fallbackParts.map(({p,col,soft})=>{
  let rot=rotationByJoint.get(p.j);if(!rot){rot=forgeQuat(soft.mat);rotationByJoint.set(p.j,rot);}
  return bodyBox(soft.mat.slice(12,15),soft.s,col,rot);
 });
 exportBoxesFrame=f;return spareBoxes;
}
const oldParticles=sceneParticles;
sceneParticles=function(){
 if(id!==H||clip==='death')return oldParticles();
 samplingRenderer=true;
 try{return window.forgePhysicalScene(solids(getFrame()));}finally{samplingRenderer=false;}
};
for(const K of [DomViewer,SoftViewer]){
 const old=K.prototype.render;
 K.prototype.render=function(...args){
  const ret=old.apply(this,args);if(this===viewer)presentation.drawFallback(this);return ret;
 };
}
// Keep the classic export command path. The approved visual adapter draws the
// actual scene; these bounded socket traces are available to data capture, not duplicated onscreen.
function captureFX(f){
 if(samplingRenderer||!['attack','cast'].includes(f.clip))return;
 const x=studio.frame(f.clip,f.t,f.star,outcome,training.enabled,dist()),a=x.attack;
 let hit=a?{time:f.t-a.time+a.hit,actor:'hero',type:'cut'}:planDuel(f.star,outcome).strikes.findLast(e=>f.t>=e.time-.11);
 if(!hit)return;const age=f.t-hit.time;if(age<-.12||age>.26)return;
 const path=hit.actor==='rival'&&hit.type!=='parry'?u=>x.sockets.rivalRapierAt(u,hit):u=>x.sockets.rapierAt(a?a.time+u-f.t:u);
 const pts=Array.from({length:12},(_,i)=>path(f.t-.092+i*.092/11)?.tip).filter(Boolean);
 const gain=Math.max(0,1-Math.max(0,age-.025)/.23);
 if(pts.length>1)f.ribbon(pts,.025,hit.type==='riposte'?'#ffcd72':hit.type==='parry'?'#7ce9e8':'#c6f4f1',gain*.83);
 if(x.training.valid&&age>=0&&age<.15)f.glow(x.sockets.hitContactAt(hit.type,hit),.13,'#fff0aa',1-age/.15);
}
window.forgeVfxV2.register(H,captureFX);window.forgeVfxV2.replace(H,captureFX);
window.pussV11UseAtelier=()=>id===H&&clip!=='death';
function leaveMaterials(){
 if(!nativeVisual)return;
 nativeVisual.hero.group.visible=false;nativeVisual.rival.group.visible=false;nativeVisual.light.visible=false;nativeVisual.frame=null;
 for(const [l,n] of nativeVisual.savedLights)l.intensity=n;
 nativeVisual.savedLights.clear();
}
window.pussV11NativeDraw=(THREE,scene,camera,renderer)=>{
 const f=getFrame(),active=Boolean(f&&clip!=='death');
 if(!active){leaveMaterials();presentation.drawThree(THREE,scene,camera,renderer);return;}
 if(!nativeVisual||materialScene!==scene){
  leaveMaterials();nativeVisual?.hero.dispose();nativeVisual?.rival.dispose();nativeVisual?.light.removeFromParent();
  materialScene=scene;
  const light=new THREE.Group(),hero=createPussAtelierBatch(THREE,scene,rawModel),rival=createPussAtelierBatch(THREE,scene,rawModel,{rival:true});
  light.add(new THREE.HemisphereLight(0xfde7d4,0x526c73,1.30));
  for(const [col,p,k] of [[0xffe6ce,[-3.4,4.8,4],3.9],[0xc9f0f3,[3.1,2.4,1.45],1.38],[0xffa772,[-2.25,2.7,-3.6],3.45],[0x91c7fa,[2.45,3.35,-3.9],1.70]]){
   const x=new THREE.DirectionalLight(col,k);x.position.set(...p);light.add(x);
  }
  const impact=new THREE.PointLight(0xffd5a5,0,2.4,2);light.add(impact);scene.add(light);
  nativeVisual={hero,rival,light,impact,savedLights:new Map(),rivalWorld:new THREE.Matrix4()};
 }
 const m=nativeVisual;
 m.light.visible=true;
 for(const l of scene.children)if(l.isLight&&!m.savedLights.has(l)&&l.intensity>.01){m.savedLights.set(l,l.intensity);l.intensity=0;}
 if(m.frame!==f){
  m.hero.draw(f.viewer,f.star,f.offsets);
  m.rival.draw(f.rivalViewer,1,f.rivalOffsets,f.rivalWorld?m.rivalWorld.fromArray(f.rivalWorld):undefined);
  m.frame=f;
 }
 const p=f.clip==='cast'?planDuel(f.star,f.outcome):null;
 const h=f.attack?{time:f.time-f.attack.time+f.attack.hit,type:'cut'}:p?.strikes.findLast(e=>e.time<=f.time);
 const age=h?f.time-h.time:-1;
 if(f.training.valid&&age>=0&&age<.155){
  const col=h.type==='parry'?0x9beffa:h.type==='riposte'?0xffd36e:h.actor==='rival'?0xffad86:0xffe6b3;
  m.impact.position.set(...f.sockets.hitContactAt(h.type,h));m.impact.color.set(col);m.impact.intensity=1.5*(1-smooth(age/.155));
 }else m.impact.intensity=0;
 renderer.toneMappingExposure=1.105;presentation.drawThree(THREE,scene,camera,renderer);
};
window.pussInBootsQA={
 model:MODELS[H],duration:playback,pose:poseAt,frame:getFrame,events:()=>clip==='cast'?planDuel(star,outcome).strikes.slice():clip==='attack'?attackChainLayout(star).segments.map(a=>({type:'hit',actor:'hero',time:a.contactTime,variant:a.variant})):[],
 scene:()=>solids(getFrame()),captureFX,renderCounts:()=>presentation.counts(),meta:{source:'c4a692750a445a0514a5cee3900c70af7950d7e7',native:true,version:11},
 setOutcome(v){duelSelect.value=v;duelSelect.dispatchEvent(new Event('change'));},
};
renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
