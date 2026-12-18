// Folded pica wing: the pale area is a basal flight window, not a row of white fingertips.
// Local -Y is the shaft axis; the animating joints and staff IK remain owned by Forge.
const owns=/^(Covert[LR]|Primary[LR]|Royal[LR]|CrownWing[LR]|TipRemex|GripRemex|TailFeather|TailCovert)\d+$/;
// A black-pied bird in warm light: ashy eggplant shadows, muted mulberry edge sheen.
const P={coal:'#1e1927',ink:'#282035',plum:'#35263e',slate:'#45374f',mulberry:'#51354e',aubergine:'#5f4061',silk:'#7c5776',wine:'#695064',violet:'#574260',pearl:'#dfded5',cream:'#f2eee1',dove:'#c5bdc6'};
const accentJoints=/^(Wing|WingTip|Elbow)[LR]$|^Back\d+_-?[01]$/;
const nativeTints={'#343951':'#372a42','#244c67':'#492f4b','#326f72':'#613f59'};
const existed=new WeakSet();
export function polishMagpieFeathers(rig){
 if(existed.has(rig))return rig;
 const list=rig.parts,remaining=list.filter(q=>!owns.test(q.j));list.length=0;list.push(...remaining);
 for(const p of remaining){
  // The underlying wing/elbow plates otherwise show bits of saturated teal
  // through the darker replacement vanes. Don't recolor the white patches.
  const tone=accentJoints.test(p.j)&&nativeTints[p.col];
  if(tone)p.col=tone;
 }
 const plumage=(j,L,W,o={})=>{
  const {st=[1,3],turn=1,curl=.18,drop=.038,z=0,x=0,y=0,depth=.044,mid=P.slate,root=P.ink,tip=P.coal,glint=mid,shaft=null,win=0}=o;
  let serial=0;
  const box=(cx,cy,cz,sx,sy,sz,col)=>list.push({n:`Plume_${j}_${st[0]}_${st[1]}_${Math.round(x*100)}_${serial++}`,j,c:[cx,cy,cz],s:[sx,sy,sz],col,st,em:0});
  // Barbs spring from a common stem. Cross-sections rise and then taper to a subtly
  // hooked point. Width peak is offset from the quill, as on a genuine remex.
  const rows=[[0,.18,.52],[.18,.40,.91],[.40,.64,1],[.64,.81,.80],[.81,.94,.52],[.94,1,.22]];
  const edge=t=>turn*curl*L*t*t;
  const crown=t=>z+drop*Math.sin(t*Math.PI)-.45*drop*t;
  for(let k=0;k<rows.length;k++){
   const [a,b,width]=rows[k],t=(a+b)*.5,sx=W*width,cx=x+edge(t)+turn*W*.105*(1-t),cz=crown(t),cy=y-t*L,d=depth*(.98-.43*t),sy=(b-a)*L+.007;
   const split=win>0&&(k===1||k===2||k===3);
   let col=k===0?root:k===5?tip:k===4?mid:k===1?glint:mid;
   if(split){
    // Inner (white) vane combines with its neighbours as a single tapered wing window.
    const cut=win*[0,.90,1,.55][k],w0=sx*cut,w1=sx-w0;
    box(cx-turn*(sx-w0)*.5,cy,cz,w0,sy,d,k===3?P.dove:k===2?P.cream:P.pearl);
    box(cx+turn*(sx-w1)*.5,cy,cz,w1,sy,d,col);
   }else box(cx,cy,cz,sx,sy,d,col);
  }
  if(shaft){
   // Two overlapping axial ridges on the upper surface; no dashed decorations.
   for(const [a,b] of [[.23,.54],[.54,.79]]){const t=(a+b)*.5;box(x+edge(t),y-t*L,crown(t)+depth*.36,W*(a<.3?.12:.082),(b-a)*L+.005,depth*.34,shaft)}
  }
 };
 for(const [k,s] of [['L',-1],['R',1]]){
  for(let i=0;i<7;i++){
   // Layered lesser coverts: short, broad, plum-black; avoid a scalloped wall at the wrist.
   if(i===1||i===5)continue;
   plumage('Covert'+k+i,.25+i*.012,.102+(.012*(i===2||i===3)),{turn:s,curl:.070,depth:.047,drop:.018,mid:[P.ink,P.ink,P.dove,P.pearl,P.dove,P.silk,P.slate][i],root:P.coal,glint:i>=2&&i<=4?P.cream:P.slate,tip:P.plum});
  }
  for(let i=0;i<8;i++){
   // The leading coverts overlap dark distal remiges; the patch tracks the inner fan.
   if(i===1||i===5)continue;
   plumage('Primary'+k+i,.34+i*.046,.125-i*.003,{turn:s,curl:-(.047+i*.004),depth:.044,drop:.030,root:P.plum,mid:i<4?P.aubergine:P.ink,tip:P.coal,glint:i<4?P.silk:P.slate,win:i>1&&i<7?.77:0});
  }
  // Iridescent elongated secondary feather at ★★; cathedral-shaped dark outer
  // vanes bracket the ivory and give ★★★ an extra fork, rather than a wider arm.
  for(const i of [0,2])plumage('Royal'+k+i,.39+i*.062,.100,{st:[2,3],turn:s,curl:-.10,drop:.044,depth:.035,root:P.coal,mid:i===0?P.wine:P.mulberry,glint:P.silk,tip:P.ink,shaft:i===2?P.silk:null});
  for(const i of [1,2])plumage('CrownWing'+k+i,.536+i*.070,.094,{st:[3,3],turn:s,curl:.12,drop:.055,depth:.031,root:P.violet,mid:P.plum,glint:P.silk,tip:P.coal,shaft:i===2?'#795679':null});
 }
 for(let i=0;i<6;i++){
  if(i===1)continue;
  plumage('TipRemex'+i,.34+i*.047,.105-i*.003,{turn:1,curl:-.13+i*.014,drop:.027,depth:.032,root:P.ink,mid:i<2?P.slate:P.plum,tip:P.coal,glint:P.aubergine,win:i===2||i===3?.62:0});
 }
 for(let i=0;i<4;i++)if(i!==1)plumage('GripRemex'+i,.19+i*.038,.087,{turn:-1,curl:.026,drop:.012,depth:.037,mid:i===0?P.mulberry:P.plum,root:P.ink,tip:P.coal});
 // The rectrices form a graduated, narrow train rather than a flat peacock fan.
 // Centre pair's longer, mulberry-tinted vanes carry the silhouette in side view.
 for(let i=-2;i<=2;i++){
  const j='TailFeather'+(i+2),g=Math.abs(i),sg=i<0?-1:1,far=g===2;
  const make=(st,L,highlight)=>plumage(j,L,far?.133:g?.153:.174,{st,turn:sg,curl:g?-.098:.008,drop:.030,depth:far?.058:g?.068:.078,z:(2-g)*.020,y:g*-.018,root:P.coal,mid:['#523752','#45324e',P.plum][g],glint:['#6c4a69',P.mulberry,P.plum][g],tip:P.coal,shaft:highlight});
  if(far)make([1,3],.839,null);
  else if(g){make([1,1],1.072,P.aubergine);make([2,3],1.211,P.silk);}
  else {make([1,1],1.32,P.silk);make([2,2],1.49,'#835b7e');make([3,3],1.66,'#976c94');}
 }
 for(let i=0;i<3;i++){const j='TailCovert'+i;plumage(j,.43+(i===1?.12:0),.145,{turn:i===0?-1:1,curl:i===1?0:-.07,drop:.018,depth:.040,z:.013,root:P.coal,mid:i===1?P.mulberry:P.plum,glint:P.aubergine,tip:P.ink});}
 existed.add(rig);return rig;
}
