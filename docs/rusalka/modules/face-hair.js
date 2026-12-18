// Rusalka 40 · reed-plait head. Coordinates are world-at-bind, +Z is the face.
// Solid brow does not connect the eyes. +Y means rise: the crest is a SIDE pin, not a crown.
export function sculptFaceHair({box,blob,surface,limb,cord,pos,hash,col,cmix,mix,clamp,lerp,prof,skinHi}){
 const J='head',X=-.022, ink=0x172b2e, deep=0x213430, bone=0xb8cdbc, cyan=0xa7ffe4;
 limb('neck',[X,2.326,.002],[X,2.527,.012],[[0,.068,.060],[.52,.053,.054],[1,.062,.060]],0x819d8e,.020,'solid',(x,y,z,n)=>col(cmix(0x536e66,0xacc0ab,.39+.21*Math.cos((x-X)*51)),.98+.04*n));
 // The face is a bevelled wedge, with eye sockets actually recessed beneath the frontal plane.
 const rings=[[2.460,.032,.053,.011],[2.473,.055,.077,.014],[2.499,.077,.093,.014],[2.527,.091,.102,.008],[2.555,.102,.104,.005],[2.586,.117,.111,.007],[2.612,.117,.109,.006],[2.65,.116,.107,.005],[2.702,.112,.105,-.002],[2.746,.098,.096,-.008],[2.767,.087,.078,-.007],[2.788,.058,.050,-.012]];
 const disk=(u,v)=>Math.max(0,1-u*u-v*v), front=(x,y)=>{const [w,d,o]=prof(rings,y),u=(x-X)/w;
  if(Math.abs(u)>1)return o;
  let f=o+d*Math.sqrt(Math.max(0,1-Math.abs(u)**3.0));
  f-=.025*disk((Math.abs(x-X)-.052)/.047,(y-2.612)/.029);
  f-=.019*disk((Math.abs(x-X)-.064)/.039,(y-2.543)/.031);
  f+=.014*disk((Math.abs(x-X)-.065)/.046,(y-2.577)/.027);return f};
 const within=(x,y,z)=>{if(y<rings[0][0]||y>rings.at(-1)[0])return false;
 const [w,d,o]=prof(rings,y),u=(x-X)/w;return Math.abs(u)<=1&&z<front(x,y)&&z>o-d*Math.sqrt(Math.max(0,1-u*u))};
 // The mandible is a section of the original cheek/chin shell, not a second part pasted over a static mouth.
 const mandibular=(x,y,z)=>y<2.529-.015*Math.min(1,Math.abs((x-X)/.078))&&z>-.043?'jaw':J;
 surface(mandibular,[X-.121,2.46,-.105],[X+.121,2.789,.14],.012,within,(x,y,z,n)=>{
  const u=Math.abs(x-X),hollow=disk((u-.070)/.040,(y-2.548)/.033);
  const t=clamp(.19+.58*(z+.05)/.18-.48*hollow+.12*disk((u-.063)/.048,(y-2.58)/.023));
  return col(cmix(0x52776e,bone,t),.982+.035*n)
 });
 // Art-directed voxel plates on a curved face. Pattern coordinates are signed per eye: nose to temple.
 const plate=(s,coords,y,z,w,h,d,c,mat='solid')=>{let x=X+s*coords;box(J,[x,y,front(x,y)+z],[w,h,d],c,mat)};
 for(const s of [-1,1]){
  const lift=s===1?.006:0; // one eye wide and raised, the other narrowed in suspicion
  const strip=(y,arr,dz=.006,d=.011)=>{for(const [u,w,h,c] of arr)plate(s,u,y+lift,dz,w,h,d,c)};
  // Sockets are two tapering recesses, not a continuous black raised spectacles rim.
  for(const [u,y,w,h] of [[.027,2.609,.016,.018],[.044,2.611,.026,.030],[.062,2.615,.025,.034],[.080,2.619,.018,.024],[.091,2.625,.008,.013]])plate(s,u,y+lift,.008,w,h,.015,ink);
  for(const [u,y,w,h,c] of [[.035,2.611,.014,.006,0x77aeaa],[.048,2.612,.022,.010,0x86d1c5],[.066,2.617,.019,.012,0x94daca],[.078,2.619,.010,.007,0x6da6a0]])plate(s,u,y+lift,.021,w,h*(s===1?1.18:1),.012,c);
  plate(s,.053,2.614+lift,.027,.014,.017,.007,0x345756);plate(s,.053,2.614+lift,.032,.009,.012,.006,cyan,'eye');
  strip(2.597,[[.048,.019,.007,0x527c72],[.068,.011,.008,0x648a7b]],.011);
  // Lid meets the iris only when she narrows her eyes on the held vowel. Set dynamically relative to this brow.
  const lid=s===1?'lidL':'lidR';
  for(const [u,y,w] of [[.033,2.628,.019],[.049,2.630,.020],[.065,2.633,.019],[.08,2.636,.014]]){
    const x=X+s*u;box(lid,[x,y+lift,front(x,y+lift)+.029],[w,.006,.010],0x526d63);
  }
  for(const [u,y,w,h] of [[.020,2.633,.017,.019],[.036,2.637,.024,.021],[.055,2.645,.021,.022],[.070,2.651,.019,.022],[.085,2.656,.018,.015],[.099,2.653,.009,.009]])plate(s,u,y+lift+(s===-1&&u>.05?-.006:0),.009,w,h,.025,deep);
  const cheek=[];for(const [u,y] of [[.090,2.591],[.078,2.583],[.057,2.579],[.047,2.576]]){let x=X+s*u;cheek.push([x,y,front(x,y)+.006])}cord(J,cheek,[.014,.016,.014,.008],0xc6d4bb,.008);
  blob(J,[X+s*.111,2.585,.005],[.020,.037,.019],0x819e8e,.012);
 }
 // Small azurite nose bridge, projecting tip and two notched nostrils, then a clearly open mouth.
 for(const [y,w,d,z,c] of [[2.621,.016,.018,.114,0xaabfac],[2.603,.018,.023,.121,0xa6c0af],[2.587,.022,.034,.125,0x9db9a8],[2.573,.030,.023,.141,0xc0cdb0],[2.565,.046,.017,.130,0x96a995]])box(J,[X,y,z],[w,.018,d],c);
 for(const s of [-1,1])box(J,[X+s*.015,2.562,.140],[.010,.007,.008],0x46635c);
 // Dark oral cavity sits BEHIND both articulating lip edges. The moving chin reveals it naturally.
 // Rounded corners and a small recessed tongue keep the open vowel legible at the board camera.
 for(let i=-3;i<=3;i++){
   const u=i/3,x=X+.012*i,arch=1-u*u;
   box(J,[x,2.515+.007*u*u,.083-.008*u*u],[.013,.044*arch+.010,.030],0x442d37);
   box('upperLip',[x,2.533+.003*(1-Math.abs(u))-.001*(i===0),.119-.010*u*u],[.013,.007+.003*arch,.013],i===0?0xa99a89:0x8e8079);
   box('lowerLip',[x,2.526-.003*arch,.120-.010*u*u],[.013,.006+.003*arch,.012],i===0?0xad9e8a:0x998e81);
   if(Math.abs(i)<3)box('jaw',[x,2.527-.003*arch,.104-.005*u*u],[.013,.008,.020],0x865b62);
 }
 // Five overlapping inner laminae bridge the cheek slit. Each one follows
 // a different fraction of jaw motion; together they form stretchy mouth corners.
 for(let k=1;k<=5;k++){
  const j='cheekFlex'+k, h=k/6;
  for(let i=-9;i<=9;i++){
   const dx=i*.009,x=X+dx,u=Math.abs(dx),y=2.529-.015*Math.min(1,u/.078);
   const v=clamp((u-.031)/.014);
   const z=front(x,y)-.006+(1-v)*(-.017+.004*Math.cos(h*Math.PI));
   const c=v<=0?cmix(0x30222c,0x51313a,.36*h):cmix(0x6b5757,0x92ad9d,Math.min(1,v*1.35));
   box(j,[x,y-.002,z],[.010,.018,.017],c);
  }
  for(const s of [-1,1])for(let n=0;n<6;n++){
   const x=X+s*(.078+Math.sin(Math.PI*n/6)*.005);
   box(j,[x,2.513,.061-.017*n],[.014,.016,.023],n<3?0x8ba499:0x789389);
  }
 }
 box('jaw',[X,2.500,front(X,2.500)+.005],[.036,.012,.013],0xb3c4ad);
 // Parted wet cap, with a planar dark veil below the occiput. A narrow central skin window remains.
 const hairA=0x1d2828,hairB=0x283532,hairC=0x40473f,hairD=0x59604d;
 const cap=[[2.414,.072,.077,-.027,-.039],[2.479,.122,.115,-.027,-.025],[2.585,.142,.126,-.026,-.019],[2.674,.140,.129,-.022,-.015],[2.745,.127,.121,-.020,-.016],[2.787,.096,.096,-.018,-.015],[2.814,.042,.054,-.019,-.017]];
 const hairLine=(a)=>2.41+.292*Math.max(0,Math.cos(a))**1.55+.021*Math.sin(a*2.7);
 const capIn=(x,y,z)=>{if(y<2.414||y>2.814)return false;const [w,d,cx,cz]=prof(cap,y),a=Math.atan2((x-cx)/w,(z-cz)/d);return ((x-cx)/w)**2+((z-cz)/d)**2<1&&y>hairLine(a)};
 surface(J,[-.186,2.41,-.165],[.142,2.815,.121],.018,capIn,(x,y,z,n)=>col(cmix(hairA,hairC,.3+.15*Math.sin(x*52+z*48+y*17)),.975+.05*n));
 // Broad swept crown sections; width is tapered continuously. Sculpt these as faceted strands not cylindrical ropes.
 for(const s of [-1,1])for(let i=0;i<4;i++){const t=i/3;
 const p=[[.004-.033*t,2.793-.008*t,.031-.086*t],[X+s*(.036+.017*t),2.786+.009*t,.072-.061*t],[X+s*(.076+.018*t),2.758+.015*t,.092-.075*t],[X+s*(.109+.018*t),2.713+.010*t,.086-.079*t],[X+s*(.118+.009*t),2.638+.017*t,.050-.081*t],[X+s*(.129-.009*t),2.572-.036*t,.031-.068*t],[X+s*(.127+.025*t),2.513-.041*t,.042-.067*t],[X+s*(.140+.023*t),2.501-.056*t,.047-.078*t]];
 const widths=[.034,.041,.045,.043,.039,.034,.021,.008];cord(J,p,widths,[hairB,hairC,hairA,hairB][i],.014);const shine=p.map(([x,y,z])=>[x,y+.009,z+.012]);cord(J,shine,widths.map(w=>Math.max(.006,w*.20)),i===1?hairD:hairC,.011)}
 // One loose interrupted forelock, opposite the braid; it clears both pupils and runs along the cheek.
 cord(J,[[.006,2.794,.035],[.016,2.760,.098],[.042,2.729,.121],[.067,2.697,.127],[.072,2.656,.111],[.078,2.626,.098],[.074,2.573,.098],[.082,2.548,.085]],[.015,.027,.029,.028,.022,.014,.013,.006],hairA,.011);
 for(const s of [-1,1])for(let k=0;k<2;k++)cord(J,[[X+s*(.105+k*.024),2.69,-.056],[X+s*(.137+k*.009),2.59,-.068],[X+s*(.118+k*.029),2.50,-.078],[X+s*(.133+k*.030),2.43,-.088],[X+s*(.15+k*.027),2.407-k*.017,-.09]],[.036,.039,.031,.023,.009],k?hairB:hairA,.015);
 // Gather the temple plait over the outside of the shoulder and route it back, not down into the hand lane.
 // Three articulated lobes share one sweep; dark grooves expose the weave.
 const joints=['hair0','hair1','hair2','hair3'],path=joints.map(j=>pos(j)).concat([[-.161,1.705,-.353]]), radii=[.055,.067,.062,.044,.009];
 for(let k=0;k<4;k++){
   const j=joints[k],a=path[k],b=path[k+1],sw=[hairB,hairA,hairC];
   for(let l=0;l<3;l++){const points=[],ww=[];
    for(let i=0;i<=12;i++){const t=i/12,r=mix(radii[k],radii[k+1],t),ph=(k+t)*Math.PI*1.95+l*2*Math.PI/3,pt=lerp(a,b,t);pt[0]+=(Math.cos(ph)*.57-.16)*r;pt[2]+=Math.sin(ph)*.51*r;points.push(pt);ww.push(.011+r*(.79+.085*Math.sin(ph)));}
    cord(j,points,ww,sw[l],.013);const gloss=points.map(([x,y,z],i)=>[x-.008,y+.008,z+ww[i]*.52]);cord(j,gloss,ww.map(w=>.006+w*.13),[0x515c49,0x414f42,0x5b604a][l],.013)
   }
   if(k===1||k===3){const p=lerp(a,b,k===1?.53:.30),r=k===1?.052:.025;cord(j,[[p[0]-r,p[1]+.018,p[2]+.025],[p[0]-.016,p[1]+.007,p[2]+r],[p[0]+r*.55,p[1]-.014,p[2]+r*.75],[p[0]+r,p[1]-.022,p[2]+.010]],[.014,.014,.011,.010],k===1?0x72805a:0xa19662,.011)}
 }
 // An off-centre reed comb and two very differently sized cattails distinguish her swamp silhouette.
 const reeds=[[[[-.150,2.520,.027],[-.186,2.585,.019],[-.211,2.692,-.009],[-.209,2.760,-.026]],.038],[[[-.160,2.504,.014],[-.204,2.55,-.005],[-.251,2.606,-.023],[-.267,2.647,-.022]],.020]];
 for(const [p,h] of reeds){cord('hair0',p,[.011,.010,.008,.006],0x859060,.011);const q=p.at(-1);blob('hair0',[q[0],q[1]+h*.40,q[2]],[.013,h,.012],0x9b7546,.010);cord('hair0',[[q[0],q[1]+h,q[2]],[q[0]+.003,q[1]+h+.016,q[2]]],.005,0xb8a568,.006)}
 for(let i=0;i<4;i++){const t=i/3;cord('hair0',[[-.161,2.51,.031],[-.201-.009*t,2.566+.044*t,.007],[-.246-.021*t,2.58+.086*t,-.002],[-.269-.025*t,2.56+.112*t,-.01]],[.012,.025,.016,.006],i%2?0x6b7949:0x899258,.012)}
 for(let i=0;i<3;i++)cord('hair0',[[-.121-i*.01,2.569+i*.012,.029],[-.151-i*.011,2.598+i*.016,.045]],[.007,.010],0xba9866,.010);cord('hair0',[[-.146,2.59,.046],[-.164,2.612,.044],[-.178,2.625,.038]],[.016,.016,.008],0x968559,.011);
}
