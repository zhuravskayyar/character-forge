/* Private studio: ritual rapier palisade, original geometry + veined energy facets.
   Derives every blade and wall pose from absolute duel time. No gameplay coupling. */
const N=10,TAU=Math.PI*2;
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,u)=>a+(b-a)*u;
const order=[0,5,1,6,2,7,3,8,4,9];
const wallVS=`
attribute float glow; varying vec2 v; varying vec3 worldPos; varying float light;
void main(){v=uv;light=glow;vec4 p=modelMatrix*vec4(position,1.);worldPos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;
const wallFS=`
precision highp float;uniform float clock; varying vec2 v; varying vec3 worldPos; varying float light;
void main(){
 float x=v.x,y=v.y,f=clamp(light,0.,1.); 
 float drag=clock*2.35+worldPos.x*.82+worldPos.z*.37;
 float rise=sin(x*14.5+drag)*.064+sin(x*31.1-drag*1.6)*.024;
 float halfWidth=sin(3.14159*x);
 float current=.13+.33*halfWidth+rise;
 float arc=exp(-abs(y-current)*45.);
 float echo=exp(-abs(y-current+.105+.026*cos(x*23.+drag))*36.);
 float split=pow(max(0.,cos((x*4.2+y*7.9+rise-drag*.16)*3.14159)),13.);
 float pane=halfWidth*pow(max(0.,1.-y),.85);
 float forward=sin(x*10.+drag)*.47+.53;
 float sparks=pow(max(0.,cos((y*.89+x*1.14-drag*.75)*8.)),23.)*halfWidth;
 float riseMask=1.-smoothstep(.76,.98,y);
 float endmask=smoothstep(0.,.065,x)*(1.-smoothstep(.935,1.,x));
 vec3 teal=vec3(.11,.63,.74), brass=vec3(1.,.72,.35), hot=vec3(1.,.91,.69);
 vec3 c=mix(teal,brass,clamp(.24+arc*.55+sparks*.22+forward*.07,0.,1.));
 c=mix(c,hot,clamp(arc*split*.91,0.,1.));
 float fill=(pane*.16+arc*(.30+.24*forward)+echo*.22+split*.10*pane+sparks*.13)*riseMask;
 gl_FragColor=vec4(c,fill*f*endmask);
}`;
const sigVS=`attribute vec3 tone;attribute float glow;varying vec3 c;varying float a;
void main(){c=tone;a=glow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const sigFS=`precision highp float;varying vec3 c;varying float a;void main(){gl_FragColor=vec4(c,a);}`;

export function createRapierBarrier(THREE,camera,parent,{reduced=false}={}){
 const group=new THREE.Group();group.name='Rapier palisade';group.visible=false;parent.add(group);
 const makeVec=()=>new THREE.Vector3(),up=new THREE.Vector3(0,1,0),mid=makeVec(),forward=makeVec(),side=makeVec(),toward=makeVec();
 const mat=new THREE.Matrix4(),rotation=new THREE.Quaternion(),scale=makeVec(),axis=makeVec(),scratch=makeVec(),p=makeVec(),q=makeVec(),r=makeVec(),z=makeVec();
 const axisZ=new THREE.Vector3(0,0,1),radial=makeVec(),aux=new THREE.Quaternion(),plane=makeVec();
 const parts=[];
 function metal(coords,shade,em,roughness,metalness,depth,bevel){
  const silhouette=new THREE.Shape();coords.forEach(([x,y],i)=>i?silhouette.lineTo(x,y):silhouette.moveTo(x,y));silhouette.closePath();
  const g=new THREE.ExtrudeGeometry(silhouette,{depth,bevelEnabled:bevel,bevelSize:.011,bevelThickness:.006,bevelSegments:1,curveSegments:2,steps:1});g.translate(0,0,-depth*.5);
  const m=new THREE.MeshStandardMaterial({color:shade,emissive:em,emissiveIntensity:.31,metalness,roughness,transparent:false});
  const mesh=new THREE.InstancedMesh(g,m,N);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.count=0;group.add(mesh);parts.push(mesh);
 }
 metal([[0,0],[-.021,.151],[-.028,.662],[-.044,.736],[.044,.736],[.028,.662],[.021,.151]],0xc9dce6,0x29728e,.31,.51,.025,true);
 metal([[-.185,.713],[-.168,.766],[-.077,.736],[0,.751],[.077,.736],[.168,.766],[.185,.713],[.132,.688],[.074,.710],[-.074,.710],[-.132,.688]],0xebba6e,0x9d541b,.33,.62,.034,true);
 metal([[-.025,.740],[-.031,.936],[0,.954],[.031,.936],[.025,.740]],0x303443,0x362b25,.74,.12,.038,true);
 metal([[-.038,.932],[0,.997],[.038,.932],[.023,.900],[-.023,.900]],0xeec47d,0xc27730,.33,.62,.028,true);
 const stakes=Array.from({length:N},(_,i)=>({i,position:makeVec(),mark:makeVec(),origin:makeVec(),transform:new THREE.Matrix4(),
  yaw:0,size:0,front:0,started:false,landed:false,flight:0,fade:0,fracture:0,rise:0,height:0,landTime:0}));
 const walls=new THREE.BufferGeometry(),pos=new Float32Array(N*6*3),uv=new Float32Array(N*6*2),alpha=new Float32Array(N*6),index=[];
 for(let i=0;i<N;i++){
  const b=i*6;
  for(let j=0;j<3;j++){uv.set([j*.5,0,j*.5,1],(b+j*2)*2);}
  index.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4);
 }
 walls.setIndex(index);walls.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
 walls.setAttribute('uv',new THREE.BufferAttribute(uv,2));walls.setAttribute('glow',new THREE.BufferAttribute(alpha,1).setUsage(THREE.DynamicDrawUsage));
 const wallUniform={clock:{value:0}},wallMesh=new THREE.Mesh(walls,new THREE.ShaderMaterial({vertexShader:wallVS,fragmentShader:wallFS,uniforms:wallUniform,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 wallMesh.renderOrder=2;wallMesh.frustumCulled=false;wallMesh.visible=false;group.add(wallMesh);
 const SIGMAX=220,lines=new THREE.BufferGeometry(),lp=new Float32Array(SIGMAX*6),lt=new Float32Array(SIGMAX*6),lg=new Float32Array(SIGMAX*2);
 for(const [name,arr,k] of [['position',lp,3],['tone',lt,3],['glow',lg,1]])lines.setAttribute(name,new THREE.BufferAttribute(arr,k).setUsage(THREE.DynamicDrawUsage));
 const marks=new THREE.LineSegments(lines,new THREE.ShaderMaterial({vertexShader:sigVS,fragmentShader:sigFS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 marks.frustumCulled=false;marks.visible=false;marks.renderOrder=2;group.add(marks);
 const panels=stakes.map(()=>({a:makeVec(),b:makeVec(),normal:makeVec(),s:0,front:0,h0:0,h1:0,peak:0,fade:0}));
 const IRON=[.32,.68,.78],EMBER=[1,.59,.22],LIGHT=[1,.88,.57];
 let active=0,planted=0,sections=0,seg=0,now=0;
 function line(a,b,tint,k){
  if(k<.005||seg>=SIGMAX)return;
  a.toArray(lp,seg*6);b.toArray(lp,seg*6+3);
  lt.set(tint,seg*6);lt.set(tint,seg*6+3);lg[seg*2]=k;lg[seg*2+1]=k*.47;seg++;
 }
 function draw(t,seq,hero,foe,ports={}){
  now=t;active=0;planted=0;sections=0;seg=0;
  group.visible=Boolean(seq&&t>.22&&t<seq.finish+.69);
  if(!group.visible){for(const m of parts)m.count=0;wallMesh.visible=marks.visible=false;for(const s of stakes)s.size=s.fade=0;for(const panel of panels)panel.fade=0;return;}
  mid.copy(hero).lerp(foe,.53);mid.y=0;forward.copy(foe).sub(hero);forward.y=0;if(forward.lengthSq()<.001)forward.set(0,0,1);else forward.normalize();
  side.crossVectors(up,forward);toward.copy(camera.position).sub(mid);toward.y=0;toward.normalize();
  const wide=1.38,depth=Math.max(.99,hero.distanceTo(foe)*.50+.845),frameYaw=Math.atan2(forward.x,forward.z);
  const after=t-seq.finish;
  for(const s of stakes){
   const i=s.i,a=-Math.PI*.52+i/N*TAU+.048*Math.sin(i*2.7),v=Math.cos(a),w=Math.sin(a);
   s.mark.copy(mid).addScaledVector(side,v*wide).addScaledVector(forward,w*depth);s.mark.y=.020;
   radial.copy(s.mark).sub(mid).normalize();s.front=Math.max(0,radial.dot(toward));
   const sequence=order[i],launch=.265+sequence*.026,flight=.255+(i%3)*.039,land=launch+flight;s.landTime=land;
   s.started=t>=launch;s.landed=t>=land;s.fade=1-smooth(.09+(i%5)*.032,.53+(i%5)*.026,after);
   s.fracture=smooth(.03+(i%4)*.016,.53,after);
   const pIn=smooth(launch,launch+.052,t),u=clamp((t-launch)/flight),ease=1-(1-u)*(1-u),bump=Math.sin(u*Math.PI);
   s.flight=u;s.size=pIn*s.fade;s.rise=smooth(land-.005,land+.36,t)*(1-smooth(.035,.46,after));
   s.height=(i%2===0?.89:1.04)*(reduced?.96:1);
   if(s.size>.005){
    const from=ports.rapierAt?.(.296+(i%5)*.013)?.tip;
    if(from)s.origin.fromArray(from);else {s.origin.copy(hero).addScaledVector(side,-.19).addScaledVector(forward,.23);s.origin.y=hero.y+1.49;}
    if(reduced){s.position.copy(s.mark);s.position.y+=.10*(1-smooth(launch,land,t));}
    else{
     s.position.copy(s.origin).lerp(s.mark,ease);s.position.y+=bump*(.31+(i%3)*.070)+.37*s.fracture*.83;
     s.position.addScaledVector(radial,s.fracture*.09);
    }
    const turns=reduced?0:(1-u)*(1-u)*.84*(i%2?-1:1);
    axis.copy(up).addScaledVector(radial,.12+turns+(reduced?0:.58*s.fracture)).normalize();
    rotation.setFromUnitVectors(up,axis);aux.setFromAxisAngle(up,frameYaw-a+.22+(reduced?0:bump*.9));rotation.multiply(aux);
    scale.setScalar(s.size*s.height);s.transform.compose(s.position,rotation,scale);
    for(const mesh of parts)mesh.setMatrixAt(active,s.transform);active++;
    if(s.landed&&s.fade>.75)planted++;
   }
   const cue=pulseFeet(t,launch,land)*(1-smooth(.05,.46,after));
   const ground=.28+.64*smooth(0,.15,t-land)*(1-smooth(.17,.53,t-land)),foot=.118+.042*ground;
   if(cue>.02){
    for(let k=0;k<4;k++){
     const phase=k*Math.PI*.5+a,dx=Math.cos(phase),dz=Math.sin(phase);
     p.copy(s.mark).addScaledVector(side,dx*foot).addScaledVector(forward,dz*foot);
     q.copy(s.mark).addScaledVector(side,Math.cos(phase+.62)*foot*.83).addScaledVector(forward,Math.sin(phase+.62)*foot*.83);
     line(p,q,EMBER,ground*cue);
     p.copy(s.mark).addScaledVector(side,dx*foot*.58).addScaledVector(forward,dz*foot*.58);
     q.copy(s.mark).addScaledVector(side,dx*foot*.22).addScaledVector(forward,dz*foot*.22);
     line(p,q,IRON,ground*cue*.79);
    }
   }
   if(s.started&&!s.landed&&!reduced&&u>.10&&u<.95){
    const speed=(1-u)*.28+.17;
    p.copy(s.position).lerp(s.origin,speed);p.y+=.06;q.copy(s.position);
    line(p,q,IRON,.70*pIn);p.copy(p).addScaledVector(side,.033);line(p,q,EMBER,.62*pIn);
   }
   if(s.landed&&!reduced){
    const beat=t-land,landPop=1-smooth(.026,.29,beat),breakPop=s.fracture*(1-s.fracture)*3.9;
    if(landPop>.012||breakPop>.025)for(let k=0;k<5;k++){
     const d=i*2.39+k*TAU/5,age=breakPop>.025?s.fracture:beat*4.2,spread=.08+(.36+(k%2)*.13)*age;
     p.copy(s.mark).addScaledVector(side,Math.cos(d)*spread).addScaledVector(forward,Math.sin(d)*spread);
     p.y+=breakPop>.025?(1+.10*(k%2))*.61+(age-.5)*.52:Math.max(.018,Math.sin(age*2.71)*(.14+.035*(k%3)));
     q.copy(p).addScaledVector(side,Math.cos(d)*(.032+.079*age)).addScaledVector(forward,Math.sin(d)*(.032+.079*age));q.y+=.042+.084*age;
     line(p,q,k%3?EMBER:LIGHT,(breakPop>.025?breakPop:landPop)*.76);
    }
   }
  }
  for(const mesh of parts){mesh.count=active;mesh.instanceMatrix.needsUpdate=true;}
  for(let i=0;i<N;i++){
   const j=(i+1)%N,A=stakes[i],B=stakes[j],f=panels[i];
   f.a.copy(A.mark).lerp(B.mark,.068);f.b.copy(A.mark).lerp(B.mark,.932);
   f.normal.copy(f.a).lerp(f.b,.5).sub(mid).normalize();f.front=Math.max(0,f.normal.dot(toward));
   f.s=Math.min(A.rise,B.rise);f.fade=f.s*(.73-.58*f.front)*(reduced?.64:1);
   f.h0=(.54+.11*(i%3))*f.s;f.h1=(.55+.10*(j%3))*f.s;f.peak=(.24+.14*(i%2))*f.s;
   if(f.fade>.002)sections++;
   for(let j=0;j<3;j++){
    const v=j*.5,k=i*6+j*2;
    p.copy(f.a).lerp(f.b,v);p.y=.032;
    p.toArray(pos,k*3);p.y+=j===0?f.h0:j===1?(f.h0+f.h1)*.5-f.peak:f.h1;
    p.toArray(pos,(k+1)*3);alpha[k]=f.fade;alpha[k+1]=f.fade;
   }
  }
  wallUniform.clock.value=t;wallMesh.visible=sections>0;
  walls.attributes.position.needsUpdate=walls.attributes.glow.needsUpdate=true;
  lines.setDrawRange(0,seg*2);marks.visible=seg>0;Object.values(lines.attributes).forEach(a=>a.needsUpdate=true);
 }
 function pulseFeet(t,launch,land){return smooth(launch+.097,land-.029,t);}
 const STEEL=[[0,0,0],[-.038,.147,0],[-.050,.678,0],[-.064,.731,0],[.064,.731,0],[.050,.678,0],[.038,.147,0]];
 function canvas(ctx,project,pass){
  if(!group.visible)return 0;
  let painted=0;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const worldLine=(a,b,c,w,k)=>{
   const A=project(a),B=project(b);ctx.globalAlpha=k;ctx.lineWidth=w;ctx.strokeStyle=c;
   ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();painted++;
  };
  if(pass==='ground'){
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<seg;i++){
    p.fromArray(lp,i*6);q.fromArray(lp,i*6+3);
    if(p.y>.105||q.y>.105)continue;
    worldLine(p,q,lt[i*6]>.7?'#ffc270':'#98ddea',1.25,lg[i*2]*.86);
   }
  }
  if(pass==='behind'){
   for(let i=0;i<N;i++){
    const f=panels[i];if(f.fade<.006)continue;
    const A=project(f.a),B=project(f.b),U=project(p.copy(f.a).addScaledVector(up,f.h0)),V=project(q.copy(f.b).addScaledVector(up,f.h1));
    const M=project(p.copy(f.a).lerp(f.b,.5).addScaledVector(up,(f.h0+f.h1)*.5-f.peak));
    const center=project(p.copy(f.a).lerp(f.b,.5));
    const paint=ctx.createLinearGradient?.(center[0],center[1],M[0],M[1]);
    if(paint){paint.addColorStop(0,'#83eceddf');paint.addColorStop(.45,'#4fc4df51');paint.addColorStop(1,'#b3ffe67d');}
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f.fade*.60;ctx.fillStyle=paint||'#4aadbf70';
    ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(U[0],U[1]);ctx.lineTo(M[0],M[1]);ctx.lineTo(V[0],V[1]);ctx.lineTo(B[0],B[1]);ctx.closePath();ctx.fill();painted++;
    ctx.globalAlpha=f.fade*.63;ctx.strokeStyle='#c2fbecd2';ctx.lineWidth=1.35;
    ctx.beginPath();ctx.moveTo(U[0],U[1]);ctx.quadraticCurveTo?.(M[0],M[1]+3,V[0],V[1]);ctx.stroke();
    for(let k=0;k<3;k++){
     const cell=(.24+.28*k+(Math.sin(now*2.3+i)*.04)),h=mix(f.h0,f.h1,cell);
     p.copy(f.a).lerp(f.b,cell-.085).addScaledVector(up,h*(.18+(k%2)*.14));
     q.copy(f.a).lerp(f.b,cell+.12).addScaledVector(up,h*(.61-(k%2)*.13));
     worldLine(p,q,k%2?'#e1df8d':'#9de9ed',.94,f.fade*(.36+.19*Math.sin(now*8+i+k)));
    }
   }
  }
  if(pass==='behind'||pass==='air'){
   // Near blades go above the floor but are never tall enough to cover eyes.
   ctx.globalCompositeOperation='source-over';
   const at=(s,x,y,depth=0)=>p.set(x,y,depth).applyMatrix4(s.transform);
   for(const s of stakes){
    if(s.size<.025||(pass==='air'?! (s.front>.54||!s.landed):(s.front>.54||!s.landed)))continue;
    const alpha=clamp(s.size*3.8)*s.fade,top=project(at(s,0,.745)),base=project(at(s,0,0));
    const grad=ctx.createLinearGradient?.(base[0],base[1],top[0],top[1]);
    if(grad){grad.addColorStop(0,'#6693a2');grad.addColorStop(.48,'#ecfbff');grad.addColorStop(1,'#879cac');}
    ctx.globalAlpha=alpha;ctx.fillStyle=grad||'#c6dae3';ctx.beginPath();
    for(let j=0;j<STEEL.length;j++){
     const A=project(at(s,...STEEL[j]));if(j)ctx.lineTo(A[0],A[1]);else ctx.moveTo(A[0],A[1]);
    }
    ctx.closePath();ctx.fill();painted++;
    q.copy(at(s,0,.018));r.copy(at(s,0,.726));worldLine(q,r,'#e5faff',1.34,alpha*.85);
    q.copy(at(s,-.17,.738));r.copy(at(s,.17,.738));worldLine(q,r,'#5e3a23',4.4,alpha*.91);
    q.copy(at(s,-.17,.754));r.copy(at(s,.17,.754));worldLine(q,r,'#edc77d',2.45,alpha);
    q.copy(at(s,0,.756));r.copy(at(s,0,.934));worldLine(q,r,'#2d2b37',3.24,alpha);
    q.copy(at(s,-.024,.943));r.copy(at(s,.026,.943));worldLine(q,r,'#f3c981',3.25,alpha*.96);
   }
   if(pass==='air'){
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<seg;i++){
     p.fromArray(lp,i*6);q.fromArray(lp,i*6+3);
     if(p.y<.10&&q.y<.10)continue;
     worldLine(p,q,lt[i*6]>.7?'#ffd18a':'#a9effb',1.25,lg[i*2]*.91);
    }
   }
  }
  ctx.restore();return painted;
 }
 return {draw,canvas,dispose(){parent.remove(group);for(const n of group.children){n.geometry.dispose();n.material.dispose();}},
  counts:()=>({active,planted,sections,marks:seg,frontFade:Math.max(0,...panels.filter(p=>p.front>.70).map(p=>p.fade)),extent:stakes.map(s=>s.mark.toArray())})};
}

