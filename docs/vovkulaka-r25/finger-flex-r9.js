/* Vovkulaka R9 finger articulation. Local coordinates are the actual R8 voxel
 * sculpture's axes: distal -Y, nail/dorsal +Z, palm -Z. The legacy lower-arm
 * rig remains the parent, no scene/world axis or unrelated vertex is moved.
 *
 * MCP, PIP and DIP flexion ranges and thumb opposition were referenced for
 * movement direction (not puppet dimensions):
 * https://wwwn.cdc.gov/nchs/data/nhanes3/manuals/phys.pdf#page=68
 * https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs
 */
import {CLAW_TIPS} from './claw-rig.js?forgeRev=56ffccb622b47529e5cf';
const freeze=v=>Object.freeze(v),point=(x,y,z)=>freeze([x,y,z]);
export const HAND_AXIS=freeze({distal:point(0,-1,0),palmar:point(0,0,-1),dorsal:point(0,0,1)});
export const PALM_CHECK=point(0,-1.875,-.055);
export const PALM_LANDMARKS=freeze([
 PALM_CHECK,point(-.247,-1.905,-.045),point(.247,-1.905,-.045),
 point(0,-1.735,-.102),point(-.23,-1.735,-.08),point(.23,-1.735,-.08)
]);
const digits=[
 {base:-.307,tip:-.378,dy:.049,dz:-.024},
 {base:-.105,tip:-.134,dy:-.008,dz:.008},
 {base: .110,tip: .127,dy:-.017,dz:.017},
 {base: .319,tip: .383,dy:.023,dz:-.008}
];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const cubic=x=>(x=clamp(x),x*x*(3-2*x));
const lerp=(a,b,f)=>a+(b-a)*f;
const sOf=side=>(side==='R'||side==='RLowerArm'||side===-1)?-1:1;
function digitCenter(d,y){
 const a=clamp((-1.87-y+d.dy)/.55);
 return lerp(d.base,d.tip,a*(1.38-.38*a));
}
for(const [i,d] of digits.entries()){
 const mY=-1.945+d.dy*.68,pY=-2.145+d.dy,dY=-2.311+d.dy;
 d.j=[point(digitCenter(d,mY),mY,.135+d.dz*.72),
      point(digitCenter(d,pY),pY,.225+d.dz*.72),
      point(digitCenter(d,dY),dY,.350+d.dz*.72)];
 const slope=(a,b)=>Math.atan2(b[2]-a[2],a[1]-b[1]);
 const dorsal0=slope(d.j[0],d.j[1]),dorsal1=slope(d.j[1],d.j[2]),dorsal2=slope(d.j[2],CLAW_TIPS.L[i]);
 // R8 sculpt's centerline angles go dorsally at rest. Positive baseline
 // rotations cancel that actual hyperextension before any animated curl.
 d.bias=[dorsal0+.074,Math.max(0,dorsal1-dorsal0+.031),Math.max(0,dorsal2-dorsal1+.043)];
 d.f=[i===0?1.06:i===3?.92:1,i===0?1.07:i===3?.93:1,i===0?1.10:i===3?.92:1];
}
function landmarks(s){return freeze(digits.map(d=>freeze(Object.fromEntries(['mcp','pip','dip'].map((k,i)=>[k,point(d.j[i][0]*s,d.j[i][1],d.j[i][2])])))));}
export const DIGIT_LANDMARKS=freeze({L:landmarks(1),R:landmarks(-1)});
const th=freeze({root:point(-.325,-1.756,.139),ip:point(-.451,-1.949,.239),tip:point(-.498,-2.066,.324)});
const mirror=o=>freeze(Object.fromEntries(Object.entries(o).map(([k,p])=>[k,point(-p[0],p[1],p[2])])));
export const THUMB_LANDMARKS=freeze({L:th,R:mirror(th)});
export const MAX_DIGIT_FLEX_DEGREES=freeze({mcp:54,pip:58,dip:38});

/* Numeric values from action state are clamped so negative input never bends
 * a finger backward. A little adduction follows flexion but the anatomically
 * separate roots and claws remain spaced. Default spread .5 is neutral.
 */
export function makeHandDeformer(side,state={}){
 const sign=sOf(side),c=clamp(Number.isFinite(state?.curl)?state.curl:0),
   spread=clamp(Number.isFinite(state?.spread)?state.spread:.5),
   angles=[.352*c,.707*c**1.14,.407*c**1.34],
   thumbCurl=.255*c,thumbCross=.310*c,thumbRoll=.115*c;
 const left=new Float64Array(3),right=new Float64Array(3),temp=new Float64Array(3);
 const a0=new Float64Array(3),a1=new Float64Array(3),b0=new Float64Array(3),b1=new Float64Array(3);
 const cache=new Map(),CELLS=.045,INV=1/CELLS;
 const put=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z;return o;};
 function finger(i,x,y,z,out){
  const d=digits[i],m=d.j[0],p=d.j[1],a=d.j[2];
  const W0=cubic((m[1]+.106-y)/.218),W1=cubic((p[1]+.086-y)/.169),W2=cubic((a[1]+.061-y)/.135);
  let dy=y,dz=z;
  {
   if(W2>0){const u=(d.bias[2]+angles[2]*d.f[2])*W2,C=Math.cos(u),S=Math.sin(u),v=dy-a[1],w=dz-a[2];dy=a[1]+v*C-w*S;dz=a[2]+v*S+w*C;}
   if(W1>0){const u=(d.bias[1]+angles[1]*d.f[1])*W1,C=Math.cos(u),S=Math.sin(u),v=dy-p[1],w=dz-p[2];dy=p[1]+v*C-w*S;dz=p[2]+v*S+w*C;}
   if(W0>0){const u=(d.bias[0]+angles[0]*d.f[0])*W0,C=Math.cos(u),S=Math.sin(u),v=dy-m[1],w=dz-m[2];dy=m[1]+v*C-w*S;dz=m[2]+v*S+w*C;}
  }
  // Opposite signs on either side of the palm; movements mostly in knuckles.
  const lateral=d.base*(.22*(spread-.5)-.085*c)*W0;
  if(lateral){const C=Math.cos(lateral),S=Math.sin(lateral),u=x-m[0],v=dy-m[1];x=m[0]+u*C-v*S;dy=m[1]+u*S+v*C;}
  return put(out,x,dy,dz);
 }
 function thumb(x,y,z,out){
  const j=th.root,k=th.ip,at=cubic((j[1]+.015-y)/.205),it=cubic((k[1]+.045-y)/.11);
  let dx=x,dy=y,dz=z;
  if(it){const a=thumbCurl*.69*it,C=Math.cos(a),S=Math.sin(a),v=dy-k[1],w=dz-k[2];dy=k[1]+v*C-w*S;dz=k[2]+v*S+w*C;}
  if(at){
   const f=thumbCurl*at,fc=Math.cos(f),fs=Math.sin(f),v=dy-j[1],w=dz-j[2];dy=j[1]+v*fc-w*fs;dz=j[2]+v*fs+w*fc;
   const o=thumbCross*at,oc=Math.cos(o),os=Math.sin(o),u=dx-j[0],q=dy-j[1];dx=j[0]+u*oc-q*os;dy=j[1]+u*os+q*oc;
   const r=-thumbRoll*at,rc=Math.cos(r),rs=Math.sin(r),u2=dx-j[0],w2=dz-j[2];dx=j[0]+u2*rc+w2*rs;dz=j[2]-u2*rs+w2*rc;
  }
  return put(out,dx,dy,dz);
 }
 function raw(x,y,z,out){
  if(y>=-1.715)return put(out,x,y,z);
  const sx=x*sign;
  if(y<-1.72){
   // Continuous seam between digit influences through the metacarpal web.
   // Below the web, seams lie in empty space between the four voxelled digits.
   let lo=3,hi=-1,weight=0;
   for(let i=0;i<3;i++){
    const edge=(digitCenter(digits[i],y)+digitCenter(digits[i+1],y))*.5;
    const seam=.025+.024*cubic((y+2.130)/.265);
    if(sx<=edge+seam){
     lo=i;
     if(sx>edge-seam){hi=i+1;weight=cubic((sx-edge+seam)/(2*seam));}
     break;
    }
   }
   finger(lo,sx,y,z,left);
   if(hi>=0){finger(hi,sx,y,z,right);for(let j=0;j<3;j++)left[j]=lerp(left[j],right[j],weight);}
  }else put(left,sx,y,z);
  if(sx<-.31&&y> -2.142){
   // Thumb overlaps the palm root intentionally; its surface transitions to
   // the unflexed web before each digit's independent hinge below it.
   const edge=-.326-.116*cubic((-1.743-y)/.341);
   const influence=cubic((edge+.080-sx)/.148)*cubic((y+2.142)/.054);
   if(influence>.00002){
    thumb(sx,y,z,temp);for(let j=0;j<3;j++)left[j]=lerp(left[j],temp[j],influence);
   }
  }
  return put(out,sign*left[0]||0,left[1],left[2]);
 }
 function into(x,y,z,out=[0,0,0]){
  if(y>=-1.715)return put(out,x,y,z);
  // Only actual voxel lattice points are memoized; exact analytic contacts
  // (off-grid socket centers) still run the same unquantized deformation.
  const ix=Math.round(x*INV),iy=Math.round(y*INV),iz=Math.round(z*INV);
  if(Math.abs(x-ix*CELLS)+Math.abs(y-iy*CELLS)+Math.abs(z-iz*CELLS)>1e-5)return raw(x,y,z,out);
  const k=((ix+128)*257+(iy+128))*257+(iz+128),found=cache.get(k);
  if(found)return put(out,found[0],found[1],found[2]);
  raw(x,y,z,out);cache.set(k,[out[0],out[1],out[2]]);return out;
 }
 function normal(x,y,z,nx,ny,nz,out=[0,0,0]){
  if(y>=-1.715)return put(out,nx,ny,nz);
  // Central derivatives of the same point field; normals follow the real
  // flexion and spread, not the unbent skin palette's axes.
  const h=.0025;
  let tx,ty,tz;
  if(Math.abs(nx)<.80){tx=0;ty=-nz;tz=ny;}else{tx=-nz;ty=0;tz=nx;}
  const tlen=Math.hypot(tx,ty,tz)||1;tx/=tlen;ty/=tlen;tz/=tlen;
  const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
  raw(x+tx*h,y+ty*h,z+tz*h,a0);raw(x-tx*h,y-ty*h,z-tz*h,a1);
  raw(x+bx*h,y+by*h,z+bz*h,b0);raw(x-bx*h,y-by*h,z-bz*h,b1);
  const ax=a0[0]-a1[0],ay=a0[1]-a1[1],az=a0[2]-a1[2],
   ux=b0[0]-b1[0],uy=b0[1]-b1[1],uz=b0[2]-b1[2],
   qx=ay*uz-az*uy,qy=az*ux-ax*uz,qz=ax*uy-ay*ux,L=Math.hypot(qx,qy,qz);
  return L>1e-10?put(out,qx/L,qy/L,qz/L):put(out,nx,ny,nz);
 }
 const fn=(p,out)=>into(p[0],p[1],p[2],out);
 return Object.assign(fn,{into,normal,curl:c,spread});
}
export function flexHandPoint(side,p,state){return makeHandDeformer(side,state)(p);}
