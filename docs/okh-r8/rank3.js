// Ох ★★★ · Хранитель межі. Coordinates are rest-pose voxels, not world overlays.
export function applyRank3({palette,el,tube,loft,shape,write,pigment,setPart,erase,read}) {
  const tones={
    nightCloth:'182b2d 203534 2a403b 354b40',
    nightFold:'162426 1a2b2a 23332e', hide:'302a26 40372b 514737 605640',
    oldBronze:'7b704f 95875e afa073 c2b68b', stitch:'719e83 8cb39a a7c6a9',
    barkDeep:'1e2d2b 293a34 35433a 455045', barkRidge:'47534a 586353 6b735c 808572',
    r3Bone:'aaa17d bdb397 d0c4a4 e1d7b6', r3BoneShade:'786f55 8f8567 a99e7e',
    leafDark:'1c483c 286148 377b56', leafEdge:'478b63 60a376 7db78a',
    jade:'428969 589f7e 75bd99 8cd2ad', jadeEdge:'8ccba9 b3e1bc c2eed3',
    portalGlow:'3da777 56bb8d 82d9af aaebca', coreGlow:'8ce4b7 acf7cc dbffe5',
  };
  Object.entries(tones).forEach(([name,hex])=>palette(name,hex));
  // Retain every underlying fold and original stitch. Change just their materials.
  const cloth={coat:'nightCloth',shadowCoat:'nightFold',belt:'hide',gold:'stitch',darkGold:'oldBronze',bronze:'oldBronze'};
  for(let y=21;y<=70;y++)for(let z=-14;z<=16;z++)for(let x=-32;x<=32;x++){
    const q=read(x,y,z), p=cloth[q.palette];
    if(q.occupied&&q.part===2&&p){setPart(2);write(x,y,z,pigment(p,x,y,z));}
    else if(q.occupied&&q.part===10)erase(x,y,z); // the novice's cap mushroom is replaced by a ceremonial gorget
  }
  // Individually sculpted shell-like pieces: the shoulder caps are built from five
  // separately veined overlapping bark plates with alternating lengths and tips.
  setPart(2);
  for(const s of [-1,1]) {
    const plates=[[-9,15,0],[-5,18,1],[-1,16,2],[3,15,3],[7,14,4]];
    for(const [z0,len,j] of plates) {
      // As material turns down over the shoulder it first broadens, then forks to a point.
      const point=(t,u)=>{
        const w=(2.0+1.35*Math.sin(Math.PI*t))*(1-.82*t*t);
        const mid=Math.sin(Math.PI*t);
        return [
          s*(10.3+(len*.93+(s>0?1:0))*t + .95*mid - u*u*.55),
          62.5+mid*(j<2?2.3:1.55)-t*t*(j%2?7.2:5.6)-Math.abs(u)*.9,
          z0+(j-2)*1.25*t+u*w
        ];
      };
      // Sample onto the unit field as solid, bevelled pieces; broad face, axial raised grain, ragged rim.
      for(let i=0;i<=28;i++)for(let k=-6;k<=6;k++){
        const t=i/28,u=k/6,[x,y,z]=point(t,u);
        const thick=(1.25+.35*Math.sin(Math.PI*t))*(1-.4*t);
        const p= Math.abs(k)===6 ? 'barkDeep' : Math.abs(k)<2&&t>.08&&t<.9 ? 'barkRidge' : 'barkDeep';
        el(x,y,z,.95,thick,.83,p,2.7);
      }
      // The shallow incised jade vein doesn't float forward of the leading edge.
      const path=(steps)=>steps.map(([t,u,r])=>{const [x,y,z]=point(t,u);return [x,y+1.15,z,r,r*.75,r]});
      if(j%2===0)tube(path([[.26,0,1.05],[.45,0,1],[.56,-.44,.78],[.72,-.3,.68],[.83,-.2,.52]]),'jade',2.45);
    }
    // Ivory torc arches from clavicle round the neck; keep open front for the beard and crooked smile.
    setPart(2);
    tube([[s*6,59,9,1.8],[s*10.1,62.2,7.9,1.9],[s*13.4,64.7,3.8,2.25],[s*13.2,65.6,-2.5,2.1],[s*10,66,-7.3,1.75],[s*5.2,65,-10,1.65],[0,64,-10.7,1.5]],'r3BoneShade',2.65);
    tube([[s*8.6,61.1,8.85,1.25],[s*11.4,63.4,7.1,1.5],[s*13.6,65.4,3.5,1.45],[s*13.7,66.1,-1.7,1.3],[s*10.8,66.5,-6.8,1.08]],'r3Bone',2.6);
    // Split stole. The fabric follows each thigh instead of rigidly bridging the fork.
    loft([[18,s*11.2,8.9,.9,.65],[21,s*10.4,9.3,2.7,.9],[26,s*9.5,10,3.65,1.05],[32,s*9,10.05,3.1,1.05],[39,s*8,9.45,2.8,.85]],
      (x,y,z,dx)=> Math.abs(dx)>.7?'barkRidge':(y+Math.floor(s*x*.64))%9===1?'jade':'nightFold',2.4);
  }
  // Old rootwood diadem: broken bilateral silhouette; crown is an open fan
  // planted at the temples, NOT a lid covering the original hair or facial features.
  setPart(4);
  for(const s of [-1,1]) {
    tube([[0,79.8,9.7,1.15],[s*4,80.8,9.9,1.25],[s*9.3,81.7,7.4,1.75],[s*12.3,82,2.6,1.85],[s*11,82,-4.6,1.7],[s*7,82.5,-8.2,1.5],[0,82.2,-9.6,1.55]],'r3BoneShade',2.6);
    const dy=s===1?2:0;
    const limb=(p,col='r3Bone')=>tube(p.map(([x,y,z,r])=>[s*x,y+dy,z,r,r*1.08,r*.89]),col,2.3);
    limb([[9.3,80,5.4,1.9],[12.2,84.6,2.1,2.25],[15.4,88.6,-1.6,1.95],[16.4,93.3,-4.7,1.6],[15.1,97.8,-7,1.1],[16.3,99.6,-9,.82]]);
    limb([[15.7,89.8,-2.1,1.6],[18.5,91.7,-2.6,1.35],[20.6,92.9,-4.3,1.02],[21.5,95.3,-5.7,.74]],'r3BoneShade');
    limb([[13.2,85.8,1.2,1.5],[13.2,89.3,2.5,1.28],[11.3,92.8,3.3,1.0],[11.8,95.2,3.6,.7]]);
    limb([[9.1,81.6,-6.1,1.75],[10.3,85,-9.8,1.58],[10,88.9,-12,1.13],[8.6,91.1,-12.6,.68]],'r3BoneShade');
    // Flat pointed willow leaves, each with a midrib and clear orientation.
    for(const [cx,cy,cz,span,up] of [[15.8,94,-3.9,4.7,3.1],[13,88,2,4.2,3.2],[11,85,-7,3.5,3.1]]){
      for(let n=0;n<=12;n++){const t=n/12, w=Math.sin(t*Math.PI)*1.22;
        el(s*(cx+span*t),cy+dy+up*t,cz+.65*t,.78,.65+w,.82+.3*w,n<8?'leafDark':'leafEdge',2.7);
      }
    }
  }
  // A set emerald cut into the brow band, not the eye material.
  el(0,81.4,10.35,2.4,2.2,1,'r3Bone',1.45);
  el(0,81.65,11.1,1.45,1.5,.9,'portalGlow',1.45);
  // Remove only the previous amber fork and its lichen, never the existing grip, hand, or body.
  for(let y=71;y<=103;y++)for(let x=-42;x<=-17;x++)for(let z=6;z<=16;z++){
    const q=read(x,y,z);
    if(q.occupied&&(q.part===7||q.part===8||q.part===5))erase(x,y,z);
  }
  setPart(7);
  tube([[-28.8,68,11,1.9],[-28.1,72,10.8,2.25],[-28.7,75.2,10.6,2.6],[-29,76.4,10.5,2.2]],'barkRidge',2.65);
  // Freestanding stepped gate: two recessed faces, a dark bevel, one jade cutting edge,
  // and a generous empty aperture. Inclination and forged joints distinguish it from a ring.
  const cx=-29.25,cy=85.2,cz=10.4;
  const frame=(x,y)=>{const a=(x-cx)-.12*(y-cy), b=(y-cy)+.12*(x-cx);
    return {a,b,d:Math.max(Math.abs(a)/8.6,Math.abs(b)/10.2),corner:Math.min(Math.abs(a)/8.6,Math.abs(b)/10.2)}};
  shape(-41,72,7,-17,98,14,(x,y,z)=>{
    const {d,corner}=frame(x,y),face=Math.abs(z-cz);
    return face<2.8 && d<=1.12-(Math.max(0,face-1.6))*.1 && d>=(.75+Math.max(0,face-1.6)*.055) && corner<1.02;
  },(x,y,z)=> {const {d,corner}=frame(x,y);return corner>.72?'oldBronze':z>=12&&d>=.84&&d<1.0?'jadeEdge':d<=.85?'jade':'barkDeep'});
  setPart(8);
  shape(-40,73,9,-18,98,12,(x,y,z)=>{const {d,corner}=frame(x,y);return d>=.73&&d<.82&&corner<.65&&z>=10&&z<=12},'portalGlow');
  // Where spell VFX originate: a floating sliver with air on all four sides.
  loft([[79,-28.3,10.4,.45,.45],[81,-28.2,10.4,1.25,1.1],[83,-27.9,10.4,2.3,1.65],[84,-27.9,10.4,2,1.45],[86,-27.4,10.4,.9,.8],[88,-27.1,10.4,.4,.4]],
    (x,y,z)=>x< -28&&z>=10?'coreGlow':'portalGlow',1.45);
}
