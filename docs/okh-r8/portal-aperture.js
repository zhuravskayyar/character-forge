/* A fold in the floor, built from shallow broken facets. No transparent
   planes or shader-only tricks, so the software and WebGL previews agree. */
export function createAperture(T,rank=1){
  const level=rank===3?3:rank===2?2:1,group=new T.Group();
  group.name='Розщеплена брама · '+'★'.repeat(level);
  const clamp=x=>Math.max(0,Math.min(1,x)), e=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.80});
  const light=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.63,emissive:0x245b43,emissiveIntensity:.23});
  const palette=[
    [0x182720,0x263823,0x405441,0x4c6341,0x719563,0xb7d58d,0xcdeaa1,0x748f51,0x4c6b41,0x20332a],
    [0x091b1b,0x14302d,0x255048,0x3c7263,0x58a284,0x8cdfae,0xc1f8cb,0x3f896e,0x205d52,0x10312c],
    [0x051516,0x0b282b,0x224743,0x30675a,0x429883,0x7ae4be,0xbdffdf,0x33988d,0x1f6555,0x0c2d30],
  ][level-1].map(hex=>new T.Color(hex));
  function mesher(material=mat){
    const p=[],v=[];
    function tri(a,b,c,t){
      const cross=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
      if(cross<0&&Math.abs(a[1]-b[1])+Math.abs(b[1]-c[1])<.045)[b,c]=[c,b];
      p.push(...a,...b,...c);const col=palette[t];
      for(let k=0;k<3;k++)v.push(col.r,col.g,col.b);
    }
    function quad(a,b,c,d,ca,cb=ca){tri(a,b,c,ca);tri(a,c,d,cb)}
    function mesh(name){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();geo.computeBoundingSphere();const m=new T.Mesh(geo,material);m.name=name;return m;}
    return{tri,quad,mesh};
  }
  const cornerSigns=[[-1,-1],[-1,1],[1,1],[1,-1]];
  function side(s,k,r,y){
    const [x,z]=cornerSigns[s], [u,v]=cornerSigns[(s+1)%4];return [(x+(u-x)*k)*r,y,(z+(v-z)*k)*r];
  }
  const hollow=new T.Group(), strata=new T.Group(), base=mesher(), gradient=mesher(), cuts=mesher(light);
  hollow.name='Три шари провалу';group.add(hollow);group.add(strata);
  const edges=[0,.142,.318,.517,.703,.884,1];
  // Interior starts at ground level. Three deliberately uneven bevel levels
  // slope back into a black core instead of painting a flat square on top.
  for(let s=0;s<4;s++){
    const p=(j,layer)=>{
      const u=edges[j];
      const q=layer===0?[.586,.095]:layer===1?[.526,.057]:layer===2?[.454,.028]:[.380,.008];
      const radial=(Math.sin(s*3.13+j*3.22+layer*2.7)*.024) * (j===0||j===6?.21:1);
      const h=q[1]+(radial*.27)+(layer===0?.025*Math.sin(u*2.94+s*1.6)**2:0);
      return side(s,u,q[0]+radial,layer===3?.008:h);
    };
    for(let j=0;j<edges.length-1;j++){
      base.quad(p(j,3),p(j+1,3),p(j+1,2),p(j,2),(j+s)%3?9:1,0);
      base.quad(p(j,2),p(j+1,2),p(j+1,1),p(j,1),1,(j+s)%3?2:9);
      base.quad(p(j,1),p(j+1,1),p(j+1,0),p(j,0),2,(j+s)%2?3:2);
      base.tri(p(j,3),p(j+1,3),[.031*Math.sin(s),.006,.021*Math.cos(s)],0);
      if((j+2*s)%4===1){
        const y=.07,u=edges[j]+.010,k=edges[j+1]-.016;
        base.tri(side(s,u,.521,y),side(s,k,.491,y-.012),side(s,k-.018,.544,y+.011),level===3?7:4);
      }
    }
  }
  hollow.add(base.mesh('Шаруваті стінки й темне дно'));
  // Scatter fine discontinuous highlights at different depths inside the well.
  // Counter-travel gives a parallax read from a static camera.
  for(let j=0;j<5;j++){
    const a=1.255*j+.26, r=.14+(j%3)*.07, c=Math.cos(a),s=Math.sin(a);
    const pt=(n,dx,y)=>[r*c+n*s+dx*c,y,r*s-n*c+dx*s];
    gradient.quad(pt(-.11,-.019,.032),pt(-.027,-.058,.031),pt(.087,-.017,.027),pt(.039,.015,.028),level===1?2:8,level===3?7:3);
    gradient.tri(pt(.016,-.016,.031),pt(.087,-.020,.030),pt(.138,.006,.029),level===3?4:3);
    if(j%2===0)cuts.tri(pt(-.07,-.002,.038),pt(.02,-.029,.035),pt(.11,-.006,.034),level===1?4:5);
  }
  const lower=gradient.mesh('Глибокі відблиски'),upper=cuts.mesh('Розсипане світло');strata.add(lower,upper);
  const hinges=[], cheeks=[], joins=[];
  for(let i=0;i<4;i++){
    const [sx,sz]=cornerSigns[i], pivot=new T.Group();group.add(pivot);
    const point=(x,y,z)=>[x*sx,y,z*sz], body=mesher(), accent=mesher(light);
    const length=[.292,.333,.274,.357][i],v=[.012,.025,.039,.006][i],h=.105+(level-1)*.025;
    // Each corner folds separately. The outline is a splintered bent L, not
    // a flat luminous square border; wider ends make it read in profile.
    const a=point(.050,h+.005,.059),b=point(-length,h-.035,.039),c=point(-length-.043,h-.053,-.015);
    const d=point(-length+.015,h-.025,-.054),f=point(-.081,h+.002,-.081),g=point(-.059,h-.002,-length-v);
    const j=point(.002,h-.048,-length-v-.031),k=point(.044,h-.026,-length+.019),ridge=point(-.004,h+.046+v,-.011);
    const shape=[a,b,c,d,f,g,j,k];
    for(let n=0;n<shape.length;n++){
      const u=shape[n],q=shape[(n+1)%shape.length],col=(n%3===0?4:n%3===1?3:2);
      body.tri(u,q,ridge,col);
      body.quad(u,[u[0],.025,u[2]], [q[0],.022,q[2]],q,1,n%2===0?3:2);
    }
    const w=level===1?.018:level===2?.014:.025;
    accent.tri(point(.044,h+.013,.039),point(-length*.81,h-.015,.031),point(-.031,h+.058,.035-w),level===1?4:5);
    accent.tri(point(.037,h+.012,.045),point(.025,h-.007,-length*.80),point(.041-w,h+.055,-.023),i%2===0?5:6);
    if(level===3)accent.tri(point(-.031,h+.025,-.075),point(-.063,h+.026,-.058),point(-.119,h+.012,-.091),6);
    if(level===1){
      for(let m=0;m<3;m++){
        const d=.023+(m%2)*.034,z=-.045-m*.05;
        accent.tri(point(d,h+.029,z),point(d-.018,h+.036,z-.020),point(d+.012,h+.029,z-.033),m%2===1?5:7);
      }
    }
    pivot.add(body.mesh('Рухома розколота чверть'),accent.mesh('Ковзний відблиск краю'));hinges.push(pivot);
    // A recessed jaw under the visible edge ties adjacent floating corners
    // together visually without making another outline.
    const jaw=mesher(), q=(k,r,y)=>side(i,k,r,y);
    jaw.quad(q(.226,.635,.066),q(.75,.630,.070),q(.722,.556,.091),q(.267,.551,.096),3,2);
    jaw.quad(q(.226,.635,.066),q(.226,.645,.019),q(.75,.643,.022),q(.75,.630,.070),1,2);
    jaw.tri(q(.249,.634,.070),q(.714,.628,.073),q(.49,.589,.093),i%2?7:4);
    const join=jaw.mesh('Низька рухома грань');group.add(join);joins.push(join);
    // At active portals a broken silver-green lamina unfolds above each
    // mouth edge. The silhouettes remain short and thin enough to see the
    // shoulder / staff / feet. Nothing stands over a decoy.
    const flare=mesher(light);
    const span=level===1?.172:level===2?.193:.215;
    const cheek=(u,r,y)=>side(i,.5+u,.576+r,y);
    const lh=level===1?.17:level===2?.235:.295;
    const plate=[cheek(-span,.016,0),cheek(-span*.74,.043,lh*.53),cheek(-span*.21,.074,lh*.86),cheek(span*.014,.041,lh*.71),
      cheek(span*.42,.068,lh),cheek(span*.55,.009,lh*.42),cheek(span,.005,0),cheek(.028,-.050,.019)];
    const peak=cheek(-.009,.002,lh*.46);
    for(let n=0;n<plate.length;n++)flare.tri(plate[n],plate[(n+1)%plate.length],peak,[4,5,6,5,6,4,7,3][n]);
    if(level>1)flare.tri(cheek(-.118,.014,.025),cheek(-.055,.043,lh*.59),cheek(.097,.066,lh*.97),6);
    if(level===3)flare.tri(cheek(.006,.011,lh*.35),cheek(.051,.031,lh*.86),cheek(.091,.035,lh*.75),0);
    const fold=flare.mesh('Гранована листкова складка');group.add(fold);cheeks.push(fold);
  }
  function update({phase=0,open=0,strength=0,kind='decoy',cycle=0}={}){
    const u=clamp(+open||0),active=kind==='entry'||kind==='exit',thrust=active?clamp(+strength||0):0;
    group.visible=u>.001;if(!group.visible){for(const c of cheeks)c.visible=false;return;}
    const expand=e(0,.82,u),mask=Math.max(.027,expand),pr=(+phase||0),turn=(+cycle||0)*.59;
    hollow.scale.set(mask,.38+.62*expand,mask);strata.scale.set(mask,.56+.44*expand,mask);
    upper.rotation.y=-pr*2.8+turn*.15;lower.rotation.y=pr*1.85+turn*.10;
    lower.position.x=.027*Math.sin(pr*15+turn)*expand;upper.position.z=.023*Math.cos(pr*12+turn)*expand;
    lower.position.y=.006*thrust;upper.position.y=.005*expand+.012*thrust;
    for(let i=0;i<4;i++){
      const [x,z]=cornerSigns[i];
      const fracture=e(i*.071,.73+i*.083,u),wake=Math.sin(pr*(11+i*2)+1.4*i+turn)*thrust;
      const r=.161+.439*fracture+.019*wake;
      const h=hinges[i];h.position.set(x*r,-.014*(1-fracture)+.019*thrust*Math.cos(pr*18+i),z*r);
      h.scale.set(.32+.68*fracture,.38+.62*fracture,.32+.68*fracture);
      h.rotation.set(z*(.20*(1-fracture)+.048*wake),x*z*(.37*(1-fracture)+.042*wake),-x*(.19*(1-fracture)+.046*wake));
      const j=joins[i];j.scale.set(mask,.40+.60*expand,mask);j.position.y=.011*wake;
      const c=cheeks[i],uplift=e(.05+i*.021,.81,thrust);
      c.visible=uplift>.021;c.scale.set(mask,.17+.98*uplift,mask);
      c.position.y=.071+.008*wake;c.rotation.x=x*.036*wake;c.rotation.z=-z*.036*wake;
    }
  }
  return {group,update};
}
