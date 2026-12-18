/* R19 — transport the upper-leg surface around the actual knee plane.
 * Combat's previous +Z reference becomes collinear to the femur in a deep
 * crouch and rolls the skin over. Preserve every pivot, the authoritative
 * planted paw matrix, every hinge axis and the entire combat choreography.
 * Unmodified gait already uses a stable knee-plane guide.
 */
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((n,j)=>n-b[j]),sum=(a,b)=>a.map((n,j)=>n+b[j]),mul=(a,k)=>a.map(x=>x*k);
const unit=(a,f)=>{const d=Math.hypot(...a);return d>1e-8?mul(a,1/d):f;};
const col=(m,k)=>m.slice(k,k+3),zero=[0,0,0],worldX=[1,0,0];
const smooth=(t,l)=>{const u=Math.max(0,Math.min(1,t/l));return u*u*u*(10+u*(-15+6*u));};
function withAxialBasis(M,x,y){
 const z=unit(cross(x,y),col(M,8));
 return [x[0],x[1],x[2],M[3],M[4],M[5],M[6],M[7],z[0],z[1],z[2],M[11],M[12],M[13],M[14],M[15]];
}
const noAxisComponent=(x,y)=>sub(x,mul(y,dot(x,y)));
function rotated(x,y,a){
 return sum(sum(mul(x,Math.cos(a)),mul(cross(y,x),Math.sin(a))),mul(y,dot(x,y)*(1-Math.cos(a))));
}
export function applyHipTransportR19(viewer,clip,t){
 const end=clip==='attack'?.96:clip==='cast'?2.3:0;
 if(!(t>0&&t<end))return;
 // Only the shin seam was faulty; the old mid-action shin and every toe
 // retain authoritative matrices. The short signed axial blend reaches the
 // original exactly before the action's visible acceleration.
 const shinBlend=1-smooth(t,.077)*smooth(end-t,.089);
 const W=viewer.W,J=viewer.jidx;
 for(const side of ['R','L']){
  const ui=J[side+'UpperLeg'],li=J[side+'LowerLeg'],fi=J[side+'Foot'],U=W[ui],L=W[li],F=W[fi];
  if(!U||!L||!F)continue;
  const uPoint=col(U,12),kPoint=col(L,12),fPoint=col(F,12);
  const uAxis=unit(sub(uPoint,kPoint),zero),lAxis=unit(sub(kPoint,fPoint),zero);
  // Hip→joint directions form a continuous plane with the correct handed
  // sign on both legs. Across the authored takes its normal never vanishes.
  const hinge=unit(cross(uAxis,lAxis),worldX),femurY=col(U,4),femurX=unit(noAxisComponent(hinge,femurY),col(U,0));
  W[ui]=withAxialBasis(U,femurX,femurY);
  if(shinBlend>1e-10){
    const shinY=col(L,4),oldX=col(L,0),guardX=unit(noAxisComponent(hinge,shinY),oldX);
    const a=Math.atan2(dot(shinY,cross(oldX,guardX)),dot(oldX,guardX));
    W[li]=withAxialBasis(L,unit(rotated(oldX,shinY,a*shinBlend),oldX),shinY);
  }
 }
}
