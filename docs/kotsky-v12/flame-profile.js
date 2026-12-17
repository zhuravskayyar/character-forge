/*
 * Fixed-root, advected soot flame. v climbs the tongue (0 at tile, 1 at tip).
 * age is its own normalized lifetime; seed offsets phase and static curl.
 * [wind,curl,halfWidth,opacity] are normalized in tongue-width units:
 *   wind      - outward lean, zero at tile, within 0..1
 *   curl      - signed lateral centerline offset
 *   halfWidth - half-width of the main tongue, zero at the end
 *   opacity   - height-dependent local edge fade; independent of actor glow
 * Upper silhouettes split while the base stays planted. Samples are pure, and
 * the phase multiples are integers so age 0 and 1 are identical.
 */
const TAU=Math.PI*2;
const clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const wrap=x=>x-Math.floor(x);
const herm=(a,b,x)=>{const u=clip((x-a)/(b-a));return u*u*u*(10+u*(-15+6*u));};
const env=(a,b,c,d,x)=>herm(a,b,x)*(1-herm(c,d,x));
const rnd=x=>wrap(Math.sin(x*97.317+41.749)*9421.281);
const wave=(a)=>Math.sin(TAU*a);
export function flameProfile(height,age,seed=0,out=[0,0,0,0]){
 const v=clip(height),t=wrap(age),r=rnd(seed),side=r<.5?-1:1;
 // Low convex shoulders then a taper. Two transport terms lift individual
 // pinches up the flame instead of breathing the whole mesh at one frequency.
 const shoulder=env(0,.17,.30,.75,v),mid=env(.13,.33,.51,.86,v),tip=herm(.48,.97,v);
 const advectA=wave(2*t-.81*v+r);
 const advectB=wave(3*t-1.42*v+.67*r+.18*advectA);
 const advectC=wave(4*t-2.36*v+.63*r);
 const taper=Math.pow(1-v,.92);
 const flare=.62+.77*shoulder+.18*mid*advectA+.185*mid*advectB-.11*tip*advectC;
 // A vortex grows from the shoulder; a sharper upper curl can bend back as
 // the broad body continues forwards. Ground position never follows either.
 const bias=(.07+.15*r)*side;
 const lean=Math.pow(v,1.31)*(bias+.21*advectA+.13*advectB);
 const curl=tip*(.08*advectC-.10*advectA);
 // The outward lean is independently angled and never slides the planted base.
 out[0]=clip(Math.pow(v,1.39)*(.41+.16*r+.17*advectA+.10*tip*advectC));
 out[1]=lean+curl;
 out[2]=Math.max(0,taper*flare);
 out[3]=(.76+.24*mid*advectB)*(1-.70*herm(.80,1,v));
 return out;
}
/** Optional upper branch. This displacement is zero below v=.54. */
export function flameFork(height,age,seed=0){
 const v=clip(height),t=wrap(age),r=rnd(seed),side=r<.5?-1:1;
 const fork=herm(.54,.77,v)*(1-.18*herm(.85,1,v));
 const tear=herm(-.38,.73,wave(t+.28*r-.48*v)+.28*wave(3*t-1.42*v+.67*r));
 return side*(.21+.53*tear)*fork;
}
