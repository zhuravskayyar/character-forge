// Residual water left on the earth by Rusalka's *ordinary* shore, not a spell.
// The rows are sampled in travelled/world distance. While the root advances, a
// previously deposited branch or edge holds its place and dries from the sides.
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const step=.035, rows=54, across=[-1,-.83,-.44,-.17,.12,.42,.81,1];
const shore=-.91, limit=1.48;
const vein=(q,k)=>.59*Math.sin(q*7.1+k)+.27*Math.sin(q*18.6+1.4*k)+.14*Math.sin(q*39.4-k*.67);

export function createWetTrail(T,root){
 const group=new T.Group();group.name='Слід води на землі';root.add(group);group.visible=false;
 const bands=[
  // One broad stain and two little side drains, not separate deposited discs.
  {a:across,y:-.0123,o:-2}, {a:[-1,-.47,.36,1],y:-.0118,o:-1},
  {a:[-1,-.47,.36,1],y:-.0117,o:-1},
  {a:[-1,0,1],y:-.0113,o:-.5},{a:[-1,0,1],y:-.0113,o:-.5}
 ];
 const dark=new T.Color(0x102e32),wet=new T.Color(0x426b6a),spec=new T.Color(0xa6c8b7);
 const side=new T.Color(0x355954),color=new T.Color();
 const tUniform={value:0};
 for(let k=0;k<bands.length;k++){
  const b=bands[k],cols=b.a.length,n=rows*cols,i=[];
  b.geom=new T.BufferGeometry();
  b.pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  b.rgba=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
  b.coord=new T.BufferAttribute(new Float32Array(n*2),2).setUsage(T.DynamicDrawUsage);
  b.geom.setAttribute('position',b.pos);b.geom.setAttribute('color',b.rgba);b.geom.setAttribute('uv',b.coord);
  for(let j=1;j<rows;j++)for(let m=1;m<cols;m++){let ix=j*cols+m;i.push(ix-1,ix-cols,ix-cols-1,ix-1,ix,ix-cols);}
  b.geom.setIndex(i);
  b.mat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false});
  // Low moving glancing reflections travel through the film, while grain
  // etched in the mud remains rooted in floor coordinates, unlike a decal UV.
  b.mat.onBeforeCompile=shader=>{
   shader.uniforms.uTrailT=tUniform;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWetFloor;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWetFloor=uv;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWetFloor; uniform float uTrailT;').replace('#include <color_fragment>',`#include <color_fragment>
    float f=vWetFloor.x*64.0+vWetFloor.y*8.0+2.3*sin(vWetFloor.y*10.0+vWetFloor.x*6.0)+.65*sin(vWetFloor.y*23.0);
    float line=smoothstep(.70,1.0,cos(f+sin(uTrailT*.73+vWetFloor.y*2.7)*.7));
    float pocket=smoothstep(.25,.91,sin(vWetFloor.y*16.0+vWetFloor.x*7.0));
    diffuseColor.rgb+=vec3(.008,.025,.023)*line*pocket;`);
  };
  b.mesh=new T.Mesh(b.geom,b.mat);b.mesh.name=['Темна мокра земля','Лівий струмок','Правий струмок','Срібло на мілині','Відблиск у протоці'][k];
  b.mesh.renderOrder=b.o;b.mesh.frustumCulled=false;group.add(b.mesh);
 }
 const edge={x:0,z:0};
 const xAt=(z)=>-.30+.052*Math.sin(z*4.85+.9)+.049*Math.sin(z*8.3+2.4)+.019*Math.sin(z*18.7);
 let dead=false;
 function update(t,mode,debug={},waist){
  if(dead)return;const d=Number(debug.travel);
  group.visible=mode==='crawl'&&Number.isFinite(d)&&d>.008;
  if(!group.visible)return;
  tUniform.value=Number.isFinite(t)?t:0;
  let sx=-.30,sz=shore;
  if(debug.marshFlow?.sample){debug.marshFlow.sample(sx,sz,edge);if(Number.isFinite(edge.x)&&Number.isFinite(edge.z)){sx=edge.x;sz=edge.z;}}
  const seam=d+sz,first=Math.floor((seam-limit-.09)/step);
  for(let j=0;j<rows;j++){
   const world=(first+j)*step,z=world-d,back=seam-world;
   const near=ease((back+.22)/.17),spawn=ease((world-(shore-.03))/.115);
   const length=limit+.028*Math.sin(world*8);
   const remaining=clamp(1-Math.max(0,back)/length);
   const dry=ease(remaining),attach=ease(1-clamp(back/.43));
   const core=xAt(world)+(sx-xAt(world))*attach;
   const spread=(.104+.091*remaining+.050*vein(world,2.1)+.032*vein(world,4.6))*(.26+.74*dry);
   for(let k=0;k<bands.length;k++){
    const b=bands[k],cols=b.a.length;
    const fork=k===1||k===2,highlight=k>2,sign=k===1||k===3?-1:1;
    const wav=vein(world,2.22*k+.43);
    const branchWet=ease((wav+(k===1?.59:.51))/.74);
    const borrow=.54+.48*branchWet;
    const cx=k===0?core:fork?core+sign*spread*(.79+.41*borrow+.27*wav):core+sign*spread*(.51+.27*wav);
    const half=k===0?spread:fork?spread*(.055+.170*branchWet):spread*(.018+.046*branchWet);
    for(let i=0;i<cols;i++){
     const v=j*cols+i,u=b.a[i],s=Math.abs(u),ox=half*u*(1+.12*wav*u);
     const x=cx+ox,grain=.5+.5*vein(world+u*.026,2.17);
     const glint=highlight?ease((wav+.12)/.64)*(.75+.25*Math.sin(world*13.8+k+t*.8)):
         fork?.25+.56*branchWet:.12+.40*grain+.15*u+.31*Math.max(0,Math.sin(u*7.4+world*5.7+wav));
     color.copy(highlight?wet:fork?side:dark).lerp(highlight?spec:wet,clamp(glint));
     const edgeA=k===0?1-ease((s-.58)/.44):1-ease((s-.20)/.815);
     let alpha=near*spawn*ease(remaining*1.75)*edgeA;
     alpha*=highlight?.48*glint*dry:fork?.52*branchWet*dry:.28+.56*dry;
     b.pos.setXYZ(v,x,b.y,z);b.rgba.setXYZW(v,color.r,color.g,color.b,alpha);
     b.coord.setXY(v,x,world);
    }
   }
  }
  for(const b of bands){b.pos.needsUpdate=b.rgba.needsUpdate=b.coord.needsUpdate=true;}
 }
 return {group,update,dispose(){if(dead)return;dead=true;root.remove(group);for(const b of bands){b.geom.dispose();b.mat.dispose();}}};
}
