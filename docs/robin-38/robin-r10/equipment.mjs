/* Sherwood R10 yew longbow and shoulder quiver. Every hard part is occupied cubic cell stock, compiled
 * once by face culling/greedy meshing. Only a drawn string is a flexed thread:
 * a sub-pixel-width voxel prism stretches from the exact bow tip to the nock.
 * Nothing is remeshed or allocated as dense occupancy during animation. */
import { voxelPart } from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
import { bodyBases } from '../robin-r7/body.mjs?forgeRev=7b78c295d85148c1a10d';
import { bowSockets, quiverSockets } from './rig-sockets.mjs?forgeRev=c73fe541106880be6568';
export { bowSockets,quiverSockets };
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
   ivory:[.92,.83,.62,.27],yewBody:'59372a',yewWarm:'8c5734',yewHi:'b4794a',yewSap:'d3a366',yewBelly:'754c34',slice:'6d583f',nockHorn:'ceb385',quiverMain:'534236',quiverTall:'694d35',quiverEdge:'9a734a',quiverSeam:'cf9e5e',quiverDeep:'392b25',lining:'32372b',retainer:'9b7044'};
const mesh=(cell,bounds,fill)=>voxelPart({cell,bounds,fill,materials:M,maxMerge:12});
const out=(part,origin=V0,basis=I,label)=>({part,origin,basis,label});
const at=(anchor,v)=>{const b=anchor.basis;return [0,1,2].map(i=>anchor.origin[i]+v[0]*b[0][i]+v[1]*b[1][i]+v[2]*b[2][i])};
const compose=(a,b)=>b.map(v=>sub(at(a,v),a.origin));
function basisUp(dir){const y=unit(dir),x=unit(cross(y,Math.abs(y[2])>.94?X:Z),X);return [x,y,unit(cross(x,y),Z)]}
function basisShot(dir,ref=Y){const x=unit(dir,X);let z=unit(cross(x,ref),Z),y=unit(cross(z,x),Y);return [x,y,z]}

const grips=[1,2,3].map(r=>mesh(.018,[[-.055,-.126,-.055],[.055,.126,.055]],(x,y,z,ix,iy,iz)=>{
  if(Math.abs(x)>.0361||Math.abs(z)>.039)return null;
  if(Math.abs(y)>.114||Math.abs(y)>.096&&Math.abs(z)<.030&&Math.abs(x)<.03)return r>1?'dullBrass':'ash';
  // Tangible small cell stitched grip. External hands have a .079 × .086 aperture.
  if((iy+iz)%5===0&&iz===1)return r===3?'seam':'hide';
  return r===3?'greenhide':'darkhide';
}));

const limbCell=.023,limbTipX=-.1265,limbTipY=.7015;
function limbMesh(rank,sgn,walk=false){return mesh(limbCell,[[-.183,-.736,-.069],[.296,.736,.069]],(x,y,z,ix,iy,iz)=>{
 const h=sgn*y;if(h<(walk?.109:.053)||h>.715)return null;
 const u=h/limbTipY;
 // Reflex at the centre, long yew comb, then recurved nock ends. Stays an
 // authored stepped silhouette (not a re-scaled uniformly thick twig).
 const curve=u>.918?-.131+(u-.96)*.15:.231*Math.sin(Math.PI*u)**1.39-.145*u*u-.026;
 const xc=limbCell*(Math.floor(curve/limbCell)+.5);
 const half=u>.94?.02299:u>.83?.0338:u>.67?.039:.053;
 const depth=(u>.93?.0231:u>.76?.0350:u>.45?.046:.050)-(rank===1&&u>.55?.007:0);
 if(Math.abs(x-xc)>half||Math.abs(z)>depth)return null;
 if(u>.964)return 'nockHorn';  // string socket ends light bone; never emissive
 if(u>.877&&u<.916)return rank===3?'gold':rank===2?'dullBrass':'yewSap';
 if(u>.15&&u<.232&&(Math.floor(u*31)%2===0))return rank>1?'dullBrass':'burntAsh';
 if(u>.33&&u<.57&&rank===3&&z>.031&&Math.abs(x-xc)<.014&&iy%4===0)return 'lucid';
 if(x>xc+.023)return u<.74?'yewSap':'yewHi';
 if(x<xc-.022)return 'yewBody';
 if(z<-.018&&u<.70)return 'yewBelly';
 return u<.35?'yewWarm':'yewHi';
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

const quivers=[1,2,3].map(r=>mesh(.027,[[-.237,0,-.165],[.162,.999,.165]],(x,y,z,ix,iy,iz)=>{
 const ax=Math.abs(x),az=Math.abs(z);
 const shellX=y<.135?.078:y<.38?.099:y<.875?.115:.127+(r-1)*.005;
 const shellZ=y<.135?.076:y<.4?.089:y<.89?.099:.116;
 // Two reinforced C lips extend from the shell to the visible open side.
 // Outer lane centre x=-.132, z=.013; nothing occupies the shaft channel.
 const clip=(y>.178&&y<.245)||(y>.75&&y<.81);
 if(clip&&x<-.10&&x>-.208&&Math.abs(z-.013)<.085){
  if(x>-.168&&Math.abs(z-.013)<.043)return null;
  if(x<-.179&&Math.abs(z-.013)<.052)return null;
  return x<-.175?'dullBrass':'retainer';
 }
 if(ax>=shellX||az>=shellZ||ax+az>shellX+shellZ-.031)return null;
 const rim=y>.902;
 // Open, correctly planed lumen. Rim to full length, never a plate across
 // the arrows' insertion path; clipped notch clearly opens toward draw hand.
 if(y>.118&&ax<=shellX-.037&&az<=shellZ-.033)return null;
 if(rim&&x<-.083&&z<.053&&z>-.043)return null;
 if(rim)return y>.958?'quiverEdge':r===3?'bronze':'quiverSeam';
 if(y<.115)return y<.057?'quiverDeep':'quiverEdge';
 if(y>.306&&y<.36||y>.682&&y<.730)return r===3?'dullBrass':'quiverEdge';
 if(Math.abs(x)<.046&&z<-.054&&iy%5<2)return 'quiverEdge';
 if(x>shellX-.029||z<-.065&&x<-.055)return 'quiverDeep';
 if(az>shellZ-.021)return 'quiverTall';
 return z>0?'lining':'quiverMain';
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
export function equipmentParts(rank,q,anchors=bodyBases(q)){
 const r=rank-1,b=bowSockets(rank,q);if(!b||r<0||r>2)return [];
 const items=[out(grips[r],b.grip,[b.direction,b.up,b.lateral],'bow grip')];
 // Ends swing continuously as existing shoulder/nock draws cause reflex; no
 // bespoke cast timing, scale pulse, or string detachment from the voxels.
 for(let k=0;k<2;k++){
  const sign=k?1:-1,end=k?b.upper:b.lower;
  const Yb=mul(sub(sub(end,b.grip),mul(b.direction,limbTipX)),sign/limbTipY);
  items.push(out((q.walkCarry?carryLimbs:limbs)[r][k],b.grip,[b.direction,Yb,b.lateral],k?'bow limb upper':'bow limb lower'));
 }
 if(b.nock){
  items.push({...chord(b.lower,b.nock),label:'bow string lower'},{...chord(b.nock,b.upper),label:'bow string upper'});
 }
 const {hip,neck}=anchors;
 if(hip)items.push(out(buckles[r],at(hip,[.037,1.47,.208]),hip.basis,'belt buckle'));
 const slots=quiverSockets(rank,q,anchors);
 items.push(out(quivers[r],slots.origin,slots.basis,'quiver body / open-side retainer'));
 // Arrow transfer renderer owns occupied rack, extracted/nocked and released
 // arrow phases. Never duplicate any shaft here, even if a clip is scrubbed.
 if(neck){
  const attach=[-.257,.55,.04],p=at(neck,attach);
  items.push(out(pins[r],p,neck.basis,'plume pin'));
  for(const [color,d] of plumeVariants[r]){
   const orient=basisUp(d),length=Math.hypot(...d)/.604;
   items.push(out(plume[color],p,compose(neck,[orient[0],mul(orient[1],length),orient[2]]),'hood plume'));
  }
 }
 return items;
}
