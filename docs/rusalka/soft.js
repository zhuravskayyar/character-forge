// Orthographic fallback/photo sheet using the same actual Three.js scene matrices and geometry.
// No recorded video or painted stand-in. Intended for QA/offline preview, not a 60fps claim.
export function softFrame(T,ctx,scene,cam,width,height){
 scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const m=new T.Matrix4(),ins=new T.Matrix4(),c=new T.Color(),light=new T.Vector3(-.6,.9,.72).normalize(),nrm=new T.Matrix3(),key=new T.Vector3();const entry=[],water=[];
 const pixels=(pv,x,y,z)=>{let e=pv.elements;return [(1+e[0]*x+e[4]*y+e[8]*z+e[12])*width*.5,(1-e[1]*x-e[5]*y-e[9]*z-e[13])*height*.5,e[2]*x+e[6]*y+e[10]*z+e[14]]};
 const fac=(hex,t)=>{let r=(hex>>>16)&255,g=(hex>>>8)&255,b=hex&255;return 'rgb('+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(x*t)))).join(',')+')'};
 const bg=ctx.createRadialGradient(width*.47,height*.29,0,width*.5,height*.55,width*.88);bg.addColorStop(0,'#556961');bg.addColorStop(.58,'#314143');bg.addColorStop(1,'#19272d');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
 const vv=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],ff=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]],nn=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0]];
 scene.traverseVisible(o=>{if(!o.isMesh||o.userData.softSkip)return;const proj=new T.Matrix4();
 if(o.isInstancedMesh){nrm.getNormalMatrix(o.matrixWorld);const shade=nn.map(n=>o.material.isMeshBasicMaterial?1:.76+.34*Math.max(0,key.set(...n).applyMatrix3(nrm).normalize().dot(light)));
  const meshColor=o.material.color,clip=Boolean(o.material.clippingPlanes?.length);for(let i=0;i<o.count;i++){o.getMatrixAt(i,ins);if(o.instanceColor)o.getColorAt(i,c);else c.copy(meshColor);const hex=c.getHex();m.multiplyMatrices(o.matrixWorld,ins);if(clip&&m.elements[13]<-.002)continue;proj.multiplyMatrices(pv,m);const pts=vv.map(a=>pixels(proj,...a));
  for(let f=0;f<6;f++){const q=ff[f].map(a=>pts[a]),area=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]);if(area>=-.001)continue;entry.push([q.reduce((s,v)=>s+v[2],0)/4,q,fac(hex,shade[f]),o.material.opacity])}}}
 else if(o.geometry.type==='BufferGeometry'){proj.multiplyMatrices(pv,o.matrixWorld);const at=o.geometry.attributes.position,p=[],ind=o.geometry.index?.array,vc=o.geometry.attributes.color;for(let i=0;i<at.count;i++)p.push(pixels(proj,at.getX(i),at.getY(i),at.getZ(i)));const mat=Array.isArray(o.material)?o.material[0]:o.material;
   // Effects use MeshBasic/Standard material colors and optional vertex colors, as in WebGL.
   const fc=fac(mat.color?.getHex()??0x577d72,1);let batch=o.parent.name.includes('telegraph')||o.renderOrder>=20?entry:water;
   for(let i=o.geometry.drawRange.start,e=Math.min(ind?.length||at.count,i+o.geometry.drawRange.count);i+2<e;i+=3){const ia=ind?ind[i]:i,ib=ind?ind[i+1]:i+1,ic=ind?ind[i+2]:i+2,q=[p[ia],p[ib],p[ic]];
    let color=fc,opacity=mat.opacity;if(mat.vertexColors&&vc){const channel=k=>(vc.getComponent(ia,k)+vc.getComponent(ib,k)+vc.getComponent(ic,k))/3;c.setRGB(channel(0),channel(1),channel(2));color=fac(c.getHex(),1);if(vc.itemSize>3)opacity*=channel(3);}
    if(opacity>.001)batch.push([q.reduce((s,x)=>s+x[2],0)/3,q,color,opacity,o.renderOrder])}}
 });
 function draw(a,stroke){const q=a[1];ctx.fillStyle=a[2];ctx.globalAlpha=a[3];ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);ctx.closePath();ctx.fill();if(stroke){ctx.strokeStyle=a[2];ctx.lineWidth=.36;ctx.stroke()}}
 water.sort((a,b)=>a[4]-b[4]||b[0]-a[0]);water.forEach(a=>draw(a,false));entry.sort((a,b)=>b[0]-a[0]);entry.forEach(a=>draw(a,true));ctx.globalAlpha=1;
}

// Live, bounded CPU fallback. Orthographic z-buffer, one canvas upload per frame,
// no CSS colors, paths, depth sort or per-face Canvas calls. The high quality painter
// above is retained for offline sheets. The WebGL path never calls this renderer.
const fastBuffers=new WeakMap(),meshColors=new WeakMap();
const pixels8=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces8=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];
const normals8=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0]];
function ssrgb(v){return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
const byte=n=>Math.min(255,Math.max(0,Math.round(n)));
function rgb8(r,g,b){return (r|g<<8|b<<16|0xff000000)>>>0}
function lit(hex,l){return rgb8(byte((hex&255)*l),byte(((hex>>>8)&255)*l),byte(((hex>>>16)&255)*l))}
export function softFrameFast(T,ctx,scene,cam,w,h){
 let buf=fastBuffers.get(ctx);
 if(!buf||buf.w!==w||buf.h!==h){
  const n=w*h,image=ctx.createImageData(w,h),out=new Uint32Array(image.data.buffer,image.data.byteOffset,n),depth=new Float32Array(n),background=new Uint32Array(n);
  for(let yy=0,i=0;yy<h;yy++)for(let xx=0;xx<w;xx++,i++){
   const k=Math.max(0,1-Math.hypot((xx-w*.46)/(w*.73), (yy-h*.27)/(h*.89)));
   background[i]=rgb8(byte(26+55*k),byte(42+55*k),byte(46+44*k))
  }
  buf={w,h,image,out,depth,background};fastBuffers.set(ctx,buf)
 }
 const {image,out,depth,background}=buf;out.set(background);depth.fill(1);
 scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const m=new T.Matrix4(),nrm=new T.Matrix3(),v=new T.Vector3(),light=new T.Vector3(-.6,.9,.72).normalize(),attrs=new Float64Array(24);
 // Most triangles are 2-5 px wide at fallback resolution. Linear edge and depth
 // increments avoid interpolation allocations and avoid repeated Canvas state jobs.
 function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color,opacity=1,writeDepth=true){
   const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,area=abx*acy-aby*acx;
   if(area<.002&&area>-.002)return;
   const ix0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),ix1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5)),iy0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),iy1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
   if(ix1<ix0||iy1<iy0)return;
   const r=1/area, ux=acy*r,uy=-acx*r,vx=-aby*r,vy=abx*r,sx=ix0+.5-ax,sy=iy0+.5-ay,d0=bz-az,d1=cz-az,dx=d0*ux+d1*vx;
   let u0=ux*sx+uy*sy,v0=vx*sx+vy*sy;
   const opa=opacity>=.995,cr=color&255,cg=(color>>>8)&255,cb=(color>>>16)&255;
   for(let yy=iy0;yy<=iy1;yy++,u0+=uy,v0+=vy){
    let u=u0,q=v0,z=az+d0*u+d1*q,idx=yy*w+ix0;
    for(let xx=ix0;xx<=ix1;xx++,idx++,u+=ux,q+=vx,z+=dx){
      if(u<-.00001||q<-.00001||u+q>1.00001||z>depth[idx])continue;
      if(writeDepth)depth[idx]=z;
      if(opa)out[idx]=color;
      else{const dst=out[idx],r=dst&255,g=(dst>>>8)&255,b=(dst>>>16)&255;out[idx]=rgb8((r+(cr-r)*opacity)|0,(g+(cg-g)*opacity)|0,(b+(cb-b)*opacity)|0)}
    }
   }
 }
 // This is the one smooth, opaque material in the software scene. Interpolate
 // only its animated water vertices. The voxel/particle fast paths stay flat.
 function drawWetTriangle(a,b,c,pos,pal,write){
   const pa=pal[a],pb=pal[b],pc=pal[c];a*=3;b*=3;c*=3;
   const ax=pos[a],ay=pos[a+1],az=pos[a+2],bx=pos[b],by=pos[b+1],cx=pos[c],cy=pos[c+1];
   const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,area=abx*acy-aby*acx;
   if(Math.abs(area)<.002)return;
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5));
   const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));if(x0>x1||y0>y1)return;
   const ia=1/area,ux=acy*ia,uy=-acx*ia,vx=-aby*ia,vy=abx*ia,sx=x0+.5-ax,sy=y0+.5-ay,db=pos[b+2]-az,dc=pos[c+2]-az;
   const ar=pa&255,ag=pa>>>8&255,ab=pa>>>16&255;
   const rb=(pb&255)-ar,gb=(pb>>>8&255)-ag,bb=(pb>>>16&255)-ab,rc=(pc&255)-ar,gc=(pc>>>8&255)-ag,bc=(pc>>>16&255)-ab;
   let u0=ux*sx+uy*sy,v0=vx*sx+vy*sy;
   for(let y=y0;y<=y1;y++,u0+=uy,v0+=vy){let u=u0,v=v0,i=y*w+x0;
    for(let x=x0;x<=x1;x++,i++,u+=ux,v+=vx){if(u<-.00001||v<-.00001||u+v>1.00001)continue;
     const z=az+u*db+v*dc;if(z>depth[i])continue;if(write)depth[i]=z;
     out[i]=rgb8((ar+rb*u+rc*v+.5)|0,(ag+gb*u+gc*v+.5)|0,(ab+bb*u+bc*v+.5)|0);
    }
   }
 }
 function tri(a,b,c,arr,color,opacity=1,write=true){
   a*=3;b*=3;c*=3;
   triangle(arr[a],arr[a+1],arr[a+2],arr[b],arr[b+1],arr[b+2],arr[c],arr[c+1],arr[c+2],color,opacity,write)
 }
 const surfaces=[],voxels=[];
 scene.traverseVisible(o=>{if(o.isMesh&&!o.userData.softSkip){if(o.isInstancedMesh)voxels.push(o);else if(o.geometry.type==='BufferGeometry')surfaces.push(o)}});
 function drawSurface(o){
   const mat=Array.isArray(o.material)?o.material[0]:o.material;
   m.multiplyMatrices(pv,o.matrixWorld);
   const e=m.elements,at=o.geometry.attributes.position,arr=new Float64Array(at.count*3),ind=o.geometry.index?.array,vc=o.geometry.attributes.color;
   for(let i=0,k=0;i<at.count;i++,k+=3){const x=at.getX(i),y=at.getY(i),z=at.getZ(i);arr[k]=(1+e[0]*x+e[4]*y+e[8]*z+e[12])*w*.5;arr[k+1]=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*h*.5;arr[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
   const C=mat.color,co=C?rgb8(byte(255*ssrgb(C.r)),byte(255*ssrgb(C.g)),byte(255*ssrgb(C.b))):0xff728b56;
   let wetPal=null;
   if(o.geometry.attributes.pondRestXZ&&mat.vertexColors&&vc&&mat.opacity>=.995){
     if(!buf.waterPalette||buf.waterPalette.length<at.count)buf.waterPalette=new Uint32Array(at.count);
     wetPal=buf.waterPalette;const raw=vc.array;
     for(let i=0,k=0;i<at.count;i++,k+=vc.itemSize)wetPal[i]=rgb8(byte(255*ssrgb(raw[k])),byte(255*ssrgb(raw[k+1])),byte(255*ssrgb(raw[k+2])));
   }
   for(let i=o.geometry.drawRange.start,e=Math.min(ind?.length||at.count,i+o.geometry.drawRange.count);i+2<e;i+=3){const a=ind?ind[i]:i,b=ind?ind[i+1]:i+1,c=ind?ind[i+2]:i+2;let color=co,opacity=mat.opacity;
    if(wetPal){drawWetTriangle(a,b,c,arr,wetPal,mat.depthWrite);continue;}
    if(mat.vertexColors&&vc){const channel=k=>(vc.getComponent(a,k)+vc.getComponent(b,k)+vc.getComponent(c,k))/3;const display=k=>byte(255*ssrgb(channel(k)));color=rgb8(display(0),display(1),display(2));if(vc.itemSize>3)opacity*=channel(3);}
    if(opacity>.001)tri(a,b,c,arr,color,opacity,mat.depthWrite)
   }
 }
 // Wet layers are ordered separately, as on the WebGL scene. Creature instances
 // depth-test against the water and each other; flashes render last when visible.
 surfaces.sort((a,b)=>a.renderOrder-b.renderOrder);
 for(const o of surfaces)if(o.renderOrder<20&&!o.parent.name.includes('telegraph'))drawSurface(o);
 for(const o of voxels){
   m.multiplyMatrices(pv,o.matrixWorld);
   const e=m.elements,we=o.matrixWorld.elements,attrsArray=o.instanceMatrix.array,clip=Boolean(o.material.clippingPlanes?.length);
   let shades=meshColors.get(o);if(!shades){
    const vc=o.instanceColor?.array,C=o.material.color,hex=new Uint32Array(o.count);
    for(let i=0;i<o.count;i++){const k=i*3;hex[i]=rgb8(byte(255*ssrgb(vc?vc[k]:C.r)),byte(255*ssrgb(vc?vc[k+1]:C.g)),byte(255*ssrgb(vc?vc[k+2]:C.b)))}
    shades=hex;meshColors.set(o,shades)
   }
   nrm.getNormalMatrix(o.matrixWorld);
   const lights=normals8.map(n=>o.material.isMeshBasicMaterial?1:.76+.34*Math.max(0,v.set(...n).applyMatrix3(nrm).normalize().dot(light)));
   // Instance matrices in the sculpt contain only non-negative scales + offsets.
   // Consequently every voxel in one joint sees the same three camera-facing sides.
   const visible=[];
   for(let i=0;i<6;i++){const f=faces8[i],a=pixels8[f[0]],b=pixels8[f[1]],c=pixels8[f[2]],ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2];
    const ax=e[0]*ex+e[4]*ey+e[8]*ez,ay=e[1]*ex+e[5]*ey+e[9]*ez,bx=e[0]*fx+e[4]*fy+e[8]*fz,by=e[1]*fx+e[5]*fy+e[9]*fz;
    if(ax*by-ay*bx>1e-10)visible.push(i)
   }
   for(let i=0,k=0;i<o.count;i++,k+=16){
    const x=attrsArray[k+12],y=attrsArray[k+13],z=attrsArray[k+14];
    if(clip&&we[1]*x+we[5]*y+we[9]*z+we[13]<-.002)continue;
    const sx=attrsArray[k]*.5,sy=attrsArray[k+5]*.5,sz=attrsArray[k+10]*.5;
    const cx=(1+e[0]*x+e[4]*y+e[8]*z+e[12])*w*.5,cy=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*h*.5,cz=e[2]*x+e[6]*y+e[10]*z+e[14];
    const xx=e[0]*sx*w*.5,xy=-e[1]*sx*h*.5,xz=e[2]*sx,yx=e[4]*sy*w*.5,yy=-e[5]*sy*h*.5,yz=e[6]*sy,zx=e[8]*sz*w*.5,zy=-e[9]*sz*h*.5,zz=e[10]*sz;
    if(cx<-(Math.abs(xx)+Math.abs(yx)+Math.abs(zx))||cx>w+Math.abs(xx)+Math.abs(yx)+Math.abs(zx)||cy<-(Math.abs(xy)+Math.abs(yy)+Math.abs(zy))||cy>h+Math.abs(xy)+Math.abs(yy)+Math.abs(zy))continue;
    for(let j=0,jj=0;j<8;j++,jj+=3){const [x0,y0,z0]=pixels8[j];attrs[jj]=cx+x0*xx+y0*yx+z0*zx;attrs[jj+1]=cy+x0*xy+y0*yy+z0*zy;attrs[jj+2]=cz+x0*xz+y0*yz+z0*zz}
    const opacity=o.material.opacity;
    for(const f of visible){const [a,b,c,d]=faces8[f],color=lit(shades[i],lights[f]);tri(a,b,c,attrs,color,opacity,o.material.depthWrite);tri(a,c,d,attrs,color,opacity,o.material.depthWrite)}
   }
 }
 for(const o of surfaces)if(o.renderOrder>=20||o.parent.name.includes('telegraph'))drawSurface(o);
 ctx.putImageData(image,0,0);
}
