import {graveAt,graveHits} from './combat-spell.js?forgeRev=39537db831d9a57e8e12';

// Private arena fixtures. Pure, deterministic state for loops, scrubbing and captured QA.
const sat=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=sat(x);return x*x*(3-2*x)};
const sine=x=>Math.sin(Math.PI*sat(x));
const rec=(x,l=.43)=>x<0||x>l?0:Math.sin(Math.PI*x/l)**.76*Math.exp(-x*3.1);
const castSlots=[[-.62,2.24],[.51,2.18],[.88,3.23],[-.44,3.51],[-1.42,3.12]];
const graveFirst=graveHits[0][0];
const clipCurve=(t,keys)=>{for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const [a,x]=keys[i-1],[b,y]=keys[i];return x+(y-x)*sm((t-a)/(b-a));}return keys.at(-1)[1]};
// Distinct load/contact/settle beats. Attack recovery changes the upper body, never the shoes.
export function magpieOpponentMotion(clip,t,impact){
 if(clip==='auto')clip='attack';if(clip==='q')clip='cast';if(clip==='p')clip='hit';
 if(clip==='hit'){
  const wounds=magpieGraveHits(impact),ev=wounds.find(q=>t>=q-.40&&t<=q+.53);
  if(ev===undefined)return {brace:0,jolt:0,turn:0,step:0,toe:0,push:0,draw:0};
  const a=t-ev;
  return {brace:0,jolt:0,turn:0,draw:clipCurve(a,[[-.40,0],[-.16,1],[-.075,.79],[.055,0]]),
    step:clipCurve(a,[[-.39,0],[-.13,1],[.20,1],[.51,0]]),
    toe:a<-.13?.095*sine((a+.39)/.26):a>.20?.073*sine((a-.20)/.31):0,
    push:clipCurve(a,[[-.40,0],[-.095,.055],[-.033,.55],[0,1],[.054,.94],[.143,.65],[.42,0]])};
 }
 const a=t-(impact??(clip==='cast'?1.16:.82)),def=clip==='cast'?.48:1;
 return {brace:def*clipCurve(a,[[-.39,0],[-.23,.25],[-.072,1],[.035,1],[.24,.52],[.45,0]]),
   turn:def*clipCurve(a,[[-.35,0],[-.16,.83],[-.02,1],[.12,.84],[.46,0]]),
   jolt:clipCurve(a,[[0,0],[.052,1],[.12,.70],[.29,.21],[.46,0]]),rebound:sine((a-.11)/.34),step:0,toe:0,push:0,draw:0};
}

const scheduleFrom=a=>a==null||a===graveFirst?graveHits:graveHits.map(([s,d])=>[a+(s-graveFirst),d]);
export const magpieGraveHits=anchor=>scheduleFrom(anchor).map(s=>s[0]);
export function magpieTargetState(clip,t,index,impact){
 const ally=index<5;
 if(clip==='q')clip='cast';if(clip==='p')clip='hit';if(clip==='auto')clip='attack';
 if(clip==='hit'){
  const schedule=scheduleFrom(impact),wounds=schedule.map(s=>s[0]),last=wounds.at(-1),state=graveAt(t,schedule),dead=ally&&state.hp===0,guard=ally&&state.active;
  let hit=-100,lunge=0;
  for(const stamp of wounds){if(t>=stamp)hit=stamp;const f=(t-stamp+.075)/.33;if(f>0&&f<1)lunge=Math.max(lunge,Math.sin(Math.PI*f)**.82);}
  const age=t-hit;
  return {hp:ally?state.hp:100,guard,dead,age,lunge:ally?0:lunge,anticipation:Math.max(...wounds.map(at=>sine((t-at+.30)/.30))),hurt:ally?rec(age,.45):0,fall:ally?sm((t-last)/.20):0};
 }
 if(clip==='cast'){const point=(impact??1.16)+(ally?index*.15:0),age=t-point;
   return {hp:ally?(age<0?34+5*(index%3):90):age<0?100:54,guard:false,dead:false,age,anticipation:0,hurt:ally?0:rec(age,.45),heal:ally?rec(age,.41):0,fall:0};
 }
 impact=Math.max(.08,impact||.82);const age=t-impact;
 return {hp:age<0?100:73,guard:false,dead:false,age,anticipation:sine((age+.35)/.35),hurt:rec(age,.43),fall:0};
}

export function createMagpieTargets({THREE:T,scene}){
 const arena=new T.Group();arena.name='Очільники лісової варти';scene.add(arena);
 const geometry=[],material=[],up=new T.Vector3(0,1,0),base=new T.Vector3(),fwd=new T.Vector3(0,0,1),side=new T.Vector3(1,0,0),tmp=new T.Vector3();
 const boneMat=new T.MeshStandardMaterial({roughness:.76,metalness:.055,vertexColors:true});
 const rimMat=new T.MeshStandardMaterial({roughness:.44,metalness:.24,vertexColors:true,emissive:0x15100b,emissiveIntensity:.20});
 const insetMat=new T.MeshStandardMaterial({roughness:.62,metalness:.11,vertexColors:true,emissive:0x12080c,emissiveIntensity:.12});
 material.push(boneMat,rimMat,insetMat);
 const sigMat=new T.MeshBasicMaterial({color:0xe6be83});material.push(sigMat);
 const shadowMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false});material.push(shadowMat);
 const faces=[[-1,-.60],[-.62,-1],[.62,-1],[1,-.60],[1,.60],[.62,1],[-.62,1],[-1,.60]];
 const hex=[[-.92,-.45],[0,-1],[.92,-.45],[.92,.45],[0,1],[-.92,.45]];
 function assembler(){const P=[],C=[],rgb=new T.Color(),newGeo=()=>{
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();geometry.push(g);return g;
  };
  function face(a,b,c,shade,paint){P.push(...a,...b,...c);rgb.set(paint).multiplyScalar(shade);for(let n=0;n<3;n++)C.push(rgb.r,rgb.g,rgb.b);}
  function loft(center,rows,paint,sides=faces,ez=0){
   const [x,y,z]=center;const rings=rows.map(([cy,w,d,ox=0,oz=0])=>sides.map(([sx,sz])=>[x+ox+sx*w*.5,y+cy,z+ez+oz+sz*d*.5]));
   const N=sides.length;
   for(let q=0;q<rings.length-1;q++){const lo=rings[q],hi=rings[q+1];for(let j=0;j<N;j++){const k=(j+1)%N,shade=(.77+.22*Math.max(0,-sides[j][1])+.11*Math.max(0,sides[j][0]))*(q===0?.97:1);face(lo[j],hi[j],hi[k],shade,paint);face(lo[j],hi[k],lo[k],shade,paint);}}
   const bot=rings[0],top=rings.at(-1);for(let j=1;j<N-1;j++){face(bot[0],bot[j],bot[j+1],.62,paint);face(top[0],top[j+1],top[j],1.105,paint);}
  }
  function blade(center,outline,paint,depth=.055){let n=outline.length;const front=outline.map(([x,y])=>[center[0]+x,center[1]+y,center[2]+depth*.5]),back=front.map(([x,y,z])=>[x,y,z-depth]);const a=[center[0],center[1],center[2]+depth*.75];
   for(let i=0;i<n;i++){let j=(i+1)%n;face(a,front[j],front[i],i%2?.83:1.06,paint);face(back[0],back[i],back[j],.66,paint);face(front[i],front[j],back[j],.61,paint);face(front[i],back[j],back[i],.67,paint);}
  }
  return {loft,blade,mesh(parent,m=boneMat){const mesh=new T.Mesh(newGeo(),m);parent.add(mesh);return mesh}};
 }
 const gemGeo=(()=>{let b=assembler();b.loft([0,0,0],[[-.053,.035,.02],[-.020,.088,.045],[.018,.086,.051],[.049,.036,.014]],0xffffff,hex);return b.mesh(new T.Group(),sigMat).geometry})();
 const shGeo=(()=>{const p=[],c=[],i=[],N=18;for(let j=0;j<N;j++){let a=2*Math.PI*j/N;for(const [r,alpha] of [[.02,.15],[.50,.11],[1,0]]){p.push(Math.cos(a)*r*.44,0,Math.sin(a)*r*.32);c.push(.012,.029,.026,alpha)}let A=j*3,B=(j+1)%N*3;i.push(A,B,A+1,B,B+1,A+1,A+1,B+1,A+2,B+1,B+2,A+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(i);geometry.push(g);return g})();
 const make=(idx)=>{
  const foe=idx===5,p=foe?
    {wood:0x503b42,inner:0x715351,bronze:0xa27b56,dark:0x322c34,cloth:0x9b5058,ivory:0xcf9d77,glow:0xffa7a5}:
    {wood:0x354b46,inner:0x647d70,bronze:0x98b49a,dark:0x293d3d,cloth:0x47847f,ivory:0xc2dac4,glow:0xa4f4cf};
  const frame=new T.Group(),tilt=new T.Group(),torso=new T.Group(),head=new T.Group(),shoulders=[new T.Group(),new T.Group()],feet=[new T.Group(),new T.Group()];
  const legs=foe?Array.from({length:2},()=>({thigh:new T.Group(),shin:new T.Group(),sole:new T.Vector3()})):null;
  arena.add(frame);frame.add(tilt);tilt.add(torso,...feet);torso.add(head,...shoulders);if(legs)for(const l of legs)tilt.add(l.thigh,l.shin);
  const c=new T.Vector3(),gnd=new T.Vector3(),crest=new T.Mesh(gemGeo,new T.MeshBasicMaterial({color:p.glow}));material.push(crest.material);
  const shadow=new T.Mesh(shGeo,shadowMat);shadow.position.y=-.011;shadow.renderOrder=-5;frame.add(shadow);
  torso.position.y=.49;
  let b=assembler();
  b.loft([0,0,0],[[-.14,.28,.17],[-.075,.37,.22],[.10,.44,.28],[.235,.33,.23],[.29,.17,.14]],p.wood);
  b.loft([0,0,0],[[-.13,.37,.208],[-.09,.39,.239],[-.035,.388,.251]],p.cloth);
  b.blade([0,.076,.157],[[0,.121],[.134,.071],[.108,-.084],[0,-.153],[-.107,-.084],[-.136,.07]],p.inner);
  b.blade([0,.09,.181],[[0,.083],[.064,.042],[.045,-.048],[0,-.084],[-.047,-.045],[-.063,.041]],p.dark,.028);
  b.loft([0,.222,0],[[-.018,.29,.238],[.024,.33,.25],[.051,.222,.187]],p.bronze);b.mesh(torso);
  crest.position.set(0,.088,.204);torso.add(crest);
  head.position.set(0,.26,.004);b=assembler();
  b.loft([0,0,0],[[0,.156,.125],[.06,.228,.186],[.168,.288,.243],[.23,.238,.207],[.269,.153,.144]],p.wood);
  b.blade([0,.132,.125],[[0,.101],[.108,.066],[.082,-.034],[0,-.086],[-.08,-.032],[-.108,.066]],p.ivory,.029);
  for(const s of [-1,1]){
    b.blade([s*.066,.170,.147],[[-.039,.021],[.033,.021],[.024,-.014],[-.026,-.013]],p.dark,.018);
    b.blade([s*.071,.173,.160],[[-.016,.009],[.017,.008],[.014,-.009],[-.013,-.009]],p.glow,.011);
    if(foe)b.blade([s*.113,.242,.043],[[s*-.029,-.035],[s*.037,-.045],[s*.093,.118],[s*.053,.15],[s*.023,.048]],p.bronze,.084);
    else b.blade([s*.085,.239,-.012],[[0,-.044],[s*.065,.028],[s*.070,.101],[s*.011,.083],[s*-.027,.025]],p.bronze,.046);
  }
  b.blade([0,.108,.174],[[0,.038],[.041,-.015],[.011,-.051],[-.024,-.042],[-.04,-.015]],p.bronze,.058);b.mesh(head);
  for(let j=0;j<2;j++){const s=j?1:-1;const limb=shoulders[j];limb.position.set(s*.192,.157,.003);b=assembler();
   b.loft([s*.016,-.075,0],[[-.146,.12,.143],[-.048,.173,.167],[.077,.18,.176],[.136,.097,.119]],p.inner,hex);
   b.loft([s*.029,-.188,.010],[[-.085,.106,.114],[.012,.122,.129],[.054,.143,.126]],p.dark,hex);
   if(foe&&j===0){
    // Separate antiqued brass rim, dark wood, red enamel & shallow hammered boss.
    let rim=assembler(),board=assembler();
    rim.blade([s*.064,-.132,.081],[[.075,.152],[.171,.064],[.124,-.112],[0,-.191],[-.103,-.129],[-.134,.024],[-.069,.125]],p.bronze,.075);
    rim.blade([s*.068,-.126,.175],[[0,.049],[.042,.016],[.034,-.025],[0,-.049],[-.036,-.024],[-.043,.017]],0xe4b77d,.032);
    for(const [x,y] of [[.064,.103],[.112,.055],[.069,-.101],[-.067,-.072],[-.091,.056]])rim.blade([s*.067+x,-.128+y,.165],[[0,.014],[.014,0],[0,-.014],[-.014,0]],0xb8996b,.014);
    rim.mesh(limb,rimMat);
    board.blade([s*.067,-.132,.136],[[.067,.111],[.13,.055],[.092,-.088],[0,-.151],[-.072,-.112],[-.101,.012],[-.051,.094]],p.wood,.047);
    board.blade([s*.068,-.125,.177],[[0,.109],[.030,.016],[.056,-.010],[.015,-.026],[0,-.109],[-.018,-.024],[-.064,-.001],[-.030,.009]],p.cloth,.011);
    for(const [x,y,l] of [[-.06,-.02,.08],[.070,.005,.108],[.095,-.017,.055]])board.blade([s*.068+x,-.126+y,.172],[[0,l*.5],[.008,0],[0,-l*.5],[-.007,0]],0x68434a,.008);
    board.mesh(limb,insetMat);
   }
   if(!foe)b.blade([s*.067,-.13,-.028],[[0,.13],[s*.092,.036],[s*.053,-.168],[s*.011,-.195],[s*-.034,-.087]],p.cloth,.068);
   b.mesh(limb);
   const ft=feet[j];ft.position.set(s*.109,0,.048-j*.066);b=assembler();
   if(!foe)b.loft([0,.102,.008],[[-.03,.14,.132],[.05,.132,.13],[.20,.131,.126],[.275,.135,.14]],p.dark,hex);
   else {
    let a=assembler();a.loft([0,0,0],[[0,.148,.142],[.048,.155,.137],[.19,.137,.13],[.245,.108,.107]],p.wood,hex);a.mesh(legs[j].thigh);
    a=assembler();a.loft([0,0,0],[[0,.123,.119],[.051,.15,.141],[.15,.122,.121],[.244,.098,.107]],p.dark,hex);
    a.loft([0,0,0],[[.020,.13,.134],[.058,.159,.178],[.11,.141,.164],[.15,.108,.11]],p.inner,hex);a.mesh(legs[j].shin);
   }
   b.loft([0,0,.054],[[.015,.142,.252],[.072,.163,.241],[.133,.131,.146]],p.inner);b.mesh(ft);
  }
  const scale=foe?1.22:.94+(idx%3)*.035;frame.scale.setScalar(scale);
  return {foe,frame,tilt,torso,head,shoulders,feet,legs,crest,shadow,anchor:c,ground:gnd,p};
 };
 const rigs=Array.from({length:6},(_,i)=>make(i));
 const V=()=>new T.Vector3(),enemyRest=V(),enemyShield=V(),enemyShieldRest=V(),aim=V(),hip=V(),ankle=V(),fold=V(),delta=V(),knee=V(),dir=V(),boom=V(), contact=V(), adjust=V(), localShield=V(), feetAt=rigs[5].legs.map(l=>l.sole);
 const anchors={enemy:rigs[5].anchor,enemyGround:rigs[5].ground,enemyRest,enemyShield,enemyShieldRest,enemyFeet:feetAt,allies:rigs.slice(0,5).map(r=>r.anchor),allyGround:rigs.slice(0,5).map(r=>r.ground)};
 function segment(g,start,end){g.position.copy(start);dir.subVectors(end,start);g.scale.y=Math.max(.001,dir.length()/.244);g.quaternion.setFromUnitVectors(up,dir.normalize())}
 function solveLeg(r,j,hx,hy,hz,toe){
  const sign=j?1:-1,l=r.legs[j];hip.set(hx+sign*.109,hy,hz);ankle.copy(r.feet[j].position);ankle.y+=.113;
  delta.subVectors(ankle,hip);const real=Math.max(.001,delta.length());delta.multiplyScalar(1/real);const d=Math.min(.486,real);
  fold.set(sign*.095,0,1).addScaledVector(delta,-(sign*.095*delta.x+delta.z)).normalize();knee.copy(hip).addScaledVector(delta,d*.5).addScaledVector(fold,Math.sqrt(Math.max(.0007,.244**2-(d*.5)**2)));
  segment(l.thigh,hip,knee);segment(l.shin,knee,ankle);
  r.feet[j].rotation.set(toe,sign*.134,0);
 }
 function poseFoe(r,clip,t,impact,time){
  const {brace=.0,turn=.0,jolt=.0,rebound=0,step=.0,toe=.0,push=.0,draw=.0}=magpieOpponentMotion(clip,t,impact);
  const shove=clip==='hit',shiftX=shove?.018*push:.047*brace-.065*jolt,pelvisZ=shove?.073*step+.265*push-.035*draw:.047*brace-.079*jolt;
  const pelvisY=.386-.061*brace-.079*jolt-.061*push-.019*draw+.010*rebound;
  r.tilt.position.set(0,0,0);r.tilt.rotation.set(0,0,0);
  r.torso.position.set(shiftX,pelvisY+.108,pelvisZ+(shove?.068*push:0));
  r.torso.rotation.set(shove?.09-.16*draw+.44*push:.067+.26*brace-.62*jolt+.085*rebound,
    shove?-.36*draw+.29*push:-.93*turn+.51*jolt,-.10*brace+.32*jolt-.12*push+.018*Math.sin(time*2.7));
  r.head.rotation.set(shove?.08+.17*draw-.31*push:-.04-.23*brace+.48*jolt,shove?.25*draw-.11*push:-.14+.09*turn-.44*jolt,shove?.11*draw:-.026-.24*jolt);
  const shield=r.shoulders[0],counter=r.shoulders[1];
  shield.position.set(-.192+.097*brace+.091*push,.157+.034*brace-.010*jolt,.003+.11*brace+.18*push-.058*jolt);
  shield.rotation.set(-.23-.95*brace+.83*jolt-1.10*push+.30*draw,.04+.18*brace-.44*jolt+.12*push,.17+.36*brace+.51*push-.20*jolt);
  counter.position.set(.192,.157,.003);
  counter.rotation.set(.15-.12*brace-.71*jolt+.63*push+.32*draw,.11+.24*jolt-.17*push,-.18-.46*jolt-.29*push);
  let hipX=shiftX,hipY=pelvisY,hipZ=pelvisZ;
  if(shove&&push>.4){
   // The near shield rim meets the ally's near chest (not its center).
   // Split reach between a waist hinge and shoulder follow-through; feet remain locked.
   r.frame.updateMatrixWorld(true);
   const ally=anchors.allies[0];contact.copy(ally);aim.copy(r.ground).sub(ally);aim.y=0;aim.normalize();contact.addScaledVector(aim,.123);contact.y+=.028;
   localShield.set(-.068,-.126,.197).applyMatrix4(shield.matrixWorld);adjust.copy(contact).sub(localShield).clampLength(0,.27).multiplyScalar(sm((push-.4)/.6));
   r.frame.worldToLocal(boom.copy(localShield).add(adjust));r.frame.worldToLocal(localShield);boom.sub(localShield);
   r.torso.position.addScaledVector(boom,.74);hipX+=boom.x*.19;hipY+=boom.y*.19;hipZ+=boom.z*.24;
   r.torso.updateWorldMatrix(true,true);
   r.torso.worldToLocal(boom.copy(contact));localShield.set(-.068,-.126,.197).applyMatrix4(shield.matrix);boom.sub(localShield).clampLength(0,.062).multiplyScalar(sm((push-.4)/.6));
   shield.position.add(boom);
  }
  for(let j=0;j<2;j++){const s=j?1:-1,advance=j?0:step;r.feet[j].position.set(s*(j?.151:.151+.012*advance),j?0:toe,j?-.144:.121+.377*advance);solveLeg(r,j,hipX,hipY,hipZ,j?0:toe*.64);}

  r.shadow.scale.set(1+.19*(jolt+step),1,1+.28*step);
 }
 let enabled=true;
 function update({clip='idle',duration,phase=0,elapsed,time=0,rank=1,release=.4,hitTime,origin,direction,targetDistance,visible=true}={}){
  if(clip==='q')clip='cast';if(clip==='p')clip='hit';if(clip==='auto')clip='attack';
  const combat=clip==='hit'||clip==='cast'||clip==='attack';arena.visible=enabled&&visible&&combat;if(!arena.visible)return;
  if(origin)base.copy(origin);else base.set(0,0,0);base.y=0;
  if(direction)fwd.copy(direction);else fwd.set(0,0,1);fwd.y=0;if(fwd.lengthSq()<.001)fwd.z=1;fwd.normalize();side.crossVectors(up,fwd);
  const t=Number.isFinite(elapsed)?elapsed:phase*(duration||1),impact=Number.isFinite(hitTime)?hitTime:clip==='attack'?release+.29:undefined,rn=Math.max(1,Math.min(3,Math.floor(rank||1)));
  function point(out,x,y,z){return out.copy(base).addScaledVector(side,x).addScaledVector(fwd,z).addScaledVector(up,y)}
  for(let i=0;i<rigs.length;i++){
   const r=rigs[i],isCasterFriend=!r.foe,result=magpieTargetState(clip,t,i,impact);
   r.frame.visible=r.foe|| (clip==='cast'?i<rn+2:clip==='hit'&&i===0);
   let [x,z]=r.foe?(clip==='hit'?[1.02,3.06]:clip==='cast'?[.04,2.83]:[.16,Number.isFinite(targetDistance)?targetDistance:2.86]):clip==='hit'?[-.14,2.68]:castSlots[i];
   point(r.ground,x,0,z);r.frame.position.copy(r.ground);
   const lunge=result.lunge||0;
   if(clip==='hit'&&r.foe){point(tmp,-.14,0,2.68);r.frame.rotation.y=Math.atan2(tmp.x-r.ground.x,tmp.z-r.ground.z);}
   else r.frame.rotation.y=Math.atan2(base.x-r.ground.x,base.z-r.ground.z)+(isCasterFriend?.86:1.04)+.095*(i-2)/4;
   if(r.foe)poseFoe(r,clip,t,impact,time);
   const {anticipation,hp,fall,hurt,guard}=result,tiny=result.dead?0:.011*Math.sin(time*5+i*1.6)+.006*Math.sin((t+.14*i)*10);
   const brace=.075*anticipation,weak=hp<=1&&!result.dead?.14:0,turn=(i%2?-1:1);
   const sway=result.dead?0:.03*turn*Math.sin(time*2.7+i);
   if(!r.foe){r.tilt.position.set(.13*turn*fall,.27*fall,0);
   r.tilt.rotation.set(-.34*fall,0,-1.55*turn*fall);
   r.torso.position.set(.045*turn*hurt,.49+tiny-brace-weak*.34-.034*hurt+.095*(result.heal||0),-.074*hurt+.08*lunge);
   r.torso.rotation.set(.13*anticipation-.53*hurt+.35*lunge+.22*weak+(result.dead?0:.042*Math.sin(time*3+i)),.19*turn*hurt+sway,turn*(.23*hurt-.024*anticipation));
   r.head.rotation.set(-.11*anticipation+.28*hurt-.16*(result.heal||0)+.33*weak,.13*turn*hurt,-.26*turn*hurt);
   for(let j=0;j<2;j++){const sign=j?1:-1;r.shoulders[j].rotation.set(-.48*anticipation+.50*hurt-1.10*lunge-.15*(guard?1:0)+.42*weak,sign*(.09+.13*anticipation),sign*(.11+.48*hurt+.31*(result.heal||0)+.22*fall));r.feet[j].rotation.x=-.055*hurt;}}
   r.crest.material.color.set(hp<=1?(hp===0?0x3c393d:0xdd9d6f):r.p.glow);
   r.crest.material.color.multiplyScalar(.47+.53*hp/100+(result.heal||0)*.62+hurt*.35+(guard?.19+.08*Math.sin(time*12):0));r.crest.scale.setScalar(.85+.15*hp/100+.2*(result.heal||0)+.10*hurt);
   r.frame.updateMatrixWorld(true);r.anchor.set(0,.117,.13).applyMatrix4(r.torso.matrixWorld);
   if(r.foe){
    enemyRest.copy(r.ground).y+=.618*r.frame.scale.y;
    enemyShield.set(-.068,-.126,.197).applyMatrix4(r.shoulders[0].matrixWorld);
    aim.copy(base).sub(r.ground);aim.y=0;aim.normalize();
    enemyShieldRest.copy(enemyRest).addScaledVector(aim,.397).addScaledVector(side,-.227);enemyShieldRest.y+=.071;
    for(let j=0;j<2;j++)r.legs[j].sole.set(0,.017,.05).applyMatrix4(r.feet[j].matrixWorld);
   }
  }
 }
 return {update,anchors,anchor:anchors.enemy,setVisible(v){enabled=Boolean(v);arena.visible=enabled&&arena.visible},destroy(){scene.remove(arena);for(const g of geometry)g.dispose();for(const m of material)m.dispose();}};
}
