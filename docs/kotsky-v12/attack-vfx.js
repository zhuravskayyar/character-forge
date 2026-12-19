/* Pan Kotsky · visual-only ranged throw family.
 * All paths share the authoritative paw launch and near-face shield contact.
 * Three treatments are silhouettes within one cyclic attack, not skills.
 */
const clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const TAU=Math.PI*2;
const smooth=(a,b,x)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u);};
const fade=(x,start,end)=>1-smooth(start,end,x);
const styles=[
 {key:'low-scoop',bend:.076,lift:.134,kick:-.034,reach:.64,width:.133,tint:['#100a18','#552037','#a74059'],spark:'#e56370'},
 {key:'left-sling',bend:-.335,lift:.146,kick:.017,reach:.68,width:.142,tint:['#110a19','#59203e','#aa475f'],spark:'#e87181'},
 {key:'overhand',bend:.094,lift:.347,kick:.092,reach:.67,width:.138,tint:['#100b18','#562038','#ad4657'],spark:'#ed6870'},
];
const kind=i=>styles[i===1?1:i===2?2:0];
export function attackPoint(out,from,goal,u,variant){
 const s=kind(variant),x=clip(u);
 if(x===0)return out.copy(from);if(x===1)return out.copy(goal);
 const h=Math.sin(Math.PI*x);out.lerpVectors(from,goal,x);
 out.x+=s.bend*h*h*(1+.26*(1-2*x));
 out.y+=h*(s.lift+s.kick*Math.sin(TAU*x));
 return out;
}
function makeStrip(T,scene,count,style,pass,key){
 const g=new T.BufferGeometry(),pts=new Float32Array(count*6),uv=new Float32Array(count*4),idx=[];
 for(let i=0;i<count;i++){
  const u=i/(count-1);uv.set([u,0,u,1],i*4);
  if(i<count-1){const p=i*2;idx.push(p,p+1,p+2,p+1,p+3,p+2);}
 }
 g.setAttribute('position',new T.BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);
 const uniforms={opacity:{value:0},ink:{value:new T.Color()},veil:{value:new T.Color()},
  glint:{value:new T.Color()},seed:{value:style*.39+.73},heat:{value:0},tick:{value:0}};
 const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform vec3 ink,veil,glint;uniform float opacity,seed,heat,tick;
  void main(){
   float flow=tick*13.;
   float drift=.039*sin(v.x*13.-flow+seed)+.033*sin(v.x*29.+flow);
   float d=abs(2.*v.y-1.+drift), edge=smoothstep(.42,1.0,d);
   float tips=smoothstep(0.,.21,v.x)*(1.-smoothstep(.72,1.,v.x));
   float bands=.47+.53*sin(v.x*46.+v.y*7.+seed*8.-flow);
   float grain=.68+.32*sin(v.x*106.+v.y*64.+seed+flow*.71);
   float core=pow(max(0.,1.-d),5.);
   float lace=smoothstep(.27,.95,bands)*core;
   vec3 col=mix(ink,veil,(.26+.60*v.x)*(1.-edge*.57));
   col=mix(col,glint,clamp((lace*(.18+.45*heat)+core*.12)*(.37+.62*v.x),0.,1.));
   gl_FragColor=vec4(col,opacity*tips*(1.-edge)*grain);
  }`
 });
 const mesh=new T.Mesh(g,material);mesh.name='kt-attack-'+key;mesh.frustumCulled=false;mesh.visible=false;
 mesh.renderOrder=pass==='ground'?2:6;scene.add(mesh);
 return {mesh,pts,count,pass,key,uniforms,tint:null};
}
function makeSoul(T,scene){
 const geometry=new T.SphereGeometry(1,22,14),uniforms={tick:{value:0},energy:{value:0},stretch:{value:0},family:{value:0}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 localPoint;
  varying vec3 normalView;
  varying vec3 look;
  uniform float tick,stretch,family;
  void main(){
   vec3 n=normalize(position);
   float rip=.055*sin(n.x*8.+n.z*4.-tick*.84)*sin(n.y*7.+tick*1.10)+.026*sin(n.z*22.+n.y*6.+tick*.7);
   localPoint=n;
   float rear=smoothstep(.04,.91,-n.z),pinch=1.-rear*.50*stretch;
   vec3 form=vec3(n.x*pinch,n.y*pinch,n.z*(1.+rear*.77*stretch));
   form.x+=.17*stretch*rear*sin(tick*.72+n.y*5.);
   form.y-=.13*stretch*rear;
   float flank=sin(atan(n.y,n.x+1e-5)*(family<.5?3.:(family<1.5?2.:5.))+tick*.82+n.z*3.);
   float fold=(.09+.13*rear)*flank*stretch;
   form.xy*=vec2(1.+fold,1.-fold);
   form.y*=mix(1.,family<.5?.92:(family<1.5?.56:1.21),stretch);
   form.z+=stretch*.13*pow(max(0.,n.z),2.)*(1.+.32*flank);
   vec4 p=modelViewMatrix*vec4(form*(1.+rip*(1.+.65*stretch)),1.);
   normalView=normalize(normalMatrix*n);look=-p.xyz;
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec3 localPoint,normalView,look;
  uniform float tick,energy,stretch;
  void main(){
   vec3 p=normalize(localPoint);
   float face=clamp(dot(normalize(normalView),normalize(look)),0.,1.);
   float ripple=sin(p.x*11.+p.y*7.+p.z*6.+tick*.74);
   float broken=.19+.81*smoothstep(-.40,.73,sin(p.x*19.+p.y*11.+p.z*6.-tick*.54));
   float ring=(1.-smoothstep(.19,.62,face))*smoothstep(.015,.125,face)*mix(.82,broken,stretch);
   float fissure=1.-smoothstep(.015,.086,abs(p.x+.37*p.y+.18*sin(p.y*8.-p.z*3.+tick*.6)-.22));
   fissure*=smoothstep(.1,.94,ripple)*smoothstep(.27,.56,face);
   float fleck=smoothstep(.94,.995,sin((p.y-p.z)*23.-tick*.65))*fissure;
   vec3 shadow=vec3(.063,.026,.057);
   shadow+=vec3(.035,.008,.021)*pow(.5+.5*ripple,2.1);
   vec3 glow=mix(shadow,vec3(.79,.069,.175),ring*(.67+.26*ripple));
   glow=mix(glow,vec3(.89,.117,.211),fissure*.64);
   glow=mix(glow,vec3(1.,.80,.77),fleck*.55);
   float fadeTail=1.-stretch*.65*smoothstep(.61,.99,-p.z);
   gl_FragColor=vec4(glow,energy*(.93+.07*ring)*fadeTail);
  }`
 });
 const mesh=new T.Mesh(geometry,material);mesh.name='kt-attack-soul';mesh.visible=false;
 mesh.frustumCulled=false;mesh.renderOrder=8;mesh.userData.kotskyCanvasOwned=true;scene.add(mesh);
 return {mesh,uniforms,direction:new T.Vector3(0,0,1),held:false};
}
export function createAttackVFX(T,scene){
 const ribbon=makeStrip(T,scene,9,0,'air','wake'),under=makeStrip(T,scene,8,1,'air','ghost-wake');
 const soul=makeSoul(T,scene);
 const burstA=makeStrip(T,scene,9,4,'air','impact-a'),burstB=makeStrip(T,scene,8,5,'air','impact-b');
 const scorch=makeStrip(T,scene,9,6,'ground','scorch');
 const strips=[scorch,under,ribbon,burstA,burstB];
 const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
 const uY=new T.Vector3(0,1,0),uX=new T.Vector3(1,0,0),uZ=new T.Vector3(0,0,1);
 const side=new T.Vector3(),up=new T.Vector3(),axis=new T.Vector3(),forward=new T.Vector3();
 const dustCount=36,dust=new T.BufferGeometry(),verts=new Float32Array(dustCount*3),colors=new Float32Array(dustCount*3);
 dust.setAttribute('position',new T.BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage));
 dust.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
 const emberMaterial=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 tint;void main(){tint=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(43./max(.4,-p.z),1.6,4.8);}`,
  fragmentShader:`varying vec3 tint;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,(1.-smoothstep(.11,.5,d))*.84);}`
 });
 const embers=new T.Points(dust,emberMaterial);embers.frustumCulled=false;embers.renderOrder=7;embers.name='kt-attack-embers';embers.visible=false;scene.add(embers);
 const color=new T.Color(),ember=new T.Color(),soot=new T.Color('#3f2847');
 let n=0;
 const spot=(x,y,z,alpha,dusk)=>{
  if(n>=dustCount||alpha<.014)return;
  verts.set([x,y,z],n*3);
  color.copy(ember).lerp(soot,dusk).multiplyScalar(alpha);color.toArray(colors,n*3);n++;
 };
 const put=(r,i,cross,width)=>{
  const j=i*6;r.pts[j]=p.x-cross.x*width;r.pts[j+1]=p.y-cross.y*width;r.pts[j+2]=p.z-cross.z*width;
  r.pts[j+3]=p.x+cross.x*width;r.pts[j+4]=p.y+cross.y*width;r.pts[j+5]=p.z+cross.z*width;
 };
 const show=(r,s,alpha,heat,time)=>{
  r.mesh.visible=alpha>.014;if(!r.mesh.visible)return false;
  const x=r.uniforms;x.opacity.value=alpha;x.heat.value=heat;x.tick.value=time;
  if(r.tint!==s.tint){r.tint=s.tint;x.ink.value.set(s.tint[0]);x.veil.value.set(s.tint[1]);x.glint.value.set(s.tint[2]);}
  r.mesh.geometry.attributes.position.needsUpdate=true;return true;
 };
 function trailPath(r,z,style,ghost,ghostLife=1){
  const u=z.uFlight,reach=style.reach*(ghost?1.18:1),back=Math.max(0,u-reach),dir=z.side;
  const missFade=z.miss?fade(u,.72,1.012):1;
  const pressure=(.27+.73*smooth(.10,.81,u))*missFade;
  if(!show(r,style,(ghost?.38:.73)*pressure*ghostLife,ghost?.04:.27,z.t))return;
  for(let i=0;i<r.count;i++){
   const k=i/(r.count-1),q=back+(u-back)*k;
   z.flightAt(p,q);
   z.flightAt(a,Math.max(0,q-.012));z.flightAt(b,Math.min(1,q+.012));
   d.subVectors(b,a).normalize();
   if(z.variant===1)axis.crossVectors(uY,d).normalize(); // low flat scythe across lane
   else axis.crossVectors(d,uX).normalize(); // scoop/overhand stand up on edge
   if(axis.lengthSq()<.001)axis.copy(uY);
   const stream=Math.sin(Math.PI*k),spread=ghost?1.18:.86;
   p.addScaledVector(axis,(ghost?dir*.055:.010)*stream);
   p.y+=ghost?(.11+style.lift*.27)*stream*Math.sin(Math.PI*(q+.1))+.045*(1-ghostLife):.006;
   p.addScaledVector(axis,Math.sin(k*TAU*(ghost?1.26:.70)+z.t*9)*stream*(ghost?.055:.023));
   const width=style.width*spread*(.01+.99*stream)*(.40+.60*k)*(.55+.45*smooth(.0,.40,u));
   put(r,i,axis,width);
  }
 }
 function projectile(z){
  const u=z.uFlight,missFade=z.miss?fade(u,.70,1.006):1;
  const launch=smooth(0,.134,u),intensity=(.75+.25*launch)*missFade;
  soul.mesh.visible=intensity>.025;if(!soul.mesh.visible)return;
  soul.held=false;soul.direction.copy(forward);soul.uniforms.stretch.value=1;
  soul.mesh.position.copy(z.point);
  soul.mesh.quaternion.setFromUnitVectors(uZ,forward);soul.mesh.rotateZ(.34+u*.81+z.variant*.14);
  const size=(.146+.021*launch)*(z.miss?.57+.43*missFade:1),compression=Math.sin(Math.PI*u);
  soul.mesh.scale.set(size*(.88+.09*compression),size*.87,size*1.09);
  soul.uniforms.energy.value=intensity;soul.uniforms.family.value=z.variant;
  soul.uniforms.tick.value=z.t*14;
 }
 function heldSoul(z){
  const power=z.prime;if(power<.033)return;
  soul.mesh.visible=true;soul.held=true;soul.direction.set(0,0,1);soul.uniforms.stretch.value=0;
  // Hold a tiny, ruby-edged dark seed above the cupped paw before it leaves.
  // The actual projectile anchor remains inactive until the release frame.
  soul.mesh.position.copy(z.hand);soul.mesh.position.y+=.045*power;soul.mesh.position.z+=.049*power;
  soul.mesh.rotation.set(.38+power*.18,-.34+z.variant*.18,power*.67);
  const size=.128*(.37+.63*power);soul.mesh.scale.set(size*.94,size*.89,size*1.04);
  soul.uniforms.energy.value=.81*power;soul.uniforms.family.value=z.variant;soul.uniforms.tick.value=z.t*14;
 }
 function hit(r,z,style,index,ground){
  const delay=ground?.033:index?.027:0,age=z.impactAge-delay;
  const life=ground?.235:index?.181:.157;
  if(age<0||age>=life)return;
  const q=clip(age/life),showUp=ground?smooth(0,.14,q):(.74+.26*smooth(0,.13,q)),spread=smooth(0,.76,q);
  if(!show(r,style,(ground?.26:index?.45:.76)*showUp*fade(q,.30,1),ground?.05:index?.24:.57,z.t))return;
  const dir=z.side,shape=z.variant;
  const A=ground?(shape===1?.43:.34)*(.52+1.04*spread):(shape===1?.35:shape===2?.28:.30)*(.43+.77*spread);
  for(let i=0;i<r.count;i++){
   const k=i/(r.count-1),mid=k*2-1;
   if(ground){
    const phi=(shape===1?1.53:shape===2?2.36:.77)+dir*(mid*.85+index*.17);
    p.set(z.goal.x+Math.sin(phi)*A,.024,z.goal.z-.08+Math.cos(phi)*A);
    axis.set(Math.sin(phi),0,Math.cos(phi));
   }else if(shape===1){
    const phi=(mid*.86+.17*index)*dir;
    p.set(z.goal.x+Math.sin(phi)*A,z.goal.y+.020+index*.11+(1-mid*mid)*.077,z.goal.z-.11+(1-Math.cos(phi))*A);
    axis.copy(uY);
   }else if(shape===2){
    p.set(z.goal.x+dir*(index?-.083:.085)+mid*A*.53,
      z.goal.y+.19-mid*A*.70,z.goal.z-.10-.06*index+mid*.096);
    axis.set(.73,.26,-.38).normalize();
   }else {
    const phi=mid*1.03, y=Math.sin(phi)*A;
    p.set(z.goal.x+dir*(1-Math.cos(phi))*A+.05*index,z.goal.y+y*.62-.07*index,z.goal.z-.12-(1-Math.cos(phi))*A);
    axis.set(.71,0,.70);
   }
   put(r,i,axis,(ground?.023:index?.031:.044)*(.18+.82*Math.sin(Math.PI*k))*(1-.37*q));
  }
 }
 function step(z){
  for(const r of strips)r.mesh.visible=false;soul.mesh.visible=false;n=0;
  if(!z||!Number.isInteger(z.variant)||!z.goal){embers.visible=false;return;}
  const style=kind(z.variant);ember.set(style.spark);
  if(z.shot){
   forward.copy(z.tangent).normalize();if(forward.lengthSq()<.01)forward.copy(uZ);
   side.crossVectors(uY,forward).normalize();if(side.lengthSq()<.01)side.copy(uX);
   up.crossVectors(forward,side).normalize();
   trailPath(ribbon,z,style,false);trailPath(under,z,style,true);
   projectile(z);
   for(let i=0;i<13;i++){
    const f=i/13,q=Math.max(0,z.uFlight-(.03+style.reach*f*.72));z.flightAt(p,q);
    const theta=i*2.399963,span=(.026+f*.092)*(1+.22*Math.sin(z.t*17+i));
    p.addScaledVector(side,Math.cos(theta)*span);
    p.addScaledVector(up,Math.sin(theta)*span*.63);
    spot(p.x,p.y,p.z,(.61+.32*smooth(.32,.83,z.uFlight))*(1-.61*f)*(z.miss?fade(z.uFlight,.73,1.00):1),f*.51);
   }
  }
  if(!z.shot&&!z.miss&&z.impactAge>=0&&z.impactAge<.145){
   // An ash ribbon decays in its last sampled flight positions, rather than
   // following the reset paw or leaving a third post-impact glowing burst.
   const last={...z,uFlight:.99-.15*smooth(0,.145,z.impactAge)};
   trailPath(under,last,style,true,.67*fade(z.impactAge,0,.145));
  }
  if(!z.shot)heldSoul(z);
  if(z.prime>.02)for(let i=0;i<4;i++){
   const a=i*2.399,zf=(.021+i*.011)*(1-z.prime*.33);
   spot(z.hand.x+Math.cos(a)*zf,z.hand.y+Math.sin(a)*zf,z.hand.z-.015,z.prime*.61,i*.09);
  }
  if(!z.miss&&z.impactAge>=0&&z.impactAge<.32){
   hit(burstA,z,style,0,false);hit(burstB,z,style,1,false);hit(scorch,z,style,0,true);
   for(let i=0;i<22;i++){
    const a=i*2.399963,delay=(i%5)*.009,age=z.impactAge-delay;
    const life=.164+(i%6)*.025;if(age<0||age>=life)continue;
    const q=age/life,drift=(.054+q*(i%4)*.103),shape=z.variant;
    const dx=Math.cos(a)*drift*(shape===1?1.47:.85),dy=Math.sin(a)*drift*(shape===2?1.37:.87);
    spot(z.goal.x+dx,z.goal.y+dy+.065*q-.125*q*q,z.goal.z-.055-.181*q+.032*Math.sin(a),(.99-.24*(i%7)/6)*fade(q,.28,1),.17+.59*(i%4)/3);
   }
  }
  dust.attributes.position.needsUpdate=true;dust.attributes.color.needsUpdate=true;
  dust.setDrawRange(0,n);embers.visible=n>0;
 }
 function paint(ctx,project,pass='air'){
  let painted=0;
  for(const r of strips){
   if(!r.mesh.visible||r.pass!==pass)continue;
   const edgeA=[],edgeB=[];for(let i=0;i<r.count;i++){
    const j=i*6,d=r.pts;const a=project(d[j],d[j+1],d[j+2]),b=project(d[j+3],d[j+4],d[j+5]);
    if(!a||!b||a[2]>=1||b[2]>=1)continue;edgeA.push(a);edgeB.push(b);
   }
   if(edgeA.length<2)continue;
   const first=edgeA[0],last=edgeA.at(-1),d=Math.hypot(last[0]-first[0],last[1]-first[1]);
   if(d<1.6)continue;
   const grd=ctx.createLinearGradient(first[0],first[1],last[0],last[1]);
   grd.addColorStop(0,r.tint[0]+'08');grd.addColorStop(.24,r.tint[0]+'e0');
   grd.addColorStop(.53,r.tint[1]);grd.addColorStop(.72,r.uniforms.heat.value>.37?r.tint[2]:r.tint[1]);
   if(r.uniforms.heat.value>.65)grd.addColorStop(.89,r.tint[2]+'e8');
   grd.addColorStop(1,r.tint[1]+'00');
   ctx.save();ctx.globalAlpha=r.uniforms.opacity.value;ctx.fillStyle=grd;
   ctx.beginPath();ctx.moveTo(first[0],first[1]);
   for(const e of edgeA.slice(1))ctx.lineTo(e[0],e[1]);
   for(let i=edgeB.length-1;i>=0;i--)ctx.lineTo(edgeB[i][0],edgeB[i][1]);
   ctx.closePath();ctx.fill();
   if(r.uniforms.heat.value>.61&&d>4){
    ctx.globalAlpha*=.76;ctx.strokeStyle=r.tint[2];ctx.lineWidth=r.key.includes('projectile')?1.44:.96;ctx.lineCap='round';ctx.beginPath();
    for(let i=1;i<edgeA.length-1;i++){
     const x=(edgeA[i][0]+edgeB[i][0])*.5,y=(edgeA[i][1]+edgeB[i][1])*.5;
     if(i===1)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
   }
   ctx.restore();painted++;
  }
  if(pass==='air'&&soul.mesh.visible){
   const m=soul.mesh, pos=m.position, scale=m.scale;
   const o=project(pos.x,pos.y,pos.z),a=project(pos.x+scale.x,pos.y,pos.z),b=project(pos.x,pos.y+scale.y,pos.z),
         c=project(pos.x,pos.y,pos.z+scale.z);
   if(o&&a&&b&&c&&o[2]<1){
    const R=Math.max(2.2,Math.max(Math.hypot(a[0]-o[0],a[1]-o[1]),Math.hypot(b[0]-o[0],b[1]-o[1]),Math.hypot(c[0]-o[0],c[1]-o[1]))),
          x=o[0],y=o[1],t=soul.uniforms.tick.value,held=soul.held;
    const dir=soul.direction,next=project(pos.x+dir.x*.29,pos.y+dir.y*.29,pos.z+dir.z*.29);
    let vx=next?next[0]-x:1,vy=next?next[1]-y:0;
    const len=Math.hypot(vx,vy);if(len<.39){vx=.89;vy=-.45;}else{vx/=len;vy/=len;}
    const p=(u,v)=>[x+R*(u*vx-v*vy),y+R*(u*vy+v*vx)];
    const g=held?ctx.createRadialGradient(x-.10*R,y-.23*R,.10*R,x,y,R*1.03):ctx.createLinearGradient(...p(-1.79,0),...p(1.07,0));
    if(held){g.addColorStop(0,'#1c1020');g.addColorStop(.67,'#120b18');g.addColorStop(.94,'#a7294b');g.addColorStop(1,'#48122d');}
    else{g.addColorStop(0,'#41152410');g.addColorStop(.20,'#4311277a');g.addColorStop(.42,'#2d1022');g.addColorStop(.69,'#120b18');g.addColorStop(.91,'#581b37');g.addColorStop(1,'#df4a60');}
    ctx.save();ctx.globalAlpha=soul.uniforms.energy.value;ctx.fillStyle=g;
    ctx.beginPath();for(let j=0;j<=28;j++){
     const k=j/28*TAU,filament=1+.101*Math.sin(k*4+t*.6)+.076*Math.sin(k*7-t*.85),co=Math.cos(k),aft=Math.max(0,-co);
     const [px,py]=p(co*filament*(held?1:1+.83*aft*aft),Math.sin(k)*filament*(held?.87:.87-.31*aft));
     if(!j)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }ctx.closePath();ctx.fill();
    ctx.strokeStyle=held?'#b8445c':'#d43a59';ctx.lineWidth=Math.max(.60,R*.147);ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(...p(held?-.40:-1.44,.28));ctx.quadraticCurveTo(...p(-.36,.63),...p(.49,.17));ctx.quadraticCurveTo(...p(.86,.06),...p(.91,-.20));ctx.stroke();
    ctx.globalAlpha*=.81;ctx.strokeStyle='#ffb7bd';ctx.lineWidth=Math.max(.43,R*.075);ctx.beginPath();
    ctx.moveTo(...p(.37,.23));ctx.lineTo(...p(.70,.10));ctx.stroke();ctx.restore();painted++;
   }
  }
  return painted;
 }
 return {step,paint,dispose(){for(const r of strips){scene.remove(r.mesh);r.mesh.geometry.dispose();r.mesh.material.dispose();}scene.remove(embers);dust.dispose();emberMaterial.dispose();scene.remove(soul.mesh);soul.mesh.geometry.dispose();soul.mesh.material.dispose();}};
}
