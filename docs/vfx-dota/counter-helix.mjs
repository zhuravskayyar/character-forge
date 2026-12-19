/* Reference: Valve's Counter Helix demo. A single hot crescent tied to the
 * actual cutting edge, not a circle centered on the actor. */
export function createCounterHelix(T,scene){
 const N=32,pos=new Float32Array((N+1)*9),uv=new Float32Array((N+1)*6),ids=[];
 for(let i=0;i<=N;i++){for(let j=0;j<3;j++){uv[i*6+j*2]=i/N;uv[i*6+j*2+1]=j*.5;}
  if(i<N)for(let j=0;j<2;j++){let v=i*3+j;ids.push(v,v+1,v+4,v,v+4,v+3);}}
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',attr);geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(ids);
 const u={op:{value:0},tm:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float op,tm;
 void main(){
  float x=q.x,y=q.y;
  float grain=.53+.26*sin(29.*x+y*11.-tm*10.)+.17*sin(64.*x+41.*y-tm*16.);
  float edge=smoothstep(.70,.97,y),front=smoothstep(.0,.54,x)*(1.-smoothstep(.88,1.,x));
  float fringe=smoothstep(.08,.30,y)*(1.-smoothstep(.92,1.,y+.04*grain));
  vec3 c=mix(vec3(.84,.102,.018),vec3(1.,.51,.10),.28+.58*y+.12*grain);
  c=mix(c,vec3(1.,.88,.55),.66*edge*grain);
  gl_FragColor=vec4(c,front*fringe*op*(.62+.38*grain));
  #include <colorspace_fragment>
 }`});
 mat.forceSinglePass=true;const m=new T.Mesh(geo,mat);m.name='Лезо контрудару · один серп';m.renderOrder=28;m.frustumCulled=false;scene.add(m);
 function update({time:t,duration:d,blade}){
  const n=t/d,clamp=x=>Math.max(0,Math.min(1,x)),S=x=>{x=clamp(x);return x*x*(3-2*x);};
  const power=S((n-.20)/.09)*(1-S((n-.72)/.13));
  m.visible=power>.003;if(!m.visible)return;
  for(let i=0;i<=N;i++){
   const k=i/N,at=Math.max(.18*d,t-.175*(1-k)),p=blade(at);
   const taper=Math.sin(Math.PI*k)*(.51+.49*k);
   for(let j=0;j<3;j++){
    const a=1-(1-j*.5)*(.23+.65*taper);
    for(let c=0;c<3;c++)pos[i*9+j*3+c]=p.heel[c]+(p.edge[c]-p.heel[c])*a+(c===1?(1-j*.5)*.069*taper:0);
   }
  }
  u.op.value=power;u.tm.value=t;attr.needsUpdate=true;
 }
 return {update,dispose(){m.removeFromParent();geo.dispose();mat.dispose();}};
}
if(typeof window!=='undefined')window.forgeDotaCounterHelix=createCounterHelix;
