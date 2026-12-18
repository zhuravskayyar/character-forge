// Three loose sheets carry the singer's near-field aura. Their origin rides her
// hips, while the sheet tips lag, curl and drift at different speeds.
const PI=Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const soft=x=>{x=clamp(x);return x*x*(3-2*x)};
const strips=[
 {start:1.55,span:1.53,rx:.66,rz:.58,z:-.06,h:.035,w:.14,rate:.73,delay:.12},
 {start:3.60,span:1.50,rx:.75,rz:.57,z:-.16,h:.049,w:.13,rate:-.53,delay:.29},
 {start:-.35,span:1.20,rx:.59,rz:.68,z:.05,h:.036,w:.135,rate:.58,delay:.51},
];
export function createFloatingAura(T,root){
 const group=new T.Group();group.name='Пісня · плинна вода навколо Русалки';group.visible=false;root.add(group);
 const steps=27, across=6, stride=(steps+1)*across, count=3*stride;
 const p=new Float32Array(count*3),c=new Float32Array(count*4),uv=new Float32Array(count*2),idx=[];
 const pos=new T.BufferAttribute(p,3),rgb=new T.BufferAttribute(c,4);pos.setUsage(T.DynamicDrawUsage);rgb.setUsage(T.DynamicDrawUsage);
 const geo=new T.BufferGeometry();geo.setAttribute('position',pos);geo.setAttribute('color',rgb);geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 for(let k=0;k<3;k++)for(let i=0;i<=steps;i++)for(let j=0;j<across;j++){
  const a=k*stride+i*across+j;uv[2*a]=i/steps;uv[2*a+1]=j/(across-1);
  if(i<steps&&j+1<across)idx.push(a,a+across,a+1,a+1,a+across,a+across+1);
 }
 geo.setIndex(idx);
 const clock={value:0},ink=new T.Color(0x204c51),wet=new T.Color(0x71a39e),moon=new T.Color(0xe4e7d4),lilac=new T.Color(0xabaccc),color=new T.Color();
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.88,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 mat.forceSinglePass=true;mat.customProgramCacheKey=()=> 'rusalka-floating-swell-v1';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uAuraClock=clock;
  shader.vertexShader='varying vec2 vAura;varying vec3 vAuraLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAura=uv; vAuraLocal=position;');
  shader.fragmentShader='varying vec2 vAura;varying vec3 vAuraLocal;uniform float uAuraClock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float phase=vAura.x*12.7-uAuraClock*3.1+.60*sin(vAuraLocal.z*9.0-uAuraClock*.57);
    float bridge=sin(phase)+.42*sin(phase*1.72+vAura.y*5.2);
    float glint=pow(max(0.0,1.0-abs(bridge)),6.0)*smoothstep(.24,.91,vAura.y);
    diffuseColor.rgb+=glint*vec3(.056,.097,.11);
    diffuseColor.a*=.79+.21*sin(vAura.y*3.141593);`);
 };
 const mesh=new T.Mesh(geo,mat);mesh.name='Три плинні гребені';mesh.frustumCulled=false;mesh.renderOrder=17;group.add(mesh);
 function update(st){
  if(st.mode!=='song'||!st.song){group.visible=false;return;}
  const t=st.song.age+1,visible=soft((t-.45)/.72)*(1-soft((t-7.92)/1.14));
  group.visible=visible>.008;if(!group.visible)return;
  clock.value=t;
  const body=st.waist, swayX=body?.x??0, swayZ=body?.z??0, vocal=clamp(st.songActing?.voice||0);
  for(let k=0;k<strips.length;k++){
   const q=strips[k],lk=t-q.delay, local=visible*soft((lk-.3)/.69);
   // Subtle side slip and torsion, not a circular halo spinning under the model.
   const slide=.13*Math.sin(lk*q.rate+1.7*k)+.061*Math.sin(lk*1.21-k*.9);
   const cx=swayX+.048*Math.sin(lk*.65+k*2.7),cz=swayZ+q.z+.054*Math.sin(lk*.81-k);
   for(let i=0;i<=steps;i++){
    const u=i/steps,taper=Math.max(0,Math.sin(PI*u))**.81, f=.74+.26*vocal;
    const a=q.start+q.span*u+slide+.14*Math.sin(2.9*u-lk*.86+k)*taper;
    const nx=Math.cos(a),nz=Math.sin(a), pulse=Math.sin(u*7.4-lk*2.8+k*1.9);
    const middleX=cx+nx*(q.rx+.049*pulse*taper),middleZ=cz+nz*(q.rz+.070*pulse*taper);
    const crest=.026+q.h*f+.023*Math.sin(u*8.9-lk*2.9+k)+.013*Math.sin(u*16.8-lk*1.7);
    for(let j=0;j<across;j++){
     const v=j/(across-1),off=(v-.5)*q.w*2*taper*(.83+.18*pulse),edge=Math.sin(PI*v)**.90;
     const crestEdge=Math.exp(-(((v-.67)*4.7)**2))*taper;
     const m=k*stride+i*across+j, pix=m*3, ri=m*4;
     p[pix]=middleX+nx*off-.053*Math.sin(lk*.71+k)*u*taper;
     p[pix+1]=.004+(crest*crestEdge+.017*edge)*taper;
     p[pix+2]=middleZ+nz*off;
     const flash=(.54+.46*Math.sin(u*13.8-lk*2.7+k*1.3))*crestEdge;
     color.copy(ink).lerp(wet,edge*.67).lerp(moon,flash*.73).lerp(lilac,flash*.17);
     c[ri]=color.r;c[ri+1]=color.g;c[ri+2]=color.b;
     c[ri+3]=local*taper*edge*(.40+.44*flash);
    }
   }
  }
  pos.needsUpdate=rgb.needsUpdate=true;
 }
 function dispose(){root.remove(group);mat.dispose();geo.dispose();}
 return {group,update,dispose};
}
