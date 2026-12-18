/* Vovkulaka #40 R19 • one real voxel mane, several asymmetric swept locks.
 * No global hair bowl: a graded dusting on the existing skull below five
 * individually profiled tufts. The same dark swatches and visible ear
 * cartilage, crest/face/scars and bone pins keep the approved character.
 * Every field below is a material-bearing occupied cubic cell before skin.
 */
const A=Math.abs,C=(v,l=0,h=1)=>Math.max(l,Math.min(v,h));
const mix=(a,b,t)=>a+(b-a)*t;
const oldFur=new Set(['coal','shadow','ash','coat','slate','fur','frosted']);
// Exact unvoxelized base of the R13 skull before the old broad scalp cover.
const skull=[
 [.145,0,-.117,.332,.405],[.31,0,-.135,.420,.520],[.56,0,-.108,.566,.624],
 [.79,0,-.108,.684,.728],[1.04,0,-.100,.748,.746],[1.29,0,-.137,.733,.711],
 [1.54,0,-.229,.652,.596],[1.74,0,-.300,.545,.493],[1.91,0,-.351,.400,.391],
 [2.05,0,-.408,.260,.313],[2.128,0,-.432,.164,.251]
];
const bareBack=[
 [.97,0,-.067,.969,.676],[1.21,0,-.077,1.116,.739],[1.43,0,-.094,1.279,.778],
 [1.63,0,-.121,1.423,.801],[1.83,0,-.142,1.533,.801],[2.03,0,-.168,1.546,.745],
 [2.19,0,-.147,1.362,.657],[2.34,0,-.070,.998,.563],[2.49,0,.033,.670,.470],
 [2.64,0,.127,.451,.375],[2.704,0,.145,.350,.327]
];
// Sweeps parameterized in rear travel (-z). Knot rows: travel, center x,
// center y, half-width, anisotropic half-height; staggered edges start within
// the gray skull, open into narrow grooves, and return toward the spine.
const CRESTS=[
 [[-.15,-.070,1.689,.104,.074],[-.015,-.094,1.863,.133,.122],[.206,-.103,2.025,.157,.128],
  [.44,-.093,2.100,.142,.144],[.65,-.048,2.067,.132,.157],[.842,.038,1.998,.128,.139],
  [1.022,.119,1.894,.114,.131],[1.179,.191,1.718,.096,.112],[1.304,.232,1.522,.078,.078],[1.416,.248,1.387,.058,.068]],
 [[.140,-.292,1.690,.115,.084],[.344,-.324,1.852,.134,.097],[.548,-.377,1.890,.139,.133],
  [.755,-.433,1.822,.140,.141],[.952,-.503,1.688,.120,.123],[1.105,-.527,1.492,.111,.097],
  [1.234,-.573,1.320,.078,.098],[1.344,-.560,1.152,.055,.070]],
 [[.064,.233,1.694,.099,.085],[.290,.260,1.864,.116,.115],[.521,.300,1.973,.145,.123],
  [.709,.337,1.925,.137,.121],[.921,.407,1.787,.101,.116],[1.068,.457,1.587,.084,.093],
  [1.179,.501,1.434,.057,.066]],
 [[.418,-.405,1.305,.164,.161],[.621,-.452,1.415,.162,.178],[.823,-.511,1.383,.146,.173],
  [1.009,-.563,1.269,.124,.152],[1.205,-.597,1.130,.092,.117],[1.344,-.591,.940,.073,.098],
  [1.430,-.544,.775,.052,.075]],
 [[.360,.313,1.235,.176,.144],[.576,.357,1.366,.169,.196],[.766,.419,1.398,.169,.207],
  [.942,.495,1.295,.142,.165],[1.121,.553,1.150,.112,.127],[1.268,.593,.965,.078,.099],
  [1.404,.563,.835,.055,.065]]
];
// The lower locks are held to the two appropriate bones by R18, not placed
// as hanging accessories. Their staggered tips do not close into a teardrop.
const MID=[
 [[-.187,-.129,-.563,.108,.125],[-.016,-.153,-.652,.131,.170],[.145,-.190,-.715,.151,.200],
  [.320,-.198,-.764,.143,.228],[.505,-.233,-.826,.139,.250],[.683,-.261,-.853,.152,.246],
  [.845,-.286,-.791,.163,.244],[.985,-.334,-.729,.166,.212],[1.158,-.389,-.683,.169,.173]],
 [[-.142,.090,-.586,.096,.132],[.020,.094,-.691,.117,.174],[.204,.119,-.748,.113,.195],
  [.404,.162,-.812,.111,.211],[.561,.213,-.843,.137,.199],[.708,.275,-.808,.142,.203],
  [.850,.326,-.766,.153,.177],[.969,.350,-.728,.166,.158]],
 [[-.170,.255,-.558,.076,.099],[-.005,.284,-.639,.082,.121],[.118,.313,-.701,.081,.152],
  [.284,.335,-.744,.100,.151],[.425,.366,-.778,.106,.161],[.585,.386,-.787,.103,.155],
  [.712,.450,-.759,.119,.133]]
];
// Torso-local lower roots continue in a chest-weighted series of rough lines.
const ROOTS=[
 [[.932,-.068,-.723,.052,.077],[1.095,-.081,-.815,.088,.106],[1.269,-.113,-.866,.104,.142],
  [1.468,-.128,-.923,.110,.178],[1.669,-.145,-.920,.124,.180],[1.872,-.130,-.867,.134,.183],
  [2.029,-.141,-.810,.138,.169],[2.228,-.159,-.705,.127,.146],[2.432,-.114,-.513,.128,.124],
  [2.572,-.105,-.398,.113,.084]],
 [[1.155,.164,-.843,.061,.089],[1.298,.162,-.932,.084,.144],[1.506,.184,-.948,.092,.158],
  [1.702,.214,-.930,.106,.182],[1.889,.228,-.864,.117,.177],[2.093,.218,-.792,.110,.160],
  [2.289,.254,-.684,.099,.133],[2.470,.207,-.481,.089,.111]],
 [[1.346,-.307,-.883,.062,.105],[1.478,-.313,-.927,.091,.149],[1.655,-.338,-.965,.100,.145],
  [1.829,-.341,-.915,.106,.178],[2.005,-.330,-.826,.100,.155],[2.222,-.293,-.695,.091,.130],
  [2.370,-.276,-.555,.074,.105]],
 [[1.456,.381,-.886,.059,.093],[1.602,.363,-.954,.075,.115],[1.802,.368,-.918,.084,.155],
  [1.995,.387,-.818,.083,.167],[2.168,.404,-.716,.072,.135],[2.317,.368,-.589,.067,.109]]
];
function cross(rows,t,x,a,k=2.21){
 if(t<rows[0][0]||t>rows.at(-1)[0])return null;
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];if(t>q[0])continue;
  const f=(t-p[0])/(q[0]-p[0]),cx=mix(p[1],q[1],f),ca=mix(p[2],q[2],f),w=mix(p[3],q[3],f),h=mix(p[4],q[4],f),
   u=(x-cx)/w,v=(a-ca)/h;
  const d=A(u)**k+A(v)**k;
  if(d<=1)return {u,v,d};
  return null;
 }
 return null;
}
function pigment(i,u,v,t,rank){
 // Shaded highlight across each actual lock, not bright rigid rails from
 // forehead to end. Offset taper/colour phases give a rough taper.
 const light=.5+.5*Math.cos(t*(5.72+i*.39)+i*2.15+u*.44);
 if(v<-.49||u>.60&&light<.45)return 'shadow';
 if(u<-.51&&v>.03)return light>.71&&i<3?'slate':light>.33?'coat':'ash';
 if(v>.25&&u<.36)return light>.58&&i===1?'slate':'coat';
 if(u>.48&&v<.04)return light<.57?'coal':'ash';
 return rank===3&&i===1&&t>.92&&light>.70?'slate':'coat';
}
const TEMPLES=[
 [[.990,-.478,-.419,.066,.094],[1.121,-.552,-.407,.091,.143],
  [1.258,-.572,-.478,.118,.168],[1.399,-.549,-.510,.105,.148],[1.510,-.507,-.543,.062,.105]],
 [[1.062,.492,-.425,.061,.104],[1.183,.557,-.454,.086,.129],
  [1.289,.577,-.507,.105,.147],[1.377,.543,-.541,.086,.134],[1.469,.510,-.562,.054,.091]]
];
function templeFuzz(x,y,z){
 if(y<.99||y>1.51||z>-.323||z<-.721||A(x)<.412)return null;
 const q=cross(TEMPLES[x<0?0:1],y,x,z,2.4);
 if(!q)return null;
 const rough=.5+.5*Math.sin((x*15.3+y*10.4-z*6.2)*Math.PI*2);
 return q.d>.67&&rough<.28?null:q.v<-.63&&rough>.48?'coat':q.u>.56?'skinLow':'ash';
}
function crestLock(x,y,z,rank){
 if(y<.743||y>2.267||z>.151||z< -1.485||A(x)>.78)return null;
 // Real exposed ear roots: no fur in or immediately around the cartilage.
 if(A(x)>.435&&y>1.460&&z>-.459)return null;
 const n=rank===3?.013*Math.sin(y*5.7+z*2.7):rank===2?-.009*Math.sin(y*6.2):0;
 let best=null,tag=null;
 for(let i=0;i<CRESTS.length;i++){
  const q=cross(CRESTS[i],-z,x-n,y);
  if(!q||best&&best.d<q.d)continue;
  best=q;tag=pigment(i,q.u,q.v,-z,rank);
 }
 return tag;
}
function midLock(x,y,z,rank){
 if(y<-.196||y>1.158||z>-.397||A(x)>.61)return null;
 let best=null,tag=null;
 for(let i=0;i<MID.length;i++){
  const q=cross(MID[i],y,x,z);
  if(!q||best&&best.d<q.d)continue;
  best=q;tag=q.v<-.48&&q.u<.30?(i===0?'coat':'slate'):q.u>.49?'coal':i===1?'ash':'shadow';
 }
 return tag;
}
function topOfHead(base,x,y,z,rank){
 const old=base(x,y,z),ax=A(x);
 // Paint/regalia, whole wolf face and original ear roots take priority.
 if(z>.284||old&&!oldFur.has(old)||ax>.429&&y>1.421&&z>-.480)return old;
 const lock=crestLock(x,y,z,rank)??midLock(x,y,z,rank)??templeFuzz(x,y,z);
 if(lock)return lock;
 if(!old||!oldFur.has(old))return old;
 const sk=cross(skull,y,x,z,2.42);
 if(!sk)return null;
 const grain=.50+.50*Math.cos((x*13.9+y*6.87+z*1.14)*Math.PI*2);
 // Short irregular underfur on upper and back skull. Some original gray
 // remains visible in valleys; hairline is not a continuous black brim.
 if(y>1.14&&z<.164&&sk.v<.19){
  if(y>1.738&&sk.d>.74&&grain>.35)return grain>.71?'coat':'slate';
  if(y>1.289&&sk.v<-.29&&sk.d>.71&&grain>.43)return grain>.78?'coat':'ash';
  if(y>1.566&&z<-.128&&sk.d<.735&&grain>.54)return 'ash';
 }
 if(ax>.31&&z<-.2)return sk.d>.77?'skinLow':'skin';
 return sk.v<-.48?'skinLow':y>1.79&&grain>.49?'skinMid':'skin';
}
function backGround(base,x,y,z,rank){
 const old=base(x,y,z);
 if(y<.925||y>2.615||z>-.407||A(x)>.72||old&&!oldFur.has(old))return old;
 let qmin,tag=null;
 for(let i=0;i<ROOTS.length;i++){
  const q=cross(ROOTS[i],y,x,z,2.23);
  if(q&&(!qmin||q.d<qmin.d)){
   qmin=q;tag=q.v<-.58&&q.u<.25?(i%2&&Math.sin(y*17.35+i*2.11)>.32?'slate':'coat'):q.u>.55?'shadow':i%2?'ash':'coat';
  }
 }
 // Exact render-lattice center of the orphaned outer single cell. Shaving
 // one exposed .076-grid corner leaves the coarse shoulder untouched.
 if(A(x-.570)<1e-6&&A(y-2.014)<1e-6&&A(z+1.026)<1e-6)return null;
 if(tag)return tag;
 if(!old||!oldFur.has(old))return old;
 const sk=cross(bareBack,y,x,z,2.58);
 if(!sk)return null;
 const t=.5+.5*Math.sin((x*8.6+y*4.4-z*2.1)*Math.PI*2);
 return sk.v<-.63&&t>.58&&A(x)<.418?'ash':sk.v<-.41?'skinLow':'skin';
}
export function sculptManeDefinitionsR19(defs,rank){
 if(!Array.isArray(defs)||![1,2,3].includes(rank))throw TypeError('Expected native Vovkulaka definitions and rank 1–3');
 return defs.map(d=>{
  if(d.joint==='Head')return {...d,label:'short rooted skull fur with five swept uneven nape locks',
   bounds:[[d.bounds[0][0],d.bounds[0][1],Math.min(-1.51,d.bounds[0][2])],[...d.bounds[1]]],
   fill:(x,y,z)=>topOfHead(d.fill,x,y,z,rank),maneR19:(x,y,z)=>midLock(x,y,z,rank)};
  if(d.joint==='UpperTorso')return {...d,label:'unchanged R17 shoulder/back flesh with tapered spine set fur roots',
   fill:(x,y,z)=>backGround(d.fill,x,y,z,rank)};
  return d;
 });
}
