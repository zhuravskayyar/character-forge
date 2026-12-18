// The last syllable holds beads of marsh water against gravity. Their return
// to the actual surface, not a second attack pulse, marks the end of stasis.
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
const strands=[
 // target, lateral and fore offsets, lift cue, height, radius, drift, rest delay
 [0,-.20,.04,3.10,.37,.025,-.054,.02],[1,.18,-.045,3.33,.47,.030,.052,.11],
 [2,-.18,.025,3.78,.32,.022,-.042,.05],[0,.16,.135,5.22,.55,.026,.057,.16],
 [3,.13,.06,5.46,.40,.021,.049,.10],[2,.14,-.095,5.76,.50,.027,-.055,.21],
 [1,-.15,-.07,6.12,.28,.020,-.040,.04]
];
function pearlBody(T){
 const N=12,band=[[-1.00,.008],[-.83,.56],[-.51,.85],[-.06,1],[.36,.94],[.68,.74],[.92,.52],[1.17,.23],[1.36,.014]],p=[],n=[],c=[],id=[];
 for(let j=0;j<band.length;j++)for(let i=0;i<N;i++){
  const [y,r]=band[j],a=i/N*TAU,cs=Math.cos(a),sn=Math.sin(a),slope=(band[Math.min(j+1,band.length-1)][1]-band[Math.max(j-1,0)][1])/(band[Math.min(j+1,band.length-1)][0]-band[Math.max(j-1,0)][0]),l=Math.hypot(1,slope),bend=Math.pow(Math.max(0,y),2);
  p.push(r*cs+.105*bend,y,r*sn+.035*bend);n.push(cs/l,-slope/l,sn/l);
  const moon=Math.pow(Math.max(0,-cs*.52+sn*.85),5)*(.4+.38*sm(y+.7)),refl=.48*Math.pow(Math.max(0,sn*.56+cs*.76),6)*sm(-y+.18),key=Math.pow(Math.max(0,sn*.88-cs*.46),19)*Math.exp(-((y-.34)**2)/.082),lit=clamp(.05+.18*(y+1)/2+moon+key*.52);
  c.push(.055+.52*lit+.39*refl,.23+.68*lit+.21*refl,.235+.62*lit+.63*refl);
  if(j<band.length-1){const a0=j*N+i,b=j*N+(i+1)%N;id.push(a0,a0+N,b,b,a0+N,b+N)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(id);return g;
}
function makePearlMat(T){
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:false,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 dewN;varying vec3 dewEye;\n'+s.vertexShader;
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n dewN=normalize(normalMatrix*normal); dewEye = isOrthographic ? vec3(0.,0.,1.) : normalize(-mvPosition.xyz);');
  s.fragmentShader='varying vec3 dewN;varying vec3 dewEye;\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec3 n=normalize(dewN),v=normalize(dewEye);float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.7);float lac=pow(max(0.,dot(n,normalize(vec3(-.57,.58,.72)+v))),48.);float sideL=pow(max(0.,dot(n,normalize(vec3(.58,-.34,.73)))),17.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.84,.83),.54*rim)+lac*vec3(.89,.99,.94)+sideL*vec3(.27,.20,.33);');
 };
 m.customProgramCacheKey=()=>'song-dew-r2';return m
}
function makeLap(T,phase){
 const p=[],col=[],ix=[];for(let j=0;j<3;j++){
  const start=[.12,2.38,4.51][j]+phase,sweep=[1.57,1.30,.53][j],N=12,offset=p.length/3,rr=[1,.94,.71][j];
  for(let i=0;i<=N;i++){
   const h=i/N,a=start+sweep*h,ca=Math.cos(a),sa=Math.sin(a),bulge=rr*(1+.07*Math.sin(3*a+phase)+.055*Math.cos(2*a-.37)),width=.011+.095*Math.sin(Math.PI*h)**.8;
   for(let q=0;q<2;q++){
    let rad=bulge+width*(q-.5);p.push(ca*rad,0,sa*rad*.82);const t=sm((.15+.73*Math.sin(h*Math.PI)+.10*Math.sin(2*a+phase))*(j===2?.76:1))*(q?.76:1);
    col.push(.10+.58*t,.24+.63*t,.22+.62*t);
   }
   if(i<N){const n=offset+2*i;ix.push(n,n+2,n+1,n+1,n+2,n+3)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);return g;
}
export function createUltAfterglow(T,root){
 const group=new T.Group();group.name='Пісня · зависла роса та відлига';root.add(group);group.visible=false;
 const pearl=pearlBody(T),pearlM=makePearlMat(T),drops=strands.map((s,i)=>{
  const bead=new T.Mesh(pearl,pearlM);bead.name='Росина';bead.renderOrder=23;
  const g=makeLap(T,i*.93),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.75,depthWrite:false}),lap=new T.Mesh(g,mat);lap.renderOrder=21;lap.name='Короткий слід на воді';group.add(bead,lap);return{bead,lap};
 });
 const clear=()=>{group.visible=false;group.userData.beads=group.userData.laps=0;for(const {bead,lap} of drops)bead.visible=lap.visible=false};
 function update(state){
  const k=state.song?.age+1;if(state.mode!=='song'||!(k>3&&k<9.36)){clear();return}
  let beads=0,laps=0;
  for(let i=0;i<drops.length;i++){
   const [idx,dx,dz,birth,height,radius,drift,release]=strands[i],{bead,lap}=drops[i],target=state.targets?.[idx],fallStart=8+release,fallLen=.18+height*.45,hit=fallStart+fallLen;
   bead.visible=!!target&&k>birth&&k<hit;lap.visible=!!target&&k>=hit&&k<hit+.57;
   if(!bead.visible&&!lap.visible)continue;
   const lift=sm((k-birth)/(.75+.42*height)),fall=clamp((k-fallStart)/fallLen),f2=fall*fall,rank=clamp(((state.rank||1)-1)/2);
   const xb=target.x+dx,zb=target.z+dz,fallX=drift*(1+.24*rank);
   if(bead.visible){
    const show=sm((k-birth)/.23),sx=(1+.09*rank)*radius*show,flex=Math.sin(Math.PI*lift),sway=Math.sin(Math.PI*lift*.5);
    bead.position.set(xb+fallX*(sway+.20*f2),.034+(height-.034)*lift*(1-f2),zb+.022*flex);
    bead.scale.set(sx*(.96-.10*flex),sx*(1.18+.28*flex+.70*fall),sx*.91);bead.rotation.set(.15*flex, i*.47+lift*.19,drift*4*(flex-.29*f2));beads++;
   }
   if(lap.visible){
    const u=clamp((k-hit)/.57),grow=1-(1-u)*(1-u),size=.025+(.13+radius*1.5)*grow;
    lap.position.set(xb+fallX*1.20,.019+.003*(1-u),zb);lap.scale.set(size,1,size);
    lap.material.opacity=.76*Math.sin(Math.PI*Math.min(1,u/.12)*.5)*(1-sm((u-.16)/.84));laps++;
   }
  }
  group.visible=!!(beads+laps);group.userData.beads=beads;group.userData.laps=laps;
 }
 function dispose(){group.removeFromParent();for(const {lap} of drops){lap.geometry.dispose();lap.material.dispose()}pearl.dispose();pearlM.dispose();group.clear()}
 clear();return{group,update,dispose};
}
