/* Vovkulaka R9 digital grasp and staged forearm pronation. Anatomical idea:
 * proximal/middle/distal flex together toward the palmar side (functional
 * grasp experiment, PMC3879019); the distal ivory hook remains on the digit,
 * no felid hyper-retraction (Bryant et al. PMID 8765808). Values are authored
 * for this voxel character and are not borrowed mocap. */
const B=Object.freeze({curl:.21,spread:.49,palm:0,phase:'ready',cut:0});
// Hand, timestamp, gather time, degree of gather, contact curl, contact spread,
// forearm roll (attached to the humeral turn, NOT a wrist joint or mesh spin).
const tracks={
 a0:[['R',.405,.189,.71,.30,.40,-27]],
 a1:[['L',.435,.193,.76,.34,.39,10]],
 a2:[['R',.35,.168,.69,.32,.40,-23],['L',.605,.146,.72,.34,.41,5]],
 q0:[['R',.97,.214,.79,.34,.38,-33],['L',1.28,.177,.79,.35,.37,4]]
};
const sat=x=>Math.max(0,Math.min(1,x));
function ease(t,a,b){const u=sat((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u));}
function keyed(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);if(t>=keys.at(-1)[0])return keys.at(-1).slice(1);
 let i=1;while(t>keys[i][0])i++;
 const A=keys[i-1],O=keys[i-2],Z=keys[i],B=keys[i+1],d=Z[0]-A[0],x=(t-A[0])/d,x2=x*x,x3=x2*x;
 const hm=(a,b)=>a*b<=0?0:2*a*b/(a+b);
 return A.slice(1).map((a,j)=>{
  const i=j+1,z=Z[i],r=(z-a)/d,m0=O?hm(r,(a-O[i])/(A[0]-O[0])):0,m1=B?hm(r,(B[i]-z)/(B[0]-Z[0])):0;
  return (2*x3-3*x2+1)*a+(x3-2*x2+x)*d*m0+(-2*x3+3*x2)*z+(x3-x2)*d*m1;
 });
}
export function handState(action,t,variant=0,hand='R'){
 if(action!=='attack'&&action!=='cast')return B;
 const spec=tracks[action==='cast'?'q0':`a${(variant%3+3)%3}`],mine=spec.find(s=>s[0]===hand);
 if(!mine){
  const op=spec[0][1],brace=ease(t,op-.142,op-.034)*(1-ease(t,op+.059,op+.178));
  return {...B,curl:B.curl+.10*brace,spread:B.spread-.065*brace,phase:brace>.001?'brace':'ready'};
 }
 const [,peak,gather,fold,contact,spread,turn]=mine,dt=t-peak,cast=action==='cast',begin=-gather-.076,
  nearHold=cast?.022:.020,close=cast?.238:.221;
 if(dt<=begin||dt>=close)return B;
 const [c,s]=keyed([
  [begin,B.curl,B.spread],[-gather,fold,.34],[-.103,fold-.018,.32],[-.049,contact+.084,spread-.012],
  [-.019,contact,spread],[nearHold,contact+.010,spread],[.079,Math.min(.76,fold-.072),.30],
  [.137,.48,.37],[close,B.curl,B.spread]
 ],dt);
 // The forearm turns before the cut and follows steadily through it. Holding
 // a broad turn envelope avoids arm trickery in a single transition frame.
 const roll=ease(dt,-.161,-.038)*(1-ease(dt,.097,close));
 return {curl:c,spread:s,palm:turn*roll,phase:dt<-.071?'gather':dt<-.025?'protract':dt<=.029?'cut':dt<=.111?'hook':'uncoil',cut:ease(dt,-.091,-.029)*(1-ease(dt,.050,.124))};
}
export const READY_HAND=B;
