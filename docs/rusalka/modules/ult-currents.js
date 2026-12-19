// The Song folds the skin of the bog into small moving, split wakes. All points live
// on a curved stream chart; it turns around the target's feet rather than stopping
// at its centre. Render geometry carries the colour/light design even without GLSL.
const pi=Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), S=x=>(x=clamp(x),x*x*(3-2*x));
const C=(a,b,x)=>a+(b-a)*x;
const defs=[[.13,1.93],[.91,1.65],[-.87,1.58],[.93,2.13]];
// onset, travel-to-contact, after-current, number of lanes, energy, phase shift
const waves=[
 [.49,.59,.86,4,1.04,.0],[1.50,.86,.93,2,.56,.63],
 [2.91,.73,1.15,3,.78,1.07],[3.77,.87,.97,2,.59,1.73],
 [5.02,.92,1.24,4,1.12,2.42],[6.26,1.05,1.09,3,.67,3.06],
 [7.28,1.04,.74,2,.33,3.65]
];
const sequence=[[0,2,1,3],[1,2],[2,0,1],[3,0],[1,0,2,3],[3,2,0],[0,2]];
export function createUltCurrents(T,root){
 const group=new T.Group(); group.name='Спів · перевали живої води';group.visible=false;root.add(group);
 const max=14,N=20,W=N+1,rows=4,clock={value:0},owned=[];
 const ink=new T.Color('#275159'),jade=new T.Color('#55a09e'),opal=new T.Color('#9fd1bf'),pearl=new T.Color('#d4dbb8'),iris=new T.Color('#ad9fc5'),col=new T.Color();
 function sheet(name,layer,opacity,shim){
   const cap=max*W*rows,geom=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(cap*3),3),rgb=new T.Float32BufferAttribute(new Float32Array(cap*4),4),uv=new T.Float32BufferAttribute(new Float32Array(cap*2),2);
   for(const a of [pos,rgb,uv])a.setUsage(T.DynamicDrawUsage);
   geom.setAttribute('position',pos);geom.setAttribute('color',rgb);geom.setAttribute('uv',uv);
   const inds=[];for(let i=0;i<max;i++)for(let j=0;j<N;j++)for(let q=0;q<rows-1;q++){const k=(i*W+j)*rows+q;inds.push(k,k+1,k+rows,k+rows,k+1,k+rows+1);}
   geom.setIndex(inds);geom.setDrawRange(0,0);
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity,depthWrite:false,toneMapped:false});
   mat.forceSinglePass=true;mat.customProgramCacheKey=()=> 'rusalka-capillary-r2:'+shim;
   mat.onBeforeCompile=pr=>{
    pr.uniforms.uFlowTime=clock;
    pr.vertexShader='varying vec2 vStreamChart;varying vec2 vPond;\n'+pr.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStreamChart=uv;vPond=position.xz;');
    pr.fragmentShader='varying vec2 vStreamChart;varying vec2 vPond;uniform float uFlowTime;\n'+pr.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uvf=vStreamChart;
      float current=sin(vPond.x*13.+vPond.y*9.-uFlowTime*2.7 + 1.1*sin(uvf.x*13. + vPond.y*6.));
      float silk=sin(uvf.y*11.7 + current*1.35 + sin(vPond.y*13.+uFlowTime));
      float caustic=smoothstep(.22,.96,silk)*(.6+.4*current)*sin(3.14159*clamp(uvf.x,.0,1.));
      float fork=uvf.y*18.-uFlowTime*1.95+sin(vPond.x*17.+uFlowTime*1.6)*1.8;
      float mother=sin(uvf.x*24.+fork);
      float child=sin((uvf.x+.02*current)*30.-fork*.63);
      float pearling=pow(1.-abs(mother),7.)*pow(1.-abs(child),4.);
      float undertow=pow(.5+.5*current,2.);
      diffuseColor.rgb*=mix(vec3(.64,.74,.92),vec3(.93,1.03,.96),undertow);
      diffuseColor.rgb+=(vec3(.09,.17,.14)*caustic+vec3(.22,.32,.28)*pearling)*${shim};
      diffuseColor.a*=smoothstep(.0,.19,uvf.y)*(1.-smoothstep(.74,1.,uvf.y));`);
   };
   const mesh=new T.Mesh(geom,mat);mesh.name=name;mesh.renderOrder=layer;mesh.frustumCulled=false;group.add(mesh);owned.push(geom,mat);
   return {geom,pos,rgb,uv,mesh,line:0};
 }
 const fold=sheet('Плече течії · чорнило в глибині, перламутрова крайка',15,.90,'1.0');
 const foam=sheet('Розщеплені відблиски · жилки піни',16,.83,'1.35');
 // Plan coordinate is progress to the target, then angle along its flank.
 // The tangent and local flow normal follow the actual meander, not a held axis.
 const V=new Float64Array(4),lifts=[0,.40,1.0,.22],ws=[-1,-.38,.31,1];
 function stream(p,side,bend,L,dx,dz,nx,nz,sx,sz,phase){
   let x,z,tx,tz;
   if(p<=1){
    const ang=pi*p,sin=Math.sin(ang),k=ang*2+phase;
    const turn=bend*sin*(.84+.28*Math.sin(k))+side*.105*S((p-.59)/.41);
    const u=clamp((p-.59)/.41),dt=bend*pi*(Math.cos(ang)*(.84+.28*Math.sin(k))+.56*sin*Math.cos(k)) + (p>.59&&p<1?side*.105*6*u*(1-u)/.41:0);
    x=sx+dx*L*p+nx*turn;z=sz+dz*L*p+nz*turn;tx=dx*L+nx*dt;tz=dz*L+nz*dt;
   }else{
    const v=p-1,a=v*3.0,r=.105+.060*v,ac=Math.cos(a),as=Math.sin(a);
    // Slip free of the spectator and turn behind it, without completing a loop.
    x=sx+dx*(L+.04*v+r*as)+nx*side*r*ac;z=sz+dz*(L+.04*v+r*as)+nz*side*r*ac;
    tx=dx*(.04+.06*as+3*r*ac)+nx*side*(.06*ac-3*r*as);tz=dz*(.04+.06*as+3*r*ac)+nz*side*(.06*ac-3*r*as);
   }
   const norm=1/(Math.hypot(tx,tz)||1);V[0]=x;V[1]=z;V[2]=tz*norm;V[3]=-tx*norm;
 }
 // Raised leading edge has its own rolling shoulder rather than the old flat
 // strip/rim pair. Two tapered daughter crests catch individual highlights.
 function form(batch,kind,head,tail,life,side,energy,bend,L,dx,dz,nx,nz,sx,sz,phase,t,lane){
   const slot=batch.line++;const offset=slot*W*rows;
   const shift=kind===1?.08:kind===2?.18:0;
   for(let j=0;j<=N;j++){
    const u=j/N,xu=Math.max(.0,Math.sin(pi*u)),e=xu**.64;
    const a=kind===0?u:kind===1?.39+.56*u:.10+.51*u;
    const p=head-tail*(1-a)-shift*.12;
    stream(p,side,bend,L,dx,dz,nx,nz,sx,sz,phase);
    let [x,z,nxx,nzz]=V;
    const push=1-S((p-.80)/.42),advection=phase+.8*lane+1.6*t;
    const curl=Math.sin(a*pi*1.66-.72+.18*Math.sin(advection))*Math.sin(pi*a);
    const rib=side*((.085+.114*push)*curl+.043*Math.sin(2.6*pi*a+phase)*Math.sin(pi*a));
    const fork=kind===1?side*(.024+.095*Math.sin(pi*u))*(1-u):kind===2?-side*(.011+.078*Math.sin(pi*u))*(1-.83*u):0;
    x+=(rib+fork)*nxx;z+=(rib+fork)*nzz;
    const breakup=.78+.22*Math.sin(5.8*a+phase+Math.sin(11*a+.8*t)),crest=(.019+.061*push)*energy;
    const width=(kind===0?.091+.052*push:kind===1?.021:.016)*e*life*breakup;
    const height=kind===0?(.009+crest)*e*life:(.012+.52*crest)*e*life;
    const reflect=S((Math.sin(7.7*a+phase+.62*Math.sin(4.2*a-1.6*t))*.5+.5-.19)/.75);
    for(let k=0;k<rows;k++){
      const i=offset+j*rows+k,edge=ws[k]*width,ht=lifts[k];
      batch.pos.setXYZ(i,x+nxx*edge,.012+height*ht,z+nzz*edge);batch.uv.setXY(i,u,k/3);
      if(kind===0){
        if(k===0)col.copy(ink);
        else if(k===1)col.copy(ink).lerp(jade,.45+.37*reflect);
        else if(k===2)col.copy(jade).lerp(opal,.37+.54*reflect).lerp(iris,.15+.15*Math.sin(phase+a*6)**2);
        else col.copy(ink).lerp(jade,.16+.18*reflect);
      }else{
        col.copy(k===0||k===3?jade:opal).lerp(pearl,(k===0||k===3?.16:.53)*reflect).lerp(iris,.17+.16*(1-reflect));
      }
      col.multiplyScalar(.57+.43*life);batch.rgb.setXYZW(i,col.r,col.g,col.b,(k===0||k===3?.05:k===1?.71:1)*(.26+.74*life));
    }
   }
 }
 function update(st){
   const song=st?.song,k=Number.isFinite(song?.age)?song.age+1:st?.t%9.4;
   if(!song||st.mode&&st.mode!=='song'||!(k>.49&&k<9.12)){group.visible=false;return;}
   clock.value=k;fold.line=foam.line=0;
   const mouth=st.mouth||st.origin,dir=st.mouthForward, off=dir?Math.hypot(dir.x,dir.z)||1:1;
   const gx=clamp((mouth?.x||0)+(dir?.x||0)*.24/off,-.18,.18),gz=clamp((mouth?.z??.51)+(dir?.z??1)*.24/off,.43,.98);
   for(let n=0;n<waves.length;n++){
    const [start,travel,decay,num,e,phase]=waves[n];
    const keys=sequence[n];
    for(let b=0;b<num;b++){
     const lane=keys[b],side=(n+lane)%2===0?1:-1,dk=k-start-b*(n===0?.021:.092);
     if(dk<=0||dk>=travel+decay)continue;
     const after=Math.max(0,dk-travel)/decay, before=clamp(dk/travel);
     const strength=S(dk/.18)*(1-S(after*.98))*(.64+.35*e);
     if(strength<.055)continue;
     const head=dk<=travel?.06+.94*(.78*before+.22*S(before)):1+(.76+.08*lane)*S(after);
     const trail=(.22+.43*before)*(1-.49*S(after)),tar=st.targets?.[lane],tx=tar?.x??defs[lane][0],tz=tar?.z??defs[lane][1];
     const sx=gx+.04*side,sz=gz+.025*(lane%2),L=Math.hypot(tx-sx,tz-sz)||1,dx=(tx-sx)/L,dz=(tz-sz)/L,bend=side*(.13+.037*lane);
     form(fold,0,head,trail,strength,side,e,bend,L,dx,dz,dz,-dx,sx,sz,phase,k,lane);
     form(foam,1,head,trail,strength,side,e,bend,L,dx,dz,dz,-dx,sx,sz,phase,k,lane);
     if((b+n)%2===0)form(foam,2,head,trail,strength*.83,side,e,bend,L,dx,dz,dz,-dx,sx,sz,phase,k,lane);
    }
   }
   for(const b of [fold,foam]){
     const count=b.line*W*rows;
     b.mesh.visible=count>0;b.geom.setDrawRange(0,b.line*N*(rows-1)*6);
     for(const a of [b.pos,b.rgb,b.uv]){
       a.count=count;
       a.clearUpdateRanges?.();a.addUpdateRange?.(0,count*a.itemSize);a.needsUpdate=true;
     }
   }
   group.visible=fold.line>0;
 }
 return {group,update,dispose(){group.removeFromParent();for(const r of owned)r.dispose();}};
}
