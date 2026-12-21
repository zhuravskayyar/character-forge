import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {BALANCE,STAGE,duration} from './rules.js?forgeRev=6811564c1045e3ac2532&v=7-grace';
import {attackGesture} from './attack-motion.js?forgeRev=49477ea88c8de4628a35&v=10-guardian';
import {requiemGesture} from './requiem-motion.js?forgeRev=5c7d06df3cf51ed6ba6e';
import {applyCombatFeet,combatWeight} from './feet.js?forgeRev=53f30423780b36e4e89b&v=2-grace';
import {applyFelineExpression} from './feline-secondary.js?forgeRev=5f8e5322961fd4eb3d07&v=2-grace';
import {felineTorso} from './feline-torso.js?forgeRev=c7b92cb9aac42fc28495';
import {applyStalk} from './stalk.js?forgeRev=58d9ca9cc8f371604baf';
import {coatTint,tailTint,faceTint} from './rank-coat.js?forgeRev=593d67ba84854e7f4a74';
import {rankFurRows} from './rank-fur.js?forgeRev=4e695940d18816ba3a9a';
const meshGeo=new T.BoxGeometry(1,1,1);
const plush=new T.MeshStandardMaterial({roughness:.88,metalness:.015});
const pupil=new T.MeshStandardMaterial({color:'#140f13',roughness:.37});
const glow=new T.MeshStandardMaterial({color:'#ffbb59',emissive:'#db4d16',emissiveIntensity:.46,roughness:.56});
const glint=new T.MeshBasicMaterial({color:'#ffe5ae'});
const claw=new T.MeshStandardMaterial({color:'#a59b85',roughness:.72});
const hash=(x,y,z)=>{let n=Math.imul(x+641,73856093)^Math.imul(y+1023,19349663)^Math.imul(z+867,83492791);n^=n>>>13;return (n>>>0)%255/255};
const g=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a};
const c=new T.Color(),mx=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sz=new T.Vector3();
const mat=(hex,r=.83)=>new T.MeshStandardMaterial({color:hex,roughness:r});
function box(p,x,y,z,w,h,d,m,rot=0){
 const o=new T.Mesh(meshGeo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=rot;o.castShadow=true;p.add(o);return o;
}
function batch(p,items){
 const o=new T.InstancedMesh(meshGeo,plush,items.length);o.castShadow=true;o.receiveShadow=true;
 items.forEach((a,i)=>{mx.compose(v.set(a[0],a[1],a[2]),q.identity(),sz.set(a[3],a[4],a[5]));o.setMatrixAt(i,mx);c.set(a[6]).multiplyScalar(a[7]??1);o.setColorAt(i,c);});
 p.add(o);return o;
}
function fur(p,rx,ry,rz,step,col,filter,contains,rankFilter){
 const trace=[],cells=new Set(),a=Math.ceil(rx/step),b=Math.ceil(ry/step),zMax=Math.ceil(rz/step);
 for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)for(let k=-zMax;k<=zMax;k++){
  const x=i*step,y=j*step,z=k*step;
  if(contains?contains(x,y,z):(x/rx)**2+(y/ry)**2+(z/rz)**2<1.005)cells.add(i+','+j+','+k);
 }
 const sides=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
 for(const key of cells){
  const [i,j,k]=key.split(',').map(Number);
  if(sides.every(([x,y,z])=>cells.has((i+x)+','+(j+y)+','+(k+z))))continue;
  const x=i*step,y=j*step,z=k*step,r=hash(i,j,k);
  trace.push([x,y,z,step*1.013,step*1.013,step*1.013,filter?.(x,y,z,r)??col,.86+r*.21]);
 }
 const mesh=batch(p,trace);
 if(rankFilter){
  const layers=[mesh.instanceColor.array.slice()];
  for(const rank of [2,3]){
   const t=new Float32Array(layers[0].length);
   trace.forEach(([x,y,z,w,h,d,_,gain],i)=>{const random=Math.max(0,Math.min(1,(gain-.86)/.21));c.set(rankFilter(rank,x,y,z,random)).multiplyScalar(gain).toArray(t,3*i);});
   layers.push(t);
  }
  mesh.setRank=r=>{mesh.instanceColor.array.set(layers[r-1]);mesh.instanceColor.needsUpdate=true;};
 }
 return mesh;
}
const charcoal='#40414a',coal='#2b2d36',ash='#77727c',gray='#565762';
// One low pear-shaped mass: broad on the haunches, compact at the collar.
function barrel(x,y,z){
 const hip=Math.exp(-(((y+.32)/.34)**2)),armpit=Math.exp(-(((y-.41)/.22)**2));
 const t=(y+.095)/(y<-.095?.596:.721),center=.013+.095*hip;
 const side=.756+.143*hip-.031*armpit,deep=z>center?.559+.168*hip:.535+.078*hip;
 return (Math.abs(x)/side)**2.32+t*t+(Math.abs(z-center)/deep)**2.26<1.006;
}
function chestTint(x,y,z,r){
 const abs=Math.abs(x),bib=z>.37-.17*Math.min(1,abs/.53)&&y<.255&&y>-.52&&abs<.285+.096*Math.cos((y+.26)*4);
 if(bib)return y<-.10?(r>.78?'#6c686e':'#625f68'):(r>.81?'#5c5962':'#55535d');
 const tabby=Math.sin(23*y+3.45*z+2.35*abs+3.1*abs*abs);
 if((abs>.342||z<-.207)&&tabby>.39)return r>.92?'#363741':'#282a33';
 return r>.89?'#4e4c56':charcoal;
}
function headFur(p){
 const bone='#4b4b55',shadow='#2b2c35',jawAsh='#63636c',sides=[],forms=[],faceCoats=[];
 const elderIris=glow.clone();elderIris.color.set('#ffe0be');elderIris.emissive.set('#c4734b');elderIris.emissiveIntensity=.33;
 faceCoats.push(fur(p,.589,.342,.432,.076,charcoal,(x,y,z,r)=>{
  if(z>.237&&y<-.048)return y<-.152?jawAsh:'#54545d';
  if(z>.21&&y>.145){const a=Math.abs(x),fold=Math.abs(y-(.186+.46*a));if(a<.058||(a<.32&&fold<.039))return shadow;}
  if(z>.19&&Math.abs(x)>.31&&Math.sin(24*y+Math.abs(x)*2.7)>.49)return shadow;
  return r>.91?bone:charcoal;
 },(x,y,z)=>(x/.589)**2+(y>0?Math.abs(y/.342)**2.4:(y/.342)**2)+(z/.432)**2<1.005,(rank,x,y,z,h)=>faceTint(rank,'skull',x,y,z,h)));
 const jaw=g(p,0,-.168,.190);jaw.name='jaw-hinge';
 fur(g(jaw,0,-.056,.018),.411,.144,.265,.073,jawAsh,(x,y,z,r)=>y<-.064?'#454751':r>.86?'#6b6870':jawAsh);
 const nose=mat('#292029',.45),lips=mat('#211d27'),wmat=mat('#9f929e',.89),rim=mat('#252530'),brow=mat(gray);
 box(p,0,-.072,.426,.161,.083,.119,nose);
 box(p,0,-.110,.448,.065,.060,.069,nose);
 box(jaw,0,-.058,.197,.211,.028,.058,lips);
 const mouth=box(p,0,-.234,.383,.203,.062,.047,mat('#1e1720'));mouth.visible=false;
 for(const side of [-1,1]){
  const whiskers=[];
  const jowl=g(p,side*.431,-.128,.168);jowl.rotation.z=-side*.13;
  faceCoats.push(fur(jowl,.254,.217,.279,.078,bone,(x,y,z,r)=>{
   const line=y+side*x*.35-z*.27;
   if(z>.022&&Math.cos(line*39)>.53)return shadow;
   if(y<-.064)return z>.08?'#51535c':'#3e414a';
   return r>.88?'#686570':bone;
  },null,(rank,x,y,z,h)=>faceTint(rank,'cheek',x,y,z,h,side)));
  const face=g(p,.154*side,-.140,.378);
  faceCoats.push(fur(face,.229,.125,.129,.047,ash,(x,y,z)=>y<-.055?'#5c5260':z>.07?'#837987':ash,null,(rank,x,y,z,h)=>faceTint(rank,'nose',x,y,z,h)));
  box(face,.052*side,.052,.120,.026,.018,.018,claw);
  box(face,.115*side,.015,.118,.023,.019,.016,claw);
  // Establish a whisker root at the inside end of the original fiber.
  // Neutral render is unchanged; secondary motion no longer pivots at a loose tip.
  for(let i=0;i<3;i++){
   const len=.273-.030*i,o=box(p,side*(.486+.015*i),-.086-.038*i,.475-.004*i,len,.017,.024,wmat,side*(.188-.135*i));o.rotation.y=side*.09;
   const offset=new T.Vector3(-side*len*.46,0,0).applyEuler(o.rotation),pos=o.position.clone().add(offset);
   const pivot=g(p,pos.x,pos.y,pos.z);pivot.name='whisker-'+side+'-'+i;
   pivot.add(o);o.position.copy(offset).multiplyScalar(-1);whiskers.push(pivot);
  }
  box(p,side*.278,.056,.377,.303,.150,.100,rim,side*.117);
  const iris=box(p,side*.277,.057,.424,.224,.093,.031,glow,side*.117);
  box(p,side*.272,.059,.443,.035,.092,.019,pupil,side*.04);
  box(p,side*.239,.077,.447,.026,.025,.015,glint);
  const brow1=box(p,side*.281,.132,.423,.271,.075,.082,brow,side*.125);
  const brow2=g(p,side*.280,.147,.419),brow3=g(p,side*.279,.128,.427);
  brow2.rotation.z=side*.19;brow3.rotation.z=side*.235;
  // Compact diagonal brows are paired with the crown-less, wide feline skull.
  // Layering tapered fur into the brow keeps the amber iris entirely visible.
  batch(brow2,[
   [0,.013,-.009,.279,.066,.103,'#525260'],
   [side*.091,.052,-.030,.177,.045,.099,'#666273'],
   [side*.150,.063,-.050,.086,.041,.087,'#474753'],
  ]);
  batch(brow3,[
   [0,.012,.005,.298,.061,.092,'#8e8999'],
   [side*.088,.044,-.026,.218,.048,.105,'#a6a1ac'],
   [side*.162,.066,-.057,.128,.044,.094,'#858393'],
   [side*.108,.046,.026,.057,.024,.021,'#6e5456'],
   [side*.148,.061,.011,.036,.020,.025,'#705658'],
  ]);
  const cheek2=g(p,side*.546,-.145,.144),cheek3=g(p,side*.504,-.150,.165);
  const coat2=[],coat3=[];
  for(let i=0;i<6;i++){
   const u=i/5,w=1-u*.47,asym=side===1?1:.76;
   // Rank II: taper out and back rather than over the eye or across the muzzle.
   coat2.push([side*(.048+.140*u)*asym,-.058-.166*u,.082-.119*u,.168*w,.089*w,.147*w,i%2?'#555260':'#454650'],
    [side*(.071+.142*u)*asym,-.077-.166*u,.122-.124*u,.085*w,.065*w,.075*w,'#6b6774']);
   // Rank III: wide, low old-tom jowl, with unbroken rooted tufts on both sides.
   const x=side*(.025+.181*u),y=-.087-.149*u,z=.055-.044*u;
   coat3.push([x,y,z,.222*w,.164*w,.205*w,i%3===0?'#373944':'#484853'],
    [x+side*.056,y-.032,z+.052,.141*w,.115*w,.117*w,i%2?'#928a9e':'#7b758a']);
   if(i===3||i===4)coat3.push([x+side*.071,y-.042,z+.098,.060*w,.036*w,.044*w,i===3?'#76585a':'#604d51']);
  }
  batch(cheek2,coat2);batch(cheek3,coat3);
  // Broad recessed ear bowls, thick roots and slightly hooked blunt tips.
  const ear=g(p,side*.369,.253,-.040);ear.rotation.z=-side*.19;ear.rotation.x=-.13;
  const earRows=[[-.010,.000,.334,.084,.257],[0,.063,.315,.070,.236],[.016,.124,.275,.065,.210],[.034,.180,.215,.060,.173],[.048,.231,.154,.055,.145],[.058,.274,.087,.051,.110],[.049,.308,.042,.035,.080]];
  const ear1=g(ear),ear2=g(ear),ear3=g(ear);
  batch(ear1,earRows.flatMap(([x,y,w,h,d],i)=>{
   const row=[[x*side,y,-.008-i*.004,w,h,d,i===0?gray:charcoal]];
   if(i>0&&i<6)row.push([(x-.034)*side,y-.013,.012+i*.001,w*.57,h*.80,d*.86,coal]);
   if(i>0&&i<5)row.push([(x-.028)*side,y-.006,d*.50-.010,w*.45,h*.68,.016,i<3?'#80616d':'#896b75']);
   if(i<4)row.push([(x+w*.43)*side,y-.035,-d*.13,.081,.084,.118,i%2?coal:gray]);
   return row;
  }));
  // Both forms use the very same animated ear hinge. II adds a distinct
  // tapered lynx tuft; III settles into a short broad rounded old-tom ear.
  function sculptEar(group,rows,shade,bowl){
   batch(group,rows.flatMap(([x,y,w,h,d],i)=>{
    const row=[[x*side,y,-.012-i*.004,w,h,d,i===0?gray:shade]];
    if(i>0&&i<rows.length-2)row.push([(x-.024)*side,y-.007,d*.47-.009,w*.49,h*.70,.016,bowl]);
    if(i<3)row.push([(x+w*.43)*side,y-.016,-d*.13,.083,.086,.112,i%2?coal:gray]);
    return row;
   }));
  }
  ear2.rotation.z=-side*.050;
  sculptEar(ear2,[[-.007,.001,.319,.082,.242],[.008,.066,.290,.071,.223],[.025,.126,.248,.064,.186],[.046,.184,.201,.060,.155],
   [.066,.231,.150,.054,.127],[.086,.278,.105,.052,.107],[.100,.322,.067,.046,.085],[.112,.360,.039,.037,.060],
   [.114,.387,.022,.022,.041]],'#494953','#977585');
  ear3.position.set(side*.034,-.012,-.041);ear3.rotation.z=-side*.28;
  sculptEar(ear3,[[-.015,.002,.361,.084,.269],[.004,.064,.341,.074,.247],[.028,.116,.295,.066,.208],[.049,.168,.248,.063,.184],
   [.064,.213,.184,.058,.149],[.070,.253,.120,.052,.110],[.074,.276,.067,.028,.080]],'#41414b','#765560');
  ear.name='ear-'+side;sides.push({ear,sign:side,whiskers});
  forms.push({ear1,ear2,ear3,brow1,brow2,brow3,cheek2,cheek3,iris});
 }
 const setRank=r=>{for(const coat of faceCoats)coat.setRank(r);for(const f of forms){
  f.iris.material=r===3?elderIris:glow;
  f.ear1.visible=f.brow1.visible=r===1;
  f.ear2.visible=f.brow2.visible=f.cheek2.visible=r===2;
  f.ear3.visible=f.brow3.visible=f.cheek3.visible=r===3;
 }};
 setRank(1);
 return {jaw,mouth,sides,setRank};
}
// Four short feline digits, stacked from a common pad. Claws stay in fur until extension.
const toeFur=mat('#4b4b55'),toeTop=mat('#595862'),toeClaw=mat('#817987',.79);
function pawDigits(parent,kind){
 const fore=kind==='fore',digits=[];
 for(let i=0;i<4;i++){
  const n=i-1.5,middle=i===1||i===2;
  const joint=g(parent,n*(fore?.123:.124),fore?-.079:-.049,(fore?.138:.176)+(middle?.051:.008));
  const size=middle?1:.88;
  box(joint,0,0,.043,.115*size,(fore?.117:.116)*size,.15*size,toeFur);
  box(joint,0,.027,.077,.091*size,.064*size,.102*size,toeTop);
  const nail=box(joint,0,-.021,.096,.033,.026,.072,toeClaw);
  nail.rotation.x=.30;digits.push({joint,nail,n,middle});
 }
 return digits;
}
// A rank grows the furry silhouette without changing the support pad or
// claw joints. All extra boxes sit above, and behind, the existing toe shell.
function pawRankFur(pad,ankle,fore){
 const mature=g(pad),elder=g(pad);
 const matureAnkle=g(ankle),elderAnkle=g(ankle);
 const pads2=[],pads3=[],wrists2=[],wrists3=[];
 for(const sign of [-1,1]){
  // Mature broadens the soft sides of the paw, not a hard metal cuff.
  const padX=fore?.230:.231,outer=fore?.272:.274;
  for(let i=0;i<5;i++){
   const j=i-2,z=.016+j*.064,u=1-Math.abs(j)*.13;
   pads2.push([sign*(padX+.034*u),-.003+.018*Math.cos(j*.8),z,.115*u,.073,.100,i===2?'#55545d':charcoal,.94]);
   if(i!==0&&i!==4)pads2.push([sign*(outer+.010*u),.025+.016*u,z-.018,.074*u,.056,.073,i%2?gray:coal,.95]);
  }
  for(let i=0;i<3;i++){
   const y=(fore?-.171:-.134)+i*.065,z=.032-(i*.018),x=sign*((fore?.178:.159)+.012*i);
   wrists2.push([x,y,z,.097,.097,.129,i===1?gray:charcoal,.93]);
  }
  // At ★★★ silhouette flares backward from the fore knuckles like guard hairs;
  // the hind paws only get a small tuft so the stance does not read as boots.
  for(let i=0;i<(fore?4:2);i++){
   const u=i*.25,z=(fore?.095:.026)-i*.062,x=sign*((fore?.278:.267)+.025*Math.sin(u*Math.PI));
   pads3.push([x,.049+.021*u,z,fore?.103:.078,.066,.094,i%2?gray:coal,.94]);
   if(fore)pads3.push([x+sign*.044,.070+.019*u,z-.032,.065,.044,.067,i===0?gray:charcoal,.93]);
  }
  if(fore)for(let i=0;i<4;i++){
   const x=sign*(.202+i*.018),y=-.130+i*.042,z=-.018-i*.021;
   wrists3.push([x,y,z,.109-i*.016,.100-i*.012,.141-i*.013,i===2?gray:charcoal,.95]);
  }
 }
 batch(mature,pads2);batch(elder,pads3);batch(matureAnkle,wrists2);if(wrists3.length)batch(elderAnkle,wrists3);
 mature.name=fore?'mature-fore-pad':'mature-hind-pad';elder.name=fore?'elder-fore-knuckle':'elder-hind-fur';
 matureAnkle.name=fore?'mature-fore-fur':'mature-hind-fur';elderAnkle.name=fore?'elder-wrist-tuft':'elder-hock';
 return {setRank(r){
  mature.visible=r>=2;elder.visible=r>=3;matureAnkle.visible=r>=2;elderAnkle.visible=r>=3;
 }};
}
function makeArm(p,side){
 const a=g(p,.66*side,.07,.07),fore=g(a,0,-.36,0),paw=g(fore,0,-.29,.047);
 a.name=side<0?'scapula-L':'scapula-R';fore.name='fore-elbow';paw.name=side<0?'fore-paw-L':'fore-paw-R';
 fur(a,.274,.426,.282,.088,charcoal,(x,y,z)=>z>.11&&y>.10?gray:Math.sin(21*y+4*z)>.60?coal:charcoal);
 fur(fore,.222,.319,.238,.072,charcoal,(x,y,z)=>Math.sin(24*y+4*z)>.52?coal:z>.05?gray:charcoal);
 fur(paw,.278,.175,.235,.066,charcoal,(x,y,z)=>y<-.066?coal:z>.115?'#484753':charcoal);
 const digits=pawDigits(paw,'fore'),rankFur=pawRankFur(paw,fore,true);
 return {a,fore,paw,side,digits,rankFur};
}
function leg(p,side){
 const a=g(p,side*.405,.68,-.182),b=g(a,0,-.302,-.055),foot=g(b,0,-.213,.156);
 a.name=side<0?'rear-haunch-L':'rear-haunch-R';b.name='hock';foot.name='grounded-paw';
 const haunch=g(a,side*.037,.046,-.074);
 fur(haunch,.279,.366,.321,.078,charcoal,(x,y,z,r)=>{
  if(y<-.105||z<-.22)return r>.62?'#35343c':coal;
  if(z>.11&&Math.sin(21*y+Math.abs(x)*5)>.54)return '#353641';
  return r>.87?'#55525d':charcoal;
 });
 const rear=g(a,side*.015,-.094,-.125);
 fur(rear,.180,.253,.207,.082,coal,(x,y,z,r)=>r>.78?'#42434c':coal);
 fur(b,.174,.241,.185,.073,charcoal,(x,y,z)=>y<-.059?coal:gray);
 const ankle=g(b,0,-.161,.036);
 fur(ankle,.148,.113,.154,.064,charcoal,(x,y,z)=>y<-.043?coal:charcoal);
 fur(foot,.281,.151,.282,.068,gray,(x,y,z)=>y<-.061?coal:z>.17?'#484753':gray);
 const digits=pawDigits(foot,'hind');
 foot.updateWorldMatrix(true,true);
 const bottom=new T.Box3().setFromObject(foot).min.y-foot.getWorldPosition(new T.Vector3()).y;
 const padRankFur=pawRankFur(foot,b,false),croup=g(a),tufts=[];
 croup.name='elder-croup-guard-fur';
 // The rear three-quarter view gets a restrained tuft following the haunch,
 // where a real tabby's thick guard hairs break the line above the hock.
 for(let i=0;i<4;i++){
  const u=i/3,y=.104+.086*u,x=side*(.129+.036*u),z=-.223-.046*u;
  tufts.push([x,y,z,.191-.068*u,.102,.136,i===1?'#4c4a55':coal,.96]);
  tufts.push([x+side*.038,y+.037,z-.033,.111-.035*u,.083,.101,i===2?gray:charcoal,.94]);
 }
 batch(croup,tufts);
 const rankFur={setRank(r){padRankFur.setRank(r);croup.visible=r>=3;}};
 return {a,b,foot,side,bottom,digits,rankFur};
}
export function createKotsky(scene){
 const root=g(scene),torso=g(root,0,1.05,0),head=g(torso,0,.602,.30);
 root.name='Kotsky';torso.name='chest';head.name='head';
 const shoulderFur=g(torso,0,.321,-.155);
 const coat=fur(torso,.94,.71,.88,.078,charcoal,chestTint,barrel,coatTint);
 coat.name='stocky-tabby-chest';
 fur(shoulderFur,.709,.254,.486,.091,coal,(x,y,z)=>y>.11&&z<.22?'#4d4a55':coal);
 // The fur follows the rear shoulder arc without detached upright prongs.
 for(const [layer,group] of [shoulderFur].entries()){
  const furTufts=[];
  for(const side of [-1,1]){
   for(let i=0;i<7;i++){
    const u=i/6,r=.465+.052*layer,phi=.31+u*1.28;
    const x=side*(.14+Math.sin(phi)*r),z=-.376+u*.36-.043*layer;
    const y=(layer===0?.251:.406+.041*layer)-u*.164+Math.sin(i*2.83+layer)*.036;
    const h=.077+.012*layer,spread=.074+.012*layer;
    for(let j=0;j<3;j++){
     const a=1-j*.25,ox=side*(.021+.018*u)*j,oy=(.013-.038*u)*j,oz=-spread*j*.57;
     furTufts.push([x+ox,y+oy,z+oz,.174*a,h*a,.195*a,j===0?coal:j===1?charcoal:(layer===2?'#555260':gray),.91+i*.015]);
    }
   }
   for(let i=0;i<5;i++){
    const u=i/4,y=(layer===0?.219:.390+.025*layer)-u*.19,x=side*(.538+u*.111+layer*.022),z=.045-u*.18-.05*layer;
    furTufts.push([x,y,z,.182,.087,.194,charcoal],[x+side*.038,y-.038,z-.044,.125,.076,.114,layer===2?gray:coal]);
   }
  }
  batch(group,furTufts);
 }
 const faceRig=headFur(head);
 // The star forms are fitted overlays, not uniform scaling of the stocky body.
 const rankTwo=g(torso),rankThree=g(torso);rankTwo.name='warm-neck-ruff';rankThree.name='smoky-spinal-ruff';
 batch(rankTwo,rankFurRows(2));batch(rankThree,rankFurRows(3));
 rankTwo.visible=rankThree.visible=false;
 const neck=g(torso,0,.321,.212);neck.name='collar';
 const neckCoat=fur(neck,.534,.258,.361,.076,gray,(x,y,z)=>z>.15&&Math.abs(x)<.25?y<-.07?'#756c78':'#65606b':gray,null,(r,x,y,z,h)=>coatTint(r,x,y,z,h,true));
 const arms=[makeArm(torso,-1),makeArm(torso,1)],legs=[leg(root,-1),leg(root,1)];
 // First tuft is rooted within the lower body; following tapered sections overlap through motion.
 const tail=[],tailFur=[],tailCoats=[];let b=g(root,.05,.844,-.435);b.name='tail-root';
 const profile=[.224,.242,.240,.222,.193,.151,.098];
 for(let i=0;i<profile.length;i++){
  const rr=profile[i],shaft=g(b,0,0,-.119);
  tailCoats.push(fur(shaft,rr,rr*.79,.213-i*.004,.064,charcoal,(x,y,z,r)=>{
   if(z<-.061&&i===profile.length-1)return coal;
   if(z>.042&&i!==0&&i!==profile.length-1)return i%2?'#272935':'#3c3b48';
   return r>.82?'#555360':charcoal;
  },null,(rank,x,y,z,h)=>tailTint(rank,i,x,y,z,h)));
  tail.push(b);tailFur.push(shaft);b=g(b,0,0,-.231+i*.005);
 }
 const end=new T.Vector3(),charge=new T.Vector3(),ground=new T.Vector3(),faceMotion={...faceRig,head,tail,tailFur};
 function rank(r){
  r=Math.max(1,Math.min(3,Number(r)|0));
  rankTwo.visible=r===2;rankThree.visible=r===3;
  coat.setRank(r);neckCoat.setRank(r);tailCoats.forEach(m=>m.setRank(r));
  faceRig.setRank(r);[...arms,...legs].forEach(part=>part.rankFur.setRank(r));
 }
 function pose(mode,time,r){
  const clipDuration=duration(mode),t=((time%clipDuration)+clipDuration)%clipDuration;
  const phase=t*2*Math.PI/clipDuration,atk=mode==='attack',cast=mode==='cast',walk=mode==='walk',w=walk?Math.cos(phase):0;
  const motion=atk?attackGesture(t):cast?requiemGesture(t):null;
  const {p=t%BALANCE.interval,variant=0,side=1,wind=0,throwing=0,gather=0,roar=0}=motion??{};
  const animal=felineTorso({mode,variant,p,t,side,baseBody:motion?.body});
  const body=animal.body;
  if(atk){body[0]*=.76;body[4]*=.75;body[5]*=.73;}
  const footState={root,legs,mode,p,t,side,variant,wind,throwing,gather,roar};
  const weight=combatWeight(footState);
  root.position.set(weight.x+.03*Math.sin(phase)*(walk?1:0),weight.y,weight.z);
  const breath=.008*Math.sin(phase);
  const restStoop=atk||cast?0:.018;
  const curl=atk?.036*wind:0;
  torso.position.set(body[0],1.05+body[1]+breath-restStoop-curl,body[2]);
  torso.rotation.set(body[3]+.066*wind+restStoop,body[4],body[5]);
  const neckOffset=animal.collar;
  neck.position.set(neckOffset[0],.321+neckOffset[1],.212+neckOffset[2]);
  neck.rotation.set(neckOffset[3],neckOffset[4],neckOffset[5]);
  const h=animal.head;head.position.set(h[0],.602+h[1],.30+h[2]);
  // Silhouette stays compact at roar peak: layered fur and the collar are not wings.
  const pressure=mode==='aura'&&r===3?.5+.5*Math.sin(phase-.5):0;
  if(walk)torso.scale.setScalar(1);
  else torso.scale.set(1+.025*gather,1,1+.022*roar);
  shoulderFur.scale.set(1+.075*gather,1+.11*roar+.055*pressure,1+.063*roar);
  rankTwo.scale.set(1+.018*roar,1+.043*gather+.066*roar,1+.025*gather);
  rankThree.scale.set(1+.022*roar,1+.049*gather+.071*roar,1+.029*gather);
  let activeHand=arms[1].paw;
  for(const {a,fore,paw,digits,side:s} of arms){
   const angles=motion?.arms[s]??[.025,-.035*s,.235*s,-.24,.18,.022,.08],scap=animal.shoulders[s],wp=animal.paws[s];
   // A bent elbow follows a sliding shoulder; the extremity curls across rather than
   // punching out of a rigid torso. Released effects still sample this exact paw.
   const rake=atk&&s===side?throwing:0,around=[.12,.24,.082][variant]*rake;
   const control=atk?.77:1;
   a.position.set(s*.660+scap[0]*control,.070+scap[1]*control,.070+scap[2]*control);
   a.rotation.set(angles[0]+scap[3]+.164*rake,angles[1]+scap[4]+s*around,angles[2]+scap[5]+s*.049*rake);
   fore.rotation.set(angles[3]+animal.elbows[s]-.112*rake,0,0);
   const wristTurn=.27*rake+.20*roar;
   paw.rotation.set(angles[4]+wp[0],s*wristTurn+wp[1],-s*.60*wristTurn+wp[2]);
   const [spread,curl]=angles.slice(5);
   for(const {joint,nail,n,middle} of digits){
    joint.rotation.y=n*spread;joint.rotation.x=curl;
    nail.position.z=.090+(atk&&side===s?.023*throwing:0)+.025*roar+(middle?.004:0);
   }
   if(s===side)activeHand=paw;
  }
  // Author neutral full rotations even when arriving from another clip; no pose may
  // inherit the previous absolute foot target or quaternion after a random seek.
  for(const {a,b,foot,side:s,bottom,digits} of legs){
   const wave=w*s,lift=walk?Math.max(0,Math.sin(phase)*s):0;
   const hip=-.30+wave*.40+.09*gather+.02*roar,knee=.53+.36*lift;
   a.rotation.set(hip,0,0);b.rotation.set(knee,0,0);foot.rotation.set(-hip-knee,0,0);
   const ankleY=b.position.y*Math.cos(hip)-b.position.z*Math.sin(hip)+foot.position.y*Math.cos(hip+knee)-foot.position.z*Math.sin(hip+knee);
   a.position.set(s*.405,.008+.101*lift-root.position.y-ankleY-bottom,-.182-.015*gather);
   for(const {joint,n} of digits){joint.rotation.x=.10*lift-.063*roar;joint.rotation.y=n*(.035+.035*roar);}
  }
  const walkPose=walk?applyStalk({root,torso,arms,legs,t}):null;
  if(!walk)applyCombatFeet(footState);
  const headPose=walkPose?.head??motion?.head??[-.085,0,0];
  applyFelineExpression(faceMotion,{mode,t,rank:r,side,variant,cycleTime:p,bodyYaw:torso.rotation.y,duration:clipDuration,interval:BALANCE.interval,release:STAGE.attackRelease,castRelease:STAGE.castRelease,baseHead:[headPose[0]+h[3],headPose[1]+h[4],headPose[2]+h[5]]});
  root.updateMatrixWorld(true);
  return {wind,throwing,gather,roar,p,side,variant,origin:()=>activeHand.getWorldPosition(end),chargeOrigin:()=>torso.localToWorld(charge.set(0,.12,.485)),fearOrigin:()=>root.getWorldPosition(ground).setY(.018)};
 }
 rank(1);return {root,pose,rank};
}
