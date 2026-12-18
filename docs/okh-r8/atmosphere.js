// Okh's breath of sap. All thin profiles are authored as two-sided coloured
// facets, including the veins and curling streaks, for Canvas/WebGL parity.
// Seekable: no elapsed-frame integration or particles left over on clip change.
export function createOkhAtmosphere(T, scene) {
  const group = new T.Group(); group.name = 'Okh / living staff and ground contacts';
  scene.add(group);
  const mat = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const tau=Math.PI*2, fract=x=>x-Math.floor(x);
  const geometry=(build)=>{
    const pts=[], cols=[];
    function tri(a,b,c,hex) {
      pts.push(...a,...b,...c);
      const ink=new T.Color(hex);
      for(let j=0;j<3;j++) cols.push(ink.r,ink.g,ink.b);
    }
    build(tri);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    geo.computeVertexNormals();geo.computeBoundingSphere();
    return geo;
  };
  // Small folded ash, a pointed willow leaf with a central crease, or a
  // little fork of illuminated sap. Curved lateral silhouettes, not billboards.
  const shapes = [
    null,
    geometry(t=>{
      const a=[-.018,-.073,-.015],b=[-.024,-.002,0],c=[.009,.095,.016],d=[.032,.013,-.012],r=[.004,.012,.021];
      t(a,b,r,0xbf6330);t(b,c,r,0xffdb91);t(c,d,r,0xffac48);t(d,a,r,0xea893b);
    }),
    geometry(t=>{
      const a=[-.021,-.077,0],b=[-.038,-.010,.012],c=[-.030,.033,.016],d=[.027,.085,0],e=[.034,.024,-.004],f=[.025,-.03,-.011],r=[-.006,.015,.029];
      t(a,b,r,0x498351);t(b,c,r,0x72aa60);t(c,d,r,0xc0daa0);t(d,e,r,0xa7c680);t(e,f,r,0x669663);t(f,a,r,0x406d54);
      t([-.019,-.070,.004],[.001,.018,.032],[-.008,.022,.031],0xe8dfac);
    }),
    geometry(t=>{
      function ribbon(path,widths,colors) {
        for(let i=1;i<path.length;i++){
          const [x,y,z]=path[i-1],[X,Y,Z]=path[i],w=widths[i-1],v=widths[i];
          const a=[x-w,y,z],b=[x+w,y,z],c=[X+v,Y,Z],d=[X-v,Y,Z];
          t(a,b,d,colors[i-1]);if(v>0)t(b,c,d,colors[i-1]);
        }
      }
      ribbon([[-.028,-.113,0],[.006,-.025,.012],[.020,.006,.02],[.017,.043,.018],[.042,.125,0]],[.003,.009,.011,.007,0],[0x226554,0x29836a,0x52bb94,0x96dcac]);
      ribbon([[.017,.011,.023],[-.005,.046,.026],[-.014,.078,.024]],[.004,.005,0],[0x70c39a,0xc6ddb1]);
    })
  ];
  function pool(parent,shape,count,name) {
    return Array.from({length:count},(_,i)=>{
      const m=new T.Mesh(shape,mat);m.name=name+' '+i;m.visible=false;parent.add(m);return m;
    });
  }
  const banks=[null];
  for(let rank=1;rank<=3;rank++){
    const layer=new T.Group();layer.name='Atmosphere '+rank;group.add(layer);
    banks.push({layer, crown:pool(layer,shapes[rank],rank===1?2:3,'staff'),
      right:pool(layer,shapes[rank],2,'right heel'),left:pool(layer,shapes[rank],2,'left heel'),
      cane:pool(layer,shapes[rank],rank===1?1:2,'staff ferrule')});
  }
  const amber=new T.Vector3(),heelL=new T.Vector3(),heelR=new T.Vector3(),end=new T.Vector3();
  const anchor=(rig,name,dst)=>{const a=rig.getAnchor(name,dst);if(a!==dst)dst.copy(a);return dst;};
  function atStaff(ms,a,t,rank) {
    for(let i=0;i<ms.length;i++){
      const m=ms[i],u=fract(t/(rank===1?2.35:2.86)+i*.381+.184);
      const g=Math.sin(Math.PI*u),s=g*g;
      m.visible=s>.035;if(!m.visible)continue;
      // A broken asymmetric draft up the outside edge of the carved head.
      const bend=Math.sin(tau*(u*.72+.16*i));
      m.position.set(a.x-.125-.078*u-.045*bend+.052*i,a.y+.018+.47*u,
        a.z+.074+.035*i+.057*Math.sin(tau*(u*.73+i*.29)));
      const twist=tau*(u*.62+.27*i);
      m.rotation.set(.16+.27*Math.sin(twist),twist,.31*bend-.22);
      const k=(rank===3?.92:.78)*(i===0?1:.80);
      m.scale.set(k*s,k*Math.sqrt(s),k*s);
    }
  }
  function contact(ms,phase,a,side,isCane,rank) {
    const span=isCane?.23:.21;
    for(let i=0;i<ms.length;i++){
      const m=ms[i],u=(phase-i*.032-.011)/span;
      m.visible=u>0&&u<1&&Math.abs(a.y)<.045;if(!m.visible)continue;
      const arc=Math.sin(Math.PI*u), size=arc*(.54+.12*i);
      // A planted foot drifts backwards on the preview treadmill. Reconstruct
      // the world-ground contact point so the fragments never skate with it.
      const zPlant=a.z+phase*(isCane?.275/.60:.285/.61);
      m.position.set(a.x+side*((isCane?.035:.118)+(.075+i*.076)*u),
        .019+arc*(isCane?.114:.078)*(1-i*.15),
        zPlant-(isCane?.028:.112)-u*(.065+.06*i));
      m.rotation.set(.72+.42*u,side*(.40+i*.9+u*1.35),side*(.92+u*.88));
      m.scale.set(size*.93,size*(rank===3?.96:.81),size);
    }
  }
  function update(local,ctx={}) {
    const {rig,clip}=ctx,rank=ctx.rank===3?3:ctx.rank===2?2:1;
    group.visible=!!rig&&(clip==='walk'||clip==='idle');
    if(!group.visible)return;
    for(let j=1;j<=3;j++)banks[j].layer.visible=j===rank;
    const bank=banks[rank],t=Number.isFinite(ctx.elapsed)?ctx.elapsed:local||0;
    anchor(rig,'staffAmber',amber);atStaff(bank.crown,amber,t,rank);
    if(clip==='walk'){
      const u=fract(Number.isFinite(ctx.phase)?ctx.phase:local/(ctx.duration||1.52)),off=fract(u+.5);
      anchor(rig,'soleR',heelR);anchor(rig,'soleL',heelL);anchor(rig,'staffBottom',end);
      contact(bank.right,u,heelR,-1,false,rank);
      contact(bank.left,off,heelL,1,false,rank);
      contact(bank.cane,off,end,-1,true,rank);
    }else{
      for(const pool of [bank.right,bank.left,bank.cane]) for(const m of pool)m.visible=false;
    }
  }
  update.group=group;group.visible=false;
  update.dispose=()=>{scene.remove(group);for(const shape of shapes)shape?.dispose();mat.dispose();};
  return update;
}
