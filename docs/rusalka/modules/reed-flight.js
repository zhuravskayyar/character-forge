import {createReedStem} from './reed-geometry.js';

const clamp01=x=>Math.max(0,Math.min(1,x));
const FLIGHT=.40, TINY=1e-8;
export function reedTipFromGrip(out,grip,direction,front=.340){
  const inv=front/(Math.hypot(direction.x,direction.y,direction.z)||1);
  return out.set(grip.x+direction.x*inv,grip.y+direction.y*inv,grip.z+direction.z*inv);
}

// Outputs are the visible TIP and its unit tangent, both in actor-local space.
// From/to are both tip positions. direction gives the held reed's +Z on release.
// Closed form (including derivative): identical for live, scrubbing and branches.
export function sampleReed(point,forward,from,to,progress,options){
  const p=clamp01(progress),s=1-p;
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
  const len=Math.hypot(dx,dy,dz);
  if(len<TINY){point.copy(from);forward.set(0,0,1);return point;}
  const dir=options?.direction;
  const il=dir ? 1/(Math.hypot(dir.x,dir.y,dir.z)||1) : 0;
  const nx=il?dir.x*il:dx/len,ny=il?dir.y*il:dy/len,nz=il?dir.z*il:dz/len;
  // A single, low asymmetrical bow: no hovering or helix, and the turn starts
  // in the hand, not as a kink on the first frame in flight.
  const speed=.98*len;
  const ax=nx*speed-dx,ay=ny*speed-dy,az=nz*speed-dz;
  const bend=options?.arc??Math.min(.11,.065*len);
  const a=p*s*s,b=p*p*s,da=s*(1-3*p),db=p*(2-3*p);
  point.set(from.x+dx*p+ax*a,from.y+dy*p+ay*a+6.75*b*bend,from.z+dz*p+az*a);
  forward.set(dx+ax*da,dy+ay*da+6.75*db*bend,dz+az*da);
  if(forward.lengthSq()<TINY)forward.set(nx,ny,nz);
  forward.normalize();
  if(p===0)point.copy(from);
  else if(p===1)point.copy(to);
  return point;
}

function beadGeometry(T){
  const pos=[],col=[];
  // Tiny transparent-water impression using two opaque, closely related values;
  // this reads as a single bead without additive bloom or translucent sort cost.
  const c0=new T.Color(0x709b95),c1=new T.Color(0xb7d4be),c2=new T.Color(0xe4efda);
  const ring=(y,r,i)=>[Math.cos(i*Math.PI/3)*r,y,Math.sin(i*Math.PI/3)*r];
  function tri(a,b,c,k){pos.push(...a,...b,...c);for(let n=0;n<3;n++)col.push(k.r,k.g,k.b);}
  for(let i=0;i<6;i++){
    const a=ring(-.14,.90,i),b=ring(-.14,.90,i+1),c=ring(.57,.46,i),d=ring(.57,.46,i+1);
    const k=(i===1||i===2)?c1:c0;
    tri([0,-1,0],b,a,k);tri(a,b,c,k);tri(c,b,d,i===2?c2:k);tri(c,d,[0,1.04,0],i===2?c2:c1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeBoundingSphere();return geo;
}

export function createReedFlight(T,root){
  const group=new T.Group();group.name='Русалка · летючий очерет';root.add(group);group.visible=false;
  const stem=createReedStem(T,{branch:false,variant:0});group.add(stem.group);
  const front=stem.front,geo=beadGeometry(T),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const beads=[];
  for(let i=0;i<3;i++){const m=new T.Mesh(geo,mat);m.name='Роса · '+(i+1);m.renderOrder=23;group.add(m);beads.push(m);}
  // Birth, lifespan, radius and release from the damp shaft (local unit metres).
  const events=[[.025,.095,.010,.20,1],[.12,.115,.008,.23,-1],[.223,.092,.0085,.19,1]];
  const z=new T.Vector3(0,0,1),dir=new T.Vector3(),from=new T.Vector3(),point=new T.Vector3(),forward=new T.Vector3(),bd=new T.Vector3(),bp=new T.Vector3(),side=new T.Vector3(),opt={direction:dir};
  function update(s){
    const shot=s?.attack,age=shot?.age,flight=s?.flight||FLIGHT;
    if((s?.mode&&s.mode!=='attack')||!shot||shot.launched===false||!Number.isFinite(age)||age<-.00001||age>flight+1e-7||!s.origin||!s.targets?.[0]){
      group.visible=false;return;
    }
    const target=s.flightTarget??s.targets[0];group.visible=true;
    if(s.releaseDirection&&s.releaseDirection.lengthSq?.()>TINY)dir.copy(s.releaseDirection).normalize();
    else dir.subVectors(target,s.origin).normalize();
    reedTipFromGrip(from,s.origin,dir,front);
    const p=clamp01(Number.isFinite(shot.progress)?shot.progress:age/flight);
    sampleReed(point,forward,from,target,p,opt);
    stem.group.quaternion.setFromUnitVectors(z,forward);
    if(s.releaseRoll)stem.group.rotateZ(s.releaseRoll);
    stem.group.position.copy(point).addScaledVector(forward,-front);
    for(let i=0;i<beads.length;i++){
      const m=beads[i],ev=events[i],dt=age-ev[0],u=dt/ev[1];
      if(u<=0||u>=1){m.visible=false;continue;}
      m.visible=true;
      sampleReed(bp,bd,from,target,ev[0]/flight,opt);
      side.set(bd.z,0,-bd.x).normalize();
      m.position.copy(bp).addScaledVector(bd,-ev[3]+dt*(.24+.09*i)).addScaledVector(side,ev[4]*(.009+dt*.11));
      m.position.y+=dt*(.10-i*.025)-3.5*dt*dt;
      // The short register of dew dies between beats. No extending line behind it.
      const k=ev[2]*Math.min(1,u*7)*Math.min(1,(1-u)*3.1);
      m.scale.set(k*(1-.15*u),k*(1+.65*u),k*(1-.15*u));m.rotation.z=ev[4]*(.23-.13*u);
    }
  }
  function dispose(){root.remove(group);stem.dispose();geo.dispose();mat.dispose();}
  return {group,update,dispose};
}
