/* Okh 42: pose-neutral skeleton for the approved voxel surface. Weights on shared
   surface coordinates are deterministic and the original sculpt is not rebuilt. */
const U=.0365, P=(x,y,z)=>[x*U,(y+.5)*U,z*U], at=(x,y,z)=>[x*U,y*U,z*U];
export const OKH_PIVOTS=Object.freeze({
 root:[0,0,0],pelvis:P(0,34,-1),spine:P(0,46,-1.5),head:P(0,63,0),
 shoulderR:P(-15.5,57,-1),elbowR:P(-22.8,47,2),wristR:P(-26.1,45.4,9.1),
 shoulderL:P(15.5,57,-1.7),elbowL:P(22.8,46,0),wristL:P(25.4,36.4,6.1),
 hipR:P(-8.9,29,-1),kneeR:P(-10,19,1),ankleR:P(-10.4,8,1.9),
 hipL:P(8.9,29,-1),kneeL:P(10,19,-2.3),ankleL:P(10.4,8,-1.3)
});
export const OKH_ANCHORS=Object.freeze({
 soleR:{joint:'ankleR',p:at(-10.4,0,3.8)},soleL:{joint:'ankleL',p:at(10.4,0,.7)},
 staffBottom:{joint:'wristR',p:at(-28.9,0,10)},staffGrip:{joint:'wristR',p:P(-28.7,47,11.3)},
 staffAmber:{joint:'wristR',p:P(-27.9,83.5,10.4)},mushroom:{joint:'spine',p:P(15.7,65,-2.3)},
 eyes:{joint:'head',p:P(0,75,13.3)},nose:{joint:'head',p:P(.6,70,17)}
});
const links={root:null,pelvis:'root',spine:'pelvis',head:'spine',
 shoulderR:'spine',elbowR:'shoulderR',wristR:'elbowR',
 shoulderL:'spine',elbowL:'shoulderL',wristL:'elbowL',
 hipR:'pelvis',kneeR:'hipR',ankleR:'kneeR',
 hipL:'pelvis',kneeL:'hipL',ankleL:'kneeL'};
const order=Object.keys(links), clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const alloc=(o,k,w)=>{if(w>1.e-7)o[k]=(o[k]||0)+w};
const sq=(a,b,c)=>a*a+b*b+c*c;
function projection(ax,ay,az,bx,by,bz,x,y,z){return ((x-ax)*(bx-ax)+(y-ay)*(by-ay)+(z-az)*(bz-az))/sq(bx-ax,by-ay,bz-az);}
function armWeights(x,y,z,s,from={},strength=1,forceWrist=false){
 const a=s==='R'?[-15.5,57,-1]:[15.5,57,-1.7], b=s==='R'?[-22.8,47,2]:[22.8,46,0], c=s==='R'?[-26.1,45.4,9.1]:[25.4,36.4,6.1];
 const t1=projection(...a,...b,x,y,z),t2=projection(...b,...c,x,y,z);
 const elbow=smooth(.63,1.36,t1),wr0=smooth(.48,1.19,t2),wr=forceWrist?1:wr0*elbow;
 alloc(from,'shoulder'+s,strength*(1-elbow)*(1-wr));alloc(from,'elbow'+s,strength*elbow*(1-wr));alloc(from,'wrist'+s,strength*wr);
 return from;
}
function weights(name,x,y,z){
 const a=Math.abs(x), s=x<0?'R':'L', w={};
 if(name==='staff'||name==='emit'&&x<-17)return {wristR:1};
 if(name==='hands'){
   // The closed grip is the same rigid bind region as the held staff. The
   // opposite hand is also rigid after the wrist; no disappearing fingertips.
   if(s==='R')return {wristR:1};
   return armWeights(x,y,z,s,w,1,y<36.25);
 }
 if(name==='moss'&&x<-25&&y>65 || name==='moss'&&x<-26&&y<29)return {wristR:1};
 if(name==='emit'||name==='hair')return {head:1};
 if(name==='skin'||name==='moss'&&z>=3.3&&a<12.5&&y>=48&&y<=71){
   const t=smooth(58,66,y);
   if(name==='moss'){
     // Aim beard with the chin but leave the hanging tips following the lapels.
     const b=.30+.70*smooth(50,67,y);return {head:b,spine:1-b};
   }
   return {head:t,spine:1-t};
 }
 if(name==='moss'&&y>=76)return {head:1};
 if(name==='mushroom')return {spine:1};
 if(name==='body'||name==='boots'){
    let shin=smooth(24.6,15.2,y), ankle=smooth(13,5.1,y), leg=smooth(32.9,26.4,y);
    // The upper welt follows the ankle at the bottom, but its edge blends in
    // with cloth just like adjacent trouser vertices.
    alloc(w,'pelvis',1-leg);alloc(w,'hip'+s,leg*(1-shin));alloc(w,'knee'+s,leg*shin*(1-ankle));alloc(w,'ankle'+s,leg*shin*ankle);return w;
 }
 let upper=smooth(37.8,49.5,y), arm=smooth(13.45,22.4,a)*smooth(64.2,58.4,y)*smooth(30.8,35.6,y);
 if(name==='moss')arm*=.38;
 let skirt=smooth(32,25,y)*smooth(2.2,16.3,a)*.57;
 alloc(w,'pelvis',(1-arm)*(1-skirt)*(1-upper));alloc(w,'spine',(1-arm)*(1-skirt)*upper);alloc(w,'hip'+s,(1-arm)*skirt);
 armWeights(x,y,z,s,w,arm);return w;
}
/*
 * The original neutral model greedily packs coplanar voxels. Re-tessellate those
 * rectangular faces to unit voxel edges in the animated surface. Subdivision
 * changes no geometry or pigments at rest. It makes both sides of every
 * T-junction interpolate the same skinned anchors instead of opening a crack.
 */
function skinSurface(T,original){
 const p=original.getAttribute('position'), n=original.getAttribute('normal'), c=original.getAttribute('color'), index=original.index?.array;
 if(!index||index.length%6||!n||!c)return original.clone();
 const pv=[],nv=[],cv=[],ix=[],shared=new Map(),edges=[];
 function vertex(pos,nrm,rgb,attr){
   const key=pos.map(v=>Math.round(v/U*2)).join(',')+attr;let v=shared.get(key);
   if(v!==undefined)return v;v=pv.length/3;shared.set(key,v);pv.push(...pos);nv.push(...nrm);cv.push(...rgb);return v;
 }
 for(let at=0;at<index.length;at+=6){
   const a=index[at],b=index[at+1],d=index[at+5],o=[p.getX(a),p.getY(a),p.getZ(a)];
   if(index[at+3]!==a||index[at+4]!==index[at+2])return original.clone();
   const nrm=[n.getX(a),n.getY(a),n.getZ(a)],rgb=[c.getX(a),c.getY(a),c.getZ(a)],attr='|'+nrm.join(',')+':'+rgb.join(',');
   const A=[p.getX(b)-o[0],p.getY(b)-o[1],p.getZ(b)-o[2]],B=[p.getX(d)-o[0],p.getY(d)-o[1],p.getZ(d)-o[2]];
   const m=Math.max(1,Math.round(Math.hypot(...A)/U)),l=Math.max(1,Math.round(Math.hypot(...B)/U));
   for(let j=0;j<=l;j++)for(let i=0;i<=m;i++){
      const fu=i/m,fv=j/l,pt=[o[0]+A[0]*fu+B[0]*fv,o[1]+A[1]*fu+B[1]*fv,o[2]+A[2]*fu+B[2]*fv];
      edges[i+j*(m+1)]=vertex(pt,nrm,rgb,attr);
      if(i&&j){const q=i+j*(m+1),t=q-m-1;ix.push(edges[t-1],edges[t],edges[q],edges[t-1],edges[q],edges[q-1]);}
   }
 }
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pv,3));out.setAttribute('normal',new T.Float32BufferAttribute(nv,3));out.setAttribute('color',new T.Float32BufferAttribute(cv,3));out.setIndex(ix);out.computeBoundingBox();out.computeBoundingSphere();return out;
}
export function createOkhRig(T, object){
 if(!object?.isObject3D)throw Error('Для скелета потрібна група Оха');
 const originals=[];object.traverse(o=>{if(o.isMesh&&o.geometry?.getAttribute('position'))originals.push(o)});
 if(!originals.length)throw Error('У моделі немає поверхні');
 const bones={}, ids={}, outputs=[], mat=new T.Matrix4(), invRoot=new T.Matrix4(), check=new T.Matrix4(), point=new T.Vector3(), rootP=new T.Vector3(), restQuats={};
 const boneOrder=[];
 for(const id of order){const b=new T.Bone(),parent=links[id];b.name='OkhBone_'+id;const p=OKH_PIVOTS[id],base=parent?OKH_PIVOTS[parent]:[0,0,0];b.position.set(p[0]-base[0],p[1]-base[1],p[2]-base[2]);b.rotation.order='XYZ';ids[id]=boneOrder.length;bones[id]=b;boneOrder.push(b);restQuats[id]=b.quaternion.clone();if(parent)bones[parent].add(b);else object.add(b);}
 object.updateWorldMatrix(true,true);
 invRoot.copy(object.matrixWorld).invert();
 const skeleton=new T.Skeleton(boneOrder), domain=new Map(), prepared=[];
 const corner=(x,y,z)=>Math.round(x/U*2)+','+Math.round(y/U*2)+','+Math.round(z/U*2);
 for(const old of originals){
   const g=skinSurface(T,old.geometry),p=g.getAttribute('position'),n=g.getAttribute('normal'),name=old.name.replace(/^Okh_?/i,'').toLowerCase().split('_')[0],keys=new Array(p.count);
   check.multiplyMatrices(invRoot,old.matrixWorld);
   for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(check);const key=corner(point.x,point.y,point.z);keys[i]=key;
      let c=domain.get(key);if(!c){c={x:point.x/U,y:point.y/U-.5,z:point.z/U,parts:new Set()};domain.set(key,c);}c.parts.add(name);
   }
   prepared.push({old,g,p,n,keys});
 }
 for(const v of domain.values()){
    const x=v.x,y=v.y,z=v.z,ps=v.parts;
    let combined={};
    if(ps.has('staff')||ps.has('hands')&&x<0||ps.has('emit')&&x<-17){combined={wristR:1};}
    else if(ps.has('mushroom'))combined={spine:1};
    else if(ps.has('hands')&&ps.has('garb')){
      combined=armWeights(x,y,z,'L',{},1,y<36.25);
    }else{
      for(const name of ps)for(const [id,w] of Object.entries(weights(name,x,y,z)))alloc(combined,id,w);
    }
    const pairs=Object.entries(combined).filter(([,v])=>v>1.e-7).sort((a,b)=>b[1]-a[1]).slice(0,4);
    const total=pairs.reduce((s,[,vv])=>s+vv,0)||1;
    v.bind=pairs.map(([k,v])=>[ids[k],v/total]);
 }
 for(const {old,g,p,n,keys} of prepared){
   const i16=new Uint16Array(p.count*4),f32=new Float32Array(p.count*4),mesh=new T.SkinnedMesh(g,old.material);
   mesh.name=old.name;mesh.castShadow=old.castShadow;mesh.receiveShadow=old.receiveShadow;mesh.frustumCulled=false;mesh.visible=old.visible;mesh.userData={...old.userData};mesh.position.copy(old.position);mesh.rotation.copy(old.rotation);mesh.scale.copy(old.scale);
   for(let i=0;i<p.count;i++){
     const bind=domain.get(keys[i]).bind;for(let j=0;j<bind.length;j++){i16[i*4+j]=bind[j][0];f32[i*4+j]=bind[j][1];}
   }
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(i16,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(f32,4));
   const parent=old.parent;parent.add(mesh);parent.remove(old);mesh.updateWorldMatrix(true,false);mesh.bind(skeleton,mesh.matrixWorld);
   outputs.push({mesh,p,n,i16,f32,positions:new Float32Array(p.count*3),normals:n?new Float32Array(n.count*3):null});
 }
 const poseEuler=new T.Euler();
 function setPose(p={}){rootP.set(p.rootX||0,p.rootY||0,p.rootZ||0);bones.root.position.copy(rootP);
   for(const id of order){const r=p[id],b=bones[id];if(r?.isQuaternion)b.quaternion.copy(r);else if(Array.isArray(r)||ArrayBuffer.isView(r)){poseEuler.set(r[0]||0,r[1]||0,r[2]||0,'XYZ');b.quaternion.setFromEuler(poseEuler);}else b.quaternion.copy(restQuats[id]);}
   if(p.feet)solveFeet(p.feet);
   return object;
 }
 const worldPos=new T.Vector3(),dir=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n0=new T.Vector3(),goal=new T.Vector3(),vec=new T.Vector3(),pole=new T.Vector3();
 const upperLocal=new T.Vector3(),lowerLocal=new T.Vector3(),parentQ=new T.Quaternion(),currentQ=new T.Quaternion(),ankQ=new T.Quaternion();
 // Model-local foot IK. Each [x,y,z] is a sole target relative to the stage.
 // [x,y,z,pitch,yaw,roll] adds optional outsole Euler (defaults flat).
 // Opposite knees stay slightly out, bend pole stays +Z. Unreachable goals
 // clamp without reversing or inventing thigh translation.
 function solveFeet(feet){
   object.updateWorldMatrix(true,true);
   invRoot.copy(object.matrixWorld).invert();
   for(const s of ['L','R']){
     const f=feet[s];if(!f)continue;
     const h=bones['hip'+s],k=bones['knee'+s],ank=bones['ankle'+s],an=OKH_ANCHORS['sole'+s].p,off=OKH_PIVOTS['ankle'+s];
     const l1=k.position.length(),l2=ank.position.length();
     poseEuler.set(f[3]||0,f[4]||0,f[5]||0,'XYZ');ankQ.setFromEuler(poseEuler);
     vec.set(an[0]-off[0],an[1]-off[1],an[2]-off[2]).applyQuaternion(ankQ);
     goal.set(f[0],f[1],f[2]).sub(vec).applyMatrix4(object.matrixWorld);
     h.getWorldPosition(a);dir.copy(goal).sub(a);let d=dir.length();if(d<.00001)dir.set(0,-1,0);else dir.multiplyScalar(1/d);d=clamp(d,Math.abs(l1-l2)+.0001,l1+l2-.0001);goal.copy(a).addScaledVector(dir,d);
     pole.set(s==='L'?.13:-.13,.02,1).transformDirection(object.matrixWorld);pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.000001)pole.set(1,0,0);pole.normalize();
     const t=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-t*t));b.copy(a).addScaledVector(dir,t).addScaledVector(pole,height);
     h.parent.getWorldQuaternion(parentQ).invert();n0.copy(b).sub(a).normalize().applyQuaternion(parentQ);upperLocal.copy(k.position).normalize();h.quaternion.setFromUnitVectors(upperLocal,n0);h.updateWorldMatrix(false,true);
     k.getWorldPosition(worldPos);k.parent.getWorldQuaternion(parentQ).invert();n0.copy(goal).sub(worldPos).normalize().applyQuaternion(parentQ);lowerLocal.copy(ank.position).normalize();k.quaternion.setFromUnitVectors(lowerLocal,n0);k.updateWorldMatrix(false,true);
     ank.parent.getWorldQuaternion(parentQ).invert();object.getWorldQuaternion(currentQ);ank.quaternion.copy(parentQ.multiply(currentQ).multiply(ankQ));ank.updateWorldMatrix(false,true);
   }
 }
 const buf=new T.Matrix4(), deformation=new Float32Array(boneOrder.length*16);
 function deformCPU(){
   object.updateWorldMatrix(true,true);skeleton.update();
   for(const out of outputs){
     const {mesh,p,n,i16,f32,positions,normals}=out;mesh.updateMatrixWorld(true);
     for(let j=0;j<boneOrder.length;j++){
       buf.fromArray(skeleton.boneMatrices,j*16);
       mat.multiplyMatrices(mesh.bindMatrixInverse,buf).multiply(mesh.bindMatrix).toArray(deformation,j*16);
     }
     const v=p.array,nn=n?.array,M=deformation;
     for(let i=0,vv=0;vv<p.count;vv++,i+=3){
       const x=v[i],y=v[i+1],z=v[i+2],ox=nn?nn[i]:0,oy=nn?nn[i+1]:0,oz=nn?nn[i+2]:0;
       let X=0,Y=0,Z=0,nx=0,ny=0,nz=0;
       for(let j=vv*4,lim=j+4;j<lim;j++){const f=f32[j];if(f<=0)continue;const k=i16[j]*16,
         m0=M[k],m1=M[k+1],m2=M[k+2],m4=M[k+4],m5=M[k+5],m6=M[k+6],m8=M[k+8],m9=M[k+9],m10=M[k+10];
         X+=f*(m0*x+m4*y+m8*z+M[k+12]);Y+=f*(m1*x+m5*y+m9*z+M[k+13]);Z+=f*(m2*x+m6*y+m10*z+M[k+14]);
         if(nn){nx+=f*(m0*ox+m4*oy+m8*oz);ny+=f*(m1*ox+m5*oy+m9*oz);nz+=f*(m2*ox+m6*oy+m10*oz);}
       }positions[i]=X;positions[i+1]=Y;positions[i+2]=Z;if(nn){let f=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);normals[i]=nx*f;normals[i+1]=ny*f;normals[i+2]=nz*f;}
     }
   }
   return outputs;
 }
 function getAnchor(which,dst=new T.Vector3()){const cfg=OKH_ANCHORS[which];if(!cfg)throw Error('Невідома прив’язка '+which);const b=bones[cfg.joint],p=OKH_PIVOTS[cfg.joint];
    b.updateWorldMatrix(true,false);object.updateWorldMatrix(true,false);invRoot.copy(object.matrixWorld).invert();
    return dst.set(cfg.p[0]-p[0],cfg.p[1]-p[1],cfg.p[2]-p[2]).applyMatrix4(b.matrixWorld).applyMatrix4(invRoot);}
 return {object,bones,skeleton,setPose,reset:()=>setPose(),getAnchor,deformCPU,dispose(){skeleton.dispose();for(const {mesh} of outputs)mesh.geometry.dispose();}};
}
