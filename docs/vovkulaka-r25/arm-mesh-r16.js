/* Vovkulaka #40 R16: continuous visible arm anatomy, modeled in occupied
 * cells. R15 reference: the shoulder flows from elevated trapezius;
 * biceps/triceps are offset down the humerus, then the radial forearm
 * carries its width proximally and dwindles into the existing cuff. */
const A=Math.abs;
const c=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const s=(a,b,x)=>{const u=c((x-a)/(b-a));return u*u*(3-2*u);};
const lobe=(v,h)=>Math.max(0,1-(v/h)**2)**2;
const mix=(a,b,t)=>a+(b-a)*t;
const upperRows=[
 [-1.112,.239,.272,.017],[-1.00,.257,.301,.025],[-.857,.286,.319,.030],
 [-.736,.320,.340,.045],[-.587,.367,.364,.051],[-.438,.411,.388,.048],
 [-.278,.455,.423,.037],[-.117,.480,.439,.018],[.038,.480,.411,-.004],
 [.177,.421,.361,-.020],[.292,.339,.295,-.029],[.413,.218,.204,-.038],
 [.471,.106,.133,-.049]
];
const lowerRows=[
 [-1.265,.288,.253,.039],[-1.105,.286,.262,.034],[-.925,.307,.281,.038],
 [-.760,.332,.291,.049],[-.609,.361,.310,.059],[-.453,.363,.327,.072],
 [-.315,.338,.319,.073],[-.176,.298,.299,.052],[-.047,.260,.281,.018],
 [.087,.236,.250,-.024],[.228,.191,.212,-.044],[.344,.123,.146,-.045]
];
function profile(rows,y){if(y<rows[0][0]||y>rows.at(-1)[0])return null;for(let i=1;i<rows.length;i++){
 const a=rows[i-1],b=rows[i];if(y<=b[0]){const u=(y-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)];}
}return rows.at(-1).slice(1);}
function upper(base,side,r,x,y,z){
 const p=profile(upperRows,y);if(!p)return null;
 const [w,d,zc]=p,out=x*side;
 // Oblique long lateral deltoid apex blends into lateral triceps; it is
 // not a disc perpendicular to the joint. Hollow under the medial cap.
 const delt=lobe(y+.185-.205*out,.558)*lobe(z+.080,.513);
 const bi=lobe(y+.541,.348)*lobe(out+.042,.283);
 const tri=lobe(y+.485,.467)*lobe(out-.095,.337);
 const axis=out-.057*delt+.032*lobe(y+.88,.20);
 const dz=z-zc-(z>zc?.086*bi:-.074*tri);
 const u=axis/w,v=dz/d;
 if(A(u)**2.42+A(v)**2.39>1)return null;
 if(out<-.258&&y<-.18&&y>-.557&&v>.44&&
    lobe(y+.352,.217)*lobe(z-.303,.239)>.41)return 'skinShade';
 if(v>.70&&bi>.33&&A(out+.036)<.19)return v>.91?'skinLite':'skinMid';
 if(v<-.64&&tri>.32&&out>.02)return v<-.86?'skinMid':'skin';
 if(y>-.23&&y<.242&&delt>.51&&v>.15&&out>.19)return 'skinMid';
 if(y<-.748&&y>-.970&&A(out+.028)<.12&&v>.53)return 'tendon';
 if(r>1&&side<0&&out>.255&&out<.435&&z<-.114&&y<-.208&&y>-.488&&A(y+.35+.36*(z+.05))<.080)
    return r===3?'red':'ox';
 const original=base(x,y,z);
 if(v<-.72&&y>-.912&&y<-.611&&A(out-.046)<.083&&(original==='coat'||original==='ash'))return original;
 return v<-.51||out<-.20&&y<-.49?'skinLow':v>.56?'skinMid':'skin';
}
function lower(base,side,rank,x,y,z){
 // No change near the wrist articulation or digits. Cuff and bone dressing
 // use this same field beneath their material-bearing shells.
 if(y< -1.252)return base(x,y,z);
 const p=profile(lowerRows,y);if(!p)return null;
 const [w,d,zc]=p,out=x*side;
 const gain=s(-1.252,-.96,y);
 const radial=lobe(y+.34,.47)*lobe(z+.034,.43);
 const belly=lobe(y+.465,.535)*lobe(out-.106,.311);
 const ole=lobe(y-.001,.199)*lobe(out-.010,.207);
 const u=(out-.074*radial*gain)/w,
  v=(z-zc-(z>zc?.055*belly*gain:-.061*ole*gain))/d;
 const newFill=A(u)**2.48+A(v)**2.32<=1;
 const old=base(x,y,z);
 if(!newFill&&!(old&&y< -1.106))return null;
 if(y< -1.13&&old)return old;
 if(v<-.72&&ole>.30&&A(out)<.14)return 'skinMid';
 if(out>.146&&v>-.29&&y<-.211&&y>-.772&&
    A((y+.47)-.36*(out-.10))<.263)return 'skinMid';
 if(y<-.478&&y>-.99&&v>.61&&A(out+.025-.143*(y+.72))<.070)return 'tendon';
 if(v<-.62&&y<-.102&&y>-.516&&(old==='coat'||old==='ash'))return old;
 return v<-.53||out<-.21?'skinLow':v>.54?'skinMid':'skin';
}
export function sculptArmDefinitionsR16(defs,rank){
 if(!Array.isArray(defs)||![1,2,3].includes(rank))throw TypeError('Expected native R13 voxel definitions and rank 1–3');
 return defs.map(d=>{
  if(d.joint==='RUpperArm'||d.joint==='LUpperArm'){
   const side=d.joint[0]==='R'?-1:1;
   return {...d,label:'tapered humerus, lateral deltoid, separated biceps and triceps',bounds:[[ -.76,-1.195,-.62],[.76,.505,.64]],
    fill:(x,y,z)=>upper(d.fill,side,rank,x,y,z)};
  }
  if(d.joint==='RLowerArm'||d.joint==='LLowerArm'){
   const side=d.joint[0]==='R'?-1:1;
   return {...d,label:'olecranon and radial forearm through original articulated hand',bounds:[[...d.bounds[0]],[d.bounds[1][0],Math.max(d.bounds[1][1],.412),d.bounds[1][2]]],
    fill:(x,y,z)=>lower(d.fill,side,rank,x,y,z)};
  }
  return d;
 });
}
