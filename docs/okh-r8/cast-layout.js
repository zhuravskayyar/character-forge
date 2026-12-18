/* Private simulation. Static stage figures are not a live game mechanic.
   One seed per preview, one exit per cycle; seeking never re-rolls. */
const points=Object.freeze([[0,0],[-1.57,.14],[1.57,.24]].map(Object.freeze));
const foes=Object.freeze([
  {x:-2.47,z:.58,look:.72},
  {x:-.86,z:1.55,look:.38},
  {x:.74,z:1.54,look:-.25},
  {x:2.44,z:.65,look:-.71},
  {x:.02,z:-1.6,look:2.9},
].map((e,id)=>Object.freeze({...e,id})));
const range=2.25;
export const density=Object.freeze(points.map(([x,z])=>foes.filter(e=>Math.hypot(e.x-x,e.z-z)<=range).length));
const rotations=256;const plans=new Map();
const fallback=0xac349b16;
function random(z) {z=(z^z>>>16)>>>0;z=Math.imul(z,0x21f0aaad);z=(z^z>>>15)>>>0;z=Math.imul(z,0x735a2d97);return ((z^z>>>15)>>>0)/4294967296;}
function compile(seed) {
 let previous=0;
 const plan=Array.from({length:rotations},(_,i)=>{
   const initial=i===0,entryIndex=previous;
   let eligible=points.map((_,j)=>j).filter(j=>j!==entryIndex && density[j]>=2);
   if(i===rotations-2)eligible=eligible.filter(j=>j!==0);
   if(i===rotations-1)eligible=[0];
   const rich=eligible.reduce((t,j)=>Math.max(t,density[j]),0);
   const weights=eligible.map(j=>1+.28*(density[j]-rich+1));
   let draw=random(seed^Math.imul(i+1,0x9e3779b9))*weights.reduce((a,b)=>a+b,0);
   for(let j=0;j<eligible.length;j++){draw-=weights[j];if(draw<=0||j===eligible.length-1){previous=eligible[j];break;}}
   return Object.freeze({portalCenters:points,entryIndex,exitIndex:previous,enemies:foes,initial});
 });
 return plan;
}
export function castLayout(cycle,seed=fallback){
 seed=Number(seed)>>>0;
 if(!plans.has(seed)){if(plans.size>=12)plans.delete(plans.keys().next().value);plans.set(seed,compile(seed));}
 const i=Number.isFinite(cycle)?Math.max(0,Math.floor(cycle))%rotations:0;
 return plans.get(seed)[i];
}
