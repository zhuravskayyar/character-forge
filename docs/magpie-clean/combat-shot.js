// Soroka basic attack: amethyst charges a barbed curse quill, then sends one
// narrow projectile. Deterministic at any timeline position (including seek).
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),unit=x=>clamp(x,0,1);
const TAU=Math.PI*2;
const pulse=(u,shape=1)=>Math.sin(Math.PI*unit(u))**shape;
const smooth=u=>{u=unit(u);return u*u*(3-2*u)};
const curves=[
 {rise:.075,side:.24,roll:-.60,barb:1.04,load:.233,twist:1.30,kick:1.10,hot:'#ffc8e6',ink:'#cc6eda'}, // wide fan
 {rise:.039,side:-.061,roll:.32,barb:.92,load:.168,twist:2.08,kick:.86,hot:'#ffe5f0',ink:'#c78fed'}, // compact wrist flick
 {rise:-.081,side:-.18,roll:-.26,barb:1.11,load:.270,twist:.93,kick:1.21,hot:'#ffc9ab',ink:'#d984ba'} // heavy diagonal
];
export function shotWindow(duration=1.2,release=.40){
 duration=Number.isFinite(duration)&&duration>0?duration:1.2;
 release=clamp(Number.isFinite(release)?release:.40*duration,.025,Math.max(.026,duration-.10));
 const flight=Math.min(.235,duration*.29,Math.max(.075,duration-release-.165));
 return {release,flight,impact:release+flight};
}
const noiseGLSL=`
 float fxHash(vec2 q){
   q=fract(q*vec2(123.34,456.21));
   q+=dot(q,q+45.32);
   return fract(q.x*q.y);
 }
 float fxNoise(vec2 q){
   vec2 i=floor(q),p=fract(q);
   vec2 u=p*p*(3.-2.*p);
   return mix(mix(fxHash(i),fxHash(i+vec2(1,0)),u.x),mix(fxHash(i+vec2(0,1)),fxHash(i+1.),u.x),u.y);
 }
 float fxCurl(vec2 q){
   float d=fxNoise(q);
   return d*.68+.32*fxNoise(q*2.08+vec2(d*4.,d*-2.3));
 }`;
const ribbonVertex=`
 attribute float edge;
 attribute float along;
 attribute vec3 tangent;
 varying float vEdge;
 varying float vAlong;
 uniform float thickness;
 uniform float clock;
 uniform float turbulence;
 void main(){
   vec4 center=modelViewMatrix*vec4(position,1.0);
   vec3 tangentCS=mat3(modelViewMatrix)*tangent;
   vec2 norm=vec2(-tangentCS.y,tangentCS.x);
   norm/=max(length(norm),.0001);
   float taper=.04+.96*pow(max(0.0,sin(3.14159265*along)),.46);
   float curl=sin(along*19.0-clock*8.9)*.35+sin(along*41.0+clock*5.0)*.24;
   float over=turbulence*curl*taper;
   center.xy+=norm*thickness*(edge*taper+over);
   vEdge=edge;vAlong=along;
   gl_Position=projectionMatrix*center;
 }`;
const ribbonFragment=`
 uniform vec3 ink;
 uniform vec3 coreColor;
 uniform float opacity;
 uniform float feather;
 uniform float clock;
 uniform float turbulence;
 uniform float cinder;
 uniform float mode;
 varying float vEdge;
 varying float vAlong;
 ${noiseGLSL}
 void main(){
   float x=vAlong;
   float n=fxCurl(vec2(x*19.-clock*10.,vEdge*3.+clock*2.0));
   float vein=vEdge+.21*turbulence*(n-.5);
   float e=abs(vein);
   float cutoff=1.-smoothstep(.66+.10*n,1.,abs(vEdge));
   float endfade=smoothstep(.00,.09,x)*(1.-smoothstep(.88,1.,x));
   float rachis=exp(-19.*e*e);
   float comb=1.-abs(2.*fract(x*14.5+abs(vEdge)*.69-clock*.72+n*.11)-1.);
   float barbTaper=smoothstep(.43,.88,comb);
   float barbs=mix(1.,.19+.45*rachis+.80*barbTaper*(1.-abs(vEdge)*.20),feather);
   if(mode>.5){
     float density=exp(-2.2*e*e)*smoothstep(.17,.69,n)*endfade*cutoff;
     gl_FragColor=vec4(ink*(.65+.65*mix(n,.6,.35)),density*opacity*.83);
   }else{
     float flare=exp(-4.4*e*e)*cutoff;
     float ridge=exp(-23.*e*e);
     float fracture=smoothstep(.78,.97,fxCurl(vec2(x*46.-clock*17.,vein*8.+clock*3.))) * (.32+.68*cinder);
     float shear=max(barbs,fracture);
     float a=flare*opacity*endfade*shear;
     vec3 color=mix(ink,coreColor,clamp(.65*ridge+fracture*.55,0.,1.))*(.72+.57*n+fracture*.54);
     gl_FragColor=vec4(color,a);
   }
   #include <colorspace_fragment>
 }`;
const starVertex=`
 varying vec2 vUV;
 void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const starFragment=`
 uniform vec3 ink,coreColor;
 uniform float opacity,clock,mode;
 varying vec2 vUV;
 ${noiseGLSL}
 void main(){
   vec2 p=2.*vUV-1.;
   float r=length(p);
   float a=atan(p.y,p.x);
   float cur=fxCurl(p*6.+vec2(3.*clock,-2.8*clock));
   float whorl=.5+.5*cos(a*(mode>.5?6.:4.)+1.6*cur+2.7*clock);
   float branch=pow(whorl,8.);
   float hot=exp(-54.*r*r);
   float flame=exp(-4.4*r*r)*smoothstep(.32,.68,cur);
   float shard=exp(-2.6*r*r)*branch;
   float body=(hot*1.45+flame*.55+shard*.42)*opacity*(1.-smoothstep(.58,.98,r));
   gl_FragColor=vec4(mix(ink,coreColor,hot*.92+branch*.13)*(.82+.55*hot),clamp(body,0.,1.));
   #include <colorspace_fragment>
 }`;
export function createCombatShot({THREE:T,scene}){
 const group=new T.Group();group.name='Soroka • Amethyst sharps';group.visible=false;scene.add(group);
 const geo=[],mats=[],ribbons=[];
 const V=()=>new T.Vector3(),track=V(),head=V(),source=V(),dest=V(),side=V(),axis=V(),tmp=V(),up=new T.Vector3(0,1,0);
 const normal=V(),across=V(),out=V();
 const aim=new T.Quaternion(),roll=new T.Quaternion(),zAxis=new T.Vector3(0,0,1);
 const geom=g=>(geo.push(g),g),mat=m=>(mats.push(m),m);
 function makeRibbon(color,n,order,{smoke=false,fracture=.6,wiggle=.8,core='#ffe0ee'}={}){
  const g=geom(new T.BufferGeometry()),v=new Float32Array(n*6),t=new Float32Array(n*6);
  const pts=Array.from({length:n},V),index=[],al=[],ed=[];
  for(let i=0;i<n;i++){
   al.push(i/(n-1),i/(n-1));ed.push(-1,1);
   if(i){const j=i*2;index.push(j-2,j-1,j,j,j-1,j+1);}
  }
  const pos=new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage);
  const tan=new T.BufferAttribute(t,3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('tangent',tan);g.setAttribute('along',new T.Float32BufferAttribute(al,1));
  g.setAttribute('edge',new T.Float32BufferAttribute(ed,1));g.setIndex(index);
  const uniforms={ink:{value:new T.Color(color)},opacity:{value:0},feather:{value:0},clock:{value:0},thickness:{value:.04},
    coreColor:{value:new T.Color(core)},mode:{value:smoke?1:0},turbulence:{value:wiggle},cinder:{value:fracture}};
  const m=mat(new T.ShaderMaterial({vertexShader:ribbonVertex,fragmentShader:ribbonFragment,uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending}));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=order;group.add(o);
  function paint(alpha,width,clock,bend,barbs=0){
   if(alpha<.012||width<.001)return;
   o.visible=true;uniforms.feather.value=barbs;uniforms.clock.value=clock;uniforms.opacity.value=alpha;uniforms.thickness.value=width;
   for(let i=0;i<n;i++)bend(i/(n-1),pts[i]);
   for(let i=0;i<n;i++){
    const a=pts[Math.max(i-1,0)],b=pts[Math.min(i+1,n-1)],p=pts[i];
    for(let k=0;k<2;k++){const off=i*6+k*3;p.toArray(v,off);t[off]=b.x-a.x;t[off+1]=b.y-a.y;t[off+2]=b.z-a.z;}
   }
   pos.needsUpdate=tan.needsUpdate=true;
  }
  paint.mesh=o;paint.u=uniforms;ribbons.push(paint);return paint;
 }
 function hotCore(mode){
  // GPU reads the noise-warped custom shader; software reads a small matching
  // alpha ramp of scored radial lobes. Never draw both in the GPU path.
  const quad=geom(new T.PlaneGeometry(2,2));
  const uni={coreColor:{value:new T.Color()},ink:{value:new T.Color()},opacity:{value:0},clock:{value:0},mode:{value:mode}};
  const mx=mat(new T.ShaderMaterial({vertexShader:starVertex,fragmentShader:starFragment,uniforms:uni,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  const fx=new T.Mesh(quad,mx);fx.userData.softSkip=true;fx.frustumCulled=false;fx.renderOrder=10;group.add(fx);
  const N=20,g=geom(new T.BufferGeometry()),position=new Float32Array((1+3*N)*3),rgb=new Float32Array((1+3*N)*4),ii=[];
  for(let i=0;i<N;i++){
   const j=(i+1)%N;ii.push(0,1+i,1+j);
   for(let q=0;q<2;q++){const a=1+i+q*N,b=1+j+q*N;ii.push(a,a+N,b,b,a+N,b+N);}
  }
  g.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('color',new T.BufferAttribute(rgb,4).setUsage(T.DynamicDrawUsage));g.setIndex(ii);
  const fallbackMat=mat(new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
  fallbackMat.visible=false;
  const fallback=new T.Mesh(g,fallbackMat);fallback.frustumCulled=false;fallback.renderOrder=10;group.add(fallback);
  const tone=new T.Color(),paint=(where,radius,alpha,t,camera,style,flatten=1)=>{
   fx.visible=fallback.visible=alpha>.012;
   if(!fx.visible)return;
   uni.opacity.value=alpha;uni.clock.value=t;uni.coreColor.value.set(style.hot);uni.ink.value.set(style.ink);
   for(const o of [fx,fallback]){
    o.position.copy(where);
    if(camera)o.quaternion.copy(camera.quaternion);
    o.scale.set(radius,flatten*radius,1);
   }
   uni.coreColor.value.toArray(rgb,0);rgb[3]=unit(alpha*.98);
   for(let i=0;i<N;i++){
    const a=TAU*i/N,spike=Math.max(0,Math.cos(a*(mode?6:4)+t*8))**5;
    const c=Math.cos(a),s=Math.sin(a),tip=(.56+.40*spike);
    for(let k=0;k<3;k++){
     const n=1+i+k*N,r=(k===0?.12:k===1?.36:tip),p=n*3,h=n*4;
     position[p]=c*r;position[p+1]=s*r;position[p+2]=0;
     tone.copy(uni.ink.value).lerp(uni.coreColor.value,k===0?.69:k===1?.32:0).toArray(rgb,h);
     rgb[h+3]=alpha*(k===0?.66:k===1?.20+.18*spike:0);
    }
   }
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;
  };
  paint.hide=()=>{fx.visible=fallback.visible=false;};paint.hide();
  return paint;
 }
 function featherMesh(){
  // Stepped asymmetric vane: sharp tip + broken barb profile, center vein,
  // overlapping darker back faces. Not a sphere or billboard.
  const g=geom(new T.BufferGeometry()),p=[],c=[],idx=[],q=new T.Color();
  function vert(x,y,z,t){p.push(x,y,z);q.set(t);c.push(q.r,q.g,q.b);return p.length/3-1;}
  function face(a,b,c){idx.push(a,b,c);}
  const rows=[
   [-.287,.014,.006,'#57305e','#734681'],[-.238,.057,.020,'#87507f','#674375'],
   [-.196,.085,.025,'#a265aa','#92529b'],[-.165,.049,.021,'#a76198','#80407d'],
   [-.134,.085,.025,'#af63ad','#9f5dac'],[-.092,.071,.025,'#bf77bd','#9e69b4'],
   [-.057,.058,.021,'#cc88ca','#a964b4'],[-.014,.038,.015,'#d992ce','#8c509d'],[.067,.0005,.001,'#ffbfe1','#e1a3e4']
  ];
  for(const [z,y,x,a,b] of rows){
   vert(0,-y*.81,z,b);vert(-x,y*.062,z,'#582d68');vert(x,0,z,a);vert(0,y,z,b);
  }
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;face(a,b,a+4);face(a+4,b,b+4);}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);
  const m=mat(new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}));
  const tick={value:0},heat={value:0};m.userData.shotTick=tick;m.userData.heat=heat;
  m.onBeforeCompile=program=>{
   program.uniforms.shotTick=tick;program.uniforms.shotHeat=heat;
   program.vertexShader='varying vec3 vQuill;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQuill=position;');
   program.fragmentShader='varying vec3 vQuill;uniform float shotTick,shotHeat;\n'+noiseGLSL+program.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float frost=fxCurl(vec2(45.*vQuill.z-9.*shotTick,38.*vQuill.y));
    float flow=smoothstep(.79,.96,frost)*smoothstep(-.19,.04,vQuill.z);
    float spine=exp(-77.*abs(vQuill.y))*(.38+.62*frost);
    diffuseColor.rgb+=vec3(.98,.51,.73)*(flow*.92+spine*.22)*shotHeat;
   `);
  };
  m.customProgramCacheKey=()=> 'magpie-quill-frost-v2';
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=6;group.add(mesh);return mesh;
 }
 const quill=featherMesh();
 const charging=[makeRibbon('#b772bb',22,7),makeRibbon('#e794c3',19,7,{core:'#fff0cd'}),makeRibbon('#9653b7',18,6)];
 const tails=[makeRibbon('#aa53c2',31,5,{core:'#fff0df',wiggle:.50}),makeRibbon('#ed91cc',26,5,{core:'#eab5ff',wiggle:.73}),makeRibbon('#6b4cb0',24,4,{core:'#d6c3ff',wiggle:1.04})];
 const edge=makeRibbon('#ffe4da',13,9,{wiggle:.35,fracture:.92,core:'#fff5ed'});
 const contact=[makeRibbon('#f28ed4',18,10,{core:'#ffe5d9'}),makeRibbon('#d9a3ed',17,10,{core:'#fff1d2'}),makeRibbon('#aa60be',17,9),makeRibbon('#f0b887',17,10,{core:'#ffe8ad'})];
 const splinters=Array.from({length:8},(_,k)=>makeRibbon(k%3===0?'#eeb3a8':k%3===1?'#c793dc':'#8c5abe',9,8,{core:k%3===0?'#ffecca':'#ffb9e2',fracture:1,wiggle:.44}));
 const fumes=Array.from({length:2},(_,k)=>makeRibbon(k?'#71405d':'#56374f',19,3,{smoke:true,wiggle:1.12}));
 const flare=hotCore(0),glint=hotCore(1);
 let lastT=-Infinity,lastVariant=-1,hasSource=false;
 function update({clip='idle',elapsed,phase=0,duration=1.2,release,rank=1,variant=0,staffTip,launchTip,target,contactPoint,time,camera,hit=true}={}){
  for(const a of ribbons)a.mesh.visible=false;
  quill.visible=false;flare.hide();glint.hide();group.visible=clip==='attack'&&!!staffTip;
  if(!group.visible){hasSource=false;lastT=-Infinity;lastVariant=-1;return;}
  const t=Number.isFinite(elapsed)?elapsed:phase*duration,now=Number.isFinite(time)?time:t;
  const cur=Number.isFinite(variant)?((Math.round(variant)%curves.length)+curves.length)%curves.length:0,style=curves[cur];
  const timing=shotWindow(duration,release),fire=timing.release,flight=timing.flight,impact=timing.impact;
  const scale=1+clamp(rank-1,0,2)*.07;
  if(t<lastT-1e-4||cur!==lastVariant||t<fire)hasSource=false;
  if(launchTip)source.copy(launchTip);
  else if(!hasSource){source.copy(staffTip);hasSource=t>=fire;}
  lastT=t;lastVariant=cur;
  if(contactPoint)dest.copy(contactPoint);else if(target)dest.copy(target);else dest.set(.16,.91,2.52);
  axis.subVectors(dest,source);
  if(axis.lengthSq()<.001)axis.set(0,0,1);
  axis.normalize();
  // The target marker is the chest centre; hit its surface on the incoming
  // side so the first impact frame reads rather than being buried in wood.
  if(!contactPoint)dest.addScaledVector(axis,-.126);
  side.crossVectors(up,axis);
  if(side.lengthSq()<.001)side.set(1,0,0);else side.normalize();
  const travel=t-fire,land=t-impact;
  // The head catches reflected light first, gathers three narrow pinions,
  // then expels the quill from the jewel. The short flick stays tight; the
  // heavy feint lets the gathered filaments reach back before closing.
  const preload=smooth((travel+style.load)/(style.load*.82)),spent=1-smooth(travel/.104);
  const gather=preload*spent;
  if(gather>.012){
   const shock=1-smooth(Math.abs(travel-.006)/.071);
   const jewelSize=scale*(.065+.075*gather+.095*shock);
   flare(staffTip,jewelSize,.93*gather,now,camera,style,.80+.32*shock);
   const arms=cur===1?2:3;
   for(let k=0;k<arms;k++){
    const amp=gather*(1-k*.13),ro=(cur===1?.88:cur===2?1.19:1.05)*scale;
    charging[k].u.ink.value.set(k===0?style.ink:k===1?'#e794c3':'#9653b7');
    charging[k](amp,(.025+k*.011)*scale,now,(u,v)=>{
     const g=1-preload,twist=(k?1.16:1.4)*style.twist;
     const a=(u*twist+k/arms+(cur===1?2.16:1.55)*t)*TAU;
     const r=(.073+.102*g+.17*u*u*(1-.49*shock))*ro;
     v.copy(staffTip).addScaledVector(side,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r*.83)
      .addScaledVector(axis,(u-.21)*(.09+g*.18)-.19*u*u);
    },.89);
   }
  }
  function path(u,v){
   u=unit(u);const bend=pulse(u,.9);
   v.lerpVectors(source,dest,u).addScaledVector(side,style.side*bend);
   v.y+=style.rise*bend;
   return v;
  }
  const q=unit(travel/flight),trailLife=1-smooth(Math.max(0,land)/.16);
  if(travel>=0 && land<.16){
   path(q,head);
   const length=.411-(.135*smooth(Math.max(0,land)/.16));
   if(q>.020)for(let k=0;k<3;k++){
    const fade=(k===0?.89:k===1?.70:.47)*trailLife*smooth(q/.17);
    tails[k](fade,scale*[.075,.061,.043][k]*(cur===1?.78:cur===2?1.18:1),now,(u,v)=>{
     const p=clamp(q-(1-u)*length*(1+k*.115),0,1);
     path(p,v);
     if(k){
      const offset=(k===1?-1:1)*(1-u)*pulse(p,.54)*style.kick;
      const twist=u*6.3+p*7.9+now*4.06+k*.48;
      const air=(.028+.144*(1-u)**.75)*offset;
      v.addScaledVector(side,(.38+Math.sin(twist))*air);
      v.y+=Math.cos(twist*.91)*air*.77;
     }
    },k?.83:.49);
   }
   if(q>.24&&land<0&&cur!==1){
    const haze=smooth((q-.24)/.28)*trailLife;
    fumes[0](haze*.38,.10*scale,now,(u,v)=>{
     path(q-(1-u)*.74,v);
     const air=(1-u)*Math.sin(u*9.5+q*7)*.14;v.y+=air;
     v.addScaledVector(side,(1-u)*.086);
    });
   }
   if(land<0){
    // Position of the TIP, not the mesh centre, follows the trajectory. The
    // tail and projectile continue from the same world-space launch socket.
    path(q+.014,tmp).sub(path(q-.014,track));if(tmp.lengthSq()<.00001)tmp.copy(axis);
    tmp.normalize();aim.setFromUnitVectors(zAxis,tmp);
    roll.setFromAxisAngle(zAxis,style.roll+q*(cur%2?-.96:.79));
    quill.quaternion.copy(aim).multiply(roll);
    const s=scale*(.94+.08*smooth(q/.15));
    quill.scale.set(s,style.barb*s,s);quill.position.copy(head).addScaledVector(tmp,-.067*s);
    glint(head,s*(.064+.025*Math.max(0,1-q*2.7)),.66,now,camera,style,.80);
    quill.material.opacity=clamp(travel*120+.59,0,1);quill.material.userData.shotTick.value=now;quill.material.userData.heat.value=.81+.18*Math.sin(q*15.0);quill.visible=true;
    edge(.63,.013,now,(u,v)=>{v.copy(head).addScaledVector(tmp,-u*.285).addScaledVector(up,.004*pulse(u));},.45);
   }
  }
  // The quill stops, light tears outward over the face, fragments ricochet
  // back from the shield, then a different (non-emissive) violet smoke
  // keeps rising as the flash and sparks extinguish.
  if(hit && land>=0 && land<.47){
   const snap=(1-smooth(land/.164)),bloom=(1-smooth(land/.416)),lag=smooth(land/.049);
   const br=scale*style.kick;
   normal.copy(axis).negate();across.crossVectors(up,normal);
   if(across.lengthSq()<.0001)across.copy(side);else across.normalize();
   out.crossVectors(normal,across).normalize();
   if(snap>.018){
    tmp.copy(dest).addScaledVector(normal,.022+land*.19);
    glint(tmp,br*(.134+.63*land),snap*.99,now,camera,style,cur===2?1.21:.91);
    const count=cur===1?3:4;
    for(let k=0;k<count;k++){
     const ang=k*.98-.19+style.roll,xx=Math.cos(ang),yy=Math.sin(ang);
     contact[k](snap*(k?.79:.98),br*(.059-k*.008),now,(u,v)=>{
      const wing=(u-.51)*br*(.61+2.24*land);
      const turn=pulse(u,.72),curl=turn*(.13+.60*land)*(k%2?1:-1);
      v.copy(dest).addScaledVector(normal,.047+(.091+land*.45)*turn)
       .addScaledVector(across,wing*xx+curl*yy).addScaledVector(out,wing*yy-curl*xx);
     },.81);
    }
   }
   if(bloom>.024)for(let k=0;k<(cur===1?5:8);k++){
    const a=(k+.5)*TAU/8+.22*cur,depth=.24+(k%4)*.095;
    const speed=(.87+.34*Math.sin(2.8*k))*style.kick;
    splinters[k](bloom*(k%2?.63:.78),scale*(.025-(k%3)*.005),now,(u,v)=>{
     // Older points lag behind the current spark. Air resistance decelerates
     // the fragments as gravity pulls their tails down in one ballistic arc.
     const age=Math.max(0,land-(1-u)*(.047+.01*(k%3))),d=(1-Math.exp(-4.2*age))*speed;
     v.copy(dest).addScaledVector(normal,d*depth+.037)
      .addScaledVector(across,Math.cos(a)*d*.55*scale)
      .addScaledVector(out,Math.sin(a)*d*.44*scale-.91*age*age);
    },.72);
   }
   const haze=lag*(1-smooth((land-.045)/.422));
   if(haze>.015)for(let k=0;k<(cur===1?1:2);k++){
    fumes[k](haze*(k?.43:.64),br*(.115+.153*land),now,(u,v)=>{
     const wake=.06+land*(.47+.30*k),curl=pulse(u,.66)*Math.sin(7.7*u+19*land+k*2.6);
     v.copy(dest).addScaledVector(normal,.054+u*wake)
      .addScaledVector(across,(k?-.15:.11)*lag*u+curl*(.06+.16*land))
      .addScaledVector(out,u*(.090+land*.88)+.048*curl);
    });
   }
  }

 }
 return {group,update,destroy(){scene.remove(group);for(const g of geo)g.dispose();for(const m of mats)m.dispose();}};
}
