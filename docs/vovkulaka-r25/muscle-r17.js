/* Vovkulaka #40 R17 • added anatomical muscle occupancy, not a paint pass.
 * Bind space +Y up, +Z front. Long lat sheets fan toward the posterior
 * axillary fold; scapular and teres flesh carry into the rear deltoid.
 * Biceps have a long anterior belly that dwindles into the cubital crease.
 * Every field below becomes ordinary cells in the same R16 skin shell.
 */
const abs=Math.abs;
const pal=new Set(['skin','skinLite','skinLow','skinMid','skinShade','skinWarm','tendon','scar']);
const C=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const smooth=(a,b,v)=>{const u=C((v-a)/(b-a));return u*u*(3-2*u);};
function slice(rows,y){
 if(y<rows[0][0]||y>rows.at(-1)[0])return null;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  if(y>b[0])continue;
  const u=(y-a[0])/(b[0]-a[0]);
  return [a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2]),a[3]+u*(b[3]-a[3]),a[4]+u*(b[4]-a[4])];
 }
 return rows.at(-1).slice(1);
}
function bulk(rows,x,y,z,k=2.48){
 const a=slice(rows,y);if(!a)return null;
 const [cx,cz,w,d]=a,u=(x-cx)/w,v=(z-cz)/d;
 return abs(u)**k+abs(v)**k<=1?{u,v}:null;
}
// Posterior sheet: broad outer blade, tapered lower roll and only a
// subordinate medial outline. Thickness peaks *under* the existing shoulder,
// so it fills the missing triangle in rear quarter views instead of widening
// the cap or swallowing the wolf's neck mane.
const LATS=[
 [.78,.651,-.501,.143,.177],[.98,.792,-.574,.228,.234],
 [1.19,.923,-.625,.307,.269],[1.38,1.065,-.654,.373,.319],
 [1.55,1.196,-.627,.426,.344],[1.70,1.302,-.576,.428,.369],
 [1.83,1.384,-.504,.409,.375],[1.99,1.429,-.443,.367,.351],
 [2.12,1.344,-.417,.329,.313],[2.216,1.166,-.415,.238,.242]
];
const BLADE=[
 [1.25,.592,-.755,.163,.170],[1.43,.681,-.819,.248,.199],
 [1.59,.806,-.830,.373,.253],[1.74,.914,-.806,.425,.277],
 [1.89,1.001,-.768,.463,.288],[2.03,1.020,-.717,.460,.281],
 [2.14,.959,-.651,.432,.256],[2.27,.808,-.537,.329,.216],
 [2.379,.627,-.423,.241,.179]
];
const AX_CHASE=[
 [1.370,1.207,-.481,.166,.208],[1.534,1.366,-.473,.251,.254],
 [1.684,1.494,-.423,.309,.285],[1.840,1.610,-.379,.313,.294],
 [2.011,1.641,-.346,.289,.277],[2.154,1.524,-.307,.223,.201],
 [2.246,1.329,-.279,.133,.160]
];
function trunk(base,x,y,z){
 const a0=base(x,y,z),ax=abs(x);
 if(z>-.176||y<.779||y>2.379||ax<.452||ax>1.95||(a0&&!pal.has(a0)))return a0;
 const lat=bulk(LATS,ax,y,z,2.38),scap=bulk(BLADE,ax,y,z,2.48),link=bulk(AX_CHASE,ax,y,z,2.35);
 if(!lat&&!scap&&!link)return a0;
 // An oblique, shallow posterior axillary groove is actually an indentation
 // in the added cells farther out; the original connected skin is behind it.
 const fold=y-(1.371+.257*(ax-.772));
 if(lat&&scap&&ax<1.212&&ax>.595&&abs(fold)<.047&&z<-.93)return a0;
 if(ax>1.39&&ax<1.76&&fold<-.052&&fold>-.143&&z>-.465)return a0;
 if(link&&link.v>-.12&&ax>1.49)return 'skinShade';
 if(scap&&scap.v<-.60&&y>1.586&&y<2.227)return scap.u>.49?'skin':'skinMid';
 if(lat&&lat.v<-.43&&y>1.207&&y<1.83)return lat.u>.59?'skinLow':'skin';
 if(link&&link.v<-.46&&y<2.045)return link.u>.51?'skinMid':'skin';
 if(a0)return a0;
 return y<1.25||fold<-.15||z>-.273?'skinLow':'skin';
}
// +Z = anterior. Peak at mid-humerus, not at the socket. The medial long
// head rises into the front delt; its long distal tendon winds to center.
const BICEPS=[
 [-.959,-.056,.256,.077,.071],[-.856,-.069,.316,.145,.145],
 [-.753,-.078,.360,.223,.188],[-.629,-.063,.385,.260,.231],
 [-.512,-.021,.390,.296,.249],[-.407,.028,.374,.314,.245],
 [-.289,.015,.346,.291,.222],[-.185,-.053,.300,.247,.199],
 [-.064,-.110,.256,.195,.152],[.068,-.168,.235,.134,.112]
];
const TRICEPS=[
 [-.920,.022,-.207,.111,.077],[-.823,.072,-.261,.184,.131],
 [-.698,.096,-.320,.246,.184],[-.580,.115,-.339,.281,.215],
 [-.436,.116,-.343,.308,.228],[-.293,.084,-.346,.324,.237],
 [-.154,.013,-.349,.312,.238],[-.028,-.058,-.347,.286,.232],
 [.114,-.143,-.298,.235,.201],[.226,-.168,-.248,.180,.159],
 [.312,-.163,-.201,.104,.115]
];
const DELT_TIE=[
 [-.681,-.196,-.258,.128,.145],[-.532,-.223,-.302,.180,.190],
 [-.387,-.247,-.319,.219,.212],[-.210,-.266,-.326,.237,.222],
 [-.046,-.271,-.304,.244,.208],[.116,-.218,-.285,.221,.173],
 [.258,-.169,-.245,.166,.149],[.346,-.149,-.206,.116,.093]
];
function humerus(base,side,x,y,z){
 const old=base(x,y,z),out=x*side;
 if(y<-.959||y>.346||(old&&!pal.has(old)))return old;
 const bi=z>.196?bulk(BICEPS,out,y,z):null,
       tri=z<-.124?bulk(TRICEPS,out,y,z,2.43):null,
       tie=z<-.103?bulk(DELT_TIE,out,y,z,2.37):null;
 if(!bi&&!tri&&!tie)return old;
 if(bi){
  // Separate the two front heads with a short low crease near the tendon;
  // no bright split travels around the shoulder circumference.
  const fold=out-(-.083+.132*(y+.554));
  if(y<-.662&&z>.354&&abs(fold)<.040)return old??'skinLow';
  if(y<-.756&&y>-.902&&z>.359&&abs(fold)<.096)return 'tendon';
  if(bi.v>.56&&y>-.684&&y<-.306)return bi.u<.21?'skinLite':'skinMid';
  if(bi.u<-.56&&y<-.394)return 'skinLow';
  return old??'skin';
 }
 if(tie&&tie.u<-.38&&y<-.026&&z>-.28)return 'skinShade';
 if(tri&&tri.v<-.61&&y<-.187&&y>-.718)return tri.u>.32?'skinMid':'skin';
 if(tie&&tie.v<-.57&&y>-.459)return 'skinMid';
 return old??(y<-.53&&out<-.13?'skinLow':'skin');
}
export function sculptMuscleDefinitionsR17(defs,rank){
 if(!Array.isArray(defs)||![1,2,3].includes(rank))throw TypeError('Expected native R16 definitions and rank 1–3');
 return defs.map(d=>{
  if(d.joint==='UpperTorso')return {...d,label:'scapulae, tapered lats and posterior axillary fold',bounds:[
   [-Math.max(1.95,abs(d.bounds[0][0])),d.bounds[0][1],d.bounds[0][2]],
   [Math.max(1.95,d.bounds[1][0]),d.bounds[1][1],d.bounds[1][2]]
  ],fill:(x,y,z)=>trunk(d.fill,x,y,z)};
  if(d.joint==='RUpperArm'||d.joint==='LUpperArm'){
   const side=d.joint[0]==='R'?-1:1;
   return {...d,label:'long front biceps, posterior triceps and carried deltoid',bounds:[
    [d.bounds[0][0],d.bounds[0][1],Math.min(d.bounds[0][2],-.71)],
    [d.bounds[1][0],d.bounds[1][1],Math.max(d.bounds[1][2],.698)]
   ],fill:(x,y,z)=>humerus(d.fill,side,x,y,z)};
  }
  return d;
 });
}
