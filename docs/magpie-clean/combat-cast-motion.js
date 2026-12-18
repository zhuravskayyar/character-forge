// One-handed shadow-wave ritual for Soroka. Inputs to the native two-bone IK;
// feet stay planted. This exports total chest/head angles for native pose(),
// and staff orientation in world space so the wrist owns the flourish.
const L0=[-.69,.16,.28],R0=[.396,-.135,-.105],S0=[19,0,20],zero=[0,0,0];
const PREP=.92, D=3.2;
const derivatives=new WeakMap();
function slopes(keys){
 let cache=derivatives.get(keys);if(cache)return cache;
 cache=keys.map(([t,v],i)=>{
  if(i===0||i===keys.length-1)return v.map(()=>0);
  const [a,p]=keys[i-1],[b,q]=keys[i+1],h=t-a,k=b-t;
  return v.map((x,j)=>{const u=(x-p[j])/h,w=(q[j]-x)/k;
   if(u*w<=0)return 0;
   const m=2*k+h,n=k+2*h;return (m+n)/(m/u+n/w);
  });
 });
 derivatives.set(keys,cache);return cache;
}
function sample(t,keys){
 if(t<=keys[0][0])return keys[0][1].slice();
 for(let i=1;i<keys.length;i++){
  const [tb,b]=keys[i];
  if(t>tb)continue;
  const [ta,a]=keys[i-1],h=tb-ta,z=(t-ta)/h,q=z*z,w=q*z,[m,n]=[slopes(keys)[i-1],slopes(keys)[i]];
  return a.map((v,j)=>(2*w-3*q+1)*v+(w-2*q+z)*h*m[j]+(-2*w+3*q)*b[j]+(w-q)*h*n[j]);
 }
 return keys.at(-1)[1].slice();
}
const LEFT=[
 [0,L0],[.22,[-.60,.26,.26]],[.50,[-.68,.37,.11]],[.72,[-.72,.47,.12]],
 [.84,[-.74,.44,.28]],[PREP,[-.67,.43,.45]],[1.09,[-.67,.37,.43]],
 [1.32,[-.70,.30,.41]],[1.64,[-.74,.24,.31]],[2.12,[-.72,.18,.27]],
 [2.67,[-.69,.162,.26]],[D,L0]
];
const RIGHT=[
 [0,R0],[.18,[.50,-.01,-.067]],[.36,[.48,.18,.18]],[.59,[.51,.30,.275]],
 [.73,[.55,.325,.328]],[.84,[.59,.314,.392]],[PREP,[.635,.277,.448]],
 [1.06,[.675,.25,.415]],[1.29,[.59,.18,.36]],[1.58,[.49,.08,.19]],
 [1.95,[.51,-.08,.04]],[2.47,[.406,-.15,-.095]],[D,R0]
];
const CHEST=[
 [0,zero],[.25,[6,-9,3]],[.51,[-4,-13,6]],[.72,[-8,-17,7]],
 [.84,[0,-6,4]],[PREP,[10,12,-5]],[1.07,[11,13,-6]],
 [1.40,[7,6,-3]],[1.93,[1,1,1]],[2.37,[-2,-1,1]],[D,zero]
];
const HEAD=[
 [0,zero],[.24,[2,7,-4]],[.47,[6,13,-5]],[.70,[2,7,-4]],
 [.84,[-2,1,-1]],[PREP,[-10,-8,2]],[1.08,[-11,-10,3]],
 [1.45,[-8,-5,1]],[1.90,[-2,1,0]],[2.38,[1,0,-1]],[D,zero]
];
const MASS=[
 [0,zero],[.23,[.010,-.026,-.030]],[.51,[-.024,-.032,-.066]],
 [.72,[-.035,-.028,-.071]],[.84,[-.018,-.033,-.027]],
 [PREP,[.016,-.024,.071]],[1.09,[.023,-.021,.096]],
 [1.41,[.018,-.016,.063]],[1.80,[.008,-.020,.020]],
 [2.23,[0,-.013,-.009]],[D,zero]
];
const SHAFT=[
 [0,S0],[.21,[11,-4,17]],[.47,[-22,-13,33]],[.69,[-19,-10,36]],
 [.79,[3,-5,32]],[.86,[27,-3,27]],[PREP,[53,0,25]],[1.09,[56,0,26]],
 [1.38,[42,2,20]],[1.76,[23,2,19]],[2.19,[17,1,19]],[D,S0]
];
const WRIST=[
 [0,zero],[.19,[-5,0,-3]],[.55,[-14,-7,-9]],[.73,[-17,-8,-10]],
 [.84,[-14,-2,-4]],[PREP,[-9,7,9]],[1.22,[4,6,9]],[1.68,[7,0,3]],[D,zero]
];
// Rotate the elbow before the staff flick. At the end it settles back into
// the same grip; the authored shaft, right wrist and cast event are unchanged.
const FOREARM=[[0,[0]],[.68,[0]],[.75,[.28]],[.875,[1]],[1.15,[1]],[1.40,[0]],[D,[0]]];
const CUES=[
 // shadow-wave gathers in the crystal; plume reaction peaks AFTER release
 [0,[0,0,0]],[.25,[.28,0,-4]],[.57,[.82,0,-9]],[.75,[1,0,-10]],
 [.86,[.52,.23,-7]],[PREP,[0,1,0]],[1.09,[0,.82,8]],
 [1.38,[0,.38,5]],[1.72,[0,.08,-2]],[2.31,[0,0,-1]],[D,[0,0,0]]
];
export function castMotion(t,duration=D,fire=PREP){
 const td=Number.isFinite(duration)&&duration>0?duration:D;
 const hit=Math.min(td*.95,Math.max(td*.05,Number.isFinite(fire)?fire:PREP));
 const a=Math.min(td,Math.max(0,Number.isFinite(t)?t:0));
 const beat=a<hit?(a/hit)*PREP:PREP+(D-PREP)*(a-hit)/(td-hit);
 const [wind,send,tailFlick]=sample(beat,CUES),body=sample(beat,CHEST),head=sample(beat,HEAD);
 body[0]+=28;head[0]-=25;head[2]+=1.5;
 return {
  L:sample(beat,LEFT),R:sample(beat,RIGHT),root:sample(beat,MASS),
  staff:sample(beat,SHAFT),hand:sample(beat,WRIST),
  body,head,bodyOffset:[-.014,-.138-.005*wind+.005*send,-.031],
  headOffset:[0,-.042+.008*send,.080+.007*wind],
  feet:{L:[-.22,.075,.04],R:[.22,.075,.04]},
  leftTurn:sample(beat,FOREARM)[0],wind,send,tail:[43+tailFlick,-9*wind+7*send,-3*wind+5*send]
 };
}

const GUARD=1.66, BRACE=.56;
const SHIELD_WING=[
 [0,R0],[.16,[.466,-.069,-.066]],[.35,[.537,.036,.088]],
 [BRACE,[.623,.148,.223]],[.73,[.633,.155,.235]],[.94,[.57,.097,.171]],
 [1.25,[.475,-.052,.019]],[GUARD,R0]
];
const SHIELD_WRIST=[
 [0,zero],[.22,[-4,-3,-4]],[.43,[-10,-4,-1]],[BRACE,[-8,4,7]],
 [.74,[-5,5,8]],[1.15,[4,2,2]],[GUARD,zero]
];
// A shield grows from a held brace, not a time-compressed throw of the free
// wing. The left staff follows the existing ward release, feet stay planted.
export function guardMotion(t,duration=GUARD,fire=BRACE){
 const a=Math.max(0,Math.min(duration,t)),beat=a<=fire?a/fire*BRACE:BRACE+(a-fire)/(duration-fire)*(GUARD-BRACE);
 const m=castMotion(t,duration,fire);
 m.R=sample(beat,SHIELD_WING);m.hand=sample(beat,SHIELD_WRIST);
 return m;
}
