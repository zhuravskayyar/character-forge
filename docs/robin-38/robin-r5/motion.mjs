// Robin #38 | authored time-domain performance. Units: model space; +X downrange,
// +Y up, +Z near camera. This pure sampler supports backwards scrubbing & slow-mo.
// Only the two release times and basic shot cadence above are rules; other values are staging.
export const TIMINGS = Object.freeze({attackDuration:.9,attackRelease:.4,castDuration:3,castRelease:1.5,arrowSpeed:5,powershotSpeed:12,walkDuration:1.2,idleDuration:2.4});
const TAU=Math.PI*2;
const sat=(a,b=0,c=1)=>Math.min(c,Math.max(b,a));
const mix=(a,b,f)=>a+(b-a)*f;
const plus=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]),times=(a,t)=>a.map(v=>v*t),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),len=a=>Math.hypot(...a);
const unit=(a,backup=[1,0,0])=>len(a)>1e-8?times(a,1/len(a)):backup;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lerp=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
const smooth=x=>{let u=sat(x);return u*u*(3-2*u)};
const quint=x=>{let u=sat(x);return u*u*u*(10+u*(-15+6*u))};
const gate=(t,a,b)=>quint((t-a)/(b-a));
const arch=(u)=>u<=0||u>=1?0:Math.sin(Math.PI*u)**2;
const wrap=(t,D)=>(t%D+D)%D;
const ik=(s,requested,l1,l2,pole)=>{
 const d=minus(requested,s),u=unit(d),L=sat(len(d),Math.abs(l1-l2)+.002,l1+l2-.0015),h=plus(s,times(u,L));
 const x=(l1*l1-l2*l2+L*L)/(2*L),r=Math.sqrt(Math.max(0,l1*l1-x*x));
 let side=minus(pole,times(u,dot(pole,u)));if(len(side)<.001)side=cross(u,[0,1,0]);
 return [plus(plus(s,times(u,x)),times(unit(side),r)),h];
};
function stateFor(p,t){
 const aa=p.startsWith('attack'),q=p==='cast',v=p==='attack2'?1:p==='attack3'?2:0,
 D=aa?.9:q?3:p==='walk'?1.2:2.4, r=q?1.5:.4;
 const z=(q||aa)?sat(t,0,D):wrap(t,D),rel=z-r;
 // Three silhouettes: measured shoulder-high draw, fast low-to-high cross-body sweep,
 // low hunter stance. Every option returns to exactly the same loaded standing pose.
 const ready=q?gate(z,0,.39):gate(z,0,[.158,.205,.142][v]);
 const draw=q?gate(z,.10,1.44):gate(z,[.035,.010,.082][v],[.371,.368,.376][v]);
 const hold=q?1-gate(z,1.55,2.56):1-gate(z,[.42,.454,.475][v],D);
 const w=(aa||q)?ready*hold:p==='aim'?1:0;
 const pre=aa||q?ready*(1-draw):0, recoil=aa||q?(rel>=0?(1-Math.exp(-rel/.026))**2*Math.exp(-rel/(q?.13:.075))*(1-gate(z,D-.19,D-.03)):0):0;
 const under=aa||q?arch((z-r)/(q?.78:.38)):0;
 const held=(aa||q)?draw*(1-gate(z,r+.035,q?2.36:.77)):p==='aim'?1:0;
 return {aa,q,v,D,z,r,rel,w,pre,recoil,under,held,draw};
}
function solve(rank,pose,time){
 const st=stateFor(pose,time),{aa,q,v,D,z,r,rel,w,pre,recoil,under,held,draw}=st;
 const walk=pose==='walk',idle=pose==='idle'||pose==='aim',phase=z/D*TAU;
 let stride=walk?Math.sin(phase):0;
 const response=pose==='hit'||pose==='stun'?arch(z/.62):0;
 const footDrop=(pose==='knock'||pose==='death')?.17*gate(z,.04,.68):0;
 const carry=(aa||q)?Math.sin(phase)*(1-w):0;
 const bounce=(walk?.017*(1-Math.cos(2*phase)):0),breath=(idle?.014*Math.sin(phase):0)+bounce+.014*carry;
 const crouch=(q?.245: [.067,.13,.245][v])*w + (q?.065:[.035,.069,.10][v])*pre + .052*under+.050*response+footDrop;
 let loaded=q?.11:[.054,-.057,.110][v],reload=(q?.025:[-.035,.060,-.042][v])*under;
 const hipX=loaded*w+(q?.044*w:0)+reload-.036*recoil+.012*carry+(walk?.035*stride:0),
 hipZ=(q?.038:[.017,-.022,.052][v])*w,
 hipYaw=(q?.13:[.11,-.19,.17][v])*w,
 twist=(q?.435:[.38,.63,.26][v])*w-(q?.075:.10)*recoil+(walk?.065*stride:0),
 lean=(q?.385:[.14,.20,.43][v])*w-.09*recoil;
 const chestY=breath-crouch,chestX=hipX*.58+.014*w,chestZ=hipZ+.024*lean;
 const shoulderX=.345*Math.cos(twist),shoulderZ=.345*Math.sin(twist);
 const LS=[chestX+shoulderX+.026*w,1.981+chestY+.040*w-.016*under,chestZ+.018-shoulderZ*.68+.046*w],
       RS=[chestX-shoulderX-.012*held,1.984+chestY-.043*held-.014*pre,chestZ+.025+shoulderZ*.68+.072*held];
 // The elbow pole remains below / slightly forward of the leading shoulder, so the
 // silhouette never flips through a straight elbow even under extreme scrub.
 const idleSway=idle?.012*Math.sin(phase):0,walkSway=walk?.084*stride:0;
 const readyL=[.525+walkSway+.038*carry,1.65+breath-.024*stride+.017*carry,.288+.022*stride],readyR=[.17-walkSway*.40-.032*carry,1.72+breath+.021*stride+.023*carry,.364+.013*carry];
 const gripGoal=[(q?.936:[.915,.857,.920][v])+chestX*.78-.025*recoil,
   (q?2.37:[2.385,2.345,2.39][v])-crouch+(.016*pre)+(.04*under),
   (q?.324:[.31,.41,.337][v])+hipZ+.022*recoil];
 const reachArc=(q?.075:[.12,-.145,.09][v])*pre;
 const lTarget=lerp(readyL,gripGoal,w);lTarget[1]+=reachArc;lTarget[2]+=(v===1?.115:.035)*pre;lTarget[1]+=idleSway*.24;
 const [LE,L]=ik(LS,lTarget,.402,.36,[.13,-1,.29]);
 const ay=(q?.017:[.035,-.028,.018][v])*w- .05*pre+.032*recoil;
 const az=mix(.41,(q?.028:[.008,.049,-.003][v]),w)+.07*pre;
 const direction=unit([Math.cos(ay)*Math.cos(az),Math.sin(ay),Math.cos(ay)*Math.sin(az)]);
 const far=unit(cross(direction,[0,1,0]),[0,0,1]),vertical=unit(cross(far,direction),[0,1,0]);
 const roll=mix(-.43,(q?-.16:[-.11,-.51,.24][v]),w)+.096*pre-.08*recoil;
 const up=unit(plus(times(vertical,Math.cos(roll)),times(far,Math.sin(roll))));
 const lateral=unit(cross(direction,up),[0,0,1]);
 const front=plus(plus(L,times(up,.050)),times(lateral,.093)),brace=plus(front,times(direction,-.23));
 // Lead outer fingers stay around the grip. The trailing index/middle fingers
 // own the nock before the release and yield to string rebound afterwards.
 const a=pose==='aim'?1:held,drawDistance=(q?.887:[.854,.80,.874][v])*a+.23*(1-a);
 const wantedNock=plus(front,times(direction,-drawDistance));
 const releaseRise=rel>=0?Math.exp(-rel/(q?.24:.113))*(1-gate(z,D-.15,D)):0;
 const touchBlend=(aa||q)?gate(z,0,q?.32:.126):pose==='aim'?1:0;
 // The drawing wrist lifts towards the cheek *while* the leading hand pushes
 // out; it never chases the riser to full extension and back.
 const totalDraw=q?.887:[.854,.80,.874][v],guide=plus(front,times(direction,-totalDraw));
 const wristPhase=pose==='aim'?1:(aa||q)?gate(z,0,q?1.12:.305)*(1-gate(z,r+.065,q?2.45:D)):0;
 const rArc=lerp(readyR,guide,wristPhase);
 rArc[0]+=(q?.16:[.10,.137,.08][v])*pre;rArc[2]+=.085*pre;
 let rTarget=lerp(rArc,wantedNock,pose==='aim'?1:gate(draw,.57,.97)*w);
 
 if(aa||q){
  // Finger follows the string line backward along the cheek, then unfurls to a low guard.
  rTarget=plus(rTarget,times(direction,-.136*recoil));
  rTarget=plus(rTarget,times(lateral,.083*recoil+.032*under));
  rTarget[1]+=.024*recoil-.032*under;
 }
 const [RE,R]=ik(RS,rTarget,.402,.36,[-1,.1+.16*a,.49]);
 const stringAnchor=(aa||q||pose==='aim')?lerp(brace,R,Math.max(w*touchBlend,touchBlend*(1-gate(z,r,r+.012)))):brace;
 let nock=stringAnchor;
 if((aa||q)&&rel>=0){
  // 33 ms visual snap, then two heavily damped oscillations of the free string.
  const instant=plus(front,times(direction,-(q?.887:[.854,.80,.874][v])));
  nock=lerp(instant,brace,smooth(rel/.033));
  const ring=rel>.033?Math.sin((rel-.033)*127)*Math.exp(-(rel-.033)*22)*.024:0;
  nock=plus(nock,times(direction,ring*(1-gate(z,D-.18,D))));
 }
 const muscle=(aa||q)&&rel>=0?held*(1-gate(rel,0,.056)):held;
 const half=(rank===3?.79:rank===2?.747:.70)*(1-.044*muscle);const backsweep=.113+.105*muscle;
 const upper=plus(plus(front,times(up,half)),times(direction,-backsweep)),
       lower=plus(plus(front,times(up,-half*.95)),times(direction,-backsweep));
 const nx=walk?.065*stride:0;
 const legs=[-1,1].map(side=>{
  const lead=side===1, footPhase=walk?wrap(z/1.2+(lead?0:.5),1):0;
  const swing=walk?Math.max(0,Math.sin(TAU*footPhase)):0,halfStep=footPhase<.5?footPhase*2:(footPhase-.5)*2;
  const walkX=!walk?0:footPhase<.5?-.141+.282*(2*quint(halfStep)-halfStep):.141-.282*halfStep;
  // The charged shot has its own unmistakable low lunge: one lead-foot plant,
  // locked for the whole draw / recoil. Reverse step returns it to guard.
  const powershift=q&&lead?gate(z,.055,.49)*(1-gate(z,2.2,2.72)):0;
  const powerLift=q&&lead?.105*(arch((z-.055)/.435)+arch((z-2.2)/.52)):0;
  const sole=[side*(lead?.314:.345)+walkX+.238*powershift,(walk?.105*swing*swing:0)+powerLift,(lead?.112:-.087)+.085*powershift+(walk?.016*Math.sin(TAU*footPhase):0)];
  const footYaw=lead?.83:.28;
  const ankle=plus(sole,[-.021,.151,-.017]),hip=[hipX+side*.163,1.16+breath-crouch,hipZ-side*.163*Math.sin(hipYaw)],
   pole=unit([lead?.6:.24,.05,1]),pair=ik(hip,ankle,.557,.558,pole);
  return {side,hip,knee:pair[0],ankle:pair[1],sole,footYaw,heelLift:swing*.036,plant:(!walk||swing<.01)&&powerLift<.00001};
 });
 const targetFace= (q?.87:[.86,.8,1.01][v])*w + .045*pre+.035*recoil;
 const head={yaw:.22+targetFace+(walk?.087*stride:0),pitch:-.045*w+(v===2?.045:0)*w+.024*recoil,roll:mix(0,(q?.045:[.022,-.08,.04][v]),w)};
 return {rank,pose,t:time,L,R,LS,RS,LE,RE,aim:w,pull:muscle,breath,crouch,variant:v,twist,lean,stride:nx,releaseKick:recoil,legs,head,
 body:{offset:[hipX,0,hipZ],hipYaw,torsoYaw:twist,chestOffset:[chestX,chestY,chestZ]},leftFingers:{curl:.88-.08*pre,open:.10+.06*recoil},
 rightFingers:{curl:(.40+.56*a)*(1-.85*recoil),open:.12+.88*recoil},
 bow:{grip:L,front,upper,lower,up,lateral,direction,brace,nock,shaftTail:nock,shaftTip:plus(nock,times(direction,.99)),stringTension:muscle,pointOfAim:plus(front,times(direction,3))},st};
}
export function sampleMotion(rank,pose,t){
 if(![1,2,3].includes(rank)||typeof pose!=='string'||!Number.isFinite(t))throw new TypeError('Invalid Robin motion sample');
 const q=solve(rank,pose,t),{aa,q:power,z,r,rel,w}=q.st, released=(aa||power)&&z>=r;
 // Archive the exact loaded fingertip socket, rather than calculating a projectile
 // from the moving hand after release. The shaft never changes length.
 // During nock acquisition, aim the shaft *through* the actual arrow rest;
 // it cannot visually separate from the bow while the hands cross planes.
 if(!released&&(aa||power||pose==='aim')){const line=unit(minus(q.bow.front,q.bow.nock));q.bow.direction=line;q.bow.shaftTip=plus(q.bow.nock,times(line,.99));}
 let d=q.bow.direction,orig=q.bow.shaftTip;
 const speed=power?TIMINGS.powershotSpeed:TIMINGS.arrowSpeed;
 if(released){
  const at=solve(rank,pose,r-1e-8); d=at.bow.direction;orig=at.bow.shaftTip;
  q.bow.shaftTip=plus(orig,times(d,Math.max(0,rel)*speed));
  q.bow.shaftTail=plus(q.bow.shaftTip,times(d,-.99));
 }
 q.shot={released,visible:aa||power?z>(power?.23:.102)&&(!released||rel<(power?.56:.41)):pose==='aim',
   secondsSinceRelease:aa||power?rel:-1,releaseTime:r,origin:orig,direction:d,speed};
 return q;
}
export function archery(rank,_base,pose,t){return sampleMotion(rank,pose,t)}
