// The shot splits *around* a reed, not into a crown-shaped floor splash.
// All four hits share the same local +Z convention as the arrow's last tangent.
const sat = x => Math.max(0, Math.min(1, x));
const smooth = x => (x=sat(x), x*x*(3-2*x));
const LIFE=.43, ROW=11, COL=4, pi=Math.PI;
export function createImpactVfx(T,root) {
  const group=new T.Group(); group.name='Rusalka • piercing water';group.visible=false;root.add(group);
  const geos=[],mats=[],pools=[],color=new T.Color(),direction=new T.Vector3();
  function batch(parent,name,count,ind,colors,order) {
    const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(count*3),3);p.setUsage(T.DynamicDrawUsage);
    const ca=new Float32Array(count*3);for(let i=0;i<count;i++){color.setHex(colors[i]);color.toArray(ca,3*i);}
    g.setAttribute('position',p);g.setAttribute('color',new T.BufferAttribute(ca,3));g.setIndex(ind);
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:1,depthWrite:false,toneMapped:false});
    const mesh=new T.Mesh(g,m);mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;parent.add(mesh);
    geos.push(g);mats.push(m);return {p,mesh,m};
  }
  function put(a,i,x,y,z){i*=3;a[i]=x;a[i+1]=y;a[i+2]=z}
  function make(slot) {
    const holder=new T.Group();holder.name='Arrow contact '+(1+slot);group.add(holder);holder.visible=false;
    // A solid axial sliver and two unequal transverse diamond caustics.
    const sparkId=[],sparkCo=[],sparkDefs=[[0,0,1,.16,.020],[-.50,.84,.16,.098,.014],[.81,.43,-.14,.061,.010]];
    for(let i=0;i<3;i++){let b=i*6;for(let j=0;j<4;j++){let p=b+1+j,q=b+1+(j+1)%4;sparkId.push(b,p,q,b+5,q,p);}
      sparkCo.push(0xedffed,0x97e2e0,0xefffed,0x94d8cf,0x64b7b7,0x348b98);}
    const spark=batch(holder,'Water contact · crossing glints',18,sparkId,sparkCo,45);
    const ri=[],rc=[], count=slot===0?3:2;
    for(let j=0;j<count;j++)for(let v=0;v<ROW;v++)for(let u=0;u<COL;u++){
      let i=(j*ROW+v)*COL+u;
      if(u<COL-1&&v<ROW-1)ri.push(i,i+COL,i+1,i+1,i+COL,i+COL+1);
      const palette=j===1?[0x428f99,0x66b8be,0xb1f4e3,0xeaffeb]:[0x207783,0x51acac,0x9fe5da,0xe2fff0];rc.push(palette[u]);
    }
    const peel=batch(holder,'Water contact · swept skins',count*ROW*COL,ri,rc,43);
    const ds=[],di=[],dc=[], n=slot===0?8:4;
    for(let j=0;j<n;j++){
      const a=pi*(j*.7639+slot*.076),r=.085+.10*(.5+.5*Math.sin(1.7+j*3.1)),vel=1.05+.68*(.5+.5*Math.cos(j*2.7+.3));
      ds.push({x:Math.cos(a)*r,y:Math.sin(a)*r,z:vel,d:j%3*.009,rad:.008+.007*(.5+.5*Math.cos(j*3.24)),turn:a});
      let b=j*6;for(let k=0;k<4;k++){const p=b+1+k,q=b+1+(k+1)%4;di.push(b,p,q,b+5,q,p);}
      dc.push(0xd1ffec,0x58aaa9,0x8dd9ce,0xc0eed9,0x498e98,0x337984);
    }
    const drops=batch(holder,'Water contact · downrange beads',n*6,di,dc,44);
    pools.push({holder,count,spark,sparkDefs,peel,drops,ds});
  }
  for(let i=0;i<4;i++)make(i);
  function pose(b,age,incline,markHeight,slotScale){
    // For the first few frames the caustic belongs to the recoiling mask,
    // not to its old position in empty air. Expelled water keeps advancing.
    const recoil=(1-Math.exp(-75*age))*Math.exp(-8.2*age)*Math.cos(17.6*age)*(.60*(slotScale===1?1:.71)),
      shellShift=markHeight*Math.sin(recoil)/slotScale,drop=markHeight*(Math.cos(recoil)-1)/slotScale;
    b.spark.mesh.position.set(0,drop,shellShift);
    const entrained=markHeight*.29*(1-Math.exp(-49*age));
    b.peel.mesh.position.set(0,-.013*(1-Math.exp(-49*age)),entrained);
    const spark=b.spark,flash=1-smooth((age-.012)/.090);
    spark.mesh.visible=flash>.001;spark.m.opacity=.97*flash;
    if(spark.mesh.visible){
      let a=spark.p.array,drift=.024+age*.40;
      for(let j=0;j<3;j++){
        const [dx,dy,dz,len,rad]=b.sparkDefs[j],op=j===0?1-smooth((age-.026)/.079):flash;
        // Need only two perpendicular normals. The crystal's central collar
        // is on the surface; the point tunnels a visibly short distance ahead.
        const L=len*(j===0?.85+1.6*age:.42+.58*op),w=rad*(.51+.49*op);
        const n=Math.hypot(dx,dz),nx=dz/n,nz=-dx/n,upX=-dy*dx/n,upY=n,upZ=-dy*dz/n,k=j*6;
        const cz= j===0?drift-.040:-.018+age*.13,cy=cz*incline;
        put(a,k,dx*L,cy+dy*L+incline*L*dz,cz+dz*L);
        put(a,k+5,-dx*L*.65,cy-dy*L*.65-incline*L*dz*.65,cz-dz*L*.65);
        for(let q=0;q<4;q++){const sx=q===0?w:q===2?-w:0,sy=q===1?w:q===3?-w:0;put(a,k+1+q,nx*sx+upX*sy,cy+upY*sy,nz*sx+upZ*sy+cz);}
      }
      spark.p.needsUpdate=true;
    }
    // A traveling packet. Its head passes the target first; the trailing
    // sheet stays briefly pinned at the entry before peeling off the far side.
    const peel=b.peel,alpha=smooth(age/.019)*(1-smooth((age-.155)/.16));
    peel.mesh.visible=alpha>.001;peel.m.opacity=alpha*.94;
    if(peel.mesh.visible) {
      const arr=peel.p.array,lead=1-Math.exp(-13*age),tail=smooth((age-.038)/.276);
      for(let j=0;j<b.count;j++){
        let side=j===1?-1:1,tailJ=j===2?Math.min(.995,tail+.16):tail,reach=j===0?.52:j===1?.40:.33;
        for(let v=0;v<ROW;v++){
          const r=v/(ROW-1),s=tailJ+(Math.max(tailJ,lead)-tailJ)*r,
            // Single crooked crescent at the front; flow then exits in +Z.
            bend=Math.sin(pi*Math.min(1,s*1.14)),x=side*((j===2?.039:.100)*bend + .036*s),
            z=-.043+reach*s+.024*s*s,y=(j===1?-.10:j===2?.107:.068)*bend+(.037+j*.011)*Math.sin(1.17*pi*s)+z*incline;
          const width=(j===2?.012:j===1?.020:.029)*Math.pow(Math.sin(pi*r),.65)*(.34+.66*lead),
            roll=side*(.35+1.7*s)+(j===2?.9:0),uy=Math.cos(roll),ux=Math.sin(roll);
          for(let u=0;u<COL;u++){const w=2*u/(COL-1)-1,ridge=(1-w*w)*width*.36;
            put(arr,(j*ROW+v)*COL+u,x+width*w*ux+ridge*uy,y+width*w*uy-ridge*ux,z+(width*w)*.26);}
        }
      }
      peel.p.needsUpdate=true;
    }
    const drops=b.drops,da=smooth((age-.016)/.036)*(1-smooth((age-.245)/.18));
    drops.mesh.visible=da>.001;drops.m.opacity=da*.92;
    if(drops.mesh.visible){
      const arr=drops.p.array;
      for(let j=0;j<b.ds.length;j++){
        const d=b.ds[j],t=Math.max(0,age-.02-d.d),spread=1-Math.exp(-t*10),lz=.015+d.z*t*(1-.45*t),x=d.x*spread,y=d.y*spread+lz*incline+.31*t-1.42*t*t,
          vy=d.y*10*(1-spread)+d.z*incline+.31-2.84*t,vx=d.x*10*(1-spread),vz=d.z*(1-.9*t),inv=1/Math.hypot(vx,vy,vz),tx=vx*inv,ty=vy*inv,tz=vz*inv,
          n=Math.hypot(tx,tz),nx=tz/n,nz=-tx/n,ux=-ty*tx/n,uy=n,uz=-ty*tz/n,rad=d.rad*smooth(t/.03)*(1-.66*smooth((t-.155)/.24)),len=rad*(2.45+.65*(1-spread)),k=j*6;
        put(arr,k,x+tx*len,y+ty*len,lz+tz*len);
        put(arr,k+5,x-1.53*tx*len,y-1.53*ty*len,lz-1.53*tz*len);
        for(let q=0;q<4;q++){const radAng=q*pi*.5+d.turn,cs=rad*Math.cos(radAng),sn=rad*Math.sin(radAng);put(arr,k+1+q,x+nx*cs+ux*sn,y+uy*sn,lz+nz*cs+uz*sn);}
      }
      drops.p.needsUpdate=true;
    }
  }
  function update(s) {
    let any=false;for(const b of pools)b.holder.visible=false;
    if(s?.mode==='attack') for(const h of s.impacts||[]){
      const b=pools[h.index];if(!b||!h.position||!Number.isFinite(h.age)||h.age<0||h.age>=LIFE)continue;
      if(s.origin)direction.copy(h.position).sub(s.origin);else direction.copy(h.position);const len=Math.hypot(direction.x,direction.z);
      b.holder.position.copy(h.position);b.holder.rotation.y=Math.atan2(direction.x,direction.z);
      b.holder.scale.setScalar(h.index===0?1:.64);b.holder.visible=true;any=true;
      pose(b,h.age,Math.max(-.55,Math.min(.43,len>1e-5?direction.y/len-.115:0)),h.position.y,h.index===0?1:.64);
    }
    group.visible=any;
  }
  return {group,update,dispose(){group.removeFromParent();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());}};
}
