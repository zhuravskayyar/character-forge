/* Vovkulaka R13 • true voxel ritual regalia on the authored skin.
 * Imported by the native definition builder before meshing/deformation:
 * no cards/decals, generated images, isolated shoulder-pads or extra joints.
 * The mask follows the actual brow and temple surface; the eyes stay exposed.
 */
export const RITUAL_SWATCHES=Object.freeze({
 ritualOxblood:'#683036',ritualCloth:'#8c3d40',ritualRedFray:'#a7534a',ritualFold:'#57292f',
 ritualOxide:'#432630',ritualLace:'#513c36',ritualCord:'#70574c',ritualInk:'#31282b',
 ritualIvory:'#d3c09d',ritualBone:'#bcaa8c',ritualBoneWear:'#948067',ritualLinen:'#a68870',
 ritualMaskRed:'#9c4644',ritualCheek:'#a89981',ritualCheekEdge:'#b8a88d'
});
const fold='ritualFold',wine='ritualOxblood',cloth='ritualCloth',fray='ritualRedFray',bone='ritualBone',ivory='ritualIvory',wear='ritualBoneWear';
const abs=Math.abs,fract=x=>x-Math.floor(x),clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const eyeKeys=new Set(['amber','gold','redEye','pupil','eyeRim','eyeWhite','eyeGlow']);
const rib=(value,begin,end)=>value>=begin&&value<=end;
function lens(u,v,x0,y0,x1,y1,w0,w1){
 const x=x1-x0,y=y1-y0,d=x*x+y*y,raw=((u-x0)*x+(v-y0)*y)/d;
 if(raw<-.12||raw>1.12)return 0;
 const t=clamp(raw),dist=Math.hypot(u-x0-t*x,v-y0-t*y),w=w0+(w1-w0)*t;
 return dist<=w?1-dist/w:0;
}
function edgeSampler(def){
 const c=def.cell,f=def.fill,lo=def.bounds[0].map(v=>Math.floor(v/c+1e-8)),hi=def.bounds[1].map(v=>Math.ceil(v/c-1e-8));
 const maps=[new Map,new Map,new Map,new Map,new Map,new Map];
 return (axis,sign,a,b)=>{
  const U=(axis+1)%3,V=(axis+2)%3,key=Math.round(a/c-.5)+512*Math.round(b/c-.5),cache=maps[axis*2+(sign>0?1:0)];
  if(cache.has(key))return cache.get(key);
  const p=[0,0,0];p[U]=a;p[V]=b;let k=sign>0?hi[axis]-1:lo[axis],end=sign>0?lo[axis]-1:hi[axis],edge=null;
  for(;k!==end;k-=sign){p[axis]=(k+.5)*c;if(f(...p)){edge=p[axis];break;}}
  cache.set(key,edge);return edge;
 };
}
function maskFill(d,r){
 const scan=edgeSampler(d),c=d.cell,f=d.fill;
 return (x,y,z)=>{
  const skin=f(x,y,z),ax=abs(x),side=x<0?-1:1;
  if(y<.77||y>1.74||ax>.91||z<-.10||z>1.05||eyeKeys.has(skin))return skin;
  // Red rising V, two ridged lacquer colors plus one dark lower bevel.
  // Leave the actual eye socket, nostril, snout and jaw completely free.
  const brow=.995+.871*(ax-.10),off=y-brow,
        width=.086+.057*clamp((ax-.19)/.49),eyeHeight=1.04+.39*(ax-.32);
  let red=ax>.098&&ax<.708&&off>-.72*width&&off<width&&
      (ax<.255||ax>.63||y>eyeHeight+.061);
  // One short sloped bridge; it ends above the root of the muzzle.
  if(ax<.167&&y>.956+.31*ax&&y<1.108+.28*ax)red=true;
  if(red){
   const front=scan(2,1,x,y);
   if(front!==null&&z>=front-.51*c&&z<=front+1.53*c&&z>.212){
    if(off<-.030||ax<.140&&y>1.049)return fold;
    if(off>.023&&ax>.194&&ax<.681)return ax>.49&&r===3?fray:'ritualMaskRed';
    return ax>.19&&off>-.024?cloth:wine;
   }
  }
  // Splayed cheek rails, not tusks. Project onto the real temple and snout
  // side; two lean forks follow the bone and end before the ear silhouette.
  if(ax>.43){
   const base=lens(y,z,.840,.619,1.091,.378,.051,.067);
   const elbow=lens(y,z,1.047,.424,1.255,.286,.057,.058);
   const forkHi=lens(y,z,1.220,.328,1.648,.123,.068,.035);
   const forkLo=lens(y,z,.973,.489,1.310,.052,.054,.035);
   const forkSide=lens(y,z,1.165,.304,1.512,.209,.049,.028);
   const k=Math.max(base,elbow,forkHi,forkLo,forkSide*.87);
   // No ivory where the exposed eye slit ends; it joins the temples on the
   // exterior and is never placed on the red central bridge.
   if(k>.030&&(z<.398||y<eyeHeight-.156||y>eyeHeight+.225)&&(ax>.550||y<eyeHeight-.172||y>eyeHeight+.26)){
    const outer=scan(0,side,y,z);
    if(outer!==null&&ax>=abs(outer)-.50*c&&ax<=abs(outer)+1.55*c){
     if(k>.55&&(r>=2||y>1.16)&&z<.46)return 'ritualCheekEdge';
     return ax>abs(outer)+.49*c?'ritualCheek':wear;
    }
   }
  }
  return skin;
 };
}
function forearmFill(d,sign,rank){
 const c=d.cell,f=d.fill,scan=edgeSampler(d);
 return (x,y,z)=>{
  const skin=f(x,y,z);
  if(y<-1.60||y>-.43||abs(x)>.51||z<-.38||z>.54)return skin;
  const lateral=x*sign,rad=Math.hypot(x/.37,(z-.056)/.33),
    s=(y-.084*z+.18*lateral),t=(y+.136*z-.22*lateral),narrow=.031*Math.sin(lateral*8.9+z*13.4);
  // Multiple individually folded strips, gauged to the forearm; proximal
  // cap rises outward as in the concept, wrist tapers clear of the palms.
  let clothBand=rib(s,-1.519,-.635+narrow)||rib(t,-1.449,-.616+narrow);
  let wrapped=false;
  if(clothBand){
   if(skin)wrapped=true;
   else if(rad>.58){
    // Use real neighbor cells toward the local arm axis. A wrap cannot
    // bridge empty space at a tangential edge or widen a bend in the hand.
    const sx=Math.sign(x),sz=Math.sign(z-.056);
    if(sx&&f(x-sx*c,y,z)||sz&&f(x,y,z-sz*c))wrapped=true;
   }
  }
  // Three shallow ivory notches/bands with uneven, worn terminations. These
  // are flush fittings hugging the wrap, not studs or weapons.
  if(lateral>.162&&y> -1.365&&y<-.49){
   const v1=lens(y,z,-.510,-.19,-.857,.234,.073,.065),
         v2=lens(y,z,-.775,-.207,-1.091,.226,.069,.061),
         v3=lens(y,z,-1.042,-.203,-1.307,.191,.063,.057),
         hook=lens(y,z,-.766,.142,-.949,.197,.062,.047),
         k=Math.max(v1,v2,v3,hook*.92);
   if(k>.027){
    const limit=scan(0,sign,y,z);
    if(limit!==null&&lateral>=abs(limit)-.49*c&&lateral<=abs(limit)+1.49*c){
     if(k<.23||z<-.132)return wear;
     if(k>.53&&z>.019&&(rank>1||y>-.96))return ivory;
     return bone;
    }
   }
  }
  if(wrapped){
   const over=fract((s+1.64)/.178),under=fract((t+1.58)/.211);
   if(over<.15||over>.91||under>.94)return fold;
   if(over>.70&&rad>.64&&z>-.245)return rank===3&&z>.25?fray:cloth;
   if(z<-.135||lateral<-.19)return fold;
   return wine;
  }
  return skin;
 };
}
function clothShape(x,y){
 if(!rib(y,-1.245,.391))return null;
 const h=clamp((.36-y)/1.605);
 let left=-.942+.588*h*h-.029*Math.sin(y*17.1),right=.466-.444*h+.103*Math.sin(h*2.52);
 // Below the hips the rigid pendant runs between the complete thigh sweep
 // envelopes. The broad upper/side red layers remain integral to the pelvis,
 // so they do not have to protrude in front of either moving leg.
 if(y<.19){
  const gap=clamp((.214-y)/.141),flare=.155*clamp((-.737-y)/.252);
  left=Math.max(left,-.51+.301*gap-flare);
  right=Math.min(right,.425-.231*gap+.010*clamp((-1.02-y)/.15));
 }
 if(x<left||x>right)return null;
 const ragEnd=-1.246+.44*clamp((x+.16)/.40)+.26*clamp((-.25-x)/.30);
 const fringe=Math.max(0,Math.sin((x+.093)*54))*.116+Math.max(0,Math.sin((x-.12)*33))*.081;
 if(y<ragEnd+fringe)return null;
 const front=.612+.039*Math.cos(x*3.1)+.035*clamp((y+.86)/1.11)-.021*h;
 return {h,left,right,front};
}
function sashFill(d,rank){
 const f=d.fill,c=d.cell;
 return (x,y,z)=>{
  const skin=f(x,y,z);
  if(!rib(y,-1.27,.452)||abs(x)>1.15||z<-.67||z>.89)return skin;
  const a=clothShape(x,y);
  const isFold=skin==='ox'||skin==='red'||skin==='blood'||skin==='cherry';
  // Shallow knotted leather cords with three short asymmetric teeth held at
  // the existing hip anchor. Each tail is actual contiguous voxel material.
  if(y<.30&&y>-.55&&x>-.12&&x<(y>.145?.54:.218)&&z>.53&&z<.878){
   const carry=lens(x,y,-.066,.242,.232,.185,.092,.064);
   if(carry>.002&&z>.537&&z<.747)return carry>.61?'ritualCord':'ritualLace';
   let best=0;
   for(const [cx,bottom,shift] of [[-.043,-.486,.025],[.069,-.368,.022],[.178,-.241,.013]]){
    const root=.248-(cx+.05)*.19;
    const c0=lens(x,y,cx-.066,root+.026,cx+.024,bottom+.149,.063,.050);
    const k=clamp((bottom+.205-y)/.20),dx=abs(x-(cx+.009+shift*k));
    if(c0>.002&&z<.786+.034*(1-k)&&z>.569)return c0>.52?'ritualCord':'ritualLace';
    if(y>=bottom&&y<bottom+.265&&dx<(.072-.037*k)&&z>.587+.040*(1-k)&&z<.842-.032*k){
     best=Math.max(best,(1-k)*.48+(.073-dx)*9);if(y>bottom+.219)return wear;
    }
   }
   if(best>.03)return best>.48?ivory:bone;
   if((x-.175)**2/.102**2+(y-.222)**2/.082**2+(z-.682)**2/.131**2<1)
    return z>.748?'ritualCord':'ritualInk';
  }
  if(a){
   const {h,left,right,front}=a,contact=(x>-.52||y<-.12)?1.21:1.04;
   if(z>front-contact*c&&z<front+.94*c){
    const line=fract((.29+x*.61-y*.50)*8.0),edge=Math.min(x-left,right-x);
    if(h>.77||edge<.046||line<.15)return fold;
    if(line>.61&&z>front-.029)return rank===3&&h<.40?fray:cloth;
    return wine;
   }
  }
  // Folded red cloth turns around the hip instead of ending at a brown belt.
  // The left side descends deeper in a single diagonal, using the existing
  // pelvis envelope; the lower legs keep their exact authored clearance.
  const skirtHem=x<0?-.370-.158*clamp((z+.39)/.92)+.116*clamp((-x-.70)/.31):-.170+.090*clamp(-z/.53);
  if(skin&&y>skirtHem&&y<.363&&(abs(x)>.328||y>.086)&&
      (z>-.494+.16*clamp((abs(x)-.54)/.49)||y>.182)){
   const crease=fract((y+.68+(x<0?-.293:.13)*x+.12*z)*6.9);
   if(y<skirtHem+.084||crease<.16)return fold;
   if(z>.01&&crease>.62)return cloth;
   return wine;
  }
  if(y> .11&&y<.398&&isFold)return y> .331?fold:(fract(y*15.3+x*2.8)>.55?cloth:wine);
  // Discard only the old loose front-tab voxels outside the new asymmetric
  // cut; never remove pelvis structure, girt band, or anything behind it.
  if(y<-.10&&z>.575&&isFold&&!a)return null;
  return skin;
 };
}
export function applyRitualRegaliaR13(defs,rank){
 if(!Array.isArray(defs)||![1,2,3].includes(rank))throw TypeError('Expected native Vovkulaka definitions and rank 1–3');
 return defs.map(d=>{
  let fill, bounds=d.bounds;
  if(d.joint==='Head'){
   fill=maskFill(d,rank);
  }else if(d.joint==='RLowerArm'||d.joint==='LLowerArm'){
   fill=forearmFill(d,d.joint[0]==='R'?-1:1,rank);
  }else if(d.joint==='LowerTorso'){
   fill=sashFill(d,rank);
   bounds=[[bounds[0][0],Math.min(-1.282,bounds[0][1]),bounds[0][2]],[...bounds[1]]];
  }else return d;
  return {...d,bounds,materials:{...d.materials,...RITUAL_SWATCHES},fill};
 });
}
