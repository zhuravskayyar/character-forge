import {sampleReed,reedTipFromGrip} from './reed-flight.js?forgeRev=b96fd367186b31ff4d88';
import {createReedStem} from './reed-geometry.js?forgeRev=1d0152fe06bcd3e373c5';

// A split is made by the flying stalk shedding its outer fibres, not by the
// caster making extra shots. No mesh exists along the route behind a sliver.
export const reedPeelPhases=Object.freeze([.15,.285,.405]);
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const ARC=Object.freeze([.072,.126,.034]);
const TILT=Object.freeze([.31,-.48,.67]);

// `body` and `heading` are the original stalk's tip and unit heading at p.
// This correction has zero first derivative at peel and vanishes exactly at
// contact, leaving marginal strands continuous with the parent curve.
function splitPoint(out,body,heading,main,target,p,i,sideX,sideZ){
  if(p>=1)return out.copy(target);
  const u=clamp((p-reedPeelPhases[i])/(1-reedPeelPhases[i]));
  if(!u)return out.copy(body);
  const dx=target.x-main.x,dy=target.y-main.y,dz=target.z-main.z;
  // Nonzero terminal lateral velocity: outer fibres enter their own target
  // diagonally instead of all turning parallel again just before contact.
  const s=u*u*(2.05-1.05*u),h=Math.sin(Math.PI*u)**2;
  const lateral=dx*sideX+dz*sideZ;
  const sign=Math.abs(lateral)>.0001?Math.sign(lateral):i===1?-1:1;
  const bow=sign*Math.min(.10,.024+.091*Math.abs(lateral))*h;
  // Briefly retain some of the stalk's forward momentum before the fibre
  // curves out. All excursions ease out instead of spinning around the path.
  const lag=-.055*h*(1-u);
  return out.set(body.x+dx*s+sideX*bow+heading.x*lag,
      body.y+dy*s+ARC[i]*h+heading.y*lag,
      body.z+dz*s+sideZ*bow+heading.z*lag);
}

export function createReedBranches(T,root){
  const group=new T.Group();group.name='Reed · shedding fibres';group.visible=false;root.add(group);
  const stems=reedPeelPhases.map((_,i)=>{
    const part=createReedStem(T,{branch:true,variant:i});
    part.group.name='Reed · fibre '+(i+1);part.group.visible=false;group.add(part.group);return part;
  });
  const v=()=>new T.Vector3(),z=new T.Vector3(0,0,1),from=v(),d=v(),
        start=v(),ty=v(),tip=v(),base=[v(),v(),v()],along=[v(),v(),v()],
        tangent=v(),a=v(),b=v(),rollQ=new T.Quaternion(),opt={direction:d};
  const hide=()=>{group.visible=false;for(const {group:g} of stems)g.visible=false;};
  function update(s){
    const shot=s?.attack,primary=s?.targets?.[0],origin=s?.origin,age=Number(shot?.age);
    if(!shot||s.mode!=='attack'||s.hasReedTarget===false||!shot.launched||!origin||!primary||!Number.isFinite(age)){hide();return;}
    const flight=s.flight||.40,p=clamp(Number.isFinite(shot.progress)?shot.progress:age/flight);
    // One contact frame at the actual target; impact owns everything after it.
    if(p<=reedPeelPhases[0]||age>flight+1e-8){hide();return;}
    d.copy(s.releaseDirection||start.subVectors(primary,origin));if(d.lengthSq()<1e-12)d.copy(z);else d.normalize();
    reedTipFromGrip(from,origin,d,.340);
    const w=ty.subVectors(primary,from),norm=Math.hypot(w.x,w.z)||1;
    const sx=w.z/norm,sz=-w.x/norm;
    const pre=Math.max(0,p-.001),post=Math.min(1,p+.001);
    sampleReed(base[0],along[0],from,primary,p,opt);
    sampleReed(base[1],along[1],from,primary,pre,opt);
    sampleReed(base[2],along[2],from,primary,post,opt);
    const rank=Math.min(3,Math.max(1,Math.trunc(s.rank||1)));group.visible=true;
    for(let i=0;i<stems.length;i++){
      const target=s.targets[i+1],stem=stems[i],g=stem.group,peel=reedPeelPhases[i];
      if(i>=rank||!target||p<=peel){g.visible=false;continue;}
      // Do not generate a second silhouette/programmed hit for a duplicate
      // target: this shot sheds one strand per distinct target in the view.
      let duplicate=false;for(let j=0;j<=i;j++){const prev=s.targets[j];if(prev&&(prev.x-target.x)**2+(prev.y-target.y)**2+(prev.z-target.z)**2<1e-10){duplicate=true;break;}}
      if(duplicate){g.visible=false;continue;}
      const reveal=ease((p-peel)/.13),szLocal=reveal*(.99+.045*Math.sin(i+1));
      const wide=reveal*(i===0?1.06:i===1?1:.91);
      splitPoint(tip,base[0],along[0],primary,target,p,i,sx,sz);
      splitPoint(a,base[1],along[1],primary,target,pre,i,sx,sz);
      splitPoint(b,base[2],along[2],primary,target,post,i,sx,sz);
      tangent.subVectors(b,a);if(tangent.lengthSq()<1e-12)tangent.copy(along[0]);else tangent.normalize();
      g.visible=true;g.scale.set(wide,wide,szLocal);
      g.position.copy(tip).addScaledVector(tangent,-stem.front*szLocal);
      g.quaternion.setFromUnitVectors(z,tangent).multiply(rollQ.setFromAxisAngle(z,TILT[i]+.37*Math.sin(Math.PI*clamp((p-peel)/(1-peel)))));
    }
  }
  function dispose(){root.remove(group);for(const s of stems)s.dispose();group.clear();}
  return {group,update,dispose};
}
