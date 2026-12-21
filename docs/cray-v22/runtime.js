/* Forge Crayfish V22 scoped adapter, lifted from accepted 7f74e57. */
;(()=>{
let initialized=false;
function sandKingCrayfish(){
'use strict';
const H='crayfish',model=MODELS[H],data=info[H],legacyPose=crayPose,legacyIK=crayFootIK;
const E=x=>forgeEase(clamp(x,0,1)),C=x=>clamp(x,0,1),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),wave=x=>Math.sin(Math.PI*C(x))**2;
const N=10,L=.235,tailNames=Array.from({length:N},(_,i)=>'Tail'+i);
model.parts=model.parts.filter(p=>!/^Tail\d+$|^Fan$/.test(p.j));
model.joints=model.joints.filter(j=>!/^Tail\d+$|^Fan$/.test(j.n));
for(let i=0;i<N;i++){const j=tailNames[i];model.joints.push({n:j,p:i?tailNames[i-1]:'Body',t:i?[0,0,-L]:[0,-.015,-.58],q:[0,0,0,1],br:[0,0,0]});}
model.joints.push({n:'Fan',p:tailNames[N-1],t:[0,0,-L],q:[0,0,0,1],br:[0,0,0]});
// Modern sculpt supplies every visible voxel; no procedural V5 fallback geometry.
Object.assign(data,{q:'Підземний прорив (Burrowstrike)',qt:'Заривається, проривається крізь ворогів на лінії та підкидає їх. Магічна шкода 1.8 ATK × сила заклять, оглушення 1.1/1.3/1.5 с; накладає їдку отруту. Прототип дальності 5.2 сценічних одиниць.',p:'Їдка отрута (Caustic Finale)',pt:'«Як укушу, то буде знак». Успішна автоатака або Q залишає слід укусу на цілі на 3.5 с; повторне влучання оновлює тривалість. Позначена ціль має −15/20/25% швидкості атаки. При смерті — магічний вибух 1.2 ATK у радіусі 1 клітини, без рекурсивних вибухів.',e2:'Посилює сповільнення й оглушення прориву.',e3:'Епіцентр: три сейсмічні імпульси після виходу з землі; кожен 0.45 ATK магічної шкоди, радіус 2 клітини. Не накладають повторно отруту.',notes:'Sand King V5 · Рак із коротким широким 10-сегментним черевцем і плоским віялом, ліва клешня → права клешня → хвіст, 8 опорних лап, підземний рух, Caustic Finale та Епіцентр. Числа прототипні; існуючі базові характеристики, клас, ціна та ID збережені. Стенд демонструє події, не є повним рушієм автобою.'});
model.meta={...(model.meta||{}),id:H,archetype:'Sand King (Underlords) + Epicenter (Chees ★3)',version:'sandking-v5',tailSegments:N,tailLinkLength:L,attackCycle:['ClawL','ClawR','Fan'],skills:{q:{id:'burrowstrike',damageATK:1.8,stun:[1.1,1.3,1.5],rangePreview:5.2,poison:true},p:{id:'caustic_finale',duration:3.5,attackSpeedReduction:[.15,.20,.25],deathDamageATK:1.2,radiusCells:1,recursive:false},star3:{id:'epicenter',pulses:3,damageATK:.45,radiusCells:2,poison:false}}};
let cache=null,deathDemo=false,deathRequest=false,poisonMark=null;
const V=()=>((attackIndex||0)%3+3)%3;
const tailAttack=()=>V()===2,clawSide=()=>V()===0?'L':'R';
craySide=clawSide;
crayDuration=function(){return ({idle:3.2,walk:.88,attack:deathDemo?2.45:1.20,cast:training.enabled?4.65:star===3?3.9:2.55,hit:.56,death:2.35,victory:2.75,stun:1.65,knock:1.05,jump:1.05})[clip]||1.2;};
crayDistance=function(){return training.preset==='auto'?(clip==='cast'?2.85:2.25):training.preset==='near'?1.85:training.preset==='far'?9.5:training.distance;};
function crossing(z,goal){let lo=0,hi=1;for(let i=0;i<20;i++){let mid=(lo+hi)/2;if(E(mid)<z/goal)lo=mid;else hi=mid;}return .35+.66*(lo+hi)/2;}function timing(){let z=trainingDistance(),big=clip==='cast',reach=z<=(big?5.2:3.05),goal=big&&reach?z+1.45:0;return {z,big,reach,goal,impact:big&&reach?crossing(z,goal):tailAttack()?.58:.46,range:big?5.2:3.05};}function targets(){let a=timing();return a.big&&a.reach?(a.z>=2.6?[a.z*.39,a.z*.70,a.z]:[a.z]):[];}
crayTiming=timing;
function burrow(t){let a=timing(),u=E((t-.35)/.66),sink=E((t-.19)/.23)*(1-E((t-(a.impact-.152))/.195));return {z:a.goal*u,y:-3.35*sink,active:a.reach&&t>.35&&t<1.10,sink};}
/* CRAY_REF_MOTION_1 — hand-keyed reference poses; distances, events and gameplay unmodified. */
const moveCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const moveAt=(n,x=0,y=0,z=0)=>vfxPoint(viewer.W[viewer.jidx[n]],x,y,z);
const movePut=(n,m)=>viewer.W[viewer.jidx[n]]=m;
function moveFrame(pos,dir,bank=0){
 const z=norm(dir),x=norm(Math.abs(z[1])>.997?moveCross([0,0,1],z):[z[2],0,-z[0]]),y=moveCross(z,x),c=Math.cos(bank),s=Math.sin(bank);
 const X=add(mul(x,c),mul(y,s)),Y=sub(mul(y,c),mul(x,s));
 return [...X,0,...Y,0,...z,0,...pos,1];
}
function moveK(t,keys){
 if(t<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){
  const a=keys[i-1],b=keys[i],u=E((t-a[0])/(b[0]-a[0]));return typeof a[1]==='number'?a[1]+(b[1]-a[1])*u:mix(a[1],b[1],u);}
 return keys[keys.length-1][1];
}
function moveTwo(a,b,c,origin,want,pole){
 let l1=len(b.t),l2=len(c.t),d=sub(want,origin),u=norm(d),dist=clamp(len(d),Math.abs(l1-l2)+.0001,l1+l2-.001);
 let p=sub(pole,mul(u,pole[0]*u[0]+pole[1]*u[1]+pole[2]*u[2]));if(len(p)<.001)p=moveCross(u,[0,0,1]);
 let k=(l1*l1-l2*l2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,l1*l1-k*k)),mid=add(add(origin,mul(u,k)),mul(norm(p),h)),tip=add(origin,mul(u,dist));
 movePut(a.n,mvTRS(origin,mvSwing(norm(b.t),norm(sub(mid,origin)))));
 movePut(b.n,mvTRS(mid,mvSwing(norm(c.t),norm(sub(tip,mid)))));
 return tip;
}
function movePincer(n,want,look,jaws,roll){
 const I=viewer.jidx,J=viewer.J,k=n==='L'?1:-1,A=J[I['Arm'+n]],B=J[I['Fore'+n]],Cj=J[I['Claw'+n]];
 const wrist=moveTwo(A,B,Cj,moveAt(A.n),want,[k,.21,-.18]);
 const claw=moveFrame(wrist,look,roll);movePut(Cj.n,claw);
 for(let [tag,sg] of [['A',1],['B',-1]]){
  const j=J[I['Jaw'+n+tag]];movePut(j.n,mvMul(claw,mvTRS(j.t,mvQmul(j.q||[0,0,0,1],mvQaxis([0,1,0],jaws*sg)))));}
}
// World-space footprints alternate in opposed diagonal groups instead of sliding every foot with the pelvis.
function moveFootwork(t,advance,turn,variant){
 const I=viewer.jidx,J=viewer.J,root=moveAt('Root');
 for(let [n,k] of [['L',1],['R',-1]])for(let i=0;i<4;i++){
  const group=((i+(k<0?1:0))%2),a=group?.23:.13,b=group?.39:.30,back=group?.84:.74;
  const seed=variant===2?.66:0,dx=[.98,1.08,1.08,1.00][i]*k,dz=[.34,-.13,-.60,-1.07][i],
  step=E((t-a)/(b-a))*(1-E((t-back)/.22)),
  lift=.105*(wave((t-a)/(b-a))+wave((t-back)/.22)),
  A=J[I['Leg'+n+i]],B=J[I['Shin'+n+i]],F=J[I['Foot'+n+i]],theta=turn*seed,
  tx=dx*Math.cos(theta)+dz*Math.sin(theta),tz=dz*Math.cos(theta)-dx*Math.sin(theta);
  const target=[dx+(tx-dx)*step,.185+lift,dz+(tz+advance-dz)*step],hip=moveAt(A.n),dir=sub(target,hip);
  // Preserve contact plane when the animal is at full reach; reducing horizontal reach is preferable to a hovering toe.
  const allowed=Math.sqrt(Math.max(.001,(len(B.t)+len(F.t)-.003)**2-dir[1]**2)),hor=Math.hypot(dir[0],dir[2]);
  if(hor>allowed){target[0]=hip[0]+dir[0]*allowed/hor;target[2]=hip[2]+dir[2]*allowed/hor;}
  const sole=moveTwo(A,B,F,hip,target,[k*Math.cos(theta*step),.35,-k*Math.sin(theta*step)]);movePut(F.n,mvTRS(sole,mvQaxis([0,1,0],theta*step*57.2958)));
 }
}
// Fixed length articulated abdomen. Surplus length is banked SIDEWAYS, never upwards into a scorpion arch.
function chain(base,end,side,back=[0,0,-1]){
 const delta=sub(end,base),distance=len(delta),axis=norm(delta),max=N*L*.995;
 if(distance>max)end=add(base,mul(axis,max));
 const d=len(sub(end,base)),bend=norm([axis[2],0,-axis[0]]),slack=Math.sqrt(Math.max(0,(N*L)**2-d*d))*.57,amt=(side>=0?1:-1)*slack;
 let pts=[base];for(let i=1;i<=N;i++){const u=i/N,h=Math.sin(Math.PI*u),f=(1-u)*h,p=add(mix(base,end,u),mul(bend,h*amt));
  p[0]+=back[0]*f*.31;p[2]+=back[2]*f*.31;p[1]-=.055*h;pts.push(p);}
 for(let k=0;k<8;k++){pts[N]=end;for(let i=N-1;i>=0;i--)pts[i]=add(pts[i+1],mul(norm(sub(pts[i],pts[i+1])),L));pts[0]=base;for(let i=1;i<=N;i++)pts[i]=add(pts[i-1],mul(norm(sub(pts[i],pts[i-1])),L));}
 return pts;
}
const moveFans=new Map();let moveFanGeom=null;
function moveFanEdges(){
 const parts=viewer.model.parts;if(parts!==moveFanGeom){moveFanGeom=parts;moveFans.clear();}
 if(moveFans.has(star))return moveFans.get(star);
 // Actual visible leading rim, including outer uropods: never test an invisible point in front of the mesh.
 let bins=new Map(),mid=null;
 for(const p of parts){if(p.j!=='Fan'||p.st&&(star<p.st[0]||star>p.st[1]))continue;const key=Math.round(p.c[0]/.09),old=bins.get(key);
  if(!old||p.c[2]<old.c[2])bins.set(key,p);
  if(Math.abs(p.c[0])<.075&&(!mid||p.c[2]<mid.c[2]))mid=p;
 }
 if(!mid)mid={c:[0,.012,-.34],s:[.03,.03,.03]};if(!bins.size)bins.set(0,mid);
 let out={mid,edge:[...bins.values()]};moveFans.set(star,out);return out;
}
function tailTip(){return moveAt('Fan',...moveFanEdges().mid.c);}
// Expose the true swept fan outline for visual water, reusing already-solved matrices.
function moveTailWaterSample(t,p){
 const shape=moveFanEdges();if(!shape.sides){
  let l=shape.mid,r=shape.mid;
  for(let q of shape.edge){if(q.c[0]<l.c[0])l=q;if(q.c[0]>r.c[0])r=q;}
  shape.sides=[l.c,r.c];
 }
 return {t,p,l:moveAt('Fan',...shape.sides[0]),r:moveAt('Fan',...shape.sides[1])};
}
function moveFanHit(boxes){
 const m=viewer.W[viewer.jidx.Fan];for(let p of moveFanEdges().edge){
  let pt=vfxPoint(m,...p.c),sz=[0,1,2].map(k=>Math.abs(m[k])*p.s[0]+Math.abs(m[4+k])*p.s[1]+Math.abs(m[8+k])*p.s[2]);
  if(overlapDummy(pt,sz,boxes))return pt;
 }return null;
}
/* CRAY_REF_AXIAL_FLOW_2 — gravity-led shallow axis through thorax, abdomen and resting fan. */
function moveLowAbdomen(base,back,t,A){
 const gait=A==='walk',tempo=gait?2*Math.PI/.88:2*Math.PI/3.2;
 const yaw0=Math.atan2(back[0],-back[2]),pts=[base],w=(gait?.073:.041)*Math.sin(t*tempo);
 let last=null;
 for(let i=0;i<N;i++){
  const u=(i+.5)/N;
  // Only a shallow sagittal drop: the first plate continues the thorax, the last meets the fan flat.
  const dip=.03+.195*Math.sin(Math.PI*u)+.033*Math.sin(2*Math.PI*u)+(gait?.014:.009)*Math.sin(t*tempo-u*1.6);
  const an=yaw0+.07*Math.sin(Math.PI*u)+w*u*u;
  last=[Math.sin(an)*Math.cos(dip),-Math.sin(dip),-Math.cos(an)*Math.cos(dip)];
  pts.push(add(pts[i],mul(last,L)));
 }
 return {pts,fan:norm([last[0],-.021,last[2]])};
}
function moveBlendAbdomen(calm,attack,mixB){
 if(mixB>=1)return attack;if(mixB<=0)return calm;
 const pts=[calm.pts[0]];
 for(let i=0;i<N;i++){
  const d=norm(sub(calm.pts[i+1],calm.pts[i])),e=norm(sub(attack.pts[i+1],attack.pts[i]));
  let v=norm(mix(d,e,mixB));if(len(v)<.5)v=d;
  pts.push(add(pts[i],mul(v,L)));
 }
 const f=norm(mix(calm.fan,attack.fan,mixB));return {pts,fan:len(f)>.5?f:calm.fan};
}

function moveSampleFK(v){
 const names=v===2?['Root','Body']:['Root','Body',v===0?'ArmL':'ArmR'];
 const M=mvTRS([viewer.pos[0],viewer.lift,viewer.pos[1]],mvQaxis([0,1,0],viewer.face));
 for(let n of names){const i=viewer.jidx[n],j=viewer.J[i],p=viewer.pose[i],m=mvTRS(add(j.t,p.t),mvQeuler(...p.r));viewer.W[i]=mvMul(j.pi>=0?viewer.W[j.pi]:M,m);}
}
/* CRAY_ATTACK_ANIME_17 — silhouette accents outside physical contact; head/antennae carry follow-through. */
function moveActAnime(t,v){
 const shape=(start,peak,end)=>E((t-start)/(peak-start))*(1-E((t-peak)/(end-peak)));
 const prep=v===0?shape(.058,.235,.339):v===1?shape(.077,.270,.339):shape(.042,.251,.339);
 const tail=v===0?shape(.755,.835,1.115):v===1?shape(.755,.849,1.176):shape(.755,.895,1.175);
 const over=v===0?shape(.840,.943,1.175):v===1?shape(.852,.987,1.184):shape(.914,1.043,1.190);
 const intent=v===0?shape(.126,.316,.60):v===1?shape(.123,.320,.52):shape(.127,.379,.728);
 const reverberation=v===0?shape(.385,.480,.675):v===1?shape(.367,.426,.707):shape(.516,.621,.851);
 return {prep,tail,over,intent,reverberation};
}
function moveActBody(ink,v){
 const P=viewer.pose,I=viewer.jidx,B=P[I.Body],R=P[I.Root],K=P[I.Head];
 const {prep:p,tail:r,over:o,intent:f,reverberation:g}=ink;
 if(v===0){
  // Clear counter-rotation: weight goes to the braced side before the left claw crosses the chest.
  R.t[0]+=-.147*p+.079*r-.036*o;R.t[1]-=.086*p+.044*r;R.t[2]-=.062*p;B.r[1]+=11*p-5*r+3*o;B.r[2]+=-10*p+5*r-3*o;B.r[0]+=4*p+5*r-3*o;
  K.r[1]+=-13*f-8*r+4*o;K.r[0]+=6*f-5*g+5*r;K.r[2]+=4*f-4*g;
 }else if(v===1){
  // Heavy vertical chop reads in the rib cage first: spine rises into the overhung right pincer.
  R.t[0]+=.074*p+.059*r;R.t[1]+=.088*p-.085*r+.022*o;R.t[2]-=.052*p;B.r[0]+=-10*p+11*r-5*o;B.r[2]+=9*p+4*r-3*o;B.r[1]+=-4*p+3*r;
  K.r[0]+=-13*f+14*g+8*r-5*o;K.r[1]+=8*f-6*r;K.r[2]+=-3*f+4*g;
 }else{
  // Both front claws plant lower before the fan turns. The long back follows, not a spin on the spot.
  R.t[0]+=.112*p-.091*r+.032*o;R.t[1]-=.133*p+.093*r;R.t[2]-=.059*p;
  B.r[0]+=8*p+4*r-4*o;B.r[1]+=13*p-8*r+4*o;B.r[2]+=11*p-7*r+3*o;
  K.r[1]+=-17*f+18*g+9*r-6*o;K.r[0]+=10*f-4*g+7*r;K.r[2]+=4*f-3*g;
 }
 // Antennae overshoot out of phase. Each joint rotates around its real attachment; materials remain untouched.
 for(let n of ['L','R']){
  const k=n==='L'?1:-1,sign=v===1?-1:1,lead=k===sign?1:.64;
  const A=P[I['Antenna'+n]],W=P[I['Whisker'+n]],Eye=P[I['Eye'+n]];
  A.r[0]+=lead*([8,15,12][v]*f-[18,23,16][v]*g+11*r-7*o);
  A.r[1]+=sign*(7*f-[14,8,17][v]*g)+k*(9*p+5*o);
  A.r[2]+=k*4*p-sign*7*g+sign*5*r;
  W.r[1]+=k*(6*f-8*g+4*r);W.r[0]+=4*f-7*g;
  Eye.t[1]-=.012*f+.017*g;
 }
}
function moveActPincer(n,v,active,ink,wrist,look,open,bank){
 const {prep:p,tail:r,over:o}=ink,k=n==='L'?1:-1,d=[0,0,0],h=[0,0,0];
 if(v===0){
  if(active){d[0]+=.088*p+.070*r;d[1]-=.033*p;d[2]-=.099*p+.046*r;h[0]+=.26*p+.106*r;h[1]-=.08*p;open+=13*p-9*r+6*o;bank-=.21*p-.16*r;}
  else{d[0]-=.058*p;d[1]-=.086*p+.051*r;d[2]+=.039*p;h[1]-=.092*p;open-=8*p+4*r;bank-=.09*p;}
 }else if(v===1){
  if(active){d[0]-=.061*p;d[1]+=.091*p+.119*r-.046*o;d[2]-=.076*p+.063*r;h[0]-=.063*p;h[1]+=.24*p-.11*r;h[2]-=.17*p;open+=17*p+7*r-5*o;bank+=.24*p-.21*r;}
  else{d[0]+=.056*p+.070*r;d[1]-=.145*p+.041*r;d[2]+=.017*p;h[1]-=.15*p;open-=9*p+5*r;bank+=.11*p;}
 }else{
  d[0]+=k*(.069*p+.098*r);d[1]-=.118*p+.079*r-.021*o;d[2]-=.050*p;h[0]+=k*(.19*p+.078*r);h[1]-=.113*p;open-=8*p+3*r;bank+=k*(.13*p+.18*r-.13*o);
 }
 return {wrist:add(wrist,d),look:add(look,h),open,bank};
}

/* CRAY_TAIL_LOAD_V19 — true three-phase tail load, fulcrum snap and grounded side skid. */
function moveTailV19(t){
 const ramp=(a,b)=>E((t-a)/(b-a)),pulse=(a,b,c)=>ramp(a,b)*(1-ramp(b,c));
 const load=ramp(.048,.258)*(1-ramp(.461,.530));
 const turn=ramp(.085,.295)*(1-ramp(.434,.530));
 const late=pulse(.615,.741,.977),inch=pulse(.654,.80,1.116),set=pulse(.880,1.003,1.195);
 return {load,turn,late,inch,set};
}
function moveTailBodyV19(k,body,root,head){
 const {load:u,turn:w,late:g,inch:j,set:s}=k;
 root.t[0]+=.103*u-.169*g+.039*s;root.t[1]-=.086*u+.081*g-.030*s;root.t[2]-=.099*u+.066*g;
 root.r[1]+=-19.5*w+8.8*g-5.0*s;
 body.r[0]+=6.1*u+7.7*g-4.1*s;body.r[1]+=12.2*w-6.7*g+2.6*s;body.r[2]+=12.3*u-11.9*g+4.0*s;
 head.r[0]+=4.4*u+4.9*g;head.r[1]-=9.4*w+5.9*j;
}
function moveTailBraceV19(k,side,wrist,look,open,bank){
 const {load:u,turn:w,late:g,inch:j,set:s}=k;
 wrist=add(wrist,[side*(.097*u+.069*j),.106*u+.077*g+.019*s,-.194*u+.027*j]);
 look=add(look,[side*(.087*w+.11*g),.083*u+.043*g,.017*j]);
 return {wrist,look,open:open-7.5*u-6.3*g+3.4*s,bank:bank+side*(.135*u+.11*g-.07*s)};
}
function moveTailArcV19(t,k,R,tip){
 // Push the spread fan backwards and laterally to clear the shell before the quick L→R reveal.
 // The C1 envelope is exactly zero in .530–.615 so the original verified fan/hit crosses unchanged.
 const {load:u,turn:w,late:g,inch:j,set:s}=k;
 const first=E((t-.05)/.21)*(1-E((t-.45)/.08)),pick=Math.sin(Math.PI*E((t-.095)/.286));
 return [tip[0]-(.23+.46*pick)*first+.29*g-.17*j,
         Math.max(.285,tip[1]-.108*u-.17*g+.048*s),
         tip[2]-(.83+.41*w)*first+.145*j-.20*g];
}

/* CRAY_BURROW_BITE_20 — visible front-first breach and closed pincers on the original crossing. */
function moveBiteQ20(t,a,p,I,root,body,head,phase){
 if(!a.reach)return;
 const x=t-a.impact,S=E;
 const dip=S((t-.085)/.145)*(1-S((t-.249)/.159));
 const cock=S((t-.125)/.145)*(1-S((t-.274)/.092));
 const near=S((x+.139)/.087)*(1-S((x-.065)/.157));
 const leap=S((x+.072)/.099)*(1-S((x-.059)/.173));
 const pinch=S((x+.042)/.042)*(1-S((x-.051)/.138)),duck=S((x+.122)/.078)*(1-S((x+.015)/.067));
 const settle=wave((x-.125)/.272),lock=S((x+.180)/.155)*(1-S((x-.105)/.287));
 const multi=a.z>=2.60,shore=(multi?S((x+.148)/.111):S((x-.003)/.105))*(1-S((x-.202)/.212)),part=S((x+.025)/.081)*(1-S((x-.190)/.182));
 // The surface follows the head, not the invisible center of the movement spline. Exact burrow
 // positions/crossing times remain intact for game events and dust. Fade the back-set as it lands.
 phase.zShift=1.38*lock;phase.leap=leap;phase.near=near;phase.pinch=pinch;
 root.t[1]-=.147*dip+.089*settle;root.t[1]+=.173*leap;
 root.t[2]-=.11*dip;root.t[2]+=.022*leap;root.t[0]+=(multi?1.18:1.04)*shore;root.r[1]-=(multi?30:14)*shore;
 body.r[0]+=9*dip-10.4*leap+7.6*settle;body.r[2]+=-3.2*cock+4.4*settle+6.9*shore;
 head.r[0]+=9*dip-14*leap+14*pinch+3*settle;head.r[1]+=-6.5*near+6.5*pinch;
 for(let n of ['L','R']){
  const k=n==='L'?1:-1;
  p[I['Arm'+n]].r[0]+=10.2*dip-9.6*duck;
  p[I['Arm'+n]].r[1]+=k*(6*cock-6*near);
  p[I['Antenna'+n]].r[0]+=16.4*cock-28.1*leap+12.4*pinch-19.4*part;
  p[I['Antenna'+n]].r[1]+=k*(5.2*dip+13.8*near-8.1*pinch+29.7*part);
  p[I['Whisker'+n]].r[0]+=7*dip-7.5*leap+8.8*pinch;
 }
}
function moveBitePincers20(t,a,phase){
 if(!a.reach||!(phase.near>.0001))return;
 const x=t-a.impact,{near,pinch,leap}=phase;
 const spread=E((x+.126)/.067)*(1-E((x+.051)/.069)),sling=E((x+.016)/.089)*(1-E((x-.091)/.158));
 for(let n of ['L','R']){
  const sign=n==='L'?1:-1;
  const neutral=moveAt('Claw'+n),wristZ=a.z-1.026-.123*spread+.062*pinch,tipZ=a.z-.005;
  const cage=[sign*(.57+.315*spread-.086*pinch),.894+.075*spread+.193*sling+.019*leap,wristZ];
  const aim=[sign*(.17+.24*spread-.073*pinch),1.105+.182*sling+.02*leap,tipZ];
  const wish=mix(neutral,cage,near),I=viewer.jidx,J=viewer.J,A=moveAt('Arm'+n),D=sub(wish,A);
  const F=len(J[I['Fore'+n]].t),W=len(J[I['Claw'+n]].t),s2=add(A,mul(norm(D),clamp(len(D),Math.abs(F-W)+.0001,F+W-.001)));
  const dir=mix(norm(sub(moveAt('Claw'+n,0,0,.37),neutral)),norm(sub(aim,s2)),near);
  const old=viewer.pose[viewer.jidx['Jaw'+n+'A']].r[1],width=13.0+25.8*spread-19.8*pinch+8.2*sling;
  movePincer(n,wish,dir,old+(width-old)*near,sign*(.20*near-.54*spread+.53*pinch));
 }
}

function pose(t,sampling=false){
 const A=clip,a=timing(),v=V(),isAA=A==='attack',isQ=A==='cast',U=x=>E(x),keys=k=>moveK(t,k),K=(...k)=>keys(k);
 if(!isAA&&!isQ){legacyPose(t);}else{
  // Build once per combat frame: don't run idle FK/ground IK merely to overwrite the complete pose.
  const ip=viewer.pose,ii=viewer.jidx,w=Math.sin(t*4.2);for(let part of ip){part.r.fill(0);part.t.fill(0);part.w=0;}
  ip[ii.Root].t[1]=-.15;ip[ii.Body].t[1]=.014*w;ip[ii.Head].r[0]=2.4*w;viewer.amb=t;
  for(let n of ['L','R']){const k=n==='L'?1:-1;ip[ii['Antenna'+n]].r[0]=7*Math.sin(t*3.1+k);ip[ii['Antenna'+n]].r[1]=k*(5+5*Math.sin(t*2.7));ip[ii['Whisker'+n]].r[1]=k*6*w;ip[ii['Eye'+n]].t[1]=-.025*Math.max(0,1-Math.abs(t%3.2-1.45)/.09);
   ip[ii['Arm'+n]].r[0]=-3*w;ip[ii['Arm'+n]].r[1]=k*2;ip[ii['Fore'+n]].r[1]=-k*4;ip[ii['Jaw'+n+'A']].r[1]=15+3*w;ip[ii['Jaw'+n+'B']].r[1]=-15-3*w;}
 }
 const p=viewer.pose,I=viewer.jidx,body=p[I.Body],root=p[I.Root],head=p[I.Head],k=v===0?1:-1;
 let adv=0,turn=0,lunge=0;
 const heavyTail=isAA&&v===2?moveTailV19(t):null;
 const wind=K([0,0],[.15,.42],[.30,1],[.45,0],[1.2,0]),hit=K([0,0],[.29,0],[.46,1],[.56,.91],[.78,.53],[1.15,0]),recoil=wave((t-.45)/.33);
 if(isAA){
  adv=v===2?(a.reach?clamp(a.z-1.42,.34,1.56):.25):(a.reach?clamp(a.z-1.83,-.12,1.30):.34);
  lunge=K([0,0],[.14,.02],[.26,.21],[v===2?.53:.435,1],[.61,.99],[.71,.89],[.97,.29],[1.19,0]);
  turn=v===2?1.55:0;
  let yaw=v===2?K([0,0],[.17,-.16],[.27,-.28],[.48,1.22],[.57,1.55],[.66,1.60],[.84,1.1],[1.02,.34],[1.20,0]):0;
  root.t[2]+=adv*lunge-.065*wind;root.t[1]-=.060*wind+(v===2?.115:.04)*lunge;root.r[1]+=yaw*57.2958;
  body.r[0]+=(v===1?-6:-2)*wind+(v===1?10:4)*hit;body.r[1]+=(v===0?13:v===1?-9:9)*wind+(v===0?-10:v===1?5:-5)*hit;
  body.r[2]+=(v===1?-6:4)*wind+(v===1?8:-4)*hit;head.r[0]+=v===1?-8*wind+5*hit:-3*wind;head.r[1]+=v===2?-12*lunge:(v===0?-5:6)*wind;
  for(let n of ['L','R'])p[I['Antenna'+n]].r[0]+=8*wind-9*recoil;
  const animeInk=sampling&&v!==2?null:moveActAnime(t,v);if(animeInk)moveActBody(animeInk,v);
  if(heavyTail)moveTailBodyV19(heavyTail,body,root,head);
  if(sampling)moveSampleFK(v);else{viewer._fk(0);moveFootwork(t,adv,turn,v);}
  // Coordinates from the reference: large planted contralateral pincer, sweeping dominant wrist, tight pinch on clash.
  const R=moveAt('Root'),local=(x,y,z)=>vfxPoint(viewer.W[I.Root],x,y,z);
  for(let n of ['L','R']){
   const side=n==='L'?1:-1,active=(v===0&&n==='L')||(v===1&&n==='R');
   if(sampling&&!active)continue;
   const neutral=[side*.87,-.015,.91],g=K([0,0],[.22,.7],[.39,1],[.60,.91],[.87,.55],[1.20,0]);
   let wrist,look,open,bank;
   if(!active){wrist=local(side*(.87+.09*g),-.015-.12*g,.91-.12*g);look=norm(sub(local(side*(.87+.09*g)+.12*side,-.16*g,1.86-.12*g),wrist));open=13+4*g;bank=side*(.35-.20*g);}
   else if(v===0){
    let target=K([0,neutral],[.16,[1.03,-.05,.73]],[.29,[1.12,-.11,.54]],[.38,[.83,.03,.90]],[.46,[.17,.09,1.03]],[.53,[.11,.07,.98]],[.68,[.29,.04,.89]],[.88,[.70,-.06,.76]],[1.20,neutral]);
    wrist=add(R,target);look=K([0,[0,0,1]],[.26,[.71,-.05,.67]],[.365,[.31,.10,.95]],[.46,[-.09,.025,1]],[.55,[-.27,.02,.97]],[.75,[-.18,-.075,.98]],[1.20,[0,0,1]]);
    open=K([0,15],[.29,32],[.41,26],[.465,-7],[.53,-6],[.70,7],[1.20,15]);bank=K([0,.35],[.28,-.35],[.46,.21],[.72,.13],[1.20,.35]);
   }else{
    let target=K([0,neutral],[.14,[-.91,.16,.78]],[.27,[-.74,.56,.63]],[.345,[-.55,.65,.66]],[.405,[-.37,.49,.89]],[.47,[-.16,.16,1.02]],[.54,[-.11,.04,1.02]],[.65,[-.25,.04,.91]],[.86,[-.71,.13,.73]],[1.20,neutral]);
    wrist=add(R,target);look=K([0,[0,0,1]],[.19,[-.11,.56,.75]],[.302,[.09,.86,.49]],[.355,[.10,.77,.63]],[.422,[.18,.19,.95]],[.47,[.07,-.18,.99]],[.55,[.06,-.31,.95]],[.69,[.14,-.12,.98]],[1.20,[0,0,1]]);
    open=K([0,15],[.29,28],[.395,24],[.465,-5],[.55,-4],[.77,12],[1.20,15]);bank=K([0,-.35],[.25,1.18],[.355,1.34],[.48,1.03],[.63,.88],[.94,.26],[1.20,-.35]);
   }
   if(animeInk&&(animeInk.prep>0||animeInk.tail>0||animeInk.over>0))({wrist,look,open,bank}=moveActPincer(n,v,active,animeInk,wrist,look,open,bank));
   if(heavyTail&&(heavyTail.load>0||heavyTail.late>0||heavyTail.inch>0||heavyTail.set>0))({wrist,look,open,bank}=moveTailBraceV19(heavyTail,side,wrist,look,open,bank));
   movePincer(n,wrist,look,open,bank);
  }
 }
 if(sampling&&isAA&&v!==2)return;
 if(isQ){
  const B=burrow(t),bury=a.reach?B:{z:0,y:0,sink:0},wind=wave((t-.00)/.36),fold=E((t-.12)/.185)*(1-E((t-(a.impact-.155))/.16)),rise=wave((t-(a.impact-.095))/.31),land=wave((t-(a.impact+.165))/.245);
  let charge=0,pulse=0;if(star===3&&a.reach)for(let i=0;i<3;i++){let age=t-(1.48+i*.48);charge+=wave((age+.19)/.19);pulse+=E(age/.06)*(1-E((age-.06)/.25));}
  root.t[1]-=.14*wind+.073*land+.085*charge;root.t[1]+=.15*rise;body.r[0]+=15*wind+22*fold-24*rise+7*land+8*pulse;head.r[0]+=8*wind-9*rise;
  for(let n of ['L','R']){let s=n==='L'?1:-1;p[I['Arm'+n]].r[1]+=s*(17*wind-28*fold+13*rise);p[I['Arm'+n]].r[0]+=21*fold-40*rise+5*land-15*charge+15*pulse;p[I['Fore'+n]].r[0]+=13*fold-19*rise;p[I['Claw'+n]].r[0]+=12*fold+8*rise;p[I['Claw'+n]].r[2]+=s*(16*fold+38*rise);
   p[I['Jaw'+n+'A']].r[1]+=12*wind-15*fold+12*rise;p[I['Jaw'+n+'B']].r[1]-=12*wind-15*fold+12*rise;p[I['Antenna'+n]].r[0]+=31*fold-13*rise;}
  const biteQ={zShift:0,leap:0,near:0,pinch:0};
  moveBiteQ20(t,a,p,I,root,body,head,biteQ);
  viewer._fk(0);legacyIK(t);for(let m of viewer.W){m[14]+=Math.max(0,bury.z-biteQ.zShift);m[13]+=bury.y;}
  moveBitePincers20(t,a,biteQ);
 }
 if(!isAA&&!isQ&&['idle','walk','stun','hit','victory'].includes(A)){
  // Cant the heavy dactyls outwards; keep the existing wrist, jaw-open cycle, feet and all native motions.
  for(let n of ['L','R']){let sign=n==='L'?1:-1;const cq=mvMul(viewer.W[I['Claw'+n]],mvTRS([0,0,0],mvQaxis([0,0,1],sign*20)));movePut('Claw'+n,cq);
   for(let tag of ['A','B']){let name='Jaw'+n+tag,j=viewer.J[I[name]],v=p[I[name]];movePut(name,mvMul(cq,mvTRS(add(j.t,v.t),mvQeuler(...v.r))));}}
 }
 const base=moveAt('Body',0,-.015,-.58),osc=Math.sin(t*2.7),rest=moveAt('Body',.22+.075*osc,-.345,-2.34),back=norm(sub(moveAt('Body',0,-.015,-1.58),base));
 if(!isQ && A!=='death')rest[1]=Math.max(.22,rest[1]);
 let tip=rest,side=.6;
 if(isAA&&v===2){
  // Wide, ground-hugging wind-up across the creature's flank. The fan lifts just to the base of its target.
  const zz=a.reach?a.z:2.08,dst=[.04,.78,zz+moveFanEdges().mid.c[2]+.025],R=moveAt('Root');
  const windPos=[-1.62,.35,R[2]-.85],whip=[-2.20,.43,R[2]+.32];
  tip=K([0,rest],[.20,[-.54,.48,R[2]-2.13]],[.31,windPos],[.425,whip],[.505,[-1.28,.53,zz-.57]],[.58,dst],[.64,[.32,.68,zz-.34]],[.75,[.47,.53,R[2]+1.66]],[.90,[-.97,.39,R[2]-.62]],[1.04,[-.70,.45,R[2]-1.69]],[1.20,rest]);side=1;
  if(t<.530||t>.615)tip=moveTailArcV19(t,heavyTail,R,tip);
 }else if(isQ){const curl=E((t-.08)/.24)*(1-E((t-.96)/.36));tip=mix(rest,moveAt('Body',.48,-.39,-2.42),curl*.87);}
 else if(A==='walk')tip=add(rest,[.15*Math.sin(t*2*Math.PI/.88-.8),.05*Math.sin(t*4*Math.PI/.88),0]);
 else if(A==='death')tip=add(base,[.88,.18,-.97]);else if(A==='victory')tip=add(rest,[.32*Math.sin(t*3),.19*Math.sin(t*2)**2,.16]);
 const tailStrike=isAA&&v===2,free=['death','victory','jump'].includes(A)||isQ,calm=moveLowAbdomen(base,back,t,A);
 let cur=calm;
 if(free||tailStrike){
  const pts=chain(base,tip,side,back);
  let dir=norm(sub(pts[N],pts[N-1]));
  if(tailStrike){let stab=E((t-.49)/.077)*(1-E((t-.66)/.115));dir=norm(mix(dir,[0,.045,1],stab));}
  cur=free?{pts,fan:dir}:moveBlendAbdomen(calm,{pts,fan:dir},E((t-.03)/.225)*(1-E((t-.93)/.265)));
 }
 for(let i=0;i<N;i++){const dir=norm(sub(cur.pts[i+1],cur.pts[i]));movePut(tailNames[i],moveFrame(cur.pts[i],mul(dir,-1)));}
 movePut('Fan',moveFrame(cur.pts[N],mul(cur.fan,-1)));
}

crayPose=pose;
// The outer transition code may call foot IK again: never snap buried feet back above the surface.
crayFootIK=function(t,keepPose=false){if(id===H&&(clip==='cast'||clip==='attack'))return;return legacyIK(t,keepPose);};
const moveContactMemo=new Map();let moveContactGeometry=null;
function sample(){
 let a=timing(),key=[star,clip,V(),a.z].join('/');const geom=viewer.model.crayContactProxies||viewer.model.parts;if(moveContactGeometry!==geom){moveContactMemo.clear();moveContactGeometry=geom;}if(moveContactMemo.has(key))return moveContactMemo.get(key);
 let boxes=dummyBoxes(a.z),teeth=(viewer.model.crayContactProxies||viewer.model.parts).filter(p=>p.j.startsWith('Jaw'+clawSide())&&/pincer tooth/.test(p.n)&&(!p.st||(star>=p.st[0]&&star<=p.st[1])));let list=[],hit=null,W=viewer.W,P=viewer.pose,amb0=viewer.amb;viewer.W=[];viewer.pose=viewer._emptyPose();
 const tipFor=tag=>teeth.filter(p=>p.j.endsWith(tag)).reduce((best,p)=>!best||p.c[2]>best.c[2]?p:best,null),tips=[tipFor('A'),tipFor('B')];
 const artTip=part=>part?vfxPoint(viewer.W[viewer.jidx[part.j]],...part.c):null;

 try{if(clip==='attack'){for(let i=0;i<=64;i++){let t=.26+i*.010;pose(t,true);let p=tailAttack()?tailTip():vfxPoint(viewer.W[viewer.jidx['Claw'+clawSide()]],0,.06,.47);list.push(tailAttack()?moveTailWaterSample(t,p):{t,p,aa:tips.map(artTip)});if(!hit&&a.reach&&t>=.34&&t<=.75){if(tailAttack()){let fp=moveFanHit(boxes);if(fp)hit={type:'hit',time:t,point:fp,source:'Fan',preview:true};}else{for(let part of teeth){let m=viewer.W[viewer.jidx[part.j]],pt=vfxPoint(m,...part.c),sz=[0,1,2].map(k=>Math.abs(m[k])*part.s[0]+Math.abs(m[4+k])*part.s[1]+Math.abs(m[8+k])*part.s[2]);if(overlapDummy(pt,sz,boxes)){hit={type:'hit',time:t,point:pt,source:'Claw'+clawSide(),preview:true};break;}}}}}}
 else if(clip==='cast'&&a.reach)hit={type:'hit',time:a.impact,point:[0,1.17,a.z],source:'burrowstrike',preview:true};
 }finally{viewer.W=W;viewer.pose=P;viewer.amb=amb0;}
 if(moveContactMemo.size>=36)moveContactMemo.delete(moveContactMemo.keys().next().value);cache={key,list,hit};moveContactMemo.set(key,cache);return cache;
}
crayContact=function(){let h=training.enabled&&['attack','cast'].includes(clip)?sample().hit:null;training.contact=h;return h;};
crayEvents=function(t){
 let h=crayContact();if(!h)return [];let out=[],a=timing(),hits=clip==='cast'?targets().map((z,i)=>({type:'hit',time:crossing(z,a.goal),point:[0,1.17,z],target:i,source:'burrowstrike',damageATK:1.8,preview:true})):[h];
 for(let e of hits){if(t<e.time)continue;out.push(e,{type:'poison',time:e.time,point:e.point,target:e.target,duration:3.5,attackSpeedReduction:[.15,.20,.25][star-1],preview:true});if(clip==='cast')out.push({type:'stun',time:e.time,point:e.point,target:e.target,duration:[1.1,1.3,1.5][star-1],preview:true});}
 if(clip==='cast'&&star===3)for(let i=0;i<3;i++){let time=1.48+i*.48;if(t>=time)out.push({type:'epicenter',time,point:[0,.12,a.goal],radius:1.7,damageATK:.45,preview:true});}
 if(deathDemo&&t>=h.time+.70)out.push({type:'poison_death_burst',time:h.time+.70,point:h.point,damageATK:1.2,recursive:false,preview:true});return out;
};
function trail(pts,w,c,em=.8){for(let i=1;i<pts.length;i++){let u=i/(pts.length-1),taper=.20+.80*Math.sin(Math.PI*u*.83);fxLine(pts[i-1],pts[i],w*taper,c,em*taper);}}
function dust(p,r,a,seed){if(a<=.01)return;for(let i=0;i<6;i++){let th=i*2.399+seed,rr=r*(.45+.50*vfxRand(i+seed)),q=[p[0]+Math.cos(th)*rr,p[1]+.08+.22*vfxRand(i+4),p[2]+Math.sin(th)*rr];vfxP(q,.24*a,'#8e6d4e',.05,[.60*a,.26*a,.49*a]);}}
// Three equal gameplay radii, progressively stronger visual impacts. Time is in seconds.
function epicenterFX(t,z){
 const center=[0,.07,z],radius=1.7;
 const charge=E((t-1.10)/.30)*(1-E((t-1.46)/.10));
 if(charge>.01){fxRing(0,z,.045,.58+.22*charge,.11*charge,'#c18343',.65*charge);vfxP(center,.36*charge,'#f3bb66',.68*charge,[.80*charge,.12,.80*charge]);for(let k=0;k<8;k++){let an=k*Math.PI/4+t*.6,rr=.80-.50*charge;fxLine([Math.cos(an)*rr,.06,z+Math.sin(an)*rr],[Math.cos(an)*(rr-.16),.09,z+Math.sin(an)*(rr-.16)],.035*charge,'#ffe2ac',.75*charge);}}
 for(let i=0;i<3;i++){
  const age=t-(1.48+i*.48);if(age<0||age>.76)continue;
  const u=C(age/.76),f=(1-u)**1.4,power=.75+i*.125,r=.16+(radius-.16)*(1-(1-u)**2.5),flash=1-E(age/.17);
  if(flash>.01){vfxP(center,(.34+.20*i)*flash,'#ffe9b1',.93*flash);vfxP([0,.27,z],.21*flash,'#fff5d5',.95*flash);}
  fxRing(0,z,.045,r,.20*f*power,'#9b6036',.48*f);
  fxRing(0,z,.070,r,.095*f*power,'#e3a65b',.86*f);
  fxRing(0,z,.082,r*.96,.026*f,'#fff1c8',.96*f);
  fxRing(0,z,.036,Math.max(.06,r-.19),.20*f,'#b28254',.24*f);
  // Jagged radial fissures stay on the ground; dust expands in an organic rolling front.
  for(let k=0;k<10;k++){
   const an=k*Math.PI/5+i*.19,rr=r*(.84+.13*vfxRand(k+73*i)),side=k%2?1:-1;
   let pts=Array.from({length:5},(_,j)=>{let q=j/4,theta=an+side*.12*Math.sin(q*7+k),d=rr*(.23+.77*q);return [Math.cos(theta)*d,.045,z+Math.sin(theta)*d]});
   trail(pts,.055*f,'#583b28',.35*f);trail(pts,.019*f,'#eac084',.68*f);
   if(k%2===0){let p=pts[3],q=[p[0]+Math.cos(an+side*.8)*.21,.047,p[2]+Math.sin(an+side*.8)*.21];fxLine(p,q,.022*f,'#c69558',.58*f);}
   const p=[Math.cos(an)*rr,.09+.13*Math.sin(Math.PI*u),z+Math.sin(an)*rr];
   vfxP(p,.22*f*power,'#a1825c',.06*f,[.52*f,.25*f,.48*f]);
   const h=Math.sin(Math.PI*u)*(.20+.20*i+.34*vfxRand(k+33)),d=rr+.12*u;
   const q=[Math.cos(an)*d,.07+h,z+Math.sin(an)*d];
   fxLine(q,add(q,[-Math.cos(an)*.13*f,-.12*f,-Math.sin(an)*.13*f]),.035*f,'#e0ad71',.65*f);
  }
  if(i===2&&age<.32){let q=1-age/.32;fxRing(0,z,.12,Math.max(.1,r*.72),.06*q,'#ffe7b0',.85*q);dust(center,.30+r*.45,q*.8,97);}
 }
}
function rupture(z,u){let f=1-C(u);if(f<=0)return;fxRing(0,z,.045,.15+u*1.17,.085*f,'#e1ac68',.72);fxRing(0,z,.055,.10+u*.88,.025*f,'#fff0bf',.85);dust([0,.05,z],.35+u*.65,f,19);for(let i=0;i<8;i++){let a=i*2.399,r=.19+u*.70,p=[Math.cos(a)*r,.07,z+Math.sin(a)*r],q=add(p,[.09*Math.cos(a),.70*Math.sin(Math.PI*C(u))*(.4+.6*vfxRand(i)),.09*Math.sin(a)]);fxLine(p,q,.055*f,'#ddb071',.65);}}
crayVFX=function(){
 if(window.forgeCrayV13?.()){
   if(clip==='attack'&&training.enabled){
     const a=timing(),h=sample().hit,serial=attackIndex||0,now=serial*1.40+clock;
     if(poisonMark&&(poisonMark.z!==a.z||now<poisonMark.start))poisonMark=null;
     if(h&&clock>=h.time){const start=serial*1.40+h.time;if(!poisonMark||start>=poisonMark.start)poisonMark={start,z:a.z,point:h.point};}
   }return;
 }
 const t=clock,a=timing(),poison='#9edf54',pale='#e8ffb7',earth='#ce9552',dark='#65462d';
 if(clip==='walk'){let u=(t%.44)/.44;for(let side of [-1,1])dust([side*.85,.04,-.35],.24,u*(1-u)*2,side+20);return;}
 if(clip==='idle'&&star>=2){let p=tailTip();vfxP(p,.075,poison,.32);return;}
 if(!['attack','cast'].includes(clip))return;
 let h=training.enabled?sample().hit:null;
 if(clip==='attack'){
  let samples=sample().list,pts=samples.filter(o=>o.t<=t&&t-o.t<.20&&o.t>.36&&o.t<.75).map(o=>o.p);
  if(pts.length>1){trail(pts,.23,'#a86b32',.28);trail(pts,.12,'#f3bd72',.74);trail(pts,.038,'#fff0c8',.95);trail(pts.map((p,i)=>add(p,[0,-.055*Math.sin(i*.25),0])),.052,poison,.74);}
  if(h&&t>=h.time&&t<h.time+.30){let u=(t-h.time)/.30;fxBurst(h.point,u,34,[pale,poison,earth],18);vfxP(h.point,.32*(1-u),pale,.85);fxRing(h.point[0],h.point[2],.06,.14+.72*u,.07*(1-u),earth,.62);dust([h.point[0],.04,h.point[2]],.2+.65*u,1-u,37);flash=.08*(1-u);}
 }else if(a.reach){
  let b=burrow(t);
  if(t>.12&&t<.42){let u=E((t-.12)/.30);dust([0,.035,0],.28+.3*u,u*.75,21);}
  if(t>.35&&t<1.15){for(let j=0;j<3;j++){let z=Math.max(0,b.z-j*.40);dust([0,.04,z],.29,.50*(1-j/3),23+j);}}
  if(h)for(let z of targets()){let age=t-crossing(z,a.goal);if(age>=0&&age<.57)rupture(z,age/.57);}
  if(t>=1.04&&t<1.64)rupture(a.goal,(t-1.04)/.60);
  if(star===3)epicenterFX(t,a.goal);
 }
 if(clip==='attack'&&training.enabled){let serial=attackIndex||0,now=serial*1.40+t;if(poisonMark&&(poisonMark.z!==a.z||now<poisonMark.start))poisonMark=null;if(h&&t>=h.time){let start=serial*1.40+h.time;if(!poisonMark||start>=poisonMark.start)poisonMark={start,z:a.z};}}const marks=clip==='cast'&&h?targets().map(z=>({z,age:t-crossing(z,a.goal)})):clip==='attack'&&poisonMark?[{z:poisonMark.z,age:(attackIndex||0)*1.40+t-poisonMark.start}]:[];for(let {z,age} of marks){if(age<0||age>=3.5||(deathDemo&&age>1.38))continue;
  const fade=1-E((age-3.15)/.35),live=deathDemo&&age>=.70?0:fade,pulse=.78+.22*Math.sin(age*7);if(live>0){fxRing(0,z,.045,.53+.035*Math.sin(age*5),.115*live,'#64a82c',.68*live);fxRing(0,z,.06,.47,.035*live,'#d4ff83',.85*live);vfxP([0,.075,z],.42*live,'#426d22',.14,[.95*live,.055,.82*live]);for(let i=0;i<12;i++){let u=(age*.52+i/12)%1,an=i*2.399+age*1.4,p=[Math.cos(an)*(.35+.08*u),.22+u*1.38,z+Math.sin(an)*.34],q=add(p,[.10*Math.sin(an+.8),.22,.08*Math.cos(an)]);vfxP(p,(.16+.09*u)*live,'#567f25',.12,[.38*live,.46*live,.38*live]);fxLine(p,q,.055*live,'#8edb38',.72*live*pulse);vfxP(q,.055*live,'#c7ff70',.72*live);}for(let i=0;i<3;i++){let y=.35+i*.38;vfxP([0,y,z],.25*live,'#79bf31',.24*live*pulse);}}
  if(deathDemo&&age>=.70&&age<1.38){let u=(age-.70)/.68;fxBurst([0,1.03,z],u,91,[pale,poison,'#557527'],35);fxRing(0,z,.08,.2+.80*u,.075*(1-u),poison,.88);dust([0,.06,z],u*.7,(1-u)*.7,44);}
 }
};
/* CRAY_CORROSION_21 — follows the exact poison clock and real posed, physical target parts. */
function crayCorrosionParts(t,parts,q){
 if(!training.enabled||!['cast','attack'].includes(clip))return parts;
 const events=crayPoisonVisualEvents(t),zs=q?targets():[timing().z];
 if(!events.some(e=>e.type==='poison')||!zs.length)return parts;
 const poisoned=new Map();
 for(const e of events){
  if(e.type!=='poison')continue;
  const age=t-e.time,end=e.duration||3.5;
  if(age<0||age>=end||events.some(k=>k.type==='poison_death_burst'&&Math.abs(k.point[2]-e.point[2])<.28))continue;
  const index=q?e.target:0,level=E((end-age)/.26)*(0.30+.70*E((age+.027)/.48));
  poisoned.set(index,{age,level});
 }
 if(!poisoned.size)return parts;
 const count=dummyBoxesBase(zs[0]).length;
 for(const [target,state] of poisoned){
  const first=target*count,local=dummyBoxesBase(zs[target]);
  for(let i=1;i<count;i++){
   const p=parts[first+i],b=local[i];if(!p?.forgeSolid||!b||!p.scale||p.scale.some((n,k)=>Math.abs(n-b.s[k])>.0001))continue;
   p.crayCorrosion={...state,target,seed:1.41+target*.63,scale:p.scale,offset:[b.c[0],b.c[1]-1.22,b.c[2]-zs[target]]};
   if(backend!=='three'){
    const [r,g,d]=mvHex(p.col);
    const v=p.crayCorrosion.level*(i===2?.74:i===3?.53:.56);
    const mix0=(a,z)=>Math.round(255*Math.max(0,Math.min(1,a+(z-a)*v))).toString(16).padStart(2,'0');
    p.col='#'+mix0(r,.15)+mix0(g,.34)+mix0(d,.27);
   }
  }
 }
 return parts;
}

const origTraining=trainingVisuals;trainingVisuals=function(){if(id!==H||!training.enabled)return origTraining();if(clip!=='cast'){
 let out=origTraining();if(!window.forgeCrayV13?.()&&clip==='attack'&&poisonMark&&!deathDemo){let age=(attackIndex||0)*1.40+clock-poisonMark.start;if(age>=0&&age<3.5)for(let p of out)if(p.forgeSolid&&p.p[1]>.19){p.col='#77964a';p.em=.12;}}if(clip==='attack'&&deathDemo){let h=sample().hit;if(h&&clock>=h.time+.70){let u=E((clock-h.time-.70)/.36);for(let p of out)if(p.forgeSolid&&p.p[1]>.19){p.p=p.p.slice();p.p[0]+=p.p[1]*u*.4;p.p[1]=mix([p.p[1]],[.16],u)[0];}}}return crayCorrosionParts(clock,out,false);
 }
 let a=timing(),out=[],zs=a.reach?targets():[a.z];for(let z of zs){let age=a.reach?clock-crossing(z,a.goal):-1,lift=age>=0&&age<.52?.58*Math.sin(Math.PI*age/.52):0;for(let b of dummyBoxesBase(z)){let p=b.c.slice();if(!b.base)p[1]+=lift;out.push({p,s:b.s[0],scale:b.s,col:age>=0&&age<.24&&b.hit?'#dca95e':b.col,em:0,forgeSolid:true});}}return crayCorrosionParts(clock,out,true);
};
const oldCamera=forgeCamera;forgeCamera=function(dt){
 if(id===H){
  const a=timing(),r=$('#viewport').getBoundingClientRect(),ar=r.width/Math.max(1,r.height);
  const targetZ=training.enabled?(a.big?a.goal*.42:a.z*.35):0;
  let d=(training.enabled?7.3+a.z*.60:7.8)*Math.max(1,.95/ar);
  let target=[0,1.18,targetZ];
  // Fixed combat composition for narrow viewports. No animated zoom mid-swipe;
  // the user can still drag the camera and adjust its own zoom.
  if(window.forgeCrayV13?.()&&clip==='attack'&&tailAttack()&&ar<1.10){
   const f=clamp((1.10-ar)/.29,0,1);
   const shift=training.enabled&&a.reach?1:.72;
   target=[-.92*f,.1+1.08*(1-.33*f),targetZ+.60*f*shift];
   d*=1+.28*f;
  }
  if(window.forgeCrayV13?.()&&clip==='cast'&&ar<1.10){
   const f=clamp((1.10-ar)/.29,0,1);
   target=[.06*f,1.18-.17*f,targetZ+.08*f];d*=1+.105*f;
  }
  viewer.target=target;viewer.dist=d;
 }
 return oldCamera(dt);
};
const oldInfo=renderInfo;renderInfo=function(){oldInfo();if(id!==H)return;let el=document.createElement('div');el.innerHTML='<hr><button id="crayPoisonDeath">Тест: загибель отруєної цілі</button><p class="hint" id="craySandStatus"></p>';$('#abilities').append(el);el.querySelector('button').onclick=()=>{deathRequest=true;setClip('attack');};$('#refnote').textContent=model.meta?.craySculpt?'Референс трьох форм: зліва ★1, посередині ★2, справа ★3.':'Старий концепт панцира; хвіст перероблено в 3D.';};
const oldSync=syncTraining;syncTraining=function(){oldSync();if(id!==H)return;let el=$('#craySandStatus');if(!el)return;let ev=crayEvents(clock);el.textContent=ev.map(e=>({hit:'КОНТАКТ',poison:'ОТРУТА 3.5 с',stun:'ПІДКИДАННЯ / ОГЛУШЕННЯ',epicenter:'ЕПІЦЕНТР',poison_death_burst:'ВИБУХ ОТРУТИ'}[e.type]||e.type)).join(' · ')||'Хвіст / підземний прорив';};
const oldSet=setClip;setClip=function(c){if(id===H){deathDemo=c==='attack'&&deathRequest;deathRequest=false;cache=null;poisonMark=null;}return oldSet(c);};const oldLoad=load;load=function(n){if(n===H){cache=null;deathDemo=false;deathRequest=false;poisonMark=null;}return oldLoad(n);};
// Surface coordinates derive from the same chest and vertical launch used by trainingVisuals.
function crayBiteSurface(e,t){
 const a=timing(),q=clip==='cast',z=q?targets()[e.target]:a.z;if(!Number.isFinite(z))return null;
 const box=dummyBoxesBase(z).filter(b=>b.hit).sort((a,b)=>b.s[0]*b.s[1]-a.s[0]*a.s[1])[0];
 if(!box)return null;
 const age=t-e.time,lift=q&&age>=0&&age<.52?.58*Math.sin(Math.PI*age/.52):0;
 const c=[box.c[0],box.c[1]+lift,box.c[2]],f=box.s.map(n=>n*.5);
 return {c,f,ox:Math.max(-f[0]*.37,Math.min(f[0]*.37,e.point[0]-box.c[0])),oy:Math.max(-f[1]*.31,Math.min(f[1]*.31,e.point[1]-box.c[1])),oz:Math.max(-f[2]*.27,Math.min(f[2]*.27,e.point[2]-box.c[2]))};
}
// True head top from the same authoritative dummy boxes/launch as the poison contact.
function crayPoisonHead(e,t){
 const a=timing(),q=clip==='cast',z=q?targets()[e.target]:a.z;if(!Number.isFinite(z))return null;
 if(!q){
  const live=trainingVisuals().find(b=>b.forgeSolid&&b.p?.[1]>1.44&&Math.abs((b.scale?.[1]||0)-.51)<.035);
  if(live)return [live.p[0],live.p[1]+live.scale[1]*.5+.245,live.p[2]];
 }
 const head=dummyBoxesBase(z).filter(b=>b.hit).sort((a,b)=>(b.c[1]+b.s[1]*.5)-(a.c[1]+a.s[1]*.5))[0];
 if(!head)return null;
 const age=t-e.time,lift=q&&age>=0&&age<.52?.58*Math.sin(Math.PI*age/.52):0;
 return [head.c[0],head.c[1]+head.s[1]*.5+lift+.245,head.c[2]];
}
function crayPoisonVisualEvents(t){
 const events=crayEvents(t);
 if(clip!=='attack'||!training.enabled||!poisonMark?.point||poisonMark.z!==timing().z||events.some(e=>e.type==='poison'))return events;
 const age=(attackIndex||0)*1.40+t-poisonMark.start;
 if(age>=0&&age<3.5)events.push({type:'poison',time:t-age,point:poisonMark.point,duration:3.5});
 return events;
}
window.craySandQA={poisonHead:crayPoisonHead,poisonVisualEvents:crayPoisonVisualEvents,model,pose,tailTip,chain,sample,events:crayEvents,burrow,timing,targets,biteSurface:crayBiteSurface,qEmergence:()=>{if(clip!=='cast'||!viewer?.W?.[viewer.jidx.Body])return null;const p=moveAt('Body',0,0,.33);return [p[0],.035,p[2]];},biteSockets:()=>{if(clip!=='cast'||!viewer?.W?.[viewer.jidx.JawLB])return null;return [moveAt('JawLB',0,.015,.66),moveAt('JawRA',0,.015,.66)];}};
}
 async function crayfishSculpt(){
  const fresh=(url)=>window.forgeFreshAsset?.(url)||url;
  const read=async file=>{const r=await fetch(fresh('./cray-v22/'+file),{cache:'no-store'});if(!r.ok)throw Error('Не вдалося завантажити '+file);return r.json();};
  const [spec,rig]=await Promise.all([read('river-guardian-v17.json'),initialized?null:read('base-rig-v22.json')]);
  if(!initialized){
    if(!Array.isArray(rig?.joints)||!rig.joints.length||!Array.isArray(rig.parts)||rig.parts.length)throw Error('Некоректний риг Рака');
    MODELS.crayfish=rig;sandKingCrayfish();initialized=true;
  }
  const model=MODELS.crayfish,joints=new Set(model.joints.map(j=>j.n));
  if(!Number.isFinite(spec.step)||spec.step<=0||!Array.isArray(spec.palette)||!spec.ranks)throw new Error('Некоректний формат моделі Рака');
  const all=new Map(),count=[0,0,0];
  for(let rank=1;rank<=3;rank++){
   if(!spec.ranks[rank])throw new Error('Відсутня форма Рака '+rank);
   for(const [joint,voxels] of Object.entries(spec.ranks[rank])){
    if(!joints.has(joint)||!Array.isArray(voxels))throw new Error('Невідомий суглоб Рака '+joint);
    for(const v of voxels){
     const [x,y,z,c]=v,col=spec.palette[c];
     if(![x,y,z,c].every(Number.isInteger)||typeof col!=='string')throw new Error('Некоректний воксель Рака');
     const key=[joint,x,y,z,c].join('/'),prior=all.get(key);
     if(prior)prior.r.push(rank);else all.set(key,{joint,x,y,z,col,r:[rank]});
     count[rank-1]++;
    }
   }
  }
  if(count.some(n=>n<8000||n>33500))throw new Error('Пропущені шари моделі Рака');
  const parts=[],cell=spec.step*1.013;
  for(const {joint,x,y,z,col,r} of all.values()){
   const put=st=>parts.push({n:'cray13_'+parts.length,j:joint,c:[x*spec.step,y*spec.step,z*spec.step],s:[cell,cell,cell],col,st,em:0});
   if(r.length===2&&r[0]===1&&r[1]===3){put([1,1]);put([3,3]);}else put([r[0],r[r.length-1]]);
  }
  const proxies=spec.contactProxies;
  if(!Array.isArray(proxies)||!proxies.length||proxies.some(p=>!joints.has(p.j)||!p.c?.every(Number.isFinite)||!p.s?.every(v=>Number.isFinite(v)&&v>0)))throw new Error('Некоректні точки контакту Рака');
  model.crayContactProxies=proxies;
  model.parts=parts;
  model.meta={...model.meta,version:spec.version,craySculpt:true,riverWard:!!spec.guardian,surfaceVoxels:count,visualReference:'cray-forms13'};
  info.crayfish.ref=fresh('./cray-v22/forms-v22.webp?forgeRev=cef808b36ff3a3745456');
  info.crayfish.e2='Відхилені плечові плавці та ребра на клешнях.';
  info.crayfish.e3='Виразний гребінь панцира, бронзові ребра та вузькі бірюзові шви.';
  info.crayfish.notes='Річковий вартовий: три форми броні, три удари з мальованими акцентами й підземний прорив.';
 }


window.forgeRegisterModernModel('crayfish',{
 async load(){if(!MODELS.crayfish?.meta?.craySculpt)await crayfishSculpt();},
 activate(){if(id==='crayfish'){state.yaw=59;state.pitch=17;}}
});

})();
/* Private Forge renderer: bake per-rank rigid skin buffers once; upload bone poses only. */
;(() => {
 'use strict';
 const isOff=new URLSearchParams(location.search).get('voxelPerf')==='0';
 if(isOff)return;
 const stress=new URLSearchParams(location.search).get('voxelStress')==='20000';
 const hexKey=(x,y,z)=>Math.round(x*1e5)+':'+Math.round(y*1e5)+':'+Math.round(z*1e5);
 const faces=[
  [0,1,[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],
  [0,-1,[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],
  [1,1,[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
  [1,-1,[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],
  [2,1,[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],
  [2,-1,[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]
 ];
 function splitStress(parts){
  if(!stress||parts.length>=20000)return parts;
  let remaining=Math.ceil((20000-parts.length)/7);
  const out=[];
  for(const p of parts){
   if(!remaining||Math.min(...p.s)<.015||p.em){out.push(p);continue;}
   remaining--;for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const t=p.mat.slice(),s=p.s.map(v=>v*.5);
    t[12]+=x*s[0]*.5;t[13]+=y*s[1]*.5;t[14]+=z*s[2]*.5;
    out.push({...p,s,mat:t,_subCell:true});
   }
  }
  return out;
 }
 function family(p){
  const [a,b,c]=p.s,uniform=Math.abs(a-b)<1e-7&&Math.abs(a-c)<1e-7;
  return uniform?a.toFixed(6):null;
 }
 function emit(T,parts,bones){
  const maps=new Map(),tmp=new T.Color(),groups=new Map();
  for(const p of parts){
   const f=family(p);if(!f)continue;
   const k=p.ji+'/'+f+'/'+(p._subCell?1:0);
   let map=maps.get(k);if(!map)maps.set(k,map=new Set());
   map.add(hexKey(p.mat[12],p.mat[13],p.mat[14]));
  }
  function baked(p,rec){
   const x=p.mat[12],y=p.mat[13],z=p.mat[14],center=[x,y,z],g=family(p);
   const map=g&&maps.get(p.ji+'/'+g+'/'+(p._subCell?1:0));
   // Explicit normalized voxel sizes are deliberately 1.013*cell for seam
   // coverage. Only drop a full face if a same-bone, same-size cell covers it.
   const logical=p._subCell?p.s[0]:p.s[0]/1.013;
   tmp.setRGB(...p.col,T.SRGBColorSpace);
   for(const [axis,sign,corner] of faces){
    const visible=!map||![p.s[0],logical].some(dist=>{
     const v=center.slice();v[axis]+=dist*sign;return map.has(hexKey(...v));
    });
    if(!visible)continue;
    const i=rec.p.length/3,normal=[0,0,0];normal[axis]=sign;
    for(const c of corner){
     for(let q=0;q<3;q++){rec.p.push(center[q]+c[q]*p.s[q]*.5);rec.n.push(normal[q]);}
     rec.c.push(tmp.r,tmp.g,tmp.b);
     rec.bi.push(p.ji,0,0,0);rec.bw.push(1,0,0,0);
    }
    rec.i.push(i,i+1,i+2,i,i+2,i+3);
   }
  }
  for(const p of parts){
   const k=p.em?1:0;
   let r=groups.get(k);if(!r)groups.set(k,r={p:[],n:[],c:[],bi:[],bw:[],i:[]});
   baked(p,r);
  }
  return [...groups].map(([glow,r])=>{
   const g=new T.BufferGeometry();
   for(const [n,v,s] of [['position',r.p,3],['normal',r.n,3],['color',r.c,3],['skinWeight',r.bw,4]])
    g.setAttribute(n,new T.Float32BufferAttribute(v,s));
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(r.bi,4));
   g.setIndex(r.i);
   return {g,glow,triangles:r.i.length/3};
  });
 }
 window.createForgeCraySkin=function(T,root,mask){
  const meshes=[],masks=[],geos=[];
  const lite=!!window.forgeGraphicsInfo?.().software;
  // There are no body shadow casters on this hare path. Per-vertex lighting
  // is substantially cheaper in software while keeping pigment and mesh.
  const Material=lite?T.MeshLambertMaterial:T.MeshStandardMaterial;
  const isCray=id==='crayfish',river=!!(isCray&&viewer?.model?.meta?.riverWard),riverEnergy={value:0};
  const surface=lite?{vertexColors:true}:{vertexColors:true,roughness:river?.68:isCray?.74:.92,metalness:river?.08:isCray?.055:0};
  const solidMat=new Material(surface);
  const glowMat=new Material({...surface,emissive:0x142a19,emissiveIntensity:.75});
  const maskMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:T.DoubleSide});
  const qMaskClip={value:0};
  // Standard skinning fetches four matrices, but each voxel has precisely
  // one owning joint. Preserve the standard lighting with one matrix fetch.
  const isFrog=id==='frog',phaseValue={value:0};
  for(const mat of [solidMat,glowMat,maskMat]){
   mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <skinbase_vertex>',[
     '#ifdef USE_SKINNING',
     'mat4 boneMatX = getBoneMatrix( skinIndex.x );',
     'mat4 boneMatY = mat4( 0.0 );',
     'mat4 boneMatZ = mat4( 0.0 );',
     'mat4 boneMatW = mat4( 0.0 );',
     '#endif'
    ].join('\n'));
    // The full-screen outline uses a depthless mask. Clip only submerged Cray silhouette
    // fragments in the Q emergence/entry; the above-soil hull keeps its normal black outline.
    if(isCray&&mat===maskMat){
     shader.uniforms.forgeCrayQMaskClip=qMaskClip;
     shader.vertexShader='varying float vCrayMaskWorldY;\n'+shader.vertexShader.replace('#include <project_vertex>',
      'vCrayMaskWorldY=(modelMatrix*vec4(transformed,1.0)).y;\n#include <project_vertex>');
     shader.fragmentShader='varying float vCrayMaskWorldY; uniform float forgeCrayQMaskClip;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(forgeCrayQMaskClip>0.5&&vCrayMaskWorldY<0.022)discard;');
    }
    if(river&&mat===solidMat){
     shader.uniforms.forgeCrayRiverEnergy=riverEnergy;
     shader.fragmentShader='uniform float forgeCrayRiverEnergy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
      '#ifdef USE_COLOR',
      // Isolate only the petrol-green tips of the carved seams in the existing color buffer.
      'float petrol = smoothstep(0.022,0.082,vColor.g-vColor.r) * smoothstep(0.024,0.068,vColor.b) * (1.0-smoothstep(0.04,0.102,vColor.g-vColor.b));',
      'outgoingLight += petrol*vec3(0.024,0.093,0.087)*forgeCrayRiverEnergy;',
      '#endif',
      '#include <opaque_fragment>'
     ].join('\n'));
    }
    if(isFrog){
     shader.uniforms.forgeFrogPhase=phaseValue;
     shader.vertexShader='varying vec3 vFrogCell;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvFrogCell=position;');
     shader.fragmentShader='varying vec3 vFrogCell; uniform float forgeFrogPhase;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(forgeFrogPhase>0.001){vec3 cell=floor(vFrogCell*35.0+0.07);float dust=fract(sin(dot(cell,vec3(57.51,13.43,93.63)))*43758.31);if(dust<forgeFrogPhase)discard;}');
    }
   };
   mat.customProgramCacheKey=()=>isFrog?'forge-rigid-frog-phase-v1':river&&mat===solidMat?'forge-rigid-cray-river-v1':isCray&&mat===maskMat?'forge-rigid-cray-q-mask-v20':'forge-rigid-one-bone-v2';
  }
  const radii=new Float32Array(viewer.J.length),point=new T.Vector3();
  for(const p of viewer.parts){
   if(!Number.isInteger(p.ji))continue;
   radii[p.ji]=Math.max(radii[p.ji],Math.hypot(
    Math.abs(p.mat[12])+p.s[0]/2,Math.abs(p.mat[13])+p.s[1]/2,Math.abs(p.mat[14])+p.s[2]/2));
  }
  function bounds(camera,w,h){
   let xmin=1,ymin=1,xmax=-1,ymax=-1;
   const P=camera.projectionMatrix.elements;
   for(let j=0;j<bones.length;j++)if(radii[j]&&viewer.W[j]){
    const W=viewer.W[j],r=radii[j];
    point.set(W[12],W[13],W[14]).applyMatrix4(camera.matrixWorldInverse);
    const depth=-point.z,near=depth-r;
    if(near<=camera.near)return null;
    const px=point.x*P[0]/depth,py=point.y*P[5]/depth;
    const rx=P[0]*r/near*(1+Math.abs(point.x)/depth),ry=P[5]*r/near*(1+Math.abs(point.y)/depth);
    xmin=Math.min(xmin,px-rx);xmax=Math.max(xmax,px+rx);ymin=Math.min(ymin,py-ry);ymax=Math.max(ymax,py+ry);
   }
   const x0=Math.max(0,Math.floor((xmin+1)*w/2)-5),y0=Math.max(0,Math.floor((ymin+1)*h/2)-5);
   const x1=Math.min(w,Math.ceil((xmax+1)*w/2)+5),y1=Math.min(h,Math.ceil((ymax+1)*h/2)+5);
   return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null;
  }
  const neutral=new T.Matrix4(),b=new T.Bone(),bones=viewer.J.map(()=>new T.Bone());
  for(const bone of bones){b.add(bone);bone.matrixAutoUpdate=false;}
  // Both passes use the same GPU bone texture and immutable vertex buffers.
  const skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  skeleton.computeBoneTexture();
  const values=new Map();let rank=0,stats={mode:'rigid-skin',input:0,triangles:0,bones:bones.length,stress};
  const grouped=(isFrog||isCray)&&!stress,valid=p=>Number.isInteger(p.ji);
  const common=grouped?viewer.parts.filter(p=>valid(p)&&p.st[0]===1&&p.st[1]===3):[];
  let shared=null,disposed=false,idle=0,timer=false;
  function turnOff(){for(const o of meshes)o.visible=false;for(const o of masks)o.visible=false;}
  function build(parts){
   const baked=emit(T,parts,bones),o={input:parts.length,triangles:baked.reduce((n,x)=>n+x.triangles,0)};
   o.pairs=baked.map(({g,glow})=>{
    const main=new T.SkinnedMesh(g,glow?glowMat:solidMat),outer=new T.SkinnedMesh(g,maskMat);
    for(const m of [main,outer]){
     m.bind(skeleton,neutral);m.bindMode='detached';m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;
    }
    main.receiveShadow=!glow&&!lite;root.add(main);mask.add(outer);
    geos.push(g);meshes.push(main);masks.push(outer);return [main,outer];
   });
   return o;
  }
  function prepare(next){
   if(values.has(next))return;
   if(!grouped){
    values.set(next,build(splitStress(viewer.parts.filter(x=>valid(x)&&x.st[0]<=next&&next<=x.st[1]))));
    return;
   }
   if(!shared)shared=build(common);
   const detail=build(viewer.parts.filter(x=>valid(x)&&!(x.st[0]===1&&x.st[1]===3)&&x.st[0]<=next&&next<=x.st[1]));
   values.set(next,{pairs:shared.pairs.concat(detail.pairs),input:shared.input+detail.input,triangles:shared.triangles+detail.triangles});
  }
  function activate(next){
   turnOff();prepare(next);
   const o=values.get(next);
   rank=next;stats={...stats,input:o.input,triangles:o.triangles,shared:grouped?common.length:null};
  }
  function warmRanks(){
   if(disposed||idle||!grouped||!['frog','crayfish'].includes(id)||clip!=='idle')return;
   const next=[2,3].find(n=>!values.has(n));if(!next)return;
   const fn=()=>{
    idle=0;
    if(disposed||!['frog','crayfish'].includes(id)||clip!=='idle')return;
    prepare(next);
   };
   timer=!window.requestIdleCallback;
   idle=timer?window.setTimeout(fn,96):window.requestIdleCallback(fn,{timeout:850});
  }
  function frame(next,vis=true,phase=0){
   phaseValue.value=phase;
   if(isCray)qMaskClip.value=clip==='cast'&&window.craySandQA?.timing().reach?1:0;
   if(river){
    const t=Number.isFinite(clock)?clock:0,a=((attackIndex||0)%3+3)%3,k=[.40,.38,.56][a];
    // One subdued push of light from the shell, not a blinking outline or emissive haze.
    const ramp=(x,lo,hi)=>{let u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u);};
    riverEnergy.value=.24+(clip==='attack'?.58*ramp(t,k-.14,k-.02)*(1-ramp(t,k+.035,k+.19)):0);
   }
   if(next!==rank)activate(next);
   const pairs=values.get(next).pairs;
   for(const [main,outer] of pairs){main.visible=outer.visible=vis;}
   if(grouped)warmRanks();
   if(!vis)return;
   for(let i=0;i<bones.length;i++){
    if(!viewer.W[i])continue;
    bones[i].matrixWorld.fromArray(viewer.W[i]);
   }
  }
  frame(1);
  return {frame,bounds,stats:()=>({...stats,prepared:[...values.keys()]}),dispose(){
   disposed=true;if(idle){if(timer)clearTimeout(idle);else window.cancelIdleCallback?.(idle);}
   for(const x of meshes)root.remove(x);for(const x of masks)mask.remove(x);
   for(const g of geos)g.dispose();for(const m of [solidMat,glowMat,maskMat])m.dispose();
   skeleton.dispose();
  }};
 };
})();

window.forgeCrayV13=()=>id==='crayfish'&&!!viewer?.model?.meta?.craySculpt;
// Underground is represented by authored soil, not a model hanging below
// the edge of the preview platter. Affect only the current native Cray body.
;(function installCrayBurrowVisibility(){
 let lastViewer=null,lastClock=NaN,lastZ=NaN,lastTraining=null,hidden=false;
 window.forgeCrayBodyVisible=function(t=clock){
  if(clip!=='cast'||!window.forgeCrayV13?.()||!window.craySandQA)return true;
  const z=trainingDistance(),enabled=!!training.enabled;
  if(lastViewer!==viewer||lastClock!==t||lastZ!==z||lastTraining!==enabled){
   lastViewer=viewer;lastClock=t;lastZ=z;lastTraining=enabled;
   const qa=window.craySandQA;
   hidden=qa.timing().reach&&qa.burrow(t).sink>.58;
  }
  return !hidden;
 };
 // Dom/WebGL/CPU backends, plus the non-rigid silhouette fallback.
 const visible=forgePiePartVisible;
 forgePiePartVisible=function(v,p){
  return visible(v,p)&&!(id==='crayfish'&&v===viewer&&!window.forgeCrayBodyVisible());
 };
})();

/* Reference-board mineral FX, authored as irregular convex fractured faces.
   Mesh stays in world space; transform and action clock provided by the stage. */
/* CRAY_ZODIAC_R21 — two opposed curls, drawn in 3D above the real poisoned head. */
const crayZodiacOutline=(()=>{
  // Each coil runs fully around the loop, then flows out along its open calligraphic tail.
  const path=[];
  for(let i=0;i<=10;i++){const a=1.98+i/10*2*Math.PI;path.push([-.208+.102*Math.cos(a),.019+.102*Math.sin(a)]);}
  const C=path.at(-1),A=[-.139,.202],B=[.176,.231],D=[.319,.153];
  for(let i=1;i<=6;i++){const u=i/6,k=1-u;path.push(C.map((p,j)=>k*k*k*p+3*k*k*u*A[j]+3*k*u*u*B[j]+u*u*u*D[j]));}
  return [path,path.map(p=>[-p[0],-p[1]])];
})();
function crayZodiacBasis(top,eye){
 if(!top)return null;
 if(!eye)return [1,0,0];
 const x=eye[0]-top[0],z=eye[2]-top[2],d=Math.hypot(x,z);
 return d>.001?[z/d,0,-x/d]:[1,0,0];
}
function crayZodiacPaths(top,right,age,duration,small,compact=false){
 if(age<0||age>=duration)return null;
 const R=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u);};
 const rise=R((age+.028)/.13),fall=R((duration-age)/.19),opacity=rise*fall;
 if(opacity<.012)return null;
 const size=(small?1.12:1.04)*(compact?.91:1)*(.66+.34*rise)*(.65+.35*fall);
 const project=(u,v)=>[top[0]+right[0]*u*size,top[1]+v*size,top[2]+right[2]*u*size];
 return {paths:crayZodiacOutline.map(path=>path.map(p=>project(...p))),outline:crayZodiacOutline,project,size,opacity,age};
}
function crayZodiacTriangles(g,draw){
  // Stroke silhouette uses two broad flat pigment planes and soft near-outline, no transparent quad or font atlas.
  const paths=g.outline,move=g.project,v=.41+.59*g.opacity;
  for(let l=0;l<paths.length;l++){
    const path=paths[l];let prev=null;
    for(let i=0;i<path.length;i++){
      const p=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
      const taper=i>12?1-.40*(i-12)/(path.length-13):1;
      const w=(.047+.004*Math.sin(i*.61))*taper,nx=-dy/L,ny=dx/L;
      const left=move(p[0]+nx*w,p[1]+ny*w),right=move(p[0]-nx*w,p[1]-ny*w),outer=move(p[0]+nx*w*.49,p[1]+ny*w*.49),inner=move(p[0]-nx*w*.56,p[1]-ny*w*.56);
      if(prev){
        const body=l===0?'#99e4a8':'#d2dfa8',skin=i>12?'#f1da94':body;
        draw(prev.left,left,prev.outer,'#162a30',v);draw(left,outer,prev.outer,'#162a30',v);
        draw(prev.inner,inner,prev.right,'#243731',v);draw(inner,right,prev.right,'#243731',v);
        draw(prev.outer,outer,prev.inner,skin,v);draw(outer,inner,prev.inner,i%9===4?'#d9f1bd':skin,v);
      }
      prev={left,right,outer,inner};
    }
  }
}

window.createCrayRefFX=function(T,scene){
 const limit=12000,pos=new Float32Array(limit*3),rgb=new Float32Array(limit*3),g=new T.BufferGeometry();
 for(const [name,arr] of [['position',pos],['color',rgb]])g.setAttribute(name,new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:true}),mesh=new T.Mesh(g,mat);mesh.name='Crayfish: riverbed contact';mesh.frustumCulled=false;scene.add(mesh);
 const pal=['#513b30','#8c6950','#b68a60','#685347','#c18446','#efba74','#7a783d','#a7aa53','#b19270','#5c5733'].map(c=>new T.Color(c));let n=0;
 const r=i=>{const x=Math.sin(i*74.137+3.721)*37413.37;return x-Math.floor(x)},sat=x=>Math.max(0,Math.min(1,x)),env=u=>Math.sin(Math.PI*sat(u));
 function tri(a,b,c,k,v){if(n+3>limit)return;const color=pal[k];for(const p of [a,b,c]){let j=3*n++;pos[j]=p[0];pos[j+1]=p[1];pos[j+2]=p[2];rgb[j]=color.r*v;rgb[j+1]=color.g*v;rgb[j+2]=color.b*v}}
 /* Cray15 anime basic attacks. Uses the existing terrain-effect mesh and buffer. */
 const paintedColors=new Map();
 function triHex(a,b,c,hex,value=1){
  if(n+3>limit)return;
  let col=paintedColors.get(hex);
  if(!col){col=new T.Color(hex);paintedColors.set(hex,col);}
  for(const p of [a,b,c]){const j=3*n++;pos[j]=p[0];pos[j+1]=p[1];pos[j+2]=p[2];rgb[j]=col.r*value;rgb[j+1]=col.g*value;rgb[j+2]=col.b*value;}
 }
 // Native contact brushwork: the center remains the collision socket, not a projected sprite.
 const brushKeys=pal.length;
 for(const c of ['#ffcc6d','#bd4825','#338d85','#17454e','#323d6a','#26344f','#ac5e4d','#a96327','#efa643','#453052'])pal.push(new T.Color(c));
 // Bent two-sided brush surface, with a raised imperfect spine and broadside facets.
 // w is across Y for a near-horizontal stroke. d adds real thickness into the floor plane.
 function contactBrush(a,b,w,d,k,edge,seed,spread=.55){
   if(w<.001)return;
   const offX=b[0]-a[0],offY=b[1]-a[1],offZ=b[2]-a[2],m=Math.hypot(offX,offY)||1;
   let A=a,B=a,C=a;
   for(let i=1;i<=5;i++){
     let u=i/5,v=i===5?0:((i===1?.93:i===2?1:i===3?.62:.28)+r(seed+i)*.15)*w;
     let curl=spread*Math.sin(u*Math.PI)*w,bias=(u===1?0:(r(seed+7+i)-.5)*v*.72)+curl;
     let cx=a[0]+offX*u-offY/m*bias,cy=a[1]+offY*u+offX/m*bias,cz=a[2]+offZ*u;
     const D=[cx-offY/m*v,cy+offX/m*v,cz],E=[cx+offY/m*v*.72,cy-offX/m*v*.72,cz],F=[cx,cy,cz+d*(i===5?0:Math.sin(u*Math.PI))];
     if(i>1){tri(A,D,F,edge,.76+i*.049);tri(A,F,C,k,.86+i*.027);tri(B,C,F,k,.91);tri(B,F,E,edge,.75+i*.045);}
     else {tri(a,D,F,edge,.80);tri(a,F,E,k,1.0);}
     A=D;B=E;C=F;
   }
 }
 /* CRAY_AA16_TIP_CUES: existing hit gates only, world-space jaw gap and inherited downstroke. */

 // CRAY_ANIME_HIT_BEAT_R17 — opaque raised gouache with a torn silhouette, not emissive sprites.
 function crayGouache(A,B,w,lift,salt,light='#fff4d5',dark='#8f593b',vein=null){
   if(w<.001)return;
   const d=B.map((v,i)=>v-A[i]),m=Math.hypot(d[0],d[1],d[2])||1;
   let nx=d[2],ny=(d[0]-.75*d[2])*.62,nz=-d[0];
   let nm=Math.hypot(nx,ny,nz)||1;nx/=nm;ny/=nm;nz/=nm;
   if(Math.hypot(d[0],d[2])<.15*m){nx=.81;ny=.05;nz=.58;}
   const draw=(u,h,up=0)=>[A[0]+d[0]*u+nx*h,A[1]+d[1]*u+ny*h+up,A[2]+d[2]*u+nz*h];
   let edge=A,ridge=A,shade=A;
   for(let j=1;j<=7;j++){
     let u=j/7,base=(j===7?0:Math.sin(Math.PI*u)**.65)*w,z=.68+.65*r(salt+j*13);
     if(j===4)z*=.31;
     const a=draw(u,base*z,lift*base),b=draw(u,-base*.53,lift*base*.43),q=draw(u,-base*.03,lift*base*1.72);
     triHex(edge,a,q,light,j===3||j===6?.84:1);
     if(j>1)triHex(edge,q,ridge,vein&&j>=2&&j<=5?vein:light,.95+(j%3)*.035);
     triHex(shade,ridge,q,dark,.72+.056*j);triHex(shade,q,b,dark,.82);
     edge=a;ridge=q;shade=b;
   }
 }

 function painted01(p,age,type,seed,list,tHit){
   if(age<0||age>(type===0?.285:.45))return;
   const K=brushKeys,x=p[0],y=p[1],z=p[2];
   const plus=(a,b)=>a.map((v,i)=>v+b[i]),blend=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
   const get=(dt)=>{let f=list[Math.max(0,Math.min(list.length-1,Math.round((tHit+dt-list[0].t)*100)))];return f.aa?.[0]&&f.aa?.[1]?blend(f.aa[0],f.aa[1],.5):f.p};
   const tip=get(0),gap=blend(p,tip,.30);
   if(type===0){
     const glow=1-sat(age/.115),dir=tip[0]>.05?1:-1;
     // One asymmetrical cut opens from the gap. A raised facet keeps the source visible beside the upper finger.
     const face=plus(gap,[.16,.19,.20]),outer=plus(face,[dir*.27,.17,.34]),far=plus(face,[-dir*.36,.055,.23]);
     if(glow>.006){
       contactBrush(p,face,.062*glow,.058,K,K+1,seed,.02);

       const snap=1-sat(age/.078),pop=1-sat(age/.123);
       if(snap>.01){
         const bridge=plus(face,[.083,.076,.114]);
         // Two disjoint pulling tines made by the two closing halves, not a circular manga star.
         crayGouache(p,bridge,.094*snap,.42,seed+341,'#ffb637','#7e2526','#f26a2c');
         const tip=plus(face,[-.14,.29,.45]);
         crayGouache(bridge,tip,.123*snap,.43,seed+356,'#fa7f31','#a62f23','#ffba43');
         const lit=blend(bridge,tip,.21);
         crayGouache(plus(lit,[.024,.027,.014]),plus(blend(bridge,tip,.84),[.023,.008,.015]),.023*snap,.26,seed+360,'#ffe9ac','#ffb43d');
         crayGouache(plus(face,[.04,.018,.12]),plus(face,[.28,-.087,.39]),.067*snap,.30,seed+367,'#ec581f','#78282b','#ff9632');
       }
       if(pop>.015)for(let f=0;f<3;f++){
         const q=sat(age/.123),a=plus(face,[.117+f*.092+.14*q,.076+.074*(f%2)+.18*q,.31+f*.059+.27*q]);
         crayGouache(a,plus(a,[.079+.026*f,.039-f*.024,.071]),.042*pop,.30,seed+400+f,f===0?'#64aea0':'#23877b','#143d48','#79ada0');
       }

       contactBrush(face,outer,.068*glow,.078,K,K+1,seed+21,-.12);
       contactBrush(face,far,.027*glow,.064,K+1,K+1,seed+45,.15);
       contactBrush(face,plus(face,[.16,-.05,-.28]),.029*glow,.056,K+1,K+1,seed+85,.14);
       contactBrush(plus(face,[.014,.016,.018]),plus(face,[.127,.040,.29]),.020*glow,.045,K,K,seed+100,.05);
     }
     for(let i=0;i<6;i++){
       let s=seed+41+i*7,u=(age-i*.009)/.22;
       if(u<0||u>=1)continue;
       let h=r(s+1),f=r(s+2),q=sat(u/.17)*sat((1-u)/.28),dx=(i===5?-.54:.17+.53*h)*(.51+u);
       let X=face[0]+dx,Y=face[1]+(f-.41)*(.21+.41*u)-u*u*.23,Z=face[2]+(.20+.55*h)*u;
       if(Y<.06)continue;
       contactBrush([X,Y,Z],[X+(.055+h*.065),Y+.037*(f-.21),Z+.11],(.022+h*.013)*q,.018*q,K+2,K+3,s);
     }
     return;
   }
   const fade=1-sat(age/.262),lift=.48+.52*sat(age/.095);

   const beat=1-sat(age/.109),split=.32+.68*sat(age/.072);
   if(beat>.02){
     // Single coherent contact beat: black wedge grazes the moving dactyl; cream rises off the wet footing.
     const edge=plus(get(-.052),[.112,.044,.225]),clash=plus(p,[.118,.085,.187]),foot=[x+.095,.105,z+.48];
     crayGouache(edge,clash,.103*beat,.22,seed+500,'#555485','#35375b','#757c9f');
     crayGouache(clash,p,.065*beat,.15,seed+501,'#ffc45c','#70445d','#f1903d');
     const tongue=plus(foot,[-.26,.94*split,.67*split]);
     crayGouache(foot,tongue,.165*beat,.42,seed+541,'#f7a227','#5e3b61','#fac756');
     const glazeA=plus(blend(foot,tongue,.18),[.045,.027,.015]),glazeB=plus(blend(foot,tongue,.79),[.024,.026,.015]);
     crayGouache(glazeA,glazeB,.029*beat,.34,seed+555,'#ffe89a','#d8812f');
     crayGouache(plus(foot,[.18,.018,.10]),plus(foot,[.33,.68*split,.68*split]),.111*beat,.36,seed+562,'#df8b29','#574562','#e9b350');
     for(let i=0;i<5;i++){
       let s=seed+590+i*11,far=r(s+2),g=r(s+5),sign=i<3?-1:1;
       let a=[x+sign*(.09+.38*far)*split,.16+(.34+.53*g)*split,z+.51+(.18+.43*far)*split];
       crayGouache(a,[a[0]+sign*(.06+.09*g),a[1]+.045+.105*far,a[2]+.061],(.029+.017*far)*beat,.14,s,i===4?'#7382ad':i%2?'#faca58':'#de7e30',i%2?'#79506e':'#715071');
     }
   }

   // One compact riverbed upheaval, not radial spokes: lower wet clay with two shallow breaking crests.
   if(fade>.015){
     for(let i=0;i<5;i++){const j=i-2,w=.21+.05*(1-Math.abs(j)*.25),H=(.09+.13*(1-Math.abs(j)*.27))*lift;flake(x+j*.197,.042,z+.51+(.14-Math.abs(j)*.038),w*fade,H*fade,.19*fade,.54+j*.30,.23*j,seed+57+i,K+9,K+7);}
     for(let i=0;i<10;i++){
     let s=seed+26*i,f=r(s+12),j=(i/9-.48)*2,dz=.18+(1.0-Math.abs(j)*.63)*(.53+.21*f),dx=j*.91;
     let root=[x+dx*.42,.068,z+dz*.47],tipAt=[x+dx*(.82+.19*sat(age/.21)),.10+(.47+.57*f)*lift*(1-.46*Math.abs(j)),z+dz*(.69+.24*sat(age/.16))];
     if(i===2||i===7)tipAt[1]+=.14*lift;
     contactBrush(root,tipAt,(.091+.039*f)*fade,.105*fade,K+7+(i%2),K+9,s,i%2?-.23:.14);
     if(i%2===0)contactBrush(root,plus(tipAt,[.016,-.12,.025]),.029*fade,.129*fade,K+8,K+6,s+72,.12);
     if(i<8)flake(root[0]+.10*j,.04,root[2]+.16,.128*fade,.049*fade,.18*fade,1.3*i,.20*j,s,K+9,K+7);
   }}
   // Source describes the last few centimeters of the actual descending jaws, angled toward the confirmed contact.
   const ink=1-sat(age/.087);
   if(ink>.02){
     const a=get(-.10),b=get(-.052),c=gap;
     contactBrush(plus(c,[.025,.052,.04]),p,.033*ink,.041,K+5,K+6,seed+19);
     for(let i=0;i<3;i++){
       let d=(i-.82)*.055,s=seed+i*17,da=[d,.003,.055+i*.037];
       const from=plus(blend(a,b,i*.18),da),inter=plus(b,da),end=plus(blend(b,c,.90-i*.11),[d,.0,.072+i*.01]);
       contactBrush(from,inter,(.022+r(s)*.022)*ink,.029,K+4,K+5,s,.21);
       contactBrush(inter,end,(.031+r(s)*.017)*ink,.038,K+4,K+5,s+4,.18);
     }
   }
   for(let i=0;i<11;i++){
     let s=seed+i*23,h=r(s+1),d=r(s+9),u=(age-.007*i)/(.27+.1*d);
     if(u<0||u>=1)continue;
     let q=1-u*u,X=x+(r(s+14)<.50?-1:1)*(.18+(.27+.82*h)*u),Y=.055+(.32+.69*d)*env(u),Z=z+.20+(.28+.62*r(s+7))*u,W=(.034+.058*h)*q;
     flake(X,Y,Z,W,(.028+.051*d)*q,W*.92,u*5+h,(-.84+1.58*r(s+18))*u,s,K+9,i%3===0?K+6:3);
   }
 }

/* CRAY_REF_PAINTED_TAIL_3_R16 — continuous shallow river curl, painted along the real fan edge. */
function paintedTailFX(F,t,tailSamples,hit=null){
 if(!tailSamples?.length||t<.265||t>=.96)return;
 const small=!!F.small,sat=x=>Math.min(1,Math.max(0,x)),S=x=>{x=sat(x);return x*x*(3-2*x);},near=!!hit;
 const tri=near?F.tri:(a,b,c,hex,v)=>{const U=p=>[p[0],.017+(p[1]-.017)*.52,p[2]];F.tri(U(a),U(b),U(c),hex,v)};
 const rnd=i=>{const x=Math.sin(6.11+i*71.936)*41528.358;return x-Math.floor(x);};
 const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),m=(a,b,u)=>a+(b-a)*u;
 const direction=(a,b)=>{let x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z)||1;return[x/d,z/d];};
 const a0=tailSamples[0].t,dt=tailSamples.length>1?tailSamples[1].t-a0:.01,hasFan=!!tailSamples[0].l;
 const get=(time)=>{
  let k=Math.min(tailSamples.length-1,Math.max(0,(time-a0)/dt)),i=Math.min(tailSamples.length-2,Math.floor(k)),u=k-i;
  let a=tailSamples[i],b=tailSamples[i+1];if(!a||!b)return tailSamples.at(-1);
  const p=mix(a.p,b.p,u);return hasFan?{p,l:mix(a.l,b.l,u),r:mix(a.r,b.r,u)}:{p};
 };
 /* CRAY_TAIL_R19 — loaded river brace, cross-fan water peel, advancing paint-capped shock. */
 const C=['#174458','#215e68','#138f8b','#24b2a1','#62d5b9','#d9e8ca','#fff1ce','#b0754b','#512f2d'];
 const stroke=(A,B,C0,D,k,v=1)=>{tri(A,B,C0,k,v);tri(B,D,C0,k,v*.985);};
 const age=hit?.source==='Fan'&&hit.point?t-hit.time:null;
 if(t<.429&&F.brace){
   const b=F.brace,load=S((t-.266)/.061)*(1-S((t-.361)/.068));
   // Interrupted shallow pressure lines off the pincer, not a ring nor a separate impact.
   if(load>.012)for(let k=0;k<2;k++){
     let last=null;
     for(let i=0;i<8;i++){
       let u=i/7,along=(u-.51)*(.43+k*.13),belly=Math.sin(Math.PI*u)**.70;
       let d=.05+k*.076+.078*load,base=[b[0]+along,.026+.012*load,b[2]+d+u*.14],next=[base[0]-.021*load*belly,.037+.017*load*belly,base[2]+.062*load*belly];
       if(last&&i!==3-k)stroke(last[0],base,last[1],next,C[k===0?2:1],.74+.14*load);
       last=[base,next];
     }
   }
 }
 // The low teal peel is attached to the full live fan edge through the release corridor.
 if(hasFan&&t>=.377&&t<.705){
   const x=t,spread=S((t-.377)/.102)*(1-S((t-.604)/.101)),low=near?1:.42;
   if(spread>.012){
     const n=small?9:13,nRows=5,rows=[];
     const dir=direction(get(x-.023).p,get(x+.017).p);
     for(let j=0;j<=nRows;j++){
       let u=j/nRows,lag=u*.077,q=get(x-lag),nx=dir[0],nz=dir[1],front=spread*(1-u)**.9*low;
       let row=[];
       for(let i=0;i<=n;i++){
         const w=i/n,belly=Math.sin(Math.PI*w)**.62,edge=mix(q.l,q.r,w),s=(.025+.34*u)*front*belly;
         const shoulder=(.031+.072*Math.sin(w*12+u*7)*front)*belly;
         const y=.04+Math.min(.64,Math.max(0,edge[1]-.08))*(1-u)**1.45+(.105+.105*u)*front*belly;
         row.push([edge[0]+nx*s+shoulder*nx,near?y:Math.min(.374,y),edge[2]+nz*s+shoulder*nz]);
       }rows.push(row);
     }
     for(let j=1;j<=nRows;j++)for(let i=1;i<=n;i++){
       let a=rows[j-1],b=rows[j],u=i/n,v=(.88+.12*Math.sin(u*11+j*.7));
       stroke(a[i-1],a[i],b[i-1],b[i],C[j===1?4:j<4?3:2],v);
       if(near&&j===1&&i%4!==0&&i!==1&&i!==n){
         const pp=q=>[q[0],q[1]+.014,q[2]],f=rows[0];
         const e=pp(f[i-1]),end=pp(f[i]),side=mix(f[i],b[i],.42),sm=mix(f[i-1],b[i-1],.23);
         side[1]+=.019;sm[1]+=.013;stroke(e,end,sm,side,C[5],.89+u*.095);
       }
     }
   }
 }
 if(age!==null&&age>=0&&age<.342){
   const P=hit.point,edge=get(hit.time),pathDir=direction(get(hit.time-.048).p,get(hit.time+.031).p),dx=pathDir[0],dz=pathDir[1];
   const vx=dz,vz=-dx,move=S(age/.325),burst=S(age/.034),fall=1-S((age-.138)/.204),height=(.38+.34*burst)*fall;
   const length=.085+1.29*move,spread=(.36+.44*burst+.11*move)*fall,width=small?10:15;
   const fanMid=hasFan?mix(edge.l,edge.r,.5):edge.p,root=mix(fanMid,P,.74);
   const pos=(u,forward,h)=>{const shift=u*spread,jag=(.033*Math.sin(u*17+age*7)+.031*Math.sin(u*5+2))*fall;return[root[0]+dx*(forward+jag)+vx*shift,Math.max(.026,h),root[2]+dz*(forward+jag)+vz*shift];};
   let previous=null;
   for(let i=0;i<=width;i++){
     const u=(-1+2*i/width),hump=Math.max(0,1-Math.abs(u)**1.9),slant=.26*u+.22*u*u+.035*Math.sin(u*13),h=height*hump*(.78+.22*Math.sin(u*5+1.3));
     const p=length+slant*spread;
     const row=[pos(u,p-.43*fall,.032),pos(u,p-.19*fall,.064+h*.28),pos(u,p+.061*fall,.038+h),pos(u,p+.16*fall,.04+h*.88),pos(u,p+.077*fall,.036+h*.50),pos(u,p+.25*fall,.036)];
     if(previous){
       const [a,b,c,d,e,f]=previous,[A,B,C0,D,E,F0]=row;
       stroke(a,A,b,B,C[0],.92);stroke(b,B,c,C0,C[2],.96);
       stroke(c,C0,d,D,C[4],.97);stroke(d,D,e,E,C[1],.94);
       stroke(e,E,f,F0,C[0],.94);
       // Broad cream undercut traverses the actual ejected water front, then tears at the edges.
       if(i!==3&&i!==width-3&&height>.035&&Math.abs(u)<.92){
         const lip0=mix(c,d,.30),lip1=mix(C0,D,.28),tip0=mix(d,e,.43),tip1=mix(D,E,.36);
         for(let p0 of [lip0,lip1,tip0,tip1]){p0[1]+=.018;p0[0]+=dx*.013;p0[2]+=dz*.013;}
         stroke(lip0,lip1,tip0,tip1,age<.114&&i%3!==0?C[6]:C[5],.95);
       }
       if(age<.086&&Math.abs(u)<.72&&i%4!==0){
         let snap=1-S(age/.086),a0=pos(u,p-.16,.052+h*.94),b0=pos(u+.082,p+.11,.051+h*.88),top=pos(u+.019,p+.03,.07+h+.13*snap);
         tri(a0,b0,top,C[6],.97);
       }
     }
     previous=row;
   }
   for(let i=0;i<(small?9:14);i++){
     const s=940+i*37,u=(age-i*.002)/(.235+.075*rnd(s+18));
     if(u<0||u>=1)continue;
     const side=(rnd(s+4)-.46)*(i%4===0?1.52:1.04),g=rnd(s+6),push=(.21+.99*g)*S(u),h=(i%5===0?.34:.53+g*.39)*Math.sin(Math.PI*u)*(1-.24*u);
     const a0=[P[0]+dx*push+vx*side*(.21+u),.045+h,P[2]+dz*push+vz*side*(.21+u)],scale=(.038+.055*rnd(s+22))*(1-u*u),f=i%5===0,gap=scale*(f?.83:1.3);
     const A=[a0[0]-vx*scale*.72,a0[1]-scale*.30,a0[2]-vz*scale*.72],B=[a0[0]+vx*scale*.38,a0[1]+scale*.40,a0[2]+vz*scale*.38],
           D=[a0[0]+dx*gap+vx*scale*.22,a0[1]+scale*(f?.17:.79),a0[2]+dz*gap+vz*scale*.22],mid=[a0[0]+dx*gap*.44,a0[1]+scale*.10,a0[2]+dz*gap*.44];
     tri(A,B,mid,f?C[8]:C[3]);tri(B,D,mid,f?C[7]:(i%4===0?C[6]:C[5]));tri(A,D,mid,f?C[8]:C[4]);
   }
 }

 const now=Math.min(t,.661),ramp=S((t-.388)/.094)*(1-S((t-.662)/.189)),power=ramp*(near?.72:.80);
 const path=[],maxLen=1.94;let arc=0,past=null;
 for(let j=0;j<=24;j++){
  const time=now-j*.009;if(time<.389)break;const q=get(time);
  if(past){
   const d=Math.hypot(q.p[0]-past.p[0],q.p[2]-past.p[2]);if(d<.003)continue;
   if(arc+d>=maxLen){const u=(maxLen-arc)/d;q.p=mix(past.p,q.p,u);if(hasFan){q.l=mix(past.l,q.l,u);q.r=mix(past.r,q.r,u);}arc=maxLen;path.push({arc,q});break;}
   arc+=d;
  }
  path.push({arc,q});past=q;
 }
 function walk(du){
  let x=arc*sat(du);
  for(let i=1;i<path.length;i++)if(x<=path[i].arc){
   const a=path[i-1],b=path[i],u=(x-a.arc)/Math.max(.0001,b.arc-a.arc),p=mix(a.q.p,b.q.p,u);
   return hasFan?{p,l:mix(a.q.l,b.q.l,u),r:mix(a.q.r,b.q.r,u)}:{p};
  }
  return path.at(-1).q;
 }
 const M=small?5:7,N=small?12:19;
 const W=['#13516c','#08667d','#087f91','#0b9ba0','#13b2aa','#23c5b7','#32cfbf','#69e6cb'];
 const foam=['#267eaa','#34b5bf','#56e2d0','#a2ffdd','#d9fff0'];
 const mud=['#3c475a','#3e515d','#4d5c62','#4b4c58','#56606a'];
 let rows=[];
 if(power>.021&&arc>.045){
  for(let i=0;i<=N;i++){
   const h=i/N,val=walk(1-h),raw=direction(walk(1-h+.078).p,walk(1-h-.078).p),nx=-raw[1],nz=raw[0],p=val.p;
   let widthScale=.735,shift=0;
   if(hasFan){
    // Project the visible outer lobes onto the local edge normal; a transverse fan presents more width.
    const uL=(val.l[0]-p[0])*nx+(val.l[2]-p[2])*nz,uR=(val.r[0]-p[0])*nx+(val.r[2]-p[2])*nz;
    widthScale=Math.max(.56,Math.min(.92,Math.max(Math.abs(uL),Math.abs(uR))+.12));
    shift=.16*(uL+uR)*(.44+.56*h);
   }
   const fShape=S(h/.24)*(.94-.23*S((h-.895)/.104)),local=power*fShape;
   const width=(.047+widthScale*local)*(.99+.049*Math.sin(i*.62));
   const rise=(.021+.260*local)*(.59+.41*Math.sin(Math.PI*(.18+.65*h)))*(.84+.16*Math.sin(.84*i+1));
   const edgeRumple=.022*Math.sin(i*1.94)*local+.046*Math.sin(i*.52+1)*local,center=[p[0]-raw[0]*(.025+.075*local)+nx*shift,.018,p[2]-raw[1]*(.025+.075*local)+nz*shift];
   let row=[];
   for(let j=0;j<=M;j++){
    const v=j/M,k=-1+2*v,profile=Math.sin(Math.PI*v)**1.11*(.39+.72*v),across=(k+.13*local*Math.sin(Math.PI*v))*width+edgeRumple*k*k;
    const wakeDepth=(.062*Math.sin(v*Math.PI)+.055*Math.sin(v*2*Math.PI+h*3))*local;
    row.push([center[0]+nx*across+raw[0]*wakeDepth,.022+rise*profile,center[2]+nz*across+raw[1]*wakeDepth]);
   }
   rows.push({row,raw,nx,nz,local,width,center,rise});
  }
  for(let i=1;i<=N;i++){
   const a=rows[i-1],b=rows[i];
   for(let j=0;j<M;j++){
    const c=a.row[j],d=a.row[j+1],e=b.row[j],f=b.row[j+1],v=j/M;
    // Gentle controlled shading across the continuous body. Both triangles of a face share a shade, not a random facet.
    const shade=Math.min(6,Math.floor(1.02+6.6*Math.sin(v*Math.PI)**1.1*(.60+.40*v)+.19*Math.sin(i*.51)));
    const kl=W[shade],value=.93+.08*Math.sin(i*.47+j*.21);
    tri(c,e,d,kl,value);tri(d,e,f,kl,value);
    if(!small&&j>0&&j<M-1&&i>1&&i<N-1&&rnd(i*43+j*7)>.78){
     const x=mix(c,e,.15),y=mix(d,f,.55),z=mix(e,f,.70);x[1]+=.008;y[1]+=.009;z[1]+=.007;tri(x,y,z,W[Math.min(7,shade+1)],.95);
    }
   }
   for(let j of [0,M]){
    const s=j===0?-1:1,ao=a.row[j],bo=b.row[j],rough=.039+.079*(.5+.5*Math.sin(i*1.53+j))*b.local;
    const aa=[ao[0]+a.nx*s*rough,.016,ao[2]+a.nz*s*rough],bb=[bo[0]+b.nx*s*rough*1.17,.016,bo[2]+b.nz*s*rough*1.17];
    tri(ao,aa,bo,mud[(i+j)%5],.96);tri(bo,aa,bb,mud[(i+j)%5],.91);
   }
  }
  function surf(u,v){
   const x=sat(u)*N,i=Math.floor(x),k=Math.min(N,i+1),f=x-i,y=sat(v)*M,j=Math.floor(y),l=Math.min(M,j+1),g=y-j;
   return mix(mix(rows[i].row[j],rows[i].row[l],g),mix(rows[k].row[j],rows[k].row[l],g),f);
  }
  // Several cohesive irregular arcs of foam. A narrowing undercut and little holes tear the brush
  // edge progressively, as in the drawn sheet, without a repeated triangle comb or slab.
  function lace(start,end,atV,size,seed,id){
   const count=small?8:13,legs=[],swell=id<2;
   for(let i=0;i<=count;i++){
    const u=i/count,h=m(start,end,u),crest=Math.sin(Math.PI*u)**.52;
    const q=rows[Math.min(N,Math.round(h*N))],cycle=.029*Math.sin(9*u+seed)+.041*(rnd(i*19+seed)-.5);
    const v=atV+(swell?.084:.052)*Math.sin(Math.PI*u)+cycle,wide=size*(.18+.82*crest)*(.68+.56*rnd(i*17+seed))*q.local;
    const o=surf(h,v),inside=surf(h,v-wide*.50),outside=surf(h,v+wide*.67+.018);
    const curl=(swell?.118:.041)*(crest**1.25)*q.local*(.73+.27*Math.sin(i*.63+seed));
    const torn=(.014+.021*rnd(i*27+seed))*q.local;
    inside[1]+=.013+curl*.25;outside[1]+=.014+curl*.62+torn;o[1]+=.014+curl;
    outside[0]+=q.nx*torn+q.raw[0]*curl*.12;outside[2]+=q.nz*torn+q.raw[1]*curl*.12;
    legs.push({inside,o,outside,wide,q,short:crest<.13});
   }
   for(let i=1;i<legs.length;i++){
    if(i===2&&id===2||id>2&&i===4)continue;const a=legs[i-1],b=legs[i],k=id===0?4:id===1?3:2,c=foam[k],d=foam[Math.max(0,k-1)];
    tri(a.inside,b.inside,a.o,d,.91);tri(a.o,b.inside,b.o,c,.98);
    if((i+seed)%7!==0){tri(a.o,b.o,a.outside,c,.97);tri(a.outside,b.o,b.outside,d,.98);}
    if(swell&&!small&&!b.short&&rnd(i*39+seed)>.80){
     const x=surf(start+(end-start)*(i/count+.032),atV+.12);x[1]+=.026;
     if(Math.hypot(x[0]-b.o[0],x[2]-b.o[2])<.22)tri(a.outside,b.outside,x,foam[id?2:3],.95);
    }
   }
  }
  lace(.12,.98,.69,.14,81,0);lace(.32,1,.54,.106,49,1);
  lace(.23,.77,.83,.082,141,2);
  if(!small){lace(.11,.61,.41,.057,195,3);lace(.46,.93,.91,.071,263,4);}
  const flakes=small?7:13;
  for(let i=0;i<flakes;i++){
   const s=201+i*23,r=rows[Math.min(N,Math.round(N*(.32+.62*rnd(s+2))))],wing=i%4===0?-1:1,spread=r.width*(.63+.59*rnd(s+5))*wing,k=.14*(rnd(s+7)-.45),x=r.center[0]+r.nx*spread+r.raw[0]*k,z=r.center[2]+r.nz*spread+r.raw[1]*k,y=.035+(r.rise+.04)*(.16+.51*rnd(s+9)),w=(.016+.039*rnd(s+1))*power;
   tri([x-r.nx*w*.30,y-w*.15,z-r.nz*w*.30],[x+r.nx*w*.39,y+w*.75,z+r.nz*w*.39],[x+r.raw[0]*w*1.31,y+w*.08,z+r.raw[1]*w*1.31],foam[1+i%3],.92);
  }
 }
}
function drawCraySweptFoam(t,qa,hit,triHex,small=false){
 if(t<.265||t>=.96)return;
 return paintedTailFX({tri:triHex,small},t,qa.sample().list,hit);
}

 const polys=Array.from({length:113},(_,i)=>{let outline=[[.82,-.4],[.26,-.98],[-.65,-.68],[-.96,.21],[-.25,.84],[.76,.66]];return outline.map(([x,z],j)=>[x*(.79+.41*r(i*17+j)),z*(.83+.32*r(i*13+j+2)),.80+.35*r(i+j*4)])});
 function flake(x,y,z,w,h,d,az,tilt,seed,base,lip){if(w<.002)return;let s=Math.abs(seed|0)%113,ct=Math.cos(az),st=Math.sin(az),points=polys[s],lower=[],rim=[];for(let p of points){let X=p[0]*w,Z=p[1]*d;let Y=tilt*X;rim.push([x+ct*X-st*Z,y+h*p[2]+Y,z+st*X+ct*Z]);lower.push([x+.83*(ct*X-st*Z),y+.60*Y,z+.83*(st*X+ct*Z)])}let crown=[x+.14*w*ct,y+h*1.16+.10*tilt*w,z+.14*w*st];for(let j=0;j<6;j++){let k=(j+1)%6;tri(crown,rim[j],rim[k],lip,.80+j*.035);tri(rim[j],lower[j],lower[k],base,.58+j*.058);tri(rim[j],lower[k],rim[k],base,.63+j*.054)}}
 function scatter(p,age,type,seed){let dur=[.28,.43,.42][type],u=age/dur;if(u<0||u>=1)return;let N=[7,12,22][type];for(let i=0;i<N;i++){let s=seed+i,rr=r(s*7+1),q=sat((u-.12*r(s+34))/(1-.12*r(s+34)));if(!q)continue;let dir=(r(s+8)-.5)*1.8+(type===0?.8:type===1?1.8:-.6),travel=(.10+rr*.66)*q,vel=(rr-.5)*.51;
 let x=p[0]+Math.cos(dir)*travel,z=p[2]+Math.sin(dir)*travel,y=Math.max(.035,p[1]*(1-q*q)+env(q)*(.05+(type===1?.8:type===0?.28:.12)*rr));if(type===2){let ang=-1.24+2.55*i/N+q*.5;x=p[0]+Math.sin(ang)*(.13+.96*q);z=p[2]+Math.cos(ang)*(.13+.73*q)-.17;y=.035+env(q)*(.03+.13*rr)}
 let w=(type===1?.09:type===0?.034:.024)*(.5+rr)*(1-q*q);flake(x,y,z,w,w*.52,w*(type===2?2.3:1.55),dir+vel*q*8,(rr-.5)*1.2,s,type===0?4:1,type===0?5:type===2?8:2)}}
 function heave(z,u,seed,scale){let a=env(u);if(a<.018)return;for(let i=0;i<9;i++){let s=seed+i,side=i%2?1:-1,d=r(s+12),x=side*(.06+i*.044+d*.087)*scale;let dz=(r(s+41)-.47)*.97*scale;
 flake(x,.012,z+dz,(.13+.14*d)*scale*a,.24*a*scale,(.15+.16*r(s+4))*scale*a,side*(.67+d*.67),side*.67*a,s,0,i===5?3:1);
 if(i===2||i===5||i===8)flake(x*.82,.018,z+dz+.065,.058*a*scale,.039*a,.19*a*scale,side*.4,-.17,s+19,9,6)}}
 /* CRAY_VENOM_R20 — clay opens under travel; a pincer wound is a local surface, never a floating badge. */
 const bitePal=pal.length,VB=['#252120','#514032','#866248','#bc8b50','#f3ac50','#2d5542','#215342','#48845b','#27624d','#103539','#81efae','#ffe7a8','#432a2a','#ffb754','#adf6c6'];
 for(const h of VB)pal.push(new T.Color(h));
 function venomQEarth(t,qa,a,small){
   let b=qa.burrow(t),K=bitePal;
   const wedge=(z,k,phase,scale,forward=true)=>{
     if(k<.022)return;
     // Mirrored banks use uneven positions and heights. Only narrow green matter peers through the torn seam.
     for(let i=0;i<5;i++){
       let seed=phase*31+i*17,j=i%2===0?-1:1,rr=r(seed+5),x=j*(.17+.12*i+.10*rr)*scale;
       let d=(r(seed+42)-.44)*.77*scale;
       flake(x,.026,z+d,(.15+.18*rr)*k*scale,(.08+.25*r(seed+1))*k*scale,(.17+.22*r(seed))*k*scale,j*(.78+.37*rr),j*.49*k,seed,K+1,i%3===0?K+2:K+3);
       if(i%2===0)flake(x*.42,.023,z+d+(forward?.14:-.09),.10*k,.033*k,.20*k,j*.53,.20,seed+57,K+6,K+(i===2?10:7));
     }
   };
   const prep=env((t-.128)/.35);
   if(prep>.022&&t<.478)wedge(0,prep*.73,5,.65,false);
   if(t>.341&&t<a.impact+.175){
     const n=small?4:6,k=sat((t-.34)/.11)*(1-sat((t-a.impact-.016)/.164));
     for(let i=0;i<n;i++){
       const q=Math.max(0,Math.min(t,t-i*.046)),z=qa.burrow(q).z,power=(1-i/(n+.7))*k;
       if(z>.025)wedge(z,power,24+i,.61+i*.035);
     }
   }
   const s=(t-(a.impact-.048))/.39,k=env(s);
   if(s>=0&&s<1&&k>.01){
     const world=qa.qEmergence?.(),z=Array.isArray(world)?world[2]:Math.max(0,b.z-1.08);
     wedge(z,k,46,1.16);
     for(let i=0;i<(small?6:9);i++){
       const seed=359+i*11,side=i%2?-1:1,w=r(seed),u=sat((s-i*.025)/(.86-i*.022));
       if(u<.015||u>.99)continue;
       const x=side*(.14+w*.24+(.26+.36*w)*u),Z=z+(.64*r(seed+12)-.22)*u+.28;
       const y=.068+(.22+.68*r(seed+16))*env(u),d=(.051+.068*w)*(1-u*u);
       flake(x,y,Z,d,d*.82,d*1.35,1.7*i+u,side*.48*u,seed,K+1,i%3===0?K+5:K+2);
     }
   }
 }
 function venomCrossing(p,a,seed,small){
   const u=a/.52,k=env(u),K=bitePal,n=small?7:11;
   for(let i=0;i<n;i++){
     let h=r(seed+i*31),d=r(seed+i*27+13),side=i%3===0?-1:1,q=sat((u-.021*i)/(.96-i*.015));
     if(q<.015||q>.985)continue;
     const s=.049+.078*d,x=p[0]+side*(.09+h*.55)*q,z=p[2]+(.20+.75*d)*q-.27;
     const y=.034+(.15+.73*h)*env(q),w=s*(1-q*q);
     flake(x,y,z,w,w*.64,w*1.30,h*4+q*7,side*.69*q,seed+i,K+1,i%3===0?K+6:K+3);
   }
   if(k>.015)for(let i=0;i<4;i++){let side=i%2?-1:1,d=r(i+seed),x=p[0]+side*(.15+.52*d)*k,z=p[2]+.16+(i-1)*.15;flake(x,.024,z,.14*k,.08*k,.19*k,side*(.34+d),side*.37,seed+i,K+1,i%2?K+2:K+5);}
 }
 function crayBitePoison(f,a,d,seed,small){
   if(a<0||a>=d)return;
   const K=bitePal,first=1-sat(a/.23),size=(.63+.37*sat(a/.098))*Math.min(1,(d-a)/.33);
   if(size<.02)return;
   const [cx,cy,cz]=f.c,[X,Y,Z]=f.f;
   // At most one insignia can be visible on a face: main pair wraps onto the real chest sides for free orbit.
   // The chest faces stay fixed relative to the correct lifted mannequin; small depth offsets prevent z-fighting.
   for(let face of [1,-1,0,2]){
     const flank=Math.abs(face)===1,front=face===2;
     const span=flank?Z:X;
     const mid=flank?.016+f.oz*.18:f.ox*.38;
     const band=Y*(flank?.76:.36)+f.oy*.08;
     const hScale=flank?.51:1;
     const mapper=(u,v,depth=0)=>{
       const U=Math.max(-span*.91,Math.min(span*.91,mid+u*size)),V=cy+Math.max(-Y*.94,Math.min(Y*.96,band+v*size*hScale));
       return flank?[cx+face*(X+.008+depth),V,cz+U]:[cx+U,V,cz+(front?1:-1)*(Z+.013+depth)];
     };
     const crack=(shape,wide,main,lip,offset=0)=>{
       let last=null;
       for(let i=0;i<shape.length;i++){
         const [x,y]=shape[i],w=wide*(i===0||i===shape.length-1?.20:.50+.62*r(seed+i*13+offset));
         const A=mapper(x-w*.55,y+w*.13,offset),B=mapper(x+w*.58,y-w*.15,offset),M=mapper(x,y,offset+.002);
         if(last){tri(last.A,A,M,lip,.86+.13*first);tri(last.A,M,last.M,lip,.96);tri(last.M,M,B,main,.96);tri(last.M,B,last.B,main,.88);}
         last={A,B,M};
       }
     };
     // Two tapered claw cuts around negative space, asymmetric hook ends rather than a pair of dots or a icon circle.
     const left=[[-.195,.191],[-.200,.115],[-.170,.041],[-.105,-.051],[-.036,-.104]],right=[[.122,.242],[.186,.159],[.169,.076],[.097,-.017],[.038,-.121]];
     crack(left,.132,K+9,K+4,.001);crack(right,.111,K+9,K+7,.001);
     crack(left.map(([x,y])=>[x-.024,y+.006]),.053,K+7,first>.55?K+11:K+13,.008);
     crack(right.map(([x,y])=>[x+.024,y+.010]),.043,K+7,first>.55?K+14:K+10,.008);
     // Capillary spread grows unevenly out of the wound edges, then becomes stationary before decay.
     const bloom=(.07+.93*sat(a/.61))*(.79+.21*sat((d-a)/.55)),sep=r(seed+22);
     const drips=[[-.135,-.025,-.180-.026*sep,-.23],[-.090,-.061,-.036,-.205],[.137,.039,.19,-.13],[.104,-.010,.061,-.26]];
     for(let i=0;i<(small?3:4);i++){
       const [x0,y0,x1,y1]=drips[i],xm=x0+(x1-x0)*bloom,ym=y0+(y1-y0)*bloom;
       const shape=[[x0,y0],[x0+(xm-x0)*.32-.021,y0+(ym-y0)*.31],[x0+(xm-x0)*.67+.012,y0+(ym-y0)*.69],[xm,ym]];
       crack(shape,(.043-.004*i)*bloom,K+6,i%2===0?K+7:K+5,.002);
     }
     if(first>.025&&face===1)for(let i=0;i<5;i++){const v=i*7+seed,g=r(v),q=sat(a/.23),y=.095+.27*q*g;const x=-.17+i*.081+.057*(q*g);
       tri(mapper(x,y,.017+.12*q),mapper(x+.017*first,y+.040*first,.018+.16*q),mapper(x+.055*first,y+.021*first,.025+.12*q),K+(i%2?10:11),.91);}
   }
 }

 function update({t,clip,variant,star,qa,training,small=false,brace=null,zodiacEye=null}){n=0;let a=qa.timing();if(clip==='cast'&&a.reach)venomQEarth(t,qa,a,small);
 const events=training&&(clip==='cast'||clip==='attack')?(qa.poisonVisualEvents||qa.events)(t):[];
 const v=(variant%3+3)%3;
 if(clip==='attack'&&v===2&&t>=.265&&t<.96){
  const k=qa.sample();
  paintedTailFX({tri:triHex,small,brace},t,k.list,training?k.hit:null);
 }
 for(let e of events){let age=t-e.time,p=e.point;if(age<0||!p)continue;
 if(e.type==='hit'&&clip==='attack'&&v<2)painted01(p,age,v,135+variant*21,qa.sample().list,e.time);
 if(e.type==='hit'&&clip==='cast'&&age<.52)venomCrossing(p,age,72+(e.target||0)*13,small);
 if(e.type==='epicenter'&&age<.42){for(let j=0;j<7;j++){let q=sat((age-j*.021)/.29),z=p[2]+(j-3)*.35;heave(z,q,52+j*13+Math.floor(e.time*7),.68)}}
 if(e.type==='poison'&&age<(e.duration||3.5)&&!events.some(k=>k.type==='poison_death_burst'&&Math.abs(k.point[2]-p[2])<.28)){const surface=qa.biteSurface?.(e,t);if(surface)crayBitePoison(surface,age,e.duration||3.5,145+(e.target??0)*23,small);}
 if(e.type==='poison'&&age<(e.duration||3.5)&&!events.some(k=>k.type==='poison_death_burst'&&Math.abs(k.point[2]-p[2])<.28)){
   const top=window.forgeAnimeEnabled===false?null:qa.poisonHead?.(e,t),view=crayZodiacBasis(top,zodiacEye);
   if(view){const f=crayZodiacPaths(top,view,age,e.duration||3.5,small,clip==='cast');if(f)crayZodiacTriangles(f,triHex);}
 }
 if(e.type==='poison_death_burst'&&age<.36)for(let i=0;i<8;i++){let u=age/.36,h=env(u),an=i*2.39;flake(p[0]+Math.cos(an)*u*.42,p[1]+h*.32,p[2]+Math.sin(an)*u*.42,.057*(1-u),.045*(1-u),.092*(1-u),an+u,.3,i,9,7)}
 }mesh.visible=n>0;g.setDrawRange(0,n);if(n){for(let k of ['position','color']){let b=g.attributes[k];if(b.clearUpdateRanges){b.clearUpdateRanges();b.addUpdateRange(0,n*3)}b.needsUpdate=true}}return n}
 return{update,prime(){mesh.visible=true;g.setDrawRange(0,3);},dispose(){scene.remove(mesh);g.dispose();mat.dispose()}};
};
;(()=>{let kit,last,warm=false;const prior=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,c,r){const ret=prior?.(T,scene,c,r);if(!window.forgeCrayV13?.()){if(kit){kit.dispose();kit=null;last=null;warm=false}return ret}if(!kit||last!==scene){kit?.dispose();last=scene;kit=window.createCrayRefFX(T,scene);warm=false}if(!warm&&clip==='idle'){warm=true;kit.prime();return ret}const qa=window.craySandQA;if(qa)kit.update({t:clock,clip,variant:(attackIndex||0)%3,star,qa,training:training.enabled,small:r.domElement.clientWidth<540,zodiacEye:c?.position?[c.position.x,c.position.y,c.position.z]:null,brace:clip==='attack'&&(attackIndex||0)%3===2&&clock>=.265&&clock<.43&&viewer.W?.[viewer.jidx.ClawL]?vfxPoint(viewer.W[viewer.jidx.ClawL],0,-.045,.24):null});return ret}})();

/* CRAY_ZODIAC_CANVAS — poison glyph on low graphics, projected over the actual target head. */
;(()=>{
 const H='crayfish',PI=Math.PI;let canvas=null,ctx=null,geometry=null,model=null,records=[];
 const hide=()=>{records=[];if(canvas&&!canvas.hidden){canvas.hidden=true;canvas.style.display='none';}};
 const setup=surface=>{
   const port=document.getElementById('viewport');if(!port||!surface||surface.width<2||surface.height<2)return false;
   if(!canvas){
     canvas=document.createElement('canvas');canvas.id='cray-zodiac-canvas';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;
     Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'3'});
     port.append(canvas);ctx=canvas.getContext('2d',{alpha:true});
   }
   if(!ctx)return false;
   if(canvas.width!==surface.width)canvas.width=surface.width;if(canvas.height!==surface.height)canvas.height=surface.height;
   canvas.hidden=false;canvas.style.display='block';ctx.clearRect(0,0,canvas.width,canvas.height);return true;
 };
 function projectCanvas(surface,tv,T,camera){
   const w=surface.width,h=surface.height;
   if(T&&camera){
     if(!geometry||model!==T){geometry=new T.Vector3();model=T;}
     const pos=camera.position;
     return {eye:[pos.x,pos.y,pos.z],mode:'three-canvas',at(p){
       const v=geometry.set(...p).project(camera);
       return Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.z<1?[w*(.5+.5*v.x),h*(.5-.5*v.y)]:null;
     }};
   }
   if(!tv)return null;
   const yaw=tv.yaw*PI/180,pitch=tv.pitch*PI/180,d=tv.dist/tv.zoom,target=tv.target;
   if(!Number.isFinite(d)||!target)return null;
   const eye=[target[0]+d*Math.cos(pitch)*Math.sin(yaw),target[1]+d*Math.sin(pitch),target[2]+d*Math.cos(pitch)*Math.cos(yaw)];
   const view=mvLookAt(eye,target,[0,1,0]),f=h/(2*Math.tan(.62/2));
   return {eye,mode:tv.ctx?'canvas2d':'webgl1-canvas',at(p){
     const x=vfxPoint(view,...p),depth=-x[2];
     return depth>.12?[w*.5+x[0]*f/depth,h*.5-x[1]*f/depth]:null;
   }};
 }
 function draw(surface,tv,T=null,camera=null){
   const qa=window.craySandQA;
   const basic=window.forgeAnimeEnabled===false;
   // Legacy rig or basic rendering never depends on the expensive effects registry being enabled.
   if(id!==H||!qa||!training.enabled||!['attack','cast'].includes(clip)||(T&&!basic&&window.forgeCrayV13?.())){hide();return;}
   const ev=(qa.poisonVisualEvents||qa.events)(clock);
   const p=ev.filter(e=>e.type==='poison'&&!ev.some(k=>k.type==='poison_death_burst'&&Math.abs(k.point[2]-e.point[2])<.28));
   if(!p.length||!surface){hide();return;}
   const view=projectCanvas(surface,tv,T,camera);
   if(!view||!setup(surface)){hide();return;}
   records=[];
   ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
   for(const e of p){
     const head=qa.poisonHead?.(e,clock),age=clock-e.time,dur=e.duration||3.5,basis=crayZodiacBasis(head,view.eye);
     if(!head||!basis||age<0||age>=dur)continue;
     const small=surface.clientWidth<540,g=crayZodiacPaths(head,basis,age,dur,small,clip==='cast'),root=view.at(head);
     if(!g||!root)continue;
     const images=g.paths.map(path=>path.map(view.at));
     if(images.some(path=>path.some(x=>!x)))continue;
     const a=view.at([head[0],head[1]+.2,head[2]]),b=a?Math.hypot(a[0]-root[0],a[1]-root[1])*5:surface.height*.10;
     const sw=Math.max(2.4,Math.min(11,b*.089))*g.size;
     ctx.globalAlpha=Math.min(1,.33+g.opacity*.67);
     for(const points of images){
       ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
       ctx.lineWidth=sw;ctx.strokeStyle='#143232';ctx.stroke();
       ctx.lineWidth=Math.max(1.20,sw*.57);ctx.strokeStyle='#c9ffd3';ctx.stroke();
     }
     records.push({world:head,screen:root,mode:view.mode,age});
   }
   ctx.restore();if(!records.length)hide();
 }
 const prev=window.magpieNativeDraw;
 window.magpieNativeDraw=function(T,scene,c,r){
   const ret=prev?.(T,scene,c,r);draw(r?.domElement,null,T,c);return ret;
 };
 for(const V of [typeof DomViewer!=='undefined'?DomViewer:null,typeof SoftViewer!=='undefined'?SoftViewer:null]){
   if(!V||typeof V.prototype.render!=='function')continue;
   const before=V.prototype.render;
   V.prototype.render=function(){const ret=before.apply(this,arguments);if(backend!=='three')draw(this.canvas,this);return ret;};
 }
 window.crayZodiacCanvasQA={state:()=>records.map(q=>({world:q.world.slice(),screen:q.screen.slice(),mode:q.mode,age:q.age}))};
})();


/* Lightweight non-Three counterpart; all accents are localized to the authored events. */
window.paintCrayV13Fallback=function(f){
 const qa=window.craySandQA;if(!qa||!['attack','cast'].includes(f.clip))return;
 const t=f.t,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)};
 const count=f.small?12:19,pal=['#77503a','#d7a065','#f3c68c','#a1b956'];let emitted=0;
 const stroke=(pts,w,col,a)=>{if(emitted<count&&w>.001&&a>.018){f.ribbon(pts,w,col,a);emitted++}};
 function fault(center,u,n,axis){
  const k=Math.sin(Math.PI*C(u)),fan=.12+.48*S(u);if(k<.01)return;
  for(let i=0;i<n;i++){
   const k0=i%2?-1:1,ph=(i+.3)*2.399963,w=.62+.38*Math.cos(ph),x=k0*fan*w,z=(i-n*.5)*.11;
   const lift=k*(.11+.30*w);
   stroke([center,[center[0]+x*.47,.055+.66*lift,center[2]+z*.54-axis*.10],[center[0]+x*.82,.045+lift,center[2]+z*.78+axis*.05],[center[0]+x,.049,center[2]+z+axis*.15]],(.12-i*.011)*k,i%3?pal[1]:pal[0],.92*k);
   if(i%3===0)stroke([[center[0]+x*.1,.056,center[2]+z*.43],[center[0]+x*.48,.072,center[2]+z*.65],[center[0]+x*.85,.05,center[2]+z+axis*.09]],.029*k,pal[3],.65*k);
  }
 }
 // Surface poison also appears on the fallback renderer, no floating particles/labels.
 const poisonEvents=training.enabled?(qa.poisonVisualEvents||qa.events)(t):[];
 for(const e of poisonEvents){
  if(e.type!=='poison'||poisonEvents.some(k=>k.type==='poison_death_burst'&&Math.abs(k.point[2]-e.point[2])<.28))continue;
  const age=t-e.time,end=e.duration||3.5,b=qa.biteSurface?.(e,t);if(!b||age<0||age>=end)continue;

  const a=S((end-age)/.26),[x,y,z]=b.c,fx=b.f[0]+.018,u=z+.016+b.oz*.18,v=y+b.f[1]*.76+b.oy*.08;
  const cut=(s,dy)=>[[x+fx,v+.098+dy,u+s*.15],[x+fx,v+.047+dy,u+s*.165],[x+fx,v-.013+dy,u+s*.117],[x+fx,v-.056+dy,u+s*.039]];
  for(let sign of [-1,1]){stroke(cut(sign,0),.065*a,'#163e36',.99*a);stroke(cut(sign,.018),.028*a,sign>0?'#81efae':'#ffb754',.92*a);
    const near=dy=>[[x+sign*.15,y+b.f[1]*.36+.18+dy,z+b.f[2]+.02],[x+sign*.15,y+b.f[1]*.36+.07+dy,z+b.f[2]+.02],[x+sign*.06,y+b.f[1]*.36-.10+dy,z+b.f[2]+.02]];
    stroke(near(0),.058*a,'#163e36',.99*a);stroke(near(.029),.025*a,sign>0?'#81efae':'#ffb754',.92*a);}
 }
 // Graphics fallback: bounded opaque-ish painted strokes following physical contact and swept tail.
 if(f.clip==='attack'){
  const v=((attackIndex||0)%3+3)%3;
  const sample=qa.sample(), h=training.enabled?sample.hit:null, a=h?t-h.time:-1,p=h?.point;
  const get=dt=>{
   const l=sample.list;if(!h||!l.length)return null;
   const f=l[Math.max(0,Math.min(l.length-1,Math.round((h.time+dt-l[0].t)*100)))];
   return f.aa?.[0]&&f.aa?.[1]?f.aa[0].map((x,i)=>(x+f.aa[1][i])*.5):f.p;
  };
  if(v===2){
   // Small ripples from grounded support, then a short travelling crest only on confirmed hit.
   if(t>=.255&&t<.413){
    const c=f.joint('ClawL',0,0,.32),g=S((t-.255)/.048)*(1-S((t-.32)/.093));
    if(c&&g>.02){
     const x=c[0],z=c[2],d=.05+.27*S((t-.255)/.158);
     stroke([[x-d,.025,z],[x-d*.32,.042,z-.12],[x+d*.37,.044,z-.15],[x+d,.025,z-.07]],.044*g,'#236c81',.88*g);
     stroke([[x-d*.26,.052,z-.08],[x+.03,.062,z-.17],[x+d*.62,.048,z-.11]],.023*g,'#7fcbb5',.84*g);
    }
   }
   if(t<.404||t>.865)return;
   const path=sample.list,state=b=>{
    const j=C((b-.26)/.64)*64,i=Math.min(path.length-2,Math.floor(j)),q=j-i;
    return path[i]?.p.map((x,k)=>x+(path[i+1].p[k]-x)*q);
   };
   if(h&&a>=0&&a<.275){
    const j0=state(h.time-.033),j1=state(h.time+.029),pr=S((a+.009)/.286);
    if(j0&&j1){
     let dx=j1[0]-j0[0],dz=j1[2]-j0[2],d0=Math.hypot(dx,dz)||1;dx/=d0;dz/=d0;
     const fade=1-S((a-.035)/.24),lead=.055+.96*pr,ww=(.36+.24*pr)*fade;
     const at=(u,dy,dl)=>[p[0]+u*dz+(lead+dl)*dx,dy,p[2]-u*dx+(lead+dl)*dz];
     stroke([at(-ww,.03,-.08),at(-.63*ww,.11+.24*fade,.02),at(.16*ww,.24+.26*fade,.10),at(.75*ww,.12+.14*fade,.04),at(ww,.048,-.10)],.142*fade,'#166f9b',.97*fade);
     stroke([at(-.76*ww,.15+.17*fade,.045),at(-.24*ww,.28+.26*fade,.14),at(.33*ww,.31+.19*fade,.17),at(.75*ww,.105+.11*fade,.11)],.065*fade,'#afffe9',.98*fade);
     stroke([at(-.53*ww,.06,-.13),at(.24*ww,.09,-.09),at(.94*ww,.04,-.11)],.088*fade,'#44d5bc',.91*fade);
    }
   }
   const front=Math.min(t,.667),start=Math.max(.405,front-.14),waterFade=S((t-.404)/.062)*(1-S((t-.63)/.210));
   if(front<=start+.005)return;
   const n=f.small?4:6;
   for(let j=0;j<n;j++){
    const u=j/(n-1),phase=start+(front-start)*u,c=state(phase),next=state(Math.min(.89,phase+.027));
    if(!c||!next)continue;
    let dx=next[0]-c[0],dz=next[2]-c[2],d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
    const r=(.18+.31*u)*waterFade,foam=.06+u*.14*waterFade,shift=(j%3-.9)*.055;
    const pt=(s,y,l)=>[c[0]+s*dz+l*dx,y,c[2]-s*dx+l*dz];
    stroke([pt(-r,.05,-.10),pt(-r*.55,.08,.04),pt(r*.14,foam*.80,.10),pt(r*.70,foam*.72,.055),pt(r,.045,-.06)],.127*waterFade,'#108da1',.94*waterFade);
    if(j%3!==0)stroke([pt(-r*.56,.10,-.01),pt(r*.08,foam+.025,.11),pt(r*.48,foam+.045,.14),pt(r*.78,.068,.07)],.047*waterFade,'#68f3d9',.98*waterFade);
    if(j%2===0)stroke([pt(-r*.54,.020,-.17),pt(r*.15,.035,-.09),pt(r*.86,.022,-.06)],.083*waterFade,'#484a68',.84*waterFade);
   }
   if(a>=0&&a<.11){
    const f0=1-S(a/.11),e=state(Math.min(t,.66));
    if(e)stroke([[e[0]-.21,.075,e[2]-.07],[e[0]-.03,.19,e[2]+.03],[e[0]+.21,.11,e[2]+.12]],.055*f0,'#c4fff3',f0);
   }
   if(a>=0&&a<.18)for(let j of [-1,1]){
    const fade=1-S(a/.18),r0=.18+a*1.12,x=p[0],z=p[2];
    stroke([[x,.055,z],[x+j*r0,.23+.08*fade,z+.035],[x+j*r0*1.55,.064,z+.18]],.044*fade,'#68f3d9',.96*fade);
   }
   return;
  }
  if(a<0||a>(v===0?.31:.44))return;
  if(v===0){
   const f0=1-S(a/.115),s=.28*f0,tip=get(0)||p,gap=p.map((v,i)=>.28*v+.72*tip[i]),[gx,gy,gz]=gap;
   const edge=[gx+.093,gy+.045,gz+.095];
   stroke([gap,edge,[edge[0]+s,edge[1]+.085,edge[2]+.34*f0]],.064*f0,'#d54520',f0);
   stroke([gap,[edge[0]+.03,edge[1]+.02,edge[2]+.06],[edge[0]+s*.60,edge[1]+.065,edge[2]+.27*f0]],.029*f0,'#ffac34',f0);
   const cut=1-S(a/.08);
   if(cut>.01)stroke([p,edge,[edge[0]-.17,edge[1]+.21,edge[2]+.36]],.065*cut,'#ffe57d',cut);
   for(let j=0;j<4;j++){const h0=j%3===0?-1:1,s0=(.11+a*(1.1+.25*j))*h0,y=gy+.05*j+a*(1.25-j*.13)-5*a*a;
    stroke([[gx+s0*.55,y+.019,gz+.13],[gx+s0*.82,y+.01,gz+.16+j*.018],[gx+s0,y-.023,gz+.25+j*.028]],.042*(1-S(a/.26)),'#6f9290',.95);}
  }else{
   const up=S(a/.205),fade=1-S((a-.08)/.36),x=p[0],z=p[2];
   const progress=Math.max(.11,up),n=f.small?5:7;
   for(let j=0;j<n;j++){
    const u=j/(n-1),side=(u-.5)*2,s=(.18+.63*progress)*side,dy=(.35+.76*(1-Math.abs(side)))*Math.sin(Math.PI*C(.12+a/.51)),bz=(j%3-1)*.12;
    const peak=[x+s,.06+dy,z+bz];
    stroke([[x+s*.21,.071,z-.14],peak,[x+s*1.14,.095+.24*dy,z+bz+.13]],(.13-.05*Math.abs(side))*fade,j%3===0?'#52382e':j%3===1?'#bd8456':'#73503b',.93*fade);
    if(j%2===0)stroke([[x+s*.82,peak[1]+.29*fade,z+bz-.20],peak,[x+s*1.02,peak[1]-.055,z+bz+.08]],.047*fade,'#dfa074',.92*fade);
   }
   const pop=1-S(a/.105);
   if(pop>.01)stroke([[x-.07,.095,z+.22],[x-.15,.37+a*1.1,z+.38],[x-.24,.54+a*1.3,z+.51]],.072*pop,'#fcb133',pop);
   const ink=1-S(a/.087),from=get(-.10),mid=get(-.052),to=get(0);
   if(from&&mid&&to)stroke([from,mid,[.88*to[0]+.12*mid[0],.88*to[1]+.12*mid[1],.88*to[2]+.12*mid[2]+.06]],.044*ink,'#523877',.92*ink);
  }
  return;
 }

 const timing=qa.timing();
 if(f.clip==='cast'&&timing.reach&&t>.35&&t<1.38){const b=qa.burrow(t),u=C((t-.35)/.78);fault([0,.058,b.z],.23+.6*u,4,1);}
 for(const e of qa.events(t)){
  const a=t-e.time,p=e.point;
  if(!p||a<0||a>.50||emitted>=count)continue;
  if(e.type==='hit'&&f.clip==='cast')fault([p[0],.06,p[2]],a/.50,5,1);
  if(e.type==='epicenter')fault([p[0],.055,p[2]],a/.36,4,1);
  if(e.type==='poison_death_burst')fault([p[0],.055,p[2]],a/.41,4,0);
 }
};

/* Material-bound. Reuse the renderer's pooled solid target meshes and forward native lighting. */
window.applyCrayCorrosionMaterial=function(T,o,data,warm=false){
 const m=o.material;
 let u=m.userData.crayCorrosion;
 if(!data&&!u&&!warm)return;
 if(!u){
  u={age:{value:0},level:{value:0},offset:{value:new T.Vector3()},extent:{value:new T.Vector3(1,1,1)},seed:{value:0}};
  m.userData.crayCorrosion=u;
  const before=m.onBeforeCompile,priorKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>priorKey+'|cray-corrosion-21';
  m.onBeforeCompile=function(s,r){
   before?.call(this,s,r);
   Object.assign(s.uniforms,{crayRotAge:u.age,crayRotLevel:u.level,crayRotOffset:u.offset,crayRotExtent:u.extent,crayRotSeed:u.seed});
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    varying vec3 vCrayRotPosition;
    varying vec3 vCrayRotBox;
    uniform vec3 crayRotOffset,crayRotExtent;`).replace('#include <begin_vertex>',`#include <begin_vertex>
    vCrayRotPosition = position * crayRotExtent + crayRotOffset;
    vCrayRotBox = position;`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vCrayRotPosition;
    varying vec3 vCrayRotBox;
    uniform float crayRotAge,crayRotLevel,crayRotSeed;
    float crayGrain(vec3 p){
     p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19);
     return fract((p.x+p.y)*p.z);
    }
    float crayField(vec3 p){
     vec3 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
     vec4 x=vec4(crayGrain(i),crayGrain(i+vec3(0,1,0)),crayGrain(i+vec3(0,0,1)),crayGrain(i+vec3(0,1,1)));
     vec4 y=vec4(crayGrain(i+vec3(1,0,0)),crayGrain(i+vec3(1,1,0)),crayGrain(i+vec3(1,0,1)),crayGrain(i+vec3(1,1,1)));
     vec4 z=mix(x,y,f.x); return mix(mix(z.x,z.y,f.y),mix(z.z,z.w,f.y),f.z);
    }`).replace('#include <color_fragment>',`#include <color_fragment>
    if(crayRotLevel>0.005){
     vec3 p=vCrayRotPosition;
     float seed=crayRotSeed;
     float mottled=crayField(p*5.4+seed);
     float reach=clamp(crayRotAge*.71,0.0,1.0);
     float wound=length((p-vec3(.13,.21,.03))*vec3(.94,1.03,.59));
     float soak=1.0-smoothstep(.03,.24,wound-(.32+.77*reach+.27*mottled));
     vec3 cell=p*17.0+seed;
     vec3 f=fract(cell)-.5;
     float grain=crayGrain(floor(cell));
     float hollow=length(f+vec3(grain-.5,.4-grain,grain-.47)*.44);
     float pitRadius=.06+.46*(.49*mottled+.51*grain)*crayRotLevel;
     float lip=1.0-smoothstep(pitRadius-.032,pitRadius+.055,hollow);
     float core=1.0-smoothstep(pitRadius-.075,pitRadius-.008,hollow);
     float mineral=crayField(p*23.0+vec3(0,seed,0));
     float delta=abs(mottled-(.47+.09*reach));
     float wetVein=(1.0-smoothstep(.020,.066,delta))*soak;
     vec3 charred=mix(vec3(.021,.067,.044),vec3(.10,.25,.11),mottled);
     vec3 affected=mix(diffuseColor.rgb,charred,(.27+.54*mottled+.18*lip)*soak*crayRotLevel);
     vec3 verdigris=mix(vec3(.21,.56,.14),vec3(.38,.72,.24),mineral);
     affected=mix(affected,verdigris,(.49*wetVein+.58*lip*(1.0-core)*soak)*crayRotLevel);
     affected=mix(affected,vec3(.009,.028,.018),core*soak*crayRotLevel*.91);
     vec3 edge=abs(vCrayRotBox);
     float corner=max(min(edge.x,edge.y),max(min(edge.y,edge.z),min(edge.x,edge.z)));
     if(corner>.385 && core*soak*crayRotLevel>.84 && grain>.72 && crayRotAge>.27) discard;
     diffuseColor.rgb=affected;
    }`);
  };
  m.needsUpdate=true;
 }
 u.level.value=data?.level||0;
 if(data){u.age.value=data.age;u.offset.value.set(...data.offset);u.extent.value.set(...data.scale);u.seed.value=data.seed;}
};

/* Canvas corrosion paints the actual depth-sorted target face, not a screen overlay. */
window.paintCrayCorrodedFace=function(ctx,pts,status){
 if(!status||status.level<.015||pts.length!==4)return;
 const [a,b,c,d]=pts;
 const P=(u,v)=>[a[0]*(1-u)*(1-v)+b[0]*u*(1-v)+c[0]*u*v+d[0]*(1-u)*v,a[1]*(1-u)*(1-v)+b[1]*u*(1-v)+c[1]*u*v+d[1]*(1-u)*v];
 const hash=n=>{const x=Math.sin(n*17.273+status.seed*193.7+status.offset[1]*31)*43758.5453;return x-Math.floor(x);};
 const draw=(pts,color)=>{ctx.beginPath();for(let i=0;i<pts.length;i++){let p=pts[i];if(i)ctx.lineTo(...p);else ctx.moveTo(...p);}ctx.closePath();ctx.fillStyle=color;ctx.fill();};
 const w=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Math.hypot(d[0]-a[0],d[1]-a[1]);if(w<3||h<3)return;
 ctx.save();ctx.globalAlpha=status.level*.84;
 ctx.beginPath();ctx.moveTo(a[0],a[1]);for(const p of [b,c,d])ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.clip();
 const growth=Math.min(1,.28+.68*status.age),span=w*h<230?5:12;
 for(let j=0;j<span;j++){
  const u=.05+.90*hash(j*7+2),v=.05+.90*hash(j*11+8);if(Math.abs(u-.44)+Math.abs(v-.52)>.17+.62*growth||((hash(j+29)>.82)&&status.age<.42))continue;
  const r=(.029+.058*hash(j+85))*(.55+.45*growth);
  const corners=(k,up)=>[P(u-1.10*r*k,v-.15*r*k+up),P(u-.26*r*k,v-1.14*r*k+up),P(u+.79*r*k,v-.52*r*k+up),P(u+1.12*r*k,v+.41*r*k+up),P(u+.31*r*k,v+.86*r*k+up),P(u-.82*r*k,v+.59*r*k+up)];
  draw(corners(1.34,.009),j%3===0?'#99ad4b':'#4c873d');draw(corners(1,0),'#143b2b');if(j%2===0)draw(corners(.53,-.01),'#0c231d');
 }
 const vein=[[.14,.58],[.28,.49],[.42,.51],[.53,.39],[.76,.42],[.87,.31]];
 const amount=Math.max(2,Math.min(vein.length,Math.floor(2+growth*4.99)));
 ctx.beginPath();for(let i=0;i<amount;i++){const p=P(...vein[i]);if(i)ctx.lineTo(...p);else ctx.moveTo(...p);}
 ctx.strokeStyle='#bdd576';ctx.lineWidth=Math.max(.65,Math.min(1.7,w*.026));ctx.stroke();
 ctx.restore();
};
;(()=>{
 const H='crayfish';
 function showPoison(){
  const q=window.craySandQA;
  if(id!==H||!viewer||!q)return false;
  training.enabled=true;training.preset='auto';training.cache='';
  setClip('cast');auto=false;state.yaw=90;state.pitch=15;
  state.zoom=1.02;viewer._forgeCamera=null;
  const hits=q.events(2.42).filter(e=>e.type==='poison');
  if(!hits.length)return false;
  seekTo(hits.at(-1).time+1.12);
  return true;
 }
 window.forgeCrayPoisonPreview=showPoison;
 const old=renderInfo;
 renderInfo=function(){
  const r=old.apply(this,arguments),bar=document.querySelector('.anime-tools')||document.getElementById('abilities');
  if(!bar)return r;
  let btn=document.querySelector('#crayPoisonPreview');
  if(id!==H){btn?.remove();return r;}
  if(!btn){
   btn=document.createElement('button');btn.id='crayPoisonPreview';btn.type='button';
   btn.textContent='♋ Показати отруту';
   btn.title='Зупинити Q на кадрі з активною отрутою';
   btn.className='cray-poison-preview';btn.style.cssText='min-height:44px;padding:.45rem .8rem;border:1px solid #6ea17d;border-radius:8px;background:#1a3b2b;color:#e3f7ca;font-weight:650;cursor:pointer';
   btn.onclick=showPoison;
   bar.append(btn);
  }
  return r;
 };
})();
