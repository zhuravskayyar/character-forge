/* Skeletal utilities for R14's newly authored claws. No motion is defined
   here. +Z forward; lower-arm length uses the actual curled nail centroid. */
import {clawTipCenter} from './claw-contact-r9.js?forgeRev=e7ec9d847c463fd99c8b';
export const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],RAD=Math.PI/180;
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]);
export const mul=(a,n)=>a.map(v=>v*n),mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
export const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const length=a=>Math.hypot(...a),unit=(a,b=Z)=>length(a)>1e-8?mul(a,1/length(a)):b;
export const proj=(a,b,f)=>unit(sub(a,mul(b,dot(a,b))),f);
export const at=(A,v)=>A.reduce((q,a,i)=>add(q,mul(a,v[i])),[0,0,0]),inv=(A,v)=>A.map(a=>dot(a,v)),rel=(A,B)=>B.map(a=>inv(A,a));
export const bs=m=>[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]],pos=m=>[m[12],m[13],m[14]];
export const turn=(u,axis,a)=>add(add(mul(u,Math.cos(a)),mul(cross(axis,u),Math.sin(a))),mul(axis,dot(axis,u)*(1-Math.cos(a))));
export const angle=(a,b,axis)=>Math.atan2(dot(axis,cross(a,b)),dot(a,b));
export const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*u*(10+u*(-15+6*u));};
export const lobe=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
export function rig(r){
 const [x,y,z]=r.map(v=>v*RAD),sx=Math.sin(x),cx=Math.cos(x),sy=Math.sin(y),cy=Math.cos(y),sz=Math.sin(z),cz=Math.cos(z);
 return [[cy*cz,cx*sz+sx*sy*cz,sx*sz-cx*sy*cz],[-cy*sz,cx*cz-sx*sy*sz,sx*cz+cx*sy*sz],[sy,-sx*cy,cx*cy]];
}
export function eul([x,y,z]){
 const b=Math.asin(clamp(z[0],-1,1));
 if(Math.abs(Math.cos(b))<1e-7)return [Math.atan2(x[1],y[1])*Math.sign(b)/RAD,b/RAD,0];
 return [Math.atan2(-z[1],z[2])/RAD,b/RAD,Math.atan2(-y[0],x[0])/RAD];
}
// Bounded cubic gives non-stalling velocity through monotone motion keys.
const slope=(a,b)=>a*b<=0?0:2*a*b/(a+b);
export function track(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);
 if(t>=keys.at(-1)[0])return keys.at(-1).slice(1);
 let i=1;while(t>keys[i][0])i++;
 const A=keys[i-1],B=keys[i],O=keys[i-2]??A,P=keys[i+1]??B,d=B[0]-A[0],u=(t-A[0])/d,u2=u*u,u3=u2*u;
 return A.slice(1).map((a,k)=>{k++;const b=B[k],dv=(b-a)/d,m0=O===A?0:slope((a-O[k])/(A[0]-O[0]),dv),m1=P===B?0:slope(dv,(P[k]-b)/(P[0]-B[0]));return (2*u3-3*u2+1)*a+(u3-2*u2+u)*d*m0+(-2*u3+3*u2)*b+(u3-u2)*d*m1;});
}
function bone(y,z=Z){
 const x=unit(cross(y,z),X);return [x,y,unit(cross(x,y),z)];
}
const joint=(v,n)=>v.pose[v.jidx[n]];
export function seedAction(viewer){
 const J=viewer.jidx,v={feet:{},arms:{},head:bs(viewer.W[J.Head]),pose:{}};
 for(const n of Object.keys(J))v.pose[n]={r:[...joint(viewer,n).r],t:[...joint(viewer,n).t]};
 for(const h of ['R','L']){
  const S=viewer.W[J[h+'UpperArm']],F=viewer.W[J[h+'LowerArm']],A=viewer.W[J[h+'Foot']],K=viewer.W[J[h+'LowerLeg']],H=viewer.W[J[h+'UpperLeg']],
   sh=pos(S),el=pos(F),U=bs(S),L=bs(F),tip=add(el,at(L,clawTipCenter(h,viewer.hands[h]))),
   ray=unit(sub(tip,sh)),u=unit(sub(el,sh)),f=unit(sub(tip,el)),hinge=unit(cross(u,f),X),
   projected=proj(L[0],f,hinge),hip=bs(viewer.W[J.LowerTorso]),localRay=unit(inv(hip,sub(pos(A),pos(H)))),knee=inv(hip,sub(pos(K),pos(H)));
  v.feet[h]={anchor:pos(A),world:bs(A),pole:proj(knee,localRay,Z),localUpper:bs(H),localLower:bs(K)};
  v.arms[h]={tip,ray,pole:proj(u,ray,Y),humeralRoll:angle(hinge,U[0],u),axial:angle(hinge,projected,f),hands:{...viewer.hands[h]}};
 }
 return v;
}
const rise=(t,a,b)=>t>=b||t<=a?0:Math.sin(Math.PI*(t-a)/(b-a))**2;
export function placePaws(viewer,seed,t,step={}){
 const P=n=>joint(viewer,n),m=viewer.W[viewer.jidx.LowerTorso],hips=bs(m),origin=pos(m),result={};
 for(const side of ['R','L']){
  const s=side==='R'?-1:1,home=seed.feet[side],B0=home.anchor,F0=home.world;
  const route=step[side]??(step.side===side?step:null),{lift=.12,plant=.31,returnLift=.67,returnPlant=.89,travel=[0,0,0],liftHeight=.21,returnHeight=.16,tilt=.075}=route??{};
  const q=route?ease(t,lift,plant)*(1-ease(t,returnLift,returnPlant)):0;
  const f=route?rise(t,lift,plant):0,b=route?rise(t,returnLift,returnPlant):0,riseY=f*liftHeight+b*returnHeight;
  const pitch=f?tilt*f*Math.cos(Math.PI*(t-lift)/(plant-lift)):b?-tilt*b*Math.cos(Math.PI*(t-returnLift)/(returnPlant-returnLift)):0;
  const B=add(add(B0,mul(travel,q)),[0,riseY,0]),FV=[F0[0],turn(F0[1],F0[0],pitch),turn(F0[2],F0[0],pitch)],U=P(side+'UpperLeg'),L=P(side+'LowerLeg'),F=P(side+'Foot');
  const O=add([s*.6,0,0],U.t),V=inv(hips,sub(B,origin)),ray=unit(sub(V,O)),d=clamp(length(sub(V,O)),.604,2.397);
  const p=proj(home.pole,ray,Z),k=(.9*.9-1.5*1.5+d*d)/(2*d),j=Math.sqrt(Math.max(0,.9*.9-k*k)),E=add(O,add(mul(ray,k),mul(p,j))),
   up=bone(unit(sub(O,E),Y)),lo=bone(unit(sub(E,V),Y));
  const edge=route?.edge??1,ur=eul(up),lr=eul(rel(up,lo)),fr=eul(rel(lo,rel(hips,FV)));
  U.r=edge<1?mix(seed.pose[side+'UpperLeg'].r,ur,edge):ur;
  L.r=edge<1?mix(seed.pose[side+'LowerLeg'].r,lr,edge):lr;
  F.r=edge<1?mix(seed.pose[side+'Foot'].r,fr,edge):fr;
  result[side]={anchor:B,travel:q,height:riseY,stance:riseY<1e-8};
 }
 viewer.actionFeet=result;
 return result;
}
export function reachNails(viewer,seed,side,{point,pole,twist=0,blend=1,swivel=null,advance=[0,0,0],hands,limit=139}){
 const J=viewer.jidx,ar=seed.arms[side],uP=joint(viewer,side+'UpperArm'),fP=joint(viewer,side+'LowerArm');
 const chest=bs(viewer.W[J.UpperTorso]),upper=viewer.W[J[side+'UpperArm']],shoulder=add(pos(upper),at(chest,advance)),
  anchor=clawTipCenter(side,hands??viewer.hands[side]),dist=length(anchor),distal=unit(anchor),raw=sub(point,shoulder),a=length(raw),ray=unit(raw),
  A=.84,physical=Math.acos(clamp(-distal[1],-1,1)),flex=limit*RAD-physical,
  d=clamp(a,Math.sqrt(Math.max(.01,A*A+dist*dist+2*A*dist*Math.cos(flex))),A+dist-.045),
  e=(A*A-dist*dist+d*d)/(2*d),width=Math.sqrt(Math.max(0,A*A-e*e)),
  swingAxis=cross(ar.ray,ray),swingCos=clamp(dot(ar.ray,ray),-1,1),
  carried=swingCos>-1+1e-5?add(add(ar.pole,cross(swingAxis,ar.pole)),mul(cross(swingAxis,cross(swingAxis,ar.pole)),1/(1+swingCos))):ar.pole,
  bend=swivel===null?proj(mix(ar.pole,pole??ar.pole,blend),ray,ar.pole):unit(turn(proj(carried,ray,ar.pole),ray,swivel*RAD),ar.pole),
  E=add(shoulder,add(mul(ray,e),mul(bend,width))),u=unit(sub(E,shoulder),Y),f=unit(sub(add(shoulder,mul(ray,d)),E),Z),
  hinge=unit(cross(u,f),X),uy=mul(u,-1),ux=turn(hinge,u,ar.humeralRoll),uz=unit(cross(ux,uy),Z),
  fx=turn(hinge,f,ar.axial+twist*RAD),fz=unit(cross(fx,f),Z),lx=proj(X,distal,X),lz=unit(cross(lx,distal),Z),
  apply=q=>add(add(mul(fx,dot(q,lx)),mul(f,dot(q,distal))),mul(fz,dot(q,lz))),
  UB=[ux,uy,uz],LB=[apply(X),apply(Y),apply(Z)];
 uP.t=add(uP.t,advance);uP.r=eul(rel(chest,UB));fP.r=eul(rel(UB,LB));
 return {offset:advance,reachCorrection:d-a,actual:add(shoulder,mul(ray,d)),chamber:blend};
}
