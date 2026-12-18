/* Vovkulaka #40 R22 • two earned silhouettes in genuine voxel apparel.
 * The first rank returns the original definition array, not a resculpt.
 * Scout and Alpha are material/occupancy overlays on the already approved
 * UpperTorso, LowerTorso and proximal upper-arm skin. Lower arms/hands,
 * Head, high crest, legs, gait, effects and battle poses are never replaced.
 */
const W=Object.freeze({
 ritualStarScout:'#622d3d', ritualStarScoutLow:'#3f2930', ritualStarStitch:'#c09a75',
 ritualStarScoutFold:'#774a53', ritualStarScoutRim:'#95605b', ritualStarScoutBone:'#d7bc91',
 ritualStarAlphaCloth:'#50252c', ritualStarAlphaIron:'#24232a', ritualStarAlphaShadow:'#222126',
 ritualStarAlphaEdge:'#565461', ritualStarAlphaOxide:'#803840', ritualStarAlphaLace:'#995452',
 ritualStarAlphaBone:'#dbc5a1', ritualStarAlphaBoneLow:'#a9977d',
});
const A=Math.abs,C=(v,l=0,h=1)=>Math.max(l,Math.min(v,h)),
 mix=(a,b,t)=>a+(b-a)*t,s=(a,b,t)=>{const u=C((t-a)/(b-a));return u*u*(3-2*u);},
 fract=v=>v-Math.floor(v);
const fur=new Set(['coal','shadow','ash','coat','slate','fur','frosted']);
const cloth=new Set(['ritualOxblood','ritualCloth','ritualRedFray','ritualFold','ritualOxide','red','ox','blood','cherry']);
function taper(u,v,x0,y0,x1,y1,w0,w1){
 const dx=x1-x0,dy=y1-y0,D=dx*dx+dy*dy,t=((u-x0)*dx+(v-y0)*dy)/D;
 if(t<0||t>1)return 0;
 const r=mix(w0,w1,t),d=Math.hypot(u-x0-t*dx,v-y0-t*dy);
 return d<r?(1-d/r):0;
}
function sample(rows,y){
 if(y<rows[0][0]||y>rows.at(-1)[0])return null;
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];if(y>q[0])continue;
  const t=(y-p[0])/(q[0]-p[0]);
  return [mix(p[1],q[1],t),mix(p[2],q[2],t),mix(p[3],q[3],t),mix(p[4],q[4],t)];
 }
 return null;
}
function shell(rows,x,y,z,k=2.59){
 const p=sample(rows,y);if(!p)return null;
 const [cx,cz,w,d]=p,u=(x-cx)/w,v=(z-cz)/d;
 return A(u)**k+A(v)**k<=1?{u,v}:null;
}
function face(def,sign){
 const f=def.fill,d=.076,memo=new Map;
 return (x,y)=>{
  const k=Math.round(x/d-.5)+512*Math.round(y/d-.5);
  if(memo.has(k))return memo.get(k);
  let edge=null;
  for(let i=(sign>0?14:-22);sign>0?i>=2:i< -1;i-=sign){
   const z=(i+.5)*d,v=f(x,y,z);
   if(v&&!fur.has(v)){edge=z;break;}
  }
  memo.set(k,edge);return edge;
 };
}
function isFront(z,e,pr=.047,base=.118){return e!==null&&z>e-base&&z<e+pr;}
function isBack(z,e,pr=.043,base=.109){return e!==null&&z>e-pr&&z<e+base;}
function scoutChest(d){
 const f=d.fill,front=face(d,1),back=face(d,-1);
 return (x,y,z)=>{
  const old=f(x,y,z);
  if(x>-.183||x< -1.650||y<.943||y>2.272||A(z)<.13||fur.has(old))return old;
  // A leather seam lies across one shoulder only. Its top follows the
  // shoulder surface, steps down as a torn fabric tongue, then has three
  // contrast stitches, not detached teeth or added shoulder pads.
  const path=[
   taper(x,y,-1.554,2.160,-1.031,1.886,.216,.224),
   taper(x,y,-1.098,1.948,-.287,1.128,.221,.133)
  ],m=Math.max(...path);
  if(m>.012&&z>.173&&isFront(z,front(x,y),.068)){
   const h=fract((-.79*x-y*.48+1.31)*7.0);
   const needle=Math.max(taper(x,y,-1.328,1.964,-1.216,2.129,.048,.042),
    taper(x,y,-1.158,1.864,-1.041,2.040,.041,.046),
    taper(x,y,-.986,1.711,-.837,1.847,.047,.044));
   if(needle>.004&&m>.236)return needle>.31?'ritualStarScoutBone':'ritualStarStitch';
   if(m<.143||y<1.33&&h<.30)return 'ritualStarScoutLow';
   return m>.52&&z>.300&&h>.57?'ritualStarScoutRim':'ritualStarScout';
  }
  const b=Math.max(taper(x,y,-1.559,2.209,-1.044,1.912,.154,.225),
    taper(x,y,-1.073,1.959,-.496,1.254,.223,.139));
  if(b>.008&&z<-.22&&isBack(z,back(x,y),.060)){
   const stripes=fract((x*.347-y*.817+1.23)*7.0);
   if(stripes>.606&&stripes<.875&&b>.37&&y>1.53&&y<1.980)return stripes>.684?'ritualStarScoutBone':'ritualStarStitch';
   return b<.17?'ritualStarScoutLow':stripes<.40?'ritualStarScoutFold':'ritualStarScout';
  }
  return old;
 };
}
function scoutHip(f,x,y,z){
 const old=f(x,y,z);if(!cloth.has(old))return old;
 const pass=y>-.901&&y<.338&&z>.483&&x<.274&&x>-.707;
 const diag=x+.262-.322*y,edge=A(diag);
 if(pass&&edge<.220+.039*Math.sin(y*5.2)){
  const top=.194-.244*A(x);
  if(y>top&&y<top+.102&&edge>.108)return 'ritualStarScoutRim';
  const hem=fract((y+.47*x+.89)*7.1);
  if(edge>.147&&hem>.57&&hem<.94&&y>-.744)return hem>.74?'ritualStarScoutBone':'ritualStarStitch';
  if(y<-.64&&hem>.68)return 'ritualStarScoutFold';
  return edge>.169||hem<.18?'ritualStarScoutLow':'ritualStarScout';
 }
 if(old==='ritualCloth'||old==='ritualRedFray')return 'ritualStarScoutFold';
 return old;
}
// Alpha's overlapping short shoulder bone crests lie low on the back of
// the shoulder. Chest-facing collar remains separate from the mane/face.
const BACK_RIDGE=[
 [1.617,1.174,-.603,.159,.181],[1.764,1.204,-.620,.236,.195],
 [1.922,1.269,-.607,.247,.172],[2.075,1.276,-.572,.208,.146],
 [2.216,1.273,-.524,.139,.103],[2.338,1.294,-.481,.091,.092]
];
const BACK_SHORT=[
 [1.728,1.165,-.656,.135,.197],[1.922,1.239,-.636,.210,.184],
 [2.050,1.271,-.605,.163,.148],[2.170,1.282,-.577,.111,.113],
 [2.259,1.265,-.550,.070,.075]
];
function alphaChest(d){
 const f=d.fill,front=face(d,1),back=face(d,-1);
 return (x,y,z)=>{
  const old=f(x,y,z),ax=A(x);
  if(y<1.42||y>2.412||ax>1.670||ax<.251||fur.has(old))return old;
  // No volume projects into the throat or into the rooted spine fur.
  if(z<-.329&&ax>1.004){
   const q=shell(x<0?BACK_RIDGE:BACK_SHORT,ax,y,z,2.47);
   if(q){
    const edge=back(x,y);
    if(edge!==null&&z>=edge-.21&&z<=edge+.244&&q.v<.59){
     const angle=y-(1.605+.419*(ax-1.10)+.346*(-z-.44));
     const notch=Math.max(
     1-A(angle-.198)/.073,
     1-A(angle-.398)/.072);
     if(notch>.035&&q.v<-.165&&q.u>-.61)
      return notch>.52&&q.v<-.52?'ritualStarAlphaBone':'ritualStarAlphaBoneLow';
     if(q.v<-.51&&q.u<.57)return 'ritualStarAlphaEdge';
     return angle<.155?'ritualStarAlphaOxide':'ritualStarAlphaShadow';
    }
   }
  }
  if(z>.091&&y>1.468&&ax>.269){
   // Compact plated leather on both clavicles, not a mantle across the
   // face/upper neck. Two bone pins plus dark burgundy piping, offset.
   const wing=Math.max(taper(ax,y,1.559,2.146,.885,1.984,.152,.225),
     taper(ax,y,.959,2.027,.262,1.560,.221,.127));
   if(wing>.008&&isFront(z,front(x,y),.064)){
    const bone= x<0 ? Math.max(taper(ax,y,1.359,2.079,1.119,2.031,.057,.060),taper(ax,y,1.033,2.012,.806,1.916,.065,.057))
       : taper(ax,y,1.241,2.064,.945,1.986,.062,.060);
    const mark=fract((y+.59*ax)*6.45);
    if(bone>.04&&wing>.30)return bone>.43?'ritualStarAlphaBone':'ritualStarAlphaBoneLow';
    if(wing<.138||mark<.108)return 'ritualStarAlphaOxide';
    return mark>.77&&wing>.67?'ritualStarAlphaEdge':'ritualStarAlphaIron';
   }
  }
  if(z<-.21&&ax>.356&&ax<1.469){
   const cape=Math.max(taper(ax,y,.463,2.246,1.443,2.025,.148,.207),
     taper(ax,y,.594,1.605,1.422,2.048,.126,.216));
   if(cape>.02&&isBack(z,back(x,y),.041)&&!fur.has(old)){
    if(cape<.141)return 'ritualStarAlphaOxide';
    return cape>.63?'ritualStarAlphaEdge':'ritualStarAlphaIron';
   }
  }
  return old;
 };
}
function alphaHip(f,x,y,z){
 const old=f(x,y,z);if(!cloth.has(old))return old;
 const bias=x<0?-1:1,ax=A(x),line=y+.110*x-.05*z,front=z>.480;
 if(line>.031&&line<.312){
  if(line>.221||line<.092)return front&&line>.219&&fract(x*6.6+.24)>.72?'ritualStarAlphaBoneLow':'ritualStarAlphaOxide';
  if(front&&ax>.297&&ax<.634&&fract(ax*10.0+.12*bias)>.74)return 'ritualStarAlphaLace';
  return 'ritualStarAlphaIron';
 }
 if(front&&y<.069&&y>-.90&&x>-.582&&x<.416){
  const fold=x+.108-.254*y,dd=A(fold);
  if(dd>.239||y>.43*x-.458&&x<-.158)return 'ritualStarAlphaOxide';
  if(dd>.167&&fract((y+.37*x)*7.15)>.74&&y>-.541)return 'ritualStarAlphaLace';
  return dd<.08&&y<-.412?'ritualStarAlphaShadow':'ritualStarAlphaCloth';
 }
 return 'ritualStarAlphaCloth';
}
const CREST_R=[
 [-.223,.294,-.200,.165,.154],[-.086,.364,-.215,.147,.154],
 [.045,.410,-.213,.138,.133],[.158,.469,-.226,.104,.104],
 [.251,.491,-.249,.070,.080],[.344,.491,-.271,.048,.070]
];
const CREST_L=[
 [-.123,.281,-.217,.129,.143],[.018,.356,-.236,.134,.127],
 [.135,.393,-.250,.103,.096],[.228,.430,-.271,.061,.071],
 [.276,.419,-.277,.044,.061]
];
function shoulderCrest(f,side,x,y,z){
 const u=x*side;
 if(u<.199||u>.597||y<-.220||y>.344||z>-.081||z<-.396)return null;
 const q=shell(side<0?CREST_R:CREST_L,u,y,z,2.72);
 if(!q)return null;
 // Each raised crest starts inside the R16 rear deltoid. The underside is
 // clad in oxide; the low headed, matte tooth is narrower than its base.
 const tone=y+.225*(u-.306)+.125*(-z-.2);
 if(tone>.078&&q.u>-.55)
  return tone>.15&&q.v<.46?'ritualStarAlphaBone':'ritualStarAlphaBoneLow';
 if(q.v<-.42&&q.u>-.27)return 'ritualStarAlphaOxide';
 return 'ritualStarAlphaIron';
}
function upperArm(d,rank,side){
 const f=d.fill;
 return (x,y,z)=>{
  const m=f(x,y,z);
  if(rank===3){const v=shoulderCrest(f,side,x,y,z);if(v&&!fur.has(m))return v;}
  if(!m||fur.has(m)||y<-.558||y>.275||z<-.447||z>.562)return m;
  const u=x*side;
  if(u<.193||z<-.316&&y<-.126)return m;
  if(rank===2&&side<0){
   const weave=y+.230*(z+.069)+.105*u;
   if(weave<-.229&&weave>-.435&&z>-.253){
    if(weave<-.356&&z>.041&&fract(z*9.2+u*.88)>.51)return 'ritualStarScoutBone';
    return weave<-.380?'ritualStarScoutFold':'ritualStarScoutLow';
   }
  }
  if(rank===3){
   // Tailored upper edge of the rigged patch, plus a small sewn chevron at
   // middle humerus, all original geometry and weights on the swinging arm.
   const weave=y-.113*u+.288*z;
   if(weave<.068&&weave>-.295&&z>-.250){
    if(weave<-.190&&weave>-.256&&z>.015)return 'ritualStarAlphaOxide';
    return weave>.023?'ritualStarAlphaEdge':'ritualStarAlphaIron';
   }
  }
  return m;
 };
}
export function applyStarStyleR22(defs,rank){
 if(!Array.isArray(defs)||![1,2,3].includes(rank))throw TypeError('Expected native Vovkulaka definitions and rank 1–3');
 if(rank===1)return defs;
 return defs.map(d=>{
  if(d.joint==='UpperTorso'){
   const fill=rank===2?scoutChest(d):alphaChest(d);
   return {...d,label:rank===2?'asymmetrical scout shoulder seam and ivory tread':'low asymmetric shoulder crests over charcoal alpha collar',
    materials:{...d.materials,...W},fill};
  }
  if(d.joint==='LowerTorso'){
   const f=d.fill;
   return {...d,label:rank===2?'scarred wine scout sash with repaired diagonal hem':'split oxidized alpha sash and layered iron belt',
    materials:{...d.materials,...W},fill:(x,y,z)=>(rank===2?scoutHip:alphaHip)(f,x,y,z)};
  }
  if(d.joint==='RUpperArm'||d.joint==='LUpperArm'){
   const side=d.joint[0]==='R'?-1:1;
   if(rank===2&&side!==-1)return d;
   return {...d,materials:{...d.materials,...W},fill:upperArm(d,rank,side)};
  }
  return d;
 });
}
