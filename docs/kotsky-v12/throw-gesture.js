/* One ordinary soul shot, with three restrained palm gestures. Not a new skill.
   Projection starts from the actual paw on the unchanged 0.47 s release. */
export const THROW_INTERVAL=1.10,THROW_RELEASE=.47;
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(a,b,t){const x=clamp((t-a)/(b-a));return x*x*x*(10+x*(6*x-15));}
const wave=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const styles=[
 {draw:.68,lateral:.170,lift:.88,roll:.044,coil:.048}, // low right-palm conjure
 {draw:.74,lateral:.228,lift:.84,roll:.052,coil:.031}, // left palm from inside the shoulder
 {draw:.81,lateral:.123,lift:.91,roll:.039,coil:.020}, // higher right-palm flick
];
export function throwGesture(variant,local){
 const i=((Number(variant)|0)%3+3)%3,k=styles[i],s=i===1?-1:1,far=-s,p=Math.min(THROW_INTERVAL,Math.max(0,Number(local)||0));
 // The paw comes forward and folds around the conjured knot. It never winds
 // behind the cat's head; release is a short pulse from shoulder and wrist.
 const gather=wave(p,.018,.222,.353,.437),check=wave(p,.182,.310,.379,.485);
 const send=wave(p,.356,.470,.491,.674),soft=wave(p,.439,.548,.635,.900);
 const eye=wave(p,.023,.174,.480,.771);
 const body=[s*(.014*gather-.021*send-.009*soft),-k.coil*gather-.016*check+.011*send-.012*soft,
  -.015*gather+.055*send+.018*soft,.040*gather+.075*send-.020*soft,
  s*(.084*gather-.076*send-.023*soft),s*(-.033*gather+k.roll*send+.016*soft)];
 const head=[-.082-.045*gather+.016*send-.022*soft,s*(-.060*eye+.057*send),.015+s*(.020*gather-.029*soft)];
 const cast=[.052-k.draw*gather-k.lift*send-.148*soft,s*(-.075+k.lateral*gather-.087*send+.036*soft),
  s*(.25-.103*gather+.067*send-.033*soft),-.28-.565*gather-.10*check-.028*send-.102*soft,
  .20+.435*gather-.475*send-.115*soft,.027-.066*gather+.126*send+.054*soft,.09+.48*gather-.258*send-.100*soft];
 const brace=[.052-.105*gather+.095*send+.034*soft,far*(-.075+.031*gather-.059*send),
  far*(.25+.039*gather+.041*send-.026*soft),-.28-.174*gather-.061*send+.016*soft,
  .20+.051*gather-.016*send,.027+.021*gather+.019*send,.09+.079*gather-.010*send];
 return {wind:clamp(.77*gather+.19*check),throwing:clamp(send+.16*soft),side:s,body,head,arms:{[s]:cast,[far]:brace}};
}
