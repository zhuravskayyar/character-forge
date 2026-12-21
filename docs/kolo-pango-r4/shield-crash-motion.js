/* KOLO_PANGO_SHIELD_CRASH_MOTION_R4 — private preview; #1 Q only. */
;(() => {
 'use strict';
 const previous=koloPose, LAND=.400, TAKEOFF=.091, FLOOR=.035, APEX=.239;
 const upA=[0,-1,0], fwd=[0,0,1], zero=[0,0,0,1];
 const unit=(a)=>{const m=Math.hypot(...a)||1;return a.map(v=>v/m);};
 const shin=unit([0,-.17,.08]);
 const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,k)=>a.map(v=>v*k);
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), lerp=(a,b,u)=>a+(b-a)*u;
 const ss=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
 const band=(a,b,c,d,t)=>ss(a,b,t)*(1-ss(c,d,t));
 const matsOrigin=(m)=>[m[12],m[13],m[14]];
 const onlyCrash=()=>id==='kolobok'&&clip==='cast'&&(window.koloPangoActive?.()??true);
 const cached=new WeakMap();
 function guardBase(t){
  let base=cached.get(viewer);
  // Recover the unmodified, idle-first guard with its exact production part masks.
  // Refresh after other clips because model visibility is runtime state, not in W.
  if(!base||base.rank!==star||base.dirty){
   const keep=clip;clip='idle';try{previous.call(this,0);}finally{clip=keep;}
   const source=MODELS.kolobok.parts;
   base={rank:star,pose:viewer.pose.map(p=>({t:p.t.slice(),r:p.r.slice(),w:p.w})),
    face:source.flatMap((p,i)=>p.n.startsWith('face-eye-')||p.n.startsWith('face-mouth-')?[[i,p]]:[]),
    shield:source.filter(p=>p.j==='Shield'&&p.st[0]<=star&&p.st[1]>=star),expression:'',dirty:false, idleW:viewer.W.map(m=>m.slice()), live:source.flatMap((p,i)=>{const s=viewer.parts[i]?.st;return s&&s[0]<=star&&s[1]>=star?[[viewer.jidx[p.j],p.c,p.s.map(v=>v*.5)]]:[];})};
   cached.set(viewer,base);
  }
  for(let i=0;i<base.pose.length;i++){
   const from=base.pose[i], p=viewer.pose[i];
   p.r[0]=from.r[0];p.r[1]=from.r[1];p.r[2]=from.r[2];
   p.t[0]=from.t[0];p.t[1]=from.t[1];p.t[2]=from.t[2];p.w=from.w;
  }
  let focus=t>=.038&&t<.586, expression=focus?'focus':'open';
  if(expression!==base.expression){
   const mouth=focus?'fight':'neutral';
   for(const [i,p] of base.face)viewer.parts[i].st=p.n.startsWith('face-eye-'+expression+'-')||p.n.startsWith('face-mouth-'+mouth+'-')?p.st:[4,4];
   viewer.faceExpression={eyes:expression,mouth};base.expression=expression;
  }
 }
 function solveLeg(side, target, alpha){
  const W=viewer.W,I=viewer.jidx,Ui=I[side+'UpperLeg'],Li=I[side+'LowerLeg'],Fi=I[side+'Foot'];
  const oldU=W[Ui], oldL=W[Li], oldF=W[Fi], origin=matsOrigin(oldU);
  const a=.23,b=Math.hypot(.17,.08), d=sub(target,origin), dir=unit(d);
  const l=Math.max(.07,Math.min(a+b-.00025,Math.hypot(...d)));
  const along=(a*a-b*b+l*l)/(2*l), forward=unit(sub(fwd,mul(dir,dot(fwd,dir))));
  const knee=add(add(origin,mul(dir,along)),mul(forward,Math.sqrt(Math.max(0,a*a-along*along))));
  const ankle=add(origin,mul(dir,l));
  const uq=mvSwing(upA,unit(sub(knee,origin))), lq=mvSwing(shin,unit(sub(ankle,knee)));
  if(alpha>=.9999){W[Ui]=mvTRS(origin,uq);W[Li]=mvTRS(knee,lq);W[Fi]=mvTRS(ankle,zero);return;}
  if(alpha<=.0001)return;
  // Blend rotations in their own bones. Offsets are never blended in world space:
  // knee and ankle sockets remain attached at exactly their original lengths.
  const blendU=forgeSlerp(forgeQuat(oldU),uq,alpha), savedL=mvMul(forgeInverse(oldU),oldL), solvedL=mvQmul(mvQconj(uq),lq);
  const blendL=forgeSlerp(forgeQuat(savedL),solvedL,alpha), resL=mvQmul(blendU,blendL);
  const k=add(origin,mvQrotV(blendU,[0,-.23,0]));
  const f=add(k,mvQrotV(resL,[0,-.17,.08]));
  W[Ui]=mvTRS(origin,blendU);W[Li]=mvTRS(k,resL);W[Fi]=mvTRS(f,forgeSlerp(forgeQuat(oldF),zero,alpha));
 }


 const qProp=mvQeuler(0,12,0), shieldOff=[-.10,0,.06], swordOff=[0,0,.18];
 const shieldTool=()=>window.koloPangoShieldR3||window.koloShieldR2;
 const spins=[
  [.000,0],[.091,0],[.120,12],[.151,49],[.184,107],[.218,166],[.249,223],
  [.280,278],[.31,322],[.338,350],[.373,360],[1,360]
 ];
 const about=(t)=>{
  let i=0;while(i+2<spins.length&&spins[i+1][0]<t)i++;
  const [a,y]=spins[i],[b,z]=spins[i+1],p=spins[i-1],n=spins[i+2];
  const m=(z-y)/(b-a),m0=p&&p[1]!==y?2/((1/m)+(a-p[0])/(y-p[1])):0,m1=n&&n[1]!==z?2/((1/m)+(n[0]-b)/(n[1]-z)):0;
  const u=Math.max(0,Math.min(1,(t-a)/(b-a))),q=u*u,r=q*u;
  return (2*r-3*q+1)*y+(r-2*q+u)*(b-a)*m0+(-2*r+3*q)*z+(r-q)*(b-a)*m1;
 };
 const findRim=(M)=>{
  let best=Infinity,at=null;const hull=shieldTool()?.floorSupport?.(star);
  if(hull)for(const p of hull){const y=M[13]+M[1]*p[0]+M[5]*p[1]+M[9]*p[2];if(y<best){best=y;at=p;}}
  else for(const p of cached.get(viewer)?.shield||[]){const c=p.c.map((u,i)=>u-Math.sign(M[1+i*4])*p.s[i]*.5);const y=vfxPoint(M,...c)[1];if(y<best){best=y;at=c;}}
  return at?vfxPoint(M,...at):matsOrigin(M);
 };
 function rimContact(){return findRim(viewer.W[viewer.jidx.Shield]);}
 function sole(side){
  const m=viewer.W[viewer.jidx[side+'Foot']],p=vfxPoint(m,0,-.15,.13);
  p[1]-=(Math.abs(m[1])*.45+Math.abs(m[5])*.09+Math.abs(m[9])*.63)*.5;return p;
 }
 // Real two-segment arm solve. Keep the welded sword/shield on hand at all
 // times: only the hand quaternion and endpoint are directed for the tuck.
 function foldArm(side,tuck,brace){
  const armWeight=Math.max(tuck,.53*brace);if(armWeight<1e-8)return;
  const {W,jidx:I}=viewer, left=side==='L';
  const U=I[side+'UpperArm'],L=I[side+'LowerArm'],H=I[side+'Hand'],prop=I[left?'Shield':'Sword'];
  const O=matsOrigin(W[U]), H0=matsOrigin(W[H]), E0=matsOrigin(W[L]);
  const armA=[left?-.16:.16,-.32,.08],armB=[0,-.28,.15], a=Math.hypot(...armA),b=Math.hypot(...armB);
  const target=left?[-.274,-.018,.364]:[.276,-.056,.18];
  const travel=target.map((v,i)=>lerp(H0[i]-O[i],v,armWeight)), d=Math.hypot(...travel);
  const len=Math.max(.078,Math.min(a+b-.0005,d));
  const axis=unit(travel), hand=add(O,mul(axis,len));
  const along=(a*a-b*b+len*len)/(2*len);
  const neutral=unit(sub(H0,O)),oldPole=unit(sub(sub(E0,O),mul(neutral,dot(sub(E0,O),neutral))));
  const targetPole=left?[-.95,-.22,.28]:[.96,-.24,-.26], p=oldPole.map((v,i)=>lerp(v,targetPole[i],armWeight));
  const pole=unit(sub(p,mul(axis,dot(p,axis))));
  const elbow=add(add(O,mul(axis,along)),mul(pole,Math.sqrt(Math.max(0,a*a-along*along))));
  const qb=(M,from,to)=>{const q=forgeQuat(M);return mvQmul(mvSwing(unit(mvQrotV(q,from)),unit(to)),q);};
  W[U]=mvTRS(O,qb(W[U],armA,sub(elbow,O)));
  W[L]=mvTRS(elbow,qb(W[L],armB,sub(hand,elbow)));
  // Left shield becomes a compact flank carapace. Near-tangent blade folds
  // outside the other shoulder, not through the whole character.
  const carry=left?mvQeuler(3,-71,9):mvQeuler(-27,159,-14);
  const Q=forgeSlerp(forgeQuat(W[prop]),carry,armWeight),
   QH=left?mvQmul(Q,mvQconj(qProp)):Q;
  W[H]=mvTRS(hand,QH);
  W[prop]=mvTRS(add(hand,mvQrotV(QH,left?shieldOff:swordOff)),Q);
 }
 function floorCheck(){
  const {W}=viewer;
  let low=Infinity;
  for(const [j,c,s] of cached.get(viewer).live){
   const m=W[j];if(!m)continue;
   const a=m[1],b=m[5],d=m[9];
   low=Math.min(low,m[13]+a*c[0]+b*c[1]+d*c[2]-Math.abs(a)*s[0]-Math.abs(b)*s[1]-Math.abs(d)*s[2]);
  }
  return low;
 }
 function crash(t){
  guardBase(t);
  const memo=cached.get(viewer),P=viewer.pose,I=viewer.jidx,
   R=(name,x,y,z)=>{const v=P[I[name]].r;v[0]+=x;v[1]+=y;v[2]+=z;};
  if(t===0||t>=.979){viewer._fk(0);return;}
  const coil=band(0,.068,.071,.122,t),tuck=band(.075,.144,.297,.370,t);
  const open=band(.313,.369,.434,.695,t),clamp=band(.348,.428,.469,.702,t);
  const take=band(.069,.104,.118,.181,t), catchBreath=band(.458,.546,.601,.945,t), compress=band(LAND,.440,.455,.520,t);
  const flight=t>TAKEOFF&&t<LAND ? (t<=APEX?(t-TAKEOFF)/(APEX-TAKEOFF):(LAND-t)/(LAND-APEX)):0;
  const y=flight>0?1.09*(1-(1-flight)**2):0;
  const legs=band(.0002,.014,.895,.979,t),baseFoot=lerp(.065,FLOOR,legs);
  P[I.Root].t[1]=y-.22*coil-.043*tuck+.035*take-.080*open-.145*clamp-.017*catchBreath-.085*compress;
  R('Body',13*coil+9*tuck+5*open+6*clamp+5*compress,-7*coil-11*tuck-4*clamp,3*coil-5*tuck+3*open);
  R('LUpperArm',-8*coil-22*tuck-9*open,0,-24*coil-8*open);
  R('LLowerArm',-12*coil-14*tuck-7*open,4*tuck,-6*open);
  R('LHand',8*tuck+6*open,0,18*coil+3*open);
  R('Shield',2*coil+11*open,-14*coil-19*open,3*coil+6*open);
  R('RUpperArm',-22*coil-23*tuck-11*open,-12*coil+24*tuck+11*open,8*coil+8*tuck+11*open);
  R('RLowerArm',-18*coil-18*tuck-20*open,7*tuck,9*open);
  R('RHand',-12*coil-14*open,-3*coil+12*open,0);
  R('Sword',-12*coil-15*open,7*coil+24*open,2*open);
  R('ScarfTail',13*coil+40*tuck+13*open-13*catchBreath,-5*tuck+7*open,-5*tuck+8*open);
  R('Hat',7*coil+4*tuck-7*open+4*catchBreath,-3*tuck,3*tuck);
  R('LBrow',0,0,-13*Math.max(coil,tuck,clamp));R('RBrow',0,0,13*Math.max(coil,tuck,clamp));
  viewer._fk(0);
  const w=viewer.W;
  const toeGap=(l)=>y*.46+(l?.160:.125)*tuck;
  const targets=[
   ['L',[-.53-.15*tuck,baseFoot+.195+toeGap(true),.08+.11*tuck]],
   ['R',[ .53+.17*tuck,baseFoot+.195+toeGap(false),.08-.06*tuck]]
  ];
  // Tucked feet move relative to the body, but before and after the hop plant
  // over the same footprints. Knee and ankle length are never stretched.
  for(const [side,dest] of targets){const m=w[I[side+'UpperLeg']];
   dest[1]=lerp(dest[1],m[13]-.16+(side==='L'?.041:0),tuck);
   dest[2]=lerp(dest[2],m[14]+.155,tuck);
   solveLeg(side,dest,legs);
  }
  foldArm('L',tuck,clamp);foldArm('R',tuck,clamp);
  const roll=about(t);
  if(roll>1e-7&&roll<359.9999999){
   const o=matsOrigin(w[I.Root]),q=mvQeuler(roll,0,0), shift=sub(o,mvQrotV(q,o)), tr=mvTRS(shift,q);
   for(let j=0;j<w.length;j++)w[j]=mvMul(tr,w[j]);
  }
  // Exact rendered volumes (not a bounding sphere) stay out of the platform:
  // rolled hat, boots, sword tip and each physical plate are all included.
  const breathGap=t>TAKEOFF&&t<LAND?.24*Math.sin(Math.PI*flight*.5):0;
  const floorNeeded=FLOOR+breathGap-floorCheck();
  if(floorNeeded>1e-7)for(const m of w)m[13]+=floorNeeded;
  if(t===LAND){const l=sole('L'),r=sole('R');memo.impactPoint=[(l[0]+r[0])*.5,FLOOR,(l[2]+r[2])*.5];}
 }
 koloPose=function(t){
  if(!onlyCrash()){
   if(id==='kolobok'&&viewer&&cached.has(viewer))cached.get(viewer).dirty=true;
   return previous.apply(this,arguments);
  }
  const c=cached.get(viewer);
  if(!c||c.rank!==star||c.dirty||!c.impactPoint)crash.call(this,LAND);
  return crash.call(this,Math.max(0,Math.min(1.15,t)));
 };
 window.koloPangoMotion=Object.freeze({
  takeoffTime:TAKEOFF, impactTime:LAND, recoveryTime:.985, revision:4, apexTime:APEX, floor:FLOOR, active:onlyCrash,
  anchor(){const S=viewer.W[viewer.jidx.Shield],tool=shieldTool();
   return vfxPoint(S,...(tool?.local?.(star,0,0)||[-.17,.07,.38]));},
  contactPoint:rimContact,
  landingPoint(){return cached.get(viewer)?.impactPoint?.slice()||null;},
  sole, airRotation:about
 });
})();
