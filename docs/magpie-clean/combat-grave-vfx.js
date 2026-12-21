import {graveAt,graveHits} from './combat-spell.js?forgeRev=39537db831d9a57e8e12';

const PI=Math.PI,TAU=PI*2,sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=sat(x);return x*x*(3-2*x);};
const pulse=(t,start,width)=>t>=start&&t<start+width?Math.sin(PI*(t-start)/width)**.74:0;
const decay=(t,d)=>t>=0?Math.exp(-t*d):0;

// Arcane inlay and crafted solid forms keep the ward legible without lighting;
// GLSL filaments and a short local light add secondary movement, not the shape.
export function createMagpieGraveVFX({THREE:T,scene}){
 const group=new T.Group();group.name='Magpie • Carved life ward';scene.add(group);
 const owned=[],keep=m=>(owned.push(m),m),V=(...x)=>new T.Vector3(...x),up=V(0,1,0),eye=V(),front=V(0,0,1),side=V(1,0,0),dst=V(),ground=V(),boltPos=V(),boltTail=V(),tmp=V(),axes=new T.Matrix4(),spin=new T.Quaternion(),tilt=new T.Euler();
 const craft=new T.Group(),chest=new T.Group();group.add(craft,chest);
 const light=new T.PointLight('#d28cd3',0,2.1,2.1);group.add(light);
 const mesh=(g,m,p=group)=>{const a=new T.Mesh(g,m);a.frustumCulled=false;p.add(a);return a;};
 const colored=(em=0,roughness=.44)=>keep(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness,metalness:.18,emissive:'#c87be0',emissiveIntensity:em}));
 const hard=colored(.10),featherMat=colored(.14,.66),ashMat=colored(.20,.59),gemMat=keep(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 function builder(){
  const p=[],col=[],inks=new Map(),paint=x=>{if(!inks.has(x))inks.set(x,new T.Color(x));return inks.get(x);};
  function tri(a,b,c,ac,bc=ac,cc=ac){
   p.push(...a,...b,...c);for(const q of [ac,bc,cc]){const k=paint(q);col.push(k.r,k.g,k.b);}
  }
  function poly(out,z,paintz,hole=[]){
   const outline=out.map(x=>new T.Vector2(...x)),holes=hole.length?[hole.map(x=>new T.Vector2(...x))]:[];
   const all=out.concat(hole).map(([x,y])=>[x,y,z]);for(const f of T.ShapeUtils.triangulateShape(outline,holes))tri(all[f[0]],all[f[1]],all[f[2]],paintz);
  }
  function bevel(out,z0,z1,theme,{scale=.86,oy=0,hole=[]}={}){
   const inset=out.map(([x,y])=>[x*scale,oy+(y-oy)*scale]);
   const back=out.map(([x,y])=>[x,y,z0]),lip=out.map(([x,y])=>[x,y,(z0+z1)*.52]),top=inset.map(([x,y])=>[x,y,z1]);
   for(let i=0;i<out.length;i++){
    const j=(i+1)%out.length,b=i<out.length*.56?theme.edge:theme.soft;
    tri(back[i],back[j],lip[i],theme.side);tri(lip[i],back[j],lip[j],theme.side);
    tri(lip[i],lip[j],top[i],b,theme.edge,theme.soft);tri(top[i],lip[j],top[j],b,theme.soft,b);
   }
   if(hole.length){const rim=hole.map(([x,y])=>[x,y,z1]),base=hole.map(([x,y])=>[x*.72,oy+(y-oy)*.96,z0]);
    for(let i=0;i<hole.length;i++){const j=(i+1)%hole.length;tri(rim[i],base[i],rim[j],theme.soft,theme.side,theme.edge);tri(base[i],base[j],rim[j],theme.side,theme.side,theme.edge);}}
   poly(inset,z1,theme.front,hole);poly(out,z0,theme.side,hole.map(([x,y])=>[x*.72,oy+(y-oy)*.96]));
  }
  function jewel(out,d1,d2,[center,trapeze,gutter]){
   const at=out.map(([x,y])=>[x,y,d1]),point=[-.011,.021,d2],mid=at.map(([x,y])=>[x*.77,y*.75,d2*.88]);
   for(let i=0;i<out.length;i++){const j=(i+1)%out.length,k=i%2?trapeze:center;tri(at[i],at[j],mid[i],gutter,trapeze,k);tri(mid[i],at[j],mid[j],k,trapeze,gutter);tri(point,mid[i],mid[j],center,k,trapeze);}
  }
  function geo(){const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;}
  return {tri,poly,bevel,jewel,geo};
 }
 const rimTheme={front:'#58345e',soft:'#aa704f',edge:'#e6b98c',side:'#382644'};
 const ivoryTheme={front:'#9e709c',soft:'#b092bc',edge:'#fff0cc',side:'#744d83'};
 const innerTheme={front:'#302347',soft:'#71405d',edge:'#bb82af',side:'#302139'};
 const armShapes=[
   {angle:0,L:.420,W:.115},
   {angle:-PI/2,L:.378,W:.104},
   {angle:PI,L:.475,W:.100},
   {angle:PI/2,L:.378,W:.104}
 ];
 const armG=armShapes.map(({angle,L,W},i)=>{
  const branch=new T.Group();craft.add(branch);branch.rotation.z=angle;
  const b=builder(),outline=[[-.62,.02],[-.70,.22],[-.86,.51],[-1,.75],[-.72,.88],[-.33,.87],[0,1],[.33,.87],[.72,.88],[1,.75],[.86,.51],[.70,.22],[.62,.02]].map(([x,y])=>[x*W,y*L]);
  const hole=[[-.023,L*.737],[0,L*.64],[.023,L*.737],[0,L*.828]];
  b.bevel(outline,-.034,.036,rimTheme,{oy:L*.50,scale:.91,hole});
  b.bevel([[-.052,.080],[-.061,L*.50],[0,L*.634],[.061,L*.50],[.052,.080]],.035,.051,innerTheme,{oy:L*.27,scale:.86});
  for(const s of [-1,1]){
    b.bevel([[s*.035,L*.508],[s*.076,L*.593],[s*.081,L*.730],[s*.053,L*.756],[s*.031,L*.638]],.030,.055,ivoryTheme,{oy:L*.69,scale:.89});
    b.poly([[s*.017,L*.155],[s*.031,L*.31],[s*.013,L*.482],[s*.002,L*.313]],.055,i===2?'#d094b6':'#bb87ad');
  }
  mesh(b.geo(),hard,branch);
  const c=builder();
  c.jewel([[0,L*.883],[-.023,L*.84],[0,L*.795],[.023,L*.84]],.04,.061,['#ffedcd','#d8b8ec','#9872bb']);
  const spark=mesh(c.geo(),gemMat,branch);
  return {branch,spark,L,angle};
 });
 const center=new T.Group();craft.add(center);
 const ring=[[-.105,.056],[-.062,.117],[.060,.117],[.105,.057],[.105,-.054],[.055,-.118],[-.054,-.118],[-.105,-.054]];
 {
  let b=builder();b.bevel(ring,-.041,.076,rimTheme,{scale:.89});
  b.bevel(ring.map(([x,y])=>[x*.79,y*.80]),.072,.095,ivoryTheme,{scale:.86});
  mesh(b.geo(),hard,center);
  b=builder();b.jewel([[0,.085],[-.060,.032],[-.052,-.048],[0,-.076],[.056,-.043],[.060,.034]],.093,.138,
    ['#f0a3f2','#ba61c1','#6b398e']);mesh(b.geo(),gemMat,center);
 }
 // Unequal barbs flow out of a raised spine proper: translucence is reserved
 // for the magic spilling off the vanes, while the feather surfaces read solid.
 function makePlume(type=0){
  const b=builder(),light=['#f2d6e8','#d99fd4','#cd7eb4','#9d70be'],dark=['#741e76','#512751','#4d2a63','#4e344f'];
  const profile=[[0,.032],[.12,.062],[.24,.104],[.39,.113],[.51,.100],[.67,.083],[.82,.047],[.95,.018],[1,0]];
  const rows=profile.map(([u,w],i)=>{
    const x=(type%2?1:-1)*.090*u*u, y=u-.14,z=.096*Math.sin(PI*u)*.8-.036*u;
    const c=w*.15*(i%2?.28:-.3);
    return [[x-w*1.03,y-.013,z-.023],[x+c,y,z+.016],[x+w*.82,y+.018,z-.024],[x+c,y,z-.017]];
  });
  for(let i=0;i<rows.length-1;i++){
   const A=rows[i],B=rows[i+1],band=i>=5?2:(i+type)%2;
   let a=dark[(type+band)%4],q=light[(type+band)%4],s=dark[(type+band+1)%4];
   b.tri(A[0],B[0],B[1],a,a,q);b.tri(A[0],B[1],A[1],a,q,q);
   b.tri(A[1],B[1],B[2],q,q,s);b.tri(A[1],B[2],A[2],q,s,s);
   b.tri(A[0],A[3],B[0],a,s,a);b.tri(B[0],A[3],B[3],a,s,s);
   b.tri(A[3],A[2],B[2],s,a,a);b.tri(A[3],B[2],B[3],s,a,s);
   if(i>1&&i<6){const [x,y,z]=A[1],d=profile[i][1];b.tri([x-.011,y-.012,z],[x+.009,y+.011,z],[x-d*.75,y-.052,z-.013],q,q,a);}
  }
  return b.geo();
 }
 const plumeGeo=Array.from({length:4},(_,i)=>makePlume(i)),mantle=[];
 for(let s of [-1,1])for(let i=0;i<6;i++)mantle.push({s,i,plume:mesh(plumeGeo[i%4],featherMat,chest)});
 const flakes=Array.from({length:17},(_,i)=>mesh(plumeGeo[i%4],ashMat));
 const moteGeo=(()=>{const b=builder();b.jewel([[0,.2],[-.071,.058],[-.06,-.125],[0,-.21],[.058,-.118],[.082,.041]],0,.070,
   ['#ffecdb','#f5abd9','#884b97']);return b.geo()})();
 const shards=Array.from({length:16},()=>mesh(moteGeo,gemMat));
 const courier=new T.Group();group.add(courier);
 const courierCore=mesh(moteGeo,gemMat,courier);courierCore.scale.set(.36,.44,.28);
 for(const side of [-1,1]){
   const f=mesh(plumeGeo[side===1?2:0],featherMat,courier);
   f.rotation.z=side*1.07;f.rotation.y=side*.16;f.position.y=-.065;f.scale.set(.27,.29,.26);
 }
 const travelQuat=new T.Quaternion(),plumeUp=V(0,1,0);
 const hurtMat=keep(new T.MeshBasicMaterial({color:'#e84f66',side:T.DoubleSide}));
 const wounds=Array.from({length:4},()=>mesh(moteGeo,hurtMat));
 const glowGeo=(()=>{
  const g=keep(new T.BufferGeometry()),p=[],c=[],idx=[],N=18;const bands=[[0,.42],[.26,.34],[.49,.18],[.72,.072],[1,0]];
  for(let i=0;i<N;i++){const a=i/N*TAU;for(const [r,a0] of bands){p.push(r*Math.cos(a),r*Math.sin(a),0);c.push(.66,.27,.68,a0);}
   for(let j=0;j<bands.length-1;j++){let a=i*bands.length+j,b=((i+1)%N)*bands.length+j;idx.push(a,b,a+1,b,b+1,a+1);}}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(idx);return g;
 })();
 const halo=mesh(glowGeo,keep(new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})));
 halo.renderOrder=4;
 const n=28,vis=[];
 const vs=`
  attribute vec3 tangent;attribute float along;attribute float rim;uniform float thickness;varying float vU;varying float vR;
  void main(){vec4 c=modelViewMatrix*vec4(position,1.);vec3 d=mat3(modelViewMatrix)*tangent;
  vec2 k=normalize(vec2(-d.y,d.x)+vec2(.0001,0.));c.xy+=rim*thickness*k*pow(max(.002,sin(3.14159265*along)),.68);
  gl_Position=projectionMatrix*c;vU=along;vR=rim;}`;
 const fs=`
  uniform vec3 ink;uniform float opacity;uniform float clock;varying float vU;varying float vR;
  void main(){float w=abs(vR);float taper=pow(max(0.,sin(3.14159265*vU)),.64);float wave=.62+.38*sin(vU*26.+w*3.-clock*7.);
  float a=opacity*taper*exp(-4.2*w*w)*wave;
  vec3 c=mix(ink,vec3(1.,.84,.77),.74*exp(-23.*w*w)*wave);gl_FragColor=vec4(c,a);
  #include <colorspace_fragment>
  }`;
 function wisp(color){
  const pos=new Float32Array(n*6),tan=pos.slice(),u=[],edge=[],idx=[],g=keep(new T.BufferGeometry());
  for(let i=0;i<n;i++){u.push(i/(n-1),i/(n-1));edge.push(-1,1);if(i){let j=i*2;idx.push(j-2,j-1,j,j,j-1,j+1);}}
  const p=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),d=new T.BufferAttribute(tan,3).setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('tangent',d);
  g.setAttribute('along',new T.Float32BufferAttribute(u,1));g.setAttribute('rim',new T.Float32BufferAttribute(edge,1));g.setIndex(idx);
  const U={ink:{value:new T.Color(color)},opacity:{value:0},thickness:{value:.041},clock:{value:0},feather:{value:1}};
  const a=mesh(g,keep(new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})));a.renderOrder=7;vis.push(a);
  const pts=Array.from({length:n},()=>V());
  return (amount,width,t,fn)=>{
   if(amount<.008)return;
   a.visible=true;U.opacity.value=amount;U.thickness.value=width;U.clock.value=t;
   for(let i=0;i<n;i++)fn(i/(n-1),pts[i]);
   for(let i=0;i<n;i++){const A=pts[Math.max(0,i-1)],B=pts[Math.min(n-1,i+1)],C=pts[i],c=i*6;
    for(let j=0;j<2;j++){pos.set([C.x,C.y,C.z],c+j*3);tan.set([B.x-A.x,B.y-A.y,B.z-A.z],c+j*3);}}
   p.needsUpdate=d.needsUpdate=true;
  };
 }
 const wisps=Array.from({length:7},(_,i)=>wisp(['#ecafdf','#bb6ddd','#b478d2','#e1b5df','#ca8bcb','#eba061','#f46a80'][i]));
 // Dazzle reference: cool light descends on the rescued unit for the
 // protection window. The carved Magpie charm remains a small heraldic accent.
 const shaftGeo=keep(new T.PlaneGeometry(.76,4.70));
 const shaftInk=keep(new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{time:{value:0},seal:{value:0},hit:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float time,seal,hit;
   void main(){
    float h=v.y,x=v.x*2.-1., drift=(.07+.075*h)*sin(h*15.+time*3.1)+.035*sin(h*28.+time*8.);
    float spread=.17+.47*pow(h,1.7),d=(x-drift)/spread;
    float fold=exp(-abs(d)*3.2), veil=exp(-(d-.19)*(d-.19)*2.)*.38;
    float crumbs=.57+.43*pow(.5+.5*sin(time*12.-h*25.+x*14.+sin(x*21.-h*17.)*1.1),5.);
    float density=(fold*.78+veil*.36)*crumbs*smoothstep(.01,.20,h)*(1.-smoothstep(.85,1.,h))*(1.-smoothstep(.78,.97,abs(x)));
    vec3 ink=mix(vec3(.42,.30,.64),vec3(.86,.91,1.),clamp(fold*.86+hit*.09,0.,1.));
    gl_FragColor=vec4(ink,seal*density*(.56+hit*.27));
   }`}));
 const shaft=mesh(shaftGeo,shaftInk),shaftBehind=mesh(shaftGeo,shaftInk);
 shaft.name='Life Cross: light descending on the protected unit';
 shaft.renderOrder=10;shaftBehind.renderOrder=9;
 let state=null;
 function update(ctx={}){
  const {clip='idle',duration=1,phase=0,elapsed,staffTip,camera,anchors,direction}=ctx;
  group.visible=clip==='hit'&&!!anchors?.allies?.[0];if(!group.visible){state=null;return;}
  const t=Number.isFinite(elapsed)?elapsed:duration*phase,first=graveHits[0][0],until=first+5,loss=graveHits.at(-1)[0],age=t-first,spent=t-until,fatal=t-loss;
  state=graveAt(t);
  const hit=state.active?decay(state.hitAge,13):0,cover=smooth(age/.23),exit=spent>=0?1-smooth(spent/.26):1;
  const protect=state.active,breaking=spent>=0&&spent<.27,guard=cover*exit;
  dst.copy(anchors.allies[0]);ground.copy(anchors.allyGround?.[0]||dst);ground.y=anchors.allyGround?.[0]?.y??0;
  if(camera){eye.setFromMatrixPosition(camera.matrixWorld);front.subVectors(eye,dst);front.y=0;}
  else if(direction){front.copy(direction);front.y=0;}
  if(front.lengthSq()<.0001)front.set(0,0,1);
  front.normalize();side.crossVectors(up,front);
  axes.makeBasis(side,up,front);spin.setFromRotationMatrix(axes);
  const strike=anchors.enemy?Math.sign(tmp.subVectors(anchors.enemy,dst).dot(side))||1:1;
  chest.position.copy(dst).addScaledVector(front,.067);chest.quaternion.copy(spin);
  shaft.visible=shaftBehind.visible=protect;
  if(protect){
   shaft.position.copy(ground);shaft.position.y+=2.63;
   shaft.quaternion.copy(spin);shaftBehind.position.copy(shaft.position);shaftBehind.quaternion.copy(spin);shaftBehind.rotateY(PI*.57);
   shaftInk.uniforms.seal.value=smooth(age/.10)*(.86+.14*Math.sin(t*8.+hit*2.));
   shaftInk.uniforms.time.value=t;shaftInk.uniforms.hit.value=hit;
  }
  const arc=Math.sin(t*2.7),burst=(1-cover)*.31,flutter=.03*arc;
  craft.position.copy(dst).addScaledVector(front,.31);craft.position.y+=.87+.09*cover+flutter+hit*.065;
  craft.quaternion.copy(spin).multiply(tmpQuat(-.04+.045*Math.sin(t*3),.12*Math.sin(t*2.6),-.055+hit*.17*strike));
  craft.scale.setScalar(.68+.10*guard+.09*hit);
  craft.visible=protect||breaking;center.visible=protect||(breaking&&spent<.072);
  center.scale.setScalar(protect?(.82+.18*cover+.20*hit):1-smooth(spent/.08));
  for(let i=0;i<armG.length;i++){
    const {branch,spark,L,angle}=armG[i],throwOut=breaking?smooth(spent/.26)*(.19+i*.04):burst*(1+i*.12);
    branch.rotation.z=angle+(protect?Math.sin(t*3+i*1.2)*.027*(1-.64*cover):.48*spent*(i%2?1:-1));
    branch.position.set(-Math.sin(angle)*throwOut,Math.cos(angle)*throwOut+(breaking?-spent*1.62:0),breaking?-spent*.9:.11*(1-cover)*(i%2?1:-1));
    branch.scale.setScalar(protect?.70+.30*cover:exit);
    spark.visible=protect&&cover>.3;
  }
  for(const {s,i,plume} of mantle){
   let tw=.34*Math.sin(3*t+i*.63+s*.4),half=i<3,adv=(protect?hit:.0),reveal=smooth((age-.022*i)/.27)*exit;
   plume.visible=(protect||breaking)&&reveal>.015;
   plume.position.set(s*(.087+i*.055+adv*(.032+i*.010)+.14*(1-reveal)),.01+(half?-.14+i*.063:-.39+i*.046)+(breaking?-spent*.98:0),frontDepth(s,i,t,adv));
   plume.rotation.set(.16*Math.sin(t*4+s*i*.48)+i*.04,s*.24+s*.15*tw,-s*(.47+i*.123+.24*adv+tw*.23));
   plume.scale.set((.63+i*.035)*reveal,(.80-i*.075+.066*adv)*reveal,.85*reveal);
  }
  halo.visible=craft.visible;halo.position.copy(craft.position).addScaledVector(front,-.125);
  halo.quaternion.copy(craft.quaternion);halo.scale.set(.73+hit*.11,.69+hit*.09,1);halo.material.opacity=guard*(.47+.40*hit);
  light.position.copy(dst).addScaledVector(front,.32);light.position.y+=.43;
  light.intensity=protect?guard*(.32+hit*2.40):breaking?.27*exit:0;
  hard.emissiveIntensity=.08+hit*.34;featherMat.emissiveIntensity=.09+hit*.36;
  for(let i=0;i<flakes.length;i++){
    const plume=flakes[i],phase=i*.6180,period=1.36+(i%5)*.11,f=protect?(age/period+phase)%1:spent/.29;
    const shown=protect?cover:breaking?exit:0;
    plume.visible=shown>.015; if(!plume.visible)continue;
    const a=phase*TAU+Math.sin(age*1.4)*.36+f*1.88,w=i%2?1:-1,len=.39+.175*f+.065*hit;
    plume.position.copy(dst).addScaledVector(side,Math.cos(a)*len).addScaledVector(front,Math.sin(a)*len*.50);
    plume.position.y+=.86+i%4*.091-f*(protect?.94:1.04)+(protect?.11*hit:0);
    plume.quaternion.copy(spin).multiply(tmpQuat(.84*f+.38*i,.47*Math.sin(a),a+w*1.91*f));
    const s=(protect?.096:.17)*(i%4*.12+.67)*smooth(f/.15)*(1-smooth((f-.72)/.28))*shown;
    plume.scale.set(s*.83,s*1.42,s);
  }
  const impact=protect?state.hitAge:1;
  for(let i=0;i<shards.length;i++){
   const p=shards[i],a=1.2+i*2.399,age=impact+.011*(i%3),f=sat(age/.35),weight=pulse(age,.006,.326),sc=(.14+(i%4)*.046)*weight;
   p.visible=protect&&sc>.009;if(!p.visible)continue;
   p.position.copy(dst).addScaledVector(side,strike*.16+Math.cos(a)*(.12+f*(.72+(i%3)*.10))).addScaledVector(front,.17+.18*Math.sin(a+i));
   p.position.y+=.13+Math.sin(a)*(.16+.51*f)+f*(.21-f*.46);
   p.quaternion.copy(spin).multiply(tmpQuat(i*.42+age*10,1.5*f+i*.14,a-.75*strike));p.scale.set(sc,sc*(i%3===0?2.36:1.45),sc);
  }
  for(let i=0;i<wounds.length;i++){
   const p=wounds[i],fade=pulse(fatal-i*.017,0,.26),f=sat(fatal/.32);
   p.visible=!protect&&state.hp===0&&fade>.015;if(!p.visible)continue;
   p.position.copy(dst).addScaledVector(side,strike*(.12-.33*f)+.09*(i-1.6)).addScaledVector(front,.18+.07*i);
   p.position.y+=.24+.14*i-f*(.57+i*.10);
   p.quaternion.copy(spin).multiply(tmpQuat(.45,.63*f,strike*(.55+i*.22)));p.scale.set(.18*fade,.68*fade,.35*fade);
  }
  for(const o of vis)o.visible=false;
  courier.visible=false;
  if(staffTip){
    const prep=pulse(t,.47,first-.42);
    if(prep)wisps[0](prep*.71,.039,t,(u,o)=>{
      const a=u*TAU*.86+t*5.5,r=.16*Math.sin(PI*u);o.copy(staffTip).addScaledVector(side,r*Math.cos(a)).addScaledVector(front,r*Math.sin(a));o.y+=(u-.45)*.34;});
    const travel=pulse(t,1.015,.35),reach=smooth((t-1.015)/.135);
    const path=(k,o)=>{const arch=Math.sin(PI*k);o.lerpVectors(staffTip,dst,k);o.y+=arch*(.38+.10*Math.sin(t*8+k*TAU));
      o.addScaledVector(front,arch*.17*Math.cos(t*9+k*TAU));};
    if(travel)wisps[1](travel,.047,t,(u,o)=>path(u*reach,o));
    if(reach>0&&reach<.999){
      path(reach,boltPos);path(Math.max(0,reach-.024),boltTail);
      tmp.subVectors(boltPos,boltTail).normalize();
      if(tmp.lengthSq()>.1){
       courier.visible=true;courier.position.copy(boltPos);
       courier.quaternion.copy(spin);tmp.applyQuaternion(travelQuat.copy(spin).invert());
       courier.quaternion.multiply(travelQuat.setFromUnitVectors(plumeUp,tmp));
       courier.scale.setScalar(.60+.54*Math.sin(PI*reach));
      }
    }
  }
  if(protect){
   for(let i=0;i<3;i++)wisps[2+i](guard*(i?.19+hit*.14:.37+hit*.18),.028+i*.006,t,(u,o)=>{
     const q=(i%2?-1:1),a=q*(u*PI*1.19)+i*1.84+t*(1+i*.29),r=.30+.20*Math.sin(PI*u);
     o.copy(dst).addScaledVector(side,r*Math.cos(a)+q*.13).addScaledVector(front,r*Math.sin(a)*.59+.14);
     o.y+=-.36+(u*.80)+.08*Math.sin(u*TAU+t*3.1+i);});
   if(state.hitAge<.32)wisps[5](pulse(state.hitAge,0,.325)*.77,.066,t,(u,o)=>{
    const a=(u-.44)*1.95;
    o.copy(dst).addScaledVector(side,strike*(.17+.47*Math.cos(a)+.21*state.hitAge)).addScaledVector(front,.18+.083*Math.cos(a));o.y+=.59*Math.sin(a)-.11;});
  }
  if(breaking)wisps[3](exit*.6,.046,t,(u,o)=>{
    const f=u*1.18+spent,tw=f*TAU*.7+t*2,r=.19+.42*f;
    o.copy(craft.position).addScaledVector(side,r*Math.sin(tw)).addScaledVector(front,.10*Math.cos(tw));o.y-=f*.82;});
  if(state.hp===0&&fatal>=0&&fatal<.25)wisps[6](pulse(fatal,0,.27)*.73,.087,t,(u,o)=>{
    const f=u*.74+.12;
    o.copy(dst).addScaledVector(side,strike*(.54-f*1.03)).addScaledVector(front,.21+.11*Math.sin(PI*u));o.y+=.64-f*(1.15+fatal*.82);});
 }
 const quat=new T.Quaternion();
 function tmpQuat(x,y,z){tilt.set(x,y,z);return quat.setFromEuler(tilt);}
 function frontDepth(s,i,t,hit){return -.13+i*.057+.067*Math.sin(t*2.5+i*.84)*s+.06*hit;}
 return {update,get state(){return state;},destroy(){scene.remove(group);for(const q of owned)q.dispose();}};
}
