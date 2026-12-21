/* Native Character Forge catalog #41. Reuses all existing controls and view, no iframe. */
import * as T from './puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {ID as H,data,sceneFrames,duration,release,land} from './rusalka/studio.js?forgeRev=f279be901edcb7b05ad8';
import {softFrameFast} from './rusalka/soft.js?forgeRev=c6ffa91f0a4a4e9bfd04';
const world=sceneFrames(), viewport=$('#viewport');
const battle=()=>clip==='attack'||clip==='cast';
const using=()=>id===H;
const distance=()=>training.preset==='custom'?Math.max(.5,Math.min(4.2,+training.distance||3)):training.preset==='near'?1.5:training.preset==='far'?4.2:3;
let readyFrame=null,stamp='',drawHost=null,overlay,canvasCamera,lastDraw='',silence=false;
const runtime=world.hero.fxState;
const vector=v=>v.toArray();
const contact=(t=clock)=>training.enabled&&clip==='attack'&&t>=land&&distance()<=data.range?{time:land,hit:true,point:vector(world.hero.fxState.targets[0])}:null;

function sample(c,t,r,view=viewer){
 const key=[c,t,r,distance(),training.enabled].join('/');
 if(!readyFrame||stamp!==key){readyFrame=world.frame(c,t,r,training.enabled,distance());stamp=key;}
 if(view?.jidx?.Root!==undefined)world.matrices(view);
 return readyFrame;
}
info[H]=data;MODELS[H]=world.model;
for(const C of [DomViewer,SoftViewer]){
 const old=C.prototype._update;if(!old)continue;
 C.prototype._update=function(dt){if(using()&&this.model?.meta?.id===H){sample('idle',0,star,this);return;}return old.call(this,dt);};
}
const oldPose=forgeRawPose;forgeRawPose=function(t){return using()?sample(clip,t,star):oldPose(t);};
const oldSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){return using()?sample(clip,Math.min(d,t),star):oldSample(t,d,repeat);};
const oldBridge=forgeBridge;forgeBridge=function(d){return using()?0:oldBridge(d);};
const oldBegin=forgeBeginTransition;forgeBeginTransition=function(c){if(using()){if(viewer)viewer._forgeTransition=null;return;}return oldBegin(c);};
const oldLength=clipDuration;clipDuration=function(){return using()?duration(clip):oldLength();};
const oldTrainingDistance=trainingDistance;trainingDistance=function(){return using()?distance():oldTrainingDistance();};
const oldContact=trainingContact;trainingContact=function(){return using()?(training.contact=contact()):oldContact();};
const oldEffect=effects;effects=function(dt){if(using()){particles=[];flash=0;return;}return oldEffect(dt);};
const oldCatalog=renderCatalog;renderCatalog=function(){oldCatalog();const a=document.querySelector('[data-id="rusalka"] .avatar');if(a)a.textContent='РУ';};
const option=document.createElement('option');option.value=H;option.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(option);
const oldInfo=renderInfo;renderInfo=function(){
 oldInfo();if(!using())return;
 const stats=$('#stats').querySelectorAll('strong');
 if(stats[1])stats[1].textContent=data.attackRange[star-1].join('–');
 $('#refnote').textContent='Три форми Русалки з рідного рендеру Кузні.';$('#ref').src=$('#bigref').src=data.ref;
};
const oldSync=syncTraining;syncTraining=function(){
 const rv=oldSync();if(!using())return rv;
 const d=distance(),slider=$('#dummyDistance'),status=$('#trainingStatus');slider.min='.5';slider.max='4.2';slider.step='.05';slider.value=d;
 $('#dummyValue').textContent=d.toFixed(2)+' кл.';status.hidden=!training.enabled;
 status.textContent=clip==='attack'?(d<=data.range?'Ціль у межах атаки':'Ціль далі за 3 клітинки'):clip==='cast'?'Пісня заводі · демонстрація':'';
 return rv;
};
const oldCam=forgeCamera;forgeCamera=function(dt){
 if(using()){
  const bounds=viewport.getBoundingClientRect(),ar=bounds.width/Math.max(1,bounds.height),z=battle()?(distance()-3)*.27:0;
  viewer.target=[0,battle()?.40+(star-1)*.025:.37+(star-1)*.045,world.hero.root.position.z+(battle()?.97+z:.12)];
  viewer.dist=(battle()?5.35:3.85)*Math.max(1,1.08/Math.max(.37,ar));
 }
 return oldCam(dt);
};
const oldLoad=load;load=function(n){
 if(overlay)overlay.hidden=true;
 world.carrier.visible=false;stamp='';lastDraw='';readyFrame=null;
 const rv=oldLoad(n);
 if(n===H){if(!window.THREE){window.THREE=T;enableThree();}world.carrier.visible=true;auto=false;state.yaw=40;state.pitch=16;state.zoom=1;
  if(viewer)viewer._forgeCamera=null;sample('idle',0,star);syncTraining();}
 return rv;
};

const oldScene=sceneParticles;sceneParticles=function(){
 if(!using()||!window.forgePhysicalScene)return oldScene();
 silence=true;try{return window.forgePhysicalScene([]);}finally{silence=false;}
};
function capture(f){
 if(silence)return;
 sample(f.clip,f.t,f.star);
 const origin=vector(runtime.origin);
 if(f.clip==='attack'&&runtime.attack){
  const a=runtime.attack,age=a.age;
  if(age<0&&a.p>.09)f.glow(vector(runtime.muzzle),.060,'#dbbd74',.5);
  if(a.launched&&age<.40){
   const u=a.progress,aim=vector(runtime.flightTarget),point=origin.map((v,k)=>v+(aim[k]-v)*u+(k===1?.16*Math.sin(u*Math.PI):0));
   f.ribbon([origin.map((v,k)=>v+(point[k]-v)*.68),point],.032,'#c7a86f',.78);
   f.glow(point,.065,'#f3d9aa',.82);
  }
  for(const hit of runtime.impacts)f.glow(vector(hit.position),.13+hit.age*.26,'#7cbb8c',Math.max(0,.84-hit.age));
 }else if(f.clip==='cast'&&runtime.song?.fade>.01){
  const u=runtime.song.fade,t=f.t;
  for(let i=0;i<5;i++){
   const k=i*Math.PI*.4,rad=.54+i*.32;
   const points=Array.from({length:9},(_,j)=>{const a=k+j*.18+t*.18;return [rad*Math.cos(a),.12+i*.07+.058*Math.sin(j*.55+t),.38+rad*.64*Math.sin(a)];});
   f.ribbon(points,.050,'#83cbbb',u*.68);
  }
  f.glow(origin,.12,'#e1f3bb',u*.85);
 }
}
const vfx=window.forgeVfxV2;
if(vfx){if(!vfx.ids().includes(H))vfx.register(H,capture);vfx.replace(H,capture);}
const legacyCapture=window.forgeSmoothQA?.capture;
if(legacyCapture)window.forgeSmoothQA.capture=function(...args){
 if(!using()||!window.forgePhysicalScene)return legacyCapture.apply(this,args);
 return window.forgePhysicalScene([]);
};

window.rusalkaNativeBody=using;
let originalClip=null;
window.rusalkaNativeDraw=(THREE,scene,camera,renderer)=>{
 if(overlay)overlay.hidden=true;
 if(!using()){world.carrier.visible=false;if(originalClip!==null){renderer.localClippingEnabled=originalClip;originalClip=null;}return;}
 if(scene!==drawHost||world.carrier.parent!==scene){scene.add(world.carrier);drawHost=scene;}
 world.carrier.visible=true;
 if(originalClip===null)originalClip=renderer.localClippingEnabled;
 renderer.localClippingEnabled=true;
 sample(clip,readyFrame?.c===clip?readyFrame.t:clock,star);
};
function fallback(view){
 if(!using()||backend==='three'){if(overlay)overlay.hidden=true;return false;}
 if(!overlay){overlay=document.createElement('canvas');overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';viewport.append(overlay);canvasCamera=new T.OrthographicCamera(-1,1,1,-1,.012,70);}
 world.carrier.visible=true;overlay.hidden=false;
 const w=Math.max(2,viewport.clientWidth),h=Math.max(2,viewport.clientHeight),aspect=w/h,pixel=Math.min(1,460/w,640/h),pw=Math.max(2,Math.round(w*pixel)),ph=Math.max(2,Math.round(h*pixel));
 if(overlay.width!==pw||overlay.height!==ph){overlay.width=pw;overlay.height=ph;}
 const t=readyFrame?.c===clip?readyFrame.t:clock;
 const key=[pw,ph,clip,t,star,state.yaw,state.pitch,state.zoom,distance(),training.enabled].join('/');
 if(lastDraw===key)return true;
 lastDraw=key;
 sample(clip,t,star);
 const z=world.hero.root.position.z;
 const ww=(clip==='cast'?1.75:clip==='attack'?1.54:1.16)+(battle()?Math.max(0,distance()-3)*.24:0);
 const hh=Math.max(battle()?1.02:.78,ww/aspect)/state.zoom;
 canvasCamera.left=-hh*aspect;canvasCamera.right=hh*aspect;canvasCamera.top=hh;canvasCamera.bottom=-hh;canvasCamera.updateProjectionMatrix();
 const [yaw,pitch]=[state.yaw,state.pitch].map(n=>n*Math.PI/180),look=view.target.length===3&&view._forgeCamera?view.target:[0,.40,z+(battle()?.89:.14)];
 canvasCamera.position.set(look[0]+4*Math.sin(yaw)*Math.cos(pitch),look[1]+4*Math.sin(pitch),look[2]+4*Math.cos(yaw)*Math.cos(pitch));canvasCamera.lookAt(...look);
 // If transferred to a WebGL scene before the fallback, restore its parent.
 if(world.carrier.parent!==world.scene)world.scene.add(world.carrier);
 softFrameFast(T,overlay.getContext('2d',{alpha:false}),world.scene,canvasCamera,pw,ph);
 return true;
}
for(const C of [DomViewer,SoftViewer]){const old=C.prototype.render;C.prototype.render=function(...args){if(this===viewer&&fallback(this))return;return old.apply(this,args);};}

window.rusalkaForgeQA={data,world,release,land,duration,sample,contact,meta:{native:true,source:world.model.meta.source}};
renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
