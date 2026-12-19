/*
 * Portal membrane for the WebGL preview. The square is only a raster proxy:
 * each pixel traces into a tapered, stepped square shaft, with different
 * parallax on the carved wall, drifting matter, and submerged bottom.
 * No object animation or gameplay state is mutated.
 */
const profiles=[
 // deepest ink, shadow in wet moss, current, tiny glint
 [0x030907,0x263e23,0x6a9c46,0xd1d68c],
 [0x030b0c,0x123e37,0x429d73,0x95c998],
 [0x02070a,0x092e32,0x399a87,0x9de8b0],
];
const vertexShader=`
 varying vec2 vAperture;
 varying vec3 vView;
 void main(){
   vec4 wp=modelMatrix*vec4(position,1.0);
   vec3 look=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):cameraPosition-wp.xyz;
   // Work in the stage frame, not screen coordinates. An orbit really changes
   // which interior walls the viewer can see, even with an orthographic camera.
   vView=vec3(dot(look,normalize(modelMatrix[0].xyz)),
              dot(look,normalize(modelMatrix[1].xyz)),
              dot(look,normalize(modelMatrix[2].xyz)));
   vAperture=position.xz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
 }
`;
const fragmentShader=`
 uniform float uPhase,uOpen,uStrength,uSeed,uRank,uRole;
 uniform vec3 uInk,uMoss,uCurrent,uGlint;
 varying vec2 vAperture;
 varying vec3 vView;

 float hash(vec2 p) {
   vec3 q=fract(vec3(p.xyx)*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 float sqr(vec2 p){return max(abs(p.x),abs(p.y));}
 float warmShaft(float d){
   // A narrow mouth, then a short bevel and two stair steps into the void.
   return 1.-.104*smoothstep(.02,.19,d)-.168*smoothstep(.25,.48,d)-.154*smoothstep(.61,.85,d)-.09*d;
 }
 float weave(vec2 p,float r,float d,float travel,float theta){
   // Strands of dye run along the walls. The phased, distorted radial
   // coordinate actually moves toward or away from the aperture center.
   float j=noise(vec2(theta*3.1+uSeed,r*8.-travel*3.3+d*4.4));
   float sliver=abs(sin(theta*(3.+uRank)+r*8.+sin(2.*theta)*.75+(j-.5)*1.25-d*3.4));
   float thread=1.-smoothstep(.055,.20,sliver);
   float mass=.51+.49*sin(r*18.+travel-d*8.+j*3.1+theta*.6);
   return thread*(.27+.73*pow(mass,2.0))*(.50+.50*j);
 }
 void main(){
   // Cast a bounded ray down into the shaft. With shallow view angles the
   // approaching wall occludes the deep bottom instead of stretching it.
   vec2 p=vAperture;
   float edge=sqr(p);
   float a=(1.-smoothstep(.945,.999,edge))*smoothstep(.026,.12,uOpen);
   if(a<.013)discard;
   vec2 slope=-vView.xz/max(abs(vView.y),.24*length(vView));
   slope *= .49;
   float len=length(slope); slope *= min(1.,.98/max(len,.001));
   float d=1.0, old=.035;
   float first=0.;
   for(int i=1;i<=7;i++){
     float layer=float(i)*.143;
     vec2 q=p+slope*layer;
     float f=sqr(q)-warmShaft(layer),g=sqr(p+slope*old)-warmShaft(old);
     if(first<.5 && f>=0.){
       d=mix(old,layer,clamp(-g/max(.001,f-g),0.,1.));
       first=1.;
     }
     old=layer;
   }
   vec2 q=p+slope*d;
   float theta=atan(q.y,q.x+0.00001);
   float r=length(q);
   float realGate=step(.5,abs(uRole)), pace=mix(.19,1.,realGate);
   float travel=uPhase*mix(7.,23.,realGate)*pace*(-uRole+(1.-realGate)*.38)+uSeed*2.7;
   float lint=noise(q*9.5+vec2(d*4.1,uSeed+.51*d));
   float fine=noise(q*22.+vec2(uSeed*3.7,d*7.));
   float layerId=d*5.2+.22*lint;
   float terraces=1.-smoothstep(.024,.135,abs(fract(layerId)-.5));
   float brightness=max(0.,1.-d)*(.36+.52*pow(max(0.,1.-d),.88));
   float inner=weave(q,r,d,travel,theta)*brightness*(.32+.41*uStrength);
   vec2 shadeAt=p+slope*.78;
   float sheer=noise(shadeAt*11.+vec2(sin(theta*2.+d)*2.1,travel*.22));
   float under=weave(shadeAt,length(shadeAt),.78,travel*.82,atan(shadeAt.y,shadeAt.x+0.00001))*.22;
   float strata=(.23+.46*lint+.31*fine)*(.46+.54*terraces);
   float vein=mix(.19,.62,realGate)*(.49+.51*uStrength);
   float vignette=smoothstep(.15,.83,edge);
   // Upper wash curls faster than the shaft walls while remaining submerged.
   // Short broken arcs, not a whole bright moving ring. Active openings pull
   // these patches into (or blow them out from) the dark core.
   vec2 skimAt=p+slope*.19;
   float rad=length(skimAt),arc=atan(skimAt.y,skimAt.x+0.00001);
   float twine=rad*15.+travel*.76+1.86*sin(arc*2.+rad*4.)+.45*lint;
   float arcCut=smoothstep(.45,.84,noise(vec2(arc*2.9+uSeed,rad*5.+travel*.18)));
   float shimmer=pow(max(0.,cos(twine)),8.)*arcCut*smoothstep(.20,.64,rad)*(1.-smoothstep(.72,1.18,rad));

   float grit=brightness*(.29+.48*vignette)*strata;
   vec3 ink=uInk+uMoss*(.07+.15*sheer+(1.-first)*under*.20);
   ink+=uMoss*grit*vein+uCurrent*inner*vein;
   ink+=uGlint*pow(max(0.,inner),2.8)*.16;
   ink+=uCurrent*shimmer*(.04+realGate*.19*uStrength);
   ink+=uGlint*shimmer*shimmer*realGate*uStrength*.025;
   // Roots climb square walls and merge into dark grain, following the signed flow.
   vec2 rootAt=abs(p+slope*.41);
   float side=max(rootAt.x,rootAt.y), along=min(rootAt.x,rootAt.y);
   float stemPhase=along*25.4+floor(side*8.+.18*lint)*1.13+uSeed;
   float march=sin(side*23.+travel*.85+stemPhase*.62);
   float root=(1.-smoothstep(.035,.19,abs(sin(stemPhase))))*
      smoothstep(.44,.67,side)*(1.-smoothstep(.89,.97,side));
   float fork=pow(1.-abs(sin(stemPhase+(side-.67)*11.)),9.)*root;
   ink+=uCurrent*(root*.51+fork*.42)*smoothstep(-.7,.73,march)*realGate*uStrength;
   ink+=uGlint*fork*realGate*uStrength*.12;
   // One faint line of wet grit at the mouth, broken by the grain of bark;
   // unlike a highlight ring, corners remain recessed and quiet.
   float lip=(smoothstep(.76,.901,edge)-smoothstep(.913,.978,edge))*lint*strata;
   ink+=mix(uMoss,uCurrent,.3)*lip*(.16+.31*uStrength)*(.50+.50*realGate);
   gl_FragColor=vec4(ink,a);
   #include <colorspace_fragment>
 }
`;
const adj=(x,min,max)=>Math.max(min,Math.min(max,x));
const phaseOf=x=>Number.isFinite(+x)?+x:0;
export function createPortalMembrane(T,rank=1){
 const tier=adj(Math.round(+rank)||1,1,3);
 const [ink,moss,current,glint]=profiles[tier-1].map(hex=>new T.Color(hex));
 const uniforms={
   uInk:{value:ink},uMoss:{value:moss},uCurrent:{value:current},uGlint:{value:glint},
   uRank:{value:tier},uPhase:{value:0},uOpen:{value:0},uStrength:{value:0},uRole:{value:0},uSeed:{value:0},
 };
 const geometry=new T.PlaneGeometry(2,2);
 geometry.rotateX(-Math.PI/2);
 const material=new T.ShaderMaterial({
   vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false,
   toneMapped:false,side:T.DoubleSide,
 });
 const group=new T.Group();group.name='Зелене провалля · рухома глибина';group.visible=false;
 const proxy=new T.Mesh(geometry,material);proxy.name='Поверхня відсікання · квадрат';
 // Above the floor but below the carved rim and all character props.
 proxy.scale.set(.49,1,.49);proxy.position.y=.044;group.add(proxy);
 function update({phase=0,open=0,strength=0,kind='decoy',cycle=0}={}){
   const f=adj(phaseOf(open),0,1),p=phaseOf(phase);
   const role=kind==='entry'||kind==='ingress'||kind===-1?-1:kind==='exit'||kind==='egress'||kind===1?1:0;
   group.visible=f>.025;
   // Same monotone unfolding mask as the physical bevel; a ray-marched
   // square must never extend onto the grass during open/close.
   const t=adj(f/.82,0,1),span=Math.max(.027,t*t*(3-2*t));
   group.scale.set(span,1,span);
   uniforms.uPhase.value=p;
   uniforms.uOpen.value=f;
   uniforms.uStrength.value=adj(phaseOf(strength),0,1)*(role?1:.4);
   uniforms.uRole.value=role;
   // Focused flow changes across real casts, but is deterministic under scrub.
   uniforms.uSeed.value=((Math.trunc(phaseOf(cycle))*17%97+97)%97)*.079+tier*.348+(role+1)*.201;
 }
 return {group,update,dispose(){geometry.dispose();material.dispose();}};
}
