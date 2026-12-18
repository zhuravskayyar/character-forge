// A submerged river tail, not a second means of locomotion. Local +Z is the crawler's front.
// The same waterline clips voxel geometry in the WebGL and software paths.
const sat=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,u)=>a+(b-a)*u;
const beats=[[.68,1.94,1,-1],[7.56,1.77,.92,1],[15.88,2.14,.99,1],[23.41,1.73,.86,-1]],period=31.64;
export function tailPhase(time){
 const t=((Math.max(0,time)||0)%period+period)%period;
 for(const [start,len,amp,sign] of beats){
  const u=(t-start)/len;if(u<0||u>=1)continue;
  const up=sm(u/.46),down=1-sm((u-.51)/.49);
  return {active:true,u,lift:amp*up*down,sign};
 } return {active:false,u:0,lift:0,sign:0};
}
const fishPalette=[0x213f43,0x28514f,0x32665c,0x437d70,0x518a79,0x71a491,0x97b5a0];
const rayPalette=[0x233d48,0x2a4d54,0x345f66,0x427b7c,0x69a69a,0x8db5a5,0xaac7af];
function inside(x,y,poly){
 let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit;
}
const outline=[[0,-.047],[.061,-.044],[.121,-.022],[.168,.021],[.214,.068],[.259,.125],[.309,.212],[.343,.292],[.358,.380],[.351,.418],[.325,.388],[.288,.362],[.246,.346],[.213,.311],[.174,.299],[.147,.260],[.117,.244],[.087,.190],[.059,.179],[.035,.112],[0,.085]];
// Fin membranes grow from the same peduncle. Barbs and streamers are part of
// the contour, not hovering ornaments; negative space separates the rays.
const brookFin=[[0,-.048],[.068,-.044],[.122,.013],[.176,.059],[.235,.112],
 [.291,.175],[.307,.223],[.298,.287],[.265,.347],[.247,.404],[.246,.477],
 [.274,.551],[.257,.553],[.222,.494],[.209,.411],[.213,.338],[.227,.277],
 [.208,.249],[.177,.266],[.143,.357],[.131,.441],[.105,.478],[.111,.348],
 [.117,.265],[.108,.219],[.079,.217],[.055,.248],[.043,.192],[.051,.146],
 [.032,.147],[.010,.173],[0,.145]];
const crescentFin=[[0,-.049],[.080,-.045],[.185,-.009],[.291,.053],[.391,.139],
 [.456,.241],[.479,.343],[.467,.432],[.431,.523],[.394,.588],[.377,.597],
 [.399,.493],[.409,.424],[.388,.391],[.369,.406],[.341,.477],[.326,.483],
 [.333,.406],[.348,.332],[.334,.301],[.308,.308],[.280,.362],[.263,.367],
 [.270,.303],[.250,.273],[.213,.286],[.192,.264],[.192,.221],[.166,.207],
 [.136,.213],[.115,.186],[.096,.154],[.069,.145],[.036,.123],[0,.120]];
const finPalettes={
 2:[0x183e47,0x23575d,0x33817c,0x4ea098,0x72beb0,0xacc1a0,0xd3c58f],
 3:[0x192f4a,0x24465f,0x3c667b,0x538889,0x7db0a7,0xb7b290,0xf3d29a]
};
function evolvedLobe(rank,side){
 const src=rank===2?brookFin:crescentFin,step=.016,pol=src.map(([x,y])=>[x,y]);
 // Long and short reed rays follow different curves on each side.
 if(rank===3&&side<0){
  for(let i=8;i<=12;i++){const u=Math.max(0,(pol[i][1]-.40)/.20);pol[i][0]+=.051*u;pol[i][1]+=.088*u}
  for(let i=15;i<=16;i++)pol[i][1]-=.033;
 }
 if(rank===2&&side>0)for(let i=9;i<=13;i++){const u=sm((pol[i][1]-.38)/.18);pol[i][0]-=.036*u;pol[i][1]-=.041*u}
 const blocks=[],palette=finPalettes[rank],maxX=Math.ceil(Math.max(...pol.map(p=>p[0]))/step),maxY=Math.ceil(Math.max(...pol.map(p=>p[1]))/step);
 for(let iy=-4;iy<=maxY;iy++)for(let ix=0;ix<=maxX;ix++){
  const x=(ix+.45)*step,y=iy*step;if(!inside(x,y,pol))continue;
  const p=sat(y/(rank===2?.55:.66)),theta=Math.atan2(x,Math.max(.001,y+.074)),r=Math.hypot(x,y);
  const vein=Math.cos(theta*(rank===2?25:32)+2*p+p*p*1.6)>.79;
  const edge=!inside(x+step*1.15,y,pol)||!inside(x,y+step*1.15,pol)||!inside(x-step,y+step*.5,pol);
  const tide=rank===3&&Math.abs(r-(.245+.025*Math.cos(theta*3.2)))<.014;
  let c=tide?5:edge&&p>.36?(p>.64?6:5):vein&&r>.08?(p>.48?5:4):(p>.6?3:p>.29?2:1);
  if(c<4&&hash(ix,iy,side)>.90)c++;
  const z=(rank===2?.08:.065)*p*p+.036*Math.sin(theta*(rank===2?8:6)-.2)*Math.sin(p*Math.PI)+(side<0?.018:0)*p;
  blocks.push([side*x,y,z,step*1.1,step*1.1,.033-.012*p+(vein?.011:0),palette[c]]);
 }
 return blocks;
}
function hash(x,y,z){const k=Math.sin(x*271.7+y*113.1+z*98.7)*43758.54;return k-Math.floor(k)}
const radius=u=>.055+.112*(1-u)**1.17+.013*Math.exp(-((u-.86)**2)/.035);
export function createMermaidTail(T,root,joints){
 const group=new T.Group();group.name='Русалка · хвіст під водою';root.add(group);
 const body=new T.Group();group.add(body);body.name='Submerged articulated tail';
 const plane=new T.Plane(new T.Vector3(0,1,0),.002);
 const geom=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial({roughness:.43,metalness:.11,clippingPlanes:[plane]});
 const im=[],M=new T.Matrix4(),col=new T.Color();
 function batch(name,blocks,parent){
  const mesh=new T.InstancedMesh(geom,mat,blocks.length);mesh.name=name;
  for(let i=0;i<blocks.length;i++){const [x,y,z,dx,dy,dz,c]=blocks[i];M.makeScale(dx,dy,dz).setPosition(x,y,z);mesh.setMatrixAt(i,M);mesh.setColorAt(i,col.setHex(c))}
  mesh.computeBoundingSphere();parent.add(mesh);im.push(mesh);return mesh;
 }
 // Overlapping groups follow a single curved midline; unlike a chain of balls the full
 // surface tapers continuously into the caudal peduncle. Rest lengths fit a folded fish.
 const N=7,shaft=[],ds=.021;
 for(let j=0;j<N;j++){
  const g=new T.Group();body.add(g);g.name='Silhouette '+j;shaft.push(g);
  const blocks=[];for(let k=0;k<6;k++){
   const h=(k+.5)/6,st=(j+h)/N,r=radius(st),side=r,deep=r*(.78-.12*st);
   for(let ix=-9;ix<=9;ix++)for(let iz=-8;iz<=8;iz++){
    const x=ix*ds,z=iz*ds,v=(x/side)**2+(z/deep)**2;
    if(v>1||((k!==0&&k!==5)&&(v<.55)))continue;
    const belt=((ix+2*(j*6+k)+Math.abs(iz))%8+8)%8;
    const n=hash(ix,k+j*6,iz);
    let color=2+(iz<=0?1:0)+(belt===1?1:0)+(n>.90?1:0)-(v>.78&&iz>0?1:0);
    if((k+j)%4===1&&belt<2&&Math.abs(ix)>1&&n>.61)color=5;
    blocks.push([x,h-.5,z,ds*1.12,.21,ds*1.12,fishPalette[Math.min(6,Math.max(0,color))]]);
   }
  }batch('Shingled scales '+j,blocks,g)
 }
 const fan=new T.Group();body.add(fan);fan.name='Эластичний дволопатевий плавець'.replace('Э','Е');
 const lobes=[],finMeshes=[null,[],[],[]],combs=[null,null,null,null];
 for(let side of [-1,1]){
  const l=new T.Group();fan.add(l);lobes.push(l);
  const blocks=[],f=.014;for(let ix=0;ix<=26;ix++)for(let iy=-4;iy<33;iy++){
   const x=(ix+.45)*f,y=iy*f;if(!inside(x,y,outline))continue;
   const p=Math.max(0,y/.418),r=Math.hypot(x,y),theta=Math.atan2(x,Math.max(.0005,y+.055));
   const ridge=(Math.sin(theta*46+p*2.7+.3)>.66),edge=!inside(x+f*1.25,y,outline)||!inside(x,y+f*1.25,outline)||!inside(x-f*1.25,y+f*.42,outline);
   const vein=ridge&&r>.08;
   const flick=hash(ix,iy,side);let c=edge&&p>.36?(p>.76?5:3):vein?(p>.66?5:4):(p>.58?3:p>.25?2:1);
   if(!edge&&!vein&&flick>.89)c++;
   // Thin blade, folded around thick raised fin rays. Fork tips sweep in different planes.
   const z=.032*Math.sin(Math.PI*p)*Math.sin(theta*8.6+.4)+.065*p*p+(side<0?.024:0)*p;
   blocks.push([side*x,y*(side<0?.96:1),z,f*1.09,f*1.09,(.039-.018*p)+(vein?.012:0),rayPalette[Math.min(6,c)]]);
  }finMeshes[1].push(batch('Veined fluke '+(side<0?'R':'L'),blocks,l));
 }
 let currentRank=1;
 function selectRank(choice){
  const rank=Math.min(3,Math.max(1,Math.trunc(Number(choice)||1)));if(rank===currentRank)return;
  // Build once on first use; geometry, clipping plane, material and joints are
  // reused. Inactive forms are not drawn by either renderer.
  if(!finMeshes[rank].length){
   for(let i=0;i<2;i++){const side=i===0?-1:1;
    finMeshes[rank].push(batch((rank===2?'Brook ribbon fluke ':'Reed crescent fluke ')+(i?'L':'R'),evolvedLobe(rank,side),lobes[i]));
   }
   if(rank===2){
    // Knitted into the upper side of the fin root, the dorsal comb follows
    // the shared last joint. Each graduated ray meets the next at its base.
    const blocks=[],s=.016;for(let i=0;i<15;i++){
     const y=-.12+i*s,p=i/14,h=1+Math.round(4.5*Math.sin(Math.PI*p)**.72*(1-(i%4)*.20));
     for(let j=0;j<h;j++)blocks.push([0,y+j*.003,.019+j*s,.039-j*.002,s*1.22,s*1.1,j>=h-1?0x9bb7a0:0x478783]);
    }
    combs[rank]=batch('Rooted dorsal comb',blocks,fan);
   }
  }
  for(let form=1;form<=3;form++){for(const mesh of finMeshes[form])mesh.visible=form===rank;if(combs[form])combs[form].visible=form===rank}
  currentRank=rank;
 }
 // Two short, broken lips at the intersection with the bog, never a full debug-type ring.
 const wake=new T.Group();wake.name='Tail · split waterline';group.add(wake);
 const wakes=[];
 for(const side of [-1,1]){
  const pos=[],ind=[];for(let i=0;i<=12;i++){
   const a=i/12,an=mix(-.83,1.48,a),x=side*Math.cos(an)*(.15+(side<0?.009:0)),z=Math.sin(an)*.126,wd=.009*Math.sin(Math.PI*a);
   pos.push(x-wd,0,z,x+wd,0,z);if(i<12){const k=i*2;ind.push(k,k+1,k+3,k,k+3,k+2)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);
  const m=new T.MeshBasicMaterial({color:side<0?0x78978c:0x52766b,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide});
  const w=new T.Mesh(geo,m);w.renderOrder=5;wake.add(w);wakes.push(w);
 }
 const anchor=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),ux=new T.Vector3(),uy=new T.Vector3(),uz=new T.Vector3(),x0=new T.Vector3(1,0,0),basis=new T.Matrix4();
 function orient(g,tangent,twist){
  uy.copy(tangent).normalize();ux.copy(x0).addScaledVector(uy,-uy.x).normalize().applyAxisAngle(uy,twist);
  uz.crossVectors(ux,uy).normalize();basis.makeBasis(ux,uy,uz);g.quaternion.setFromRotationMatrix(basis);
 }
 function update(seconds,mode='crawl',debug,rank=1){
  selectRank(rank);
  const state=tailPhase(seconds);group.visible=state.active; if(!state.active)return state;
  const {u,lift,sign}=state; joints.pelvis.getWorldPosition(anchor);root.worldToLocal(anchor);
  const roll=(sign*.28*Math.sin(Math.PI*u*1.8-.22)-.09)*lift;
  function point(out,s){
   const bend=Math.sin(Math.PI*s);
   return out.set(
    (1-s)*anchor.x-.18*s-.044*bend+sign*.055*lift*s*s*Math.sin(1.48*Math.PI*u),
    (1-s)*Math.min(anchor.y-.052,-.08)+s*(-.345+.66*lift)+(.025-.222*lift)*bend,
    (1-s)*(anchor.z-.032)+s*(-.678+.076*lift)+.012*bend+(.06+.039*lift)*s*s*s
   );
  }
  for(let j=0;j<N;j++){
   point(a,j/N);point(b,(j+1)/N);const gg=shaft[j];gg.position.copy(a).lerp(b,.5);
   b.sub(a);gg.scale.set(1,b.length(),1);orient(gg,b,roll*j/N);
  }
  point(b,1);fan.position.copy(b);point(a,.96);b.sub(a);orient(fan,b,roll);
  for(let i=0;i<2;i++){const s=i===0?-1:1;lobes[i].rotation.y=s*(.16+.14*Math.sin(Math.PI*2*u-.56)*lift);lobes[i].rotation.z=s*.044*Math.sin(Math.PI*2*u+.3)*lift;}
  // the centerline-water crossing starts where the peduncle enters and moves down the
  // attached shaft; a few narrow surface creases disappear as soon as the fluke sinks.
  let lo=0,hi=1;for(let i=0;i<9;i++){const m=(lo+hi)*.5;point(a,m);if(a.y>0)hi=m;else lo=m}
  point(a,(lo+hi)*.5);wake.position.set(a.x,.003,a.z);
  const wet=sm((lift-.28)/.28);wake.visible=wet>.015;wake.scale.set(.55+.55*wet,1,.65+.34*wet);
  for(const w of wakes)w.material.opacity=.67*wet;
  return state;
 }
 function dispose(){root.remove(group);for(const w of wakes){w.geometry.dispose();w.material.dispose()}for(const i of im)i.dispose();mat.dispose();geom.dispose()}
 group.visible=false;return {group,body,fan,wake,shaft,update,dispose,phase:tailPhase};
}
