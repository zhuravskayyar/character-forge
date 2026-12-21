/*
   Vovkulaka #40 R13 • ash-skin ritual hunter, three-view sculpt, original Ukrainian folkloric design.
   All forms are true occupied local cubic cells. The 16 Forge joints and
   their animation are unchanged; no static faceted skins, tubes, or images.
   Bone/cloth are model materials, not emissive pseudo-VFX or game changes.
 */
import {voxelPart} from './voxel.js?forgeRev=bc8eeb99b065d868dbed&v=r9-claws';
const m={
 skin:'#747174', skinLite:'#8b878a', skinLow:'#656164', skinShade:'#514e52',
 skinMid:'#807c7f', tendon:'#969294', skinWarm:'#827577', scar:'#968084',
 coal:'#262831', shadow:'#30333D', ash:'#363B46', coat:'#404751', slate:'#4B535E',
 fur:'#5C6470', frosted:'#727783', eyeRim:'#272932', nose:'#252128', noseWet:'#66545B',
 umber:'#3A302F', bark:'#4C3B37', hide:'#5D4941', leather:'#726057', thread:'#9D8064',
 linen:'#93816B', linenHi:'#B6A088', yew:'#7F403F', ox:'#683036', red:'#8C3D40',
 blood:'#A7534A', cherry:'#57292F', clay:'#7B534D', oldbone:'#CFBA9B', lightbone:'#E3D2B4',
 bonedark:'#A99379', gum:'#532F36', tongue:'#844754', black:'#28242B',
 amber:[.68,.321,.060,.16], gold:[.79,.420,.087,.23], redEye:[.94,.232,.163,.50], pupil:'#302528',
};
const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)),abs=Math.abs,lerp=(a,b,f)=>a+(b-a)*f;
const frac=x=>x-Math.floor(x);
const row=(u,rows)=>{if(u<rows[0][0]||u>rows.at(-1)[0])return null;for(let i=1;i<rows.length;i++){if(u>rows[i][0])continue;let a=rows[i-1],b=rows[i],p=(u-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>lerp(v,b[j+1],p));}return rows.at(-1).slice(1)};
function hull(x,y,z,rows,k=2.65){let q=row(y,rows);if(!q)return null;let [w,d,zc=0,xc=0]=q;
 let u=(x-xc)/w,v=(z-zc)/d;
 return abs(u)**k+abs(v)**k<=1?{u,v,w,d,zc,xc}:null;
}
const skinTone=(u,v,x,y,z)=>{
 const a=abs(u), broad=.56*Math.sin(y*3.1+x*1.6)+.44*Math.sin(z*3.9-x*.72);
 if(v<-.72)return a>.79?'skin':'skinLow';
 if(a>.89)return 'skinLow';
 if(v>.72)return broad>.44?'skinMid':'skin';
 return (v>.19||a<.54&&broad>.26)?'skin':'skinLow';
};
const spin=(u,r)=>Math.max(0,1-(u/r)**2)**2;
// Broad chest and full traps supported by a tapered waist. The angular
// muscle lobes below are baked into the voxel occupancy, not attached shells.
const chestRows=[
 [-.31,.565,.487,-.043],[-.12,.668,.526,-.035],[.21,.647,.526,-.022],
 [.52,.714,.559,-.037],[.82,.863,.628,-.058],[1.10,1.036,.703,-.073],
 [1.37,1.228,.768,-.087],[1.59,1.398,.791,-.118],[1.79,1.517,.805,-.135],
 [1.97,1.576,.773,-.159],[2.12,1.488,.700,-.181],[2.25,1.224,.622,-.120],
 [2.41,.822,.525,-.017],[2.57,.553,.413,.094],[2.69,.363,.338,.145]
];
const maneRows=[
 [.78,.147,.175,-.703],[.98,.271,.230,-.770],[1.21,.450,.317,-.821],
 [1.48,.610,.373,-.860],[1.73,.685,.387,-.855],[2.01,.700,.416,-.759],
 [2.23,.600,.421,-.643],[2.44,.465,.356,-.465],[2.63,.346,.290,-.298],
 [2.73,.263,.240,-.213]
];
function upper(rank,x,y,z){
 const ax=abs(x),clav=2.267-.218*ax;
 const pec=spin(ax-.660,.655)*spin(y-(1.732+.149*ax),.423);
 const trap=spin(ax-.661,.722)*spin(y-clav,.342);
 const blade=spin(ax-.749,.642)*spin(y-(1.903-.241*ax),.614);
 const serratus=spin(ax-.800,.481)*spin(y-1.10,.571);
 const abdomen=x>.03?.025:-.015;
 const seg0=spin(y-.41+abdomen,.178),seg1=spin(y-.705+abdomen,.178),
       seg2=spin(y-.994+abdomen,.197),seg3=spin(y-1.260+abdomen,.185);
 const rectus=spin(ax-(.213+.063*clamp(y)),.205)*(seg0*.067+seg1*.086+seg2*.109+seg3*.071);
 const oblique=spin(ax-.547,.286)*spin(y-.859,.580);
 const rib=serratus*(.50+.50*Math.cos((y+.40*ax)*17.44+.25))**2;
 const front=.238*pec+.088*trap+.055*rib+rectus+.084*oblique;
 const rear=.141*blade+.087*trap;
 // Long, irregular backward-facing strands; each channel profiles a
 // different sweep. Under the tips, a continuous dense nape supports them.
 if(z<-.15&&y>.79){
  const u=x+.072*Math.sin(y*4.8)-(rank===3?.041*clamp(y-1.55):0);
  const lane=u*10.4+1.62*y+.75*z,k=(Math.cos(lane*6.283)*.5+.5)**2;
  const taperedDrop=.054*storm(y*2.35+z*.94)+.111*k-.029;
  const m0=hull(u,y,z+taperedDrop,maneRows,2.52);
  if(m0){
   if(m0.v<-.63&&k>.54)return rank>1&&abs(u)>.198&&y>1.92?'fur':'coat';
   if(m0.v<-.44)return 'ash';
   return m0.u>.58?'coat':'shadow';
  }
 }
 const b=hull(x,y,z-(z>-.024?front:-rear),chestRows,2.58);
 if(!b)return null;const {u,v}=b;
 if(v>.61&&x>.245&&y>.56&&y<2.10){
  // Three matte, tapered red streaks rake down across the left pec.
  // They're flesh/paint cells on the sculpt, with no additive glow.
  const wave=y-(.514+1.182*x+.060*Math.sin(x*5.2));
  for(let i=0;i<3;i++){
   const off=i*.249,from=.245-i*.023,to=1.173+i*.042;
   if(x<from||x>to)continue;
   const f=(x-from)/(to-from),weight=.052+.046*Math.sin(Math.PI*f)**.77;
   if(abs(wave-off)<weight) return wave>off+.019?'ox':rank===3&&f>.38&&f<.76?'blood':'red';
  }
 }
 // The sternum remains narrow under the heavy bilateral pectorals.
 if(v>.71&&ax<.094&&y>.58&&y<1.78)return 'skinShade';
 if(v>.73&&rectus>.026)return rectus>.056?'skinMid':'skin';
 if(v>.75&&y>.44&&y<1.36&&ax<.396&&ax>.105&&rectus<.022)return 'skinLow';
 if(v>.73&&pec>.16&&y<1.62+.15*ax)return 'skinShade';
 if(v>.79&&pec>.31&&y>1.64+.115*ax)return 'skinMid';
 if(v>.63&&ax>.38&&ax<1.265&&abs(y-(clav-.167))<.055)return 'skinLite';
 if(v<-.70&&blade>.53&&ax>.36&&ax<1.235)return z<-.92?'skin':'skinLow';
 if(v>.60&&v<.87&&serratus>.22&&rib<.096&&ax>.625&&y<1.34)return 'skinShade';
 return skinTone(u,v,x,y,z);
}

const hipRows=[
 [-.515,.60,.415,.052],[-.31,.930,.545,.039],[-.04,.987,.589,.015],[.22,.888,.582,.012],[.43,.769,.523,-.025],[.57,.644,.468,-.037]
];
function lower(rank,x,y,z){
 const u=hull(x,y,z,hipRows);let ax=abs(x),t=frac(x*6+y*7);
 if(y>.10&&y<.384&&ax<.999&&z>-.617+.135*clamp(ax)**2&&z<.621-.123*clamp(ax)**2){
   if(y<.157||y>.324)return vShade(z,'cherry','ox');
   if(z>.45&&abs(x+.52)<.109&&y>.219&&y<.306)return 'oldbone';
   return t>.69?'blood':'red';
 }
 if(y>.101&&y<.365&&x>=-.411&&x<=.092&&z>.518&&z<.671-(abs(x+.19)*.13)){
   return y>.298?'blood':x>-.18?'red':'ox';
 }
 const hang=(x<0?-1:1);
 const hem=hang<0?(-.86-(rank===3?.12:.03)):-.681;
 const width=hang<0?.248:.195, center=hang<0?-.295:.267;
 if(y<.17&&y>hem+.17*clamp(abs(x-center)/width)&&abs(x-center+(y*.10*hang))<width*(.72+(y-hem)*.35)&&z> .504+.025*y&&z<.627-.05*y){
   if(y<hem+.16||abs(x-center)>.184)return 'cherry';
   return frac(y*8+x*5)>.74?'blood':'ox';
 }
 if(u){if(y>.372)return skinTone(u.u,u.v,x,y,z);if(y<-.03&&u.v>.67)return 'hide';return u.v<-.40?'umber':'bark';}
 return null;
}
const vShade=(z,back,fore)=>z<-.22?back:fore;
function tail(rank,x,y,z){
 const p=row(-z,[[-.204,.215,.233,.014],[0,.284,.290,-.018],[.30,.322,.310,-.16],
 [.58,.327,.330,-.335],[.84,.325,.328,-.521],[1.10,.315,.312,-.736],
 [1.34,.290,.294,-.953],[1.58,.263,.300,-1.167],[1.82,.212,.264,-1.383],
 [2.08,.165,.187,-1.537],[2.27,.101,.116,-1.641],[2.43,.047,.061,-1.76]]);
 if(!p)return null;
 const [w,h,cy]=p,t=clamp(-z/2.39),cx=.178*t*t-.055*Math.sin(t*7.3);
 const ridge=(Math.cos(x*42-y*31+z*13)*.5+.5)**3;
 const u=abs(x-cx)/(w+.043*ridge),v=(y-cy)/Math.max(.06,h+.039*ridge);
 if(u**2.38+abs(v)**2.4>1.)return null;
 if(t<.09&&v>.66)return 'skinLow';
 if(v>.38&&ridge>.58)return 'coat';
 if(t>.79||v<-.52)return 'coal';
 return v>.23?'ash':'shadow';
}

// Frontal wedge, amber eyes hooded by structured brows and cheek bones.
// The muzzle tapers down toward the nose, so profile remains lupine rather
// than the former long horizontal rectangular snout. The jaw is independent.
const storm=x=>.5*Math.sin(x*11.3)+.29*Math.sin(x*17.9)+.21*Math.sin(x*25.1);
const skullRows=[[.145,.332,.405,-.117],[.31,.420,.520,-.135],[.56,.566,.624,-.108],
 [.79,.684,.728,-.108],[1.04,.748,.746,-.100],[1.29,.733,.711,-.137],
 [1.54,.652,.596,-.229],[1.74,.545,.493,-.300],[1.91,.400,.391,-.351],
 [2.05,.260,.313,-.408],[2.128,.164,.251,-.432]];
const scalpRows=[
 [.41,.170,.391,-.707],[.63,.336,.494,-.709],[.84,.501,.630,-.664],
 [1.08,.661,.673,-.612],[1.30,.683,.724,-.562],[1.49,.645,.737,-.550],
 [1.67,.577,.706,-.570],[1.82,.496,.659,-.606],[1.96,.396,.605,-.644],
 [2.08,.298,.511,-.676],[2.181,.175,.369,-.687],[2.238,.066,.213,-.688]
];
function headRaw(r,x,y,z){
 const ax=abs(x);
 const mZ=row(z,[[.20,.493,.490,1.177],[.57,.438,.451,1.082],[.88,.355,.429,.946],
    [1.093,.285,.411,.856],[1.27,.232,.405,.802],[1.42,.225,.431,.748],[1.58,.155,.492,.664]]);
 if(mZ){
  const [w,lo,hi]=mZ,f=clamp((y-lo)/Math.max(.05,hi-lo));
  if(ax<w-.050*abs(2*f-1)&&y>=lo&&y<hi-.095*(ax/w)**2){
   if(z>1.385&&ax<.223&&y>.497&&y<.750)
      return z>1.513&&y>.621&&ax<.100?'noseWet':'nose';
   if(y<lo+.057)return 'black';
   if(z<.83&&y>1.025&&ax<.211)return 'skinShade';
   return f>.66?'skinLite':ax>w*.65?'skinMid':'skin';
  }
  for(const nail of [[.91,.186,.048],[1.097,.165,.058],[1.304,.127,.067]]){
   const [center,x0,sz]=nail;
   if(abs(z-center)<sz&&abs(ax-x0)<sz*.74&&y>lo-.114&&y<lo+.013)return ax>x0+.021?'gum':'bonedark';
  }
 }
 const ear=row(y,[[1.42,.487,.218,.204,-.182],[1.60,.537,.206,.188,-.223],
   [1.81,.606,.169,.158,-.257],[2.01,.672,.129,.125,-.300],[2.18,.736,.089,.092,-.356],
   [2.30,.787,.054,.054,-.394],[2.355,.812,.025,.025,-.416]]);
 if(ear){
  const [c,w,d,m]=ear,u=(ax-c)/w,v=(z-m)/d,edge=abs(u),notch=r===3&&x<0&&y>2.147&&y<2.23&&u>.30;
  // A true recessed inner shell; lit skin trace, dark back, pointed tip.
  if(!notch&&edge+abs(v)*.72<1.026&&abs(v)<1){
    if(edge>.59&&v>.22)return 'skinLite';
    if(v>.52&&edge<.56&&y<2.22)return null;
    if(v>.31&&edge<.55)return 'coal';
    return v>.19?'skinMid':'skinLow';
  }
 }
 const crown=clamp((y-.58)/1.66);
 const sweep=clamp((-z-.17)/1.17);
 const lane=abs(x-.053*Math.sin(y*4.8))*(10.6+1.8*crown)+1.22*y+2.49*z;
 const thread=(.5+.5*Math.cos(lane*6.283))**3;
 const lead=.033*storm(ax*2.12+y*1.95)+(.067+.089*sweep)*thread;
 // Stepped coarsened locks flow backwards between and behind the ears
 // rather than extending as a spherical shag halo around the entire jaw.
 if(z<.36+Math.max(0,y-1.32)*.36){
  const u=x-(r===3?.035*Math.sin((y-.63)*2.1):0), h=hull(u,y,z+lead,scalpRows,2.44);
  if(h&&!(z>.18&&y<1.298+.59*ax)){
   if(h.v<-.51&&thread>.54)return 'coat';
   if(h.v>.37&&y>1.54&&thread>.66)return r>1?'coat':'ash';
   if(h.v<-.32)return 'ash';
   return y>1.55?'shadow':'coal';
  }
 }
 const base=hull(x,y,z,skullRows,2.42);
 // Slight diagonal of the hidden eye under the mask. V-shaped recess and
 // bright, tiny amber iris is consistent at all ranks of the reference.
 const eyeY=1.041+.492*(ax-.329)+.006*(x>0);
 const laneWidth=.049+.018*Math.sin(Math.PI*clamp((ax-.305)/.221));
 const front=.733-.73*clamp(ax-.385,0,.4);
 if(ax>.289&&ax<.573&&y>eyeY-laneWidth-.028&&y<eyeY+laneWidth*.48
     &&z>front-.194&&z<front){
   if(ax<.341||ax>.513||y>eyeY-.016||y<eyeY-.070)return 'eyeRim';
   if(ax>.402&&ax<.454&&y>eyeY-.047)return 'pupil';
   return ax>.367&&ax<.452?'gold':'amber';
 }
 if(!base)return null;
 const {u,v}=base;
 if(v>.51&&ax>.251&&ax<.680&&y>eyeY+laneWidth*.14&&y<eyeY+.170)return z>.47?'eyeRim':'skinShade';
 if(v>.62&&ax>.335&&ax<.649&&y>.666&&y<.956)return y>.788?'skinMid':'skinLow';
 if(v>.74&&ax<.292&&y<1.15&&y>.88)return 'skinMid';
 return skinTone(u,v,x,y,z);
}
// Keep only attached strand pixels at the rear tip. Removing true isolated
// single cells leaves the coarse stepped profile instead of floating dots.
function head(r,x,y,z){
 const m0=headRaw(r,x,y,z),d=.061;
 if(m0==='coat'&&z<-.995&&![
  [x+d,y,z],[x-d,y,z],[x,y+d,z],[x,y-d,z],[x,y,z+d],[x,y,z-d]
 ].some(p=>headRaw(r,...p)))return null;
 return m0;
}
function jaw(r,x,y,z){
 const p=row(z,[[-.36,.355,-.174,.201],[-.11,.396,-.229,.149],[.16,.360,-.254,.111],
  [.40,.280,-.237,.103],[.64,.221,-.211,.086],[.87,.184,-.163,.074],
  [1.045,.158,-.129,.050],[1.137,.098,-.087,.031]]);
 if(!p)return null;const [w,lo,hi]=p,ax=abs(x);
 if(ax>w-.032*abs(y+.12)||y<lo+.046*(ax/w)**1.5||y>hi+.022)return null;
 if(z>.19&&z<.97&&y>hi-.064){
  if(ax<.118&&z<.77&&y>hi-.047)return 'tongue';
  if(ax>w*.41&&ax<w*.62&&y>hi-.025&&frac(z/.193)>.74&&z>.411)return 'bonedark';
  if(ax>w*.75)return 'black';
  return 'gum';
 }
 return y<lo+.092?z>.21?'skinMid':'skinLow':ax>w*.67?'skin':'black';
}

// Trapezius and pec stay in the shared torso skin. The lateral deltoid
// tapers diagonally into the humerus rather than forming a round pauldron.
// Anterior biceps and posterior triceps have different longitudinal profiles.
function upperArm(r,s,x,y,z){
 const t=-y, out=x*s, sh=clamp(1-abs(y+.14)/.57), belly=clamp(1-abs(y+.55)/.48);
 const taper=.035*s*(sh-.3*belly);
 const front=.048*belly*clamp((z+.07)/.26), back=.054*belly*clamp((-.035-z)/.20);
 const p=hull(x-taper,y,z-front+back,[[-1.16,.286,.289,.039],[-.97,.337,.309,.046],[-.787,.361,.337,.049],
 [-.53,.406,.368,.061],[-.295,.453,.418,.046],[-.10,.501,.463,.040],[.09,.493,.450,.019],
 [.269,.384,.357,.006],[.382,.226,.229,.003]],2.44);
 if(!p)return null;
 // Pattern follows the long axis, while front/dorsal surfaces show
 // broad muscle planes rather than a bright stripe all around the joint.
 const line=out-.11+.18*(y+.45), f=p.v, wide=abs(line)<.10+.043*belly;
 if(r>1&&s<0&&y<-.18&&y>-.52&&f<-.25&&out>.30&&out<.43&&abs(y+.35+.36*(z+.05))<.085)
    return r===3?'red':'ox';
 if(f<-.68&&y<-.62&&y>-.955&&abs(x+.075*s)<.107+.027*storm(z+y))return f<-.84?'ash':'coat';
 if(f>.53&&y<-.26&&y>-.74&&wide)return f>.85?'skinLite':'skinMid';
 if(f>.67&&y<-.82&&y>-.976&&wide)return 'tendon';
 if(f<-.28&&p.u*s>.66&&t>.13&&t<.62)return 'skinShade';
 return skinTone(p.u,p.v,x,y,z);
}
const handRows=[
 [-2.008,.350,.121,.113],[-1.972,.405,.159,.128],[-1.888,.430,.185,.126],
 [-1.780,.415,.213,.120],[-1.652,.348,.237,.090],[-1.529,.278,.218,.065],
 [-1.425,.255,.231,.047],[-1.19,.281,.266,.035],[-.93,.305,.282,.039],
 [-.63,.362,.329,.074],[-.37,.342,.308,.073],[-.11,.320,.294,.041],[.15,.282,.277,.026],
 [.321,.198,.205,.018]
];
// At this scale a fingertip still needs more than a one-voxel silhouette.
// These axes preserve palm/grip orientation and mirror by hand, not rank.
const digitForm=[
 {base:-.307,tip:-.378,dy:.049,dz:-.024},
 {base:-.105,tip:-.134,dy:-.008,dz:.008},
 {base: .110,tip: .127,dy:-.017,dz:.017},
 {base: .319,tip: .383,dy:.023,dz:-.008}
];
const fingerRows=[
 [-2.394,.048,.062,.390],[-2.333,.062,.078,.338],[-2.260,.072,.088,.279],
 [-2.178,.067,.088,.244],[-2.125,.074,.101,.207],[-2.035,.083,.110,.178],
 [-1.955,.088,.117,.148],[-1.858,.089,.129,.125],[-1.820,.071,.103,.119]
];
const nailRows=[
 [-2.514,.026,.043,.500],[-2.476,.033,.053,.541],[-2.440,.042,.058,.562],
 [-2.392,.048,.061,.559],[-2.336,.052,.065,.515],[-2.294,.058,.078,.453],
 [-2.254,.058,.054,.394],[-2.222,.042,.036,.365]
];
function digitX(d,y){
 const a=clamp((-1.87-y)/.55);
 return lerp(d.base,d.tip,a*(1.38-.38*a));
}
function lowerArm(r,s,x,y,z){
 // Digits part just below the knuckles instead of sharing the forearm hull.
 // An arched first phalanx, narrower flex crease and broad nail bed are read
 // before the four hooked tips. Ivory appears only past each nail root.
 for(let i=0;i<4;i++){
  const d=digitForm[i],f=y-d.dy,cx=s*digitX(d,f),dx=abs(x-cx);
  if(dx>.109)continue;
  const tip=row(f,nailRows);
  if(tip){
   const [w,h,az]=tip,zc=az+d.dz,dv=z-zc;
   if((dx/w)**2.1+(abs(dv)/h)**2.45<=1){
    if(f> -2.303)return dv>-.02?'black':'skinLow';
    if(f> -2.365)return dv>.017?'coal':'black';
    return f<-2.445||dv>.028?'black':'nose';
   }
  }
  const b=row(f,fingerRows);
  if(!b)continue;
  const [w,h,az]=b,zc=az+d.dz*.72,v=(z-zc)/h,u=(x-cx)/w;
  if(abs(u)**2.6+abs(v)**2.3<=1){
   if(v>.43&&f>-2.31&&f< -2.24)return 'skinShade';
   if(v>.52&&f>-2.161&&f< -2.116)return 'skinMid';
   if(v>.66&&abs(u)<.55&&f>-2.105&&f< -1.901)return 'tendon';
   return v>.48?'skinLite':v<-.37?'skinShade':'skinMid';
  }
 }
 // The thumb is short and inward-curled. Its pad and dark nail bed do not
 // make a fifth ivory talon or imply a claw sprouting from the wrist wrap.
 const thumb=row(y,[[-2.102,.045,.055,.319,-.487],[-2.043,.062,.081,.303,-.499],
  [-1.972,.081,.108,.247,-.470],[-1.878,.102,.136,.183,-.412],
  [-1.775,.110,.144,.146,-.350],[-1.691,.089,.122,.138,-.293]]);
 if(thumb){
  const [w,h,zc,xc]=thumb,dv=(z-zc)/h,dx=(x-s*xc)/w;
  if(abs(dx)**2.5+abs(dv)**2.3<1)return y<-2.056&&dv>.1?'skinShade':dv>.63?'skinLite':dv<-.53?'skinShade':'skinMid';
 }
 const b=hull(x,y,z,handRows,2.50);
 if(!b)return null;const {u,v}=b;
 const winding=y-.116*clamp(u,-1,1)-.087*v;
 if(winding<-(r===3?1.005:r===2?1.099:1.174)&&winding>-1.485){
  const band=frac((winding+.8)/.159);
  if(band>.84)return abs(u)>.66?'umber':'cherry';
  // Copper-toned stitch, not a row of ivory projections on the wrist.
  if(r===3&&v>.83&&abs(u)<.36&&y< -1.02&&y>-1.46)return frac(y/.152)>.76?'clay':'ox';
  return v>.48?'blood':v<-.52?'cherry':'red';
 }
 if(y>-.54&&y<.017&&v<-.72&&abs(x+s*.045)<.125+.029*storm(y+z*.5))return v<-.88?'ash':'coat';
 if(y<-1.65&&v>.60){
  const a=clamp((-1.62-y)/.35),at=digitForm.some(d=>abs(x-s*d.base*a)<.035);
  if(at)return y<-1.941?'skinMid':'tendon';
 }
 if(y>-.945&&y<-.542&&v>.72&&abs(x+.06*s)<.046)return 'skinLite';
 return skinTone(u,v,x,y,z);
}

const hipChain=[
 [-1.12,.280,.287,.166],[-.917,.323,.343,.147],[-.753,.377,.400,.096],
 [-.52,.430,.457,.011],[-.23,.477,.463,-.058],[.068,.474,.423,-.097],[.244,.358,.355,-.124]
];
function thigh(r,s,x,y,z){
 const b=hull(x+s*(y<-.62?.023:0),y,z,hipChain,2.44);if(!b)return null;
 const {u,v}=b,hem=-.525+.105*storm(x*1.32+z*.75);
 if(y>hem){if(y<hem+.098)return u*s>.42?'leather':'umber';return v>.48?'hide':'bark';}
 if(v>.77&&y<-.714&&abs(u+s*.14)<.63)return y<-.960?'skinMid':'skinLite';
 if(v<-.72&&y>-.895)return 'skinShade';
 return skinTone(u,v,x,y,z);
}
const ankleChain=[
 [-1.733,.164,.161,-.134],[-1.55,.195,.184,-.146],[-1.324,.215,.194,-.228],
 [-1.106,.227,.211,-.284],[-.932,.250,.241,-.251],[-.722,.271,.272,-.143],
 [-.523,.316,.337,.016],[-.351,.362,.369,.134],[-.147,.340,.354,.152],
 [.098,.309,.310,.125],[.292,.201,.233,.070]
];
function shin(r,s,x,y,z){
 const b=hull(x,y,z,ankleChain,2.44);if(!b)return null;
 const {u,v}=b,a=y+.067*u-.092*v;
 if(r>=2&&a>-.575&&a<-.372&&(frac(a*9.5+z*.25)>.36))return s<0&&r===3?'ox':v>.26?'linenHi':'hide';
 if(v<-.70&&y>-1.302&&y<-.998&&abs(x-.07*s)< .111+.022*storm(y+z))return v<-.89?'ash':'coat';
 if(v>.73&&y>-1.469&&y<-.722&&abs(x+.025*s)<.062)return 'tendon';
 if(v>.68&&y>-.383&&y<-.20)return 'skinLite';
 return skinTone(u,v,x,y,z);
}
function paw(r,s,x,y,z){
 const b=hull(x,y,z,[
  [-.708,.307,.251,.255],[-.623,.371,.427,.279],[-.47,.374,.397,.263],
  [-.261,.323,.325,.139],[-.06,.244,.237,-.043],[.182,.215,.206,-.160],[.359,.167,.172,-.198]
 ],2.40);
 for(let i=0;i<4;i++){
   const k=i-1.5,edge=abs(k)/1.50,c=k*.206+.019*s,center=.656-.066*edge-.026*(k*s<0);
   const length=.302-.021*edge, y0=-.541-.022*(1-edge);
   const sh=(z-center)/length,spread=c+.030*k*clamp(sh);
   if(y>-.703&&y<-.344&&(abs(x-spread)/(.091-.010*edge))**2.25+abs(sh)**2.4+(abs(y-y0)/(.171-.020*edge))**2.26<1){
    if(y>-.475&&z>center-.055&&z<center+.142)return 'skinLite';
    return z>center+.07?'skinWarm':'skin';
   }
   const t=1.124-.092*edge-.022*(k*s<0),l=t-.172,g=(z-l)/.172;
   if(g>0&&g<1&&abs(x-(c+.029*k))<(.051-.030*g)&&y>-.662+.026*g&&y<-.468-.126*g)
    return g>.54?'black':z<l+.062?'coal':'nose';
 }
 if(!b)return null;
 if(y>-.49&&z>-.21&&z<.308&&abs(x+.047*s)<.055&&b.v>.62)return 'tendon';
 if(y<-.522)return vShade(z,'skinShade','skinLow');
 return skinTone(b.u,b.v,x,y,z);
}

const M0=.076,M1=.083,M2=.061;
export function vovkulakaCellDefinitions(rank){
 if(![1,2,3].includes(rank))throw RangeError('Vovkulaka rank must be 1–3');
 const out=[];
 const def=(joint,label,cell,lo,hi,F)=>out.push({joint,label,cell,bounds:[lo,hi],materials:m,fill:F,maxMerge:10,deformYBelow:joint.endsWith('LowerArm')?-1.27:null});
 def('UpperTorso','sculpted pecs, segmented abs, ritual markings and sweeping ruff',M0,[-1.72,-.34,-1.67],[1.72,2.799,1.175],(x,y,z)=>upper(rank,x,y,z));
 def('LowerTorso','pelvis, hanging sash, waistband',M0,[-1.23,-1.058,-.82],[1.23,.613,.905],(x,y,z)=>lower(rank,x,y,z));
 def('Tail','asymmetric layered wolf tail',M1,[-.67,-1.89,-2.49],[.72,.42,.214],(x,y,z)=>tail(rank,x,y,z));
 def('Head','wedged wolf face, sunken amber eyes and swept scales of hair',M2,[-1.21,.14,-1.53],[1.21,2.62,1.625],(x,y,z)=>head(rank,x,y,z));
 def('WolfJaw','hinged tapered chin with concealed fangs',M2,[-.52,-.35,-.43],[.52,.31,1.188],(x,y,z)=>jaw(rank,x,y,z));
 for(let S of ['R','L']){const s=S==='R'?-1:1;
  def(S+'UpperArm',S+' sloping deltoid and connected shoulder collar',M1,[-.78,-1.22,-.62],[.78,.74,.62],(x,y,z)=>upperArm(rank,s,x,y,z));
  def(S+'LowerArm',S+' forearm, articulated-looking palm and four distinct nail tips',.045,[-.70,-2.62,-.48],[.70,.40,.69],(x,y,z)=>lowerArm(rank,s,x,y,z));
  def(S+'UpperLeg',S+' forward stifle, hamstring and torn trousers',M1,[-.64,-1.16,-.64],[.64,.302,.71],(x,y,z)=>thigh(rank,s,x,y,z));
  def(S+'LowerLeg',S+' high rear hock, narrowing metatarsal',M1,[-.49,-1.78,-.60],[.49,.33,.68],(x,y,z)=>shin(rank,s,x,y,z));
  def(S+'Foot',S+' narrow metatarsal pad and four individual clawed toes',M2,[-.62,-.77,-.48],[.62,.42,1.151],(x,y,z)=>paw(rank,s,x,y,z));
 }
 return out;
}
const partsCache=new Map;
export function vovkulakaModelParts(rank){
 if(!partsCache.has(rank))partsCache.set(rank,vovkulakaCellDefinitions(rank).map(({joint,label,...spec})=>({joint,label,part:voxelPart(spec)})));
 return partsCache.get(rank);
}
// Compatibility for Forge's cuboid model reader. Greedy chunks tile the
// exact same true occupancy without overlap, and retain every carved silhouette.
const boxCache=new Map;
export function fitBoxes(spec,rank){const d=spec.cell,[[x0,y0,z0],[x1,y1,z1]]=spec.bounds,lo=[x0,y0,z0].map(v=>Math.floor(v/d)),hi=[x1,y1,z1].map(v=>Math.ceil(v/d)),N=hi.map((v,i)=>v-lo[i]),[X,Y,Z]=N,ids=new Map,swatches=[];
 const grid=new Uint16Array(X*Y*Z),i=(x,y,z)=>(z*Y+y)*X+x;
 const output=[];
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
  const k=spec.fill((lo[0]+x+.5)*d,(lo[1]+y+.5)*d,(lo[2]+z+.5)*d);if(!k)continue;
  if(!ids.has(k)){swatches.push(k);ids.set(k,swatches.length);}
  grid[i(x,y,z)]=ids.get(k);
 }
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
  const a=grid[i(x,y,z)];if(!a)continue;let w=1,h=1,s=1;
  while(x+w<X&&grid[i(x+w,y,z)]===a)w++;
  hh:while(y+h<Y){for(let j=0;j<w;j++)if(grid[i(x+j,y+h,z)]!==a)break hh;h++;}
  ss:while(z+s<Z){for(let k=0;k<h;k++)for(let j=0;j<w;j++)if(grid[i(x+j,y+k,z+s)]!==a)break ss;s++;}
  for(let k=0;k<s;k++)for(let l=0;l<h;l++)grid.fill(0,i(x,y+l,z+k),i(x,y+l,z+k)+w);
  let mat=spec.materials[swatches[a-1]]??swatches[a-1],col=typeof mat==='string'?mat:'#'+mat.slice(0,3).map(v=>Math.round(255*v).toString(16).padStart(2,'0')).join(''),em=typeof mat==='string'?0:mat[3]||0;
  output.push({n:'R5_'+rank+'_'+spec.joint+'_'+output.length,j:spec.joint,c:[lo[0]+x+w*.5,lo[1]+y+h*.5,lo[2]+z+s*.5].map(v=>+(v*d).toFixed(5)),s:[w,h,s].map(v=>+(v*d).toFixed(5)),col,em,st:[rank,rank]});
 }
 return output;
}
export function sculptVovkulaka(baseModel){
 if(!baseModel?.joints?.length)throw TypeError('Existing Vovkulaka rig is required');
 let parts=[];
 for(let rank of [1,2,3]){if(!boxCache.has(rank))boxCache.set(rank,vovkulakaCellDefinitions(rank).flatMap(d=>fitBoxes(d,rank)));parts.push(...boxCache.get(rank));}
 return {...baseModel,parts,meta:{...baseModel.meta,vovkulakaArt:'R13-reference-ritual-hunter'}};
}
