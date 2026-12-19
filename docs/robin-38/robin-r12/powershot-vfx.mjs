/* Sherwood | R12 progressive Powershot / original three-star wind mantle.
 * These spatial strips are advected open surfaces. No sprite cards, rings,
 * billboard glow, billboard clip or stock particle texture. Sampleable in
 * either time direction at exactly the accepted R10 motion and hit times. */
export const powershotMaterialGLSL = `
vec4 robinPower(vec3 rgb,vec3 worldPos,vec3 normal,float tag,float time,vec3 viewDir){
 float lane=floor(clamp((tag-2.0)*5.0,0.0,4.0));
 float c=clamp((tag-(2.035+.20*lane))/.145,0.0,1.0);
 float a=abs(dot(normalize(normal),normalize(viewDir)));
 float grazing=pow(max(0.0,1.0-a),1.85);
 float v=dot(worldPos,vec3(3.2,5.625,-4.1))-time*(8.1-1.42*lane);
 float rip=sin(v+sin(dot(worldPos,vec3(7.7,-2.4,8.0))+time*4.2)*.82);
 float cells=sin(v*1.52+sin(v*.56+time*.9)*1.13);
 float broken=smoothstep(-.40,.56,cells);
 float crest=smoothstep(.48,.98,rip)*mix(.36,1.0,broken);
 float sheet=.53+.25*broken+.22*a+.15*grazing;
 float alpha=clamp(pow(c,.79)*sheet*(lane==3.0?.89:lane==0.0?.92:1.04),0.0,.90);
 // Fresnel-tinted air/shear, not true framebuffer refraction. Inside the
 // authored pale crest the golden rim rides the colder transmitting ink.
 vec3 air=vec3(.066,.145,.150), film=vec3(.039,.108,.085);
 float reed=v*.72+.47*sin(v*.87+lane*.83)+time*.32;
 float herring=smoothstep(.22,.96,sin(reed*3.1+abs(normal.y)*2.8));
 float pressure=smoothstep(.13+.055*lane,.83,c);
 float tooth=smoothstep(.34,.98,sin(reed+lane))*herring*pressure;
 vec3 image=rgb*(.83+.18*crest+.19*tooth)+air*grazing*(.46+.33*pressure)+film*(1.0-broken)*.59;
 image+=vec3(.11,.18,.12)*tooth*grazing;
 if(lane==2.0&&c>.70)image+=vec3(.16,.103,.057)*crest*c*.62;
 return vec4(min(vec3(1.0),image),alpha);
}
`;
const PI=Math.PI,TAU=PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1],EMPTY=new Float32Array(0);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=t=>(t=clamp(t),t*t*(3-2*t)), mix=(a,b,t)=>a+(b-a)*t;
const plus=(p,d,s=1)=>[p[0]+d[0]*s,p[1]+d[1]*s,p[2]+d[2]*s];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const len=(a)=>Math.hypot(a[0],a[1],a[2]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=(a,f=X)=>{let l=len(a);return l>1e-8?mul(a,1/l):f;};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mx=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const color=(h)=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const C=Object.fromEntries(Object.entries({ 
 chart:'7f9b72',sedge:'a5ba82',oil:'4c7f7f',fog:'80b4af',dawn:'c6dfb4',silt:'365d68',
 kelp:'548c84',reed:'d7e4ba',frost:'eaf0ce',bone:'eddcae',flint:'d1b785',shadow:'345d65',
 pearl:'dbedcb',steel:'78a0a4',north:'668f9e',sap:'98c5aa',sun:'f0d7a2',blue:'79a4ac'
}).map(([k,v])=>[k,color(v)]));
const tag=(i,w)=>2.035+.20*i+.145*clamp(w);
const env=(u,lead=.62,trail=.9)=>Math.pow(Math.max(0,Math.sin(PI*u)),mix(lead,trail,u));
const fin=p=>p?.length===3&&p.every(Number.isFinite);
const point=(p,d,h,b,x,c,z)=>[p[0]+d[0]*h+b[0]*x+c[0]*z,p[1]+d[1]*h+b[1]*x+c[1]*z,p[2]+d[2]*h+b[2]*x+c[2]*z];
const axis=(d,up=Y)=>{const a=norm(cross(d,Math.abs(dot(d,up))>.98?Z:up),Z);return [a,norm(cross(a,d),Y)];};
const vec=(t,s)=>[Math.cos(t)*s,Math.sin(t)*s];
export function powerOpacity(em,p,n,t,v=Z){
 if(em<2||em>=3)return 1;
 const lane=Math.floor(clamp((em-2)*5,0,4)),c=clamp((em-(2.035+.2*lane))/.145);
 const a=Math.abs(dot(norm(n,Y),norm(v,Z))),grazing=(1-a)**1.85,
   e=dot(p,[3.2,5.625,-4.1])-t*(8.1-1.42*lane),cells=Math.sin(e*1.52+Math.sin(e*.56+t*.9)*1.13);
 const br=ease((cells+.40)/.96);
 return clamp(Math.pow(c,.79)*(.53+.25*br+.22*a+.15*grazing)*(lane===3?.89:lane===0?.92:1.04),0,.90);
}
export function createPowerVfx(){
 const data=new Float32Array(18000*10);let n=0,reduced=false;
 function vertex(p,N,R,e){data[n++]=p[0];data[n++]=p[1];data[n++]=p[2];data[n++]=N[0];data[n++]=N[1];data[n++]=N[2];data[n++]=R[0];data[n++]=R[1];data[n++]=R[2];data[n++]=e;}
 function tri(a,b,c,ac,bc,cc,ae,be,ce){
  const v=cross(sub(b,a),sub(c,a)),l=len(v);
  if(l<1e-7||n+30>data.length)return;
  const N=mul(v,1/l);vertex(a,N,ac,ae);vertex(b,N,bc,be);vertex(c,N,cc,ce);
 }
 // Edges and ridge have different color, curvature, alpha and advection.
 // Each t computes a corrugated, tapering surface with a moving braided seam.
 function film(steps,curve,normal,wide,colors,lane,gain,phase){
   let A,B,C0,q, e0,e1,e2;
   for(let j=0;j<=steps;j++){const u=j/steps,pos=curve(u),dir=normal(u),
       tangent=norm(sub(curve(Math.min(1,u+.022)),curve(Math.max(0,u-.022))),X),
       air=norm(cross(tangent,dir),Z),w=Math.max(.00002,wide(u)),g=gain(u),
       rope=Math.sin(u*19.1-phase*1.17),thread=.84+.16*rope,
       a=plus(pos,dir,-w*(1+.18*rope)),c=plus(pos,dir,w*(.77+.13*rope)),
       b=plus(plus(pos,dir,.16*w*Math.sin(u*8.6+phase)),air,w*(.22+.16*Math.sin(u*12.3-phase))),
       e=tag(lane,g*.06),f=tag(lane,g*thread),h=tag(lane,g*.18),mid=mx(colors[1],colors[2],.42+.38*Math.sin(phase*.75+u*6.3));
      if(j){tri(A,B,a,colors[0],q,colors[0],e0,e1,e);tri(B,b,a,q,mid,colors[0],e1,f,e);
       tri(B,C0,b,q,colors[0],mid,e1,e2,f);tri(C0,c,b,colors[0],colors[0],mid,e2,h,f);}
      A=a;B=b;C0=c;e0=e;e1=f;e2=h;q=mid;
   }
 }
 function shred(p,d,b,L,W,phase,colour,lane,a){
  if(W<.002||L<.006||a<.015)return;
  const v=cross(d,b),tip=plus(plus(p,d,L*.54),v,phase*W),tail=plus(plus(p,d,-L*.48),b,-.34*W);
  const a0=plus(plus(p,d,-L*.09),b,-W),a1=plus(plus(p,d,L*.08),b,W*.59),
      ridge=plus(plus(p,d,L*.08),v,W*.67);
  const dark=mx(colour,C.shadow,.36),e=tag(lane,a*.19),f=tag(lane,a);
  tri(tail,a0,ridge,dark,dark,colour,e,e,f);tri(a0,tip,ridge,dark,dark,colour,e,e,f);
  tri(tip,a1,ridge,dark,dark,colour,e,e,f);tri(a1,tail,ridge,dark,dark,colour,e,e,f);
 }
 function mantle(time,q){
  if(time<0||time>=3)return;
  const amp=(.35+.65*ease(time/.16))*(1-ease((time-2.58)/.42));if(amp<.006)return;
  const ls=q.LS??[.35,1.96,.02],rs=q.RS??[-.35,1.96,.03],shoulder=mx(ls,rs,.5),
    right=norm(sub(ls,rs),X),behind=norm(cross(Y,right),[0,0,-1]);
  // Two offset capes peel behind the scapulae; a higher rim shifts from
  // one shoulder to the other without closing into a loop or touching face.
  for(let k=0;k<4;k++){
   const s=k%2?1:-1,z=k>1?1:0,port=s*.42,ph=time*3.1+k*1.76;
   const source=point(shoulder,behind,.11+z*.10,right,port,Y,.095-z*.15);
   const adv=Math.sin(ph)*.13;
   const curve=u=>{const rise=Math.sin(PI*u),dr=u*u,grain=.086*Math.sin(ph+u*13.8)*rise;
     return point(source,behind,-.02+u*(.96+.18*z)+adv*rise,right,s*(.42+.250*dr)*rise+grain,
         Y,-.12*u-(.41+.38*z)*dr+.21*rise+.076*Math.sin(ph*.73+u*9.5)*rise);};
   const guide=u=>norm(plus(mul(Y,.86),right,-s*(.22+.45*u+.13*Math.sin(u*11+ph))),Y);
   film(z?11:15,curve,guide,u=>env(u,.55,.72)*(.082-z*.02)*amp,
    z?[C.shadow,C.steel,C.sap]:[C.silt,C.oil,C.pearl],3,
    u=>env(u,.65,.82)*amp*(.76+.18*Math.sin(ph+u*8.7)),ph);
   for(let j=0;j<(reduced?0:z?2:4);j++){const u=(time*(.79+.1*j)+j*.237+k*.213)%1,b=env(u,.85,.77);
    const p=plus(curve(u),behind,.064*b);shred(p,behind,right,.13*b,.020*b,Math.sin(ph),C.fog,4,b*.65*amp);}
  }
 }
 // The art follows the seated shaft rather than the fist: a still air
 // thread, broad gathering fans, and an obviously compressed pale crest at
 // full draw. Every crest overlaps gradually; no three brightness steps.
 const PHASE=['idle','thread','gather','crest'];
 const artColors=[
   [C.silt,C.oil,C.sap],[C.shadow,C.fog,C.dawn],
   [C.oil,C.sap,C.pearl],[C.kelp,C.dawn,C.bone]];
 function drawArt(phase,q){
  const progress=clamp(phase),bow=q.bow??{};
  return {progress,r:bow.shaftTip??bow.front??bow.grip??[.9,2.1,0],
   d:norm(bow.direction??X),up:bow.up??Y,bend:ease((progress-.12)/.51),
   crest:ease((progress-.52)/.43),fine:ease((progress-.016)/.22),
   engage:ease((progress-.006)/.09)*(0.27+.73*Math.pow(progress,.79))};
 }
 function charge(t,q,p){
  if(t<=0||!Number.isFinite(t))return;
  const v=drawArt(p,q),{progress,r,d,up,bend,crest,fine,engage}=v,[side,h]=axis(d,up);
  if(engage<.005)return;
  // Irregular long, torn pressure bands. Core concentration overtakes the
  // broad mouth near full draw, so this reads as gathering, not zooming.
  const spr=.22+bend*.32-crest*.14,L=.32+progress*.35+bend*.18;
  for(let k=0;k<(reduced?5:7);k++){
   const permit=k<2?fine:k<5?ease((progress-.25-(k-2)*.083)/.23):ease((progress-.66-(k-5)*.084)/.18);
   if(permit<.008)continue;
   const az=[-.47,2.93,1.27,4.27,5.63,2.10,.29][k],tick=t*(1.9+k*.26)+az*.47,
         exposed=engage*permit,pinch=Math.pow(.83+.17*Math.sin(tick+.22*k),2.0);
   const curve=u=>{
    const tail=1-u,roll=az+u*(1.48-.39*crest)+.17*env(u)*Math.sin(tick+u*13.8);
    const mouth=spr*(.64+.16*Math.cos(k*2.7))*Math.pow(tail,1.25+.71*crest);
    const kink=env(u,.55,.72)*(.057-.022*crest)*Math.sin(u*12.7-tick);
    const [x,y]=vec(roll,mouth+kink);
    return point(r,d,.009+tail*L+env(u)*(.1-.04*crest),side,x,h,y-.031*env(u)*Math.sin(az));};
   const guide=u=>norm(plus(mul(side,Math.cos(az+u*(.89-.17*crest))),h,Math.sin(az+u*(.89-.17*crest))),Y);
   const palette=artColors[Math.min(3,k>=5?3:k<2?1:2)];
   film(k<2?17:k<5?13:10,curve,guide,
     u=>env(u,.51,.77)*(.035+.043*bend+.052*crest)*exposed*(k>=5?.65:1),
     palette,0,u=>env(u,.42,.78)*exposed*(.64+pinch*.36)*(.76+.32*crest),tick);
   if(!reduced)for(let j=0;j<(k<2?2:1);j++){
    const u=(t*(1.17+j*.28)+k*.413+j*.33)%1,amp=env(u,.57,.97)*exposed;
    const head=curve(u),flow=norm(plus(mul(d,-1),guide(u),-.47+.12*Math.sin(tick)));
    const pale=mx(C.sedge,C.bone,.24+.53*crest);shred(head,flow,guide(u),.14*amp+.032,.023*amp+.009,.4,pale,4,amp*.94);
   }
  }
  // Toward the final pull, two tightly folded fletches appear and join the
  // real arrowhead. Sheet sides fade independently, no spherical core.
  const wing=crest*engage;
  if(wing>.012)for (const sideOf of [-1,1]){
    const tick=t*(2.9+sideOf*.19);
    const edge=u=>{
      const billow=Math.pow(Math.max(0,Math.sin(PI*u)),.92);
      return point(r,d,.015+.83*u+.31*u*u,side,sideOf*billow*(.21+.18*wing),
        h,billow*(.10+sideOf*.22+.09*Math.sin(tick-u*6))+.032*u);
    };
    const fletch=u=>norm(plus(mul(side,sideOf*(.49+.43*u)),h,.78-.33*u),Y);
    film(reduced?10:17,edge,fletch,u=>env(u,.47,.74)*wing*(.09+.13*(1-u)),
      sideOf<0?[C.kelp,C.oil,C.sap]:[C.silt,C.pearl,C.bone],2,
      u=>env(u,.47,.74)*wing*(.82+.17*Math.sin(u*19-tick)),tick);
  }
  gatheredCrest(r,d,up,t,crest,1,false);
 }
 // Short continuous bridge: when the held physical shaft leaves the
 // archer, the same compact air wraps the released arrowhead, then draws
 // out to become part of the existing R11 downstream wake.
 function gatheredCrest(p,d,up,t,crest,fade,travelling){
  if(crest<.007||fade<.006)return;
  const [a,b]=axis(d,up),L=.21+.18*crest;
  for(let j=0;j<(reduced?2:3);j++){
   const q=[-.66,1.36,3.54][j],lag=t*(5.2+j*.80),phase=q+lag*.14;
   const fn=u=>{const mask=env(u,.47,.68),roll=phase+u*1.72+.21*Math.sin(u*9.3-lag),
    [x,y]=vec(roll,mask*(.074+.029*Math.cos(lag*.9+j)));
    return point(p,d,(travelling?-.13:.018)+(travelling?-.93:1.04)*L*u+.036*mask,a,x,b,y);};
   const G=u=>norm(plus(mul(a,Math.cos(phase+u*.88)),b,Math.sin(phase+u*.88)),Y);
   film(12,fn,G,u=>env(u,.48,.70)*(.084-.014*j)*crest*fade,
     j===0?[C.oil,C.dawn,C.frost]:[C.kelp,C.reed,C.bone],
     travelling?1:0,u=>env(u,.49,.59)*crest*fade*(j===0?1.15:.86),lag);
  }
 }
 function wake(t,age,ray,dist,clip){
  const [a,b]=axis(ray.d,ray.up),tip=point(ray.p,ray.d,dist,a,0,b,0);
  const L=Math.min(2.42,dist+.013),flare=ease(age/.079),power=flare*(1-ease((age-.37)/.34));
  if(L<.085||power<.003)return;
  // Central pressure fin folds across the two quickest layers. The fringe
  // stretches farther past the old point; one clipped lane releases as air,
  // not as a second projectile once the actual arrow exits the scene.
  for(let k=0;k<(reduced?5:7);k++){
   const p=k*TAU/7+.22,layer=k>2?1:0,adv=(k%3-1)*.056,stream=t*(3.1+.33*k);
   const curve=u=>{const roll=p+(1.17+layer*.42)*u+.25*Math.sin(stream*.75+u*17.4),
      w=(.14+layer*.16)*u+.085*Math.sin(PI*u),[h,j]=vec(roll,w*power); 
      const lag=adv+L*u+(layer?.27*env(u):0);const split=(k%2?1:-1)*env(u,.62,.68)*power*(layer?.24:.12);return point(tip,ray.d,-lag,a,h+split,b,j+.068*u*u);};
   const guide=u=>norm(plus(mul(a,Math.sin(p+.71*u)),b,Math.cos(p+.71*u)),Y);
   film(layer?10:17,curve,guide,u=>env(u,.49,.95)*(1-.32*u)*power*(layer?.052:k===0?.144:.096),
     k===0?[C.oil,C.dawn,C.frost]:k%3===0?[C.silt,C.fog,C.pearl]:[C.kelp,C.fog,k%2?C.frost:C.reed],1,
     u=>env(u,.44,.60)*(1-.48*u)*power*(layer?.67:k===0?1.19:.99)*(clip?.79:1),stream);
   if(layer&&!reduced)for(let i=0;i<3;i++){const u=(age*1.62+k*.31+i*.331)%1,w=env(u,.72,.95)*power;
    shred(curve(u),ray.d,guide(u),(.21+.11*i)*(1-.42*u),.023*w,Math.sin(stream+u*9),i%2?C.fog:C.pearl,4,w*.76);}
  }
 }
 // Brief recoil sheet at the real release origin, then an open split
 // chasing the bow as the travelling wake leaves; no shock ring or muzzle flash.
 function releasePeel(t,age,ray){
  if(age<0||age>.23)return;
  const [a,b]=axis(ray.d,ray.up),u=age/.23,kick=ease(u/.31),amp=(1-ease(u))*.99;
  for(let k=0;k<3;k++){
   const ph=k*2.081+.36,[w,z]=vec(ph,1),rad=plus(mul(a,w),b,z),p=plus(ray.p,ray.d,.098+age*1.16);
   const adv=v=>{const h=env(v,.55,.72),curl=ph+v*1.73+kick*.33,[x,y]=vec(curl,h*(.12+kick*.24));
     return point(p,ray.d,.08+.47*v-.22*v*v,a,x+y*.23,b,y+h*.04*Math.sin(t*7+v*11));};
   film(10,adv,v=>norm(plus(mul(rad,.77),b,.26+.29*v),Y),
      v=>env(v,.43,.70)*(.084-.043*kick)*amp,
      k%2?[C.oil,C.sap,C.pearl]:[C.kelp,C.reed,C.bone],1,
      v=>env(v,.51,.73)*(1-.5*v)*amp*(.67+.33*kick),t*4+k);
  }
 }
 function pierced(t,age,ray,travel,id){
  const life=.47;if(age<0||age>=life)return;
  const u=age/life,exp=ease(u),str=(1-exp)*Math.pow(.90,id),[a,b]=axis(ray.d,ray.up),
     p0=point(ray.p,ray.d,travel,a,0,b,0),snap=(.45+.55*ease(u/.08))*(1-ease((u-.24)/.76));
  for(let k=0;k<(reduced?4:6);k++){
   const p=k*2.399963+.18,pull=(k%3?-.17:.26),ph=t*3.6+k*2.67,[h0,v0]=vec(p,1),rad=plus(mul(a,h0),b,v0),T=norm(cross(ray.d,rad),Y);
   const o=point(p0,ray.d,pull*exp,rad,.017+exp*.057,T,0);
   const curve=s=>{const ribbon=env(s,.7,.82),dir=plus(mul(rad,Math.cos(s*.84)),T,Math.sin(s*.84));
    return point(o,ray.d,(pull*.50-(.13+.14*exp)*s)*s+.055*ribbon,
       dir,(.11+.42*exp)*s,T,(.031+.105*exp)*ribbon*Math.sin(ph+s*5.4));};
   film(9,curve,s=>norm(plus(mul(T,.79),rad,.31+.19*Math.sin(s*9.1+ph)),Y),
     s=>env(s,.49,.93)*(.104-.049*u)*str,
     k%2?[C.silt,C.fog,C.dawn]:[C.oil,C.sun,C.frost],2,
     s=>env(s,.56,.63)*snap*str*(.79+.19*Math.sin(ph*.51+s*5.9)),ph);
   for(let j=0;j<(reduced?0:2);j++){const v=.34+j*.31,base=curve(v),dr=norm(plus(mul(rad,1),ray.d,pull+.06*j));
    shred(base,dr,T,.154*(.5+.5*exp),.035*str,Math.sin(j+ph),j?C.sun:C.fog,4,.83*str);}
  }
 }
 function sample(rank,pose,t,motion,opts={}){
  n=0;if(!motion||!Number.isFinite(t))return EMPTY;reduced=opts.reduceMotion===true||opts.reducedMotion===true;
  const isCast=pose==='cast',mt=Number.isFinite(opts.elapsedSinceQ)?opts.elapsedSinceQ:isCast?t:Infinity;
  if(rank===3&&mt<3)mantle(mt,motion);
  if(!isCast)return n?data.subarray(0,n):EMPTY;
  if(!motion.shot?.released){
    const artT=Number.isFinite(opts.chargeVisualTime)?opts.chargeVisualTime:t;
    const cp=Number.isFinite(opts.chargePhase?.progress)?opts.chargePhase.progress:artT/1.5;
    charge(artT,motion,cp);
  }
  const shot=motion.shot??{};
  if(!shot.released||!fin(shot.origin))return data.subarray(0,n);
  const age=Math.max(0,shot.secondsSinceRelease??t-1.5),speed=shot.speed||12,dist=age*speed,
    ray={p:shot.origin,d:norm(shot.direction??X),up:shot.up??shot.releaseUp??motion.bow?.up??Y};
  // Legacy Forge display extent, not the Underlords cell/range rule. One
  // translucent pressure wake outlives the bolt briefly at its last location.
  releasePeel(t,age,ray);
  if(age<.095)gatheredCrest(plus(ray.p,ray.d,dist),ray.d,ray.up,1.5+age,1,1-ease(age/.095),true);
  if(dist<8.15&&age<.73)wake(t,age,ray,Math.min(dist,6.75),dist>6.75);
  const ds=Array.isArray(opts.targetDistances)?opts.targetDistances:Number.isFinite(opts.targetDistance)?[opts.targetDistance]:[];
  const p=[];
  if(Math.abs(ray.d[0])>1e-5)for(const x of ds){
    if(!Number.isFinite(x)||p.length>=6)continue;const s=(x-ray.p[0])/ray.d[0];
    if(s>=0&&s<=6.75&&!p.some(v=>Math.abs(v-s)<.008))p.push(s);
  }
  p.sort((a,b)=>a-b);
  for(let i=0;i<p.length;i++)pierced(t,age-p[i]/speed,ray,p[i],i);
  return data.subarray(0,n);
 }
 return sample;
}
export { createPowerVfx as createPowershotVfx };
