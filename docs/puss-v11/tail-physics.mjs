import {WALK_CYCLE} from './footwork.mjs?forgeRev=5db81197dc979ff9f0b4&v=walk1';
/* Private studio: deterministic secondary motion, in native model/world units.
   No forces feed back into the authored body or change the tail's eight bone lengths. */
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const unit=(a,elseValue=[0,0,-1])=>{const n=len(a);return n<1e-8?elseValue:mul(a,1/n)};
const mix=(a,b,k)=>a.map((x,i)=>x*(1-k)+b[i]*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const axis=(m,i)=>[m[i*4],m[i*4+1],m[i*4+2]];
const position=m=>[m[12],m[13],m[14]];
const transform=(m,x,y,z)=>[x*m[0]+y*m[4]+z*m[8]+m[12],x*m[1]+y*m[5]+z*m[9]+m[13],x*m[2]+y*m[6]+z*m[10]+m[14]];
const matrix=(p,x,y,z)=>[...x,0,...y,0,...z,0,...p,1];
const CLOTH=new Set(['Cape','CapeHem','Tails']);
const BONES=['Hip','Body','ThighR','ThighL','ShinR','ShinL','BootR','BootL'];
const BONE=8,L=.15;
const TORSO=[0,1,0];
const radius=i=>.092-.0047*i;
const clothBand=p=>p.j==='Tails'?p.j+(p.c[0]<0?'R':'L'):p.j;
const zero=()=>[0,0,0];
const forceBound=(v,n)=>{const length=len(v);return length>n?mul(v,n/length):v};
function shape(group){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const p of group.parts)for(let k=0;k<3;k++){
  lo[k]=Math.min(lo[k],p.c[k]-p.s[k]*.5);hi[k]=Math.max(hi[k],p.c[k]+p.s[k]*.5);
 }
 return {...group,center:mix(lo,hi,.5),half:mul(sub(hi,lo),.5)};
}
function proxy(m,source){
 return {axes:[axis(m,0),axis(m,1),axis(m,2)],p:transform(m,...source.center),half:source.half,r:len(source.half),offset:zero(),source};
}
function signedBox(p,b){
 const q=sub(p,add(b.p,b.offset)),c=b.axes.map(a=>dot(a,q)),d=c.map((x,i)=>Math.abs(x)-b.half[i]);
 const outside=d.map((x,i)=>Math.max(0,x)*(c[i]<0?-1:1)),length=len(outside);
 if(length>1e-7)return {gap:length,n:add(add(mul(b.axes[0],outside[0]/length),mul(b.axes[1],outside[1]/length)),mul(b.axes[2],outside[2]/length))};
 const i=d.indexOf(Math.max(...d));return {gap:d[i],n:mul(b.axes[i],c[i]<0?-1:1)};
}
function bandWeight(group){
 const minY=Math.abs(Math.min(...group.parts.map(p=>p.c[1])));
 return group.joint==='Cape'?lerp(.03,.16,clamp(minY/.35)):group.joint==='CapeHem'?lerp(.15,.26,clamp(minY/.47)):lerp(.10,.22,clamp(minY/.44));
}
function lerp(a,b,t){return a+(b-a)*t}
function tap(t,when,lag){
 const a=t-when-lag;if(a<-.055||a>1.15)return 0;
 return ease(-.055,.16,a)*Math.exp(-Math.max(0,a)*3.2)*Math.sin(7.5*(a+.06));
}
function movement(clip,t,i){
 const d=i*.042,tt=t-d;
 if(clip==='attack')return tap(t,.41,d)*.33;
 if(clip==='cast')return (tap(t,.34,d)*.19+tap(t,.96,d)*.20+tap(t,1.51,d)*-.21+tap(t,1.87,d)*.28+tap(t,2.86,d)*-.24+tap(t,3.86,d)*.27+tap(t,4.79,d)*-.25);
 if(clip==='hit'||clip==='knock')return tap(t,.07,d)*.43;
 if(clip==='walk')return Math.sin(tt*2*Math.PI/WALK_CYCLE)*.13;
 if(clip==='jump')return tap(t,.18,d)*.32;
 if(clip==='death')return tap(t,.17,d)*-.22;
 return (Math.sin(tt*2.35)+.31*Math.sin(tt*4.05))*.10;
}
const droop=[-.11,-.33,-.46,-.44,-.26,-.07,.23,.35];
const latitude=[-.09,-.13,-.25,-.17,.06,.24,.31,.25];
/** Run after authored FK and before materializing geometry. capeOffsets is in the
    same rig world as W, before the scene's actor transform. Do not accumulate offsets
    from prior calls; use native FK on each evaluation (including seeks or replay). */
export function createTailCape(model){
 const socket=model.joints.find(j=>j.n==='Tail0')?.t||[-.079,.019,-.14];
 const lengths=Array.from({length:BONE},(_,i)=>i===BONE-1?L:len(model.joints.find(j=>j.n==='Tail'+(i+1))?.t||[0,0,-L]));
 const sources=Array.from({length:3},(_,rank)=>{
  const bands=new Map(),fixed=new Map();
  for(const p of model.parts){
   if(p.st[0]>rank+1||p.st[1]<rank+1)continue;
   const cloth=CLOTH.has(p.j);if(!cloth&&!BONES.includes(p.j))continue;
   const key=cloth?clothBand(p)+':'+Math.round(p.c[1]/.078):p.j,map=cloth?bands:fixed;
   if(!map.has(key))map.set(key,{joint:p.j,band:clothBand(p),parts:[]});map.get(key).parts.push(p);
  }
  return {cloth:[...bands.values()].map(shape).map(g=>({...g,limit:bandWeight(g)})),skeleton:[...fixed.values()].map(shape)};
 });
 function apply(W,I,rank,{clip='idle',t=0,history=[],blend}={}){
  const rig=sources[clamp((rank|0)-1,0,2)],hip=W[I.Hip],hipX=axis(hip,0),hipZ=axis(hip,2),hipY=axis(hip,1);
  const anchor=transform(hip,...socket),body=rig.skeleton.map(b=>proxy(W[I[b.joint]],b));
  const fabric=rig.cloth.map(b=>proxy(W[I[b.joint]],b));
  const root=position(W[I.Root]),diff=history.length?forceBound(sub(history.at(-1)?.root||root,root),.28):zero();
  const nativeUp=clip==='death'?mix(TORSO,hipY,.13):mix(TORSO,hipY,.30);
  const planarBack=unit([-hipZ[0],clip==='death'?Math.max(-.1,-hipZ[1]):-.21*hipZ[1],-hipZ[2]]);
  const side=unit(sub(hipX,mul(nativeUp,dot(hipX,nativeUp))),[1,0,0]);
  const directions=Array.from({length:BONE},(_,i)=>{
   const at=f=>blend?lerp(f(blend.tFrom),f(blend.tTo),blend.k):f(t);
   const walk=clip==='walk', f=2*Math.PI/WALK_CYCLE;
   const w=at(s=>movement(clip,s,i))*(i+.8)/8+.043*at(s=>Math.sin(s*(walk?f:2.5)-i*.43));
   // The root stays low; the mid-tail trails a parry before dropping again.
   // That delayed lateral/vertical wave can push the low cape, not the shoulder.
   const flick=rank>1&&clip==='cast'?ease(1.38,1.69,t-i*.018)*(1-ease(1.80,2.19,t-i*.018)):0;
   const lift=[0,.27,.68,.94,.85,.58,.23,.04][i]*flick*(rank===2?1.13:1);
   const sweep=[0,.14,.39,.69,.66,.54,.32,.14][i]*flick;
   const idleLift=.025*at(s=>Math.sin(s*(walk?2*f:3)-i*.36))+Math.max(-.13,dot(diff,nativeUp))*.28+lift;
   return unit(add(add(add(planarBack,mul(side,latitude[i]+w+sweep)),mul(nativeUp,droop[i]+idleLift+(clip==='jump'?.15*ease(.08,.27,t)*(1-ease(.42,.88,t)):0))),mul(diff,i*.27)));
  });
  function tail(avoid){
   const points=[anchor],dirs=[];
   let last=directions[0];
   for(let i=0;i<BONE;i++){
    const p=points[i],L=lengths[i],rad=radius(i),desired=i?unit(mix(directions[i],unit(add(last,sub(directions[i],directions[i-1]))),.45)):directions[0];
    const near=avoid.filter(x=>len(sub(add(x.p,x.offset),p))<=L+rad+x.r+.027);
    let d=desired;
    for(let n=0;n<6;n++){
     let f=zero();
     for(const u of i===0?[.68,1]:[.30,.64,1]){
      const v=add(p,mul(d,u*L));
      f[1]+=Math.max(0,rad+.013-v[1])*1.14;
      for(const b of near){
       if(i===0&&b.source.joint==='Hip')continue;
       const {gap,n}=signedBox(v,b);if(gap>rad+.008)continue;
       f=add(f,mul(n,(rad+.008-gap)*(CLOTH.has(b.source.joint)?.84:1.10)));
      }
     }
     const torque=sub(f,mul(d,dot(f,d))),amp=len(torque);
     if(amp<1e-5)break;
     d=unit(add(d,mul(torque,Math.min(11,.255/amp))),desired);
    }
    const fY=clamp((rad+.014-p[1])/L,-1,.995);
    if(d[1]<fY){
     const xz=unit([d[0],0,d[2]],planarBack),flat=Math.sqrt(1-fY*fY);d=[xz[0]*flat,fY,xz[2]*flat];
    }
    dirs.push(d);points.push(add(p,mul(d,L)));last=d;
   }
   return {points,dirs};
  }
  function cloth(skeleton){
   const probes=[];
   for(let i=0;i<BONE;i++)for(const u of i===0?[.15,.42,.76,1]:[.24,.57,.88,1]){
    probes.push({p:mix(skeleton.points[i],skeleton.points[i+1],u),r:radius(i)+.016});
   }
   let touched=0;
   // Collision is directional (the fabric goes aside), not a globally inflated cape.
   for(const f of fabric){
    let press=0,force=zero();
    for(const s of probes){
     if(len(sub(s.p,f.p))>s.r+f.r+.055)continue;
     const {gap,n}=signedBox(s.p,f),compression=s.r-gap;
     if(compression<=0)continue;
     press=Math.max(press,compression);
     force=add(force,mul(n,-compression*compression));
    }
    if(press>.004)touched++;
    if(press<=0)continue;
    const tails=f.source.joint==='Tails';
    const flow=mul(side,tails?(f.source.band.endsWith('R')?-1:1):dot(sub(f.p,anchor),side)>-.08?1:-1);
    const away=unit(mix(unit(force,flow),flow,tails?.85:.30),flow),soft=ease(0,.044,press);
    f.offset=mul(away,Math.min(f.source.limit,press*(tails?2.45:1.55)+.028*soft));
   }
   // The collision fold spreads to adjacent material bands; an untouched shoulder
   // remains pinned. Both edges belonging to a row move together.
   const copy=fabric.map(b=>b.offset);
   for(let i=0;i<fabric.length;i++){
    const b=fabric[i],joins=fabric.flatMap((f,j)=>f!==b&&f.source.band===b.source.band&&Math.abs(f.source.center[1]-b.source.center[1])<.145?[copy[j]]:[]);
    const neighbour=joins.length?mul(joins.reduce(add,zero()),1/joins.length):zero();
    b.offset=forceBound(add(mul(copy[i],.92),mul(neighbour,.21)),b.source.limit);
   }
   return touched;
  }
  const initial=tail(body),contacts=cloth(initial),after=tail(body.concat(fabric)),capeOffsets=new Map();
  for(let i=0;i<BONE;i++){
   const z=mul(after.dirs[i],-1);
   const preferred=side,x=unit(sub(preferred,mul(z,dot(preferred,z))),hipX),y=unit(cross(z,x),TORSO);
   W[I['Tail'+i]]=matrix(after.points[i],unit(cross(y,z),hipX),y,z);
  }
  for(const f of fabric)if(len(f.offset)>1e-6)for(const p of f.source.parts)capeOffsets.set(p.n,f.offset);
  return {capeOffsets,contacts,points:after.points,deflection:Math.max(0,...fabric.map(f=>len(f.offset)))};
 }
 return {apply};
}
