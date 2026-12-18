// Character-only lighting and attached wet filaments. No combat state is changed.
// Orthographic/WebGL and Canvas use the same local sculpt and the same animation time.
const sat = x => Math.max(0,Math.min(1,x));
const fract = x => x-Math.floor(x);
const profiles = {skin:[.57,.82],cloth:[.42,.38],hair:[.94,.76],eye:[.97,.90]};
function installShader(mat,kind,knobs) {
  const prior=mat.onBeforeCompile,priorKey=mat.customProgramCacheKey();const eye=kind==='eye';
  mat.onBeforeCompile=(s,r)=>{
    prior.call(mat,s,r);
    s.uniforms.rvClock=knobs.time;s.uniforms.rvSong=knobs.song;s.uniforms.rvCast=knobs.cast;
    s.uniforms.rvProfile={value:knobs.surface};
    s.uniforms.rvSyllable=knobs.syllable;s.uniforms.rvBend=knobs.bend;s.uniforms.rvNeck=knobs.neck;
    s.vertexShader='varying vec3 rvLocal; varying vec3 rvStage;\nvarying float rvHeight;\n'+s.vertexShader;
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 rvP=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        rvP=instanceMatrix*rvP;
      #endif
      rvLocal=rvP.xyz; rvStage=(modelMatrix*rvP).xyz; rvHeight=rvStage.y;`);
    s.fragmentShader=`varying vec3 rvLocal; varying vec3 rvStage; varying float rvHeight;
      uniform float rvClock,rvSong,rvCast; uniform vec2 rvProfile;
      uniform vec4 rvSyllable;
      uniform vec3 rvNeck;
      uniform float rvBend;
      // Standing reflections of water projected from below on only one side of the upper body.
      // All waves use the singer's time inside the take; generic game time cannot shift the cues.
      float rvReflection(vec3 q){
        float phase=rvSyllable.y;
        vec3 p=q-rvNeck;
        float shore=exp(-dot(p*vec3(3.1,3.8,4.2),p*vec3(3.1,3.8,4.2)));
        float shoulder=.62+.38*sin(7.*p.x-.4*phase);
        float trough=22.*(p.y+.40*p.x+.26*p.z)+1.4*sin(8.*p.x-3.*p.z-.87*phase)-phase;
        float cap=max(0.,1.-abs(sin(trough))*3.7);
        float shell=cap*cap*(.37+.63*smoothstep(-.8,.82,cos(19.*p.z+6.6*p.x+.64*phase)));
        return shore*shell*shoulder*rvSyllable.x;
      }
      float rvFilm(vec3 p){
        float strand=sin(p.x*48.0 + p.z*12.0 + 1.8*sin(10.0*p.y + 4.0*p.z));
        float bead=sin(21.0*p.y + 4.0*p.x + rvClock*1.1 + 1.2*strand);
        return (0.32+0.68*smoothstep(-0.15,0.91,strand))*(0.62+0.38*smoothstep(0.25,0.91,bead));
      }
      `+s.fragmentShader;
    if(eye){
      s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float rvMoon=.5+.5*sin(rvClock*1.7 + 34.*rvLocal.x);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.95,.82),.06+.084*rvSyllable.x);
        diffuseColor.rgb*=1.025 + rvSyllable.x*(.10+.06*rvMoon) + .09*rvCast;
        diffuseColor.rgb+=rvReflection(rvStage)*vec3(.074,.21,.17);`);
    }else{
      s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        float rvWater=1.0-smoothstep(.04,.40,rvHeight);
        float rvFilament=rvFilm(rvLocal);
        float rvWet=clamp(rvProfile.x*(.18+.59*rvFilament)+.19*rvWater+.075*rvSong,0.,.94);
        roughnessFactor=mix(roughnessFactor, max(.18,.33-.12*rvProfile.x), rvWet);
        diffuseColor.rgb*=1.0-rvWet*(.035+.055*rvWater);`);
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        float rvEdge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float rvRim=rvEdge*rvEdge*(.32+.68*rvFilament);
        float rvGrazing=rvProfile.y*rvRim;
        outgoingLight+=vec3(.042,.092,.084)*rvGrazing*(.25+.32*rvWater+.65*rvSong);
        float rvRefl=rvReflection(rvStage);
        vec3 rvGlaze=mix(vec3(.012,.19,.175),vec3(.51,.68,.59),rvSyllable.z);
        rvGlaze=mix(rvGlaze,vec3(.68,.56,.82),.13*rvSyllable.w*rvBend);
        outgoingLight+=rvGlaze*rvRefl*(.50+.70*rvProfile.y+.28*rvRim);

        #include <opaque_fragment>`);
    }
  };
  mat.customProgramCacheKey=()=>priorKey+'|rus40-sung-tidelight-v2-'+(eye?'eye':'woven');
}
// Select the real protruding sculpt faces near a path so glints never float in front
// of the actor or go through the back of her head when the camera orbits.
function makeBeads(T,parent,boxes,paths,name,shade) {
  const g=new T.BufferGeometry(),K=8,n=K*2*paths.length,positions=new Float32Array(n*3);
  const coords=new T.BufferAttribute(positions,3);coords.setUsage(T.DynamicDrawUsage);g.setAttribute('position',coords);
  const idx=[];for(let j=0;j<paths.length;j++)for(let i=0;i<K-1;i++){let k=2*(j*K+i);idx.push(k,k+1,k+3,k,k+3,k+2)}
  g.setIndex(idx);
  const m=new T.MeshBasicMaterial({color:shade,side:T.DoubleSide,transparent:true,opacity:.2,depthWrite:false,depthTest:true,toneMapped:false});
  const mesh=new T.Mesh(g,m);mesh.name=name;mesh.renderOrder=24;mesh.frustumCulled=false;parent.add(mesh);
  const baked=paths.map(path=>{
    const pts=[];let z=path.defaultZ||.07;for(let i=0;i<=28;i++){
      const u=i/28,a=1-u,x=a*a*path.a[0]+2*a*u*path.b[0]+u*u*path.c[0],y=a*a*path.a[1]+2*a*u*path.b[1]+u*u*path.c[1];
      let best=-Infinity,near=Infinity,nz=z;
      for(const b of boxes){
        const dx=Math.max(0,Math.abs(b[0]-x)-b[3]/2),dy=Math.max(0,Math.abs(b[1]-y)-b[4]/2),dd=dx*dx+dy*dy;
        const top=b[2]+b[5]/2;
        if(dd<.000035&&top>best)best=top;
        if(dd<near){near=dd;nz=top;}
      }
      z=(best>-Infinity?best:nz);pts.push([x,y,z+.0032]);
    }
    return {path,pts};
  });
  const point=(pts,u,k)=>{let ix=sat(u)*28,i=Math.min(27,Math.floor(ix)),f=ix-i;return pts[i][k]+(pts[i+1][k]-pts[i][k])*f;};
  function update(t,opacity,energy){
    mesh.visible=opacity>.025;if(!mesh.visible)return;m.opacity=opacity;
    for(let j=0;j<baked.length;j++){
      const {path,pts}=baked[j],v=fract(t*path.speed+path.offset);
      const mid=v*1.36-.18,len=.11+.23*energy,span=path.width*(.72+.65*energy);
      for(let i=0;i<K;i++){
        const f=i/(K-1),u=mid+(f-.5)*len,v0=2*(j*K+i)*3;const width=u>0&&u<1?span*Math.pow(Math.sin(Math.PI*f),.76):0;
        const x=point(pts,u,0),y=point(pts,u,1),z=point(pts,u,2);
        positions[v0]=x-width;positions[v0+1]=y;positions[v0+2]=z;
        positions[v0+3]=x+width;positions[v0+4]=y;positions[v0+5]=z;
      }
    }
    coords.needsUpdate=true;
  }
  return {mesh,update,dispose(){mesh.removeFromParent();g.dispose();m.dispose();}};
}
export function createMaterialVfx(T,rig) {
  const time={value:0},song={value:0},cast={value:0},syllable={value:new T.Vector4()},bend={value:0},neck={value:new T.Vector3()},patched=new Map(),swaps=[];
  const profileOf=(mesh)=>mesh.material===rig.material.eye?'eye':/^hair/.test(mesh.parent.name)?'hair':/^(head|neck|fore|digit|hand)/.test(mesh.parent.name)?'skin':'cloth';
  for(const mesh of rig.meshes||[]){
    if(mesh.material!==rig.material.solid&&mesh.material!==rig.material.eye)continue;
    const kind=profileOf(mesh),old=mesh.material;
    if(!patched.has(kind)){const m=old.clone();m.name='Росиста поверхня · '+kind;
      installShader(m,kind,{time,song,cast,syllable,bend,neck,surface:new T.Vector2(...profiles[kind])});patched.set(kind,m);}
    swaps.push([mesh,old]);mesh.material=patched.get(kind);
  }
  const groups=rig.data.groups,head=rig.joints.head,E=groups.find(g=>g.material==='eye'&&g.joint==='head')?.boxes||[],skin=groups.find(g=>g.material==='solid'&&g.joint==='head')?.boxes||[];
  const beads=[];
  if(head&&E.length===2&&skin.length){
    const paths=E.map((e,i)=>{const s=Math.sign(e[0])||1,x=e[0],y=e[1];
      return {a:[x+s*.021,y-.017],b:[x+s*.045,y-.041],c:[x+s*.027,y-(i?.080:.067)],defaultZ:e[2]-.009,width:.0058,speed:.44+.05*i,offset:.12+.43*i};});
    beads.push(makeBeads(T,head,skin,paths,'Waterlight tracking her cheekbones',0xbbf6e1));
  }
  for(const s of ['L','R']){
    const j='clavicle'+s,boxes=groups.find(g=>g.joint===j&&g.material==='solid')?.boxes;
    if(!boxes?.length||!rig.joints[j])continue;
    const xs=boxes.map(b=>b[0]),ys=boxes.map(b=>b[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const x=t=>x0+(x1-x0)*(s==='L'?t:1-t),y=t=>y0+(y1-y0)*t;
    const path={a:[x(.26),y(.69)],b:[x(.57),y(.86)],c:[x(.81),y(.44)],defaultZ:.07,width:.005,speed:.30,offset:s==='L'?.2:.65};
    beads.push(makeBeads(T,rig.joints[j],boxes,[path],'Wet thread along collar '+s,0xace0cc));
  }
  // Front facets sampled from the actual voxel hull. Each little, broken caustic has a deep
  // green bank and warm pearl crest, never an overlaid face texture or camera-facing sprite.
  const facets=[];
  function channel(joint,form,kind,config){
    const boxes=groups.find(g=>g.joint===joint&&(g.form??1)===form&&g.material===kind)?.boxes;
    if(!boxes?.length||!rig.joints[joint])return;
    const pos=[],rgb=[],seeds=[],indices=[];
    const lo=new T.Color(0x407972),ice=new T.Color(0xf0f0d7),mo=new T.Color(0xc7b8e4),teal=new T.Color(0x83dec9),scratch=new T.Color();
    const K=10;
    for(const [x0,y0,dx,dy,arc,width,phase] of config){
      for(let i=0;i<K;i++){
        const u=(i+.5)/K,x=x0+dx*u,y=y0+dy*u+arc*Math.sin(u*Math.PI);
        let b=null,top=-Infinity;
        for(const cell of boxes){
          if(Math.abs(cell[0]-x)>cell[3]*.50||Math.abs(cell[1]-y)>cell[4]*.50)continue;
          const z=cell[2]+cell[5]*.50;
          if(z>top){top=z;b=cell;}
        }
        if(!b)continue;const lx=dx/K*.49,ly=(dy+Math.PI*arc*Math.cos(Math.PI*u))/K*.49;
        const d=Math.hypot(lx,ly)||1,hw=width*(.23+.77*Math.sin(Math.PI*u)**.6),nx=-ly/d*hw,ny=lx/d*hw;
        for(let band=0;band<2;band++){
          const base=pos.length/3,low=band===0?-1:.05,high=band===0?.12:.72;
          for(const [along,cross] of [[-1,low],[1,low],[1,high],[-1,high]]){
            pos.push(Math.max(b[0]-b[3]*.497,Math.min(b[0]+b[3]*.497,x+along*lx+nx*cross)),
                     Math.max(b[1]-b[4]*.497,Math.min(b[1]+b[4]*.497,y+along*ly+ny*cross)),top+.0025);
            rgb.push(0,0,0);
          }
          seeds.push(u,phase,band);
          indices.push(base,base+1,base+2,base,base+2,base+3);
        }
      }
    }
    if(!indices.length)return;
    const g=new T.BufferGeometry(),col=new T.Float32BufferAttribute(rgb,3);col.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',col);g.setIndex(indices);g.computeBoundingSphere();
    const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    const mesh=new T.Mesh(g,m);mesh.name='Спів · відбиття мілководдя · '+joint+' '+form;mesh.renderOrder=25;mesh.visible=false;
    rig.joints[joint].add(mesh);
    facets.push({update(st,force,phase,peak,last){mesh.visible=force>.015&&(form===1||st.rank===form);if(!mesh.visible)return;
      m.opacity=Math.min(.91,force*(.64+.25*peak));
      const arr=col.array;
      for(let i=0;i<seeds.length;i+=3){
        const u=seeds[i],seed=seeds[i+1],bank=seeds[i+2];
        const d=Math.sin((u-.22)*1.8-phase*.64+seed);
        const flicker=.12+.88*Math.pow(Math.max(0,1-Math.abs(d)*2.6),1.35);
        if(bank===0)scratch.copy(lo).lerp(teal,.22+.38*flicker);
        else scratch.copy(teal).lerp(ice,.20+.73*flicker).lerp(mo,last*flicker*.17);
        const gain=(bank?.43:.47)+flicker*.52;
        for(let k=i*4;k<i*4+12;k+=3){arr[k]=scratch.r*gain;arr[k+1]=scratch.g*gain;arr[k+2]=scratch.b*gain;}
      }
      col.needsUpdate=true;
    },dispose(){mesh.removeFromParent();g.dispose();m.dispose()}});
  }
  for(const s of [-1,1]){
    channel('head',1,'solid',[[s*.069,.123,s*.067,-.047,.006,.0039,.6*s],
      [s*.094,.100,s*.039,-.026,.004,.0024,1.6*s]]);
    channel('clavicle'+(s===1?'L':'R'),1,'solid',[[s*.035,.010,s*.142,.022,.010,.0053,s*1.1],
      [s*.074,-.005,s*.099,.009,.011,.0036,1.6+s]]);
    channel('mantle'+(s===1?'L':'R'),1,'solid',[[s*.009,.019,s*.051,-.044,.009,.0044,1.7*s]]);
  }
  channel('neck',1,'solid',[[-.044,.010,.085,.033,.004,.0046,1.1],[-.016,-.016,.063,.029,.008,.0029,1.9]]);
  channel('hair0',1,'solid',[[-.018,-.054,-.082,-.070,.015,.006,2.4],[-.061,-.068,-.054,-.045,.014,.0038,1.7]]);
  channel('hair1',1,'solid',[[.022,-.043,-.043,-.09,.015,.005,3.2]]);
  channel('head',2,'solid',[[.088,.321,.104,-.041,.010,.0045,.5],[-.083,.306,.090,.042,.016,.0042,2.0]]);
  channel('head',3,'solid',[[-.110,.329,-.089,.094,-.027,.0052,.5],[.09,.318,.096,.105,-.023,.0048,2.2]]);
  // The actual pearl's pre-authored glint face is rank-gated, not the eye itself.
  for(const joint of ['head','chest']){
    const b=groups.find(g=>g.joint===joint&&g.form===3&&g.material==='eye')?.boxes||[];
    channel(joint,3,'eye',b.map((c,i)=>[c[0]-c[3]*.45,c[1]-c[4]*.24,c[3]*.9,c[4]*.39,0,c[4]*.34,i*.85]));
  }
  let dead=false;
  function update(st={}){
    if(dead)return;const t=Number.isFinite(st.t)?st.t:0;time.value=t%600;
    const S=st.mode==='song'&&st.song?st.song:null,A=st.mode==='attack'&&st.attack?st.attack:null;
    const sg=S?sat(Number.isFinite(S.fade)?S.fade:S.active?1:.4):0;const ag=A?sat(A.p/.37)*(1-sat((A.p-.37)/.13)):0;
    song.value=sg;cast.value=ag;
    const a=st.songActing,local=a?.t??(Number.isFinite(S?.age)?S.age+1:0);
    const p1=sat(a?.p1??0),p2=sat(a?.p2??0),p3=sat(a?.p3??0),v=sat(a?.voice??0);
    const force=S?sat(sg*(.10+.075*sat(a?.inhale??0)+.29*p1+.34*p2+.40*p3+.54*v)):0;
    const phase=local*1.22+.42*p1-.56*p2+.72*p3+.22*v;
    syllable.value.set(force,phase,sat(.25+.49*v+.22*p2+.27*p3),p3);bend.value=sat(a?.round??0);
    if(force>0)rig.joints.neck?.getWorldPosition(neck.value);
    for(const f of facets)f.update(st,force,phase,v,p3);
    for(let i=0;i<beads.length;i++)beads[i].update(t,i===0?.12+.49*force+.12*ag:.10+.34*force+.08*ag,force+.16*ag);
  }
  function dispose(){if(dead)return;dead=true;for(const [mesh,old] of swaps)mesh.material=old;for(const m of patched.values())m.dispose();for(const b of beads)b.dispose();for(const f of facets)f.dispose();}
  update();return {update,dispose};
}
