/*
 * Visual reference: Valve's Tidehunter Ravage ability demo, Dota 2.
 * Rebuilt geometry/material, not Valve assets. This module has no hit or timing authority.
 */
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const seed=(j,k)=>.5+.5*Math.sin(j*73.527+k*13.815+2.74);
const rows=[[.16,4],[.47,6],[.76,8],[.99,10]];
/** Positions stay rooted in the floor; outward timing is from the existing ability. */
export function eruptionPlan({rank,radius,events,waveTime,reduced=false}){
 const result=[], add=(x,z,j,impact=false)=>{
  const d=Math.hypot(x,z);
  if(d>radius+.0001)return;
  result.push({x,z,angle:Math.atan2(z,x)+(seed(j,1)-.5)*.8,
    start:impact?events[j].time:waveTime(d),
    height:(.69+.66*seed(j,2)+.16*rank)*(impact?1.29:1),j,impact});
 };
 events.forEach((v,j)=>add(v.point[0],v.point[2],j,true));
 let j=0;
 for(const [r,n] of rows){
  const count=reduced?Math.ceil(n*.58):n;
  for(let i=0;i<count;i++){
   const k=++j+12,a=i*TAU/count+r*6.8+(seed(k,0)-.5)*.23,d=radius*r;
   const x=d*Math.cos(a),z=d*Math.sin(a);
   if(events.some(e=>Math.hypot(e.point[0]-x,e.point[2]-z)<.23))continue;
   add(x,z,k);
  }
 }
 return result;
}
const plumes=(t)=>ease((t+.014)/.072)*(1-ease((t-.106)/.245));
export function createRavage(T,scene){
 const max=40, sides=9, layers=12, triangles=max*(layers-1)*sides*2;
 const pos=new Float32Array(triangles*9),colors=new Float32Array(triangles*9),normals=new Float32Array(triangles*9);
 const g=new T.BufferGeometry();
 for(const [n,b] of [['position',pos],['color',colors],['normal',normals]])g.setAttribute(n,new T.BufferAttribute(b,3).setUsage(T.DynamicDrawUsage));
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.08,flatShading:false,side:T.DoubleSide});
 material.emissive=new T.Color('#456653');material.emissiveIntensity=.20;
 const mesh=new T.Mesh(g,material);mesh.name='Ravage · rooted marine spines';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 const base=new T.Color('#344b47'),olive=new T.Color('#85a49a'),ivory=new T.Color('#ecead2'),gloss=new T.Color('#e8fafa'),tint=new T.Color();
 const grid=new Float32Array(layers*sides*3),rgb=new Float32Array(grid.length),nr=new Float32Array(grid.length),tmp=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3(),bend=new T.Vector3(),norm=new T.Vector3();
 let used=0;
 function shape(p,age){
  const e=plumes(age);if(e<.005)return;
  const h=p.height, f=p.angle,Tilt=.35+.52*seed(p.j,4),radius=.107+.042*seed(p.j,1),lean=ease((age-.08)/.25);
  function centre(u,out){const arc=Tilt*u*u+lean*.94*Math.max(0,u)**1.5, curl=(.10+.19*seed(p.j,3))*u**2*Math.sin(p.j*2.7+u*3.1+lean*.63);
   return out.set(p.x+Math.cos(f)*arc*e-Math.sin(f)*curl,-.15+e*h*(u-(.12+.05*seed(p.j,7))*u**3),p.z+Math.sin(f)*arc*e+Math.cos(f)*curl);}
  for(let i=0;i<layers;i++){
   const u=i/(layers-1);centre(u,tmp);centre(u+.003,forward).sub(centre(u-.003,bend)).normalize();
   side.set(-Math.sin(f),0,Math.cos(f));norm.crossVectors(side,forward).normalize();side.crossVectors(forward,norm).normalize();
   for(let j=0;j<sides;j++){
    const a=TAU*j/sides,k=3*(i*sides+j);
    const rr=(.004+radius*(1-u)**.75)*(.68+.32*e)*(1+.17*Math.sin(a*3+u*5)+.09*Math.sin(a*2-p.j));
    const fin=(1+.38*Math.cos(a+.6))*(.99+.12*Math.sin(u*29+a*2));
    grid[k]=tmp.x+rr*(Math.cos(a)*fin*side.x+Math.sin(a)*norm.x);
    grid[k+1]=tmp.y+rr*(Math.cos(a)*fin*side.y+Math.sin(a)*norm.y);
    grid[k+2]=tmp.z+rr*(Math.cos(a)*fin*side.z+Math.sin(a)*norm.z);
    const grain=.5+.5*Math.sin(26*u+3*Math.sin(a*2+u*5)+p.j);
    tint.copy(base).lerp(olive,ease(u/.34)).lerp(ivory,ease((u-.14)/.58));
    tint.lerp(gloss,Math.max(0,Math.cos(a-.7))**5*(.13+.14*grain)).multiplyScalar(.83+.19*grain);
    rgb[k]=tint.r;rgb[k+1]=tint.g;rgb[k+2]=tint.b;
    nr[k]=Math.cos(a)*side.x+Math.sin(a)*norm.x;nr[k+1]=Math.cos(a)*side.y+Math.sin(a)*norm.y;nr[k+2]=Math.cos(a)*side.z+Math.sin(a)*norm.z;
   }
  }
  const vertex=(i,j)=>{let k=3*(i*sides+(j%sides));for(let a=0;a<3;a++,k++,used++){pos[used]=grid[k];colors[used]=rgb[k];normals[used]=nr[k];}};
  for(let i=0;i<layers-1;i++)for(let j=0;j<sides;j++){vertex(i,j);vertex(i+1,j);vertex(i+1,j+1);vertex(i,j);vertex(i+1,j+1);vertex(i,j+1);}
 }
 // Liquid droplets use stretched, uneven pear profiles with different
 // shoulders, not stone fragments or repeated billboard dots.
 const debrisG=new T.BufferGeometry(),dropP=[],dropC=[];
 const palette=[new T.Color('#247b86'),new T.Color('#6bbdc2'),new T.Color('#dafaf3'),new T.Color('#37949e')];
 const tri=(a,b,c,k)=>{dropP.push(...a,...b,...c);for(let n=0;n<3;n++)dropC.push(palette[k].r,palette[k].g,palette[k].b);};
 const throat=(y,r,j)=>{const a=j*Math.PI/4;return [Math.cos(a)*r+.03*y,y,Math.sin(a)*r*.80];};
 for(let j=0;j<8;j++){
  const a=throat(-.033,.038,j),b=throat(-.033,.038,j+1),c=throat(.025,.069,j),d=throat(.025,.069,j+1),e=throat(.064,.036,j),f=throat(.064,.036,j+1),k=j===2?2:j<4?1:j===5?3:0;
  tri([-.004,-.11,0],b,a,0);tri(a,b,c,k);tri(c,b,d,k);
  tri(c,d,e,k);tri(e,d,f,k);tri(e,f,[.036,.143,.003],j===2?2:1);
 }
 debrisG.setAttribute('position',new T.Float32BufferAttribute(dropP,3));debrisG.setAttribute('color',new T.Float32BufferAttribute(dropC,3));debrisG.computeVertexNormals();
 const debris=new T.InstancedMesh(debrisG,new T.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.09,emissive:'#12343c',emissiveIntensity:.23,side:T.DoubleSide}),80);
 debris.name='Ravage · suspended droplets and foam';debris.frustumCulled=false;scene.add(debris);
 // Low sheets of white water follow the moving front; broken ridges and
 // refracted texture are rendered on the ground, not geometry circles.
 const shockUniform={elapsed:{value:0},flow:{value:0}};
 const shockMaterial=new T.ShaderMaterial({uniforms:shockUniform,transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:`varying vec2 world;void main(){world=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 world;uniform float elapsed,flow;
   float h(vec2 p){return fract(sin(dot(p,vec2(125.1,354.7)))*39841.18);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){
    vec2 p=world;float a=atan(p.y,p.x+.00001),r=length(p);
    float grain=n(p*52.+vec2(elapsed*3.,-elapsed*4.)), grain2=n(p*15.+vec2(-elapsed*4.,elapsed*5.));
    float lobe=sin(a*15.+grain2*2.6)*.035+sin(a*26.-elapsed*3.)*.017;
    float front=clamp(flow,.06,1.),crossing=front-r+lobe;
    float dust=exp(-abs(crossing)*9.)*smoothstep(.19,.89,grain2*.77+grain*.51);
    float grit=exp(-abs(crossing+.024)*29.)*pow(max(0.,sin(a*57.+grain2*18.+r*29.)),4.)*grain;
    float scratch=exp(-abs(crossing-.084)*18.)*pow(max(0.,cos(a*41.+grain2*14.)),3.)*.48;
    float cut=(1.-smoothstep(.51,.91,abs(crossing+.18)))*smoothstep(.06,.22,r)*(1.-smoothstep(.88,1.02,r));
    float fade=smoothstep(.0,.11,elapsed)*(1.-smoothstep(.45,.86,elapsed));
    float lagoon=(1.-smoothstep(.0,.49,abs(crossing-.18)))*(.23+.35*n(p*14.+elapsed));
    float foam=smoothstep(.35,.91,dust+grit*.45+scratch*.52);
    float eddies=pow(1.-abs(sin(grain*5.+r*37.-elapsed*13.+grain2*8.)),7.)*lagoon;
    vec3 surface=mix(vec3(.034,.32,.41),vec3(.77,.94,.89),clamp(foam*.79+eddies*.58,0.,1.));
    gl_FragColor=vec4(surface,cut*fade*(lagoon*.44+foam*.77+eddies*.44));
   }`
 });
 const shock=new T.Mesh(new T.PlaneGeometry(2,2),shockMaterial);
 shock.name='Ravage · moving brine and whitewater';
 shock.rotation.x=-Math.PI*.5;shock.position.y=.069;shock.renderOrder=3;shock.visible=false;scene.add(shock);
 const helper=new T.Object3D();
 function hide(){mesh.visible=false;debris.visible=false;shock.visible=false;}
 function update(x){
  if(!x){hide();return;}
  const plan=eruptionPlan(x);
  const elapsed=x.time-x.waveTime(0);shock.visible=elapsed>0&&elapsed<.86;
  if(shock.visible){shock.scale.set(x.radius*1.14,x.radius*1.14,1);shockUniform.elapsed.value=elapsed;shockUniform.flow.value=Math.min(.91,elapsed/.52*.91);}
  used=0;let count=0;
  for(const p of plan){
   const age=x.time-p.start;
   if(age>-.02&&age<.46&&used+layers*sides*18<=pos.length)shape(p,age);
   if(age<0||age>.48)continue;
   for(let j=0;j<(x.reduced?1:3)&&count<80;j++){
    const a=p.angle+j*2.4, speed=.7+.65*seed(p.j,j), scatter=.045+speed*age,y=age*(1.9+.9*seed(p.j,2+j))-5.6*age*age;
    if(y<=0)continue;
    helper.position.set(p.x+Math.cos(a)*scatter,y,p.z+Math.sin(a)*scatter);
    helper.rotation.set(a+age*7,j+age*14,-a-age*11);
    const f=(.48+.85*seed(p.j,j+3))*(1-ease((age-.33)/.15));
    helper.scale.set(f*.78,f*(1.14+.61*seed(j,p.j)),f*.73);
    helper.updateMatrix();debris.setMatrixAt(count++,helper.matrix);
   }
  }
  mesh.visible=used>0;
  g.setDrawRange(0,used/3);
  if(used){
   for(const a of Object.values(g.attributes)){a.clearUpdateRanges?.();a.addUpdateRange?.(0,used);a.needsUpdate=true;}
  }
  debris.visible=count>0;debris.count=count;
  if(count)debris.instanceMatrix.needsUpdate=true;
 }
 /** Anchor Smash: short contact-driven squall, never a weapon trail. */
 function smash(time,contact,reduced){
  hide();if(!contact)return;
  const age=time-contact.time;if(age<0||age>.28)return;
  const [x,y,z]=contact.point;
  let count=0;
  for(let i=0;i<(reduced?6:11);i++){
   const a=i*2.399963,reach=age*(.78+1.23*seed(i,12)),height=age*(.9+.9*seed(i,3))-age*age*5.2;
   if(height<0)continue;
   helper.position.set(x+Math.cos(a)*reach,.035+height,z+Math.sin(a)*reach);
   helper.rotation.set(a+age*7,i+age*14,-a-age*11);
   helper.scale.setScalar((.51+.65*seed(i,15))*(1-ease((age-.17)/.11)));
   helper.updateMatrix();debris.setMatrixAt(count++,helper.matrix);
  }
  debris.visible=count>0;debris.count=count;if(count)debris.instanceMatrix.needsUpdate=true;
 }
 return {update,smash,hide,dispose(){mesh.removeFromParent();debris.removeFromParent();g.dispose();material.dispose();shock.removeFromParent();shock.geometry.dispose();shockMaterial.dispose();debris.geometry.dispose();debris.material.dispose();}};
}
if(typeof window!=='undefined')window.forgeDotaRavage=createRavage;
