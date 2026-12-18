/*
 * R25 Вовкулака: cold, patient guard.
 *
 * The approved R14 chest's inhale crests at ~0.91 s in its 4.4 s guard.
 * Actual mouth-space exhalations begin after that chest crest, then each
 * air packet drifts independently from its birth point. Dark-red floor
 * folds and rare back eddies advect, rather than flashing or orbiting.
 * No global bloom, assets, lighting changes, rings or particles on the face.
 */
const UP=[0,1,0], FORWARD=[0,0,1], RIGHT=[1,0,0], TAU=2*Math.PI;
const sat=x=>Math.max(0,Math.min(1,x));
const cubic=x=>{x=sat(x);return x*x*(3-2*x);};
const ramp=(t,a,b)=>cubic((t-a)/(b-a));
const mix=(a,b,u)=>a+(b-a)*u;
const mix3=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a,f=FORWARD)=>{const L=Math.hypot(a[0],a[1],a[2]);return L>.000001?[a[0]/L,a[1]/L,a[2]/L]:f;};
const vec=p=>p?.length===3&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Number.isFinite(p[2]);
const loop=u=>u-Math.floor(u);
const envelope=u=>ramp(u,0,.24)*(1-ramp(u,.41,1));
const DARK=[.370,.199,.289], RED=[.644,.248,.322], COOL=[.549,.540,.645],
      PALE=[.726,.729,.787], WARM=[.718,.530,.548], COAL=[.489,.186,.235], ASH=[.688,.311,.317];

// One connected surface per air slice, separately shaded center/edge.
// Narrow torn margins have zero coverage; an irregular bead of gathering
// vapour swims within, instead of an opaque sprite facing the screen.
function strip(pts,hint,plane,reduced,emit,mat,from,to){
 const widths=reduced?[-1,0,1]:[-1,-.53,0,.47,1];
 const alpha=reduced?[0,1,0]:[0,.43,1,.49,0];
 const rows=[];
 for(let i=0;i<pts.length;i++){
  const p=pts[i],ago=pts[Math.max(0,i-1)],next=pts[Math.min(pts.length-1,i+1)];
  const T=unit(sub(next.p,ago.p));
  const A=unit(cross(hint,T),plane?RIGHT:unit(cross(UP,T),RIGHT));
  rows.push(widths.map((w,j)=>{
   const q=add(p.p,A,w*p.w*(w<0?.94:1.04));
   if(plane&&p.ridge)q[1]+=p.ridge*(1-Math.abs(w))*(.78+.22*w);
   return [q,p.a*alpha[j]];
  }));
 }
 let n=0;
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i],b=pts[i+1];
  if(a.a+b.a<.022)continue;
  const col=mix3(from,to,sat(.5*(a.tint+b.tint))),R=rows[i],S=rows[i+1];
  for(let j=0;j<widths.length-1;j++){
   const [q,r,s,t]=[R[j],S[j],S[j+1],R[j+1]];
   emit(q[0],r[0],s[0],col,[q[1],r[1],s[1]],mat);
   emit(q[0],s[0],t[0],col,[q[1],s[1],t[1]],mat);n+=2;
  }
 }
 return n;
}
const PACKS=[
 {birth:.228,life:.176,speed:.65,diff:.086,shade:.81,arc:-.057,seed:.28},
 {birth:.264,life:.185,speed:.77,diff:.090,shade:.70,arc:.101,seed:1.77},
 {birth:.309,life:.169,speed:.54,diff:.078,shade:.60,arc:-.115,seed:3.34},
 {birth:.353,life:.133,speed:.42,diff:.066,shade:.52,arc:.140,seed:5.09}
];
export const GUARD_VFX_BREATH25=Object.freeze(PACKS.map(b=>Object.freeze({birth:b.birth,life:b.life})));
function exhale({f,base,period,head,forward,view,sampleMouth,reduced,emit,rank}){
 if(!vec(head))return 0;
 let n=0;
 const steps=reduced?8:13;
 for(const [j,k] of PACKS.entries()){
  if(reduced&&j===3)continue;
  const u=(f-k.birth)/k.life;
  if(u<=0||u>=1)continue;
  const body=envelope(u),pop=ramp(u,.10,.46),dissolve=ramp(u,.45,1);
  if(body<.018)continue;
  const from=typeof sampleMouth==='function'?sampleMouth(base+k.birth*period):null;
  const H=vec(from)?from:vec(from?.position)?from.position:head;
  const F=vec(from?.forward)?unit(from.forward,forward):forward;
  const OPTIC=unit([F[0],cap(F[1]+.22,-.13,.30),F[2]],FORWARD);
  const A=unit(cross(UP,OPTIC),RIGHT),B=unit(cross(OPTIC,A),UP);
  const power=(.86+.075*rank)*body*k.shade;
  // Threatens forward from the mouth, then disappears behind no facial
  // feature. Every early center remains outside the birth muzzle plane.
  const extent=.080+k.speed*(u**1.035),tail=.090+.44*pop;
  const dots=[],rim=[];
  for(let i=0;i<=steps;i++){
   const x=i/steps,taper=Math.sin(Math.PI*x)**.84,angle=(7.1+j*.73)*x+k.seed+u*4.68;
   const sheetWave=Math.sin(angle)+.35*Math.sin(1.71*angle-u*9.54);
   let p=add(H,OPTIC,extent+tail*(x-.37));
   p=add(p,A,(k.arc*pop+.050*sheetWave)*x*pop+.017*(j-1)*u);
   p=add(p,B,.048*u+.124*u*u+.035*taper*(.5+.5*sheetWave)+.018*j*u);
   const shreds=.59+.41*Math.cos(x*13.53-u*9.4-k.seed);
   const w=k.diff*(.28+.57*taper+.39*dissolve)*(1.02+.17*sheetWave);
   const a=power*taper*(.43+.23*shreds)*(1-.25*dissolve);
   const tint=.36+.43*shreds;
   dots.push({p,w,a,tint});
   // Short warmed breath line coming out slightly below the cool volume.
   // None of the flashes originate above the mouth near the eyes.
   if(j===0&&!reduced){
    const warm=add(add(p,B,-.031*taper),A,-.025*taper);
    rim.push({p:warm,w:w*.30,a:a*(.34+.12*shreds)*(1-dissolve),tint:.22+.51*shreds});
   }
  }
  n+=strip(dots,view,false,reduced,emit,'mist',COOL,PALE);
  if(rim.length)n+=strip(rim,view,false,reduced,emit,'mist',WARM,PALE);
 }
 return n;
}

const FLOOR=[
 {phase:.12,x:-.78,z:-.83,dx:-.23,dz:.93,bend:.36,w:.124,red:.62,seed:1.42},
 {phase:.55,x:.78,z:-.56,dx:.45,dz:1.07,bend:-.26,w:.151,red:.55,seed:3.32},
 {phase:.82,x:.41,z:.98,dx:-.42,dz:-.64,bend:.27,w:.087,red:.44,seed:5.28}
];
function floorSmoke({f,ground,view,reduced,emit,rank}){
 if(!vec(ground))return 0;
 const detail=reduced?8:13;
 let n=0;
 for(const [j,k] of FLOOR.entries()){
  if(reduced&&j===2)continue;
  const age=loop(f+k.phase),puff=envelope(age);
  if(puff<.019)continue;
  const drift=.11+.43*age,threads=[],frayed=[];
  for(let i=0;i<=detail;i++){
   const u=i/detail,slim=Math.sin(Math.PI*u)**.86,roll=u*(9.1+j*1.7)-age*7.31+k.seed;
   const shale=.66+.34*Math.sin(roll*1.37),bend=k.bend*slim+k.w*.40*Math.sin(roll)*slim;
   const x=k.x+k.dx*(drift+u*.88)+bend,z=k.z+k.dz*(drift+u*.76)+.09*slim*Math.sin(roll*1.28);
   const p=[ground[0]+x,ground[1]+.003+.013*slim*(.25+.75*shale)+j*.0018,ground[2]+z];
   threads.push({p,w:k.w*(.57+.54*slim),ridge:slim*(.029+.052*shale),a:slim*puff*k.red*shale*(.46+.045*rank),tint:.22+.56*shale});
   if(!reduced||j===0)frayed.push({
    p:[p[0]-.025*slim,p[1]+.020*slim,p[2]+.012*slim],
    w:k.w*(.20+.13*slim),ridge:slim*.041*shale,a:puff*k.red*slim*(.10+.26*(shale**2)),tint:.49+.41*shale
   });
  }
  n+=strip(threads,UP,true,reduced,emit,'mist',DARK,RED);
  if(frayed.length)n+=strip(frayed,UP,true,reduced,emit,'mist',DARK,RED);
 }
 return n;
}

// Independently advect 1–3 tiny sparks off the lower mantle line. Hint of
// warmth only, so neither the forearms nor mane silhouette become hidden.
function backEmbers({f,back,forward,view,rank,reduced,emit}){
 if(!vec(back))return 0;
 const rear=unit([-forward[0],0,-forward[2]],[0,0,-1]);
 const lateral=unit(cross(rear,UP),RIGHT);
 let n=0;
 const seeds=[.54,.02,.72],side=[-.68,.71,.46],height=[-.18,-.34,-.03];
 const M=reduced?1:rank>1?3:2;
 for(let j=0;j<M;j++){
  const a=loop(f+seeds[j]),strength=envelope(a);
  if(strength<.10)continue;
  const vent=(.28+.30*a)*side[j],drift=.22+.29*a;
  let p=add(add(add(back,rear,drift),lateral,vent),UP,height[j]+a*.42);
  p=add(p,lateral,.073*Math.sin(a*7+j*2.7));
  const line=unit(add(UP,add(rear,lateral,.18*j),.353),UP);
  const A=unit(cross(view,line),RIGHT),w=.008+.008*strength,len=.036+.034*a;
  const cap=add(p,line,len*.54),tail=add(p,line,-len*.46),a0=add(p,A,-w*.75),b0=add(p,A,w),col=j===1?COAL:ASH;
  emit(cap,b0,a0,col,[0,.36*strength,.46*strength],'edge');
  emit(tail,a0,b0,col,[0,.46*strength,.36*strength],'edge');
  n+=2;
 }
 return n;
}
/**
 * Only stage idle invokes this entry point. head is the muzzle, ground the
 * platform under fixed support, and back the trailing mane at the upper
 * torso. Positional vectors are already in stage space, before height
 * proportion transforms. The implementation is deterministic under seek.
 */
export function drawStanceVFX25({t,period=4.4,rank=1,head,ground,back,forward,view,emit,reduced=false,sampleMouth}={}){
 if(!Number.isFinite(t)||typeof emit!=='function')return 0;
 const cycle=Number.isFinite(period)&&period>.4?period:4.4,u=t/cycle,f=loop(u),base=Math.floor(u)*cycle;
 const d={f,base,period:cycle,rank:cap(Number.isFinite(rank)?rank:1,1,3),head,ground,back,
  forward:vec(forward)?unit(forward,FORWARD):FORWARD,view:vec(view)?unit(view,FORWARD):FORWARD,emit,reduced,sampleMouth};
 return floorSmoke(d)+backEmbers(d)+exhale(d);
}
