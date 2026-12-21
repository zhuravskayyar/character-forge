import motion from '../mouse-bh-v2/motion.mjs?forgeRev=f121b7edebed8758caca';
import vfx from '../mouse-bh-v2/vfx.mjs?forgeRev=5f8480825ad8fe7b52aa';
import bountyTrigger from '../mouse-bh-v2/bounty-trigger.mjs?forgeRev=b2479132e35223873bec';
import bountyGold from '../mouse-bh-v2/bounty-gold.mjs?forgeRev=edfa08207e19820fb349';
import materialProfile from '../mouse-bh-v2/material-profile.mjs?forgeRev=22acba27a7d950c44324';
import materialShader from '../mouse-bh-v2/material-shader.mjs?forgeRev=4fae8197c487cd5abf66';
import demo from '../mouse-bh-v2/demo.mjs?forgeRev=6f172eb98476bfccd79c';
if(typeof window!=='undefined'&&typeof document!=='undefined'){
/* MOUSE_BOUNTY_ART_V7 — character-only sculpt, existing rig and contacts. */
;(function mouseBountyArt(){
 const hero='mouse', M=MODELS[hero],power=true;
 const ALL=[1,3], P=[];
 const dye={
  fur:['#636270','#6d6c7a','#747483','#7a7a89','#82818e'],
  muzzle:['#ab9b97','#b6a49c','#beab9f','#c4b1a3'],
  ear:['#95666c','#a57074','#ad777b','#b78080'],
  tail:['#905c64','#9d626a','#a97077','#ae767c'],
  olive:['#485244','#4e5948','#535d4d','#596351'],
  charcoal:['#292b32','#2c2e37','#33353e','#383943'],
  cloth:['#53382e','#5b3b2e','#624132','#694536'],
  leather:['#443129','#49362c','#503a30','#584031'],
  oat:['#a89578','#b9a587','#c6b392','#cbb797'],
  gold:['#a36b2e','#ad7431','#bb8136','#c48b3a','#cd9640'],
  copper:['#885a36','#98653d','#a77547','#b38651','#bea06a'],
  steel:['#596372','#626c7c','#7b8797','#a1adba','#b7bfc6']
 };
 const pitch=.047;
 // Use calm material bands rather than random contrast on every unit voxel.
 function tint(c,x,y,z){
  if(typeof c==='string')return c;
  const band=Math.floor((y+.22*z+.08*x)/7);
  const mid=(c.length-1)>>1;
  return c[Math.max(0,Math.min(c.length-1,mid+Math.max(-1,Math.min(1,band))))];
 }
 function add(n,j,c,s,col,st=ALL){P.push({n,j,c,s,col,st,em:0});}
 function ell(x,y,z,c,r){return ((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2;}
 function voxel(name,j,bounds,s,field,color,st=ALL){
  const [a,b]=bounds;
  for(let ix=a[0];ix<=b[0];ix++)for(let iy=a[1];iy<=b[1];iy++)for(let iz=a[2];iz<=b[2];iz++){
   const x=ix*s,y=iy*s,z=iz*s;
   if(!field(x,y,z))continue;
   if(field(x-s,y,z)&&field(x+s,y,z)&&field(x,y-s,z)&&field(x,y+s,z)&&field(x,y,z-s)&&field(x,y,z+s))continue;
   add(name,j,[x,y,z],[s*1.022,s*1.022,s*1.022],tint(color(x,y,z,ix,iy,iz),ix,iy,iz),st);
  }
 }
 function ball(name,j,c,r,shade,st=ALL,s=pitch){
  const lo=c.map((v,i)=>Math.floor((v-r[i])/s)),hi=c.map((v,i)=>Math.ceil((v+r[i])/s));
  voxel(name,j,[lo,hi],s,(x,y,z)=>ell(x,y,z,c,r)<=1,typeof shade==='function'?shade:()=>shade,st);
 }
 function grid(name,j,w,h,p,th,field,palette,st=ALL,s=pitch){
  for(let x=-w;x<=w;x++)for(let y=-h;y<=h;y++){
   if(!field(x,y))continue;
   add(name,j,p(x*s,y*s),[s*1.04,s*1.04,th],tint(palette(x,y),x,y,5),st);
  }
 }
 function stitch(ix,iy,m=7){
  const u=Math.abs(ix+1);
  return u<5&&iy>=2&&iy===3+u;
 }

 // Same skull topology as the reference: broad cheeks and a tapered mouse muzzle.
 voxel('fur head','Head',[[-13,-8,-11],[13,13,16]],pitch,(x,y,z)=>{
  const core=ell(x,y,z,[0,.09,-.02],[.555,.461,.482])<1;
  const cheek=ell(Math.abs(x),y,z,[.27,-.11,.26],[.255,.208,.27])<1;
  const eyeSocket=ell(Math.abs(x),y,z,[.280,.083,.46],[.183,.145,.16])<1;
  return (core||cheek)&&!eyeSocket;
 },(x,y,z)=>y<-.048&&z>.25?dye.muzzle:y>.24&&z<.22?dye.fur.slice(2):dye.fur);
 ball('muzzle','Head',[0,-.153,.402],[.295,.142,.25],(x,y,z)=>y<-.15?dye.muzzle:dye.fur.slice(2),[1,1]);
 ball('chin','Jaw',[0,-.017,.079],[.218,.085,.19],dye.muzzle,[1,1],.040);
 ball('rose nose','Head',[0,-.086,.648],[.101,.066,.059],dye.ear.slice(2),[1,1],.033);
 for(const k of [-1,1]){
  const n=k>0?'L':'R';
  for(let i=0;i<8;i++){
   const u=i/7, x=k*(.035+.202*u);
   add('half smile','Head',[x,-.232+.076*u*u,.546-.093*u*u],[.035,.023,.024],i<3?'#46282b':'#352229',[1,1]);
  }
  add('teeth','Head',[.031*k,-.234,.567],[.036,.025,.024],'#f4dbc4',[1,1]);
  for(let whisk=0;whisk<3;whisk++)for(let i=0;i<10;i++){
   const u=i/9;
   add('fine whisker','Head',[k*(.235+.322*u),-.113+.026*whisk+(.028-.034*whisk)*u,.556+.043*u],[.037,.010,.013],whisk%2?'#c9b3a5':'#e2cbba',[1,1]);
  }
  const eye='Eye'+n, ear='Ear'+n;
  // Eyes share one gaze; upper slanted lids are drawn separately from the iris.
  grid('amber eye',eye,5,4,(x,y)=>[x,y+.038,.068-.31*x*k],.039,
   (i,j)=>Math.hypot(i/5.15,(j+.22*i*k)/3.3)<1.02,
   (i,j)=>{
    if(j>2.1-.13*i*k)return '#49333b';
    if(Math.hypot((i+.7*k)/2.55,(j+.16)/3)<1) {
     if(i===0&&j===1)return '#ffe4ae';
     if(Math.abs(i+.8*k)<=.9&&j<1.6&&j>=-2)return '#221514';
     return j>0?'#96652e':'#c68938';
    }
    return j>0?'#95847e':'#c8af9e';
   },ALL,.034);
  for(let i=-5;i<=5;i++){
   const x=i*.033,y=.194-.014*i*k;
   add('fur eyebrow','Head',[k*.30+x,y,.499-.085*i*k/5],[.039,.028+.016*(1-Math.abs(i)/5),.036],'#4a3e48');
  }
  // Orbicular ears, all three stages maintain visible exposed pink ear cups.
  voxel('rounded ear',ear,[[-8,-7,-4],[8,11,5]],.045,
   (x,y,z)=>ell(x,y,z,[k*.035,.079,-.014],[.327,.375,.104])<1,
   (x,y,z)=>{
    const rim=Math.hypot((x-k*.035)/.327,(y-.079)/.375);
    return z>.015&&rim<.86?(rim<.68?dye.ear.slice(1):dye.ear.slice(0,2)):dye.fur;
   });
  // Cuffed forearms, bunched trousers and exposed toes. Native articulation.
  ball('sleeve',n+'UpperArm',[0,-.104,0],[.150,.197,.156],dye.leather);
  ball('sleeve turnover',n+'LowerArm',[0,-.090,0],[.122,.145,.129],
    (x,y,z)=>Math.abs(y+.12)<.061?dye.cloth:dye.fur);
  ball('paw',n+'Hand',[0,-.028,.005],[.118,.103,.119],dye.fur);
  for(let j=0;j<4;j++)ball('paw digit',n+'Hand',[(j-1.6)*.055,-.095,.055],[.037,.061-(j===0?.016:0),.043],dye.muzzle,ALL,.031);
  for(let r=1;r<=3;r++){
   const st=[r,r],c=r===1?dye.olive:r===2?dye.cloth:dye.charcoal;
   ball('gathered trousers',n+'UpperLeg',[.027*k,-.099,.015],[.238,.251,.232],c,st);
   ball('gaiter',n+'LowerLeg',[0,-.133,.008],[.124,.197,.13],(x,y,z)=>(y<-.18&&y>-.231)?r===3?dye.copper:dye.oat:c,st);
  }
  ball('grounded mouse foot',n+'Foot',[0,-.044,.078],[.139,.092,.203],dye.fur,ALL,.040);
  for(let j=0;j<4;j++)ball('foot toes',n+'Foot',[(j-1.5)*.064,-.074,.211+(j===0||j===3?-.021:0)],[.035,.049,.071],dye.ear.slice(1),ALL,.030);
 }
 for(let i=0;i<6;i++)ball('segmented tail','Tail'+i,[0,0,-.105],[.080-i*.007,.080-i*.007,.143],
  (x,y,z)=>z<-.17?dye.tail.slice(1):dye.tail,ALL,.029);

 // Cloth is sculpted across the real torso, not a cape billboard. Pattern follows hem.
 for(let r=1;r<=3;r++){
  const st=[r,r], dark=r===1?dye.leather:r===2?dye.cloth:dye.charcoal;
  ball('tailored torso','Body',[0,.246,.001],[.383,.333,.295],dark,st);
  ball('waist sash','Body',[0,.067,.002],[.385,.081,.303],dye.leather,st,.038);
  for(let x=-8;x<=8;x++)for(let y=0;y<13;y++){
   const u=x*.045,v=y*.041;
   if(Math.abs(u)>.40-.009*y)continue;
   const z=.287*Math.sqrt(Math.max(.04,1-(u/.445)**2));
   const cross=Math.abs(u+(.49-v)*.58-.11)<.047;
   if(cross||y===0||y===1){
    const c=cross?dye.leather:y===1?dye.copper:dye.leather;
    add('leather crossing belt','Body',[u,v,z+.048],[.050,.051,.056],tint(c,x,y,0),st);
   }
  }
  // The head wrap is a separate woven object: continuous dark selvedge,
  // broad diagonal fold, one clearly readable knot and two tapering tails.
  const saffron=r===3?'#bf782e':'#cc8c39', shade='#ad6d30',
    ridge='#e7ae56', hem='#5c3c2b', lining='#8b562b';
  voxel('scarf neck band','Head',[[-16,-12,-12],[16,-3,15]],.031,
   (x,y,z)=>{
    const yy=y+.276+.065*x, outline=(x/.475)**2+((z-.045)/.396)**2;
    return outline<1&&outline>.64&&yy>-.061&&yy<.048;
   },(x,y,z)=>y<-.306-.065*x?hem:y>-.246-.065*x?ridge:saffron,st);
  if(r>1)voxel('scarf folded muzzle','Head',[[-18,-14,0],[18,1,20]],.028,(x,y,z)=>{
   const u=Math.abs(x),v=u/.492,top=-.056+.038*v+.045*x,
    bottom=-.293+.074*v+.035*x,
    face=.338+.266*Math.sqrt(Math.max(0,1-v*v)),
    fold=.018*Math.cos((y-top)*36);
   return u<.492&&y>=bottom&&y<=top&&z>=face-.103&&z<face+.006+fold;
  },(x,y,z)=>{
   const v=Math.abs(x)/.492,top=-.056+.038*v+.045*x,dy=top-y;
   const lower=-.293+.074*v+.035*x;
   if(y-lower<.025)return hem;
   if(dy<.030)return ridge;
   if(Math.abs(dy-.092-.033*x)<.014)return shade;
   if(Math.abs(dy-.126-.033*x)<.011)return lining;
   return saffron;
  },st);
  const tie=[.39,-.249,.435];
  ball('scarf side knot','Head',tie,[.108,.083,.074],
   (x,y,z)=>x<.377?lining:y>-.239?ridge:saffron,st,.027);
  for(const [length,side] of [[.285,1],[.216,-1]]){
   const cells=14, q=.024;
   for(let i=0;i<cells;i++){
    const u=i/(cells-1), centerX=tie[0]+side*(.032+.121*u)+.022*Math.sin(u*Math.PI),
     centerY=tie[1]-length*u, centerZ=tie[2]+.052+.072*u-.026*u*u;
    const span=.023+.048*Math.sin(Math.PI*(.16+.84*u));
    for(let j=-Math.floor(span/q);j<=Math.floor(span/q);j++){
     const x=centerX+q*j,z=centerZ+.016*Math.cos(u*6+j*.61);
     const edge=i===cells-1||Math.abs(j*q)>.68*span;
     add('scarf hanging tail','Head',[x,centerY,z],[q*1.04,length/cells*1.16,.037],
      edge?hem:i>9?shade:j===0?ridge:saffron,st);
    }
   }
  }
  // Forward asymmetric shoulder mantle and wool fringe.
  for(let k=0;k<14;k++)for(let i=-10;i<=10;i++){
   const x=i*.047,v=k/13;
   if(i < -10+Math.floor(k*.33)||i>8-Math.floor(k*.23))continue;
   const y=.52-.14*v-.21*Math.abs(x),z=-.025+.324*v-.095*Math.abs(x);
   const hem=k>=12||i===-10+Math.floor(k*.33)||i===8-Math.floor(k*.23);
   const stitchColor=stitch(i,k);
   add('embroidered shoulder textile','Body',[x+.038,y,z],[.050,.055,.052],
    tint(hem?(r>1?dye.copper:dye.oat):stitchColor?dye.cloth:r===1?dye.oat:dye.gold,i,k,r),st);
  }
  const length=[.43,.59,.79][r-1];
  // The approved power form carries only the neck scarf, not a back mantle.
  if(!power)for(let i=-9;i<=9;i++)for(let k=0;k<16;k++){
   let x=i*.049,t=k/15;
   if(r===3&&t>.49&&Math.abs(i)<Math.floor(6*(t-.40)))continue;
   if(t>.72&&Math.abs(i)>8.9-3*t)continue;
   const hem=Math.abs(i)>=8||k===15||(r===3&&t>.5&&Math.abs(i)===Math.floor(6*(t-.40)));
   add('split woven mantle','Cape',[x,-length*t+.11,-.10-.22*t+.23*x*x],[.052,length/15+.006,.057],
    tint(hem?dye.copper:stitch(i,k,7)?r===1?dye.cloth:dye.copper:dark,i,k,r),st);
  }
  if(r===3){
   // Concave shell of overlapping plates, large only on one side at ★3.
   for(let band=0;band<3;band++)for(let i=-5;i<=5;i++)for(let j=-4;j<=7;j++){
    const u=i*.045,z=j*.041;
    const shape=(u/(.29-band*.018))**2+(z/(.30-band*.018))**2;
    if(shape>1)continue;
    const x=-.411+u-.054*band,y=.511-band*.072-.63*u*u-.22*(z-.02)**2;
    const edge=shape>.72||j===7;
    add('articulated copper pauldron','Body',[x,y,z],[.048,.052,.045],
     tint(edge?dye.copper:band===0?dye.charcoal.slice(1):dye.charcoal,i,j,band),st);
   }
  }
  for(const n of ['L','R'])for(let i=0;i<16;i++){
   const a=i/16*2*Math.PI;
   add('wrist binding',n+'LowerArm',[Math.cos(a)*.12,-.17,Math.sin(a)*.122],[.051,r===3?.068:.044,.051],
    tint(r===3?dye.copper:dye.leather,i,2,r),st);
  }
  ball('coin pouch','Body',[.325,.034,.22],[.137,.135,.111],(x,y,z)=>y>.095?dye.copper:dye.leather,st,.036);
  if(r>1)for(let i=0;i<5;i++){
   ball('glint of coin','Body',[.301+.029*(i%3),.138+.019*(i%2),.225+.021*Math.sin(i*3)],[.026,.018,.028],dye.gold,st,.025);
  }
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   if(Math.abs(i)<2&&Math.abs(j)<2)continue;
   add('copper buckle','Body',[-.085+i*.024,.084+j*.021,.337],[.026,.024,.038],tint(dye.copper,i,j,0),st);
  }
  if(r===3)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const q=i*i+j*j;if(q>10)continue;
   add('bounty medallion','Body',[-.242+i*.032,.017+j*.032,.33],[.035,.035,.038],q>5?dye.copper[3]:q>1?dye.copper[1]:'#f0bd74',st);
  }
 }
 ball('hinged coin and throwing pouch','CrystalPouchFlap',[0,.0,.040],[.141,.053,.128],dye.leather,ALL,.042);

 // Three overlapping locks with a sloped edge, not a helmet surface.
 for(let k=0;k<3;k++)for(let i=0;i<11;i++)for(let j=0;j<(k===1?4:3);j++){
  const t=i/10,x=-.30+.233*k+.22*t-.027*j,y=.253+.231*t-.031*j,z=.327-.165*t;
  add('swept fur lock','Head',[x,y,z],[.045,.044,.058],tint(dye.fur.slice(2),k,i,j));
 }
 // Sawtooth shoulder cloth hangs on the front and can be seen below the head.
 for(let rank=1;rank<=3;rank++){
  const st=[rank,rank];
  for(let ix=-9;ix<=8;ix++)for(let iy=0;iy<=8;iy++){
   const x=ix*.046,y=.27+iy*.033,
    z=.293*Math.sqrt(Math.max(.04,1-(x/.48)**2))+.067;
   if(iy<Math.floor(4*Math.abs((ix+4)/13))||ix>3+Math.floor(iy*.55)||ix<-9+Math.floor(iy*.24))continue;
   const hem=iy===Math.floor(4*Math.abs((ix+4)/13))||ix===3+Math.floor(iy*.55);
   add('folk embroidered chest flap','Body',[x-.046,y,z],[.049,.037,.053],
     tint(hem?(rank===1?dye.oat:dye.copper):stitch(ix,iy,7)?dye.cloth:rank===1?dye.oat:dye.gold,ix,iy,rank),st);
  }
 }
 // Rebalance the head/body silhouette without changing the combat chain.
 const headJoints=new Set(['Head','EarL','EarR','EyeL','EyeR','Jaw']);
 for(const j of M.joints)if(j.n==='Head')j.t[1]+=.024;
 else if(headJoints.has(j.n))j.t=j.t.map(v=>v*.865);
 for(const p of P)if(headJoints.has(p.j)){
  p.c=p.c.map(v=>v*.865);p.s=p.s.map(v=>v*.865);
 }
 // Same grip and measured tip as the native animations; curved fantasy blade is visual only.
 for(const j of ['Blade','Shard'])for(let rank=1;rank<=3;rank++){
  const st=[rank,rank],sgn=j==='Blade'?-1:1;
  ball('wrapped dagger grip',j,[0,-.078,0],[.061,.144,.069],dye.leather,st,.033);
  for(let v=-3;v<=3;v++)add('hand guard',j,[v*.035,-.229,0],[.038,.052,.076],tint(dye.copper,v,rank,0),st);
  const reach=rank===3?1.03:.81, bend=rank===3?.64:.43;
  for(let i=0;i<23;i++){
   const u=i/22,y=-.238-u*(reach-.238),center=sgn*bend*u**2.05;
   const w=.103*(1-.88*u)+.021*Math.sin(Math.PI*u);
   for(let k=-3;k<=3;k++){
    const v=k/3,outer=Math.abs(v)>.64;
    add('hooked brass-steel blade',j,[center+w*v,y,0],[Math.max(.011,w*.39),.035,.054-.027*Math.abs(v)],
     tint(outer?(v*sgn>.4?'#aab6c3':'#768291'):'#617182',i,k,rank),st);
   }
  }
 }
 // The held prop is only used in portrait mode, not a mechanics rewrite.
 M.joints.push({n:'PortraitThrow',p:'LHand',t:[0,0,0],q:[0,0,0,1]});
 for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
  const u=Math.abs(i), v=Math.abs(j);
  const arm=Math.max(u,v)<=9&&Math.min(u,v)<=(9-Math.max(u,v))*.48+1;
  if(!arm||u+v<2)continue;
  add('bounty portrait shuriken','PortraitThrow',[i*.022,.006+j*.022,.113],[.024,.024,.040],
   (Math.min(u,v)<2?'#aab8c7':'#bd935e'),[4,4]);
 }
 if(power){
  // Separate strength silhouette; wider, connected chest and arms rather than
  // scaling the existing chibi sculpt. Preserve grip/hit joints and Q timing.
  for(const p of P){
   if(headJoints.has(p.j)){
    const factor=p.j.startsWith('Ear')?.86:.86;
    p.c=p.c.map((v,i)=>v*(i===0?factor:i===1?factor:.91));
    p.s=p.s.map((v,i)=>v*(i===0?factor:i===1?factor:.91));
   }else if(p.j==='Body'){
    const y=p.c[1],broad=1.07+.28*Math.max(0,Math.min(1,(y-.10)/.42));
    p.c=[p.c[0]*broad,y*1.14+.017,p.c[2]*1.09];
    p.s=[p.s[0]*1.19,p.s[1]*1.08,p.s[2]*1.10];
    if(p.n==='folk embroidered chest flap'){
     p.c[0]*=.81;p.c[1]=.405+(p.c[1]-.405)*.63;p.c[2]-=.054;
     p.s[0]*=.83;p.s[1]*=.66;
     if(p.st[0]===2)p.col='#654136';
    }
   }else if(p.j==='Cape'){
    p.c=[p.c[0]*1.21,p.c[1]*1.10,p.c[2]-.031];
    p.s=[p.s[0]*1.23,p.s[1]*1.12,p.s[2]*1.04];
   }else if(p.j.endsWith('UpperArm')){
    p.c=[p.c[0]*1.26,p.c[1],p.c[2]*1.26];
    p.s=[p.s[0]*1.23,p.s[1]*1.02,p.s[2]*1.22];
   }else if(p.j.endsWith('LowerArm')){
    p.c=[p.c[0]*1.18,p.c[1],p.c[2]*1.18];
    p.s=[p.s[0]*1.19,p.s[1],p.s[2]*1.19];
   }else if(p.j.endsWith('UpperLeg')){
    p.c=[p.c[0]*1.08,p.c[1],p.c[2]*1.08];
    p.s=[p.s[0]*1.12,p.s[1],p.s[2]*1.10];
   }
  }
  for(const j of M.joints){
   if(j.n==='Head')j.t[1]+=.124;
   else if(j.n==='Cape'){j.t[1]+=.075;j.t[2]-=.025;}
   else if(headJoints.has(j.n)){
    j.t=j.t.map((v,i)=>v*(j.n.startsWith('Ear')?(i===0?.81:.91):.87));
   }
  }
  for(const [side,k] of [['L',1],['R',-1]]){
   // A proper deltoid overlaps the upper chest; the biceps tapers into the elbow.
   ball('power deltoid',side+'UpperArm',[k*.051,-.032,-.004],[.205,.161,.196],dye.fur.slice(1),ALL,.053);
   ball('power biceps',side+'UpperArm',[k*.039,-.175,.044],[.169,.145,.171],dye.fur.slice(1),ALL,.052);
   ball('power forearm',side+'LowerArm',[k*.021,-.085,.020],[.155,.145,.158],dye.fur,ALL,.051);
   ball('power chest plate','Body',[k*.201,.391,.089],[.317,.263,.30],
    (x,y,z)=>y>.535?dye.charcoal.slice(1):dye.leather,ALL,.054);
   for(let i=0;i<8;i++){
    const u=i/7, x=k*(.147+.302*u),y=.434-.096*u,z=.318-.079*u;
    add('power shoulder seam','Body',[x,y,z],[.058,.041,.045],u>.60?'#9d744c':'#85613e');
   }
  }
 }
 M.parts=P;
 const pose=mousePose;
 mousePose=function(t,skipDrop=false){
  const result=pose(t,skipDrop);
  if(id!==hero)return result;
  const portrait=window.mouseBountyPortrait===true&&clip==='idle'&&star===2;
  for(let i=0;i<viewer.parts.length;i++){
   const p=M.parts[i];
   if(p.n==='bounty portrait shuriken')viewer.parts[i].st=portrait?[2,2]:[4,4];
   if(p.j==='Shard')viewer.parts[i].st=portrait?[4,4]:p.st;
  }
  if(clip==='idle'){
   const J=viewer.jidx,p=viewer.pose;
   // Wider support and swept tail on the portrait/idle pose; leave combat as authored.
   p[J.Root].t[1]-=power?.012:.033;
   p[J.Body].r[0]+=power?1:7;
   p[J.Head].r[0]-=power?2:5;
   for(const [side,k] of [['L',1],['R',-1]]){
    p[J[side+'UpperLeg']].r[2]+=k*(power?20:15);
    p[J[side+'UpperLeg']].r[0]-=5;
    p[J[side+'LowerLeg']].r[0]+=10;
    p[J[side+'Foot']].r[0]-=5;
    p[J[side+'Foot']].r[2]-=k*(power?20:15);
   }
   for(let i=0;i<6;i++)p[J['Tail'+i]].r[1]+=[24,23,21,17,11,7][i];
   p[J.Tail0].r[0]-=8;
   viewer._fk(0);
   if(portrait){
    const W=viewer.W,B=W[J.Body], start=vfxPoint(W[J.LUpperArm],0,0,0);
    const target=vfxPoint(B,.855,.49,.263);
    const sub=(a,b)=>a.map((v,i)=>v-b[i]), add=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,k)=>a.map(v=>v*k);
    const dot=(a,b)=>a.reduce((k,v,i)=>k+v*b[i],0), d=sub(target,start), axis=vfxNorm(d);
    const a=.27,b=Math.hypot(.24,.03),l=Math.min(a+b-.003,Math.hypot(...d)),along=(a*a-b*b+l*l)/(2*l);
    const pole=[.38,-1,-.28],side=vfxNorm(sub(pole,mul(axis,dot(axis,pole))));
    const elbow=add(add(start,mul(axis,along)),mul(side,Math.sqrt(Math.max(0,a*a-along*along)))),hand=add(start,mul(axis,l));
    W[J.LUpperArm]=mvTRS(start,mvSwing([0,-1,0],vfxNorm(sub(elbow,start))));
    W[J.LLowerArm]=mvTRS(elbow,mvSwing(vfxNorm([0,-.24,.03]),vfxNorm(sub(hand,elbow))));
    const handQ=mvQmul(mvMatQuat(B),mvQeuler(-8,-8,101));
    W[J.LHand]=mvTRS(hand,handQ);
    W[J.PortraitThrow]=mvTRS(add(hand,[.08,.138,.027]),mvQmul(mvMatQuat(B),mvQeuler(0,20,19)));
   }
  }
  return result;
 };
 if(power){
  const cycle=.90,stance=.65,span=.43,footGround=.147, TAU=2*Math.PI;
  const phaseAt=(t,off=0)=>((t/cycle+off)%1+1)%1;
  const oldDuration=mouseDuration;
  mouseDuration=function(){return id===hero&&clip==='walk'?cycle:oldDuration();};
  const oldVfx=mouseVFX;
  mouseVFX=function(){if(id===hero&&(clip==='walk'||clip==='attack'))return;return oldVfx();};
  function powerWalk(t){
   // Deterministic native loop. Support slides backwards in model space at
   // constant root speed; translated gameplay plants that foot in world space.
   const p=viewer.pose,I=viewer.jidx,phase=phaseAt(t),rad=phase*TAU;
   for(const v of p){v.t=[0,0,0];v.r=[0,0,0];v.w=0;}
   const q=n=>p[I[n]],lift=.023*(1-Math.cos(rad*2));
   q('Root').t=[-.057*Math.sin(rad),-.089+lift,0];
   q('Body').r=[6+1.6*Math.cos(rad*2),-7*Math.cos(rad),-5.8*Math.sin(rad)];
   q('Head').r=[-4,-4*Math.cos(rad+.21),3.7*Math.sin(rad+.18)];
   q('EarL').r=[2*Math.sin(rad-.18),0,-4+2.25*Math.sin(rad-.45)];
   q('EarR').r=[2*Math.sin(rad-.40),0, 4+2.25*Math.sin(rad-.64)];
   q('Cape').r=[-14+3.1*Math.cos(rad-.40),0,4*Math.sin(rad-.55)];
   for(let i=0;i<6;i++)q('Tail'+i).r=[i===0?-19:5,18-2*i+6*Math.sin(rad-.46*i),1.2*Math.sin(rad-.29*i)];
   for(const [side,k,offset] of [['L',1,0],['R',-1,.5]]){
    const sw=Math.cos(phaseAt(t,offset)*TAU);
    q(side+'UpperArm').r=[-13+12*sw,4*k,23*k];
    q(side+'LowerArm').r=[-34-5*sw,0,0];
    q(side+'Hand').r=[-4+4*sw,-9*k,k*4];
    q(k>0?'Shard':'Blade').r=[-32,0,-12*k];
   }
   q('Sheath').r=[65,0,-12];
   viewer.amb=t;viewer._fk(0);
   const W=viewer.W,
    plus=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,k)=>a.map(v=>v*k),
    dot=(a,b)=>a.reduce((k,v,i)=>k+v*b[i],0), len=a=>Math.hypot(...a), unit=a=>mul(a,1/(len(a)||1));
   const a=.30,b=Math.hypot(.31,.04),rest=unit([0,-.31,.04]);
   for(const [side,k,offset] of [['L',1,0],['R',-1,.5]]){
    const ph=phaseAt(t,offset), planted=ph<stance, u=planted?ph/stance:(ph-stance)/(1-stance);
    const sweep=planted?.5-u:-.5+u*u*(3-2*u);
    const air=planted?0:.146*Math.sin(Math.PI*u)**1.60;
    const target=[k*.268+(planted?0:k*.035*Math.sin(Math.PI*u)),footGround+air,span*sweep];
    const start=vfxPoint(W[I[side+'UpperLeg']],0,0,0);
    const d=sub(target,start),axis=unit(d),dist=Math.max(.08,Math.min(a+b-.002,len(d)));
    const along=(a*a-b*b+dist*dist)/(2*dist);
    const pole=[k*.14,0,1],p=unit(sub(pole,mul(axis,dot(axis,pole))));
    const knee=plus(plus(start,mul(axis,along)),mul(p,Math.sqrt(Math.max(0,a*a-along*along))));
    const ankle=plus(start,mul(axis,dist));
    const toe=planted?0:-11*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u);
    W[I[side+'UpperLeg']]=mvTRS(start,mvSwing([0,-1,0],unit(sub(knee,start))));
    W[I[side+'LowerLeg']]=mvTRS(knee,mvSwing(rest,unit(sub(ankle,knee))));
    W[I[side+'Foot']]=mvTRS(ankle,mvQeuler(toe,k*9,0));
   }
  }
  window.mouseWalkQA={cycle,stance,span,speed:1.04*span/(stance*cycle),phaseAt};
  function powerStrike(t,d){
   if(t<0||t>d)return;
   const W=viewer.W,I=viewer.jidx,v=((attackIndex%3)+3)%3;
   const E=(a,b)=>forgeEase((t-a)/(b-a)), hit=training.enabled?mouseContact():null;
   const impact=hit?.time??[.335,.353,.375][v];
   // A narrow envelope protects the authored contact pose and time. The
   // windup and follow-through carry the distinct Gondar-style arcs.
   const safe=E(.01,.08)*(1-E(d-.18,d-.014))*forgeEase((Math.abs(t-impact)-.008)/.078);
   if(safe<.0001)return;
   const kung=window.forgeSpatialAnimeActive&&window.forgeAnimeEnabled!==false;
   const peak=kung?[.113,.143,.175][v]:.16,draw=(a,b)=>a<b?E(a,b):Number(t>=b);
   const load=draw(.024,peak)*(1-draw(Math.min(peak+.021,impact-.017),impact)),pass=E(impact,impact+(kung?[.091,.139,.125][v]:.103))*(1-E(impact+.19,d-.12));
   const cross=E(.10,.25)*(1-E(.30,impact+.06)), sign=v===1?1:-1;
   const pivot=n=>vfxPoint(W[I[n]],0,0,0);
   function turn(n,names,x,y,z){
    const c=pivot(n),q=mvQeuler(x,y,z),k=mvQrotV(q,c);
    const transform=mvTRS(c.map((v,i)=>v-k[i]),q);
    for(const n of names)W[I[n]]=mvMul(transform,W[I[n]]);
   }
   const head=['Head','EyeL','EyeR','EarL','EarR','Jaw','Cape','Sheath','CrystalPouchFlap'],
    arm=(s,blade)=>[s+'UpperArm',s+'LowerArm',s+'Hand',blade],
    a=v===1?'L':'R',b=v===1?'R':'L', blade=v===1?'Shard':'Blade',guard=v===1?'Blade':'Shard';
   const upper=['Body',...head,...arm('L','Shard'),...arm('R','Blade'),'PortraitThrow'];
   // Sequence: compact outward reaping cut, rising reverse cut, lower step
   // with a broader shoulder-driven rake. Opposite blade always guards.
   const table=(kung?[
    {body:[-7,30,-12],wind:[-18,24,-33],release:[10,-39,26],off:[-26,3,-8]},
    {body:[12,21,-14],wind:[34,28,-31],release:[-42,-20,36],off:[-23,8,19]},
    {body:[24,37,-12],wind:[-34,34,-47],release:[25,-52,49],off:[-34,18,23]}
   ]:[
    {body:[-8,20,-7],wind:[-16,15,-26],release:[12,-33,34],off:[-17,4,0]},
    {body:[2,16,-11],wind:[24,18,-20],release:[-29,-28,31],off:[-9,8,7]},
    {body:[19,31,-12],wind:[-30,29,-39],release:[23,-51,47],off:[-23,13,16]}
   ])[v];
   turn('Body',upper,
    safe*(table.body[0]*load+(v===2?16:6)*pass),
    safe*sign*(table.body[1]*load-(v===2?33:15)*pass),
    safe*sign*(table.body[2]*load+8*pass));
   turn(a+'UpperArm',arm(a,blade),
    safe*(table.wind[0]*load+table.release[0]*pass),
    safe*sign*(table.wind[1]*load+table.release[1]*pass),
    safe*sign*(table.wind[2]*load+table.release[2]*pass));
   turn(b+'UpperArm',arm(b,guard),
    safe*table.off[0]*(.4*load+.6*cross),safe*sign*table.off[1]*pass,safe*sign*table.off[2]*load);
   const elbow=a+'LowerArm';
   turn(elbow,[elbow,a+'Hand',blade],safe*((v===1?-20:-10)*load+(v===2?16:11)*pass),0,safe*sign*(9*load-14*pass));
   turn('Head',head.slice(0,6),safe*(-4*load-8*pass),safe*sign*(-15*load+11*pass),0);
   if(kung){
    const shift=pass*.80-load*.32;
    turn('Tail0',['Tail0','Tail1','Tail2','Tail3','Tail4','Tail5'],safe*(v===2?-13:6)*shift,safe*sign*(v===1?28:20)*shift,0);
   }
  }
  const strikeParts={Blade:P.filter(p=>p.j==='Blade'),Shard:P.filter(p=>p.j==='Shard')};
  function keepStrikeBladesClear(){
   const W=viewer.W,I=viewer.jidx,minFloor=.023;
   for(const name of ['Blade','Shard']){
    const parts=strikeParts[name],m=W[I[name]],lower=mt=>{
     let y=Infinity;
     for(const p of parts){
      if(star<p.st[0]||star>p.st[1])continue;
      y=Math.min(y,vfxPoint(mt,...p.c)[1]-.5*(Math.abs(mt[1])*p.s[0]+Math.abs(mt[5])*p.s[1]+Math.abs(mt[9])*p.s[2]));
     }return y;
    };
    if(lower(m)>=minFloor)continue;
    const c=vfxPoint(m,0,0,0),tip=vfxPoint(m,name==='Blade'?-.44:.44,-.86,0);
    const x=tip[0]-c[0],z=tip[2]-c[2],len=Math.hypot(x,z)||1;
    const axis=len>.01?[-z/len,0,x/len]:[1,0,0];
    const bend=deg=>{const q=mvQaxis(axis,deg),k=mvQrotV(q,c);return mvTRS(c.map((v,i)=>v-k[i]),q);};
    let lo=0,hi=0;
    for(let i=8;i<=112;i+=8){
     if(lower(mvMul(bend(i),m))>=minFloor){hi=i;break;}
    }
    if(!hi)continue;
    for(let i=0;i<8;i++){const mid=(lo+hi)*.5;if(lower(mvMul(bend(mid),m))>=minFloor)hi=mid;else lo=mid;}
    const b=bend(hi);
    W[I[name]]=mvMul(b,m);
    const hand=name==='Blade'?'RHand':'LHand';
    W[I[hand]]=mvMul(b,W[I[hand]]);
   }
  }
  window.mouseStrikeQA={contact:()=>mouseContact()};
  const scenePose=forgeSamplePose;
  forgeSamplePose=function(t,d,loop){
   const r=id===hero&&clip==='walk'?powerWalk(t):scenePose(t,d,loop);
   if(id!==hero)return r;
   if(clip==='attack'){powerStrike(t,d);keepStrikeBladesClear();}
   // Show a larger body relative to the stage (not a camera crop). The shape
   // remains a visual prototype; native mousePose still owns contact sampling.
   for(const w of viewer.W){
    for(const k of [0,4,8,12])w[k]*=1.04;
    for(const k of [1,5,9,13])w[k]*=1.14;
    for(const k of [2,6,10,14])w[k]*=1.04;
   }
   if(clip==='idle'){
    const floor=Math.min(...['LFoot','RFoot'].map(n=>vfxPoint(viewer.W[viewer.jidx[n]],0,-.12,.08)[1]));
    for(const w of viewer.W)w[13]+=.024-floor;
   }
   return r;
  };
 }
 window.mouseBountyQA={parts:P.length,power,marker:'MOUSE_BOUNTY_ART_V7'};
 if(id===hero)load(hero);
})();

/* MOUSE_UNDERLORDS_PREVIEW — local combat lab, never writes game economy. */
;(function mouseUnderlordsPreview(){
 'use strict';
 if(!window.mouseBountyQA)return;
 const hero='mouse',source=Object.freeze({
  patch:'2020-11-19',tier:1,alliances:Object.freeze(['rogue','assassin']),
  hp:Object.freeze([825,1650,3300]),attackMin:Object.freeze([50,100,200]),attackMax:Object.freeze([70,140,280]),
  attackInterval:1,attackPoint:.59,range:1,armor:5,magicResistance:0,moveSpeedRaw:315,maxMana:100,
  cast:Object.freeze({time:.30,animation:.83,damage:Object.freeze([300,500,700]),damageType:'magical',
  stun:.10,cooldown:5,mana:100,projectileSpeedRaw:1000}),rewardHeroKill:1
 });
 // The fixed stand lane is authored in render units, not Valve world units.
 const release=source.cast.time,stunTime=source.cast.stun,maxDistance=9,castDamage=source.cast.damage;
 window.mouseStrictUnderlords=()=>typeof id!=='undefined'&&id===hero;
 const active=()=>id===hero&&!!viewer;
 const sat=x=>Math.max(0,Math.min(1,x)), mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
 const phase=(z,origin)=>release+Math.min(.45,Math.max(.13,Math.hypot(origin[0],z-.425-origin[2])/18));
 const baseRange=trainingDistance;
 trainingDistance=function(){return active()&&clip==='cast'&&training.preset==='auto'?4.30:baseRange.apply(this,arguments);};
 const baseCamera=forgeCamera;
 forgeCamera=function(dt){
  if(active()&&clip==='cast'&&training.enabled){
   const rect=$('#viewport').getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height),z=trainingDistance();
   viewer.target=[0,1.24,Math.min(z,7.50)*.5];
   viewer.dist=(7.10+Math.min(z,8.5)*.49)*Math.max(1,1.10/aspect);
   if(paused)viewer._forgeCamera=null;
  }
  return baseCamera(dt);
 };
 let targetHP=900,targetType='hero',launchCache=null,richFX=true,impactFrames=true;
 Object.assign(info.mouse,{price:source.tier,class:'Пройдисвіт / Убивця',hp:[...source.hp],atk:source.attackMin.map((x,i)=>(x+source.attackMax[i])/2),
  range:source.range,as:1/source.attackInterval,mana:source.maxMana,q:'Кидок сюрикена',
  qt:'Один сюрикен: 300 / 500 / 700 магічної шкоди, коротке оглушення 0,10 с, 100 мани. Повторний кидок за 5 с.',
  p:'Мисливська винагорода',pt:'На ★1 і ★2 окремої пасивки немає.',
  e2:'Зростає шкода сюрикена. Без спалення мани.',e3:'+1 золота за кожного ворожого героя, якого Мишка добила сама.',
  notes:'Слот №2 · Bounty Hunter · Underlords 19.11.2020. Дистанції манекена й повтор кліпу демонстраційні; економіка гри не змінена.'});
 const showInfo=renderInfo;
 renderInfo=function(){
  const output=showInfo.apply(this,arguments);if(!active())return output;
  for(const n of document.querySelectorAll('#stats div')){
   const b=n.querySelector('strong'),label=n.firstChild?.textContent?.trim();if(!b)continue;
   if(label==='ШКОДА')b.textContent=source.attackMin[star-1]+'–'+source.attackMax[star-1];
   if(label==='РУХ')b.textContent=String(source.moveSpeedRaw);
   if(label==='ШВ. АТАКИ')b.textContent='1/с';
  }
  const lab=document.querySelector('#abilities');
  if(lab&&!lab.querySelector('[data-mouse-canonical]')){
   const note=document.createElement('p');note.dataset.mouseCanonical='1';note.className='hint';
   note.textContent='5 броні · 0% магрезисту · дистанція 1 клітинка. ';
   const ref=document.createElement('a');ref.href='https://steamcommunity.com/app/1046930/announcements/';ref.target='_blank';ref.rel='noopener noreferrer';
   ref.textContent='Dota Underlords · джерело';note.append(ref);
   lab.append(note);
  }
  return output;
 };
 const oldLocal=mouseCastLocal;
 mouseCastLocal=t=>active()?t:oldLocal(t);
 const oldDuration=mouseDuration;
 mouseDuration=()=>active()&&clip==='cast'?source.cast.animation:oldDuration();
 const oldVfx=mouseVFX;
 mouseVFX=function(){if(active()&&clip==='cast')return;return oldVfx();};
 // Cast: brace on the right, place the left foot, release across the
 // body, then unload the planted foot. This changes presentation only.
 const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const mul=(a,k)=>a.map(v=>v*k), dot=(a,b)=>a.reduce((k,v,i)=>k+v*b[i],0);
 function foot(I,W,side,target,roll){
  const k=side==='L'?1:-1, up=side+'UpperLeg', low=side+'LowerLeg', end=side+'Foot';
  const start=vfxPoint(W[I[up]],0,0,0),d=sub(target,start),axis=vfxNorm(d);
  const a=.30,b=Math.hypot(.31,.04),l=Math.min(a+b-.003,Math.max(.061,Math.hypot(...d)));
  const x=(a*a-b*b+l*l)/(2*l), pole=[k*.20,0,1],p=vfxNorm(sub(pole,mul(axis,dot(axis,pole))));
  const knee=add(add(start,mul(axis,x)),mul(p,Math.sqrt(Math.max(0,a*a-x*x))));
  const ankle=add(start,mul(axis,l));
  W[I[up]]=mvTRS(start,mvSwing([0,-1,0],vfxNorm(sub(knee,start))));
  W[I[low]]=mvTRS(knee,mvSwing(vfxNorm([0,-.31,.04]),vfxNorm(sub(ankle,knee))));
  W[I[end]]=mvTRS(ankle,mvQeuler(roll,k*10,0));
 }
 const prevPose=mousePose;
 mousePose=function(t,skipDrop=false){
  const result=prevPose(t,skipDrop);
  if(!active()||clip!=='cast')return result;
  const I=viewer.jidx,W=viewer.W,key=a=>KF(t,a);
  const aim=key([[0,0],[.30,0],[.58,1],[.67,.88],[.76,0],[1.65,0]]);
  const drive=key([[0,0],[.61,0],[.75,1],[.85,.82],[1.12,0],[1.65,0]]);
  const returnWeight=key([[0,0],[.79,0],[.98,1],[1.35,0],[1.65,0]]);
  const shift=[-.10*aim+.095*drive,-.044-.055*aim-.028*drive,.085*drive-.043*returnWeight];
  // Adjust only the parent world transform; left-hand IK and dagger socket
  // follow it together. Sampling this same pose yields the projectile origin.
  const body=vfxPoint(W[I.Body],0,0,0);
  const q=mvQeuler(-7*aim+7*drive,-10*aim+13*drive,8*aim-6*drive);
  const bend=mvTRS(add(shift,sub(body,mvQrotV(q,body))),q);
  for(let i=0;i<W.length;i++)W[i]=mvMul(bend,W[i]);
  const settle=key([[0,0],[.22,0],[.52,1],[1.05,1],[1.45,0],[1.65,0]]);
  const lift=key([[0,0],[.20,0],[.34,1],[.52,0],[1.08,0],[1.24,.64],[1.45,0],[1.65,0]]);
  foot(I,W,'L',[.263+.028*settle,.147+.091*lift,.047+.235*settle],-15*lift);
  foot(I,W,'R',[-.275,.147,-.129],0);
  return result;
 };
 // Improve the counter-foot and the recovery of each current attack
 // without modifying the existing weapon contact, variants, or hit timing.
 const prevSample=forgeSamplePose;
 forgeSamplePose=function(t,d,loop){
  const r=prevSample(t,d,loop);
  if(!active()||!window.mouseBountyQA.power||clip!=='attack')return r;
  const I=viewer.jidx,W=viewer.W,v=mouseAttackVariant(),side=v===1?'R':'L',k=side==='L'?1:-1;
  const times=[.65,.69,.74],time=times[v],land=(a,b)=>forgeEase((t-a)/(b-a));
  const sway=land(.035,.18)*(1-land(.31,.48));
  const lift=land(.44,.55)*(1-land(.58,time+.10));
  const kung=window.forgeSpatialAnimeActive&&window.forgeAnimeEnabled!==false;
  const travel=kung?[.087,.156,.186][v]:.095+v*.025;
  const z=KF(t,[[0,k*.041],[.16,kung?[-.046,-.101,-.13][v]:-.05],[.36,.018],[.56,travel],[time+.10,.062],[d,k*.041]]);
  // Convert the foot chain to unscaled coordinates for the length solver.
  const unscale=m=>Array.from(m,(value,j)=>j%4===0||j%4===2?value/1.04:j%4===1?value/1.14:value);
  const chain=[side+'UpperLeg',side+'LowerLeg',side+'Foot'].map(n=>I[n]);
  for(const idx of chain)W[idx]=unscale(W[idx]);
  const baseWidth=kung?[.035,.058,.094][v]:.038;
  foot(I,W,side,[k*(.269+baseWidth*sway),.147+.084*lift,z],-13*lift);
  for(const idx of chain)for(let j=0;j<16;j++)if(j%4!==3)W[idx][j]*=j%4===1?1.14:1.04;
  return r;
 };

 const origin=()=>{
  if(launchCache?.viewer===viewer&&launchCache.star===star)return launchCache.point;
  const hand=mouseHandAt(release).p, power=window.mouseBountyQA.power;
  const point=power?hand.map((v,i)=>v*(i===1?1.14:1.04)):hand;
  launchCache={viewer,star,point};return point;
 };
 const oldContact=mouseContact;
 function contact(){
  if(!training.enabled||!['attack','cast'].includes(clip))return null;
  if(clip==='attack')return oldContact();
  const z=trainingDistance();
  return z<=maxDistance?{type:'hit',time:phase(z,origin()),point:[0,1.34,z-.425],target:'dummy'}:null;
 }
 mouseContact=function(){if(!active()||clip!=='cast')return oldContact();const h=contact();training.contact=h;training.contacts=h?[h]:[];return h;};
 function outcome(t){
  const h=contact();if(!h||t<h.time)return [];
  const cast=clip==='cast', amount=(cast?castDamage:info.mouse.atk)[star-1], kill=amount>=targetHP;
  const out=[{...h,type:cast?'shurikenHit':'hit',amount,damageType:cast?'magical':'physical',remaining:Math.max(0,targetHP-amount)}];
  if(cast&&!kill)out.push({...h,type:'stun',duration:stunTime});
  if(kill){out.push({...h,type:'kill',credit:hero});if(star===3&&targetType==='hero')out.push({...h,type:'gold',amount:source.rewardHeroKill,recipient:'owner',credit:hero});}
  return out;
 }
 const oldEvents=mouseCombatEvents;
 mouseCombatEvents=function(t=clock){return active()?outcome(t):oldEvents(t);};
 const oldLab=syncMouseLab;
 syncMouseLab=function(){
  let panel=$('#mouseUnderlordsLab');
  if(!active()){if(panel)panel.hidden=true;return oldLab();}
  $('#mouseLab').hidden=true;
  if(!panel){
   panel=document.createElement('section');panel.id='mouseUnderlordsLab';panel.className=$('#mouseLab').className;
   panel.innerHTML='<div class="eyebrow">ТЕСТ · UNDERLORDS</div><label>Манекен <select id="mouseBountyHp"><option value="900">900 HP · переживе сюрикен</option><option value="250">250 HP · ворожий герой</option><option value="250:summon">250 HP · покликана істота</option><option value="1">1 HP · добивання атакою</option></select></label><p class="info" id="mouseBountyBattle"></p>';
   $('#mouseLab').after(panel);
   const label=document.createElement('label');
   label.innerHTML='Візуальні ефекти <select id="mouseFxMode"><option value="rich">Виразні</option><option value="base">Стримані</option></select>';
   panel.insertBefore(label,$('#mouseBountyBattle'));
   const accent=document.createElement('label');
   accent.innerHTML='<input id="mouseImpactToggle" type="checkbox" checked> Кадр удару в стилі аніме';
   panel.insertBefore(accent,$('#mouseBountyBattle'));
   $('#mouseImpactToggle').onchange=e=>{impactFrames=e.target.checked;if(paused)seekTo(clock);};
   $('#mouseFxMode').onchange=e=>{richFX=e.target.value==='rich';if(paused)seekTo(clock);};
   $('#mouseBountyHp').onchange=e=>{const [hp,kind]=e.target.value.split(':');targetHP=+hp;targetType=kind==='summon'?'summon':'hero';training.enabled=true;setClip(targetHP===1?'attack':'cast');};
  }
  panel.hidden=false;
  const events=outcome(clock),status=events[0],h=contact();
  const words=[status?(status.remaining?'Манекен: '+status.remaining+' / '+targetHP+' HP':'Ціль добито'):training.enabled?'Манекен: '+targetHP+' HP':'Увімкни манекен для тесту'];
  if(events.some(e=>e.type==='stun')&&clock<h.time+stunTime)words.push('Коротке оглушення');
  if(events.some(e=>e.type==='gold'))words.push('+1 золота · тест');
  const msg=words.join(' · '),el=$('#mouseBountyBattle');
  if(el.textContent!==msg)el.textContent=msg;
 };
 const oldSetClip=setClip;
 setClip=function(c){
  if(active()&&c==='cast'&&!training.enabled){training.enabled=true;training.preset='auto';$('#dummyPreset').value='auto';}
  return oldSetClip(c);
 };
 const prev=window.forgeVfxV2.sample;
 window.forgeVfxV2.sample=function(source){
  if(!active()||!['cast','attack','walk','victory','hit'].includes(clip))return prev.call(this,source);
  const combat=['cast','attack'].includes(clip);
  const out=combat?[]:prev.call(this,source).slice(),t=clock,h=contact(),a=h?t-h.time:-1,ev=outcome(t),isQ=clip==='cast';
  const low=matchMedia('(max-width:760px)').matches,limit=low?26:42,v=mouseAttackVariant();
  const metal=['#e7b784','#f8d48e','#ffad54'][star-1],ember=['#ac6842','#e28b36','#ee773a'][star-1];
  function G(p,r,col,alpha,artStyle,turn=0,aspect=1,smoke=false,beat=''){
   if(alpha>.012&&out.length<limit)out.push({kind:'glow',p,r,col,a:alpha,artStyle,turn,aspect,smoke,beat});
  }
  // Anchored at the foot that plants, never at the target. Each dust
  // tuft leaves its origin once, moves under inertia and then dissolves.
  function stepDust(p,age,span,dir,strength){
   if(age<0||age>=span)return;
   const u=age/span,k=Math.min(1,u*7.5)*(1-u)**1.5;
   for(let i=0;i<(low?3:6);i++){
    const dx=((i*.618033+.1)%1-.5)*(u+.33)*.41,dz=(.11+i*.068)*u;
    G([p[0]+dx+dir*dz*.43,.08+.18*u+(i%3)*.035,p[2]-dz],.15+.15*u,i%2?'#8f6346':'#b6966d',k*strength,104,dir*.14,.55,true,'footwork');
    if(i===1||(!low&&i===3))G([p[0]+dx,.045+.29*u-.13*u*u,p[2]-dz],.061*(1-u)+.017,'#d7ad78',.62*k,98,dir*.57,.53,false,'grit');
   }
  }
  if(!combat){
   if(!richFX)return out;
   if(clip==='walk'){
    const cycle=window.mouseWalkQA?.cycle??.90,p=(t%cycle+cycle)%cycle;
    if(p<.19)stepDust([.27,.05,.22],p,.19,.82,.62);
    if(p>=cycle*.5&&p<cycle*.5+.19)stepDust([-.27,.05,.22],p-cycle*.5,.19,-.82,.62);
   }else if(clip==='hit'){
    const p=vfxPoint(viewer.W[viewer.jidx.Body],0,.30,.34),u=sat(t/.23);
    G(p,.30+.12*u,'#ffe1a0',.86*(1-u),97,-.38,.66,false,'received');
    G([p[0]-.13,p[1]+.14,p[2]],.14,'#dc8750',.78*(1-u),98,1.08,.64,false,'received');
   }else if(clip==='victory'){
    const p=vfxPoint(viewer.W[viewer.jidx.Blade],-.32,-.68,0),u=(t+.42)%1.3,shine=Math.sin(Math.PI*sat(u/.24))**2;
    G(p,.28,'#fff5b4',.9*shine,100,.42,.61,false,'salute');
    G(p,.16,'#ffd57f',.7*shine,97,-.5,.65,false,'salute');
   }
   return out;
  }
  if(isQ){
   const f=projectile(t),warm=t>=.14&&t<release;
   if(warm||f){
    const p=f?.point??handNow(),shine=.28+.64*Math.pow(Math.sin(Math.PI*(t*7+.13))**2,4);
    G(p,f?.valid===false?.16:.23,'#ffffe5',shine,100,-t*16,.48,false,'steel');
    G(p,.15,metal,.49,100,t*17+.20,.69,false,'steel');
    if(richFX){
     const u=f?.point?sat((t-release)/(f.time-release)):sat((t-.14)/(release-.14));
     const k=f?.point?(.62+.26*Math.sin(Math.PI*u)):Math.sin(Math.PI*u)**.7;
     const c=f?.point?'#73dbdf':'#8fc5c3';
     for(let i=0;i<(low?3:5);i++){const b=t*18+i*(low?2.094:1.2566);
      const r=f?.point?.245:.145+.087*u;
      G([p[0]+r*.69*Math.cos(b),p[1]+r*.85*Math.sin(b),p[2]+.035*Math.sin(b)],.23+.11*u,c,.80*k,103,b+.8,.50,false,'wind');
     }
     if(f?.point)G(p,.34,'#c7ffff',.67*k,102,t*14,.58,false,'compression');
    }
    if(t>=release&&t<release+.09){
     const u=(t-release)/.09;
     G(origin(),.24+.19*u,ember,.69*(1-u),97,-.44,.58,false,'release');
     if(richFX){
      const o=origin();
      for(let i=0;i<(low?2:4);i++){
       const x=(i-1.6)*u*.10,y=i*.04-.015;
       G([o[0]+x,o[1]+y+u*.14,o[2]-.1*u],.16+.1*u,metal,.83*(1-u),98,i*.8,.49,false,'release');
      }
     }
    }
   }
  }else if(t>.12&&t<.62){
   const mat=viewer.W[viewer.jidx[v===1?'Shard':'Blade']],crest=Math.sin(Math.PI*(t-.12)/.50)**2;
   if(mat){
    const p=vfxPoint(mat,v===1?.36:-.36,-.67,0);
    G(p,.115+.06*crest,'#fff2d5',.56*crest,100,[.34,-.58,.65][v],.52,false,'edge');
    if(richFX){
     const nearEdge=vfxPoint(mat,v===1?.26:-.26,-.46,0),f=Math.sin(Math.PI*sat((t-.18)/.33))**2;
     const colour=['#b0d7dc','#aee8dd','#ffd2a0'][v],b=[.24,1.35,-.35][v];
     G(nearEdge,.29+.10*f,colour,.79*f,103,b,.47,false,'bladeAir');
     G(p,.20,colour,.75*f,100,b+.36,.43,false,'bladeAir');
    }
   }
  }
  if(richFX){
   const age=t-(isQ?.51:[.20,.24,.31][v]);
   const p=isQ?[.24,.05,.27]:[v===1?-.30:.30,.05,.13+[.14,.20,.27][v]];
   stepDust(p,age,isQ?.36:.29,v===1?-1:1,.82);
  }
  if(a>=0&&a<.32){
   const u=a/.32,k=(1-u)**1.37,pr=h.point;
   // Contact point can sit inside the rigid dummy; bring only the light
   // onto the front face. The event, weapon solve and damage stay intact.
   const p=[pr[0],pr[1],Math.min(pr[2]-.035,trainingDistance()-.44)];
   const angle=isQ?.41:[.24,1.18,-.34][v],spread=isQ?Math.PI*2:2.31;
   G(p,(isQ?.49:.35)+.12*u,metal,.98*k,97,angle,isQ?.78:.58,false,'impact');
   G(p,(isQ?.26:.18)+.13*u,'#fff3d4',.90*k,100,angle+.42,.72,false,'impact');
   if(richFX){
    const c=isQ?'#e78240':['#b2d8e1','#d8bc88','#f7924b'][v];
    G(p,(isQ?.65:.48)+.22*u,c,.91*k,102,angle-.21,.78,false,'rupture');
    G([p[0]-.14*u,p[1]+.17*u,p[2]-.06],.34+.16*u,'#a74d3e',.42*k,104,angle,.84,true,'heat');
    G([p[0],.075,Math.max(.32,p[2]-.09)],.38+.23*u,'#cf9b66',.76*k,104,angle,.36,true,'groundEcho');
   }
   const count=richFX?(isQ?(low?8:15):(low?6:11)):(isQ?(low?7:11):(low?5:8));
   for(let i=0;i<count;i++){
    const q=(i*.618033+.27)%1,theta=(q-.5)*spread+angle,reach=(.28+.58*u)*(.48+.62*q)*(isQ?1:.81);
    const x=Math.cos(theta)*reach,y=Math.sin(theta)*reach;
    const pos=[p[0]+x*Math.sqrt(u+.018),p[1]+y*Math.sqrt(u+.018)+.19*u-.32*u*u,p[2]-.22*u-(i%3)*.035];
    G(pos,(.060+.065*q)*(1-.55*u),i%3===0?'#fff5ce':ember,.88*k,98,theta,.46+.27*q,false,'fleck');
   }
   if(a<.29){
    const n=low?2:4;
    for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*.24;
     G([p[0]+x*(.58+u),p[1]+.09+u*.36,p[2]+.025],.20+.14*u,'#564034',.51*k,101,.27*x,.81,true,'dust');
    }
   }
  }
  if(a>=0&&a<stunTime&&ev.some(e=>e.type==='stun')){
   const u=a/stunTime,k=Math.sin(Math.PI*u)**.43;
   for(let i=0;i<3;i++){
    const b=a*8.8+i*2.094,r=.36+.07*u;
    const p=[r*Math.cos(b),2.33+.10*i+.10*u,trainingDistance()-.15+.19*Math.sin(b)];
    G(p,.145+.035*u,i===1?'#fff5ca':'#f1cb73',.99*k,99,.29*Math.sin(b),.83,false,'stun');
    if(richFX){
     G([p[0]-.06,p[1]+.075,p[2]-.06],.135+.067*u,'#a8c9fc',.75*k,103,-b*.39,.56,false,'stunCrown');
     if(!low)G([p[0]+.10,p[1]-.14,p[2]+.03],.15,'#99a0cb',.46*k,101,.41,.76,true,'stunCrown');
    }
   }
  }
  if(a>=0&&a<.69&&ev.some(e=>e.type==='gold')&&!window.mouseBountyGoldFX){
   const u=a/.69,k=Math.sin(Math.PI*u)**.7,p=coinAt(a,h);
   G(p,.28,'#ffc252',.82*k,100,.32+u*.62,.84,false,'reward');
   G(p,.16,'#fff3c2',.90*k,97,-.58,.65,false,'reward');
   if(richFX){
    G([p[0],p[1]-.17,p[2]],.32,'#d79435',.83*k,102,-.83,.77,false,'bountyBurst');
    G([p[0]+.16*u,p[1]-.32,p[2]],.38,'#b17f43',.65*k,104,.45,.42,true,'bountyBurst');
   }
   for(let i=0;i<(richFX?(low?4:9):(low?3:6));i++){
    const b=i*2.399,r=.08+.24*u;
    G([p[0]+r*Math.cos(b),p[1]+r*Math.sin(b),p[2]-.03],.06,'#ffdc86',k*.78,98,b,.55,false,'reward');
   }
  }
  return out;
 };
 const rotated=mvQrotV;
 const solid=(p,s,col,rot,em=0)=>({p,s:Math.max(...s),scale:s,col,em,rot,forgeSolid:true});
 const handNow=()=>vfxPoint(viewer.W[viewer.jidx.LHand],0,-.02,.04);
 function projectile(t){
  if(clip!=='cast'||t<release)return null;
  const from=origin(),z=training.enabled?trainingDistance():5.8,valid=z<=maxDistance;
  const to=[0,1.34,Math.min(z,maxDistance)-.425],end=phase(Math.min(z,maxDistance),from);
  if(t>=end)return null;
  const u=sat((t-release)/(end-release)),point=mix(from,to,u);
  point[1]+=.14*Math.sin(Math.PI*u);
  const tangent=to.map((v,i)=>v-from[i]);tangent[1]+=.14*Math.PI*Math.cos(Math.PI*u);
  return {point,time:end,valid,tangent:vfxNorm(tangent),travel:Math.hypot(...to.map((v,i)=>(v-from[i])*u)),phase:u};
 }
 function coinAt(age,h){
  const u=sat(age/.69),p=h.point;
  return [p[0]-.12*Math.sin(Math.PI*u),1.52+.92*Math.sin(u*Math.PI*.85),p[2]-.16];
 }
 function starMetal(out,p,angle,scale){
  // One four-bladed steel projectile, not a series of ghosted positions.
  const Q=mvQeuler(18,15,angle),piece=(x,y,w,h,col,em=0)=>out.push(solid(rotated(Q,[x*scale,y*scale,0]).map((v,i)=>v+p[i]),[w*scale,h*scale,.048*scale],col,Q,em));
  for(let i=0;i<4;i++){const R=mvQmul(Q,mvQeuler(0,0,i*90)),blade=(x,y,w,h,col,em=0)=>out.push(solid(rotated(R,[x*scale,y*scale,0]).map((v,j)=>v+p[j]),[w*scale,h*scale,.05*scale],col,R,em));
   blade(-.019,.113,.113,.098,'#6f8998');blade(.003,.166,.080,.072,'#afc6ce');
   blade(.022,.215,.052,.054,'#d7e5df',.05);blade(.035,.251,.025,.033,'#f3f5e3',.21);
  }
  piece(0,0,.129,.129,'#53463a');piece(0,0,.092,.093,'#b68a4b',.09);
 }
 const prevVisual=trainingVisuals;
 trainingVisuals=function(){
  if(!active()||!['cast','attack'].includes(clip))return prevVisual();
  const out=[],h=contact(),a=h?clock-h.time:-1,ev=outcome(clock),kill=ev.some(e=>e.type==='kill');
  if(training.enabled){
   const z=trainingDistance(),punch=richFX&&impactFrames&&a>=0&&a<.31?Math.min(1,a/.057)*(1-a/.31)**1.42:0;
   const side=clip==='cast'?-.36:[-1,1,-.60][mouseAttackVariant()];
   const tip=kill?66*forgeEase(a/.42):a>=0&&a<.34?13*Math.sin(Math.PI*a/.34)**.85+13*punch:0;
   const q=mvQeuler(tip,side*punch*10,(kill?11*forgeEase(a/.42):0)+side*punch*15);
   for(const box of dummyBoxesBase(z)){
    const p=box.base?box.c:rotated(q,[box.c[0],box.c[1]-.58,box.c[2]-z]).map((v,i)=>v+[0,kill?.58-.105*forgeEase(a/.42):.58,z][i]);
    const flash=a>=0&&a<.085&&box.hit;
    out.push(solid(p,box.s,flash?'#f1bd76':box.col,box.base?undefined:q,0));
   }
  }
  if(clip==='cast'){
   const f=projectile(clock);
   if(clock>=.33&&clock<release)starMetal(out,handNow(),15+clock*93,.60+.30*forgeEase((clock-.33)/.12));
   else if(f)starMetal(out,f.point,85+(clock-release)*1040,1);
  }
  if(a>=.035&&a<.66&&ev.some(e=>e.type==='gold')){
   const p=coinAt(a,h),q=mvQeuler(13,a*475,12);
   for(const [x,y,w,v] of [[0,0,.199,.128],[0,0,.149,.181],[0,0,.085,.197]]){
    const k=rotated(q,[x,y,0]).map((v,i)=>v+p[i]);out.push(solid(k,[w,v,.040],'#e9ad45',q,.25));
   }
   out.push(solid(rotated(q,[0,0,-.023]).map((v,i)=>v+p[i]),[.056,.090,.012],'#fff3b1',q,.45));
  }
  return out;
 };

 // A screen-space impact frame is a camera accent, not part of the damage
 // timeline. It is rendered over both backends and never samples past poses.
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const cinematics={canvas:null,ctx:null,last:null,ink:new Map()};
 const inkProfiles=[
  {bend:-.27,depth:.087,stretch:1.04,paper:'#fff2d6',edge:'#e78450',ash:'#33212a'},
  {bend:.41,depth:.14,stretch:.89,paper:'#efffff',edge:'#61bcbb',ash:'#1c2f38'},
  {bend:-.43,depth:.165,stretch:1.17,paper:'#fff0af',edge:'#dc7945',ash:'#49303a'},
  {bend:.055,depth:.092,stretch:1.07,paper:'#f2faff',edge:'#57acd4',ash:'#1e384a'}
 ];
 const fract=x=>x-Math.floor(x);
 function inkGrain(x,y,seed){return fract(Math.sin(x*92.341+y*73.619+seed*3.713)*43758.5453);}
 function inkNoise(x,y,i){
  const u=Math.floor(x),v=Math.floor(y),f=forgeEase(x-u),g=forgeEase(y-v);
  return (inkGrain(u,v,i)*(1-f)+inkGrain(u+1,v,i)*f)*(1-g)+(inkGrain(u,v+1,i)*(1-f)+inkGrain(u+1,v+1,i)*f)*g;
 }
 function inkRGB(x){return mvHex(x).map(n=>n*255);}
 // Each mark is baked once: pigment bleeds into the paper fibres while
 // skipped bristles break the silhouette and split the metallic edge.
 // No smooth circles, triangles or nested flat silhouettes are drawn.
 function inkBrush(n,phase){
  const cache=cinematics.ink,k=n*10+phase;
  if(cache.has(k))return cache.get(k);
  const c=document.createElement('canvas'),w=c.width=384,h=c.height=160;
  const g=c.getContext('2d'),im=g.createImageData(w,h),p=inkProfiles[n];
  const white=inkRGB(p.paper),tint=inkRGB(p.edge),black=inkRGB(p.ash);
  const feather=(x,lo,hi)=>forgeEase((x-lo)/(hi-lo));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/(w-1),v=y/(h-1)-.5;
   const coarse=inkNoise(u*19,v*13,n+phase),fine=inkNoise(u*67,v*141,n+7),salt=inkGrain(x,y,19+n);
   const taper=(Math.sin(Math.PI*u)**.79)*(.78+.36*Math.sin(u*2.7+.3));
   const along=feather(u,.008,.15)*(1-feather(u,.815,.987));
   const curve=p.bend*((u-.34)*(u-.34)-.078)+.055*Math.sin(u*5.7+.7)+.033*Math.sin(u*12.+n)*taper;
   const d=(v-curve+.017*(fine-.5))*(1+.08*phase);
   const bias=d<0?.85:1.17,edge=p.depth*taper*bias*(.83+.34*coarse),splay=.023*Math.sin(u*31+n);
   const over=Math.abs(d+splay)-edge;
   let ink=(1-feather(over,-.03,.064+coarse*.021))*along*(.37+.53*coarse);
   ink*=.61+.39*fine;
   const fibre=Math.sin((v-curve)*475+u*46.+coarse*4.)*.5+.5;
   const dry=feather(.63*fine+.23*fibre+.14*salt,.17,.57);
   const split=1-feather(Math.abs(d+.033*Math.sin(u*17+n)),.011,edge*.67+.018);
   const metal=split*along*dry*(.80+.20*inkGrain(Math.floor(u*17),Math.floor(v*9),n));
   const rim=(1-feather(Math.abs(d-edge*.41),.004,.045*along+.004))*along*dry;
   const dark=Math.min(1,ink*(.76-phase*.10)),warm=Math.max(metal*.77,rim*.92),light=(metal**1.65)*(.78-.16*phase);
   const aa=Math.min(.99,Math.max(dark,(warm*.92+light*.37)));
   if(aa<.015)continue;
   const i=(y*w+x)*4;
   for(let j=0;j<3;j++)im.data[i+j]=black[j]*(1-warm)*(1-light)+tint[j]*warm*(1-light)+white[j]*light;
   im.data[i+3]=255*aa;
  }
  g.putImageData(im,0,0);cache.set(k,c);return c;
 }
 // Precompute one small tile per idle slice. Keep any first-contact
 // fallback bounded (12 immutable canvases, shared across every replay).
 if(typeof window.requestIdleCallback==='function'){
  const queue=Array.from({length:12},(_,i)=>[i%4,Math.floor(i/4)]);
  const warm=()=>{const next=queue.shift();if(!next)return;inkBrush(...next);if(queue.length)window.requestIdleCallback(warm,{timeout:850});};
  window.requestIdleCallback(warm,{timeout:850});
 }
 function scatterInk(ctx,s,alpha,shade,seed){
  ctx.globalAlpha=alpha;ctx.strokeStyle=shade;ctx.lineCap='round';
  for(let i=0;i<13;i++){
   const u=inkGrain(i,2,seed),v=inkGrain(i,7,seed),a=-.68+u*1.39;
   const x=s*(.10+v*.78),y=s*(u-.48)*.45;
   const l=s*(.018+.045*inkGrain(i,17,seed));
   ctx.lineWidth=Math.max(.6,s*(.004+.010*v));ctx.beginPath();
   ctx.moveTo(x,y);ctx.quadraticCurveTo(x+l*.37,y+l*.15,x+l*Math.cos(a),y+l*Math.sin(a)-.031*s);ctx.stroke();
  }
 }
 const wrap=(v,l,h)=>Math.max(l,Math.min(h,v));
 function impactFrame(t){
  if(window.mouseBountyCanonVFX?.replace())return null;
  if(window.forgeSpatialAnimeActive||!active()||!richFX||!impactFrames||!['cast','attack'].includes(clip))return null;
  const h=contact(),a=h?t-h.time:-1;
  if(a<0||a>=.157)return null;
  const q=clip==='cast',n=q?3:mouseAttackVariant(),duration=q?.156:[.119,.133,.149][n];
  if(a>=duration)return null;
  const phase=a/duration,amp=Math.min(1,.70+phase*13)*(1-phase)**1.37;
  const pr=h.point,z=trainingDistance();
  const matrix=viewer.W[viewer.jidx[n===1?'Shard':'Blade']],tip=matrix?vfxPoint(matrix,n===1?.44:-.44,-.86,0):null;
  const from=q?origin():matrix?vfxPoint(matrix,0,-.04,0):null;
  return {a,phase,amp,n,kind:q?'throw':'cut',p:[pr[0],Math.max(.63,pr[1]),Math.min(pr[2]-.064,z-.48)],axis:from?[from,q?pr:tip]:null};
 }
 function legacyProject(p,w,h){
  const ya=viewer.yaw*Math.PI/180,pi=viewer.pitch*Math.PI/180,d=viewer.dist/viewer.zoom,t=viewer.target;
  const eye=[t[0]+d*Math.cos(pi)*Math.sin(ya),t[1]+d*Math.sin(pi),t[2]+d*Math.cos(pi)*Math.cos(ya)];
  const v=vfxPoint(mvLookAt(eye,t,[0,1,0]),...p),f=h/(2*Math.tan(.62/2));
  return v[2]<-.12?[w*.5-v[0]*f/v[2],h*.5+v[1]*f/v[2]]:null;
 }
 function drawImpact(T,camera){
  const f=impactFrame(clock),stage=$('#viewport');
  cinematics.last=f;
  if(!f||!stage||!stage.clientWidth||!stage.clientHeight){
   if(cinematics.canvas)cinematics.canvas.hidden=true;
   return;
  }
  if(!cinematics.canvas){
   const el=document.createElement('canvas');
   el.id='mouseImpactFrame';el.setAttribute('aria-hidden','true');
   Object.assign(el.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2'});
   stage.append(el);cinematics.canvas=el;cinematics.ctx=el.getContext('2d',{alpha:true});
  }
  const el=cinematics.canvas,ctx=cinematics.ctx;
  if(!ctx)return;
  const w=stage.clientWidth,h=stage.clientHeight,pr=Math.min(devicePixelRatio||1,1.5);
  if(el.width!==Math.round(w*pr))el.width=Math.round(w*pr);
  if(el.height!==Math.round(h*pr))el.height=Math.round(h*pr);
  const project=p=>{
   if(T&&camera){const q=new T.Vector3(...p).project(camera);return q.z>=-1&&q.z<=1?[(q.x+1)*w*.5,(1-q.y)*h*.5]:null;}
   return legacyProject(p,w,h);
  };
  const at=project(f.p),body=project(vfxPoint(viewer.W[viewer.jidx.Body],0,.44,.12));
  if(!at||at[0]<0||at[0]>w||at[1]<0||at[1]>h){el.hidden=true;return;}
  el.hidden=false;ctx.setTransform(pr,0,0,pr,0,0);ctx.clearRect(0,0,w,h);
  const gentle=reducedMotion.matches,se=gentle?.55:1,energy=f.amp*se,q=f.kind==='throw',u=f.phase,opt=inkProfiles[f.n];
  const [x,y]=at,D=Math.min(w,h),length=wrap(D*(q?.38:.47)*opt.stretch,104,298)*(1+.20*u);
  const a=f.axis?.map(project),dir=a?.[0]&&a?.[1]?Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]):body?Math.atan2(y-body[1],x-body[0]):-.32;
  // Badge-like flashes and all border speed lines are gone. Use the
  // actual blade/projectile axis, with lighter paper edges on the far side.
  const ang=dir+[.20,-.26,.32,-.06][f.n],phase=u<.33?0:u<.68?1:2;
  const texture=inkBrush(f.n,phase),height=length*(q?.40:.47);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  ctx.globalAlpha=Math.min(.96,energy*1.22);ctx.drawImage(texture,-length*.53,-height*.51,length,height);
  if(!gentle){
   ctx.globalAlpha=.46*energy;ctx.globalCompositeOperation='screen';
   ctx.drawImage(texture,-length*.39,-height*.32,length*.76,height*.59);
   ctx.globalCompositeOperation='source-over';
   scatterInk(ctx,length*(.59+.24*u),energy*.68,opt.edge,f.n+17);
   scatterInk(ctx,length*(.45+.30*u),energy*.81,opt.paper,f.n+5);
  }
  ctx.restore();ctx.globalAlpha=1;
 }
 const earlierDraw=window.magpieNativeDraw;
 window.magpieNativeDraw=function(T,scene,camera,renderer){const r=earlierDraw?.(T,scene,camera,renderer);drawImpact(T,camera);return r;};
 const earlierFallback=DomViewer.prototype.render;
 DomViewer.prototype.render=function(){const r=earlierFallback.apply(this,arguments);if(backend!=='three')drawImpact();return r;};
 window.mouseImpactFrameQA={frame:impactFrame,draw:drawImpact,textureCount:()=>cinematics.ink.size,active:()=>!cinematics.canvas?.hidden&&!!cinematics.last};
 window.mouseUnderlordsQA={outcome,projectile,contact,origin,castDamage,release,stunTime,canonical:source};
 if(active()){renderInfo();syncTraining();}
})();

/* Mouse only. Motion-led brush surfaces in the combat plane.
   No sampled movement history, camera overlay, borrowed textures or rules. */
;(() => {
 'use strict';
 window.forgeSpatialAnimeActive=true;
 window.mouseInkRelease=true;
 const profiles=Object.create(null), style={
  steel:[0,'#1b2435','#69bbc3','#f0ffff'],
  water:[1,'#122c58','#287ccf','#d3ffff'],
  flame:[2,'#74214b','#fa5a30','#fff0a0'],
  storm:[3,'#493288','#ecc147','#fff9c9'],
  stone:[4,'#42303a','#ae795d','#ffdb95'],
  wind:[5,'#154b53','#55b8a2','#d8ffd2'],
  petal:[6,'#542c66','#d067bb','#fff0e9'],
  shadow:[7,'#1d1537','#883f96','#f2a4d3'],
  frost:[8,'#264e82','#86cfe5','#f6ffff'],
  leaf:[9,'#35442f','#84ad48','#e5f7bc'],
  sound:[10,'#623c66','#d96b91','#fff0ba'],
  mist:[11,'#3b586e','#99bfc4','#e7fff0'],
  light:[3,'#334262','#c1ccf0','#f1faff'],
  claret:[0,'#2d1226','#ae3a59','#ffd0b6'],
  icebreak:[3,'#294879','#65c5de','#e9ffff'],
  reed:[12,'#173943','#6dbbb2','#e1fff0'],
  crane:[13,'#192e50','#75c4de','#f0ffff'],
  tiger:[14,'#613626','#eea54b','#fff5ba'],
  needle:[15,'#284668','#7cdae1','#f0ffff'],
  whirl:[17,'#17436d','#64d8f6','#efffff'],
  peel:[18,'#113053','#5ac8ed','#f0ffff']
 };
 const make=(hero,A,Q,shape,rank,rate,axis,name)=>{
  profiles[hero]={A,Q,shape,rank,rate,axis:axis.split(' '),name};
 };
 /* MATTERS — per-hero art direction is independent of existing gameplay. */
 make('mouse','steel','icebreak','claw',1.23,.244,'Blade Shard RHand','Два клинки: металевий зріз · сюрикен: холодний пробій');

 // These Q are supportive, self-directed or use a custom state; their original Q art stays authoritative.
 const preserveQ=new Set(['sirko','duckhealer','mavka','sumy_twins','domovyk','silverhoof','pussInBoots','rusalka','goats','mykyta','dereza','kotsky','fox','molfar']);
 const mouseForms=[
  {name:'Горизонтальний зріз',tag:'reed',shape:'mouseReed',length:1.04,raise:.20,bank:-.11,yaw:-.31},
  {name:'Висхідний зворотний',tag:'crane',shape:'mouseCrane',length:1.14,raise:.96,bank:-.43,yaw:.26},
  {name:'Важкий низький замах',tag:'tiger',shape:'mouseTiger',length:1.31,raise:.35,bank:.43,yaw:-.51}
 ];
 const v=(p,q)=>p.map((x,i)=>x-q[i]),m=(p,k)=>p.map(x=>x*k),add=(p,q)=>p.map((x,i)=>x+q[i]);
 const dot=(p,q)=>p.reduce((r,x,i)=>r+x*q[i],0),norm=p=>m(p,1/(Math.hypot(...p)||1));
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
 const sat=x=>Math.max(0,Math.min(1,x)),valid=p=>p?.length===3&&p.every(Number.isFinite);
 let state=null,frame=null,nativeStats={shown:0,depthTest:true,history:0};
 let crowdReadability=new URLSearchParams(location.search).get('crowd')!=='0';
 function syncMouseBountyControls(){
  const lab=document.querySelector('#mouseUnderlordsLab');
  if(!lab||lab.querySelector('#mouseCrowdReadability'))return;
  const crowd=document.createElement('label');
  crowd.innerHTML='<input id="mouseCrowdReadability" type="checkbox"> Компактні ефекти';
  const compact=crowd.querySelector('input');compact.checked=crowdReadability;
  compact.onchange=()=>{crowdReadability=compact.checked;if(paused)seekTo(clock);};
  lab.append(crowd);
 }
 const prevMouseLab=syncMouseLab;
 syncMouseLab=function(){const r=prevMouseLab();if(id==='mouse')syncMouseBountyControls();return r;};
 if(id==='mouse')syncMouseBountyControls();
 function point(names,offset=[0,0,0]){
  for(const n of names){const mat=viewer?.W?.[viewer.jidx[n]];if(mat)return vfxPoint(mat,...offset);}
  return null;
 }
 function contact(){
  if(!training.enabled||!['attack','cast'].includes(clip))return null;
  try{const h=trainingContact();return h&&Number.isFinite(h.time)&&valid(h.point)?h:null;}catch{return null;}
 }
 const inkCel=new URLSearchParams(location.search).get('mouseCel')!=='0';
 // Optical size only: cap the gain so that a distant brush remains legible
 // without growing into a second hitbox or spilling over nearby characters.
 function opticalSize(){return 1+.35*sat(((viewer.dist/Math.max(.15,viewer.zoom||1))-8.5)/8.5);}
 function sample(t=clock){
  const r=profiles[id],q=clip==='cast';
  if(!viewer||!r||!['attack','cast'].includes(clip)||q&&window.mouseBountyCanonVFX?.replace())return null;
  if(window.forgeAnimeEnabled===false||(q&&preserveQ.has(id)))return null;
  const h=contact(),rank=Math.max(1,Math.min(3,star)),isMouse=id==='mouse';
  const cel=inkCel&&isMouse, optical=cel?opticalSize():1;
  const variant=isMouse&&!q?mouseAttackVariant():0,form=isMouse&&!q?mouseForms[variant]:null;
  const material=form?.tag??(isMouse&&q?'peel':q?r.Q:r.A);
  if(!style[material])return null;
  const source=point(r.axis)||point(['Body','Chest','Head','Root']);
  if(!valid(source))return null;
  const age=h?t-h.time:-1;
  const span=isMouse&&crowdReadability?(q?.235:.16):(q?.43:r.rate);
  const exact=h&&age>=0&&age<span;
  // No target-side hit, damage, stagger or burst unless the native resolver confirms it.
  if(!exact){
   if(q&&id==='mouse'){
    const f=window.mouseUnderlordsQA?.projectile(t),start=window.mouseUnderlordsQA?.origin();
    if(cel&&t>=.14&&t<window.mouseUnderlordsQA.release){
     const u=sat((t-.14)/(window.mouseUnderlordsQA.release-.14)),hand=point(['LHand'],[0,-.02,.04])||start;
     if(valid(hand))return {type:'windup',p:hand,dir:norm(v(hand,point(['Chest','Body'])||source)),u,
      fade:.84*Math.sin(Math.PI*u)**.73,rank,style:style.needle,tag:'needle',shape:'shurikenFlick',
      scale:.64*optical,variant:0,hits:false,cel};
    }
    if(f&&valid(start)){
     const age=t-window.mouseUnderlordsQA.release,dir=valid(f.tangent)?f.tangent:norm(v(f.point,start));
     const wake=age>=.025&&age<.49&&f.travel>.06;
     return {type:wake?'flight':'release',p:f.point,dir,u:sat(age/.42),fade:wake?.92:.94,
      wakeLength:wake?Math.min(crowdReadability?.65:.83,Math.max(0,f.travel-.023)):0,
      spin:(85+age*1040)*Math.PI/180,rank,style:wake?style.whirl:style.needle,tag:wake?'whirl':'needle',
      shape:wake?'shurikenOrbit':'shurikenFlick',scale:.89*optical,variant:0,hits:false,cel};
    }
   }
   if(!q&&['cut','dart','claw','cleave'].includes(r.shape)&&t>=.17&&t<.39&&(!h||t<h.time)){
    const blade=form?[variant===1?'Shard':'Blade']:r.axis;
    const tip=point(blade,[form?(variant===1?.26:-.26):0,-.38,.05])||source;
    const pivot=point(blade)||point(['Body','Chest','Root'])||[0,1,0];
    const axis=norm(v(tip,pivot)),s=sat((t-.17)/.22);
    return {type:'windup',p:tip,dir:axis,u:s,fade:(cel?.75:form?.54:.35)*Math.sin(Math.PI*s)**1.55,
      rank,style:style[material],tag:material,shape:form?'mouseGuard':'edge',scale:r.rank*(form?.69:.52)*optical,variant,hits:false,cel};
   }
   return null;
  }
  let dir=norm(v(h.point,point(['Body','Chest','UpperTorso','Root'])||source));
  if(Math.hypot(dir[0],dir[2])<.16) dir=[0,.02,1];
  if(id==='mouse'&&q&&window.mouseUnderlordsQA)dir=norm(v(h.point,window.mouseUnderlordsQA.origin()));
  const u=sat(age/span);
  // The main pigment, its central seam and the broken shoulder all
  // cross the exact reported contact. Leave other characters unchanged.
  const c=isMouse?h.point.slice():[h.point[0],Math.max(.15,h.point[1]),h.point[2]-.07];
  return {type:'contact',p:c,hitPoint:h.point.slice(),dir,u,fade:cel?(1-u)**.69:Math.min(1,.70+u*5)*(1-u)**1.5,rank,tag:material,style:style[material],
    shape:form?form.shape:isMouse&&q?'shurikenPeel':q?(material==='flame'?'plume':material==='water'?'crest':material==='sound'?'pulse':material==='wind'?'crest':r.shape):r.shape,
    scale:r.rank*(form?form.length:q?1.18:1)*(1+(rank-1)*.067)*optical,variant,hits:true,cel};
 }
 const VERT=`varying vec2 uv0;varying vec3 worldPos;
 void main(){uv0=uv;worldPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const FRAG=`varying vec2 uv0;varying vec3 worldPos;
 uniform vec3 ink,body,light;uniform float motif,phase,op,layer,cel;
 float hash(vec2 p){return fract(sin(dot(p,vec2(119.3,247.7)))*43758.5453);}
 float noise(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1.,0.)),f.x),mix(hash(b+vec2(0.,1.)),hash(b+vec2(1.)),f.x),f.y);}
 void main(){
   float x=uv0.x,y=uv0.y,t=phase;
   float n=noise(vec2(29.*x,13.*y)-vec2(t*6.,t*2.7));
   float n2=noise(vec2(70.*x,55.*y)+vec2(t*11.,-t*3.4));
   float path=.49+.063*sin(9.*x+t*3.)+.073*(n-.5),w=.26;
   float mask=0.,rib=0.,a=0.;
   float end=pow(max(0.,sin(x*3.141593)),.58);
   if(motif<.5){ // brushed steel, ragged splitting edge
    w=.21+.13*n;rib=exp(-abs(y-path-.07*sin(14.*x))*24.);
    mask=(1.-smoothstep(w*.13,w,abs(y-path)+.10*(n2-.5)))*(.50+.50*n2);
   }else if(motif<1.5){ // rolled water crest / foam filaments
    float curl=.52+.19*sin(7.*x+5.*t)+.08*cos(4.*x-11.*y);
    float foam=1.-smoothstep(.017,.088,abs(y-curl-(n-.5)*.11));
    float foam2=step(.51,n2)*(1.-smoothstep(.08,.27,abs(y-curl)));
    mask=(1.-smoothstep(.00,.32,abs(y-curl)))*(.53+.47*n);
    rib=max(foam*.96,foam2*.72);
   }else if(motif<2.5){ // tongues, hot cores, cool outside
    float tongues=pow(.5+.5*sin(x*38.-t*16.+n*5.+y*4.),2.1);
    float d=y-.27-.45*tongues-.06*n;
    mask=(1.-smoothstep(.00,.24,abs(d)))*(.43+.57*n2);
    rib=exp(-abs(d+.085)*14.)*tongues;
   }else if(motif<3.5){ // interrupted lightning forks, different widths
    float seam=y-(.55+.19*sign(sin(12.*x+t*5.))*.65+.16*(n-.5));
    float branch=y-(.52+x*.35-.15*sign(sin(x*21.)));
    rib=max(exp(-abs(seam)*36.),exp(-abs(branch)*50.)*.82);
    mask=max(exp(-abs(seam)*18.),exp(-abs(branch)*23.)*.67)*(.55+.45*n2);
   }else if(motif<4.5){ // rock-like creases and grit
    float fracture=abs(fract(x*6.+y*.61+floor(y*7.)*.43)-.5);
    float chunks=smoothstep(.15,.80,n*.54+n2*.46);
    mask=(1.-smoothstep(.04,.44,abs(y-path)))*chunks;
    rib=smoothstep(.38,.48,fracture)*chunks;
   }else if(motif<5.5){ // layered curved wind folds
    float sweep=y-.50-.20*sin(x*6.+y*.65-t*6.);
    rib=exp(-34.*abs(sweep+.03*sin(x*21.)));
    mask=exp(-10.*abs(sweep))*(.36+.64*n);
   }else if(motif<6.5){ // broken petal shapes rather than a glowing stripe
    vec2 grid=vec2(19.*x,8.*y)-vec2(2.6*t,-1.7*t);
    vec2 c=floor(grid),q=fract(grid)-.5;
    float th=hash(c)*6.283185;vec2 p=mat2(cos(th),sin(th),-sin(th),cos(th))*q;
    float pet=abs(p.y)*2.1+abs(p.x)*1.5+abs(p.x*p.y)*2.;
    mask=(1.-smoothstep(.40,.64,pet))*step(.42,hash(c+3.))*(1.-smoothstep(.13,.5,abs(y-.55)));
    rib=mask*(1.-smoothstep(.05,.20,abs(p.y)));
   }else if(motif<7.5){ // torn drifting shadows; irregular holes stay open
    float drift=noise(vec2(x*19.-t*8.,y*16.+t*9.));
    float hole=smoothstep(.35,.68,n*.48+drift*.52);
    mask=pow(max(0.,1.-1.9*abs(y-.54)),.77)*hole;
    rib=smoothstep(.65,.84,drift)*hole*.82;
   }else if(motif<8.5){ // ice enamel / crystal cracks
    float axis=abs(sin(50.*x-17.*y+n*2.));
    float cover=1.-smoothstep(.07,.38,abs(y-path));
    mask=.76*cover*(.45+.55*n2);
    rib=pow(1.-axis,7.)*cover;
   }else if(motif<9.5){ // leaf silhouettes, side veins
    vec2 p=fract(vec2(x*15.-t*3.,y*9.+t))-vec2(.5,.5);
    float leaf=1.-smoothstep(.25,.43,abs(p.x)*.58+1.6*abs(p.y)+.11*sin(p.x*8.));
    mask=leaf*step(.24,n)*(1.-smoothstep(.09,.5,abs(y-.50)));
    rib=leaf*exp(-abs(p.y)*22.)*.73;
   }else if(motif<10.5){ // fluttering sound ridges, no circular ground marker
    float wave=.49+.20*sin(x*8.-t*10.);
    float d=abs(y-wave-.16*cos(x*9.+y*4.));
    rib=exp(-d*27.);
    mask=exp(-d*9.)*(.60+.40*n);
   }else if(motif<11.5){
    float billow=noise(vec2(x*17.+t*6.,y*16.-t*5.));
    mask=(1.-smoothstep(.05,.46,abs(y-.49)))*smoothstep(.14,.79,billow)*(.57+.43*n2);
    rib=smoothstep(.62,.95,billow)*mask;
   }else{
    // Dry ink bristles with overlapping runs; the white edge clings to
    // a broken crease in the pigment instead of filling the whole arc.
    float brush=noise(vec2(x*33.-t*6.,y*125.+x*14.));
    float bands=pow(.5+.5*sin(y*89.+x*15.+n*9.5),4.);
    float curve=.46+.11*sin(x*5.7+t*.85)-.10*x*x+(n-.5)*.09;
    if(motif>12.5&&motif<13.5)curve=.35+.33*sin(3.1*x)*x+.055*sin(x*15.);
    if(motif>13.5&&motif<14.5)curve=.47+.12*sin(x*8.)+.10*pow(x,2.)+.085*(n-.5);
    if(motif>14.5)curve=.47+sin(x*14.+t*7.)*.044+(n-.5)*.16;
    float width=(motif>13.5&&motif<14.5?.22:.18)*(.72+.47*n);
    float gap=abs(y-curve+(brush-.5)*.076);
    float wet=1.-smoothstep(width*.19,width+.10*n,gap);
    float iron=exp(-abs(y-curve-.037*cos(x*9.3))*28.);
    float chips=smoothstep(.37,.79,.38*n2+.47*brush+.15*bands);
    mask=wet*(.36+.63*chips)+.32*iron;
    rib=iron*(.62+.38*chips)+.24*bands*wet;
    if(motif>14.5){
     float splinter=exp(-abs(y-curve+.15*sin(x*12.+.8))*42.)*step(.43,n2);
     mask=max(mask,splinter*.85);rib=max(rib,splinter*.88);
    }
   }
   float ends=smoothstep(0.,.09,y)*(1.-smoothstep(.88,1.,y));
   a=op*end*max(mask*.94,rib*.97)*ends;
   if(layer>.5){a*=.75+rib*.22;}
   vec3 col=mix(ink,body,smoothstep(.04,.75,mask));
   col=mix(col,light,clamp(rib*.91+.10*n,0.,1.));
   if(cel>.5){
    // Matte cels: the interior stays inked. Broken bristles only roughen
    // the perimeter, while the stroke pulls back into itself on exit.
    float p=x-.5;
    float grain=noise(vec2(57.*x,117.*y));
    float tooth=noise(vec2(34.*x+layer*11.,15.*y));
    float sweep=motif>17.5?.104*sin(x*8.6+.15):
      motif>16.5?.102*sin(x*10.+phase*6.):
      motif>15.5?.12*sin(x*11.+.8):
      motif>13.5&&motif<14.5?-.28*p:motif>12.5&&motif<13.5?.29*p:.13*p;
    float bend=mix(sweep,0.,exp(-abs(p)*21.));
    float d=y-.5-bend+(tooth-.5)*.11;
    float taper=pow(max(0.,sin(3.141593*x)),.57);
    if(motif>16.5&&motif<17.5)taper=smoothstep(.0,.055,x)*pow(max(0.,1.-x),.43);
    float retract=1.-smoothstep(.48,1.,phase)*.78;
    if(motif>16.5&&motif<17.5)retract=1.;
    float width=(.29+.046*tooth)*taper*retract;
    if(motif>16.5&&motif<17.5)width*=1.13;
    float rag=(grain-.5)*.042;
    float shape=1.-smoothstep(width-.016,width+.031,abs(d)+rag);
    shape*=smoothstep(.012,.065,taper);
    float painted=1.-smoothstep(width*.72,width*.88,abs(d));
    float fold=step(-.06+.073*sin(14.*x+tooth),d);
    float stripe=(1.-smoothstep(.034,.083,abs(d-width*(.31+.095*sin(x*15.)))))*painted;
    vec3 fill=mix(body,light,.12+.17*step(.6,tooth)+.14*fold+.56*stripe);
    vec3 color=mix(ink,fill,painted);
    float alpha=shape*min(1.,op*1.35);
    if(alpha<.025)discard;
    gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.69)),alpha);return;
   }
   if(motif>17.5){
    // Wind tears into one broad asymmetric stroke at contact, not a radial burst.
    float p=x-.5;
    float fibre=noise(vec2(55.*x,145.*y)+vec2(0.,2.));
    float tooth=noise(vec2(32.*x,19.*y));
    float f=pow(max(0.,sin(3.141593*x)),.62)*smoothstep(.0,.11,x);
    float ridge=.50+.082*sin(x*10.+.7)+.11*(tooth-.5);
    float d=y-ridge+.047*(fibre-.5);
    float width=(.15+.18*exp(-pow((x-.59)/.34,2.)))*(.79+.42*tooth);
    float base=(1.-smoothstep(width*.45,width,abs(d)))*f;
    float gaps=.53+.47*smoothstep(.22,.74,fibre);
    float rim=(1.-smoothstep(.018,.075,abs(d-width*.47)))*f*gaps;
    float thread=exp(-abs(d+.073+.026*sin(27.*x))*36.)*f*gaps;
    float anchor=exp(-pow(p*15.,2.)-pow((y-.5)*8.,2.))*(1.-smoothstep(.12,.62,t));
    vec3 paint=mix(ink,body,clamp(base*.9+.14*gaps,0.,1.));
    paint=mix(paint,light,clamp(rim*.83+thread*.6+anchor*.72,0.,1.));
    float alpha=op*max(base*gaps,max(rim*.87,anchor*.92));
    if(alpha<.014)discard;
    gl_FragColor=vec4(pow(max(paint,vec3(0.)),vec3(.69)),min(.96,alpha));return;
   }
   if(motif>16.5){
    // Brushed wind: irregular translucent shoulders and a sharp white-blue
    // edge. Its opacity falls to zero before the tail end of the helix.
    float fall=1.-smoothstep(.26,1.,x);
    float strand=.47+.12*sin(x*11.-t*9.)+.078*(n-.5);
    float dist=abs(y-strand+(n2-.5)*.084);
    float fil=exp(-dist*10.8)*(.74+.26*n2);
    float inkBorder=(1.-smoothstep(.045,.34,dist))*(.69+.31*n);
    float wisp=(1.-smoothstep(.02,.11,abs(y-strand-.22)))*smoothstep(.47,.80,n2)*.61;
    vec3 wind=mix(ink,body,inkBorder);
    wind=mix(wind,light,clamp(fil*.95+wisp*.46,0.,1.));
    float wh=op*smoothstep(0.,.042,x)*fall*max(inkBorder*.93,max(fil,wisp*.71));
    if(wh<.016)discard;
    gl_FragColor=vec4(pow(max(wind,vec3(0.)),vec3(.69)),min(.96,wh));return;
   }
   if(motif>11.5){
    // Concentrated opaque pigment, dark feathered outline and a dry,
    // jagged centre. Unlike the old transparent haze, it reads at 1×.
    float x0=x-.5;
    float fibres=noise(vec2(53.*x,129.*y)+vec2(1.7,-.31));
    float tooth=noise(vec2(x*19.,y*30.));
    float bristle=sin(x*117.+y*49.+tooth*5.)*.5+.5;
    float curve=.5+(motif>12.5&&motif<13.5?.24:motif>13.5&&motif<14.5?-.23:.14)*x0+sin(x0*12.)*.044+(tooth-.5)*.136;
    curve=mix(curve,.5,exp(-abs(x0)*20.)*.96);
    float d=abs(y-curve+(fibres-.5)*.060);
    float taper=pow(max(0.,sin(x*3.141593)),.58);
    float bite=.14+.12*tooth+.033*bristle;
    float charcoal=(1.-smoothstep(.01,bite+.13,d))*taper*ends;
    float paint=smoothstep(.21,.76,.63*fibres+.24*tooth+.13*bristle);
    float mid=(1.-smoothstep(.075,bite+.019,d))*taper*(.79+.21*paint);
    float core=(1.-smoothstep(.012,.065+.038*tooth,d))*taper;
    float peak=exp(-abs(x0)*10.)*exp(-abs(y-.5)*15.);
    float fleck=smoothstep(.57,.91,fibres)*smoothstep(.32,.68,tooth)*taper*
      (1.-smoothstep(.025,.056,abs(d-bite*.91)))*.68;
    if(motif>15.5){
     // Thick curved deposits split into smaller, broken bronze veins.
     float skew=x0*(.56+.40*tooth)+.14*sin(x0*12.);
     float seam=abs(y-.5-skew+.16*sin(x*23.+fibres*3.));
     float deposit=exp(-seam*22.)*taper*(.44+.56*paint);
     float vein=exp(-abs(y-.5-x0*.80+.17*sin(x0*20.))*34.)*smoothstep(.29,.77,tooth)*taper;
     mid=max(mid,deposit*.96);
     core=max(core,vein*.87);
     charcoal=max(charcoal,deposit*.89);
     peak=max(peak,exp(-abs(x0)*15.)*exp(-abs(y-.5)*8.)*.99);
    }
    col=mix(ink,body,clamp(mid*.91+paint*.17,0.,1.));
    col=mix(col,light,clamp(core*(.79+.21*paint)+peak*.58+fleck*.38,0.,1.));
    a=op*max(max(charcoal*.99,mid*1.17),max(core*1.34,fleck*.74));
    if(layer>1.5){
     col=mix(body,light,clamp(core*.86+peak*.84,0.,1.));
     a=op*max(core*.83,peak*.88)*(1.-smoothstep(.24,.50,abs(x0)));
    }
    col=pow(max(col,vec3(0.)),vec3(.62));
   }
   if(a<.013)discard;gl_FragColor=vec4(col,clamp(a,0.,.99));
 }`;
 function meshKit(T,scene){
  if(state?.scene===scene)return state;
  if(state)for(const mesh of state.meshes){state.scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
  const meshes=[];
  for(let i=0;i<3;i++){
   const geo=new T.PlaneGeometry(1,1,40,10);
   const mat=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{ink:{value:new T.Color()},body:{value:new T.Color()},light:{value:new T.Color()},motif:{value:0},phase:{value:0},op:{value:0},layer:{value:i},cel:{value:0}}});
   const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=10+i;scene.add(mesh);meshes.push(mesh);
  }
  return state={scene,meshes};
 }
 function surface(f,x,y,l){
  const shape=f.shape,u=f.u,H=Math.PI, phase=x*2-1;
  if(shape==='shurikenOrbit'){
   const axis=norm(f.dir),side=norm(cross([0,1,0],axis)),roof=norm(cross(axis,side));
   const th=f.spin+l*Math.PI+x*(l===1?4.7:5.72),fade=(1-x)**.76;
   const radius=(.126+.161*fade+.016*Math.sin(x*11+f.spin))*f.scale,wide=(y-.5)*(.29+.069*Math.sin(th*1.1))*(f.cel?1.48:1)*fade;
   const r=radius+wide;
   const arc=add(m(side,Math.cos(th)*r),m(roof,Math.sin(th)*r));
   return add(f.p,add(arc,m(axis,-x*f.wakeLength)));
  }
  if(shape==='shurikenPeel'){
   const axis=norm(f.dir),right=norm(cross([0,1,0],axis)),roof=norm(cross(axis,right));
   const x0=x-.5,w=f.scale*(.61+.62*u)*(f.cel?1.18:1),edge=(y-.5)*w;
   const curl=x0*(l===1?2.45:2.02),splay=l===1?.71:1;
   const a=Math.sin(curl)*w*.77*splay+edge*.20;
   const b=(.57*x0+.64*x0*x0+.52*x0*x0*x0)*w*splay+edge*(l===1?.62:1.04)+
    (l===1?.37*u:0)*Math.sin(Math.PI*x);
   const c=-x0*x0*w*(.55+1.5*u)-(l===1?.08*u*Math.sin(Math.PI*x):0)+edge*(.47+.16*Math.sin(curl));
   return add(f.p,add(m(right,a),add(m(roof,b),m(axis,c))));
  }
  if(shape.startsWith('mouse')||shape.startsWith('shuriken')){
   const isQ=shape.startsWith('shuriken'),form=mouseForms[f.variant]??mouseForms[0];
   const contact=f.type==='contact';
   const raw=norm(f.dir),turn=isQ?(l===2?1.39:l?.67:-.12):form.yaw+(l===2?1.26:l?.82:0);
   const axis=norm([raw[0]*Math.cos(turn)+raw[2]*Math.sin(turn),raw[1]*.38,raw[2]*Math.cos(turn)-raw[0]*Math.sin(turn)]);
   const side=norm(cross([0,1,0],axis)),up=norm(cross(axis,side)),wave=Math.sin(Math.PI*x);
   const edge=(y-.5)*( .19+.68*wave )*f.scale*(f.cel?1.16:1);
   let a,b,c;

   if(isQ){
    const flight=shape==='shurikenWind',flick=shape==='shurikenFlick';
    a=(flight?.22:flick?.40:.71)*phase*f.scale+edge*.28;
    c=edge*(flight?.73:.45)+(.11+.13*u)*Math.cos(phase*1.6);
    b=edge*(flight?.45:1.05)+wave*(flick?.20:.27)*f.scale+.11*phase+(l?.078:0);
   }else{
    const guard=shape==='mouseGuard',reach=(guard?.60:.74+.42*u)*f.scale,sw=phase*(f.variant===0?1.51:f.variant===1?1.13:1.69);
    a=Math.sin(sw)*reach+edge*form.bank;
    c=(Math.cos(sw)-.66)*reach+edge*(l?.60:.89);
    b=edge*(f.variant===1?1.70:1.17)+(f.variant===1?phase*.65:phase*.15)*f.scale+wave*form.raise*.38+(l?.09:-.048);
   }
   if(contact){
    // Recenter each patch analytically; even the perpendicular briar
    // actually goes through COMBAT contact, not a projected estimate.
    if(isQ){b-=.27*f.scale+(l?.078:0);c-=.11+.13*u;}
    else{b-=form.raise*.38+(l?.09:-.048);c-=.34*(.74+.42*u)*f.scale;}
    if(l===2){a*=.48;b*=.79;c*=.42;}
   }
   const p=add(f.p,add(m(side,a),add(m(up,b),m(axis,c+(!contact&&l?.078:0)))));
   p[1]=Math.max(.052,p[1]);return p;
  }
  const raw=norm(f.dir),turn=l?(.71+.24*f.variant):0;
  const axis=norm([raw[0]*Math.cos(turn)+raw[2]*Math.sin(turn),raw[1],raw[2]*Math.cos(turn)-raw[0]*Math.sin(turn)]);
  const side=norm(cross([0,1,0],axis)),up=norm(cross(axis,side)),cut=shape==='cut'||shape==='claw'||shape==='edge'||shape==='cleave';
  const foot=shape==='pulse'||shape==='crush'||shape==='eruption';
  let breadth=f.scale*(shape==='crest'?2.27:cut?1.91:shape==='dart'?1.07:1.75)*(.80+.83*u);
  let length=f.scale*(shape==='dart'?1.75:shape==='plume'?1.54:shape==='pulse'?1.08:.95)*(.72+.56*u);
  const twist=shape==='claw'?.43:shape==='crest'?-.19:shape==='petals'?.38:.12;
  const spin=f.variant===1?-.82:f.variant===2?.55:twist;
  const wave=Math.sin(H*x);
  let a=phase*breadth*.57,b=(y-.5)*length*(.38+.72*wave),c=0;
  if(cut){
   const sweep=(shape==='cleave'?1.77:1.20)*phase,rad=.54+.25*u;
   a=Math.sin(sweep)*(rad+f.scale*.63)+b*Math.sin(spin);
   c=(Math.cos(sweep)-.89)*length+b*Math.cos(spin);
   b=b*1.59+.25*wave+.25*phase*spin+(l?.16:-.055);
  }else if(shape==='dart'){
   a=(y-.5)*breadth*(.66+.38*wave);c=phase*length;b=b*.52+.12*wave+(l?.077:0);
  }else if(shape==='crest'){
   c=(y-.48)*length+.55*wave*u;b=(.13+.62*y)*wave+.15*Math.sin(x*11-u*7);
  }else if(shape==='plume'){
   c=(y-.30)*length;b=(.12+y*.71)*wave+.16*Math.sin(x*13+u*4);
  }else if(foot){
   c=(y-.58)*length+.35*Math.cos(phase*1.72)*u;b=.10+(y*y)*.61*wave;
  }else{
   c=(y-.42)*length+.21*wave;b=.13+.33*wave+.17*Math.sin(x*10.+u*4);
  }
  const p=add(f.p,add(m(side,a),add(m(up,b),m(axis,c+(l?.067:0)))));
  p[1]=Math.max(.055,p[1]);return p;
 }
 function draw(T,scene){
  frame=sample();nativeStats={shown:0,depthTest:true,history:0};
  if(!frame||frame.fade<.02){if(state)for(const mesh of state.meshes)mesh.visible=false;return;}
  const k=meshKit(T,scene),f=frame;
  for(let l=0;l<k.meshes.length;l++){
   const mesh=k.meshes[l],attribute=mesh.geometry.attributes.position,U=mesh.geometry.attributes.uv;
   if((l===1&&f.type==='windup')||(l===2&&(id!=='mouse'||f.type!=='contact'||f.u>.55))){mesh.visible=false;continue;}
   for(let i=0;i<U.count;i++){
    const p=surface(f,U.getX(i),U.getY(i),l);attribute.setXYZ(i,...p);
   }
   attribute.needsUpdate=true;
   const [key,dark,tint,hot]=f.style,un=mesh.material.uniforms;
   un.ink.value.set(dark);un.body.value.set(tint);un.light.value.set(hot);
   const compact=id==='mouse'&&crowdReadability;
   if(l===2&&f.tag==='peel'||compact&&l===2){mesh.visible=false;continue;}
   un.motif.value=key;un.phase.value=f.u;
   const boost=compact?((f.tag==='needle'||f.tag==='peel')?(l===1?.55:1.08):(l===1?.52:.83)):
    (id==='mouse'?(l===2?1.17:l===1?.89:1.12):(l===1?.88:1.04));
   un.op.value=f.cel?f.fade*(l===0?1.19:l===1?.83:.79):f.fade*boost;
   un.cel.value=f.cel?1:0;
   mesh.visible=true;nativeStats.shown++;
  }
 }
 // The fallback uses the same scene-plane projection, not a full-screen flash.
 let fx=null;
 function fallback(){
  if(backend==='three'){if(fx)fx.hidden=true;return;}
  const f=sample(),e=$('#viewport');
  if(!f||!e||f.fade<.02){if(fx)fx.hidden=true;return;}
  if(!fx){fx=document.createElement('canvas');fx.setAttribute('aria-hidden','true');
   Object.assign(fx.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});e.append(fx);}
  const w=e.clientWidth,h=e.clientHeight;
  if(fx.width!==w)fx.width=w;if(fx.height!==h)fx.height=h;
  const ctx=fx.getContext('2d');if(!ctx)return;
  fx.hidden=false;ctx.clearRect(0,0,w,h);
  const ya=viewer.yaw*Math.PI/180,pi=viewer.pitch*Math.PI/180,d=viewer.dist/viewer.zoom,t=viewer.target;
  const eye=[t[0]+d*Math.cos(pi)*Math.sin(ya),t[1]+d*Math.sin(pi),t[2]+d*Math.cos(pi)*Math.cos(ya)];
  const mat=mvLookAt(eye,t,[0,1,0]),fov=h/(2*Math.tan(.62/2));
  function proj(p){const a=vfxPoint(mat,...p);return a[2]<-.10?[w*.5-a[0]*fov/a[2],h*.5+a[1]*fov/a[2]]:null;}
  if(f.shape==='shurikenOrbit'){
   for(let l=0;l<2;l++)for(let i=0;i<27;i++){
    const u=i/27,p=proj(surface(f,u,.51,l)),q=proj(surface(f,(i+1)/27,.51,l));
    if(!p||!q)continue;
    ctx.globalAlpha=f.cel?Math.min(1,f.fade*1.8)*Math.min(1,(1-u)*2.65):f.fade*(1-u)**1.17;ctx.lineCap='round';
    if(f.cel){
     ctx.strokeStyle=f.style[1];ctx.lineWidth=(1-u)*6.8+.8;
     ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
    }
    ctx.strokeStyle=f.style[2];ctx.lineWidth=(1-u)*(f.cel?4.8:3.2)+.65;
    ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
    ctx.strokeStyle=f.style[3];ctx.lineWidth=(1-u)*1.23+.46;ctx.stroke();
   }
   ctx.globalAlpha=1;return;
  }
  if(f.cel||f.shape==='shurikenPeel'){
   const layers=f.cel&&f.type==='windup'?1:2;
   for(let l=0;l<layers;l++)for(let band=0;band<3;band++){
    ctx.fillStyle=f.style[band+1];ctx.globalAlpha=f.cel?Math.min(1,f.fade*(l?1.11:1.55)):f.fade*([.85,.89,.81][band])*(l?.49:1);
    ctx.beginPath();
    for(let k=0;k<2;k++)for(let i=0;i<=36;i++){
     const x=(k?36-i:i)/36,taper=Math.sin(Math.PI*x)**.72;
     const rough=.05*Math.sin(91*x+band)+.035*Math.sin(143*x);
     const y=.5+(band===2?.095:0)+(k?-1:1)*([.35,.245,.058][band]+rough)*taper*(f.cel&&f.hits?1-.78*sat((f.u-.48)/.52):1);
     const p=proj(surface(f,x,y,l));if(p)ctx.lineTo(...p);
    }
    ctx.closePath();ctx.fill();
   }
   ctx.globalAlpha=1;return;
  }
  for(let l=0;l<3;l++){
   ctx.globalAlpha=f.fade*(f.style[0]>11?[.79,.88,.94]:[.22,.52,.79])[l];ctx.fillStyle=f.style[l+1];ctx.beginPath();
   for(let k=0;k<2;k++)for(let i=0;i<=31;i++){
    const x=(k?31-i:i)/31,taper=Math.sin(Math.PI*x)**.72,b=(k?-1:1)*(.27-.065*l)*taper;
    const y=.53+b+.063*Math.sin(x*(f.style[0]+4)+f.u*11)+.047*Math.sin(x*43+l);
    const q=proj(surface(f,x,y,0));if(q)ctx.lineTo(...q);
   }
   ctx.closePath();ctx.fill();
  }
  ctx.globalAlpha=1;
 }
 const previousDraw=window.magpieNativeDraw;
 window.magpieNativeDraw=function(T,scene,camera,renderer){const r=previousDraw?.(T,scene,camera,renderer);draw(T,scene);if(fx)fx.hidden=true;return r;};
 const previousRender=DomViewer.prototype.render;
 DomViewer.prototype.render=function(){const r=previousRender.apply(this,arguments);fallback();return r;};
 const oldSample=window.forgeVfxV2.sample;
 window.forgeVfxV2.sample=function(source){
  const mouseCast=id==='mouse'&&clip==='cast';
  if(id==='mouse'&&inkCel&&['attack','cast'].includes(clip))return [];
  let out=oldSample.call(this,source);
  if(mouseCast)out=out.filter(x=>!['stun','stunCrown'].includes(x.beat));
  if(!profiles[id]||window.forgeAnimeEnabled===false||!['attack','cast'].includes(clip)||(clip==='cast'&&preserveQ.has(id)))return out;
  const result=out.filter(x=>x.kind!=='ribbon'&&x.kind!=='ring'&&x.beat!=='impact'&&x.beat!=='rupture'&&(!mouseCast||!['fleck','dust'].includes(x.beat))&&
    (id!=='mouse'||!inkCel||!['edge','release','reward','bountyBurst','fleck','steel'].includes(x.beat))&&
    (id!=='mouse'||!['bladeAir','wind','compression','groundEcho','heat'].includes(x.beat))&&
    (id!=='mouse'||!crowdReadability||!['dust','footwork','grit','stunCrown'].includes(x.beat)));
  return result;
 };
 window.forgeAnimeQA={profiles,styles:style,mouseForms,sample,surface,crowdReadability:()=>crowdReadability,stats:()=>nativeStats,
  frame:()=>frame,depth:()=>state?.meshes.every(x=>x.material.depthTest)??true};
})();

motion();bountyTrigger();bountyGold();vfx();materialProfile();materialShader();demo();

}
