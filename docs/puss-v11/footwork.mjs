/* Private studio authored fencing steps. No physics state is carried between samples.
   Each boot has a fixed world-space stance mark until an explicit, lifted step. */
const L1=.37,L2=.343,PI=Math.PI;
const vadd=(a,b)=>a.map((x,i)=>x+b[i]),vsub=(a,b)=>a.map((x,i)=>x-b[i]);
const scale=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a);
const unit=(a)=>scale(a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*u*(10+u*(-15+6*u));};
const mix=(a,b,k)=>vadd(a,scale(vsub(b,a),k)),matrix=(x,y,z,p)=>[...x,0,...y,0,...z,0,...p,1];
const basisLeg=(p,d,axis)=>{const y=scale(unit(d),-1),z=unit(cross(axis,y)),x=unit(cross(y,z));return matrix(x,y,z,p);};
const marks={R:[-.30,0,.224],L:[.306,0,-.139]},soleCorners=[[-.075,-.111,-.084],[.075,-.111,-.084],[-.068,-.091,.204],[.068,-.091,.204]];
function arc(t,start,end){
 const u=clamp((t-start)/(end-start),0,1);
 return {travel:smooth(0,1,u),lift:u>0&&u<1?Math.sin(PI*u)**1.65:0,pitch:u>0&&u<1?Math.sin(2*PI*u)*Math.sin(PI*u):0};
}
function footMark(k,s){
 const r=k==='R',p=marks[k].slice();let y=0,tilt=0,twist=0;
 if(r&&s.clip==='cast'&&s.hasParry){
  // Withdraw the leading foot before the blades meet, then use that same foot on the reply.
  const out=arc(s.t,1.255,1.448),into=arc(s.t,1.59,1.798),step=out.travel-into.travel;
  p[2]-=.112*step;p[0]-=.036*step;y=.057*out.lift+.043*into.lift;
  tilt=.15*out.pitch+.09*into.pitch;twist=-.09*step;
 }
 if(r&&s.swing){
  const h=s.h,returnEnd=h+Math.min(s.reply?.320:.405,Math.max(.102,s.tailWindow??.405)),hold=h+Math.min(s.decisive?.212:.165,Math.max(.05,(returnEnd-h)*.47));
  const k=s.variant,lead=arc(s.at,h-(s.decisive?.272:s.reply?.193:[.246,.212,.232][k]),h-(s.reply?.022:k===1?.036:.024)),back=arc(s.at,hold,returnEnd);
  const a=lead.travel-back.travel,b=lead.lift+back.lift;
  p[0]-=(s.decisive?.102:s.reply?.012:[.065,.128,.040][k])*a;
  p[2]+=(s.decisive?.333:s.reply?.243:[.282,.157,.220][k])*a;
  y=Math.min(.127,y+(s.decisive?.115:s.reply?.092:[.090,.078,.073][k])*b);
  tilt+=.20*lead.pitch-.14*back.pitch;twist+=(s.decisive?-.16:s.reply?.055:[-.07,-.15,.025][k])*a;
 }
 return {p,y,tilt,yaw:(r?-.18:.49)+twist};
}
function bootAt(m){
 const {p,y,tilt,yaw}=m,c=Math.cos(yaw),s=Math.sin(yaw),x=[c,0,-s],f=[s,0,c],cp=Math.cos(tilt),sp=Math.sin(tilt);
 const z=[f[0]*cp,-sp,f[2]*cp],up=unit(cross(z,x));
 p[1]=.003+y-Math.min(...soleCorners.map(q=>q[0]*x[1]+q[1]*up[1]+q[2]*z[1]));
 return matrix(x,up,z,p);
}
export function plantFencingFeet(W,I,P,s){
 const R=bootAt(footMark('R',s)),L=bootAt(footMark('L',s)),legs=[['R',R],['L',L]];
 // Lower the shared hip/root only as much as the support legs need, keeping flex in
 // both knees at full extension. It is an actual weight transfer instead of pelvis roll.
 const hipRoof=legs.map(([k,m])=>{
  const a=W[I['Thigh'+k]],dx=m[12]-a[12],dz=m[14]-a[14];
  return m[13]+Math.sqrt(Math.max(.073,.694**2-dx*dx-dz*dz))-a[13];
 });
 // Smooth minimum near the planted pair so opposite supports never snap.
 const m=Math.min(...hipRoof),other=Math.max(...hipRoof),d=other-m,dy=m-.026*Math.max(0,1-d/.104)**2-(s.sink??0);
 P[I.Root].t[1]+=dy;for(const w of W)w[13]+=dy;
 for(const [k,boot] of legs){
  const o=W[I['Thigh'+k]].slice(12,15),tip=boot.slice(12,15),v=vsub(tip,o),dist=len(v),axis=unit(v);
  const a=(L1*L1-L2*L2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,L1*L1-a*a));
  const pole=[k==='R'?-.22:.26,.01,1],p=unit(vsub(pole,scale(axis,dot(pole,axis))));
  const knee=vadd(vadd(o,scale(axis,a)),scale(p,h)),upper=vsub(knee,o),lower=vsub(tip,knee),ax=unit(cross(upper,lower));
  W[I['Thigh'+k]]=basisLeg(o,upper,ax);W[I['Shin'+k]]=basisLeg(knee,lower,ax);W[I['Boot'+k]]=boot;
 }
}

// In-place preview of a two-beat gait. Add travel at WALK_SPEED in a moving host
// and planted soles stay fixed in world space; Forge keeps the selected camera.
export const WALK_CYCLE=.96,WALK_SPEED=.88,WALK_SUPPORT=.62;
const stride=WALK_SPEED*WALK_CYCLE;
const phaseAt=x=>x-Math.floor(x);
export function walkingStep(t,k){
 const side=k==='R'?-1:1, phase=phaseAt(t/WALK_CYCLE+(side===1?.5:0));
 const swing=phase>=WALK_SUPPORT;
 let z=stride*(WALK_SUPPORT*.5-phase),lift=0,tilt=0,spread=0;
 if(swing){
  const u=(phase-WALK_SUPPORT)/(1-WALK_SUPPORT),w=u*(1-u),edge=stride*(1-WALK_SUPPORT);
  // Cubic-Hermite position: preserve rearward stance speed on both contacts.
  z=stride*WALK_SUPPORT*(u*u*(3-2*u)-.5)-edge*w*(1-2*u);
  lift=.142*16*w*w*(1+.34*(1-2*u));
  tilt=.29*16*w*w*Math.cos(PI*u);
  spread=.018*16*w*w;
 }
 return {p:[side*(.167+spread),0,z+.022],y:lift,tilt,yaw:side*(.075+.026*spread/.018),support:!swing};
}
export function plantWalkingFeet(W,I,P,t){
 pinFencingAnkles(W,I,P,['R','L'].map(k=>bootAt(walkingStep(t,k))));
}

/** Preserve the departing step's exact ankle transforms while its torso is blended
 *  into the next anticipation. Drop the shared root only to prevent overextension. */
export function pinFencingAnkles(W,I,P,ankles){
 const legs=[['R',ankles[0]],['L',ankles[1]]];
 let dy=0;
 for(const [k,m] of legs){
  const a=W[I['Thigh'+k]],dx=m[12]-a[12],dz=m[14]-a[14];
  dy=Math.min(dy,m[13]+Math.sqrt(Math.max(.073,.694**2-dx*dx-dz*dz))-a[13]);
 }
 if(dy){P[I.Root].t[1]+=dy;for(const w of W)w[13]+=dy}
 for(const [k,boot] of legs){
  const o=W[I['Thigh'+k]].slice(12,15),tip=boot.slice(12,15),v=vsub(tip,o),dist=len(v),axis=unit(v);
  const a=(L1*L1-L2*L2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,L1*L1-a*a));
  const pole=[k==='R'?-.22:.26,.01,1],p=unit(vsub(pole,scale(axis,dot(pole,axis))));
  const knee=vadd(vadd(o,scale(axis,a)),scale(p,h)),upper=vsub(knee,o),lower=vsub(tip,knee),ax=unit(cross(upper,lower));
  W[I['Thigh'+k]]=basisLeg(o,upper,ax);W[I['Shin'+k]]=basisLeg(knee,lower,ax);W[I['Boot'+k]]=boot.slice();
 }
}
