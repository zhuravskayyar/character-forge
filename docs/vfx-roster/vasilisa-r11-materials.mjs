// The active R11 preview lives in its own Three scene; the native R9 painters
// are deliberately kept for exports. Restyle the existing emitters here so the
// moving hand, real Firebird and the hit/burn events retain their exact timing.
const groundFragment = `
uniform vec3 uC;
uniform float uA,uR,uW,uD,uForgeSong,uForgePhase;
varying vec2 vUv;
void main(){
  vec2 p=2.0*(vUv-.5);
  float r=length(p);
  if(r>1.0) discard;
  float edge=(r-uR)/max(uW,.001);
  float base=uR<0.0?pow(1.0-r,1.6):exp(-edge*edge);
  if(uForgeSong<.5){gl_FragColor=uD>.5?vec4(uC,base*uA):vec4(uC*base*uA,1.);return;}
  float a=atan(p.y,p.x+.00001);
  float curl=sin(5.*a-3.4*r+.7*uForgePhase)+.42*sin(9.*a+7.*r-uForgePhase);
  float vein=.5+.5*cos(6.*a-8.*r+1.6*curl);
  float embers=pow(vein,3.);
  float bent=(r-uR-.065*curl)/max(.028,uW);
  float brokenEdge=r>.001?exp(-bent*bent):0.;
  float hearth=(.18+.82*pow(1.-r,1.6))*(.4+.6*embers)*(1.-smoothstep(.72,1.,r));
  float crest=uR<0.?hearth:brokenEdge*(.16+.84*embers);
  float light=mix(base,crest,uForgeSong);
  vec3 color=mix(uC,uC*mix(vec3(.82,.57,.67),vec3(1.15,1.04,.89),embers),uForgeSong);
  gl_FragColor=uD>.5?vec4(color,light*uA):vec4(color*light*uA,1.);
}`;

// A curling, split pennant around a bright tapered shaft. At distances where
// the stamp occupies just a few pixels, retain the native soft light kernel.
const hotFragment = `
varying vec3 vC;
varying float vA,vForgeSeed,vForgePx;
uniform float uForgeSong,uForgePhase,uForgeBird;
void main(){
  vec2 p=2.*(gl_PointCoord-.5); float r=length(p);
  if(r>=1.) discard;
  float original=pow(1.-r*r,2.2)*.75+.9*pow(1.-r,5.);
  if(uForgeSong<.5||vForgePx<=3.){gl_FragColor=vec4(vC*original,1.)*vA;return;}
  float angle=6.2831853*vForgeSeed+.14*sin(.9*uForgePhase+vForgeSeed*5.);
  float sn=sin(angle),cs=cos(angle); vec2 q=mat2(cs,-sn,sn,cs)*p;
  float t=clamp(.5+.5*q.y,0.,1.);
  float ridge=sin(3.14159*t)*(.12+.18*vForgeSeed);
  float x=q.x-ridge;
  float taper=pow(max(0.,sin(3.14159*t)),.85);
  float bladeWidth=.045+taper*mix(.24,.51,uForgeBird)*(1.12-.43*t);
  float barbPhase=t*(24.+uForgeBird*13.)-abs(x)*(12.+uForgeBird*8.)+step(0.,x)*1.3;
  float barbs=smoothstep(-.16,.60,sin(barbPhase));
  float bladeEdge=abs(x)/bladeWidth;
  float split=1.-uForgeBird*.79*smoothstep(.22,.91,bladeEdge)*(1.-barbs);
  float vane=(1.-smoothstep(.48,1.,bladeEdge))*taper*split;
  float shaft=exp(-x*x/.006)*smoothstep(.02,.23,t)*(1.-smoothstep(.65,.97,t));
  float charEdge=exp(-pow((bladeEdge-.82)*7.,2.))*taper*split;
  float lick=sin(21.*t-4.*vForgeSeed+uForgePhase*5.);
  float flame=exp(-pow((x-.10*lick)*8.,2.))*taper*(.78+.22*lick);
  float ink=mix(flame*.89+.70*shaft,vane*.78+.72*shaft+.18*charEdge,uForgeBird);
  float mixIn=uForgeSong*smoothstep(3.,11.,vForgePx);
  float heat=mix(original,ink*1.25,mixIn);
  vec3 coldTip=mix(vec3(.8,.33,.32),vec3(.86,.43,.70),uForgeBird);
  vec3 color=vC*mix(vec3(1.),mix(coldTip,vec3(1.13,1.04,.87),clamp(shaft*1.12+t*.28,0.,1.)),mixIn);
  gl_FragColor=vec4(color*heat,1.)*vA;
}`;
export function fitR11Materials(lab){
  const hero=lab.heroes?.[1]; if(!hero) return false;
  let scene=hero.holder; while(scene.parent) scene=scene.parent;
  const state=lab.st, phase={get value(){return state.t;}};
  const acting={get value(){return +(state.clip==='attack'||state.clip==='cast');}};
  const bird={get value(){return +(state.clip==='cast');}};
  let plume=0,ground=0;
  scene.traverse(obj=>{
    const m=obj.material;
    if(!m?.isShaderMaterial||m.userData.forgeR11Ink) return;
    if(obj.isPoints&&m.uniforms.uScale&&m.fragmentShader.includes('float core=')){
      // Stable variation uses staged buffer slot IDs, not camera coordinates,
      // frame time or a random seed that changes on a paused frame.
      const k=obj.geometry.getAttribute('aSize');
      const seeds=new Float32Array(k.count);
      for(let i=0;i<k.count;i++) seeds[i]=(i*.618033988749895)%1;
      obj.geometry.setAttribute('aForgeSeed',new k.constructor(seeds,1));
      m.vertexShader='varying float vForgeSeed,vForgePx; attribute float aForgeSeed;\n'+
        m.vertexShader.replace(/}\s*$/, 'vForgeSeed=aForgeSeed;vForgePx=gl_PointSize;}');
      m.fragmentShader=hotFragment; plume++;
    }else if(m.uniforms.uR&&m.uniforms.uW&&m.uniforms.uD&&m.fragmentShader.includes('uR<0.0')){
      m.fragmentShader=groundFragment; ground++;
    }else return;
    Object.assign(m.uniforms,{uForgeSong:acting,uForgePhase:phase,uForgeBird:bird});
    m.userData.forgeR11Ink=true;
    m.needsUpdate=true;
  });
  return {plume,ground};
}
const readyDeadline=typeof window==='undefined'?0:performance.now()+120000;
function whenReady(){
  const lab=window.__lab;
  if(window.__ready&&lab){
    const materials=fitR11Materials(lab);
    if(materials) lab.forgeVfxMaterials=materials;
  }else if(performance.now()<readyDeadline) requestAnimationFrame(whenReady);
}
if(typeof window!=='undefined') whenReady();
