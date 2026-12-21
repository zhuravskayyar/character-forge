/* Standalone duel choreography. All FX geometry/shaders are original & procedural.
   World space: actor +Z faces opponent, floor y=0. No gameplay or Forge mutation. */
import {normalizeRank,normalizeOutcome,planDuel} from './duel-rules.mjs?forgeRev=c77d6d6cafff93c833c3';
import {createRapierBarrier} from './duel-barrier.mjs?forgeRev=86b6e53d69bbe0ca13d4';
import {createRiposteFlare} from './riposte-flare.mjs?forgeRev=5252474f487d5cdad3a5';
const TAU=Math.PI*2;
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const frac=x=>x-Math.floor(x);
const rand=(i,s=1)=>frac(Math.sin((i+1)*124.514+s*17.163)*15173.147);
const profiles={
 normal:{pre:.190,post:.105,life:.29,width:.18,surge:.14,charge:.22},
 cut:{pre:.20,post:.135,life:.44,width:.33,surge:.33,charge:.27},
 parry:{pre:.105,post:.067,life:.25,width:.12,surge:.095,charge:.17},
 riposte:{pre:.158,post:.122,life:.36,width:.17,surge:.21,charge:.23},
 finisher:{pre:.29,post:.185,life:.76,width:.64,surge:.80,charge:.40},
 rival:{pre:.17,post:.11,life:.33,width:.22,surge:.19,charge:.22},
 counter:{pre:.19,post:.13,life:.43,width:.32,surge:.30,charge:.26}
};
const copper={ink:[.94,.37,.074],hot:[1,.97,.81]},gold={ink:[1,.70,.16],hot:[1,.98,.84]},ember={ink:[.94,.166,.095],hot:[1,.94,.75]};
const resultText={win:['ПЕРЕМОГА','Кіт виграв двобій'],lose:['ПОРАЗКА','Суперник виграв двобій'],timeout:['НІЧИЯ','Час вийшов']};
export const duelTimeline=planDuel;
const timelines=new Map();
function timeline(rank,outcome){
 const key=normalizeRank(rank)+'/'+normalizeOutcome(outcome);
 if(!timelines.has(key))timelines.set(key,duelTimeline(rank,outcome));
 return timelines.get(key);
}
export function duelistAt(time,rank,outcome){
 const q=timeline(rank,outcome),t=clamp(Number(time)||0,0,q.duration);
 const phase=t===0?'ready':t<q.start?'windup':t<q.finish?'duel':q.result;
 const finished=['win','lose','timeout'].includes(phase);
 const clip=!finished?'cast':q.result==='win'?'victory':q.result==='lose'?'death':'idle';
 const local=finished?t-q.finish:t;
 const latest=[...q.strikes].reverse().find(e=>t>=e.time);
 const elapsed=latest?t-latest.time:10;
 const anticipated=q.strikes.find(e=>e.time>=t-.045&&e.time<=t+.35);
 let targetClip=finished?(q.result==='win'?'death':q.result==='lose'?'victory':'idle'):'idle',targetLocal=finished?t-q.finish:t;
 if(!finished&&latest&&elapsed<.30&&latest.actor==='hero'){
  targetClip='hit';targetLocal=elapsed;
 }else if(!finished&&anticipated?.actor==='rival'){
  targetClip='attack';targetLocal=t-anticipated.time+.40;
 }
 const kick=latest?Math.max(0,1-elapsed/(latest.type==='finisher'?.23:.11))*(latest.type==='parry'?.66:latest.type==='finisher'?1:.34):0;
 return {clip,local,targetClip,targetLocal,targetAttack:targetClip==='attack',phase,duelTimer:clamp(q.end-t,0,q.end-q.start),
  cameraKick:kick,cameraEase:pulse(t,.11,.52,q.finish-.16,q.finish+.60),time:t,duration:q.duration,outcome:q.result,attackAward:phase==='win'?q.award?.amount??null:null,rivalAttackAward:phase==='lose'?q.award?.amount??null:null};
}
const planeVS=`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const impactFS=`
precision highp float;varying vec2 v;uniform float time;uniform float strength;uniform vec3 tint;uniform float mode;
void main(){
 if(mode>2.5){
  vec2 q=vec2(v.x*.94+v.y*.35,-v.x*.35+v.y*.94);
  float blade=exp(-abs(q.y)*25.)*pow(max(0.,1.-abs(q.x)),2.);
  float cross=exp(-abs(q.x)*33.)*pow(max(0.,1.-abs(q.y)),3.);
  float halo=exp(-dot(q,q)*14.);
  vec3 c=mix(tint,vec3(1.,.98,.83),halo*.63);
  gl_FragColor=vec4(c,(blade*.63+cross*.30+halo*.35)*strength);
  return;
 }
 float r=length(v),a=atan(v.y,v.x);float speed=clamp(time*3.1,0.,1.);
 float ray=pow(max(0.,sin(a*9.+cos(a*3.)+time*3.)),23.)*(1.-smoothstep(.2,.98,r));
 float core=exp(-r*r*25.)*(1.-smoothstep(.0,.11,time));
 float flare=exp(-abs(v.y+v.x*.2)*22.)*max(0.,1.-abs(v.x))*exp(-time*12.);
 float rim=1.-smoothstep(.015,.052,abs(r-.11-speed*.74-.022*sin(a*5.+time*6.)));
 vec3 hot=mix(tint,vec3(1.,.98,.83),core*.83);
 float s=(core*.95+ray*.21+flare*.55+rim*.40*(1.-speed)*mode)*strength;
 gl_FragColor=vec4(hot,s*(1.-smoothstep(.91,1.03,r)));
}`;
const shockFS=`
precision highp float;varying vec2 v;uniform float phase;uniform float alpha;uniform float force;uniform vec3 ink;uniform vec3 hot;
void main(){
 vec2 q=vec2(v.x*.92+v.y*.39,-v.x*.39+v.y*.92);q.y*=1.34;
 float a=atan(q.y,q.x),r=length(q);
 float detail=sin(a*17.+phase*7.)*.013+sin(a*29.-phase*4.)*.009;
 float ring=.12+phase*.70+detail;
 float d=r-ring;
 float cut=(1.-smoothstep(.007,.036,abs(d)))*(1.-smoothstep(.55,1.,phase));
 float decay=exp(-19.*abs(d));
 float bursts=.23+.77*pow(.5+.5*cos(a*3.+phase*2.7),2.);
 float shreds=smoothstep(.15,.80,.49+.27*sin(a*12.+phase*11.)+.24*sin(a*23.));
 float lash=(1.-smoothstep(.012,.053,abs(d+.053+sin(a*5.)*.028)))*shreds;
 float center=exp(-r*r*25.)*(1.-smoothstep(0.,.29,phase));
 float rays=exp(-abs(q.y+q.x*.14)*31.)*max(0.,1.-abs(q.x)*1.12)*(1.-smoothstep(.02,.23,phase));
 vec3 c=mix(ink,hot,clamp(cut*.59+center*.31+rays*.69,0.,1.));
 float aout=(cut*.65+decay*.10+lash*.31)*bursts+center*.56+rays*.72;
 gl_FragColor=vec4(c,aout*alpha*(.65+.35*force)*(1.-smoothstep(.90,1.10,r)));
}`;
const ribbonVS=`attribute vec2 shade;attribute float veil;varying vec2 v;varying float fade;void main(){v=shade;fade=veil;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const ribbonFS=`
precision highp float;varying vec2 v;varying float fade;uniform vec3 ink;uniform vec3 hot;uniform float alpha;uniform float soot;uniform float clock;uniform float charged;uniform float fierce;
void main(){
 float x=v.x,y=v.y,fray=.56+.44*sin(24.*x+7.*y+clock*2.7)*sin(53.*x-11.*y-clock*3.1);
 float torn=.56+.27*sin(44.*x-18.*y+clock*4.)+.17*sin(97.*x+39.*y-clock*2.);
 float span=smoothstep(0.,.16,x)*(1.-smoothstep(.88,1.,x));
 float wave=sin(x*21.-clock*4.)*.041+sin(x*49.+clock*2.)*.026;
 float edge=clamp(mix(.77,.50,charged)+wave,.12,.87);
 float filament=exp(-abs(y-edge)*mix(24.,36.,charged));
 float lip=exp(-abs(y-edge+.073)*12.);
 float wake=pow(max(0.,sin(3.14159*y)),1.64);
 if(soot>.5){
   float w=clamp(y+.12*sin(x*23.+clock*2.)+.07*sin(x*59.-clock*3.),0.,1.);
   float ripped=smoothstep(.19,.62,torn+fray*.16+.17*sin(x*22.-clock*4.));
   float tornWake=pow(max(0.,sin(w*3.14159)),.9)*ripped;
   vec3 coal=mix(vec3(.028,.018,.021),vec3(.113,.018,.025),fierce);
   vec3 tint=mix(coal,ink*.68,torn*.68);
   gl_FragColor=vec4(tint,tornWake*(.30+.54*torn)*span*alpha*fade);
 }else{
   vec3 c=mix(ink,hot,clamp(filament*.94+lip*.22+charged*.19,0.,1.));
   float elec=max(0.,1.-abs(y-edge+sin(25.*x-clock*7.)*.14)*22.);
   float core=1.-fierce*(1.-charged)*.55*(1.-smoothstep(.24,.69,torn));
   float split=edge-(.12+.053*sin(x*19.-clock*4.3));
   float peeled=exp(-abs(y-split)*42.)*smoothstep(.20,.79,torn)*smoothstep(.16,.42,x);
   float paint=(filament*.98+lip*.37)*core+fray*wake*(.21+.19*fierce)+elec*(.08+charged*.23)*torn+peeled*(.28+.32*charged);
   c=mix(c,hot,clamp(peeled*(.36+.44*charged),0.,1.));
   gl_FragColor=vec4(c,paint*span*alpha*fade);
 }
}`;
const particleVS=`attribute float size;attribute vec3 tone;attribute vec3 axis;attribute float opacity;
varying vec3 vC;varying float vA;varying vec2 vD;uniform float pixels;void main(){
 vC=tone;vA=opacity;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 vec2 dir=(mat3(viewMatrix)*axis).xy;vD=dot(dir,dir)>.0001?normalize(dir):vec2(1.,0.);
 gl_PointSize=clamp(size*pixels/-p.z,1.,31.);}`;
const particleFS=`precision highp float;varying vec3 vC;varying float vA;varying vec2 vD;
void main(){vec2 q=gl_PointCoord*2.-1.;vec2 a=vec2(dot(q,vD),dot(q,vec2(-vD.y,vD.x)));
 float r=length(vec2(a.x*.90,a.y*3.3));float h=pow(max(0.,1.-r),1.16);
 gl_FragColor=vec4(mix(vC,vec3(1.,.96,.81),h*.61),h*vA);}`;
const bandData=(N=28)=>{
 const points=(N+1)*3,positions=new Float32Array(points*3),shade=new Float32Array(points*2),idx=[];
 for(let i=0;i<N;i++)for(let row=0;row<2;row++){const a=i*3+row,b=a+3;idx.push(a,b,a+1,b,b+1,a+1)}
 return {N,positions,shade,idx};
};
export function createDuelVFX({container,THREE,scene,camera,showLabels=true,showBarrier=true}){
 if(!container||!THREE||!scene||!camera)throw new TypeError('Expected container, THREE scene and camera');
 const uv=()=>new THREE.Vector3(),hero=uv(),foe=uv(),mid=uv(),forward=uv(),side=uv(),up=new THREE.Vector3(0,1,0),tip=uv(),base=uv(),contact=uv(),bladePoint=uv(),p=uv();
 const V=(x)=>({value:x}),F=col=>new THREE.Color(...col),layer=new THREE.Group(),assets=[];
 scene.add(layer);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 const barrier=showBarrier?createRapierBarrier(THREE,camera,scene,{reduced}):null;
 const counterblade=createRiposteFlare(THREE,camera,scene,{reduced});
 let hud=null;
 if(showLabels){
  hud=document.createElement('div');hud.className='puss-duel-hud';hud.setAttribute('aria-hidden','true');
  hud.innerHTML='<div class="puss-duel-caption"><div class="puss-duel-phase"></div><div class="puss-duel-title"></div><div class="puss-duel-sub"></div><div class="puss-duel-meter"><span></span></div><div class="puss-duel-award" hidden><span class="puss-duel-award-title">Бонус до атаки</span><strong></strong></div></div><div class="puss-duel-vignette"></div>';
  container.append(hud);
 }
 const hudTitle=hud?.querySelector('.puss-duel-title'),hudPhase=hud?.querySelector('.puss-duel-phase'),hudSub=hud?.querySelector('.puss-duel-sub'),hudMeter=hud?.querySelector('.puss-duel-meter span');
 const award=hud?.querySelector('.puss-duel-award'),awardValue=hud?.querySelector('.puss-duel-award strong'),awardTitle=hud?.querySelector('.puss-duel-award-title');
 let shownPhase='',shownAward=null;
 const make=(g,vs,fs,u,isPoints=false)=>{
  const m=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,transparent:true,side:THREE.DoubleSide,
    depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const mesh=isPoints?new THREE.Points(g,m):new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;
  layer.add(mesh);assets.push([g,m]);return mesh;
 };
 const makeRibbon=(ash=false,charged=false)=>{
  const {N,positions,shade,idx}=bandData(charged?18:28),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const veil=new Float32Array((N+1)*3).fill(1);
  g.setAttribute('shade',new THREE.BufferAttribute(shade,2).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('veil',new THREE.BufferAttribute(veil,1).setUsage(THREE.DynamicDrawUsage));g.setIndex(idx);
  const u={ink:V(F(copper.ink)),hot:V(F(copper.hot)),alpha:V(0),soot:V(ash?1:0),clock:V(0),charged:V(charged?1:0),fierce:V(0)};
  const mesh=make(g,ribbonVS,ribbonFS,u);
  mesh.renderOrder=ash?2:4;
  if(ash||charged){mesh.material.blending=THREE.NormalBlending;mesh.material.needsUpdate=true;}
  return {g,mesh,u,N,positions,shade,veil};
 };
 const ribbons=[makeRibbon(true),makeRibbon(),makeRibbon(true),makeRibbon()],charge=makeRibbon(false,true);
 const scratchA=uv(),scratchB=uv(),scratchM=uv(),scratchT=uv(),scratchWing=uv(),scratchCenter=uv();
 const sweepCache=new Map(),sampleN=28,turnA=uv(),turnB=uv();
 function splinePoint(out,data,j,u,offset){
  // Non-overshooting cubic smoothing on the real socket samples. The source track
  // is never the draw outline, so rapid physical reversals don't become hard zigs.
  const lo=Math.max(0,j-1)*9+offset,m=j*9+offset,n=(j+1)*9+offset,hi=Math.min(sampleN,j+2)*9+offset;
  const u2=u*u,u3=u*u2,a=(1-u)**3/6,b=(3*u3-6*u2+4)/6,c=(-3*u3+3*u2+3*u+1)/6,d=u3/6;
  return out.set(a*data[lo]+b*data[m]+c*data[n]+d*data[hi],a*data[lo+1]+b*data[m+1]+c*data[n+1]+d*data[hi+1],
   a*data[lo+2]+b*data[m+2]+c*data[n+2]+d*data[hi+2]);
 }
 function strikeSweep(e,kind,key){
  const k=key+'/'+e.time+'/'+e.type;
  if(sweepCache.has(k))return sweepCache.get(k);
  return null;
 }
 function fillSweep(e,kind,key,ports){
  const out=new Float32Array((sampleN+1)*9),fallbackBase=base.toArray(),fallbackTip=tip.toArray();
  for(let i=0;i<=sampleN;i++){
   const h=i/sampleN,when=e.time+lerp(-kind.pre,kind.post,h),sample=ports.rapierAt?.(when);
   const b=sample?.base||fallbackBase,x=sample?.tip||fallbackTip;
   const m=sample?.mid||[(b[0]+x[0])*.5,(b[1]+x[1])*.5,(b[2]+x[2])*.5];
   out.set(b,9*i);out.set(m,9*i+3);out.set(x,9*i+6);
  }
  if(ports.rapierAt){
   if(sweepCache.size>54)sweepCache.clear();
   sweepCache.set(key+'/'+e.time+'/'+e.type,out);
  }
  return out;
 }
 function spanRibbon(r,e,age,t,data,kind){
  const ash=r.u.soot.value===1;
  const life=kind.life*(reduced?.77:ash?1.21:1);
  const alpha=pulse(age,-kind.pre*.74,-kind.pre*.23,.050,life)*(reduced?.65:1);
  if(alpha<.005){r.mesh.visible=false;return;}
  const begin=clamp((age-kind.life+kind.pre)/(kind.pre+kind.post));
  const end=clamp((age+kind.pre)/(kind.pre+kind.post));
  const drift=smooth(.018,life,age),a=styleFor(e),fierce=e.type==='finisher'?1:e.type==='cut'?.25:0;
  if(end-begin<.001){r.mesh.visible=false;return;}
  for(let i=0;i<=r.N;i++){
   const h=i/r.N,f=lerp(begin,end,h)*sampleN,j0=Math.min(sampleN-1,Math.floor(f)),j=j0*9,u=f-j0;
   splinePoint(scratchB,data,j0,u,0);
   splinePoint(scratchM,data,j0,u,3);
   splinePoint(scratchT,data,j0,u,6);
   turnA.fromArray(data,j+6).sub(scratchA.fromArray(data,Math.max(0,j0-2)*9+6)).normalize();
   turnB.fromArray(data,Math.min(sampleN,j0+2)*9+6).sub(scratchA.fromArray(data,j+6)).normalize();
   const reversal=smooth(-.62,.42,turnA.dot(turnB)),safety=lerp(.30,1,reversal);
   if(end<.998&&age>=-kind.pre&&e.actor!=='rival')scratchT.lerp(tip,smooth(.91,1,h));
   scratchWing.subVectors(scratchT,scratchB).normalize();
   if(scratchWing.lengthSq()<.001)scratchWing.copy(forward);
   const scallop=Math.max(0,Math.sin(h*Math.PI))**.77*lerp(1,.27,smooth(.70,1,h));
   const fuzz=.74+.19*Math.sin(h*21.+age*7.)+.07*Math.sin(h*49.-age*8.);
   const width=kind.width*scallop*(.62+fuzz*.42)*(ash?1.56:1)*lerp(1,ash?1.36:.73,drift)*lerp(.58,1,reversal);
   scratchCenter.copy(scratchT).addScaledVector(scratchWing,kind.surge*scallop*(.48+.38*drift)*lerp(.56,1,reversal));
   const fall=ash?-.073-.19*drift:.018;
   const curl=(Math.sin(h*8.1+age*7.4)+.28*Math.sin(h*19.7-age*5.2))*scallop*width*(ash?.60:.26);
   for(let v=0;v<=2;v++){
    const ix=(i*3+v)*3,row=v/2;
    p.copy(scratchCenter).addScaledVector(scratchWing,(row-.78)*width);
    p.addScaledVector(up,(curl+fall*drift)*(1-row*.44));
    p.addScaledVector(side,(ash?-.084:.018)*scallop*(1-row*.50));
    p.toArray(r.positions,ix);
    r.shade[(i*3+v)*2]=h;r.shade[(i*3+v)*2+1]=row;r.veil[i*3+v]=safety;
   }
  }
  r.g.attributes.position.needsUpdate=r.g.attributes.shade.needsUpdate=r.g.attributes.veil.needsUpdate=true;
  r.u.ink.value.setRGB(...a.ink);r.u.hot.value.setRGB(...a.hot);
  r.u.alpha.value=alpha*(ash?(e.type==='finisher'?.96:.69):e.type==='finisher'?1:.86);
  r.u.fierce.value=fierce;r.u.clock.value=t;r.mesh.visible=true;
  r.fierce=fierce;r.age=age;r.kind=e.type;
 }
 function chargeBlade(t,age,e,kind){
  charge.mesh.visible=false;
  if(!kind)return;
  const strength=pulse(age,-kind.charge,-kind.charge*.44,-.039,.044)*(reduced?.47:.77);
  if(strength<.006)return;
  const a=styleFor(e),axis=scratchWing.subVectors(tip,base).normalize();
  const cross=scratchM.subVectors(camera.position,tip).cross(axis).normalize();
  if(cross.lengthSq()<.001)cross.copy(side);
  const R=e.type==='finisher'?.37:e.type==='parry'?.16:e.type==='normal'?.105:.21;
  for(let i=0;i<=charge.N;i++){
   const h=i/charge.N;
   const spine=scratchCenter.copy(base).lerp(tip,.052+.963*h),f=Math.sin(Math.PI*h)**.49;
   const width=R*f*(.60+.40*strength)*(1+.17*Math.sin(h*28.5-t*24.));
   for(let j=0;j<=2;j++){
    const v=j/2,ix=(i*3+j)*3;
    p.copy(spine).addScaledVector(cross,(v-.5)*width+.076*width*Math.sin(h*26.-t*22.));
    p.toArray(charge.positions,ix);charge.shade[(i*3+j)*2]=h;charge.shade[(i*3+j)*2+1]=v;
   }
  }
  charge.g.attributes.position.needsUpdate=charge.g.attributes.shade.needsUpdate=true;
  charge.u.ink.value.setRGB(...a.ink);charge.u.hot.value.setRGB(...(e.type==='finisher'?[1,.77,.71]:a.hot));
  charge.u.alpha.value=strength;charge.u.fierce.value=e.type==='finisher'?1:0;charge.u.clock.value=t;charge.mesh.visible=true;charge.age=age;charge.fierce=charge.u.fierce.value;
 }
 const impacts=Array.from({length:3},()=>{
  const u={time:V(0),strength:V(0),tint:V(F([1,.8,.54])),mode:V(1)},mesh=make(new THREE.PlaneGeometry(1,1),planeVS,impactFS,u);
  mesh.renderOrder=5;return {u,mesh};
 });
 const shocks=Array.from({length:2},()=>{
  const u={phase:V(0),alpha:V(0),force:V(0),ink:V(F(copper.ink)),hot:V(F(copper.hot))};
  const mesh=make(new THREE.PlaneGeometry(1,1),planeVS,shockFS,u);
  mesh.renderOrder=3;
  return {mesh,u};
 });
 const particlesN=60,positions=new Float32Array(particlesN*3),tones=new Float32Array(particlesN*3),opacity=new Float32Array(particlesN),sizes=new Float32Array(particlesN),axes=new Float32Array(particlesN*3);
 const g=new THREE.BufferGeometry();for(const [n,b,dim] of [['position',positions,3],['tone',tones,3],['axis',axes,3],['opacity',opacity,1],['size',sizes,1]])g.setAttribute(n,new THREE.BufferAttribute(b,dim).setUsage(THREE.DynamicDrawUsage));
 const particlesU={pixels:V(200)},particleMesh=make(g,particleVS,particleFS,particlesU,true);particleMesh.renderOrder=6;
 const styleFor=e=>e.type==='parry'?{ink:[.07,.59,.78],hot:[.77,.99,1]}:e.type==='finisher'?ember:e.type==='riposte'?gold:e.type==='normal'?copper:e.type==='counter'?{ink:[.94,.37,.11],hot:[1,.72,.48]}:e.type==='rival'?{ink:[.82,.38,.28],hot:[.98,.82,.62]}:{ink:copper.ink,hot:e.i%2?[1,.92,.79]:[.97,.94,.81]};
 let guardContact,externalContact,canvasVersion=0,behindVersion=-1;
 const eventContact=(e,out)=>{
  const coords=externalContact?.(e.type,e);
  if(coords)return out.fromArray(coords);
  if(e.type==='parry')return guardContact?out.fromArray(guardContact):out.copy(mid).lerp(hero,.36).addScaledVector(up,1.18);
  if(e.actor==='rival')return out.copy(hero).addScaledVector(up,1.14);
  return out.copy(foe).addScaledVector(forward,-.13).addScaledVector(up,e.type==='riposte'?1.10:1.12);
 };
 function draw(time,rank,outcome,ports={}){
  guardContact=ports.parryContact;externalContact=ports.hitContactAt;canvasVersion++;
  const atk=ports.attack,seq=timeline(rank,outcome),s=duelistAt(time,rank,outcome),t=atk?.time??s.time;
  const modeKey=atk?'attack/'+rank+'/'+atk.variant:'duel/'+rank+'/'+seq.result;
  const events=atk?(Number.isFinite(atk.hit)?[{type:'normal',time:atk.hit,i:atk.variant??0}]:[]):seq.strikes;
  hero.fromArray(ports.worldHero||[0,0,0]);foe.fromArray(ports.worldTarget||[0,0,1.47]);mid.copy(hero).lerp(foe,.5);
  forward.copy(foe).sub(hero);forward.y=0;if(forward.lengthSq()<.001)forward.set(0,0,1);else forward.normalize();
  side.crossVectors(up,forward);
  base.fromArray(ports.rapierBase||[hero.x-.15,1,hero.z+.35]);tip.fromArray(ports.rapierTip||[foe.x,1.1,foe.z-.13]);
  barrier?.draw(atk?0:t,atk?null:seq,hero,foe,ports);
  counterblade.draw(atk?0:t,atk?null:seq,ports);
  const active=events.filter(e=>t-e.time>-profiles[e.type].pre*.78&&t-e.time<profiles[e.type].life*1.21);
  const charging=[...events].reverse().find(e=>e.actor!=='rival'&&t>=e.time-profiles[e.type].charge&&t<e.time+.055);
  chargeBlade(t,charging?t-charging.time:0,charging,charging?profiles[charging.type]:null);
  ribbons.forEach(r=>r.mesh.visible=false);impacts.forEach(r=>r.mesh.visible=false);shocks.forEach(r=>r.mesh.visible=false);
  for(let i=0;i<Math.min(active.length,2);i++){
   const e=active[i],age=t-e.time,a=styleFor(e),finish=e.type==='finisher'||e.type==='counter';
   const kind=profiles[e.type],rival=e.actor==='rival',path=rival?ports.rivalRapierAt:ports.rapierAt;
   if(!rival||path){
    const data=strikeSweep(e,kind,modeKey)||fillSweep(e,kind,modeKey,rival?{rapierAt:t=>path(t,e)}:ports);
    spanRibbon(ribbons[i*2],e,age,t,data,kind);spanRibbon(ribbons[i*2+1],e,age,t,data,kind);
   }
   if(age>=0&&!atk){
    const special=e.type==='parry',rip=e.type==='riposte',life=finish?.56:special?.25:rip?.30:.33;
    if(age<life){
     const {mesh,u}=shocks[i],progress=smooth(0,life,age),span=finish?2.45:special?.86:rip?1.13:1.41;
     eventContact(e,mesh.position);mesh.quaternion.copy(camera.quaternion);
     mesh.scale.set(span,span*(rip?.66:1),1);
     u.phase.value=progress;u.force.value=finish?1:special?.46:.64;
     u.alpha.value=(1-smooth(.09,life,age))*(reduced?.45:.88);
     u.ink.value.setRGB(...a.ink);u.hot.value.setRGB(...a.hot);mesh.visible=true;
    }
   }
   const {mesh,u}=impacts[i];if(age>=0&&age<.34){
    eventContact(e,mesh.position);if(e.type==='parry'&&!guardContact&&!externalContact)mesh.position.lerp(tip,.40);
    mesh.quaternion.copy(camera.quaternion);
    const size=(finish?.69:e.type==='parry'?.31:atk?.25:.45)+age*(finish?1.55:1.01);
    mesh.scale.set(size,size,1);u.time.value=age;u.strength.value=(1-smooth(.075,.32,age))*(reduced?.65:finish?.96:e.type==='parry'?.8:.70);u.tint.value.setRGB(...a.hot);u.mode.value=finish?1.4:e.type==='parry'?.91:.58;mesh.visible=true;
   }
  }
  if(!atk&&t>0&&s.phase==='windup'){
   const {mesh,u}=impacts[2];mesh.position.copy(tip);mesh.quaternion.copy(camera.quaternion);mesh.scale.setScalar(.23);
   u.time.value=.035;u.strength.value=pulse(t,.10,.27,.39,.51)*.65;u.tint.value.setRGB(1,.75,.32);u.mode.value=.65;mesh.visible=true;
  }
  const won=!atk&&seq.result==='win'?t-seq.finish:-2;
  const steel=pulse(won,-.17,-.09,.025,.20)+.65*pulse(won,.32,.49,.59,.96);
  bladePoint.copy(base).lerp(tip,lerp(.42,.93,smooth(.32,.69,won)));
  if(steel>.003){
   const {mesh,u}=impacts[2];mesh.position.copy(bladePoint);mesh.quaternion.copy(camera.quaternion);
   mesh.scale.setScalar(reduced?.27:.38);u.time.value=0;u.strength.value=steel*(reduced?.45:.76);
   u.tint.value.setRGB(1,.79,.42);u.mode.value=3;mesh.visible=true;
  }
  let n=0;
  if(!reduced)for(const e of events){
   const age=t-e.time,final=e.type==='finisher'||e.type==='counter',life=final?.51:e.type==='parry'?.38:.30;if(age<0||age>life)continue;
   eventContact(e,contact);const color=styleFor(e).hot,d=final?31:e.type==='parry'?13:atk?8:16;
   for(let j=0;j<d&&n<particlesN;j++,n++){
    const u=j/d,noise=rand(j,e.i),a=(u*TAU+e.i*.61)+noise*.32,velocity=.68+2.1*rand(j,e.i+.32),since=age*(1-.45*age/life);
    const launch=final?.52:e.type==='riposte'?.42:.28;
    scratchWing.subVectors(tip,base).normalize().multiplyScalar(launch).addScaledVector(side,Math.cos(a)*velocity*.77)
      .addScaledVector(up,Math.sin(a)*velocity*.71).addScaledVector(forward,(.16+Math.sin(a*.83))*.43*velocity);
    p.copy(contact).addScaledVector(scratchWing,since).addScaledVector(up,since*.29-age*age*2.2);
    scratchWing.toArray(axes,n*3);
    positions.set([p.x,Math.max(.038,p.y),p.z],n*3);
    sizes[n]=(.030+noise*.076)*(1-.70*age/life)*(final?1.21:1);tones.set(color,n*3);opacity[n]=Math.pow(1-age/life,.73)*(.40+.41*noise);
   }
  }
  if(!reduced){
   const push=(s,y,f,sz,color,alpha,origin)=>{
    if(n>=particlesN)return;
    p.copy(origin).addScaledVector(side,s).addScaledVector(up,y).addScaledVector(forward,f);
    positions.set([p.x,p.y,p.z],n*3);sizes[n]=sz;tones.set(color,n*3);axes.set([s,.24+y,f],n*3);opacity[n++]=alpha;
   };
   if(won>0&&won<.91){
    const count=container.clientWidth<540?12:19;
    for(let i=0;i<count;i++){
     const noise=rand(i,12),life=.39+noise*.33,age=won-(i%6)*.036;
     if(age<=0||age>=life)continue;
     const ang=i*2.39996+age*(1.9+noise*.7),r=(.15+noise*.43)*Math.sin(Math.PI*age/life);
     const lift=.022+age*(.49+noise*.44)-.31*age*age;
     push(Math.cos(ang)*r,lift,Math.sin(ang)*r,.030+noise*.034,[1,.78+noise*.14,.38+noise*.19],
      .72*pulse(age,0,.09,life*.49,life),bladePoint);
    }
   }
  }
  particleMesh.visible=n>0;g.setDrawRange(0,n);Object.values(g.attributes).forEach(a=>a.needsUpdate=true);
  particlesU.pixels.value=Math.max(150,container.clientHeight*.86);
  if(hud){
   hud.dataset.phase=atk?'ready':s.phase;
   hud.style.setProperty('--duel-kick',String(reduced?0:s.cameraKick*.23));
   hud.style.setProperty('--duel-tension',String(s.cameraEase*.29));
   hudMeter.style.transform='scaleX('+clamp(s.duelTimer/(seq.end-seq.start))+')';
   const value=s.attackAward??s.rivalAttackAward;
   const showAward=value!==null&&t>=seq.finish+.14,amount=showAward?value:null;
   const stamp=amount===null?'':s.phase+'/'+amount;
   award.hidden=!showAward;
   if(stamp!==shownAward){
    awardValue.textContent=amount===null?'':'+'+amount;
    awardTitle.textContent=s.phase==='lose'?'Супернику до атаки':'Коту до атаки';shownAward=stamp;
   }
   const label=atk?'ready':s.phase;
   if(shownPhase!==label){
    shownPhase=label;
    const words=label==='ready'?['','','']:label==='windup'?['','Виклик','']:label==='duel'?['','Двобій','']:['Двобій',...(resultText[label]||['',''])];
    hudPhase.textContent=words[0];hudTitle.textContent=words[1];hudSub.textContent=words[2];hud.dataset.cue=label;
   }
  }
  return s;
 }
 // Render the same timestamp/world positions in the non-WebGL viewer. Floor goes under
 // the actors, curves/glints above. Nothing retains paint between replay/seek/reset.
 function canvas(ctx,project,pass){
  const rgb=color=>'rgb('+[color.r,color.g,color.b].map(x=>Math.round(x*255)).join(',')+')';
  let drawn=barrier?.canvas(ctx,project,pass)??0;
  if(pass==='ground')return drawn;
  ctx.save();
  ctx.lineCap=ctx.lineJoin='round';
  if(pass==='air'||pass==='behind'){
   const behind=pass==='behind',split=behind||behindVersion===canvasVersion,drawBulk=behind||!split;
   if(behind)behindVersion=canvasVersion;
   if(drawBulk){
    ctx.globalCompositeOperation='lighter';
    for(const {mesh,u} of shocks)if(mesh.visible){
     const [x,y]=project(mesh.position),d=Math.max(2,mesh.scale.x*container.clientHeight*.178);
     const phase=u.phase.value,r=d*(.12+phase*.73),h=mesh.scale.y/mesh.scale.x;
     const strength=u.alpha.value*(split?1:.58),heat=rgb(u.ink.value),shine=rgb(u.hot.value);
     const loop=(start,finish,width,alpha,c)=>{
      ctx.beginPath();for(let i=0;i<=19;i++){
       const a=lerp(start,finish,i/19),b=(.034*Math.cos(a*12.-phase*5.)+.020*Math.sin(a*21.+phase*8.))*r;
       const xx=x+(r+b)*Math.cos(a),yy=y+(r+b)*Math.sin(a)*h*.62+Math.cos(a)*r*.23;
       if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
      }
      ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
     };
     for(let i=0;i<3;i++){
      const a=i*TAU/3+.33+phase*.57,long=.72+.55*rand(i,18);
      loop(a,a+long,Math.max(2.2,r*.155),strength*.27,heat);
      loop(a+.13,a+long-.07,Math.max(.92,r*.035),strength*.72,shine);
      loop(a+.38,a+long+.27,Math.max(.7,r*.018),strength*.35,heat);
     }
     if(phase<.33){
      const size=d*(.40+phase*.13),gradient=ctx.createRadialGradient(x,y,0,x,y,size);
      gradient.addColorStop(0,shine);gradient.addColorStop(.21,heat);gradient.addColorStop(1,'#ffb06700');
      ctx.globalAlpha=strength*(1-phase/.33)*.84;ctx.fillStyle=gradient;ctx.fillRect(x-size,y-size,size*2,size*2);
      ctx.globalAlpha=strength*(1-phase/.33)*.78;ctx.strokeStyle=shine;ctx.lineWidth=2.2;ctx.beginPath();
      ctx.moveTo(x-size*.87,y+size*.22);ctx.lineTo(x+size*.87,y-size*.22);ctx.stroke();
     }
     drawn++;
    }
   }
   for(const r of [...ribbons,charge])if(r.mesh.visible){
    const ash=r.u.soot.value===1,livingBlade=r.u.charged.value===1;
    const heat=rgb(r.u.ink.value),shine=rgb(r.u.hot.value),strength=r.u.alpha.value,clock=r.u.clock.value;
    const XY=r.canvasXY??(r.canvasXY=new Float32Array((r.N+1)*6));
    if(r.canvasVersion!==canvasVersion){
     for(let i=0;i<=r.N;i++)for(let row=0;row<3;row++){
      const k=(i*3+row)*3;p.fromArray(r.positions,k);const [x,y]=project(p);
      XY[i*6+row*2]=x;XY[i*6+row*2+1]=y;
     }
     r.canvasVersion=canvasVersion;
    }
    const at=(i,v,y=0)=>{
     const k=i*6+(v<.5?0:2)+y;
     return lerp(XY[k],XY[k+2],v<.5?v*2:v*2-1);
    };
    const quad=(i,lo,hi)=>{
     // One local cross-section at a time; successive sweeps can overlap without
     // closing the entire folded path into a single opaque bow-tie.
     ctx.beginPath();ctx.moveTo(at(i,lo),at(i,lo,1));ctx.lineTo(at(i+1,lo),at(i+1,lo,1));
     ctx.lineTo(at(i+1,hi),at(i+1,hi,1));ctx.lineTo(at(i,hi),at(i,hi,1));ctx.closePath();ctx.fill();
    };
    for(let i=0;i<r.N;i++){
     const h=(i+.5)/r.N,fall=Math.sin(Math.PI*h)**.74*(r.veil[i*3]+r.veil[(i+1)*3])*.5;
     const grain=.56+.44*Math.sin(i*1.73+clock*17.)*Math.sin(i*.47-clock*5.);
     const edge=(livingBlade?.52:.76)+Math.sin(h*21.-clock*4.)*.040;
     const coreFade=!livingBlade&&r.fierce>.5?(.46+.54*smooth(.28,.65,grain))*(1-.66*smooth(.08,.38,r.age)):1;
     ctx.globalCompositeOperation='source-over';
     if(ash){
      if(!drawBulk||grain<.18)continue;
      ctx.fillStyle=r.fierce>.5?'#381521':'#382423';
      ctx.globalAlpha=strength*fall*(.15+grain*.34)*(split?1:.48);
      quad(i,.085+grain*.17,.76+grain*.18);
      if(r.fierce>.5&&grain>.46){
       ctx.fillStyle='#8b2422';ctx.globalAlpha=strength*fall*(.065+grain*.29)*(split?1:.36);
       quad(i,.28+grain*.12,.62+grain*.20);
      }
      // Split, sharpened tongues peel off the sheet, not a second outline.
      if(grain>.48&&i%3===0){
       const x=at(i,.28),y=at(i,.28,1),ex=at(i+1,.21),ey=at(i+1,.21,1);
       const dx=at(i,.05)-at(i,.66),dy=at(i,.05,1)-at(i,.66,1);
       const k=(r.fierce>.5?1.35:.70)*(.30+.83*grain)*(.68+smooth(.02,.45,r.age));
       ctx.globalAlpha=strength*fall*(.24+grain*.22)*(split?1:.35);
       ctx.fillStyle=r.fierce>.5?(grain>.80?'#b23328':'#402027'):'#572b22';
       ctx.beginPath();ctx.moveTo(x+dx*k,y+dy*k);ctx.lineTo(ex+dx*k*.52,ey+dy*k*.52);
       ctx.lineTo(ex+dx*k*.85+3,ey+dy*k*.85+1);ctx.lineTo(x+dx*k*1.12,y+dy*k*1.12);ctx.closePath();ctx.fill();
      }
     }else{
      const x=at(i,edge),y=at(i,edge,1),ex=at(i+1,edge),ey=at(i+1,edge,1),d=Math.hypot(ex-x,ey-y);
      if(d<.25||d>67)continue;
      if(drawBulk){
       ctx.fillStyle=heat;
       ctx.globalAlpha=strength*fall*(.08+grain*.11)*(split?1:.68);quad(i,Math.max(0,edge-.49),edge+.09);
       ctx.globalAlpha=strength*fall*(.09+grain*.14)*(split?1:.61);quad(i,edge-.17,edge+.055);
       ctx.globalCompositeOperation='lighter';ctx.strokeStyle=heat;
       ctx.globalAlpha=strength*fall*(.16+grain*.29)*(split?1:.42)*coreFade;
       ctx.lineWidth=livingBlade?6.1:r.fierce>.5?7.4:r.kind==='parry'?4.4:5.7;
       ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
      }
      if(livingBlade&&r.fierce>.5&&(!split||!behind)){
       // source-over tints real white steel instead of just adding white light to it
       ctx.globalCompositeOperation='source-over';ctx.fillStyle='#ff9e85';ctx.globalAlpha=strength*fall*.58;
       quad(i,edge-.22,edge+.22);
      }
      ctx.globalCompositeOperation=livingBlade?'source-over':'lighter';ctx.strokeStyle=shine;
      ctx.globalAlpha=strength*fall*(.42+grain*.40)*(drawBulk?.82:livingBlade?.93:.45)*coreFade;
      ctx.lineWidth=livingBlade?(r.fierce>.5?2.65:1.55):r.fierce>.5?(drawBulk?2.52:1.06):(.70+.48*grain);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
      if(drawBulk&&grain>.52&&i%3!==0){
       ctx.strokeStyle=heat;ctx.globalAlpha=strength*fall*(grain-.30)*.57;ctx.lineWidth=r.fierce>.5?1.90:.95;
       ctx.beginPath();ctx.moveTo(at(i,.26),at(i,.26,1));ctx.lineTo(at(i+1,.43),at(i+1,.43,1));ctx.stroke();
      }
     }
    }
    drawn++;
   }
   if(behind){ctx.restore();return drawn;}
   ctx.globalCompositeOperation='lighter';
   for(const {mesh,u} of impacts)if(mesh.visible){
    const [x,y]=project(mesh.position),r=Math.max(2,mesh.scale.x*container.clientHeight*(split&&u.mode.value<2?.060:.09));
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb(u.tint.value));g.addColorStop(.25,'rgba(215,166,100,.32)');g.addColorStop(1,'rgba(215,166,100,0)');
    ctx.globalAlpha=u.strength.value*.72;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);drawn++;
    if(u.mode.value>2.5){
     ctx.globalAlpha=u.strength.value*.75;ctx.strokeStyle='#ffebb3';ctx.lineWidth=1.2;ctx.beginPath();
     ctx.moveTo(x-r*.69,y+r*.24);ctx.lineTo(x+r*.69,y-r*.24);ctx.moveTo(x-r*.16,y-r*.42);ctx.lineTo(x+r*.16,y+r*.42);ctx.stroke();drawn++;
    }
   }
   if(particleMesh.visible)for(let j=0;j<g.drawRange.count;j++){
    p.fromArray(positions,j*3);const [x,y]=project(p);const r=Math.max(.35,sizes[j]*container.clientHeight*.067);
    ctx.globalAlpha=opacity[j];ctx.fillStyle='rgb('+[tones[j*3],tones[j*3+1],tones[j*3+2]].map(c=>Math.round(c*255)).join(',')+')';
    scratchWing.fromArray(axes,j*3).normalize().multiplyScalar(sizes[j]*1.02).add(p);
    const [ex,ey]=project(scratchWing);
    ctx.beginPath();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=Math.max(.56,r*.67);
    ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();drawn++;
   }
  }
  ctx.restore();return drawn+counterblade.canvas(ctx,project,pass);
 }
 return {draw,canvas,handlesAttackTrails:true,barrierCounts:()=>barrier?.counts(),riposteVisual:()=>counterblade.counts(),dispose(){counterblade.dispose();barrier?.dispose();scene.remove(layer);for(const [g,m] of assets){g.dispose();m.dispose()}hud?.remove();}};
}
