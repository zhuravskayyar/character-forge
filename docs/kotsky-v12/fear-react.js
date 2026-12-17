// Grizna prysutnist makes the mannequin brace; it never pushes, stuns, or moves its base.
const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u));};
const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const repeat=(t,d)=>((t%d)+d)%d;
const ZERO=Object.freeze({x:0,y:0,z:0,rx:0,ry:0,rz:0,srx:0,sry:0,srz:0,grip:0});
function phase({t=0,mode='',duration=0}){
 const span=duration>0?duration:mode==='attack'?3.3:mode==='cast'?3.18:3.2;
 return [repeat(Number.isFinite(t)?t:0,span),span];
}
function eligible({rank=3,auraOn=false,dist=Infinity}){
 return auraOn&&rank===3&&Number.isFinite(dist)&&dist<=2;
}
export function fearReaction(s={}){
 if(!eligible(s))return ZERO;
 const [t,span]=phase(s),u=t/span,near=.94+.15*clamp((2-s.dist)*.5);
 if(s.reducedMotion)return {...ZERO,rx:.042*near,grip:.29};
 // The first apparent contact is a compression, not the regular hit recoil.
 // The frightened target's head pulls back and settles into a small brace.
 const approach=pulse(t,.04,.235,.273,.592),
  jolt=pulse(t,.189,.274,.312,.704), tremor=pulse(t,.217,.271,.435,.847),
  settle=pulse(t,.372,.482,.629,.908);
 const recoil=s.impactAge>=0?1-ease(.014,.226,s.impactAge):0;
 const conceal=1-.68*recoil;
 const r1=Math.sin(TAU*u),r2=Math.sin(TAU*u*2-.5);
 const quiver=tremor*Math.sin(TAU*11.4*(t-.217))*(1-recoil);
 const shieldQuiver=tremor*Math.sin(TAU*13.8*(t-.217)+.6)*(1-recoil);
 return {x:0,y:0,z:0,
  rx:near*(.039+.005*r2+.094*jolt-.013*settle+.0085*quiver)*conceal,
  ry:near*(.010*r1-.023*approach+.011*quiver)*conceal,
  rz:near*(.007*r2+.019*approach-.010*settle-.010*quiver)*conceal,
  srx:(.006*r2-.032*approach+.022*shieldQuiver)*conceal,
  sry:(.007*r1+.024*shieldQuiver)*conceal,
  srz:(.008*r2-.022*approach-.022*shieldQuiver)*conceal,
  grip:clamp(.24+.54*approach+.12*settle+.047*r2)/(1+.58*recoil)};
}

// Sparse forked, tapering shadow streaks attached to the target's shield.
// Not a radius circle, status indicator, puddle, bright hit, or healing effect.
const branches=[
 {side:-1,points:[[-.434,.862],[-.345,.941],[-.277,.904],[-.223,.857],[-.157,.824],[-.097,.794]],width:.040},
 {side:-1,points:[[-.320,.932],[-.295,.992],[-.239,.961],[-.194,.925]],width:.018},
 {side:1,points:[[.440,.701],[.343,.671],[.271,.735],[.220,.727],[.155,.769],[.093,.777]],width:.049},
 {side:1,points:[[.312,.705],[.324,.780],[.282,.823],[.224,.823]],width:.018},
 {side:1,points:[[.393,.705],[.353,.640],[.311,.614],[.250,.631]],width:.016}
];
function sampleBranch(src,g,t,face){
 const pts=src.points.map(([x,y],i)=>{
  const fraction=i/(src.points.length-1),tip=i===src.points.length-1;
  return {x:x+src.side*.046*(1-g)*(1-fraction),y:y+(.014*Math.sin(t+i*1.7)*(1-fraction)),
   z:tip?(face<0?-.159:-.041):face+(.027+.02*(1-fraction))*(face<0?-1:1)};
 });
 const left=[],right=[];
 for(let i=0;i<pts.length;i++){
  const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const u=i/(pts.length-1),w=src.width*(.37+.66*Math.sin(Math.PI*u))*(1-.79*ease(.72,1,u));
  const split=(i%2===0?.85:1.04)*(.60+.40*g);
  left.push([p.x-dy/len*w*.55,p.y+dx/len*w*.55,p.z]);right.push([p.x+dy/len*w*.42*split,p.y-dx/len*w*.42*split,p.z]);
 }
 return {left,right,tip:pts.at(-1),center:pts};
}
export function createFearForks(T,shield){
 const group=new T.Group();group.name='kotsky-aura-shadow-forks';group.visible=false;shield.add(group);
 const bodyMat=new T.MeshBasicMaterial({color:'#3d253e',transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const seamMat=new T.MeshBasicMaterial({color:'#80667b',transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3});
 const count=branches.reduce((n,b)=>n+(b.points.length-1)*6,0)*2;
 const arrays=[new Float32Array(count*3),new Float32Array(count*3)];
 function surface(mat,positions,order){
  const geom=new T.BufferGeometry(),a=new T.BufferAttribute(positions,3);a.setUsage(T.DynamicDrawUsage);geom.setAttribute('position',a);
  const m=new T.Mesh(geom,mat);m.renderOrder=order;m.frustumCulled=false;group.add(m);return geom;
 }
 const meshes=[surface(bodyMat,arrays[0],8),surface(seamMat,arrays[1],9)];
 const faces=[-.167,-.036],data=[[],[]],scratch=new T.Vector3();
 let radiance=0;
 function step(s){
  const pose=fearReaction(s),g=pose.grip;
  group.visible=eligible(s);
  if(!group.visible){radiance=0;for(const m of meshes)m.setDrawRange(0,0);return;}
  const [a,span]=phase(s),u=s.reducedMotion?0:a/span;
  radiance=g;bodyMat.opacity=.37+.29*g;seamMat.opacity=.22+.13*g;
  let index=0;
  for(let f=0;f<faces.length;f++){
   const touch=faces[f],surfaceData=data[f];surfaceData.length=0;
   for(let j=0;j<branches.length;j++){
    const src=branches[j],b=sampleBranch(src,g,TAU*(u+j/11)*2,touch);
    surfaceData.push(b);
    for(let i=1;i<b.left.length;i++){
     const points=[b.left[i-1],b.right[i-1],b.left[i],b.left[i],b.right[i-1],b.right[i]];
     for(const [k,v] of points.entries()){
      const c=b.center[i-(k<2||k===4?1:0)];
      arrays[0].set(v,index*3);
      arrays[1].set([c.x+(v[0]-c.x)*.34,c.y+(v[1]-c.y)*.34,v[2]+(f===0?-.002:.002)],index*3);
      index++;
     }
    }
   }
  }
  for(const m of meshes){m.setDrawRange(0,index);m.attributes.position.needsUpdate=true;}
 }
 const proj=(p,project)=>{scratch.fromArray(p).applyMatrix4(group.matrixWorld);return project(scratch.x,scratch.y,scratch.z);};
 function paint(ctx,project,pass){
  if(pass!=='air'||!group.visible)return 0;
  group.updateWorldMatrix(true,false);
  const a=proj([0,.76,faces[0]],project),b=proj([0,.76,faces[1]],project);
  if(!a||!b)return 0;
  const rows=data[a[2]<=b[2]?0:1];
  ctx.save();
  for(const row of rows){
   const outline=row.left.concat(row.right.slice().reverse()).map(p=>proj(p,project));
   if(outline.some(p=>!p||!Number.isFinite(p[0])||!Number.isFinite(p[1])))continue;
   ctx.fillStyle='#563653';ctx.globalAlpha=.44+.26*radiance;ctx.beginPath();
   ctx.moveTo(outline[0][0],outline[0][1]);
   for(let i=1;i<outline.length;i++)ctx.lineTo(outline[i][0],outline[i][1]);ctx.closePath();ctx.fill();
   const center=row.center.map(p=>proj([p.x,p.y,p.z],project));
   if(center.some(p=>!p||!Number.isFinite(p[0])||!Number.isFinite(p[1])))continue;
   ctx.strokeStyle='#a7869f';ctx.globalAlpha=.30+.16*radiance;ctx.lineWidth=.85;ctx.beginPath();
   ctx.moveTo(center[0][0],center[0][1]);for(let i=1;i<center.length;i++)ctx.lineTo(center[i][0],center[i][1]);ctx.stroke();
  }
  ctx.restore();return rows.length*2;
 }
 return {step,paint,group};
}
