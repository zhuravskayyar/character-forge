// Four tied reed effigies. The Song stops the rig, not its world clock or the water around it.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>(x=clamp(x,0,1))*x*(3-2*x);
const hue=(h,k)=>((((h>>16)&255)*k&255)<<16)|((((h>>8)&255)*k&255)<<8)|((h&255)*k&255);
export function createTargetVfx(T,root){
  const group=new T.Group();group.name='Reed effigies · targets';root.add(group);
  const geos=[],mats=[],units=[],pi=Math.PI,c=new T.Color();
  const batch=()=>({p:[],co:[]});
  function tri(b,a,d,e,h){
    b.p.push(...a,...d,...e);c.setHex(h);for(let n=0;n<3;n++)b.co.push(c.r,c.g,c.b);
  }
  function quad(b,a,d,e,f,h){tri(b,a,d,e,h);tri(b,a,e,f,h)}
  function geo(b){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.co,3));g.computeBoundingSphere();geos.push(g);return g;
  }
  function material(alpha=1){
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,toneMapped:false});mats.push(m);return m;
  }
  function mesh(g,m,parent,name,order){
    const o=new T.Mesh(g,m);o.name=name;o.renderOrder=order;parent.add(o);return o;
  }
  // Polygonal hand-hewn branches along any direction. Small wedges catch sparse, warm edge light.
  function twig(b,a,z,r0,r1,h,turn=0,sides=5){
    const d=new T.Vector3(z[0]-a[0],z[1]-a[1],z[2]-a[2]).normalize(),cross=new T.Vector3(0,0,1);
    if(Math.abs(d.z)>.91)cross.set(1,0,0);
    const u=new T.Vector3().crossVectors(d,cross).normalize(),v=new T.Vector3().crossVectors(d,u).normalize(),rings=[];
    for(const [p,r] of [[a,r0],[z,r1]])rings.push(Array.from({length:sides},(_,i)=>{const k=i*2*pi/sides+turn,A=r*Math.cos(k),B=r*Math.sin(k);return [p[0]+A*u.x+B*v.x,p[1]+A*u.y+B*v.y,p[2]+A*u.z+B*v.z]}));
    for(let i=0;i<sides;i++){const j=(i+1)%sides,f=.76+.24*(1+Math.cos(i*2*pi/sides+.7))/2;quad(b,rings[0][i],rings[0][j],rings[1][j],rings[1][i],hue(h,f))}
    for(let i=1;i<sides-1;i++)tri(b,rings[1][0],rings[1][i],rings[1][i+1],hue(h,1));
  }
  const b=batch(),dew=batch();
  // Twist of reeds hanging lower than the birch mask; two forked shoots break the silhouette.
  twig(b,[.002,.01,0],[-.008,.34,-.002],.035,.051,0x776747,.2,6);
  for(let n=0;n<5;n++){
    const a=pi*2*n/5+.3, x=Math.sin(a),z=Math.cos(a);
    twig(b,[x*.038,.122+(n%2)*.018,z*.034],[x*.051,.318,z*.045],.014,.011,0x8c855a,n*.6,4);
  }
  for(const s of [-1,1]){
    twig(b,[s*.030,.272,0],[s*.105,.344,-s*.005],.024,.016,0x706145,s*.25);
    twig(b,[s*.105,.344,-s*.005],[s*.134,.402,0],.017,.002,0xb6ab80,.6);
    twig(b,[s*.100,.345,0],[s*.078,.375,s*.002],.010,.001,0x8c9262,.1,4);
    twig(b,[s*.026,.412,0],[s*.054,.49-(s>0?.015:0),s*.004],.020,.006,0xa69b70,.6,4);
    twig(b,[s*.054,.49-(s>0?.015:0),s*.004],[s*.038,.526-(s>0?.024:0),s*.003],.007,.001,0xbab389,.3,4);
  }
  for(let i=0;i<2;i++)twig(b,[-.002,.213+i*.021,0],[-.002,.222+i*.021,0],.054+i*.002,.055+i*.002,0xbf9a61,.15,8);
  // A carved, two-faced wooden mask reads from either side when orbiting.
  for(const s of [-1,1]){
    const a=[-.071,.409,s*.023],d=[.069,.423,s*.021],e=[.052,.318,s*.028],f=[.006,.281,s*.037],g=[-.052,.308,s*.029],k=[-.004,.371,s*.056];
    tri(b,a,d,k,0xafaa80);tri(b,d,e,k,0x958c69);tri(b,e,f,k,0x807756);tri(b,f,g,k,0x9e946f);tri(b,g,a,k,0xbab48c);
    tri(b,[-.054,.392,s*.040],[-.015,.381,s*.056],[-.031,.368,s*.050],0x384c42);
    tri(b,[.015,.381,s*.055],[.052,.399,s*.040],[.033,.371,s*.049],0x384c42);
    tri(b,[-.013,.366,s*.057],[.007,.377,s*.058],[.002,.334,s*.058],0xcac59a);
  }
  // The charm itself falls asleep. No enclosing geometry: light lives in the carved
  // bark and the few menisci caught on its actual turned tips and incised eyelids.
  function dewBead(x,y,z,r,hang,shade){
    const top=[x,y+.4*r,z], tip=[x+.12*r,y-hang,z+.1*r], waist=[];
    for(let i=0;i<5;i++){const a=i*2*pi/5+.3; waist.push([x+r*Math.cos(a),y-.56*hang,z+.69*r*Math.sin(a)]);}
    for(let i=0;i<5;i++){const q=(i+1)%5;tri(dew,top,waist[q],waist[i],i===1?0xd1e8cd:shade);tri(dew,tip,waist[i],waist[q],i===3?0x8cadab:0x557c7e);}
  }
  // Cheekbones are five planar slivers. Evaluate the original planes, so thin
  // nacre veins curl *on* the wood from either side rather than hovering above it.
  function maskDepth(x,y){
    const edge=[[-.071,.409,.023],[.069,.423,.021],[.052,.318,.028],[.006,.281,.037],[-.052,.308,.029]],center=[-.004,.371,.056];
    for(let i=0;i<5;i++){
      const a=edge[i],b=edge[(i+1)%5],c=center,ax=a[0]-c[0],ay=a[1]-c[1],bx=b[0]-c[0],by=b[1]-c[1],det=ax*by-ay*bx,
        u=((x-c[0])*by-(y-c[1])*bx)/det,v=(ax*(y-c[1])-ay*(x-c[0]))/det;
      if(u>=-.00001&&v>=-.00001&&u+v<=1.00001)return c[2]+u*(a[2]-c[2])+v*(b[2]-c[2]);
    }
    return .025;
  }
  function pearlScratch(z,cs,width){
    let last=null;
    for(let n=0;n<=10;n++){
      const t=n/10,q=1-t,at=k=>q*q*q*cs[0][k]+3*q*q*t*cs[1][k]+3*q*t*t*cs[2][k]+t*t*t*cs[3][k],
        x=at(0),y=at(1),w=width*Math.sin(pi*t),l=[x-w,y,z*(maskDepth(x-w,y)+.00085)],r=[x+w,y,z*(maskDepth(x+w,y)+.00085)];
      if(last)quad(dew,last[0],last[1],r,l,n<7?0x8daead:0xb6cbbd);last=[l,r];
    }
  }
  for(const z of [-1,1]){
    pearlScratch(z,[[-.055,.384],[-.046,.367],[-.059,.348],[-.031,.323]],.0018);
    pearlScratch(z,[[-.051,.360],[-.052,.351],[-.045,.344],[-.035,.341]],.0010);
    pearlScratch(z,[[.048,.391],[.045,.366],[.060,.348],[.024,.314]],.0022);
    pearlScratch(z,[[.047,.352],[.043,.338],[.027,.338],[.020,.333]],.0011);
    // Water picks out the lowered eyelid: unequal narrow, curved brush marks
    // hug each bevel. The normal carved eyes remain readable in attack mode.
    for(const side of [-1,1]){
      const x=side,face=z,off=side<0?0:.003;
      const p=[.048*x,.389+off,.044*face], q=[.035*x,.378+off,.053*face], r=[.015*x,.379+off,.058*face];
      tri(dew,p,q,[.033*x,.382+off,.053*face],0xc2ded0);
      tri(dew,q,r,[.033*x,.382+off,.053*face],0x9abdb9);
      dewBead(.032*x,.375+off,.052*face,.0028,.010,0x829eaa);
    }
    dewBead(.127,.390,z*.005,.0046,.014,0x87a9ac);
    dewBead(-.098,.342,z*.008,.0038,.010,0x8ba9a4);
  }
  dewBead(-.043,.324,.032,.003,.009,0xacc6b9);
  dewBead(.023,.221,-.049,.0034,.009,0xacc6b9);
  const bodyGeo=geo(b),dewGeo=geo(dew);bodyGeo.computeVertexNormals();
  const attr=bodyGeo.getAttribute('color'),oldColor=attr.array.slice(),nun=bodyGeo.getAttribute('normal'),pos=bodyGeo.getAttribute('position');
  attr.setUsage(T.DynamicDrawUsage);
  // Bake a second finish into normals/wood grain for software rendering. During
  // a cast the same vertex colors feed the GPU, with view-dependent wet optics on top.
  const film=new Float32Array(oldColor.length);
  for(let i=0;i<pos.count;i++){
    const j=i*3, nx=nun.getX(i),ny=nun.getY(i),nz=nun.getZ(i),x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const lum=.25*oldColor[j]+.61*oldColor[j+1]+.14*oldColor[j+2];
    const ax=Math.abs(nx), az=Math.abs(nz);
    const bevel=Math.pow(Math.max(0,.78*ax+.35*ny+.16*az),3.7);
    const knot=Math.sin(61*y-13*x+10*z)*.5+.5, tone=Math.min(1,lum*2.7), rim=bevel*(.63+.37*knot)*(.38+.62*tone);
    film[j]=.009+lum*.14+rim*.22;film[j+1]=.027+lum*.29+rim*.39;film[j+2]=.034+lum*.36+rim*.41;
  }
  const clockU={value:0},wetU={value:0},bodyMat=material(),dewMat=material(.88);
  bodyMat.name='Wet ebony reed / sleeping pearl';
  bodyMat.customProgramCacheKey=()=> 'rusalka-ultima-reed-film-v2';
  bodyMat.onBeforeCompile=shader=>{
    shader.uniforms.uSlumberFilm=wetU;shader.uniforms.uSlumberTime=clockU;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vSLocal, vSEye, vSNormal;`).replace('#include <project_vertex>',`#include <project_vertex>
vSLocal=position;vSEye=-mvPosition.xyz;vSNormal=normalMatrix*normal;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float uSlumberFilm,uSlumberTime; varying vec3 vSLocal,vSEye,vSNormal;`).replace('#include <color_fragment>',`#include <color_fragment>
if(uSlumberFilm>.001){
  vec3 n=normalize(vSNormal), eye=normalize(vSEye); float y=vSLocal.y;
  float k=abs(dot(n,eye)),f=pow(1.-clamp(k,0.,1.),2.3);
  float flowing=16.*y+3.1*sin(17.*vSLocal.x-6.*vSLocal.z+1.52*y)+.51*sin(9.*y-uSlumberTime*.61);
  float fres=pow(max(0.,cos(flowing-uSlumberTime*.24)),9.);
  float grain=pow(.5+.5*cos(104.*vSLocal.x+46.*vSLocal.z+2.55*sin(flowing)),8.);
  float sheen=pow(max(0.,dot(eye,reflect(-normalize(vec3(-.72,.87,.51)),n))),7.);
  diffuseColor.rgb+=uSlumberFilm*((.016+.30*f)*fres*vec3(.39,.75,.66)+(.033*grain*f+sheen*.265)*vec3(.66,.84,.93));
}
`);
  };
  let dye=-1;
  function paintFilmedWood(coverage){
    const level=Math.round(coverage*48);if(level===dye)return;dye=level;
    if(level===0){attr.array.set(oldColor);attr.needsUpdate=true;return;}
    const amount=level/48;
    for(let i=0;i<pos.count;i++){
      const j=i*3, y=pos.getY(i), x=pos.getX(i),z=pos.getZ(i);
      // A ragged capillary tide runs from the foot into the mask, drains down again.
      const wick=smooth((amount*(1.17)-y*.92-(.012*Math.sin(52*x+20*z+6*y)))/.61);
      for(let k=0;k<3;k++)attr.array[j+k]=oldColor[j+k]+wick*(film[j+k]-oldColor[j+k]);
    }
    attr.needsUpdate=true;
  }
  for(let i=0;i<4;i++){const base=new T.Group();base.name='Reed marker '+(i+1);group.add(base);const pose=new T.Group();base.add(pose);
    mesh(bodyGeo,bodyMat,pose,'Bound reed charm',20);const droplets=mesh(dewGeo,dewMat,pose,'Song · closed wet lids and caught dew',21);
    units.push({base,pose,droplets});
  }
  // The actual sleeping effigies carry thin, blue-violet wet vapour.
  // Three deformed patches per effigy; they dissolve with its real hold.
  const rows=17, vapourGeo=new T.BufferGeometry(),vpos=new Float32Array(12*rows*6),
    vc=new Float32Array(vpos.length),vi=[];
  for(let k=0;k<12;k++)for(let j=0;j<rows;j++){
    const i=2*(k*rows+j),u=j/(rows-1),peak=Math.sin(pi*u)**1.25;
    for(let b=0;b<2;b++){
      const n=(i+b)*3,hot=peak*(b?.53:.91);
      vc[n]=.09+.28*hot;vc[n+1]=.17+.46*hot;vc[n+2]=.44+.51*hot;
    }
    if(j<rows-1)vi.push(i,i+1,i+2,i+1,i+3,i+2);
  }
  const va=new T.BufferAttribute(vpos,3).setUsage(T.DynamicDrawUsage);
  vapourGeo.setAttribute('position',va);vapourGeo.setAttribute('color',new T.BufferAttribute(vc,3));vapourGeo.setIndex(vi);geos.push(vapourGeo);
  const vapourMat=material(.5),vapour=mesh(vapourGeo,vapourMat,group,'Синій серпанок над завмерлими цілями',23);
  vapour.frustumCulled=false;vapourMat.forceSinglePass=true;vapourMat.depthWrite=false;
  function breath(s,age,energy){
    vapour.visible=s.mode==='song'&&energy>.018;
    if(!vapour.visible)return;
    for(let k=0;k<12;k++){
      const pt=s.targets?.[Math.floor(k/3)],side=k%3,phase=age*.78+k*2.39;
      for(let j=0;j<rows;j++){
        const u=j/(rows-1),v=Math.sin(pi*u),a=phase+u*2.65;
        const y=.18+u*(.39+side*.074),rad=(.034+.092*v)*(.64+.36*energy);
        const x=(pt?.x??0)+rad*Math.cos(a)+.045*u*u*Math.sin(age*1.7+k),
          z=(pt?.z??0)+rad*Math.sin(a)-.041*u;
        const span=pt ? .044*v**1.8*energy*(.72+.28*Math.sin(u*19-phase)**2) : 0;
        const n=(k*rows+j)*6;
        vpos[n]=x-Math.sin(a)*span;vpos[n+1]=y;vpos[n+2]=z+Math.cos(a)*span;
        vpos[n+3]=x+Math.sin(a)*span;vpos[n+4]=y+span*.43;vpos[n+5]=z-Math.cos(a)*span;
      }
    }
    va.needsUpdate=true;vapourMat.opacity=.46*energy;
  }
  group.visible=false;
  function update(s){
    const isSong=s.mode==='song',isAttack=s.mode==='attack';group.visible=isSong||isAttack;if(!group.visible)return;
    const age=isSong?(Number.isFinite(s.song?.age)?s.song.age+1:((s.t%9.4)+9.4)%9.4):0;
    const show=isSong?4:clamp((s.rank|0)+1,2,4);
    // Keep an identical pose through the whole hold; thaw acceleration avoids the restart snapping.
    const delta=Math.max(0,age-8),clock=isSong?(age<=1?age:1+delta*smooth(delta/.62)):s.t;
    const energy=isSong?smooth((age-1)/.33)*(1-smooth(delta/.64)):0;
    paintFilmedWood(energy);wetU.value=energy;clockU.value=age;dewMat.opacity=.87*energy;
    breath(s,age,energy);
    for(let i=0;i<units.length;i++){
      const u=units[i],pt=s.targets?.[i];u.base.visible=i<show&&Boolean(pt);if(!u.base.visible)continue;
      u.base.position.set(pt.x,0,pt.z);u.base.rotation.y=Math.atan2(-pt.x,-pt.z)+.09*(i-1);
      const h=Number.isFinite(pt.y)?pt.y:.32,scale=clamp(h/.34,.84,1.14);u.base.scale.setScalar(scale);
      // Pivot at the planted reed foot. Convert the *incoming shot* to this
      // charm's yaw frame; facing the caster is not the recoil direction.
      let kickX=0,kickZ=0;
      if(isAttack) for(const e of (s.impacts||[])){
        if(e.index!==i||e.age<0||e.age>=.42)continue;
        const dt=e.age,dx=pt.x-(s.origin?.x??0),dz=pt.z-(s.origin?.z??0),length=Math.hypot(dx,dz)||1,
          ca=Math.cos(u.base.rotation.y),sa=Math.sin(u.base.rotation.y),lx=(ca*dx-sa*dz)/length,lz=(sa*dx+ca*dz)/length,
          impulse=(1-Math.exp(-75*dt))*Math.exp(-8.2*dt)*Math.cos(17.6*dt)*(.60*(i===0?1:.71))*(1-smooth((dt-.31)/.11));
        kickX=lz*impulse;kickZ=-lx*impulse;break;
      }
      u.pose.rotation.set(.033*Math.sin(clock*3.1+i)+kickX,.077*Math.sin(clock*2.15+i*1.6),.057*Math.sin(clock*2.7+.5+i*1.9)+kickZ);
      u.droplets.visible=energy>.003;
    }
  }
  function dispose(){root.remove(group);group.clear();for(const g of geos)g.dispose();for(const m of mats)m.dispose();}
  return {group,update,dispose};
}
