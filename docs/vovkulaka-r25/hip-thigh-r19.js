/* Vovkulaka #40 R20, pelvis-anchored glute and articulated upper-haunch skin.
 * One contiguous voxel shell joins the pelvis and both thighs in lower
 * torso bind coordinates. No detached thigh caps. Only mesh changes: the
 * R18 rig, lower legs, feet, colors, pose/action and contact are untouched.
 */
import {voxelPart} from './voxel.js?forgeRev=bc8eeb99b065d868dbed&v=r9-claws';

export const HIP_GROUP_R19=Object.freeze(['LowerTorso','RUpperLeg','LUpperLeg']);
export const HIP_BIND_R19=Object.freeze({R:Object.freeze([-.60,0,0]),L:Object.freeze([.60,0,0])});
export const isHipJointR19=name=>HIP_GROUP_R19.includes(name);
const C=.076,B=28,S=12,abs=Math.abs;
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h));
const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
const ritual=v=>typeof v==='string'&&v.startsWith('ritual');
function section(rows,y){
 if(y<rows[0][0]||y>rows.at(-1)[0])return null;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  if(y>b[0])continue;
  const t=(y-a[0])/(b[0]-a[0]);
  return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t),mix(a[4],b[4],t)];
 }
 return null;
}
function bodyRidge(rows,lateral,y,z,power){
 const q=section(rows,y);if(!q)return null;
 const [cx,rx,cz,rz]=q,u=(lateral-cx)/rx,v=(z-cz)/rz;
 return abs(u)**power+abs(v)**power<=1?{u,v}:null;
}
// Stock R18 has exposed caps where the superelliptic thigh rotates out of
// the small pelvis. Use a single declining iliac/hamstring profile plus
// a small posterior medial lobe, not an enlarged floating hip sphere.
const HAUNCH=[
 [-.779,.615,.370,.037,.393],[-.651,.638,.406,-.018,.431],
 [-.473,.665,.455,-.036,.486],[-.288,.667,.469,-.075,.507],
 [-.100,.643,.473,-.087,.482],[.085,.595,.457,-.088,.445],
 [.235,.507,.383,-.081,.407],[.308,.452,.280,-.063,.346],
 [.354,.415,.216,-.028,.304]
];
const POSTERIOR=[
 [-.620,.465,.225,-.327,.197],[-.486,.493,.276,-.368,.242],
 [-.319,.514,.304,-.354,.266],[-.153,.516,.310,-.318,.275],
 [.017,.499,.287,-.297,.254],[.147,.478,.222,-.274,.222],
 [.220,.435,.169,-.239,.184]
];
const brown=new Set(['bark','hide','umber','leather']);
function fitted(v,x,y,z,glute){
 if(!brown.has(v)||y>=.114)return v;
 const ax=abs(x),side=x<0?-1:1,back=1-ease(-.50,.19,z);
 // Keep two fitted, gently diagonal trouser edges and the leather inlay.
 // Remove the old straight brown wall on the rear and outer sweep. Colors
 // are the existing wolf/cloth swatches; fabric projects no floaty ledge.
 const angle=(side<0?.12:-.085)*(ax-.58) + .089*(.25-z);
 const hem=-.454+.41*back+.094*ease(.62,1.05,ax)+angle;
 const inseam=ax<.37&&z>-.281&&y>-.365+.11*ease(.14,.36,ax);
 const width=side<0?.155:.126, inset=.461+.154*ease(-.077,.50,z)-.103*y;
 const stripe=abs(ax-inset)<width*(1-.59*back)&&z>-.455&&y>hem-.105;
 if(y>hem||inseam||stripe){
  if(y<hem+.080&&!inseam)return 'umber';
  if(stripe&&z>.225&&ax>.58&&y>-.415)return 'leather';
  return z>.27?'hide':'bark';
 }
 if(back>.57){
  if(glute&&glute.u<-.26&&y>-.51)return 'skinShade';
  if(glute&&glute.u>.27&&y>-.46)return 'skinMid';
  return 'skinLow';
 }
 return ax>.731&&y>-.466?'skinMid':y<-.51&&z<-.19?'skinLow':'skin';
}
function buriedFrontLayer(P,x,y,z){
 // The original authored velvet and pendant cells are a physically separate
 // front panel inside the same render buffer. Keep the wide upper red belt
 // in the skin. Do not bind a bare-skin or rear cell to this apparel layer.
 if(y>=.076||abs(x)>.493||z<.426)return null;
 const v=P.fill(x,y,z);return ritual(v)?v:null;
}
function hipFill(P,R,L,x,y,z){
 const p=buriedFrontLayer(P,x,y,z)?null:P.fill(x,y,z),ax=abs(x),side=x<0?-1:1,leg=(side<0?R:L).fill(x-side*.60,y,z);
 if(y>=.235||ax<.295&&z>.495)return p||leg;
 if(ritual(p))return p; // retain actual painted drape/corset palette
 if(y<-.771)return leg||p;

 const posterior=bodyRidge(POSTERIOR,ax,y,z,2.38),haunch=bodyRidge(HAUNCH,ax,y,z,2.38);
 // Preserve approved R19 fitted body, without widening the rear of the thigh
 // or adding puff. Only the relationship to the actual pivots has changed.
 if(!haunch&&y>-.116&&y<.218&&ax>1.02-.081*ease(-.116,.196,y)&&
    (z<.305||ax>1.07)&&!posterior)return null;
 if(p&&leg)return fitted(y<-.160||y<.038&&ax>=.798&&z>.069?leg:p,x,y,z,posterior);
 if(p||leg)return fitted(p||leg,x,y,z,posterior);
 if(!haunch&&!posterior)return null;
 if(ax<.184&&y<-.319&&z>-.43)return null;
 if(y<-.512){
  if(haunch&&z>.24&&ax>.682)return 'skinMid';
  return z<-.315?'skinShade':'skinLow';
 }
 return fitted(ax>.925&&z>.10?'leather':z>.379?'hide':'bark',x,y,z,posterior);
}
export function thighWeightR19(x,y,z){
 const ax=abs(x),side=x<0?-1:1,
   anterior=ease(-.330,.284,z), medialEnd=mix(.151,.444,ease(-.77,-.195,y)),
   sideSet=ease(.038,medialEnd,ax);
 // The rear cap belongs to the pelvis, not the femur: zero on the posterior
 // upper glute. The oblique fold arcs down around the lateral thigh; the
 // anterior flexors may start moving sooner. Distal thigh reaches full rig
 // ownership before the native knee overlap.
 const low=mix(-.923,-.838,anterior),high=mix(-.309,.212,anterior);
 const longitudinal=1-ease(low,high,y), distal=(1-ease(-.790,-.548,y))*ease(.044,.144,ax);
 return side*B*clamp(Math.max(longitudinal*sideSet,distal),0,1);
}
export function makeHipThighPartR19(definitions){
 if(!Array.isArray(definitions))throw new TypeError('Expected native Vovkulaka voxel definitions');
 const M=Object.fromEntries(definitions.map(d=>[d.joint,d])),P=M.LowerTorso,R=M.RUpperLeg,L=M.LUpperLeg;
 if(!P||!R||!L)throw Error('Missing pelvis/thigh native definitions');
 const bounds=[[-1.28,Math.min(P.bounds[0][1],R.bounds[0][1],L.bounds[0][1]),Math.min(-.84,P.bounds[0][2])],
  [1.28,P.bounds[1][1],Math.max(.92,P.bounds[1][2])]];
 const materials={...R.materials,...L.materials,...P.materials};
 const skinFill=(x,y,z)=>hipFill(P,R,L,x,y,z),sashFill=(x,y,z)=>buriedFrontLayer(P,x,y,z);
 const skin=voxelPart({cell:C,bounds,materials,maxMerge:1,fill:skinFill});
 const sash=voxelPart({cell:C,bounds:[[-.502,bounds[0][1],.421],[.502,.076,.912]],materials,maxMerge:5,fill:sashFill});
 const part=new Float32Array(skin.length+sash.length),hipWeights=new Float32Array(part.length/10);
 part.set(skin);part.set(sash,skin.length);
 for(let i=0,k=0;i<skin.length;i+=10,k++){
  const x=skin[i],y=skin[i+1],z=skin[i+2];
  hipWeights[k]=thighWeightR19(x,y,z);
 }
 // The front layer is carried directly by the pelvis (band 0) in every
 // phase. Its upper edge touches the same pelvic belt and pendant knot;
 // existing art and RGB values stay exact.
 return {label:'pelvis-held rear haunch, articulated front thighs and rigid front cloth',joint:'LowerTorso',part,hipWeights,hipSkinR19:true,
  skinEnd:skin.length,sashEnd:part.length, spec:{cell:C,bounds,fill:(x,y,z)=>sashFill(x,y,z)||skinFill(x,y,z),materials}};
}
function quat(a){
 const m00=a[0],m01=a[4],m02=a[8],m10=a[1],m11=a[5],m12=a[9],m20=a[2],m21=a[6],m22=a[10],s=m00+m11+m22;
 if(s>0){const t=2*Math.sqrt(s+1);return [(m21-m12)/t,(m02-m20)/t,(m10-m01)/t,t*.25];}
 if(m00>m11&&m00>m22){const t=2*Math.sqrt(1+m00-m11-m22);return [t*.25,(m01+m10)/t,(m02+m20)/t,(m21-m12)/t];}
 if(m11>m22){const t=2*Math.sqrt(1+m11-m00-m22);return [(m01+m10)/t,t*.25,(m12+m21)/t,(m02-m20)/t];}
 const t=2*Math.sqrt(1+m22-m00-m11);return [(m02+m20)/t,(m12+m21)/t,t*.25,(m10-m01)/t];
}
function affine(q,px,py,pz,b,out,k){
 const [x,y,z,w]=q,xx=x*x,xy=x*y,xz=x*z,xw=x*w,yy=y*y,yz=y*z,yw=y*w,zz=z*z,zw=z*w;
 const r=[1-2*(yy+zz),2*(xy+zw),2*(xz-yw),2*(xy-zw),1-2*(xx+zz),2*(yz+xw),2*(xz+yw),2*(yz-xw),1-2*(xx+yy)];
 out.set([...r,px-r[0]*b,py-r[1]*b,pz-r[2]*b],k);
}
function exact(M,b,out,k){
 out.set([M[0],M[1],M[2],M[4],M[5],M[6],M[8],M[9],M[10],
  M[12]-M[0]*b,M[13]-M[1]*b,M[14]-M[2]*b],k);
}
const conjugate=([x,y,z,w])=>[-x,-y,-z,w];
function qmul([x,y,z,w],[a,b,c,d]){
 return [w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c];
}
function fraction(q,u){
 const QQ=q[3]<0?q.map(v=>-v):q,d=Math.hypot(QQ[0],QQ[1],QQ[2]);
 if(d<1e-8)return [0,0,0,1];
 const a=Math.atan2(d,QQ[3])*u,s=Math.sin(a)/d;
 return [QQ[0]*s,QQ[1]*s,QQ[2]*s,Math.cos(a)];
}
export function makeHipSkinBandsR19(pelvis,RUpperLeg,LUpperLeg){
 // Also accepts a stage pose with W keyed by joint name, matching head/arm.
 if(pelvis?.W||pelvis?.LowerTorso){const W=pelvis.W??pelvis;pelvis=W.LowerTorso;RUpperLeg=W.RUpperLeg;LUpperLeg=W.LUpperLeg;}
 const p=quat(pelvis),out=new Float64Array((B*2+1)*S);
 exact(pelvis,0,out,B*S);
 for(const [side,U] of [['R',RUpperLeg],['L',LUpperLeg]]){
  const sg=side==='R'?-1:1,b=HIP_BIND_R19[side][0],q=quat(U);
  if(p.reduce((a,v,i)=>a+v*q[i],0)<0)for(let k=0;k<4;k++)q[k]=-q[k];
  const anchor=[pelvis[12]+pelvis[0]*b,pelvis[13]+pelvis[1]*b,pelvis[14]+pelvis[2]*b];
  const rel=qmul(conjugate(p),q),t=Math.hypot(rel[1],rel[3]),
    axial=t>1e-8?[0,rel[1]/t,0,rel[3]/t]:[0,0,0,1],swing=qmul(rel,conjugate(axial));
  for(let i=1;i<B;i++){
   // Distribute axial roll down the shaft instead of rotating the glute
   // along with knee-plane alignment. Full thigh/knee band remains exact.
   const w=i/B,a=qmul(p,qmul(fraction(swing,w),fraction(axial,w*w*w)));
   affine(a,mix(anchor[0],U[12],w),mix(anchor[1],U[13],w),mix(anchor[2],U[14],w),b,out,(B+i*sg)*S);
  }
  exact(U,b,out,(B+B*sg)*S);
 }
 return out;
}
export function writeHipSkinnedR19(record,pose,out,n,scale=1,y0=0){
 const {part,hipWeights}=record,b=makeHipSkinBandsR19(pose);
 for(let i=0,v=0;i<part.length;i+=10,v++){
  const w=B+hipWeights[v],j=Math.floor(w),u=w-j,t=1-u,k=j*S,l=Math.min(B*2,j+1)*S;
  const m0=b[k]*t+b[l]*u,m1=b[k+1]*t+b[l+1]*u,m2=b[k+2]*t+b[l+2]*u,
   m3=b[k+3]*t+b[l+3]*u,m4=b[k+4]*t+b[l+4]*u,m5=b[k+5]*t+b[l+5]*u,
   m6=b[k+6]*t+b[l+6]*u,m7=b[k+7]*t+b[l+7]*u,m8=b[k+8]*t+b[l+8]*u,
   x=part[i],y=part[i+1],z=part[i+2],nx=part[i+3],ny=part[i+4],nz=part[i+5];
  out[n++]=(m0*x+m3*y+m6*z+b[k+9]*t+b[l+9]*u)*scale;
  out[n++]=(m1*x+m4*y+m7*z+b[k+10]*t+b[l+10]*u)*scale+y0;
  out[n++]=(m2*x+m5*y+m8*z+b[k+11]*t+b[l+11]*u)*scale;
  out[n++]=m0*nx+m3*ny+m6*nz;out[n++]=m1*nx+m4*ny+m7*nz;out[n++]=m2*nx+m5*ny+m8*nz;
  out[n++]=part[i+6];out[n++]=part[i+7];out[n++]=part[i+8];out[n++]=Math.max(0,Math.min(.92,part[i+9]||0));
 }
 return n;
}
