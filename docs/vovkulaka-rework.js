/* VOVKULAKA_BLOODSEEKER_R2 — model, rig, combat choreography, procedural blood shader.
 * All overrides are scoped to vovkulaka. The original viewer remains usable for other heroes.
 * Live combat damage/HP remains the responsibility of the gameplay engine.
 */
(function installBloodseekerVovkulaka(){
'use strict';
if(typeof MODELS==='undefined'||!MODELS.vovkulaka||typeof wolfPose!=='function')return;
const H='vovkulaka', model=MODELS[H], TAU=Math.PI*2;
const sat=x=>Math.max(0,Math.min(1,x));
const bell=x=>Math.sin(Math.PI*sat(x));
const line=(a,b,u)=>a+(b-a)*u;
const nowVersion='BLOODSEEKER_R2';

// Sculpture: retain the original distinctive wolf face and gear, but taper the oversized
// forearms and make the star silhouettes different even with VFX disabled.
if(!model.parts.some(p=>p.n==='BSR2_CrestRoot')){
 const parts=model.parts;
 for(const p of parts){
  if(p.n==='RForearm'||p.n==='LForearm'){p.s=[.81,.80,.94];p.c[1]-=.04;}
  if(p.n==='RForearm2'||p.n==='LForearm2'){p.s=[.76,.81,.94];p.c[1]+=.04;}
 }
 const add=(n,j,c,s,col,st=[1,3],em=0)=>parts.push({n,j,c,s,col,st,em});
 const grey='#3b434f', slate='#5a6573', fur='#79818d', shadow='#29313c';
 const bone='#e0d4bd', wine='#9f292f', ruby='#f34342', ember='#f48d5c';
 add('BSR2_CrestRoot','Head',[0,1.68,-.46],[.72,.38,.48],shadow);
 for(let i=0;i<5;i++){
  const x=(i-2)*.34, z=-.62-Math.abs(i-2)*.06;
  add('BSR2_Crest'+i,'Head',[x,1.93+(2-Math.abs(i-2))*.10,z],[.26,.46+(2-Math.abs(i-2))*.13,.37],i%2?shadow:grey);
 }
 for(const side of [-1,1]){
  const h=side<0?'R':'L',cx=side*.83;
  // Layered cheek fur and expressive angled brow masses.
  for(let i=0;i<4;i++)add('BSR2_Cheek'+h+i,'Head',[cx+side*i*.10,.54-i*.13,.36-i*.13],[.28,.25,.44],i%2?grey:slate);
  add('BSR2_Brow'+h,'Head',[side*.49,1.27,.83],[.64,.15,.23],shadow);
  add('BSR2_JawAngle'+h,'Head',[side*.40,.37,.57],[.28,.28,.59],grey);
  // A sculpted shoulder shoulder/arm transition: no isolated cylindrical arm.
  add('BSR2_Deltoid'+h,h+'UpperArm',[-side*.08,-.14,.12],[.99,.74,.96],grey);
  for(let i=0;i<4;i++){
   add('BSR2_ShoulderFur'+h+i,h+'UpperArm',[side*(.42+.04*i),-.09-.21*i,.01-.02*i],[.19,.25,.48],i%2?shadow:slate);
   add('BSR2_ForearmTuft'+h+i,h+'LowerArm',[side*(.32+.045*i),-.48-.23*i,-.23],[.21,.34,.34],i%2?grey:shadow);
  }
  add('BSR2_WristFur'+h,h+'LowerArm',[0,-1.47,-.02],[.82,.38,.82],grey);
  add('BSR2_RedVein'+h,h+'LowerArm',[side*.19,-.98,.49],[.09,.61,.09],wine,[2,3],2);
  add('BSR2_BloodCore'+h,h+'LowerArm',[side*.18,-1.41,.5],[.13,.20,.09],ruby,[3,3],2);
  // ★2: raised ridge/shoulder plates and heavy dread-hunter cuffs.
  add('BSR2_ShoulderArmor'+h,h+'UpperArm',[0,-.08,-.18],[1.16,.33,.79],shadow,[2,3]);
  add('BSR2_ShoulderRidge'+h,h+'UpperArm',[0,.12,-.12],[.93,.19,.64],bone,[2,3]);
  add('BSR2_WristCuff'+h,h+'LowerArm',[0,-1.23,.02],[1.05,.21,1.04],grey,[2,3]);
  add('BSR2_CuffGem'+h,h+'LowerArm',[0,-1.21,.57],[.23,.14,.08],wine,[2,3],2);
  // ★3: bone spikes grow out of the armor and crimson veins become bright.
  for(let i=0;i<3;i++)add('BSR2_BoneSpur'+h+i,h+'UpperArm',[side*(i-1)*.31,.30+i*.09,-.22],[.17,.43+i*.10,.25],bone,[3,3]);
  for(let i=0;i<4;i++)add('BSR2_KnuckleRune'+h+i,h+'LowerArm',[(i-1.5)*.24,-1.93,.55],[.13,.11,.08],ruby,[3,3],2);
  add('BSR2_AnkleTuft'+h,h+'LowerLeg',[side*.22,-.96,-.24],[.24,.39,.39],grey);
  add('BSR2_HeelSpur'+h,h+'Foot',[side*.43,-.14,-.38],[.20,.34,.33],shadow,[2,3]);
 }
 // Segmented mane and star-specific supernatural collar, all anchored to the torso.
 for(let i=0;i<9;i++){
  let a=(i/8-.5)*Math.PI*1.12,x=Math.sin(a)*1.24,z=-.56-Math.cos(a)*.37;
  add('BSR2_ManeSpike'+i,'UpperTorso',[x,2.25-Math.abs(x)*.27,z],[.24,.45+Math.cos(a)*.20,.37],i%2?grey:shadow);
 }
 for(let i=0;i<6;i++){
  let a=i/6*TAU;
  add('BSR2_Ridge'+i,'UpperTorso',[Math.sin(a)*.92,1.18+Math.cos(a)*.28,-.89],[.24,.28,.29],grey,[2,3]);
 }
 add('BSR2_MoonCollar','UpperTorso',[0,2.40,-.35],[1.58,.22,1.13],bone,[3,3]);
 for(let i=0;i<5;i++)add('BSR2_CrownBone'+i,'Head',[(i-2)*.37,2.24+.25*(2-Math.abs(i-2)),-.36],[.18,.41+.12*(2-Math.abs(i-2)),.24],bone,[3,3]);
 add('BSR2_CrownHeart','Head',[0,2.51,.02],[.24,.18,.12],ruby,[3,3],2);
 for(let i=0;i<6;i++)add('BSR2_BackBlood'+i,'UpperTorso',[(i%2?1:-1)*(.25+.14*i),1.96-i*.27,-1.025],[.12,.33,.075],i%2?wine:ruby,[3,3],2);
 model.meta=model.meta||{};
 model.meta.vovkulakaRework=nowVersion;
}
// A material shader: light only the blood channels, avoiding neon-painted body outlines.
if(typeof MV_VS==='string'&&typeof MV_FS==='string'&&!MV_FS.includes('uVovBlood')){
 MV_VS=MV_VS.replace('varying vec3 vN;','varying vec3 vN; varying vec3 vVovWorld;')
   .replace('vN = mat3(uWorld) * aNor;','vN = mat3(uWorld) * aNor; vVovWorld=w.xyz;');
 MV_FS=MV_FS.replace('uniform vec3 uFlash;','uniform vec3 uFlash; uniform float uVovBlood; uniform float uVovTime; varying vec3 vVovWorld;')
   .replace('vec3 em = min(uColor*1.15', 'float pulse=0.56+0.44*sin(uVovTime*6.6-vVovWorld.y*1.5);'+
   ' float vein=max(0.0,uColor.r-uColor.g*.85-uColor.b*.75);'+
   ' float flow=.55+.45*sin(vVovWorld.y*9.0+vVovWorld.x*6.0-uVovTime*8.0);'+
   ' lit+=vec3(.30,.017,.024)*pulse*flow*clamp(vein*3.2,0.0,1.0)*uVovBlood;'+
   ' vec3 em = min(uColor*1.15');
 const originalDraw=DomViewer.prototype._draw;
 DomViewer.prototype._draw=function(){
  let gl=this.gl;
  if(this._vovShaderProgram!==this.pr){
   this._vovShaderProgram=this.pr;
   this._vovBloodLoc=gl.getUniformLocation(this.pr,'uVovBlood');
   this._vovTimeLoc=gl.getUniformLocation(this.pr,'uVovTime');
  }
  if(this._vovBloodLoc)gl.uniform1f(this._vovBloodLoc,this.model.meta?.vovkulakaRework===nowVersion?1:0);
  if(this._vovTimeLoc)gl.uniform1f(this._vovTimeLoc,this.amb||0);
  return originalDraw.apply(this,arguments);
 };
}

const oldPose=wolfPose, oldEffects=wolfEffects, oldDuration=clipDuration, oldLoad=load, oldDistance=trainingDistance;
const oldTravel=wolfTravel, oldTimeline=syncTimeline;
const key=(t,frames)=>KF(t,frames), P=n=>viewer.pose[viewer.jidx[n]];
const spline=(t,at=.15,hit=.265,tail=.50,end=.66)=>({
 wind:key(t,[[0,0],[at,1],[hit-.045,1],[hit,0],[end,0]]),
 snap:key(t,[[0,0],[hit-.075,0],[hit,1],[hit+.09,.72],[tail,.12],[end,0]]),
 recover:key(t,[[0,0],[hit,0],[hit+.10,1],[tail,.38],[end,0]])
});
function strokePose(hand,t,at,hit,twist){
 const A=P(hand+'UpperArm'),F=P(hand+'LowerArm'), k=spline(t,at,hit);
 let sign=hand==='R'?-1:1;
 A.r[0]+=-72*k.wind+43*k.snap+7*k.recover;
 A.r[1]+=sign*(-25*k.wind+36*k.snap);
 A.r[2]+=sign*(-31*k.wind+19*k.snap);
 F.r[0]+=43*k.wind-29*k.snap;
 F.r[2]+=sign*(12*k.wind-6*k.snap);
 P('UpperTorso').r[1]+=twist*(-20*k.wind+23*k.snap);
 P('Head').r[1]+=twist*8*k.snap;
 P('Root').t[2]+=-.13*k.wind+.35*k.snap;
 return k;
}
wolfPose=function bloodWolfPose(t){
 if(id!==H)return oldPose(t);
 const action=clip,J=P;
 viewer.amb=t;
 // Existing named joint rig still drives death, idle, walk, hit, stun and knock.
 viewer._sample(action==='attack'||action==='cast'?'idle':action,t,viewer.pose);
 const root=J('Root'),chest=J('UpperTorso'),head=J('Head'),jaw=J('WolfJaw'),tail=J('Tail');
 if(action==='attack'){
  const v=((viewer.atk||0)%3+3)%3;
  if(v===0)strokePose('R',t,.135,.257,1);
  if(v===1)strokePose('L',t,.105,.271,-1);
  if(v===2){
   strokePose('R',t,.100,.246,1);
   const b=key(t,[[0,0],[.22,0],[.31,1],[.41,.92],[.54,.18],[.66,0]]);
   const a=J('LUpperArm'),f=J('LLowerArm');
   a.r[0]+=-91*b+10*key(t,[[0,0],[.39,0],[.45,1],[.66,0]]);
   a.r[1]+=33*b; a.r[2]-=26*b;f.r[0]+=34*b;
   chest.r[1]-=22*b;root.t[2]+=.28*b;
   head.r[0]-=13*b;
  }
  const impact=key(t,[[0,0],[.17,0],[.27,1],[.38,.42],[.53,0],[.66,0]]);
  root.t[1]-=.12*impact; chest.r[0]+=13*impact;head.r[0]-=10*impact;
  jaw.r[0]=4+17*impact+(v===2?10*key(t,[[0,0],[.30,0],[.43,1],[.52,0],[.66,0]]):0);
  tail.r[1]+=Math.sin(t*16)*15*impact;
 }else if(action==='cast'){
  // Blood Hunt: scent / pulse / threatening double rake, no forced jump or teleport.
  const scent=key(t,[[0,0],[.10,.5],[.34,1],[.56,1],[.73,0],[2.30,0]]);
  const roar=key(t,[[0,0],[.35,0],[.55,.9],[.71,1],[.91,0],[2.30,0]]);
  const surge=key(t,[[0,0],[.72,0],[.93,1],[1.14,.65],[1.46,0],[2.30,0]]);
  root.t[1]-=.35*scent+.12*surge;root.t[2]+=.25*surge;
  chest.r[0]+=17*scent-18*roar+13*surge;
  head.r[0]-=19*scent+24*roar-12*surge;
  jaw.r[0]=3+44*roar+16*surge;
  head.r[2]+=Math.sin(t*27)*2.7*roar;
  for(const hand of ['R','L']){
   const side=hand==='R'?-1:1,A=J(hand+'UpperArm'),F=J(hand+'LowerArm');
   A.r[2]+=side*(-17*scent-32*roar);
   A.r[0]+=-17*scent-26*roar;
   F.r[0]+=19*scent+12*roar;
  }
  const h1=key(t,[[0,0],[.86,0],[.97,1],[1.14,.35],[1.30,0],[2.30,0]]);
  const h2=key(t,[[0,0],[1.07,0],[1.28,1],[1.44,.45],[1.65,0],[2.30,0]]);
  J('RUpperArm').r[0]-=58*h1; J('RLowerArm').r[0]+=22*h1;
  J('LUpperArm').r[0]-=70*h2; J('LLowerArm').r[0]+=28*h2;
  chest.r[1]+=15*h1-21*h2;
  tail.r[1]+=22*Math.sin(t*7)*scent+14*Math.sin(t*16)*surge;
 }else if(action==='idle'){
  jaw.r[0]=3+2*Math.sin(t*2.7);
  head.r[0]+=-2.5*Math.sin(t*1.15);
  tail.r[1]+=5*Math.sin(t*2.3);
 }else if(action==='walk'){
  jaw.r[0]=5;chest.r[0]+=4;head.r[0]-=3;
 }else if(action==='victory'){
  jaw.r[0]=key(t,[[0,0],[.55,0],[1.0,38],[1.62,26],[2.4,0]]);
 }else if(action==='hit'){
  jaw.r[0]=key(t,[[0,3],[.08,18],[.29,5],[.45,3]]);
 }else jaw.r[0]=action==='death'?16:3;
 // Keep realistic hinges at extremes and avoid the inside-out joint flips of the old leap.
 for(const side of ['R','L']){
  const A=J(side+'UpperArm'),F=J(side+'LowerArm');
  A.r[0]=Math.max(-120,Math.min(86,A.r[0]));
  F.r[0]=Math.max(-72,Math.min(88,F.r[0]));
 }
 viewer._fk(0);
};
wolfTravel=function(t){return id===H?0:oldTravel(t)};
clipDuration=function(){return id===H&&clip==='cast'?2.3:oldDuration()};
trainingDistance=function(){
 if(id!==H)return oldDistance();
 if(training.preset==='custom')return training.distance;
 return training.preset==='far'?7.5:training.preset==='near'?2.8:3.3;
};
syncTimeline=function(){
 oldTimeline();
 if(id!==H||clip!=='cast')return;
 const phase=clock<.35?'ВИСТЕЖУВАННЯ':clock<.83?'КРИВАВИЙ РИК':clock<1.50?'КІГТІ / ПОСИЛЕННЯ':clock<1.8?'ЗАГРОЗА':'ПОВЕРНЕННЯ ДО СТІЙКИ';
 const label=document.getElementById('phase');
 if(label)label.textContent='КАДР '+Math.round(clock*60)+' / '+Math.round(clipDuration()*60)+' · '+phase;
};
// Base particle system: only release/contact accents. Detailed smooth FX live in forgeVfxV2.
wolfEffects=function(){
 if(id!==H)return oldEffects();
 const t=clock;
 if(clip==='attack'&&t>.22&&t<.38){
  const c=viewer.W[viewer.jidx[(viewer.atk===1?'L':'R')+'LowerArm']];
  if(c){const p=vfxPoint(c,0,-2.36,.51);vfxP(p,.12,'#e74b43',0);}
 }
 if(clip==='cast'){
  const rise=bell((t-.35)/.60);
  if(rise>.01){
   const Hm=viewer.W[viewer.jidx.Head];
   const p=vfxPoint(Hm,0,.49,1.56);
   vfxP(p,.11*rise,'#cf3a41',0);
  }
 }
};
// Material preparation on each load and original native model retention.
load=function(n){
 if(n===H) {
  info[H].q='Криваве полювання';
  info[H].qt='Пасивне загострення чуття до поранених ворогів. Анімація Q демонструє мисливський рик і серію кігтьових ударів без стрибка.';
  info[H].p='Жага крові';
  info[H].pt='Прискорює удари по поранених ворогах і відновлює HP після добивання.';
  info[H].e2='Сильніша жага крові';
  info[H].e3='Лікується також від загибелі ворогів поруч';
  info[H].notes='Bloodseeker rework R2: нові анімації кігтів, кістяні та хутряні силуети ★1–★3, пульсуючий шейдер прожилок. Повні події пасивки — через окрему QA-логіку; кузня не є симулятором бойового HP.';
 }
 const result=oldLoad(n);
 if(n===H&&viewer){viewer.atk=0;viewer.atkUsed=false;window.vovkulakaR2LastLoad={parts:viewer.parts.length,joints:viewer.J.length,backend,version:nowVersion};}
 return result;
};
// Smooth, budget-capped layered VFX for the late-installed existing forgeVfxV2 profile.
window.vovkulakaV9FX=function(f){
 if(f.id!==H)return;
 const t=f.t,star=f.star,cast=f.clip==='cast';
 const palette=['#772331','#e33b43','#ffc2a4'];
 const glow=(p,r,c,a)=>{if(p)f.glow(p,r,c,a)};
 const ribbon=(p,w,c,a)=>{if(p.every(Boolean))f.ribbon(p,w,c,a)};
 const J=(side,y=-2.44,z=.50)=>f.joint(side+'LowerArm',0,y,z);
 const phase=(t,a,b)=>bell((t-a)/(b-a));
 const samples=(hand,at)=>clawPositions(Math.max(0,at),[hand])[0];
 const claw=(hand,k)=>{
  const raw=samples(hand,t),earlier=samples(hand,t-.085);
  if(!raw||!earlier)return;
  for(let i=0;i<4;i++){
   const p=raw[i],q=earlier[i];
   glow(p,.16+star*.028,palette[1],.57*k);
   if(i%2===0)ribbon([q,[line(q[0],p[0],.55),line(q[1],p[1],.55)+.05,line(q[2],p[2],.55)],p],.077+star*.012,palette[1],.88*k);
  }
 };
 if(f.clip==='attack'){
  const v=((viewer.atk||0)%3+3)%3,hit=phase(t,.155,.38);
  if(hit>.02){
   const hands=v===2?['R','L']:[v===1?'L':'R'];
   for(const hand of hands)claw(hand,hit);
   const chest=f.joint('UpperTorso',0,1.1,.78);
   glow(chest,.34+star*.05,'#b32336',.20*hit);
  }
  if(v===2){const h2=phase(t,.32,.54);if(h2>.02)claw('L',h2);}
  return;
 }
 if(f.clip==='cast'){
  const head=f.joint('Head',0,.49,1.56),heart=f.joint('UpperTorso',0,1.43,.93);
  const howl=phase(t,.37,.95),scent=phase(t,.08,.72);
  glow(head,.47+star*.13,'#dc3443',.48*howl);
  glow(heart,.68+star*.18,'#8e1c32',.22*scent);
  if(howl>.02&&head){
   for(let j=0;j<3;j++){
    const u=j/3, a=t*3.7+j*TAU/3,r=.33+howl*.46;
    const arc=[];
    for(let i=0;i<=7;i++){const q=i/7*1.6-.8+Math.sin(a)*.2;arc.push([head[0]+Math.cos(q+a)*r,head[1]+Math.sin(q)*(.17+.34*howl)+u*.14,head[2]+.16+u*.36]);}
    ribbon(arc,.049+star*.008,j===1?'#ff8b79':'#d83144',howl*.43);
   }
  }
  const slash1=phase(t,.90,1.20),slash2=phase(t,1.16,1.51);
  if(slash1>.02)claw('R',slash1);
  if(slash2>.02)claw('L',slash2);
  const fade=phase(t,1.30,2.25),tail=f.joint('Tail',0,-.9,-1.3);
  glow(tail,.38+star*.11,'#aa2a39',fade*.32);
  if(t>1.18&&t<2.1&&heart) {
   for(let k=0;k<4;k++){
    const a=TAU*k/4+t*2.8,r=.35+.14*Math.sin(t*4+k);
    const p=[heart[0]+Math.cos(a)*r,heart[1]+Math.sin(a*1.3)*.33,heart[2]-.16];
    glow(p,.13,'#c63a42',fade*.30);
   }
  }
 }
};
// Three.js default renderer: procedurally animate blood grooves in the batched model
// without per-frame materials/geometry allocation. Uses the same red masks as WebGL.
window.vovkulakaR2ThreeMaterial=function(material){
 if(!material||id!==H)return;
 material.onBeforeCompile=function(shader){
  shader.uniforms.uBloodTime={value:0};
  shader.vertexShader=shader.vertexShader.replace('void main() {',
   'varying vec3 vBloodLocal; void main() {')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vBloodLocal = position;');
  shader.fragmentShader=shader.fragmentShader.replace('void main() {',
   'uniform float uBloodTime; varying vec3 vBloodLocal; void main() {')
   .replace('#include <color_fragment>',
    '#include <color_fragment>\n'+
    ' float crimson=max(0.0,diffuseColor.r-diffuseColor.g*.85-diffuseColor.b*.75);\n'+
    ' float bloodFlow=.56+.44*sin(uBloodTime*6.6+vBloodLocal.y*11.0+vBloodLocal.x*4.0);\n'+
    ' diffuseColor.rgb+=vec3(.30,.017,.024)*bloodFlow*clamp(crimson*3.2,0.0,1.0);');
  material.userData.bloodseekerShader=shader;
 };
 material.customProgramCacheKey=()=>nowVersion;
 material.needsUpdate=true;
};
window.vovkulakaR2ThreeFrame=function(batch,items,time){
 if(id!==H||!batch)return;
 const shader=batch.solid?.material?.userData?.bloodseekerShader;
 if(shader?.uniforms?.uBloodTime)shader.uniforms.uBloodTime.value=time;
 // Independent pulsation of physical rune plates; light and geometry stay attached to the rig.
 for(let i=0;i<viewer.parts.length;i++){
  const p=viewer.parts[i],o=items[i];
  if(o&&p.em===2&&p.st[0]<=star&&star<=p.st[1]&&model.parts[i]?.n?.startsWith('BSR2_'))
   o.material.emissiveIntensity=.60+.55*(.5+.5*Math.sin(time*6.4+p.ph));
 }
};
window.vovkulakaR2QA={
 version:nowVersion, model:()=>MODELS[H], verify:()=>{
  const forms=[1,2,3].map(st=>model.parts.filter(p=>p.st[0]<=st&&st<=p.st[1]).length);
  return {version:nowVersion,parts:model.parts.length,joints:model.joints.length,forms,clawVariants:3,castDuration:2.3,
    vfxRegistered:window.forgeVfxV2?.ids?.().includes(H),hasBloodShader:MV_FS.includes('uVovBlood')};
 },
 pose: t=>wolfPose(t),
 sampleVfx: t=>{const before=clock;clock=t;try{return window.forgeVfxV2?.sample([])}finally{clock=before;}}
};
if(id===H)load(H);
})();
