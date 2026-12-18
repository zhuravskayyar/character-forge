/* Native triangle-to-voxel death bridge. Only the source collector is new:
 * cube trajectories, budgets, rotation, gravity, bounce and lifetime all use
 * the shared Forge voxel_fracture_v1 functions. No stand/attack effects. */
const C=t=>Math.max(0,Math.min(1,t)),mod=x=>x-Math.floor(x),rnd=n=>mod(Math.sin(n*127.1+311.7)*43758.5453),
 ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],CELL=.067,EMPTY=new Float32Array(0),
 WORLD=[0,0,1,0,0,1,0,0,-1,0,0,0,0,0,0,1];
const axes=[
 [[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],
 [[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],
 [[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]],
 [[0,-1,0],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]],
 [[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],
 [[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]
],tris=[0,1,2,0,2,3],hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
function spin(v,q){
 const [x,y,z,w]=q,[a,b,c]=v,dx=2*(y*c-z*b),dy=2*(z*a-x*c),dz=2*(x*b-y*a);
 return [a+w*dx+y*dz-z*dy,b+w*dy+z*dx-x*dz,c+w*dz+x*dy-y*dx];
}
function transformPose(source,action){
 if(!action)return source.slice();
 const out=source.slice(),[r,dy,dx]=action,c=Math.cos(r),sn=Math.sin(r);
 for(let i=0;i<out.length;i+=10){
  const x=out[i],y=out[i+1],nx=out[i+3],ny=out[i+4];
  out[i]=dx+c*x-sn*y;out[i+1]=dy+sn*x+c*y;out[i+3]=c*nx-sn*ny;out[i+4]=sn*nx+c*ny;
 }return out;
}
function partAt(p,c){
 const m=ID.slice();m[12]=p[0];m[13]=p[1];m[14]=p[2];
 return {n:'Robin R12 surface cell',ji:0,mat:m,s:[CELL,CELL,CELL],st:[1,3],col:c,em:0};
}
function scan(source,start,end){
 const byCell=new Map(),num=source.length/30,birth=new Float32Array(num);
 let bottom=Infinity,top=-Infinity;
 for(let i=0;i<source.length;i+=10){const y=source[i+1];bottom=Math.min(bottom,y);top=Math.max(top,y);}
 const height=Math.max(.35,top-bottom);
 for(let i=0;i<source.length;i+=30){
  const ax=source[i],ay=source[i+1],az=source[i+2],x1=source[i+10]-ax,y1=source[i+11]-ay,z1=source[i+12]-az,x2=source[i+20]-ax,y2=source[i+21]-ay,z2=source[i+22]-az;
  const x=ax+(x1+x2)/3,y=ay+(y1+y2)/3,z=az+(z1+z2)/3,ap=Math.abs(x1*y2-y1*x2)+Math.abs(y1*z2-z1*y2)+Math.abs(z1*x2-x1*z2);
  const kx=Math.floor(x/CELL),ky=Math.floor(y/CELL),kz=Math.floor(z/CELL),seed=kx*173+ky*61+kz*23;
  birth[i/30]=start+(end-start)*(.77*(1-C((y-bottom)/height))+.19*rnd(seed));
  const n=ap>CELL*CELL?2:1,co=[source[i+6],source[i+7],source[i+8]];
  for(let u=0;u<n;u++)for(let v=0;v<n-u;v++){
   const j=(u+1/3)/n,k=(v+1/3)/n;
   const p=[ax+j*x1+k*x2-source[i+3]*CELL*.27,ay+j*y1+k*y2-source[i+4]*CELL*.27,az+j*z1+k*z2-source[i+5]*CELL*.27];
   // A real surface point offset inward along the authored flat normal,
   // then snapped to its voxel. No cuboid approximations or random bounds.
   const cell=p.map(x=>Math.floor(x/CELL)),key=cell.join('/');
   if(!byCell.has(key)||byCell.get(key).area<ap)byCell.set(key,{cell,col:co,area:ap});
  }
 }
 const parts=Array.from(byCell.values(),o=>partAt(o.cell.map(x=>(x+.5)*CELL),o.col));
 return {parts,birth,viewer:{parts,W:[ID],jidx:{Root:0}},worldMatrix:WORLD};
}
export function createRobinDeath(shared,sourceAt,actionAt){
 const ranks=new Map();let output=new Float32Array(0);
 function baseline(rank,duration){
  const start=shared.spec.start,end=shared.spec.releaseEnd,t=start*duration,key=rank+'/'+duration;
  if(!ranks.has(key)){
   const src=transformPose(sourceAt(rank,t),actionAt(t,duration));
   const group=scan(src,start,end);ranks.set(key,{...group,src,variants:new Map()});
  }return ranks.get(key);
 }
 function proxies(rank,duration){return baseline(rank,duration);}
 function sample(rank,t,duration,mobile=false){
  const u=C(t/duration),{start,releaseEnd,cleanup,desktopBudget,mobileBudget}=shared.spec,budget=mobile?mobileBudget:desktopBudget;
  if(u>=cleanup)return {data:EMPTY,cubes:0,bodyTriangles:0,budget,finished:true};
  if(u<start){const data=transformPose(sourceAt(rank,t),actionAt(t,duration));return {data,cubes:0,bodyTriangles:data.length/30,budget,finished:false};}
  const cache=baseline(rank,duration);
  if(!cache.variants.has(budget))cache.variants.set(budget,shared.collect(cache.viewer,rank,budget));
  const state=shared.sample(cache.variants.get(budget),u,duration),cubes=state.fragments;
  const cap=cache.src.length+cubes.length*360;
  if(output.length<cap)output=new Float32Array(cap);
  let at=0,bodyTriangles=0;
  if(u<releaseEnd)for(let i=0;i<cache.birth.length;i++)if(u<cache.birth[i]){
   output.set(cache.src.subarray(i*30,i*30+30),at);at+=30;bodyTriangles++;
  }
  for(const f of cubes){
   const col=hex(f.col),q=f.rot,half=f.s*.5,p=f.p;
   for(const [normal,verts] of axes){
    const n=spin(normal,q),vs=verts.map(v=>spin(v,q));
    for(const i of tris){const v=vs[i];
     output[at++]=p[0]+v[0]*half;output[at++]=p[1]+v[1]*half;output[at++]=p[2]+v[2]*half;
     output[at++]=n[0];output[at++]=n[1];output[at++]=n[2];output[at++]=col[0];output[at++]=col[1];output[at++]=col[2];output[at++]=0;
    }
   }
  }
  return {data:output.subarray(0,at),cubes:cubes.length,bodyTriangles,budget,finished:false};
 }
 return {sample,proxies};
}

