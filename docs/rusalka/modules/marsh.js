import {bindMarshShader} from './marsh-shader.js?forgeRev=13942ed4c0a7c8ef00ca&v=flowing-pool';
import {createMarshFlow} from './marsh-advection.js?forgeRev=0b30d0651273e74a4a91&v=flowing-pool';
import {createSurfaceMotion} from './marsh-reactive.js?forgeRev=556eeec07c8a11ea2eb7';
// The ground travels with the model, the reflections do not. +Z points toward her hands.
// All marks (including hand pressure) use geometry so the offline canvas and WebGL read alike.
const TAU=Math.PI*2;
const rows=[
 // z, left x, right x : a streak trailing to her right, torn margins ahead of both palms
 [-1.12,-.35,-.34],[-1.04,-.40,-.22],[-.98,-.38,-.20],[-.93,-.42,-.11],
 [-.87,-.41,.03],[-.82,-.48,.10],[-.77,-.44,.14],[-.71,-.53,.28],
 [-.64,-.56,.34],[-.57,-.66,.35],[-.51,-.63,.43],[-.44,-.73,.46],
 [-.34,-.72,.60],[-.25,-.80,.59],[-.16,-.76,.70],[-.06,-.81,.68],
 [.04,-.77,.75],[.14,-.80,.71],[.22,-.72,.79],[.30,-.76,.77],
 [.39,-.71,.80],[.48,-.73,.75],[.54,-.58,.70],[.60,-.60,.66],
 [.65,-.48,.50],[.67,-.34,.43],[.69,-.19,.27],[.71,-.16,.11],[.72,-.06,-.05]
];
const lerp=(a,b,t)=>a+(b-a)*t, sat=x=>Math.max(0,Math.min(x,1));
function limits(z){
 let k=1;while(k<rows.length-1 && rows[k][0]<z) ++k;
 const [z0,a,b]=rows[k-1],[z1,c,d]=rows[k],s=sat((z-z0)/(z1-z0));
 return [lerp(a,c,s),lerp(b,d,s)];
}
const makeBatch=()=>({p:[],i:[]});
function quadStrip(batch,n,pt) {
 const base=batch.p.length/3;
 for(let k=0;k<n;k++){const sides=pt(k,k/(n-1));batch.p.push(...sides[0],...sides[1]);if(k){const a=base+(k-1)*2;batch.i.push(a,a+2,a+1,a+1,a+2,a+3);}}
}
function stroke(b,pts,width,y){
 quadStrip(b,pts.length,(i,t)=>{const a=pts[Math.max(0,i-1)],p=pts[i],c=pts[Math.min(pts.length-1,i+1)];
 const dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1;
 const w=width*(.075+.925*Math.sin(Math.PI*t)**.68);
 return [[p[0]-dz/l*w,y,p[1]+dx/l*w],[p[0]+dz/l*w,y,p[1]-dx/l*w]];});
}
// Curves are drawn in water, not on the character; ends vanish before forming circles.
function curve(x0,z0,x1,z1,x2,z2,x3,z3,n=11){
 return Array.from({length:n},(_,i)=>{const u=i/(n-1),v=1-u;return [
 v*v*v*x0+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3,v*v*v*z0+3*v*v*u*z1+3*v*u*u*z2+u*u*u*z3];});
}
function seedNoise(n){const k=Math.sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k);}
export function createMarsh(T,root,joints={}){
 const water=new T.Group();water.name='Marsh · torn black water';root.add(water);
 const tracked=[], make=(name,b,color,yOrder,parent=water,alpha=1)=>{
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geometry.setIndex(b.i);geometry.computeBoundingSphere();
  const material=new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.15*yOrder,polygonOffsetUnits:-.25});
  const m=new T.Mesh(geometry,material);m.name=name;m.renderOrder=yOrder;parent.add(m);tracked.push(m);return m;};
 // Hand-laid perimeter with backtracking in Z: curled lobes where each palm displaced
 // the water, two broken streams aft. A scanline / ellipse would flatten the front lip.
 const outline=[[-.36,-1.13],[-.27,-1.11],[-.21,-.99],[-.05,-.91],[.06,-.88],
 [.15,-.83],[.11,-.79],[.23,-.71],[.38,-.69],[.43,-.62],[.48,-.64],[.51,-.66],
 [.53,-.63],[.50,-.57],[.40,-.56],[.48,-.48],[.59,-.41],[.57,-.35],[.66,-.28],
 [.68,-.16],[.73,-.08],[.71,.02],[.80,.11],[.82,.18],[.77,.27],[.78,.37],
 [.80,.44],[.77,.49],[.71,.52],[.70,.57],[.63,.65],[.54,.70],[.47,.69],
 [.47,.65],[.52,.62],[.47,.59],[.36,.63],[.31,.66],[.22,.65],[.15,.62],
 [.08,.66],[-.02,.68],[-.09,.66],[-.16,.68],[-.26,.66],[-.28,.62],[-.35,.61],
 [-.44,.63],[-.51,.68],[-.60,.69],[-.68,.64],[-.70,.57],[-.69,.55],[-.63,.57],
 [-.60,.54],[-.67,.51],[-.75,.48],[-.79,.42],[-.76,.36],[-.80,.33],[-.76,.22],
 [-.80,.15],[-.77,.08],[-.81,.00],[-.84,-.09],[-.76,-.15],[-.75,-.21],[-.80,-.28],
 [-.83,-.29],[-.82,-.33],[-.77,-.32],[-.71,-.25],[-.67,-.30],[-.68,-.40],
 [-.62,-.48],[-.64,-.52],[-.57,-.60],[-.54,-.74],[-.49,-.80],[-.48,-.85],
 [-.43,-.85],[-.45,-.91],[-.48,-.97],[-.43,-.96],[-.36,-.87],[-.32,-.90],
 [-.34,-.99],[-.40,-1.07],[-.41,-1.10],[-.36,-1.08],[-.31,-1.05]];
 const depth=makeBatch();
 const shape=outline.map(([x,z])=>new T.Vector2(x,z));
 for(const [x,z] of outline)depth.p.push(x,-.013,z);
 for(const tri of T.ShapeUtils.triangulateShape(shape,[]))depth.i.push(...tri);
 const surface=make('Peat water',depth,0x203735,0);
 const shader=bindMarshShader(T,surface),flow=createMarshFlow(T);water.userData.flow=flow;
 const baseCount=water.children.length,motion=createSurfaceMotion(T,water,outline),ribbons=water.children.slice(baseCount);
 // A sparse, discontinuous network of channels. Some converge where her waist parts the mud;
 // others sweep backwards. Never draw the whole outline or create concentric rings.
 const wakes=makeBatch(), light=makeBatch(),mud=makeBatch(),leaves=makeBatch(),leafEdge=makeBatch();
 const channels=[
 [-.02,-.92,-.42,-.78,-.44,-.47,-.25,-.38],[-.30,-.88,-.39,-.86,-.38,-.77,-.33,-.77],
 [.11,-.70,.22,-.52,.55,-.32,.48,-.19],[.26,-.53,.51,-.46,.63,-.17,.54,-.10],
 [-.50,-.53,-.63,-.43,-.54,-.28,-.43,-.23],[-.65,-.24,-.56,-.27,-.55,-.10,-.62,-.06],
 [.62,-.04,.51,.02,.66,.07,.63,.18],[-.72,.10,-.67,.14,-.64,.18,-.71,.22],
 [-.26,-.22,-.41,-.19,-.48,-.09,-.42,.09],[.20,-.26,.40,-.31,.48,-.17,.41,-.03],
 [-.42,.13,-.41,.25,-.29,.29,-.19,.27],[.28,.25,.37,.22,.46,.14,.45,.07],
 [-.29,.36,-.18,.44,.02,.41,.13,.38],[-.44,.53,-.41,.53,-.35,.58,-.28,.57],
 [.18,.52,.33,.51,.37,.42,.49,.45],[.03,-.52,.09,-.45,.19,-.43,.20,-.40]
 ];
 channels.forEach((c,i)=>{const p=curve(...c);stroke(wakes,p,.0085+i%3*.002,-.006);
 if(i%4!==1){const q=p.slice(1+i%3,6+i%4).map(([x,z])=>[x-.005,z+.004]);stroke(light,q,.0025+i%2*.0012,-.004);}
 });
 // Scattered slicks and a few tiny duckweed fragments break up empty patches without a frame.
 for(let k=0;k<31;k++){const s=seedNoise(k+23),z=-.91+1.50*seedNoise(29+k*3),[a,b]=limits(z);
  const x=lerp(a,b,.12+.76*s),r=.012+.038*seedNoise(k+52),h=r*(.25+.4*s);
  const p=curve(x-r,z,x-r*.4,z+h,x+r*.35,z+h*.5,x+r,z-r*.18,6);
  stroke(k%5===0?leaves:mud,p,k%5===0?.009:.0045,-.003);
  if(k%5===0) stroke(leafEdge,p.slice(1,4).map(([xx,zz])=>[xx,zz+.006]),.0028,-.001);}
 // Clip the static ink to the same padded shoreline as the moving crests. The
 // parent may shift by .004 in X/Z, so reserve that in the interior ball.
 for(const batch of [wakes,light,mud,leaves,leafEdge]){
  const keep=[],v=batch.p;
  for(let i=0;i<batch.i.length;i+=3){const a=batch.i[i]*3,b=batch.i[i+1]*3,c=batch.i[i+2]*3;
   const x=(v[a]+v[b]+v[c])/3,z=(v[a+2]+v[b+2]+v[c+2])/3;
   const r=Math.max(Math.hypot(v[a]-x,v[a+2]-z),Math.hypot(v[b]-x,v[b+2]-z),Math.hypot(v[c]-x,v[c+2]-z));
   if(motion.wet(x,z)>r+.019)keep.push(a/3,b/3,c/3);
  }batch.i=keep;
 }
 const dark=make('Broken flow shadows',wakes,0x30504b,1),glints=make('Thin wet edges',light,0x617f70,2);
 make('Silt drifts',mud,0x112925,2);make('Duckweed',leaves,0x657554,3);make('Duckweed wet tips',leafEdge,0x869268,4);
 const moveSheets=tracked.map(m=>flow.bind(m));
 // Two disjoint raised meniscus pieces hug the waist; no waist object/legs added to the rig.
 const lipB=makeBatch(),lipH=makeBatch();
 for(const s of [-1,1]){const p=curve(s*.16,-.17,s*.36,-.10,s*.35,.105,s*.22,.19,16);
  quadStrip(lipB,p.length,(i,t)=>{let [x,z]=p[i],q=Math.sin(Math.PI*t);return [[x-s*.06*q,.001+q*.029,z],[x+s*.011*q,-.003,z]];});
  stroke(lipH,p.slice(2,10).map(([x,z])=>[x-.006*s,z+.002]),.0038,.014);}
 const lips=new T.Group();lips.name='Waist displaced meniscus';water.add(lips);
 make('Waist · reed-black wet lip',lipB,0x29413a,4,lips);make('Waist · split reflection',lipH,0x5d7768,5,lips);
 const contacts={},shadows={};
 for(const [side,sign] of [['L',1],['R',-1]]){
  const g=new T.Group();g.name='Plant pressure '+side;water.add(g);
  g.visible=false;contacts[side]=g;
  // A low, broken contact shadow also anchors the hand on the shore beyond the puddle.
  const sh=makeBatch(),shape=[[-.095,-.103],[-.125,-.04],[-.116,.061],[-.08,.12],[-.017,.143],[.068,.123],[.119,.09],[.132,.016],[.104,-.061],[.057,-.109],[-.009,-.116]];
  for(const [x,z] of shape)sh.p.push(x,-.007,z);
  for(const tri of T.ShapeUtils.triangulateShape(shape.map(([x,z])=>new T.Vector2(x,z)),[]))sh.i.push(...tri);
  const mark=make('Palm contact shadow '+side,sh,0x101c19,3,water,.14);mark.visible=false;shadows[side]=mark;
 }
 const world=new T.Vector3(),v=new T.Vector3(),sides=['L','R'],state={t:0,travel:0,waist:new T.Vector3(),tail:new T.Vector3(),
  contacts:[new T.Vector3(),new T.Vector3()],pressures:[0,0],tailPower:0};let disposed=false;
 // The authored clipping atlas is in material coordinates; convert measured
 // joints back there to generate ribbons, then forward to the real wet surface.
 const restState={waist:new T.Vector3(),tail:new T.Vector3(),contacts:[new T.Vector3(),new T.Vector3()],pressures:state.pressures};
 const restDebug={contacts:null,scoopPoint:null},restScoop=new T.Vector3(),lookup={x:0,z:0};
 const restPoint=(src,dst)=>{dst.copy(src);return flow.inverse(src.x,src.z,dst)};
 const wet=(x,z)=>{flow.inverse(x,z,lookup);return motion.wet(lookup.x,lookup.z)};
 function update(t=0,mode='idle',debug={},tail=null){
  if(disposed)return;state.t=Number.isFinite(t)?t:0;state.travel=Number.isFinite(debug?.travel)?debug.travel:0;
  flow.set(state.t,mode,debug);state.drive=flow.drive;for(const deform of moveSheets)deform();
  glints.position.set(.0019*Math.sin(t*.58),0,.0036*Math.sin(t*.78));dark.position.z=.002*Math.sin(t*.53+.9);
  if(joints.pelvis){joints.pelvis.getWorldPosition(world);root.worldToLocal(world);state.waist.copy(world);lips.position.set(world.x,0,world.z);}
  for(let j=0;j<2;j++){
   const side=sides[j],g=contacts[side],shadow=shadows[side],c=debug?.contacts?.[side],pt=state.contacts[j];
   g.visible=shadow.visible=false;state.pressures[j]=0;if(!c)continue;
   const h=joints['hand'+side],goal=c.goal;
   if(h){h.getWorldPosition(v);root.worldToLocal(v);h.localToWorld(pt.set(0,-.012,.075));root.worldToLocal(pt);}
   else if(goal?.length===3){v.fromArray(goal);pt.copy(v);pt.z+=.075;}else continue;
   const load=Number.isFinite(c.pressure)?sat(c.pressure):(c.planted?1:0);
   const sh=c.planted?.18+.28*load:.12*sat((.165-v.y)/.140);
   shadow.visible=sh>.018;shadow.material.opacity=sh;shadow.position.set(pt.x,0,pt.z);shadow.scale.setScalar(c.planted?1:1+.45*sat(v.y/.22));
   let force=load*sat((.104-pt.y)/.060); // a hand above the water cannot load it even if bound incorrectly
   if(mode==='attack'&&j===0&&c.phase==='scoop')force=Math.max(force,.65*sat((.089-pt.y)/.074));
   const wetWeight=sat((wet(pt.x,pt.z)-.010)/.060);
   state.pressures[j]=force*wetWeight;g.position.set(pt.x,0,pt.z);g.visible=state.pressures[j]>.02;
  }
  state.tailPower=0;
  if(tail?.active&&tail.position){state.tail.copy(tail.position);
   const power=sat(((tail.lift??0)-.26)/.41);state.tailPower=power*sat((wet(state.tail.x,state.tail.z)-.015)/.08);}
  restPoint(state.waist,restState.waist);restPoint(state.tail,restState.tail);
  for(let j=0;j<2;j++)restPoint(state.contacts[j],restState.contacts[j]);
  restState.tailPower=state.tailPower;restState.t=state.t;restState.travel=state.travel;restDebug.contacts=debug?.contacts;
  restDebug.scoopPoint=debug?.scoopPoint?restPoint(debug.scoopPoint,restScoop):null;
  motion.update(restState,mode,restDebug,tail);for(const r of ribbons)flow.advectRibbon(r);shader.update(state);
 }
 return {water,contacts,update,dispose(){if(disposed)return;disposed=true;root.remove(water);motion.dispose();shader.dispose();for(const m of tracked){m.geometry.dispose();m.material.dispose();}}};
}
