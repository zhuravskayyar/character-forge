/* Robin R7 | Hold the lower bow clear of lead thigh during locomotion.
 * Consumes published walk motion but changes only carrying hand and bow orientation.
 * Local +Y up, +Z travel. Arms follow the same, smooth 1.2s gait phase.
 * Not used by attacks or Powershot; no file changes to the foot-contact solver. */
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],TAU=Math.PI*2;
const len=a=>Math.hypot(...a),mul=(a,n)=>a.map(v=>v*n),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((d,v,i)=>d+v*b[i],0),clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),unit=(a,b=X)=>len(a)>1e-8?mul(a,1/len(a)):b;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const from=(p,d,k)=>add(p,mul(d,k));
function arm(base,goal,pole){
 let l=.402,r=.36,v=sub(goal,base),u=unit(v),D=clamp(len(v),Math.abs(l-r)+.003,l+r-.009);
 let b=unit(from(pole,u,-dot(u,pole)),Z),a=(l*l-r*r+D*D)/(2*D),h=Math.sqrt(Math.max(0,l*l-a*a));
 return [from(from(base,u,a),b,h),from(base,u,D)];
}
export function applyWalkCarry(q,rank,pose,t){
 if(pose!=='walk'||!q?.locomotion)return q;
 const a=TAU*q.locomotion.phase,c=Math.cos(a),s=Math.sin(a);
 const drift=q.body?.offset?.[0]??0,raise=q.breath??0;
 // Hip clearance and wrist bone remain the same through the planted stride.
 // The elbow stays flexed, and the bow travels with the *left* fist.
 const L=[.575+.58*drift+.014*s,1.431+raise+.013*s,.405+.030*c];
 const up=unit([.207+.015*s,1,-.269+.028*c],Y);
 const outward=[.88,.034+.010*c,.485+.035*s];
 const dir=unit(from(outward,up,-dot(outward,up)),X),side=unit(cross(dir,up),Z);
 const wantedWrist=from(from(from(L,dir,-.106),side,.063),up,-.012),[LE,wrist]=arm(q.LS,wantedWrist,[-.11,-.87,-.49]);
 const baseX=unit(sub(q.R,q.RE),[0,-1,0]),palm=[.95,.015,-.24],freeZ=unit(from(palm,baseX,-dot(palm,baseX)),X),freeY=unit(cross(freeZ,baseX),Z);
 const front=from(from(L,up,.05),side,.093),brace=from(front,dir,-.23),
       half=rank===3?.79:rank===2?.747:.70,upper=from(from(front,up,half),dir,-.113),lower=from(from(front,up,-half*.95),dir,-.113);
 return {...q,LE,L,walkCarry:{leadWrist:wrist,unloadedBasis:[baseX,freeY,freeZ]},
   bow:{...q.bow,grip:L,front,upper,lower,up,lateral:side,direction:dir,brace,nock:brace,shaftTail:brace,shaftTip:from(brace,dir,.99),pointOfAim:from(front,dir,3)},
   shot:{...q.shot,visible:false,direction:dir,origin:front},
   rightFingers:{...q.rightFingers,open:.65+.021*s,curl:.39-.021*s}
 };
}
