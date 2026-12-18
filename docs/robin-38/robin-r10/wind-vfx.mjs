/* Sherwood | authored wind, feather and arrow materials.
 * No global state, textures, timers or renderer. Interleaved pos(3), normal(3), rgb(3), emission(1).
 * Reuse one sampler per hero. Coordinates and release orientation come from archery motion.
 * Dynamic range 1.55..1.74 is reserved for wind materials in the optional native shader. */
export const windMaterialGLSL = `
vec3 robinWindTint(vec3 rgb,vec3 p,float mat,float elapsed){
 if(mat<1.547||mat>1.745)return rgb;
 float mantle=smoothstep(1.685,1.695,mat);
 float vein=dot(p,vec3(3.2,2.1,-3.3))+elapsed*mix(-9.0,2.75,mantle);
 float flow=sin(vein+0.65*sin(dot(p,vec3(3.3,1.4,1.7))-elapsed*2.7));
 // Glints travel along an authored wind strip. Never modulate global brightness or opacity.
 float highlight=smoothstep(0.61,0.97,flow)*smoothstep(0.10,0.89,sin(vein*0.594+0.9)*0.5+0.5);
 return min(vec3(1.12),rgb*(0.91+0.095*flow)+highlight*vec3(.11,.095,.044));
}`;
const TAU=Math.PI*2, pi=Math.PI;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=t=>(t=clamp(t),t*t*(3-2*t)), mix=(a,b,t)=>a+(b-a)*t;
const plus=(p,d,s=1)=>[p[0]+d[0]*s,p[1]+d[1]*s,p[2]+d[2]*s];
const len=(x,y,z)=>Math.hypot(x,y,z), norm=(v)=>{let l=len(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ord=(d)=>{const a=norm(Math.abs(d[1])<.9?[-d[2],0,d[0]]:cross(d,[1,0,0]));return [a,norm(cross(a,d))]};
const basisPoint=(p,dir,along,a,r,b,s)=>[p[0]+dir[0]*along+a[0]*r+b[0]*s,p[1]+dir[1]*along+a[1]*r+b[1]*s,p[2]+dir[2]*along+a[2]*r+b[2]*s];
const mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const color=(h)=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const C=Object.fromEntries(Object.entries({shade:'3e7060',jade:'62a38b',sea:'7cc4a1',milk:'b9e2b1',light:'f1e7a9',gold:'d9ad69',tip:'e6c88d',iron:'596b5d',steel:'a6bbaa',birch:'c3a56e',oak:'604736',red:'b15a49',cream:'f3ddb0',night:'384e50',mantle:'55918b',rim:'b2dcc3'}).map(([k,v])=>[k,color(v)]));
const E={silk:1.55,edge:1.60,spine:1.64,mantle:1.70,mantleRim:1.73};
const EMPTY=new Float32Array(0);

// A narrow three-dimensional triangular nib. Tip and tail close separately, avoiding a fat circular muzzle.
export function createWindVFX({boltMesh=null}={}){
 const buffer=new Float32Array(8192*10);let n=0;
 function vert(p,no,c,e){buffer[n++]=p[0];buffer[n++]=p[1];buffer[n++]=p[2];buffer[n++]=no[0];buffer[n++]=no[1];buffer[n++]=no[2];buffer[n++]=c[0];buffer[n++]=c[1];buffer[n++]=c[2];buffer[n++]=e}
 function tri(a,b,c,ca,cb=ca,cc=ca,e=0){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,l=len(nx,ny,nz);
  if(l<1e-8)return;
  const no=[nx/l,ny/l,nz/l];vert(a,no,ca,e);vert(b,no,cb,e);vert(c,no,cc,e);
 }
 function bowStrip(segments,get,wfun,sidefn,dark,bright,em,tw=0){
  let lastA,lastB,lastC;
  for(let j=0;j<=segments;j++){let u=j/segments,p=get(u),s=sidefn(u),w=Math.max(.00002,wfun(u));
   const a=plus(p,s,-w),b=plus(p,s,w),c=plus(p,[0,0,1],w*tw);
   if(j){tri(lastA,lastC,a,dark,bright,dark,em);tri(lastC,c,a,bright,bright,dark,em);tri(lastC,lastB,c,bright,dark,bright,em);tri(lastB,b,c,dark,dark,bright,em);}
   lastA=a;lastB=b;lastC=c;
  }
 }
 // Rhomboid with off-axis keel, not billboard: readable at side and along flight.
 function feather(p,d,side,length,width,k,c1,c2,e){
  const axis=norm(d),a=plus(p,axis,-length*.52),b=plus(p,axis,length*.49),le=plus(p,side,width),ri=plus(p,side,-width*.68),mid=plus(p,norm(cross(axis,side)),width*k);
  tri(a,le,mid,c2,c1,c1,e);tri(le,b,mid,c1,c1,c1,e);tri(b,ri,mid,c1,c2,c1,e);tri(ri,a,mid,c2,c2,c1,e);
 }
 function bolt(tip,d,a,b,q,shaft,ref=[0,1,0]){
  if(boltMesh?.length){
   // Share the native R6 equipment mesh before and after the release event.
   // Preserve the sampled shaft roll and don't alter the independent wind wake.
   const c=norm(cross(d,ref)),up=norm(cross(c,d));
   for(let i=0;i<boltMesh.length;i+=10){
    const x=boltMesh[i],y=boltMesh[i+1],z=boltMesh[i+2],nx=boltMesh[i+3],ny=boltMesh[i+4],nz=boltMesh[i+5];
    buffer[n++]=tip[0]+x*d[0]+y*up[0]+z*c[0];
    buffer[n++]=tip[1]+x*d[1]+y*up[1]+z*c[1];
    buffer[n++]=tip[2]+x*d[2]+y*up[2]+z*c[2];
    buffer[n++]=nx*d[0]+ny*up[0]+nz*c[0];
    buffer[n++]=nx*d[1]+ny*up[1]+nz*c[1];
    buffer[n++]=nx*d[2]+ny*up[2]+nz*c[2];
    for(let k=6;k<=9;k++)buffer[n++]=boltMesh[i+k];
   }
   return;
  }
  // Match the exact authored nocked arrow on the release frame.
  // Closed wood shaft with one narrow light facet. Physical arrow, not a ray.
  let rear=plus(tip,d,-shaft),front=plus(tip,d,-.068),r=q?.015:.012;
  for(let i=0;i<4;i++){let p=TAU*(i+.1)/4,z=TAU*(i+1.1)/4,s=[a[0]*Math.cos(p)+b[0]*Math.sin(p),a[1]*Math.cos(p)+b[1]*Math.sin(p),a[2]*Math.cos(p)+b[2]*Math.sin(p)],ss=[a[0]*Math.cos(z)+b[0]*Math.sin(z),a[1]*Math.cos(z)+b[1]*Math.sin(z),a[2]*Math.cos(z)+b[2]*Math.sin(z)];
   const a1=plus(rear,s,r),a2=plus(rear,ss,r),b1=plus(front,s,r),b2=plus(front,ss,r);
   tri(a1,b1,a2,C.oak,i%2?C.oak:C.birch,C.oak,.10);tri(b1,b2,a2,C.birch,C.birch,C.oak,.10);
  }
  const neck=plus(tip,d,-.115),headW=q?.055:.039,mid=plus(tip,d,-.072);
  for(let i=0;i<4;i++){const s=i%2?a:b,k=i>1?-1:1,other=i%2?b:a;
   let shoulder=plus(mid,s,headW*k),keel=plus(mid,other,.018*k);
   tri(tip,shoulder,keel,q?C.light:C.steel,C.iron,C.steel,q?.66:.24);tri(keel,neck,shoulder,C.steel,C.iron,C.iron,.22);}
  for(let i=0;i<3;i++){let ph=i*TAU/3+.3,s=plus(a.map(v=>v*Math.cos(ph)),b,Math.sin(ph));
   let base=plus(rear,d,.021),fin=plus(plus(base,d,.019),s,.055),lead=plus(base,d,.145),split=plus(base,d,.067);
   tri(base,fin,split,C.red,C.cream,C.red,.12);tri(fin,lead,split,C.cream,C.cream,C.red,.12);}
 }
 // Deliberately broken, shoulder-shaped drafts. Nothing crosses the face; no complete enclosing ring.
 function mantle(t,r,anchor){
  if(t<0||t>=3||r!==3)return;
  const f=(.34+.66*ease(t/.18))*(1-ease((t-2.67)/.33)),cy=clamp((anchor?.[1]??1.85)+.22,1.65,2.7);
  if(f<.003)return;
  for(let s of [-1,1])for(let k=0;k<2;k++){
   let sh=.55+k*.43,dr=t*.98+k*1.6+s*.13,thick=k?.027:.048;
   const curve=u=>{let lift=Math.sin(u*pi),sway=Math.sin(dr+u*4.2),drop=u*u;return [
    (anchor?.[0]??0)-.12-.85*u-.17*lift+.10*sway*lift+.08*k,
    cy-.32+sh*.20+.19*lift-.73*drop+.055*Math.sin(u*6+dr)*lift,
    (anchor?.[2]??0)+s*(.33+.36*lift+.14*u+.13*k)+.055*sway*lift
   ]};
   bowStrip(14,curve,u=>f*thick*Math.pow(Math.sin(pi*u),.85),u=>[.07,.91+.08*Math.sin(u*2+dr),s*.32],C.mantle,k?C.sea:C.rim,k?E.mantle:E.mantleRim,.25);
   if(k===0)for(let j=0;j<3;j++){let u=.45+j*.16,q=curve(u);feather(q,norm([-.48,-.56-.14*u,s*.20]),[.32,-.1,s*.80],(.14+j*.038)*f,.023*f,.25,C.rim,C.mantle,E.mantle);}
  }
 }
 function charge(t,grip,axis,side,up){
  if(t<.035||t>=1.5)return;const u=ease(t/1.5);
  for(let lane=0;lane<4;lane++){
   let ph=lane*TAU/4+.37, phase=t*(1.9+lane*.12), scale=.54+.53*u;
   // Air gathers *toward* the arrow rest in asymmetric arcs, not orbital hoops.
   const curve=v=>{let tail=1-v,roll=ph+phase*.28+v*.80,rad=Math.pow(tail,1.16)*scale*(lane%2?.42:.51);
    return basisPoint(grip,axis,.055+tail*(.24+.16*u)+.18*Math.sin(v*pi),side,Math.cos(roll)*rad,up,Math.sin(roll)*rad+Math.sin(v*pi)*.046);};
   const sf=v=>norm(plus(side.map(x=>x*Math.cos(ph+phase*.28+v*.80)),up,Math.sin(ph+phase*.28+v*.80)));
   bowStrip(12,curve,v=>Math.pow(Math.sin(pi*v),.62)*(.020+.031*u)*(lane===0||lane===2?1:.60)*u,sf,C.shade,lane%2?C.milk:C.sea,E.silk,.19);
   for(let j=0;j<2;j++){const v=(phase*.64+lane*.237+j*.5)%1,w=.033*u*Math.sin(v*pi);if(w>.004){const cp=curve(v),toward=norm([axis[0]-.38*sf(v)[0],axis[1]-.38*sf(v)[1],axis[2]-.38*sf(v)[2]]);feather(cp,toward,sf(v),.14*u,w,.33,j?C.light:C.sea,C.shade,E.edge);}}
  }
  if(u>.46){let f=ease((u-.46)/.54);const tip=plus(grip,axis,.06);feather(tip,axis,up,.10+.16*f,.016+.012*f,.3,C.light,C.jade,E.spine);}
 }
 function wake(tip,d,a,b,age,q,dist){
  let l=Math.min(dist+.008,q?1.80:.90),fade=ease(age/.042);
  if(l<.09)return;
  const count=q?3:2;
  for(let j=0;j<count;j++){
   let s=j%2?1:-1;const curve=u=>{let w=Math.sin(u*pi)*u,ang=s*.27+u*2.1+j*1.89+age*.60;
    const spread=q?.21:.069;return basisPoint(tip,d,-.08-u*l,a,Math.sin(ang)*spread*w,b,Math.cos(ang)*spread*w+(q?.075:.03)*u*u);};
   const sf=u=>norm(plus(a.map(v=>v*Math.sin(j+u*1.4)),b,Math.cos(j+u*1.4)));
   bowStrip(q?13:7,curve,u=>Math.pow(Math.sin(pi*u),.67)*(1-.66*u)*(q?(j===0?.051:.029):.026)*fade,sf,q?C.jade:C.shade,j%2?C.light:C.milk,j%2?E.edge:E.silk,.18);
  }
  if(q){for(let j=0;j<4;j++){let u=(.13+j*.226+age*.21)%1,ang=j*2.31+.8,rad=(.025+.15*u),base=basisPoint(tip,d,-u*l,a,Math.cos(ang)*rad,b,Math.sin(ang)*rad);feather(base,d,b,.13*(1-.5*u),.011,.2,C.milk,C.jade,E.spine);}}
 }
 function impact(age,p,d,a,b,q,hitIndex){
  let life=q?.42:.28;if(age<0||age>=life)return;let u=age/life,fade=1-ease(u),f=Math.sin(pi*clamp(u*2.8)),inten=Math.pow(.90,hitIndex);
  // One hard, warm contact pin followed by asymmetric wood/spirit splinters at the target, no billboard flash.
  if(u<.36){let g=(.5+.5*f)*fade;feather(p,d,b,(q?.37:.16)*g,(q?.088:.059)*g,.6,C.light,C.tip,E.spine);}
  if(q&&u<.72){let z=ease(u/.62),ff=(1-ease(u/.72))*inten;
   for(let j=0;j<4;j++){const ang=j*TAU/4+.32, radial=norm(plus(a.map(x=>x*Math.cos(ang)),b,Math.sin(ang)));
    const tangent=norm(cross(d,radial)), start=plus(p,radial,z*.06);
    const bend=v=>basisPoint(start,d,-(.03+.16*z)*v+.035*Math.sin(pi*v),radial,(.10+.43*z)*v,tangent,(.043+.045*z)*Math.sin(pi*v));
    bowStrip(6,bend,v=>ff*.047*Math.pow(Math.sin(pi*v),.64),()=>tangent,C.jade,C.light,E.edge,.34);
   }
  }
  const count=q?8:5;
  for(let j=0;j<count;j++){
   let ph=j*2.39996+.30*hitIndex,sp=.42+(j%3)*.17,away=q?(j%3===0?.53:-.28):-.57,fl=norm(basisPoint([0,0,0],d,away,a,Math.cos(ph)*sp,b,Math.sin(ph)*sp));
   const shot=u*life*(q?2.45:1.52),v=plus(p,fl,shot);v[1]-=.45*u*u*life;
   let w=(q?.024:.016)*fade*inten;
   const qside=ord(fl)[0];feather(v,fl,qside,(q?.124:.084)*(.28+.72*f+.32*fade)*inten,w,.5,j%3===1?C.cream:C.sea,j%3===1?C.gold:C.shade,j%3===1?.4:E.edge);
  }
 }
 return function sample(rank,pose,t,motion,opts={}){
  n=0;if(!Number.isFinite(t)||!motion)return EMPTY;
  const bow=motion.bow||{},shot=motion.shot||{},q=pose==='cast',aa=/^attack[23]?$/.test(pose);
  if(!q&&!aa&&!Number.isFinite(opts.elapsedSinceQ))return EMPTY;
  const timer=Number.isFinite(opts.elapsedSinceQ)?opts.elapsedSinceQ:q?t:Infinity;
  mantle(timer,rank,motion.LS&&motion.RS?mix3(motion.LS,motion.RS,.5):null);
  if(!q&&!aa)return buffer.subarray(0,n);
  // A prior, genuine contact may still be fading across the next .9s attack
  // cycle. Only that already-authored impact survives, not the projectile.
  const carry=aa?opts.previousImpact:null;
  if(carry&&Number.isFinite(carry.age)&&carry.age>=0&&carry.age<.28
    &&carry.point?.length===3&&carry.point.every(Number.isFinite)
    &&carry.dir?.length===3&&carry.dir.every(Number.isFinite)){
   const pd=norm(carry.dir),[pa,pb]=ord(pd);
   impact(carry.age,carry.point,pd,pa,pb,false,0);
  }
  const od=shot.direction||bow.direction||[1,0,0],d=norm(od),[a,b]=ord(d);
  const grip=bow.front||bow.grip||[.95,2.3,.12];
  if(q)charge(Number.isFinite(opts.chargeVisualTime)?opts.chargeVisualTime:t,grip,d,a,b);
  const age=Number.isFinite(shot.secondsSinceRelease)?shot.secondsSinceRelease:t-(q?1.5:.4);
  if(!shot.released||age<0)return buffer.subarray(0,n);
  const p=shot.origin||grip,spd=(Number.isFinite(shot.speed)&&shot.speed>0)?shot.speed:(q?12:5),dist=age*spd;
  let ds=Array.isArray(opts.targetDistances)?opts.targetDistances:Number.isFinite(opts.targetDistance)?[opts.targetDistance]:[];
  // A target is a real, registered collision plane. No extra targets or invented impacts.
  const planes=[];
  for(const x of ds.slice(0,16))if(Number.isFinite(x)&&Math.abs(d[0])>1e-5){const travel=(x-p[0])/d[0];if(travel>=0&&!planes.some(s=>Math.abs(s-travel)<.009))planes.push(travel);}
  planes.sort((x,y)=>x-y);
  const stop=aa&&planes.length?planes[0]:Infinity,reach=(q?6.75:4.15);
  if(dist<stop&&dist<=reach){const tip=plus(p,d,dist);const sh=bow.shaftTip&&bow.shaftTail?clamp(len(bow.shaftTip[0]-bow.shaftTail[0],bow.shaftTip[1]-bow.shaftTail[1],bow.shaftTip[2]-bow.shaftTail[2]),.20,1.8):.99;bolt(tip,d,a,b,q,sh,bow.up);wake(tip,d,a,b,age,q,dist);}
  for(let i=0;i<(q?planes.length:Math.min(1,planes.length));i++){let dd=planes[i];if(dd<=reach)impact(age-dd/spd,plus(p,d,dd),d,a,b,q,i);}
  return buffer.subarray(0,n);
 };
}
