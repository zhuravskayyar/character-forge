import {voxelPart,partInfo} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';

/*
 * One actual occupied-cell arm, shoulder to wrist. The grid is authored in
 * rest space. Mesh it once and apply a shared curved skeletal frame to its
 * faces; no separate elbow cap/ball, no cap-to-cap joint, no extruded tube.
 * Biceps, olecranon and forearm flexor wedge are distinct occupied volumes.
 */
const J=.402, F=.360, END=J+F;
const C={
 pine:'#35594a',pineShadow:'#253f38',pineUp:'#57765c',pineFold:'#426852',
 seam:'#436456',seamDark:'#36584a',linen:'#d9c198',linenShade:'#bda583',
 skin:'#ca936b',warm:'#dca674',tone:'#be845d',shade:'#a97355',crease:'#b27a56',
 brown:'#62432f',hide:'#785137',hideDark:'#54382e',thread:'#9d734d',brass:'#a8784b'
};
const X=[1,0,0], Y=[0,1,0], Z=[0,0,1],
 add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),
 dot=(a,b)=>a.reduce((p,x,i)=>p+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm=a=>Math.hypot(...a),unit=(a,backup=X)=>norm(a)>1e-8?mul(a,1/norm(a)):backup,
 clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(x,y,n)=>x+(y-x)*n,
 gate=(x,a,b)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const restCache=new Map(),meshInfo=new WeakMap(),output=[new Float32Array(2),new Float32Array(2)];
// x-radial width, z-deep thickness and small flexor bias. Tissue profiles
// expand where muscle is and taper through tendons without a socket pinch.
const profiles=[
 [-.065,.048,.051,.003],[-.046,.094,.084,.013],[-.010,.117,.102,.008],
 [.041,.132,.122,.007],[.106,.138,.119,.017],[.162,.126,.112,.017],
 [.219,.112,.106,.017],[.274,.101,.092,.012],[.326,.092,.083,.012],
 [.368,.083,.079,.005],[.408,.076,.074,-.005],[.443,.081,.078,.001],
 [.475,.086,.084,.007],[.520,.086,.082,.009],[.559,.081,.074,.006],
 [.602,.074,.068,.005],[.648,.066,.059,.004],[.695,.056,.054,.001],
 [.731,.050,.047,.006],[.764,.047,.044,.010],[.789,.049,.043,.009],
 [.814,.042,.038,.007]
];
function section(y){
 if(y<profiles[0][0]||y>profiles.at(-1)[0])return null;
 for(let i=1;i<profiles.length;i++) if(y<=profiles[i][0]){
  const a=profiles[i-1],b=profiles[i],t=(y-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)];
 }
 return null;
}
// Greedy x/z spans stay coplanar after posing; vertical strips must retain
// every voxel-row edge so neighboring faces use the same deformation samples.
function splitByRow(raw,cell){
 let n=0;
 for(let i=0;i<raw.length;i+=60){
  if(raw[i+4]){n+=60;continue;}
  let lo=Infinity,hi=-Infinity;for(let j=1;j<60;j+=10){lo=Math.min(lo,raw[i+j]);hi=Math.max(hi,raw[i+j]);}
  n+=60*Math.max(1,Math.round((hi-lo)/cell));
 }
 const result=new Float32Array(n);let cursor=0;
 for(let i=0;i<raw.length;i+=60){
  if(raw[i+4]){result.set(raw.subarray(i,i+60),cursor);cursor+=60;continue;}
  let lo=Infinity,hi=-Infinity;for(let j=1;j<60;j+=10){lo=Math.min(lo,raw[i+j]);hi=Math.max(hi,raw[i+j]);}
  const a=Math.round(lo/cell),b=Math.round(hi/cell);
  for(let k=a;k<b;k++){
   result.set(raw.subarray(i,i+60),cursor);
   for(let j=1;j<60;j+=10)result[cursor+j]=(Math.round(raw[i+j]/cell)===a?k:k+1)*cell;
   cursor+=60;
  }
 }
 return result;
}
function makeArm(rank,lead) {
 const key=rank+':'+lead;if(restCache.has(key))return restCache.get(key);
 const raw=voxelPart({cell:.021,bounds:[[-.159,-.072,-.146],[.159,.823,.157]],materials:C,maxMerge:5,fill(x,y,z){
  const sec=section(y);if(!sec)return null;
  let [w,d,bias]=sec;
  // The hand already supplies the terminal palm mass. The bow wrist tapers
  // into it without a second internal lump that could reach the arrow rest.
  if(lead&&y>.793)return null;
  if(lead&&y>.737){
   const tendon=gate(y,.737,.793);w*=1-.18*tendon;d*=1-.22*tendon;
  }
  // Interior elbow skin indents by one shallow cell, while the outside
  // (ulnar ridge) stays rounded. These are shape changes, not a dark decal.
  const inside=z>bias&&Math.abs(x)<.052,crease=inside?(1-gate(Math.abs(y-J),.012,.063)):.0;
  let qx=x/w,qz=(z-bias)/(d-(z>bias?.012*crease:0));
  const exponent=y<.29?2.45:y<.55?2.7:2.55;
  if(Math.abs(qx)**exponent+Math.abs(qz)**exponent>1)return null;
  // Tailored sleeve follows the biceps. Its hem is an arced cut, no radial ring.
  let hem=.270+.023*qx-.018*qz+.009*(qx<-.5);
  if(y<=hem){
   if(y>hem-.024)return qx<-.53&&qz>.01?'pineUp':'seam';
   if((qx<-.68&&qz>-.45&&y>.061&&y<.184)||(qz>.75&&y<.076))return 'pineUp';
   if(qz<-.61||qx>.73)return 'pineShadow';
   if(y>.192&&qyFold(qx,qz)&&y<.239)return 'pineFold';
   return 'pine';
  }
  if(y<hem+.043)return qz>.63?'linen':qz<-.44?'linenShade':'linen';
  const braceTwist=lead?.04:-.08,sideBand=Math.abs(qx+braceTwist);
  // One thin leather strip on the dorsal half, shaped by the arm profile;
  // retain a visible bare wrist and bare elbow, not a floating thick cuff.
  const bracerStart=lead?.522:.574,bracerEnd=lead?.683:.681;
  if(y>bracerStart+.018*qx&&y<bracerEnd+.022*qz&&qz<.42&&sideBand<.98){
    const trim=y<bracerStart+.024||y>bracerEnd-.018;
    if(trim)return rank===3&&qz<-.37?'brass':'thread';
    if(rank>=2&&qz<-.63&&sideBand<.37&&Math.abs(y-.619)<.038)return 'hide';
    return qz<-.36?'brown':'hideDark';
  }
  if(crease>.6&&qz>.53)return 'crease';
  if(qz<-.62||qx>.80)return 'shade';
  if(qz>.53&&qx<.49&&y<.68)return 'warm';
  if(qx>.37&&qz<.28)return 'tone';
  return 'skin';
 }});
 const rest=splitByRow(raw,.021),info=partInfo(raw);meshInfo.set(rest,{...info,quads:rest.length/60,greedyQuads:info.quads});
 restCache.set(key,rest);return rest;
}
function qyFold(x,z){return z>.28&&x<-.28&&x>-.82}
const slide=(y,a,b)=>clamp((y-a)/(b-a),0,1);
export function armRig(S,E,W,handBasis){
 const U=unit(sub(E,S),Y),V=unit(sub(W,E),U),ld=norm(sub(W,E))/F,lu=norm(sub(E,S))/J,
       H=unit(cross(U,V),unit(cross(U,Z),X));
 const A=J-.137,B=J+.143,a=lu*(J-A),b=ld*(B-J),
       P0=add(E,mul(U,-a)),P1=E,P2=add(E,mul(V,b)),
       // Wrist pronates in harmony with the glove. Projecting orientation and
       // using its signed sine rather than branch-cut Euler rotations avoids
       // a flip if the wrist turns through the opposite direction.
       zs=unit(cross(H,V),Z),g=handBasis?.[2]||Z,
       w=unit(sub(g,mul(V,dot(V,g))),zs),
       twist=.83*dot(cross(zs,w),V),flex=Math.acos(clamp(dot(U,V),-1,1));
 const rows=new Map();
 function row(y){
  if(rows.has(y))return rows.get(y);
  let p,tan;
  if(y<=A){p=add(E,mul(U,(y-J)*lu));tan=U;}
  else if(y>=B){p=add(E,mul(V,(y-J)*ld));tan=V;}
  else{
   let t=slide(y,A,B),m=1-t;
   p=add(add(mul(P0,m*m),mul(P1,2*m*t)),mul(P2,t*t));
   tan=unit(add(mul(sub(P1,P0),m),mul(sub(P2,P1),t)),U);
  }
  const zs=unit(cross(H,tan),Z),ang=twist*gate(y,J+.105,END),c=Math.cos(ang),s=Math.sin(ang),
        Xr=add(mul(H,c),mul(zs,-s)),Zr=add(mul(H,s),mul(zs,c));
  // Soft tissue compresses on the inner elbow at deep flexion. Keep the
  // outer bony ridge unchanged, and do not squash the forearm or wrist.
  const inner=1-.29*gate(flex,.88,1.76)*gate(y,A,.354)*(1-gate(y,.452,B));
  const q={p,x:Xr,y:tan,z:Zr,inner};rows.set(y,q);return q;
 }
 function point(P){
   const [x,t,z]=P,b=row(t);
   return add(add(b.p,mul(b.x,x)),mul(b.z,z>0?z*b.inner:z));
 }
 return {row,point,S,E,W,flex,pronation:twist};
}
export function armSource(rank,lead){const part=makeArm(rank,lead);return {part,voxelInfo:meshInfo.get(part)}}
export function anatomicalArm(rank,lead,S,E,W,palmBasis){
 const {part,voxelInfo}=armSource(rank,lead),rig=armRig(S,E,W,palmBasis),slot=lead?0:1;
 if(output[slot].length!==part.length)output[slot]=new Float32Array(part.length);
 const out=output[slot],N=out.length;
 for(let i=0;i<N;i+=10){
  const x=part[i],y=part[i+1],rawZ=part[i+2],h=rig.row(y),z=rawZ>0?rawZ*h.inner:rawZ,nx=part[i+3],ny=part[i+4],nz=part[i+5];
  out[i]=h.p[0]+x*h.x[0]+z*h.z[0];out[i+1]=h.p[1]+x*h.x[1]+z*h.z[1];out[i+2]=h.p[2]+x*h.x[2]+z*h.z[2];
  out[i+3]=nx*h.x[0]+ny*h.y[0]+nz*h.z[0];out[i+4]=nx*h.x[1]+ny*h.y[1]+nz*h.z[1];out[i+5]=nx*h.x[2]+ny*h.y[2]+nz*h.z[2];
  out[i+6]=part[i+6];out[i+7]=part[i+7];out[i+8]=part[i+8];out[i+9]=part[i+9];
 }
 // Facet normals follow the true posed faces around the soft elbow. Each
 // triangle remains hard shaded; no averaging away the voxel creases.
 for(let i=0;i<N;i+=30){
  const px=out[i],py=out[i+1],pz=out[i+2],
        ax=out[i+10]-px,ay=out[i+11]-py,az=out[i+12]-pz,
        bx=out[i+20]-px,by=out[i+21]-py,bz=out[i+22]-pz,
        x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,L=Math.hypot(x,y,z);
  if(L>1e-10)for(let k=i+3;k<i+30;k+=10){out[k]=x/L;out[k+1]=y/L;out[k+2]=z/L;}
 }
 return {part:out,voxelInfo,label:(lead?'bow':'draw')+' anatomical arm',armRig:rig};
}
