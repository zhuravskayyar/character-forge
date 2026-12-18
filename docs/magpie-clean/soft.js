// Stage-specific CPU rasterizer; same rig transforms, target meshes and shader paths as the GPU.
const fastBuffers=new WeakMap(),meshColors=new WeakMap();
const pixels8=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces8=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];
function ssrgb(v){return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
const byte=n=>Math.min(255,Math.max(0,Math.round(n)));
function rgb8(r,g,b){return (r|g<<8|b<<16|0xff000000)>>>0}
function lit(hex,l){return rgb8(byte((hex&255)*l),byte(((hex>>>8)&255)*l),byte(((hex>>>16)&255)*l))}
export function softFrameMagpie(T,ctx,scene,cam,w,h){
 let buf=fastBuffers.get(ctx);
 const battle=!!scene.userData.magpieBattle;
 if(!buf||buf.w!==w||buf.h!==h||buf.battle!==battle){
  const n=w*h,image=ctx.createImageData(w,h),out=new Uint32Array(image.data.buffer,image.data.byteOffset,n),depth=new Float32Array(n),background=new Uint32Array(n);
  for(let yy=0,i=0;yy<h;yy++)for(let xx=0;xx<w;xx++,i++){
   const k=Math.max(0,1-Math.hypot((xx-w*.46)/(w*.73), (yy-h*.27)/(h*.89)));
   if(battle){
    const floor=Math.exp(-(((yy/h-.74)*6.8)**2)),grain=((Math.imul(i,1664525)>>>25)&7)*.30-.8;
    background[i]=rgb8(byte(23+36*k+12*floor+grain),byte(24+34*k+9*floor+grain),byte(39+41*k+15*floor+grain));
   }else background[i]=rgb8(byte(26+55*k),byte(42+55*k),byte(46+44*k));
  }
  buf={w,h,battle,image,out,depth,background};fastBuffers.set(ctx,buf)
 }
 const {image,out,depth,background}=buf;out.set(background);depth.fill(1);
 scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const m=new T.Matrix4(),nrm=new T.Matrix3(),v=new T.Vector3(),light=new T.Vector3(-.6,.9,.72).normalize(),attrs=new Float64Array(24);
 // Most triangles are 2-5 px wide at fallback resolution. Linear edge and depth
 // increments avoid interpolation allocations and avoid repeated Canvas state jobs.
 function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color,opacity=1,writeDepth=true,additive=false){
   const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,area=abx*acy-aby*acx;
   if(area<.002&&area>-.002)return;
   const ix0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),ix1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5)),iy0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),iy1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
   if(ix1<ix0||iy1<iy0)return;
   const r=1/area, ux=acy*r,uy=-acx*r,vx=-aby*r,vy=abx*r,sx=ix0+.5-ax,sy=iy0+.5-ay,d0=bz-az,d1=cz-az,dx=d0*ux+d1*vx;
   let u0=ux*sx+uy*sy,v0=vx*sx+vy*sy;
   const opa=opacity>=.995&&!additive,cr=color&255,cg=(color>>>8)&255,cb=(color>>>16)&255;
   for(let yy=iy0;yy<=iy1;yy++,u0+=uy,v0+=vy){
    let u=u0,q=v0,z=az+d0*u+d1*q,idx=yy*w+ix0;
    for(let xx=ix0;xx<=ix1;xx++,idx++,u+=ux,q+=vx,z+=dx){
      if(u<-.00001||q<-.00001||u+q>1.00001||z>depth[idx])continue;
      if(writeDepth)depth[idx]=z;
      if(opa)out[idx]=color;
      else{const dst=out[idx],r=dst&255,g=(dst>>>8)&255,b=(dst>>>16)&255;
        out[idx]=additive?rgb8(Math.min(255,r+cr*opacity)|0,Math.min(255,g+cg*opacity)|0,Math.min(255,b+cb*opacity)|0):rgb8((r+(cr-r)*opacity)|0,(g+(cg-g)*opacity)|0,(b+(cb-b)*opacity)|0)}
    }
   }
 }
 function draw(a,b,c,arr,color,op,depth,add=false){a*=3;b*=3;c*=3;triangle(arr[a],arr[a+1],arr[a+2],arr[b],arr[b+1],arr[b+2],arr[c],arr[c+1],arr[c+2],color,op,depth,add)}
 function project(pos,mat){const e=mat.elements,A=new Float64Array(pos.count*3);for(let i=0,k=0;i<pos.count;i++,k+=3){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);A[k]=(1+e[0]*x+e[4]*y+e[8]*z+e[12])*w*.5;A[k+1]=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*h*.5;A[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}return A}
 const col=new T.Color(),local=new T.Matrix4(),combined=new T.Matrix4(),instWorld=new T.Matrix4(),solids=[],fx=[];const pixelScale=h/(cam.top-cam.bottom);
 scene.traverseVisible(o=>{if(o.isMesh&&!o.userData.softSkip){(o.material.uniforms?.thickness?fx:solids).push(o)}});
 solids.sort((a,b)=>a.renderOrder-b.renderOrder);
 for(const o of solids){
 const mat=o.material;const op=mat.opacity??1,additive=mat.blending===T.AdditiveBlending||!!o.userData.softAdditive;
 if(o.isInstancedMesh){
 let shades=meshColors.get(o),version=o.instanceColor?.version??-1,uniformColor=mat.color?.getHex()??0x777777;
 if(!shades||shades.count!==o.count||shades.version!==version||shades.uniformColor!==uniformColor){
  const packed=new Uint32Array(o.count);
  for(let i=0;i<o.count;i++){let hex=uniformColor;if(o.instanceColor){o.getColorAt(i,col);hex=col.getHex();}packed[i]=rgb8(hex>>16,(hex>>8)&255,hex&255)}
  shades={count:o.count,version,uniformColor,packed};meshColors.set(o,shades);
 }
 for(let i=0;i<o.count;i++){o.getMatrixAt(i,local);instWorld.multiplyMatrices(o.matrixWorld,local);combined.multiplyMatrices(pv,instWorld);const e=combined.elements;
 for(let j=0,k=0;j<8;j++,k+=3){const p=pixels8[j],x=p[0]*.5,y=p[1]*.5,z=p[2]*.5;attrs[k]=(1+e[0]*x+e[4]*y+e[8]*z+e[12])*w*.5;attrs[k+1]=(1-e[1]*x-e[5]*y-e[9]*z-e[13])*h*.5;attrs[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
 const base=shades.packed[i],M=instWorld.elements;
 const lambert=k=>light.x*M[k]+light.y*M[k+1]+light.z*M[k+2];
 // Voxel batches use orthogonal TRS transforms; their column lengths are
 // the scales, so no inverse-transpose matrix is needed per feather tile.
 const dx=lambert(0)/(Math.hypot(M[0],M[1],M[2])||1),dy=lambert(4)/(Math.hypot(M[4],M[5],M[6])||1),dz=lambert(8)/(Math.hypot(M[8],M[9],M[10])||1);
 for(let f=0;f<6;f++){const [a,b,c,d]=faces8[f];const j=a*3,k=b*3,l=c*3,aa=(attrs[k]-attrs[j])*(attrs[l+1]-attrs[j+1])-(attrs[k+1]-attrs[j+1])*(attrs[l]-attrs[j]);if(aa>=0)continue;
 const dir=f<2?(f?dz:-dz):f<4?(f===3?dx:-dx):(f===5?dy:-dy);
 const paint=mat.isMeshBasicMaterial?base:lit(base,.75+.30*Math.max(0,dir));draw(a,b,c,attrs,paint,op,mat.depthWrite,additive);draw(a,c,d,attrs,paint,op,mat.depthWrite,additive);}}
 }else{
 m.multiplyMatrices(pv,o.matrixWorld);const g=o.geometry,at=g.attributes.position,A=project(at,m),ind=g.index?.array,vc=g.attributes.color,nA=g.attributes.normal;const top=Math.min(ind?.length??at.count,g.drawRange.start+g.drawRange.count),hex=mat.color?.getHex()??0x577d72;nrm.getNormalMatrix(o.matrixWorld);
 for(let i=g.drawRange.start;i+2<top;i+=3){const a=ind?ind[i]:i,b=ind?ind[i+1]:i+1,c=ind?ind[i+2]:i+2;let color=rgb8(hex>>16,(hex>>8)&255,hex&255),alpha=op;if(vc&&mat.vertexColors){const ch=k=>(vc.getComponent(a,k)+vc.getComponent(b,k)+vc.getComponent(c,k))/3;col.setRGB(ch(0),ch(1),ch(2));const cc=col.getHex();color=rgb8(cc>>16,(cc>>8)&255,cc&255);if(vc.itemSize>3)alpha*=ch(3)}else if(nA&&!mat.isMeshBasicMaterial){const d=v.set(nA.getX(a),nA.getY(a),nA.getZ(a)).applyMatrix3(nrm).normalize().dot(light);color=lit(color,.80+.30*Math.max(0,d))}
 if(alpha>.001)draw(a,b,c,A,color,alpha,mat.depthWrite,additive)}
 }}
 for(const o of fx){const g=o.geometry,u=o.material.uniforms;const at=g.attributes.position;m.multiplyMatrices(pv,o.matrixWorld);const A=project(at,m);const N=at.count/2;const C=u.ink.value.getHex(),primary=rgb8(C>>16,(C>>8)&255,C&255),opacity=u.opacity.value;const B=attrs;
 const c=u.coreColor?.value?.getHex()??0xefd6fc,core=rgb8(c>>16,(c>>8)&255,c&255);
 const smoke=u.mode?.value===1,rough=u.turbulence?.value??0,t=u.clock?.value??0;
 const layers=smoke?[[1.11,.45,primary,false],[.52,.40,primary,false]]:
 [[1.18,.16,primary,true],[.75,.39,primary,true],[.39,.68,primary,false],[.14,.89,core,true]];
 for(const [scale,alpha,color,plus] of layers){
 const width=u.thickness.value*pixelScale*scale;for(let j=0;j<N-1;j++){
 for(let k=0;k<2;k++){const i=j+k,o6=i*6,ii0=Math.max(0,i-1)*6,ii1=Math.min(N-1,i+1)*6,dx=A[ii1]-A[ii0],dy=A[ii1+1]-A[ii0+1],l=Math.hypot(dx,dy)||1;
 const flutter=1+Math.min(.22,rough*.17)*Math.sin(i*1.27-t*5.2);
 const rad=width*flutter*(.05+.95*Math.pow(Math.sin(Math.PI*i/(N-1)),.46));const amp=dx/l*rad,br=-dy/l*rad;const m1=k*6;B[m1]=A[o6]+br;B[m1+1]=A[o6+1]+amp;B[m1+2]=A[o6+2];B[m1+3]=A[o6]-br;B[m1+4]=A[o6+1]-amp;B[m1+5]=A[o6+2]}
 const ribs=u.feather?.value ? .4*Math.abs(Math.cos(j*.88-t))+.60:1,op=opacity*alpha*ribs;draw(0,1,2,B,color,op,false,plus);draw(2,1,3,B,color,op,false,plus);}
 }}
 ctx.putImageData(image,0,0);
}
