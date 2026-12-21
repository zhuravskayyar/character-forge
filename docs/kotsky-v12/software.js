import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
const pts=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
const sides=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];
const tone=[.72,1.04,.8,.93,.62,1.13];
const rgb=(r,g,b,s=1)=>'rgb('+[r,g,b].map(x=>Math.min(255,Math.round(x*s))).join(',')+')';
export function createSoft(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas 2D недоступний');
 canvas.setAttribute('aria-label','Пан Коцький, резервний 3D-рендер');
 let w=1,h=1,last=0;
 const model=new T.Matrix4(),instance=new T.Matrix4(),pv=new T.Matrix4(),mvp=new T.Matrix4(),vec=new T.Vector3(),C=new T.Color(),css=new Map(),interior=new WeakMap();
 // Reuse projected corners and face records. The skinned boxes retain exactly the
 // same draw order/outline while reducing garbage during orbit and moving VFX.
 const corners=new Float64Array(24),faces=[],facePool=[],effects=[];
 const paint=(hook,pass)=>{
  if(typeof hook!=='function')return;
  ctx.save();
  try{hook(ctx,xy,pass);}finally{ctx.restore();}
 };
 function hiddenFaces(o){
  const attr=o.instanceMatrix,prev=interior.get(o);
  if(prev&&prev.version===attr.version&&prev.count===o.count)return prev.mask;
  const entry={version:attr.version,count:o.count,mask:null};interior.set(o,entry);
  const a=attr.array,s=a[0],step=s/1.013,sites=new Map(),keys=new Uint32Array(o.count);
  if(o.count<20||!(step>.001))return null;
  const axes=[-65536,65536,-1,1,-256,256];
  for(let i=0;i<o.count;i++){
   const off=i*16,ix=Math.round(a[off+12]/step),iy=Math.round(a[off+13]/step),iz=Math.round(a[off+14]/step);
   // Only the authored uniform fur lattice qualifies. Nonuniform meshes, attachments
   // and animated instances keep their full six faces.
   if(Math.abs(a[off]-s)+Math.abs(a[off+5]-s)+Math.abs(a[off+10]-s)>.000002||
      Math.abs(a[off+1])+Math.abs(a[off+2])+Math.abs(a[off+4])+Math.abs(a[off+6])+Math.abs(a[off+8])+Math.abs(a[off+9])>.000002||
      Math.max(Math.abs(ix),Math.abs(iy),Math.abs(iz))>=126||
      Math.abs(a[off+12]-ix*step)+Math.abs(a[off+13]-iy*step)+Math.abs(a[off+14]-iz*step)>.000003)return null;
   const key=(iz+128)*65536+(iy+128)*256+ix+128;
   if(sites.has(key))return null;
   sites.set(key,i);keys[i]=key;
  }
  const mask=new Uint8Array(o.count);
  for(let i=0;i<mask.length;i++)for(let f=0;f<6;f++)if(sites.has(keys[i]+axes[f]))mask[i]|=1<<f;
  entry.mask=mask;
  return mask;
 }
 function xy(x,y,z){vec.set(x,y,z).applyMatrix4(pv);return [(vec.x+1)*w*.5,(1-vec.y)*h*.5,vec.z];}
 function screen(m,x,y,z){
  const n=m.elements;return xy(n[0]*x+n[4]*y+n[8]*z+n[12],n[1]*x+n[5]*y+n[9]*z+n[13],n[2]*x+n[6]*y+n[10]*z+n[14]);
 }
 function palette(){const id=C.getHex();let pal=css.get(id);if(!pal){
  const r=id>>16,g=(id>>8)&255,b=id&255;pal=tone.map(t=>rgb(r,g,b,t));css.set(id,pal);
 }return pal;}
 // Single Z/colour pass. Thousands of immediate Canvas fill+stroke calls per
 // frame swamp software-only browsers and also require sorting every face.
 let raster,rc,img,px,depth,edge;
 const paintColours=new Map();
 function packed(css){let n=paintColours.get(css);if(n!==undefined)return n;
  const [r,g,b]=css.slice(4,-1).split(',').map(Number);n=(0xff000000|(b<<16)|(g<<8)|r)>>>0;paintColours.set(css,n);return n;}
 function resetBuffer(){
  if(!raster){raster=document.createElement('canvas');rc=raster.getContext('2d');}
  if(!img||img.width!==w||img.height!==h){raster.width=w;raster.height=h;img=rc.createImageData(w,h);px=new Uint32Array(img.data.buffer);depth=new Float32Array(w*h);edge=new Uint8Array(w*h);}
  px.fill(0);depth.fill(Infinity);edge.fill(0);
 }
 function tri(ia,ib,ic,col){
  const ax=corners[ia],ay=corners[ia+1],az=corners[ia+2],bx=corners[ib],by=corners[ib+1],bz=corners[ib+2],cx=corners[ic],cy=corners[ic+1],cz=corners[ic+2];
  const den=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(den)<.002||!Number.isFinite(den))return;
  const dx=((bz-az)*(cy-ay)-(cz-az)*(by-ay))/den,dy=((bx-ax)*(cz-az)-(cx-ax)*(bz-az))/den;
  const yl=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),yh=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
  const dab=by-ay,dac=cy-ay,dbc=cy-by;
  for(let y=yl;y<=yh;y++){const yy=y+.5;let lo=Infinity,hi=-Infinity;
   if((ay<=yy&&yy<by)||(by<=yy&&yy<ay)){let x=ax+(yy-ay)*(bx-ax)/dab;lo=x;hi=x;}
   if((ay<=yy&&yy<cy)||(cy<=yy&&yy<ay)){let x=ax+(yy-ay)*(cx-ax)/dac;lo=Math.min(lo,x);hi=Math.max(hi,x);}
   if((by<=yy&&yy<cy)||(cy<=yy&&yy<by)){let x=bx+(yy-by)*(cx-bx)/dbc;lo=Math.min(lo,x);hi=Math.max(hi,x);}
   const x0=Math.max(0,Math.ceil(lo-.5)),x1=Math.min(w-1,Math.floor(hi-.5));let z=az+dx*(x0+.5-ax)+dy*(yy-ay),i=y*w+x0;
   for(let x=x0;x<=x1;x++,i++,z+=dx)if(z<depth[i]){px[i]=col;depth[i]=z;}
  }}
 function render(scene,camera,force=false,outline=true){
  const now=performance.now();if(!force&&now-last<15)return false;last=now;
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const bg=ctx.createRadialGradient(w*.56,h*.31,6,w*.5,h*.68,Math.max(w,h)*.81);
  bg.addColorStop(0,'#5d5056');bg.addColorStop(.58,'#30353a');bg.addColorStop(1,'#20272d');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const horizon=xy(0,-.045,0),glow=ctx.createRadialGradient(horizon[0],horizon[1],1,horizon[0],horizon[1],Math.max(46,w*.45));
  glow.addColorStop(0,'#2c252955');glow.addColorStop(1,'#1a1b2000');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#d5bba229';ctx.lineWidth=1;
  for(let i=-6;i<=6;i++){
   for(const [a,b] of [[xy(i*1.28,-.04,-6.4),xy(i*1.28,-.04,6.4)],[xy(-6.4,-.04,i*1.28),xy(6.4,-.04,i*1.28)]]) {
    if(Math.abs(a[0])+Math.abs(b[0])+Math.abs(a[1])+Math.abs(b[1])>w*100)continue;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
   }
  }
  ctx.beginPath();ctx.ellipse(horizon[0],horizon[1],w*.121,h*.043,0,0,Math.PI*2);ctx.fillStyle='#17151874';ctx.fill();
  const paintNative=scene.userData?.kotskyCanvasPaint;
  paint(paintNative,'ground');
  resetBuffer();effects.length=0;
  function cube(m,hidden=0,pal){
   const o=screen(m,0,0,0);
   if(o[0]<-70||o[0]>w+70||o[1]<-70||o[1]>h+70||o[2]>=1)return;
   const e=mvp.multiplyMatrices(pv,m).elements,hh=h*.5,ww=w*.5;
   for(let i=0;i<8;i++){
    const [x,y,z]=pts[i],j=i*3;
    const iw=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);
    corners[j]=(1+(e[0]*x+e[4]*y+e[8]*z+e[12])*iw)*ww;
    corners[j+1]=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*iw)*hh;
    corners[j+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*iw;
   }
   for(let f=0;f<6;f++){
    if(hidden&(1<<f))continue;
    const s=sides[f],a=s[0]*3,b=s[1]*3,c=s[2]*3,d=s[3]*3;
    const x0=corners[a],y0=corners[a+1],x1=corners[b],y1=corners[b+1],x2=corners[c],y2=corners[c+1];
    if((x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)>=-.015)continue;
    const col=packed(pal[f]);tri(a,b,c,col);tri(a,c,d,col);
   }
  }
  scene.traverseVisible(o=>{
   if(typeof paintNative==='function'&&o.userData?.kotskyCanvasOwned)return;
   if(o.isPoints){effects.push(o);return;}
   if(!o.isMesh)return;
   if(o.material.isShaderMaterial){if(o.material.uniforms?.energy)effects.push(o);return;}
   if(o.geometry.type!=='BoxGeometry')return;
   if(o.isInstancedMesh&&o.count===121)return;
   if(o.isInstancedMesh){
    const mask=hiddenFaces(o);
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,instance);o.getColorAt(i,C);model.multiplyMatrices(o.matrixWorld,instance);cube(model,mask?.[i]??0,palette());}
   }else if(o.material?.color){C.copy(o.material.color);cube(o.matrixWorld,0,palette());}
  });
  // One-pixel *exterior* contour, not black lines on every fur voxel.
  if(outline){for(let j=w+1;j<px.length-w-1;j++)if(!px[j]&&(px[j-1]||px[j+1]||px[j-w]||px[j+w]))edge[j]=1;
   for(let j=0;j<px.length;j++)if(edge[j])px[j]=0xde242027;}
  rc.putImageData(img,0,0);ctx.drawImage(raster,0,0);
  for(const o of effects){
   if(o.isPoints){
    const P=o.geometry.getAttribute('position'),col=o.geometry.getAttribute('color'),n=o.geometry.drawRange.count;
    for(let i=0;i<n;i++){const [x,y,z]=xy(P.getX(i),P.getY(i),P.getZ(i));if(z>=1)continue;
     ctx.fillStyle=rgb(Math.sqrt(col.getX(i))*255,Math.sqrt(col.getY(i))*255,Math.sqrt(col.getZ(i))*255);ctx.globalAlpha=.72;
     ctx.beginPath();ctx.arc(x,y,1.1+col.getX(i)*1.5,0,Math.PI*2);ctx.fill();
    }ctx.globalAlpha=1;
   }else if(o.material.uniforms.energy.value>.02){
    const mat=o.matrixWorld,pa=screen(mat,-.5,0,0),pb=screen(mat,.5,0,0);
    const energy=o.material.uniforms.energy.value,len=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]);if(len<1.6)continue;
    const beam=ctx.createLinearGradient(pa[0],pa[1],pb[0],pb[1]);beam.addColorStop(0,'#28122900');
    beam.addColorStop(.5,'#4e223e');beam.addColorStop(.74,'#9b3b40');beam.addColorStop(.93,'#f19560');beam.addColorStop(1,'#eeaa7350');
    const nx=(pb[1]-pa[1])/len,ny=-(pb[0]-pa[0])/len,v=.15*len+1;
    ctx.globalAlpha=Math.min(.91,energy);ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(pa[0],pa[1]);
    ctx.quadraticCurveTo(pa[0]*.37+pb[0]*.63+nx*v*1.45,pa[1]*.37+pb[1]*.63+ny*v*1.45,pb[0],pb[1]);
    ctx.quadraticCurveTo(pa[0]*.25+pb[0]*.75-nx*v,pa[1]*.25+pb[1]*.75-ny*v,pa[0],pa[1]);ctx.fill();ctx.globalAlpha=1;
   }
  }
  paint(paintNative,'air');
  return true;
 }
 return {domElement:canvas,setSize(x,y){w=canvas.width=x;h=canvas.height=y;},render,soft:true};
}
