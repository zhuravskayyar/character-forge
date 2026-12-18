/*
 * R23 • Криваве полювання, набір запаху та видих.
 * Original authored stage-space fields. R22 acting and actual hit cues do not
 * depend on this module. No emitted light, stock textures, concentric shapes,
 * event state, damage, or fake targets. Sampled directly when scrubbing time.
 */
const UP=[0,1,0], FWD=[0,0,1], RIGHT=[1,0,0], TAU=Math.PI*2;
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=sat(x);return x*x*(3-2*x);};
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const lens=(t,start,peak,hold,end)=>ramp(t,start,peak)*(1-ramp(t,hold,end));
const mix=(a,b,u)=>a+(b-a)*u;
const mix3=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(p,f=FWD)=>{const l=Math.hypot(p[0],p[1],p[2]);return l>.000001?[p[0]/l,p[1]/l,p[2]/l]:f;};
const vec=p=>p?.length===3&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Number.isFinite(p[2]);
const SNIFF=Object.freeze({
 start:.075,crest:.249,hold:.325,end:.642,tail:.687
});
const EXHALE=Object.freeze({
 open:.285,crest:.434,hold:.489,close:.602,tail:.638
});
export const HUNT_ATMOSPHERE_R23=Object.freeze({scent:SNIFF,howl:EXHALE});
const SMOKE=[.428,.077,.123], WET=[.667,.153,.213], EMBER=[.795,.263,.254];
const SOOT=[.372,.123,.164], VAPOUR=[.581,.257,.286], RIM=[.732,.321,.320];
const OFFSETS=[-1,-.52,0,.47,1], WEIGHTS=[0,.45,1,.54,0];
const LOW_OFFSETS=[-1,0,1], LOW_WEIGHTS=[0,1,0];

export function huntAtmosphereEnvelopeR23(t){
 return {
  scent:lens(t,SNIFF.start,SNIFF.crest,SNIFF.hold,SNIFF.end),
  exhale:lens(t,.321,EXHALE.crest,EXHALE.hold,EXHALE.close),
  trail:lens(t,.377,.493,.553,EXHALE.tail)
 };
}

// Build actual oriented skin of moving strips, not planar radial sprites.
// Across each strip, coverage falls to zero on both unequal soft edges;
// along it, a small continuous band travels (never blinking in place).
function sheet(nodes,vertical,reduced,emit,kind,base,lit){
 const offs=reduced?LOW_OFFSETS:OFFSETS, weights=reduced?LOW_WEIGHTS:WEIGHTS;
 const widths=[];
 for(let j=0;j<nodes.length;j++){
  const p=nodes[j], prev=nodes[Math.max(0,j-1)], next=nodes[Math.min(nodes.length-1,j+1)];
  const tangent=unit(sub(next.p,prev.p));
  const axis=unit(cross(vertical,tangent), vertical===UP?RIGHT:unit(cross(UP,tangent),RIGHT));
  const flank=vertical===UP?[axis[0],0,axis[2]]:axis, row=[];
  for(let i=0;i<offs.length;i++){
   const k=offs[i], q=add(p.p,flank,p.w*k*(k<0?.78:1.13));
   // The edge stays on the stone; only its irregular drifting ridge lifts.
   // Seen nearly edge-on this keeps the curl readable without obscuring paws.
   if(p.ridge)q[1]+=p.ridge*(1-Math.abs(k))*(.77+.20*k);
   row.push([q, p.a*weights[i]]);
  }
  widths.push(row);
 }
 let n=0;
 for(let j=0;j<nodes.length-1;j++){
  const now=widths[j],after=widths[j+1];
  const a=nodes[j],b=nodes[j+1],color=mix3(base,lit,sat((a.tone+b.tone)*.5));
  if(a.a+b.a<.017)continue;
  for(let i=0;i<offs.length-1;i++){
   const [q0,q1,q2,q3]=[now[i],after[i],after[i+1],now[i+1]];
   emit(q0[0],q1[0],q2[0],color,[q0[1],q1[1],q2[1]],kind);
   emit(q0[0],q2[0],q3[0],color,[q0[1],q2[1],q3[1]],kind);
   n+=2;
  }
 }
 return n;
}

// Scent inhales from the noticeably different shoulders of the floor
// footprint. All points stay under .085 stage-height and away from face/
// shin silhouette. The inner thread follows the same transport as the red fog.
const TRACKS=[
 {x:-.710,z:.505,endX:-.225,endZ:.114,bend:-.225,w:.132,seed:.221,rate:.98},
 {x:.785,z:.290,endX:.247,endZ:-.09,bend:.302,w:.158,seed:1.82,rate:.66},
 {x:.385,z:1.268,endX:.161,endZ:.16,bend:-.331,w:.101,seed:3.72,rate:.81},
 {x:-.422,z:1.054,endX:-.106,endZ:.399,bend:.121,w:.079,seed:4.85,rate:.83}
];
function scentField(g,t,env,rank,reduced,emit){
 if(!vec(g)||env<.010)return 0;
 let n=0;
 const scale=1+(rank-1)*.040, steps=reduced?8:13;
 for(let j=0;j<(reduced?3:TRACKS.length);j++){
  const k=TRACKS[j],pts=[],threads=[];
  const gone=ramp(t,.461,.638);
  const inward=.76*ramp(t,SNIFF.start+.025*j,SNIFF.end-.044)-.19;
  const travel=inward+k.seed*.021;
  for(let i=0;i<=steps;i++){
   const s=i/steps,u=sat(.056+s*.89+travel*.080),turn=Math.sin(Math.PI*u);
   const ex=1+(.09+ramp(t,.089,.273)*.13-gone*.14)*k.rate;
   const curl=Math.sin(u*7.4+t*5.7+k.seed)*.108+Math.sin(u*16.1-t*6.9+k.seed*2)*.031;
   const x=(mix(k.x*ex,k.endX,u)+turn*(k.bend+curl))*scale;
   const z=(mix(k.z*ex,k.endZ,u)+turn*(.077*Math.sin(u*9+k.seed)+.036*Math.sin(t*9-u*18)))*scale;
   const p=[g[0]+x,g[1]+.002+j*.0017+turn*(.001+.014*(.5+.5*Math.sin(t*9+u*5+k.seed))),g[2]+z];
   const lead=.52+.38*Math.cos(TAU*(u-travel-.09)+k.seed),edge=Math.sin(Math.PI*s)**.84;
   const grain=.74+.26*Math.cos(u*14.1-t*5.6+k.seed);
   const fold=.27+.73*(.50+.50*Math.sin(u*11.7-t*9.0+k.seed))**1.32,
      rising=fold*edge*(.037+.019*turn);
   pts.push({p,w:k.w*(.50+.61*turn)*(.84+.28*grain),ridge:rising,
    a:env*edge*(.33+.36*lead)*grain,tone:.13+.36*lead+.21*turn});
   if(!reduced||j===0){
    const y=p[1]+.0025;
    const narrow=[p[0]+.018*Math.sin(u*12+k.seed),y,p[2]+.025*Math.cos(u*11-t*4.5)];
    const peak=Math.max(0,Math.cos(u*12.7-t*20.+k.seed));
    threads.push({p:narrow,w:k.w*(.14+.16*turn),a:env*edge*grain*(.16+.24*peak),tone:.26+.40*peak});
   }
  }
  n+=sheet(pts,UP,reduced,emit,'atmosphere',SMOKE,WET);
  if(threads.length)n+=sheet(threads,UP,reduced,emit,'atmosphere',WET,EMBER);
 }
 return n;
}

// A released volume of displaced air that starts *ahead* of the muzzle,
// accelerates outward, opens into off-axis porous wisps, then goes extinct.
// Point order and broken lobe colors prevent a uniform beam or flat ring.
const BREATH=[
 {seed:.66,right:.04,rise:.037,swing:.101,w:.105,l:.90,phase:0},
 {seed:2.81,right:-.37,rise:.158,swing:.074,w:.084,l:.84,phase:.043},
 {seed:4.58,right:.275,rise:-.053,swing:.127,w:.064,l:.82,phase:-.036},
 {seed:5.09,right:.408,rise:.207,swing:.100,w:.066,l:.72,phase:.10}
];
function breathField(h,forward,view,t,phase,tail,rank,reduced,emit){
 if(!vec(h)||phase+tail<.014)return 0;
 let n=0;
 const raw=vec(forward)?unit(forward):FWD;
 // Keep the wind pointed off the face, rather than back into the chest,
 // with a shallow upward bias even at the end of jaw recovery.
 const dir=unit([raw[0],Math.max(-.12,raw[1])+.11,raw[2]],FWD);
 const side=unit(cross(UP,dir),RIGHT),up=unit(cross(dir,side),UP);
 const density=sat(.77*phase+.61*tail);
 const swell=ramp(t,.340,.471),disperse=ramp(t,.468,EXHALE.tail);
 const steps=reduced?8:14;
 for(let j=0;j<(reduced?3:BREATH.length);j++){
  const k=BREATH[j], nodes=[],hairs=[];
  const ext=k.l*(.41+.36*swell+.29*disperse)*(1+.038*(rank-1));
  const early=Math.max(0, t-(.32+k.phase*.16));
  const headGap=.075+.16*disperse;
  for(let i=0;i<=steps;i++){
   const u=i/steps,fade=Math.sin(Math.PI*u)**.80,jitter=Math.sin(u*8.9-t*21+k.seed),shred=Math.sin(u*14.3-t*26+k.seed*.74);
   const drift=u*u*(.68+.46*disperse);
   let p=add(h,dir,headGap+u*ext);
   p=add(p,side,k.right*drift+(.36+.64*drift)*jitter*k.swing*fade);
   p=add(p,up,k.rise*drift+fade*(.033*Math.sin(u*7.5+t*14+k.seed)+.061*u)+.05*disperse*u);
   const outer=.57+.43*Math.cos(u*(9.6+j*.61)-early*(25.9+j*2.7)+k.seed);
   const puncture=.61+.39*(.53+.47*Math.cos(u*22.3-t*9.4+k.seed));
   const a=density*fade*(j===0?.37:.36)*(.52+.48*outer)*puncture*(1-.2*disperse);
   nodes.push({p,w:k.w*(.29+u*.88)*(1+.26*disperse)*(1+.16*jitter),a,tone:.42+.28*outer+.13*shred});
   if(!reduced&&j!==0){
    const pin=add(add(p,side,.024*Math.sin(u*10+k.seed)*fade),up,.035*fade);
    const fil=.42+.58*Math.max(0,Math.sin(u*17.64-t*25.47+k.seed));
    hairs.push({p:pin,w:k.w*(.13+.11*u),a:phase*fade*fil*.20,tone:.36+.43*fil});
   }
  }
  n+=sheet(nodes,view,reduced,emit,'atmosphere',SOOT,VAPOUR);
  if(hairs.length)n+=sheet(hairs,view,reduced,emit,'atmosphere',VAPOUR,RIM);
 }
 return n;
}

/**
 * head is the world stage-space muzzle surface (not the skull pivot),
 * forward is its animated facing direction when supplied, ground is the
 * stage-space plane under the moving root (target independent), and view
 * is the stage camera vector toward the viewer. Geometry has no physical
 * collision or gameplay effect. The scene must supply depth-tested soft pass.
 */
export function drawHuntAtmosphere({t,rank=1,head,ground,view=FWD,forward=FWD,emit,reduced=false}={}){
 if(typeof emit!=='function'||!Number.isFinite(t)||t<=SNIFF.start||t>=Math.max(SNIFF.tail,EXHALE.tail))return 0;
 const w=huntAtmosphereEnvelopeR23(t),r=Math.max(1,Math.min(3,Number.isFinite(rank)?rank:1));
 const tail=lens(t,.445,.527,.566,.687);
 return scentField(ground,t,Math.min(1,w.scent+.13*tail),r,reduced,emit)+
  breathField(head,forward,vec(view)?unit(view):FWD,t,w.exhale,w.trail,r,reduced,emit);
}
