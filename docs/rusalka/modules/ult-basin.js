// Spell film, below the moving wakes and characters. The swales are shaped in the
// bog's own coordinates, so the water meets the targets rather than the camera.
const PI=Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const targetDefaults=[[.13,1.93],[.91,1.65],[-.87,1.58],[.93,2.13]];
const vs=`varying vec3 vFilmWorld;varying vec2 vBed;varying vec2 vBank;uniform float clockS;
void main(){vBed=position.xz;vBank=uv;
vec3 p=position;p.y+=.0012*sin(p.x*19.+p.z*8.6-clockS*2.7)*sin(uv.y*3.14159);
vec4 w=modelMatrix*vec4(p,1.);vFilmWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;}`;
const fs=`varying vec3 vFilmWorld;varying vec2 vBed;varying vec2 vBank;uniform float clockS;uniform float coverage;
// Domain warp decorrelates ripples; the derivative of the height field supplies
// the micro-normal. Glints move on the wet surface, not in screen coordinates.
float tide(vec2 p,float t){p+=vec2(.17*sin(3.2*p.y+.6*t),.13*sin(3.3*p.x-.31*t));
return .010*sin(dot(p,vec2(13.2,8.4))-1.4*t+.64*sin(p.y*6.2))+.006*sin(dot(p,vec2(-7.3,18.3))+1.1*t+.9*sin(p.x*7.))+.0028*sin(p.y*37.+p.x*11.-2.3*t);}
void main(){float t=clockS;vec2 p=vBed;float h=tide(p,t);vec3 n=normalize(vec3(-(tide(p+vec2(.008,0.),t)-h)/.008,1.,-(tide(p+vec2(0.,.008),t)-h)/.008));
vec3 eye=normalize(cameraPosition-vFilmWorld);float F=.028+.972*pow(1.-clamp(dot(n,eye),0.,1.),5.);
vec2 q=p+vec2(.10*sin(3.8*p.y+t*.66),.08*sin(p.x*6.-t*.83)) + vec2(.032,-.084)*t;
float fold=sin(q.x*15.+q.y*8.-1.03*t+.89*sin(q.y*8.-t*.35))+.68*sin(q.y*20.-q.x*6.1+t*.83);
float seam=exp(-abs(fold)*10.)*smoothstep(-.45,.84,sin(6.*q.x-4.*q.y+t*.36));
float sky=smoothstep(-.17,.26,n.z-.48*n.x);float spec=pow(max(0.,dot(n,normalize(vec3(-.25,.78,.49)+eye))),22.);
float center=sin(3.141593*vBank.y);float shore=smoothstep(.0,.60,center)*smoothstep(.0,.085,vBank.x)*smoothstep(0.,.12,1.-vBank.x);
vec3 ink=vec3(.020,.104,.116), opal=vec3(.152,.340,.307),moon=vec3(.46,.51,.61);
vec3 outC=mix(ink,opal,sky*.42+.17);outC=mix(outC,moon,min(.70,F*.67+spec*.22+seam*.43));
float alpha=coverage*shore*(.64+.26*sky+.10*seam);gl_FragColor=vec4(outC,alpha);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export function createUltBasin(T,root){
 const group=new T.Group();group.name='Пісня · місячні плеса';root.add(group);group.visible=false;
 const nx=24,ny=6,stride=(nx+1)*(ny+1),total=stride*4,p=new Float32Array(total*3),rgb=new Float32Array(total*4),uv=new Float32Array(total*2),idx=[];
 for(let k=0;k<4;k++)for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
  const a=k*stride+i*(ny+1)+j;uv[a*2]=i/nx;uv[a*2+1]=j/ny;
  if(i<nx&&j<ny)idx.push(a,a+ny+1,a+1,a+1,a+ny+1,a+ny+2);
 }
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(p,3),col=new T.BufferAttribute(rgb,4);pos.setUsage(T.DynamicDrawUsage); col.setUsage(T.DynamicDrawUsage);geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',col);geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{clockS:{value:0},coverage:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,toneMapped:false});mat.forceSinglePass=true;
 // A real colored surface, not a textured quad/black disk, for the CPU triangle renderer.
 mat.color=new T.Color(0x57807b);const mesh=new T.Mesh(geo,mat);mesh.name='Тонка вода · чотири русла';mesh.renderOrder=12;mesh.frustumCulled=false;group.add(mesh);
 let cached='';
 function update(st){if(!st?.song){group.visible=false;cached='';return;}
  const t=Number.isFinite(st.song.age)?st.song.age+1:st.t%9.4,fade=sm(.18,1.25,t)*(1-sm(7.7,9.17,t));group.visible=fade>.004;if(!group.visible){cached='';return;}
  const time=Number.isFinite(st.t)?st.t:t,flow=sm(.24,2.09,t),end=1-sm(8.28,9.25,t)*.22;
  mat.uniforms.clockS.value=time;mat.opacity=.34*fade;mat.uniforms.coverage.value=.47*fade;
  const mouth=st.mouth||st.origin,waist=st.waist,sx=(mouth?.x||0)*.34+(waist?.x||0)*.37,sz=clamp((mouth?.z??.55)*.76+(waist?.z||0)*.21,.18,.72);
  const target=st.targets||[],clock=Math.floor(time*24),key=[clock,t.toFixed(2),sx.toFixed(3),sz.toFixed(3),...target.map(o=>[o.x,o.z].join(':'))].join('|');if(cached===key)return;cached=key;
  for(let k=0;k<4;k++){
   const tip=target[k],tx=tip?.x??targetDefaults[k][0],tz=tip?.z??targetDefaults[k][1];
   const side=k===0?-.09:k===2?-.31:k===3?.28:.12,ox=sx+side*.41,oz=sz+.09*Math.sin(k*2.03),dx=tx-ox,dz=tz-oz,d=Math.hypot(dx,dz)||1,bx=dz/d,bz=-dx/d;
   const reach=clamp(.065+1.04*flow-.033*(k%3)*(1-flow)+.049*flow*Math.sin(time*(.86+.11*k)+1.62*k),.02,1.10)*end;
   for(let i=0;i<=nx;i++){
    const u=i/nx,at=u*reach,cap=Math.sin(PI*u)**.52;
    const bend=(.146*Math.sin(at*PI*1.35+k*.53-.84*time)+.073*Math.sin(at*PI*3.4+k*.81+.69*time))*Math.sin(PI*at),baseX=ox+dx*at+bx*bend,baseZ=oz+dz*at+bz*bend;
    for(let j=0;j<=ny;j++){
     const v=j/ny,zeta=2*v-1,edgeW=.061*Math.sin(at*12.+k+1.4*Math.sign(zeta)-1.9*time)+.028*Math.sin(at*23.-k*.9+zeta+1.14*time);
     const half=(.144+(k===0?.049:0)+edgeW+.08*Math.sin(at*PI*2.1-.55)**2)*cap;
     const x=baseX+bx*half*zeta,z=baseZ+bz*half*zeta,pi=(k*stride+i*(ny+1)+j)*3;
     p[pi]=x;p[pi+1]=-.007+k*.00035+.0013*Math.sin(z*12.+x*8.-time*.7);p[pi+2]=z;
     const w=Math.sin(.72*time+z*13.-x*5.+1.2*Math.sin(x*5+.32*time)),v2=Math.sin(z*10.+x*12.3-time*1.18),seam=Math.exp(-Math.abs(w+.71*v2)*5.5),lit=.5+.5*w,wet=(1-zeta*zeta)*.65+.35;
     const ci=pi/3*4;rgb[ci]=.020+(.047*lit+.17*seam)*wet;rgb[ci+1]=.085+(.100*lit+.20*seam)*wet;rgb[ci+2]=.102+(.115*lit+.20*seam)*wet;rgb[ci+3]=sm(0,.60,Math.sin(PI*v))*sm(0,.085,u)*sm(0,.12,1-u)*(.68+.24*lit+.08*seam);
    }
   }
  }pos.needsUpdate=col.needsUpdate=true;
 }
 function dispose(){root.remove(group);geo.dispose();mat.dispose();}return {group,update,dispose};
}
