// Grizna prysutnist: a scale-local armor fracture attached to the target.
// Gating is upstream, verified again here. Never use an independent radial decal.
const clamp=(t)=>Math.min(1,Math.max(0,t));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const frac=t=>t-Math.floor(t);
const outline=[
 [[-.284,.856],[-.278,.927]], [[-.278,.927],[-.217,.973]], [[-.215,.970],[-.145,.976]],
 [[.140,.976],[.213,.970]], [[.216,.974],[.279,.922]], [[.278,.922],[.284,.838]],
 [[-.282,.716],[-.274,.606]], [[-.277,.605],[-.227,.553]], [[-.229,.551],[-.182,.537]],
 [[.281,.735],[.277,.623]],[[.277,.622],[.237,.555]],[[.238,.557],[.185,.536]]
];
const lines=[
 [[-.240,.884],[-.163,.840],[-.134,.861],[-.081,.781],[-.019,.765],[.032,.668],[.090,.679],[.158,.603],[.163,.553]],
 [[-.081,.781],[-.118,.724],[-.190,.707],[-.224,.663],[-.264,.667]],
 [[-.134,.861],[-.087,.899],[-.079,.932]],
 [[.032,.668],[.070,.596],[.042,.547]],
 [[-.019,.765],[.060,.805],[.087,.788],[.147,.825],[.221,.812]],
 [[.147,.825],[.164,.873],[.213,.912]]
];
const blips=[
 [-.17,.845],[-.083,.785],[.024,.696],[.145,.63],[-.225,.663],[.064,.804],[.166,.874]
];
export function createAuraVFX(T,scene,shield){
 const group=new T.Group();group.name='kotsky-armor-break';group.visible=false;shield.add(group);
 // Cut-paper polygons, not block geometry. The thin irregular lip gives
 // highlights a chipped finish in WebGL and the same outline in Canvas.
 const facet=[[-.50,-.13],[-.34,-.48],[.14,-.43],[.38,-.29],[.50,-.15],[.44,.08],[.26,.42],[-.14,.49],[-.42,.28]];
 const chip=[[-.56,-.11],[-.30,-.46],[.51,-.26],[.41,.30],[-.12,.52]];
 function geometry(poly,z=0){
  const vertices=[];
  for(let i=1;i<poly.length-1;i++)for(const p of [poly[0],poly[i],poly[i+1]])vertices.push(p[0],p[1],z);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));return geo;
 }
 const slitGeo=geometry(facet),gritGeo=geometry(chip,.09);
 const A=(c)=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const shade=A('#1c1020'),sheen=A('#675165'),closed=A('#381929'),open=A('#c85841'),hot=A('#ffbd88');
 const darkDust=new T.MeshBasicMaterial({color:'#3b253a',side:T.DoubleSide}),brightDust=new T.MeshBasicMaterial({color:'#bd6f57',side:T.DoubleSide});
 const edges=[],fissures=[],dust=[],faces=[];
 function piece(parent,geo,mat,renderOrder){
  const n=new T.Object3D();n.geometry=geo;n.material=mat;n.renderOrder=renderOrder;
  n.userData.auraPiece=true;parent.add(n);return n;
 }
 function line(g,p,q,z,width,mat,renderOrder){
  const dx=q[0]-p[0],dy=q[1]-p[1],mesh=piece(g,slitGeo,mat,renderOrder);
  mesh.position.set(.5*(p[0]+q[0]),.5*(p[1]+q[1]),z);
  mesh.scale.set(Math.hypot(dx,dy)+.005,width,.0045);
  mesh.rotation.z=Math.atan2(dy,dx);
  return mesh;
 }
 for(const facing of [-1,1]){
  const face=new T.Group();face.name=facing<0?'shield-front-cracks':'shield-back-cracks';group.add(face);
  const surface=facing<0?-.159:-.038;faces.push({face,surface});
  for(let i=0;i<outline.length;i++){
   const [p,q]=outline[i],r=line(face,p,q,surface+.007*facing,.051+(i%3)*.008,shade,2),s=line(face,p,q,surface+.011*facing,.008,sheen,3);
   edges.push({r,s,x:r.position.x,y:r.position.y,w:r.scale.y,i});
  }
  for(const [branch,pts] of lines.entries())for(let i=1;i<pts.length;i++){
   const p=pts[i-1],q=pts[i],w=branch===0?.025:branch===4?.015:.012;
   const bed=line(face,p,q,surface+.013*facing,w,closed,4);
   const inner=line(face,p,q,surface+.016*facing,w*.36,open,5);
   const f=.28+((i*37+branch*21)%46)/107,g=.64+((i*3+branch*67)%29)/105;
   const hi=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
   const hj=[p[0]+(q[0]-p[0])*g,p[1]+(q[1]-p[1])*g];
   const h=line(face,hi,hj,surface+.019*facing,w*.18,hot,6);
   fissures.push({bed,inner,h,branch,i,w});
  }
  for(let i=0;i<10;i++){
   const mesh=piece(face,gritGeo,i%3===0?brightDust:darkDust,7);
   mesh.name='shield-armor-grit';mesh.visible=false;dust.push({mesh,i,facing,z:surface,home:blips[(i*3+(facing+1)/2)%blips.length]});
  }
 }
 const batches=[];
 for(const {face} of faces){
  const bins=new Map();
  for(const d of face.children){
   const key=d.material.id;
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(d);
  }
  for(const parts of bins.values()){
   const first=parts[0],m=new T.InstancedMesh(first.geometry,first.material,parts.length);
   m.renderOrder=first.renderOrder;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   m.count=0;m.frustumCulled=false;face.add(m);batches.push({m,parts});
  }
 }
 function updateBatches(){
  for(const {m,parts} of batches){
   let count=0;
   for(const p of parts)if(p.visible){p.updateMatrix();m.setMatrixAt(count++,p.matrix);}
   m.count=count;m.instanceMatrix.needsUpdate=true;
  }
 }
 function step({t=0,rank=0,auraOn=false,dist=Infinity,mode='',impactAge=-1,duration=0}={}){
  const active=auraOn&&rank===3&&dist<=2;
  group.visible=active;
  if(!active){for(const {mesh} of dust)mesh.visible=false;for(const {m} of batches)m.count=0;return;}
  // Use only visible stage time to make seeking and repeated renders identical.
  // Duration can follow the hosting clip. Defaults match this preview's cycles.
  const span=duration>0?duration:mode==='attack'?3.3:mode==='cast'?3.18:3.2;
  const age=span*frac(t/span);
  const squeeze=.75+.25*ease(0,.27,age)*(1-ease(span-.35,span,age));
  const hit=impactAge>=0?1-ease(.005,.160,impactAge):0;
  // Closed edges creep inward during activation. A low secondary pulse keeps
  // the plate readable without implying that the reduction reapplies on hits.
  const p=ease(.035,.12,age)*(1-ease(.12,.31,age));
  const excitation=Math.max(.31*p,hit*.82);
 shade.opacity=.72+.12*squeeze;sheen.opacity=.26+.25*excitation;
  closed.opacity=.95;open.opacity=.76+.20*excitation;hot.opacity=.56+.30*excitation;
  for(const {r,s,x,y,w,i} of edges){
   const push=(1-squeeze)*.039+.003*Math.sin(age/span*2*Math.PI+i*1.7),d=x<0?-1:1;
   r.position.x=s.position.x=x+d*push;r.position.y=s.position.y=.755+(y-.755)*(1+push*.59);
   r.scale.y=w*(.83+.18*squeeze+.16*excitation);
  }
  for(const {inner,h,branch,i,w} of fissures){
   const level=excitation*(.63+.37*Math.sin(i*.68+branch*1.31+age/span*6*Math.PI)**2);
   inner.scale.y=w*(.31+.46*level);
   h.visible=branch===0||level>.145;
  }
  for(const {mesh,i,facing,z,home} of dust){
   const duration=.46+.034*(i%4);
   const start=(i%5)*.043+(i>=5?.158:0);
   const clock=impactAge>=0&&impactAge<.42?impactAge:age;
   const leave=clock-start,u=leave/duration;
   mesh.visible=u>0&&u<1;
   if(!mesh.visible||!mesh.userData.auraPiece)continue;
   const speed=.034+((i*7)%11)*.006,d=home[0]<0?-1:1;
   mesh.position.set(home[0]+d*(speed*u+.013*Math.sin(u*4+i)),home[1]-.051*u-(.153+.035*(i%3))*u*u,z+facing*(.023+.085*u));
   const size=(.013+(i%3)*.004)*(1-.67*ease(.62,1,u));
   mesh.scale.set(size,size*(i%2?.54:.79),size*.88);
   mesh.rotation.set(i*.44+u*5.1,i*.72-u*4.2,i*1.07+u*3.1);
  }
  updateBatches();
 }
 const point=new T.Vector3(),projectPoint=(m,x,y,z,project)=>{
  point.set(x,y,z).applyMatrix4(m);
  return project(point.x,point.y,point.z);
 };
 function paint(ctx,project,pass){
  if(pass!=='air'||!group.visible)return;
  group.updateWorldMatrix(true,true);
  const a=projectPoint(group.matrixWorld,0,.75,faces[0].surface,project);
  const b=projectPoint(group.matrixWorld,0,.75,faces[1].surface,project);
  if(!a||!b)return;
  const front=faces[a[2]<=b[2]?0:1].face;
  ctx.save();
  for(const mesh of front.children){
   if(!mesh.visible||!mesh.userData.auraPiece)continue;
   const poly=mesh.geometry===gritGeo?chip:facet,m=mesh.matrixWorld;
   const projected=poly.map(p=>projectPoint(m,p[0],p[1],mesh.geometry===gritGeo?.09:0,project));
   if(projected.some(p=>!p||!Number.isFinite(p[0])||!Number.isFinite(p[1])))continue;
   ctx.fillStyle='#'+mesh.material.color.getHexString();
   ctx.globalAlpha=mesh.material.opacity;
   ctx.beginPath();
   ctx.moveTo(projected[0][0],projected[0][1]);
   for(let i=1;i<projected.length;i++)ctx.lineTo(projected[i][0],projected[i][1]);
   ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 return {step,paint,group};
}
