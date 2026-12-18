/*
 * Vovkulaka #40 R25: weight-driven dust scuffs from the actual R14 paw pad.
 * The studio camera tracks the wolf, so each event is anchored to the floor
 * and carried backward by the measured belt speed. The cycle never wraps
 * for rendering; users can seek without running or warming particles.
 * All dimensions are stage units. Mat lane is 'dust' only.
 */
const UP=[0,1,0],Z=[0,0,1],X=[1,0,0];
const ash=[.75,.684,.583],grit=[.68,.527,.358],sand=[.87,.741,.525], leaf=[.75,.493,.228], umber=[.51,.360,.259];
const cap=(x)=>Math.max(0,Math.min(1,x)),u01=cap,S=(a,b,x)=>{const u=cap((x-a)/(b-a));return u*u*(3-2*u);};
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>add(a,b,-1);
const len=p=>Math.hypot(...p),unit=(p,f=X)=>{const n=len(p);return n<1e-8?f:p.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,t)=>add(a,sub(b,a),t),H=k=>{const x=Math.sin(75.31+k*102.127)*41792.817;return x-Math.floor(x);};
const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);

// Every strip is tapered at both ends and has a ridge that falls back into
// the floor. No fitted circles, radial sprites or persistent footstep dots.
function wake(nodes,colour,send,flattish=false){
 if(nodes.length<2)return;
 const sides=nodes.map((q,i)=>{
  const v=sub(nodes[Math.min(i+1,nodes.length-1)].p,nodes[Math.max(0,i-1)].p),ax=unit(cross(UP,v),X);
  const x=flattish?ax:unit([ax[0]*.89,.31,ax[2]*.89],X);
  return {l:add(q.p,x,-q.w*.88),r:add(q.p,x,q.w),ridge:q.p,a:q.a};
 });
 for(let i=1;i<sides.length;i++){
  const a=sides[i-1],b=sides[i];if(Math.max(a.a,b.a)<.017)continue;
  send(a.l,b.l,a.ridge,colour,[0,0,a.a*.72]);
  send(a.ridge,b.l,b.ridge,colour,[a.a*.72,0,b.a]);
  send(a.ridge,b.ridge,a.r,colour,[a.a,b.a*.77,0]);
  send(a.r,b.ridge,b.r,colour,[0,b.a*.77,0]);
 }
}
function fleck(a,b,w,alpha,rgb,view,send){
 if(alpha<.022||w<.003||len(sub(a,b))<.0035)return;
 const axis=unit(cross(view,sub(a,b))),m=mix(a,b,.30);
 send(a,add(m,axis,w),add(m,axis,-w*.58),rgb,[alpha,alpha*.29,0]);
}
// Let the initiating pad sink into the dark stain, then fan away from the
// centerline. The narrow, brighter lips catch light only while sliding.
function scuff(p,age,sign,k,reduced,power,send){
 const fade=(1-S(.12,.51,age))*S(0,.026,age)*power;
 if(fade<.018)return;
 const f=S(.015,.39,age),segments=reduced?10:16,strokes=reduced?1:2;
 for(let j=0;j<strokes;j++){
  const bend=H(k+13*j),lane=(j===0?1:-1)*sign,points=[];
  for(let i=0;i<=segments;i++){
   const u=i/segments,edge=Math.sin(Math.PI*u)**.76,slide=.284+.364*f+.066*bend;
   const x=(u*u*(.160+.152*f)+.029*Math.sin(u*7.7+bend+age*7))*lane;
   const z=.072-slide*u+(j===0?.025:-.051)*u;
   const h=.003+(.040+.026*f)*edge*(.66+.34*Math.sin(13*u+age*8+j)**2);
   const tex=.77+.23*Math.sin(16*u+9*age+bend);
   points.push({p:add(p,[x,h,z]),w:(j===0?.160:.087)*edge*(.51+.49*u)*(.70+.30*f),
                a:fade*edge*tex*(j===0?.92:.57)});
  }
  wake(points,j===0?grit:umber,send,true);
 }
}
function powder(p,age,sign,k,reduced,power,send){
 const n=reduced?2:3,steps=reduced?5:8;
 for(let j=0;j<n;j++){
  const launch=[.003,.036,.060][j],a=age-launch,life=[.295,.275,.245][j];
  if(a<0||a>=life)continue;
  const u=a/life,rand=H(k+4*j),fade=S(0,.052,a)*(1-S(.062,life,a))*(j===0?.92:.65)*power;
  if(fade<.022)continue;
  const c=[],side=(j===1?-1:1)*sign,reach=.15+.32*u,spread=.074+.155*u;
  for(let i=0;i<=steps;i++){
   const f=i/steps,q=Math.sin(Math.PI*f)**.82;
   const x=side*spread*f+.029*Math.sin(9*f+j+age*8)*q,
    y=.023+(.054+.139*Math.sin(Math.PI*u)**.76)*q*(j===0?1:.75)+.023*i/steps,
    z=.031-reach*f-(j===0?0:.048)*f;
   const width=(.035+.082*u)*q*(.74+.26*Math.cos(f*8+age*7.4+rand));
   c.push({p:add(p,[x,y,z]),w:width,a:fade*q*(.72+.28*Math.sin(f*12+age*12+j)**2)});
  }
  wake(c,j===0?ash:grit,send,false);
 }
}
function gritLift(p,age,sign,k,reduced,power,view,send){
 const n=reduced?3:6;
 for(let j=0;j<n;j++){
  const ran=H(k+j*7.31),birth=.006+.059*H(k+j*3.1+3),d=age-birth;
  const life=.133+.107*H(k+j*5.7+6);
  if(d<0||d>=life)continue;
  const vx=sign*(.09+.88*ran)*(j===2?-.76:1),vz=-.43-.78*H(k+29+j),vY=.62+.79*H(k+11+j);
  const f=t=>add(p,[vx*t,.011+Math.max(0,vY*t-4.9*t*t),vz*t]);
  const w=(.010+.018*H(k+45+j))*(1-S(.04,life,d))*(j%3===0?1.12:.9);
  const alpha=S(0,.025,d)*(1-S(.061,life,d))*.82*power;
  if(j<2){
   // A narrow torn leaf lifts from the scuff and curls, not a dot or
   // billboard. Warm veins read at small size; it isn't a glowing particle.
   const a=f(d),b=f(Math.max(0,d-.043)),ax=unit(sub(a,b),Z);
   const v=unit(cross(view,ax),X),tip=add(a,ax,.022+.014*ran),
    m=add(mix(a,b,.42),UP,.013*Math.sin(5.2*u01(d/life)+ran*.8)),
    l=add(m,v,w*.86),r=add(m,v,-w*.46);
   send(b,l,m,leaf,[0,alpha*.34,alpha*.8]);send(b,m,r,umber,[0,alpha*.8,alpha*.18]);
   send(l,tip,m,sand,[alpha*.34,alpha*.55,alpha*.87]);send(m,tip,r,leaf,[alpha*.87,alpha*.55,alpha*.20]);
  }else fleck(f(d),f(Math.max(0,d-.031)),w,alpha,j%3===0?sand:grit,view,send);
 }
}
export function drawWalkFX25({t,period=.96,rank=1,view=Z,emit,reduced=false,sampleFeet,groundY=.019,speed=.80}={}){
 if(typeof emit!=='function'||typeof sampleFeet!=='function'||!Number.isFinite(t)||!Number.isFinite(period)||period<.15)return {triangles:0,activePlants:0};
 if(!Number.isFinite(speed)||speed<0)speed=.80;
 if(!Number.isFinite(groundY))groundY=.019;
 const V=valid(view)?unit(view,Z):Z,
  step=period*.5, latest=Math.floor((t+1e-10)/step), duration=.53,
  density=rank===3?1:rank===2?.95:.90;
 let triangles=0,activePlants=0;
 const send=(a,b,c,co,alpha)=>{
  const f=p=>[p[0],Math.max(groundY+.001,p[1]),p[2]];
  if(Math.max(...alpha)<=.012)return;
  const P=f(a),Q=f(b),R=f(c),u=sub(Q,P),v=sub(R,P);
  if(len(cross(u,v))<1e-10)return;
  emit(P,Q,R,co,alpha.map(cap),'dust');triangles++;
 };
 for(let i=latest;i>=latest-Math.ceil(duration/step);i--){
  const birth=i*step,age=t-birth;
  if(age<0||age>=duration)continue;
  const right=((i%2)+2)%2===0,s=right?'R':'L',sign=right?-1:1;
  const feet=sampleFeet(birth),q=feet?.[s]??feet?.[right?0:1];
  if(!valid(q))continue;
  // Same plane and frame as the moving stone marks. Earlier footprints
  // recede instead of chasing a toe that already left contact.
  const pad=[q[0],groundY+.001,q[2]-speed*age];
  const k=i*31.977+(right?4.7:13.9);
  scuff(pad,age,sign,k,reduced,density,send);
  powder(pad,age,sign,k,reduced,density,send);
  gritLift(pad,age,sign,k,reduced,density,V,send);
  activePlants++;
 }
 return {triangles,activePlants};
}
