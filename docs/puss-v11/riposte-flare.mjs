/* Counterblade visual treatment for the existing staged blade clash and regular
   reply. It contributes no hit, effect on HP, immunity, award, or game ability. */
const TAU=Math.PI*2;
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const vs=`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const chargeFS=`
precision highp float;uniform float clock;uniform float strength;uniform float warm;varying vec2 v;
void main(){
 float x=v.x,y=v.y*2.-1.,end=smoothstep(.02,.16,x)*(1.-smoothstep(.84,1.,x));
 float wave=.18*sin(x*22.-clock*10.)+.064*sin(x*47.+clock*13.);
 float core=exp(-abs(y)*18.);
 float helix=exp(-abs(y-wave)*12.)*.65+exp(-abs(y+wave)*17.)*.35;
 float echo=exp(-abs(y)*4.5)*(1.-smoothstep(.65,1.,abs(y)));
 float grains=.63+.37*sin(x*64.-clock*22.)*sin(x*135.+clock*16.);
 float heat=(core*.70+helix*.51+echo*.24*grains)*strength*end;
 vec3 cold=mix(vec3(.13,.70,1.),vec3(.88,1.,.98),core*.83);
 vec3 gold=mix(vec3(1.,.35,.067),vec3(1.,.96,.79),core*.78+helix*.12);
 gl_FragColor=vec4(mix(cold,gold,warm),heat);
}`;
const flashFS=`
precision highp float;uniform float phase;uniform float strength;uniform float warm;varying vec2 v;
void main(){
 vec2 q=v*2.-1.;vec2 a=vec2(q.x*.92+q.y*.38,q.y*.92-q.x*.38);
 float r=length(q),angle=atan(q.y,q.x);
 float edge=exp(-abs(a.y+sin(a.x*4.+phase*2.)*.065)*29.)*max(0.,1.-pow(abs(a.x),1.2));
 float elbow=exp(-abs(a.x)*36.)*max(0.,1.-abs(a.y)*1.57)*.62;
 float heart=exp(-r*r*22.);
 float spark=max(0.,cos(angle*7.+phase*5.));spark=pow(spark,19.)*(1.-smoothstep(.13,.98,r));
 float fractured=(1.-smoothstep(.025,.069,abs(r-(.18+.55*phase))))*pow(max(0.,cos(angle*3.+phase*3.4)),4.);
 vec3 tint=mix(vec3(.20,.80,1.),vec3(1.,.56,.14),warm);
 vec3 c=mix(tint,vec3(1.,.99,.86),heart*.82+edge*.35);
 float light=heart*.54+edge*.67+elbow*.35+spark*.27+fractured*.41*phase;
 gl_FragColor=vec4(c,light*strength*(1.-smoothstep(.83,1.02,r)));
}`;
const sparksVS=`attribute float heat;varying float a;void main(){a=heat;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const sparksFS=`precision highp float;varying float a;void main(){gl_FragColor=vec4(mix(vec3(1.,.27,.065),vec3(1.,.93,.72),a),a);}`;

export function createRiposteFlare(THREE,camera,parent,{reduced=false}={}){
 const group=new THREE.Group();group.name='Counterblade accent';parent.add(group);group.visible=false;
 const V=x=>({value:x}),vec=()=>new THREE.Vector3(),p=vec(),q=vec(),r=vec(),s=vec(),base=vec(),tip=vec(),axis=vec(),flank=vec(),up=new THREE.Vector3(0,1,0),eye=vec(),origin=vec(),heading=vec(),guard=vec(),hit=vec();
 function drawMesh(geometry,vert,frag,uniforms){
  const material=new THREE.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms,side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  const mesh=new THREE.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;group.add(mesh);return mesh;
 }
 const bladeU={clock:V(0),strength:V(0),warm:V(0)},blade=drawMesh(new THREE.PlaneGeometry(1,1),vs,chargeFS,bladeU);blade.renderOrder=6;
 const sparkU={phase:V(0),strength:V(0),warm:V(0)},flash=drawMesh(new THREE.PlaneGeometry(1,1),vs,flashFS,sparkU);flash.renderOrder=7;
 const N=14,xyz=new Float32Array(N*9),heat=new Float32Array(N*3),geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(xyz,3).setUsage(THREE.DynamicDrawUsage));
 geometry.setAttribute('heat',new THREE.BufferAttribute(heat,1).setUsage(THREE.DynamicDrawUsage));
 const sparks=drawMesh(geometry,sparksVS,sparksFS,{});sparks.renderOrder=6;
 const bladeWidth=()=>.085+bladeU.strength.value*.14;
 let phase='off',charge=0,impact=0,fragments=0,now=0,warm=0;
 function clear(){
  phase='off';charge=impact=fragments=0;group.visible=blade.visible=flash.visible=sparks.visible=false;
  bladeU.strength.value=sparkU.strength.value=0;geometry.setDrawRange(0,0);
 }
 function draw(t,seq,ports={}){
  const clash=seq?.strikes.find(e=>e.type==='parry'),reply=seq?.strikes.find(e=>e.type==='riposte');
  if(!clash||!reply||!Number.isFinite(t)||t<clash.time||t>reply.time+.36){clear();return;}
  const a=t-clash.time,b=t-reply.time;
  now=t;warm=ease(.066,.33,a);
  phase=b>=0?'release':a<.125?'clash':'held';
  const flashGuard=pulse(a,0,.020,.034,.125),flashHit=pulse(b,0,.024,.044,.23);
  const loaded=(.59+.11*Math.sin(a*16.))*ease(.027,.124,a);
  charge=clamp((flashGuard*.71+loaded)*(1-ease(.005,.15,b)))*(reduced?.61:1);
  impact=Math.max(flashGuard*.82,flashHit)*(reduced?.66:1);
  group.visible=charge>.005||impact>.005||(!reduced&&b>=0&&b<.35);
  const live=ports.rapierBase&&ports.rapierTip?{base:ports.rapierBase,tip:ports.rapierTip}:ports.rapierAt?.(t);
  base.fromArray(live?.base||[-.12,1.19,.25]);tip.fromArray(live?.tip||[.04,1.63,.69]);
  axis.copy(tip).sub(base).normalize();if(axis.lengthSq()<.001)axis.copy(up);
  eye.copy(camera.position).sub(base).normalize();flank.crossVectors(eye,axis).normalize();if(flank.lengthSq()<.001)flank.set(1,0,0);
  blade.visible=charge>.005;bladeU.clock.value=t;bladeU.strength.value=charge;bladeU.warm.value=warm;
  if(blade.visible){
   const bAttr=blade.geometry.attributes.position,arr=bAttr.array;
   const width=bladeWidth(),wall=.026;
   p.copy(base).lerp(tip,.04).addScaledVector(eye,wall);
   q.copy(tip).addScaledVector(eye,wall*.68);
   r.copy(p).addScaledVector(flank,width*.55);r.toArray(arr,0);
   r.copy(q).addScaledVector(flank,width*.29);r.toArray(arr,3);
   r.copy(p).addScaledVector(flank,-width*.55);r.toArray(arr,6);
   r.copy(q).addScaledVector(flank,-width*.29);r.toArray(arr,9);
   bAttr.needsUpdate=true;
  }
  guard.fromArray(ports.parryContact||ports.hitContactAt?.('parry',clash)||live?.base||[0,1.29,.87]);
  hit.fromArray(ports.hitContactAt?.('riposte',reply)||[0,1.10,1.34]);
  origin.copy(b>=0?hit:guard);flash.position.copy(origin);flash.quaternion.copy(camera.quaternion);
  flash.scale.setScalar(b>=0?.62+b*1.12:.45+a*.70);
  sparkU.phase.value=clamp((b>=0?b:a)/.23);sparkU.strength.value=impact;sparkU.warm.value=b>=0?1:0;flash.visible=impact>.005;
  fragments=0;
  if(!reduced&&b>=0&&b<.35){
   const from=ports.rapierAt?.(reply.time-.044)?.tip,to=ports.rapierAt?.(reply.time+.055)?.tip;
   if(from&&to){heading.fromArray(to).sub(p.fromArray(from));if(heading.lengthSq()<.005)heading.copy(axis);else heading.normalize();}
   else heading.copy(axis);
   // Needle-like, warm fragments shear away from the actual physical reply.
   flank.crossVectors(up,heading).normalize();if(flank.lengthSq()<.001)flank.set(1,0,0);
   for(let i=0;i<N;i++){
    const o=(i%5)*.008,d=b-o,life=.20+.041*(i%4);
    if(d<=0||d>=life)continue;
    const k=fragments++,u=d/life,spread=(i/Math.max(1,N-1)-.5);
    p.copy(heading).multiplyScalar(.82).addScaledVector(flank,spread*2.9).addScaledVector(up,.04+.89*Math.sin(i*2.39996)).normalize();
    q.copy(hit).addScaledVector(p,d*(1.73+(i%4)*.83)).addScaledVector(up,-d*d*.88);
    r.copy(q).addScaledVector(p,-(.043+(i%4)*.043)*(1-.66*u));
    s.copy(r).addScaledVector(eye,.010*(1-u)).addScaledVector(flank,.016*(1-u));
    q.toArray(xyz,k*9);r.toArray(xyz,k*9+3);s.toArray(xyz,k*9+6);
    heat.set([pulse(u,0,.12,.43,1)*.92,.17*(1-u),.045],k*3);
   }
  }
  sparks.visible=fragments>0;geometry.setDrawRange(0,fragments*3);
  geometry.attributes.position.needsUpdate=geometry.attributes.heat.needsUpdate=true;
 }
 function canvas(ctx,project,pass){
  if(pass!=='air'||!group.visible)return 0;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';let painted=0;
  const line=(a,b,color,width,strength)=>{
   ctx.globalAlpha=strength;ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();
   ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();painted++;
  };
  if(blade.visible){
   const a=project(base),b=project(tip),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.max(1,Math.hypot(dx,dy)),x=-dy/l,y=dx/l;
   const [start,end]=[[a[0]+dx*.10,a[1]+dy*.10],[a[0]+dx*.98,a[1]+dy*.98]];
   const glow=warm>.43?'#fb8033':'#6deaff',edge=warm>.43?'#fff0bb':'#e0fffc';
   ctx.globalCompositeOperation='lighter';line(start,end,glow,clamp(l*.13,4,14),charge*.26);
   ctx.globalCompositeOperation='source-over';line(start,end,glow,clamp(l*.061,2.4,6.7),charge*.77);
   line(start,end,edge,clamp(l*.022,1.22,2.80),charge*.91);
   if(!reduced){
    ctx.globalCompositeOperation='lighter';ctx.lineWidth=1.45;ctx.globalAlpha=charge*.77;ctx.strokeStyle=glow;
    for(let i=0;i<2;i++){
     ctx.beginPath();for(let j=0;j<=16;j++){
      const m=.13+.81*j/16,off=Math.sin(m*16.-now*10.+i*Math.PI)*Math.sin(Math.PI*m)*clamp(l*.052,2.4,5.7);
      const xx=a[0]+dx*m+x*off,yy=a[1]+dy*m+y*off;if(j)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
     }
     ctx.stroke();painted++;
    }
   }
  }
  if(flash.visible){
   const [x,y]=project(origin),e=project(p.copy(origin).addScaledVector(up,flash.scale.x*.48));
   const width=clamp(Math.abs(y-e[1]),9,80),hot=phase==='release'?'#ff8a2b':'#86f9ff',core=phase==='release'?'#fff3bb':'#dffffc';
   const light=ctx.createRadialGradient(x,y,0,x,y,width);
   light.addColorStop(0,core);light.addColorStop(.21,hot);light.addColorStop(1,'#ffee9d00');
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=impact*.82;ctx.fillStyle=light;
   ctx.fillRect(x-width,y-width,width*2,width*2);painted++;
   const ang=phase==='release'?-.54:.31,dx=Math.cos(ang)*width,dy=Math.sin(ang)*width;
   line([x-dx*.81,y-dy*.81],[x+dx*.93,y+dy*.93],core,2.15,impact*.87);
   line([x+dy*.60,y-dx*.60],[x-dy*.49,y+dx*.49],hot,1.42,impact*.66);
  }
  if(sparks.visible){
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<fragments;i++){
    p.fromArray(xyz,i*9);q.fromArray(xyz,i*9+3);
    const a=project(p),b=project(q),k=heat[i*3];
    line(a,b,i%4===0?'#fffaca':'#ffb34e',i%3===0?2.2:1.24,k*.88);
   }
  }
  ctx.restore();return painted;
 }
 return {draw,canvas,counts:()=>({phase,charge,impact,fragments}),dispose(){parent.remove(group);for(const n of group.children){n.geometry.dispose();n.material.dispose();}}};
}

