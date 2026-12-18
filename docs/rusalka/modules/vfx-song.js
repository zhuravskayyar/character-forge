// Q: lilt at the lips, then shallow capillary crests travelling *along* the bog.
// No cylindrical emitter, enclosing walls or billboard halo. These sculpted strips
// have fixed buffers and feed both the WebGL renderer and the CPU z-buffer.
const PI=Math.PI,TAU=PI*2,sat=x=>Math.min(1,Math.max(0,x)),s=x=>(x=sat(x),x*x*(3-2*x));
const tapered=(v)=>Math.max(0,Math.sin(PI*sat(v)));
const defaultTargets=[[.13,.33,1.93],[.91,.34,1.65],[-.87,.31,1.58],[.93,.34,2.13]];
// Wakes are emitted by exhale phrases, not by an endlessly scaling wave clock.
const starts=[.98,2.95,5.14],lengths=[1.62,1.90,2.91], lanes=[0,2,1,3];

export function createSongVfx(T,root){
  const group=new T.Group();group.name='Пісня · подих живої води';root.add(group);group.visible=false;
  const resources=[],mouth=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3();
  const color=new T.Color(), cD=new T.Color(0x2d6872),cM=new T.Color(0x77c5bf),cH=new T.Color(0xcce3ca),cV=new T.Color(0xaba8d1);
  function strips(name,count,n,opacity,layer,shade){
    const w=n+1,v=new Float32Array(count*w*6),rgb=new Float32Array(v.length),ids=[];
    for(let i=0;i<count;i++)for(let j=0;j<w;j++){
      const u=j/n,k=(i*w+j)*2;for(let q=0;q<2;q++){shade(color,i,u,q);color.toArray(rgb,(k+q)*3)}
      if(j<n)ids.push(k,k+1,k+2,k+1,k+3,k+2);
    }
    const geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(v,3);attr.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position',attr);geometry.setAttribute('color',new T.BufferAttribute(rgb,3));geometry.setIndex(ids);
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity,depthWrite:false,toneMapped:false});
    mat.forceSinglePass=true;const mesh=new T.Mesh(geometry,mat);mesh.name=name;mesh.renderOrder=layer;mesh.frustumCulled=false;group.add(mesh);
    resources.push(geometry,mat);return {v,w,n,mesh,mat,attr,count}
  }
  const face=strips('Мелізми · конденсат видиху',2,20,.62,24,(c,i,u,q)=>c.copy(q?cM:cV).lerp(cH,.28+.37*u));
  const drops=strips('Конденсат · дрібна роса',7,4,.63,25,(c,i,u,q)=>c.copy(q?cH:cM).lerp(cV,.16+.15*i/6));
  const bed=strips('Вода · перелив між співом і цілями',4,28,.32,20,(c,i,u,q)=>c.copy(q?cM:cD).lerp(cV,.14+.12*Math.sin(5.1*u+i)));
  const body=strips('Брижі · опалове тіло',16,18,.61,20,(c,i,u,q)=>c.copy(q?cM:cD).lerp(cV,.13+.07*Math.sin(5*u+i)));
  const rim=strips('Брижі · ковзний гребінь',16,18,.78,21,(c,i,u,q)=>c.copy(q?cH:cM).lerp(cV,.15+.17*Math.sin(PI*u)**2));
  const glint=strips('Брижі · зірвані іскри',16,9,.67,22,(c,i,u,q)=>c.copy(q?cH:cM).lerp(cV,.20));
  const temp=new Float64Array(3);
  const point=(b,i,j,x,y,z,X,Y,Z)=>{let k=(i*b.w+j)*6,p=b.v;p[k]=x;p[k+1]=y;p[k+2]=z;p[k+3]=X;p[k+4]=Y;p[k+5]=Z};
  const hide=(b,i)=>b.v.fill(0,i*b.w*6,(i+1)*b.w*6);
  // A soft broken wisp has a baseline at the moving lips, follows her chin,
  // then detaches. It never forms a pointed cylinder or passes over her eyes.
  function exhale(time,voice){
    face.mesh.visible=voice>.018;drops.mesh.visible=voice>.018;if(!face.mesh.visible)return;
    face.mat.opacity=.24+.39*voice;drops.mat.opacity=.29+.43*voice;
    for(let i=0;i<2;i++)for(let j=0;j<face.w;j++){
      const u=j/face.n,ang=time*4.85+.9*i+5.25*u,reach=(.26+.26*voice)*u+.008,
        twist=(i===0?1:-1)*.036*tapered(u)+.044*u*u*Math.sin(ang),
        lift=(.010+.018*i)*Math.sin(ang-.53)*u+.032*u*(1-u)-.125*u*u;
      const x=mouth.x+forward.x*reach+side.x*twist+up.x*lift,y=mouth.y+forward.y*reach+side.y*twist+up.y*lift,
        z=mouth.z+forward.z*reach+side.z*twist+up.z*lift,r=.0135*tapered(u)**.75*voice*(i?.64:1);
      point(face,i,j,x-side.x*r-up.x*r*.55,y-side.y*r-up.y*r*.55,z-side.z*r-up.z*r*.55,x+side.x*r+up.x*r*.55,y+side.y*r+up.y*r*.55,z+side.z*r+up.z*r*.55);
    }
    for(let i=0;i<drops.count;i++){
      const u=(time*(.79+.02*i)+i*.38196)%1,spread=.011+.043*u,ang=i*2.39+u*1.35,
        f=.105+(.26+.27*voice)*u,h=.055*u-.126*u*u,tw=spread*Math.cos(ang),
        x=mouth.x+forward.x*f+side.x*tw+up.x*h,y=mouth.y+forward.y*f+side.y*tw+up.y*(h+spread*Math.sin(ang)),
        z=mouth.z+forward.z*f+side.z*tw+up.z*h, r=(.009+i%3*.0030)*tapered(u)**1.1*(.45+.55*voice);
      for(let j=0;j<drops.w;j++){const v=j/drops.n,rr=r*tapered(v),yy=y+r*(v-.5)*2.5;
        point(drops,i,j,x-side.x*rr,yy,z-side.z*rr,x+side.x*rr,yy,z+side.z*rr)}
    }
    face.attr.needsUpdate=drops.attr.needsUpdate=true;
  }
  function update(state){
    if(!state?.song){group.visible=false;return;}
    const t=Number.isFinite(state.song.age)?state.song.age+1:state.t%9.4;
    group.visible=t>.12&&t<9.21;if(!group.visible)return;
    const lip=state.mouth?.isVector3?state.mouth:state.origin;
    if(lip?.isVector3)mouth.copy(lip);else mouth.set(0,.62,.65);
    const dir=state.mouthForward;
    if(dir?.isVector3&&dir.lengthSq()>.1)forward.copy(dir).normalize();else forward.set(.0,.08,1).normalize();
    side.set(forward.z,0,-forward.x).normalize();up.crossVectors(forward,side).normalize();
    let env=0;for(let p=0;p<3;p++){const u=(t-starts[p])/lengths[p];if(u>0&&u<1)env=Math.max(env,s(u/.105)*(1-s((u-.73)/.27))*(.80+.20*Math.sin(PI*u*2.9+p)**2));}
    const voice=sat(Number.isFinite(state.songActing?.voice)?state.songActing.voice:env);
    exhale(t,voice);
    let active=0;
    const wet=s((t-.97)/1.24)*(1-s((t-7.91)/1.16));bed.mesh.visible=wet>.015;bed.mat.opacity=.24*wet;
    for(let lane=0;lane<4;lane++){
      const target=state.targets?.[lanes[lane]],tgt=defaultTargets[lanes[lane]],destX=target?.x??tgt[0],destZ=target?.z??tgt[2],
        bias=[-.08,.10,.01,-.16][lane],srcX=.025+bias*.25,srcZ=.44;
      const dx=destX-srcX,dz=destZ-srcZ,L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
      // Very shallow, tapering slicks give the passing crests a wet bed,
      // not a detached row of floating highlights outside the main puddle.
      if(bed.mesh.visible){
        const grown=.11+.89*s((t-1.0-lane*.065)/1.49);
        for(let j=0;j<bed.w;j++){
          const u=j/bed.n,p=u*grown,edge=tapered(u)**.75,bend=(lane%2?1:-1)*.075*Math.sin(PI*p*1.14),
           cx=srcX+dx*p+nx*bend,cz=srcZ+dz*p+nz*bend,
           left=edge*(.085+.037*Math.sin(t*.92+5.4*p+lane)),right=edge*(.13+.054*Math.sin(t*.81-7.3*p+lane));
          point(bed,lane,j,cx-nx*left,.002,cz-nz*left,cx+nx*right,.002,cz+nz*right);
        }
      }
      for(let band=0;band<4;band++){const id=lane*4+band;
        let best=-1,phase=-1;
        for(let p=0;p<3;p++){const delay=lane*.064+[.0,.22,.52,.79][band]*lengths[p],
          a=(t-starts[p]-delay)/(1.46+lane*.053);
          if(a>=0&&a<1){best=a;phase=p;}}
        if(best<0){hide(body,id);hide(rim,id);hide(glint,id);continue}active++;
        const age=best,progress=.03+.97*s(age),grain=.65+.35*Math.sin(1.7*band-.6*lane+t*1.62)**2;
        const bend=(.065+Math.abs(bias))*(lane%2?1:-1)*Math.sin(PI*progress+.3*lane)*Math.sin(PI*progress),
          px=srcX+dx*progress+nx*bend,pz=srcZ+dz*progress+nz*bend;
        const open=(.083+progress*.258)*(band%2?.81:1);
        const strength=s(age/.18)*(1-s((age-.76)/.24))*(band===0?.97:band===3?.62:.80);
        // A low triangular cross-section rolls towards the shore. In plan each
        // crest has a long skewed arc, a short broken partner and a few glints.
        function sample(u){
          const across=2*u-1,w=tapered(u)**.74,advection=.16*Math.sin(.63*t+lane*.73+band);
          const along=.13*(1-across*across)+.035*across*Math.sin(t*1.24+lane)+.014*Math.sin(TAU*u+phase*.7);
          const cross=open*across+bias*.35+advection*.16;
          temp[0]=px+nx*cross+dx/L*along;temp[1]=pz+nz*cross+dz/L*along;temp[2]=w;return temp;
        }
        for(let j=0;j<body.w;j++){
          const u=j/body.n,[x,z,w]=sample(u),sw=w*strength;
          const h=sw*(.032+.060*grain)*(.58+.42*(.5+.5*Math.sin(5.3*u+t*2+lane)));
          const foot=.004,base=(.049+.09*progress)*sw,lip=.011*sw;
          point(body,id,j,x-dx/L*base,foot,z-dz/L*base,x,foot+h,z);
          point(rim,id,j,x-dx/L*lip,foot+h+lip*.22,z-dz/L*lip,x+dx/L*lip,foot+h-lip*.70,z+dz/L*lip);
        }
        for(let j=0;j<glint.w;j++){const u=j/glint.n,centre=.50+.19*Math.sin(t*2.03+lane*1.65+phase),[x,z,w]=sample(centre+(u-.5)*.49),
          width=.010*tapered(u)*strength*grain,y=.011+.016*w*strength,back=.046*w;
          point(glint,id,j,x-dx/L*(back+width),y,z-dz/L*(back+width),x-dx/L*(back-width),y+width*.45,z-dz/L*(back-width))}
      }
    }
    if(bed.mesh.visible)bed.attr.needsUpdate=true;
    for(const b of [body,rim,glint]){b.mesh.visible=active>0;if(active)b.attr.needsUpdate=true;}
  }
  function dispose(){root.remove(group);for(const r of resources)r.dispose();}
  return {update,dispose,group};
}
