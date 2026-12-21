/* V11 rendering for the native Forge viewport, not a second viewer or game integration.
   The host owns the clip clock, model, input, and UI. These layers are Cat-only. */
import {createDuelVFX} from './puss-v11/duel-vfx.mjs?forgeRev=d94ba8064c5127d689ee';
import {atelierProfile,makeAtelierMaterial,makeAtelierEnvironment} from './puss-v11/atelier-materials.mjs?forgeRev=e6d7acaf3f584a3b221e';

const CAT='pussInBoots',NEAR=1.47;
const finite=(x,f)=>Number.isFinite(x)?x:f;
const pt=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
const empty={active:0,planted:0,sections:0,marks:0};
const cold={phase:'off',charge:0,impact:0,fragments:0};
let localThreePromise;
const localThree=()=>localThreePromise??=import('./puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847').catch(()=>undefined);

export function createPussAtelierBatch(THREE,parent,model,{rival=false,lighting=true}={}){
 const group=new THREE.Group(),source=model.parts,byKey=new Map(),material=new Map();
 group.name=rival?'Puss V11 rival atelier':'Puss V11 hero atelier';parent.add(group);
 const geo=new THREE.BoxGeometry(1,1,1),p=new THREE.Vector3(),v=new THREE.Vector3(),q=new THREE.Quaternion(),m=new THREE.Matrix4(),instance=new THREE.Matrix4();
 const texture=lighting&&typeof document!=='undefined'?makeAtelierEnvironment(THREE):null;
 if(texture)texture.mapping=THREE.EquirectangularReflectionMapping;
 for(const part of source){
  if(rival&&['Vane','Quill'].includes(part.j))continue;
  const profile=atelierProfile(part),key=[part.col,part.em,profile].join('/');
  let bin=byKey.get(key);
  if(!bin){bin={assign:[],part,profile};byKey.set(key,bin);}
  const local=new THREE.Matrix4().compose(p.fromArray(part.c),q,v.fromArray(part.s));
  bin.assign.push({part,local});
 }
 for(const [key,bin] of byKey){
  const color=new THREE.Color(bin.part.col);
  if(rival){
   const hsl={};color.getHSL(hsl);
   if(hsl.s>.19&&hsl.h>.25&&hsl.h<.65)color.setHSL(.077,.43,Math.max(.14,hsl.l*.81));
   else if(hsl.s>.28&&(hsl.h>.78||hsl.h<.035))color.setHSL(.58,.16,hsl.l*.83);
   else if(hsl.l>.48&&hsl.s>.12&&!['steel','gold'].includes(bin.profile))color.lerp(new THREE.Color('#a9a7a5'),.36);
  }
  const mat=makeAtelierMaterial(THREE,{color,profile:bin.profile,em:bin.part.em});
  if(texture){mat.envMap=texture;mat.needsUpdate=true;}
  material.set(key,mat);
  const mesh=new THREE.InstancedMesh(geo,mat,bin.assign.length);
  mesh.name='Atelier '+bin.profile;mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bin.mesh=mesh;group.add(mesh);
 }
 function draw(viewer,rank=1,offsets,world){
  group.visible=Boolean(viewer?.W);
  if(!group.visible)return 0;
  let total=0;
  for(const bin of byKey.values()){
   let count=0;
   for(const {part,local} of bin.assign){
    if(part.st[0]>rank||part.st[1]<rank)continue;
    const w=viewer.W[viewer.jidx[part.j]];if(!w)continue;
    m.fromArray(w).multiply(local);
    const shift=offsets?.get?.(part.n);
    if(shift){m.elements[12]+=shift[0];m.elements[13]+=shift[1];m.elements[14]+=shift[2];}
    if(world)instance.multiplyMatrices(world,m);else instance.copy(m);
    bin.mesh.setMatrixAt(count++,instance);
   }
   bin.mesh.count=count;bin.mesh.instanceMatrix.needsUpdate=true;total+=count;
  }
  return total;
 }
 return {group,draw,dispose(){group.removeFromParent();for(const bin of byKey.values())bin.mesh.dispose?.();for(const x of material.values())x.dispose();geo.dispose();texture?.dispose();}};
}

export function createPussForgePresentation({getFrame,viewport,getBackend,getThree=()=>globalThis.THREE}){
 if(typeof getFrame!=='function')throw new TypeError('Expected native Forge frame callback');
 let primary=null,backup=null,overlay=null,ctx=null,THREEFallback=null,requested=false,gone=false,renderer='none';
 function ob(THREE,scene,camera,container){
  return {THREE,scene,camera,fx:createDuelVFX({container,THREE,scene,camera,showLabels:false})};
 }
 function prepare(entry,frame){
  if(!entry)return;
  const {fx}=entry;
  const active=frame&&(frame.id===undefined||frame.id===CAT);
  const rank=Math.max(1,Math.min(3,Number(frame?.star)||1)),outcome=frame?.outcome??'win';
  if(!active||!['cast','attack'].includes(frame.clip)){fx.draw(0,rank,outcome);return false;}
  const time=Math.max(0,finite(frame.time,0)),viewer=frame.viewer;
  const training=frame.training??{},distance=finite(training.distance,finite(frame.distance,NEAR));
  const ok=training!==false&&training.enabled!==false&&training.valid!==false&&distance<=1.72;
  const w=viewer?.W?.[viewer?.jidx?.Rapier];
  const ports={
   ...frame.sockets,
   ...(frame.rapierAt?{rapierAt:frame.rapierAt}:{}),
   ...(frame.rivalRapierAt?{rivalRapierAt:frame.rivalRapierAt}:{}),
   ...(frame.hitContactAt?{hitContactAt:frame.hitContactAt}:{}),
  };
  if(!ports.rapierBase&&w){ports.rapierBase=pt(w,0,0,.16);ports.rapierMid=pt(w,0,0,.60);ports.rapierTip=pt(w,0,0,1.02);}
  ports.worldHero??=[0,0,0];ports.worldTarget??=[0,0,distance];
  if(frame.clip==='cast'){fx.draw(ok?time:0,rank,outcome,ports);return ok;}
  const attack=frame.attack;
  if(!attack){fx.draw(0,rank,outcome);return false;}
  ports.attack={time:finite(attack.time,time),hit:ok?attack.hit:Infinity,variant:attack.variant??0};
  fx.draw(0,rank,outcome,ports);return ok;
 }
 function drawThree(THREE,scene,camera,_renderer){
  const f=getFrame();
  if(overlay)overlay.hidden=true;
  if(!f){prepare(primary,null);renderer='none';return false;}
  if(!primary||primary.scene!==scene||primary.camera!==camera||primary.THREE!==THREE){
   primary?.fx.dispose();primary=ob(THREE,scene,camera,viewport??{clientHeight:1,clientWidth:1});
  }
  renderer='three';return prepare(primary,f);
 }
 function canvas(){
  if(overlay||!viewport)return;
  const doc=viewport.ownerDocument||globalThis.document;if(!doc)return;
  overlay=doc.createElement('canvas');overlay.className='puss-v11-effects';overlay.setAttribute('aria-hidden','true');
  overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
  viewport.append(overlay);overlay.hidden=true;ctx=overlay.getContext?.('2d');
 }
 function drawFallback(viewer){
  if(getBackend?.()==='three'){if(overlay)overlay.hidden=true;return false;}
  const f=getFrame();prepare(primary,null);
  if(!f||!viewer){prepare(backup,null);if(overlay)overlay.hidden=true;renderer='none';return false;}
  const T=getThree?.()||THREEFallback;
  if(!T){
   if(!requested){requested=true;void localThree().then(t=>{if(!gone)THREEFallback=t;});}
   return false;
  }
  canvas();if(!ctx||!overlay)return false;
  const w=Math.max(1,viewport.clientWidth||viewer.canvas?.clientWidth||1),h=Math.max(1,viewport.clientHeight||viewer.canvas?.clientHeight||1),d=Math.min(1.6,globalThis.devicePixelRatio||1);
  if(overlay.width!==Math.round(w*d)||overlay.height!==Math.round(h*d)){overlay.width=Math.round(w*d);overlay.height=Math.round(h*d);}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  if(!backup||backup.THREE!==T){
   backup?.fx.dispose();const sc=new T.Scene(),ca=new T.PerspectiveCamera(.62*180/Math.PI,w/h,.10,100);
   backup=ob(T,sc,ca,viewport);
  }
  const camera=backup.camera,target=viewer.target??[0,1.1,.54],yaw=finite(viewer.yaw,-48)*Math.PI/180,pitch=finite(viewer.pitch,9)*Math.PI/180,dist=finite(viewer.dist,4.7)/Math.max(.01,finite(viewer.zoom,1));
  camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.set(target[0]+dist*Math.cos(pitch)*Math.sin(yaw),target[1]+dist*Math.sin(pitch),target[2]+dist*Math.cos(pitch)*Math.cos(yaw));
  camera.lookAt(...target);camera.updateMatrixWorld();
  const drawn=prepare(backup,f);overlay.hidden=!drawn;renderer=drawn?'canvas':'none';
  if(!drawn)return false;
  const p=new T.Vector3(),project=v=>{p.copy(v).project(camera);return [w*(.5+.5*p.x),h*(.5-.5*p.y),p.z];};
  for(const pass of ['ground','behind','air'])backup.fx.canvas(ctx,project,pass);
  return true;
 }
 function dispose(){gone=true;primary?.fx.dispose();backup?.fx.dispose();overlay?.remove();primary=backup=overlay=ctx=null;renderer='none';}
 return {drawThree,drawFallback,dispose,counts(){const effect=renderer==='three'?primary?.fx:renderer==='canvas'?backup?.fx:null;
  return {renderer,barrier:effect?.barrierCounts()??empty,counterblade:effect?.riposteVisual()??cold};}};
}

