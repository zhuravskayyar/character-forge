/* Okh 42 · hand-authored looping performance. +Z forward; anatomical R is -X.
   The cane and each ankle have absolute stage targets solved through the approved
   shoulder/elbow and hip/knee chains. This avoids feet/hand sliding while weight moves. */
import {castLayout} from './cast-layout.js?forgeRev=2daea88073544ce678d5';
export const durations=Object.freeze({idle:3.60,walk:1.52,attack:1.84,cast:3.40});
export const portalCenters=Object.freeze([[0,0],[-1.60,-.65],[1.50,-.45]]);
const A=3.141592653589793,TAU=2*A, v=(x=0,y=0,z=0)=>[x,y,z], plus=(a,b)=>a.map((x,i)=>x+b[i]), minus=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=a=>Math.hypot(...a), unit=a=>mul(a,1/(norm(a)||1)), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], lim=(x,a,b)=>Math.max(a,Math.min(x,b)), mod=(a,b)=>(a%b+b)%b, smooth=x=>(x=lim(x,0,1))*x*(3-2*x), mix=(a,b,t)=>a+(b-a)*t;
const id=[0,0,0,1], inv=q=>[-q[0],-q[1],-q[2],q[3]], prod=(p,q)=>[p[3]*q[0]+p[0]*q[3]+p[1]*q[2]-p[2]*q[1],p[3]*q[1]-p[0]*q[2]+p[1]*q[3]+p[2]*q[0],p[3]*q[2]+p[0]*q[1]-p[1]*q[0]+p[2]*q[3],p[3]*q[3]-p[0]*q[0]-p[1]*q[1]-p[2]*q[2]];
function quat(e){let [x,y,z]=e.map(a=>a*.5),sx=Math.sin(x),cx=Math.cos(x),sy=Math.sin(y),cy=Math.cos(y),sz=Math.sin(z),cz=Math.cos(z);return [sx*cy*cz+cx*sy*sz,cx*sy*cz-sx*cy*sz,cx*cy*sz+sx*sy*cz,cx*cy*cz-sx*sy*sz]}
function euler(q){let [x,y,z,w]=q,sy=lim(2*(w*y+x*z),-1,1);return Math.abs(sy)>.9999999?[Math.atan2(2*(y*z+x*w),1-2*(x*x+z*z)),Math.asin(sy),0]:[Math.atan2(2*(x*w-y*z),1-2*(x*x+y*y)),Math.asin(sy),Math.atan2(2*(z*w-x*y),1-2*(y*y+z*z))]}
function rot(q,vv){const t=mul(cross(q,vv),2);return plus(vv,plus(mul(t,q[3]),cross(q,t)))}
function fromTo(a,b){a=unit(a);b=unit(b);let w=dot(a,b)+1;if(w<1e-8){const k=unit(cross(a,Math.abs(a[0])<.9?[1,0,0]:[0,1,0]));return [...k,0]}let c=cross(a,b),n=Math.hypot(...c,w);return [c[0]/n,c[1]/n,c[2]/n,w/n]}
const g=(x,y,z)=>[x*.0365,(y+.5)*.0365,z*.0365];
const P={pelvis:g(0,34,-1),spine:g(0,46,-1.5),head:g(0,63,0),shoulderR:g(-15.5,57,-1),elbowR:g(-22.8,47,2),wristR:g(-26.1,45.4,9.1),shoulderL:g(15.5,57,-1.7),elbowL:g(22.8,46,0),wristL:g(25.4,36.4,6.1),hipR:g(-8.9,29,-1),kneeR:g(-10,19,1),ankleR:g(-10.4,8,1.9),hipL:g(8.9,29,-1),kneeL:g(10,19,-2.3),ankleL:g(10.4,8,-1.3),staff:[-28.9*.0365,0,10*.0365]};
function posed(root,base,q,p){return plus(root,rot(q,minus(p,base)))}
function chains(pose){
 const pelvis={r:quat(pose.pelvis),p:plus(P.pelvis,[pose.rootX,pose.rootY,pose.rootZ])},spine={r:prod(pelvis.r,quat(pose.spine)),p:posed(pelvis.p,P.pelvis,pelvis.r,P.spine)};
 return {pelvis,spine};
}
// Two-link solution with explicit anatomical pole. Zero rotations are bind-pose XYZ.
function solve(pose,par,parName,upper,bend,end,target,pole,orient){
 const origin=posed(par.p,P[parName],par.r,P[upper]), U=minus(P[bend],P[upper]),D=minus(P[end],P[bend]),L1=norm(U),L2=norm(D);
 let line=minus(target,origin),l=norm(line),n=unit(line),d=lim(l,Math.abs(L1-L2)+.00003,L1+L2-.00003);
 let vPole=unit(minus(pole,mul(n,dot(pole,n))));
 if(end==='wristR'){
   // Prefer an elbow plane consistent with the direction of the held object, but
   // never pull the elbow across the body merely to line up the wrist.
   let toward=mul(rot(quat(orient),D),-1), q=minus(toward,mul(n,dot(n,toward)));
   let w=Math.min(.92,.10+.83*Math.max(0,Math.abs(orient[0]),Math.abs(orient[2]))+.34*Math.max(0,.37-d));
   if(norm(q)>.0005){let vq=unit(q);w*=.70+.30*smooth((dot(vPole,vq)+.9)*1.0);vPole=unit(plus(mul(vPole,1-w),mul(vq,w)));}
 }
 let a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));
 const toJoint=plus(mul(n,a),mul(vPole,h)),toEnd=minus(mul(n,d),toJoint);
 const qu=fromTo(U,rot(inv(par.r),toJoint)),wup=prod(par.r,qu),qb=fromTo(D,rot(inv(wup),toEnd)),wlow=prod(wup,qb);
 let fore=qb,wrist=prod(inv(wlow),quat(orient));
 if(end==='wristR'){
   // Distribute pronation along the lower arm, not through the hand joint alone.
   let axis=unit(D),s=dot(axis,wrist),angle=2*Math.atan2(s,wrist[3]);
   if(angle>A)angle-=TAU;else if(angle< -A)angle+=TAU;
   let t=.5*lim(angle*.72,-.74,.74),tw=[...mul(axis,Math.sin(t)),Math.cos(t)];
   fore=prod(qb,tw);wrist=prod(inv(tw),wrist);
 }
 pose[upper]=euler(qu);pose[bend]=euler(fore);pose[end]=euler(wrist);
 return {error:Math.abs(l-d),end:plus(origin,mul(n,d))};
}
// Shape-preserving Hermite through authored pose extremes; monotonic tangent
// between passing poses avoids the telltale pause at every intermediate key.
function curve(keys,t){
 let i=0;while(i+2<keys.length&&keys[i+1][0]<t)i++;
 const a=keys[i],b=keys[i+1],before=keys[i-1]||a,after=keys[i+2]||b,h=b[0]-a[0],u=lim((t-a[0])/h,0,1),uu=u*u,uuu=uu*u;
 const tangent=(a,b)=>a*b<=0?0:2*a*b/(a+b);return a.slice(1).map((val,k)=>{k++;const d=(b[k]-val)/h,dp=before===a?0:(val-before[k])/(a[0]-before[0]),dn=after===b?0:(after[k]-b[k])/(after[0]-b[0]);return (2*uuu-3*uu+1)*val+(uuu-2*uu+u)*h*tangent(dp,d)+(-2*uuu+3*uu)*b[k]+(uuu-uu)*h*tangent(d,dn)});
}
function foot(phase){
 const P=.61; // 61% grounded: readable double support at weight transfer.
 const travel=.285;let z,y=0,pitch=0;
 if(phase<=P){z=travel*(.5-phase/P);}
 else {const t=(phase-P)/(1-P),q=TAU*t;z=travel*(-.5+t-Math.sin(q)/TAU/P);const arc=Math.sin(A*t)**2;y=.110*arc;pitch=.12*arc*Math.cos(A*t);}
 return {z,y,pitch};
}
function staffWalk(phase){
 const planted=.60,d=.275; let z,y;
 if(phase<planted){z=d*(.5-phase/planted);y=0;}else{const t=(phase-planted)/(1-planted);z=d*(-.5+t-Math.sin(TAU*t)/TAU/planted);y=.145*Math.sin(A*t)**2;}
 return {z,y};
}
// Two attacks share the same final guard and hit schedule. Hand targets are in
// stage space, NOT offsets on an animated forearm. The weapon cannot slide out
// of the closed grip. Degrees describe the head of the cane around the wrist.
const ATTACK_IMPACT=.615;
const attackVariants=[
 {name:'sweep',keys:[
 // u      root X   fall    root Z  hips° chest° lean°   lift-leading arm   wrist X/Y/Z                head yaw° tilt° roll°
 [0,         0,      0,       0,      0,     0,     0,     0,                -.953,1.675,.332,          0,  1, 0],
 [.12,      -.034,  -.044,   -.025,  -6,   -10,    -4,    .23,              -1.00,1.72,.20,          -38,  5, -10],
 [.29,      -.095,  -.096,   -.073, -12,   -26,    -8,    .61,              -.99,1.67,-.20,        -155, 32, -14],
 [.43,      -.122,  -.147,   -.082, -20,   -31,    -9,    .96,              -.96,1.67,-.29,        -129, 72, -.5],
 [.515,     -.051,  -.181,    .008,   7,     3,     2,    .88,              -.91,1.77,.57,          -116, 87,  11],
 [.566,      .045,  -.198,    .116,  12,    11,    11,    .61,              -.88,1.65,.88,          -28, 91,  12],
 [.615,      .147,  -.225,    .235,  32,    23,    20,    .30,              -.70702,1.54,.91078,     70, 96,  -3],
 [.655,      .152,  -.228,    .232,  28,    19,    16,    .20,              -.71,1.55,.95,           82, 99, -10],
 [.76,       .134,  -.161,    .197,  19,    14,    11,    .12,              -.72,1.66,.92,           55, 71,  -4],
 [.88,       .047,  -.069,    .072,   7,     7,     4,    .06,              -.91,1.72,.44,           16, 22,   3],
 [1,         0,      0,       0,      0,     0,     0,     0,                -.953,1.675,.332,          0,  1, 0],
 ]},
 {name:'smash',keys:[
 [0,         0,      0,       0,      0,     0,     0,     0,                -.953,1.675,.332,          0,  1, 0],
 [.14,      -.029,  -.035,   -.019,  -4,    -7,    -7,    .21,              -.98,1.89,.34,          -33,  5, -5],
 [.29,      -.065,  -.062,   -.067, -10,   -14,   -15,    .58,              -.94,2.13,.09,         -150, 22,-10],
 [.43,      -.079,  -.115,   -.089, -16,   -20,   -20,    .94,              -.89,2.14,-.095,         -136, 35, -8],
 [.515,     -.049,  -.162,   -.031,   6,     2,    -8,    .93,              -.95,2.17,.41,         -145, 15,  7],
 [.56,       .045,  -.219,    .076,   8,     9,     7,    .73,              -.92,2.03,.68,           18, 30, 13],
 [.615,      .122,  -.275,    .222,  23,    18,    30,    .28,              -.62164,1.69,.95128,     72,108, 13],
 [.665,      .123,  -.282,    .240,  24,    17,    34,    .16,              -.63,1.57,.96,           75,123, 13],
 [.76,       .120,  -.198,    .188,  18,    12,    18,    .09,              -.70,1.68,.92,           53, 70,  5],
 [.89,       .041,  -.063,    .055,   5,     5,     5,    .05,              -.90,1.75,.41,           20, 20,  2],
 [1,         0,      0,       0,      0,     0,     0,     0,                -.953,1.675,.332,          0,  1, 0],
 ]}
];
const rad=x=>x*(A/180), staffTip=g(-27.9,83.5,10.4), amberOffset=minus(staffTip,P.wristR);
const caneAim=(azimuth,inclination,roll)=>{
 let az=rad(azimuth),inc=rad(inclination),tw=rad(roll)*.5;
 const aim=[Math.sin(inc)*Math.sin(az),Math.cos(inc),Math.sin(inc)*Math.cos(az)], axis=unit(amberOffset);
 return prod(fromTo(axis,aim),[...mul(axis,Math.sin(tw)),Math.cos(tw)]);
};
function attackTip(keys,u){
 const a=curve(keys,u),q=caneAim(a[10],a[11],a[12]);
 return plus(a.slice(7,10),rot(q,amberOffset));
}
export const strikes=Object.freeze(Object.fromEntries(attackVariants.map(({name,keys})=>{
 const u=ATTACK_IMPACT,point=attackTip(keys,u),direction=unit(minus(attackTip(keys,u+.008),attackTip(keys,u-.008)));
 return [name,Object.freeze({variant:name,phase:u,time:u*durations.attack,anchor:'staffAmber',point:Object.freeze(point),direction:Object.freeze(direction)})];
})));
// Prayer → descent → breach → weighted catch. Columns: pelvis drop, torso
// inclination, cervical bow, prayer hand, arm opening, tuck, cane lift.
// Values are relative to the portal surface; baseY moves the entire rig.
const castKeys=[
 [0,     0,     0,     0,     0,    0,   0,   0],
 [.055, -.016, .045,  .075,  .23,   0,   0,   0],
 [.135, -.068, .135,  .295,  .84,   0,   0,   0],
 [.205, -.104, .210,  .405, 1,      0,   0,   0],
 [.265, -.107, .220,  .414, 1,      0,   0,   0],
 [.32,  -.145, .230,  .335,  .90, .10,   0,   0],
 [.405, -.205, .250,  .180,  .57, .22, .40, .045],
 [.52,  -.205, .250,  .180,  .57, .22, .40, .045],
 [.584, -.137, .120, -.095,  .28, .52, .69, .14],
 [.641, -.024,-.115, -.240,  .04, 1,   1,   .23],
 [.685, -.052,-.030, -.170,  0,    .87, .62, .18],
 [.729, -.118, .080, -.110,  0,    .58, .12, .09],
 [.749, -.205, .185, -.038,  0,    .49, 0,   .035],
 [.777, -.250, .235,  .045,  0,    .41, 0,   0],
 [.839, -.126, .125,  .065,  0,    .19, 0,   0],
 [.927, -.024, .023,  .006,  0,    .045,0,   0],
 [1,     0,     0,     0,     0,    0,   0,   0]
];
// Crossing the stage plane acts as a reveal, not a held pose followed by
// instant translation. At touchdown the soles lock as the hips compress.
const castHeight=[
 [0,0],[.32,0],[.355,-.55],[.400,-2.62],[.44,-4.5],[.56,-4.5],
 [.583,-2.16],[.604,-.44],[.624,.235],[.650,.51],[.663,.535],
 [.691,.455],[.721,.219],[.741,0],[1,0]
];
function blendRotation(from,to,t){
 const a=quat(from),b=quat(to),sgn=dot(a,b)+a[3]*b[3]<0?-1:1;
 const q=a.map((n,k)=>mix(n,b[k]*sgn,t)),n=Math.hypot(...q)||1;return euler(q.map(v=>v/n));
}
export function sampleOkhMotion(clip,timeSeconds=0,seed){
 if(!Object.hasOwn(durations,clip))clip='idle'; let time=Number.isFinite(timeSeconds)?timeSeconds:0;
 const cycle=Math.floor(time/durations[clip]),u=mod(time,durations[clip])/durations[clip], a=TAU*u,sa=Math.sin(a),ca=Math.cos(a);
 const cast=clip==='cast',layout=cast?castLayout(cycle,seed):null;
 const entryIndex=cast?layout.entryIndex:mod(cycle,2)?2:0,exitIndex=cast?layout.exitIndex:2-entryIndex;
 const centers=cast?layout.portalCenters:portalCenters,hidden=cast&&u>=.44&&u<.56;
 let p={rootX:0,rootY:-.023,rootZ:0,pelvis:v(),spine:v(),head:v(),shoulderL:v(),elbowL:v(),wristL:v()};
 let baseY=0,stageX=0,stageZ=0,staffEuler=v(.015,0,.02),staffSole=P.staff.slice(),gripTarget=null,feet={},reach=0,actualFootRoll={},strike=null;
 for(let side of ['L','R'])feet[side]={y:0,z:0,pitch:0};
 if(clip==='idle'){
  p.spine=v(.016+.026*sa,.050*sa,.009*sa);p.head=v(-.02-.015*sa,-.10*sa,.018*Math.sin(a+.6));p.pelvis=v(.006*sa,-.02*sa,.006*sa);
  p.shoulderL=v(-.028*sa,0,.012*ca);p.elbowL=v(-.055-.028*sa,0,.015);staffEuler=v(.015+.014*sa,.008*sa,.02+.010*sa);
 } else if(clip==='walk'){
  const half=Math.cos(a*2);p.rootX=.052*Math.sin(a+.21);p.rootY=-.055-.028*half;p.rootZ=.013*Math.sin(2*a);
  p.pelvis=v(.017+.017*half,.064*ca,-.042*sa);p.spine=v(.055-.020*half,-.114*ca,.038*sa);
  p.head=v(-.040+.014*Math.sin(a*2+.32),.040*ca,-.017*sa);
  feet.R=foot(u);feet.L=foot(mod(u+.5,1));
  p.shoulderL=v(.18*ca-.040,-.04*sa,-.025+.055*sa);p.elbowL=v(-.08-.105*Math.max(0,-ca),0,.020);
  const c=staffWalk(mod(u+.5,1));staffSole=plus(P.staff,[.045,c.y,c.z-.042]);staffEuler=v(.005-.055*ca,0,.025+.016*sa);
 } else if(clip==='attack'){
  const {name,keys}=attackVariants[mod(cycle,attackVariants.length)], [dx,dy,dz,hip,chest,bow,r,wx,wy,wz,az,tilt,tw]=curve(keys,u);
  const moment=smooth((u-.50)/.10)*(1-smooth((u-.690)/.21)), b=rad(bow), k=rad(hip), h=rad(chest);
  strike=strikes[name];p.rootX=dx;p.rootY+=dy;p.rootZ=dz;
  p.pelvis=v(.30*b,k,-.09*moment);p.spine=v(.70*b,h,.125*moment-.075*r);p.head=v(-.54*b,-.42*(k+h),.045*r-.045*moment);
  p.shoulderL=v(-.28*r-.24*moment,-.125*r,.32*r-.05*moment);p.elbowL=v(-.21*r-.28*moment,.065*r,-.12*r);
  staffEuler=euler(caneAim(az,tilt,tw));gripTarget=v(wx,wy,wz);
  // One visible step into support; right back boot stays braced through impact.
  // Recovery takes its own smaller step back before the next variant begins.
  const advance=smooth((u-.32)/.226),retreat=smooth((u-.77)/.225),f=advance-retreat;
  const swingOut=caps(.088,.32,.546,u),swingHome=caps(.071,.77,.995,u);
  feet.L.x=(name==='smash'?.068:.102)*f;feet.L.z=(name==='smash'?.310:.378)*f;feet.L.y=swingOut+swingHome;
  feet.L.pitch=.065*advance*(1-smooth((u-.49)/.065))-.062*swingHome/.071;
  feet.R.y=caps(.017,.529,.75,u);feet.R.pitch=caps(.038,.507,.773,u);
 } else {
  const [dy,bow,head,prayer,open,tuck,lift]=curve(castKeys,u);reach=prayer;
  p.rootY+=dy;p.rootZ=.10*bow;p.pelvis=v(.30*bow,.036*prayer,-.028*open);
  p.spine=v(.70*bow,-.074*prayer+.10*open,.044*prayer+.055*open);
  const sideOfExit=Math.sign(centers[exitIndex][0]-centers[entryIndex][0]);
  const faceLanding=sideOfExit*open*smooth((u-.50)/.10);
  p.spine[1]+=.11*faceLanding;
  p.head=v(head,.067*prayer-.055*open+.24*faceLanding,-.055*prayer);
  // Airborne counterbalance: open the free arm away from the torso;
  // below, a separate IK gesture folds it to the sternum during prayer.
  p.shoulderL=v(-.41*open,-.09*open,.73*open);p.elbowL=v(-.28*open,0,.09*open);
  p.wristL=v(.18*open,-.16*open,-.135*open);
  staffEuler=v(.015+.034*prayer-.19*open,.021*prayer,.020+.042*prayer+.10*open);
  staffSole=plus(P.staff,[.018*open,lift,-.10*open]);
  for(const s of ['L','R']){
   const lead=s==='L'?1:.68; feet[s].y=.155*tuck*lead;
   feet[s].z=(s==='L'?.105:-.12)*tuck;
   feet[s].pitch=(s==='L'?-.14:.13)*tuck;
  }
  const pos=centers[u<.5?entryIndex:exitIndex];stageX=pos[0];stageZ=pos[1];
  baseY=curve(castHeight,u)[0];
 }

 const c=chains(p);
 let footErrors={};
 for(let s of ['L','R']){
  const f=feet[s], aa=P['ankle'+s];
  // Rotating a boot around its ankle can put the toe under the stage. Maintain
  // a conservative floor clearance during the turning portion of the swing.
  const pad=f.pitch>0?.36*f.pitch:Math.abs(f.pitch)*.23;
  const target=plus(aa,[f.x||0,f.y+pad,f.z]);
  const sol=solve(p,c.pelvis,'pelvis','hip'+s,'knee'+s,'ankle'+s,target,[s==='R'?-.06:.06,.07,1],v(f.pitch,0,0));
  footErrors[s]=sol.error;
 }
 if(!gripTarget)gripTarget=minus(staffSole,rot(quat(staffEuler),minus(P.staff,P.wristR)));
 if(cast&&reach>0){
  // Palm crosses in front of the beard; fingers incline toward the brow.
  // Elbow projects from the ribs so the gesture reads even in silhouette.
  const prev=[p.shoulderL,p.elbowL,p.wristL],center=posed(c.spine.p,P.spine,c.spine.r,P.shoulderL);
  const target=plus(center,[-.27,-.16,.675]),palm=v(-.22,-.18,-2.51);
  solve(p,c.spine,'spine','shoulderL','elbowL','wristL',target,[.78,-.63,.18],palm);
  for(const [i,key] of ['shoulderL','elbowL','wristL'].entries())p[key]=blendRotation(prev[i],p[key],reach);
 }
 const grip=solve(p,c.spine,'spine','shoulderR','elbowR','wristR',gripTarget,[-.65,-.45,-1],staffEuler);
 p.rootX+=stageX;p.rootY+=baseY;p.rootZ+=stageZ;
 return {pose:p,phase:u,cycle,clip,hidden,portalActive:cast&&u>=.24&&u<.90,entryIndex,exitIndex,portalCenters:centers,...(cast?{enemies:layout.enemies}:{}),x:stageX,y:baseY,z:stageZ,footErrors,gripError:grip.error,staffContact:clip==='walk'?mod(u+.5,1)<.6:clip==='idle'||(cast&&(u<.32||u>=.80)),impact:strike?strike.phase:cast?.741:null,variant:strike?.variant??null,strike};
}
function caps(amplitude,start,end,u){const t=lim((u-start)/(end-start),0,1);return amplitude*Math.sin(A*t)**2;}
export function applyMotion(rig,clip,timeSeconds,seed){const r=sampleOkhMotion(clip,timeSeconds,seed);rig.setPose(r.pose);return r;}
