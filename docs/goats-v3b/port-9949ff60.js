;(() => {
'use strict';
const idKey='goats', version='goats-reference-v3b-mantles';
let installed=false;
function install(){if(installed)return;
/* SEVEN KIDS / PL — isolated predictable demonstration of Spirit Lance and Juxtapose. */
;(()=>{
 'use strict';
 const H='goats',R=[2,4,6],DU={idle:3.1,walk:.94,attack:1.04,cast:5.72,hit:.56,death:1.85,victory:2.8,stun:1.60,knock:1.05,jump:1.12};
 const active=()=>id===H&&!!viewer?.model?.meta?.goatsSculpt;
 const variant=()=>((attackIndex||0)%3+3)%3;
 const S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},lerp=(a,b,u)=>a+(b-a)*u;
 const vhash=n=>{let m=Math.sin(n*127.1+311.7)*43758.5453;return m-Math.floor(m);};
 const oldDistance=goatsDistance,oldDuration=goatsDuration,oldContact=goatsContact,oldEvents=goatsEvents,oldSwarm=goatSwarmOn,oldPose=goatsPose,oldVFX=goatsVFX;
 function distance(){return training.preset==='auto'?(clip==='cast'?3.25:2.06):training.preset==='near'?1.68:training.preset==='far'?9.5:training.distance;}
 function motion(){return window.goatsPLMotion;}
 function facts(){
  const m=motion(),dist=distance(),vis=training.enabled;
  const release=m?.castRelease??.52,range=6.2,hit=vis&&dist<=range&&dist>.48;
  const from=originCache();
  const z=Math.max(.56,Math.min(range+.06,dist-(hit?.29:0))),dest=[0,1.31,z];
  const time=release+.12+Math.hypot(dest[0]-from[0],dest[1]-from[1],dest[2]-from[2])*.067;
  return {origin:from,dest,release,time,hit,range,dist};
 }
 let socketCache=new WeakMap(),poseCache=new WeakMap();
 function originCache(){
  const m=motion();if(!m||!viewer)return [.39,1.22,.47];
  if(socketCache.has(viewer))return socketCache.get(viewer);
  let p=m.hand?.(m.castRelease)||[.39,1.22,.47];
  if(!Array.isArray(p)||!p.every(Number.isFinite))p=[.39,1.22,.47];
  socketCache.set(viewer,p);return p;
 }
 function cast(t=clock){return facts();}
 function projectile(t=clock){
  if(clip!=='cast')return null;
  const f=facts();if(t<f.release||t>f.time)return null;
  const u=(t-f.release)/(f.time-f.release),p=f.origin.map((x,k)=>lerp(x,f.dest[k],u));
  p[1]+=.22*Math.sin(Math.PI*u);
  const dir=f.dest.map((x,k)=>x-f.origin[k]+(k===1?.22*Math.PI*Math.cos(Math.PI*u):0));
  const len=Math.hypot(...dir)||1;
  return {p,dir:dir.map(x=>x/len),u,release:f.release,impact:f.time,hit:f.hit};
 }
 function aa(i=variant(),z=distance()){
  if(!training.enabled||z>2.7||z<=.45)return null;
  const m=motion(),b=m?.contact?m.contact(i,z):{time:m?.hitTimes?.[i]??.48,point:[0,1.15,z-.29]};
  if(!b||b.hit===false||!b.point?.every(Number.isFinite))return null;
  return {...b,type:'hit',source:'spear',variant:i,index:0,time:b.time??m?.hitTimes?.[i]??.48,damageScale:1};
 }
 function spot(i,z,spawn=false){
  const ang=([0,-43,43,-86,86,-129,129][i]||0)*Math.PI/180,r=1.84+.13*Math.floor((i-1)/2);
  return [Math.sin(ang)*r*(spawn?.74:1),0,z-Math.cos(ang)*r*(spawn?.68:1)];
 }
 function waves(t){
  if(!active()||!training.enabled||!['attack','cast'].includes(clip))return {events:[],units:[]};
  const q=clip==='cast',rank=star-1,lim=R[rank],z=distance(),ev=[],clones=[],A=q?null:aa(),C=q?facts():null;
  const make=(when,source,seed)=>{
   const i=clones.length+1;if(i>lim)return;
   const born=spot(i,z,true),dest=spot(i,z),expires=q?Math.min(5.43,when+4.1):when+3.8;
   clones.push({i,born,dest,time:when,expires,source,seed});ev.push({type:'summon',source,time:when,index:i,point:born,healthScale:.5,damageScale:.5,expires});
  };
  if(q){
   if(t>=C.release)ev.push({type:'projectile_release',source:'spirit_lance',time:C.release,point:C.origin,index:0});
   if(!C.hit||t<C.time)return {events:ev,units:[]};
   ev.push({type:'hit',source:'spirit_lance',time:C.time,point:C.dest,index:0,magic:true,damageScale:.84});
   ev.push({type:'slow',source:'spirit_lance',time:C.time,point:C.dest,index:0,duration:1.55,amount:[.18,.24,.30][rank]});
   make(C.time+.035,'spirit_lance',11);
   const queue=[];
   const enqueue=c=>{
    c.beats=[];
    for(let beat=0;beat<3;beat++){const tm=c.time+.60+(c.i%3)*.035+beat*.88;if(tm<c.expires&&tm<=4.70){c.beats.push(tm);queue.push({tm,c,beat});}}
   };
   enqueue(clones[0]);
   // Process attack triggers in chronological order; scrub never changes an
   // already-created clone's ID, birth coordinate, or color.
   while(queue.length){
    queue.sort((a,b)=>a.tm-b.tm||a.c.i-b.c.i);
    const {tm,c,beat}=queue.shift();if(t<tm)break;
    ev.push({type:'illusion_hit',source:'illusion',time:tm,index:c.i,point:[Math.sign(c.dest[0])*.31,1.20,z+Math.sign(c.dest[2]-z)*.27],damageScale:.5});
    if(vhash(3+(c.i-1)*37+beat*19)<[.47,.56,.63][rank]){
     const spawn=tm+.067,old=clones.length;
     // Reserve the slot now, so attack order remains stable across subframes.
     make(spawn,'juxtapose',(c.i-1)*19+beat);
     if(clones.length>old)enqueue(clones.at(-1));
    }
   }
  }else if(A){
   if(t>=A.time)ev.push(A);
   const id0=(attackIndex||0);
   // Loop-local playback with carried illusions reconstructed from confirmed prior loop hits.
   for(let j=2;j>=0;j--){
    const beat=id0-j,when=A.time-j*DU.attack+.045;
    if(beat<1||t<when||t>=when+3.8||vhash(beat*13+1)>[.53,.61,.68][rank])continue;
    make(when,'juxtapose',beat);
   }
  }
  for(const c of clones)if(t>=c.expires)ev.push({type:'summon_death',source:'illusion',time:c.expires,index:c.i,point:c.dest});
  return {events:ev.filter(e=>e.time<=t).sort((a,b)=>a.time-b.time),units:clones.filter(c=>t>=c.time&&t<c.expires+.18)};
 }
 function events(t=clock){return waves(t).events;}
 function entities(t=clock){
  const f=waves(t);
  return f.units.map(c=>{
   const age=t-c.time,out=Math.min(1,(c.expires+.18-t)/.18),stride=S(age/.47);
   const [x,z]=[lerp(c.born[0],c.dest[0],stride),lerp(c.born[2],c.dest[2],stride)];
   const aim=Math.atan2(-x,distance()-z);
   const strikeAt=c.beats?.find(b=>t>=b-.48&&t<=b+.53);
   return {...c,x,z,yaw:aim,age,out:Math.max(0,out),strike:strikeAt===undefined?-1:t-strikeAt};
  });
 }
 function clonePose(q,v,d){
  const me=motion();if(!me?.sample)return null;
  let c=poseCache.get(viewer);if(!c){c=new Map();poseCache.set(viewer,c);}
  const frame=Math.max(0,Math.round(q*32)),k=[v,frame,d.toFixed(2),star].join('/');
  if(c.has(k))return c.get(k);
  const W=me.sample(frame/32,{action:v<0?'idle':'attack',variant:Math.max(0,v),dist:d});
  if(c.size>350)c.clear();
  c.set(k,W);return W;
 }
 function drawClones(t){
  if(!viewer?.W||!viewer.J)return;
  const leader=viewer.J.filter(j=>/^G0/.test(j.n)),units=entities(t),root=viewer.jidx.G0Base,W=viewer.W;
  if(root===undefined||!W[root])return;
  const X=W[root][12],Z=W[root][14];
  for(let i=1;i<=6;i++){
   const u=units.find(v=>v.i===i);
   const entry=u?S((u.age+.027)/.13)*u.out:0;
   const scale=(goatScale[i]||.92)*entry;
   const ss=goatScale[i]||.92;
   const near=u?Math.hypot(u.x,distance()-u.z):2;
   const v=u&&u.strike>=-.48&&u.strike!==-1?((i-1)%3):-1;
   let source=u?clonePose(v<0?(u.age*.91+i*.18)%2.5:u.strike+.48,v,v<0?2:Math.min(2.69,near/ss)):null;
   const originX=source?0:X,originZ=source?0:Z;
   source||=W;
   const impulse=0;
   const a=u?u.yaw:0,cs=Math.cos(a),sn=Math.sin(a);
   for(const j of leader){
    const from=source[viewer.jidx[j.n]],out=viewer.jidx['G'+i+j.n.slice(2)];
    if(out===undefined||!from)continue;
    // The local duplicate mesh is already sculpted at ss; world translation
    // uses ss too, whereas orientation columns multiply only the reveal/fade.
    if(!u||entry<.005){W[out]=[0,0,0,0,0,0,0,0,0,0,0,0,0,-1.3,0,1];continue;}
    const matrix=from.slice();
    const nx=(from[12]-originX)*scale,nz=(from[14]-originZ)*scale;
    for(let k=0;k<12;k+=4){
     matrix[k]=entry*(cs*from[k]+sn*from[k+2]);matrix[k+1]=entry*from[k+1];matrix[k+2]=entry*(-sn*from[k]+cs*from[k+2]);
    }
    const bob=(1-S(u.age/.52))*.062*Math.sin((u.age+.07)*22+i*.68);
    matrix[12]=u.x+(sn*impulse)+cs*nx+sn*nz;
    matrix[13]=Math.max(0,from[13]*scale)+Math.max(0,bob);
    matrix[14]=u.z+(cs*impulse)-sn*nx+cs*nz;
    W[out]=matrix;
   }
  }
 }
 goatSwarmOn=function(){return active()?false:oldSwarm();};
 goatsDistance=function(){return active()?distance():oldDistance();};
 goatsDuration=function(){return active()?(DU[clip]||1.24):oldDuration();};
 goatsContact=function(){if(!active())return oldContact();if(clip==='cast'){const c=facts();const e=c.hit?{type:'hit',source:'spirit_lance',time:c.time,point:c.dest,index:0}:null;training.contact=e;return e;}const e=clip==='attack'?aa():null;training.contact=e;return e;};
 goatsEvents=function(t){return active()?events(t):oldEvents(t);};
 goatsPose=function(t){
  if(!active()||!motion()?.pose)return oldPose(t);
  motion().pose(t);drawClones(t);
 };
 goatsVFX=function(){if(!active())return oldVFX();goatsContact();};
 const prevSet=setClip;
 setClip=function(c){
  const n=active();
  if(n&&c==='attack'&&clip!=='attack')attackIndex=-1;
  const from=clip,yaw=state.yaw,pitch=state.pitch;
  const r=prevSet.apply(this,arguments);
  if(n&&from==='idle'&&['attack','cast'].includes(c)&&Math.abs(yaw-37)<.6&&Math.abs(pitch-14)<.6){
    state.yaw=108;state.pitch=17;viewer._forgeCamera=null;
  }
  return r;
 };
 const beforeScene=sceneParticles;
 sceneParticles=function(){
  if(!active()||!window.forgePhysicalScene)return beforeScene.apply(this,arguments);
  return window.forgePhysicalScene(['attack','cast'].includes(clip)?trainingVisuals():[]);
 };
 const beforePart=forgePiePartVisible;
 forgePiePartVisible=function(v,p){
  if(active()&&v===viewer&&/^G[1-6]/.test(v.J[p.ji]?.n||'')){
   const W=v.W[p.ji];if(!W||!(Math.abs(W[0])+Math.abs(W[1])+Math.abs(W[2])>.015))return false;
  }
  return beforePart(v,p);
 };
 window.goatsPLQA={active,events,entities,cast,projectile,contact:aa,variant,distance};
 window.goatPLFxFrame=function(t=clock){if(!active())return null;return {variant:variant(),tipAt:(s)=>motion()?.tip?.(s,0)||motion()?.spearTip?.(),events:events(t),projectile:projectile(t)};};
/* Fit Goat Q to the leader and all six flanks. Fixed during a clip, free orbit still respected. */
function goatCastFit(ar,z,rank,withTarget){
 const yaw=state.yaw*Math.PI/180,pi=state.pitch*Math.PI/180,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pi),cp=Math.cos(pi);
 const tan=Math.tan(.31);
 const right=[cy,0,-sy],up=[-sp*sy,cp,-sp*cy],back=[cp*sy,sp,cp*cy];
 const lo=z<=6.2&&withTarget?-.91:-.86;
 const hi=withTarget?(z<=6.2?z+(rank>1?2.16:1.04):Math.max(1.70,Math.min(z+.34,9.85))):1.51;
 const x=withTarget&&z<=6.2?(rank>1?2.92:2.22):.98,mid=(lo+hi)*.5;
 const target=[0,1.08,mid],mul=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
 let d=4.8;
 const add=(a,b,c,r)=>{
  const p=[a,b-target[1],c-mid],near=mul(p,back)+r;
  d=Math.max(d,near+(Math.abs(mul(p,right))+r)/(tan*ar*.91),near+(Math.abs(mul(p,up))+r)/(tan*.88));
 };
 // Use capsules around intended formations, not a wide stage rectangle,
 // so a near side angle still keeps individual faces and painted impacts large.
 add(0,.82,0,1.02);
 add(0,1.15,withTarget?z:.12,.97);
 if(withTarget&&z<=6.2)for(let i=1;i<=R[rank-1];i++){
  const p=spot(i,z);add(p[0],.79,p[2],.80);
 }
 if(withTarget&&z>6.2)add(0,.64,Math.min(z,6.20),.19);
 return {target,d:Math.max(d*.92,withTarget?6.20:4.7),envelope:[lo,hi,x]};
}

 const prevFrame=forgeCamera;
 forgeCamera=function(dt){
  if(active()){
   const z=training.enabled?distance():0;
   const box=document.querySelector('#viewport')?.getBoundingClientRect(),ar=box?box.width/Math.max(1,box.height):1;
   const q=clip==='cast',inspect=['idle','walk','victory','hit','death','stun','knock','jump'].includes(clip);
   if(q){
    const c=goatCastFit(Math.max(.68,ar),z,star,training.enabled);
    viewer.target=c.target;viewer.dist=c.d;
   }else{
    viewer.target=[0,1.03,inspect?.10:training.enabled?Math.min(z*.44,2.7):.12];
    viewer.dist=(inspect?4.65:training.enabled?5.90+Math.min(z,5)*.24:5.15)*Math.max(1,.90/ar);
   }
  }
  return prevFrame(dt);
 };
 const prevInfo=renderInfo;
 renderInfo=function(){if(active()){
   Object.assign(info[H],{
    q:'Примарний спис · Spirit Lance',qt:'Кидає примарний спис. На влучанні він сповільнює ціль і створює одного двійника поруч.',
    p:'Роздвоєння · Juxtapose',pt:'Влучання козеняти або двійника може створити наступного. Двійники мають 50% здоров’я і шкоди оригіналу. Ліміт 2 / 4 / 6.',
    e2:'До чотирьох активних двійників.',e3:'До шести активних двійників.',
    notes:'Воксельний списник за референсом. Три атаки в циклі: прямий випад, низький мах і важкий удар згори. Двійники та шкода у стенді демонстраційні.'
   });
  }
  const r=prevInfo.apply(this,arguments);
  const el=document.querySelector('#refnote');
  if(active()&&el){
   const link=document.createElement('a');link.href=window.forgeFreshAsset('./goats-v3b/attacks-reference.webp?forgeRev=0353f9ec42e8fe1e1aaf');
   link.target='_blank';link.rel='noopener';link.textContent='Дивитися референс атак і VFX';
   el.replaceChildren(link);
  }return r;
 };
})();


/* GOATS_PL_MOTION_V3 — one real rigid spear, actual two-hand grasp, grounded keyed choreography. */
;(function(){
'use strict';
const H='goats',D=1.04,RANGE=2.70,HIT=.48,RELEASE=.52,TAU=2*Math.PI;
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x);},add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),mag=a=>Math.hypot(...a),unit=a=>mul(a,1/(mag(a)||1)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v3=(x,y,z)=>[x,y,z],Y=Math.PI/180;
const goJoint=(n,i=0)=>viewer.jidx['G'+i+n],goW=(n,i=0)=>viewer.W[goJoint(n,i)],goAt=(n,i=0,p=[0,0,0])=>vfxPoint(goW(n,i),...p);
const goPut=(n,W,i=0)=>{if(Number.isInteger(goJoint(n,i)))viewer.W[goJoint(n,i)]=W;};
function easeKeys(t,keys){
 if(t<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){
  const a=keys[i-1],b=keys[i],u=S((t-a[0])/(b[0]-a[0]));return typeof a[1]==='number'?a[1]+(b[1]-a[1])*u:lerp(a[1],b[1],u);}
 return keys.at(-1)[1];
}
function pulse(t,a,b,c){return S((t-a)/(b-a))*(1-S((t-b)/(c-b)));}
function centeredAxis(yaw,pitch){return [Math.sin(yaw*Y)*Math.cos(pitch*Y),Math.sin(pitch*Y),Math.cos(yaw*Y)*Math.cos(pitch*Y)];}
function staffMatrix(pos,aim,stable=false){
 const axis=unit(aim),forwardRef=Math.abs(axis[1])>(stable?.995:.89)?[0,0,1]:[0,1,0];
 const x=unit(cross(axis,forwardRef)),z=cross(x,axis);
 return [...x,0,...axis,0,...z,0,...pos,1];
}
function palmMatrix(pos,aim){
 const z=unit(aim),x=unit(cross([0,1,0],z)),y=cross(z,x);return [...x,0,...y,0,...z,0,...pos,1];
}
function limb(dist,want,Aname,Bname,Fname,pole,foot=false){
 const A=viewer.J[goJoint(Aname)],B=viewer.J[goJoint(Bname)],F=viewer.J[goJoint(Fname)];
 const q=goAt(Aname),d0=sub(want,q),L1=mag(B.t),L2=mag(F.t),max=L1+L2-.001;
 if(foot){
  // When the torso reaches its limit, move the hoof on XZ; never lift it above the planted sole.
  const allowed=Math.sqrt(Math.max(.0005,max*max-d0[1]*d0[1])),h=Math.hypot(d0[0],d0[2]);
  if(h>allowed){want=[q[0]+d0[0]*allowed/h,want[1],q[2]+d0[2]*allowed/h];}
 }
 const delta=sub(want,q),d=unit(delta),r=Math.max(Math.abs(L1-L2)+.001,Math.min(max,mag(delta)));
 let k=sub(pole,mul(d,dot(pole,d)));if(mag(k)<.00001)k=cross(d,[1,0,0]);
 const u=(L1*L1-L2*L2+r*r)/(2*r),h=Math.sqrt(Math.max(0,L1*L1-u*u));
 const knee=add(add(q,mul(d,u)),mul(unit(k),h)),tip=add(q,mul(d,r));
 goPut(Aname,mvTRS(q,mvSwing(unit(B.t),unit(sub(knee,q)))));
 goPut(Bname,mvTRS(knee,mvSwing(unit(F.t),unit(sub(tip,knee)))));
 return tip;
}
function makeGrip(right,axis,front,leftWeight,precise=false){
 const A=goAt('ArmR'),B=goAt('ArmL'),j=viewer.J;
 const maxR=mag(j[goJoint('ForeR')].t)+mag(j[goJoint('HandR')].t)-.025,maxL=mag(j[goJoint('ForeL')].t)+mag(j[goJoint('HandL')].t)-.025;
 let p=right,d=unit(axis);
 if(leftWeight>.001){
  // Project the requested line into the common region of the two rigid arm chains, preserving distance between grips.
  if(precise){ const delta=sub(B,A),len=mag(delta),spread=maxR+maxL-.021; if(len>1e-5){const n=mul(delta,1/len),v=dot(d,n),q=Math.min(.999,(len*len+front*front-spread*spread)/(2*len*front));if(v<q){const rel=sub(d,mul(n,v)),edge=mag(rel)>.00001?unit(rel):unit(cross(n,[0,1,0]));d=add(mul(n,q),mul(edge,Math.sqrt(Math.max(0,1-q*q))));}} }else for(let turn=0;turn<5;turn++){if(mag(sub(sub(B,mul(d,front)),A))<maxR+maxL-.018)break;d=unit(lerp(d,unit(sub(B,A)),.23));}
  const b=sub(B,mul(d,front));
  for(let i=0;i<9;i++){
   let x=sub(p,A),n=mag(x);if(n>maxR)p=add(A,mul(x,maxR/n));
   x=sub(p,b);n=mag(x);if(n>maxL)p=add(b,mul(x,(maxL+(n-maxL)*(1-leftWeight))/n));
  }
  if(precise&&leftWeight>=.999&&(mag(sub(p,A))>maxR+.0001||mag(sub(p,b))>maxL+.0001)){const delta=sub(b,A),len=mag(delta); if(len>Math.abs(maxR-maxL)+.0001&&len<maxR+maxL){const n=mul(delta,1/len),u=(maxR*maxR-maxL*maxL+len*len)/(2*len),circle=add(A,mul(n,u)),rel=sub(right,circle),r=Math.sqrt(Math.max(0,maxR*maxR-u*u)),radial=sub(rel,mul(n,dot(rel,n)));p=add(circle,mul(unit(radial),Math.min(r,mag(radial))));}}
 }
 return {p,d};
}
function goBoxSample(t,opts){
 const keep={W:viewer.W,pose:viewer.pose,amb:viewer.amb};viewer.W=[];viewer.pose=viewer._emptyPose();
 try{
  pose(t,opts,true);const M=goW('Spear')||goW('HandR');
  return {W:viewer.W,tip:staffPoint(M,bodySocket().tip),base:staffPoint(M,bodySocket().butt),hand:goAt('HandL',0,[0,0,.025])};
 }finally{viewer.W=keep.W;viewer.pose=keep.pose;viewer.amb=keep.amb;}
}
function bodySocket(){const raw=viewer.model.goatSpearSocket||viewer.model.meta?.goatSpearSocket||{};return {tip:Number(raw.tip)||1.24,butt:Number(raw.butt)||-.91,front:Number(raw.front)||.49};}
function staffPoint(M,y){return vfxPoint(M,0,y,0);}
function goLocalFK(P){
 const J=viewer.J,frame=mvTRS([viewer.pos[0],viewer.lift,viewer.pos[1]],mvQaxis([0,1,0],viewer.face));
 for(let k=0;k<J.length;k++){
  const j=J[k];if(j.n!=='Root'&&!j.n.startsWith('G0'))continue;
  const p=P[k],m=mvTRS(add(j.t,p.t),mvQeuler(...p.r));
  viewer.W[k]=mvMul(j.pi>=0?viewer.W[j.pi]:frame,m);
 }
}
function goMoveFeet(t,A,v,adv,root){
 const stage=viewer.W[goJoint('Base')],stepWide=A==='attack'&&v===1?.066:0;
 for(let [n,k] of [['L',-1],['R',1]]){
  let x=k*(.17+stepWide),y=.086,z=k<0?.125:-.143,pitch=0,yaw=k*8;
  if(A==='walk'){
   const cycle=((t/.93+(k<0?.50:0))%1+1)%1,stance=.65,u=cycle<stance?cycle/stance:(cycle-stance)/(1-stance);
   z=(cycle<stance?(.225-.45*u):(-.225+.45*S(u)))+(k<0?.020:-.02);
   y+=cycle<stance?0:.103*Math.sin(Math.PI*u)**1.65;
   pitch=cycle<stance?(-9+20*S(u)):(13*Math.sin(Math.PI*u)-15*S(u));
  }else if(A==='attack'){
   const left=k<0, lead=v===1?!left:left;
   const lift=lead ? (.111 + .025*v) : (.248-.023*v), land=lead ? (.365+.035*v) : (.436-.014*v);
   const home=lead ? .728-.018*v : .668+.008*v;
   const out=C((t-lift)/(land-lift)),back=C((t-home)/(D-home));
   const plant=S(out)*(1-S(back));
   const travel=lead ? Math.min(1.12,[.08,.12,.15][v]+adv*[.88,.75,.80][v]) : Math.max(0,adv-[.31,.24,.25][v])*[.87,.82,.86][v];
   z+=(left?0:v===1?.12:v===2?-.03:0)*plant+travel*plant;
   x+=k*(v===0?.025:v===1?.137:.076)*plant+(v===1?.10:v===2?-.044:0)*plant;
   y+=(lead?.115:.064)*Math.sin(Math.PI*out)**2+(lead?.102:.059)*Math.sin(Math.PI*back)**2;
   yaw+=k*[4,28,13][v]*plant;
   pitch=[8,18,24][v]*(lead?-1:1)*Math.sin(Math.PI*out)**2;
  }else if(A==='cast'){
   const step=S((t-.155)/.30)*(1-S((t-.85)/.55));z+=(k<0?.18:-.075)*step;x+=k*.061*step;y+=.055*Math.sin(Math.PI*C((t-.155)/.3))**2;
  }
  // Actual sculpted split-hoof support radius, including the rear of a rolled hoof.
  y+=.015+.111*Math.abs(Math.sin(pitch*Y));
  let wanted=[root.baseX+x,y,root.baseZ+z];
  if(A==='jump'){wanted=add(wanted,[0,root.air,0]);}
  const w=limb(t,wanted,'Leg'+n,'Shin'+n,'Foot'+n,[k*.39,.045,1],true);
  goPut('Foot'+n,mvTRS(w,mvQeuler(pitch,yaw,0)));
 }
}
function settings(t,o){
 const A=o?.action??clip,v=(((o?.variant??attackIndex??0)%3)+3)%3,z=o?.dist??(typeof goatsDistance==='function'?goatsDistance():2.05);
 return {A,v,z};
}
function pose(t,o=null,historical=false){
 if(id!==H||!viewer?.model||!viewer.jidx?.G0Body)return;
 let {A,v,z}=settings(t,o),P=viewer.pose,I=viewer.jidx;
 for(const p of P){p.r.fill(0);p.t.fill(0);p.w=0;}
 if(!historical)for(let i=1;i<7;i++){const j=goJoint('Base',i);if(Number.isInteger(j))P[j].t[1]=-35;}
 const goP=n=>P[goJoint(n)],B=goP('Base'),torso=goP('Body'),head=goP('Head'),W=goP('Tail'),hour=t*TAU;
 B.t[1]=-.047;torso.r[1]=8;head.r[1]=-5;W.r[0]=4*Math.sin(hour*.75);
 let root={baseX:0,baseZ:0,air:0},advance=0,grab=1,right=[.265,.928,.428],axis=centeredAxis(-69,12),castPalm=null;
 const K=keys=>easeKeys(t,keys),wave=(a,b)=>Math.sin(Math.PI*C((t-a)/(b-a)))**2;
 if(A==='walk'){
  const stride=hour/.93;B.t[0]=.028*Math.sin(stride);B.t[1]+=.019*Math.cos(stride*2);
  torso.r[0]=4.6;torso.r[1]=10+8*Math.sin(stride);torso.r[2]=4*Math.sin(stride);
  head.r[0]=-2+1.6*Math.cos(stride*2);head.r[1]=-4-4*Math.sin(stride);
  right=[.269+.032*Math.sin(stride),.934+.031*Math.cos(stride*2),.414+.021*Math.cos(stride)];axis=centeredAxis(-70+4*Math.sin(stride),13+2.6*Math.sin(stride+.30));
 }else if(A==='attack'){
  const reach=z<=RANGE&&z>=.86,p=[-16,-39,-25][v],q=[-3,2,-26][v];
  const impactDir=centeredAxis(p,q),aim=[[-.115,-.13,-.11][v],[1.235,.89,1.035][v],z-[.23,.23,.17][v]];
  const aimGrip=sub(aim,mul(impactDir,bodySocket().tip));
  advance=reach?Math.max(.15,Math.min(1.34,aimGrip[2]-.07)):.35;
  const wind=K([[0,0],[.12,.28],[.28,.97],[.382,1],[.443,.42],[HIT,0],[D,0]]);
  const drive=K([[0,0],[.21,0],[.34,.33],[.408,.52],[HIT,1],[.531,1],[.65,.78],[.83,.23],[D,0]]);
  const settle=K([[0,0],[HIT,0],[.568,1],[.719,.43],[D,0]]);
  B.t[2]=advance*drive-(v===1?.124:v===2?.11:.087)*wind+.064*settle;
  B.t[0]=[.070,-.155,.126][v]*wind+[.017,.144,-.055][v]*drive+[.026,.041,-.027][v]*settle;
  B.t[1]+=[-.11,-.177,.075][v]*wind+[-.058,-.155,-.092][v]*drive+[0,-.021,-.047][v]*settle;
  torso.r[0]=[7,12,-13][v]*wind+[14,21,24][v]*drive+[5,7,9][v]*settle;
  torso.r[1]=K([[0,8],[.16,[16,-27,15][v]],[.293,[24,-56,50][v]],[.396,[30,-42,25][v]],[HIT,[33,39,9][v]],[.597,[38,55,18][v]],[.78,14],[D,8]]);
  torso.r[2]=[-7,19,-15][v]*wind+[1,-5,4][v]*drive+[-5,-15,8][v]*settle;
  head.r[0]=[-4,-7,11][v]*wind+[-9,-10,-14][v]*drive;head.r[1]=-10*wind-8*drive;head.r[2]=[4,-8,6][v]*wind;
  const yaw=K([[0,-69],[.19,[-41,14,-53][v]],[.29,[-26,83,-71][v]],[.388,[-22,84,-63][v]],[.440,[-19,27,-26][v]],[HIT,p],[.542,[-17,-83,-24][v]],[.627,[-43,-104,-30][v]],[.769,[-63,-91,-67][v]],[D,-69]]);
  const pitch=K([[0,12],[.19,[14,-7,42][v]],[.29,[6,-12,62][v]],[.388,[3,-6,72][v]],[.439,[-1,-5,25][v]],[HIT,q],[.551,[-3,4,-43][v]],[.66,[2,6,-34][v]],[.80,[10,7,2][v]],[D,12]]);
  const windGrip=[[.357,1.017,.123],[.357,.814,.245],[.27,.89,.41]][v];
  const gripPress=K([[0,0],[.35,0],[.422,.40],[HIT,1],[.513,.91],[.568,.67],[.68,0],[D,0]]);
  right=lerp(right,windGrip,wind);right=add(right,[B.t[0]*.78+.052*settle,B.t[1]*.70,B.t[2]+.057*settle]);
  if(v===2)right[2]-=.39*pulse(t,.49,.59,.79);
  if(reach)right=lerp(right,aimGrip,gripPress);
  axis=centeredAxis(yaw,pitch);
 }else if(A==='cast'){
  const brace=wave(.073,.52),call=K([[0,0],[.17,0],[.35,.57],[RELEASE,1],[.591,.91],[.67,.43],[.91,0]]),rec=wave(.533,.89);
  B.t[1]-=.076*brace+.03*call;B.t[2]+=.085*call-.038*brace;torso.r[0]=-11*brace+12*call;torso.r[1]=-17*brace+25*call;torso.r[2]=7*brace-5*call;
  head.r[0]=-5*brace-11*call;head.r[1]=-14*call;
  grab=1-K([[0,0],[.17,0],[.34,.82],[RELEASE,1],[.66,.92],[.83,.21],[1.04,0]]);
  right=[.282+.155*call,.934+.02*call+.025*rec,.423+.044*call];
  axis=centeredAxis(-68+141*call-5*brace,15+10*brace+45*call);
  castPalm=K([[0,[-.11,1.06,.40]],[.255,[-.31,1.16,.22]],[.39,[-.32,1.20,.31]],[RELEASE,[-.24,1.25,.68]],[.615,[-.28,1.17,.60]],[.83,[-.26,1.03,.39]],[1.05,[-.22,1.055,.33]]]);
 }else if(A==='hit'||A==='knock'){
  const s=wave(0,.39);B.t[2]-=.16*s;torso.r[0]-=21*s;head.r[0]+=9*s;right[1]+=.078*s;axis=centeredAxis(-68-7*s,15+13*s);
 }else if(A==='jump'){
  root.air=.33*Math.sin(Math.PI*C(t/1.12));B.t[1]+=root.air;right[1]+=root.air;
 }else if(A==='stun'){
  const m=Math.sin(hour*1.35);torso.r[2]=5*m;head.r[1]=11*m;axis=centeredAxis(-68+7*m,15);
 }else if(A==='victory'){
  const u=wave(.15,2.4);right=[.24,1.02+.32*u,.24];axis=centeredAxis(-51+28*u,24+57*u);grab=1-.80*u;head.r[0]=-11*u;
 }else if(A==='death'){
  const u=S((t-.32)/1.08);B.t[1]-=.47*u;B.r[2]=83*u;right=[.26,1.02-.31*u,.24];axis=centeredAxis(-51+52*u,24-29*u);grab=1-u;
 }else{const s=Math.sin(hour*.48);torso.t[1]=.011*s;right[1]+=.012*s;head.r[0]=1.7*s;}
 for(let [n,k] of [['L',-1],['R',1]])goP('Ear'+n).r[2]=k*(5*Math.sin(hour*.75+k)+((A==='attack')?8*wave(.21,.57):0));
 if(historical)goLocalFK(P);else viewer._fk(0);
 if(A!=='death')goMoveFeet(t,A,v,advance,root);
 const socket=bodySocket(),G=makeGrip(right,axis,socket.front,grab,A==='attack'),front=add(G.p,mul(G.d,socket.front));
 const rearSolved=limb(t,G.p,'ArmR','ForeR','HandR',[.95,-.47,-.27]);
 const main=staffMatrix(rearSolved,G.d,A==='attack'),frontWanted=add(rearSolved,mul(G.d,socket.front)),free=castPalm||[-.26,.98,.30];
 const left=limb(t,lerp(free,frontWanted,grab),'ArmL','ForeL','HandL',[-.88,-.39,.18]);
 const leftHand=grab>.998?staffMatrix(left,G.d,A==='attack'):palmMatrix(left,[.11,.12,1]);
 goPut('HandR',main);goPut('HandL',leftHand);goPut('Spear',main);
 viewer.amb=t;
 return {tip:staffPoint(main,socket.tip),base:staffPoint(main,socket.butt),grip:rearSolved,hand:left,frontGrip:frontWanted,planned:front};
}
const cacheUse=new WeakMap();
function contact(variant,z){
 if(id!==H||!viewer?.model||!training.enabled||!Number.isFinite(z)||z>RANGE||z<.86)return null;
 variant=((variant%3)+3)%3;
 let cache=cacheUse.get(viewer.model);if(!cache){cache=new Map();cacheUse.set(viewer.model,cache);}
 const key=[star,variant,z].join('/');
 if(cache.has(key))return cache.get(key);
 const sample=goBoxSample(HIT,{action:'attack',variant,dist:z});
 const boxes=typeof dummyBoxesBase==='function'?dummyBoxesBase(z).filter(b=>b.hit):[{c:[0,1.22,z],s:[.88,1.02,.58]}];
 let p=null;
 for(let i=0;i<8;i++){
  const q=lerp(sample.tip,sample.base,i*.024);
  if(boxes.some(b=>q.every((x,k)=>Math.abs(x-b.c[k])<=b.s[k]*.5+.047))){p=q;break;}
 }
 const hit=p?{type:'hit',time:HIT,point:p,source:'goat_spear',variant,preview:true}:null;
 if(cache.size>72)cache.clear();cache.set(key,hit);return hit;
}
function tip(t,i=0){
 if(id!==H||!viewer?.jidx?.G0Body)return null;
 if(!Number.isFinite(t)||Math.abs(t-clock)<.0005||i!==0){
  const W=goW('Spear',i)||goW('HandR',i);if(!W)return null;
  const sc=typeof goatScale!=='undefined'?(goatScale[i]||1):1,s=bodySocket();
  return {tip:staffPoint(W,s.tip*sc),base:staffPoint(W,s.butt*sc)};
 }
 const h=goBoxSample(t,null);return {tip:h.tip,base:h.base};
}
const api={pose,tip,sample:(t,o)=>goBoxSample(t,o).W,hand:t=>Math.abs(t-clock)<.0005&&goW('HandL')?goAt('HandL',0,[0,0,.025]):goBoxSample(t,{action:'cast'}).hand,
 spearTip:()=>tip(clock)?.tip,spearGrip:()=>{const W=goW('Spear')||goW('HandR');return W?staffPoint(W,0):null;},
 contact,hitTimes:[HIT,HIT,HIT],castRelease:RELEASE,range:RANGE,attackDuration:D};
window.goatsPLMotion=window.goatPLMotion=api;
})();

/* GOAT_PL_PAINTED_VFX_1 — Three named spear cuts, spirit projectile and local summoned echoes. */
;(()=>{
const H='goats',C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x);},add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],valid=p=>Array.isArray(p)&&p.length>=3&&p.slice(0,3).every(Number.isFinite);
const R=i=>{const x=Math.sin(49.272+i*72.544)*12041.61;return x-Math.floor(x);};
const pigment=['#49322d','#9c5329','#e88d35','#ffc762','#fff0bc','#183f45','#286d6b','#32a89b','#79d9be','#d5f8dc','#997459','#d7b384','#678778','#68332a','#d97228','#f19b43','#ffdb81','#fff6da','#372e43','#96373c','#eb8233','#c5f3d9','#fff1bb','#154851','#60d8b7','#b2f3dd'].map(x=>x);
const joints=()=>window.goatsPLMotion||window.goatPLMotion;
function normalize(o,t){
 if(!o)return null;
 const v=Number.isFinite(o.variant)?o.variant:Math.max(0,((typeof attackIndex==='number'?attackIndex:0)%3+3)%3);
 return {t,variant:v,star:typeof star==='number'?star:1,tipAt:o.tipAt||joints()?.tip,events:(o.events||[]),projectile:o.projectile||o.spear||null};
}
function live(t){
 if(typeof id==='undefined'||id!==H)return null;
 const M=joints(),qa=window.goatsPLQA||window.goatPLQA,override=window.goatPLFxFrame?.(t);
 if(override)return normalize(override,t);
 if(!M&&!qa)return null;
 const q=qa?.active?.()===false?null:qa?.artFrame?.(t);
 const events=q?.events||qa?.events?.(t)||(typeof goatsEvents==='function'?goatsEvents(t):[]);
 const projectile=q?.projectile||qa?.projectile?.(t)||qa?.spiritLance?.(t)||null;
 return normalize({...q,events,projectile,tipAt:(s,i)=>M?.tip?.(s,i)||((Math.abs(s-t)<.04)?M?.spearTip?.():null)},t);
}
const kind=e=>e.type==='hit'&&e.source==='spirit_lance'?'lance':e.type==='hit'||e.type==='attack_hit'||e.type==='melee_hit'?'hit':e.type==='projectile_hit'||e.type==='lance_hit'||e.type==='spirit_hit'?'lance':e.type==='summon'||e.type==='spawn'||e.type==='clone_spawn'||e.type==='illusion_spawn'||e.type==='illusionSpawn'?'spawn':'';
const point=e=>e?.point||e?.position||e?.pos||e?.p||(Number.isFinite(e?.x)&&Number.isFinite(e?.z)?[e.x,0,e.z]:null);
const socket=o=>Array.isArray(o)?o:o?.tip;
function create(T,scene){
 const MAX=10800,p=new Float32Array(MAX*3),c=new Float32Array(MAX*3),g=new T.BufferGeometry();
 for(const [k,a] of [['position',p],['color',c]])g.setAttribute(k,new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));
 const colors=pigment.map(s=>new T.Color(s));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 // Close-camera facets have dry brush grain without a downloaded sprite or per-effect shader compile.
 mat.onBeforeCompile=sh=>{
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGoatStroke;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGoatStroke=position;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGoatStroke;').replace('#include <color_fragment>','#include <color_fragment>\nfloat goatInk=fract(sin(dot(floor(vGoatStroke*39.0),vec3(12.9898,78.233,44.083)))*43758.5453); diffuseColor.rgb*=0.91+0.12*goatInk;');
 };mat.customProgramCacheKey=()=> 'goat-pl-painted-ink-3';
 const mesh=new T.Mesh(g,mat);mesh.name='Goat PL: painted spear and echoes';mesh.frustumCulled=false;scene.add(mesh);
 let n=0,sweepKey='',sweep=null,sweepTip=null;
 function tri(a,b,d,k,v=1){if(n+3>MAX)return;const color=colors[k];for(const q of [a,b,d]){const j=n++*3;p[j]=q[0];p[j+1]=q[1];p[j+2]=q[2];c[j]=color.r*v;c[j+1]=color.g*v;c[j+2]=color.b*v;}}
 function strip(A,B,w,k,shadow,seed,rise=.08){
  if(w<.001)return;
  const dir=norm(sub(B,A)),h=Math.hypot(dir[0],dir[2]),basis=h>.17?[-dir[2]/h,0,dir[0]/h]:[.86,0,.51],ridge=norm(cross(dir,basis));
  let prev=[A,A,A];
  for(let i=1;i<=5;i++){
   const u=i/5,v=(i===5?0:Math.sin(Math.PI*u)**.65)*w*(.72+.52*R(seed+i*11)),m=add(mix(A,B,u),mul(ridge,.30*v+rise*Math.sin(u*Math.PI)*w));
   const a=add(m,mul(basis,v)),b=add(m,mul(basis,-v*.61)),s=add(m,mul(ridge,v*.59));
   tri(prev[0],a,s,k,.96);tri(prev[0],s,prev[2],k,.88+.02*i);tri(prev[1],prev[2],s,shadow,.91);tri(prev[1],s,b,shadow,.90+.01*i);
   prev=[a,b,s];
  }
 }
 function grit(a,size,k,l,seed){
   if(size<.002)return;
   const d=R(seed+1)*Math.PI*2,cs=Math.cos(d),sn=Math.sin(d);
   const p=mix(a,[a[0]+size*.31,a[1]+size*.83,a[2]-size*.21],1);
   const v=[[.82,-.44],[.12,.85],[-.83,.24],[-.12,-.71]].map(([x,z],i)=>[a[0]+(x*cs+z*sn)*size,a[1]+(.08+R(seed+i)*.3)*size,a[2]+(-x*sn+z*cs)*size]);
   for(let j=0;j<4;j++)tri(v[j],v[(j+1)%4],p,j%2?l:k,.88+.035*j);
 }
  // V2 anime contact — a torn stepped spine and a knife edge, in world space at the verified contact.
 function dryCut(A,B,w,k,shade,edge,seed,side){
   if(w<.001)return;
   const d=norm(sub(B,A)),right=norm(side||[-d[2],.18,d[0]]),normal=norm(cross(d,right));
   let prev=[A,A,A,A];
   const lobes=[.14,.91,.53,1.08,.41,.62,0];
   for(let i=1;i<=6;i++){
     const u=i/6,v=lobes[i]*w*(.75+.46*R(seed+i*13)),q=add(mix(A,B,u),mul(right,Math.sin(Math.PI*u)*w*.45));
     const ar=add(q,mul(right,v)),br=add(q,mul(right,-v*.68)),c0=add(q,mul(normal,.46*v)),e0=add(add(q,mul(normal,.46*v+.008)),mul(right,.24*v)),[P,Q,C0,E0]=prev;
     tri(P,ar,c0,k,.94-.08*R(seed+i));tri(P,c0,C0,k,.96);
     tri(Q,C0,c0,shade,.98);tri(Q,c0,br,shade,.93);
     if(i!==4&&i!==6){tri(C0,c0,E0,edge,.98);tri(E0,c0,e0,edge,1);}
     prev=[ar,br,c0,e0];
   }
 }
 function punch(e,t,v,p,small,eye){
   const age=t-e.time,clone=!!(e.clone||e.illusion||(Number.isInteger(e.index)&&e.index>0));
   if(clone||age<0||age>(v===2?.178:v===1?.146:.137))return;
   const q=1-S(age/(v===2?.178:v===1?.146:.137)),peak=.57+.43*S(age/.066);
   const v0=eye?sub(eye,p):[5,3,-4],fwd=norm([v0[0],0,v0[2]]),right=[fwd[2],0,-fwd[0]];
   const near=add(p,mul(fwd,.12+.04*peak)),axis=norm([.65*right[0],v===2?.69:.36,.65*right[2]]),normal=norm(cross(fwd,axis));
   const along=(x,y,z)=>add(add(add(p,mul(right,x*peak)),[0,y*peak,0]),mul(fwd,z));
   if(v===0){
     const top=along(.40,.27,.33),end=along(-.43,-.11,.29);
     dryCut(p,top,.151*q,14,13,16,703,normal);
     dryCut(near,end,.080*q,15,13,16,722,normal);
     dryCut(mix(near,top,.26),along(.45,.24,.39),.035*q,16,14,17,752,normal);
   }else if(v===1){
     const top=along(.29,.30,.32),end=along(-.31,-.12,.25);
     dryCut(p,top,.114*q,8,6,9,741,normal);
     dryCut(near,end,.074*q,15,13,16,764,normal);
   }else{
     // The overhead cut is the only one with a broad ivory chisel and deep ink shadow.
     const tip=along(.57,.78,.42),source=along(-.24,-.26,.21),left=along(-.67,.33,.31);
     dryCut(source,tip,.202*q,17,18,16,791,normal);
     dryCut(p,left,.113*q,14,13,16,818,normal);
     dryCut(near,along(.57,-.28,.34),.091*q,16,13,17,832,normal);
     if(q>.31)dryCut(mix(near,tip,.43),along(.71,.81,.39),.075*q,16,14,17,866,normal);
   }
   for(let i=0;i<(small?3:6);i++){
     const z=905+i*23,x=(R(z)-.44)*(v===2?1.19:.64),y=(R(z+2)-.18)*(v===2?.95:.53),a=along(x,y,.23+.24*R(z+3));
     dryCut(a,add(a,add(mul(right,(.064+.057*R(z+4))*(x>0?1:-1)),[0,.039+.096*R(z+7),0])),(.023+.022*R(z+11))*q,i%3?16:14,13,17,z,normal);
   }
 }
 function jadeCut(o,a,isImpact,eye,seed){
   if(a<0||a>(isImpact?.20:.30))return;
   const r=(.43+.57*S(a/.107))*(1-S((a-.08)/(isImpact?.12:.22)));
   const f0=eye?sub(eye,o):[5,3,-4],look=norm([f0[0],0,f0[2]]),right=[look[2],0,-look[0]];
   const p=isImpact?add(o,mul(look,.105)):[o[0],.065,o[2]];
   const G=(x,y,z)=>add(add(add(p,mul(right,x*r)),[0,y*r,0]),mul(look,z*r));
   if(isImpact){
     dryCut(o,G(.41,.44,.26),.125*r,8,5,9,seed,[0,1,.12]);
     dryCut(p,G(-.41,-.19,.25),.095*r,7,5,9,seed+57,[0,1,.12]);
     dryCut(mix(p,G(.41,.44,.26),.42),G(.61,.46,.34),.031*r,9,7,17,seed+65,[0,1,.12]);
   }else{
     for(let i=0;i<2;i++){
       const s=i===0?-1:1,base=G(s*.06,.011,.13),mid=G(s*.38,.44,.22),fin=G(s*.59,.26,.45);
       dryCut(base,mid,.137*r,7,5,8,seed+i*33,[0,.82,.49]);
       if(i===0)dryCut(mid,fin,.098*r,8,6,9,seed+i*61,[0,.82,.49]);
     }
   }
 }

 function rankContact(e,t,v,p,small,eye,rank){
   if(rank<2||e.clone||e.illusion||e.index>0)return;
   const a=t-e.time,end=v===0?.139:v===1?.164:.193;
   if(a<0||a>=end)return;
   const k=(.54+.46*S((a+.018)/.071))*(1-S(a/end)),toward=eye?sub(eye,p):[5,3,-4],fwd=norm([toward[0],0,toward[2]]),side=[fwd[2],0,-fwd[0]],base=add(p,mul(fwd,.08));
   const at=(x,y,z)=>add(add(add(p,mul(side,x)),[0,y,0]),mul(fwd,z));
   const s=v*87+rank*311,ink=rank===3?18:13;
   // A camera-readable *cross-section* of a cut rooted at the point, not a screen overlay.
   // Push the crest toward the visible face of the contact, away from mannequin self-occlusion.
   const D=v===0?[[.68,.37,.38],[-.50,-.22,.28]]:v===1?[[-.73,.27,.39],[.57,-.25,.27]]:[[.66,.77,.48],[-.58,.22,.33]];
   const q=.72+.28*S((a+.022)/.06),A=at(D[0][0]*q,D[0][1]*q,D[0][2]),B=at(D[1][0]*q,D[1][1]*q,D[1][2]);
   const axis=norm(sub(A,p)),sweep=norm(cross(fwd,axis));
   if(rank===2){
     dryCut(p,A,(v===2?.29:.24)*k,20,13,16,s,sweep);
     dryCut(base,B,.125*k,19,13,21,s+37,norm(cross(fwd,norm(sub(B,base)))));
   }else{
     // Single coherent ivory crest: ink stroke behind, then the torn painted face.
     const rail=at(D[0][0]*.91*q,D[0][1]*.83*q,D[0][2]+.081);
     dryCut(p,A,(v===2?.43:.37)*k,ink,23,19,s,sweep);
     dryCut(at(0,.019,.092),rail,(v===2?.325:.27)*k,17,14,22,s+7,sweep);
     const spur=at(D[0][0]*.38*q,D[0][1]*.44*q,.28);
     dryCut(spur,at(D[0][0]*.71*q+.10,D[0][1]*.77*q+.135,D[0][2]+.13),.089*k,22,18,17,s+21,sweep);
     dryCut(base,B,.122*k,20,18,16,s+37,norm(cross(fwd,norm(sub(B,base)))));
   }
 }
 function rankSpirit(p,a,isImpact,eye,rank,index){
   if(rank<2||a<0||a>(isImpact?.18:.245)||(!isImpact&&index>2))return;
   const age=a/(isImpact?.18:.245),k=S((a+.021)/.102)*(1-S((a-.084)/.155)),toward=eye?sub(eye,p):[5,3,-4],fwd=norm([toward[0],0,toward[2]]),side=[fwd[2],0,-fwd[0]];
   const src=isImpact?p:[p[0],.064,p[2]],f=(x,y,z)=>add(add(add(src,mul(side,x)),[0,y,0]),mul(fwd,z));
   // ★2 grows two discrete teal spearheads at the actual impact/split, nothing remains after the first beat.
   for(let i=0;i<2;i++){
     const sign=i===0?-1:1,origin=i===0?src:f(.04,.042,.08),B=f(sign*(.34+.23*age),(.28+(i===0?.24:.12))*k,.16+.15*i);
     dryCut(origin,B,.112*k,i===0?7:24,23,21,1305+i*19+index,[0,.82,.39]);
   }
   if(rank===3&&(isImpact||index===1)){
     const u=isImpact?1.06:.83,B=f(.43,u*k,.48+.09*age),base=f(-.05,.05,.13),mid=f(-.48,.57*k,.35);
     const axis=norm(cross(fwd,norm(sub(B,src))));
     dryCut(src,B,.36*k,23,18,24,1461+index,axis);
     dryCut(f(0,.055,.09),f(.38,u*k*.86,.58+.09*age),.245*k,25,7,22,1466+index,axis);
     dryCut(base,mid,.078*k,24,23,21,1491+index,[side[0]*.48,.65,side[2]*.48]);
   }
 }

 function hitFX(e,t,v,src,small,eye,rank){
   let a=t-e.time;if(a<0||a>(v===1?.36:.32)||!valid(src))return;
   punch(e,t,v,src,small,eye);
   rankContact(e,t,v,src,small,eye,rank);
   const ink=e.clone||e.illusion||(Number.isInteger(e.index)&&e.index>0)||(e.actor&&e.actor!=='leader'&&e.actor!==0),scale=ink?.62:1;
   let axis=valid(e.axis)?norm(e.axis):null,origin=e.from||e.origin;
   if(!axis&&valid(origin))axis=norm(sub(src,origin));
   const look=v===2?[.06,-.55,.84]:[.15,v===1?.28:.01,.96];axis=axis||norm(look);
   const side=norm([-axis[2],0,axis[0]]),bloom=1-S(a/.158),pea=1-S(a/.238);
   const pale=ink?9:4,medium=ink?8:3,hue=ink?7:2,dark=ink?5:1;
   const hits=v===0?[[.13,.10,.34],[-.08,.24,.13],[.12,-.16,.19],[.24,.05,.22]]:v===2?[[.34,.40,.22],[-.48,.29,.12],[.36,-.31,.27],[-.28,-.26,.15],[.10,.48,.12]]:[[.18,.34,.25],[-.12,.24,.08],[.26,.09,.16]];
   if(bloom>.011){
    const p0=add(src,mul(axis,-.022));
    hits.forEach(([s,h,z],i)=>{
     const tip=add(add(add(p0,mul(side,s*(.63+.37*scale))),[0,h*(.50+.50*S(a/.05))*scale,0]),mul(axis,-z*scale));
     strip(p0,tip,(i===0?.109:.058)*bloom*scale,medium,dark,31+i*25);
     if(i!==3)strip(add(p0,mul(axis,-.013)),mix(p0,tip,.84),(.031+.009*R(i))*bloom*scale,pale,hue,151+i,.04);
    });
    // Proud split facets continue out around the obstructing target body, from the exact wound.
    // These are paired irregular 3-D splinters, not a punch-card star centred in screen space.
    const wrap=v===1?[[.58,.22,-.11]]:v===2?[[.74,.47,-.10],[-.64,.25,.13],[.62,-.21,.17]]:[[.66,.25,.19],[-.60,.14,-.07]];
    for(let i=0;i<wrap.length;i++){
      const [x,y,z]=wrap[i],d=add(src,mul([x,y,z],scale)),m=add(mix(src,d,.43),[0,.038*scale,.036*scale]);
      strip(src,m,(i===0?.085:.063)*bloom*scale,medium,dark,513+i*11);
      strip(m,d,(i===0?.103:.077)*bloom*scale,medium,hue,540+i*11);
      strip(m,add(mix(m,d,.84),[.012,.011,.019]),.031*bloom*scale,pale,hue,574+i*9);
    }

   }
   for(let i=0;i<(small?4:7);i++){
     const seed=184+i*17+(v+1)*11,u=(a-i*.008)/(.21+.08*R(seed));if(u<0||u>=1)continue;
     const sideKick=(R(seed+8)-.48)*.74*scale,drift=(.19+.45*R(seed+11))*u*scale,raise=(.15+.59*R(seed+4))*Math.sin(Math.PI*u)*scale;
     const p0=add(add(add(src,mul(axis,-drift)),mul(side,sideKick*u)),[0,raise-.68*u*u,0]);if(p0[1]<.04)continue;
     grit(p0,(.025+.047*R(seed+9))*pea*scale,dark,hue,seed);
   }
 }
 function scoop(e,F,small){
   let a=F.t-e.time;if(a<0||a>=.233||!F.tipAt)return;
   const key=[e.time,F.star,F.variant,e.variant,point(e)?.join('/')].join('|');
   if(sweepKey!==key||sweepTip!==F.tipAt&& !sweep){
     sweepKey=key;sweepTip=F.tipAt;sweep=[];
     for(let i=0;i<=10;i++){let x=F.tipAt(e.time-.124+i*.014,0),tip=socket(x);if(valid(tip))sweep.push(tip.slice(0,3));}
     if(sweep.length>5&&valid(point(e))&&Math.hypot(...sub(sweep.at(-1),point(e)))>.67)sweep.length=0;
   }
   if(sweep.length<4)return;
   const g0=(.65+.35*S(a/.052))*(1-S(a/.232)),last=Math.min(sweep.length-1,Math.floor(sweep.length*(.79+.21*S(a/.073))));
   let prev=null;
   for(let i=0;i<=last;i++){
     const u=i/Math.max(1,last),v=sweep[i],before=sweep[Math.max(0,i-1)],after=sweep[Math.min(sweep.length-1,i+1)],T=norm(sub(after,before)),Sx=norm([-T[2],0,T[0]]);
     const rank=F.star||1,k=(.018+(.222+(rank-1)*.018)*Math.sin(Math.PI*u)**.71)*g0,rumple=(i===3?.46:i===6?1.42:.78+.43*R(333+i));
     const p0=[v[0],Math.max(.032,v[1]-.033-.105*g0),v[2]],edge=add(add(p0,mul(Sx,k*rumple)),[0,k*(.58+.35*R(346+i)),0]),underside=add(add(p0,mul(Sx,-k*(i===5?.77:1.26))),[0,-k*.41,0]),gold=add(mix(p0,edge,.64),[0,.013,0]);
     if(prev){
        const [P,E,D,G]=prev;
        tri(P,p0,E,14,.97);tri(E,p0,edge,13,.89);tri(D,p0,P,5,.96);tri(D,underside,p0,7,.90);
        if(i!==3&&i!==7){tri(G,gold,edge,16,.99);tri(G,edge,E,15,.93);}
        if(i%3!==0){const B=mix(underside,p0,.33),A=mix(D,P,.38);tri(D,underside,A,8,.95);tri(A,underside,B,7,.97);}
        if(rank>=2&&(i%3!==2)){
         const H=add(mix(E,P,.14),[0,.021,0]),U=add(mix(edge,p0,.12),[0,.023,0]),V=add(mix(edge,p0,.32),[0,.019,0]);
         tri(H,U,V,rank===3?22:20,.97);if(rank===3&&i%2===0)tri(H,U,add(mix(U,V,.24),[0,.028,0]),21,.98);
        }
     }
     prev=[p0,edge,underside,gold];
   }
 }
 function spirit(q,t,small,rank){
   const p0=point(q);if(!valid(p0)||q.active===false||Number.isFinite(q.launch??q.release)&&t<(q.launch??q.release)||Number.isFinite(q.impact)&&t>=q.impact)return;
   const origin=q.origin||q.from,dest=q.target||q.to,dir=norm(valid(q.axis||q.dir)?(q.axis||q.dir):valid(origin)&&valid(dest)?sub(dest,origin):[0,0,1]),Sx=norm([-dir[2],0,dir[0]]),up=norm(cross(dir,Sx));
   const A=add(p0,mul(dir,.29)),B=add(p0,mul(dir,-.13)),tail=add(p0,mul(dir,-.56)),left=add(B,mul(Sx,.135)),right=add(B,mul(Sx,-.135)),crest=add(B,mul(up,.095)),base=add(B,mul(up,-.093));
   for(const [p,q,k] of [[left,crest,8],[crest,right,9],[right,base,7],[base,left,6]]){tri(A,p,q,k,1);tri(tail,q,p,k===9?8:6,.96);}
   if(rank>=2){
     const root=add(p0,mul(dir,-.145)),ns=rank===3?3:2;
     for(let i=0;i<ns;i++){
       const phase=i*Math.PI*2/ns+.36,side=add(mul(Sx,Math.cos(phase)),mul(up,Math.sin(phase))),edge=add(root,mul(side,.18+.049*rank));
       dryCut(add(A,mul(dir,-.09)),edge,rank===3?.088:.060,rank===3?25:24,23,21,1709+i*27,side);
     }
   }
   // Four brief licks leave the point's shoulders and converge back behind the same projectile.
   for(let i=0;i<(small?3:4);i++){
     let ang=(i+.28)*Math.PI*.61,seed=i*31+52,outer=add(mul(Sx,Math.cos(ang)),mul(up,Math.sin(ang)));
     let pa=add(A,mul(dir,-.12)),pb=add(tail,mul(outer,.12+.065*Math.sin(t*23+i))),mid=add(B,mul(outer,.15));
     strip(pa,mid,.037,9,7,seed);strip(mid,pb,.045,8,6,seed+21);
   }
 }
 function split(e,t,isImpact,small,eye,rank){
   const o=point(e),age=t-e.time,d=isImpact?.39:.49;if(!valid(o)||age<0||age>=d)return;
   const k=S((age+.018)/.105)*(1-S((age-.15)/(d-.15))),u=age/d,seed=421+(e.cloneId??e.index??e.target??0)*19;
   if(k<.014)return;
   jadeCut(o,age,isImpact,eye,seed);
   if(!(small&&!isImpact&&e.index>1))rankSpirit(o,age,isImpact,eye,rank,e.index??0);
   const origin=isImpact?[o[0],o[1],o[2]]:[o[0],.035,o[2]],N=small?4:6;
   for(let i=0;i<N;i++){
     const s=seed+i*17,theta=i*2.399+R(s)*.47,u0=.25+R(s+4)*.40,dir=[Math.cos(theta),0,Math.sin(theta)];
     const a=add(origin,mul(dir,(isImpact?.04:.09)+.15*u)),w=(.030+(isImpact?.075:.10)*R(s+1))*k;
     const b=add(add(origin,mul(dir,((isImpact?.27:.49)+.48*R(s+2))*(.62+u*.44))),[0,(isImpact?.18:.49)*k+.37*k*u0,0]);
     const m=add(mix(a,b,.55),[.09*Math.sin(theta)*k,.14*k,-.09*Math.cos(theta)*k]);
     strip(a,m,w,7,5,s);strip(m,b,w*.64,i%2?8:9,6,s+37);
     if(i%2===0)grit(add(add(origin,mul(dir,(.22+.56*R(s+19))*u)),[0,Math.sin(Math.PI*u)*(.16+.48*R(s+1)),0]),w*.70,6,8,s+54);
   }
 }
 function update(F,small,eye=null){
  n=0;
  if(F){
    const rank=Math.max(1,Math.min(3,F.star||1));
    if(F.projectile)spirit(F.projectile,F.t,small,rank);
    let rendered=0;
    for(const e of F.events){
      const label=kind(e),pos=point(e),age=F.t-e.time;
      if(!label||!valid(pos)||!Number.isFinite(age)||age<0||age>.49)continue;
      if(label==='hit'){
        const v=Number.isFinite(e.variant)?e.variant%3:F.variant;
        if(v===1&&(!e.clone&&!e.index)&&!e.illusion)scoop(e,F,small);
        if(rendered++<(small?5:8))hitFX(e,F.t,v,pos,small,eye,rank);
      }else if(rendered++<(small?5:8))split(e,F.t,label==='lance',small,eye,rank);
    }
  }else{sweepKey='';sweep=null;sweepTip=null;}
  mesh.visible=n>0;g.setDrawRange(0,n);
  if(n)for(const k of ['position','color']){const a=g.attributes[k];if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,n*3);}a.needsUpdate=true;}
  return n;
 }
 return {update,dispose(){scene.remove(mesh);g.dispose();mat.dispose();}};
}
window.goatPLCreateFX=create;
window.forgeGoatPLFXActive=()=>typeof id!=='undefined'&&id===H&&!!window.goatsPLQA?.active?.();
function fallbackPaint(F,draw,small){
 if(!F)return;
 const rank=F.star||1;let calls=0,max=small?14:20;
 const stroke=(pts,w,k,a)=>{if(calls<max&&w>.003&&a>.01&&pts.every(valid)){draw(pts,w,k,a);calls++;}};
 if(F.projectile&&valid(point(F.projectile))){
   const q=F.projectile,p=point(q),d=norm(q.axis||q.dir||[0,0,1]),b=norm([-d[2],0,d[0]]),front=add(p,mul(d,.29)),rear=add(p,mul(d,-.43));
   stroke([rear,add(p,[.056,.059,.02]),front],.098,8,.97);
   if(rank>1)for(let i=0;i<rank;i++){
     const x=(i-(rank-1)/2)*.14;stroke([add(rear,mul(b,x*.7)),add(add(p,mul(b,x)),[0,.045+i*.039,0]),front],.037,rank===3?25:24,.94);
   }
 }
 for(const e of F.events){
   const age=F.t-e.time,p=point(e),k=kind(e);if(!valid(p)||age<0||age>=.31||calls>=max)continue;
   const fade=1-S(age/.31),phase=(.66+.34*S(age/.06)),v=Number.isFinite(e.variant)?e.variant%3:F.variant;
   if(k==='hit'){
     for(let i=0;i<3;i++){stroke([p,add(p,[(i-1)*.19,.12+i*.07,-.04]),add(p,[(i-1)*.34,.25+i*.12,-.16])],.052*fade,i===1?4:2,.93*fade);}
     if(rank>=2&&(e.index??0)===0)for(let i=0;i<rank;i++){
       const z=i===0?-1:1,dy=(v===2?.51:v===1?.26:.33)*phase,mid=add(p,[z*.14,dy*.36,-.06]),end=add(p,[z*(.53+.12*i)*phase,dy*(rank===3?1.33:1.04)-i*.085,-.26]);
       stroke([p,mid,end],(rank===3?.149:.114)*fade,rank===3&&i===0?22:i===1?24:20,.94*fade);
     }
   }
   if(k==='spawn'||k==='lance'){
     for(let i=0;i<(rank===1?3:rank+2);i++){const a=i*2.399,rad=(.15+(rank===3?.59:.45)*age/.31)*fade;stroke([p,add(p,[Math.cos(a)*rad,.18*fade,Math.sin(a)*rad]),add(p,[Math.cos(a)*rad*1.49,(i===0&&rank===3?.87:.46)*fade,Math.sin(a)*rad*1.49])],.060*fade,rank===3&&i===0?25:i%2?8:6,.93*fade);}
   }
 }
}
window.paintGoatPLFallback=function(f){
 if(typeof backend!=='undefined'&&backend==='software')return;
 fallbackPaint(live(f.t),(pts,w,k,a)=>f.ribbon(pts,w,pigment[k],a),f.small);
};
// The software actor renderer has no ribbon pass; paint the same low-budget cues against its actual camera.
if(typeof SoftViewer!=='undefined'&&typeof SoftViewer.prototype.render==='function'){
 let canvas=null,ctx=null;const before=SoftViewer.prototype.render;
 SoftViewer.prototype.render=function(){
   const ret=before.apply(this,arguments),hide=()=>{if(canvas)canvas.style.display='none';};
   if(!window.forgeGoatPLFXActive()||!['attack','cast'].includes(clip)){hide();return ret;}
   const source=this.canvas,w=source.width,h=source.height,port=source.parentElement;
   if(w<2||h<2||!port){hide();return ret;}
   if(!canvas){canvas=document.createElement('canvas');canvas.id='goat-pl-software-ink';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';port.append(canvas);ctx=canvas.getContext('2d',{alpha:true});}
   if(!ctx)return ret;
   if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
   const yaw=this.yaw*Math.PI/180,pitch=this.pitch*Math.PI/180,d=this.dist/this.zoom,target=this.target;
   const eye=[target[0]+d*Math.cos(pitch)*Math.sin(yaw),target[1]+d*Math.sin(pitch),target[2]+d*Math.cos(pitch)*Math.cos(yaw)];
   const view=mvLookAt(eye,target,[0,1,0]),f=h/(2*Math.tan(.62/2));
   ctx.clearRect(0,0,w,h);ctx.save();ctx.lineJoin='bevel';ctx.lineCap='butt';let painted=0;
   fallbackPaint(live(clock),(pts,width,k,alpha)=>{
     const q=pts.map(P=>{const p=vfxPoint(view,...P),s=-p[2];return s>.12?[w*.5+p[0]*f/s,h*.5-p[1]*f/s,f/s]:null;});
     if(q.some(x=>!x))return;
     ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);
     ctx.globalAlpha=alpha;ctx.lineWidth=Math.max(.6,width*q[0][2]);ctx.strokeStyle=pigment[k];ctx.stroke();painted++;
   },source.clientWidth<540);
   ctx.restore();canvas.style.display=painted?'block':'none';return ret;
 };
}
let kit=null,host=null;
const prev=window.magpieNativeDraw;
window.magpieNativeDraw=function(T,scene,c,r){
 const ret=prev?.(T,scene,c,r);
 if(!window.forgeGoatPLFXActive()||!['attack','cast'].includes(clip)){
  if(kit)kit.update(null,true);if(id!==H&&kit){kit.dispose();kit=null;host=null;}return ret;
 }
 if(!kit||scene!==host){kit?.dispose();host=scene;kit=create(T,scene);}
 kit.update(live(clock),r?.domElement?.clientWidth<540,c?.position?[c.position.x,c.position.y,c.position.z]:null);return ret;
};
// The legacy mannequin renderer emits 25 bright cream glows on even a sculpted spear hit.
 // Remove only those default test-fixture glows; physical target boxes and hit reaction are retained.
 if(typeof trainingVisuals==='function'){
   const oldTraining=trainingVisuals;
   trainingVisuals=function(){const out=oldTraining.apply(this,arguments);return window.forgeGoatPLFXActive()?out.filter(p=>!(p.col==='#f1e4c4'&&p.em>=.98)):out;};
 }
if(typeof goatsVFX==='function'){
 const oldVfx=goatsVFX;
 goatsVFX=function(){if(window.forgeGoatPLFXActive()){if(typeof goatsContact==='function')goatsContact();return;}return oldVfx.apply(this,arguments);};
}
})();
installed=true;
}
let skinPending=null;
function prepareSkin(){
 if(window.createForgeGoatsSkin)return Promise.resolve();
 if(!skinPending)skinPending=new Promise((resolve,reject)=>{
  const el=document.createElement('script');
  el.src=window.forgeFreshAsset('./goats-v3b/rigid-skin-9949ff60.js?forgeRev=2a040b6884239b98f7d2');
  el.onload=()=>window.createForgeGoatsSkin?resolve():reject(new Error('Рендерер Козенят не зареєструвався'));
  el.onerror=()=>{el.remove();reject(new Error('Не вдалося завантажити рендерер Козенят'));};
  document.head.append(el);
 }).catch(err=>{skinPending=null;throw err;});
 return skinPending;
}
window.forgeRegisterModernModel(idKey,{load:async()=>{
 const [res]=await Promise.all([fetch(window.forgeFreshAsset('./goats-v3b/sculpt-9949ff60.json?forgeRev=bc2c7b4a7b745e7197a3'),{cache:'no-store'}),prepareSkin()]);
 if(!res.ok)throw new Error('Не вдалося завантажити нову модель Козенят');
 const m=await res.json();
 if(m?.meta?.id!==idKey||m?.meta?.version!==version||m?.meta?.goatsSculpt!=='carpathian-v3b'||m.joints?.length!==148||m.parts?.length!==28353||m.goatSpearSocket?.tip!==1.24)throw new Error('Файл нової моделі Козенят неповний');
 install();MODELS[idKey]=m;info[idKey].ref=window.forgeFreshAsset('./goats-v3b/model-reference.webp?forgeRev=613375706ae9b3ee8fce');
 return m;
}});
})();
