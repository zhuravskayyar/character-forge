export default function install(){
/* MOUSE_BH_CANON_MOTION_R1 — native animation layer, after studio-ui.js.
   Canonical Underlords Q only. Balance/flight clock is owned by studio. */
;(() => {
 'use strict';
 const RELEASE=.300, FINISH=.830, HOLD=.126, FLOOR=.022;
 const previous=mousePose, cached=new WeakMap();
 const active=()=>id==='mouse'&&clip==='cast'&&!!viewer&&!!window.mouseBountyQA?.power&&!!window.mouseUnderlordsQA;
 const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,k)=>a.map(v=>v*k);
 const len=a=>Math.hypot(...a), unit=a=>mul(a,1/(len(a)||1)), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const pos=m=>m.slice(12,15),mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
 const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
 const pulse=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t));
 const k0=[[0,0,0,0,0,0,0],
   [.054,-.032,-.065,-.018,14,11,-4],[.109,-.067,-.107,-.035,16,19,-7],
   [.174,-.086,-.113,-.040,14,29,-9],[.209,-.064,-.096,-.024,14,26,-6],
   [.251,-.020,-.082,.014,16,5,0],[.300,.045,-.066,.054,19,-24,8],
   [.336,.057,-.083,.073,24,-34,11],[.375,.049,-.084,.071,23,-28,9],
   [.465,.020,-.062,.048,16,-14,4],[.538,.003,-.042,.023,12,-6,1],
   [.635,-.011,-.038,.004,11,2,0],[.718,0,-.013,0,4,0,0],[FINISH,0,0,0,0,0,0]];
 // Wrist pocket → side wind-up → release; keyed against a real .300 hand event.
 const handKeys=[[0,.60,.036,.23],[.087,.67,.16,-.080],[.110,.67,.20,.305],
   [.131,.70,.255,.316],[.168,.83,.43,.031],[.198,.875,.504,-.152],
   [.226,.892,.546,-.04],[.257,.80,.575,.270],[.282,.668,.565,.438],
   [RELEASE,.559,.535,.501],[.338,.405,.451,.509],[.378,.33,.365,.466],
   [.455,.43,.260,.390],[.520,.60,.165,.22],[.590,.66,.15,-.02],
   [.667,.67,.15,-.080],[.741,.65,.06,.17],[FINISH,.60,.036,.23]];
 function track(keys,t){
  let i=0;while(i+2<keys.length&&keys[i+1][0]<t)i++;
  const A=keys[i],B=keys[i+1],P=keys[i-1],N=keys[i+2],h=B[0]-A[0];
  const q=Math.max(0,Math.min(1,(t-A[0])/h)),q2=q*q,q3=q2*q;
  const harmonic=(a,b)=>a*b>0?2*a*b/(a+b):0;
  return A.slice(1).map((a,k)=>{k++;const b=B[k],v=(b-a)/h;
   const d0=P?harmonic((a-P[k])/(A[0]-P[0]),v):0;
   const d1=N?harmonic(v,(N[k]-b)/(N[0]-B[0])):0;
   return (2*q3-3*q2+1)*a+(q3-2*q2+q)*h*d0+(-2*q3+3*q2)*b+(q3-q2)*h*d1;
  });
 }
 function memo(){
  const m=cached.get(viewer);if(m&&m.rank===star)return m;
  const c=clip;clip='idle';
  try{previous.call(this,0);}finally{clip=c;}
  const {W,jidx:I}=viewer;
  const b={rank:star, pose:viewer.pose.map(p=>({t:p.t.slice(),r:p.r.slice(),w:p.w})),
   relative:mvMul(forgeInverse(W[I.LHand]),W[I.Shard]),
   ankle:[pos(W[I.LFoot]),pos(W[I.RFoot])],
   gear:viewer.model.parts.filter(p=>['Blade','Shard','LFoot','RFoot'].includes(p.j)&&p.st[0]<=star&&p.st[1]>=star)};
  cached.set(viewer,b);return b;
 }
 function solve(side,kind,target,orient,f){
  const W=viewer.W,I=viewer.jidx,k=side==='L'?1:-1;
  const leg=kind==='Leg',U=I[side+(leg?'UpperLeg':'UpperArm')],L=I[side+(leg?'LowerLeg':'LowerArm')],
    H=I[side+(leg?'Foot':'Hand')],O=pos(W[U]),E0=pos(W[L]),H0=pos(W[H]);
  if(f<=1e-8)return;
  const S0=[0,leg?-.30:-.27,0],S1=leg?[0,-.31,.04]:[0,-.24,.03];
  const a=len(S0),b=len(S1),d=sub(mix(H0,target,f),O),u=unit(d),size=Math.max(.066,Math.min(a+b-.0004,len(d)));
  const x=(a*a-b*b+size*size)/(2*size);
  const old=unit(sub(H0,O)),oldOff=sub(E0,O),oldPole=unit(sub(oldOff,mul(old,dot(oldOff,old))));
  const endPole=leg?[k*.24,.02,1]:[k*.88,-.36,-.30];
  const bend=mix(oldPole,endPole,f);
  const elbow=add(add(O,mul(u,x)),mul(unit(sub(bend,mul(u,dot(u,bend)))),Math.sqrt(Math.max(0,a*a-x*x))));
  const hand=add(O,mul(u,size));
  const M=(old,a,b)=>{const q=forgeQuat(old);return mvQmul(mvSwing(unit(mvQrotV(q,a)),unit(b)),q);};
  W[U]=mvTRS(O,M(W[U],S0,sub(elbow,O)));
  W[L]=mvTRS(elbow,M(W[L],S1,sub(hand,elbow)));
  W[H]=mvTRS(hand,forgeSlerp(forgeQuat(W[H]),orient,f));
 }
 function low(M,parts){
  let y=Infinity;
  for(const p of parts){
   const [x,a,z]=p.c,[w,h,d]=p.s;
   y=Math.min(y,M[13]+M[1]*x+M[5]*a+M[9]*z-(Math.abs(M[1])*w+Math.abs(M[5])*h+Math.abs(M[9])*d)*.5);
  }
  return y;
 }
 function liftDagger(side,keep,b){
  const {jidx:I,W}=viewer,name=side==='L'?'Shard':'Blade',parts=b.gear.filter(p=>p.j===name),M=W[I[name]];
  if(!keep||low(M,parts)>=FLOOR)return;
  const H=W[I[side+'Hand']],at=pos(H);
  const spin=(delta,axis)=>{const q=mvQaxis(axis,delta),p=sub(at,mvQrotV(q,at));return mvTRS(p,q);};
  // This is a grip rotation, never a floating weapon offset.
  let best=null, smallest=Infinity;
  for(const axis of [[1,0,0],[0,0,1]])for(const direction of [-1,1]){
   for(let deg=4;deg<=72&&deg<smallest;deg+=4){const x=spin(deg*direction,axis);
    if(low(mvMul(x,M),parts)>=FLOOR){smallest=deg;best=x;break;}
   }
  }
  if(best){W[I[name]]=mvMul(best,M);W[I[side+'Hand']]=mvMul(best,H);}
 }
 mousePose=function(t,skipDrop=false){
  if(!active())return previous.apply(this,arguments);
  const b=memo(),{pose:P,jidx:I}=viewer;
  for(let i=0;i<P.length;i++){P[i].t=b.pose[i].t.slice();P[i].r=b.pose[i].r.slice();P[i].w=b.pose[i].w;}
  t=Math.max(0,Math.min(FINISH,t||0));viewer.amb=t;
  if(t===0||t===FINISH){viewer._fk(0);return;}
  const R=(n,x,y,z)=>{const v=P[I[n]].r;v[0]+=x;v[1]+=y;v[2]+=z;};
  const [x,y,z,rx,ry,rz]=track(k0,t),focus=pulse(.033,.13,.43,.73,t),
   wind=pulse(.085,.18,.208,.31,t),follow=pulse(.229,.329,.368,.56,t),
   turn=pulse(.148,.24,.347,.57,t),soft=pulse(.308,.387,.438,.69,t);
  const root=P[I.Root].t;root[0]+=x;root[1]+=y;root[2]+=z;
  R('Body',rx,ry,rz);
  R('Head',-rx*.70+3*soft,-ry*.74-3.5*focus,-rz*.57);
  R('EarL',-5*follow+4*wind,3*wind,-7*turn+4*soft);
  R('EarR',4*wind-5*soft,-3*wind,5*follow);
  R('Cape',-7*wind+17*follow,9*follow,-8*wind+15*follow);
  for(let n=0;n<6;n++)R('Tail'+n,(2+n)*wind-(5+n)*follow,(-9+n)*wind+(15+1.5*n)*soft,(2+n)*turn);
  R('RUpperArm',-8*wind-25*turn+3*soft,21*wind-26*follow,-14*wind-16*follow);
  R('RLowerArm',-17*wind-25*turn+3*soft,11*follow,5*wind);
  R('RHand',-20*turn-8*soft,13*wind+12*soft,-8*follow);
  R('Blade',-7*turn,0,-8*follow);
  R('Sheath',10*pulse(.023,.081,.620,.79,t),0,1.8*turn);
  R('CrystalPouchFlap',-62*pulse(.091,.118,.145,.191,t),0,0);
  viewer._fk(0);
  const W=viewer.W,body=W[I.Body], socket=W[I.Sheath];
  // The held blade opposes the throwing arm, parked towards the rear.
  // It cannot sweep through the dummy before the actual shuriken arrives.
  const braceRight=pulse(.023,.126,.467,.715,t);
  const bladeGrip=mvMul(forgeInverse(W[I.RHand]),W[I.Blade]);
  solve('R','Arm',vfxPoint(body,-.693,.195,-.128),mvQeuler(72,-8,-35),braceRight);
  W[I.Blade]=mvMul(W[I.RHand],bladeGrip);
  const grip=mvMul(socket,forgeInverse(b.relative));
  const dock=Math.max(pulse(.020,.070,.084,.112,t),pulse(.549,.622,.656,.719,t));
  const handAim=vfxPoint(body,...track(handKeys,t));
  const wrist=mvQmul(forgeQuat(body),mvQeuler(-22-46*wind+38*follow,16-45*wind+35*turn,38*wind-64*turn-12*soft));
  const drive=pulse(.0002,.028,.748,FINISH,t);
  solve('L','Arm',mix(handAim,pos(grip),dock),forgeSlerp(wrist,forgeQuat(grip),dock),drive);
  const sheath=t>=.076&&t<.642;
  W[I.Shard]=sheath?socket.slice():mvMul(W[I.LHand],b.relative);
  const footBlend=pulse(.001,.043,.746,FINISH,t);
  const step=pulse(.058,.181,.492,.667,t),toeLift=pulse(.058,.114,.117,.181,t)+.66*pulse(.492,.559,.568,.667,t);
  const [lx,,lz]=b.ankle[0],[qx,,qz]=b.ankle[1];
  for(const side of ['L','R']){
   const left=side==='L',roll=left?-13*toeLift:0,yaw=left?11:-13;
   const q=mvQeuler(roll,yaw,0),footParts=b.gear.filter(p=>p.j===side+'Foot');
   const ankleY=FLOOR-low(mvTRS([0,0,0],q),footParts)+(left?.067*toeLift:0);
   solve(side,'Leg',[left?lx+.046*step:qx,ankleY,left?lz+.152*step:qz-.04],q,footBlend);
  }
  liftDagger('R',true,b);
  liftDagger('L',!sheath,b);
 };
 window.mouseCanonMotion=Object.freeze({
  release:RELEASE, duration:FINISH, heldFrom:HOLD, dockAt:[.076,.642], active,
  palm(){const H=viewer.W[viewer.jidx.LHand];return vfxPoint(H,0,-.02,.04);},
  foot(side){const b=memo(),m=viewer.W[viewer.jidx[side+'Foot']];return {p:pos(m),y:low(m,b.gear.filter(p=>p.j===side+'Foot'))};}
 });
})();

}
