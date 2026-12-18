// A pinched, dry marsh reed. All geometry is in the local pinch frame: +Z to the target.
// Single opaque draw; the hand, ballistic path and contact effects are owned by the caller.
export function createReedStem(T, {branch=false,variant=0}={}) {
  const scaleZ=branch?.625:1, scaleR=branch?.78:1, back=branch?-.04:-.06,
        front=branch?.21:.34, v=Number.isFinite(variant)?Math.trunc(variant):0;
  const xyz=[],rgb=[],idx=[],cache=new Map(),turn=(Math.abs(v)%5)*.11-.18;
  const zWorld=z=>z<0?(-z/.06)*back:(z/.34)*front;
  // Shallow kink in the grain; at z=0 the main stem is centred on the fingertip pinch.
  function spine(z) {
    return [(.022*Math.sin(z*12.6)+.012*Math.sin(z*23.4))*scaleZ,
            (.019*Math.sin(z*10.4)-.009*Math.sin(z*16.8))*scaleZ,zWorld(z)];
  }
  function p(z,x,y) {
    const s=spine(z); return [s[0]+x*scaleR,s[1]+y*scaleR,s[2]];
  }
  const tau=Math.PI*2;
  function rad(z,r,ang,ell=.84){return p(z,r*Math.cos(ang),r*ell*Math.sin(ang))}
  function colorAt(h){if(!cache.has(h))cache.set(h,new T.Color(h));return cache.get(h)}
  function face(points,hex){
    const c=colorAt(hex),i=xyz.length/3;
    for(const a of points){xyz.push(...a);rgb.push(c.r,c.g,c.b);}
    idx.push(i,i+1,i+2);if(points.length===4)idx.push(i,i+2,i+3);
  }
  const bark=[0x52583d,0x73764e,0x82815a,0x4f563c,0x343b2e,0x282e25,0x363c2c];
  const node=[0x72583b,0x9a774b,0xb39561,0x6a543c,0x473b2c,0x3f3b2e,0x524332];
  const pith=[0x857451,0xd3b37d,0xc0a778,0xa18b60,0x73684e,0x625a42,0x887b54];
  const rings=[[-.06,.010],[-.046,.013],[-.014,.016],[.006,.015],[.014,.018],[.023,.014],
    [.105,.014],[.167,.013],[.176,.016],[.184,.0115],[.231,.010],[.274,.009]];
  function at(i,j){const [z,r]=rings[i];return rad(z,r,turn+j*tau/7+.07*Math.sin(z*18));}
  for(let i=0;i<rings.length-1;i++){
    const palette=i===3||i===4||i===7||i===8?node:bark;
    for(let j=0;j<7;j++){const k=(j+1)%7;face([at(i,j),at(i,k),at(i+1,k),at(i+1,j)],palette[j]);}
  }
  // Uneven torn ends: two slim strips of dry cane fibres splay, not an arrowhead.
  function splinter(rings,pal) {
    const count=4,at=(i,j)=>{const [z,x,y,r]=rings[i],a=turn+tau*j/count;return p(z,x+r*Math.cos(a),y+.77*r*Math.sin(a))};
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<count;j++){
      const k=(j+1)%count;
      if(rings[i+1][3]===0)face([at(i,j),at(i,k),at(i+1,j)],pal[(j+1)%pal.length]);
      else face([at(i,j),at(i,k),at(i+1,k),at(i+1,j)],pal[(j+1)%pal.length]);}
  }
  const tip=spine(.34);
  splinter([[.270,.002,.001,.008],[.298,.006,.003,.006],[.323,.012,.008,.0037],[.34,-tip[0]/scaleR,-tip[1]/scaleR,0]],pith);
  splinter([[.270,-.002,-.001,.0075],[.298,-.006,-.002,.0039],[.319,-.009,-.007,.00045]],node);
  for(let j=0;j<7;j++){const k=(j+1)%7;face([p(-.06,0,0),at(0,k),at(0,j)],pith[(j+2)%7]);}
  // Two narrow interruptions of warm dry grain on the lit face break the dark shaft
  // at thumbnail scale, rather than turning the whole reed into a glowing tracer.
  function grain(a,b,r0,r1,edge,hex) {
    face([rad(a,r0,edge-.09),rad(a+.007,r0,edge+.09),rad(b-.006,r1,edge+.11),rad(b,r1,edge-.07)],hex);
  }
  grain(.038,.088,.0150,.0147,turn+.34,0x918761);
  grain(.102,.121,.0145,.0144,turn+.30,0x9b8c5f);
  // A single torn ochre papery sheath hugs the node on ONE side, then curls off the stem.
  // Folded ridge remains readable edge-on without ever depicting fletching, a fin or a leaf fan.
  const sh=[
    [ .121, .012,.60,.05], [.161,.016,.78,1.05], [.175,.018,.95,1.27],
    [ .194, .020,1.00,1.12], [.212,.025,1.05,.75], [.225,.030,1.15,.42], [.242,.027,1.24,.02]];
  for(let i=0;i<sh.length-1;i++){
    const pos=(n,j)=>{const [z,r,a,w]=sh[n];return rad(z,r*(j===1?1.12:1),turn+a+(j-1)*w)};
    face([pos(i,0),pos(i,1),pos(i+1,1),pos(i+1,0)],i<3?0x997546:0xb28c56);
    face([pos(i,1),pos(i,2),pos(i+1,2),pos(i+1,1)],i<3?0x715a3d:0x796449);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setIndex(idx);geom.computeVertexNormals();geom.computeBoundingSphere();
  const mat=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geom,mat);mesh.name='cane: charred skin, ochre sheath, split pith';mesh.renderOrder=22;
  const group=new T.Group();group.name=branch?'split bog-reed fibre':'finger-picked bog reed';group.add(mesh);
  let live=true;
  return {group,length:front-back,front,back,dispose(){if(!live)return;live=false;group.removeFromParent();geom.dispose();mat.dispose();}};
}
