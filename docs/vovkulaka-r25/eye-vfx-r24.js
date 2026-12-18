/*
 * R24 Vovkulaka #40: independent rank-three ruby eye streaks.
 *
 * The initial radiant spot is anchored to the exposed iris. The streak is
 * reconstructed from earlier eye socket poses rather than moving a preset
 * shape beside the face. Two independent unilateral tapers never join
 * across the bridge of the nose. No time accumulator or stored particles.
 */
const UP=[0,1,0], RIGHT=[1,0,0], FORWARD=[0,0,1];
const RUBY=[.99,.076,.120], WARM=[1,.289,.234], SKINNY=[.87,.063,.113], BLAZE=[1,.335,.268];
const sat=x=>Math.max(0,Math.min(1,x));
const cubic=x=>{x=sat(x);return x*x*(3-2*x);};
const ramp=(t,a,b)=>cubic((t-a)/(b-a));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=p=>Math.hypot(p[0],p[1],p[2]);
const unit=(p,f=RIGHT)=>{const d=len(p);return d>.000001?[p[0]/d,p[1]/d,p[2]/d]:f;};
const vec=p=>p?.length===3&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Number.isFinite(p[2]);
const mix=(a,b,t)=>add(a,sub(b,a),t);

// The R19/R22 assembled Head girdle (including exact brow and regalia) has a
// symmetric pair of exposed amber +Z face squares at z=.671. Offset +.010 in
// local Head space is for stable soft/opaque depth separation only.
export const EYE_LOCAL_R24=Object.freeze([
 Object.freeze([-.4575,1.0675,.681]),
 Object.freeze([ .4575,1.0675,.681])
]);
const AA=[
 {begin:.277,crest:.354,hold:.400,end:.533,strength:.94,tail:.112},
 {begin:.307,crest:.399,hold:.440,end:.553,strength:.95,tail:.118},
 {begin:.255,crest:.341,hold:.406,end:.531,strength:.92,tail:.111}
];
const Q=[
 {begin:.292,crest:.361,hold:.414,end:.501,strength:.67,tail:.086},
 {begin:.753,crest:.854,hold:.971,end:1.101,strength:1,tail:.142},
 {begin:1.369,crest:1.462,hold:1.548,end:1.687,strength:.94,tail:.136}
];
const cue=(clip,v,t)=>{
 const id=((Math.trunc(Number.isFinite(v)?v:0)%3)+3)%3;
 const b=clip==='cast'?Q.find(k=>t>k.begin&&t<k.end):clip==='attack2'?AA[1]:clip==='attack3'?AA[2]:clip==='attack'?AA[id]:null;
 if(!b||t<=b.begin||t>=b.end)return null;
 const power=ramp(t,b.begin,b.crest)*(1-ramp(t,b.hold,b.end));
 return power>.020?{...b,power:power*b.strength}:null;
};
const pair=p=>Array.isArray(p)&&vec(p[0])&&vec(p[1]);

function glint(p,side,up,out,f,unitScale,emit,reduced){
 if(f<.023)return 0;
 let n=0;
 const w=(.024+.013*f)*unitScale,h=(.013+.007*f)*unitScale;
 const lift=add(p,out,.0042*unitScale);
 // Slewed, thin eyelash accent, with soft edges and no white radial sprite.
 const points=[[1,0],[.13,.97],[-1,.080],[-.34,-.73]];
 const pointsAt=(a,b)=>points.map(([x,y])=>add(add(lift,side,x*a),up,(y+.26*x)*b));
 const ring=pointsAt(w,h);
 for(let i=0;i<4;i++){emit(lift,ring[i],ring[(i+1)%4],SKINNY,[.64*f,0,0],'edge');n++;}
 const narrow=pointsAt(w*(reduced?.62:.53),h*.57);
 for(let i=0;i<4;i++){emit(lift,narrow[i],narrow[(i+1)%4],i<2?BLAZE:WARM,[.92*f,.06*f,.02*f],'edge');n++;}
 return n;
}
function trailRows(points,view,sideFace,f,unitScale,reduced,emit){
 if(points.length<3||points.at(-1).d<.029)return 0;
 let n=0;
 const length=points.at(-1).d, gain=f*(.58+.42*ramp(length,.027,.200));
 const rows=[];
 for(let i=0;i<points.length;i++){
  const q=points[i],u=q.d/length,span=sub(points[Math.min(points.length-1,i+1)].p,points[Math.max(0,i-1)].p),
   crossView=unit(cross(view,span),sideFace),radius=(.0245-.010*u)*unitScale*(.72+.28*gain),
   freshness=(1-u)**1.17,flow=.85+.15*Math.sin(u*19.0-q.age*31.7);
  const a=gain*freshness*flow*(.83+.17*u);
  rows.push({p:q.p,l:add(q.p,crossView,-radius*.91),r:add(q.p,crossView,radius),
   pL:add(q.p,crossView,-radius*.33),pR:add(q.p,crossView,radius*.35),a,u});
 }
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i],b=rows[i+1];
  if(a.a+b.a<.022)continue;
  const c=a.u<.28?RUBY:SKINNY;
  emit(a.l,b.l,a.p,c,[0,0,a.a*.66],'edge');
  emit(b.l,b.p,a.p,c,[0,b.a*.66,a.a*.66],'edge');
  emit(a.p,b.p,a.r,c,[a.a*.66,b.a*.66,0],'edge');
  emit(b.p,b.r,a.r,c,[b.a*.66,0,0],'edge');
  n+=4;
  if(!reduced||a.u<.57){
   const aa=a.a*(.78-.24*a.u),bb=b.a*(.78-.24*b.u);
   const inner=a.u<.21?WARM:RUBY;
   emit(a.pL,b.pL,a.pR,inner,[aa*.83,bb*.8,aa],'edge');
   emit(b.pL,b.pR,a.pR,inner,[bb*.8,bb,aa],'edge');
   n+=2;
  }
 }
 return n;
}
/**
 * sampleEyes(clipSeconds) returns two xyz stage-space anchors (minus-X,
 * plus-X), optionally pair.forward containing the animated skull +Z axis.
 * rank guard deliberately duplicates the stage-level gating. scale only
 * controls stroke dimensions; positions must already include stage shift.
 */
export function drawHuntEyes24({t,clip,variant=0,rank=3,scale=.53,view=FORWARD,emit,reduced=false,sampleEyes}={}){
 if(rank!==3||!Number.isFinite(t)||typeof sampleEyes!=='function'||typeof emit!=='function')return 0;
 const phase=cue(clip,variant,t);
 if(!phase)return 0;
 const eyes=sampleEyes(t); if(!pair(eyes))return 0;
 const V=vec(view)?unit(view,FORWARD):FORWARD,one=clamp(Number.isFinite(scale)?scale/.53:1,.67,1.40);
 const across=unit(sub(eyes[1],eyes[0])),center=mix(eyes[0],eyes[1],.5);
 const face=vec(eyes.forward)?unit(eyes.forward,FORWARD):unit(cross(across,UP),FORWARD);
 const screenX=unit(cross(UP,V),RIGHT),screenY=unit(cross(V,screenX),UP);
 const sideFade=sgn=>{
  const optic=unit(add(face,across,sgn*.68),face);
  return cubic((dot(optic,V)+.045)/.48)*cubic((dot(face,V)+.36)/.47);
 };
 const fades=[sideFade(-1),sideFade(1)];
 if(Math.max(...fades)*phase.power<.023)return 0;
 const steps=reduced?4:7;
 const trail=.7*phase.tail+.3*phase.tail*phase.power, earlier=[];
 for(let i=1;i<=steps;i++){
  const age=trail*(i/steps)**1.17;
  const old=sampleEyes(Math.max(0,t-age));
  if(pair(old))earlier.push({old,age});
 }
 let n=0;
 for(let eye=0;eye<2;eye++){
  const faceSide=eye===0?-1:1,eyeFade=fades[eye],f=phase.power*eyeFade;
  if(f<.024)continue;
  const anchor=eyes[eye],optic=unit(add(face,across,faceSide*.45),face);
  n+=glint(anchor,screenX,screenY,optic,f,one,emit,reduced);
  const before=earlier[0]?.old[eye];
  if(!before||len(sub(anchor,before))<.003)continue;
  const maxArc=(clip==='cast'?.413:.358)*one;
  const pts=[{p:anchor,d:0,age:0}];let distance=0;
  for(const [i,{old,age}] of earlier.entries()){
   const u=(i+1)/steps, previous=pts.at(-1).p;
   // The spot itself is never displaced. As an afterimage ages it
   // clears its own outer cheek by at most .11 units instead of drawing
   // through the current skull and vanishing when seen on a phone.
   const slip=cubic(u/.74), ageLift=cubic(u/.87);
   let p=add(old[eye],across,faceSide*(.036*u+.065*slip)*one);
   const covered=Math.max(0,-dot(sub(p,anchor),face));
   p=add(p,face,one*.033*u+Math.min(.069*one,covered)*ageLift);
   // A historic eye can travel across the current muzzle in a very quick
   // turn. Taper before the midline instead of drawing a stripe over it.
   const sideDistance=faceSide*dot(sub(p,center),across);
   const dl=len(sub(p,previous));
   if(dl<.001)continue;
   if(distance+dl>maxArc){pts.push({p:mix(previous,p,(maxArc-distance)/dl),d:maxArc,age});break;}
   if(sideDistance<.064*one){
    const was=faceSide*dot(sub(previous,center),across),u0=clamp((was-.064*one)/Math.max(.0001,was-sideDistance),0,1);
    if(u0>.07)pts.push({p:mix(previous,p,u0),d:distance+dl*u0,age});break;
   }
   distance+=dl;pts.push({p,d:distance,age});
  }
  n+=trailRows(pts,V,screenX,f,one,reduced,emit);
 }
 return n;
}
