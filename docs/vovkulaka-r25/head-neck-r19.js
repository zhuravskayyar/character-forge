/* Vovkulaka #40 R18. The lower skull, long neck and nape are one
 * continuous, fine voxel skin. Chest-held mane below the collar remains
 * exactly R17. The last overlap is hidden beneath the native collar; neck
 * throughout and all exposed skull/mane joins use one continuous surface.
 * Coordinates are the original Head-local voxel lattice, not screen space.
 */
import {voxelPart} from './voxel.js?forgeRev=bc8eeb99b065d868dbed&v=r9-claws';
export const HEAD_BIND_R18=Object.freeze([0,2.34,.10]);
const CELL=.061,STEPS=24,SIZE=12;
const A=Math.abs,C=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const sm=(a,b,x)=>{const u=C((x-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,x)=>a+(b-a)*x;
const fur=new Set(['coal','shadow','ash','coat','slate','fur','frosted']);
const NECK=[
 [-.247,.534,.417,-.100],[-.131,.478,.387,-.119],[-.018,.427,.366,-.133],
 [.116,.390,.353,-.143],[.254,.386,.362,-.135],[.402,.373,.358,-.137],
 [.550,.355,.343,-.153],[.701,.304,.307,-.175],[.759,.220,.250,-.181]
];
// A low band of hair underneath the occiput. It connects the two original
// neck/scalp fur volumes without adding a free trailing piece or expanding
// the approved silhouette above the ears. Tips below the collar stay R17.
const NAPE=[
 [-.219,.189,.208,-.489],[-.122,.245,.242,-.553],[-.009,.276,.263,-.613],
 [.121,.296,.302,-.663],[.280,.301,.328,-.700],[.429,.297,.345,-.708],
 [.579,.293,.326,-.699],[.741,.282,.306,-.650],[.855,.223,.250,-.571]
];
function area(rows,x,y,z,k=2.54){
 if(y<rows[0][0]||y>rows.at(-1)[0])return null;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];if(y>b[0])continue;
  const t=(y-a[0])/(b[0]-a[0]),w=mix(a[1],b[1],t),d=mix(a[2],b[2],t),ctr=mix(a[3],b[3],t),u=x/w,v=(z-ctr)/d;
  return A(u)**k+A(v)**k<=1?{u,v}:null;
 }
 return null;
}
function seamY(x,z){return 2.337+.080*sm(-.35,.40,z)+.059*sm(.38,.72,A(x));}
function collarBody(torso,x,y,z){
 // No R17 shoulder, chest or lower mane cell is removed. Only the original
 // upper cervical cap is traded for the continuously moving neck.
 if(y>seamY(x,z)&&A(x)<.775-.23*C((y-2.30)/.44))return null;
 return torso.fill(x,y,z);
}
function unionFill(head,torso,x,y,z,rank){
 const base=head.fill(x,y,z);
 if(base)return base;
 const gy=y+HEAD_BIND_R18[1],gz=z+HEAD_BIND_R18[2];
 if(y>-.270&&y<.404&&A(x)<.845){
  // The buried lower edge is narrower than its receiving sleeve. Both
  // layers are chest weighted there and never peel or slide over the torso.
  const taper=1+.234*(1-sm(-.266,-.037,y));
  const carried=torso.fill(x*taper,gy,.01+(gz-.01)*taper);
  if(carried)return carried;
 }
 const authored=head.maneR19?.(x,y,z);
 if(authored)return authored;
 if(!head.maneR19&&z<-.365){
  const n=area(NAPE,x+.018*Math.sin(y*4.8),y,z,2.41);
  if(n){
   const strand=(.5+.5*Math.cos((A(x)*9.2+y*.95+z*2.35)*Math.PI*2))**2;
   return n.v<-.60&&strand>.59?'coat':n.v<-.32?'ash':'shadow';
  }
 }
 const skin=area(NECK,x,y,z);
 if(skin){
  if(!head.maneR19&&skin.v<-.62&&y>.044&&A(x)<.172)return y>.38?'ash':'shadow';
  if(skin.v>.67&&A(x)<.19&&y>.146)return 'skinMid';
  return skin.u<-.66||skin.u>.66||skin.v<-.51?'skinLow':'skin';
 }
 return null;
}
export function cervicalWeightR18(x,y,z){
 // Jawline, nose, cheeks and all face painting follow the original head.
 // The lower fur, deepest part of the neck follows the upper spine; the
 // center ridge participates in the head turn only farther up the nape.
 if(y>=1.194||z>.365&&y>.104)return 1;
 const aft=1-sm(-.97,.24,z);
 const low=.018-.017*sm(0,.64,A(x))+.190*aft;
 const high=.690+.414*aft;
 return sm(low,high,y);
}
export function splitHeadNeckR18(defs,rank){
 if(!Array.isArray(defs)||![1,2,3].includes(rank))throw TypeError('Expected native Vovkulaka definitions and rank 1–3');
 const torso=defs.find(d=>d.joint==='UpperTorso'),head=defs.find(d=>d.joint==='Head');
 if(!torso||!head||Math.abs(head.cell-CELL)>1e-8)throw Error('Missing standard chest, Head or R13 head cell lattice');
 const body=defs.filter(d=>d.joint!=='Head').map(d=>d.joint==='UpperTorso'
   ?{...d,fill:(x,y,z)=>collarBody(torso,x,y,z)}:d);
 const y0=Math.min(-.300,head.bounds[0][1]),bounds=[[head.bounds[0][0],y0,head.bounds[0][2]],[...head.bounds[1]]],
 materials={...torso.materials,...head.materials};
 const part=voxelPart({cell:head.cell,bounds,materials,maxMerge:head.maxMerge??10,deformYBelow:1.194,
   fill:(x,y,z)=>unionFill(head,torso,x,y,z,rank)});
 const weights=new Float32Array(part.length/10);
 for(let i=0;i<weights.length;i++){const j=i*10;weights[i]=STEPS*cervicalWeightR18(part[j],part[j+1],part[j+2]);}
 return {body,headNeck:{joint:'Head',label:'one skinned voxel neck, lower mane and exact face',part,weights,headNeckR18:true}};
}
function qFrom(a){
 const m00=a[0],m01=a[4],m02=a[8],m10=a[1],m11=a[5],m12=a[9],m20=a[2],m21=a[6],m22=a[10],s=m00+m11+m22;
 if(s>0){const t=2*Math.sqrt(1+s);return [(m21-m12)/t,(m02-m20)/t,(m10-m01)/t,t*.25];}
 if(m00>m11&&m00>m22){const t=2*Math.sqrt(1+m00-m11-m22);return [t*.25,(m01+m10)/t,(m02+m20)/t,(m21-m12)/t];}
 if(m11>m22){const t=2*Math.sqrt(1+m11-m00-m22);return [(m01+m10)/t,t*.25,(m12+m21)/t,(m02-m20)/t];}
 const t=2*Math.sqrt(1+m22-m00-m11);return [(m02+m20)/t,(m12+m21)/t,t*.25,(m10-m01)/t];
}
const pos=(m,x,y,z)=>[0,1,2].map(j=>m[j]*x+m[j+4]*y+m[j+8]*z+m[j+12]);
export function makeCervicalBandsR18(pose){
 const m=pose.W??pose,T=m.UpperTorso,H=m.Head,qT=qFrom(T),qH=qFrom(H),root=pos(T,...HEAD_BIND_R18);
 const bands=new Float64Array((STEPS+1)*SIZE);
 if(qT.reduce((s,v,i)=>s+v*qH[i],0)<0)for(let i=0;i<4;i++)qH[i]=-qH[i];
 for(let i=0;i<=STEPS;i++){
  const p=i/STEPS,k=i*SIZE,q=qT.map((v,j)=>mix(v,qH[j],p)),d=Math.hypot(...q),[x,y,z,w]=q.map(v=>v/d);
  const xx=x*x,xy=x*y,xz=x*z,xw=x*w,yy=y*y,yz=y*z,yw=y*w,zz=z*z,zw=z*w;
  bands.set([1-2*(yy+zz),2*(xy+zw),2*(xz-yw),2*(xy-zw),1-2*(xx+zz),2*(yz+xw),2*(xz+yw),2*(yz-xw),1-2*(xx+yy),
   mix(root[0],H[12],p),mix(root[1],H[13],p),mix(root[2],H[14],p)],k);
 }
 // Make the internal collar and visible skull *exact*, not merely within
 // quaternion reconstruction rounding; old face and FX anchors stay put.
 for(const [k,M,t] of [[0,T,root],[STEPS*SIZE,H,H.slice(12,15)]]){
  bands.set([M[0],M[1],M[2],M[4],M[5],M[6],M[8],M[9],M[10],t[0],t[1],t[2]],k);
 }
 return bands;
}
export function writeHeadNeckR18(geo,pose,output,n,scale,y0){
 const {part,weights}=geo,b=makeCervicalBandsR18(pose);
 for(let i=0,v=0;i<part.length;i+=10,v++){
  const w=weights[v],k=Math.floor(w),u=w-k,s=1-u,a=k*SIZE,c=Math.min(k+1,STEPS)*SIZE;
  const m0=b[a]*s+b[c]*u,m1=b[a+1]*s+b[c+1]*u,m2=b[a+2]*s+b[c+2]*u,
   m3=b[a+3]*s+b[c+3]*u,m4=b[a+4]*s+b[c+4]*u,m5=b[a+5]*s+b[c+5]*u,
   m6=b[a+6]*s+b[c+6]*u,m7=b[a+7]*s+b[c+7]*u,m8=b[a+8]*s+b[c+8]*u,
   x=part[i],y=part[i+1],z=part[i+2],X=part[i+3],Y=part[i+4],Z=part[i+5];
  output[n++]=(m0*x+m3*y+m6*z+b[a+9]*s+b[c+9]*u)*scale;
  output[n++]=(m1*x+m4*y+m7*z+b[a+10]*s+b[c+10]*u)*scale+y0;
  output[n++]=(m2*x+m5*y+m8*z+b[a+11]*s+b[c+11]*u)*scale;
  output[n++]=m0*X+m3*Y+m6*Z;output[n++]=m1*X+m4*Y+m7*Z;output[n++]=m2*X+m5*Y+m8*Z;
  output[n++]=part[i+6];output[n++]=part[i+7];output[n++]=part[i+8];output[n++]=C(part[i+9]||0,0,.92);
 }
 return n;
}
