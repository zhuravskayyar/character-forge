// A brittle cattail impact: a sliver stays embedded in the rocking charm;
// lighter fibres tear off, followed by two drops. Everything is target-local.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const LIFE=.43;
export function createReedImpact(T,root){
  const group=new T.Group(),pools=[],resources=[],c=new T.Color();
  group.name='Reed fracture · strike and split fibres';group.visible=false;root.add(group);
  function tip(parent,name,count,palette,order){
    const pos=new T.BufferAttribute(new Float32Array(count*6*3),3), col=new Float32Array(count*6*3),idx=[];
    if(pos.setUsage&&T.DynamicDrawUsage)pos.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<count;i++){
      const p=6*i,pal=Array.isArray(palette[0])?palette[i%palette.length]:palette;
      for(let j=0;j<6;j++)c.setHex(pal[j]).toArray(col,3*(p+j));
      for(let j=0;j<4;j++){const v=p+1+j,w=p+1+(j+1)%4;idx.push(p,v,w,p+5,w,v);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(idx);
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:1,depthWrite:false,toneMapped:false});
    const o=new T.Mesh(g,m);o.frustumCulled=false;o.name=name;o.renderOrder=order;parent.add(o);resources.push(g,m);return {p:pos,m,o};
  }
  // Double-ended, four-facet tapered sliver with an offset collar at the break.
  function sliver(part,i,x,y,z,dx,dy,dz,reach,back,width,thick,roll){
    const d=Math.hypot(dx,dy,dz)||1;dx/=d;dy/=d;dz/=d;
    const h=Math.hypot(dx,dz)||1,ux=dz/h,uz=-dx/h,vx=-dx*dy/h,vy=h,vz=-dz*dy/h,
      co=Math.cos(roll),si=Math.sin(roll),p=part.p,b=6*i;
    p.setXYZ(b,x+dx*reach,y+dy*reach,z+dz*reach);
    for(let j=0;j<4;j++){const u=(j===0?width:j===2?-width:0),v=(j===1?thick:j===3?-thick:0),a=u*co-v*si,k=u*si+v*co;
      p.setXYZ(b+1+j,x+ux*a+vx*k,y+vy*k,z+uz*a+vz*k);}
    p.setXYZ(b+5,x-dx*back,y-dy*back,z-dz*back);
  }
  const bark=[0xfad68e,0xd1ae66,0x69714d,0xcc9550,0x67452e,0xa27b48],pith=[0xffe6a8,0xecc388,0xa88d59,0xc0ad74,0x8e6d44,0xd2ab67],
    husk=[0xd9bf82,0x9ba06d,0x626c4d,0xba975b,0x756441,0x8f7750],
    dew=[0xf4fff1,0x9dd8c8,0xe7fff1,0x86b9ae,0x589081,0x73a69d],glint=[0xf6ffec,0xf1ffee,0xc0cbb0,0xffefc6,0xe1e4c2,0xecfff1];
  // Lateral and vertical momentum deliberately asymmetric, not radial sparks.
  const flecks=[[-.80,.90,.48,.106,.017,5.1,.4],[.59,.70,.70,.094,.016,-5.7,1.3],[-.29,.50,1.05,.082,.014,7.3,1.8],[.66,.08,.54,.078,.013,-7.0,.8],[-.58,.33,-.20,.068,.011,4.2,2.1],[-.14,1.16,.33,.109,.016,-4.9,1.1],[.89,.38,.42,.074,.012,6.6,2.6]];
  for(let i=0;i<4;i++){const h=new T.Group();group.add(h);h.visible=false;h.name='Reed hit '+(i+1);pools.push({h,n:i===0?7:4,nd:i===0?3:2,
    shaft:tip(h,'Embedded splinter · forked at the break',3,[bark,pith,husk],41),
    splinters:tip(h,'Dry pith · torn husk and fibres',i===0?7:4,[pith,husk,bark],43),
    drops:tip(h,'Dew · beads stripped from stem',i===0?3:2,dew,44),
    glint:tip(h,'Cut face · wet edge light',2,glint,45)});}
  function show(part,alpha){part.m.opacity=alpha;part.o.visible=alpha>.002;return part.o.visible;}
  function update(s){
    group.visible=false;for(const b of pools)b.h.visible=false;
    if(!s||s.mode!=='attack')return;
    for(const hit of s.impacts||[]){
      const i=hit.index,b=pools[i],p=hit.position,t=hit.age;if(!b||!p||!Number.isFinite(t)||t<0||t>=LIFE)continue;
      const sc=i===0?1:.66,dx=p.x-(s.origin?.x??0),dz=p.z-(s.origin?.z??0),dy=p.y-(s.origin?.y??p.y),inc=Math.max(-.55,Math.min(.5,dy/(Math.hypot(dx,dz)||1)));
      b.h.position.copy(p);b.h.rotation.y=Math.atan2(dx,dz);b.h.scale.setScalar(sc);b.h.visible=group.visible=true;
      // Same impulse as the wrist-bound charm, including its return phase.
      const k=(1-Math.exp(-75*t))*Math.exp(-8.2*t)*Math.cos(17.6*t)*(.60*(i===0?1:.71))*(1-smooth((t-.31)/.11)),
        sy=p.y*(Math.cos(k)-1)/sc,sz=p.y*Math.sin(k)/sc,angle=k+.13*Math.sin(43*t)*Math.exp(-15*t),dyS=inc-Math.sin(angle),dzS=Math.cos(angle);
      const pre=1-smooth((t-.20)/.205),shaft=b.shaft;
      if(show(shaft,pre)){
        const tail=.195*(.91+.09*Math.exp(-32*t));
        sliver(shaft,0,0,sy,sz-.038,0,dyS,dzS,.052,tail,.0125,.011,.30);
        for(let j=1;j<=2;j++){const side=j===1?-1:1,off=tail*.66;
          sliver(shaft,j,side*.008,sy-dyS*off,sz-.038-dzS*off,side*-.20,dyS+.10*side,dzS,.031,.067,.006,.0035,.72*j);}
        shaft.p.needsUpdate=true;
      }
      if(show(b.glint,(1-smooth((t-.011)/.077))*.95)){
        const l=1-.64*smooth(t/.087);sliver(b.glint,0,0,sy,sz-.02,.72,.68,.10,.060*l,.040*l,.008*l,.004,.71);
        sliver(b.glint,1,0,sy,sz-.02,-.59,.51,.1,.036*l,.023*l,.005*l,.003,1.08);b.glint.p.needsUpdate=true;
      }
      if(show(b.splinters,smooth(t/.014)*(1-smooth((t-.225)/.205)))){
        for(let j=0;j<b.n;j++){
          const [vx,vy,vz,len,rad,spin,roll]=flecks[j],u=Math.max(0,t-(j%3)*.008),f=(1-Math.exp(-2.7*u))/2.7,
            x=vx*f*.95,y=(vy+inc*.25)*f-1.42*u*u,z=vz*f+.018,
            turn=spin*u+roll*.48,ux=vx*.49+.68*Math.sin(turn),uy=vy*.3+.67*Math.cos(turn),uz=.51+.45*Math.sin(turn*.75+roll),size=(.76+.24*smooth(u/.04))*(1-.23*smooth((u-.22)/.17));
          sliver(b.splinters,j,x,y,z,ux,uy,uz,len*size,len*.43*size,rad*size,rad*.34*size,roll+spin*u*.61);
        }b.splinters.p.needsUpdate=true;
      }
      if(show(b.drops,smooth((t-.015)/.035)*(1-smooth((t-.165)/.15)))){
        for(let j=0;j<b.nd;j++){const u=Math.max(0,t-.021-j*.012),vx=[-.25,.29,-.10][j],vy=[.44,.27,.54][j],vz=[.47,.36,.33][j],rad=(.0116-.0015*j)*(1-.55*smooth(u/.32));
          sliver(b.drops,j,vx*u,vy*u-1.64*u*u,vz*u+.012,vx,vy-3.28*u,vz,rad*1.35,rad*2.7,rad,rad*.83,.45*j);}
        b.drops.p.needsUpdate=true;
      }
    }
  }
  return {group,update,dispose(){group.removeFromParent();group.clear();for(const r of resources)r.dispose();}};
}
