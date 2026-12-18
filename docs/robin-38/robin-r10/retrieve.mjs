/*
 * R10 visual reload choreography · fictional 3D stand, not game mechanics.
 * Every shot owns one shaft, beginning at the quiver's real occupied slot.
 * Basic preparation straddles the previous shot's follow-through without
 * extending the .9 s attack clock. Walk and unrelated clips are exact.
 */
export const RELOAD=Object.freeze({
 basic:{after:.458,take:.630,lift:.747,nock:.184,set:.211,period:.9,release:.4},
 power:{after:.027,take:.340,lift:.559,nock:.819,set:.886,period:3,release:1.5},
 extract:.153,shaft:.99
});
const firing=new Set(['attack','attack2','attack3','cast']);
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],NEG=[-1,0,0],
 add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(x=>x*n),
 dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),
  unit=(a,b=X)=>length(a)>1e-8?mul(a,1/length(a)):b,
 clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x)),vec=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const smooth=u=>{u=clamp(u);return u*u*u*(10+u*(-15+6*u));};
const gate=(t,a,b)=>smooth((t-a)/(b-a));
const glide=(t,a,b)=>{
 const u=clamp((t-a)/(b-a)),w=.16;
 if(u<w)return u*u/(2*w*(1-w));
 if(u>1-w)return 1-(1-u)*(1-u)/(2*w*(1-w));
 return (u-w*.5)/(1-w);
};
function bez(a,b,c,d,u){let n=1-u;return add(add(mul(a,n*n*n),mul(b,3*n*n*u)),add(mul(c,3*n*u*u),mul(d,u*u*u))); }
const projected=(a,normal,fallback)=>unit(sub(a,mul(normal,dot(a,normal))),fallback);
function bend(S,H,pole){
 let l=.402,r=.36,delta=sub(H,S),D=clamp(length(delta),Math.abs(l-r)+.001,l+r-.0015),u=unit(delta),
  n=projected(pole,u,Z),b=(l*l-r*r+D*D)/(2*D),h=Math.sqrt(Math.max(0,l*l-b*b));
 return {E:add(add(S,mul(u,b)),mul(n,h)),H:add(S,mul(u,D))};
}
function atBasis(axis,up,backup=Z){const d=unit(axis),n=projected(up,d,backup),k=unit(cross(d,n),backup);return [d,unit(cross(k,d),n),k]}
function rackSlot(quiver){
 if(!quiver||!Array.isArray(quiver.rack)||!quiver.rack.length)throw Error('R10: quiver geometry has no slots');
 const selected=typeof quiver.selected==='number'?quiver.selected:quiver.selected?.index??0;
 return quiver.rack.find(a=>a.index===selected)??quiver.rack[0];
}
function slotOut(r){return unit(r.axis||sub(r.tail,r.tip),Y);}
function slotUp(r,d){let B=r.basis;return projected(B?.[1]||r.up||Z,d,X);}
function rotateThroughRack(r,aim,u){
 const a=mul(slotOut(r),-1);
 // The arrowhead first points OUTWARD from the hood, then down along the
 // shoulder's open side before it comes forward in front of the chest.
 const side=unit([-.89,-.27,.36]),low=unit([-.76,-.28,.586]),front=unit([.77,-.27,.58]);
 if(u<.25)return unit(vec(a,side,gate(u,0,.25)));
 if(u<.62)return unit(vec(side,low,gate(u,.25,.62)));
 if(u<.82)return unit(vec(low,front,gate(u,.62,.82)));
 return unit(vec(front,aim,gate(u,.82,1)));
}
function freeHand(E,R,suggest,oldBasis,w){
 const forward=unit(sub(R,E),oldBasis[0]),
       toward=projected(suggest,forward,oldBasis[1]),
       d=unit(vec(oldBasis[0],forward,w),forward),n=projected(vec(oldBasis[1],toward,w),d,Y);
 return atBasis(d,n,oldBasis[2]);
}
export function sampleRetrieval(rank,pose,time,baseSampler,quiverSockets){
 const base=baseSampler(rank,pose,time);
 if(!firing.has(pose))return base;
 const power=pose==='cast',m=power?RELOAD.power:RELOAD.basic,t=clamp(time,0,m.period);
 const localEnd=power?m.set:m.set+m.period;
 const transferEnd=power?m.nock:m.nock+m.period;
 const tRun=!power&&t<=m.set?t+m.period:t;
 const active=tRun>=m.after&&tRun<localEnd;
 const reachW=active?gate(tRun,m.after,m.take-.016)*(1-gate(tRun,m.lift+.022,transferEnd-.007)):0;
 const shoulderW=active?gate(tRun,m.after,m.take-.019)*(1-gate(tRun,m.lift+.034,transferEnd)):0;
 const transferU=active&&tRun>=m.lift&&tRun<transferEnd?glide(tRun,m.lift,transferEnd):0;
 const carryClear=gate(transferU,.14,.36)*(1-gate(transferU,.61,.84));
 // Scapula rises and retracts for the rear reach, then leads the hand around
 // the hood. Shoulder & torso mild-turn both recede before the bow is drawn.
 const right=base.RS;
 const RS=add(right,[-.060*shoulderW-.016*carryClear,.064*shoulderW,-.095*shoulderW+.041*carryClear]);
 const twist=base.twist-.168*reachW,lean=base.lean-.041*reachW;
 const handBase=atBasis(unit(cross(base.bow.up,base.bow.lateral)),base.bow.up,base.bow.lateral);
 const b={...base,RS,twist,lean,
   body:{...base.body,torsoYaw:twist},
   head:{...base.head,yaw:base.head.yaw-.135*reachW,roll:base.head.roll+.050*reachW}
 };
 const quiver=quiverSockets(rank,b);
 const rack=rackSlot(quiver), idx=rack.index??0;
 const axis=slotOut(rack),slotTail=rack.tail,slotTip=rack.tip;
 const expected=quiver.extractLength??rack.lift??quiver.extractionDistance??rack.extractionDistance??RELOAD.extract;
 const exit=add(slotTail,mul(axis,expected));
 const targetD=unit(sub(base.bow.shaftTip,base.bow.shaftTail),base.bow.direction),rUp=base.bow.up;
 let phase, owner,held=false,visible=false,tail,tip,arrowDirection,up,gripPos,gripWanted,retrievalW=0,fingerCurl;
 let raw=base.R,handAxis=axis,nockBlend=0;
 if(active&&tRun<m.take){
  phase='reach';owner='quiver';const u=glide(tRun,m.after,m.take),sweep=power?.10:.08;
  raw=bez(base.R,[-.566,2.108,.339], [Math.min(slotTail[0]-sweep,-.665),slotTail[1]-.018,slotTail[2]+.252],slotTail,u);
  retrievalW=u;fingerCurl=.25+.42*gate(u,.67,1);
 }else if(active&&tRun<m.lift){
  phase='extract';owner='hand';held=true;visible=true;
  const u=gate(tRun,m.take,m.lift);
  raw=vec(slotTail,exit,u);arrowDirection=mul(axis,-1);up=slotUp(rack,arrowDirection);retrievalW=1;fingerCurl=.77;
 }else if(active&&tRun<transferEnd){
  phase='transfer';owner='hand';held=true;visible=true;
  const u=glide(tRun,m.lift,transferEnd);
  // Guide outboard first and only turn across the chest from in front of
  // the mesh. This way both the hand and the long shaft skirt the hood.
  const peel=[Math.min(exit[0]-.077,-.701), exit[1]-.080,exit[2]+.282];
  const front=[-.421,Math.min(base.R[1]+.022,2.168),Math.max(.455,base.R[2]+.096)];
  raw=add(bez(exit,peel,front,base.R,u),[-.065*carryClear,-.028*carryClear,.131*carryClear]);
  arrowDirection=rotateThroughRack(rack,targetD,u);
  up=projected(vec(slotUp(rack,mul(axis,-1)),rUp,gate(u,.22,1)),arrowDirection,rUp);
  retrievalW=1-gate(u,.67,1);fingerCurl=.77-.16*gate(u,.83,1);
  nockBlend=gate(u,.67,1);
 }else if(power&&(t<m.after||t>=2.89)){
  phase='prepare';owner='quiver';fingerCurl=base.rightFingers.curl;
 }else if(active){
  phase='nock';owner='nock';visible=true;held=true;raw=base.R;arrowDirection=targetD;up=projected(rUp,arrowDirection,Z);fingerCurl=.68;retrievalW=0;nockBlend=1;
 }else if(t<m.release){
  phase='draw';owner='nock';visible=true;held=true;raw=base.R;arrowDirection=targetD;up=projected(rUp,arrowDirection,Z);
  fingerCurl=base.rightFingers.curl;nockBlend=1;
 }else{
  phase=t<m.after||power?'flight':'recover';owner='flight';
  fingerCurl=base.rightFingers.curl;
 }
 // Original draw hand solver is kept bit-for-bit once nocked. The earlier
 // over-the-shoulder path has its own outside elbow pole.
 let E=base.RE,R=base.R;
 if(active&&tRun<transferEnd){
  const u=owner==='quiver'?gate(tRun,m.after,m.take):phase==='extract'?1:1-nockBlend;
  const pole=vec(unit(sub(base.RE,base.RS),[-.88,.21,.50]),[-.50,-.45,.82],u);
  const a=bend(RS,raw,pole);E=a.E;R=a.H;
  handAxis=arrowDirection||mul(axis,-1);
 }
 if(phase==='transfer'){
  // Keep the shaft outside the forearm's backward ray while the wrist
  // pronates. This correction vanishes at fixed quiver and nock contacts.
  const back=unit(sub(E,R),Y),alignment=dot(arrowDirection,back),limit=.46;
  if(alignment>limit){
   const f=gate(transferU,.04,.16)*(1-gate(transferU,.84,.99));
   const away=projected(arrowDirection,back,projected(NEG,back,Z));
   const safe=add(mul(back,limit),mul(away,Math.sqrt(1-limit*limit)));
   arrowDirection=unit(vec(arrowDirection,safe,f));up=projected(up,arrowDirection,rUp);handAxis=arrowDirection;
  }
 }
 const handBasis=freeHand(E,R,handAxis,handBase,retrievalW);
 if(owner==='hand'){
  tail=R;tip=add(tail,mul(arrowDirection,RELOAD.shaft));gripPos=tail;gripWanted=raw;
 }else if(owner==='nock'){
  tail=base.bow.shaftTail;tip=base.bow.shaftTip;gripPos=base.R;gripWanted=raw;
 }else if(owner==='quiver'){
  tail=slotTail;tip=slotTip;arrowDirection=unit(sub(tip,tail));up=slotUp(rack,arrowDirection);gripWanted=raw;
 }else if(base.shot.released){
  tail=base.bow.shaftTail;tip=base.bow.shaftTip;arrowDirection=base.shot.direction;up=rUp;
 }
 const clipBeforeNock=(active&&tRun<transferEnd)||(power&&t<m.after);
 const takeString=clipBeforeNock&&phase==='transfer'?gate(tRun,transferEnd-.059,transferEnd):!power&&phase==='reach'?1-gate(tRun,m.after,m.after+.043):0;
 const string=vec(base.bow.brace,base.bow.nock,takeString);
 const bow=clipBeforeNock?{...base.bow,nock:string,shaftTail:string,shaftTip:add(string,mul(base.bow.direction,.99)),stringTension:takeString*base.bow.stringTension}:base.bow;
 let shot=clipBeforeNock?{...base.shot,visible:false}:base.shot;
 if(base.shot.released){const releaseSample=baseSampler(rank,pose,m.release-1e-8);shot={...shot,up:releaseSample.bow.up};}
 const omitRackIndex=owner==='quiver'?null:idx;
 const restock=!power&&phase==='reach'&&tRun<m.take-.022?{index:idx,depth:.19,progress:gate(tRun,m.after,m.take-.026)}:power&&t>=2.57&&t<2.89?{index:idx,depth:.19,progress:gate(t,2.57,2.89)}:null;
 const wrist=active&&retrievalW>0?add(add(R,mul(handBasis[0],-.080)),mul(handBasis[2],.038)):null;
 return {...b,RE:E,R,bow,shot,pull:clipBeforeNock?0:base.pull,
  rightFingers:{...base.rightFingers,curl:fingerCurl,open:active?clamp(.27-.16*retrievalW):base.rightFingers.open},
  retrieval:{active,phase,owner,visible,held,tail,tip,nock:tail,direction:arrowDirection,up,slot:idx,omitRackIndex,
    restock,drawProgress:phase==='draw'?base.pull:0,progress:tRun,handBasis,wrist,fingerCurl,shaftAxis:arrowDirection,
    shaftGrip:gripPos,reachWeight:retrievalW,gripWanted,rim:quiver.rim}
 };
}
