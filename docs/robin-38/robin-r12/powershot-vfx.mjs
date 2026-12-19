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
 if(lane==1.0){
   float folds=sin(worldPos.x*16.5+worldPos.y*26.0-worldPos.z*41.0);
   float thread=pow(smoothstep(.22,.96,folds*.70+rip*.30),3.0);
   float holes=smoothstep(-.31,.74,rip*.72+cells*.28);
   image=mix(rgb*.68,vec3(.94,1.,.51),thread*.64);
   alpha*=.30+.55*holes+.15*thread;
 }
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
 mint:'a8f765', acid:'94f23d', jade:'208a36', moss:'245e32', spring:'d9ff9b', pearl:'dbedcb',steel:'78a0a4',north:'668f9e',sap:'98c5aa',sun:'f0d7a2',blue:'79a4ac'
}).map(([k,v])=>[k,color(v)]));
const tag=(i,w)=>2.035+.20*i+.145*clamp(w);
const env=(u,lead=.62,trail=.9)=>Math.pow(Math.max(0,Math.sin(PI*u)),mix(lead,trail,u));
const fin=p=>p?.length===3&&p.every(Number.isFinite);
const point=(p,d,h,b,x,c,z)=>[p[0]+d[0]*h+b[0]*x+c[0]*z,p[1]+d[1]*h+b[1]*x+c[1]*z,p[2]+d[2]*h+b[2]*x+c[2]*z];
const axis=(d,up=Y)=>{const a=norm(cross(d,Math.abs(dot(d,up))>.98?Z:up),Z);return [a,norm(cross(a,d),Y)];};
const unitMantle=(right,s)=>norm(plus(mul(Y,.33),right,s),Y);
export function powerOpacity(em,p,n,t,v=Z){
 if(em<2||em>=3)return 1;
 const lane=Math.floor(clamp((em-2)*5,0,4)),c=clamp((em-(2.035+.2*lane))/.145);
 const a=Math.abs(dot(norm(n,Y),norm(v,Z))),grazing=(1-a)**1.85,
   e=dot(p,[3.2,5.625,-4.1])-t*(8.1-1.42*lane),cells=Math.sin(e*1.52+Math.sin(e*.56+t*.9)*1.13);
 const br=ease((cells+.40)/.96);
 const alpha=clamp(Math.pow(c,.79)*(.53+.25*br+.22*a+.15*grazing)*(lane===3?.89:lane===0?.92:1.04),0,.90);
 if(lane!==1)return alpha;
 const folds=Math.sin(p[0]*16.5+p[1]*26-p[2]*41), rip=Math.sin(e+Math.sin(dot(p,[7.7,-2.4,8])+t*4.2)*.82);
 return alpha*(.30+.55*ease((rip*.72+cells*.28+.31)/1.05)+.15*ease((folds*.70+rip*.30-.22)/.74)**3);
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
  // A brief grazing light tight to the shoulders, never a fluttering cloak.
  for(let k=0;k<2;k++){
   const s=k?1:-1,anchor=plus(plus(shoulder,right,.33*s),behind,.045),ph=time*3;
   const curve=u=>point(anchor,behind,.11+.16*u,right,s*(.064+.096*u),Y,.16-.29*u);
   film(7,curve,()=>unitMantle(right,s),u=>env(u,.55,.72)*.052*amp,
     [C.silt,C.oil,C.pearl],3,u=>env(u,.65,.82)*amp*.48,ph);
  }
 }
 // The shaft owns the effect. Each row is a cut of a single pressure pocket,
 // broad for only a few frames after release; no continuous air ribbons.
 function compression(p,d,up,length,width,gain,lane,phase){
  if(gain<.012||length<.015||width<.008)return;
  const [a,b]=axis(d,up),sides=reduced?10:14,profile=[
   [-.89,.02],[-.65,.23],[-.34,.40],[-.12,.66],[.03,.96],[.13,.77],[.23,.42],[.32,.014]];
  const rows=profile.map(([x,r],i)=>Array.from({length:sides},(_,j)=>{
   const th=j*TAU/sides, grain=.88+.16*Math.sin(j*3.72+i*.95)+.09*Math.cos(j*2.83-i*.71),
     w=r*width*grain, p0=point(p,d,length*x,a,w*Math.cos(th),b,.53*w*Math.sin(th));
   return [p0, j%4===0?C.spring:i<3?C.jade:C.mint,
     tag(lane,gain*(.16+.76*r)*(.61+.36*Math.sin(j*7.41+phase+i*.69)**2))];
  }));
  function face(A,B,D){tri(A[0],B[0],D[0],A[1],B[1],D[1],A[2],B[2],D[2]);}
  for(let i=1;i<rows.length;i++)for(let j=0;j<sides;j++){
   const k=(j+1)%sides,A=rows[i-1][j],B=rows[i-1][k],D=rows[i][j],E=rows[i][k];
   face(A,B,E);face(A,E,D);
  }
 }
 function charge(t,q,p){
  if(t<=0||!Number.isFinite(t))return;
  const f=ease((clamp(p)-.023)/.89);if(f<.012)return;
  const bow=q.bow??{}, r=bow.shaftTip??bow.front??bow.grip??[.9,2.1,0], d=norm(bow.direction??X),up=bow.up??Y;
  compression(r,d,up,.10+.16*f,.038+.125*f,.18+.78*f,0,t);
  const [a,b]=axis(d,up);
  for(let i=0;i<Math.min(reduced?4:7,2+Math.floor(f*6));i++){
   const u=(t*(2.9+.43*i)+i*.38197)%1,k=Math.sin(u*PI),h=i*2.399963,dr=(1-u)*(.12+.15*f);
   const p0=point(r,d,.11*(1-u),a,Math.cos(h)*dr,b,Math.sin(h)*dr);
   shred(p0,d,a,.030+.030*f,.008+.005*f,.05,i%2?C.mint:C.spring,4,k*f*.82);
  }
 }
 // The Valve reference has a narrow yellow-green flash on the path
 // already travelled, a brighter arrow tip and a faint tail that vanishes
 // after the pass. It does not have a green projectile shell or wings.
 function release(age,ray,dist){
  if(age<0||dist>8.15)return;
  const frontDist=Math.min(6.75,dist),gain=ease(age/.025)*(1-ease((age-.37)/.28));
  if(gain<.012||frontDist<.015)return;
  const [a,b]=axis(ray.d,ray.up),tip=plus(ray.p,ray.d,frontDist);
  const flash=1-ease((dist-6.75)/.36);
  compression(plus(tip,ray.d,.037),ray.d,ray.up,.24,.065,gain*flash,1,age);
  // One straight, tapering flash with a shaded ochre-green fringe. No
  // waves, curl or strands. Dimming travels down the actual arrow path.
  const length=Math.min(frontDist,3.8),start=plus(tip,ray.d,-length),steps=reduced?10:17,S=6;
  const rows=[];
  for(let i=0;i<=steps;i++){
   const u=i/steps, tail=ease(u/.39), cutoff=1-ease((u-.92)/.10),
    intensity=(.23+.82*tail)*cutoff*gain,
    w=(.017+.038*ease(u))*(.26+.74*tail);
   const p=plus(start,ray.d,length*u);
   rows.push(Array.from({length:S},(_,j)=>{
    const h=j*TAU/S;
    return [point(p,ray.d,0,a,w*Math.cos(h),b,w*.68*Math.sin(h)),
       j%2===0?C.spring:C.acid,tag(1,intensity)];
   }));
  }
  function face(A,B,D){tri(A[0],B[0],D[0],A[1],B[1],D[1],A[2],B[2],D[2]);}
  for(let i=1;i<rows.length;i++)for(let j=0;j<S;j++){
   const k=(j+1)%S,A=rows[i-1][j],B=rows[i-1][k],D=rows[i][j],E=rows[i][k];
   face(A,B,E);face(A,E,D);
  }
  if(age<.10){
   const boost=1-ease(age/.10);
   compression(ray.p,ray.d,ray.up,.14,.037,boost*.64,0,age);
  }
 }
 function pierced(_t,age,ray,travel,id){
  const life=.135;if(age<0||age>=life)return;
  const u=age/life,exp=ease(u),str=(1-exp)*Math.pow(.87,id),[a,b]=axis(ray.d,ray.up);
  const point0=plus(ray.p,ray.d,travel);
  for(let k=0;k<(reduced?5:9);k++){
   const h=k*2.399963+.18,rad=plus(mul(a,Math.cos(h)),b,Math.sin(h)),T=norm(cross(ray.d,rad),Y);
   const p=plus(plus(point0,rad,.016+(.093+.096*(k%4)/3)*exp),ray.d,exp*(k%3-.65)*.11);
   const D=norm(plus(mul(rad,1),ray.d,(.24+.25*(k%3))/2));
   shred(p,D,T,.069+.104*str,.009+.019*str,.18,k%3===0?C.spring:C.mint,2,str*.92);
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
  release(age,ray,dist);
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
