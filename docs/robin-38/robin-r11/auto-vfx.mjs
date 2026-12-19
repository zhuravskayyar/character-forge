/*
 * Robin R11 · Sherwood arrow wake: custom curved strips/wood breakage.
 * Base R10 pos/norm/RGB/em, mutable pooled output; no texture asset, timer,
 * randomness, billboards, halo meshes or extra fake projectiles.
 * AA tag lanes [1.50,1.65] feathered breath, [1.66,1.75] velvet puff,
 * [1.77,1.79] hard fletching, [1.80,1.97] woodgrain. Q owns tag ≥2.
 */
export const autoMaterialGLSL = `
vec4 robinAuto(vec3 rgb,vec3 p,vec3 n,float tag,float time,vec3 viewDir){
 if(tag<1.50||tag>=2.0)return vec4(rgb,1.0);
 float ridgeA=dot(p,vec3(19.3,36.4,-14.8));
 float ridgeB=dot(p,vec3(-12.2,49.1,18.3));
 float v=sin(ridgeA-time*11.7+.66*sin(ridgeB+time*8.3));
 float anis=abs(dot(normalize(n+vec3(.00001)),normalize(viewDir+vec3(.00001))));
 if(tag<1.66){
   float density=clamp((tag-1.50)/.145,0.,1.);
   float tear=smoothstep(-.8,.67,v),edges=smoothstep(.03,.46,density);
   float serration=sin(ridgeB*.88+abs(sin(ridgeA*.22+time*3.))*2.4);
   float gr=smoothstep(.45,.94,v)*smoothstep(-.40,.74,serration)*edges;
   vec3 tint=rgb*(.78+.22*tear)+vec3(.101,.123,.082)*gr;
   return vec4(min(vec3(1.0),tint),density*(.40+.53*tear)*mix(.86,1.,anis));
 }
 if(tag<1.76){
   float density=clamp((tag-1.66)/.088,0.,1.);
   float grain=smoothstep(-.66,.78,v*0.68+0.32*cos(ridgeB+time*12.7));
   vec3 tint=rgb*(.85+.22*grain)+vec3(.13,.103,.057)*smoothstep(.72,.99,grain);
   return vec4(tint,density*(.44+.48*grain));
 }
 if(tag<1.80){
   float edge=clamp((tag-1.772)/.021,0.,1.);
   float glint=smoothstep(.59,.98,sin(ridgeB-time*22.)*.28+.72*(1.-anis));
   return vec4(rgb*(.94+.08*edge)+glint*edge*vec3(.24,.205,.135),1.0);
 }
 float density=clamp((tag-1.80)/.157,0.,1.);
 float grain=sin(ridgeB+sin(ridgeA*.19)*1.3);
 vec3 tint=rgb*(.88+.12*grain)+vec3(.14,.081,.036)*smoothstep(.69,.98,grain)*density;
 return vec4(tint,clamp(density*(.70+.30*smoothstep(-.72,.39,grain)),0.,1.));
}
`;
const EMPTY=new Float32Array(0), PI=Math.PI,TAU=PI*2;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1], add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),
 dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),
  unit=(a,b=X)=>length(a)>1e-8?mul(a,1/length(a)):b,clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x)),
  mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),plus=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
  valid=p=>p?.length===3&&p.every(Number.isFinite);
const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
const hex=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const palette={
 m:hex('365a56'),fern:hex('6f8f70'),undergrowth:hex('507967'),cress:hex('a0b197'),reed:hex('c5c598'),
 linen:hex('f2dcab'),silk:hex('d8d0b1'),cream:hex('f7ebbf'),amber:hex('d0a775'),
 oak:hex('5e4331'),bark:hex('936347'),cut:hex('c99962'),fiber:hex('e8c799'),warm:hex('e0ad72')
};
const variants=[
 {tone:palette.undergrowth,edge:palette.reed,drift:.015,turn:1.04,salt:.82,reach:.67},
 {tone:palette.m,edge:palette.cress,drift:-.021,turn:-1.18,salt:2.73,reach:.61},
 {tone:palette.fern,edge:palette.linen,drift:.006,turn:.79,salt:4.08,reach:.64}
];
const TAG={wake:[1.501,1.645],puff:[1.661,1.748],wood:[1.801,1.965]};
const ENVELOPE=.245,REACH=4.15,MAX_VERTICES=4608;
// The Canvas fallback reads the same band envelopes and world turbulence.
export function autoOpacity(em,p,n,t,v=Z){
 if(em<1.50||em>=2||em>=1.76&&em<1.80)return 1;
 const smooth=(x,a,b)=>ease((x-a)/(b-a)),A=19.3*p[0]+36.4*p[1]-14.8*p[2],
   B=-12.2*p[0]+49.1*p[1]+18.3*p[2],f=Math.sin(A-t*11.7+.66*Math.sin(B+t*8.3));
 if(em<1.66){
  const density=clamp((em-1.50)/.145),tear=smooth(f,-.8,.67),aniso=Math.abs(dot(unit(n,Y),unit(v,Z)));
  return density*(.40+.53*tear)*(.86+.14*aniso);
 }
 if(em<1.76){
  const density=clamp((em-1.66)/.088),grain=smooth(f*.68+.32*Math.cos(B+t*12.7),-.66,.78);
  return density*(.44+.48*grain);
 }
 const density=clamp((em-1.80)/.157),grain=Math.sin(B+Math.sin(A*.19)*1.3);
 return density*(.70+.30*smooth(grain,-.72,.39));
}
const v3=(a,b,c,k=1,l=1,m=1)=>[k*a[0]+l*b[0]+m*c[0],k*a[1]+l*b[1]+m*c[1],k*a[2]+l*b[2]+m*c[2]];
function rollBasis(d,ref){const z=unit(cross(d,Math.abs(dot(d,ref))<.96?ref:Z),Y);return [unit(cross(z,d),Y),z];}
function tag(range,a){return range[0]+(range[1]-range[0])*clamp(a);}
function planesFrom(origin,d,opts){
 let list=Array.isArray(opts.targetDistances)?opts.targetDistances:Number.isFinite(opts.targetDistance)?[opts.targetDistance]:[];
 let out=Infinity;
 if(Math.abs(d[0])>1e-6)for(let k=0;k<Math.min(16,list.length);k++){
  if(Number.isFinite(list[k])){
   const delta=(list[k]-origin[0])/d[0];
   if(delta>=0&&delta<out)out=delta;
  }
 }
 return out;
}
// Call from the renderer's *one* physical R10 shaft copy. It works on the
// authored feather triangles only; the shaft, fin geometry and trace remain
// hard/opaque and unmodified by this effect sampler.
export function autoFletchTag(mesh,offset,age){
 const f=(mesh[offset]+mesh[offset+10]+mesh[offset+20])/3;
 const feather=f<-.787&&f>-.964&&(mesh[offset+4]>.49||mesh[offset+5]>.45)&&[0,10,20].some(k=>Math.abs(mesh[offset+k+1])+.8*Math.abs(mesh[offset+k+2])>.026);
 return feather?1.772+.020*(.42+.58*ease(age/.037))*(.48+.52*Math.sin(f*33.5+age*18)**2):null;
}
export function createAutoVfx(){
 const data=new Float32Array(MAX_VERTICES*10);let offset=0;
 function vert(p,no,c,e){
  if(offset+10>data.length)throw Error('Robin R11 auto VFX vertex budget');
  data[offset++]=p[0];data[offset++]=p[1];data[offset++]=p[2];
  data[offset++]=no[0];data[offset++]=no[1];data[offset++]=no[2];
  data[offset++]=c[0];data[offset++]=c[1];data[offset++]=c[2];data[offset++]=e;
 }
 function tri(a,b,c,ac,bc,cc,ae,be,ce){
  const n=cross(sub(b,a),sub(c,a)),l=length(n);
  if(l<1e-8)return;
  const no=mul(n,1/l);vert(a,no,ac,ae);vert(b,no,bc,be);vert(c,no,cc,ce);
 }
 // A truly bent 3D strip, with a folded crest and serrated asymmetrical edges.
 // Edge and crest opacity travel separately through the shader.
 function strip(N,sample,wide,crestColor,edgeColor,range,noise,vol=.3){
  let A;
  for(let i=0;i<=N;i++){
   const u=i/N,{p,side,normal,a}=sample(u),w=Math.max(.0007,wide(u));
   const tear=.22*Math.sin(u*19.7+noise)+.10*Math.sin(u*51.5+noise*1.7);
   const pa=plus(p,side,-w*(.57+tear)),pb=plus(p,side,w*(1-tear)),pc=plus(p,normal,w*vol);
   const center=tag(range,a),edgeA=tag(range,a*(.085+.12*(.5+.5*tear))),edgeB=tag(range,a*.20);
   if(A){
    tri(A.pa,A.pc,pa,edgeColor,crestColor,edgeColor,A.edgeA,A.center,edgeA);
    tri(A.pc,pc,pa,crestColor,crestColor,edgeColor,A.center,center,edgeA);
    tri(A.pc,A.pb,pc,crestColor,edgeColor,crestColor,A.center,A.edgeB,center);
    tri(A.pb,pb,pc,edgeColor,edgeColor,crestColor,A.edgeB,edgeB,center);
   }
   A={pa,pb,pc,center,edgeA,edgeB};
  }
 }
 function puff(anchor,d,up,right,age,Style,nock){
  const life=nock?.055:.13;
  if(age<0||age>=life)return;
  const t=age/life,heat=nock?Math.sin(PI*clamp((t+.26)/1.26)):(1-ease(t))*(.73+.27*ease(t/.21));
  const N=nock?2:3;
  for(let j=0;j<N;j++){
   const s=j===0?1:-1,phase=(j*.97+Style.salt),dr=nock?0.038:.078;
   const lateral=unit(v3(up,right,d,Math.sin(phase),Math.cos(phase),-.10),right);
   const side=unit(cross(lateral,d),up);
   const base=plus(plus(anchor,lateral,.023+j*.012),up,nock?.019:.029);
   strip(nock?5:7,u=>{
    const f=Math.sin(PI*u),turn=.25+u*1.5+phase;
    const p=add(base,v3(d,lateral,side,.010+(nock?.133:.234)*u+(nock?.052:.155)*t,dr*u*f+dr*t*(.38+.99*u),(.02+.034*t)*Math.sin(turn)*f));
    return {p,side,normal:lateral,a:heat*ease(u/.15)*(1-ease((u-.61)/.39))*(j?.63:.90)};
   },u=>(nock?.025:.043)*Math.sin(PI*u)**.744*(.65+.43*t)*(j?.60:1),
   nock?palette.cream:palette.linen,j%2?palette.reed:palette.m,TAG.puff,phase,.35);
  }
 }
 function wake(tip,d,up,z,age,dist,S,variant){
  const shade=S.tone,len=Math.min(S.reach,dist*.70),gain=ease(age/.056)*(1-.27*ease((age-.33)/.39));if(len<.024||gain<=.001)return;
  // Anchor at actual modeled feather station (x = -.86 on the one shaft).
  const start=plus(tip,d,-.813);
  for(let j=0;j<3;j++){
   const phase=StylePhase(S,j),mark=j===1?-1:1,depth=n=>.047*n+.134*n*n,thin=j===0?.069:j===1?.038:.027;
   const beg=j===2?.22:0,cap=j===2?.91:j===1?.83:1;
   strip(j===0?11:8,w=>{
    const u=beg+(cap-beg)*w,turb=u*8.5+age*(8.7+j*1.3)+phase;
    const spin=phase+S.turn*u+Math.sin(turb)*.30*ease(u/.72);
    const across=unit(v3(up,z,d,Math.cos(spin),Math.sin(spin),-.09*u),up);
    const nrm=unit(cross(d,across),z);
    const lift=(.019+S.drift)*u+.028*Math.sin(turb*.65)*u;
    const edge=(j===0?.012:.017+j*.007)*(j===1?-1:1);
    const p=add(start,v3(d,across,nrm,-u*len-(j===0?0:.012),edge+mark*depth(u)*(.64+.36*Math.sin(spin*1.53)),lift));
    const a= gain*(.28+.67*Math.sin(PI*(.02+.95*w)))*(1-.55*w)*(.73+.27*Math.sin(turb+phase));
    return {p,side:across,normal:nrm,a:a*(j===0?1:j===1?.63:.75)};
   },w=>thin*(.82+.14*Math.sin(PI*w))*Math.sin(PI*w)**.62*(1-w*.64)*(j===2?1+variant*.05:1),
   j===2?palette.cream:j===0?mix(S.edge,palette.linen,.42):S.edge,shade,TAG.wake,phase,.31);
  }
  // The leading air fold is a short broken feather below the actual shaft,
  // from its front third into the head of the wake. At normal camera scale
  // this reads even while most of the rear wake is behind the bow silhouette.
  const gleam=unit(v3(up,z,d,-.64,variant===1?-.77:.77,.08),up);
  const gleamCross=unit(cross(gleam,d),z);
  strip(9,u=>{
   const sin=Math.sin(PI*u),flutter=Math.sin(u*11.83+S.salt+age*7.4);
   const p=add(tip,v3(d,gleam,gleamCross,-.227-u*(.34+len*.28),.018+sin*.081+.019*flutter*u,.018+sin*.027*u));
   return {p,side:gleamCross,normal:gleam,a:gain*sin**.58*(.76-.34*u)*(.81+.19*flutter)};
  },u=>Math.sin(PI*u)**.77*(.041-.014*u),mix(palette.cress,palette.cream,.48),palette.undergrowth,TAG.wake,S.salt,.37);
 }
 const StylePhase=(S,j)=>S.salt+j*1.79+(j===2?.62:0);
 function woodChip(anchor,axis,side,L,W,fade,key,vel){
  if(fade<.005)return;
  // Torn fiber has two wide plies, asymmetrical lifted bark, and a forked
  // terminal tongue. Not a generic radial cone or triangle particle.
  const a=plus(anchor,axis,-L*.43),b=plus(anchor,axis,L*.54),mid=plus(anchor,axis,L*.11),no=unit(cross(side,axis),Y);
  const a0=plus(a,side,-W*.27),a1=plus(a,side,W*.48),
    m0=plus(mid,side,-W*.72),m1=plus(mid,side,W),rid=plus(mid,no,W*.47),
    b0=plus(plus(b,side,-W*.38),no,W*.12),b1=plus(plus(b,side,W*.20),axis,-L*.15),
    tongue=plus(plus(b,side,W*.34),axis,L*.18);
  const dark=key%2?palette.oak:palette.bark,light=key%2?palette.cut:palette.fiber;
  const lo=tag(TAG.wood,.56*fade),hi=tag(TAG.wood,.92*fade),tip=tag(TAG.wood,.41*fade);
  tri(a0,a1,rid,dark,dark,light,lo,lo,hi);tri(a0,rid,m0,dark,light,dark,lo,hi,lo);tri(a1,m1,rid,dark,dark,light,lo,lo,hi);
  tri(m0,rid,b0,dark,light,light,lo,hi,tip);tri(rid,b1,b0,light,dark,light,hi,lo,tip);tri(m1,tongue,b1,dark,light,dark,lo,tip,lo);tri(rid,m1,b1,light,dark,dark,hi,lo,lo);
 }
 function impact(age,p,d,up,z,Style,variant){
  if(age<0||age>=ENVELOPE)return;
  const t=age/ENVELOPE,fade=(1-ease(t))*(.72+.28*ease(t/.13));
  const snap=(1-ease(t/.45))*(.81+.19*ease(t/.09));
  // Continuous small peeled grain curls centered on true penetration, not a radial ring.
  for(let j=0;j<3&&snap>.002;j++){
   const s=j%2?1:-1,drift=.05*j+Style.salt;
   const core=plus(p,d,-.022);
   const bias=.26+j*.31;const lateral=unit(v3(up,z,d,s*Math.cos(bias),Math.sin(bias),-.22),up),normal=unit(cross(lateral,d),z);
   strip(j===0?8:6,u=>{
    const f=Math.sin(PI*u),p1=add(core,v3(d,lateral,normal,-(.07+.07*t)*u, (.088+.245*t)*u +.047*f, .038*Math.sin(u*2.7+drift)*f));
    return {p:p1,side:normal,normal:lateral,a:snap*Math.sin(PI*u)**.54*(1-u*.31)*(j===0?.92:.52)};
   },u=>(j===0?.051:.032)*Math.sin(PI*u)**.70*(1-u*.25),j===1?palette.warm:palette.fiber,palette.bark,TAG.wood,drift,.32);
  }
  // Few identifiable wood splinters, torn longer in the vertical grain than
  // laterally. Initially bound to the contact; then gravity curls their path.
  for(let j=0;j<6;j++){
   const lag=(j%3)*.008,u=clamp((age-lag)/(.225-(j%2)*.012));if(age<lag)continue;
   const lift=[.68,.46,.31,-.42,-.19,.53][j],spread=[.13,-.30,.42,-.19,.36,.19][j],
         vel=unit(v3(d,up,z,-.49-j*.047,lift,spread),d);
   const jump=(.139+(j%3)*.075)*u,drop=-.109*u*u;
   const center=add(plus(plus(p,d,-.019-j*.003),vel,jump),mul(Y,drop));
   const grain=unit(v3(d,up,z,-.10+(j%2)*.07,1-u*.26,spread*.7+.29*u),up);
   const profile=unit(cross(grain,vel),z),fl=(1-ease(u))*(.64+.36*ease(u/.17));
   const size=(j===0?.135:.076+.021*(j%3))*(.63+.37*ease(u/.21));
   woodChip(center,grain,profile,size,(j===0?.031:.014+(j%3)*.003)*fade,fl,j,vel);
  }
 }
 return function sample(rank,pose,t,motion,opts={}){
  offset=0;
  if(!/^attack[23]?$/.test(pose)||!motion||!Number.isFinite(t))return EMPTY;
  const variant=pose==='attack2'?1:pose==='attack3'?2:0, S=variants[variant],shot=motion.shot||{},bow=motion.bow||{},r=motion.retrieval||{};
  // Carry actual impact once across the cycle seam; this is only an aging
  // wood break, not a revival of the fired projectile.
  const carry=opts.previousImpact;
  if(carry&&valid(carry.point)&&valid(carry.dir)&&Number.isFinite(carry.age)&&carry.age>=0&&carry.age<ENVELOPE){
   const dd=unit(carry.dir),[up,z]=rollBasis(dd,valid(carry.up)?carry.up:Y);
   const v=carry.variant===0||carry.variant===1||carry.variant===2?carry.variant:(variant+2)%3;
   impact(carry.age,carry.point,dd,up,z,variants[v],v);
  }
  if(!shot.released||!valid(shot.origin)||!valid(shot.direction)||!Number.isFinite(shot.secondsSinceRelease)){
   if(r.owner==='nock'&&t>=.184&&t<.239&&valid(r.tail)&&valid(r.direction)){
    const dd=unit(r.direction),[up,z]=rollBasis(dd,valid(r.up)?r.up:Y);
    // Offset a few voxels downshaft and above fingers, never a face effect.
    puff(plus(plus(r.tail,dd,.049),up,.021),dd,up,z,t-.184,S,true);
   }
   return data.subarray(0,offset);
  }
  const age=shot.secondsSinceRelease; if(age<0)return data.subarray(0,offset);
  const origin=shot.origin,d=unit(shot.direction),[up,z]=rollBasis(d,valid(shot.up)?shot.up:valid(bow.up)?bow.up:Y);
  const speed=Number.isFinite(shot.speed)&&shot.speed>0?shot.speed:5,dist=age*speed,
        plane=planesFrom(origin,d,opts),stop=Math.min(REACH,plane);
  if(age<.130){
   // Archived release point: the launch puff does not follow a glove that
   // has already moved to the quiver while the first shaft flies.
   puff(plus(origin,d,-.132),d,up,z,age,S,false);
  }
  if(dist<stop){
   const tip=plus(origin,d,dist);wake(tip,d,up,z,age,dist,S,variant);
  }
  if(plane<=REACH&&dist>=plane)impact(age-plane/speed,plus(origin,d,plane),d,up,z,S,variant);
  return data.subarray(0,offset);
 };
}
