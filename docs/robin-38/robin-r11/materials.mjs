/* R11 material finish. No texture images, geometry changes or per-frame RNG.
 * The voxel chroma encodes authentic parts, then each part gets its own BRDF.
 * Grain follows the actual bow socket when the caller provides its three axes.
 * GLSL ES 1.00, no derivatives, no texture samples, no loops. */
const groups=Object.freeze({
 wood:['59372a','8c5734','b4794a','d3a366','754c34','ceb385','77502e'],
 metal:['a77c45','c19a55','f0cf80','e5b866','75887c','566c65','b3c9b0','66695a','898b74','c3baa0','ae996e','b78748','a68e58','937747','c19d5d','d7bd77'],
 skin:['e6af83','cf936d','da9d74','a46e58','7c5042','bd8663','a77861','ca936b','dca674','be845d','a97355','b27a56','c58b67','dca278','d29970','ab7358','925c48','e0ae8d','e1ac79','a87054'],
 hair:['efc663','f8d980','b98642','634226','745437','966b43','694a34','ac824f','c69b5c','48392f','78443a'],
 hide:['342b26','4c3b2d','694e39','866649','9f845e','543b33','744d35','623f2f','3a2e2a','332c2c','48362d','aa7650','62432f','785137','54382e','9d734d','534236','694d35','9a734a','cf9e5e','392b25'],
 coat:['1d3028','2a4134','395640','506d4c','799065','596e50','304d3b','415c43','63805b','48634a'],
});
export const robinSurfacePalettes=groups;
const triples=Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,a.map(v=>[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)))]));
// One balanced palette classifier: choose by the stored red value, then
// exact RGB within that small family. This avoids half a dozen long OR scans
// over every pixel, including common dark green wool and leather.
const matCodes={wood:1,metal:2,skin:3,hair:4,hide:5,coat:6};
const sortedSwatches=new Map;
for(const [k,list] of Object.entries(triples))for(const c of list){
 const r=c[0];if(!sortedSwatches.has(r))sortedSwatches.set(r,[]);
 const a=sortedSwatches.get(r);if(!a.some(v=>v[0].every((x,i)=>x===c[i])))a.push([c,matCodes[k]]);
}
const branch=(keys)=>{
 if(keys.length<=4){return keys.flatMap(k=>sortedSwatches.get(k).map(([v,i])=>'if(rmMatch(q,vec3('+v.map(n=>n+'.0').join(',')+')))return '+i+'.0;')).join('')+'return 0.;';}
 let at=keys.length>>1;let lo=keys.slice(0,at),hi=keys.slice(at),mid=(lo.at(-1)+hi[0])*.5;
 return 'if(q.r<'+mid.toFixed(2)+'){'+branch(lo)+'}else{'+branch(hi)+'}';
};
const classifier='float rmMat(vec3 q){'+branch([...sortedSwatches.keys()].sort((a,b)=>a-b))+'}'+String.fromCharCode(10);
export const surfaceMaterialGLSL=String.raw`
uniform vec3 robinBowOrigin;
uniform vec3 robinBowUp;
uniform vec3 robinBowAcross;
uniform float robinBowFrame;
uniform float robinSurfaceQuality; // 0=full, negative = softer grain on low-density screens
bool rmMatch(vec3 a,vec3 b){return all(lessThan(abs(a-b),vec3(.62)));}
`+classifier+String.raw`
float rmSat(float x){return clamp(x,0.,1.);}
float rmP2(float x){return x*x;}
float rmP4(float x){x*=x;return x*x;}
float rmP8(float x){x=rmP4(x);return x*x;}
float rmP16(float x){x=rmP8(x);return x*x;}
float rmP32(float x){x=rmP16(x);return x*x;}
vec3 rmSafe(vec3 a,vec3 f){float d=dot(a,a);return d>.0001?a*inversesqrt(d):f;}
vec2 rmTangent(vec3 p,vec3 n) {
  vec3 a=abs(n);
  if(a.y>a.x&&a.y>a.z) return p.xz;
  return a.z>.58?p.xy:vec2(p.z,p.y);
}
vec3 robinSurface(vec3 albedo,vec3 worldPos,vec3 n,vec3 viewDir,float time){
 const vec3 key=vec3(-.486,.721,.504),key2=vec3(-.257,.589,.766),fill=vec3(.827,.371,-.423);
 vec3 v=rmSafe(viewDir,vec3(0.,0.,1.));
 float ndv=rmSat(dot(n,v)),sun=rmSat(dot(n,key)),bounce=rmSat(dot(n,fill)),sky=rmSat(n.y*.58+.43);
 // Well defined dark-side values; the portrait cannot crush into the hood.
 vec3 base=albedo*(.51+.65*sun+.21*bounce+.076*sky)
          +vec3(.021,.033,.036)*(.51+.49*bounce);
 if(worldPos.y<.03||abs(worldPos.x)>1.65)return base;
 vec3 q=albedo*255.;float kind=rmMat(q);
 vec3 hv=rmSafe(key2+v,key2);
 float ndh=rmSat(dot(n,hv)),f=rmP4(1.-ndv);
 float fine=1.-.56*rmSat(-robinSurfaceQuality);
 vec3 p=worldPos;vec2 u=rmTangent(p,n);
 if(kind==1.){
   vec3 up=vec3(.16,.979,-.127),side=vec3(.97,-.12,.15);
   if(robinBowFrame>.5){
     up=rmSafe(robinBowUp,up);side=rmSafe(robinBowAcross,side);p-=robinBowOrigin;
   }
   vec3 across=rmSafe(cross(up,side),vec3(0.,0.,1.));
   float lengthY=dot(p,up),grainX=dot(p,side)+.61*dot(p,across);
   // Winding growth bands are coarse lengthwise and tight across the grain.
   float drift=.35*sin(7.5*lengthY+3.*grainX)+.20*sin(14.*lengthY-10.*grainX);
   float heart=sin(grainX*31.+drift)+.39*sin(grainX*73.-.7*drift+.4);
   float grain=robinSurfaceQuality<-.44?0.:.53+.47*sin(grainX*116.+1.9*drift);
   float lam=(.074*heart+.027*grain)*fine;
   float anis=1.-.75*rmSat(abs(dot(hv,up)));
   float oil=rmP8(ndh)*(.024+.060*rmP4(anis))*(.49+.51*sun);
   float steep=rmP4(1.-abs(n.y))*.019;
   return base*(1.+lam)+vec3(1.,.75,.48)*(oil+steep*f);
 }
 if(kind==2.){
   float spin=.85+.15*sin(u.x*17.+u.y*11.);
   float head=rmP32(ndh)*.25+rmP8(ndh)*.059;
   float rim=f*rmSat(.29+.27*sun+ .22*bounce)*.065;
   // Non-metal graduations stay matte; dull alloy caps the tiny bright edge.
   vec3 tint=q.b<q.g*.84?vec3(1.,.831,.559):vec3(.817,.867,.864);
   return base*mix(.92,1.02,spin)+tint*(head+rim)*(.42+.58*sun);
 }
 if(kind==3.){
   // Spatially coherent warm bounce; never paint speckles or brighten eyes.
   float broad=rmP4(ndh)*.024,shade=rmSat(1.-3.3*abs(n.y+.21));
   return base*vec3(1.047,.995,.979)+vec3(.031,.009,.006)*shade*(.46+.54*sun)
       +vec3(.94,.735,.604)*broad;
 }
 if(worldPos.y>2.14&&kind==4.){
   // Sweep runs toward the curled tips of the moustache. Low, dry sheen
   // separates golden hair from nearby yellow hardware without recoloring it.
   float tuft=sin(43.*u.x+15.*u.y+1.1*sin(6.5*u.y));
   float sweep=rmP8(ndh)*.027*(.56+.44*rmSat(abs(n.z)));
   return base*(1.+.037*tuft*fine)+vec3(1.,.817,.462)*sweep;
 }
 bool wax=kind==5.;
 if(!wax&&worldPos.y>.99&&worldPos.y<2.17&&worldPos.z>-.24&&abs(worldPos.x)<.50)wax=kind==6.;
 if(wax){
   // Directional wrinkling and two coherent scales of pressure grain.
   // Their normal perturbation is light-only, leaving all voxel planes intact.
   float crease=sin(u.y*31.+u.x*14.+.75*sin(u.x*19.-u.y*8.));
   float nap=robinSurfaceQuality<-.44?0.:sin(u.x*72.+.48*sin(u.y*30.))*sin(.74+u.y*48.-u.x*16.);
   float finish=rmP8(ndh)*(.037+.024*rmP2(.5+.5*crease))*fine;
   float abrasion=.017*nap+.041*crease;
   float edge=f*.025*(.27+.73*sun);
   return base*(1.+fine*abrasion)+vec3(.83,.901,.686)*(finish+edge);
 }
 // Lock the bookend perspective to broad fabric lapping, not screen shimmer.
 // Warm canvas and deep green wool share a grazing diffuse finish instead of oil.
 float fl=sin(54.*u.y+1.45*sin(18.*u.x-u.y*5.));
 float warp=robinSurfaceQuality<-.44?sin(u.x*25.+u.y*6.)*.35:sin(u.x*68.+sin(u.y*18.))*.65+sin(u.x*25.+u.y*6.)*.35;
 float broad=sin(u.x*21.-u.y*11.+.6*sin(u.y*13.));
 float grain=(.032*fl+.025*warp+.040*broad)*fine;
 float fuzz=f*.023*(.28+ .72*bounce);
 return base*(1.+grain)+vec3(.692,.744,.663)*fuzz;
}
`;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=x=>Math.max(0,Math.min(1,x)),pow=(x,n)=>x**n,unit=a=>{let l=Math.hypot(...a);return l>.01?mul(a,1/l):[0,0,1]};
const keys=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,new Set(v.map(c=>parseInt(c,16)))]));
export function robinSurfaceClass(albedo,p){
 const q=albedo.slice(0,3).map(n=>Math.round(n*255)),id=q[0]*65536+q[1]*256+q[2];
 if(p[1]<.03||Math.abs(p[0])>1.65)return 'stage';
 for(let k of ['wood','metal','skin'])if(keys[k].has(id))return k;
 if(p[1]>2.14&&keys.hair.has(id))return 'hair';
 if(keys.hide.has(id)||p[1]>.99&&p[1]<2.17&&p[2]>-.24&&Math.abs(p[0])<.50&&keys.coat.has(id))return 'leather';
 return 'wool';
}
export function robinSurfaceSoftware(albedo,p,n,view,config={}){
 const key=[-.486,.721,.504],key2=[-.257,.589,.766],fill=[.827,.371,-.423],sun=clamp(dot(n,key)),bounce=clamp(dot(n,fill)),sky=clamp(n[1]*.58+.43),u=unit(view),f=pow(1-clamp(dot(n,u)),4);
 const base=add(mul(albedo,.51+.65*sun+.21*bounce+.076*sky),mul([.021,.033,.036],.51+.49*bounce));
 const k=robinSurfaceClass(albedo,p);if(k==='stage')return base;
 const hv=unit(add(key2,u)),h=clamp(dot(n,hv)),[x,y]=Math.abs(n[1])>Math.max(Math.abs(n[0]),Math.abs(n[2]))?[p[0],p[2]]:[Math.abs(n[2])>.58?p[0]:p[2],p[1]];
 let scale=1,shine=0,tint=[.83,.90,.69];const q=Math.max(0,Math.min(1,config.detail??.55));
 if(k==='wood'){
    const bow=config.bow, up=unit(bow?.up??[.16,.979,-.127]),sx=unit(bow?.direction??[.97,-.12,.15]),cx=unit(cross(up,sx)),P=bow?sub(p,bow.grip):p,yp=dot(P,up),xp=dot(P,sx)+.61*dot(P,cx);
    const drift=.35*Math.sin(7.5*yp+3*xp)+.20*Math.sin(14*yp-10*xp),heart=Math.sin(xp*31+drift)+.39*Math.sin(xp*73-.7*drift+.4);
    scale+=q*.081*heart;shine=pow(h,8)*(.024+.060*pow(1-.75*clamp(Math.abs(dot(hv,up))),4))*(.49+.51*sun)+.019*pow(1-Math.abs(n[1]),4)*f;tint=[1,.75,.48];
 }else if(k==='metal'){
    scale=.98;shine=(pow(h,32)*.25+pow(h,8)*.059+f*clamp(.29+.27*sun+.22*bounce)*.065)*(.42+.58*sun);
    tint=albedo[2]<albedo[1]*.84?[1,.831,.559]:[.817,.867,.864];
 }else if(k==='skin'){
    let shade=clamp(1-3.3*Math.abs(n[1]+.21));return add(add(base.map((v,i)=>v*[1.047,.995,.979][i]),mul([.031,.009,.006],shade*(.46+.54*sun))),mul([.94,.735,.604],pow(h,4)*.024));
 }else if(k==='hair'){
    scale+=.037*q*Math.sin(43*x+15*y+1.1*Math.sin(6.5*y));shine=pow(h,8)*.027*(.56+.44*clamp(Math.abs(n[2])));tint=[1,.817,.462];
 }else if(k==='leather'){
    let z=Math.sin(y*31+x*14+.75*Math.sin(x*19-y*8));scale+=.041*q*z;
    shine=pow(h,8)*(.037+.024*pow(.5+.5*z,2))*q+f*.025*(.27+.73*sun);
 }else {
    scale+=q*(.027*Math.sin(54*y+1.45*Math.sin(18*x-y*5))+.034*Math.sin(21*x-11*y));
    shine=f*.023*(.28+.72*bounce);tint=[.692,.744,.663];
 }
 return add(mul(base,scale),mul(tint,shine));
}