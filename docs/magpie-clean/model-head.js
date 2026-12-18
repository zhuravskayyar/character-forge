// A corvid profile: swept poll, compact lateral eyes, blade bill and broken white malar stripe.
// All sculpting is joint local. The native blink, head aim and feather secondary motion remain live.
export function polishMagpieHead(rig) {
  const owned = /^(Head|Eye[LR]|Brow[LR]|Crest[0-4]|Cheek[LR][0-2])$/;
  const kept = rig.parts.filter(p => !owned.test(p.j)), out = [];
  const p = (j, label, c, s, col, st=[1,3], em=0) => {
    out.push({ j, n:'M15face_'+j+'_'+label,c,s,col,st,em });
  };
  const top='#24354c', shadow='#0e1b29', mantle='#152638', pearl='#dce6e4', silver='#a5bcbc';
  // Each cross section has a cinched jaw and a swept nape. Continuous lateral planes
  // form the cheek stripe; it is not a white "mask" around two forward-looking eyes.
  const sections=[
    [-.318,.110,.080,.110],[-.256,.167,.164,.215],[-.188,.204,.230,.279],
    [-.117,.236,.275,.315],[-.043,.252,.291,.340],[.030,.270,.303,.357],
    [.104,.286,.282,.346],[.176,.287,.247,.305],[.245,.260,.202,.254],
    [.309,.194,.151,.185],[.360,.100,.103,.105]
  ];
  const cols=9;
  for (let r=0;r<sections.length;r++) {
    const [y,rx,front,back]=sections[r], dx=rx*2/cols;
    const h=(r===0?.062:y-sections[r-1][0])+.005;
    for(let i=0;i<cols;i++){
      const n=(i+.5-cols/2)/(cols/2), ax=Math.abs(n), x=n*rx;
      const f=front*(1-.39*ax**1.72), b=-back*(1-.42*ax**1.68);
      const mid=-.035;
      const backCol=r<3?shadow:r>7?top:mantle;
      const pearlZone=(r===2 && ax>.43)||(r===3&&ax>.42)||(r===4&&ax>.64)||(r===1&&ax>.64);
      const frontCol=pearlZone?(r<3?silver:pearl):r>7?'#28364a':r>5?'#192a3b':'#101e2b';
      p('Head','poll'+r+'x'+i,[x,y,(b+mid)/2],[dx+.001,h,mid-b+.002],backCol);
      p('Head','face'+r+'x'+i,[x,y,(f+mid)/2],[dx+.001,h,f-mid+.002],frontCol);
    }
  }
  for(const [k,side] of [['L',-1],['R',1]]){
    const j='Eye'+k, brow='Brow'+k; 
    // The brow and upper lid overhang the eye. One side squints while the opposite
    // brow rises, and both pupils look slightly off the beak axis. Keep the two
    // sockets physically asymmetrical so the expression still works without color.
    const facet=(name,x,y,z,w,h,d,c)=>p(j,name,[side*x,y,z],[w,h,d],c);
    const skeptical=k==='R', rise=skeptical?-.011:.009;
    facet('temple',.006,-.005,-.075,.184,.117,.141,'#152638');
    facet('orbit',.008,-.013,-.024,.150,.072,.054,'#101b25');
    const lip=skeptical
      ?[[-.064,-.021,-.007],[-.045,-.032,-.002],[-.025,-.036,.000],[-.005,-.036,.003],[.015,-.034,.009],[.034,-.029,.014],[.054,-.021,.014],[.072,-.013,.003]]
      :[[-.064,-.019,-.002],[-.045,-.030,.006],[-.025,-.033,.019],[-.005,-.033,.029],[.015,-.031,.033],[.034,-.028,.034],[.054,-.021,.026],[.072,-.012,.011]];
    const glance = skeptical?.015:.002;
    for(let i=0;i<lip.length;i++){
      const [x,y0,y1]=lip[i], edge=Math.abs(x-.008), z=.020-.110*edge;
      facet('aperture'+i,x,(y0+y1)/2,z,.0202,y1-y0,.022,(i<1||i>6)?'#5e5143':'#806342');
      // Thin bronze iris is itself clipped by the sculpted upper lid.
      if(Math.abs(x-glance)<.044){
        const lo=Math.max(y0+.003,-.039),hi=Math.min(y1-.001,.029);
        facet('iris'+i,x,(lo+hi)/2,z+.010,.0202,hi-lo,.010,i>2?'#bca26b':'#9a784f');
        if(Math.abs(x-glance)<.016)facet('pupil'+i,x,(lo+hi)/2,z+.019,.016,hi-lo,.010,'#131b22');
      }
      facet('upper'+i,x,y1+.013,z+.006,.021,.027,.039,i>3?'#293b49':'#21313e');
      if(i>2)facet('lower'+i,x,y0-.003,z-.006,.0205,.013,.028,'#273b48');
    }
    facet('glance',glance-.005,skeptical?-.012:.006,.046,.012,.011,.008,'#fff0c3');
    // Fixed lower orbital feathers give the animated blink somewhere to close.
    // The amber sits anterior to them when open and tucks fully behind at close.
    for(let i=0;i<5;i++){
      const x=.148+i*.030;
      p('Head','blink-seat'+k+i,[side*x,.030+i*.001,.251-i*.003],[.034,.083-i*.005,.105],i>2?'#203140':'#172735');
    }
    // Build a staggered brow ridge, instead of an angry mirrored V above the beak.
    for(let i=0;i<6;i++){
      const x=-.079+i*.030, y=-.067+rise+(skeptical?.010*Math.sin(i*.45):.018*Math.sin(i*.55))-.009*Math.max(0,i-3);
      p(brow,'plume'+i,[side*x,y,-.079-i*.003],[.034,.044-i*.003,.086-i*.005],i>2?'#344554':'#273848');
    }
    // A small crease trails from the raised cheek into the base of the bill.
    // It hints at a smirk while retaining a closed, wholly avian mandible.
    for(let i=0;i<4;i++){
      const x=.093+i*.028,y=(skeptical?-.077:-.086)+i*(skeptical?.008:.004),z=.263-i*.006;
      p('Head','gape'+k+i,[side*x,y,z],[.033,.017-i*.0015,.060-i*.005],'#101a23');
    }
    // White elongated streak feathers wrapping into an inky temple, no single cheek block.
    for(const [i,[x,y,z,w,h,d,c]] of [
      [.248,-.103,.120,.060,.094,.152,'#c7d7d4'],[.257,-.075,.060,.054,.072,.149,pearl],
      [.268,-.046,-.016,.046,.054,.143,'#c2d3d1'],[.272,-.017,-.097,.035,.038,.109,'#9bafb1'],
      [.244,.094,-.090,.078,.050,.181,'#1d3344']
    ].entries()) p('Head','t'+k+i,[side*x,y,z],[w,h,d],c);
    // Compact folded auricular feathers following the original secondary joints.
    for(let i=0;i<3;i++){
      let f='Cheek'+k+i, len=.155+.045*i, w=.105-.009*i;
      p(f,'root',[-side*.027,-len*.24,.022],[w,len*.48,.069],mantle);
      p(f,'blade',[-side*.028,-len*.58,.017],[w*.73,len*.27,.062],i===0?'#344951':'#192e41');
      p(f,'point',[-side*.026,-len*.80,.013],[w*.45,len*.22,.050],i===1?'#253f51':shadow);
    }
  }
  // Bill has a graphite culmen and a thinner separate mandible. Taper progressively
  // rather than capping the face with a single cube. Last tip is only 3cm wide.
  const bill=[
    [.207,.099,.160,.099,.046], [.293,.094,.162,.092,.032],
    [.369,.078,.139,.081,.017], [.438,.070,.116,.068,.001],
    [.500,.063,.092,.056,-.014],[.555,.056,.073,.046,-.026],
    [.602,.047,.049,.035,-.037],[.636,.037,.026,.023,-.046]
  ];
  for (let i=0;i<bill.length;i++) {
    const [z,d,w,h,y]=bill[i],upper=i<3?'#3c4d5a':i<6?'#374553':'#263440';
    p('Head','culmen'+i,[0,y,z],[w*1.35,h,d+.013],upper);
    p('Head','ridge'+i,[0,y+h*.42,z-.003],[w*.58,h*.22,d+.009],i<4?'#52616a':'#43515b');
    if(i<7) {
      p('Head','gape'+i,[0,y-h*.45,z],[w*1.30,h*.23,d+.008],'#101823');
      p('Head','mandible'+i,[0,y-h*.72,z-.005],[w*1.18,h*.37,d+.007],'#28343f');
    }
  }
  for(const [k,s] of [['L',-1],['R',1]]) p('Head','nares'+k,[s*.077,.054,.327],[.020,.017,.041],'#101b25');
  // Low swept crown. Adjacent barbs overlap at their roots and taper individually.
  for(let i=0;i<5;i++){
    const j='Crest'+i, len=.144+.018*(2-Math.abs(2-i)), w=.075+.008*(2-Math.abs(2-i));
    p(j,'cap',[0,-len*.20,0],[w,len*.45,.062],mantle);
    p(j,'vane',[0,-len*.54,0],[w*.85,len*.35,.053],i%2?top:'#294052');
    p(j,'spear',[0,-len*.83,0],[w*.50,len*.24,.035],shadow);
  }
  rig.parts.splice(0,rig.parts.length,...kept,...out);
  return rig;
}
