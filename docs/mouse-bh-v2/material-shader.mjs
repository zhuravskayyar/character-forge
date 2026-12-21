export default function install(){
/* Forge attack-surface pigment r1. Read-only pose consumer; no battle events, cast art or part mutations. */
;(() => {
 'use strict';
 if(new URLSearchParams(location.search).get('attackShader')==='0')return;
 const M=window.forgeMouseAttackMaterials;
 if(!M)throw Error('Forge attack pigment profiles must load before the shader');
 const cfg={mouse:[['Blade RHand','Shard LHand','Blade RHand'],[.33,.33,.36]]};
 // Only actual attachment surfaces, never a body-sized proxy. Ranked fallbacks remain on real authored parts.
 const split=[/blade|rapier|saber|sword|axe|knife|spear|talon|claw|horn|hammer|anchor|staff|bow|muzzle|beak|paw|wing|emitter|fang|quill|hoof|mandible|crystal|fist|fingers|mouth|jaw|glove|torch|branch|leaf/i,
  /hand|palm|fist|wrist|claw|saber|sword|blade|rapier|jaw|beak|wing|ear|hoof|horn|staff|talon|tooth|pincer|antler|spear|anchor|quill|oar|finger|flipper|fin|crystal|knuckle/i];
 const sideHint=/^L|L$|left/i;
 const avoid=/hat|bag|brow|eyelid|eye|pupil|nostril|footcloth|scarf|cape|mane|stardust|dissolve|inkstamp|crown/i;
 const S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const families={steel:0,water:1,fire:2,ice:3,wood:4,shadow:5,silk:6,stone:7,wind:8,lightning:9,leaf:10,dust:11,light:12,petal:13,poison:14,lacquer:15,blood:16,sound:17};
 const CAP=102, MOBILE=52, presets=new WeakMap();
 const audit={revision:'mouse-attack-surface-r1',hero:'',profile:'',mode:'none',surface:'',active:false,instances:0,drawCalls:0,peak:0,time:0,sampled:false};
 let pool=null, warned=false;

 function samples(v,hero,rank,variant,config){
  let map=presets.get(v);if(!map){map=new Map();presets.set(v,map);}
  const key=hero+'/'+rank+'/'+variant+'/'+v.parts.length;
  if(map.has(key))return map.get(key);
  const old=Array.isArray(config[0])?config[0][variant]:config[0], wanted=old.split(' ');
  const raw=v.model?.parts||[], J=v.J||[], parts=v.parts;
  const eligible=(p)=>p?.mat?.length===16&&p?.s?.length===3&&p.s.every(n=>n>0&&n<3.49)&&p.st[0]<=rank&&p.st[1]>=rank;
  const nameOf=(p,i)=>raw[i]?.n??J[p.ji]?.n??'';
  let selected=[],pickedIndices=[],names='';
  for(const name of wanted){
   const ji=v.jidx?.[name];
   if(ji===undefined||!v.W?.[ji])continue;
   pickedIndices=[];selected=parts.filter((p,i)=>{if(p.ji!==ji||!eligible(p))return false;pickedIndices.push(i);return true;});
   if(selected.length){names=name;break;}
  }
  if(!selected.length){
   // Find the closest real physical component for modded/adapted rig naming.
   let best=-1,name='',score=-Infinity;
   for(let i=0;i<parts.length;i++){
    const p=parts[i],n=nameOf(p,i),j=J[p.ji]?.n||'';
    if(!eligible(p)||!v.W?.[p.ji]||avoid.test(n)||!split[0].test(n)&&!split[1].test(j))continue;
    const priority=(split[0].test(n)?4:0)+wanted.reduce((a,k,n)=>a+(j.toLowerCase().includes(k.toLowerCase())?14-n:0),0)
       +(/blade|sword|rapier|axe|staff|club|hammer|anchor|pincer|claw/i.test(j)?3:0)+(!sideHint.test(j)? .25:0);
    if(priority>score){best=i;name=j;score=priority;}
   }
   if(best>=0){const ji=parts[best].ji;pickedIndices=[];selected=parts.filter((p,i)=>{if(p.ji!==ji||!eligible(p)||avoid.test(nameOf(p,i)))return false;pickedIndices.push(i);return true;});names=name;}
  }
  // Prefer existing working edges/a blade tip when modeled instead of recoloring ornament/handle.
  if(selected.length>8&&!/mouth|head|fin|paw|wing|ear|throat|jaw/i.test(names)){
   const edges=selected.filter((p,k)=>{
    return /blade|edge|tip|bit|tooth|prong|claw|horn|tongue|hook|crystal|quill|fang/i.test(nameOf(p,pickedIndices[k]));
   });
   if(edges.length>=4&&edges.length<selected.length*.93)selected=edges;
  }
  if(hero==='frog'&&names==='Jaw'&&selected.length>48){
   let lo=Infinity,hi=-Infinity;for(const p of selected){lo=Math.min(lo,p.mat[14]);hi=Math.max(hi,p.mat[14]);}
   const lip=selected.filter(p=>p.mat[14]>lo+(hi-lo)*.62);if(lip.length>9)selected=lip;
  }
  // Fill the complete shape for small objects. Dense voxel selections are fixed-stride surface subsets.
  const dense=selected.length>CAP;
  const bounds=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];
  for(const p of selected){for(let i=0;i<3;i++){bounds[i*2]=Math.min(bounds[i*2],p.mat[12+i]-p.s[i]*.5);bounds[i*2+1]=Math.max(bounds[i*2+1],p.mat[12+i]+p.s[i]*.5);}}
  const result={parts:dense?Array.from({length:CAP},(_,i)=>selected[Math.floor((i+.38)*selected.length/CAP)]):selected,names,bounds};
  map.set(key,result);
  return result;
 }
 const source=()=>viewer; // Native Puss already copies every exact socket into the host export viewer.
 function peakAt(hero,t,d,j,ranged,raw){
  let when=Array.isArray(raw)?raw[j]:raw, time=t;
  try {
   if(hero==='hare')when=window.hareWeaverQA?.shots()?.find(s=>s.release>t-.15)?.release??when;
   else if(hero==='frog')when=window.frogAstralQA?.flight(t)?.release??when;
   else if(hero==='pussInBoots'){const a=window.pussInBootsQA?.frame()?.attack;if(a&&Number.isFinite(a.time)&&Number.isFinite(a.hit))when=t-a.time+a.hit;}
   else if(hero==='ivasyk')when=window.ivasykR1QA?.release()??when;
   else if(hero==='masha'){
    const shots=window.mashaR1QA?.shots();
    if(shots?.length)when=shots.reduce((a,s)=>Math.abs(s.fire-t)<Math.abs(a-t)?s.fire:a,shots[0].fire);
   }else if(hero==='kotsky'){time=t%1.10;when=.47;}
   else if(hero==='robinHood'){
    const api=window.robinHoodForgeQA,frame=api?.stateAt('attack',t,star);
    if(frame)time=frame.local;when=api?.stats?.attackAnimationPoint??when;
   }else if(hero==='magpie'&&window.magpieCleanForgeQA?.world?.times?.attack){time=t%window.magpieCleanForgeQA.world.times.attack;}
   else if(hero==='rusalka'&&window.rusalkaForgeQA?.release!==undefined)when=window.rusalkaForgeQA.release;
   else if(!ranged&&training.enabled){
    const c=training.contact;
    if(c&&Number.isFinite(c.time)&&c.time>=.10&&c.time<d&&Math.abs(c.time-t)<.40)when=c.time;
   }
  }catch(_){/* Optional adapter fields are not a condition for the rest of the roster. */}
  return {time,when:Math.min(d-.035,Math.max(.09,when))};
 }

 const vertex=`
  attribute vec3 pigmentAt;
  attribute vec3 pigmentSize;
  varying vec3 vPaint;
  varying vec3 vFacingN;
  varying vec3 vEye;
  void main(){
   vec4 w=modelMatrix*instanceMatrix*vec4(position,1.0);
   vPaint=pigmentAt+position*pigmentSize;
   vFacingN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
   vEye=cameraPosition-w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
  }`;
 const fragment=`
  varying vec3 vPaint;
  varying vec3 vFacingN;
  varying vec3 vEye;
  uniform vec3 deep, body, edge, bounds, mid;
  uniform float power,tau, family, roughness,metal,wet,glow,stretch,grain,seed;
  float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
  float ink(vec2 v){vec2 i=floor(v),f=fract(v);vec2 s=f*f*(3.0-2.0*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),s.x),mix(hash(i+vec2(0,1)),hash(i+1.),s.x),s.y);}
  float ridge(float x,float w){return 1.-smoothstep(w,w+.085,abs(x));}
  void main(){
   vec3 q=(vPaint-mid)/max(bounds,vec3(.11));
   float n=ink(vPaint.xz*12.7+vPaint.yy*6.23+seed);
   float b=clamp(dot(normalize(vFacingN),normalize(vEye)),0.,1.0);
   float rim=pow(1.-b,mix(1.7,3.8,roughness));
   float slide=dot(q,vec3(.38,.47,.91)/max(1.,stretch*.68));
   float pass=slide-mix(-.83,.92,tau)+(n-.5)*(.17+.49*grain);
   float wave=.5+.5*sin(dot(vPaint,vec3(19.1,17.2,22.7))-tau*7.8+n*4.6);
   float a=ridge(pass,.16+wet*.13), inkBand=ridge(pass,.31), texture=wave;
   if(family==1.){
    float caustic=abs(sin(vPaint.x*22.+sin(vPaint.y*16.+tau*7.2)*.86)+sin(vPaint.z*17.-vPaint.y*12.-tau*6.));
    texture=1.-smoothstep(.10,.56,caustic);a=inkBand*(.31+.69*texture);
   }else if(family==2.||family==16.){
    float tendril=ink(vPaint.xz*22.+vec2(vPaint.y*9.,-tau*5.));
    texture=smoothstep(.35,.76,tendril+.22*wave);a=ridge(pass+(.48-texture)*.24,.17);
   }else if(family==3.||family==9.){
    float v=max(abs(sin((vPaint.x-vPaint.y*.4)*23.)),abs(sin((vPaint.z+vPaint.y*.65)*23.)));
    texture=smoothstep(.59,.95,v);a=inkBand*texture;
   }else if(family==4.||family==10.){
    texture=smoothstep(.30,.75,.5+.5*sin(vPaint.x*33.+vPaint.z*25.+n*5.));a=inkBand*(.37+.63*texture);
   }else if(family==5.||family==14.){
    texture=ink(vPaint.xy*18.+vPaint.zz*10.+vec2(tau*2.7,-tau*.85));a=inkBand*smoothstep(.26,.65,texture);
   }else if(family==6.||family==8.||family==13.||family==17.){
    float v=vPaint.y*23.+vPaint.z*14.+sin(vPaint.x*6.+tau*5.)*1.10;
    texture=pow(.5+.5*sin(v),2.1);a=inkBand*(.18+.82*texture);
   }else if(family==7.||family==11.){
    float fissure=1.-smoothstep(.04,.18,abs(sin((vPaint.x+vPaint.z*.55)*25.+n*6.)));
    texture=mix(n,fissure,family==7.?.72:.15);a=inkBand*smoothstep(.37,.84,texture);
   }else if(family==15.){
    texture=pow(wave,.6);a=inkBand*(.45+.55*texture);
   }
   float glaze=clamp(a*(.84+.16*metal)+rim*(.28+wet*.2)*inkBand,0.,1.);
   float alpha=power*(.36+.56*glaze)*(.78+.22*texture);
   if(alpha<.024)discard;
   vec3 tint=mix(deep,body,clamp(.43+.34*texture+.35*glaze,0.,1.));
   tint=mix(tint,edge,clamp(pow(glaze,2.)*(.44+.43*metal)+rim*wet*.3,0.,1.));
   gl_FragColor=vec4(tint*(.98+glow*.42*glaze),min(.86,alpha));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`;
 function create(T,scene){
  const geom=new T.BoxGeometry(1,1,1),coord=new T.InstancedBufferAttribute(new Float32Array(CAP*3),3),dg=new T.InstancedBufferAttribute(new Float32Array(CAP*3),3);
  geom.setAttribute('pigmentAt',coord.setUsage(T.DynamicDrawUsage));geom.setAttribute('pigmentSize',dg.setUsage(T.DynamicDrawUsage));
  const uni={deep:{value:new T.Color()},body:{value:new T.Color()},edge:{value:new T.Color()},bounds:{value:new T.Vector3()},mid:{value:new T.Vector3()}};
  for(const k of ['power','tau','family','roughness','metal','wet','glow','stretch','grain','seed'])uni[k]={value:0};
  const paint=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:uni,transparent:true,depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1.55,polygonOffsetUnits:-3.0});
  const shell=new T.InstancedMesh(geom,paint,CAP);
  shell.name='Forge attack pigment / actual strike surface';
  shell.castShadow=false;shell.receiveShadow=false;shell.frustumCulled=false;shell.count=0;shell.visible=false;shell.renderOrder=10;
  shell.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(shell);
  return {scene,geom,coord,dg,uni,shell,paint,m:new T.Matrix4(),local:new T.Matrix4(),size:new T.Vector3(),
   p:new T.Vector3(),forward:new T.Vector3(),up:new T.Vector3(),side:new T.Vector3(),quaternion:new T.Quaternion(),localZ:new T.Vector3(0,0,1), profile:null, stamp:''};
 }
 function hide(){if(pool?.shell.visible){pool.shell.visible=false;pool.shell.count=0;}audit.active=false;audit.instances=0;audit.drawCalls=0;}
 function mount(T,scene){
  if(pool?.scene===scene)return pool;
  if(pool){pool.scene.remove(pool.shell);pool.geom.dispose();pool.paint.dispose();pool.shell.dispose?.();}
  pool=create(T,scene);return pool;
 }
 function uploadColors(B,profile){
  if(B.profile===profile)return;
  B.profile=profile;const U=B.uni;
  U.deep.value.set(profile.deep);U.body.value.set(profile.body);U.edge.value.set(profile.edge);
  for(const [a,b] of [['family','family'],['metal','metalness'],['roughness','roughness'],['wet','wet'],['glow','glow'],['grain','grain'],['stretch','stretch']])U[a].value=a==='family'?families[profile.family]??0:profile[b];
 }
 function sampleProps(B,view,chosen,cap,rank){
  const n=chosen.parts.length,D=B.dg,C=B.coord;
  let w=0;
  for(let i=0;i<Math.min(n,cap);i++){
   const p=chosen.parts[Math.floor(i*Math.max(1,n/cap))];
   const W=view.W[p.ji];if(!W||rank<p.st[0]||rank>p.st[1])continue;
   B.local.fromArray(p.mat); B.m.fromArray(W).multiply(B.local);
   B.m.scale(B.size.set(p.s[0]*1.008+.0015,p.s[1]*1.008+.0015,p.s[2]*1.008+.0015));B.shell.setMatrixAt(w,B.m);
   C.setXYZ(w,p.mat[12],p.mat[13],p.mat[14]);D.setXYZ(w,p.s[0],p.s[1],p.s[2]);w++;
  }
  const [x,X,y,Y,z,Z]=chosen.bounds;
  if(w>0){
   B.uni.bounds.value.set(X-x,Y-y,Z-z);
   B.uni.mid.value.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5);
  }
  return w;
 }
 window.forgeMouseAttackMaterialDraw=function(T,scene,camera,renderer){
  try{
   if(typeof viewer==='undefined'||!viewer||id!=='mouse'||clip!=='attack'||!Number.isFinite(clock)){hide();return;}
   const hero=id,v=source(hero),rank=viewer.star??star,variant=((attackIndex%3)+3)%3,d=clipDuration();
   const conf=cfg[hero]||['Sword Blade Staff HandR RHand Jaw',d*.44,info[hero]?.role==='ranged'?1:0];
   const profile=M.resolve(hero,info[hero]?.role),peak=peakAt(hero,clock,d,variant,conf[2],conf[1]),age=peak.time-peak.when;
   const onset=conf[2]?.115:.102,fall=profile.duration*(conf[2]?.56:.73);
   let action=S((age+onset)/onset)*(1-S(age/fall));
   Object.assign(audit,{hero,profile:profile.family,sampled:Boolean(cfg[hero]),peak:peak.when,time:peak.time});
   if(action<.022){hide();return;}
   const small=(renderer?.domElement?.clientWidth||innerWidth)<600;
   const B=mount(T,scene);uploadColors(B,profile);
   const mode='voxel surface',selection=samples(v,hero,rank,variant,conf),surface=selection.names;
   const parts=sampleProps(B,v,selection,small?MOBILE:CAP,rank);
   if(!parts){audit.mode='unavailable';audit.surface='';hide();return;}
   B.uni.power.value=Math.min(.99,action*(.82+.13*profile.scale));B.uni.tau.value=S((age+onset)/(onset+fall));
   B.uni.seed.value=((info[hero]?.no||1)*.477+rank*.33+variant*.71)%17;
   B.shell.instanceMatrix.needsUpdate=B.coord.needsUpdate=B.dg.needsUpdate=true;
   B.shell.count=parts;B.shell.visible=true;
   Object.assign(audit,{surface,mode,active:true,instances:parts,drawCalls:1});
  }catch(e){hide();if(!warned){warned=true;console.warn('Forge attack material unavailable:',e);}}
 };
 const before=window.magpieNativeDraw;
 window.magpieNativeDraw=function(T,scene,camera,renderer){
  const v=before?.apply(this,arguments);
  if(id==='mouse')window.forgeMouseAttackMaterialDraw(T,scene,camera,renderer);
  else if(pool?.shell.visible)hide();
  return v;
 };
 window.forgeMouseAttackMaterialQA=Object.freeze({
  revision:'mouse-attack-surface-r1',roster(){return Object.keys(cfg);},read(){return {...audit};},
  inspect(){if(!viewer||!id)return null;const rank=viewer.star??star,v=source(id),variant=((attackIndex%3)+3)%3,s=cfg[id];
   if(!s)return null;
   const a=samples(v,id,rank,variant,s);return {source:a.names,count:a.parts.length};}
 });
})();

}
