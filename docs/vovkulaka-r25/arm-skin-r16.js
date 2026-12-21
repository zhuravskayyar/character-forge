/* One real voxel shell running from sternum through both elbow bends.
 * Gradient of rigid orientations at shoulder and elbow retains cross-section
 * thickness, unlike linear blending of complete bone matrices. The separated
 * wrist/hand portion starts beneath the proximal edge of the old aligned cloth binding and remains
 * exactly the authored high-resolution R13 articulated hand. */
import {voxelPart} from './voxel.js?forgeRev=bc8eeb99b065d868dbed&v=r9-claws';
const CEL=.076,B=28,K=56,STRIDE=12,LOW_CUT=-.559,UPPER_CUT=-.808;
export const ARM_BIND_R16=Object.freeze({
 R:Object.freeze({shoulder:Object.freeze([-1.77,1.98,0]),elbow:Object.freeze([-1.77,1.14,0])}),
 L:Object.freeze({shoulder:Object.freeze([1.77,1.98,0]),elbow:Object.freeze([1.77,1.14,0])})
});
const armJoint=n=>n==='RUpperArm'||n==='LUpperArm'||n==='RLowerArm'||n==='LLowerArm',isUpper=n=>armJoint(n)&&n.endsWith('UpperArm');
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h)),SM=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const lobe=(v,h)=>Math.max(0,1-(v/h)**2)**2;
const mix=(a,b,t)=>a+(b-a)*t,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
function shoulderShare(x,y,z){
 const a=Math.abs(x),neck=SM(1.05,1.68,a),drop=1-SM(1.46,2.38,y),delt=SM(1.52,2.05,a),
  anterior=1-SM(.42,.79,Math.abs(z)),bound=neck*(drop+.92*delt*(1-drop))*(1-(1-drop)*.097*(1-anterior));
 return Math.max(clamp(bound),SM(1.14,1.44,a)*(1-SM(1.28,1.55,y)));
}
function armAddress(x,y,z){
 const s=shoulderShare(x,y,z),yl=y-1.14,ax=Math.abs(x);
 const ep=(1-SM(-.482,.286,yl+.071*clamp(z/.42,-1,1)))*SM(1.17,1.43,ax);
 if(yl<=LOW_CUT&&ax>=1.358)return Math.sign(x)*K;
 return Math.sign(x)*B*clamp(s+s**6*ep,0,2);
}
function sharedPart(all){
 const M=Object.fromEntries(all.map(d=>[d.joint,d])),T=M.UpperTorso;
 const materials=Object.assign({},T.materials,M.RUpperArm.materials,M.LUpperArm.materials,M.RLowerArm.materials,M.LLowerArm.materials);
 const part=voxelPart({cell:CEL,bounds:[[-2.65,-.38,-1.69],[2.65,2.80,1.17]],materials,maxMerge:1,fill(x,y,z){
  const ax=Math.abs(x),t=T.fill(x,y,z);
  if(ax<1.10||y>2.50)return t;
  const side=x<0?'R':'L',{shoulder:b,elbow:c}=ARM_BIND_R16[side],xa=x-b[0],yA=y-b[1],yF=y-c[1];
  const up=M[side+'UpperArm'].fill(xa,yA,z), pinch=1+.31*(1-SM(UPPER_CUT,LOW_CUT,yF));
  const low=yF>UPPER_CUT&&yF<.405?M[side+'LowerArm'].fill(xa*pinch,yF,.044+(z-.044)*pinch):null;
  if(t&&(ax<1.52||y>2.22))return t;
  if(up&&low)return yF>-.049?up:low;
  if(t||up||low)return t||up||low;
  // Narrow travelling pec-to-delt/lat overlap. The hollow at the base is
  // deliberate armpit geometry, not an inserted ball or a cap.
  if(ax<1.14||ax>2.02||y<1.408||y>2.324)return null;
  const yc=1.996-.251*(ax-1.55)+.019*Math.cos(z*5.2);
  if(((ax-1.569)/.432)**2+((y-yc)/.310)**2+((z+.014)/.455)**2<1)
     return z>.304?'skinMid':z<-.318?'skinLow':'skin';
  return null;
 }});
 const weights=new Float32Array(part.length/10),tension=new Float32Array(weights.length*4);
 for(let i=0;i<weights.length;i++){
  const j=i*10,x=part[j],y=part[j+1],z=part[j+2],sign=x<0?-1:1,ax=Math.abs(x),rx=x-1.77*sign,rz=z-.028,
   d=Math.hypot(rx,rz)||1,k=i*4;
  weights[i]=armAddress(x,y,z);
  const a=SM(1.16,1.47,ax);
  tension[k]=rx/d;tension[k+1]=rz/d;
  tension[k+2]=a*lobe(y-1.509,.391)*SM(.14,.28,d);
  tension[k+3]=a*lobe(y-.739,.316)*SM(.13,.25,d);
 }
 return {joint:'UpperTorso',label:'unified torso, deltoids, elbows and proximal forearms',part,weights,tension,armSkinR16:true};
}
export function connectedArmModelParts(rank,defs){
 const all=typeof defs==='function'?defs(rank):defs;
 if(!Array.isArray(all)||!['UpperTorso','RUpperArm','LUpperArm','RLowerArm','LLowerArm'].every(j=>all.some(a=>a.joint===j)))
    throw TypeError('Expected full arm/torso voxel definitions');
 return [sharedPart(all),...all.filter(a=>a.joint!=='UpperTorso'&&!isUpper(a.joint)).map(d=>{
  const {joint,label,...spec}=d;
  if(joint==='RLowerArm'||joint==='LLowerArm') {
    const b=[d.bounds[0],[d.bounds[1][0],LOW_CUT+.008,d.bounds[1][2]]];
    return {joint,label:'original distal cuff, moving thumb and four claw chains',part:voxelPart({...spec,bounds:b,fill:(x,y,z)=>y<LOW_CUT?d.fill(x,y,z):null})};
  }
  return {joint,label,part:voxelPart(spec)};
 })];
}
function quat(a){
 const m00=a[0],m01=a[4],m02=a[8],m10=a[1],m11=a[5],m12=a[9],m20=a[2],m21=a[6],m22=a[10],s=m00+m11+m22;
 if(s>0){const t=2*Math.sqrt(1+s);return [(m21-m12)/t,(m02-m20)/t,(m10-m01)/t,t*.25];}
 if(m00>m11&&m00>m22){const t=2*Math.sqrt(1+m00-m11-m22);return [t*.25,(m01+m10)/t,(m02+m20)/t,(m21-m12)/t];}
 if(m11>m22){const t=2*Math.sqrt(1+m11-m00-m22);return [(m01+m10)/t,t*.25,(m12+m21)/t,(m02-m20)/t];}
 const t=2*Math.sqrt(1+m22-m00-m11);return [(m02+m20)/t,(m12+m21)/t,t*.25,(m10-m01)/t];
}
function affine(q,wx,wy,wz,b){
 const [x,y,z,w]=q,xx=x*x,xy=x*y,xz=x*z,xw=x*w,yy=y*y,yz=y*z,yw=y*w,zz=z*z,zw=z*w;
 const r=[1-2*(yy+zz),2*(xy+zw),2*(xz-yw),2*(xy-zw),1-2*(xx+zz),2*(yz+xw),2*(xz+yw),2*(yz-xw),1-2*(xx+yy)];
 return [...r,wx-r[0]*b[0]-r[3]*b[1]-r[6]*b[2],wy-r[1]*b[0]-r[4]*b[1]-r[7]*b[2],wz-r[2]*b[0]-r[5]*b[1]-r[8]*b[2]];
}
const transform=(M,p)=>[0,1,2].map(j=>M[j]*p[0]+M[j+4]*p[1]+M[j+8]*p[2]+M[j+12]);
export function makeArmSkinBandsR16(pose){
 const m=pose.W??pose,C=m.UpperTorso;
 const out=new Float64Array((K*2+1)*STRIDE), c=quat(C),tension=[];
 for(const side of ['R','L']){
  const U=m[side+'UpperArm'],F=m[side+'LowerArm'],{shoulder:s,elbow:e}=ARM_BIND_R16[side];
  const sign=side==='R'?-1:1,u=quat(U),f=quat(F),Cs=transform(C,s),Ue=transform(U,[0,-.84,0]);
  if(dot(c,u)<0)for(let k=0;k<4;k++)u[k]=-u[k];
  if(dot(u,f)<0)for(let k=0;k<4;k++)f[k]=-f[k];
  const dx=-(U[0]*F[4]+U[1]*F[5]+U[2]*F[6]),
        dz=-(U[8]*F[4]+U[9]*F[5]+U[10]*F[6]),
        ff=clamp(U[4]*F[4]+U[5]*F[5]+U[6]*F[6],-1,1),h=Math.hypot(dx,dz)||1;
  tension.push([dx/h,dz/h,SM(13,114,Math.acos(ff)*180/Math.PI)]);
  for(let i=0;i<=K;i++){
   const second=i>B,b=second?e:s,w=(second?i-B:i)/B,p0=second?Ue:Cs,p1=second?F:U,
    q0=second?u:c,q1=second?f:u,v=q0.map((q,j)=>mix(q,q1[j],w)),l=Math.hypot(...v);
   const p=affine(v.map(q=>q/l),mix(p0[0],p1[12],w),mix(p0[1],p1[13],w),mix(p0[2],p1[14],w),b);
   for(let j=0,k=(K+i*sign)*STRIDE;j<STRIDE;j++)out[k+j]=p[j];
  }
 }
 return {out,tension};
}
export function writeArmSkinned(record,pose,output,n,scale,y0){
 const {part,weights,tension}=record,s=makeArmSkinBandsR16(pose),bands=s.out;
 const R=s.tension[0],L=s.tension[1];
 for(let i=0,k=0;i<part.length;i+=10,k++){
  const v=weights[k],w=K+v,ip=Math.floor(w),k0=STRIDE*ip,k1=STRIDE*Math.min(K*2,ip+1),f=w-ip,t=1-f;
  let x=part[i],y=part[i+1],z=part[i+2];const rx=part[i+3],ry=part[i+4],rz=part[i+5];
  if(v&&tension[k*4+2]+tension[k*4+3]>1e-5){
   const a=v<0?R:L,bx=tension[k*4],bz=tension[k*4+1],q=bx*a[0]+bz*a[1],
    b=tension[k*4+2],c=tension[k*4+3];
   const bulge=a[2]*(b*(.073*Math.max(0,q)+.021*Math.max(0,-q))+c*(.036*Math.max(0,q)-.015*Math.max(0,-q)));
   x+=bx*bulge;z+=bz*bulge;
  }
  const m0=bands[k0]*t+bands[k1]*f,m1=bands[k0+1]*t+bands[k1+1]*f,m2=bands[k0+2]*t+bands[k1+2]*f;
  const m3=bands[k0+3]*t+bands[k1+3]*f,m4=bands[k0+4]*t+bands[k1+4]*f,m5=bands[k0+5]*t+bands[k1+5]*f;
  const m6=bands[k0+6]*t+bands[k1+6]*f,m7=bands[k0+7]*t+bands[k1+7]*f,m8=bands[k0+8]*t+bands[k1+8]*f;
  output[n++]=(m0*x+m3*y+m6*z+bands[k0+9]*t+bands[k1+9]*f)*scale;
  output[n++]=(m1*x+m4*y+m7*z+bands[k0+10]*t+bands[k1+10]*f)*scale+y0;
  output[n++]=(m2*x+m5*y+m8*z+bands[k0+11]*t+bands[k1+11]*f)*scale;
  output[n++]=m0*rx+m3*ry+m6*rz;output[n++]=m1*rx+m4*ry+m7*rz;output[n++]=m2*rx+m5*ry+m8*rz;
  output[n++]=part[i+6];output[n++]=part[i+7];output[n++]=part[i+8];output[n++]=clamp(part[i+9]||0,0,.92);
 }
 return n;
}
