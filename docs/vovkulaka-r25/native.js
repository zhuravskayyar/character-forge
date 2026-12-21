/* Approved Vovkulaka #40 R25 in the existing Forge renderer and roster. */
import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {live,SCALE,modelFooting,referenceHeight,frameVovkulaka,getContacts,studioVFXGLSL,studioVFXOpacity,surfaceMaterialGLSL,surfaceMaterialCpu} from './frame.js?forgeRev=374c0d67af5f18beab14';
import {buildModel,poseAt,matricesFor,attackPeriod,repeats,BASE,APPROVED} from './bridge.js?forgeRev=32718c6a0ce17358dfd6';
import {robinVertexGLSL,robinFragmentGLSL,createRobinRenderer} from './stage-render.js?forgeRev=b595c06706960a0e4662';

const H='vovkulaka',viewport=$('#viewport'),legacyModel=MODELS[H],world=new T.Group();
const selected=()=>id===H,owned=()=>selected()&&clip!=='death';
const battle=c=>c==='attack'||c==='cast';
const cameraDir=new T.Vector3(),vp=new T.Matrix4(),lightOrigin=new T.Vector3(),lightColor=new T.Vector3();
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const distance=()=>training.preset==='custom'?clamp(+training.distance||3,1.3,8):training.preset==='far'?7.5:training.preset==='near'?2.4:3;
let body,fx,canvas,soft,softStamp='',poseStamp='',scope,quiet=false,thirst=false;
let stats={backend:'none',faces:0,fx:0},previousFrameMs=0;
let cpuCap=540,cpuMs=33,slowFrames=0,fastFrames=0;
let fxScratch=new Float32Array(0),sortStamp=null;
world.name='Вовкулака R25';world.visible=false;
// Existing host extension hides the cuboid body before calculating all its
// instance transforms. Add a scoped predicate; leave Cat and other heroes
// exactly as installed by their own modules.
const skipMarker=Symbol('Vovkulaka R25 body gate');
function registerBodyGate(){
 const previous=window.pussV11UseAtelier;
 if(previous?.[skipMarker])return;
 const ownsBody=()=>owned()||(previous?.()??false);
 ownsBody[skipMarker]=true;window.pussV11UseAtelier=ownsBody;
}
window.addEventListener('load',registerBodyGate,{once:true});
const descriptor=info[H];
Object.assign(descriptor,{ref:'./vovkulaka-r25/forms.webp?forgeRev=8f0543d69824bd004b94',q:live.stats.q,qt:live.stats.qt,p:live.stats.p,pt:live.stats.pt,e2:live.stats.e2,e3:live.stats.e3,
 notes:'R25 · Три форми, хода з опорою на лапи, три кігтьові атаки в циклі, мисливський рик, холодний видих і окрема демонстрація Жаги крові.'});
const fixedVariant=()=>clip==='attack'&&paused&&viewer?._forgeAutoVariant===false&&typeof window.__gameMagpieArt==='function'?Math.max(0,attackIndex|0)%3:-1;
function sample(c,t,r,view=viewer){
 const v=c==='attack'?fixedVariant():-1,k=[c,t,r,v].join('/');
 if(!scope||k!==poseStamp){scope=poseAt(r,c,t,v);poseStamp=k;}
 if(view?.jidx?.WolfJaw!==undefined||view?.jidx?.UpperTorso!==undefined)matricesFor(scope,view);
 return scope;
}
function current(){return scope?.c===clip&&scope.r===star?scope:sample(clip,clock,star);}
function worldPoint(p,r,y=0){return [p[0]*SCALE,Math.max(.009,referenceHeight(p[1]*SCALE+modelFooting(r)))+y,p[2]*SCALE];}
function contacts(f,on=training.enabled){return getContacts(f.r,f.c,f.v,distance(),on);}
function contact(){
 if(!selected()||!training.enabled||!battle(clip))return training.contact=null;
 const f=current(),events=contacts(f).map(e=>({...e,time:(f.c==='attack'&&fixedVariant()<0?f.v*attackPeriod:0)+e.time,point:worldPoint(e.point,f.r)}));
 training.contacts=events;return training.contact=(events.findLast(e=>e.time<=clock)||null);
}
const oldUpdate=DomViewer.prototype._update;
DomViewer.prototype._update=function(dt){if(selected()){sample('idle',0,star,this);return;}return oldUpdate.call(this,dt);};
const oldSoftU=SoftViewer.prototype._update;
SoftViewer.prototype._update=function(dt){if(selected()){sample('idle',0,star,this);return;}return oldSoftU?.call(this,dt);};
const previousWolf=wolfPose;wolfPose=function(t,...args){if(selected())return sample(clip,t,star);return previousWolf(t,...args);};
const oldPose=forgeRawPose;forgeRawPose=function(t){return selected()?sample(clip,t,star):oldPose(t);};
const oldSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){return selected()?sample(clip,Math.min(t,d),star):oldSample(t,d,repeat);};
const oldBridge=forgeBridge;forgeBridge=function(d){return selected()?0:oldBridge(d);};
const oldBegin=forgeBeginTransition;forgeBeginTransition=function(c){if(selected()){if(viewer)viewer._forgeTransition=null;return;}return oldBegin(c);};
const oldDuration=clipDuration;clipDuration=function(){return selected()?(clip==='attack'&&fixedVariant()<0?attackPeriod*repeats:live.DURATIONS[clip]??live.DURATIONS.idle):oldDuration();};
const oldDistance=trainingDistance;trainingDistance=function(){return selected()?distance()*SCALE:oldDistance();};
const oldContact=trainingContact;trainingContact=function(){return selected()?contact():oldContact();};
const oldEffects=effects;effects=function(dt){if(selected()&&clip!=='death'){particles=[];flash=0;return;}return oldEffects(dt);};

const oldLoad=load;load=function(n){
 world.visible=false;if(canvas)canvas.hidden=true;poseStamp=softStamp='';scope=null;thirst=false;
 if(n===H&&MODELS[H]===legacyModel)MODELS[H]=buildModel(legacyModel);
 const ret=oldLoad(n);
 if(n===H&&viewer){
  registerBodyGate();
  // Use the host renderer if present. For offline export do not initialize
  // a new WebGL device, canvas or secondary page.
  if(!window.THREE&&typeof window.__gameMagpieArt!=='function'){window.THREE=T;enableThree();}
  auto=false;state.yaw=-62;state.pitch=13;state.zoom=1;viewer._forgeCamera=null;sample('idle',0,star);syncTraining();
 }
 return ret;
};
const thirstButton=document.createElement('button');thirstButton.type='button';thirstButton.hidden=true;
thirstButton.textContent='Жага крові';thirstButton.title='Показати поранену ціль і відновлення після добивання';
$('#dummyToggle').parentElement.append(thirstButton);
thirstButton.onclick=()=>{if(!selected())return;thirst=!thirst;if(thirst){training.enabled=true;training.cache='';if(!battle(clip))setClip('attack');}syncTraining();};
const oldSync=syncTraining;syncTraining=function(){
 thirstButton.hidden=!selected()||!battle(clip);
 if(!selected())return oldSync();
 if(!training.enabled)thirst=false;
 for(const n of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){const el=document.getElementById(n);if(el)el.hidden=true;}
 const slider=$('#dummyDistance'),status=$('#trainingStatus'),d=distance();
 slider.min='1.3';slider.max='8';slider.step='.05';slider.value=d;
 $('#dummyValue').textContent=(d*SCALE).toFixed(2)+' u';
 $('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));
 thirstButton.classList.toggle('active',thirst);thirstButton.setAttribute('aria-pressed',String(thirst));
 status.hidden=!training.enabled||!battle(clip);status.textContent=thirst?'Демо · поранена ціль':clip==='attack'?'Манекен · торкання кігтями':'Криваве полювання';
 contact();
};
const oldInfo=renderInfo;renderInfo=function(){oldInfo();if(!selected())return;const ref='./vovkulaka-r25/forms.webp?forgeRev=8f0543d69824bd004b94';$('#ref').src=$('#bigref').src=ref;$('#refnote').textContent='Лісовий мисливець, Слідопит і Альфа: три форми R25.';};
const oldCam=forgeCamera;forgeCamera=function(dt){
 if(selected()){
  const r=viewport.getBoundingClientRect(),ar=r.width/Math.max(1,r.height),combat=training.enabled&&battle(clip),z=combat?distance()*SCALE:0;
  viewer.target=[0,combat?1.79:2.00,combat?z*.39:0];viewer.dist=(combat?8.35+z*.37:7.25)*Math.max(1,.86/Math.max(.3,ar));
 }
 return oldCam(dt);
};
const oldScene=sceneParticles;sceneParticles=function(){
 if(!owned()||!window.forgePhysicalScene)return oldScene();
 quiet=true;try{return window.forgePhysicalScene([]);}finally{quiet=false;}
};
const oldCapture=window.forgeSmoothQA?.capture;
if(oldCapture)window.forgeSmoothQA.capture=function(...args){
 if(!owned()||!window.forgePhysicalScene)return oldCapture.apply(this,args);
 return window.forgePhysicalScene([]);
};
const originalSig=window.forgeSignatures?.paint;
if(originalSig)window.forgeSignatures.paint=function(f,...args){if(f.id!==H)return originalSig.call(this,f,...args);};

const tracks=new Map(),palettes=[['#742334','#e3544a','#ffd6ab'],['#882c3b','#f46550','#ffdfa0'],['#96354c','#ff5148','#ffe0c0']];
function capture(f){
 if(quiet)return;
 const x=poseAt(f.star,f.clip,f.t,fixedVariant()),{c,local:t,r,v}=x,[dark,red,hot]=palettes[r-1];
 const point=(n,a,b,c)=>{
  const m=x.pose.W[n];return worldPoint([m[0]*a+m[4]*b+m[8]*c+m[12],m[1]*a+m[5]*b+m[9]*c+m[13],m[2]*a+m[6]*b+m[10]*c+m[14]],r);
 };
 if(battle(c)){
  const key=[r,c,v].join('/');
  if(!tracks.has(key))tracks.set(key,live.makeHuntNailTracks(r,80,c,v));
  for(const a of tracks.get(key)){
   const active=t-a.from,fade=1-clamp((t-a.to)/.18,0,1);
   if(active<0||fade<.025||a.frames.length<2)continue;
   const sampleClaw=(n,time)=>{
    const u=clamp((time-a.from)/(a.to-a.from),0,1)*(a.frames.length-1),k=Math.min(a.frames.length-2,Math.floor(u)),q=a.frames[k][n],w=a.frames[k+1][n];
    return worldPoint(q.map((s,j)=>s+(w[j]-s)*(u-k)),r);
   };
   const tipCount=a.frames[0].length;
   for(let j=0;j<tipCount;j++){
    const pts=Array.from({length:8},(_,i)=>sampleClaw(j,t-.19*(1-i/7))),tail=pts.at(-1),energy=fade*Math.min(1,active/.085);
    f.ribbon(pts,.083,dark,energy*.84,true);f.ribbon(pts,.032,red,energy*.96);if(j%2===0)f.glow(tail,.07,hot,energy*.63);
   }
  }
  for(const e of contacts(x)){
   const age=t-e.time;if(age>=0&&age<.31)f.glow(worldPoint(e.point,r),.13+age*.53,hot,(1-age/.31)*.92);
  }
  if(c==='cast'&&t>.08&&t<.67){const p=point('Head',0,.427,1.562),a=Math.sin(Math.PI*clamp((t-.08)/.59,0,1));f.glow(p,.20,red,.86*a);
   for(let i=0;i<5;i++){const u=(i-2)*.12;f.ribbon([p,[p[0]+u,p[1]+.28*Math.cos(u*2),p[2]+.28+t*.48]],.045,dark,a*.8,true);}
  }
 }else if(c==='hit'&&t>.01&&t<.30){const p=point('UpperTorso',0,1.32,.68);f.glow(p,.15,red,.64*(1-t/.30));}
}
const vfx=window.forgeVfxV2;if(vfx){if(!vfx.ids().includes(H))vfx.register(H,capture);vfx.replace(H,capture);}

const uniforms=softPass=>({vp:{value:vp},tm:{value:0},cameraDir:{value:cameraDir},lightPos:{value:lightOrigin},lightColor:{value:lightColor},
 lightGain:{value:0},lightRadius:{value:1},softPass:{value:softPass},quality:{value:1}});
const shader=robinFragmentGLSL({surfaceMaterialGLSL,powershotMaterialGLSL:studioVFXGLSL});
function layer(soft){
 const material=new T.RawShaderMaterial({vertexShader:robinVertexGLSL,fragmentShader:shader,uniforms:uniforms(soft?1:0),side:T.DoubleSide,
  depthTest:true,depthWrite:!soft,transparent:soft,premultipliedAlpha:soft,toneMapped:false,
  fog:false});
 const geometry=new T.BufferGeometry(),mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=soft?4:0;world.add(mesh);
 return {mesh,material,geometry,data:null,last:null};
}
function writeLayer(layer,src){
 if(layer.last===src)return;
 const count=src.length/10;if(!count){layer.mesh.visible=false;layer.last=src;return;}
 if(!layer.data||layer.data.array.length<src.length){
  layer.geometry.dispose();
  layer.data=new T.InterleavedBuffer(new Float32Array(Math.ceil(src.length*1.10/30)*30),10);
  layer.data.setUsage(T.DynamicDrawUsage);
  for(const [a,i,n] of [['position',0,3],['p',0,3],['n',3,3],['c',6,3],['em',9,1]])layer.geometry.setAttribute(a,new T.InterleavedBufferAttribute(layer.data,n,i,false));
 }
 layer.data.array.set(src);layer.data.clearUpdateRanges?.();layer.data.addUpdateRange?.(0,src.length);layer.data.needsUpdate=true;
 layer.geometry.setDrawRange(0,count);layer.mesh.visible=count>0;layer.last=src;
}
function frame(f,view,low){
 return frameVovkulaka({r:f.r,c:f.c,t:f.local,walkElapsed:!paused&&f.c==='walk'?clock:f.local,variant:f.v,dist:distance(),targetOn:training.enabled,thirstOn:thirst,single:fixedVariant()>=0,
  pose:f.pose,view,low});
}
// Match the exact studio's back-to-front translucent triangles. Opaque
// triangles retain their original ordering and Z writes.
function sortedFX(src,eye){
 if(src.length<60)return src;
 if(sortStamp===src)return fxScratch;
 sortStamp=src;const depth=new Float32Array(src.length/30),order=new Array(depth.length);
 for(let i=0,k=0;i<src.length;i+=30,k++){
  depth[k]=(src[i]+src[i+10]+src[i+20])*eye.x+(src[i+1]+src[i+11]+src[i+21])*eye.y+(src[i+2]+src[i+12]+src[i+22])*eye.z;order[k]=k;
 }
 order.sort((a,b)=>depth[a]-depth[b]||a-b);
 fxScratch=new Float32Array(src.length);for(const [i,k] of order.entries())fxScratch.set(src.subarray(k*30,k*30+30),i*30);
 return fxScratch;
}
const oldNative=window.magpieNativeDraw;
window.magpieNativeDraw=function(THREE,scene,camera,renderer){
 oldNative?.(THREE,scene,camera,renderer);
 if(canvas)canvas.hidden=true;
 if(!owned()){world.visible=false;return;}
 const start=performance.now();world.visible=true;
 if(world.parent!==scene)scene.add(world);
 body??=layer(false);fx??=layer(true);
 camera.updateMatrixWorld();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 camera.getWorldDirection(cameraDir).negate().normalize();
 const f=current(),show=frame(f,cameraDir.toArray(),viewport.clientWidth<620);
 writeLayer(body,show.body);writeLayer(fx,sortedFX(show.soft,cameraDir));
 lightOrigin.fromArray(show.light?.position??[0,0,0]);lightColor.fromArray(show.light?.color??[1,.4,.3]);
 for(const x of [body,fx]){const u=x.material.uniforms;u.tm.value=f.local;u.lightGain.value=show.light?.gain??0;u.lightRadius.value=show.light?.radius??1;}
 stats={backend:'three',faces:show.body.length/30,fx:show.soft.length/30,elapsedMs:performance.now()-start};
};
// The old catalog silhouette was made from actor-only export boxes. It drew
// phantom fingers/knees across the *front* of the solid practice mannequin.
// Outline the exterior of the same opaque geometry that was actually drawn:
// overlapping solid silhouettes become one continuous contour; wisps stay out.
let silhouetteScene,silhouetteMesh;
window.vovkulakaR25SilhouetteScene=function(material){
 if(!owned()||!body?.mesh.visible)return null;
 if(!silhouetteScene){silhouetteScene=new T.Scene();silhouetteScene.background=new T.Color(0);
  silhouetteMesh=new T.Mesh(body.geometry,material);silhouetteMesh.frustumCulled=false;
  silhouetteMesh.matrixAutoUpdate=false;silhouetteScene.add(silhouetteMesh);}
 silhouetteMesh.geometry=body.geometry;silhouetteMesh.material=material;
 return silhouetteScene;
};
window.vovkulakaR2ThreeFrame=(batch,items)=>{
 if(!owned())return;
 if(batch){batch.solid.count=0;batch.ghost.count=0;}
 for(const item of items)if(item)item.visible=false;
};

function fallback(v){
 if(!owned()||backend==='three'){if(canvas)canvas.hidden=true;return false;}
 if(!soft){
  canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;background:radial-gradient(ellipse at 48% 48%,#474147,#27272e 68%,#24242a);z-index:1';
  viewport.append(canvas);soft=createRobinRenderer(canvas,{forceSoftware:true,surfaceMaterialCpu,powerOpacity:studioVFXOpacity});
 }
 canvas.hidden=false;
 const w0=Math.max(2,viewport.clientWidth),h0=Math.max(2,viewport.clientHeight),ar=w0/h0,q=Math.min(1,cpuCap/w0,410/h0),w=Math.ceil(w0*q),h=Math.ceil(h0*q);
 const f=current(),stamp=[w,h,poseStamp,state.yaw,state.pitch,state.zoom,distance(),training.enabled,thirst,v.outline].join('/');
 if(softStamp===stamp)return true;
 const ts=performance.now();if(!paused&&ts-previousFrameMs<28)return true;
 previousFrameMs=ts;softStamp=stamp;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 const theta=state.yaw*Math.PI/180,pi=state.pitch*Math.PI/180,dist=v.dist/state.zoom,hh=Math.tan(.31)*dist;
 const v3=new T.Vector3(Math.sin(theta)*Math.cos(pi),Math.sin(pi),Math.cos(theta)*Math.cos(pi)),x=new T.Vector3().crossVectors(new T.Vector3(0,1,0),v3).normalize(),u=new T.Vector3().crossVectors(v3,x);
 const [ax,ay,az]=v.target,s=1/(hh*ar),sy=1/hh,sz=-.037;
 const dp=b=>b.x*ax+b.y*ay+b.z*az;
 const matrix=new Float32Array([x.x*s,u.x*sy,v3.x*sz,0,x.y*s,u.y*sy,v3.y*sz,0,x.z*s,u.z*sy,v3.z*sz,0,-dp(x)*s,-dp(u)*sy,-dp(v3)*sz,1]);
 const show=frame(f,v3.toArray(),true),quality={time:f.local,cameraDir:v3.toArray(),light:show.light,quality:.68,outline:v.outline!==false};
 if(soft.renderLayers)soft.renderLayers(show.body,show.soft,matrix,quality);
 else{const merged=new Float32Array(show.body.length+show.soft.length);merged.set(show.body);merged.set(show.soft,show.body.length);soft.render(merged,matrix,quality);}
 const elapsed=performance.now()-ts;
 stats={backend:'canvas',faces:show.body.length/30,fx:show.soft.length/30,elapsedMs:elapsed};
 // Favor motion over pixel density on a device with no GPU driver. A changed
 // internal backing size never changes pointer angles, timeline or viewport CSS.
 if(elapsed<900&&!paused){
   cpuMs=.84*cpuMs+.16*elapsed;
   if(cpuMs>53){slowFrames++;fastFrames=0;if(slowFrames>=6){cpuCap=Math.max(350,cpuCap-48);slowFrames=0;}}
   else if(cpuMs<26){fastFrames++;slowFrames=0;if(fastFrames>=60){cpuCap=Math.min(540,cpuCap+30);fastFrames=0;}}
   else{slowFrames=fastFrames=0;}
 }
 return true;
}
for(const K of [DomViewer,SoftViewer]){const old=K.prototype.render;K.prototype.render=function(...args){if(this===viewer&&fallback(this))return;return old.apply(this,args);};}
window.vovkulakaR25ForgeQA={version:'R25',meta:{native:true,approved:APPROVED,base:BASE},frame,pose:sample,drawStats:()=>({...stats}),model:()=>MODELS[H],contacts,verify:()=>({version:'R25',ranks:[1,2,3].map(r=>MODELS[H].parts.filter(p=>p.st[0]<=r&&p.st[1]>=r).length),joints:MODELS[H].joints.length,clipDuration:live.DURATIONS,vfxRegistered:vfx.ids().includes(H)})};
window.vovkulakaR2QA=window.vovkulakaR25ForgeQA;
if(selected()||new URLSearchParams(location.search).get('hero')===H)load(H);
