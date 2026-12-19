/* Reference: Valve's Dragon Knight Breathe Fire demo. Original material,
 * from the Forge's existing jaw/range samples; presentation only. */
const pi=Math.PI,sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=sat(x);return x*x*(3-2*x);};
const vs=`
 attribute vec2 path;
 varying vec2 fPath;
 varying vec3 vLocal;
 uniform float tm;
 void main(){
    vLocal=position; fPath=path;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fs=`
 uniform float tm,gain,seed,layer;
 varying vec2 fPath;
 varying vec3 vLocal;
 float hash(vec2 p){return fract(sin(dot(p,vec2(57.31,211.735)))*17251.746);}
 float grain(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 void main(){
   float u=fPath.x,a=fPath.y;
   float x=u*11.-tm*(18.+layer*5.);
   float turn=3.*sin(a)+.9*cos(a*3.);
   float lower=grain(vec2(x,turn+seed));
   float rag=grain(vec2(x*2.7+.61*lower,a*5.7+seed+tm*.8));
   float coal=(.63*lower+.37*rag);
   float mass=smoothstep(.22,.72,coal+.18*sin(u*13.+a*2.+lower));
   float tear=smoothstep(.04,.16,u+lower*.09)*(1.-smoothstep(.72,.975,u+(rag-.48)*.24));
   float white=smoothstep(.46,.79,coal+.32*(1.-u)+.15*layer);
   vec3 hot=mix(vec3(.71,.055,.008),vec3(1.,.51,.068),.33+.67*mass);
   hot=mix(hot,vec3(1.,.92,.58),white*(.38+.48*layer));
   hot=mix(hot,vec3(.29,.089,.056),smoothstep(.78,.97,u)*(.71-.32*layer));
   float alpha=tear*gain*mass*(.44+.44*layer);
   gl_FragColor=vec4(hot,alpha);
   #include <colorspace_fragment>
 }`;
export function createDragonBreath(T,scene){
  const n=20,m=13,group=new T.Group();scene.add(group);group.name='Видих · об’ємний фронт вогню';
  function build(layer) {
    const pos=new Float32Array((n+1)*(m+1)*3),paths=new Float32Array((n+1)*(m+1)*2),idx=[];
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const c=i*(m+1)+j; paths[c*2]=i/n;paths[c*2+1]=j/m*2*pi;
      if(i<n&&j<m)idx.push(c,c+1,c+m+1,c+1,c+m+2,c+m+1);
    }
    const geo=new T.BufferGeometry(), attr=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',attr);geo.setAttribute('path',new T.BufferAttribute(paths,2));geo.setIndex(idx);
    const uniforms={tm:{value:0},gain:{value:0},seed:{value:0},layer:{value:layer}};
    const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,
      blending:layer>.5?T.AdditiveBlending:T.NormalBlending});
    mat.forceSinglePass=true;const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;
    mesh.renderOrder=25+layer;group.add(mesh);
    return {pos,geo,attr,mat,mesh,uniforms,layer};
  }
  const banks=Array.from({length:3},()=>[build(0),build(1)]);
  function update(packets,time,reduced=false){
    for(let k=0;k<banks.length;k++)for(const skin of banks[k]){
      const p=packets[k], l=skin.layer,{mesh,attr,pos,uniforms}=skin;
      mesh.visible=Boolean(p&&p.length>.04&&p.gain>.01&&(!reduced||l||k===0));
      if(!mesh.visible)continue;
      uniforms.tm.value=time;universals(p,uniforms);
      const {o,f,right,up,length,spread,age,seed}=p;
      const wave=smooth(age/.088),detach=smooth((age-.19)/.49), front=length;
      const back=l?front*detach*.48:front*detach*.32;
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
        const s=i/n,a=j/m*2*pi,index=(i*(m+1)+j)*3;
        const neck=.09+Math.pow(s,.76)*(.35+spread*.55);
        const hood=.40+.60*Math.max(0,Math.sin(pi*Math.pow(s,.63)))**.70;
        const drift=.19*s*s*Math.sin(10*s-time*7+k*1.71);
        const shear=.22*Math.sin(4*a-13*s+time*11+k)+.14*Math.sin(7*a+s*22-time*15);
        const r=neck*hood*(1+shear)*(l?.65:1.04)*(.75+.25*wave);
        const x=r*Math.cos(a)+drift;
        const y=r*Math.sin(a)*.59+.24*s*s+Math.sin(11*s-time*8)*r*.20;
        const z=back+(front-back)*s+.17*r*Math.sin(a*3+13*s-time*10);
        for(let q=0;q<3;q++)pos[index+q]=o[q]+f[q]*z+right[q]*x+up[q]*y;
      }
      attr.needsUpdate=true;
    }
  }
  function universals(p,u){u.gain.value=p.gain;u.seed.value=p.seed;}
  return {update,dispose(){group.removeFromParent();for(const b of banks)for(const e of b){e.geo.dispose();e.mat.dispose();}}};
}
if(typeof window!=='undefined')window.forgeDotaDragonBreath=createDragonBreath;
