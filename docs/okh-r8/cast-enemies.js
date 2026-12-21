/* The cast rehearsal has real silhouettes for the enemies, rather than marker
   disks. Five small dusk wardens share the slate / violet faction livery. Meshes
   are baked once and use vertex colours so both renderers see the same scene. */
import {castImpact} from './cast-impact.js?forgeRev=d8527ee92f50a505c997';

export function createCastEnemies(T,stage){
 const group=new T.Group();group.name='Загін нічних вартових';group.visible=false;stage.add(group);
 const TAU=Math.PI*2,mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:.06}), pal=new Map();
 function tone(hex,brightness=1){
  if(!pal.has(hex))pal.set(hex,new T.Color(hex));
  const c=pal.get(hex);return [c.r*brightness,c.g*brightness,c.b*brightness];
 }
 function sculpt(){
  const pos=[],rgb=[];
  function tri(a,b,c,hex,k=1){pos.push(...a,...b,...c);const col=tone(hex,k);rgb.push(...col,...col,...col)}
  function quad(a,b,c,d,hex,k=1){tri(a,b,c,hex,k);tri(a,c,d,hex,k)}
  // Each cross section can shift independently; clipped shoulders, bent
  // boots and uneven pointed hoods do not read as stacked cylinders.
  function loft(rings,hex,facets=8){
   let last=null;
   for(let j=0;j<rings.length;j++){
    const [y,rx,rz,x=0,z=0]=rings[j],next=Array.from({length:facets},(_,i)=>{
     const a=TAU*(i+.5)/facets;
     return [x+Math.sin(a)*rx,y,z+Math.cos(a)*rz]
    });
    for(let i=0;i<facets;i++){
     let n=(i+1)%facets,shade=[1,.94,.87,.82,.86,.92,1.04,1.08][i%8];
     if(last)quad(last[i],last[n],next[n],next[i],Array.isArray(hex)?hex[Math.min(hex.length-1,j-1)]:hex,shade);
     if(j===0)tri([x,y,z],next[n],next[i],Array.isArray(hex)?hex[0]:hex,.85);
     if(j===rings.length-1)tri([x,y,z],next[i],next[n],Array.isArray(hex)?hex[hex.length-1]:hex,1.04);
    }
    last=next;
   }
  }
  function finish(name){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();geo.computeBoundingSphere();const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=true;m.receiveShadow=true;return m}
  return {loft,tri,quad,finish};
 }
 const slate=0x343b53,charcoal=0x272d3b,iron=0x646e81,mantle=[0x675782,0x645267,0x5c6288,0x795b77,0x605e79],dim=0x46445d,face=0x272635,edge=0xab95a3,eyes=0xffbb8b;
 function guard(id){
  const root=new T.Group(),lean=new T.Group(),neck=new T.Group(),chest=sculpt(),head=sculpt(),leg=sculpt();
  group.add(root);root.add(lean);lean.add(neck);root.name='Нічний вартовий '+(id+1);
  // Splayed feet, cuff, narrow shin, full cuisse: readable legs in miniature.
  leg.loft([[0,.094,.141,0,.033],[.04,.104,.147,0,.038],[.102,.085,.119,0,.042],[.132,.065,.074,0,-.013]],[0x393746,0x454451,slate]);
  leg.loft([[.104,.065,.061,0,-.012],[.165,.079,.076,0,-.016],[.278,.068,.071,0,.007],[.365,.086,.084,0,.013],[.454,.089,.092,0,-.002]],[iron,slate,0x4c5064,slate]);
  let l=leg.finish('Чобіт і поножі'),r=l.clone();l.position.x=-.111;r.position.set(.111,0,-.014);root.add(l,r);
  chest.loft([[.273,.186,.121,0,-.010],[.331,.223,.142,0,-.022],[.525,.164,.113],[.669,.201,.136],[.759,.249,.144],[.81,.141,.115,0,-.011]],[mantle[id],mantle[id],slate,slate,dim]);
  chest.loft([[.480,.179,.124],[.515,.174,.123]],0xa18573);
  // Hood mantle, its scalloped shoulder layers and a pale carved clasp.
  chest.loft([[.645,.259,.166,0,-.011],[.687,.284,.168,0,-.017],[.76,.238,.138],[.812,.134,.112]], [dim,mantle[id],mantle[id]]);
  chest.tri([-.139,.655,.13],[.009,.584,.14],[.158,.661,.119],0x83788c);
  chest.quad([-.025,.705,.161],[.007,.681,.17],[.039,.705,.161],[.006,.733,.159],0xffcdaa);
  for(let s of [-1,1]){
   chest.loft([[.406,.067,.067,s*.236,.034],[.478,.086,.085,s*.262,.026],[.548,.085,.079,s*.286,-.013],[.632,.09,.09,s*.301,-.026],[.721,.09,.095,s*.225,-.009]], [0x424152,iron,mantle[id],mantle[id]]);
   chest.loft([[.34,.056,.055,s*.234,.06],[.388,.066,.074,s*.243,.069],[.423,.061,.061,s*.24,.046]],slate);
  }
  const pelvisY=.404,ca=chest.finish('Наплічники, рукави й плащ');ca.position.y=-pelvisY;lean.position.y=pelvisY;lean.add(ca);
  let plume=id===0||id===3,dx=plume?.08:-.035;
  head.loft([[-.006,.155,.137,0,-.005],[.071,.177,.16,0,.003],[.206,.173,.147,0,-.002],[.271,.111,.108,0,-.027],[.285,.060,.062,dx,-.090],[.25,.017,.024,dx*1.35,-.153]], [dim,mantle[id],mantle[id],mantle[id],dim]);
  // Matte mask set into a deep, angular hood; heavy brows, amber eyes and beak.
  head.quad([-.131,.167,.117],[-.103,.034,.137],[0,-.016,.134],[.133,.168,.117],face);
  head.tri([0,-.016,.134],[.106,.037,.138],[.133,.168,.117],face);
  for(let s of [-1,1]){
   const facepoly=(a,b,c,color)=>(b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])?head.tri(a,b,c,color):head.tri(c,b,a,color);
   facepoly([s*.019,.104,.167],[s*.101,.128,.145],[s*.061,.088,.158],eyes);
   facepoly([s*.004,.125,.176],[s*.142,.185,.126],[s*.065,.139,.166],edge);
   facepoly([s*.02,.036,.168],[s*.108,.070,.144],[s*.096,.001,.137],iron);
   if(plume)head.loft([[.112,.045,.047,s*.139,-.043],[.192,.047,.041,s*.168,-.032],[.318,.013,.012,s*.190,-.06]], [iron,edge],5);
  }
  head.tri([-.037,.112,.166],[.001,.008,.204],[.042,.112,.166],0xab998c);
  neck.position.set(0,.728-pelvisY,0);neck.add(head.finish('Каптур і різьблена маска'));
  const scale=[1.06,1.0,1.04,.99,1.08][id];root.scale.setScalar(scale);
  return {root,lean,neck,pelvisY};
 }
 const guards=Array.from({length:5},(_,i)=>guard(i));
 const clamp=x=>Math.min(1,Math.max(0,x)),smo=x=>{x=clamp(x);return x*x*(3-2*x)};
 function update(_local,S){
  group.visible=S.clip==='cast';if(!group.visible)return;
  const list=S.enemies||[], hit=castImpact(S), phase=S.phase||0;
  for(let i=0;i<guards.length;i++){
   const {root,lean,neck,pelvisY}=guards[i],f=list[i];root.visible=Boolean(f);if(!f)continue;
   const heading=f.look??0, breath=Math.sin(phase*TAU+i*1.54);
   let flinch=0,recovery=0,localX=0,localZ=0;
   if(hit.contact&&hit.age>0&&hit.affected.some(e=>e.id===f.id)){
    const dx=f.x-hit.center[0],dz=f.z-hit.center[1],dist=Math.hypot(dx,dz)||1;
    const gain=.62+.38*(1-clamp(dist/hit.radius));
    const age=hit.age-Math.min(.008,.0035*dist);
    flinch=gain*smo(age/.045)*(1-smo((age-.052)/.225));
    recovery=gain*.18*smo((age-.126)/.062)*(1-smo((age-.188)/.107));
    const sin=Math.sin(heading),cos=Math.cos(heading);
    localX=(cos*dx-sin*dz)/dist;localZ=(sin*dx+cos*dz)/dist;
   }
   root.position.set(f.x,0,f.z);root.rotation.y=heading;lean.rotation.order='YXZ';
   // Twist above the hips; no drifting, foot bounce, hit points or battle state.
   const tilt=flinch-recovery;
   lean.rotation.x=.034*breath + (.16+.275*localZ)*tilt;
   lean.rotation.z=.017*Math.cos(phase*TAU+i) - .32*localX*tilt;
   lean.rotation.y=-.14*localX*flinch;
   lean.position.y=pelvisY+.006*breath-.025*flinch;
   neck.rotation.set(.027*breath-.22*flinch,Math.sin(phase*TAU+i*.7)*.055-.17*localX*flinch,-.14*localX*flinch);
  }
 }
 return update;
}
