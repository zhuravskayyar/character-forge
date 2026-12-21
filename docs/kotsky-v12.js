/* Native catalog #18. No embedded document, standalone camera, second timeline or game push. */
import * as T from './puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {ID as H,SOURCE,data,createStudio,clipLength,eventList} from './kotsky-v12/studio.js?forgeRev=4b2d4dc4927528511c68';
import {makeFX} from './kotsky-v12/fx.js?forgeRev=d53f0d71e75cda8c5b66';
import {createSoft} from './kotsky-v12/software.js?forgeRev=03a47e99cc3e3ba09ee6';
import {attackPoint} from './kotsky-v12/attack-vfx.js?forgeRev=841dcc8780efd3f7663d';
import {A,BALANCE as B,STAGE as S,auraOn,inAttack} from './kotsky-v12/rules.js?forgeRev=6811564c1045e3ac2532';
const studio=createStudio(),fx=makeFX(studio.scene),viewport=$('#viewport'),v=new T.Vector3(),y=new T.Vector3();
const dist=()=>training.preset==='custom'?Math.max(.5,Math.min(4.5,+training.distance||2)):training.preset==='far'?3.5:training.preset==='near'?1.5:2;
let current=null,last='',drawHost=null,fxStamp='',silent=false,overlay,ctx,camera;
// The game sampler explicitly disables automatic variant switching and selects
// attackIndex 1..4. Normal Forge playback sets true (or initially undefined)
// and always displays the complete three-style sequence behind one Attack control.
const exportStyle=()=>clip==='attack'&&paused&&typeof window.__gameMagpieArt==='function'&&viewer?._forgeAutoVariant===false&&attackIndex>=1&&attackIndex<=4?(attackIndex-1)%3:-1;
const sourceTime=(c,t)=>{const slot=c==='attack'?exportStyle():-1;return slot<0?t:slot*B.interval+Math.min(B.interval-1e-8,Math.max(0,t));};

const mode=c=>['attack','cast'].includes(c)?c:['idle','walk','stun','victory'].includes(c)?'aura':c;
function sample(c,t,r,view=viewer){
 const key=[c,t,r].join('/');
 if(!current||key!==last){current=studio.frame(c,t,r);last=key;fxStamp='';}
 if(view?.jidx?.K1!==undefined||view?.jidx?.Body!==undefined)studio.matrices(view);
 return current;
}
function step(f){
 const target=training.enabled&&['attack','cast'].includes(f.c),modeName=mode(f.c),d=dist(),key=[f.c,f.t,f.r,d,target].join('/');
 if(fxStamp!==key){
  fx.step(modeName,f.t,f.r,d,f.actor,f.origin,target);
  fxStamp=key;
 }
 return f;
}
const contact=(time=clock)=>{const e=eventList(clip,star,dist(),training.enabled).filter(x=>x.type==='hit'||x.type==='wave_hit');return e.findLast(x=>x.time<=time)||e[0]||null;};
const affected=()=>training.enabled&&['attack','cast'].includes(clip)&&auraOn(star,dist())?[[0,.79,dist()*A-.178]]:[];
info[H]=data;MODELS[H]=studio.model;
for(const K of [DomViewer,SoftViewer]){
 const old=K.prototype._update;if(!old)continue;
 K.prototype._update=function(dt){if(id===H&&this.jidx.Body!==undefined){sample('idle',0,star,this);return;}return old.call(this,dt);};
}
const oldPose=forgeRawPose;forgeRawPose=function(t){return id===H?sample(clip,sourceTime(clip,t),star):oldPose(t);};
const oldSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){return id===H?sample(clip,sourceTime(clip,t),star):oldSample(t,d,repeat);};
const oldBridge=forgeBridge;forgeBridge=function(d){return id===H?0:oldBridge(d);};
const oldBegin=forgeBeginTransition;forgeBeginTransition=function(c){if(id===H){if(viewer)viewer._forgeTransition=null;return;}return oldBegin(c);};
const oldDuration=clipDuration;clipDuration=function(){return id===H?(exportStyle()>=0?B.interval:clipLength(clip)):oldDuration();};
const oldDistance=trainingDistance;trainingDistance=function(){return id===H?A*dist():oldDistance();};
const oldContact=trainingContact;trainingContact=function(){return id===H?(training.contact=contact()):oldContact();};
const oldEffects=effects;effects=function(dt){if(id===H){particles=[];flash=0;return;}return oldEffects(dt);};
const oldCatalog=renderCatalog;renderCatalog=function(){oldCatalog();const a=document.querySelector('[data-id="kotsky"] .avatar');if(a)a.textContent='ПК';};
const option=Array.from($('#mobilePick').options).find(o=>o.value===H);
if(option)option.textContent=data.name+' · '+data.price+' золота';
const oldInfo=renderInfo;renderInfo=function(){
 oldInfo();if(id!==H)return;
 const r=B.attack[star-1],stats=$('#stats').querySelectorAll('strong');if(stats[1])stats[1].textContent=r.join('–');if(stats[3])stats[3].textContent='1 / 1,10 с';if(stats[4])stats[4].textContent=String(B.speed);
 $('#refnote').textContent='Три форми з однієї й тієї самої моделі у кузні.';$('#ref').src=$('#bigref').src='./kotsky-v12/forms.webp?forgeRev=10b0973cf22e0b859ae8';
};
const oldSync=syncTraining;syncTraining=function(){
 const rv=oldSync();if(id!==H)return rv;
 const d=dist(),slider=$('#dummyDistance'),status=$('#trainingStatus');slider.min='.5';slider.max='4.5';slider.step='.05';slider.value=d;
 $('#dummyValue').textContent=d.toFixed(2)+' кл.';status.hidden=!training.enabled;
 status.textContent=clip==='attack'?(inAttack(d)?'Ціль у межах атаки':'Поза дальністю атаки'):clip==='cast'?'Плач загублених душ':star===3?'Аура · 2 клітинки':'';
 const lab=$('#forgePassiveLogicV7');if(lab)lab.hidden=true;return rv;
};
const oldCam=forgeCamera;forgeCamera=function(dt){
 if(id===H){const r=viewport.getBoundingClientRect(),ar=r.width/Math.max(1,r.height),combat=['attack','cast'].includes(clip),z=combat?(training.enabled?dist():2)*A:0;
  viewer.target=[0,clip==='cast'?.91:1.04,z*.34];viewer.dist=(clip==='cast'?8.55:combat?6.75:star===3?6.72:5.48)*Math.max(1,.95/Math.max(.35,ar));}
 return oldCam(dt);
};
const oldLoad=load;load=function(n){if(overlay)overlay.hidden=true;last='';current=null;fxStamp='';const out=oldLoad(n);if(n===H){if(!window.THREE){window.THREE=T;enableThree();}auto=false;
 state.yaw=32;state.pitch=13;state.zoom=1;if(viewer)viewer._forgeCamera=null;sample('idle',0,star);syncTraining();}
 return out;};
const oldScene=sceneParticles;sceneParticles=function(){
 if(id!==H||clip==='death')return oldScene();
 // Always publish a fresh capture/audit. In Three.js this is ONLY the native shader geometry.
 silent=true;try{return window.forgePhysicalScene([]);}finally{silent=false;}
};
// The physical shader scene is not duplicated as ribbons above the Three.js model.
// These independent packets are also the fallback and CHEES' offline VFX contract.
function capture(f){
 if(silent)return;
 const t=sourceTime(f.clip,f.t),r=f.star,c=f.clip,D=dist(),x=sample(c,t,r),target=training.enabled&&inAttack(D),goal=new T.Vector3(0,.79,target?D*A-.178:B.range*A);
 const unit=(p,z)=>[p.x,Math.max(.008,p.y),p.z+z],colour='#ee6863';
 if(c==='attack'){
  const beat=Math.min(2,Math.floor(t/B.interval)),ph=t-beat*B.interval,vr=beat%3;
  if(ph>=.255&&ph<S.attackRelease){const a=Math.min(1,(ph-.255)/.12),p=x.actor.origin();f.glow(unit(p,0),.17,'#ac274b',a*.8);f.glow(unit(p,0),.065,colour,a);}
  if(ph>=S.attackRelease&&ph<S.attackLand){const u=Math.max(0,Math.min(1,(ph-S.attackRelease)/(S.attackLand-S.attackRelease))),start=x.origin(beat);
   const p=Array.from({length:10},(_,i)=>unit(attackPoint(v,start,goal,Math.max(0,u-(1-i/9)*.26),vr),0));
   f.ribbon(p,.109,'#532139',.85,true);f.ribbon(p,.043,colour,.96);f.glow(p[9],.112,'#ffe0a0',.95);}
  if(target&&ph>=S.attackLand&&ph<S.attackLand+.255){const a=1-(ph-S.attackLand)/.255;f.glow(unit(goal,0),.22,'#ff815e',a*.9);for(let i=0;i<5;i++){
   const h=i*2.39,b=unit(goal,0);f.ribbon([b,[b[0]+Math.cos(h)*(.11+.18*(1-a)),b[1]+.09+Math.sin(h)*.21,b[2]-.11]],.023,colour,a);}}
 }else if(c==='cast'){
  const p=x.actor.chargeOrigin(),age=t-S.castRelease;
  if(age<0&&t>.49)f.glow(unit(p,0),.14+.16*x.actor.gather,'#e8585a',.26+.54*x.actor.gather);
  if(age>=0&&age<.97){const k=Math.min(1,age/S.castTravel),z=S.castReach*A*k,al=Math.min(1,(.97-age)/.26);
   for(let i=0;i<12;i++){const a=i*Math.PI/6,s=Math.sin(a),q=Math.cos(a),line=Array.from({length:8},(_,j)=>{
    const u=j/7,rr=Math.max(.08,z-(1-u)*(.27+.77*k)),tw=.080*Math.sin(u*Math.PI)*Math.sin(i*1.6+t*12);return [s*rr+q*tw,.13+.38*Math.sin(u*Math.PI)*al,q*rr-s*tw];});f.ribbon(line,.090,'#73354b',.84*al);if(i%2===0)f.ribbon(line,.035,'#ed8758',.88*al);}
  }
 }else if(c==='hit'&&t>.03&&t<.39){const p=x.actor.chargeOrigin(),k=1-(t-.03)/.36;f.glow(unit(p,0),.18,'#e9b08a',.60*k);}
 if(r===3&&['attack','cast','idle','walk'].includes(c)){
  step(x);const tips=fx.fireStats().tips;for(let i=0;i<Math.min(7,tips.length);i++){const k=tips[i*3%tips.length],b=k.base,h=k.tip;if(b&&h)f.ribbon([[b[0],Math.max(.012,b[1]),b[2]],[(b[0]+h[0])*.5,Math.max(.028,(b[1]+h[1])*.5), (b[2]+h[2])*.5],[h[0],Math.max(.02,h[1]),h[2]]],.061,i%3?'#3b293b':'#794637',.66,true);}
 }
}
window.forgeVfxV2.replace(H,capture);
const legacyCapture=window.forgeSmoothQA.capture;
window.forgeSmoothQA.capture=function(...args){if(id!==H||clip==='death')return legacyCapture.apply(this,args);return window.forgePhysicalScene([]);};
window.kotskyV12NativeBody=()=>id===H&&clip!=='death';
// The common scene already supplies the sun, blue rim and neutral fill. Add only the V12 colour difference.
const rigLights=new T.Group();rigLights.add(new T.HemisphereLight('#d5e0ff','#806a60',.85));
for(const [col,at,intensity] of [['#b8b2f6',[1,3,-4],.63],['#ff8f5c',[5,2,-1],.70]]){
 const l=new T.DirectionalLight(col,intensity);l.position.set(...at);rigLights.add(l);
}studio.scene.add(rigLights);
window.kotskyV12NativeDraw=(THREE,scene,camera,renderer)=>{
 if(overlay)overlay.hidden=true;
 if(!window.kotskyV12NativeBody()){studio.scene.visible=false;return;}
 if(scene!==drawHost){scene.add(studio.scene);drawHost=scene;}
 studio.scene.visible=true;step(sample(clip,current?.c===clip?current.t:clock,star));renderer.toneMappingExposure=1.18;
};
// Software-only: same live model, target, effects and manually set camera.
 // A single depth-buffered colour pass replaces both the big unbatched host
 // model and duplicated FX. The native canvas retains all orbit/touch handlers.
 let soft=null,canvasKey='',lastSoftStamp='',lastSoftAt=-Infinity;
 function fallback(view){
  const show=id===H&&backend!=='three'&&clip!=='death';
  if(!show){if(overlay)overlay.hidden=true;return false;}
  const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight),q=Math.min(1,700/w,550/h);
  if(!soft){soft=createSoft();overlay=soft.domElement;overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';viewport.append(overlay);camera=new T.PerspectiveCamera(.62*180/Math.PI,1,.1,100);}
  overlay.hidden=false;studio.scene.visible=true;
  const key=w+'/'+h;
  if(canvasKey!==key){soft.setSize(Math.max(2,Math.round(w*q)),Math.max(2,Math.round(h*q)));canvasKey=key;}
  const t=current?.c===clip?current.t:clock;
  const stamp=[key,clip,t,star,state.yaw,state.pitch,state.zoom,view.dist,...view.target,training.enabled,dist(),view.outline].join('/');
  if(stamp===lastSoftStamp)return true;
  const now=performance.now();if(now-lastSoftAt<16&&!paused)return true;
  lastSoftAt=now;lastSoftStamp=stamp;
  camera.aspect=w/h;camera.updateProjectionMatrix();const [a,b]=[state.yaw,state.pitch].map(n=>n*Math.PI/180),z=view.dist/state.zoom,tar=view.target;
  camera.position.set(tar[0]+z*Math.sin(a)*Math.cos(b),tar[1]+z*Math.sin(b),tar[2]+z*Math.cos(a)*Math.cos(b));camera.lookAt(...tar);camera.updateMatrixWorld();
  step(sample(clip,t,star));soft.render(studio.scene,camera,true,view.outline!==false);
  return true;
 }
 for(const K of [DomViewer,SoftViewer]){const old=K.prototype.render;K.prototype.render=function(...args){
  if(this===viewer&&fallback(this))return;
  return old.apply(this,args);
 };}
window.kotskyQA=window.kotskyV12QA={meta:{native:true,version:12,source:SOURCE},model:studio.model,data,
 pose:t=>sample(clip,t,star),contact,affected,events:()=>eventList(clip,star,dist(),training.enabled),
 frame:()=>current,diagnostics:()=>fx.diagnostics(),fireStats:()=>fx.fireStats(),captureFX:capture};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
