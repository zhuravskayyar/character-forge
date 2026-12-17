/* Additive, deterministic feline spine + scapula offsets.
   No action timing, root/paw plants, damage, or regeneration in this module.
   Axes: +Z to target; all rotations radians. Coordinates are pelvis/torso local.
   Return body is complete keyframe; collar/head/shoulders/paws/elbows are offsets. */
const zero6=()=>[0,0,0,0,0,0],zero3=()=>[0,0,0];
const safe=(v,f=0)=>Number.isFinite(v)?v:f;
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
function smooth(a,b,t){const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u));}
const arc=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const add=(a,b)=>a.map((v,i)=>v+(b[i]??0));
const settings=[
 // Low scoop: sternum follows behind the cauldron-shaped paw, then long neck.
 {coil:.086,reach:.158,lift:.019,drop:.059,twist:.091,flap:.13,wrist:.17},
 // Left sling: wider advance around rib cage, strongest scapular yaw.
 {coil:.063,reach:.151,lift:.046,drop:.029,twist:.128,flap:.15,wrist:.20},
 // High flick: shorten and elevate before releasing, tuck chin while club passes.
 {coil:.073,reach:.127,lift:.083,drop:.036,twist:.074,flap:.11,wrist:.18}
];
export function felineTorso({mode,variant=0,p=0,t=0,side=1,baseBody}={}){
 const b=baseBody?.length===6?baseBody.slice():zero6();
 const out={body:b,collar:zero6(),head:zero6(),shoulders:{[-1]:zero6(),[1]:zero6()},paws:{[-1]:zero3(),[1]:zero3()},elbows:{[-1]:0,[1]:0}};
 if(mode==='attack'){
  const i=((Math.trunc(safe(variant))%3)+3)%3,k=settings[i],s=side<0?-1:1,far=-s,p0=clamp(safe(p),0,1.10);
  // Overlaps: sternum starts lower, scapula advances BEFORE wrist, paw opens on
  // exchange, shoulder yields AFTER contact, chin stays on the same target.
  const listen=arc(p0,.020,.116,.232,.419);
  const coil=arc(p0,.061,.233,.317,.435);
  const lead=arc(p0,.253,.401,.498,.690);
  const send=arc(p0,.373,.470,.537,.735);
  const bend=arc(p0,.315,.442,.505,.681);
  const check=arc(p0,.473,.571,.665,.919);
  const settle=arc(p0,.641,.775,.815,1.058);
  const carry=arc(p0,.480,.626,.682,.945);
  // Hips/low ribcage turn less as a block; motion goes up into the shoulder.
  b[0]+=s*(-.013*coil+.018*lead-.017*check);
  b[1]+=-.015*coil-.012*bend+.016*carry;
  b[2]+=-.017*coil+.030*lead-.020*check;
  b[3]*=1-.29*bend-.14*coil;
  b[4]*=1-.46*lead-.20*coil;
  b[5]*=1-.27*lead;
  out.collar=[s*(-.025*coil+.045*lead),-.032*coil+k.lift*lead-.022*check,-.059*coil+.089*lead-.026*check,
   .054*coil-.049*lead+.033*carry,s*(.092*coil-k.twist*lead+.023*check),s*(-.041*coil+.052*lead-.013*settle)];
  // Translation counters collar swing; flexion is a soft S-shape, not a head bob.
  // Existing focus still aims the eyes; these are small local, late offsets.
  out.head=[s*(.011*coil-.032*lead+.016*check),-.025*listen+.024*lead-.019*check,
   .026*listen+.035*lead-.012*carry,-.043*listen+.048*bend-.038*check,
   s*(-.041*coil+.046*lead-.021*check),s*(.034*coil-.047*lead+.020*check)];
  out.shoulders[s]=[
   s*(.034*coil+.036*lead-.022*check),
   (i===0?.066:-k.drop)*coil+k.lift*lead-.035*check, // the low sweep floats just over the tile
   -k.coil*coil+k.reach*lead-.041*check,
   .089*coil-k.flap*lead+.079*check,s*(-.064*coil+.100*lead-.032*check),s*(.068*coil-.085*lead+.022*check)
  ];
  out.shoulders[far]=[
   far*(.020*coil+.035*lead-.016*settle),.029*coil-.030*send+.011*check,
   .039*coil-.075*lead+.022*check,
   -.056*coil+.207*lead-.058*check,far*(.034*coil-.063*lead),far*(.017*coil+.055*lead-.015*settle)
  ];
  // Forepaw flexes through, then returns after proximal joints settle. Turn
  // its four digits away from a face-on mechanical puck at peak reach.
  out.paws[s]=[
   .081*coil-k.wrist*send+.105*carry,
   s*(.040*coil+.104*lead-.099*check),
   s*(.052*coil-.179*send+.086*carry)
  ];
  out.paws[far]=[-.041*coil+.111*send-.031*check,-far*.059*lead,far*.068*lead];
  out.elbows[s]=-.067*coil+.057*lead-.086*check;
  out.elbows[far]=.041*coil-.088*lead+.026*carry;
 }else if(mode==='cast'){
  const q=clamp(safe(t),0,3.18);
  const lower=arc(q,.09,.86,1.246,1.397),breathe=arc(q,.38,1.06,1.244,1.415);
  const punch=arc(q,1.287,1.397,1.500,1.735),off=arc(q,1.436,1.602,1.734,2.088);
  const lag=arc(q,1.470,1.682,1.795,2.331);
  b[1]+=.019*lower-.009*punch+.012*off; // do not push the already low belly toward floor
  b[2]+=-.020*lower+.028*punch-.032*off;
  b[3]*=1-.28*breathe-.17*punch;
  out.collar=[.014*breathe-.010*off,-.055*lower+.059*punch-.036*off,-.062*breathe+.112*punch-.054*off,
   .088*lower-.113*punch+.063*off,-.036*breathe+.022*punch,-.033*breathe+.022*off];
  out.head=[-.017*breathe+.008*punch,-.027*lower+.008*punch-.021*lag,.037*breathe+.064*punch-.030*off,
   -.058*lower+.034*punch-.055*lag,.020*breathe-.023*punch,.017*breathe-.011*off];
  for(const s of [-1,1]){
   const asym=s<0?.91:1.04;
   out.shoulders[s]=[s*(-.032*lower+.055*punch-.022*lag),-.050*lower+.045*punch-.027*off,
    -.068*breathe+.143*punch*asym-.070*off,.067*lower-.076*punch+.047*lag,
    s*(.045*breathe-.075*punch+.052*off),s*(-.034*lower+.053*punch-.022*off)];
   out.paws[s]=[.081*lower-.120*punch+.098*lag,s*(.031*lower+.097*punch-.055*off),
    s*(.034*lower-.136*punch+.073*lag)];
   out.elbows[s]=-.054*lower+.039*punch-.069*lag;
  }
 }
 return out;
}
