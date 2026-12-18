/* True three-dimensional occupied cells with cubic edge topology.
 * Greedy merge only co-planar exposed squares sharing the same material: a mesh
 * compression step, not a chamfer, loft, interpolation, or mesh voxelizer.
 * No x/y/z is inferred from screen space. Color and emission are per face.
 */
const axes=[[1,2],[2,0],[0,1]];
const meta=new WeakMap;
const epsilon=1e-8;
export function partInfo(part){return meta.get(part)??null}
export function voxelPart({cell=.036,bounds,fill,materials={},maxMerge=10,deformYBelow=null}) {
 if(!Number.isFinite(cell)||cell<=0||!Array.isArray(bounds)||bounds.length!==2||
    bounds.some(p=>p.length!==3||p.some(x=>!Number.isFinite(x)))||typeof fill!=='function')
     throw Error('voxelPart: expected positive cell size, 3D bounds and a fill(x,y,z) sampler');
 const lo=bounds[0].map(x=>Math.floor(x/cell+epsilon)),hi=bounds[1].map(x=>Math.ceil(x/cell-epsilon)),D=lo.map((x,i)=>hi[i]-x),[nx,ny,nz]=D;
 if(D.some(n=>n<1||n>250)||nx*ny*nz>8000000)throw Error('voxelPart: invalid grid dimensions '+D);
 const voxels=new Uint16Array(nx*ny*nz);
 const colors=[[0,0,0,0]],ids=new Map;
 function colorId(key){
  if(key==null||key===false||key===0)return 0;
  let id=ids.get(key);if(id!==undefined)return id;
  let col=materials[key]??key;
  if(typeof col==='string'){
   let v=col.startsWith('#')?col.slice(1):col;
   if(v.length===3&&/^[0-9a-f]{3}$/i.test(v))v=[...v].map(x=>x+x).join('');
   if(!/^[0-9a-f]{6}$/i.test(v))throw Error('voxelPart: unknown palette material '+key);
   col=[0,2,4].map(k=>parseInt(v.slice(k,k+2),16)/255);
  }else if(Array.isArray(col)||ArrayBuffer.isView(col)){
   col=[...col];if(col.length<3||col.length>4||!col.every(Number.isFinite))throw Error('voxelPart: invalid vector palette '+key);
   if(Math.max(...col.slice(0,3))>1)for(let k=0;k<3;k++)col[k]/=255;
  }else throw Error('voxelPart: invalid palette material '+key);
  id=colors.length;if(id>=65536)throw Error('voxelPart: too many materials');
  colors.push([col[0],col[1],col[2],col[3]??0]);ids.set(key,id);return id;
 }
 let occupied=0,rawFaces=0,quads=0;
 const index=(x,y,z)=>x+nx*(y+ny*z);
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const i=x+lo[0],j=y+lo[1],k=z+lo[2];
  const id=colorId(fill((i+.5)*cell,(j+.5)*cell,(k+.5)*cell,i,j,k));
  if(id){voxels[index(x,y,z)]=id;occupied++}
 }
 let out=new Float32Array(4096),n=0;
 const dim=Math.max(1,Math.floor(maxMerge));
 const offset=[1,nx,nx*ny];
 const write=(a,N,col)=>{out[n++]=a[0];out[n++]=a[1];out[n++]=a[2];out[n++]=N[0];out[n++]=N[1];out[n++]=N[2];out[n++]=col[0];out[n++]=col[1];out[n++]=col[2];out[n++]=col[3]};
 for(let axis=0;axis<3;axis++){
  const [u,v]=axes[axis],U=D[u],V=D[v],L=D[axis],O=offset[axis],OU=offset[u],OV=offset[v],mask=new Uint16Array(U*V);
  for(const sign of [-1,1]){
   const N=[0,0,0];N[axis]=sign;
   for(let layer=0;layer<L;layer++){
    const atEdge=(sign<0?layer===0:layer===L-1);
    for(let b=0;b<V;b++)for(let a=0;a<U;a++){
     const i=layer*O+a*OU+b*OV,x=voxels[i],mark=x&&(atEdge||!voxels[i+sign*O])?x:0;
     mask[b*U+a]=mark;if(mark)rawFaces++;
    }
    for(let b=0;b<V;b++)for(let a=0;a<U;a++){
     const id=mask[b*U+a];if(!id)continue;
     // Keep every edge in a nonrigid region shared at the voxel-grid
     // resolution. A long rigid face may not absorb a deforming cell.
     const limit=deformYBelow!==null ? (A,B)=>(lo[1]+(axis===1?layer:u===1?A:B))*cell<=deformYBelow : null;
     const cap=limit?.(a,b)?1:dim;
     let w=1,h=1;while(w<cap&&a+w<U&&mask[b*U+a+w]===id&&!limit?.(a+w,b))w++;
     outer:while(h<cap&&b+h<V){for(let j=0;j<w;j++)if(mask[(b+h)*U+a+j]!==id||limit?.(a+j,b+h))break outer;h++}
     for(let j=0;j<h;j++)mask.fill(0,(b+j)*U+a,(b+j)*U+a+w);
     const s=(lo[axis]+layer+(sign>0?1:0))*cell,aa=(lo[u]+a)*cell,bb=(lo[v]+b)*cell;
     const P=(i,j)=>{const p=[0,0,0];p[axis]=s;p[u]=aa+i*w*cell;p[v]=bb+j*h*cell;return p};
     const p=P(0,0),q=P(1,0),r=P(1,1),t=P(0,1),col=colors[id];
     if(n+60>out.length){const grown=new Float32Array(out.length*2);grown.set(out);out=grown}
     if(sign>0){write(p,N,col);write(q,N,col);write(r,N,col);write(p,N,col);write(r,N,col);write(t,N,col)}
     else{write(p,N,col);write(r,N,col);write(q,N,col);write(p,N,col);write(t,N,col);write(r,N,col)}
     quads++;
    }
   }
  }
 }
 const result=out.slice(0,n);
 meta.set(result,Object.freeze({cell,occupied,rawFaces,quads,dimensions:Object.freeze(D),materials:colors.length-1}));
 return result;
}
