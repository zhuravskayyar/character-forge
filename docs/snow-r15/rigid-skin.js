/* Snow Maiden R15: bake per-rank rigid skin buffers once; upload only bone poses. */
;(() => {
 'use strict';
 const isOff=new URLSearchParams(location.search).get('voxelPerf')==='0';
 if(isOff)return;
 const stress=new URLSearchParams(location.search).get('voxelStress')==='20000';
 // SNOW_RIGID_EXACT_R4: preserve original part cubes, pigments and layout.
 const exactSnow=()=>id==='snigur'&&('7.0.2-walk-r3'===viewer?.model?.meta?.version);
 const hexKey=(x,y,z)=>Math.round(x*1e5)+':'+Math.round(y*1e5)+':'+Math.round(z*1e5);
 const faces=[
  [0,1,[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],
  [0,-1,[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],
  [1,1,[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
  [1,-1,[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],
  [2,1,[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],
  [2,-1,[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]
 ];
 function splitStress(parts){
  if(!stress||parts.length>=20000)return parts;
  let remaining=Math.ceil((20000-parts.length)/7);
  const out=[];
  for(const p of parts){
   if(!remaining||Math.min(...p.s)<.015||p.em){out.push(p);continue;}
   remaining--;for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const t=p.mat.slice(),s=p.s.map(v=>v*.5);
    t[12]+=x*s[0]*.5;t[13]+=y*s[1]*.5;t[14]+=z*s[2]*.5;
    out.push({...p,s,mat:t,_subCell:true});
   }
  }
  return out;
 }
 function family(p){
  const [a,b,c]=p.s,uniform=Math.abs(a-b)<1e-7&&Math.abs(a-c)<1e-7;
  return uniform?a.toFixed(6):null;
 }
 function emit(T,parts,bones,exact=false){
  const maps=new Map(),tmp=new T.Color(),groups=new Map();
  for(const p of exact?[]:parts){
   const f=family(p);if(!f)continue;
   const k=p.ji+'/'+f+'/'+(p._subCell?1:0);
   let map=maps.get(k);if(!map)maps.set(k,map=new Set());
   map.add(hexKey(p.mat[12],p.mat[13],p.mat[14]));
  }
  function baked(p,rec){
   const x=p.mat[12],y=p.mat[13],z=p.mat[14],center=[x,y,z],g=family(p);
   const map=g&&maps.get(p.ji+'/'+g+'/'+(p._subCell?1:0));
   // Explicit normalized voxel sizes are deliberately 1.013*cell for seam
   // coverage. Only drop a full face if a same-bone, same-size cell covers it.
   const logical=p._subCell?p.s[0]:p.s[0]/1.013;
   tmp.setRGB(...p.col,T.SRGBColorSpace);
   for(const [axis,sign,corner] of faces){
    const visible=!map||![p.s[0],logical].some(dist=>{
     const v=center.slice();v[axis]+=dist*sign;return map.has(hexKey(...v));
    });
    if(!visible)continue;
    const i=rec.p.length/3,normal=[0,0,0];normal[axis]=sign;
    for(const c of corner){
     for(let q=0;q<3;q++){rec.p.push(center[q]+c[q]*p.s[q]*.5);rec.n.push(normal[q]);}
     rec.c.push(tmp.r,tmp.g,tmp.b);
     rec.bi.push(p.ji,0,0,0);rec.bw.push(1,0,0,0);
    }
    rec.i.push(i,i+1,i+2,i,i+2,i+3);
   }
  }
  for(const p of parts){
   const k=p.em?1:0;
   let r=groups.get(k);if(!r)groups.set(k,r={p:[],n:[],c:[],bi:[],bw:[],i:[]});
   baked(p,r);
  }
  return [...groups].map(([glow,r])=>{
   const g=new T.BufferGeometry();
   for(const [n,v,s] of [['position',r.p,3],['normal',r.n,3],['color',r.c,3],['skinWeight',r.bw,4]])
    g.setAttribute(n,new T.Float32BufferAttribute(v,s));
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(r.bi,4));
   g.setIndex(r.i);
   return {g,glow,triangles:r.i.length/3};
  });
 }
 window.forgeSnowSkinEligible=()=>typeof id!=='undefined'&&exactSnow();
 window.createForgeSnowSkin=function(T,root,mask){
  const meshes=[],masks=[],geos=[];
  const isSnow=exactSnow(),lite=!!window.forgeGraphicsInfo?.().software&&!isSnow;
  // There are no body shadow casters on this hare path. Per-vertex lighting
  // is substantially cheaper in software while keeping pigment and mesh.
  const Material=lite?T.MeshLambertMaterial:T.MeshStandardMaterial;
  const isGoats=id==='goats',isCray=id==='crayfish',river=!!(isCray&&viewer?.model?.meta?.riverWard),riverEnergy={value:0};
  const surface=lite?{vertexColors:true}:{vertexColors:true,roughness:river?.68:isCray?.74:.92,metalness:river?.08:isCray?.055:0};
  const solidMat=new Material(surface);
  const glowMat=new Material({...surface,emissive:isSnow?0:0x142a19,emissiveIntensity:isSnow?1.05:.75});
  const maskMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:T.DoubleSide});
  const qMaskClip={value:0};
  // Standard skinning fetches four matrices, but each voxel has precisely
  // one owning joint. Preserve the standard lighting with one matrix fetch.
  const isFrog=id==='frog',phaseValue={value:0};
  for(const mat of [solidMat,glowMat,maskMat]){
   mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <skinbase_vertex>',[
     '#ifdef USE_SKINNING',
     'mat4 boneMatX = getBoneMatrix( skinIndex.x );',
     'mat4 boneMatY = mat4( 0.0 );',
     'mat4 boneMatZ = mat4( 0.0 );',
     'mat4 boneMatW = mat4( 0.0 );',
     '#endif'
    ].join('\n'));
    // The full-screen outline uses a depthless mask. Clip only submerged Cray silhouette
    // fragments in the Q emergence/entry; the above-soil hull keeps its normal black outline.
    if(isSnow&&mat===glowMat){
     shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance += diffuseColor.rgb * 1.05;\n#endif');
    }
    if(isCray&&mat===maskMat){
     shader.uniforms.forgeCrayQMaskClip=qMaskClip;
     shader.vertexShader='varying float vCrayMaskWorldY;\n'+shader.vertexShader.replace('#include <project_vertex>',
      'vCrayMaskWorldY=(modelMatrix*vec4(transformed,1.0)).y;\n#include <project_vertex>');
     shader.fragmentShader='varying float vCrayMaskWorldY; uniform float forgeCrayQMaskClip;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(forgeCrayQMaskClip>0.5&&vCrayMaskWorldY<0.022)discard;');
    }
    if(river&&mat===solidMat){
     shader.uniforms.forgeCrayRiverEnergy=riverEnergy;
     shader.fragmentShader='uniform float forgeCrayRiverEnergy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
      '#ifdef USE_COLOR',
      // Isolate only the petrol-green tips of the carved seams in the existing color buffer.
      'float petrol = smoothstep(0.022,0.082,vColor.g-vColor.r) * smoothstep(0.024,0.068,vColor.b) * (1.0-smoothstep(0.04,0.102,vColor.g-vColor.b));',
      'outgoingLight += petrol*vec3(0.024,0.093,0.087)*forgeCrayRiverEnergy;',
      '#endif',
      '#include <opaque_fragment>'
     ].join('\n'));
    }
    if(isFrog){
     shader.uniforms.forgeFrogPhase=phaseValue;
     shader.vertexShader='varying vec3 vFrogCell;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvFrogCell=position;');
     shader.fragmentShader='varying vec3 vFrogCell; uniform float forgeFrogPhase;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(forgeFrogPhase>0.001){vec3 cell=floor(vFrogCell*35.0+0.07);float dust=fract(sin(dot(cell,vec3(57.51,13.43,93.63)))*43758.31);if(dust<forgeFrogPhase)discard;}');
    }
   };
   mat.customProgramCacheKey=()=>isSnow&&mat===glowMat?'forge-rigid-snow-pigment-emissive-r4':isFrog?'forge-rigid-frog-phase-v1':river&&mat===solidMat?'forge-rigid-cray-river-v1':isCray&&mat===maskMat?'forge-rigid-cray-q-mask-v20':'forge-rigid-one-bone-v2';
  }
  const radii=new Float32Array(viewer.J.length),point=new T.Vector3();
  for(const p of viewer.parts){
   if(!Number.isInteger(p.ji))continue;
   radii[p.ji]=Math.max(radii[p.ji],Math.hypot(
    Math.abs(p.mat[12])+p.s[0]/2,Math.abs(p.mat[13])+p.s[1]/2,Math.abs(p.mat[14])+p.s[2]/2));
  }
  function bounds(camera,w,h){
   let xmin=1,ymin=1,xmax=-1,ymax=-1;
   const P=camera.projectionMatrix.elements;
   for(let j=0;j<bones.length;j++)if(radii[j]&&viewer.W[j]){
    const W=viewer.W[j],r=radii[j];
    if(isGoats&&(Math.abs(W[0])+Math.abs(W[1])+Math.abs(W[2])<.015))continue;
    point.set(W[12],W[13],W[14]).applyMatrix4(camera.matrixWorldInverse);
    const depth=-point.z,near=depth-r;
    if(near<=camera.near)return null;
    const px=point.x*P[0]/depth,py=point.y*P[5]/depth;
    const rx=P[0]*r/near*(1+Math.abs(point.x)/depth),ry=P[5]*r/near*(1+Math.abs(point.y)/depth);
    xmin=Math.min(xmin,px-rx);xmax=Math.max(xmax,px+rx);ymin=Math.min(ymin,py-ry);ymax=Math.max(ymax,py+ry);
   }
   const x0=Math.max(0,Math.floor((xmin+1)*w/2)-5),y0=Math.max(0,Math.floor((ymin+1)*h/2)-5);
   const x1=Math.min(w,Math.ceil((xmax+1)*w/2)+5),y1=Math.min(h,Math.ceil((ymax+1)*h/2)+5);
   return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null;
  }
  const neutral=new T.Matrix4(),b=new T.Bone(),bones=viewer.J.map(()=>new T.Bone());
  for(const bone of bones){b.add(bone);bone.matrixAutoUpdate=false;}
  // Both passes use the same GPU bone texture and immutable vertex buffers.
  const skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  skeleton.computeBoneTexture();
  const values=new Map();let rank=0,stats={mode:'rigid-skin',input:0,triangles:0,bones:bones.length,stress};
  const grouped=(isFrog||isCray||isGoats||isSnow)&&!stress,valid=p=>Number.isInteger(p.ji);
  const common=grouped?viewer.parts.filter(p=>valid(p)&&p.st[0]===1&&p.st[1]===3):[];
  let shared=null,disposed=false,idle=0,timer=false;
  function turnOff(){for(const o of meshes)o.visible=false;for(const o of masks)o.visible=false;}
  function build(parts){
   const baked=emit(T,parts,bones,isSnow),o={input:parts.length,triangles:baked.reduce((n,x)=>n+x.triangles,0)};
   o.pairs=baked.map(({g,glow})=>{
    const main=new T.SkinnedMesh(g,glow?glowMat:solidMat),outer=new T.SkinnedMesh(g,maskMat);
    for(const m of [main,outer]){
     m.bind(skeleton,neutral);m.bindMode='detached';m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;
    }
    main.receiveShadow=!glow&&!lite;root.add(main);mask.add(outer);
    geos.push(g);meshes.push(main);masks.push(outer);return [main,outer];
   });
   return o;
  }
  function prepare(next){
   if(values.has(next))return;
   if(!grouped){
    values.set(next,build(splitStress(viewer.parts.filter(x=>valid(x)&&x.st[0]<=next&&next<=x.st[1]))));
    return;
   }
   if(!shared)shared=build(common);
   const detail=build(viewer.parts.filter(x=>valid(x)&&!(x.st[0]===1&&x.st[1]===3)&&x.st[0]<=next&&next<=x.st[1]));
   values.set(next,{pairs:shared.pairs.concat(detail.pairs),input:shared.input+detail.input,triangles:shared.triangles+detail.triangles});
  }
  function activate(next){
   turnOff();prepare(next);
   const o=values.get(next);
   rank=next;stats={...stats,exactSilhouette:isSnow,input:o.input,triangles:o.triangles,shared:grouped?common.length:null};
  }
  function warmRanks(){
   if(disposed||idle||!grouped||!['frog','crayfish','goats','snigur'].includes(id)||clip!=='idle')return;
   const next=[2,3].find(n=>!values.has(n));if(!next)return;
   const fn=()=>{
    idle=0;
    if(disposed||!['frog','crayfish','goats','snigur'].includes(id)||clip!=='idle')return;
    prepare(next);
   };
   timer=!window.requestIdleCallback;
   idle=timer?window.setTimeout(fn,96):window.requestIdleCallback(fn,{timeout:850});
  }
  function frame(next,vis=true,phase=0){
   phaseValue.value=phase;
   if(isCray)qMaskClip.value=clip==='cast'&&window.craySandQA?.timing().reach?1:0;
   if(river){
    const t=Number.isFinite(clock)?clock:0,a=((attackIndex||0)%3+3)%3,k=[.40,.38,.56][a];
    // One subdued push of light from the shell, not a blinking outline or emissive haze.
    const ramp=(x,lo,hi)=>{let u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u);};
    riverEnergy.value=.24+(clip==='attack'?.58*ramp(t,k-.14,k-.02)*(1-ramp(t,k+.035,k+.19)):0);
   }
   if(next!==rank)activate(next);
   const pairs=values.get(next).pairs;
   for(const [main,outer] of pairs){main.visible=outer.visible=vis;}
   if(grouped)warmRanks();
   if(!vis)return;
   for(let i=0;i<bones.length;i++){
    if(!viewer.W[i])continue;
    bones[i].matrixWorld.fromArray(viewer.W[i]);
   }
  }
  frame(1);
  return {frame,bounds,stats:()=>({...stats,prepared:[...values.keys()]}),dispose(){
   disposed=true;if(idle){if(timer)clearTimeout(idle);else window.cancelIdleCallback?.(idle);}
   for(const x of meshes)root.remove(x);for(const x of masks)mask.remove(x);
   for(const g of geos)g.dispose();for(const m of [solidMat,glowMat,maskMat])m.dispose();
   skeleton.dispose();
  }};
 };
})();
