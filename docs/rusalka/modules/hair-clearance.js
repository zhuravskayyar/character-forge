// The wet plait follows the shoulder. Skinning remains rigid per voxel group.
// Build a few conservative bounding spheres around the actual solid voxels once,
// not around the wrist origin: each of the ten finger shapes is independently posed.
const chain=['hair0','hair1','hair2','hair3'], margin=.018;
function spheres(boxes,n){
 let parts=[boxes];while(parts.length<n){
  let pick=-1,span=-1,axis=-1;
  for(let i=0;i<parts.length;i++){
   const p=parts[i];if(p.length<2)continue;
   for(let j=0;j<3;j++){let lo=Infinity,hi=-Infinity;for(const b of p){lo=Math.min(lo,b[j]);hi=Math.max(hi,b[j])}
    if(hi-lo>span){span=hi-lo;pick=i;axis=j}}
  }
  if(pick<0||span<.015)break;
  const a=parts[pick].slice().sort((x,y)=>x[axis]-y[axis]),mid=a.length>>1;
  parts.splice(pick,1,a.slice(0,mid),a.slice(mid));
 }
 return parts.map(part=>{
  let low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(const b of part)for(let i=0;i<3;i++){low[i]=Math.min(low[i],b[i]-b[3+i]/2);high[i]=Math.max(high[i],b[i]+b[3+i]/2)}
  const center=low.map((e,i)=>(e+high[i])/2);let r=0;
  for(const b of part){const dx=Math.abs(b[0]-center[0])+b[3]/2,dy=Math.abs(b[1]-center[1])+b[4]/2,dz=Math.abs(b[2]-center[2])+b[5]/2;r=Math.max(r,Math.hypot(dx,dy,dz))}
  return {center,r}
 })
}
export function createHairClearance(T,rig){
 const {root,joints,data}=rig,vec=()=>new T.Vector3(),v0=vec(),shaft=vec(),normal=vec(),axis=vec(),q=new T.Quaternion(),qinverse=new T.Quaternion(),nodes=chain.map(n=>joints[n]);
 const pHands=[],pPlait=[];
 for(const g of data.groups){
  if(g.material!=='solid'||(g.form??1)>1)continue;
  const ci=chain.indexOf(g.joint),hand=/^(hand|digit)[LR]/.test(g.joint);if(ci===-1&&!hand)continue;
  const list=ci>=0?pPlait:pHands, cuts=ci===0?8:ci>=0?5:g.joint.startsWith('hand')?3:4;
  for(const {center,r} of spheres(g.boxes,cuts))list.push({bone:joints[g.joint],center:vec().fromArray(center),world:vec(),r,ci});
 }
 function transform(list){for(const p of list){p.world.copy(p.center).applyMatrix4(p.bone.matrixWorld)}}
 const rest=nodes[0].quaternion.clone(),starting=nodes.map(()=>new T.Quaternion());
 function update(){
  // Always start at the authored pose; no accumulating impulses or frame-rate dependence.
  nodes[0].quaternion.copy(rest);
  root.updateWorldMatrix(true,true);
  for(let i=0;i<nodes.length;i++)starting[i].copy(nodes[i].quaternion);
  transform(pHands);const scale=root.matrixWorld.getMaxScaleOnAxis();let count=0;
  for(let it=0;it<6;it++){
   transform(pPlait);let worst=0,ap,bp;
   for(const a of pPlait)for(const b of pHands){
    const threshold=(a.r+b.r+margin)*scale;
    // prunes most pairs before computing a Euclidean distance
    const dx=a.world.x-b.world.x;if(Math.abs(dx)>=threshold)continue;
    const dy=a.world.y-b.world.y;if(Math.abs(dy)>=threshold)continue;
    const dz=a.world.z-b.world.z;if(Math.abs(dz)>=threshold)continue;
    const penetration=threshold-Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(penetration>worst){worst=penetration;ap=a;bp=b}
   }
   if(!ap||worst<.0004*scale)break;
   normal.subVectors(ap.world,bp.world);if(normal.lengthSq()<1e-12)normal.set(0,0,-1);else normal.normalize();
   // Rotate a nearby link, preserving lengths and the pinned temple connection.
   // If the affected voxels are at the base of a link, its parent supplies leverage.
   let moved=false;for(let i=ap.ci;i>=0;i--){
    const j=nodes[i];v0.setFromMatrixPosition(j.matrixWorld);shaft.subVectors(ap.world,v0);
    axis.crossVectors(shaft,normal);const leverage=axis.length();if(leverage<.045*scale)continue;
    axis.multiplyScalar(1/leverage);j.getWorldQuaternion(qinverse).invert();axis.applyQuaternion(qinverse);
    const spare=(i===0?.12:.49)-j.quaternion.angleTo(starting[i]);if(spare<.002)continue;
    q.setFromAxisAngle(axis,Math.min(spare,.13,.95*worst/leverage));j.quaternion.multiply(q).normalize();
    j.updateWorldMatrix(false,true);moved=true;count++;break;
   }
   if(!moved)break;
  }
  return count;
 }
 return {update}
}
