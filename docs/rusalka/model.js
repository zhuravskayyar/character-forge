import {sculptClothes} from './modules/clothing.js?forgeRev=606a27b0faf39b6925a1&v=shoreline-tail';
import {sculptHands,fingerLandmarks} from './modules/hands.js?forgeRev=394c571a51f8f7c903a8&v=anatomical-hand';
import {sculptFaceHair} from './modules/face-hair.js?forgeRev=1759ba7160872faea37d&v=siren-acting';
import {sculptFormTwo} from './modules/form-two.js?forgeRev=7dec9612c6d2ace6d1e0&v=water-arrow';
import {sculptFormThree} from './modules/form-three.js?forgeRev=2e2d970932693b976ad0&v=water-arrow';
// Русалка №40: original ★1 sculpt, dimensions in model-space units. Front is +Z.
// Joint coordinates are world-space at bind; voxel coordinates are joint-local.
const mix=(a,b,t)=>a+(b-a)*t, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), mod=(n,d)=>(n%d+d)%d;
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)), sub=(a,b)=>a.map((v,i)=>v-b[i]);
function hash(x,y,z){let a=Math.imul(x^38171,374761393)+Math.imul(y^12467,668265263)+Math.imul(z^28553,1442695);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296}
const col=(c,k)=>{let r=(c>>16)&255,g=(c>>8)&255,b=c&255;return (clamp(r*k,0,255)<<16)|(clamp(g*k,0,255)<<8)|clamp(b*k,0,255)};
const cmix=(a,b,t)=>{let c=0;for(let s of [0,8,16])c|=Math.round(mix((a>>s)&255,(b>>s)&255,t))<<s;return c};
function prof(rows,y){if(y<=rows[0][0])return rows[0].slice(1);for(let i=1;i<rows.length;i++){if(y<=rows[i][0])return lerp(rows[i-1].slice(1),rows[i].slice(1),(y-rows[i-1][0])/(rows[i][0]-rows[i-1][0]))}return rows.at(-1).slice(1)}
const bone={
  pelvis:[null,0,1.64,0], chest:['pelvis',-.012,1.91,-.008],neck:['chest',-.022,2.38,-.005],head:['neck',-.022,2.48,.006],
  jaw:['head',-.022,2.553,-.022],upperLip:['head',-.022,2.534,.122],lowerLip:['jaw',-.022,2.526,.121],
  lidR:['head',-.074,2.638,.114],lidL:['head',.030,2.644,.114],
  // The acromion and humeral head travel with a clavicle pivot near the sternum.
  clavicleR:['chest',-.055,2.303,.075],clavicleL:['chest',.025,2.300,.075],
  mantleR:['clavicleR',-.245,2.298,-.012],mantleL:['clavicleL',.23,2.292,-.02],
  upperR:['clavicleR',-.245,2.298,-.012],foreR:['upperR',-.52,1.995,.056],handR:['foreR',-.57,1.683,.381],
  upperL:['clavicleL',.23,2.292,-.02],foreL:['upperL',.52,1.995,.056],handL:['foreL',.57,1.683,.381],
  hair0:['head',-.135,2.65,.006],hair1:['hair0',-.208,2.398,-.080],hair2:['hair1',-.218,2.155,-.235],hair3:['hair2',-.210,1.930,-.331]
};
// Graduated mouth-corner weights: bridge the slit in the cheek as the mandible lowers.
for(let i=1;i<=5;i++)bone['cheekFlex'+i]=['head',-.022,2.553,-.022];
for(const side of ['R','L'])for(let i=0;i<5;i++){
 const j='digit'+side+i,{base,pip,dip,toe}=fingerLandmarks(side,i);
 bone[j]=['hand'+side,...base];bone[j+'Pip']=[j,...pip];bone[j+'Dip']=[j+'Pip',...dip];bone[j+'Tip']=[j+'Dip',...toe];
}
export const jointNames=Object.keys(bone);
export const anchors={muzzle:{joint:'handL',offset:[0,-.025,.105]}, leftPalm:{joint:'handL',offset:[0,-.025,.065]}, heart:{joint:'chest',offset:[0,.27,.12]}};
const pos=j=>bone[j].slice(1);
export function sculpt(){
 const groups=new Map();let total=0,form=1;
 const put=(j,m,p,s,c)=>{const k=form+'|'+j+'|'+m;if(!groups.has(k))groups.set(k,{joint:j,material:m,form,boxes:[]});const o=pos(j);groups.get(k).boxes.push([p[0]-o[0],p[1]-o[1],p[2]-o[2],...s,c]);total++};
 function box(j,p,s,c,m='solid'){put(j,m,p,s,c)}
 function blob(j,p,r,co,step=.022,m='solid',modify=null){
   surface(j,[p[0]-r[0]-.005,p[1]-r[1]-.005,p[2]-r[2]-.005],[p[0]+r[0]+.005,p[1]+r[1]+.005,p[2]+r[2]+.005],step,(x,y,z)=>((x-p[0])/r[0])**2+((y-p[1])/r[1])**2+((z-p[2])/r[2])**2<=1,(x,y,z,n)=>modify?modify(x,y,z,n):col(co,.968+.064*n),m);
 }
 function surface(j,lo,hi,st,inside,color,m='solid'){
  const ds=[[st,0,0],[-st,0,0],[0,st,0],[0,-st,0],[0,0,st],[0,0,-st]];
  for(let ix=Math.floor(lo[0]/st);ix<=Math.ceil(hi[0]/st);ix++)for(let iy=Math.floor(lo[1]/st);iy<=Math.ceil(hi[1]/st);iy++)for(let iz=Math.floor(lo[2]/st);iz<=Math.ceil(hi[2]/st);iz++){
   const x=ix*st,y=iy*st,z=iz*st;if(!inside(x,y,z)||ds.every(d=>inside(x+d[0],y+d[1],z+d[2])))continue;
   const c=color(x,y,z,hash(ix,iy,iz));if(c!=null)put(typeof j==='function'?j(x,y,z):j,m,[x,y,z],[st*1.003,st*1.003,st*1.003],c)
  }
 }
 function trunk(j,rows,mat,st=.029,options={}){
   const bounds=[Math.min(...rows.map(q=>q[0])),Math.max(...rows.map(q=>q[0]))],ang=(x,z,q)=>Math.atan2((x-q[2])/q[0],(z-q[3])/q[1]);
   const inside=(x,y,z)=>{if(y<bounds[0]||y>bounds[1])return false;const q=prof(rows,y),a=ang(x,z,q),f=options.fold?.(a,y)||1;return ((x-q[2])/(q[0]*f))**2+((z-q[3])/(q[1]*f))**2<=1&&(options.cut?.(a,y,x,z)??true)};
   surface(j,[-.6,bounds[0],-.39],[.6,bounds[1],.39],st,inside,(x,y,z,n)=>{const q=prof(rows,y);return mat(x,y,z,n,ang(x,z,q),q)},options.m||'solid');
 }
 function limb(j,a,b,rows,co,st=.023,m='solid',paint=null){
   const d=sub(b,a),dd=d.reduce((s,n)=>s+n*n,0),r=Math.max(...rows.map(q=>Math.max(q[1],q[2])))+.035;
   const tAt=(x,y,z)=>((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/dd;
   const inside=(x,y,z)=>{const t=tAt(x,y,z);if(t<-.022||t>1.022)return false;const [rx,rz]=prof(rows,clamp(t)),c=lerp(a,b,t);return ((x-c[0])**2+(y-c[1])**2)/(rx*rx)+(z-c[2])**2/(rz*rz)<=1};
   surface(j,a.map((v,i)=>Math.min(v,b[i])-r),a.map((v,i)=>Math.max(v,b[i])+r),st,inside,(x,y,z,n)=>paint?paint(x,y,z,n,clamp(tAt(x,y,z))):col(co,.965+.07*n),m);
 }
 function cord(j,points,width,c,st=.012,m='solid',jitter=.055){
  let last='';for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=Math.hypot(...sub(b,a)),num=Math.max(1,Math.ceil(len/(st*.69)));for(let k=0;k<=num;k++){const p=lerp(a,b,k/num).map(v=>Math.round(v/st)*st),id=p.join(',');if(id===last)continue;last=id;let w=Array.isArray(width)?mix(width[i-1],width[i],k/num):width;put(j,m,p,[w,w,w],col(c,1+jitter*(hash(i,k,Math.floor(p[0]*1000))-.5)))}}}
 const skinHi=0xb9c7aa;
 const ctx={box,blob,surface,trunk,limb,cord,pos,hash,col,cmix,mix,clamp,lerp,sub,prof,skinHi};
 sculptClothes(ctx);sculptHands(ctx);sculptFaceHair(ctx);
 form=2;sculptFormTwo(ctx);form=3;sculptFormThree(ctx);
 // The art uses exaggerated planes and a distinctly hunched low profile, not real-human proportions.
 // Coordinates below transform the bind geometry and bind joints identically.
 const faceJoint=j=>j==='head'||j==='jaw'||j==='upperLip'||j==='lowerLip'||j==='lidL'||j==='lidR'||j.startsWith('cheekFlex');
 function fx(j,p){let [x,y,z]=p;
  const fac=faceJoint(j),ishead=fac||j==='neck'||j.startsWith('hair'),arm=!fac&&/^(clavicle|mantle|upper|fore|hand|digit)/.test(j);
  let y1=y-1.64;
  if(fac){x=-.022+(x+.022)*1.32;y1=.84+(y1-.84)*1.13;z=.006+(z-.006)*1.27}
  if(j.startsWith('hair')){x=-.022+(x+.022)*1.18}
  const yy=y1*(arm?.99:.96), forward=arm?.12*clamp((y-1.67)/.55):.195*clamp((y-1.70)/.86);
  return [x*(arm?1.12:1.16),yy+.008,z+forward+.055*(fac||ishead?1:0)]
 }
 const jr=Object.fromEntries(Object.entries(bone).map(([k,v])=>[k,{parent:v[0],origin:fx(k,v.slice(1))}]));
 let result=[...groups.values()];total=0;for(const g of result){const a=pos(g.joint),origin=jr[g.joint].origin,unique=new Set();g.boxes=g.boxes.filter(([x,y,z,w,h,d,c])=>{const key=[x,y,z,w,h,d].map(v=>Math.round(v*100000)).join('|');if(unique.has(key))return false;unique.add(key);return true});total+=g.boxes.length;g.boxes=g.boxes.map(([x,y,z,w,h,d,c])=>{let p=fx(g.joint,[a[0]+x,a[1]+y,a[2]+z]);const fac=faceJoint(g.joint);return [...sub(p,origin),w*(fac?1.45:1.12),h*(fac?1.11:.99),d*(fac?1.27:1.015),c]})}
 return {joints:jr,groups:result,voxelCount:total,anchors};
}
export function createRusalka(THREE,data=sculpt()){
 const root=new THREE.Group(),joints={},meshes=[],geo=new THREE.BoxGeometry(1,1,1);root.name='Rusalka40';
 const material={solid:new THREE.MeshStandardMaterial({roughness:.89,metalness:.035,clippingPlanes:[new THREE.Plane(new THREE.Vector3(0,1,0),.002)]}),water:new THREE.MeshStandardMaterial({roughness:.29,metalness:.12,transparent:true,opacity:.63,depthWrite:false}),eye:new THREE.MeshBasicMaterial({clippingPlanes:[new THREE.Plane(new THREE.Vector3(0,1,0),.002)]}),waterEdge:new THREE.MeshStandardMaterial({roughness:.27,metalness:.08,transparent:true,opacity:.82,depthWrite:false})};
 for(const [name,j] of Object.entries(data.joints)){const g=new THREE.Group();g.name=name;const p=j.parent?data.joints[j.parent].origin:[0,0,0];g.position.fromArray(sub(j.origin,p));(j.parent?joints[j.parent]:root).add(g);joints[name]=g}
 const transform=new THREE.Object3D(),color=new THREE.Color(),ornaments=[[],[],[],[]];let formRank=1;
 for(const group of data.groups){const mesh=new THREE.InstancedMesh(geo,material[group.material],group.boxes.length);mesh.name=group.joint+' '+group.material;for(let i=0;i<group.boxes.length;i++){const [x,y,z,w,h,d,c]=group.boxes[i];transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);mesh.setColorAt(i,color.setHex(c))}mesh.computeBoundingSphere();mesh.computeBoundingBox();mesh.renderOrder=group.material==='water'?1:group.material==='waterEdge'?2:0;joints[group.joint].add(mesh);meshes.push(mesh);
  const form=group.form??1;
  mesh.userData.form=form;if(form>1){mesh.visible=false;ornaments[form].push(mesh)}
 }
 function setRank(value=1){const next=Math.max(1,Math.min(3,Math.trunc(Number(value)||1)));if(next===formRank)return;
  for(const item of ornaments[formRank])item.visible=false;formRank=next;for(const item of ornaments[formRank])item.visible=true;
 }
 function idle(time){const a=Math.sin(time*1.32),b=Math.sin(time*1.32-.46);joints.chest.rotation.z=.006*a;joints.chest.rotation.x=.008*b;joints.head.rotation.y=.025*Math.sin(time*.67);joints.hair1.rotation.z=.015*b;joints.hair2.rotation.z=.023*Math.sin(time*1.32-.75);joints.hair3.rotation.z=.027*Math.sin(time*1.32-1.07);joints.foreL.rotation.z=.014*b}
 function dispose(){for(const mesh of meshes)mesh.dispose();geo.dispose();Object.values(material).forEach(m=>m.dispose())}
 return {root,joints,meshes,material,setRank,idle,dispose,data}
}
