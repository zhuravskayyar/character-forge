// Accessory pass only. The native solver keeps the original staff box objects as
// conservative collision proxies. Replace their render records at the SAME
// indices, with the same names, ranks and socket; never mutate those proxies.
const dressed = new WeakSet();
export function polishMagpieRegalia(rig) {
  if(dressed.has(rig))return rig;
  const pp=rig.parts, originals=pp.slice(),groups=new Map();
  for(let i=0;i<originals.length;i++){const p=originals[i]; (groups.get(p.j)??(groups.set(p.j,[]),groups.get(p.j))).push([p,i]);}
  const ink='#2b2132',cloth='#483048',shadowCloth='#593954',hem='#987397',embroidery='#c39dc5',flax='#dbbe86',red='#a85f6b',oxide='#836249',bronze='#ad8657',silver='#b8adb5',white='#eadccd',wood='#775446',dark='#4c3b39',light='#9c7360',amethyst='#ae79c3',glint='#ead1ef',deep='#764a88';
  let count=0;
  const add=(j,c,s,col,st=[1,3],em=0)=>pp.push({n:'soroka-regalia-'+(count++),j,c,s,col,st,em});
  const get=(j,n)=>groups.get(j)[n];
  function form(j,n,c,s,col,em=0){
    const [old,i]=get(j,n);pp[i]={...old,c,s,col,em};return old;
  }
  // Ritual profile inspired by the standard Dazzle staff shown on Valve's
  // hero page: wrapped handle, ceremonial ring-work and a feather pommel.
  // Soroka's own design is a split, bird-tail crown with two bone sockets.
  const shaft='#342432',shaftDark='#231928',shaftWear='#5f414e',wrap='#533541',
        ringShadow='#674352',ringBronze='#966449',ringGold='#d8a775',
        boneShadow='#a68b84',bone='#edd8c8',boneBright='#fde6dd';
  // Never move the original staff centre, crystal pivot or IK proxies.
  form('Staff',0,[0,-.065,0],[.069,1.71,.070],shaft);
  form('Staff',1,[.013,-.065,.033],[.022,1.63,.016],shaftWear);
  const Y=[-.920,-.806,-.639,-.464,-.280,-.095,.098,.293,.471,.604,.712,.790];
  const X=[-.009,-.010,-.003,.009,.012,.008,-.004,-.013,-.008,.005,.014],Z=[-.007,-.009,-.005,.004,.008,.003,-.006,-.007,.003,.008,.009];
  for(let k=0;k<X.length;k++){
    const a=Y[k],b=Y[k+1],h=b-a,y=(a+b)/2,x=X[k],z=Z[k];
    add('Staff',[x,y,z],[.079+.004*Math.sin(k),h,.083],[shaftDark,shaft,wrap,shaft][k%4]);
    add('Staff',[x-.030,y,z+.035],[.015,h,.015],k%3===0?shaftWear:wrap);
  }
  // Tight smoked leather over a single core; alternating lip catches the light.
  for(let k=0;k<8;k++){
    const y=-.270+k*.059;
    add('Staff',[k%2?.003:-.002,y,0],[.096,.037,.095],k%3===0?'#674656':wrap);
    add('Staff',[0,y-.017,.022],[.093,.011,.055],shaftDark);
  }
  for(const [i,y] of [-.85,-.35,.20,.72].entries()){
    const n=i+2;
    form('Staff',n,[0,y,0],i===0?[.087,.072,.089]:[.090,.046,.092],ringShadow);
    add('Staff',[0,y-.028,.005],[.096,.013,.095],ringBronze);
    add('Staff',[0,y+.024,.005],[.095,.015,.096],ringGold);
  }
  // Bone feather/drop at the heel, attached by a thin bronze binding. Its
  // lowest point does not extend past the old shaft.
  for(const [i,[x,y,z,w,h,d]] of [[.028,-.779,.003,.043,.039,.037],[.060,-.804,.013,.066,.044,.043],
    [.088,-.839,.025,.077,.046,.049],[.116,-.874,.030,.064,.043,.042],[.132,-.899,.015,.037,.034,.032]].entries()){
    add('Staff',[-x,y,z],[w,h,d],i===0?ringBronze:i===3?boneShadow:bone);
    if(i>0&&i<4)add('Staff',[-x-.003,y,z+d*.47],[w*.32,h*.82,.011],boneBright);
  }
  for(const [j,side] of [['ForkL',-1],['ForkR',1]]){
    form(j,0,[0,.132,0],[.063,.31,.078],ringShadow);
    add(j,[side*.013,.173,.033],[.055,.258,.025],ringBronze);
    add(j,[side*.011,.268,.044],[.033,.048,.027],ringGold);
  }
  // Planar pixel-carved rims: open centres stay readable even in the preview
  // rasterizer. Off-axis depth and narrow front-facing lips make them feel cast
  // instead of like single-colour graphics. The central rim is an octagonal
  // leaf; asymmetric suspended ovals are the old priest-staff motif.
  const carve=(cx,cy,cz,rx,ry,rim,d,style,st=[1,3],skew=0,grid=.022)=>{
    const nx=Math.ceil(rx/grid),ny=Math.ceil(ry/grid);
    for(let j=-ny;j<=ny;j++){
      const v=j*grid/ry;
      let first=null,last=null,col0=null;
      function flush(){
        if(first===null)return;
        const x=(first+last)*.5*grid+v*skew;
        add('Staff',[cx+x,cy+j*grid,cz],[grid*(last-first+1)+.0009,grid+.0009,d],col0,st);
        first=null;
      }
      for(let i=-nx;i<=nx;i++){
        const u=i*grid/rx,rad=style==='metal'?Math.max(Math.abs(u),Math.abs(v),.732*(Math.abs(u)+Math.abs(v))):Math.hypot(u,v);
        if(rad>1.015||rad<1-rim){flush();continue;}
        const col=style==='metal'?(v>.23||u>.70?ringBronze:ringShadow)
                :v>.38||u<-.47?boneBright:v<-.46?boneShadow:bone;
        if(first!==null&&col!==col0)flush();
        if(first===null){first=i;col0=col;}
        last=i;
      }
      flush();
    }
  };
  carve(0,1.117,0,.202,.226,.30,.087,'metal');
  carve(0,1.119,.047,.193,.215,.23,.021,'metal',[1,3],0,.018);
  // Double-nocked head: the violet stone is recessed in a jewel setting, not a
  // floating cube. Two rungs join the setting to the outside ring.
  add('Staff',[0,1.162,0],[.351,.048,.047],ringShadow);
  add('Staff',[0,1.149,.021],[.231,.028,.034],ringBronze);
  add('Staff',[0,1.175,0],[.152,.179,.088],ringShadow);
  add('Staff',[0,1.172,.035],[.166,.149,.055],ringBronze);
  add('Staff',[0,1.167,-.037],[.143,.136,.035],ringBronze);
  add('Staff',[0,1.346,0],[.096,.068,.071],ringBronze);
  add('Staff',[0,1.391,.005],[.070,.037,.056],ringGold);
  add('Staff',[0,1.423,.014],[.032,.039,.045],boneShadow,[2,3]);
  add('Staff',[0,1.446,.018],[.020,.030,.033],bone,[3,3]);
  for(const [i,side] of [-1,1].entries()){
    // Offset rings with proper rivets. Asymmetry echoes the spread ends of a
    // magpie's fork and makes the silhouette richer without a solid headplate.
    const x=side*.209,y=1.198-i*.065,z=.012-i*.024;
    add('Staff',[x-side*.027,y+.075,z],[.083,.038,.086],ringBronze);
    add('Staff',[x-side*.029,y+.071,z+.043],[.032,.025,.022],ringGold);
    carve(x,y,z,.090,.105,.28,.036,'bone',[1,3],side*.033,.018);
    const j='Crown'+side;
    const [bronzeProxy,ip]=get(j,0),[bud,ib]=get(j,1);
    pp[ip]={...bronzeProxy,j:'Staff',c:[x+side*.013,y+.078,z-.027],s:[.053,.040,.075],col:ringGold,em:0};
    pp[ib]={...bud,j:'Staff',c:[x-side*.013,y+.083,z+.045],s:[.035,.035,.024],col:amethyst,em:.14};
    carve(x+side*.014,y+.025,z-.042,.078,.099,.28,.027,'bone',[2,3],side*.022,.018);
    // Higher rank accents stay attached to the cross-rim, never dangling into
    // the wing. These are shaped rivets, not new moving props.
    add('Staff',[side*.135,1.291,.057],[.035,.026,.021],ringGold,[2,3]);
    add('Staff',[side*.116,1.320,.052],[.023,.022,.021],ringGold,[3,3]);
    add('Staff',[side*.072,1.231,.052],[.027,.023,.024],deep,[3,3]);
  }
  // Crystal local axes have native +45° angle. Keep the centre/anchor at
  // [0,0,0]; dark skirt and pink-lilac crown produce a legible faceted boss.
  const crystalFacets=[
    [[-.008,-.053,.042],[.038,.023,.036],'#6c4077'],
    [[-.002,-.033,.054],[.077,.025,.038],deep],
    [[0,.000,.049],[.102,.058,.058],'#b075c3'],
    [[0,.033,.052],[.081,.031,.048],amethyst],
    [[.001,.059,.046],[.039,.026,.041],'#d2a0df'],
    [[-.015,.014,.078],[.025,.046,.013],glint]
  ];
  for(const [n,[c,s,col]] of crystalFacets.entries())form('Crystal',n,c,s,col,n===4||n===5?.42:0);
  add('Crystal',[.022,-.007,.078],[.026,.041,.013],'#8b4e9e');
  add('Crystal',[0,0,-.061],[.091,.084,.032],amethyst);
  // Redistribute the native cloth into a narrow woven stole rather than a
  // flat purple apron. Only short alternating decorative stitches are bright.
  for(const sign of [-1,1]){
    let j='Mantle'+sign;
    form(j,0,[0,.003,0],[.28,.081,.046],cloth);
    form(j,1,[0,-.043,.010],[.274,.018,.044],hem);
    add(j,[0,.033,.027],[.264,.014,.010],shadowCloth);
    for(let k=-2;k<=2;k++)add(j,[k*.046,.002+((k+2)%2)*.012,.026],[.024,.016,.009],k===0?red:embroidery);
    j='Tabard'+sign;
    form(j,0,[0,-.167,.013],[.190,.335,.066],cloth);
    form(j,1,[0,-.342,.015],[.143,.100,.059],shadowCloth);
    // Outer selvedge tapers; a rose with four stepped petals is large enough
    // to read at board scale instead of a subpixel repeat texture.
    add(j,[sign*.077,-.161,.049],[.013,.301,.009],hem);
    add(j,[-sign*.069,-.161,.049],[.010,.283,.009],shadowCloth);
    add(j,[0,-.277,.050],[.169,.020,.010],embroidery);
    add(j,[0,-.304,.049],[.144,.013,.010],red);
    for(const [x,y,w,h,t] of [[0,-.133,.033,.063,red],[0,-.183,.027,.035,embroidery],[-.029,-.157,.03,.024,embroidery],[.029,-.157,.03,.024,embroidery],[0,-.157,.028,.022,white]])
      add(j,[x,y,.050],[w,h,.010],t);
    for(const f of [-1,0,1]) add(j,[f*.045,-.384-Math.abs(f)*.009,.017],[.031,.057,.032],f===0?embroidery:hem);
    add(j,[-sign*.042,-.067,.049],[.033,.019,.010],bronze,[2,3]);
    add(j,[sign*.038,-.092,.049],[.034,.018,.010],embroidery,[3,3]);
  }
  // The healer's sewn amulet is a notched, patinated metal mount with a
  // restrained warm cabochon and a softly luminous milk-glass seed.
  for(const [p,idx] of groups.get('Body'))if(p.col==='#326f72'&&p.c[2]<-.20){
    pp[idx]={...p,col:shadowCloth}; // the native fold behind the wings
  }else if((p.col==='#acb7bd'||p.col==='#42e3a8')&&p.c[2]>.30){
    const middle=Math.abs(p.c[0])<.001;
    pp[idx]={...p,col:p.col==='#acb7bd'?(middle?bronze:oxide):(middle?'#ab79ac':silver),s:p.s.map((s,k)=>s*(k===0?.81:.91)),em:0};
  }
  add('Body',[0,.019,.402],[.028,.050,.014],glint,[1,3],.23);
  add('Body',[0,-.070,.363],[.037,.065,.028],bronze);
  add('Body',[0,-.111,.361],[.026,.028,.026],red);
  // Pear-shaped stoppered cruse for the healer; the body remains semi-matte.
  form('Vial',0,[0,-.123,0],[.096,.125,.095],'#795571');
  form('Vial',1,[0,-.016,0],[.056,.042,.059],wood);
  form('Vial',2,[0,-.215,0],[.068,.036,.068],oxide);
  add('Vial',[0,-.052,0],[.074,.039,.080],silver);
  add('Vial',[0,-.177,0],[.086,.049,.090],deep);
  add('Vial',[-.030,-.108,.049],[.018,.060,.014],'#d0b1c9');
  add('Vial',[0,-.031,0],[.073,.016,.067],bronze);
  // Circlet rather than a floating rectangular gem.
  form('Diadem',0,[0,0,0],[.245,.034,.050],bronze);
  form('Diadem',1,[0,.045,.009],[.053,.066,.044],red);
  form('Diadem',2,[0,.108,.011],[.034,.078,.045],flax);
  for(const s of [-1,1]){
    add('Diadem',[s*.143,-.016,-.016],[.053,.031,.045],oxide,[2,3]);
    add('Diadem',[s*.041,.019,.008],[.048,.037,.039],flax,[2,3]);
    add('Diadem',[s*.056,.056,.003],[.024,.039,.030],hem,[3,3]);
  }
  dressed.add(rig);return rig;
}
