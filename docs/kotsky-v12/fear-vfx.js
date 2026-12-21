import {flameProfile,flameFork} from './flame-profile.js?forgeRev=be86f8f8ebf26603f37d';
// Pan Kotsky / living black fire. Stationary char and independently advancing curves,
// without scene-wide scale, alpha pulses, rising billboards, or detached floor sprites.
export const FEAR_REACH=2.56;
const W=104,H=86,TILES=1,ATLAS_H=H,MAX=44,TAU=Math.PI*2;
const sat=(x)=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u);};
const fract=x=>x-Math.floor(x);
const hash=(x,y,n=0)=>fract(Math.sin(x*127.1+y*311.7+n*27.33)*43758.5453);
const bell=(a,b,s)=>{const v=(a-b)/s;return Math.exp(-v*v);};
function noise(x,y,n){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j,n),hash(i+1,j,n),u),mix(hash(i,j+1,n),hash(i+1,j+1,n),u),v);}
let brushPixels;
function makeAtlas(){
 if(brushPixels)return brushPixels;
 const px=new Uint8Array(W*ATLAS_H*4);
 const coal=[5,4,8],oxid=[49,39,62],ash=[146,129,160];
 for(let k=0;k<TILES;k++)for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  const u=x/(W-1),v=y/(H-1),grid=smooth(.0,.09,u)*smooth(.0,.09,1-u)*smooth(.0,.09,v)*smooth(.0,.08,1-v);
  const n=noise(u*6+5,v*5,k),grain=.60*n+.27*noise(u*18,v*16,k+11)+.13*noise(u*63,v*43,k+2);
  let body=0,rim=0,crust=0;
  {
   // Wide irregular ink sheet. Opaque density in its center; ragged dissolving edge
   // and shallow ashen bands at folds, rather than a colored tracer drawn over it.
   const spine=.48+.107*Math.sin(7.7*v+.9)+.055*Math.sin(21*v+.4)+(n-.5)*.24;
   const width=.075+.30*Math.pow(Math.sin(Math.PI*v),.67)+.057*Math.sin(v*18)*(1-v);
   const d=(Math.abs(u-spine)-width)/(.155+.06*n),grainWarp=.93*(grain-.49);
   const tip=1-smooth(.39,.89,v)*(.26+.53*noise(u*12,.9*v,5));
   body=(1-smooth(-.30,.72,d+grainWarp))*tip*(.77+.23*grain);
   const torn=smooth(.36,.67,grain+.10*Math.sin(v*35+u*5));
   rim=bell(d+grainWarp,.08,.28)*torn*.39;
   crust=(.35+.65*bell(d,-.47,.72))*smooth(.55,.74,grain+.042*Math.sin(v*57-u*11))*.47;
  }
  const o=((y+k*H)*W+x)*4;
  for(let c=0;c<3;c++)px[o+c]=Math.round(mix(mix(coal[c],oxid[c],sat(crust+.24*(1-body))),ash[c],sat(rim)));
  px[o+3]=Math.round(255*grid*sat(body+rim*.36));
 }
 return (brushPixels=px);
}
function makeLayer(T,root,map,name,order,capacity){
 const g=new T.BufferGeometry(),p=new Float32Array(capacity*12),uv=new Float32Array(capacity*8),alpha=new Float32Array(capacity*4),idx=new Uint16Array(capacity*6);
 for(let i=0;i<capacity;i++)idx.set([4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3],6*i);
 const pos=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),tex=new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage),op=new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('uv',tex);g.setAttribute('fieldOpacity',op);g.setIndex(new T.BufferAttribute(idx,1));g.setDrawRange(0,0);
 const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,depthTest:true,toneMapped:false,
  uniforms:{softInk:{value:map}},vertexShader:`attribute float fieldOpacity;varying float fade;varying vec2 sampleUV;void main(){fade=fieldOpacity;sampleUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D softInk;varying float fade;varying vec2 sampleUV;void main(){vec4 c=texture2D(softInk,sampleUV);gl_FragColor=vec4(c.rgb,c.a*fade);}`});
 const mesh=new T.Mesh(g,material);mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=order;root.add(mesh);
 return {g,p,uv,alpha,pos,tex,op,mesh,material};
}
function flush(b,list){
 const {g,p,uv,alpha,pos,tex,op,mesh}=b;
 mesh.visible=list.length>0;g.setDrawRange(0,list.length*6);if(!list.length)return;
 for(let i=0;i<list.length;i++){
  const c=list[i],v0=(c[10]*H+.5)/ATLAS_H,v1=v0+(H-1)/ATLAS_H;
  for(let j=0;j<4;j++){
   const a=j===0||j===3?-1:1,b=j<2?1:-1,k=i*4+j;
   p[k*3]=c[0]+a*c[3]+b*c[6];p[k*3+1]=c[1]+a*c[4]+b*c[7];p[k*3+2]=c[2]+a*c[5]+b*c[8];
   uv[k*2]=(a<0?.5:W-.5)/W;uv[k*2+1]=b>0?v0:v1;alpha[k]=c[9];
  }
 }
 pos.needsUpdate=tex.needsUpdate=op.needsUpdate=true;
}
const NODE=9,FIRE_MAX=40,GROUND_MAX=.438;
const COALS=[[-.69,.55,.18],[.16,.49,-.29],[.98,.70,.23],[2.43,.68,.21],[3.64,.35,-.24],[4.72,.70,.25],[5.49,.38,-.37]];
// Stable sites deliberately scattered over the soot, not around an equidistant circumference.
const BURN=[[-.72,.68],[-.56,1.43],[-.61,1.98],[-.19,1.04],[.15,1.66],[.35,.77],[.57,2.01],[.82,1.39],[1.08,1.83],[1.34,.86],[1.55,1.47],[2.03,1.82],[2.29,.87],[2.45,1.41],[2.76,1.93],[3.22,.92],[3.68,1.65],[4.04,1.32],[4.48,1.85],[4.94,.97],[5.17,1.65],[5.72,1.30],[5.93,2.04]];
function flameLayer(T,root){
 const g=new T.BufferGeometry(),p=new Float32Array(FIRE_MAX*NODE*6),uv=new Float32Array(FIRE_MAX*NODE*4),attrib=new Float32Array(FIRE_MAX*NODE*6),idx=new Uint16Array(FIRE_MAX*(NODE-1)*6);
 for(let f=0;f<FIRE_MAX;f++)for(let j=0;j<NODE-1;j++){
  const i=f*NODE*2+j*2,k=(f*(NODE-1)+j)*6;idx.set([i,i+1,i+3,i,i+3,i+2],k);
 }
 const vertices=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),tex=new T.BufferAttribute(uv,2),fluid=new T.BufferAttribute(attrib,3).setUsage(T.DynamicDrawUsage);
 for(let f=0;f<FIRE_MAX;f++)for(let j=0;j<NODE;j++){const i=(f*NODE+j)*4;uv.set([0,j/(NODE-1),1,j/(NODE-1)],i);}
 g.setAttribute('position',vertices);g.setAttribute('uv',tex);g.setAttribute('flameData',fluid);g.setIndex(new T.BufferAttribute(idx,1));g.setDrawRange(0,0);
 const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,depthTest:true,depthWrite:false,toneMapped:false,
  vertexShader:`attribute vec3 flameData;varying vec3 fd;varying vec2 v;void main(){fd=flameData;v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;varying vec3 fd;void main(){
   float x=abs(2.*v.x-1.);float adv=v.y*16.8-fd.y*22.2;
   float ripple=sin(adv+v.x*7.7)*.53+sin(adv*.73-v.x*13.4)*.26;
   float fiber=clamp(sin(adv*1.84+v.x*9.7)*.32+.44+ripple*.31,0.,1.);
   float shape=1.-smoothstep(.72+.09*fiber,1.,x);
   float d=(x-.81)/.10;float hot=exp(-d*d)*smoothstep(.55,.95,fiber)*fd.z;
   vec3 coal=mix(vec3(.015,.012,.022),vec3(.143,.118,.185),smoothstep(.43,1.,fiber)*.76);
   vec3 ash=mix(coal,vec3(.51,.43,.58),hot*.66);
   gl_FragColor=vec4(ash,shape*fd.x*(.72+.28*fiber));
  }`});
 const mesh=new T.Mesh(g,material);mesh.name='kotsky-fear-living-flame-ribbons';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;root.add(mesh);
 return {g,p,attrib,vertices,fluid,mesh,material};
}
function fillRibbons(layer,list){
 layer.g.setDrawRange(0,list.length*(NODE-1)*6);layer.mesh.visible=!!list.length;if(!list.length)return;
 for(let i=0;i<list.length;i++){
  const q=list[i];layer.p.set(q.xyz,i*NODE*6);
  for(let j=0;j<NODE;j++){
   const k=(i*NODE+j)*6;
   layer.attrib.set([q.op[j],q.phase,q.ash,q.op[j],q.phase,q.ash],k);
  }
 }
 layer.vertices.needsUpdate=layer.fluid.needsUpdate=true;
}
function finite(n,fallback=0){return Number.isFinite(n)?n:fallback;}
export function createFearVFX(T,scene){
 const root=new T.Group();root.name='kotsky-fear-pressure';root.visible=false;scene.add(root);
 const pixels=makeAtlas(),tex=new T.DataTexture(pixels,W,ATLAS_H,T.RGBAFormat,T.UnsignedByteType);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 const bed=makeLayer(T,root,tex,'kotsky-fear-stationary-charcoals',3,MAX),flames=flameLayer(T,root);
 const sheets=[],live=[],groundPool=Array.from({length:MAX},()=>new Float32Array(11));
 const flamePool=Array.from({length:FIRE_MAX},()=>({xyz:new Float32Array(NODE*6),op:new Float32Array(NODE),phase:0,ash:0,behind:false,key:0,base:[0,0,0]}));
 let ox=0,oy=0,oz=0,canvas=null,extent=0,upper=0,lower=0,aimed=false,radius=FEAR_REACH,bedStamp='';
 const flameSample=[0,0,0,0];
 function charSheet(a,r,w,l,skew,alpha,offset=0){
  const s=Math.sin(a),c=Math.cos(a),q=a+skew,x=s*r+c*offset,z=c*r-s*offset;
  const rx=Math.cos(q)*w*.5,rz=-Math.sin(q)*w*.5,ux=Math.sin(q)*l*.5,uz=Math.cos(q)*l*.5;
  const outer=Math.max(Math.hypot(x-rx-ux,z-rz-uz),Math.hypot(x+rx-ux,z+rz-uz),Math.hypot(x+rx+ux,z+rz+uz),Math.hypot(x-rx+ux,z-rz+uz));
  const scale=Math.min(1,(radius-.006)/Math.max(.001,outer));
  const p=groundPool[sheets.length];p.set([ox+x*scale,oy+.021,oz+z*scale,rx*scale,0,rz*scale,ux*scale,0,uz*scale,alpha,0]);
  extent=Math.max(extent,outer*scale);sheets.push(p);
 }
 function vertex(q,i,x,y,z){
  const r=Math.hypot(x,z),bound=Math.min(1,(radius-.006)/Math.max(r,.01));
  q[i]=ox+x*bound;q[i+1]=oy+y;q[i+2]=oz+z*bound;
  extent=Math.max(extent,r*bound);upper=Math.max(upper,oy+y);lower=Math.min(lower,oy+y);
 }
 function lick(key,a,x,z,startY,height,width,wind,age,seed,strength,ash,behind){
  if(strength<.025||live.length>=FIRE_MAX)return null;
  const q=flamePool[live.length];q.phase=age;q.ash=ash;q.behind=behind;q.key=key;q.base[0]=ox+x;q.base[1]=oy+startY;q.base[2]=oz+z;
  const s=Math.sin(a),c=Math.cos(a),t=.79+.35*seed;
  for(let j=0;j<NODE;j++){
   const v=j/(NODE-1),[push,curl,w,alpha]=flameProfile(v,age,seed,flameSample);
   const fork=key>=100?flameFork(v,age,seed)*width*.61:0;
   const top=t*(v*v)*(.016+.026*Math.sin(age*12.1+seed*3.2))*Math.sin(v*Math.PI);
   const y=Math.min(GROUND_MAX-oy,startY+height*v+top),qx=x+s*wind*push+c*(wind*.77*curl+fork),qz=z+c*wind*push-s*(wind*.77*curl+fork);
   const skew=a+curl*.62,ww=Math.max(.001,width*w),slant=Math.min(.012,v*ww*.06);
   vertex(q.xyz,j*6,qx-Math.cos(skew)*ww,y-slant,qz+Math.sin(skew)*ww);
   vertex(q.xyz,j*6+3,qx+Math.cos(skew)*ww,y+slant,qz-Math.sin(skew)*ww);
   q.op[j]=sat(alpha*strength);
  }
  live.push(q);return q;
 }
 function step(s){
  live.length=0;upper=0;lower=99;aimed=false;extent=0;
  if(!(s?.rank===3&&(s.mode==='attack'||s.mode==='cast'||s.mode==='aura'))){
   if(sheets.length){sheets.length=0;flush(bed,sheets);bedStamp='';}fillRibbons(flames,live);root.visible=false;return;
  }
  const p=s.heroGround;ox=finite(p?.x);oy=Math.min(.018,Math.max(0,finite(p?.y)));oz=finite(p?.z);
  radius=Number.isFinite(s.fearRadius)?Math.min(FEAR_REACH,Math.max(.1,s.fearRadius)):FEAR_REACH;
  const span=s.duration>0?s.duration:s.mode==='cast'?3.18:s.mode==='attack'?3.3:3.2;
  const reduced=s.reducedMotion===true,t=reduced ? .297 : fract(finite(s.t)/span);
  // Char stays put and keeps a fixed opacity for an entire move. There is deliberately
  // no global animation parameter in either the bed geometry or its material.
  const stamp=`${ox},${oy},${oz},${radius}`;
  if(stamp!==bedStamp){
   sets();bedStamp=stamp;
  }else {extent=Math.max(extent,staticReach);}
  lower=Math.min(lower,oy+.021);upper=Math.max(upper,oy+.021);
  const intensity=s.mode==='aura'?1:.86;
  for(let i=0;i<BURN.length;i++){
   if(reduced&&i%2===0)continue;
   const [a,r0]=BURN[i],m=hash(i,8),seed=hash(i,31),r=r0*radius/FEAR_REACH;
   const phase=fract(t*(4+(i*7)%4)+hash(i,11)),env=smooth(.008,.21,phase)*(1-smooth(.63,.99,phase));
   const bank=i%5===1||i%7===2,boost=bank?.052:0;
   const rise=smooth(.02,.48,phase),peel=smooth(.62,.95,phase),height=(.059+(.236+.077*m+boost)*rise)*(1-.11*peel);
   const a0=a+(seed-.5)*1.33,mx=Math.sin(a)*r,mz=Math.cos(a)*r;
   const width=(.083+.098*seed+(bank?.018:0))*(.76+.24*env),strength=intensity*(.72+.26*m)*env;
   const cool=i%6===0?.85:i%4===0||bank?.41:.10;
   const parent=lick(i,a0,mx,mz,.028,height,width,.17+.28*seed,phase,seed,strength,cool,r<.98);
   if(parent&&!reduced&&(i%2===0||bank)&&phase>.22&&phase<.92){
    const j=3,k=j*6, p=parent.xyz,xx=(p[k]+p[k+3])*.5-ox,zz=(p[k+2]+p[k+5])*.5-oz,yy=(p[k+1]+p[k+4])*.5-oy;
    const branch=smooth(.22,.44,phase)*(1-smooth(.69,.92,phase));
    lick(100+i,a0+(i%4===0?1.13:-1.23),xx,zz,yy,Math.min(.238,height*.68)*(.72+.28*branch),width*.64,.22+.16*m,fract(phase+.13),m,strength*branch*.78,cool*.94,r<.98);
   }
  }
  const target=s.hitPoint;
  if(s.auraOn===true&&s.dist<=2&&Number.isFinite(target?.x)&&Number.isFinite(target?.z)){
   const x=target.x-ox,z=target.z-oz,reach=Math.hypot(x,z),a=Math.atan2(x,z);aimed=reach>.35;
   if(aimed)for(let i=0;i<2;i++){
    const p=fract(t*(5+i)+.17+.47*i),env=smooth(.0,.25,p)*(1-smooth(.66,.98,p)),r=Math.max(.25,reach-.15-.27*i);
    lick(200+i,a+.48*(i===0?1:-1),Math.sin(a+.08*i)*r,Math.cos(a+.08*i)*r,.030,.091+.23*smooth(.04,.61,p),.102+.033*i,.21,p,.51-i*.18,intensity*.86*env,.31,false);
   }
  }
  fillRibbons(flames,live);root.visible=true;
 }
 let staticReach=0;
 function sets(){
  sheets.length=0;
  for(let i=0;i<COALS.length;i++){
   const [a,s,k]=COALS[i],u=hash(i,5);
   charSheet(a,.81+s*.76,.43+s*.97,1.19+s*1.38,k,.74-.12*u,.13*(u-.5));
   if(i%2===0)charSheet(a-.22,.69+s*.56,.31+s*.76,1.11+s*.58,-k,.58+.11*u,-.102);
  }
  charSheet(.5,.31,.63,1.17,.23,.79);charSheet(2.4,.28,.59,1.03,-.33,.68,.21);
  flush(bed,sheets);staticReach=extent;
 }
 function getSurface(ctx){
  if(canvas)return canvas;
  try{const d=ctx.canvas?.ownerDocument??globalThis.document;canvas=d?.createElement?.('canvas')??(typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,ATLAS_H):null);
   if(!canvas)return null;
   canvas.width=W;canvas.height=ATLAS_H;const g=canvas.getContext('2d');const image=g.createImageData(W,ATLAS_H);image.data.set(pixels);g.putImageData(image,0,0);return canvas;
  }catch{canvas=null;return null;}
 }
 function paintBed(ctx,project){
  const source=getSurface(ctx);if(!source)return 0;
  let n=0;
  for(const c of sheets){
   const a=project(c[0]-c[3]+c[6],c[1],c[2]-c[5]+c[8]),b=project(c[0]+c[3]+c[6],c[1],c[2]+c[5]+c[8]),e=project(c[0]-c[3]-c[6],c[1],c[2]-c[5]-c[8]);
   if(Math.min(a[2],b[2],e[2])>=1||!Number.isFinite(a[0]+a[1]+b[0]+b[1]+e[0]+e[1]))continue;
   const ax=b[0]-a[0],ay=b[1]-a[1],bx=e[0]-a[0],by=e[1]-a[1];if(Math.abs(ax*by-bx*ay)<.09)continue;
   ctx.save();ctx.globalAlpha=c[9];ctx.transform(ax/W,ay/W,bx/H,by/H,a[0],a[1]);ctx.drawImage(source,0,0,W,H,0,0,W,H);ctx.restore();n++;
  }
  return n;
 }
 function curve(ctx,list,start=0,end=list.length-1,reverse=false){
  let a=reverse?end:start,b=reverse?start:end,d=reverse?-1:1;
  for(let j=a+d;j!==b+d;j+=d){
   const p=list[j];if(j===b){ctx.lineTo(p[0],p[1]);break;}
   const q=list[j+d];ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])*.5,(p[1]+q[1])*.5);
  }
 }
 function drawStrip(ctx,project,q){
  const V=q.xyz,L=[],R=[];
  for(let j=0;j<NODE;j++){
   const k=j*6;L.push(project(V[k],V[k+1],V[k+2]));R.push(project(V[k+3],V[k+4],V[k+5]));
  }
  if(L[0][2]>=1||L[NODE-1][2]>=1)return 0;
  const mid=(j)=>[(L[j][0]+R[j][0])*.5,(L[j][1]+R[j][1])*.5];
  const a=mid(0),b=mid(NODE-1);
  if(Math.hypot(b[0]-a[0],b[1]-a[1])<.6)return 0;
  const fill=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
  const phase=q.phase,band=.5+.5*Math.sin(phase*TAU*1.87+q.key*.14);
  for(let j=0;j<NODE;j+=2){
   const v=j/(NODE-1),color=Math.round(6+9*band*Math.sin(v*7.0+phase*12)**2);
   fill.addColorStop(v,`rgba(${color},${Math.round(color*.8)},${color+6},${(q.op[j]*(j===0?.72:j===NODE-1?.34:1)).toFixed(3)})`);
  }
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(L[0][0],L[0][1]);curve(ctx,L);ctx.lineTo(R[NODE-1][0],R[NODE-1][1]);curve(ctx,R,0,NODE-1,true);ctx.closePath();ctx.fill();
  if(q.ash>.32){
   const edge=q.key%2===0?L:R,f=2+Math.floor(band*3),last=Math.min(NODE-2,f+2);
   ctx.strokeStyle=`rgba(128,108,149,${(q.ash*q.op[4]*(.32+.19*band)).toFixed(3)})`;ctx.lineWidth=.48+band*.28;
   ctx.beginPath();ctx.moveTo(edge[f][0],edge[f][1]);curve(ctx,edge,f,last);ctx.stroke();
  }
  return 1;
 }
 function paint(ctx,project,pass){
  if(!root.visible)return 0;
  const behind=pass==='ground';ctx.save();let n=behind?paintBed(ctx,project):0;
  for(const q of live)if(q.behind===behind)n+=drawStrip(ctx,project,q);
  ctx.restore();return n;
 }
 function stats(){return {ground:sheets.length,air:live.length,reach:extent,height:upper,low:root.visible?lower:0,aimed,
  tips:live.map(q=>{const p=q.xyz,j=(NODE-1)*6;return {id:q.key,phase:q.phase,base:[...q.base],tip:[(p[j]+p[j+3])*.5,(p[j+1]+p[j+4])*.5,(p[j+2]+p[j+5])*.5]};})};}
 function dispose(){step(null);scene.remove(root);for(const l of [bed,flames]){l.g.dispose();l.material.dispose();}tex.dispose();canvas=null;}
 return {step,paint,stats,dispose,group:root};
}
