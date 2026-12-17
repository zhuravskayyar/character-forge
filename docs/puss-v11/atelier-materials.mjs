/* Atelier V6: stylized studio PBR on the existing instanced voxel rig.
   Smoothed micro-relief is separate from the deliberately sharp voxel silhouette. */
const presets={
 felt:{rough:.89,metal:0,env:.48,grain:.11,bump:.00083},
 cloth:{rough:.77,metal:0,env:.58,grain:.12,bump:.00098},
 velvet:{rough:.84,metal:0,env:.45,grain:.13,bump:.00058},
 braid:{rough:.60,metal:.14,env:.65,grain:.16,bump:.00104},
 leather:{rough:.41,metal:.02,env:.72,grain:.19,bump:.00079},
 fur:{rough:.91,metal:0,env:.48,grain:.13,bump:.00083},
 gold:{rough:.29,metal:.72,env:.95,grain:.13,bump:.00019},
 steel:{rough:.23,metal:.83,env:1.04,grain:.15,bump:.00055},
 enamel:{rough:.31,metal:0,env:.71,grain:.07,bump:0},
 wood:{rough:.76,metal:0,env:.38,grain:.19,bump:.00087},
};
const metals=new Set(['#bf8f4d','#efcb82','#c58d50','#cfa45a','#d7ad62','#ab794d']);
const piping=new Set(['#b39261','#bd9c6a','#ab8b60','#c2a277','#d9b677','#efcb82']);
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
export function atelierProfile(p){
 const j=p.j,col=p.col.toLowerCase();
 if(j==='Rapier'){
  if(col==='#b6c0c4'||col==='#eaf0e8')return 'steel';
  return col==='#502a38'?'leather':'gold';
 }
 // Woven gilt trim is fabric, not lacquer or a solid metal plate.
 if((j==='Cape'||j==='CapeHem'||j==='Tails'||j==='Hat'||j==='ForeL')&&piping.has(col))return 'braid';
 if(metals.has(col))return 'gold';
 if(j==='Head'&&['#e97b20','#ffc252','#25202b'].includes(col))return 'enamel';
 if(/^(Head|Ear|Paw|Tail[0-9])/.test(j))return 'fur';
 if(/^(Boot|Shin)/.test(j)||j==='Hip'&&['#752d43','#502a38'].includes(col))return 'leather';
 if(j==='Hat')return 'felt';
 if(j==='Cape'||j==='CapeHem')return 'velvet';
 if(j==='Quill'||j==='Vane')return 'fur';
 return 'cloth';
}
const varyBase='varying vec3 vAtelierPosition;\nvarying vec3 vAtelierBox;\nvarying vec3 vAtelierFace;\n';
const noise=`
float atelierHash(vec3 c){
 c=fract(c*vec3(.10319,.1031,.0973));
 c+=dot(c,c.yxz+19.19);
 return fract((c.x+c.y)*c.z);
}
float atelierNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(atelierHash(vec3(i,0.)),atelierHash(vec3(i+vec2(1.,0.),0.)),f.x),
  mix(atelierHash(vec3(i+vec2(0.,1.),0.)),atelierHash(vec3(i+vec2(1.,1.),0.)),f.x),f.y);
}
float atelierWave(float x){
 return sin(x)*(1.-smoothstep(.65,2.4,fwidth(x)));
}
vec2 atelierSlice(vec3 p){
 vec3 ax=abs(vAtelierFace);
 return ax.x>.5?p.zy:(ax.y>.5?p.xz:p.xy);
}
vec3 atelierRelief(vec3 n,float h){
 vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
 vec3 a=cross(sy,n),b=cross(n,sx);
 float d=dot(sx,a);
 vec3 gradient=sign(d)*(dFdx(h)*a+dFdy(h)*b)/max(abs(d),1e-8);
 return normalize(n-gradient/max(1.,2.8*length(gradient)));
}
`;
const patterns={
 fur:`float nap=atelierNoise(uv*vec2(58.,19.))-.5;
  float lock=atelierNoise((uv+vec2(3.2,0.))*vec2(22.,8.))-.5;
  relief=nap+.55*lock;craft=.22*nap+.22*lock;`,
 felt:`float nap=atelierNoise(uv*62.)-.5, dye=atelierNoise(uv*14.)-.5;
  relief=nap;craft=.16*nap+.22*dye;`,
 cloth:`vec2 g=uv*vec2(152.,146.);float w=atelierWave(g.x)*atelierWave(g.y);
  float slub=atelierNoise(uv*vec2(19.,33.))-.5;
  relief=.29*w+.45*slub;craft=.089*w+.14*slub;`,
 velvet:`float cord=atelierWave(uv.x*193.);float nap=atelierNoise(uv*vec2(44.,13.))-.5;
  relief=.39*cord+.37*nap;craft=.082*cord+.27*nap;`,
 braid:`vec2 g=uv*vec2(192.,150.);float w=atelierWave(g.x+g.y+.6*sin(g.y*.5));
  relief=.54*w;craft=.095*w;`,
 leather:`float grain=atelierNoise(uv*vec2(34.,52.))-.5;float pore=atelierNoise(uv*104.)-.5;
  float crease=atelierWave(uv.y*123.+grain*3.);
  relief=.53*pore+.33*grain+.14*crease;craft=.14*pore+.20*grain+.044*crease;`,
 wood:`float fibre=atelierNoise(uv*vec2(94.,12.))-.5;
  relief=fibre;craft=.30*fibre;`,
 gold:`float burnish=atelierNoise(uv*vec2(78.,37.))-.5;
  relief=burnish;craft=.108*burnish;`,
 steel:`vec3 ax=abs(vAtelierFace);float across=ax.x>.5?p.y:p.x;
  float lines=atelierWave(across*1180.+sin(p.z*54.)*.24);
  float coarse=atelierWave(across*430.);float drag=atelierNoise(vec2(across*196.,p.z*8.))-.5;
  float bevel=smoothstep(.22,.50,ax.x>.5?abs(vAtelierBox.y):abs(vAtelierBox.x));
  relief=.35*lines+.38*drag;craft=.048*lines+.038*coarse+.094*drag+.078*bevel;`,
 enamel:`craft=.033*(atelierNoise(uv*42.)-.5);`,
};
// Layered, directional strip lights rather than a single white sheen for all surfaces.
// Cloth/rim terms are deliberately subtle ahead of renderer tone mapping.
const reflection={
 felt:'outgoingLight += diffuseColor.rgb*(.17*coolRim+.22*warmRim);',
 cloth:'outgoingLight += (.13*coolRim*vec3(.30,.54,.56)+.092*warmRim*vec3(.68,.42,.28))*sqrt(diffuseColor.rgb);',
 velvet:`vec3 napColor=sqrt(clamp(diffuseColor.rgb,vec3(0.),vec3(1.)));
  outgoingLight += napColor*(vec3(.37,.58,.67)*.31*coolRim+vec3(.71,.34,.23)*.26*warmRim);
  outgoingLight += napColor*vec3(.44,.40,.55)*.079*smoothstep(.16,.76,rim);`,
 braid:'outgoingLight += sqrt(diffuseColor.rgb)*(.075*hotStrip+.10*warmRim);',
 fur:'outgoingLight += sqrt(diffuseColor.rgb)*(vec3(.30,.52,.62)*.19*coolRim+vec3(.67,.47,.29)*.16*warmRim);',
 leather:'outgoingLight += vec3(.54,.27,.15)*(.07*warmRim+.102*hotStrip*hotStrip)+vec3(.24,.38,.55)*.045*coolRim;',
 wood:'outgoingLight += diffuseColor.rgb*.13*rim;',
 gold:`outgoingLight += vec3(.84,.43,.105)*(.035+.22*hotStrip+.093*warmRim);
  outgoingLight += vec3(.48,.52,.40)*(.09*coolStrip+.058*coolRim);`,
 steel:`float axisCross=abs(dot(vAtelierLong,reflectAxis));
  float band=1.-smoothstep(.15,.82,axisCross);
  float edge=smoothstep(.22,.49,abs(vAtelierFace.x)>.5?abs(vAtelierBox.y):abs(vAtelierBox.x));
  outgoingLight += vec3(.53,.73,.96)*(.027+.34*coolStrip*mix(.48,1.,band)+.109*coolRim+.056*edge);
  outgoingLight += vec3(.90,.73,.55)*(.105*hotStrip+.016*warmRim);`,
 enamel:'outgoingLight += vec3(.93,.65,.31)*(.16*hotStrip*hotStrip+.037*warmRim);',
};
export function makeAtelierMaterial(THREE,{color,profile='cloth',em=0}){
 const style=presets[profile]??presets.cloth;
 const mat=new THREE.MeshStandardMaterial({color,roughness:style.rough,metalness:style.metal,envMapIntensity:style.env,
  emissive:color,emissiveIntensity:Number(em)*.12+(profile==='steel'?.023:profile==='gold'?.012:0)});
 const steel=profile==='steel',vary=varyBase+(steel?'varying vec3 vAtelierLong;\n':'');
 mat.userData.atelier=profile;
 mat.customProgramCacheKey=()=> 'atelier-v6/'+profile;
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+vary).replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 atelierSize=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
   ${steel?'vec4 atelierLong=vec4(0.,0.,1.,0.);':''}
   #ifdef USE_INSTANCING
    atelierSize*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    ${steel?'atelierLong=instanceMatrix*atelierLong;':''}
   #endif
   float atelierSeed=dot(atelierSize,vec3(3.71,7.19,1.77));
   vAtelierPosition=transformed*atelierSize+vec3(atelierSeed*.89,atelierSeed*1.16,atelierSeed*.62);
   vAtelierBox=position;vAtelierFace=normal;
   ${steel?'vAtelierLong=normalize((modelViewMatrix*atelierLong).xyz);':''}
  `);
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>','#include <common>\n'+vary+noise+`
    vec2 atelierCraft(vec3 p){vec2 uv=atelierSlice(p);float craft=0.,relief=0.; ${patterns[profile]??patterns.cloth} return vec2(craft,relief);}
   `)
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 atelierGrain=atelierCraft(vAtelierPosition);
    float atelierCraftShade=atelierGrain.x;
    diffuseColor.rgb *= 1.+atelierCraftShade;
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor-atelierCraftShade*.58,.15,1.);
   `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    ${style.bump?'normal=atelierRelief(normal,atelierGrain.y*'+style.bump.toFixed(5)+');':''}
   `)
   .replace('#include <opaque_fragment>',`
    {
     vec3 atelierEye=normalize(vViewPosition);
     float facing=clamp(dot(nonPerturbedNormal,atelierEye),0.,1.);
     float rim=1.-facing;rim=rim*rim;
     float coolRim=rim*smoothstep(-.42,.66,-nonPerturbedNormal.x+.21*nonPerturbedNormal.y);
     float warmRim=rim*smoothstep(-.40,.67,nonPerturbedNormal.x-.14*nonPerturbedNormal.y);
     vec3 reflectAxis=reflect(-atelierEye,normal);
     float cs=max(0.,1.-1.65*abs(reflectAxis.x+.31));
     float hs=max(0.,1.-2.15*abs(reflectAxis.x-.57));
     float coolStrip=cs*cs*cs*smoothstep(-.32,.66,reflectAxis.z);
     float hotStrip=hs*hs*hs*smoothstep(-.21,.77,reflectAxis.y);
     ${reflection[profile]??reflection.cloth}
    }
    #include <opaque_fragment>
   `);
 };
 return mat;
}
// Generated softboxes: broad cool key, warm strip and neutral overhead reflection.
// Kept separate from the scene backdrop so the stage still reads as dark.
export function makeAtelierEnvironment(THREE){
 const w=256,h=128,a=new Uint8Array(w*h*4);
 const gauss=(t,m,s)=>Math.exp(-(((t-m)/s)**2));
 const angular=(u,c)=>Math.min(Math.abs(u-c),1-Math.abs(u-c));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=(y*w+x)*4;
  const key=gauss(angular(u,.23),0,.072)*gauss(v,.67,.15),white=gauss(angular(u,.58),0,.17)*gauss(v,.80,.076),
        amber=gauss(angular(u,.79),0,.040)*gauss(v,.57,.212),fill=gauss(v,.60,.27)*.11;
  a[i]=Math.round(255*clamp(.17+fill+.49*key+.64*white+.68*amber));
  a[i+1]=Math.round(255*clamp(.19+fill+.64*key+.63*white+.46*amber));
  a[i+2]=Math.round(255*clamp(.22+fill+.73*key+.60*white+.25*amber));a[i+3]=255;
 }
 const tex=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.UnsignedByteType);
 tex.colorSpace=THREE.SRGBColorSpace;tex.mapping=THREE.EquirectangularReflectionMapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;
 return tex;
}
// Canvas keeps the hue and directional face response, without adding texture draws to
// every voxel. Glints are bounded; steel, gold, embossed leather and velvet stay distinct.
const srgb=v=>Math.round(255*clamp(v<.0031308?v*12.92:1.055*v**.4166667-.055));
export function atelierFaceColor(color,profile,front,upper,glint,seed,kick=0,impactTint=[.50,.65,.76]){
 const m=presets[profile]??presets.cloth,light=clamp(glint),top=clamp(upper),key=clamp(front);
 const base=.496+.449*key+.211*top+m.grain*(seed-.5);
 const r=color.r,g=color.g,b=color.b,kickAmount=clamp(kick,0,1.4);
 const cool=.25+.75*top, warm=1-.58*top;
 let er=.014*warm,eg=.012,eb=.014*cool;
 if(profile==='steel'){
  const core=.072+.44*light, warmStrip=.046*warm*light;
  er=.55*core+warmStrip;eg=.82*core+.61*warmStrip;eb=core+.28*warmStrip;
 }else if(profile==='gold'){
  const core=.069+.299*light, spill=.032*cool;er=core+.49*spill;eg=.59*core+.62*spill;eb=.225*core+spill;
 }else if(profile==='leather'){
  const core=.013+.195*light**.86;
  er=core*warm;eg=.51*core+.014*cool;eb=.38*core+.021*cool;
 }else if(profile==='velvet'){
  const edge=(1-key)*(.019+.082*(1-light));
  er=.66*edge*warm* Math.sqrt(r);eg=.71*edge* Math.sqrt(g);eb=edge*cool* Math.sqrt(b);
 }else if(profile==='enamel'){
  const h=.125*light*light;er=h;eg=.69*h;eb=.42*h;
 }else if(profile==='braid'){
  const h=.013+.044*light;er=h;eg=.72*h;eb=.44*h;
 }
 return [srgb(r*base+er+kickAmount*impactTint[0]*(.15+.52*r)),
  srgb(g*base+eg+kickAmount*impactTint[1]*(.15+.52*g)),
  srgb(b*base+eb+kickAmount*impactTint[2]*(.15+.52*b))];
}
