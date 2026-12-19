// Shadow Wave / private stage. The rig, HP and balance remain independent.
// Silver-white electrical leaders, forked daughter strikes and violet afterimages.
const pi=Math.PI,tau=2*pi,sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
const rise=(x,a,b)=>ease((x-a)/(b-a)),g=(x,a,b,c,d)=>rise(x,a,b)*(1-rise(x,c,d));
const hash=n=>{let q=Math.sin(n*128.843+17.193)*43758.5463;return q-Math.floor(q)};
const EPS=.00001,Z0=.000001;

export function createMagpieWaveVFX({THREE:T,scene}){
 const group=new T.Group();group.name='Soroka / Shadow Wave • opal wing';group.visible=false;scene.add(group);
 const palette=Object.fromEntries(Object.entries({
   plum:0x5e216b,velvet:0x8a388d,orchid:0xb859b4,bloom:0xdc92bc,
   pearl:0xffe6ea,white:0xfff6f1,rose:0xf96d99,heat:0xffb7bf,
   hot:0xff456e,bruise:0x801c52,dark:0x420f5b,lilac:0xb68bfa,arcIce:0xe9e9ff,forkWhite:0xf8f8ff
 }).map(([n,h])=>[n,new T.Color(h)]));
 const V=()=>new T.Vector3(),vec=(x,y,z)=>new T.Vector3(x,y,z),up=vec(0,1,0),origin0=V(),defaultForward=vec(0,0,1);
 const side=V(),north=V(),axis=V(),center=V(),q0=V(),q1=V(),q2=V(),q3=V(),q4=V(),pathSide=V(),pathTangent=V();
 const U=V(),F=V(),B=V(),S=V(),worldMat=new T.Matrix4(),pathRot=new T.Quaternion(),roll=new T.Quaternion();
 const screenX=V(),screenY=V(),cameraOut=V();
 const clock={value:0},sourceMotion={value:0};
 const anchor0=vec(0,1.3,0);
 const maxTriangles=1150, vertexBudget=3*maxTriangles;
 function batch(name,kind,order){
  const pos=new Float32Array(vertexBudget*3),rgba=new Float32Array(vertexBudget*4),surf=new Float32Array(vertexBudget*2);
  const a=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),b=new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage),c=new T.BufferAttribute(surf,2).setUsage(T.DynamicDrawUsage);
  const geom=new T.BufferGeometry();geom.setAttribute('position',a);geom.setAttribute('color',b);geom.setAttribute('spectrum',c);geom.setDrawRange(0,0);
  const electric=kind===2;
  const material=new T.ShaderMaterial({
   vertexColors:true,transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,
   blending:kind===0?T.NormalBlending:T.AdditiveBlending,uniforms:{t:clock},
   defines:electric?{ELECTRIC_FORKS:1}:{},
   vertexShader:`
    attribute vec2 spectrum;
    varying vec4 pigment; varying vec2 uvMagic; varying vec3 localFlow;
    void main(){pigment=color;uvMagic=spectrum;localFlow=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    uniform float t; varying vec4 pigment; varying vec2 uvMagic; varying vec3 localFlow;
    float wave(float s){return .5+.5*sin(s);}
    void main(){
       #if defined(ELECTRIC_FORKS)
        float r=abs(uvMagic.x);
        float phase=fract(uvMagic.y*2.7-t*14.);
        float pulse=smoothstep(.22,.58,phase)*(1.-smoothstep(.65,.94,phase));
        float hot=exp(-r*r*12.);
        float shimmer=.77 + .17*pulse + .06*wave(-t*92.+uvMagic.y*19.);
        vec3 plasma=mix(pigment.rgb,pigment.rgb*1.17,hot);
        gl_FragColor=vec4(plasma,pigment.a*shimmer*(1.-smoothstep(.76,1.,r)));
       #else
       float vein=exp(-uvMagic.x*uvMagic.x*35.0);
       float barbed=pow(wave(37.0*uvMagic.y-abs(uvMagic.x)*6.0),2.6);
       float marbling=wave(26.0*localFlow.x+13.0*localFlow.z-4.0*t+2.6*sin(localFlow.y*17.));
       float dust=wave(t*10.+localFlow.y*30.+sin(localFlow.x*73.));
       float translucence=clamp(.65+.16*marbling+.15*vein+.08*dust,.0,1.);
       vec3 shade=mix(pigment.rgb*.74,pigment.rgb*1.12,marbling);
       vec3 ink=mix(shade,vec3(1.,.75,.80),.18*vein+.09*barbed);
       gl_FragColor=vec4(ink,pigment.a*translucence);
       #endif
       #include <colorspace_fragment>
    }
   `
  });
  const mesh=new T.Mesh(geom,material);mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;group.add(mesh);mesh.userData.softAdditive=kind!==0;
  let i=0;
  function vertex(v,col,alpha,across=0,along=0){const j=i*3,k=i*4,u=i*2;pos[j]=v.x;pos[j+1]=v.y;pos[j+2]=v.z;rgba[k]=col.r;rgba[k+1]=col.g;rgba[k+2]=col.b;rgba[k+3]=sat(alpha);surf[u]=across;surf[u+1]=along;i++;}
  function face(p0,p1,p2,c0,c1,c2,a0,a1,a2,u0=0,u1=0,u2=0,v0=0,v1=.5,v2=1){
   if(i+3>vertexBudget)return;vertex(p0,c0,a0,u0,v0);vertex(p1,c1,a1,u1,v1);vertex(p2,c2,a2,u2,v2);
  }
  return {face,start(){i=0},flush(){geom.setDrawRange(0,i);mesh.visible=i>0;if(i){for(const [attr,stride] of [[a,3],[b,4],[c,2]]){attr.clearUpdateRanges();attr.addUpdateRange(0,i*stride);attr.needsUpdate=true;}}},destroy(){geom.dispose();material.dispose()},get triangles(){return i/3}};
 }
 const shadeBatch=batch('Plum petal veils',0,8),lightBatch=batch('Silver-mauve feather scales',1,12),strikeBatch=batch('Rose fracture glints',1,15);
 const lightning=batch('Shadow Wave / branching lightning',2,14),corona=batch('Shadow Wave / violet halo',2,11);
 const coreGeo=(()=>{
  // An uneven, long, pointed opal. Scored ridge flares instead of a sphere or cube.
  let p=[],cols=[],crystal=[];
  const profile=[[-1.0,0],[-.64,.25],[-.22,.93],[.20,1],[.61,.62],[1,0]],rad=8;
  function point(i,j){let [y,r]=profile[i],a=tau*j/rad+.075*i;
    return [r*Math.cos(a)*(j%2?.83:1)+.09*Math.sin(y*4),r*Math.sin(a)*.69+.12*y,y];}
  function face(a,b,c,k,row){
   const col=palette.orchid.clone().lerp(palette.pearl,(k%3)*.24+row*.052);
   const v=[a,b,c];
   for(let j=0;j<3;j++){p.push(...v[j]);cols.push(col.r,col.g,col.b,.93);crystal.push(j===0?1:0,j===1?1:0);}
  }
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<rad;j++){
    const a=point(i,j),b=point(i,(j+1)%rad),c=point(i+1,j),d=point(i+1,(j+1)%rad);
    if(i>0)face(a,b,d,j,i);if(i+1<profile.length-1)face(a,d,c,j+1,i);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,4));geo.setAttribute('bary',new T.Float32BufferAttribute(crystal,2));geo.computeVertexNormals();return geo;
 })();
 function prism(name){
  const mat=new T.ShaderMaterial({
   vertexColors:true,transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,
   uniforms:{clock,opacity:{value:0},motion:sourceMotion},
   vertexShader:`
    attribute vec2 bary; varying vec4 vPigment; varying vec2 vBary; varying vec3 vLocal; varying vec3 eyeN;
    void main(){vLocal=position;vBary=bary;vPigment=color;eyeN=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    uniform float clock;uniform float opacity;uniform float motion;
    varying vec4 vPigment; varying vec2 vBary; varying vec3 vLocal; varying vec3 eyeN;
    void main(){
      vec3 n=normalize(eyeN);
      float e=min(vBary.x,min(vBary.y,1.-vBary.x-vBary.y));
      float ridge=1.-smoothstep(.0,.065,e);
      float face=pow(abs(dot(n,normalize(vec3(.48,.65,.56)))),2.8);
      float travel=.5+.5*sin(12.*vLocal.z+7.*vLocal.x-13.*clock);
      float knot=pow(max(0.,1.-abs(vLocal.z-.14)),2.);
      float spark=pow(max(0.,face*travel),5.);
      vec3 tint=mix(vec3(.215,.018,.30),vPigment.rgb*1.34,.40+.54*face);
      tint=mix(tint,vec3(.99,.48,.74),(.10+motion*.17)*travel+.31*knot);
      tint=mix(tint,vec3(1.,.94,.83),.54*ridge+.27*spark);
      gl_FragColor=vec4(tint,opacity*vPigment.a*(.78+.22*face));
      #include <colorspace_fragment>
    }
   `
  });
  mat.color=palette.pearl.clone(); // color and opacity also fed to software renderer below
  const mesh=new T.Mesh(coreGeo,mat);mesh.name=name;mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=13;group.add(mesh);return mesh;
 }
 const jewel=prism('Charged crystal');
 function setPrism(mesh,p,zDir,phase,sz,stretch,alpha,driftAngle=0){
  if(alpha<EPS||sz<EPS)return;
  mesh.visible=true;mesh.position.copy(p);
  F.copy(zDir).normalize();if(F.lengthSq()<EPS)F.copy(defaultForward);
  S.crossVectors(up,F).normalize();if(S.lengthSq()<EPS)S.set(1,0,0);
  B.crossVectors(F,S);worldMat.makeBasis(S,B,F);
  pathRot.setFromRotationMatrix(worldMat).multiply(roll.setFromAxisAngle(defaultForward,phase+driftAngle));
  mesh.quaternion.copy(pathRot);mesh.scale.set(sz,sz,sz*stretch);
  mesh.material.uniforms.opacity.value=alpha;mesh.material.opacity=alpha;
 }
 // General curved petal recipe. Per-segment camber gives each individual quill a lit spine
 // and translucent fringes; old connecting beam geometry is never reused.
 const edgeL=V(),edgeR=V(),spine=V(),lastL=V(),lastR=V(),lastC=V();
 function petal(layer,p,heading,binormal,len,width,curl,col,vein,alpha,seed=1){
  if(alpha<EPS||len<EPS)return;
  F.copy(heading).normalize();B.copy(binormal).normalize();U.crossVectors(F,B).normalize();
  const segments=5;
  for(let j=0;j<=segments;j++){
   const h=j/segments,outline=Math.pow(Math.max(Z0,Math.sin(pi*h)),.72)*(1-.32*h);
   const camber=Math.sin(pi*h)*curl,skew=(h*h-.30*h)*.48*width*seed;
   spine.copy(p).addScaledVector(F,h*len).addScaledVector(B,camber).addScaledVector(U,skew);
   edgeL.copy(spine).addScaledVector(U,-outline*width).addScaledVector(B,-outline*width*.24);
   edgeR.copy(spine).addScaledVector(U,outline*width*(.72+.1*seed)).addScaledVector(B,-outline*width*.49);
   if(j>0){
    const u=(j-1)/segments,aa=alpha*Math.sin(pi*(.17+.77*h)),pa=alpha*Math.sin(pi*(.17+.77*u));
    layer.face(lastL,edgeL,lastC,col,col,vein,pa*.18,aa*.12,pa,-1,-1,0,u,h,u);
    layer.face(lastC,edgeL,spine,vein,col,vein,pa,aa*.12,aa,0,-1,0,u,h,h);
    layer.face(lastC,spine,lastR,vein,vein,col,pa,aa,pa*.23,0,0,1,u,h,u);
    layer.face(lastR,spine,edgeR,col,vein,col,pa*.23,aa,aa*.17,1,0,1,u,h,h);
   }
   lastL.copy(edgeL);lastR.copy(edgeR);lastC.copy(spine);
  }
 }
 // Angular prism sparks have one short bright edge and a longer translucent fragment.
 function sliver(layer,p,vel,wing,len,width,col,alpha,lean=.33){
  if(alpha<EPS||len<EPS)return;
  F.copy(vel).normalize();B.copy(wing).normalize();U.crossVectors(F,B).normalize();
  q0.copy(p).addScaledVector(F,-.19*len);q1.copy(p).addScaledVector(F,.84*len);
  q2.copy(p).addScaledVector(U,width).addScaledVector(F,lean*len);q3.copy(p).addScaledVector(U,-width*.79);
  q4.copy(p).addScaledVector(B,width*.52).addScaledVector(F,.15*len);
  layer.face(q0,q2,q4,col,col,palette.white,alpha*.10,alpha*.30,alpha);
  layer.face(q2,q1,q4,col,palette.pearl,palette.white,alpha*.30,alpha*.38,alpha);
  layer.face(q1,q3,q4,palette.pearl,col,palette.white,alpha*.38,alpha*.19,alpha);
  layer.face(q3,q0,q4,col,col,palette.white,alpha*.19,alpha*.10,alpha);
 }
 const track=Array.from({length:24},V),daughter=Array.from({length:8},V);
 const forkSide=V(),forkStart=V(),forkEnd=V(),move=V(),hop=V(),haloP=V();
 const l0=V(),l1=V(),r0=V(),r1=V(),lineWidth=V();
 const root=V(),lightAnchor=V(),fl0=V(),fl1=V(),fl2=V(),fl3=V();
 const canvasEnergy={source:palette.lilac,main:palette.arcIce,fringe:palette.velvet,hot:palette.forkWhite};
 const foeEnergy={source:palette.hot,main:palette.heat,fringe:palette.bruise,hot:palette.pearl};
 function spiral(p,pitch,rad,angle,h){
  return p.copy(root).addScaledVector(side,Math.cos(angle)*rad).addScaledVector(north,Math.sin(angle)*rad).addScaledVector(up,h+pitch);
 }
 function electro(key,time,degree){
  const tick=time*degree,n=Math.floor(tick),u=ease(tick-n);
  return ((hash(key+n*151)*2-1)*(1-u)+(hash(key+(n+1)*151)*2-1)*u);
 }
 function section(i,n,from,to,amp,key,t,out,lift=.068,lean=0){
  const u=i/n,envelope=Math.pow(Math.max(0,Math.sin(pi*u)),.56);
  const x=hash(key+19*i),y=hash(key+13*i+989);
  out.lerpVectors(from,to,u);
  if(i===0||i===n)return;
  out.addScaledVector(pathSide,envelope*amp*(.67*(2*x-1)+.57*electro(key+31*i,t,19.)));
  out.addScaledVector(up,envelope*(lift+amp*.76*(2*y-1)+amp*.69*electro(key+23*i+84,t,16.)));
  out.addScaledVector(cameraOut,envelope*lean);
  out.addScaledVector(pathTangent,envelope*.18*amp*electro(key+64*i,t,22.));
 }
 function lineNode(current,back,front,waste,width){
  lineWidth.subVectors(front,back).cross(cameraOut).normalize();
  if(lineWidth.lengthSq()<EPS)lineWidth.copy(screenX);
  waste.copy(current).addScaledVector(lineWidth,width);
 }
 function trace(layer,nodes,n,scale,fade,colour,kind,t,seed,ramp){
  if(fade<EPS)return;
  for(let i=0;i<n;i++){
   let f=i/n,b=(i+1)/n;
   const neck=u=>Math.pow(Math.max(.10,Math.sin(pi*(.048+.93*u))),.46)*(1-ramp*u);
   const v0=scale*neck(f),v1=scale*neck(b);
   const pre=nodes[Math.max(0,i-1)],a=nodes[i],c=nodes[i+1],post=nodes[Math.min(n,i+2)];
   lineNode(a,pre,c,l0,v0);lineNode(c,a,post,l1,v1);
   r0.copy(a).multiplyScalar(2).sub(l0);r1.copy(c).multiplyScalar(2).sub(l1);
   const energy0=fade*(.75+.25*hash(seed+i*11))*(.75+.25*Math.sin(f*12-t*34+seed));
   const energy1=fade*(.79+.21*hash(seed+i*11+23))*(.75+.25*Math.sin(b*12-t*34+seed));
   const a0=energy0*(i===0?.81:1),a1=energy1*(i+1===n?.67:1);
   const glow0=kind===0?.04:.29, glow1=kind===0?.08:.36;
   const centerColor=kind===0?colour.source:colour.hot, edge=kind===0?colour.fringe:colour.main;
   layer.face(l0,l1,a,edge,edge,centerColor,a0*glow0,a1*glow1,a0,-1,-1,0,f,b,f);
   layer.face(a,l1,c,centerColor,edge,centerColor,a0,a1*glow1,a1,0,-1,0,f,b,b);
   layer.face(a,c,r0,centerColor,centerColor,edge,a0,a1,a0*glow1,0,0,1,f,b,f);
   layer.face(r0,c,r1,edge,centerColor,edge,a0*glow1,a1,a1*glow0,1,0,1,f,b,b);
  }
 }
 function glow(layer,pos,width,height,strength,col,inner,twist){
  if(strength<EPS)return;
  // Radial falloff inside the lopsided contour; depth test still hides it behind actors.
  function border(out,phase,scale){
   const tessellate=(1+.09*Math.sin(3*phase-twist)+.076*Math.cos(5*phase+twist));
   return out.copy(pos).addScaledVector(screenX,Math.cos(phase)*tessellate*scale*width)
     .addScaledVector(screenY,Math.sin(phase)*tessellate*scale*height);
  }
  const rings=[.24,.42,.65,.82,1],intensity=[.60,.31,.095,.023,0];
  const n=20;
  for(let i=0;i<n;i++){
   const a=i/n*tau,b=(i+1)/n*tau;
   border(fl0,a,rings[0]);border(fl1,b,rings[0]);
   layer.face(pos,fl0,fl1,inner,inner,col,strength*.98,strength*intensity[0],strength*intensity[0]);
   for(let j=1;j<rings.length;j++){
    border(fl2,a,rings[j]);border(fl3,b,rings[j]);
    const before=strength*intensity[j-1],after=strength*intensity[j];
    layer.face(fl0,fl2,fl3,col,col,col,before,after,after);
    layer.face(fl0,fl3,fl1,col,col,col,before,after,before);
    fl0.copy(fl2);fl1.copy(fl3);
   }
  }
 }
 function spiral(p,pitch,rad,angle,h){
  return p.copy(root).addScaledVector(side,Math.cos(angle)*rad).addScaledVector(north,Math.sin(angle)*rad).addScaledVector(up,h+pitch);
 }
 function charge(staff,t,release,rank){
  const e=g(t,release-.56,release-.28,release-.047,release+.07);
  if(e<EPS)return;
  const spin=t*9;root.copy(staff);
  setPrism(jewel,staff,north,spin,.052+.101*e,1.56,e*.95);
  lightAnchor.copy(staff).addScaledVector(cameraOut,.10);
  glow(lightBatch,lightAnchor,.24+.12*e,.24+.09*e,e*.73,palette.orchid,palette.pearl,spin);
  glow(lightBatch,lightAnchor,.12,.12,e*.82,palette.bloom,palette.white,spin*.81);
  for(let j=0;j<7;j++){
   const phase=spin+j*2.39,orbit=(.22+.05*(j%3))*(1-.63*e);
   spiral(center,0,orbit,phase,(hash(j*19)-.5)*.24);
   axis.subVectors(staff,center).addScaledVector(up,.17).normalize();
   if(j<4)petal(lightBatch,center,axis,cameraOut,.14+.21*e,.032+.025*e,.059,palette.orchid,palette.pearl,e*.92,j%2?1:-1);
   else sliver(lightBatch,center,axis,north,.08+.08*e,.012,palette.pearl,e*.83);
  }
 }
 function chain(src,dst,t,at,dt,jump,damage=false){
  const age=t-at+dt,u=age/dt,col=damage?foeEnergy:canvasEnergy;
  const fire=at-dt,after=t-at;
  if(age<.002||after>(damage?.20:.285))return;
  const speed=damage?.55:.98;
  const reach=1-Math.pow(1-sat(u/speed),1.31);
  const late=rise(after,.075,damage?.19:.282);
  const fade=g(t,fire,fire+.019,at+.013,at+(damage?.20:.28));
  if(fade<EPS)return;
  pathTangent.subVectors(dst,src);const range=pathTangent.length();
  if(range<.025)return;pathTangent.normalize();
  pathSide.crossVectors(up,pathTangent).normalize();if(pathSide.lengthSq()<EPS)pathSide.copy(screenX);
  const n=damage?9:Math.min(18,Math.max(9,Math.ceil(range*8)));
  const from=move.lerpVectors(src,dst,late*.23),to=hop.lerpVectors(src,dst,reach);
  if(from.distanceToSquared(to)<.003)return;
  const key=847+jump*263,flicker=.90+.10*electro(key,t,26.);
  const amp=Math.min(.158,range*.095)*(damage?.56:1)*(.73+.32*fade);
  // A low crest stays readable above the crowd at default/mobile camera yaw;
  // the root and tip still hit the exact animated crystal/chest positions.
  const crest=damage?.071:jump===0?.29:.48+.17*hash(95+jump*27);
  const height=crest*(.31+.69*ease(reach));
  for(let k=0;k<=n;k++)section(k,n,from,to,amp,key,t,track[k],height,damage?.01:jump===0?.024:.135);
  const strength=fade*flicker*(damage?.95:1);
  trace(corona,track,n,.074+.036*strength,strength*.82,col,0,t,key,.25);
  trace(lightning,track,n,.017+.009*strength,strength,col,1,t,key,.13);
  // Fixed joint on the parent and a fresh crooked branch.
  const forks=damage?2:jump===0?5:3;
  for(let j=0;j<forks;j++){
   const k=Math.round(n*(.19+j*.64/Math.max(1,forks-1))),p=track[k],h=(j*2+3)%5+2;
   let a=electro(key+71*j,t,12.),branch=.70+.30*a;
   const dim=fade*(.68+.21*hash(key+j*327))*ease((reach-k/n+.18)/.32);
   if(dim<.045)continue;
   const handed=j%2===0?1:-1,span=Math.min(.37,range*.25)*(.66+.56*hash(key+j*73))*(.80+.20*fade)*branch;
   forkStart.copy(p);forkSide.copy(pathSide).multiplyScalar(handed);
   forkEnd.copy(p).addScaledVector(forkSide,span*(.61+.28*a)).addScaledVector(pathTangent,span*(.73+.39*branch))
    .addScaledVector(up,span*(j<2?.58:-.42)+span*.21*electro(key+j,t,17));
   for(let b=0;b<=h;b++){
    section(b,h,forkStart,forkEnd,amp*(.23+.085*j),key+(j+3)*797,t,daughter[b]);
   }
   trace(corona,daughter,h,.033+.028*dim,dim*.58,col,0,t,key+j,.72);
   trace(lightning,daughter,h,.009+.011*dim,dim,col,1,t,key+j,.74);
   if(j<3&&!damage){
    haloP.copy(forkEnd).addScaledVector(cameraOut,.022);
    axis.copy(forkSide).addScaledVector(up,.44).addScaledVector(pathTangent,.33);
    sliver(lightBatch,haloP,axis,cameraOut,.044+.043*dim,.006+.008*dim,palette.lilac,dim*.68);
   }
  }
  const impact=g(after,-.017,.010,.031,.086);
  if(impact>EPS){
   haloP.copy(dst).addScaledVector(cameraOut,.052);
   glow(lightBatch,haloP,.145,.16,impact*.52,col.main,col.hot,jump+after*6);
   // Three discharge veins curl backward from this actual receiver. The
   // ally's open crest is pale; the enemy's small fracture stays rose-red.
   for(let j=0;j<(damage?2:4);j++){
    const th=j*2.399+jump*.48, k=sat(after/.10);
    axis.copy(pathSide).multiplyScalar(Math.cos(th)).addScaledVector(up,.52+.30*Math.sin(th)).addScaledVector(pathTangent,-.47).normalize();
    haloP.copy(dst).addScaledVector(axis,.05+.16*k);
    petal(lightBatch,haloP,axis,cameraOut,(damage?.13:.24)+.19*k,.020+.017*k,.046,col.source,col.main,impact*.90,j%2?-1:1);
   }
  }
 }
 function heal(dst,age,index){
  if(age<0||age>.62)return;
  const wave=rise(age,0,.037)*(1-rise(age,.18,.60)),bud=g(age,.028,.12,.26,.59);
  root.copy(dst);root.y-=.11;
  lightAnchor.copy(dst).addScaledVector(cameraOut,.13).addScaledVector(screenY,.08+age*.40);
  const gleam=g(age,0,.037,.14,.395);
  if(gleam>EPS)glow(lightBatch,lightAnchor,.26+age*.65,.31+age*.66,gleam*.83,palette.bloom,palette.white,index+age*7);
  for(let j=0;j<7;j++){
   const k=hash(j*11+index*29),rot=j*2.39996+index*1.49+age*2.6;
   const a=wave*(.75+.25*k);
   if(j<3){
    const r=.12+(.23+k*.22)*ease(age/.34);
    spiral(center,0,r,rot,-.18+age*(.76+.30*k)).addScaledVector(cameraOut,.10);
    axis.copy(screenX).multiplyScalar(.71*Math.cos(rot)).addScaledVector(north,.44*Math.sin(rot)).addScaledVector(up,.64).normalize();
    petal(shadeBatch,center,axis,cameraOut,.40+age*.35,.105+k*.043,.082,palette.velvet,palette.bloom,a*.98,j%2?1:-1);
    petal(lightBatch,center,axis,cameraOut,.31+age*.19,.053+k*.026,.057,palette.lilac,palette.pearl,a,j%2?1:-1);
   }else{
    const r=.08+(.30+.20*k)*ease(age/.51);
    spiral(center,0,r,rot,-.17+k*.14+age*(.78+.35*k));
    axis.copy(side).multiplyScalar(.30*Math.cos(rot)).addScaledVector(north,.30*Math.sin(rot)).addScaledVector(up,.92);
    sliver(lightBatch,center,axis,cameraOut,.20+.055*k,.018+.022*k,palette.pearl,bud*.86);
   }
  }
  const heart=g(age,0,.020,.053,.155);
  if(heart>EPS)for(let i=0;i<3;i++){
   axis.copy(side).multiplyScalar(Math.cos(i*tau/3)).addScaledVector(north,Math.sin(i*tau/3)).addScaledVector(up,.14);
   sliver(lightBatch,dst,axis,up,.25-i*.03,.027,palette.pearl,heart);
  }
 }
 function hurt(dst,age){
  if(age<0||age>.42)return;
  root.copy(dst);root.y+=.08;
  const pull=ease(age/.30),burn=g(age,0,.028,.08,.28),rift=g(age,.003,.05,.15,.41);
  // Hot accents fragment outward and downward. No rising flower petals on the enemy.
  for(let j=0;j<8;j++){
   const k=hash(j*17+827),rot=(j+.26)*2.39996;
   spiral(center,.10*Math.sin(age*12+j),(.09+.45*pull)*k+.07,rot,-age*(.41+.34*k));
   axis.copy(side).multiplyScalar(Math.cos(rot)).addScaledVector(north,Math.sin(rot)).addScaledVector(up,-.24-k*.44);
   sliver(strikeBatch,center,axis,up,(.16+.19*k)*(1-.36*pull),.014+.019*k,j%3?palette.hot:palette.heat,(j<3?burn:rift)*(.76+.24*k),.52);
  }
  const lash=g(age,0,.020,.108,.257);
  lightAnchor.copy(dst).addScaledVector(cameraOut,.16);
  glow(strikeBatch,lightAnchor,.22+age*.40,.32+age*.44,lash*.75,palette.hot,palette.heat,age*18);
  if(lash>EPS)for(let j=0;j<2;j++){
    center.copy(dst).addScaledVector(side,(j-.3)*.12).addScaledVector(up,.31);
    axis.copy(side).multiplyScalar(j===0?.68:-.82).addScaledVector(north,.38).addScaledVector(up,-1);
    petal(shadeBatch,center,axis,north,.67+age*.13,.09+age*.28,.016,palette.bruise,palette.hot,lash*.94,j?1:-1);
    petal(strikeBatch,center,axis,north,.53+age*.15,.045,.009,palette.hot,palette.heat,lash*.91,j?1:-1);
  }
 }
 function update({clip,elapsed,phase=0,duration=3.2,rank=1,time=0,release=.92,staffTip=anchor0,launchTip,origin=origin0,direction=defaultForward,anchors,hitTime,camera}={}){
  group.visible=clip==='cast'&&!!anchors?.allies?.[0];
  if(!group.visible)return;
  const t=Number.isFinite(elapsed)?elapsed:phase*duration;
  const first=Number.isFinite(hitTime)?hitTime:release+.24;
  if(!Number.isFinite(release))release=.92;
  const count=Math.min(anchors.allies.length,Math.max(3,Math.min(5,Math.round(rank)+2)));
  clock.value=Number.isFinite(time)?time:t;sourceMotion.value=rise(t,release-.18,release+.08);
  north.copy(direction);north.y=0;if(north.lengthSq()<EPS)north.copy(defaultForward);north.normalize();
  side.crossVectors(up,north);
  if(camera?.matrixWorld){screenX.setFromMatrixColumn(camera.matrixWorld,0);screenY.setFromMatrixColumn(camera.matrixWorld,1);cameraOut.setFromMatrixColumn(camera.matrixWorld,2);}
  else{screenX.copy(side);screenY.copy(up);cameraOut.copy(north);}
  shadeBatch.start();lightBatch.start();strikeBatch.start();lightning.start();corona.start();jewel.visible=false;
  charge(staffTip,t,release,rank);
  for(let i=0;i<count;i++){
   const dst=anchors.allies[i],src=i?anchors.allies[i-1]:launchTip?.isVector3&&launchTip.lengthSq()>.0001?launchTip:staffTip;
   if(!dst||!src)continue;
   const at=first+i*.15,flight=i?.15:Math.max(.14,first-release);
   chain(src,dst,t,at,flight,i);heal(dst,t-at,i);
  }
  if(anchors.enemy){
   if(anchors.allies[0].distanceToSquared(anchors.enemy)<1.50)chain(anchors.allies[0],anchors.enemy,t,first+.036,.055,7,true);
   hurt(anchors.enemy,t-first);
  }
  shadeBatch.flush();lightBatch.flush();strikeBatch.flush();lightning.flush();corona.flush();
 }
 return {update,destroy(){scene.remove(group);coreGeo.dispose();jewel.material.dispose();for(const batch of [shadeBatch,lightBatch,strikeBatch,lightning,corona])batch.destroy();}};
}
