/* Character Forge #38. Native scene, timeline, training range and single catalog.
 * Approved Robin Hood R12 assets: same quiver, ammunition, poses, rules and shaders
 * as the private approval. No embedded document, stage controls or game export.
 */
import * as T from './puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {ID as H,SOURCE,data,forgeMeta} from './robin-hood-data.mjs?forgeRev=d2ffe87ec5d2174c7a75';
import * as art from './robin-38/robin-r12/geometry.mjs?forgeRev=815b9af8b812d8fc22d7';
import {chargePhase} from './robin-38/robin-r12/charge-phase.mjs?forgeRev=8860b2fe735594affc53';
import {createRobinRenderer,drawCharge,lightAt} from './robin-38/robin-r12/render.mjs?forgeRev=61e6cf8658738ca28ee2';
import {powershotMaterialGLSL,powerOpacity} from './robin-38/robin-r12/powershot-vfx.mjs?forgeRev=6b4f539d956b2285f596';
import {surfaceMaterialGLSL,robinSurfaceSoftware} from './robin-38/robin-r11/materials.mjs?forgeRev=abab219675d6990e59eb';
import {autoMaterialGLSL,autoOpacity} from './robin-38/robin-r11/auto-vfx.mjs?forgeRev=9f34e0bce03e86ec4563';
import {DUMMY,hitAtFace,reactTarget} from './robin-38/robin-r7/target-preview.mjs?forgeRev=c3a1ff31c3c2b08f912d';
import {createRobinThree} from './robin-38/three-native.mjs?forgeRev=c34f2eaa70d5e5ef9939';
import {createRobinDeath} from './robin-38/death-fracture.mjs?forgeRev=e5ca858b2bf8e1c38765';
const S=art.stats,viewport=$('#viewport'),active=()=>id===H;
const styles=['attack','attack2','attack3'],combat=c=>c==='attack'||c==='cast';
const clamp=(t,l=0,h=1)=>Math.min(h,Math.max(l,t));
const lengths={idle:2.4,walk:1.2,attack:S.attackInterval*3,cast:3,hit:.72,stun:1.55,knock:1,jump:1.05,victory:2.6,death:1.35};
const duration=c=>lengths[c]??lengths.idle;
const rootMatrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1], rootJoint={n:'Root',p:null,t:[0,0,0],q:[0,0,0,1],br:[0,0,0]};
const model={joints:[rootJoint],parts:[],baseEuler:{Root:[0,0,0]},meta:{...data,...forgeMeta,id:H,source:SOURCE,archetype:'Windranger',animations:Object.keys(lengths),meshFormat:'procedural-voxel-triangles-v1',geometrySource:'robin-38/robin-r12/geometry.mjs'}};
info[H]=data;MODELS[H]=model;
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const trainingOn=()=>!!training.enabled;
const distance=()=>training.preset==='custom'?clamp(+training.distance||DUMMY.modelX,1.25,6.45):training.preset==='near'?2:training.preset==='far'?5.4:DUMMY.modelX;
const world=p=>[-p[2],p[1],p[0]];
export function robinState(c,t,r){
 t=c==='walk'?Math.max(0,t):clamp(t,0,duration(c));
 const n=c==='attack'?clamp(Math.floor((t+1e-10)/S.attackInterval),0,2):0;
 return {c,t,r,n,pose:c==='attack'?styles[n]:c,local:c==='attack'?clamp(t-n*S.attackInterval,0,S.attackInterval):t};
}
let current=null,serial=0,frameKey='',rendered=null,foam=null,renderer=null,softRenderKey='',muted=false,attackEpoch=0;
const native=createRobinThree(T);native.group.rotation.y=-Math.PI*.5;native.group.visible=false;
const fallbackCamera=new T.OrthographicCamera(-1,1,1,-1,.01,100),nativeMatrix=new T.Matrix4().makeRotationY(-Math.PI*.5);
const projection=new T.Matrix4(),vCamera=new T.Vector3(),vLook=new T.Vector3();
const contacts=new Map(),initialDummy=art.targetFrame(0,DUMMY.modelX,Infinity);
let nativeDeath=null;
function deathBridge(){
 return nativeDeath??(window.forgeDeathQA?(nativeDeath=createRobinDeath(window.forgeDeathQA,
  (r,t)=>art.frame(r,'death',t),(t,d)=>action({c:'death',t}))):null);
}

let stream=new Float32Array(800000);
function contactOf(rank,pose,d){
 if(!styles.includes(pose)&&pose!=='cast'||pose!=='cast'&&d>S.range)return null;
 const k=[rank,pose,d].join('/');
 if(contacts.has(k))return contacts.get(k);
 const release=pose==='cast'?S.charge:S.attackAnimationPoint;
 const q=art.sampleMotion(rank,pose,release),dummy={...DUMMY,modelX:d,center:[d-(DUMMY.modelX-DUMMY.center[0]),DUMMY.center[1],DUMMY.center[2]]};
 const hit=hitAtFace(q.shot,dummy),result=hit?{...hit,time:release+hit.when,type:'hit',hit:true}:null;
 if(contacts.size>160)contacts.clear();contacts.set(k,result);return result;
}
function contact(s,target=distance(),enabled=trainingOn()){
 if(!enabled||!combat(s.c))return null;
 const hit=contactOf(s.r,s.pose,target);
 return hit&&s.local>=hit.time?{...hit,time:hit.time+s.n*S.attackInterval,point:world(hit.point)}:null;
}
function priorOf(s,d,enabled){
 if(!enabled||s.c!=='attack'||!s.n&&!s.cycle)return null;
 const a=contactOf(s.r,styles[(s.n+2)%3],d);
 return a?{...a,time:a.time-S.attackInterval}:null;
}
function sample(c,t,r,view=viewer){
 const s=robinState(c,t,r);if(c==='attack')s.cycle=attackIndex!==attackEpoch;current=s;
 if(view?.model?.meta?.id===H&&view?.W){if(!view.W[0])view.W[0]=rootMatrix.slice();else for(let i=0;i<16;i++)view.W[0][i]=rootMatrix[i];}
 return s;
}
function action(s){
 const u=clamp(s.t/duration(s.c)),w=Math.sin(Math.PI*u),f=u*u*(3-2*u);
 if(s.c==='jump')return [0,.45*w,0];
 if(s.c==='knock')return [.19*w,.08*w,-.24*w];
 if(s.c==='stun')return [.062*Math.sin(4*Math.PI*u)*w,0,0];
 if(s.c==='hit')return [.15*Math.sin(Math.min(1,u*2.15)*Math.PI)*(1-u),.018*w,0];
 if(s.c==='victory')return [-.05*Math.sin(2*Math.PI*u),.027*w,0];
 if(s.c==='death')return [1.40*f,.15*f,-.21*f];
 return null;
}
function heroInto(s,data,start){
 const a=action(s);if(!a){stream.set(data,start);return start+data.length;}
 const [r,dy,dx]=a,c=Math.cos(r),sn=Math.sin(r);
 for(let i=0;i<data.length;i+=10){
  const x=data[i],y=data[i+1],nx=data[i+3],ny=data[i+4];
  stream[start++]=dx+c*x-sn*y;stream[start++]=dy+sn*x+c*y;stream[start++]=data[i+2];
  stream[start++]=c*nx-sn*ny;stream[start++]=sn*nx+c*ny;
  for(let j=5;j<10;j++)stream[start++]=data[i+j];
 }return start;
}
function intoDummy(part,d,start){
 const shift=d-DUMMY.modelX;
 if(Math.abs(shift)<1e-7){stream.set(part,start);return start+part.length;}
 for(let i=0;i<part.length;i+=10){stream[start++]=part[i]+shift;for(let j=1;j<10;j++)stream[start++]=part[i+j];}
 return start;
}
const floorColor=[.263,.290,.274],lightFloor=[.325,.349,.304];
function ground(travel,small){
 const f=[];
 const tri=(a,b,c,co)=>{for(const p of [a,b,c])f.push(...p,0,1,0,...co,0);};
 const rect=(x0,x1,z0,z1,h,co)=>{const a=[x0,h,z0],b=[x0,h,z1],c=[x1,h,z1],d=[x1,h,z0];tri(a,b,c,co);tri(a,c,d,co);};
 if(small)rect(-3.1,7.2,-3.15,3.15,-.027,floorColor);
 if(travel!==null){
  // Genuine floor motion with the untouched R9 world-foot plant solver.
  // Normal Forge floor remains under these small earth chips.
  const gap=.50,k=Math.floor(travel/gap);
  for(let i=k-5;i<=k+5;i++){
   const z=i*gap-travel,pat=((i%7)+7)%7,x=(pat*.15+.62)*(i%2===0?1:-1),q=.035+.012*(pat%3);
   rect(x-q,x+q,z-.023,z+.041,.009,lightFloor);
   if(pat%2===1)rect(-x-.048,-x+.016,z-.151,z-.098,.009,[.206,.259,.188]);
  }
 }return Float32Array.from(f);
}
function frameData(s,{enabled=trainingOn(),d=distance(),fallback=false,small=false}={}){
 const trainingEnabled=enabled&&combat(s.c),prior=priorOf(s,d,trainingEnabled),hit=trainingEnabled?contactOf(s.r,s.pose,d):null;
 const receiver=hit&&s.local>=hit.time?hit:prior;
 const carry=prior&&s.local>=prior.time?{age:s.local-prior.time,point:prior.point,dir:prior.dir}:null;
 const key=[s.r,s.pose,s.local,!!s.cycle,trainingEnabled,d,fallback,small,reduced()].join('/');
 if(frameKey===key&&rendered)return rendered;
 const rig=art.sampleMotion(s.r,s.pose,s.local);
 const death=s.c==='death'?deathBridge()?.sample(s.r,s.local,duration('death'),small):null;
 const hero=death?.data??art.frame(s.r,s.pose,s.local,{targetDistance:hit?.point[0],previousImpact:carry??undefined,reducedMotion:reduced()});
 const back=trainingEnabled?reactTarget(initialDummy,receiver,s.local,s.c==='cast'):null;
 const earth=fallback||s.c==='walk'?ground(s.c==='walk'?rig.locomotion?.rootTravel??0:null,fallback):null;
 const size=hero.length+(back?.length??0)+(earth?.length??0);if(size>stream.length)stream=new Float32Array(Math.max(size,stream.length*2));
 let i=0;if(earth?.length){stream.set(earth);i+=earth.length;}
 if(death){stream.set(hero,i);i+=hero.length;}else i=heroInto(s,hero,i);
 if(back)i=intoDummy(back,d,i);
 frameKey=key;serial++;rendered={s,rig,light:lightAt(s.pose,s.local,rig,receiver),charge:drawCharge(s.pose,s.local,rig,reduced(),s.r),sourceTriangles:hero.length/30,death:death&&{cubes:death.cubes,bodyTriangles:death.bodyTriangles,budget:death.budget,finished:death.finished},data:stream.subarray(0,i),contact:hit,mantle:chargePhase(s.r,s.pose,s.local,rig,{reducedMotion:reduced()}).protection,variant:s.n};
 return rendered;
}
function opts(f,quality,cameraDir){return {time:f.s.local,cameraDir,bow:f.rig.bow,light:f.light,charge:f.charge,quality};}

for(const K of [DomViewer,SoftViewer]){
 const saved=K.prototype._update;if(!saved)continue;
 K.prototype._update=function(dt){if(active()&&this.model?.meta?.id===H){sample('idle',0,star,this);return;}return saved.call(this,dt);};
}
const oldPose=forgeRawPose;forgeRawPose=function(t){return active()?sample(clip,t,star):oldPose(t);};
const oldSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){return active()?sample(clip,clip==='walk'?Math.max(0,clock):Math.min(d,t),star):oldSample(t,d,repeat);};
const oldBridge=forgeBridge;forgeBridge=function(d){return active()?0:oldBridge(d);};
const oldTransition=forgeBeginTransition;forgeBeginTransition=function(c){if(active()){if(viewer)viewer._forgeTransition=null;return;}return oldTransition(c);};
const oldDuration=clipDuration;clipDuration=function(){return active()?duration(clip):oldDuration();};
const oldDistance=trainingDistance;trainingDistance=function(){return active()?distance():oldDistance();};
const oldContact=trainingContact;trainingContact=function(){return active()?(training.contact=contact(robinState(clip,clock,star))):oldContact();};
const oldEffects=effects;effects=function(dt){if(active()){particles=[];flash=0;return;}return oldEffects(dt);};
// Provide the exact same sampled source to Forge's shared death-art observer
// (ground shock, sparks and dust). Scoped to its call; no placeholder boxes
// leak into the normal model, scene, outline or export.
const oldSampleEffects=forgeSampleEffects;forgeSampleEffects=function(dt,t,d,repeat=false){
 const bridge=active()&&clip==='death'?deathBridge():null,spec=window.forgeDeathQA?.spec;
 if(!bridge||t<d*spec.start)return oldSampleEffects(dt,t,d,repeat);
 const source=bridge.proxies(star,d),oldParts=viewer.parts,oldW=viewer.W,oldRank=viewer.star;
 viewer.parts=source.parts;viewer.W=[source.worldMatrix];viewer.star=star;
 try{return oldSampleEffects(dt,t,d,repeat);}finally{viewer.parts=oldParts;viewer.W=oldW;viewer.star=oldRank;}
};
const oldScene=sceneParticles;sceneParticles=function(){
 if(!active()||!window.forgePhysicalScene)return oldScene();
 muted=true;try{return window.forgePhysicalScene([]);}finally{muted=false;}
};
// QA metadata uses actual R12 VFX vertices. The same geometry is never
// emitted as generic Forge ribbons during native rendering.
function publishForgeProfile(f){
 if(muted||!combat(f.clip))return;
 const s=robinState(f.clip,f.t,f.star),rig=art.sampleMotion(s.r,s.pose,s.local),p=chargePhase(s.r,s.pose,s.local,rig),shot=rig.shot;
 if(p.active&&p.intensity>.01)f.glow(world(p.anchor),.10+p.intensity*.18,'#8dc6a5',p.intensity*.7);
 if(shot?.released&&shot.secondsSinceRelease<.45){
  const q=shot.origin.map((x,i)=>x+shot.direction[i]*shot.secondsSinceRelease*shot.speed),a=q.map((x,i)=>x-shot.direction[i]*.42);
  f.ribbon([world(a),world(q)],s.c==='cast'?.07:.030,'#b3d5a5',.65);
 }
}
const registry=window.forgeVfxV2;if(registry){if(!registry.ids().includes(H))registry.register(H,publishForgeProfile);registry.replace(H,publishForgeProfile);}
const oldCapture=window.forgeSmoothQA?.capture;
if(oldCapture)window.forgeSmoothQA.capture=function(...args){if(!active()||!window.forgePhysicalScene)return oldCapture.apply(this,args);return sceneParticles();};

const oldCatalog=renderCatalog;renderCatalog=function(){oldCatalog();const a=document.querySelector('[data-id="robinHood"] .avatar');if(a)a.textContent='РГ';};
const countByRank=new Map();
function modelCount(r){
 if(!countByRank.has(r)){
  const groups=art.breakdown(r,'idle',0),n=Object.values(groups).flat().reduce((a,v)=>a+(v.triangles||0),0);
  countByRank.set(r,n.toLocaleString('uk-UA'));
 }return countByRank.get(r);
}
const oldInfo=renderInfo;renderInfo=function(){
 oldInfo();if(!active())return;
 const stats=$('#stats').querySelectorAll('strong');if(stats[1])stats[1].textContent=S.attack[star-1].join('–');
 if(stats[3])stats[3].textContent='1 / 0,90 с';
 $('#refnote').textContent='Три зоряні форми Робіна у спільній Кузні.';$('#ref').src=$('#bigref').src=data.ref;
 $('#count').textContent=modelCount(star)+' ТРИКУТНИКІВ · R12';
};
const oldSync=syncTraining;syncTraining=function(){
 if(!active())return oldSync();
 for(const n of ['mouseLab','mashaPoisonLab','sirkoGuardTest','forgePassiveLogicV7']){const el=document.getElementById(n);if(el)el.hidden=true;}
 const slider=$('#dummyDistance'),status=$('#trainingStatus'),d=distance();slider.min='1.25';slider.max='6.45';slider.step='.05';slider.value=d;
 $('#dummyValue').textContent=d.toFixed(2)+' кл.';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));status.hidden=!training.enabled;status.style.color= '#d5dcc9';
 status.textContent=clip==='attack'?(d>S.range?'Поза дальністю атаки':'Манекен · три постріли в циклі'):clip==='cast'?'Потужний постріл · '+S.powershot[star-1]+' шкоди':'';
};
const labels={reach:'ДО САГАЙДАКА',extract:'ВИЙМАЄ СТРІЛУ',transfer:'ПЕРЕНОСИТЬ СТРІЛУ',nock:'КЛАДЕ НА ТЯТИВУ',draw:'НАТЯГУЄ ТЯТИВУ',flight:'СТРІЛА В ПОЛЬОТІ'};
const oldTimeline=syncTimeline;syncTimeline=function(){
 const rv=oldTimeline();if(!active())return rv;
 const e=$('#phase');if(!e||!combat(clip))return rv;
 const s=robinState(clip,clock,star),q=art.sampleMotion(s.r,s.pose,s.local),p=chargePhase(s.r,s.pose,s.local,q);
 if(s.c==='cast'&&p.active)e.textContent='НАТЯГ '+Math.round(p.progress*100)+' %';
 else e.textContent=labels[q.retrieval?.phase]||((s.c==='attack'?'ПОСТРІЛ '+(s.n+1)+' / 3':'ПОВЕРНЕННЯ В СТІЙКУ'));
 return rv;
};
function framing(c,ar){
 const fight=combat(c)&&trainingOn(),d=distance(),side=Math.abs(Math.sin(state.yaw*Math.PI/180));
 const run=c==='walk',w=fight?2.45+d*side:run?3.12:2.86,h=Math.max(fight?3.98:3.74,w/Math.max(.35,ar));
 return {look:[run?-.16:0,run?1.52:1.57,fight?d*.49:0],dist:h/(2*Math.tan(.31))};
}
const oldCamera=forgeCamera;forgeCamera=function(dt){
 if(!active())return oldCamera(dt);
 const box=viewport.getBoundingClientRect(),ar=box.width/Math.max(1,box.height),p=framing(clip,ar),cam=viewer._forgeCamera;
 if(!cam)viewer._forgeCamera={t:p.look,d:p.dist};
 else{const k=1-Math.exp(-dt*12);cam.t=cam.t.map((x,i)=>x+(p.look[i]-x)*k);cam.d+=(p.dist-cam.d)*k;}
 viewer.target=viewer._forgeCamera.t.slice();viewer.dist=viewer._forgeCamera.d;
};
function dismount(){native.clear();native.group.visible=false;if(native.group.parent)native.group.parent.remove(native.group);if(foam)foam.hidden=true;frameKey=softRenderKey='';current=rendered=null;}
let exportBefore=null;
function setNativeExport(on){
 const button=$('#download');if(!button)return;
 if(on){
  if(exportBefore===null)exportBefore={disabled:button.disabled,title:button.getAttribute('title'),'aria-disabled':button.getAttribute('aria-disabled')};
  button.disabled=true;button.setAttribute('aria-disabled','true');button.title='Стандартний JSON Forge не містить процедурної моделі Робіна R12.';
 }else if(exportBefore){
  button.disabled=exportBefore.disabled;
  for(const key of ['title','aria-disabled'])if(exportBefore[key]===null)button.removeAttribute(key);else button.setAttribute(key,exportBefore[key]);exportBefore=null;
 }
}
const oldLoad=load;load=function(n){
 if(active()||n===H)dismount();
 if(n!==H)setNativeExport(false);
 const lastHero=id,rv=oldLoad(n);
 if(n===H){
  // A local approved Three.js r160 module is already available in Forge; no CDN/signon needed.
  if(!window.THREE){window.THREE=T;enableThree();}
  auto=false;state.yaw=-57;state.pitch=13;state.zoom=1;
  if(viewer){viewer._forgeCamera=null;if(backend!=='three'){const gl=viewer.gl;if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}else viewer.ctx?.clearRect(0,0,viewer.canvas.width,viewer.canvas.height);}}
  sample('idle',0,star);syncTraining();setNativeExport(true);
 }else if(lastHero===H)contacts.clear();
 return rv;
};
const oldSetClip=setClip;setClip=function(c){
 const rv=oldSetClip(c);if(active()){if(c==='attack')attackEpoch=attackIndex;frameKey=softRenderKey='';current=null;if(viewer)viewer._forgeCamera=null;}
 return rv;
};
window.robinHoodNativeBody=active;
window.robinHoodNativeDraw=(THREE,scene,camera,renderer)=>{
 if(foam)foam.hidden=true;
 if(!active()){if(native.group.visible)dismount();return;}
 if(native.group.parent!==scene)scene.add(native.group);
 native.group.visible=true;
 const s=current?.c===clip&&current.r===star?current:sample(clip,clock,star),mobile=viewport.clientWidth<580;
 const f=frameData(s,{small:mobile});
 native.group.updateMatrixWorld(true);native.group.getWorldPosition(vLook);
 vCamera.copy(camera.position).sub(vLook);
 // World -X corresponds to the archer's local +Z.
 const v=vCamera.set(vCamera.z,vCamera.y,-vCamera.x).normalize().toArray();
 native.draw(f.data,camera,opts(f,mobile?.68:1,v));
};
function fallback(view){
 if(!active()||backend==='three'){if(foam)foam.hidden=true;return false;}
 if(!foam){foam=document.createElement('canvas');foam.setAttribute('aria-hidden','true');foam.dataset.robinNativeFallback='1';foam.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';viewport.append(foam);renderer=createRobinRenderer(foam,{forceSoftware:true,powershotMaterialGLSL,powerOpacity,surfaceMaterialGLSL,surfaceMaterialCpu:robinSurfaceSoftware,autoMaterialGLSL,autoOpacity});}
 foam.hidden=false;
 const w=Math.max(2,viewport.clientWidth),h=Math.max(2,viewport.clientHeight),mobile=w<580,ar=w/h,scale=Math.min(1,500/w,430/h),pw=Math.round(w*scale),ph=Math.round(h*scale);
 const p=framing(clip,ar),tar=view.target||p.look,d=(view.dist||p.dist)/state.zoom;
 const s=current?.c===clip&&current.r===star?current:sample(clip,clock,star),f=frameData(s,{fallback:true,small:mobile});
 const k=[serial,pw,ph,state.yaw,state.pitch,state.zoom,d,...tar].join('/');
 if(softRenderKey===k)return true;if(foam.width!==pw||foam.height!==ph){foam.width=pw;foam.height=ph;}softRenderKey=k;
 const a=state.yaw*Math.PI/180,b=state.pitch*Math.PI/180;
 const half=d*Math.tan(.31);
 fallbackCamera.left=-half*ar;fallbackCamera.right=half*ar;fallbackCamera.top=half;fallbackCamera.bottom=-half;fallbackCamera.updateProjectionMatrix();fallbackCamera.position.set(tar[0]+d*Math.sin(a)*Math.cos(b),tar[1]+d*Math.sin(b),tar[2]+d*Math.cos(a)*Math.cos(b));fallbackCamera.lookAt(...tar);fallbackCamera.updateMatrixWorld(true);
 projection.multiplyMatrices(fallbackCamera.projectionMatrix,fallbackCamera.matrixWorldInverse).multiply(nativeMatrix);
 const direction=[Math.cos(a)*Math.cos(b),Math.sin(b),-Math.sin(a)*Math.cos(b)];
 renderer.render(f.data,projection.elements,opts(f,mobile?.68:1,direction));return true;
}
for(const K of [DomViewer,SoftViewer]){
 const r=K.prototype.render;K.prototype.render=function(...args){if(this===viewer&&fallback(this))return;return r.apply(this,args);};
}
window.robinHoodForgeQA={data,model,duration,stateAt:robinState,sample,frame:frameData,contact,launch:contactOf,arrows:art.equipmentTrace,stats:S,
 canonicalFrame:art.frame,version:art.artRevision,source:SOURCE,native:true,standalone:false,drawStats:()=>backend==='three'?native.metrics():renderer?.stats(),
 visible:()=>active()&&(native.group.visible||!!(foam&&!foam.hidden)),markup:()=>({desktop:document.querySelectorAll('[data-id="robinHood"]').length,mobile:Array.from($('#mobilePick')?.options??[]).filter(o=>o.value===H).length})};
renderCatalog();
if(active()||new URLSearchParams(location.search).get('hero')===H)load(H);

