/*
 * Character Forge | Robin Hood R7 foot-contact locomotion
 * +Z forward / +Y up, velocity stated in scene units per second.
 * Contact is formulated in moving-root coordinates: putting rootTravel back
 * makes each heel/toe reference mathematically stationary throughout stance.
 */
export const WALK=Object.freeze({
 duration:1.2,speed:1.12,stance:.62,heelFlat:.15,toeBegin:.415,
 heel:-.144,toe:.27,heelAngle:-.214,toeAngle:.375,stepHeight:.135
});
const TAU=Math.PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),
  dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),length=a=>Math.hypot(...a),unit=(a,b=X)=>length(a)>1e-8?mul(a,1/length(a)):b;
const mix=(a,b,u)=>a+(b-a)*u;
const wrap=t=>t-Math.floor(t);
const curve=t=>{let u=clamp(t);return u*u*u*(10+u*(-15+6*u));};
const go=(t,a,b)=>curve((t-a)/(b-a));
const arch=t=>{let u=clamp(t),s=Math.sin(Math.PI*u);return s*s;};
export const project=(B,p)=>p.reduce((v,n,i)=>add(v,mul(B[i],n)),[0,0,0]);
function yaw(a){const c=Math.cos(a),s=Math.sin(a);return [[c,0,-s],Y,[s,0,c]]}
function pitchedFoot(y,p){
 const B=yaw(y),c=Math.cos(p),s=Math.sin(p);
 // Rotation about the transverse axis. Heel down = negative angle.
 return [B[0],add(mul(B[1],c),mul(B[2],s)),add(mul(B[1],-s),mul(B[2],c))];
}
function ik(base,target,L1,L2,pole){
 let d=sub(target,base),u=unit(d),D=clamp(length(d),Math.abs(L1-L2)+.002,L1+L2-.0015),real=add(base,mul(u,D));
 let v=unit(sub(pole,mul(u,dot(u,pole))),Z),near=(L1*L1-L2*L2+D*D)/(2*D),far=Math.sqrt(Math.max(0,L1*L1-near*near));
 return [add(base,add(mul(u,near),mul(v,far))),real];
}
function foot(side,g,hip,travel){
 const {stance,heelFlat,toeBegin,heel,toe,heelAngle,toeAngle,stepHeight,speed,duration}=WALK;
 const f=wrap(g+(side===1?0:.5)),s=clamp((f-stance)/(1-stance)),span=speed*duration,plant=f<stance;
 // Fix the sole's flat reference in the world. The swing eases between two
 // fixed marks without velocity discontinuity at either planting boundary.
 const flatZ=.5*span*stance-span*f+span*curve(s),swing=arch(s);
 const strike=f<heelFlat?heelAngle*(1-go(f,0,heelFlat)):f<toeBegin?0:toeAngle*go(f,toeBegin,stance);
 const pitch=plant?strike:s<.43?toeAngle*(1-go(s,0,.43)):s<.65?0:heelAngle*go(s,.65,1);
 const footYaw=side*.095+side*.046*swing,B0=yaw(footYaw),B=pitchedFoot(footYaw,pitch),pivot=pitch<0?heel:toe;
 const flat=[side*(.164+.036*swing),stepHeight*swing,flatZ],P=[0,0,pivot];
 const sole=add(flat,sub(project(B0,P),project(B,P)));
 const ankleGoal=add(sole,project(B,[-side*.009,.151,-.025])),[knee,ankle]=ik(hip,ankleGoal,.557,.558,[side*.19,.003,1]);
 return {
  side,hip,knee,ankle,sole,footYaw,footPitch:pitch,bootBasis:B,
  heelLift:pitch>0?Math.sin(pitch)*(toe-heel):0,plant,footPhase:f,
  contact:plant?{kind:pitch<0?'heel':pitch>0?'toe':'flat',point:project(B,P),local:add(sole,project(B,P)),world:add(add(sole,project(B,P)),[0,0,travel])}:null
 };
}
export function walkMotion(rank,t,base){
 const g=t/WALK.duration,p=wrap(g),travel=t*WALK.speed;
 const c=Math.cos(TAU*p),s=Math.sin(TAU*p),support=Math.cos(TAU*(p-.31));
 // The pelvis shifts onto the supporting leg, elevating only at mid-stance;
 // its axial turn is deliberately opposite the shoulder girdle.
 const neutralHip=1.191,hipX=.052*support,hipY=neutralHip+.031*Math.cos(2*TAU*(p-.305)),
       hipZ=-.009*Math.sin(2*TAU*(p-.185)),
       hipYaw=-.145*c-.016*s,hipRoll=-.050*support;
 const hips=[-1,1].map(side=>[hipX+side*.163*Math.cos(hipYaw),hipY+side*.163*Math.sin(hipRoll),hipZ-side*.163*Math.sin(hipYaw)]);
 const legs=[foot(-1,g,hips[0],travel),foot(1,g,hips[1],travel)];
 const torsoYaw=.127*c+.02*s,shoulderRoll=.035*support;
 const chestY=hipY-.007+.823,chestX=.60*hipX,chestZ=.031+hipZ*.55;
 const shx=.345*Math.cos(torsoYaw),shz=.345*Math.sin(torsoYaw),shy=.345*Math.sin(shoulderRoll);
 const LS=[chestX+shx,chestY+shy,chestZ-shz+.003],RS=[chestX-shx,chestY-shy,chestZ+shz+.007];
 // Unloaded right arm counter-swings. Leading left hand carries the bow with a
 // flexed elbow and much smaller travel, so it remains securely in the hand.
 const [LE,L]=ik(LS,[.474+.48*hipX,1.436+(hipY-neutralHip)+.015*s,.289-.052*c],.402,.36,[.31,-.85,.32]);
 const [RE,R]=ik(RS,[-.387+.67*hipX,1.312+(hipY-neutralHip)+.045*s,.069+.214*c],.402,.36,[-.23,-.81,-.40]);
 const elev=-.04+.013*s,azimuth=.39+.041*c,roll=-.33+.041*s-.017*c;
 const dir=unit([Math.cos(azimuth)*Math.cos(elev),Math.sin(elev),Math.sin(azimuth)*Math.cos(elev)]);
 const side=unit(cross(dir,Y),Z),V=unit(cross(side,dir),Y),up=unit(add(mul(V,Math.cos(roll)),mul(side,Math.sin(roll))),Y),B=unit(cross(dir,up),Z);
 const front=add(add(L,mul(up,.050)),mul(B,.093)),brace=add(front,mul(dir,-.23));
 const half=rank===3?.79:rank===2?.747:.70,back=-.113;
 const upper=add(add(front,mul(up,half)),mul(dir,back)),lower=add(add(front,mul(up,-half*.95)),mul(dir,back));
 return {...base,rank,pose:'walk',t,
   L,R,LS,RS,LE,RE,legs,breath:hipY-neutralHip,crouch:0,twist:torsoYaw,lean:.39,
   stride:.068*s,head:{yaw:.09+.029*s,pitch:.009*Math.cos(2*TAU*p),roll:-.006*support},
   body:{offset:[hipX,0,hipZ],hipYaw,hipRoll,torsoYaw,chestOffset:[chestX,chestY-1.9825,chestZ]},
   bow:{...base.bow,grip:L,front,upper,lower,up,lateral:B,direction:dir,brace,nock:brace,shaftTail:brace,shaftTip:add(brace,mul(dir,.99)),stringTension:0,pointOfAim:add(front,mul(dir,3))},
   shot:{...base.shot,visible:false,direction:dir,origin:front},
   leftFingers:{curl:.88,open:.10},rightFingers:{curl:.51,open:.30},
   locomotion:{rootTravel:travel,phase:p,speed:WALK.speed,axis:Z,cycle:WALK.duration}
 };
}
