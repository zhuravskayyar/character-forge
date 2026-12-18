// Planar, contact-driven water. Each segment has its own indices: when one ends at
// the concave bank, the next segment cannot draw a chord through dry ground.
const clamp=x=>Math.min(1,Math.max(0,x)),TAU=2*Math.PI,mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function shoreline(poly){
 const nx=110,nz=120,x0=-.87,z0=-1.16,dx=1.74/(nx-1),dz=1.91/(nz-1);
 const map=new Float32Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=x0+i*dx,z=z0+j*dz;let inside=false,ds=Infinity;
  for(let k=0,h=poly.length-1;k<poly.length;h=k++){
   const a=poly[h],b=poly[k],ux=b[0]-a[0],uz=b[1]-a[1],vx=x-a[0],vz=z-a[1],f=clamp((vx*ux+vz*uz)/(ux*ux+uz*uz||1));
   ds=Math.min(ds,(vx-f*ux)**2+(vz-f*uz)**2);
   if((a[1]>z)!==(b[1]>z)&&vx<ux*vz/uz)inside=!inside;
  }
  map[j*nx+i]=(inside?1:-1)*Math.sqrt(ds);
 }
 return (x,z)=>{
  const xx=(x-x0)/dx,zz=(z-z0)/dz,i=Math.floor(xx),j=Math.floor(zz);
  if(i<0||j<0||i>=nx-1||j>=nz-1)return -.05;
  const k=j*nx+i;return mix(mix(map[k],map[k+1],xx-i),mix(map[k+nx],map[k+nx+1],xx-i),zz-j);
 };
}
export function createSurfaceMotion(T,water,outline){
 const wet=shoreline(outline),layers=[],N=10,offsets=[.04,.42,.71,.90];
 // Bounded pools, no meshes, dynamic arrays, or Vector3 instances created in update.
 function ink(name,color,order){
  const max=8*N,buf=new Float32Array(max*12),ind=new Uint16Array(max*6);
  for(let i=0,k=0;i<max;i++){const a=i*4;ind[k++]=a;ind[k++]=a+1;ind[k++]=a+2;ind[k++]=a+2;ind[k++]=a+1;ind[k++]=a+3}
  const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(buf,3);pos.setUsage(T.DynamicDrawUsage);geom.setAttribute('position',pos);geom.setIndex(new T.BufferAttribute(ind,1));
  const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const m=new T.Mesh(geom,mat);m.name=name;m.renderOrder=order;m.frustumCulled=false;water.add(m);
  const l={m,buf,pos,n:0,old:0};layers.push(l);return l;
 }
 const crease=ink('Water · local displaced faces',0x2a4744,4),
       crest=ink('Water · fractured silver crests',0x91aaa0,6),
       sheen=ink('Water · inclined reflection',0x627f78,5);
 function strip(layer,x,z,X,Z,w,W,y){
  let mx=(x+X)*.5,mz=(z+Z)*.5,tx=X-x,tz=Z-z,len=Math.hypot(tx,tz);
  // A signed-distance ball about the midpoint encloses ALL four vertices and
  // both complete triangles. Include atlas interpolation and Float32 error.
  let room=wet(mx,mz)-.014-.5*len;
  if(room<=.001||len<.0002||Math.max(w,W)<.0003||layer.n>=8*N)return;
  w=Math.min(w,room);W=Math.min(W,room);const nx=-tz/len,nz=tx/len,b=layer.buf;
  let k=(layer.n++)*12;b[k++]=x+nx*w;b[k++]=y;b[k++]=z+nz*w;b[k++]=x-nx*w;b[k++]=y;b[k++]=z-nz*w;
  b[k++]=X+nx*W;b[k++]=y;b[k++]=Z+nz*W;b[k++]=X-nx*W;b[k++]=y;b[k++]=Z-nz*W;
 }
 function arc(layer,x,z,rx,rz,a,b,angle,w,y,seed){
  const co=Math.cos(angle),si=Math.sin(angle);let X=0,Z=0,W=0;
  for(let i=0;i<=N;i++){const u=i/N,h=mix(a,b,u),ir=1+.033*Math.sin(5.1*h+seed)+.024*Math.sin(8*h-seed*.93),ax=rx*ir*Math.cos(h),az=rz*ir*Math.sin(h),
   cx=x+co*ax-si*az,cz=z+si*ax+co*az,ww=w*Math.sin(Math.PI*u)**.66;
   if(i)strip(layer,X,Z,cx,cz,W,ww,y);X=cx;Z=cz;W=ww;}
 }
 function trail(s,x,z,phase,amp,idx){
  const lead=.05+.55*phase,fade=Math.sin(Math.PI*phase)**.43,scale=amp*fade;
  let X=0,Z=0,W=0;
  for(let i=0;i<=N;i++){const u=i/N,dd=lead+u*(.24+.12*(idx%2)),q=dd*.86,
   // Rows peel from the waist toward the split rear lobe, not in concentric waves.
   cx=x*(1-.63*q)+s*(.235+.22*q-.39*q*q)+.033*Math.sin(u*3.1+idx*.74)-.19*q*q,
   cz=z-.060-dd+.024*Math.sin(u*2.7+idx*.81),ww=.013*scale*Math.sin(u*Math.PI)**.72;
   if(i){strip(crease,X,Z,cx,cz,W*1.3,ww*1.3,-.004);if(i>1&&i<(idx%2?7:9))strip(sheen,X+s*.01,Z,cx+s*.01,cz,W*.5,ww*.5,.003);}
   X=cx;Z=cz;W=ww;
  }
 }
 function update(state,mode,debug,tail){
  for(const l of layers){l.n=0}
  const waist=state.waist,tt=state.t,travel=state.travel;
  if(mode==='crawl'){
   for(let j=0;j<4;j++){const s=j%2===0?1:-1,phase=(travel*1.32+offsets[j])%1;trail(s,waist.x,waist.z,phase,.78,j);}
  }
  for(let j=0;j<2;j++){
   const side=j?'R':'L',s=j?-1:1,pt=state.contacts[j],p=state.pressures[j],c=debug?.contacts?.[side];
   if(p<.02||!c)continue;
   const pull=mode==='crawl'?ease((c.phaseT||0)/.62):0;
   // One small lee shadow just outside the weight-bearing hand, not a ping every frame.
   const rr=.10+.062*p+.039*pull,axis=s*(.10+.20*pull);
   arc(crease,pt.x,pt.z,rr*1.08,rr*1.22,s>0?-1.35:1.75,s>0?.54:3.58,axis,.016*p,-.003,j);
   arc(crest,pt.x,pt.z,rr*1.12,rr*1.23,s>0?-.92:2.17,s>0?.31:3.25,axis,.0074*p,.003,j);
   arc(sheen,pt.x,pt.z,rr*1.21,rr*.98,s>0?1.07:-2.06,s>0?1.84:-1.43,axis,.0063*p,.001,j+4);
  }
  if(mode==='attack'&&debug?.scoopPoint){
   const f=debug.contacts?.L?.phaseT??0,h=debug.scoopPoint;
   if(f>.018&&f<.258){
    const u=(f-.018)/.24,amp=Math.sin(Math.PI*u)**.6;
    // Tiny, flattened beads run together; after release they sink back into the sheet.
    for(let i=0;i<7;i++){
     const a=-.64+i*.76,r=(.032+.136*(1-ease(u/.62)))*(1+.17*Math.sin(i*7.7)),x=h.x+Math.cos(a)*r,z=h.z+Math.sin(a)*r*.75;
     const w=(.0085+.0045*(i%3))*amp;
     strip(crest,x-w,z-.003,x+w,z+.003,w*.49,w*.12,.008);
    }
    const rr=.075+.128*ease((u-.53)/.47);
    arc(sheen,h.x,h.z,rr,rr*.84,2.77,4.27,-.24,.009*amp,.005,3);
   }
  }
  if(tail?.active&&state.tailPower>.015){
   const h=state.tail,u=tail.u||0,p=state.tailPower,s=tail.sign||1,r=.095+.18*ease(u);
   arc(crease,h.x,h.z,r*1.53,r*.85,.32,2.05,.48*s,.019*p,-.004,7);
   arc(crest,h.x,h.z,r*1.56,r*.85,.54,1.43,.48*s,.009*p,.003,8);
   arc(sheen,h.x,h.z,r*1.22,r*.76,3.0,4.67,.43*s,.013*p,.002,2);
  }
  for(const l of layers){const used=l.n*12;
   if(l.old>used)l.buf.fill(0,used,l.old);l.old=used;
   l.m.visible=!!used;l.m.geometry.setDrawRange(0,l.n*6);l.pos.needsUpdate=true;
  }
 }
 return {wet,update,dispose(){for(const l of layers){l.m.removeFromParent();l.m.geometry.dispose();l.m.material.dispose()}}};
}
