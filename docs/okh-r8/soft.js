/* True software 3D, for devices without WebGL. Rasterize the same skinned
   geometry as the hardware path using a depth buffer and distance-adaptive resolution. */
export function makeSoftwarePainter(T,canvas,model,bounds,{rig,portalGroup}={}){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Немає полотна для 3D');
 const V=new T.Vector3(),N=new T.Vector3(),M=new T.Matrix3(),PM=new T.Matrix4(),instanceMatrix=new T.Matrix4(),worldMatrix=new T.Matrix4();
 const batches=[], all=new WeakMap(), clip=-.005;
 const linearByte=x=>Math.round(255*Math.min(1,Math.max(0,x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055)));
 function source(o,portal){
  if(!o.isMesh||all.has(o))return;const g=o.geometry,pp=g.attributes.position,nn=g.attributes.normal,col=g.attributes.color,ix=g.index?.array,mat=Array.isArray(o.material)?o.material[0]:o.material;
  if(!pp||!mat||!pp.count)return;
  const ci=mat.color,em=mat.emissive,ei=mat.emissiveIntensity||0;M.getNormalMatrix(o.matrixWorld);
  const lens=ix?ix.length:pp.count, triangles=new Uint32Array(Math.floor(lens/3)*4);
  for(let i=0,it=0;i<lens;i+=3,it+=4){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;
   if(nn)N.fromBufferAttribute(nn,a).applyMatrix3(M).normalize();else N.set(0,1,0);
   let hemi=.72+.12*N.y,lit=Math.max(0,-.52*N.x+.74*N.y+.56*N.z),back=Math.max(0,.35*N.x+.68*N.y-.66*N.z),side=Math.max(0,.78*N.x+.38*N.y+.42*N.z);
   let vR=col&&mat.vertexColors?col.getX(a):1,vG=col&&mat.vertexColors?col.getY(a):1,vB=col&&mat.vertexColors?col.getZ(a):1;
   let r=linearByte(vR*(ci?.r??1)*(hemi+.68*lit+.39*back+.13*side)+(em?.r||0)*ei);
   let gr=linearByte(vG*(ci?.g??1)*(hemi*.98+.58*lit+.29*back+.17*side)+(em?.g||0)*ei);
   let bl=linearByte(vB*(ci?.b??1)*(hemi*.96+.43*lit+.21*back+.22*side)+(em?.b||0)*ei);
   triangles[it]=a*4;triangles[it+1]=b*4;triangles[it+2]=c*4;triangles[it+3]=(r|(gr<<8)|(bl<<16)|0xff000000)>>>0;
  }
  const b={o,mat,staticPos:pp.array,tri:triangles,portal,projected:new Float32Array(pp.count*4),cpu:null};batches.push(b);all.set(o,b);
 }
 model.updateMatrixWorld(true);model.traverse(o=>source(o,false));if(portalGroup){portalGroup.updateMatrixWorld(true);portalGroup.traverse(o=>source(o,true))}
 let pw=0,ph=0,pixelBuffer=null,rgba=null,depth=null,lastState=null;
 const centre=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
 const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 return (cam,W,H,opt={})=>{
  const resolution=Math.min(devicePixelRatio||1,Math.min(1.35,(opt.playing?584:735)/Math.max(W,H))),w=Math.ceil(W*resolution),h=Math.ceil(H*resolution);
  if(w!==pw||h!==ph){pw=w;ph=h;canvas.width=w;canvas.height=h;pixelBuffer=ctx.createImageData(w,h);rgba=new Uint32Array(pixelBuffer.data.buffer);depth=new Float32Array(w*h)}
  rgba.fill(0);depth.fill(Infinity);cam.updateMatrixWorld();
  if(model.visible&&rig?.deformCPU&&opt.poseKey!==lastState){for(const {mesh,positions} of rig.deformCPU()){const b=all.get(mesh);if(b)b.cpu=positions}lastState=opt.poseKey}
  if(portalGroup?.visible){portalGroup.updateMatrixWorld(true);portalGroup.traverse(o=>source(o,true))}
  for(const {o,mat,staticPos,tri,projected:proj,cpu} of batches){
   if(!visible(o)||!mat.visible||mat.opacity<.065)continue;
   const pos=cpu||staticPos, count=o.isInstancedMesh?o.count:1;
   for(let instance=0;instance<count;instance++){
    const mw=o.isInstancedMesh?worldMatrix.multiplyMatrices(o.matrixWorld,(o.getMatrixAt(instance,instanceMatrix),instanceMatrix)):o.matrixWorld;
    PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mw);let e=PM.elements,m=mw.elements;
    for(let i=0,p=0;i<pos.length;i+=3,p+=4){let x=pos[i],y=pos[i+1],z=pos[i+2];proj[p]=(e[0]*x+e[4]*y+e[8]*z+e[12]+1)*.5*w;proj[p+1]=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*.5*h;proj[p+2]=e[2]*x+e[6]*y+e[10]*z+e[14];proj[p+3]=m[1]*x+m[5]*y+m[9]*z+m[13]}
    const twoSided=mat.side===T.DoubleSide;
    for(let i=0;i<tri.length;i+=4){let a=tri[i],b=tri[i+1],c=tri[i+2],aa=proj[a+3],bb=proj[b+3],cc=proj[c+3];if(aa<clip&&bb<clip&&cc<clip)continue;
     let ax=proj[a],ay=proj[a+1],az=proj[a+2],x1=proj[b]-ax,y1=proj[b+1]-ay,x2=proj[c]-ax,y2=proj[c+1]-ay,det=x1*y2-y1*x2;if(twoSided?Math.abs(det)<.0002:det>-.0002)continue;
     let minX=Math.max(0,Math.ceil(Math.min(ax,ax+x1,ax+x2)-.5)),maxX=Math.min(w-1,Math.floor(Math.max(ax,ax+x1,ax+x2)-.5)),minY=Math.max(0,Math.ceil(Math.min(ay,ay+y1,ay+y2)-.5)),maxY=Math.min(h-1,Math.floor(Math.max(ay,ay+y1,ay+y2)-.5));if(minX>maxX||minY>maxY)continue;
     let inv=1/det,uX=y2*inv,vX=-y1*inv,uY=-x2*inv,vY=x1*inv,dz1=proj[b+2]-az,dz2=proj[c+2]-az,cola=tri[i+3],u0=(minX+.5-ax)*uX+(minY+.5-ay)*uY,v0=(minX+.5-ax)*vX+(minY+.5-ay)*vY;
     const test=aa<clip||bb<clip||cc<clip;
     for(let y=minY;y<=maxY;y++,u0+=uY,v0+=vY){let u=u0,v=v0,off=y*w+minX;for(let x=minX;x<=maxX;x++,off++,u+=uX,v+=vX)if(u>=-.00001&&v>=-.00001&&u+v<=1.00001&&(!test||aa+u*(bb-aa)+v*(cc-aa)>=clip)){let z=az+u*dz1+v*dz2;if(z<depth[off]){depth[off]=z;rgba[off]=cola}}}
    }
   }
  }
  ctx.putImageData(pixelBuffer,0,0);
  if(model.visible){
   V.set(centre.x+(opt.x||0),bounds.min.y,centre.z+(opt.z||0)).project(cam);const fx=(V.x+1)*w*.5,fy=(1-V.y)*h*.5,rx=Math.max(5,Math.min(size.x*.60,size.y*.40)*w/(cam.right-cam.left)),ry=Math.max(4,rx*.155);
   ctx.save();ctx.globalCompositeOperation='destination-over';ctx.translate(fx,fy);ctx.scale(rx,ry);const grd=ctx.createRadialGradient(0,0,0,0,0,1);grd.addColorStop(0,'rgba(8,10,7,.54)');grd.addColorStop(.38,'rgba(8,10,7,.29)');grd.addColorStop(1,'rgba(8,10,7,0)');ctx.fillStyle=grd;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
 };
}
