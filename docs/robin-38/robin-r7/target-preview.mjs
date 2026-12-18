/* Private studio target geometry. Tests a shot in real 3D before passing any
   target distance to the wind FX. No changes to damage/resolution in the game. */
export const DUMMY=Object.freeze({
 center:Object.freeze([2.884,2.30,.19]),
 hitHalf:Object.freeze([.13,.115]),
 modelX:3.12,
 pivotY:.13
});
export function hitAtFace(shot,dummy=DUMMY){
 if(!shot?.released||!shot.origin||!shot.direction||
    !Number.isFinite(shot.speed)||shot.speed<=0||shot.direction[0]<1e-5)return null;
 const [cx,cy,cz]=dummy.center,[hy,hz]=dummy.hitHalf;
 const depth=(cx-shot.origin[0])/shot.direction[0];
 if(depth<0||(depth>7))return null;
 const point=[cx,shot.origin[1]+depth*shot.direction[1],shot.origin[2]+depth*shot.direction[2]];
 if(Math.abs(point[1]-cy)>hy||Math.abs(point[2]-cz)>hz)return null;
 return {point,dir:[...shot.direction],distance:depth,when:depth/shot.speed};
}
let stream;
export function reactTarget(part,contact,t,power){
 if(!contact||!Number.isFinite(t)||t<contact.time||t>contact.time+.43)return part;
 const age=t-contact.time,a=(power?.085:.053)*Math.sin(18*age)*Math.exp(-11*age),c=Math.cos(a),s=Math.sin(a);
 const ox=DUMMY.modelX,oy=DUMMY.pivotY;
 if(!stream||stream.length<part.length)stream=new Float32Array(part.length);stream.set(part);
 for(let i=0;i<part.length;i+=10){
  const u=part[i]-ox,v=part[i+1]-oy;if(v<0)continue;
  const nx=part[i+3],ny=part[i+4];
  stream[i]=ox+c*u+s*v;stream[i+1]=oy-s*u+c*v;
  stream[i+3]=c*nx+s*ny;stream[i+4]=-s*nx+c*ny;
 }
 return stream.subarray(0,part.length);
}
