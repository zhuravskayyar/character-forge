/* Reference study materials. The underlying cells provide the sculpt; no
   surface animation is used on the skin, textiles or ritual carving. */
const K=[-.49645,.79520,.34733], F=[.73939,.37782,-.55733], B=[.26505,.62442,-.73452];
const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),lit=(v,k)=>Math.max(0,dot(v,k));
const clamp=x=>Math.max(0,Math.min(1,x)), rgba=(a,d,rgb,g)=>a.map((x,i)=>clamp(d*x+rgb[i]*g));
const shaderV=a=>'vec3('+a.join(',')+')';
export const surfaceMaterialGLSL=`
vec3 robinSurface(vec3 A,vec3 p,vec3 n,vec3 v,float time){
 float key=max(0.,dot(n,${shaderV(K)})),fill=max(0.,dot(n,${shaderV(F)})),back=max(0.,dot(n,${shaderV(B)}));
 float rim=1.-clamp(dot(n,v),0.,1.);rim*=rim;
 if(A.r>A.g*1.29 && A.r>A.b*1.21) {
   float thread=(.46+.54*abs(n.y))*(.36+.64*key);
   return A*(.72+.54*key+.20*fill)+vec3(.034,.009,.012)*thread;
 }
 if(A.r>.48 && A.g>A.b*1.11 && A.r>A.g*1.04){
   return A*(.67+.55*key+.16*fill)+vec3(.025,.022,.017)*(key*key+.32*rim*back);
 }
 float hi=max(A.r,max(A.g,A.b));
 float skin=smoothstep(.22,.40,hi);
 float base=mix(.63,.68,skin);
 float softly=(.26+.74*skin)*(.016*key+.012*fill);
 vec3 neutral=mix(vec3(.021,.028,.041),vec3(.026,.024,.022),skin);
 return A*(base+.61*key+.20*fill+.15*rim*back)+neutral*(.20+.50*rim*back)+vec3(softly);
}`;
function smooth(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u);}
export function surfaceMaterialCpu(A,p,n,v){
 const k=lit(n,K),f=lit(n,F),b=lit(n,B),rim=(1-clamp(dot(n,v)))**2;
 if(A[0]>A[1]*1.29&&A[0]>A[2]*1.21)return rgba(A,.72+.54*k+.20*f,[.034,.009,.012],(.46+.54*Math.abs(n[1]))*(.36+.64*k));
 if(A[0]>.48&&A[1]>A[2]*1.11&&A[0]>A[1]*1.04)return rgba(A,.67+.55*k+.16*f,[.025,.022,.017],k*k+.32*rim*b);
 const s=smooth(.22,.40,Math.max(...A)),base=.63+.05*s,g=(.26+.74*s)*(.016*k+.012*f);
 return [.021,.028,.041].map((x,i)=>clamp(A[i]*(base+.61*k+.20*f+.15*rim*b)+(x+([.026,.024,.022][i]-x)*s)*(.20+.50*rim*b)+g));
}
