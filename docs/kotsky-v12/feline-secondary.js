/*
 * Pan Kotsky: deterministic feline secondary beats driven by the primary move.
 * No per-frame integration, no independent gameplay cue, no RNG or animation
 * on the release socket. Side values use the same local X convention as model.
 */
const TAU=2*Math.PI;
const saturate=x=>Math.max(0,Math.min(1,x));
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,u)=>a+(b-a)*u;
const wrap=(t,n)=>((t%n)+n)%n;
const step=(a,b,x)=>{const u=saturate((x-a)/(b-a));return u*u*u*(10+u*(-15+6*u));};
const pulse=(t,a,b,c,d)=>step(a,b,t)*(1-step(c,d,t));
const wavelet=(t,start,length)=>{const u=saturate((t-start)/length);return Math.sin(TAU*u)*16*u*u*(1-u)*(1-u);};

/** Jaw, gaze and ears lead the body, while whisker tips and tail settle after it. */
export function felineExpression(data){
 const {mode,t,rank}=data;
 const side=data.side===-1?-1:1,bodyYaw=data.bodyYaw??data.body?.[4]??0,variant=data.variant??0;
 const duration=data.duration??2.6,period=data.interval??1.10,release=data.release??.47,castRelease=data.castRelease??1.40;
 const atk=mode==='attack',cast=mode==='cast',idle=mode==='idle',walk=mode==='walk',aura=mode==='aura';
 const loop=wrap(t,duration),local=atk?wrap(data.cycleTime??t,period):loop;
 const phase=TAU*loop/duration;
 // Variants share the same attack frame but not a mechanical left/right mirrored head rock.
 // The eyes lock to the target before the paw starts; the head catches up after release.
 const anticipation=atk?pulse(local,.028,release-.238,release-.082,release+.02):0;
 const settle=atk?pulse(local,release-.048,release+.058,release+.14,Math.min(period,release+.47)):0;
 const scanRecoil=atk?wavelet(local,release+.031,Math.min(.34,period-release-.04)):0;
 // Flatten before the spell, then bring the ears back individually. The hiss is
 // visibly tied to the outgoing wave, not to an unrelated repeating face blink.
 const lookUnder=cast?pulse(loop,.15,castRelease-.40,castRelease-.18,castRelease+.07):0;
 const pin=cast?pulse(loop,castRelease-.80,castRelease-.30,castRelease+.12,castRelease+.61):0;
 const hiss=cast?pulse(loop,castRelease-.18,castRelease+.014,castRelease+.105,castRelease+.54):0;
 const afterHiss=cast?wavelet(loop,castRelease+.12,.49):0;
 const dormant=idle||aura;
 // The target becomes the head's reference before the release, then the
 // gaze comes off only after the projectile is under way. This keeps the
 // neck quiet through the changing chest yaw rather than flipping at launch.
 const focus=atk?pulse(local,.048,release-.182,release+.145,Math.min(period,release+.417)):cast?Math.max(lookUnder,hiss):0;
 const lookAside=dormant?pulse(loop,.24,.63,.94,1.34):0;
 const gait=walk?Math.cos(phase):0;
 const headBase=data.baseHead??[-.085,0,0],followSide=[.009,-.010,-.021][variant]??0;
 const authoredPitch=headBase[0]+([.074,.042,.092][variant]??.072)*anticipation-.033*settle-.029*scanRecoil+.19*lookUnder-.155*hiss-.038*afterHiss+.032*gait;
 const authoredYaw=headBase[1]-.105*lookAside+.019*Math.sin(phase)*(dormant?1:0)+followSide*settle;
 const targetYaw=clamp(data.localAimYaw??-bodyYaw,-.62,.62);
 const targetPitch=clamp(data.localAimPitch??authoredPitch,-.13,.20);
 const head=[
  mix(authoredPitch,targetPitch,atk?focus*.37:0),
  atk?mix(authoredYaw,targetYaw,focus*.98):authoredYaw-bodyYaw*(cast?.72:walk?.55:.45)*focus,
  headBase[2]+(.013*anticipation-.024*settle+.020*scanRecoil)*side+.041*lookUnder-.023*hiss+.013*gait-.032*lookAside,
 ];
 const jaw=.023*settle+.104*lookUnder+.254*hiss;
 function ear(sign){
  const active=sign===side,delay=sign<0?.069:0;
  const localPin=cast?pulse(loop-delay,castRelease-.80,castRelease-.30,castRelease+.12,castRelease+.61):pin;
  const tuck=atk?(active?.82:.35)*anticipation:0;
  const jerk=atk?wavelet(local,release+(active?.048:.102),Math.min(.23,period-release-.12))*.07:0;
  const twitch=dormant?(sign===1?wavelet(loop,.80,.24):wavelet(loop,1.51,.25)):0;
  // +X drives the upright ear rearward in this rig. Angle around Z splays
  // out, leaving ear bowls legible against gray ruff; lag offsets the pair.
  return [-.13+.46*localPin+.12*tuck+.04*twitch+.42*jerk,
          sign*(.17*localPin+.13*tuck)-.12*lookAside+.02*gait,
          sign*(-.19-.24*localPin-.065*tuck+.083*twitch)+jerk];
 }
 function whisker(sign,index){
  const micros=dormant?wavelet(loop,sign<0?.97:1.04,.26)*.022:0;
  const attackSettle=atk?wavelet(local,release+.035+index*.018,Math.min(.31,period-release-.094))*.08:0;
  const flare=(.108*hiss+.022*afterHiss+.018*settle+.026*lookUnder+micros+attackSettle)*(1-index*.14);
  return [sign*(-.115*hiss+.039*lookUnder-.62*attackSettle),sign*flare];
 }
 function tail(index){
  const i=index,u=i/6,rump=i===0;
  // Pass the same weight impulse down the attached chain with increasing lag
  // and a wider, weaker response. Roots redirect first; the flexible tip can
  // still be easing left while the haunches have already redirected right.
  const wake=.126*Math.pow(u,1.26),settleWake=.154*Math.pow(u,1.20),q=local-wake;
  const counter=atk?pulse(q,release-.366,release-.226,release-.102,release+.070+.044*u):0;
  const transfer=atk?pulse(local-settleWake,release-.044,release+.066,release+.133,release+.343+.042*u):0;
  const ring=atk?wavelet(local,release+.128+settleWake,.353-.021*u):0;
  const castBrace=cast?pulse(loop-wake,castRelease-.68,castRelease-.25,castRelease+.10,castRelease+.51+.068*u):0;
  const castWhip=cast?wavelet(loop,castRelease+.074+settleWake,.68):0;
  const idleTip=dormant?wavelet(loop,1.66+wake,.63)*u:0;
  const walkWave=walk?Math.sin(phase-i*.54):0;
  const along=[.133,.096,.083,.073,.060,.047,.034][i],rebound=[.149,.133,.105,.093,.069,.061,.041][i];
  const rankPuff=.026*(rank-1),castPuff=cast?pulse(loop-wake,castRelease-.17,castRelease+.039,castRelease+.128,castRelease+.46)*.100:0;
  const puff=(rankPuff+castPuff)*Math.sin(Math.PI*(i+1)/8);
  return {
   x: (rump?-.113:.029)+(.012+.015*u)*walkWave+.068*castBrace+.074*castWhip*u
       -.034*counter*(1-.45*u)+.029*transfer*(.42+.58*u)+.028*ring*u,
   y: (rump?.31:.096)+(.047-.021*u)*walkWave+.048*idleTip+.032*castBrace+.061*castWhip*(.43+.57*u)
       +side*(along*counter-rebound*transfer+.074*ring*(.28+.72*u)),
   z: .016*walkWave+side*(.015*counter-.029*transfer+.038*ring)*u+.028*castWhip*u,
   puff,
  };
 }
 return {head,jaw,ear,whisker,tail};
}

// World pose may have fresh root/torso balance this frame. Convert the target
// to the actual parent's unscaled local frame before deriving gaze angles.
// Hold a single reusable vector per head, without changing scene or sockets.
const aimedAt=new WeakMap();
function localGaze(rig,data){
 if(data.mode!=='attack'||!rig.head.parent)return null;
 let v=aimedAt.get(rig.head);
 if(!v){v=rig.head.position.clone();aimedAt.set(rig.head,v);}
 const q=data.target;
 if(q?.isVector3)v.copy(q);
 else if(Array.isArray(q))v.fromArray(q);
 else v.set(0,1.08,3.8);
 rig.head.parent.worldToLocal(v).sub(rig.head.position);
 if(v.z<.12)return null;
 return [Math.atan2(v.x,v.z),-Math.atan2(v.y,Math.hypot(v.x,v.z))];
}

export function applyFelineExpression(rig,data) {
 const look=localGaze(rig,data);
 const expr=felineExpression(look?{...data,localAimYaw:look[0],localAimPitch:look[1]}:data);
 rig.head.rotation.set(...expr.head);
 rig.jaw.rotation.x=expr.jaw;
 if(rig.mouth)rig.mouth.visible=expr.jaw>.085;
 for(const {ear,sign,whiskers} of rig.sides){
  ear.rotation.set(...expr.ear(sign));
  for(const [i,pivot] of whiskers.entries()){
   const [y,z]=expr.whisker(sign,i);
   pivot.rotation.set(0,y,z);
  }
 }
 for(const [i,j] of rig.tail.entries()){
  const m=expr.tail(i);j.rotation.set(m.x,m.y,m.z);
  rig.tailFur[i].scale.set(1+m.puff,1+m.puff*.86,1);
 }
 return expr;
}
