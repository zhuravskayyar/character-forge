/* Sherwood R6 equipment. Every hard part is occupied cubic cell stock, compiled
 * once by face culling/greedy meshing. Only a drawn string is a flexed thread:
 * a sub-pixel-width voxel prism stretches from the exact bow tip to the nock.
 * Nothing is remeshed or allocated as dense occupancy during animation. */
import { voxelPart } from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
import { bodyBases } from '../robin-r6/body.mjs?forgeRev=c462c91e385e8d7228e8';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],I=[X,Y,Z],V0=[0,0,0];
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n);
const sum=(a,b,m)=>add(a,mul(b,m)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a,fb=Y)=>{const l=Math.hypot(...a);return l>1e-8?mul(a,1/l):fb};
const M={ebony:'593a28',burntAsh:'77502e',ash:'a9763e',ashSun:'d49c59',redhide:'824639',hide:'704635',
   greenhide:'415846',darkhide:'332821',seam:'b9884e',deep:'304a3b',dullBrass:'a77c45',bronze:'c19a55',
   lucid:'f0cf80',gold:'e5b866',tan:'b48252',pale:'ead39a',iron:'75887c',ironDark:'566c65',
   steel:'b3c9b0',scarlet:'b35040',blood:'813f36',vermillion:'cf694f',pink:'e98d65',
   moss:'667e54',olive:'8c9d6f',lime:'b6ba87',cream:'f3ddae',umbral:'473930',
   ivory:[.92,.83,.62,.27]};
const mesh=(cell,bounds,fill)=>voxelPart({cell,bounds,fill,materials:M,maxMerge:12});
const out=(part,origin=V0,basis=I)=>({part,origin,basis});
const at=(anchor,v)=>{const b=anchor.basis;return [0,1,2].map(i=>anchor.origin[i]+v[0]*b[0][i]+v[1]*b[1][i]+v[2]*b[2][i])};
const compose=(a,b)=>b.map(v=>sub(at(a,v),a.origin));
function basisUp(dir){const y=unit(dir),x=unit(cross(y,Math.abs(y[2])>.94?X:Z),X);return [x,y,unit(cross(x,y),Z)]}
function basisShot(dir,ref=Y){const x=unit(dir,X);let z=unit(cross(x,ref),Z),y=unit(cross(z,x),Y);return [x,y,z]}

const grips=[1,2,3].map(r=>mesh(.018,[[-.055,-.126,-.055],[.055,.126,.055]],(x,y,z,ix,iy,iz)=>{
  if(Math.abs(x)>.0361||Math.abs(z)>.039)return null;
  if(Math.abs(y)>.114||Math.abs(y)>.096&&Math.abs(z)<.030&&Math.abs(x)<.03)return r>1?'dullBrass':'ash';
  // Tangible small cell stitched grip. External hands have a .079 × .086 aperture.
  if((iy+iz)%5===0&&iz===1)return r===3?'seam':'hide';
  return r===3?'greenhide':r===2?'redhide':'hide';
}));

const limbCell=.023,limbTipX=-.1265,limbTipY=.7015;
function limbMesh(rank,sgn,walk=false){return mesh(limbCell,[[-.182,-.736,-.069],[.207,.736,.069]],(x,y,z,ix,iy,iz)=>{
 const h=sgn*y;if(h<(walk?.109:.053)||h>.715)return null;
 const u=h/limbTipY,key=u>.91?-.127+(u-.973)*.11:.152*Math.sin(Math.PI*u)**1.35-.13*u*u-.016;
 const xc=limbCell*(Math.floor(key/limbCell)+.5);
 const half= u>.93?.0231:u>.79?.033:.046;
 const depth=(u>.89?.025:u>.63?.037:.046)-(rank===1&&u>.55?.007:0);
 if(Math.abs(x-xc)>half||Math.abs(z)>depth)return null;
 const edge=Math.abs(x-xc)>.028, scroll=(rank===3&&u>.36&&u<.59&&(Math.floor(u*27)%3===0)&&z>.02);
 if(u>.916||u>.855&&u<.885||u>.135&&u<.177)return rank===3?'gold':rank===2?'bronze':'dullBrass';
 if(scroll)return 'lucid';
 if(x>xc+.023)return rank===1?'ash':'ashSun';
 if(x<xc-.022)return 'ebony';
 return edge?'burntAsh':rank===3?'ash':rank===2?'burntAsh':'ash';
})}
const limbs=[1,2,3].map(r=>[limbMesh(r,-1),limbMesh(r,1)]);
const carryLimbs=[1,2,3].map(r=>[limbMesh(r,-1,true),limbMesh(r,1,true)]);
const thread=mesh(.008,[[-.008,-.008,-.008],[.008,.008,.008]],(x,y,z)=>Math.abs(x)<=.0040001&&Math.abs(y)<=.0040001&&Math.abs(z)<=.0040001?'ivory':null);
function chord(a,b){const d=sub(b,a),base=basisUp(d);return out(thread,mul(add(a,b),.5),[base[0],mul(base[1],Math.hypot(...d)/.016),base[2]])}
const arrow=mesh(.014,[[-1.064,-.07,-.07],[.014,.07,.07]],(x,y,z,j)=>{
 const s=-x, ay=Math.abs(y),az=Math.abs(z);if(s<0||s>1.003)return null;
 if(s<=.112){const wd=s>.094?.0145:Math.min(.045,.008+s*.60);if(Math.max(ay,az)>wd||ay+az>wd*1.52)return null;return y>=.013?'steel':z>.01?'iron':'ironDark';}
 if(ay<.008&&az<.008)return s>.92?'dullBrass':'pale';
 if(s>.785&&s<.967){
  const u=(s-.785)/.182,w=.056*Math.pow(Math.sin(Math.PI*u),.86);
  if((ay<w&&az<.008)||(az<w&&ay<.008&&y>-.01))return s<.885?'cream':y<0?'scarlet':'vermillion';}
 return null;
});
export const voxelArrow=arrow;

const quivers=[1,2,3].map(r=>mesh(.033,[[-.198,0,-.165],[.198,1.056,.165]],(x,y,z,ix,iy,iz)=>{
 const ax=Math.abs(x),az=Math.abs(z),outerX=y<.16?.083:y<.38?.101:y<.85?.117:.132+(r-1)*.008;
 const outerZ=y<.155?.071:y<.4?.083:y<.86?.103:.116;
 if(ax>=outerX||az>=outerZ||ax+az>outerX+outerZ-.024)return null;
 // Tall leather shell is genuinely hollow; cut rim down one cell on draw side.
 if(y>.945&&x>.05&&z>.015)return null;
 if(y>.13&&ax<=outerX-.04&&az<=outerZ-.035)return null;
 const under=y<.115||ax>outerX-.022||z<-.071;
 if(y>.91||y>.785&&y<.83||y>.176&&y<.235)return r===3?'bronze':r===2?'dullBrass':'tan';
 if((Math.floor((iy+ix)/2)%5===0)&&x>.051&&y>.31&&y<.73&&z>.045)return r===1?'hide':'tan';
 return z>0?r===1?'hide':r===2?'greenhide':'deep':under?'darkhide':'burntAsh';
}));
const ammo=[0,1].map(contrast=>mesh(.015,[[-.060,0,-.060],[.060,.45,.060]],(x,y,z)=>{
 let a=Math.abs(x),b=Math.abs(z);if(y<0||y>.427)return null;
 if(a<.009&&b<.009)return y>.39?'bronze':'pale';
 const u=clamp((y-.24)/.185),w=.042*Math.pow(Math.sin(Math.PI*u),.75);
 if(y>.245&&y<.42&&((a<w&&b<.008)||(b<w&&a<.008&&x>0)))return y>.353?contrast?'blood':'tan':contrast?'scarlet':'cream';
 return null;
}));
const buckles=[1,2,3].map(r=>mesh(.018,[[-.126,-.08,0],[.126,.08,.063]],(x,y,z)=>{
 // Not a badge painted over the belt: the middle is fully empty behind the pin.
 let a=Math.abs(x),b=Math.abs(y);if(a>(r===1?.101:.116)||b>.061||z>.04)return null;
 if(a+b>(r===1?.137:.151))return null;
 if(a<.070&&b<.034&&!(b<.0091&&x>-.027&&x<.077&&z>.014))return null;
 if(r===3&&b>.039&&x>.031&&x<.069&&z>.02)return 'lucid';
 return b>.037?'bronze':r===3?'gold':'dullBrass';
}));
const plume=[['blood','scarlet','vermillion','pink'],['moss','olive','lime','cream'],['tan','dullBrass','pale','cream']].map(P=>mesh(.021,[[-.126,0,-.042],[.126,.65,.063]],(x,y,z,ix,iy,iz)=>{
  if(y<0||y>.623)return null;const t=y/.623,key=.052*t*t-.027*t,flow=x-key;
  const w=y<.07?.023:t>.93?.021:.096*Math.pow(Math.sin(Math.PI*Math.pow(t,.77)),.71);
  if(Math.abs(flow)>w*(flow>0?.72:1.04))return null;
  if(Math.abs(z)>.022&&Math.abs(flow)>.025)return null;
  if(Math.abs(flow)>.030&&(iy+ Math.floor(Math.abs(flow)/.022))%6===0&&Math.abs(flow)>w*.55)return null;
  if(Math.abs(flow)<.015)return y<.15?'tan':P[1];
  return x>key?P[3]:iy%5<2?P[2]:P[0];
}));
const pins=[1,2,3].map(r=>mesh(.018,[[-.054,-.057,-.045],[.054,.057,.045]],(x,y,z)=>{
 if(Math.abs(x)+Math.abs(y)>.081||Math.abs(z)>.027)return null;
 return y>0&&z>0?r>1?'lucid':'tan':r>1?'dullBrass':'hide';
}));
const plumeVariants=[
 [[2,[-.17,.302,-.052]]],
 [[0,[-.252,.402,-.113]],[2,[-.292,.242,-.154]]],
 [[0,[-.265,.488,-.125]],[1,[-.350,.311,-.188]],[2,[-.106,.446,-.232]]]
];

function setAnchors(q){return bodyBases(q)}
export function equipmentParts(rank,q,anchors=setAnchors(q)){
 const r=rank-1,b=q.bow;if(!b||r<0||r>2)return [];
 const items=[out(grips[r],b.grip,[b.direction,b.up,b.lateral])];
 // Slight shear in a fixed, pre-authored voxel volume handles deflection while
 // keeping end-tip centres locked to both exact string attachment positions.
 for(let k=0;k<2;k++){
  const sign=k?1:-1,end=k?b.upper:b.lower;
  const Yb=mul(sub(sub(end,b.grip),mul(b.direction,limbTipX)),sign/limbTipY);
  items.push(out((q.walkCarry?carryLimbs:limbs)[r][k],b.grip,[b.direction,Yb,b.lateral]));
 }
 if(b.nock){
  items.push(chord(b.lower,b.nock),chord(b.nock,b.upper));
  if(!q.shot?.released&&q.shot?.visible&&b.shaftTip&&b.shaftTail){
   const orient=basisShot(sub(b.shaftTip,b.shaftTail),b.up);
   items.push(out(arrow,b.shaftTip,orient));
  }
 }
 const {torso,hip,neck}=anchors;
 if(hip)items.push(out(buckles[r],at(hip,[.037,1.47,.208]),hip.basis));
 if(torso){
  const z=r===0?-.385:r===1?-.478:-.509;
  const ctr=[.27,1.40,z],tip=[-.25,2.351,z-.102],a=at(torso,ctr),h=at(torso,tip);
  const direction=unit(sub(h,a)),basis=basisUp(direction);
  items.push(out(quivers[r],a,basis));
  for(let i=0;i<r+3;i++){
   const offX=(i%3-1)*.048,offZ=(Math.floor(i/3)-.2)*.059,height=(i%2?.42:.335)+.021*r;
   const o=add(sum(sum(h,basis[0],offX),basis[2],offZ),mul(direction,-.13+(i%3)*.016));
   const aY=unit(add(mul(direction,.72+height),sum(mul(basis[0],-.16+.115*(i%3)),basis[2],.067*(i%2?-1:1))));
   items.push(out(ammo[i%2],o,basisUp(aY)));
  }
 }
 if(neck){
  const attach=[-.257,.55,.04],p=at(neck,attach);
  items.push(out(pins[r],p,neck.basis));
  for(const [color,d] of plumeVariants[r]){
   const orient=basisUp(d),length=Math.hypot(...d)/.604;
   items.push(out(plume[color],p,compose(neck,[orient[0],mul(orient[1],length),orient[2]])));
  }
 }
 return items;
}
