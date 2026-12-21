/* Okh's thresholds: visible depth and moving square cheek folds in the aperture,
   with a timed physical paper/leaf wake on the selected exit only. */
import {CAST_EXIT_PHASE,CAST_RADIUS} from './cast-impact.js?forgeRev=d8527ee92f50a505c997';
import {createAperture} from './portal-aperture.js?forgeRev=7b29bff3be46d2b3fd34';
import {createPortalMembrane} from './portal-membrane.js?forgeRev=8ef175042eabae9cbe4a';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const rise=(x,a,b)=>smooth((x-a)/(b-a));
const windowed=(x,a,b,c,d)=>rise(x,a,b)*(1-rise(x,c,d));
const turn=2*Math.PI;
const defaultGates=[[0,0],[-1.57,.14],[1.57,.24]];
const shades={
 1:[0x15382b,0x356432,0x93aa4f,0xddf79f,0x91ce67,0x4ea665],
 2:[0x0b4342,0x186c57,0x53c597,0xd1ffe0,0x75edab,0x3c88a0],
 3:[0x0b2337,0x12414c,0x2aab9b,0xe3ffed,0x43f2b9,0x42aecd],
};
export function createOkhPortals(T,scene){
  const group=new T.Group();group.name='Ох · Прорив крізь межу';group.visible=false;scene.add(group);
  const gates=[];const simple=(x=0)=>Number.isFinite(x)?x:0;
  function gate(){
    const anchor=new T.Group();anchor.name='Проріз у землі';group.add(anchor);
    const variants=Array.from({length:3},(_,i)=>{
      const rank=i+1,unit=new T.Group(),ap=createAperture(T,rank),skin=createPortalMembrane(T,rank);
      unit.add(ap.group,skin.group);anchor.add(unit);return {unit,ap,skin};
    });
    gates.push({anchor,variants});
  }
  for(let i=0;i<3;i++)gate();
  const wake=new T.Group(),lamp=new T.PointLight(0x56f7a7,0,2.7,2);wake.name='Хвиля листя з вибраного виходу';lamp.visible=false;wake.add(lamp);group.add(wake);
  // Build folded strips with pigments selected along the fold, not flat rings.
  function mesh(rank,shape){
    const pal=shades[rank].map(h=>new T.Color(h)),pos=[],colors=[];
    function tri(a,b,c,cols){pos.push(...a,...b,...c);for(const n of cols){const c=pal[n];colors.push(c.r,c.g,c.b);}}
    if(shape==='ribbon'){
      const width=rank===3?.125:rank===2?.106:.079;
      const n=9;
      const point=(k,side)=>{
        const t=k/n,f=Math.sin(Math.PI*t),r=.06+t*.91;
        const drift=(Math.sin(t*5.2)*.067+Math.sin(k*2.7)*.021)*f;
        const y=.017+(.13+(rank*.043))*Math.sin(t*2.52)**2;
        return [r,y*(side===0?.97:.66)+.006*Math.sin(k*2.6),(side*width*f)*(1-t*.43)+drift];
      };
      for(let j=0;j<n;j++){
        const a=point(j,-1), b=point(j,0),c=point(j,1),d=point(j+1,-1),e=point(j+1,0),f=point(j+1,1);
        tri(a,b,e,[0,3,4]);tri(a,e,d,[0,4,1]);if(j!==2||rank!==3){tri(b,c,f,[3,2,1]);tri(b,f,e,[3,1,4]);}
      }
    }else if(shape==='twig'){
      const pp=[[0,.015,0],[.30,.036,.017],[.61,.008,-.035],[.86,.008,.055]];
      for(let i=0;i<3;i++){
        const a=pp[i],b=pp[i+1],w=.034*(1-i*.25),t=[a[0],a[1]+.008,a[2]-w],u=[b[0],b[1]+.008,b[2]-w*.6];
        tri(a,b,u,[4,3,1]);tri(a,u,t,[4,1,0]);
        if(i!==2){const k=[b[0]+.17,.012,b[2]-.16+(i===0?.027:-.01)];tri(a,b,k,[2,4,0]);}
      }
    } else{
      const a=[-.48,0,0],b=[.44,.015,.013], c=[.02,.105,-.18],d=[-.045,-.065,.168],e=[.01,.066,.007];
      tri(a,c,e,[1,5,3]);tri(c,b,e,[5,0,3]);tri(a,e,d,[2,3,0]);tri(e,b,d,[3,1,0]);
      if(rank===3)tri(a,d,[.12,.032,.18],[0,2,4]);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();geo.computeBoundingSphere();
    const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.7,emissive:shades[rank][1],emissiveIntensity:.23});
    const m=new T.Mesh(geo,mat);m.name=shape==='ribbon'?'Розірваний пласт':shape==='twig'?'Коренева прожилка':'Листя з прорізу';return m;
  }
  const banks=[null];
  for(let rank=1;rank<=3;rank++){
    const layer=new T.Group(),count=[0,5,7,9][rank],ribbons=[],branches=[],chips=[];
    for(const [list,kind,n] of [[ribbons,'ribbon',count],[branches,'twig',count+3],[chips,'chip',5+rank*5]]){
      const proto=mesh(rank,kind);for(let i=0;i<n;i++){const m=proto.clone();layer.add(m);list.push(m);}
    }
    wake.add(layer);banks[rank]={layer,ribbons,branches,chips};
  }
  function showWake(state,rank,exitPoint,p){
    const age=(p-CAST_EXIT_PHASE)*(simple(+state.duration)||3.4),dt=.35;
    wake.visible=!!exitPoint&&age>=0&&age<dt;if(!wake.visible){lamp.visible=false;return;}
    const t=age/dt,roll=((Number(state.cycle)||0)*.641+rank*.18)%turn;wake.position.set(exitPoint[0],.014,exitPoint[1]);wake.rotation.y=roll;
    const gl=state.backend==='webgl';lamp.visible=gl&&t<.62;lamp.color.setHex(shades[rank][4]);lamp.position.set(0,.29,0);lamp.intensity=2.1*(1-t/.62)*rise(t,0,.06);
    for(let i=1;i<=3;i++)banks[i].layer.visible=i===rank;
    const {ribbons,branches,chips}=banks[rank];
    ribbons.forEach((m,i)=>{
      const delay=i%3*.027,u=clamp((t-delay)/(1-delay)),fade=1-rise(u,.22,.85),ang=i*turn/ribbons.length+.29*Math.sin(i*3.1),reach=CAST_RADIUS*(.36+.56*(1-(1-u)**3));
      m.visible=t>=delay&&u<.72;if(!m.visible)return;
      m.position.set(.13*Math.cos(ang),.015+.025*Math.sin(u*2.09),.13*Math.sin(ang));m.rotation.y=-ang;
      m.scale.set(reach*(.73+.24*Math.sin(i*2.77)**2),(.46+.52*rank/3)*Math.max(.052,fade),Math.max(.04,fade*(1+u*.48)));
    });
    branches.forEach((m,i)=>{
      const a=(i+.45)*turn/branches.length+.17*Math.sin(i*5.9),reach=CAST_RADIUS*(.46+.47*rise(t,0,.46)),fade=1-rise(t,.39,.83);
      m.visible=t<.78;m.position.set(.17*Math.cos(a),.001,.17*Math.sin(a));m.rotation.y=-a;
      m.scale.set(reach*(.74+.23*Math.sin(i*1.17)**2),.72,fade*1.26+.04);
    });
    chips.forEach((m,i)=>{
      const a=i*2.39996+.27,t0=(i%5)*.045,u=clamp((t-t0)/(1-t0)),distance=.34+u*(1.15+.50*Math.sin(i*3.7)**2);
      m.visible=t>=t0&&u<.99;if(!m.visible)return;
      m.position.set(distance*Math.cos(a),.042+Math.sin(u*Math.PI)*(.20+.048*(i%6)),distance*Math.sin(a));m.rotation.set(u*4+i*.72,-a+u*.35,i*1.8-3.1*u);
      const s=(.085+(i%6)*.025)*(1-u)**.64;m.scale.set(s*(1.10+rank*.08),s,s);
    });
  }
  function update(_time,state={}){
    const p=simple(+state.phase);group.visible=state.clip==='cast'&&p>.239&&p<.90;
    if(!group.visible){wake.visible=false;lamp.visible=false;return;}
    const centers=state.portalCenters?.length?state.portalCenters:defaultGates,entry=state.entryIndex??0,exit=state.exitIndex??2;
    const rank=Number(state.rank)===3?3:Number(state.rank)===2?2:1,useSkin=state.backend==='webgl';
    while(gates.length<centers.length)gate();
    const opening=windowed(p,.24,.325,.773,.90),sink=windowed(p,.278,.343,.434,.505),leap=windowed(p,.500,.575,.652,.775);
    for(let i=0;i<gates.length;i++){
      const {anchor,variants}=gates[i],v=centers[i];anchor.visible=!!v;if(!v)continue;
      anchor.position.set(v[0],0,v[1]);
      let kind=i===entry?'entry':i===exit?'exit':'decoy';
      const strength=kind==='entry'?sink:kind==='exit'?leap:0,open=opening;
      for(let j=0;j<variants.length;j++)variants[j].unit.visible=j===rank-1;
      const {ap,skin}=variants[rank-1],s={phase:p,open,strength,kind,cycle:state.cycle,backend:state.backend,index:i,afterPulse:p>=CAST_EXIT_PHASE};
      ap.update(s);skin.update(s);skin.group.visible=useSkin&&open>.011;
    }
    showWake(state,rank,centers[exit],p);group.updateMatrixWorld(true);
  }
  update.group=group;return update;
}
