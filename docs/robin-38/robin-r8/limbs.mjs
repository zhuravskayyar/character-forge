import {anatomicalArm} from './anatomy.mjs?forgeRev=382839f3f373a3582dfc';
import {voxelPart} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';

/*
  R6 occupied-cell limb kit. Every surface below derives from the union of
  occupied cells; no boxes, primitive tubes, lofts, planes, or extruded skins.
  Shared mesh stride: position/normal/RGB/em. Each rigid local cell grid follows
  an authored bone; all cell axes stay orthonormal, including forearms fitted to discrete lengths.
*/
const M={
 sleeve:'#345747',sleeveLo:'#253d37',sleeveHi:'#527259',sleeveFold:'#3c6252',
 shirt:'#d9c198',shirtHi:'#e5d1a7',shirtLo:'#b49a7a',
 skin:'#ca936b',skinHi:'#e1ac79',skinLo:'#a87054',nail:'#e4b38c',
 trousers:'#43504a',trouserLo:'#303d3b',trouserHi:'#576159',
 hide:'#543b33',hideHi:'#744d35',hideMid:'#623f2f',heel:'#3a2e2a',
 sole:'#332c2c',edge:'#48362d',thread:'#aa7650',
 copper:'#ab7846',gold:'#d5a967',goldLo:'#86613c',
 jewel:'#708b68'
};
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
const len=a=>Math.hypot(...a),unit=(a,d=[1,0,0])=>len(a)>1e-8?mul(a,1/len(a)):d,cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),clamp=(t,a,b)=>Math.max(a,Math.min(b,t));
const min=(a,b,k)=>Math.min(a,b)-Math.max(0,k-Math.abs(a-b))**2/(4*k);
const mix=(a,b,u)=>a+(b-a)*u;
const profile=(rows,y)=>{
 if(y<rows[0][0]||y>rows.at(-1)[0])return null;
 for(let i=1;i<rows.length;i++) if(y<=rows[i][0]){
  const a=rows[i-1],b=rows[i],u=(y-a[0])/(b[0]-a[0]);
  return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3]||0,b[3]||0,u)];
 }
 return null;
};
function hull(x,y,z,rows,b=2.7){
  const q=profile(rows,y); if(!q)return null;const [X,Z,shift]=q,dx=x/X,dz=(z-shift)/Z;
  return Math.abs(dx)**b+Math.abs(dz)**b<=1?{dx,dz}:null;
}
const sqr=a=>a*a,ov=(x,y,z,p,s)=>sqr((x-p[0])/s[0])+sqr((y-p[1])/s[1])+sqr((z-p[2])/s[2]);
const capsule=(p,a,b,r)=>{let d=sub(b,a),m=sub(p,a),u=clamp(dot(m,d)/dot(d,d),0,1);return len(sub(m,mul(d,u)))-r;};
const make=(lo,hi,cell,fill)=>voxelPart({bounds:[lo,hi],cell,fill,materials:M});
const cache=new Map();
const get=(key,fn)=>{if(!cache.has(key))cache.set(key,fn());return cache.get(key)};
const Z=[0,0,1],Y=[0,1,0],front=[0,0,1];
function place(part,origin,basis,label){return {part,origin,basis,label};}
function bone(part,a,b,label,yHint){
  const delta=sub(b,a),y=unit(delta,Y),p=yHint||front;
  const x=unit(cross(y,p),[1,0,0]),z=unit(cross(x,y),Z);
  return place(part,a,[x,y,z],label);
}
function thigh(rank,side){
 return get('thigh-'+rank+'-'+side,()=>make([-.194,-.072,-.172],[.194,.631,.183],.027,(x,y,z)=>{
  let q=hull(x,y,z,[[-.065,.124,.112],[-.019,.148,.144],[.125,.149,.146,.006],[.241,.129,.125],[.383,.115,.112,.006],[.477,.100,.105,.016],[.541,.099,.102,.016],[.577,.093,.092],[.618,.050,.050]]);
  if(!q)return null;const {dx,dz}=q;
  if(y>.508&&y<.537&&dz>.19)return rank===3?'thread':'hide';
  if(dz<-.44||dx*side<-.68)return 'trouserLo';
  if(dz>.51&&dx>-.70&&(Math.abs(x-side*.032)<.035||y>.415&&y<.477))return 'trouserHi';
  return 'trousers';
 }));
}
function greave(rank,side){
 return get('greave-'+rank+'-'+side,()=>make([-.159,-.103,-.147],[.159,.619,.182],.025,(x,y,z)=>{
  const q=hull(x,y,z,[[-.101,.073,.065],[-.061,.100,.102],[-.006,.117,.116,.013],[.048,.119,.124,.019],[.107,.116,.114,.008],[.185,.108,.107,.002],[.302,.086,.090],[.408,.076,.081],[.527,.083,.102,.007],[.596,.084,.091,.005]]);
  if(!q)return null; const {dx,dz}=q;
  if(y>.563)return dz>.60?'hideHi':'hide';
  if(y<.047&&y>-.006)return rank===3&&dz>.40?'copper':dz>.35?'thread':'hide';
  if(y>.116&&y<.143)return rank>1&&dz>.40?'copper':dz>.37?'thread':'hide';
  if(dz>.55){
    if(rank===3&&Math.abs(dx)<(.36+.22*(1-clamp(y/.2,0,1)))&&y<.226&&y>.049){if(Math.abs(dx)>.30||y>.18&&y<.208||y<.073)return 'goldLo';return 'hideHi'}
    if(y>.143&&y<.39&&Math.abs(dx)>.37&&Math.abs(dx)<.68&&Math.floor((y+side*x*.62)/.052)%2===0)return 'thread';
    return dx*side>.52?'hideMid':'hideHi';
  }
  return dz<-.38?'hide':'hideMid';
 }));
}
function foot(rank,side){
 return get('boot-'+rank+'-'+side,()=>make([-.167,0,-.157],[.169,.277,.315],.018,(x,y,z)=>{
   // The toe ends in a raised, asymmetric seam. The stepped sole has real heel,
   // toe spring, waist notch, and an ankle tongue growing out of the vamp.
   const toe0=.260-Math.max(0,(Math.abs(x+.01*side)-.066))*.64,outer=Math.abs(x-.011*side);
   const hind=z<.008,middle=z>.025&&z<.093,soleHalf=.120-(middle?.015:0)+(z>.142?.010:0);
   if(y<.053&&z>-.141+outer*.23&&z<toe0+.012&&outer<soleHalf){
     if(y<.019&&middle&&x*side<.014)return null;
     if(y<.020)return 'sole';
     return y<.034&&z<-.044?'heel':'edge';
   }
   const q=hull(x,y,z,[[.040,.119,.188,.052],[.066,.125,.203,.064],[.092,.121,.192,.061],[.115,.118,.171,.044],[.144,.103,.155,.027],[.175,.092,.122,.006],[.218,.080,.086,-.014],[.249,.070,.075,-.020],[.268,.065,.067,-.018]],3);
   if(!q||z>toe0-(y>.1?.009:0))return null;
   let {dx,dz}=q;
   if(z>.154&&y>.067&&y<.095)return rank===3?'goldLo':'hideHi';
   if(z>.062&&y>.11&&y<.178&&Math.abs(dx)<.63&&Math.floor((z+x*side*.35)/.035)%2===0)return rank>1?'thread':'hideMid';
   if(hind&&dx*side<-.57)return 'hide';
   return dz>.39&&dx*side<.60?'hideHi':'hideMid';
 }));
}
function leftGlove(walk=false){
 return get(walk?'leftGlove-walk':'leftGlove',()=>make([-.134,-.126,-.119],[.131,.134,.155],.014,(x,y,z)=>{
   // The physical bow grip rests INSIDE this aperture along +Y. The handle
   // remains visible through the gaps between four curled, stepped fingers.
   if(Math.abs(x)<.049&&Math.abs(z)<.054){
    // Soft palm/inner finger pad intentionally seats against the walking grip.
    return walk&&Math.abs(y)<.055&&Math.abs(z)<.028&&x<=-.032?'skinLo':null;
   }
   const P=[x,y,z];
   let d=(Math.sqrt(ov(x,y,z,[-.068,-.011,.053],[.060,.095,.073]))-1)*.063;
   const heel=(Math.sqrt(ov(x,y,z,[-.087,-.055,.046],[.040,.046,.048]))-1)*.044;
   d=min(d,heel,.010);
   let finger=false;
   for(let j=0;j<4;j++){
    const Y=.019+(1.45-j)*.041,r=j===3?.020:.022, zEdge=j===3?-.054:-.074;
    const a=[-.058,Y,.082],p=[.048,Y+.006,.081],b=[.083,Y-.003,.046],c=[.078,Y-.011,zEdge],t=[.041,Y-.002,zEdge-.012];
    const fd=Math.min(capsule(P,a,p,r),capsule(P,p,b,r),capsule(P,b,c,r-.001),capsule(P,c,t,r-.004));
    if(fd<d)finger=true;d=min(d,fd,.006);
   }
   const thumb=Math.min(capsule(P,[-.096,.051,.041],[-.061,.089,-.002],.030),capsule(P,[-.061,.089,-.002],[-.066,.071,-.059],.026),capsule(P,[-.066,.071,-.059],[-.022,.050,-.077],.022));
   d=min(d,thumb,.008);if(d>0)return null;
   return finger&&z<-.068?'skinHi': x<-.098||y<-.063?'skinLo':z>.070?'skinHi':'skin';
 }));
}
function rightGlove(level){
 return get('rightGlove'+level,()=>make([-.169,-.104,-.055],[.131,.114,.146],.013,(x,y,z)=>{
   const u=level/6,P=[x,y,z];
   let d=(Math.sqrt(ov(x,y,z,[-.075,-.006,.064],[.074,.070,.065]))-1)*.064;
   let finger=false;
   for(let j=0;j<4;j++){
    const Y=.037-j*.032, seat=[-.033,Y,.082],bend=[.015+u*.026,Y+.007,.052+u*.017],curl=[.018+u*.072,Y+.004,.014+u*.022],tip=[(j<2?-.005:-.024)+u*.111,Y-.003,.003+u*.033],r=j<3?.021:.017;
    const fd=Math.min(capsule(P,seat,bend,r),capsule(P,bend,curl,r-.002),capsule(P,curl,tip,r-.005));if(fd<d)finger=true;
    d=min(d,fd,.008);
   }
   const thumb=Math.min(capsule(P,[-.092,.038,.041],[-.055,.077,.034],.025),capsule(P,[-.055,.077,.034],[-.018,.050,.023],.022));
   d=min(d,thumb,.007);if(d>0)return null;
   return finger&&z<.028?'skinHi': x<-.103||y<-.041?'skinLo':z>.090?'skinHi':'skin';
 }));
}
export function limbParts(rank,motion){
 if(![1,2,3].includes(rank))throw new Error('Invalid Robin rank');
 const {LS,RS,LE,RE,L,R,bow,legs}=motion;
 const U=unit(bow.up,Y),D=unit(cross(U,bow.lateral)),C=unit(cross(D,U),Z),HB=[D,U,C],scene=[];
 for(const [lead,S,E,H] of [[true,LS,LE,L],[false,RS,RE,R]]){
   const handBasis=!lead&&motion.walkCarry?.unloadedBasis||HB,[HD,HU,HC]=handBasis;
   const wrist=lead&&(motion.walkCarry?.leadWrist??motion.bowWrist)||add(add(H,mul(HD,lead?-.077:-.081)),mul(HC,lead?.047:.064));
   const side=lead?'bow':'draw';
   scene.push(anatomicalArm(rank,lead,S,E,wrist,handBasis));
   scene.push(place(lead?leftGlove(!!motion.walkCarry):rightGlove(clamp(Math.round((motion.rightFingers.open-.12)*8),0,6)),H,handBasis,side+' gripping fingers'));
 }
 for(const leg of legs){
   const side=leg.side>0?'lead':'trail';
   scene.push(bone(thigh(rank,leg.side),leg.hip,leg.knee,side+' thigh'));
   scene.push(bone(greave(rank,leg.side),leg.knee,leg.ankle,side+' gaiter'));
   const a=leg.footYaw,c=Math.cos(a),s=Math.sin(a);
   scene.push(place(foot(rank,leg.side),leg.sole,leg.bootBasis||[[c,0,-s],Y,[s,0,c]],side+' shaped boot'));
 }
 return scene;
}
