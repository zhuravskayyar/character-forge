/*
 * Continuous Robin archery performance, independent of walk and game balance.
 * +X aims down the training lane. All three AA poses share a single cyclic
 * spline and a real arrow line that converges on the target plane.
 */
export const ARCHERY = Object.freeze({attackDuration:.9,attackRelease:.4,powerDuration:3,powerRelease:1.5,target:[2.884,2.3,.19],shaft:.99});
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],CYCLE=ARCHERY.attackDuration*3;
const min=(x,a,b)=>Math.max(a,Math.min(x,b)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),
 dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),unit=(a,backup=X)=>length(a)>1e-8?mul(a,1/length(a)):backup;
const blend=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),wrap=(t,n)=>t-n*Math.floor(t/n);
const gate=(t,a,b)=>{const u=min((t-a)/(b-a),0,1);return u*u*u*(10+u*(-15+6*u));};
function ik(base,target,L1,L2,pole){
 let d=sub(target,base),u=unit(d),D=min(length(d),Math.abs(L1-L2)+.002,L1+L2-.0015),real=add(base,mul(u,D));
 let v=unit(sub(pole,mul(u,dot(u,pole))),Z),near=(L1*L1-L2*L2+D*D)/(2*D),far=Math.sqrt(Math.max(0,L1*L1-near*near));
 return [add(base,add(mul(u,near),mul(v,far))),real];
}
// Timed keys: pelvis xyz · torso yaw/lean/roll · left grip xyz · bow roll.
// Cyclic boundary keys differ across the three actions, so each recovery
// transfers directly into the next draw instead of snapping to a base pose.
const AUTO=[
 [0,    -.038,1.099,.028, .22,.16,-.021,  .55,1.69,.351,-.290],
 [.105, -.017,1.111,.035, .28,.19,-.037,  .578,1.88,.364,-.165],
 [.215,  .057,1.145,.049, .36,.24,-.064,  .798,2.15,.296,-.097],
 [.4,    .085,1.163,.041, .38,.26,-.063,  .950,2.334,.250,-.088],
 [.476,  .073,1.155,.044, .415,.14,-.051, .912,2.334,.281,-.138],
 [.61,   .044,1.125,.049, .41,.20,-.041,  .777,2.049,.387,-.303],
 [.9,   -.064,1.097,.069, .39,.23,.041,   .570,1.718,.471,-.491],
 [1.01, -.073,1.057,.096, .47,.27,.078,   .592,1.714,.526,-.667],
 [1.14, -.013,1.080,.082, .56,.28,.101,   .752,2.058,.422,-.700],
 [1.3,   .044,1.104,.070, .58,.28,.100,   .882,2.234,.269,-.670],
 [1.38,  .055,1.105,.068, .61,.17,.078,   .847,2.234,.292,-.627],
 [1.52, -.015,1.070,.072, .53,.19,.020,   .672,1.995,.450,-.330],
 [1.8,   .031,1.044,.027, .27,.33,-.055,  .605,1.660,.334,-.016],
 [1.92,  .056,.998,.033,  .24,.39,-.080,  .633,1.640,.343,.124],
 [2.05,  .113,.942,.056,  .23,.50,-.086,  .780,1.828,.345,.216],
 [2.2,   .142,.914,.060,  .19,.59,-.068,  .958,2.042,.247,.222],
 [2.28,  .132,.922,.062,  .225,.48,-.098, .924,2.065,.273,.179],
 [2.46,  .066,.990,.053,  .275,.33,-.047, .693,1.82,.385,.011]
];
const Q=[
 [0,0,1.142,0, .04,.15,0, .616,1.627,.346,-.205],
 [.15,.042,1.122,.023, .16,.24,-.035, .618,1.716,.511,-.347],
 [.36,.136,1.029,.025, .44,.38,-.053, .629,1.980,.417,-.23],
 [.58,.190,.928,.031, .53,.48,-.093, .735,2.145,.375,.05],
 [.92,.214,.930,.030, .55,.49,-.110, .809,2.176,.316,.07],
 [1.23,.231,.919,.028, .58,.50,-.124, .890,2.195,.267,.068],
 [1.5,.251,.911,.023, .61,.54,-.135, .943,2.220,.233,.06],
 [1.59,.231,.949,.021, .51,.44,-.093, .934,2.211,.257,.013],
 [1.81,.190,.958,.024, .46,.32,-.069, .848,2.125,.354,-.032],
 [2.10,.126,1.044,.015, .27,.26,-.044, .687,1.983,.375,-.107],
 [2.46,.07,1.097,.012, .15,.20,-.014, .651,1.826,.379,-.195],
 [2.75,.012,1.135,.002, .055,.153,-.004, .628,1.657,.346,-.221]
];
function keyAt(keys,i,D){
 const n=keys.length,ix=((i%n)+n)%n,p=keys[ix];
 return [p[0]+Math.floor(i/n)*D,...p.slice(1)];
}
function spline(t,keys,D){
 const x=wrap(t,D);let i=keys.length-1;
 for(let k=0;k<keys.length-1;k++)if(x<keys[k+1][0]){i=k;break;}
 const [p,a,b,n]=[-1,0,1,2].map(j=>keyAt(keys,i+j,D)),span=b[0]-a[0],u=(x-a[0])/span,f=u*u,g=f*u;
 return a.slice(1).map((v,j)=>{
  let k=j+1,di=(b[k]-p[k])/(b[0]-p[0]),dj=(n[k]-a[k])/(n[0]-a[0]);
  return (2*g-3*f+1)*v +(g-2*f+u)*span*di +(-2*g+3*f)*b[k] +(g-f)*span*dj;
 });
}
function orient(direction,roll){
 const far=unit(cross(direction,Y),Z),V=unit(cross(far,direction),Y);
 const up=unit(add(mul(V,Math.cos(roll)),mul(far,Math.sin(roll))),Y);
 return [up,unit(cross(direction,up),Z)];
}
function aimed(L,roll){
 let d=unit(sub(ARCHERY.target,L)),up,lat,front;
 for(let n=0;n<10;n++){
  [up,lat]=orient(d,roll);
  front=add(add(L,mul(up,.050)),mul(lat,.093));
  d=unit(sub(ARCHERY.target,front));
 }
 return {d,up,lat,front};
}
const READY=[
 [.041,1.515,.413],
 [.018,1.521,.425],
 [.080,1.448,.419]
];
function shape(rank,pose,tt,base){
 const power=pose==='cast',variant=pose==='attack2'?1:pose==='attack3'?2:0,
  D=power?ARCHERY.powerDuration:ARCHERY.attackDuration,r=power?ARCHERY.powerRelease:ARCHERY.attackRelease,t=min(tt,0,D),age=t-r;
 const [hx,hy,hz,twist,lean,chRoll,Lx,Ly,Lz,roll]=spline(power?t:variant*D+t,power?Q:AUTO,power?D:CYCLE);
 const weight=power?gate(t,.025,.62)*(1-gate(t,1.64,2.82)):gate(t,.01,.23)*(1-gate(t,.43,.84));
 const hipYaw=.28*twist,chestX=.73*hx,chestY=hy+.824,chestZ=.021+hz*.61;
 const shx=.345*Math.cos(twist),shz=.345*Math.sin(twist);
 const LS=[chestX+shx,chestY+.345*Math.sin(chRoll),chestZ-shz*.77+.051*weight],
       RS=[chestX-shx,chestY-.345*Math.sin(chRoll)-.014*weight,chestZ+shz*.77+.055*weight];
 const clearChord=variant===2?gate(t,.319,.433)*(1-gate(t,.491,.612)):0;
 const [LE,L]=ik(LS,[Lx,Ly,Lz],.402,.36,[.16,-1,.27-1.10*clearChord]);
 const {d,up,lat,front}=aimed(L,roll),brace=add(front,mul(d,-.23));
 const bowWrist=add(add(L,mul(d,-.148)),mul(lat,.070));
 const aimCurve=power?gate(t,.07,.63)*(1-gate(t,1.82,2.68)):gate(t,.022,.216)*(1-gate(t,.47,.86));
 const gripTime=power?.346:[.126,.138,.150][variant];
 const draw=power?gate(t,gripTime,1.483):gate(t,gripTime,[.382,.366,.382][variant]);
 const charge=power?.9:[.876,.824,.894][variant];
 // Solve reachable interval of the draw-hand sphere on the bow's target line.
 // Its IK never needs to displace the nock or pull the arrow off the riser.
 const v=sub(front,RS),dp=dot(v,d),f2=Math.max(0,dot(v,v)-dp*dp),rad=.752;
 const edge=Math.sqrt(Math.max(0,rad*rad-f2));
 const drawDist=min(.23+(charge-.23)*draw,Math.max(.23,dp-edge),Math.min(1.02,dp+edge));
 const loadedPoint=add(front,mul(d,-drawDist));
 const carryStart=power?[-.187,1.504,.407]:READY[variant],
       carryEnd=power?carryStart:READY[(variant+1)%3];
 // Fast flick of index/middle fingers downwind, then a short shoulder-held
 // breath and cheek follow-through before preparing the next release.
 const arc=power?gate(t,0,.33):gate(t,0,gripTime);
 let Rgoal;
 if(t<=r){
  Rgoal=blend(carryStart,loadedPoint,arc);
  const reach=4*arc*(1-arc);
  Rgoal=add(Rgoal,[.020*reach,.035*reach,.079*reach]);
 }else{
  const snap=gate(age,0,power?.117:.077);
  const off=(1-gate(age,power?.115:.065,power?.62:.273))*snap;
  Rgoal=add(loadedPoint,add(mul(d,-off*(power?.205:.157)),mul(lat,off*.068)));
  Rgoal[1]+=off*.038;
  Rgoal=blend(Rgoal,carryEnd,gate(age,power?.18:.057,power?1.34:.5));
 }
 // A continuous small cyclic path exists even across the blend endpoint.
 const cyc=Math.sin(2*Math.PI*t/D);
 if(t<gripTime||age>0){
   const f=t<gripTime?(1-arc):gate(age,power?.18:.057,power?1.34:.5);
   Rgoal=add(Rgoal,[.017*f*cyc,.019*f*cyc,.010*f*cyc]);
 }
 const [RE,R]=ik(RS,Rgoal,.402,.36,[-.88,.21+.2*draw*(1-gate(age,.075,power?1.18:.45)),.50]);
 const linked=t>=gripTime;
 let nock=t<gripTime?blend(brace,R,gate(t,gripTime-.035,gripTime)):R;
 const recoil=age>0?(1-Math.exp(-age/.018))**2*Math.exp(-age/(power?.16:.085)):0;
 if(age>=0){
  const snap=gate(age,0,.028);
  nock=blend(loadedPoint,brace,snap);
  if(age>.028){
   const wave=Math.sin((age-.028)*144)*Math.exp(-(age-.028)*26)*.021;
   nock=add(nock,mul(d,wave));
  }
 }
 const tension=age>=0?draw*(1-gate(age,0,.048)):draw;
 const half=(rank===3?.79:rank===2?.747:.70)*(1-.042*tension),back=-.113-.106*tension;
 const upper=add(add(front,mul(up,half)),mul(d,back)),lower=add(add(front,mul(up,-half*.95)),mul(d,back));
 const shaftDirection=unit(sub(front,nock),d);
 const shaftTip=add(nock,mul(shaftDirection,ARCHERY.shaft));
 const legs=base.legs.map(leg=>{
  const side=leg.side,lead=side===1,sole=leg.sole;
  const hip=[hx+side*.163*Math.cos(hipYaw),hy+side*.038*Math.sin(chRoll),hz-side*.163*Math.sin(hipYaw)];
  const ankleGoal=add(sole,[-.021,.151,-.017]),[knee,ankle]=ik(hip,ankleGoal,.557,.558,[lead?.61:.24,.017,1]);
  return {...leg,hip,knee,ankle};
 });
 const targetYaw=Math.atan2(d[0],d[2]),targetPitch=-Math.asin(d[1]);
 const look=power?gate(t,.10,.59)*(1-gate(t,1.76,2.69)):gate(t,.015,.218)*(1-gate(t,.469,.868));
 const carryLook=power?.22:([.36,.52,.45][variant]+([.52,.45,.36][variant]-[.36,.52,.45][variant])*gate(t,.42,D));
 const head={yaw:carryLook+(targetYaw*.92-carryLook)*look,pitch:targetPitch*.55*look-.034*weight,
  roll:chRoll*.24-(power?.029:.011)*weight};
 return {...base,rank,pose,t:tt,L,R,LS,RS,LE,RE,legs,head,aim:aimCurve,pull:tension,crouch:1.16-hy,twist,lean,releaseKick:recoil,
  body:{offset:[hx,0,hz],hipYaw,torsoYaw:twist,chestOffset:[chestX,chestY-1.9825,chestZ]},
  bowWrist,leftFingers:{curl:.88,open:.10},rightFingers:{curl:.44+.5*draw-.51*recoil,open:.12+.88*recoil},
  bow:{grip:L,front,upper,lower,up,lateral:lat,direction:d,brace,nock,shaftTail:nock,shaftTip,stringTension:tension,pointOfAim:ARCHERY.target},
  trace:{r,age,linked,power,t,D,shaftDirection}
 };
}
export function shotMotion(rank,pose,t,legacy){
 const base=legacy(rank,pose,t),q=shape(rank,pose,t,base),{r,age,linked,power,shaftDirection}=q.trace;
 const speed=power?12:5,released=age>=0,at=released?shape(rank,pose,r-1e-9,legacy(rank,pose,r-1e-9)):q;
 const d=released?at.trace.shaftDirection:shaftDirection,origin=at.bow.shaftTip;
 if(released){
  q.bow.shaftTip=add(origin,mul(d,age*speed));q.bow.shaftTail=add(q.bow.shaftTip,mul(d,-ARCHERY.shaft));
 }
 q.shot={released,visible:linked&&(!released||age<(power?.56:.41)),releaseTime:r,secondsSinceRelease:age,origin,direction:d,speed};
 return q;
}
