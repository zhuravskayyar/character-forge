// ★★ Лісовий знахар. Full-size voxel additions; all measurements in the original rig's grid.
export function applyRank2(k){
  const {palette,el,tube,loft,shape,write,pigment,setPart,erase,read}=k;
  const P={
    herbCoat:'193e45 205159 286469 33746e 44857b',
    herbHem:'193c42 2b5556 355e5c 52736a',
    herbTwill:'394e43 607957 929461 c3ad70',
    bayDark:'24483b 305e45 42724d',
    bay:'386749 568457 739465 8ba46c', baySilver:'7d9d86 91b197 b0bfa1',
    bayVein:'7e8558 a09c6c c8bf85',
    cork:'5b4038 805b43 9d7050 b98b62',
    ochre:'c18a44 dbac5b eac480',
    lampIron:'344c49 4e655a 6a795f',
    lampEdge:'817849 a79359 d3bd77', jadeGlow:'278b74 45c59a 7ee3b1 b4f3bc',
    opal:'416f68 57968a 82b8a5'
  };
  Object.entries(P).forEach(([n,v])=>palette(n,v));
  const insidePalette=(id,p,x,y,z)=>id===pigment(p,x,y,z);
  // Change woven fields, retaining the original belt, hem stitching, cuffs and sleeves' joint topology.
  setPart(2);
  for(let y=24;y<=65;y++)for(let x=-33;x<=33;x++)for(let z=-15;z<=16;z++){
    const v=read(x,y,z); if(!v||v.part!==2||!v.pigment) continue;
    if(insidePalette(v.pigment,'coat',x,y,z))write(x,y,z,pigment('herbCoat',x,y,z));
    else if(insidePalette(v.pigment,'shadowCoat',x,y,z))write(x,y,z,pigment('herbHem',x,y,z));
  }
  // An oblique woven shoulder cape with a scalloped free hem, high at the neck and long at the back.
  // Built as an open panel, not a cape-shaped ellipsoid; no cloth in front of the free wrist.
  setPart(2);
  const yarn=(x,y,z)=>((y+Math.floor(x*.4)+Math.floor(z*.3))%9===0?'herbTwill':'herbCoat');
  for(let q=0;q<55;q++){
    let a=-1.42+q/54*4.20,c=Math.cos(a),s=Math.sin(a);
    let rel=(c+1)/2,yEnd=51.4+3.1*s+2.9*Math.cos(a*4+.4)+2.4*(1-rel);
    tube([[11.2+5.0*c,64,-2.5+4.0*s,1.25,1.0,1.25],
      [13.3+8*c,62,-2.5+7*s,1.5,1.25,1.48],
      [15.2+10*c,58,-2.9+9*s,1.48,1.2,1.48],
      [16+11*c,yEnd,-3+10*s,1.18,1.0,1.25]],yarn,2.4);
  }
  // Bay leaves taper to individual tips around the free-side shoulder. Axial veins sit on the outer face.
  setPart(2); // same skin weights as the garment under every leaf, including its lateral tips
  for(let layer=0;layer<2;layer++)for(let i=0;i<8;i++){
    const a=-1.36+(i+.36*layer)*.51,c=Math.cos(a),s=Math.sin(a);
    const x=11.8+(5.8+2.6*layer)*c,z=-2.5+(4.5+2.0*layer)*s,y=63.3-layer*2.35,
      dx=6.35*c+1.7,dz=5.1*s,dy=7+layer*2.1+(i%3)*1.15;
    tube([[x,y,z,1.55,1.15,1.5],[x+dx*.42,y-dy*.27,z+dz*.43,3.55,1.85,3.4],
      [x+dx*.73,y-dy*.64,z+dz*.8,2.65,1.75,2.45],[x+dx,y-dy,z+dz,1.05,1.0,1.05]],i%4===0?'baySilver':i%3?'bay':'bayDark',1.72);
    tube([[x+.1*c,y+.62,z+.12*s,.76],[x+dx*.44+1.0*c,y-dy*.24+1.1,z+dz*.44+1.05*s,.8],
      [x+dx*.77+.5*c,y-dy*.69+.65,z+dz*.80+.6*s,.53]],'bayVein',2.2);
  }
  // Two interlocked willow cords as a fastening across the exposed front of the shoulder.
  setPart(9);
  for(let i=0;i<2;i++){let p=[];for(let j=0;j<=16;j++){let t=j/16,w=Math.cos(t*Math.PI*5+i*Math.PI);
    p.push([6.7+14.4*t,61.2-8.3*t+.66*w,6.2+2.35*Math.sin(t*Math.PI)+w*.50,.89]);}tube(p,i?'cork':'ochre',2.45);}
  el(10.3,59.1,8.5,1.75,1.65,1.15,'lampEdge',2.7);
  el(10.1,59.3,9.3,.95,.8,.55,'opal',2.7);
  // Two wandering root motifs; rooted in the brass belt, splitting toward the hem rather than painted stripes.
  for(const sign of [-1,1]){
    let stems=[[[7,38,8.35],[8.8,35,8.8],[8.2,32,9.45],[10.3,29,9.52],[9.1,25.9,9.38]],
      [[8.5,33.6,9.0],[11.3,32.7,9.2],[13.2,31.0,8.35]],[[10,29.4,9.5],[12.5,28.6,9],[13.7,27.0,8.75]]];
    for(let n=0;n<3;n++)tube(stems[n].map(([x,y,z])=>[x*sign,y,z,n===0?.85:.65]),n===0?'ochre':'bayVein',2.1);
  }
  // Cross-body strap and the herbalist's pressed-hide satchel: flap, clasp, alternating plaited edges.
  setPart(2);
  tube([[12,58,-9.5,2.1,1.75,1.1],[6,55,-11.8,2.2,1.65,1.05],[-1,51,-12.1,2.1,1.7,1.15],
    [-8,47,-10.65,2.0,1.65,1.13],[-14,42,-8.6,1.9,1.65,1.05]],'cork',2.8);
  loft([[31,-13,-10.7,2.6,2.05],[33,-13,-10.8,4.7,2.85],[38,-12.4,-10.7,5.25,3.45],
    [41,-12,-10.5,4.35,2.75]],'cork',2.55);
  loft([[36,-12.7,-13.6,1.1,1.1],[38,-12.7,-13.5,4.3,1.25],[41,-12.2,-12,4.4,2.35]],'herbHem',2.6);
  el(-12.6,37.4,-14.5,1.1,1.0,.73,'ochre',2.6);
  // Bracket fungi: overlapping ocre fans on the BACK of the shoulder (clear of cheek and hands).
  setPart(10);
  for(const [x,y,z,rx,rz] of [[13,62,-9.4,4.75,3.3],[14.9,60,-12.1,4.1,3.05],[12,56,-12.1,3.45,2.55]]){
    tube([[x-1.6,y-2.7,z+1.6,1.2],[x,y-.1,z,1.5]],'cork',2);
    shape(x-rx,y-1.8,z-rz,x+rx,y+2,z+rz,(i,j,h)=>{let r=((i-x)/rx)**2+((h-z)/rz)**2;return r<=1&&j>=y-1+.35*r&&j<=y+1.4*(1-r);},
      (i,j,h)=>{let r=((i-x)/rx)**2+((h-z)/rz)**2;return r>.60||j<y?'ochre':'cork';});
  }
  // Replace only the high fork with a pierced bronze-and-willow seed lantern.
  // The emissive seed is centered on the unmodified gameplay marker (-27.9,83.5,10.4).
  for(let y=73;y<99;y++)for(let z=4;z<=17;z++)for(let x=-40;x<=-17;x++){
    let v=read(x,y,z);if(v&&v.pigment&&(v.part===7||v.part===8||v.part===5&&x< -24))erase(x,y,z);
  }
  setPart(7);
  loft([[72,-27.9,10.5,1.9,1.6],[74,-27.9,10.5,3.6,2.75],[76,-27.9,10.5,4.25,3.25],[77,-27.9,10.5,3.0,2.65]],'lampIron',2.4);
  for(let i=0;i<4;i++){const a=i*Math.PI*.5+.32,p=[];for(const [y,r,d,rib] of [[75,3.2,0,1.25],[78,6,.06,1.28],[83,7.3,.15,1.15],[88,5.8,.29,1.15],[92,2.25,.47,1.22]]){
    p.push([-27.9+r*Math.cos(a+d),y,10.4+.88*r*Math.sin(a+d),rib,1.23,rib]);}tube(p,i%2?'lampEdge':'lampIron',2.65);}
  loft([[91,-27.9,10.5,2.3,2],[92,-27.9,10.5,3.15,2.6],[93,-27.9,10.5,1.45,1.35]],'lampEdge',2.6);
  tube([[-27.9,92.9,10.5,1.23],[-28.8,95,10.2,1.22],[-30.6,96.0,10.3,1.13],[-31.8,94.9,10.7,.76]],'lampIron',2.5);
  tube([[-27.9,91,10.5,.75],[-27.9,87.6,10.4,.65]],'lampEdge',2.1);
  setPart(8);loft([[78.5,-27.9,10.4,.7,.65],[81,-28.3,10.5,2.45,2.0],[83.5,-27.9,10.4,3.2,2.55],[85.7,-27.4,10.4,2.5,2.0],[88,-27.9,10.4,.8,.7]],'jadeGlow',1.55);
}
