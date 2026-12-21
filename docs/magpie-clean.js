/* Сорока-білобока №15: the existing artist-approved rig in the shared Forge viewport. */
import * as T from './puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {createStudio,ID as H,SOURCE} from './magpie-clean/studio.js?forgeRev=6d560585a56f49496d69';
import {softFrameMagpie} from './magpie-clean/soft.js?forgeRev=dd34c5163867b8bdf222';
import {graveAt,shadowWaveAt} from './magpie-clean/combat-spell.js?forgeRev=39537db831d9a57e8e12';
const world=createStudio(),{data,model,duration}=world,viewport=$('#viewport');
const using=()=>id===H,owned=()=>using()&&clip!=='death',battle=c=>['attack','cast','hit'].includes(c);
const dist=()=>training.preset==='custom'?Math.max(.5,Math.min(5,+training.distance||2.86)):training.preset==='far'?4.6:training.preset==='near'?1.8:2.86;
const exportVariant=()=>clip==='attack'&&paused&&typeof window.__gameMagpieArt==='function'&&viewer?._forgeAutoVariant===false&&attackIndex>0?(attackIndex-1)%3:-1;
const timeFor=(c,t)=>c==='attack'&&exportVariant()>=0?exportVariant()*world.times.attack+Math.min(world.times.attack-1e-8,t):t;
let now,key='',drawKey='',overlay,cam,ctx,quiet=false,orbitKey='';
function sample(c,t,r,view=viewer){
 const k=[c,t,r].join('/');
 if(!now||k!==key){now=world.frame(c,t,r);key=k;drawKey='';}
 if(view?.jidx?.Crystal!==undefined)world.matrices(view);
 return now;
}
function current(){return now?.c===clip&&now.r===star?now:sample(clip,timeFor(clip,clock),star);}
function contact(t=clock){
 if(!training.enabled||!['cast','attack','hit'].includes(clip)||(clip==='attack'&&dist()>data.range))return null;
 const f=sample(clip,timeFor(clip,t),star),point=clip==='hit'?world.targets.anchors.allies[0]:clip==='cast'?world.targets.anchors.allies[0]:world.targets.anchors.enemyShieldRest;
 return {time:f.cycle*f.duration+f.hitTime,hit:true,type:clip==='hit'?'life_cross':'hit',point:point?.toArray()??[0,.62,dist()]};
}
info[H]=data;MODELS[H]=model;
for(const K of [DomViewer,SoftViewer]){
 const old=K.prototype._update;if(old)K.prototype._update=function(dt){if(using()&&this.jidx?.Crystal!==undefined){sample('idle',0,star,this);return;}return old.call(this,dt);};
}
const oldPose=forgeRawPose;forgeRawPose=function(t){return using()?sample(clip,timeFor(clip,t),star):oldPose(t);};
const oldSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){return using()?sample(clip,timeFor(clip,Math.min(t,d)),star):oldSample(t,d,repeat);};
const oldBridge=forgeBridge;forgeBridge=function(d){return using()?0:oldBridge(d);};
const oldBegin=forgeBeginTransition;forgeBeginTransition=function(c){if(using()){if(viewer)viewer._forgeTransition=null;return;}return oldBegin(c);};
const oldLength=clipDuration;clipDuration=function(){return using()?(exportVariant()>=0?world.times.attack:duration(clip)):oldLength();};
const oldDistance=trainingDistance;trainingDistance=function(){return using()?dist():oldDistance();};
const oldContact=trainingContact;trainingContact=function(){return using()?(training.contact=contact()):oldContact();};
const oldEffects=effects;effects=function(dt){if(using()){particles=[];flash=0;return;}return oldEffects(dt);};
const oldScene=sceneParticles;sceneParticles=function(){
 if(!owned()||!window.forgePhysicalScene)return oldScene();
 quiet=true;try{return window.forgePhysicalScene([]);}finally{quiet=false;}
};
function capture(f){
 if(quiet||!training.enabled||!battle(f.clip))return;
 const s=sample(f.clip,timeFor(f.clip,f.t),f.star),a=world.targets.anchors;
 // Commands for export/inspection. Native rendering uses the complete shader geometry instead.
 world.effects(s,true,dist(),null);
 const org=world.launchTip.toArray(),t=s.elapsed;
 if(s.c==='attack'){
  const dest=(dist()<=data.range?a.enemyShieldRest:new T.Vector3(org[0],org[1],data.range)).toArray(),u=(t-s.release)/(s.hitTime-s.release);
  if(u<0&&u>-.6)f.glow(world.staffTip.toArray(),.12,'#dc9feb',Math.max(0,1+u));
  if(u>=0&&u<1){const p=k=>org.map((x,i)=>x+(dest[i]-x)*k+(i===1?.12*Math.sin(Math.PI*k):0));f.ribbon([p(Math.max(0,u-.33)),p(u)],.048,'#dca2f4',.94);f.glow(p(u),.083,'#ffe9ff',.90);}
  if(dist()<=data.range&&t>=s.hitTime&&t<s.hitTime+.29)f.glow(dest,.19,'#f3d9d8',1-(t-s.hitTime)/.29);
 }else if(s.c==='cast'){
  const route=shadowWaveAt(t,star,s.release);
  route.allies.forEach((v,i)=>{const end=a.allies[i].toArray(),start=i?a.allies[i-1].toArray():org,age=t-v.at;
   if(age>-(i?.15:.24)&&age<.13){const pts=Array.from({length:8},(_,j)=>start.map((x,k)=>x+(end[k]-x)*j/7+(k===1?(Math.sin(Math.PI*j/7)*.29+Math.sin(j*3.1)*.055):0)));f.ribbon(pts,.046,'#d6a5ff',.90);}
   if(age>=0&&age<.3)f.glow(end,.15,'#a8e7ae',1-age/.3);
  });
 }else if(s.c==='hit'&&graveAt(t).active){const p=a.allies[0].toArray();f.ribbon([[p[0],p[1]+.28,p[2]],[p[0],p[1]+1,p[2]]],.058,'#e8c5a7',.90);f.ribbon([[p[0]-.21,p[1]+.81,p[2]],[p[0]+.21,p[1]+.81,p[2]]],.06,'#cf94e1',.90);}
}
const vfx=window.forgeVfxV2;if(vfx){if(!vfx.ids().includes(H))vfx.register(H,capture);vfx.replace(H,capture);}
const oldCapture=window.forgeSmoothQA?.capture;
if(oldCapture)window.forgeSmoothQA.capture=function(...args){if(!owned()||!window.forgePhysicalScene)return oldCapture.apply(this,args);quiet=true;try{return window.forgePhysicalScene([]);}finally{quiet=false;}};
const oldSync=syncTraining;syncTraining=function(){
 if(!using())return oldSync();
 for(const n of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){const el=document.getElementById(n);if(el)el.hidden=true;}
 const slider=$('#dummyDistance'),status=$('#trainingStatus'),distVal=dist(),g=graveAt(clock);
 slider.min='.5';slider.max='5';slider.step='.05';slider.value=distVal;$('#dummyValue').textContent=distVal.toFixed(2)+' кл.';
 $('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));status.hidden=!training.enabled;
 const s=now?.c===clip?now:null;
 status.textContent=clip==='attack'?(distVal>data.range?'Поза дальністю':s?'Атака '+s.variation+' із 3':'Атака посохом'):clip==='cast'?'Тіньова хвиля · до '+(star+2)+' союзників':clip==='hit'?(g.active?'Хрест життя · 1 HP · '+(g.until-clock).toFixed(1)+' с':g.hp===0?'Оберіг згас':'Оберіг напоготові'):'';
};
const oldInfo=renderInfo;renderInfo=function(){oldInfo();if(!using())return;$('#ref').src=$('#bigref').src=data.ref;$('#refnote').textContent='Три зоряні форми Сороки-білобоки.';};
const oldLoad=load;load=function(n){
 if(overlay)overlay.hidden=true;
 world.carrier.visible=false;now=null;key=drawKey=orbitKey='';
 const rv=oldLoad(n);
 if(n===H){if(!window.THREE){window.THREE=T;enableThree();}auto=false;state.yaw=-36;state.pitch=12;state.zoom=1;viewer._forgeCamera=null;sample(clip,0,star);syncTraining();}
 return rv;
};
const oldSetClip=setClip;setClip=function(c){const rv=oldSetClip(c);if(using()){if(battle(c)){if(c==='hit')training.enabled=true;state.yaw=-61;}else state.yaw=-36;viewer._forgeCamera=null;orbitKey='';}return rv;};
function framing(c,ar){const combat=battle(c)&&training.enabled,front=Math.abs(Math.sin(state.yaw*Math.PI/180)),extra=c==='attack'?Math.max(0,dist()-2.86):0;return {target:[combat?.10:-.06,combat?1.31:1.33,combat?((c==='attack'?.83:.79)+extra*.38):.06],height:combat?Math.max(3.76,((c==='attack'?4.30:4.54)+2.22*front+extra)/ar):Math.max(3.29,3.04/ar)};}
const oldCam=forgeCamera;forgeCamera=function(dt){
 if(!using())return oldCam(dt);const rect=viewport.getBoundingClientRect(),ar=rect.width/Math.max(rect.height,1),v=framing(clip,Math.max(.25,ar)),d=v.height/(2*Math.tan(.31));
 const fc=viewer._forgeCamera;if(!fc)viewer._forgeCamera={t:v.target,d};else{const k=1-Math.exp(-dt*12);fc.t=fc.t.map((x,i)=>x+(v.target[i]-x)*k);fc.d+=(d-fc.d)*k;}
 viewer.target=viewer._forgeCamera.t.slice();viewer.dist=viewer._forgeCamera.d;
};
window.magpieCleanNativeBody=owned;
window.magpieCleanNativeDraw=(THREE,scene,camera,renderer)=>{
 if(overlay)overlay.hidden=true;
 if(!owned()){world.carrier.visible=false;return;}
 if(world.carrier.parent!==scene)scene.add(world.carrier);world.carrier.visible=true;
 world.effects(current(),training.enabled,dist(),camera);
};
function fallback(view){
 if(!owned()||backend==='three'){if(overlay)overlay.hidden=true;return false;}
 if(!overlay){overlay=document.createElement('canvas');overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';viewport.append(overlay);cam=new T.OrthographicCamera(-1,1,1,-1,.012,70);ctx=overlay.getContext('2d',{alpha:false});}
 overlay.hidden=false;world.carrier.visible=true;
 if(world.carrier.parent!==world.scene)world.scene.add(world.carrier);
 const w=Math.max(2,viewport.clientWidth),h=Math.max(2,viewport.clientHeight),ar=w/h,scale=Math.min(1,580/w,640/h),pw=Math.round(w*scale),ph=Math.round(h*scale);
 if(overlay.width!==pw||overlay.height!==ph){overlay.width=pw;overlay.height=ph;}
 const s=current(),k=[pw,ph,key,training.enabled,dist(),state.yaw,state.pitch,state.zoom].join('/');
 if(drawKey===k)return true;drawKey=k;
 const fr=framing(clip,ar),hh=fr.height*.5/state.zoom,look=new T.Vector3(...fr.target),yaw=state.yaw*Math.PI/180,pitch=state.pitch*Math.PI/180;
 cam.left=-hh*ar;cam.right=hh*ar;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix();cam.position.set(look.x+9*Math.sin(yaw)*Math.cos(pitch),look.y+9*Math.sin(pitch),look.z+9*Math.cos(yaw)*Math.cos(pitch));cam.lookAt(look);cam.updateMatrixWorld(true);
 world.effects(s,training.enabled,dist(),cam);softFrameMagpie(T,ctx,world.scene,cam,pw,ph);return true;
}
for(const K of [DomViewer,SoftViewer]){const old=K.prototype.render;K.prototype.render=function(...args){if(this===viewer&&fallback(this))return;return old.apply(this,args);};}
window.magpiePassiveV8=t=>{const s=graveAt(t);return {...s,protected:s.active,remaining:Math.max(0,s.until-t),point:world.targets.anchors.allies[0].toArray()};};
window.magpieCleanForgeQA={data,world,duration,sample,contact,meta:{native:true,source:SOURCE}};
renderCatalog();
if(using()||new URLSearchParams(location.search).get('hero')===H)load(H);
