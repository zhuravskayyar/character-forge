/* Approved R12 native Forge bridge.
 * No host hooks, timers, camera ownership, canvas or stand UI here.
 * The two meshes use the same local interleaved surfaces/GLSL as the approved
 * preview; the parent places them in the existing Three.js viewport. */
import {robinFragmentGLSL} from './robin-r12/render.mjs?forgeRev=61e6cf8658738ca28ee2';
import {surfaceMaterialGLSL} from './robin-r11/materials.mjs?forgeRev=abab219675d6990e59eb';
import {autoMaterialGLSL} from './robin-r11/auto-vfx.mjs?forgeRev=9f34e0bce03e86ec4563';
import {powershotMaterialGLSL} from './robin-r12/powershot-vfx.mjs?forgeRev=6b4f539d956b2285f596';

export const robinNativeVertexGLSL = `
precision highp float;
attribute vec3 p,n,c;
attribute float em;
uniform mat4 projectionMatrix,modelViewMatrix;
varying vec3 C,N,P; varying float E;
void main(){
 C=c;N=n;P=p;E=em;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
export const robinNativeFragmentGLSL=robinFragmentGLSL({surfaceMaterialGLSL,autoMaterialGLSL,powershotMaterialGLSL});

const EMPTY=new Float32Array(0),X=[1,0,0],Y=[0,1,0],Z=[0,0,1],ZERO=[0,0,0],NEUTRAL=[.39,.66,.55];
const isArray3=v=>v?.length===3&&Number.isFinite(v[0])&&Number.isFinite(v[1])&&Number.isFinite(v[2]);
const number=(v,f=0)=>Number.isFinite(v)?v:f;
const SOLID_ARROW_MIN=1.77,SOLID_ARROW_MAX=1.80;
export function isRobinTranslucentTag(tag){return tag>=1.001&&!(tag>=SOLID_ARROW_MIN&&tag<SOLID_ARROW_MAX);}
export function createRobinFrameSplit(){
 let solids=new Float32Array(400000),effects=new Float32Array(30000);
 const order=[],depth=[];
 // viewDir points towards the camera, so increasing projected depth is closer.
 // Stable back-to-front sorting of softly shaded geometry only. Hard triangles
 // keep author ordering, so all physical/nocked/projectile arrows still write
 // depth and are shaded with the approved event lighting.
 return function split(data=EMPTY,viewDir=Z){
  if(!(data instanceof Float32Array)||data.length%30)throw TypeError('Robin Forge expects interleaved triangle groups.');
  if(solids.length<data.length)solids=new Float32Array(Math.max(data.length,2*solids.length));
  let p=0,advance=0;order.length=0;depth.length=0;
  const [x,y,z]=viewDir;
  for(let i=0;i<data.length;i+=30){
   const tag=Math.max(data[i+9],data[i+19],data[i+29]);
   if(!isRobinTranslucentTag(tag))continue;
   if(i>p){solids.set(data.subarray(p,i),advance);advance+=i-p;}p=i+30;order.push(i);
   depth[i/30]=(data[i]+data[i+10]+data[i+20])*x+(data[i+1]+data[i+11]+data[i+21])*y+(data[i+2]+data[i+12]+data[i+22])*z;
  }
  if(p<data.length){solids.set(data.subarray(p),advance);advance+=data.length-p;}
  const count=30*order.length;
  if(effects.length<count)effects=new Float32Array(Math.max(count,2*effects.length));
  order.sort((a,b)=>depth[a/30]-depth[b/30]||a-b);
  for(let i=0;i<order.length;i++){const j=order[i];effects.set(data.subarray(j,j+30),i*30);}
  return [solids.subarray(0,advance),effects.subarray(0,count)];
 };
}
function passUniforms(T,soft){
 const many=['cameraDir','lightPos','lightColor','robinBowOrigin','robinBowUp','robinBowAcross','chargeTail','chargeTip','chargeUpper','chargeLower','chargeGrip','chargeAxis','chargeUp'];
 const scalars={tm:0,lightGain:0,lightRadius:1,softPass:soft?1:0,quality:1,robinBowFrame:0,robinSurfaceQuality:0,chargeGain:0};
 return Object.fromEntries([...many.map(n=>[n,{value:new T.Vector3()}]),...Object.entries(scalars).map(([k,value])=>[k,{value}])]);
}
function pass(T,soft){
 const uniforms=passUniforms(T,soft);
 const material=new T.RawShaderMaterial({name:soft?'Robin R12 authored wind':'Robin R12 voxel surfaces',
  vertexShader:robinNativeVertexGLSL,fragmentShader:robinNativeFragmentGLSL,uniforms,
  side:T.DoubleSide,depthTest:true,depthWrite:!soft,transparent:soft,toneMapped:false,
  premultipliedAlpha:soft,forceSinglePass:true,
  ...(soft?{blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendEquationAlpha:T.AddEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}:{})});
 const mesh=new T.Mesh(new T.BufferGeometry(),material);
 mesh.frustumCulled=false;mesh.visible=false;
 if(soft)mesh.renderOrder=12;
 let stream=null;
 function load(data){
  if(!data.length){mesh.visible=false;mesh.geometry.setDrawRange(0,0);return;}
  if(!stream||stream.array.length<data.length){
   // An interleaved position alias preserves Three's draw-count contract
   // while the actual vertex shader consumes p,n,c,em at the approved offsets.
   // Allocate complete triangle records: Three can compute a sphere even for
   // non-frustum-culled meshes while building its transparent sort list.
   const cap=Math.ceil(data.length/30720)*30720,g=new T.BufferGeometry();
   stream=new T.InterleavedBuffer(new Float32Array(cap),10).setUsage(T.DynamicDrawUsage);
   const attrs=[['p',3,0],['n',3,3],['c',3,6],['em',1,9]];
   for(const [key,num,offset] of attrs)g.setAttribute(key,new T.InterleavedBufferAttribute(stream,num,offset,false));
   g.setAttribute('position',g.attributes.p);
   mesh.geometry.dispose();mesh.geometry=g;
  }
  stream.array.set(data);
  if(stream.clearUpdateRanges){stream.clearUpdateRanges();stream.addUpdateRange(0,data.length);}
  else if(stream.updateRange){stream.updateRange.offset=0;stream.updateRange.count=data.length;}
  stream.needsUpdate=true;
  mesh.geometry.setDrawRange(0,data.length/10);
  mesh.visible=true;
 }
 function state(cameraDir,opts){
  const put=(n,v,f=ZERO)=>uniforms[n].value.fromArray(isArray3(v)?v:f);
  const time=number(opts.time),quality=number(opts.quality,1),bow=opts.bow,
    light=opts.light??{},charge=opts.charge??{};
  uniforms.tm.value=time;uniforms.quality.value=quality;
  put('cameraDir',cameraDir,Z);
  put('lightPos',light.position);put('lightColor',light.color,NEUTRAL);
  uniforms.lightGain.value=number(light.gain);uniforms.lightRadius.value=number(light.radius,1);
  uniforms.robinBowFrame.value=bow?1:0;uniforms.robinSurfaceQuality.value=quality<.75?-.45:0;
  put('robinBowOrigin',bow?.grip);put('robinBowUp',bow?.up,Y);put('robinBowAcross',bow?.direction,X);
  uniforms.chargeGain.value=number(charge.gain);
  put('chargeTail',charge.tail);put('chargeTip',charge.tip);
  put('chargeUpper',charge.bowUpper);put('chargeLower',charge.bowLower);
  put('chargeGrip',charge.grip);put('chargeAxis',charge.axis,X);put('chargeUp',charge.up,Y);
 }
 return {mesh,load,state,dispose(){mesh.geometry.dispose();material.dispose();}};
}
export function createRobinThree(T){
 const group=new T.Group();group.name='Character Forge: Robin Hood R12';group.rotation.y=-Math.PI*.5;group.visible=false;
 const hard=pass(T,false),soft=pass(T,true);
 group.add(hard.mesh,soft.mesh);
 const split=createRobinFrameSplit(),inverse=new T.Matrix4(),axis=new T.Vector3(),v=[0,0,1];
 let info={opaqueTriangles:0,transparentTriangles:0,backend:'three',visible:false};
 function draw(data,camera,opts={}){
  if(!data?.length){clear();return info;}
  if(camera?.getWorldDirection){
   // R12 shader coordinates remain model-local. The existing camera owns
   // projection, camera movement, overlays and the Forge scene depth buffer.
   group.updateWorldMatrix(true,false);inverse.copy(group.matrixWorld).invert();
   camera.getWorldDirection(axis).negate().transformDirection(inverse);axis.toArray(v);
  }else if(isArray3(opts.cameraDir))for(let i=0;i<3;i++)v[i]=opts.cameraDir[i];
  const [s,f]=split(data,v);
  for(const p of [hard,soft])p.state(v,opts);
  hard.load(s);soft.load(f);group.visible=true;
  info={opaqueTriangles:s.length/30,transparentTriangles:f.length/30,backend:'three',visible:true};
  return info;
 }
 function clear(){
  group.visible=false;hard.load(EMPTY);soft.load(EMPTY);
  info={opaqueTriangles:0,transparentTriangles:0,backend:'three',visible:false};
 }
 function dispose(){clear();hard.dispose();soft.dispose();group.removeFromParent();}
 return {group,draw,clear,dispose,metrics:()=>({...info})};
}
