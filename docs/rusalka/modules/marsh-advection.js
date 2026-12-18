// Planar, material-coordinate advection. The real triangulated shoreline and all
// embedded ink are transported by one map; the actor, palms and world are not.
// +Z is the direction of travel. Frame-scrubbing is deterministic (no stale history).
const sat=x=>Math.max(0,Math.min(1,x));
const sm=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
const bell=(q,c,r)=>{const x=sat(1-Math.abs(q-c-Math.round(q-c))/r);return x*x*(3-2*x)};
const W=12;
function field(x,z,a,i=0){
 // The farthest tail of water is a narrow, almost collinear sliver. Keep
 // that extremity locally affine so its small triangles never fold inside-out.
 const tailV=Math.max(0,-z-.08),heel=(tailV<.26?tailV*tailV/.52:tailV-.13)/.92,head=sm(-.27,.71,z);
 const left=sm(-.47,.44,x),wing=sm(.1,.8,Math.abs(x));
 const frontWing=head*(.35+.65*wing),side=sm(-.74,-.22,z)*(1-sm(.33,.86,z));
 a[i]=head*left; a[i+1]=head*(1-left);
 a[i+2]=heel; a[i+3]=(1-sm(-.76,-.20,z))*(x+.30);
 a[i+4]=side*wing*(x<0?-1:1); a[i+5]=frontWing*(2*left-1); a[i+6]=heel*heel;
 // Two asynchronous wavelets wash around the irregular outer shelf. Their
 // spatial phases differ along each bank, and fade to zero under the waist.
 const border=sm(-.76,-.49,z)*Math.max(head,heel,wing),p=4.8*x+3.1*z,h=3.1*x-5.3*z;
 a[i+7]=border*Math.cos(p); a[i+8]=border*Math.sin(p); a[i+9]=border*Math.cos(h); a[i+10]=border*Math.sin(h);
 a[i+11]=side*(2*left-1);
}
export function createMarshFlow(T){
 const dx=new Float32Array(W),dz=new Float32Array(W),tmp=new Float32Array(W),q={x:0,z:0};
 let drive=0;
 function set(t,mode,d){
  dx.fill(0);dz.fill(0);
  // Contact positions carry the actual distance pulled since each wrist planted.
  // Never inflate both halves together: the leading lobe belongs to that palm.
  const c=d?.contacts||{},lt=c.L,rt=c.R,p=d?.p??0,move=mode==='crawl';
  const lq=lt?.phaseT??p,rq=rt?.phaseT??((p+.485)%1);
  const amplitude=move?sm(0,.19,Math.max(0,d?.travel??0)):0;
  const pull=(h,q,lead)=>{if(!h?.planted)return 0;const dist=sm(.025,.34,lead-(h.goal?.[2]??lead));return (h.pressure??0)*(.70*bell(q,.26,.27)+.30*dist)};
  const lp=pull(lt,lq,1.13),rp=pull(rt,rq,1.095),peak=Math.max(lp,rp);
  const delayedL=bell(lq,.425,.26),delayedR=bell(rq,.425,.26),lag=Math.max(delayedL,delayedR);
  drive=amplitude*peak;
  // A loaded shore rolls ahead of the chest. The trailing tongue stays put
  // longer, shears sideways with the delayed load, and necks down as it drains.
  dz[0]=amplitude*(.045+.31*lp+.035*rp);dz[1]=amplitude*(.045+.31*rp+.035*lp);
  dz[2]=-amplitude*(.075+.27*lag);dx[2]=amplitude*.095*(delayedR-delayedL);
  dx[3]=-amplitude*(.10+.23*lag);dx[4]=amplitude*(.013+.043*peak);
  dx[5]=amplitude*(.022+.033*peak);dz[11]=amplitude*.059*(lp-rp);
  // Fragmented low waves, not a breathing scaled ellipse. One phase is tied
  // to the distance passed over the ground, the other follows surface time.
  const a=t*1.52+(d?.travel||0)*2.1,b=t*1.09-(d?.travel||0)*1.6;
  const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
  dx[7]=.011*sa;dx[8]=.011*ca;dz[7]=.014*ca;dz[8]=-.014*sa;
  dx[9]=.008*cb;dx[10]=-.008*sb;dz[9]=.010*sb;dz[10]=.010*cb;
 }
 function point(x,z,a,i,out){let X=x,Z=z;for(let j=0;j<W;j++){const v=a[i+j];X+=dx[j]*v;Z+=dz[j]*v}out.x=X;out.z=Z;return out}
 function sample(x,z,out=q){field(x,z,tmp);return point(x,z,tmp,0,out)}
 // Newton's method in two dimensions, called for only four physical contacts.
 // Mapping the wetness test inward keeps a displaced palm dimple on its bank.
 const xy={x:0,z:0},xx={x:0,z:0},zz={x:0,z:0},eps=.001;
 function inverse(x,z,out=q){
  let X=x,Z=z;
  for(let i=0;i<5;i++){
   sample(X,Z,xy);let ax=x-xy.x,az=z-xy.z;if(Math.abs(ax)+Math.abs(az)<.00001)break;
   sample(X+eps,Z,xx);sample(X,Z+eps,zz);
   const a=(xx.x-xy.x)/eps,b=(zz.x-xy.x)/eps,c=(xx.z-xy.z)/eps,d=(zz.z-xy.z)/eps,det=a*d-b*c;
   if(Math.abs(det)<.24)break;X+=(d*ax-b*az)/det;Z+=(a*az-c*ax)/det;
  }out.x=X;out.z=Z;return out;
 }
 function bind(mesh){
  const geom=mesh.geometry,pos=geom.getAttribute('position'),n=pos.count;
  let rest=geom.getAttribute('pondRestXZ');if(!rest){const a=new Float32Array(n*2);for(let i=0;i<n;i++){a[2*i]=pos.getX(i);a[2*i+1]=pos.getZ(i)}rest=new T.BufferAttribute(a,2);geom.setAttribute('pondRestXZ',rest)}
  const w=new Float32Array(W*n);for(let i=0;i<n;i++)field(rest.getX(i),rest.getY(i),w,i*W);
  pos.setUsage(T.DynamicDrawUsage);if(geom.boundingSphere)geom.boundingSphere.radius+=.54;
  return ()=>{for(let i=0;i<n;i++){point(rest.getX(i),rest.getY(i),w,i*W,q);pos.setX(i,q.x);pos.setZ(i,q.z)}
   pos.needsUpdate=true;};
 }
 // Dynamic ripple ribbons were clipped in material coordinates. Map their
 // freshly written knots in place. Ignore unused backing-buffer vertices.
 function advectRibbon(mesh){if(!mesh.visible)return;const g=mesh.geometry,p=g.getAttribute('position'),n=Math.min(p.count,Math.floor(g.drawRange.count/6)*4);
  for(let i=0;i<n;i++){sample(p.getX(i),p.getZ(i),q);p.setX(i,q.x);p.setZ(i,q.z)}p.needsUpdate=true;}
 return {set,sample,inverse,bind,advectRibbon,get drive(){return drive}};
}
