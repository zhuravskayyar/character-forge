import {sampleBoltPoint,createWaterArrow} from './vfx-bolt.js?forgeRev=e382798561d5d4e96558&v=water-arrow';
// Split Shot • three optional tributaries of the same cast, never separate attacks.
// All positions are actor-local. The first 24% follows the main filament; a new
// filament peels from it with continuous tangent, not from a fixed rail in space.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const FORK=.24, FLIGHT=.40, FADE=.045;
export function sampleSplitTip(out,o,main,target,p,i=0){
  p=clamp(p,0,1);
  const x=main.x-o.x,z=main.z-o.z,y=main.y-o.y,D=Math.hypot(x,y,z),flat=Math.hypot(x,z);
  const ax=flat>1e-5?z/flat:1,az=flat>1e-5?-x/flat:0;
  // Main shot path also used by vfx-bolt.mjs/sampleBoltPoint.
  sampleBoltPoint(out,o,main,p);
  if(p<=FORK)return out;
  const u=(p-FORK)/(1-FORK),blend=u*u*(2-u);
  const dx=target.x-main.x,dy=target.y-main.y,dz=target.z-main.z;
  const lateral=ax*dx+az*dz,dir=Math.abs(lateral)>.035?Math.sign(lateral):[1,-1,1][i%3];
  const bow=Math.sin(Math.PI*u)**2;
  const roll=(i%3-1)*.72;
  const spread=dir*bow*clamp(.05+.095*D,.065,.19)*(.65+.35*Math.cos(u*4.05+roll));
  const rise=bow*(i===0?.077:i===1?.14:.025)+.021*bow*Math.sin(6.7*u+roll);
  return out.set(out.x+dx*blend+ax*spread,out.y+dy*blend+rise,out.z+dz*blend+az*spread);
}

export function createSplitVfx(T,root){
  const group=new T.Group();group.name='Split Shot · divided current';root.add(group);
  const surfaces=[],pt=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),dir=new T.Vector3();
  for(let i=0;i<3;i++)surfaces.push(createWaterArrow(T,group,'Split water arrow · '+(i+1),26+i,true));
  function update(s){
    const shot=s?.attack, rank=clamp(Math.trunc(Number(s?.rank)||1),1,3);
    const age=Number(shot?.age),flight=s?.flight??FLIGHT;
    const on=!!(s?.mode==='attack'&&shot&&shot.launched!==false&&Number.isFinite(age)&&age>FORK*flight&&age<flight+FADE&&s.origin&&s.targets?.[0]);
    group.visible=on;
    if(!on){for(const surf of surfaces)surf.mesh.visible=false;return}
    const o=s.origin,main=s.targets[0],arrive=clamp((age-flight)/FADE,0,1);
    const front=clamp(Number.isFinite(shot.progress)?shot.progress:age/flight,0,1);
    for(let i=0;i<3;i++){
      const target=s.targets[i+1],item=surfaces[i];
      if(i>=rank||!target){item.mesh.visible=false;continue}
      // The short forked darts grow out of the parent flukes, not entire
      // connecting lines. The debris is on the primary; avoid confetti on splits.
      const born=smooth((front-FORK)/.235),scale=born*(1-smooth(arrive));
      sampleSplitTip(pt,o,main,target,front,i);
      sampleSplitTip(a,o,main,target,Math.max(0,front-.004),i);
      sampleSplitTip(b,o,main,target,Math.min(1,front+.004),i);
      dir.subVectors(b,a).normalize();
      const len=(.21+.014*i)*scale,roll=(i%2===0?.73:-.65)+.16*Math.sin(front*3.9+i*.9);
      item.draw(pt,dir,len,.94*scale,s.t||age,roll);
    }
  }
  function dispose(){root.remove(group);for(const surf of surfaces)surf.dispose()}
  group.visible=false;
  return {group,update,dispose};
}
