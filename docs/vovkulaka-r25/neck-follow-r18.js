/* R18 neck motion. The authored visual tracks still control where the wolf
   looks and when it opens its jaw. The skull now follows the shoulder line
   partly rather than perfectly cancelling the chest's whole rotation.
   Only Head and WolfJaw rotation inheritance changes. No topology, lookup
   on previous poses, remapped timing, or translated attachment point. */
import {writeGuardR14,basisR14,compose,relative} from './guard-r14.js?forgeRev=840c94e79c2e32e3efd1';
const m3=m=>[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]];
const mulQ=([x,y,z,w],[a,b,c,d])=>[
 w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c
];
const invQ=([x,y,z,w])=>[-x,-y,-z,w];
const normQ=q=>{const h=Math.hypot(...q);return q.map(v=>v/h);};
const signedQ=q=>q[3]<0?q.map(v=>-v):q;
function matQ([A,B,C]){
 const [a,d,g]=A,[b,e,h]=B,[c,f,i]=C,trace=a+e+i;
 if(trace>0){const t=2*Math.sqrt(1+trace);return [(h-f)/t,(c-g)/t,(d-b)/t,t*.25];}
 if(a>e&&a>i){const t=2*Math.sqrt(1+a-e-i);return [t*.25,(b+d)/t,(c+g)/t,(h-f)/t];}
 if(e>i){const t=2*Math.sqrt(1-a+e-i);return [(b+d)/t,t*.25,(f+h)/t,(c-g)/t];}
 const t=2*Math.sqrt(1-a-e+i);return [(c+g)/t,(f+h)/t,t*.25,(d-b)/t];
}
function qMat(q){
 const [x,y,z,w]=normQ(q),xx=x*x,xy=x*y,xz=x*z,xw=x*w,yy=y*y,yz=y*z,yw=y*w,zz=z*z,zw=z*w;
 return [[1-2*(yy+zz),2*(xy+zw),2*(xz-yw)],[2*(xy-zw),1-2*(xx+zz),2*(yz+xw)],[2*(xz+yw),2*(yz-xw),1-2*(xx+yy)]];
}
function logQ(q0){
 const q=signedQ(normQ(q0)),[x,y,z,w]=q,l=Math.hypot(x,y,z),k=l<1e-8?2:2*Math.atan2(l,w)/l;
 return [x*k,y*k,z*k];
}
function expQ(r){
 const l=Math.hypot(...r),s=l<1e-8?.5:Math.sin(l*.5)/l;
 return [r[0]*s,r[1]*s,r[2]*s,Math.cos(l*.5)];
}
function worldWith(F,B,o=F.slice(12,15)){
 return [B[0][0],B[0][1],B[0][2],0,B[1][0],B[1][1],B[1][2],0,B[2][0],B[2][1],B[2][2],0,o[0],o[1],o[2],1];
}
function act(A,v){return [0,1,2].map(j=>A[0][j]*v[0]+A[1][j]*v[1]+A[2][j]*v[2]);}
const basisByRank=new Map();
function referenceGuard(viewer){
 const rank=viewer.star??1;
 if(!basisByRank.has(rank)){
  const guard=viewer.J.map(()=>({r:[0,0,0],t:[0,0,0]}));
  writeGuardR14(guard,viewer.jidx,0,rank);
  basisByRank.set(rank,normQ(matQ(basisR14(guard[viewer.jidx.Head].r))));
 }
 return basisByRank.get(rank);
}
// The transport vector is expressed in the relaxed head's own anatomical
// local axes, not independent world Euler angles; pitch retains more target
// attention than roll. The howl peaks keep their existing upward intent.
const AA_FOCUS=Object.freeze([.58,.51,.48]);
const Q_FOCUS=Object.freeze([.56,.52,.48]);
export function applyNeckFollowR18(viewer,clip,t,howl=0){
 if(!((clip==='attack'&&t>0&&t<.96)||(clip==='cast'&&t>0&&t<2.30)))return;
 const J=viewer.jidx,C=viewer.W[J.UpperTorso],H=viewer.W[J.Head],JAW=viewer.W[J.WolfJaw];
 if(!C||!H||!JAW)return;
 const Cb=m3(C),Hb=m3(H),raw=normalRelative(Cb,Hb),G=referenceGuard(viewer),gaze=logQ(mulQ(invQ(G),raw));
 const base=clip==='cast'?Q_FOCUS:AA_FOCUS,h=Math.max(0,Math.min(1,howl)),gain=[base[0]+.22*h,base[1]+.05*h,base[2]+.025*h];
 const keep=gaze.map((x,j)=>gain[j]*x);
 // Smoothly softens large counter-turns, never applies a hard yaw clamp.
 // The relaxed joint center at exactly zero is passed through unchanged.
 const incoming=mulQ(G,expQ(keep)),headBasis=compose(Cb,qMat(incoming));
 const oldJawBasis=relative(Hb,m3(JAW)),oldJawOffset=relative(Hb,[JAW.slice(12,15).map((x,j)=>x-H[12+j])])[0];
 const jawOffset=act(headBasis,oldJawOffset).map((x,j)=>x+H[12+j]);
 viewer.W[J.Head]=worldWith(H,headBasis);
 viewer.W[J.WolfJaw]=worldWith(JAW,compose(headBasis,oldJawBasis),jawOffset);
}
function normalRelative(C,H){return normQ(matQ(relative(C,H)));}
