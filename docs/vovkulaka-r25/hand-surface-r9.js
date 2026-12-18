/* Voxel vertices on the palm/fingers follow one local deformation.
   A weld map maps each grid point once, so adjoining material voxels
   stay attached when MCP/PIP/DIP curl and never show a separate wrist. */
const cache=new WeakMap();
function prepare(part){
 const loc=new Map(),vertices=[],triangles=[],remap=new Uint32Array(part.length/10);
 for(let i=0,k=0;i<part.length;i+=10,k++){
   const x=part[i],y=part[i+1],z=part[i+2];
   if(y> -1.31)continue;
   const key=x+'/'+y+'/'+z;
   let j=loc.get(key);
   if(j===undefined){j=vertices.length/3+1;loc.set(key,j);vertices.push(x,y,z);}
   remap[k]=j;
 }
 for(let i=0;i<remap.length;i+=3)if(remap[i]||remap[i+1]||remap[i+2])triangles.push(i*10);
 const info={vertices:new Float32Array(vertices),remap,triangles:new Uint32Array(triangles),xyz:new Float32Array(vertices.length+3)};
 cache.set(part,info);return info;
}
export function writeHandSurface(part,map,m,out,n,scale,y0){
 const {vertices,remap,triangles,xyz}=cache.get(part)??prepare(part),t=[0,0,0],start=n,
   [m0,m1,m2,,m4,m5,m6,,m8,m9,m10,,mx,my,mz]=m;
 for(let j=0;j<vertices.length;j+=3){
  map.into(vertices[j],vertices[j+1],vertices[j+2],t);
  xyz[j+3]=(mx+m0*t[0]+m4*t[1]+m8*t[2])*scale;
  xyz[j+4]=(my+m1*t[0]+m5*t[1]+m9*t[2])*scale+y0;
  xyz[j+5]=(mz+m2*t[0]+m6*t[1]+m10*t[2])*scale;
 }
 for(let i=0,k=0;i<part.length;i+=10,k++){
  const j=remap[k]*3,x=part[i],y=part[i+1],z=part[i+2],a=part[i+3],b=part[i+4],c=part[i+5];
  out[n++]=j?xyz[j]:(mx+m0*x+m4*y+m8*z)*scale;
  out[n++]=j?xyz[j+1]:(my+m1*x+m5*y+m9*z)*scale+y0;
  out[n++]=j?xyz[j+2]:(mz+m2*x+m6*y+m10*z)*scale;
  out[n++]=m0*a+m4*b+m8*c;out[n++]=m1*a+m5*b+m9*c;out[n++]=m2*a+m6*b+m10*c;
  out[n++]=part[i+6];out[n++]=part[i+7];out[n++]=part[i+8];out[n++]=Math.max(0,Math.min(.92,part[i+9]||0));
 }
 for(const i of triangles){
  const k=start+i,ax=out[k+10]-out[k],ay=out[k+11]-out[k+1],az=out[k+12]-out[k+2],
                bx=out[k+20]-out[k],by=out[k+21]-out[k+1],bz=out[k+22]-out[k+2],
                x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,L=Math.hypot(x,y,z);
  if(L<1e-10)continue;
  for(let j=k+3;j<k+30;j+=10){out[j]=x/L;out[j+1]=y/L;out[j+2]=z/L;}
 }
 return n;
}
