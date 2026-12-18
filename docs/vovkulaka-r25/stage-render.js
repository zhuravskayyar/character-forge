/* Robin Hood R11 — authored material & layered wind renderer.
   Mesh geometry/animation stays in the R10-compatible assembly contract.
   Hard voxels write depth. The wind pass reads that depth and does not write
   it, combining luminous filaments, half-opaque fringes and distinct wakes.
   Canvas fallback rasterizes the same triangles with equivalent ordering. */
const Y=[0,1,0],Z=[0,0,1],ZERO=[0,0,0],MINT=[.39,.66,.55],JADE=[.34,.69,.56],WARM=[.80,.65,.36],COOL_BG=[.235,.32,.282];
const mix=(a,b,t)=>a+(b-a)*t, unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),norm=v=>v?.length===3&&v.every(Number.isFinite)?v:Z;
const RENEW=1.001;
const hardArrow=t=>t>=1.77&&t<1.80;
const KEY=unit([-.62,.92,.78]),FILL=unit([.8,.36,-.65]);
export const shaderTagBands=Object.freeze({solid:[0,1],aa:[1.001,2],q:[2,3]});
// Actual charge/release/contact ages. This light does not generate any attacks,
// projected hit rings, physics, or speculative impacts.
export function lightAt(pose,t,q,contact=null){
 if(!q||!Number.isFinite(t))return {position:ZERO,color:MINT,gain:0,radius:1};
 const cast=pose==='cast',aa=pose==='attack'||pose==='attack2'||pose==='attack3';
 if(!cast&&!aa)return {position:ZERO,color:MINT,gain:0,radius:1};
 const h=contact?t-contact.time:-1;
 if(contact&&h>=0&&h<.40&&contact.point?.length===3){
  const k=(1-ease(h/.40))*(.77+.23*ease(h/.032));
  return {position:contact.point,color:cast?JADE:WARM,gain:(cast?.78:.54)*k,radius:cast?.89:.64};
 }
 const shot=q.shot||{},age=shot.secondsSinceRelease??-1;
 if(shot.released&&age>=0&&age<(cast?.28:.12)&&shot.origin&&shot.direction){
  const point=plus(shot.origin,shot.direction,Math.max(0,age)*(shot.speed??0));
  return {position:point,color:cast?JADE:WARM,gain:(cast?.29:.16)*(1-ease(age/(cast?.28:.12))),radius:cast?.72:.40};
 }
 if(cast&&t>1.0&&t<1.50&&q.bow?.front)return {position:q.bow.front,color:MINT,gain:.21*ease((t-1.0)/.50),radius:.56};
 return {position:ZERO,color:MINT,gain:0,radius:1};
}

export const robinVertexGLSL=`
attribute vec3 p,n,c;attribute float em;uniform mat4 vp;
varying vec3 C,N,P; varying float E;
void main(){C=c;N=n;P=p;E=em;gl_Position=vp*vec4(p,1.);}
`;
const FALLBACK_SURFACE=`
vec3 robinSurface(vec3 albedo,vec3 worldPos,vec3 n,vec3 viewDir,float time){
 float key=max(0.,dot(n,normalize(vec3(-.62,.92,.78))));
 float fill=max(0.,dot(n,normalize(vec3(.8,.36,-.65))));
 float grain=(sin(dot(worldPos,vec3(57.1,43.6,51.7)))*sin(dot(worldPos,vec3(22.9,19.5,-25.5))))*.019;
 float rim=pow(1.-clamp(dot(n,viewDir),0.,1.),3.)*.085;
 return albedo*(.51+.79*key+.23*fill+grain)+rim*vec3(.11,.18,.16);
}
`;
const FALLBACK_AUTO=`
vec4 robinAuto(vec3 rgb,vec3 p,vec3 n,float tag,float time,vec3 viewDir){
 float s=sin(dot(p,vec3(10.3,25.9,-8.7))-time*16.);
 float breath=.64+.36*s*s;
 float silhouette=.70+.30*abs(dot(n,viewDir));
 return vec4(min(vec3(1.),rgb*(1.01+.17*s)+vec3(.15,.13,.067)*max(0.,s)*.46),
  clamp((.30+(tag-1.)*.39)*breath*silhouette,.13,.89));
}
`;
const FALLBACK_POWER=`
vec4 robinPower(vec3 rgb,vec3 p,vec3 n,float tag,float time,vec3 viewDir){
 float l=clamp((tag-2.)*1.1,0.,1.),r=abs(dot(n,viewDir));
 float s=sin(14.5*p.x+9.1*p.y-23.3*p.z+6.9*time+.75*sin(15.*p.z-time*5.));
 return vec4(rgb*(.91+.13*s)+vec3(.051,.078,.073)*max(0.,s),
  clamp((.31+.46*l)*(.70+.30*r)*(.82+.18*s),.09,.88));
}
`;
export function robinFragmentGLSL({surfaceMaterialGLSL,autoMaterialGLSL,powershotMaterialGLSL}={}){
 return `precision mediump float;
 varying vec3 C,N,P;varying float E;
 uniform float tm,lightGain,lightRadius,softPass,quality;
 uniform vec3 cameraDir,lightPos,lightColor;
 ${surfaceMaterialGLSL||FALLBACK_SURFACE}
 ${autoMaterialGLSL||FALLBACK_AUTO}
 ${powershotMaterialGLSL||FALLBACK_POWER}
 vec3 stageLight(vec3 rgb,vec3 pos,vec3 n){
  vec3 ray=lightPos-pos;float d=length(ray),r=max(.001,lightRadius);
  float mask=(1.-smoothstep(0.,1.,d/r));
  float facing=.32+.68*max(0.,dot(n,ray/max(.001,d)));
  return rgb+lightColor*(.46*(.31+rgb*.69)*lightGain*mask*mask*facing);
 }
 void main(){
  vec3 Nn=normalize(N),V=normalize(cameraDir);
  if(softPass<.5){
   vec3 col=robinSurface(C,P,Nn,V,tm);
   // Gentle desaturation only on the far edge of the shared stand.
   float fog=smoothstep(.15,3.8,max(0.,-dot(P-vec3(0.,1.4,0.),V)))*.21;
   col=mix(col,vec3(.235,.32,.282),fog);
   if(E>=1.77&&E<1.80) col=robinAuto(C,P,Nn,E,tm,V).rgb;
   else col=mix(col,C,clamp(E,0.,1.));
   col=stageLight(col,P,Nn);
   gl_FragColor=vec4(clamp(col,0.,1.),1.);
  }else{
   vec4 layer=E<2.?robinAuto(C,P,Nn,E,tm,V):robinPower(C,P,Nn,E,tm,V);
   // Alpha and color are authored by the effect, not additive on every facet.
   // Software and WebGL both use back-to-front coverage after opaque depth rejection.
   float a=clamp(layer.a,0.,.93);
   if(a<.014)discard;
   vec3 color=clamp(layer.rgb,0.,1.);
   gl_FragColor=vec4(color*a,a);
  }
 }`;
}

function createBatch(){
 let solids=new Float32Array(400000),fx=new Float32Array(30000),order=[],depth=[];
 return (src,M)=>{
  order.length=0;depth.length=0;let s=0,f=0;
  if(solids.length<src.length)solids=new Float32Array(Math.max(src.length,solids.length*2));
  let start=0;
  for(let i=0;i<src.length;i+=30){
   const tag=Math.max(src[i+9],src[i+19],src[i+29]);
   if(tag>=RENEW&&!hardArrow(tag)){
    if(i>start){solids.set(src.subarray(start,i),s);s+=i-start;}start=i+30;
    order.push(i);
    depth[i/30]=(src[i]+src[i+10]+src[i+20])*M[2]+(src[i+1]+src[i+11]+src[i+21])*M[6]+(src[i+2]+src[i+12]+src[i+22])*M[10];
   }
  }
  if(src.length>start){solids.set(src.subarray(start),s);s+=src.length-start;}
  const cap=order.length*30;
  if(fx.length<cap)fx=new Float32Array(Math.max(cap,2*fx.length));
  order.sort((a,b)=>depth[b/30]-depth[a/30]||a-b);
  for(const i of order){fx.set(src.subarray(i,i+30),f);f+=30;}
  return [solids.subarray(0,s),fx.subarray(0,f)];
 };
}
// Stream already partitioned by frameVovkulaka. Names/ordering match the
// legacy batch pass, but opaque data are neither scanned nor copied.
function createSoftSorter(){
 let fx=new Float32Array(30000),order=[],depth=[];
 return (src,M)=>{
  if(!src.length)return src;
  if(fx.length<src.length)fx=new Float32Array(Math.max(src.length,2*fx.length));
  order.length=src.length/30;depth.length=order.length;
  for(let i=0,j=0;i<src.length;i+=30,j++){
   order[j]=i;
   depth[j]=(src[i]+src[i+10]+src[i+20])*M[2]+(src[i+1]+src[i+11]+src[i+21])*M[6]+(src[i+2]+src[i+12]+src[i+22])*M[10];
  }
  order.sort((a,b)=>depth[b/30]-depth[a/30]||a-b);
  for(let k=0;k<order.length;k++)fx.set(src.subarray(order[k],order[k]+30),k*30);
  return fx.subarray(0,src.length);
 };
}
function configureGpu(gl,vs,fs){
 const shader=(type,source)=>{
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;
 };
 const shaders=[shader(gl.VERTEX_SHADER,vs),shader(gl.FRAGMENT_SHADER,fs)],pr=gl.createProgram();
 shaders.forEach(s=>gl.attachShader(pr,s));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 shaders.forEach(s=>gl.deleteShader(s));gl.useProgram(pr);
 const loc=Object.fromEntries(['vp','tm','cameraDir','lightPos','lightColor','lightGain','lightRadius','softPass','quality','robinBowOrigin','robinBowUp','robinBowAcross','robinBowFrame','robinSurfaceQuality'].map(k=>[k,gl.getUniformLocation(pr,k)]));
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [k,n,off] of [['p',3,0],['n',3,12],['c',3,24],['em',1,36]]){const a=gl.getAttribLocation(pr,k);if(a!==-1){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,off);}}
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
 gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 let cap=0;
 function draw(src){
  if(!src.length)return;
  if(cap<src.byteLength){cap=Math.ceil(src.byteLength/131072)*131072;gl.bufferData(gl.ARRAY_BUFFER,cap,gl.DYNAMIC_DRAW);}
  gl.bufferSubData(gl.ARRAY_BUFFER,0,src);gl.drawArrays(gl.TRIANGLES,0,src.length/10);
 }
 return (canvas,solid,fx,M,Q)=>{
  const {time,cameraDir,light,bow,quality}=Q;
  gl.viewport(0,0,canvas.width,canvas.height);gl.depthMask(true);gl.disable(gl.BLEND);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(loc.vp,false,M);gl.uniform1f(loc.tm,time);
  gl.uniform3fv(loc.cameraDir,cameraDir);gl.uniform3fv(loc.lightPos,light.position);gl.uniform3fv(loc.lightColor,light.color);
  gl.uniform1f(loc.lightGain,light.gain);gl.uniform1f(loc.lightRadius,light.radius);gl.uniform1f(loc.quality,quality);
  if(loc.robinBowFrame!==null)gl.uniform1f(loc.robinBowFrame,bow?1:0);
  if(bow){if(loc.robinBowOrigin!==null)gl.uniform3fv(loc.robinBowOrigin,bow.grip);if(loc.robinBowUp!==null)gl.uniform3fv(loc.robinBowUp,bow.up);if(loc.robinBowAcross!==null)gl.uniform3fv(loc.robinBowAcross,bow.direction);}
  if(loc.robinSurfaceQuality!==null)gl.uniform1f(loc.robinSurfaceQuality,quality<.75?-.45:0);
  gl.uniform1f(loc.softPass,0);draw(solid);
  if(fx.length){gl.enable(gl.BLEND);gl.depthMask(false);gl.uniform1f(loc.softPass,1);draw(fx);gl.depthMask(true);gl.disable(gl.BLEND);}
 };
}

function fxSample(color,p,n,s,t,camera,opts){
 const r=clamp(Math.abs(dot(n,camera))),q=s>=2,x=q?14.5*p[0]+9.1*p[1]-23.3*p[2]+6.9*t+.75*Math.sin(15*p[2]-t*5):10.3*p[0]+25.9*p[1]-8.7*p[2]-t*16,flow=Math.sin(x);
 const band=q?clamp((s-2)*1.1):clamp(s-1),opacity=q?(.31+.46*band)*(.70+.30*r)*(.82+.18*flow):(.30+.39*band)*(.64+.36*flow*flow)*(.70+.30*r);
 const pixels=color.map((c,i)=>clamp(q?c*(.91+.13*flow)+[.051,.078,.073][i]*Math.max(0,flow):c*(1.01+.17*flow)+[.15,.13,.067][i]*Math.max(0,flow)*.46));
 const hook=q?opts.powerOpacity:opts.autoOpacity;
 const k=typeof hook==='function'?hook(s,p,n,t,camera):NaN;
 return [pixels,clamp(Number.isFinite(k)?k:opacity,.014,.93)];
}
function solidSample(color,p,n,em,Q,opts,shadeCache){
 const V=Q.cameraDir,light=Q.light,hard=hardArrow(em);
 const [r,g,b]=color,wood=r>g*1.13&&r>b*1.54&&g>b*1.07,palette=(Math.round(r*31)<<10)+(Math.round(g*31)<<5)+Math.round(b*31),
  axis=(Math.round(n[0]*12+12)<<10)+(Math.round(n[1]*12+12)<<5)+Math.round(n[2]*12+12),
  syllable=wood?Math.floor(p[0]*10)*173+Math.floor(p[1]*10)*13+Math.floor(p[2]*10):Math.floor(p[1]*5)*13+Math.floor(p[2]*4),
  k=palette*536870912+axis*13841+syllable;
 let lit=shadeCache.get(k),rim=hard?Math.pow(1-Math.max(0,dot(n,V)),3):0;
 if(lit===undefined){
  lit=opts.surfaceMaterialCpu?.(color,p,n,V,{bow:Q.bow,detail:Q.quality*.69});
  if(lit==null){
   const key=Math.max(0,dot(n,KEY)),fill=Math.max(0,dot(n,FILL)),
    grain=.019*Math.sin(57.1*p[0]+43.6*p[1]+51.7*p[2])*Math.sin(22.9*p[0]+19.5*p[1]-25.5*p[2]);
   if(!hard)rim=Math.pow(1-Math.max(0,dot(n,V)),3);
   lit=[r*(.51+.79*key+.23*fill+grain)+rim*.01,g*(.51+.79*key+.23*fill+grain)+rim*.018,b*(.51+.79*key+.23*fill+grain)+rim*.016];
  }
  if(shadeCache.size<9000)shadeCache.set(k,lit);
 }
 const fog=ease((Math.max(0,-(p[0]*V[0]+(p[1]-1.4)*V[1]+p[2]*V[2]))-.15)/3.65)*.21;
 const e=clamp(em),glow=1.025+.075*rim;
 const R=hard?r*glow:mix(mix(lit[0],COOL_BG[0],fog),r,e),
       G=hard?g*glow:mix(mix(lit[1],COOL_BG[1],fog),g,e),
       B=hard?b*glow:mix(mix(lit[2],COOL_BG[2],fog),b,e);
 if(!light.gain)return [clamp(R),clamp(G),clamp(B)];
 const ray=[light.position[0]-p[0],light.position[1]-p[1],light.position[2]-p[2]],d=Math.hypot(ray[0],ray[1],ray[2]),
  mask=1-ease(d/Math.max(.001,light.radius)),toward=.32+.68*Math.max(0,dot(n,d>.001?ray.map(v=>v/d):ZERO)),gain=.46*light.gain*mask*mask*toward;
 return [clamp(R+light.color[0]*(.31+R*.69)*gain),clamp(G+light.color[1]*(.31+G*.69)*gain),clamp(B+light.color[2]*(.31+B*.69)*gain)];
}
function exteriorOutline(accum,depth,W,H,outline){
 if(!outline)return;
 const q=Array.isArray(outline)?outline:outline.color??[.115,.090,.119];
 const [r,g,b]=q.map(x=>Math.round(x<=1?clamp(x)*255:clamp(x,0,255)));
 const packed=(r|g<<8|b<<16|255<<24)>>>0;
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){
  if(depth[k]!==1||accum[k]!==0)continue;
  if((x>0&&depth[k-1]!==1)||(x+1<W&&depth[k+1]!==1)||(y>0&&depth[k-W]!==1)||(y+1<H&&depth[k+W]!==1))accum[k]=packed;
 }
}
function configureCpu(canvas,ctx,opts){
 let raster=null;
 return (canvas,solids,fx,M,Q)=>{
  const W=canvas.width,H=canvas.height,n=W*H;
  if(!raster||raster.image.width!==W||raster.image.height!==H){
   const image=ctx.createImageData(W,H);raster={image,depth:new Float32Array(n),accum:new Uint32Array(n)};
  }
  const {image,depth,accum}=raster,pixels=image.data;depth.fill(1);accum.fill(0);
  const m0=M[0],m1=M[1],m2=M[2],m4=M[4],m5=M[5],m6=M[6],m8=M[8],m9=M[9],m10=M[10],m12=M[12],m13=M[13],m14=M[14];
  const px=(x,y,z)=>(m0*x+m4*y+m8*z+m12+1)*W*.5,py=(x,y,z)=>(1-m1*x-m5*y-m9*z-m13)*H*.5,pz=(x,y,z)=>m2*x+m6*y+m10*z+m14;
  const shadeCache=new Map();
  function triangles(data,blend){
   for(let i=0;i<data.length;i+=30){
    // Winding-independent face rejection for exterior opaque voxel surfaces.
    // The full two-sided triangle set is still used for translucent filaments.
    const facing=data[i+3]*Q.cameraDir[0]+data[i+4]*Q.cameraDir[1]+data[i+5]*Q.cameraDir[2];
    if(!blend&&facing<-.025)continue;
    const x0v=data[i],y0v=data[i+1],z0v=data[i+2],x1v=data[i+10],y1v=data[i+11],z1v=data[i+12],x2v=data[i+20],y2v=data[i+21],z2v=data[i+22],
      ax=px(x0v,y0v,z0v),ay=py(x0v,y0v,z0v),bx=px(x1v,y1v,z1v),by=py(x1v,y1v,z1v),cx=px(x2v,y2v,z2v),cy=py(x2v,y2v,z2v),
      ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,det=ex*fy-ey*fx;
    if(Math.abs(det)<.013)continue;
    const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5)),
     y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(x1<x0||y1<y0)continue;
    const p=[(x0v+x1v+x2v)/3,(y0v+y1v+y2v)/3,(z0v+z1v+z2v)/3],nx=data[i+3],ny=data[i+4],nz=data[i+5],nl=Math.hypot(nx,ny,nz)||1,n=[nx/nl,ny/nl,nz/nl],
     color=[(data[i+6]+data[i+16]+data[i+26])/3,(data[i+7]+data[i+17]+data[i+27])/3,(data[i+8]+data[i+18]+data[i+28])/3],
     em=(data[i+9]+data[i+19]+data[i+29])/3,fxInfo=blend?fxSample(color,p,n,em,Q.time,Q.cameraDir,opts):null,
     rgb=blend?fxInfo[0]:solidSample(color,p,n,em,Q,opts,shadeCache),alpha=blend?fxInfo[1]:1;
    const A=Math.round(alpha*255),R=Math.round(rgb[0]*A),G=Math.round(rgb[1]*A),B=Math.round(rgb[2]*A),hold=1-alpha,packed=(R|G<<8|B<<16|A<<24)>>>0,
     az=pz(x0v,y0v,z0v),bz=pz(x1v,y1v,z1v),cz=pz(x2v,y2v,z2v),ku=fy/det,kv=-ey/det,lu=-fx/det,lv=ex/det,dx=bz-az,dy=cz-az,
     X=x0+.5-ax,Y=y0+.5-ay;
    let u0=ku*X+lu*Y,v0=kv*X+lv*Y;
    for(let y=y0;y<=y1;y++,u0+=lu,v0+=lv){let u=u0,v=v0,k=y*W+x0;
     for(let x=x0;x<=x1;x++,k++,u+=ku,v+=kv){
      if(u<-.00001||v<-.00001||u+v>1.00001)continue;
      const z=az+u*dx+v*dy;if(z>depth[k]+.0000015)continue;
      if(!blend){accum[k]=packed;depth[k]=z;continue;}
      const dst=accum[k],r=Math.round(R+(dst&255)*hold),g=Math.round(G+(dst>>>8&255)*hold),b=Math.round(B+(dst>>>16&255)*hold),a=Math.round(A+(dst>>>24)*hold);
      accum[k]=(r|g<<8|b<<16|a<<24)>>>0;
     }
    }
   }
  }
  triangles(solids,false);exteriorOutline(accum,depth,W,H,Q.outline);triangles(fx,true);
  for(let i=0,j=0;i<n;i++,j+=4){
   const c=accum[i],a=c>>>24,k=a===255?1:a?255/a:0;
   pixels[j]=(c&255)*k;pixels[j+1]=(c>>>8&255)*k;pixels[j+2]=(c>>>16&255)*k;pixels[j+3]=a;
  }
  ctx.putImageData(image,0,0);
 };
}
export function createRobinRenderer(canvas,opts={}){
 let gl=null;if(!opts.forceSoftware)try{gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});}catch{}
 const backend=gl?'webgl':'software',batch=createBatch(),sortSoft=createSoftSorter(),
   execute=gl?configureGpu(gl,robinVertexGLSL,robinFragmentGLSL(opts)):configureCpu(canvas,canvas.getContext('2d',{alpha:true}),opts);
 let metrics={backend,opaqueTriangles:0,windTriangles:0,elapsedMs:0};
 function run(solids,fx,M,{time=0,cameraDir=Z,light=null,bow=null,quality=1,outline=false}={},start){
  execute(canvas,solids,fx,M,{time,cameraDir:norm(cameraDir),light:light??{position:ZERO,color:MINT,gain:0,radius:1},bow,quality,outline});
  metrics={backend,opaqueTriangles:solids.length/30,windTriangles:fx.length/30,elapsedMs:performance.now()-start};
  return metrics;
 }
 return {backend,stats:()=>metrics,
  render(data,M,opt){const start=performance.now(),[solids,fx]=batch(data,M);return run(solids,fx,M,opt,start);},
  renderLayers(body,soft,M,opt){const start=performance.now();return run(body,sortSoft(soft,M),M,opt,start);}
 };
}
