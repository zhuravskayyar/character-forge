/* R12 · reflected air on the existing charged arrow and bowstring only.
 * Coordinates are the actual occupied model sockets, never a texture plate,
 * billboard, screen-space glow, mesh edit, or independently timed effect.
 * The caller hands in Q gain; a hard early return is bit-exact for idle/AA.
 */
export const arrowChargeGLSL=String.raw`
float r12WC(float x){return clamp(x,0.,1.);}
float r12W2(float x){return x*x;}
float r12W4(float x){x*=x;return x*x;}
float r12W8(float x){x=r12W4(x);return x*x;}
bool r12Paint(vec3 a,vec3 b){return all(lessThan(abs(a-b),vec3(.62)));}
vec3 r12Safe(vec3 a,vec3 b){return dot(a,a)>.00001?a*inversesqrt(dot(a,a)):b;}
vec2 r12Along(vec3 p,vec3 a,vec3 b){
 vec3 v=b-a;float t=dot(p-a,v)/max(dot(v,v),.000001),tc=r12WC(t);
 vec3 d=p-a-v*tc;return vec2(t,dot(d,d));
}
vec3 robinDrawReflect(vec3 lit,vec3 albedo,vec3 p,vec3 n,vec3 v,float e,
                      vec3 tail,vec3 tip,vec3 bowUpper,vec3 bowLower,float gain){
 if(gain<=0.||e>1.||e<-.001)return lit;
 vec3 q=albedo*255.;
 float g=r12WC(gain),strength=g*(.40+.60*g);
 // Pale waxed linen thread (the exact approved R10 material code). Distance
 // to either string segment prevents coating the bow stave, fingers or cape.
 if(e>.232&&e<.305&&all(lessThan(abs(albedo-vec3(.92,.83,.62)),vec3(.009)))){
   vec2 top=r12Along(p,tail,bowUpper),btm=r12Along(p,tail,bowLower);
   vec2 near=top.y<btm.y?top:btm;
   if(near.y>.00019||near.x<-.012||near.x>.78)return lit;
   float t=r12WC(near.x),win=1.-smoothstep(.21,.76,t);
   // Strongest on threads close to the pinch, with a coherent catch crawling
   // along taut yarn as energy gathers. Less diffuse than the brush around it.
   float pulse=1.-r12W2(r12WC(abs(t-(.065+.40*g))*4.1));
   float roll=.58+.42*r12W4(1.-r12WC(abs(dot(n,v))));
   return lit+vec3(1.,.817,.510)*strength*win*(.028+.086*pulse*roll);
 }
 if(e>.075)return lit;
 vec3 at=tip-tail;float l2=dot(at,at);
 if(l2<.40||l2>1.65)return lit;
 vec2 ar=r12Along(p,tail,tip);
 float t=ar.x;
 if(t<-.021||t>1.020||ar.y>.0042)return lit;
 // Exact original alloy / waxed yew shaft / red feathers. Socket-gated to
 // keep other objects with matching swatches entirely unaffected.
 bool alloy=t>.855&&(r12Paint(q,vec3(179.,201.,176.))||r12Paint(q,vec3(117.,136.,124.))||r12Paint(q,vec3(86.,108.,101.)));
 bool vanes=t<.244&&(r12Paint(q,vec3(243.,221.,174.))||r12Paint(q,vec3(179.,80.,64.))||r12Paint(q,vec3(207.,105.,79.)));
 bool reed=ar.y<.00034&&(r12Paint(q,vec3(234.,211.,154.))||r12Paint(q,vec3(167.,124.,69.)));
 if(!alloy&&!vanes&&!reed)return lit;
 vec3 d=at*inversesqrt(l2),source=r12Safe(vec3(-.052,.782,.57)-d*.26,vec3(0.,1.,0.));
 float face=r12WC(dot(n,source)),rim=r12W4(1.-r12WC(abs(dot(n,v))));
 float spec=r12W8(r12WC(dot(n,r12Safe(source+v,source))));
 float travel=1.-r12W2(r12WC(abs(t-(.15+.77*g))*3.25));
 if(alloy){
   // Reflection is concentrated on a beveled metal face, with a fine green
   // grazing edge. It never replaces the cool steel base of the point.
   float edge=strength*(.036+.127*(.53*face+.47*rim)+.13*spec)*(.57+.43*travel);
   return lit+vec3(.511,1.,.727)*edge;
 }
 if(vanes){
   float dense=r12WC(1.-ar.y*270.), nap=.34+.66*face;
   float wrap=strength*(.026+.074*nap)*(.51+.49*dense);
   // Preserve the feathers' reds and ivory. Shadowed folds receive only ambient bounce.
   return lit+vec3(.515,.909,.640)*wrap*vec3(1.,q.r>240.?1.:.77,.91);
 }
 float line=strength*(.017+.044*travel+.017*spec)*(1.-.33*rim);
 return lit+vec3(.563,.940,.658)*line;
}
`;
const sat=x=>Math.max(0,Math.min(1,x)),pow=(x,n)=>x**n,
 sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n),
 dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),safe=(a,b)=>dot(a,a)>.00001?mul(a,1/Math.sqrt(dot(a,a))):b;
const RGB=(a,b)=>a.every((x,i)=>Math.abs(x*255-b[i])<.62);
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
const along=(p,a,b)=>{const v=sub(b,a),d=sub(p,a),t=dot(d,v)/Math.max(dot(v,v),.000001),u=sub(d,mul(v,sat(t)));return [t,dot(u,u)]};
export function arrowChargeCpu(lit,albedo,p,n,v,e,weapon){
 const {tail,tip,bowUpper,bowLower,gain=0}=weapon??{};
 if(gain<=0||e>1||e<-.001||!tail||!tip||!bowUpper||!bowLower)return lit;
 const g=sat(gain),strength=g*(.40+.60*g),whiteThread=[.92,.83,.62];
 if(e>.232&&e<.305&&albedo.every((x,i)=>Math.abs(x-whiteThread[i])<.009)){
   const top=along(p,tail,bowUpper),bot=along(p,tail,bowLower),near=top[1]<bot[1]?top:bot;
   if(near[1]>.00019||near[0]<-.012||near[0]>.78)return lit;
   const t=sat(near[0]),win=1-smooth(.21,.76,t),pulse=1-pow(sat(Math.abs(t-(.065+.40*g))*4.1),2);
   const roll=.58+.42*pow(1-sat(Math.abs(dot(n,v))),4);
   return add(lit,mul([1,.817,.510],strength*win*(.028+.086*pulse*roll)));
 }
 if(e>.075)return lit;
 const a=sub(tip,tail),l2=dot(a,a);if(l2<.4||l2>1.65)return lit;
 const [t,r2]=along(p,tail,tip);if(t<-.021||t>1.02||r2>.0042)return lit;
 const alloy=t>.855&&(RGB(albedo,[179,201,176])||RGB(albedo,[117,136,124])||RGB(albedo,[86,108,101]));
 const vanes=t<.244&&(RGB(albedo,[243,221,174])||RGB(albedo,[179,80,64])||RGB(albedo,[207,105,79]));
 const reed=r2<.00034&&(RGB(albedo,[234,211,154])||RGB(albedo,[167,124,69]));
 if(!alloy&&!vanes&&!reed)return lit;
 const source=safe(sub([-.052,.782,.57],mul(a,.26/Math.sqrt(l2))),[0,1,0]);
 const face=sat(dot(n,source)),rim=pow(1-sat(Math.abs(dot(n,v))),4),spec=pow(sat(dot(n,safe(add(source,v),source))),8);
 const travel=1-pow(sat(Math.abs(t-(.15+.77*g))*3.25),2);
 if(alloy)return add(lit,mul([.511,1,.727],strength*(.036+.127*(.53*face+.47*rim)+.13*spec)*(.57+.43*travel)));
 if(vanes)return add(lit,mul([.515,.909*(albedo[0]>240/255?1:.77),.640*.91],strength*(.026+.074*(.34+.66*face))*(.51+.49*sat(1-r2*270))));
 return add(lit,mul([.563,.940,.658],strength*(.017+.044*travel+.017*spec)*(1-.33*rim)));
}
