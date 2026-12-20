/* Character Forge · Hare painted surfaces (ear stitch, flight, tear, rewind). */
;(()=>{
 'use strict';
 const style={rewindGate:[24,'#17102c','#ac79f2','#e1ffed']};
 const v=(p,q)=>p.map((x,i)=>x-q[i]),m=(p,k)=>p.map(x=>x*k),add=(p,q)=>p.map((x,i)=>x+q[i]);
 const dot=(p,q)=>p.reduce((r,x,i)=>r+x*q[i],0),norm=p=>m(p,1/(Math.hypot(...p)||1));
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
 const sat=x=>Math.max(0,Math.min(1,x)),valid=p=>p?.length===3&&p.every(Number.isFinite);
 let state=null,frame=null,nativeStats={shown:0,depthTest:true,history:0};
 function opticalSize(){return 1+.35*sat(((viewer.dist/Math.max(.15,viewer.zoom||1))-8.5)/8.5);}
 function sample(t=clock){
  if(id!=='hare'||!viewer||!['attack','cast'].includes(clip))return null;
  const q=clip==='cast',rank=Math.max(1,Math.min(3,star));
 if(q){
  const k=window.hareRewindPreview,R=k.timeline,f=k.state(t,rank);
  if(t<R.entryOpen||t>=R.exitClose)return null;
  // Four beats: a slit tears, the vortex catches the step, then reverses at the return point.
  const entry=t<R.arrive,age=t-(entry?R.entryOpen:R.arrive);
  const p=(x,a,b)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x);};
  const width=entry?p(t,R.entryOpen+.025,R.entryOpen+.15)*(1-p(t,R.enter-.012,R.arrive-.009)):
   (.48+.52*p(age,0,.043))*(1-p(age,.065,R.exitClose-R.arrive));
  const rise=entry?p(age,0,.088):1-p(age,.09,.28);
  const accent=entry?1-p(Math.abs(t-R.enter),.006,.088):1-p(age,.012,.14);
  const fade=entry?p(age,0,.028)*(1-p(t,R.arrive-.05,R.arrive)):1-p(age,.145,.30);
  const wind=entry?age*5.8+1.4*p(t,R.step-.03,R.enter):age*13.-.40*p(age,0,.06);
  return {type:entry?'entry':'exit',p:entry?f.entry:f.exit,dir:[0,0,1],u:wind,fade,rise,accent,
   rank,scale:.91,variant:0,tag:'rewindGate',shape:'hareRewindGate',style:style.rewindGate,cel:true,castLite:true,hits:false,aperture:width,exit:!entry};
 }
  {
   const shot=window.hareWeaverQA.spaceShot(t);if(!shot)return null;
   const {release,impact,tips,pos,start,end,hit,seed,style:beat}=shot;
   const age=t-impact,span=beat.impactHold,ink=[
    ['#242244','#79ebce','#efffdf'],['#33204b','#b88cf8','#f8eaff'],['#2b1143','#9465e7','#f3fff0']
   ][seed];
   const paper=k=>[k,...ink],base={rank,variant:seed,cel:true,scale:opticalSize(),hits:false};
   if(t>=beat.draw&&t<release&&tips.every(valid)){
    const u=sat((t-beat.draw)/(release-beat.draw)),p=m(add(...tips),.5);
    return {...base,type:'weave',p,tips,dir:norm(v(end,start)),u,fade:sat(u*(seed===2?3.5:4.7)),style:paper(19),tag:'loom',shape:'hareLoom'};
   }
   if(t>=release&&t<impact){
    const u=shot.u,travel=Math.hypot(...v(pos,start));
    return {...base,type:'flight',p:pos,dir:norm(shot.direction),u,
      fade:.99,style:paper(20),tag:'unwind',shape:'hareUnwind',reach:Math.min([.54,.83,.62][seed],.13+travel)};
   }
   if(hit&&age>=0&&age<span){
    const u=age/span;return {...base,type:'contact',p:end,hitPoint:end,dir:norm(shot.direction),u,fade:(1-u)**.70,
     style:paper(21),tag:'tear',shape:'hareTear',hits:true};
   }
   return null;
  }
 }
 const VERT=`varying vec2 uv0;varying vec3 worldPos;
 void main(){uv0=uv;worldPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const FRAG=`varying vec2 uv0;varying vec3 worldPos;
 uniform vec3 ink,body,light;uniform float motif,phase,op,layer,cel,portalAccent;
 float hash(vec2 p){return fract(sin(dot(p,vec2(119.3,247.7)))*43758.5453);}
 float noise(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1.,0.)),f.x),mix(hash(b+vec2(0.,1.)),hash(b+vec2(1.)),f.x),f.y);}
 void main(){
   float x=uv0.x,y=uv0.y,t=phase;
   if(motif>23.5){
    // Tapered bands of ink wrap an empty center. Bright pigment is local
    // to the folds, plus one contact pulse; no particles or scene refraction.
    vec2 p=(uv0-.5)*2.;
    float r=length(p),a=atan(p.y,p.x+.00001),signDir=layer<.5?1.:-1.;
    float roll=a+signDir*(t+3.45*(1.-r)+2.05*(1.-r)*(1.-r));
    float tooth=.58*sin(22.*a+9.*r)+.42*cos(37.*a-18.*r);
    float tendril=pow(max(0.,cos(3.*roll+.14)),4.1);
    float edgeR=.74+.173*tendril+.044*cos(5.*a-signDir*t)+.020*tooth;
    float cover=1.-smoothstep(edgeR-.025,edgeR+.008,r);
    if(cover<.015)discard;
    float bristle=sin(3.*roll+.16*sin(a*7.+r*26.));
    float belt=smoothstep(-.40,.61,bristle)*smoothstep(.19,.62,r);
    float top=smoothstep(.57,.84,bristle+.09*sin(r*46.+a*13.))*smoothstep(.31,.81,r);
    float nib=1.-smoothstep(.015,.044,abs(bristle-.74-.083*sin(a*12.+r*35.)));
    float grain=.8+.20*tooth;
    float seam=nib*smoothstep(.32,.68,r)*(.56+.44*tendril)*grain;
    float rim=(1.-smoothstep(.011,.042,abs(r-edgeR+.024)))*(.23+.77*tendril);
    float throat=1.-smoothstep(.10,.30,r);
    float flash=portalAccent*(.66*rim+.53*seam+.72*throat);
    vec3 fill=mix(ink*.32,body,clamp(.65*belt*grain+.39*top,0.,1.));
    fill=mix(fill,light,clamp(.65*seam+.34*rim+flash,0.,.98));
    gl_FragColor=vec4(pow(max(fill,vec3(0.)),vec3(.69)),cover*min(1.,op*1.12));return;
   }

   if(cel>.5){
    // Matte cels: the interior stays inked. Broken bristles only roughen
    // the perimeter, while the stroke pulls back into itself on exit.
    float p=x-.5;
    float grain=noise(vec2(57.*x,117.*y));
    float tooth=noise(vec2(34.*x+layer*11.,15.*y));
    float sweep=motif>17.5?.104*sin(x*8.6+.15):
      motif>16.5?.102*sin(x*10.+phase*6.):
      motif>15.5?.12*sin(x*11.+.8):
      motif>13.5&&motif<14.5?-.28*p:motif>12.5&&motif<13.5?.29*p:.13*p;
    float bend=mix(sweep,0.,exp(-abs(p)*21.));
    float d=y-.5-bend+(tooth-.5)*.11;
    float taper=pow(max(0.,sin(3.141593*x)),.57);
    if(motif>16.5&&motif<17.5)taper=smoothstep(.0,.055,x)*pow(max(0.,1.-x),.43);
    float retract=1.-smoothstep(.48,1.,phase)*.78;
    if(motif>16.5&&motif<17.5)retract=1.;
    float width=(.29+.046*tooth)*taper*retract;
    if(motif>16.5&&motif<17.5)width*=1.13;
    if(motif>18.5){
     // Dry ink: staggered bristles along the silhouette, not a flat ribbon.
     float bristle=sin(76.*x+layer*2.+6.*tooth)*sin(21.*x-layer);
     d=y-.5+.076*sin(13.*x+layer*.61)+(tooth-.5)*.13;
     width=(.29+.065*tooth+.034*bristle)*taper*(motif<20.5?1.:retract);
    }
    float rag=(grain-.5)*.042;
    float shape=1.-smoothstep(width-.016,width+.031,abs(d)+rag);
    shape*=smoothstep(.012,.065,taper);
    float painted=1.-smoothstep(width*.72,width*.88,abs(d));
    float fold=step(-.06+.073*sin(14.*x+tooth),d);
    float stripe=(1.-smoothstep(.034,.083,abs(d-width*(.31+.095*sin(x*15.)))))*painted;
    vec3 fill=mix(body,light,.12+.17*step(.6,tooth)+.14*fold+.56*stripe);
    vec3 color=mix(ink,fill,painted);
    float alpha=shape*min(1.,op*1.35);
    if(alpha<.025)discard;
    gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.69)),alpha);return;
   }
   discard;
 }`;
 function meshKit(T,scene){
  if(state?.scene===scene)return state;
  if(state)for(const mesh of state.meshes){state.scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
  const meshes=[];
  for(let i=0;i<3;i++){
   const geo=new T.PlaneGeometry(1,1,40,10);
   const mat=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{ink:{value:new T.Color()},body:{value:new T.Color()},light:{value:new T.Color()},motif:{value:0},phase:{value:0},op:{value:0},layer:{value:i},cel:{value:0},portalAccent:{value:0}}});
   const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=10+i;scene.add(mesh);meshes.push(mesh);
  }
  return state={scene,meshes};
 }
 function surface(f,x,y,l){
  const shape=f.shape,u=f.u,H=Math.PI, phase=x*2-1;
  if(shape==='hareLoom'){
   const [a,b]=f.tips,bridge=norm(v(b,a)),back=norm(cross(bridge,[0,1,0])),up=norm(cross(back,bridge));
   const bell=Math.sin(Math.PI*x),s=f.scale,span=m(v(b,a),x),k=l-1,style=f.variant;
   const stroke=(y-.5)*[.18,.21,.23][style]*bell*s;
   let along,over,depth;
   if(style===0){ // low crossover pulls taut between tips
    const zig=Math.sin(2*Math.PI*x+k*1.1+u*5)*(1-.47*u),cut=Math.sin(x*Math.PI*4+k)*.026;
    along=stroke*.32;over=(.105+.14*zig+k*.13+cut)*bell*s+stroke;depth=(.13*zig+.078)*bell*s;
   }else if(style===1){ // high, folded helix from left ear to right
    const th=x*5.7+l*2.094+u*9.4;
    along=(.105+.10*u)*Math.cos(th)*bell*s+stroke*.28;
    over=(.19+(.087+.11*u)*Math.sin(th)+.14*u)*bell*s+stroke;
    depth=(.11+.18*u)*Math.cos(th+.7)*bell*s;
   }else{ // stitches gather into a kink, not a suspended orb
    const pull=sat((u-.56)/.44),h=Math.tanh((x-.5)*8),shiver=Math.sin(x*30.+u*12.)*.052;
    along=(-.22*(x-.5)*pull+(x-.5)*.22*(1-pull))*bell*s+stroke*.22;
    over=(.27+.21*h*Math.sin(u*3.1)+k*(.19-.066*pull)+shiver)*bell*s+stroke*1.24;
    depth=(.13+k*.155+.14*pull)*bell*s;
   }
   return add(add(a,span),add(m(bridge,along),add(m(up,over),m(back,depth))));
  }
  if(shape==='hareRewindGate'){
   const a=(x-.5)*2,b=(y-.5)*2,open=f.aperture,s=f.scale;
   const width=s*(.046+.73*open),height=s*(.09+.96*Math.max(open,f.rise));
   // One aperture on the physical crossing plane. Its edge turns into
   // depth; its center never moves in x/y/z as it opens and closes.
   return [f.p[0]+a*width+.088*b*height,f.p[1]+b*height,
    f.p[2]+.16*a*width-.075*open*(a*a+b*b)*s];
  }
  if(shape==='hareUnwind'||shape==='hareTear'){
   const axis=norm(f.dir),right=norm(cross([0,1,0],axis)),roof=norm(cross(axis,right)),flight=shape==='hareUnwind';
   const bell=Math.sin(Math.PI*x),phase0=l*2.094+u*7.0;
   const style=f.tag==='manaFold'?0:f.variant;
   if(flight){
    const z=-x*f.reach*f.scale,d=bell*f.scale,breadth=(y-.5)*d,k=l-1;
    let a,b;
    if(style===0){ // taut stitched slash; no detached point
     const pinch=Math.sin(x*6-u*5),fork=l===0?-1:1;
     a=d*(fork*.106+.063*pinch)+breadth*.31;
     b=d*(.104*Math.sin(x*4.5)+fork*(.067+.052*pinch))+breadth*.48;
    }else if(style===1){ // broad turning braid, visibly opens in flight
     const roll=x*5.5+phase0,open=.69+.31*Math.sin(Math.PI*u);
     a=d*open*(.21*Math.cos(roll)+.106*k)+breadth*.56*Math.cos(roll);
     b=d*open*(.23*Math.sin(roll)+.17*x)+breadth*.50*Math.sin(roll);
    }else{ // two torn edges of one moving fold, joined at the front
     const tear=bell*(.59+.41*Math.sin(Math.PI*u)),side=k;
     const buckle=Math.tanh((x-.33-.045*side)*9.)*.085;
     // Both edges curl outward; the center is a narrower twisting seam.
     a=d*(side*(.14+.24*tear)+.11*Math.sin(4*x+u*3))*1.22+breadth*(side===0?.37:.76);
     b=d*(.12*Math.sin(x*8.+side+u*2)+side*.21+buckle)+breadth*(side===0?.26:.56);
    }
    return add(f.p,add(m(right,a),add(m(roof,b),m(axis,z))));
   }
   const k=x-.5,len=f.scale*([.48,.65,.83][style]+.25*u),w=(y-.5)*[.32,.42,.48][style]*f.scale*bell;
   let a,b,c;
   if(style===0){a=len*(k*1.18)+w*.2;b=len*(k*.57+(l===0?.34:-.36)*k*k)+w*.92;c=-len*k*k*.48;}
   else if(style===1){a=len*(k*.91+(l===1?-.61:.49)*k*k)+w*.39;b=len*(k*(l===1?-.37:.98)+.62*k*k)+w*.83;c=-len*k*k*.73;}
   else{const fold=l===0?1:-1;a=len*(k*(l===0?.83:1.04)+fold*.93*k*k)+w*.54;b=len*(fold*k*.85+.77*k*Math.abs(k))+w*.77;c=-len*k*k*.61;}
   return add(f.p,add(m(right,a),add(m(roof,b),m(axis,c))));
  }
  return f.p;
 }
 function draw(T,scene){
  frame=sample();nativeStats={shown:0,depthTest:true,history:0};
  if(!frame||frame.fade<.02){if(state)for(const mesh of state.meshes)mesh.visible=false;return;}
  const k=meshKit(T,scene),f=frame;
  for(let l=0;l<k.meshes.length;l++){
   const mesh=k.meshes[l],attribute=mesh.geometry.attributes.position,U=mesh.geometry.attributes.uv;
   const weaving=f.tag==='loom'||f.tag==='unwind';
   if((f.castLite&&l>0)||(weaving&&f.variant===0&&l===2)||(!weaving&&l===2)){mesh.visible=false;continue;}
   for(let i=0;i<U.count;i++){
    const p=surface(f,U.getX(i),U.getY(i),l);attribute.setXYZ(i,...p);
   }
   attribute.needsUpdate=true;
   const [key,dark,tint,hot]=f.style,un=mesh.material.uniforms;
   un.ink.value.set(dark);un.body.value.set(tint);un.light.value.set(hot);
   un.motif.value=key;un.phase.value=f.u;un.op.value=f.fade*(l===0?1.19:l===1?.83:.79);
   un.cel.value=1;un.layer.value=f.shape==='hareRewindGate'&&f.exit?1:l;
   un.portalAccent.value=f.accent||0;
   mesh.visible=true;nativeStats.shown++;
  }
 }
 let fx=null;
 function fallback(){
  if(id!=='hare'||backend==='three'){if(fx)fx.hidden=true;return;}
  const f=sample(),e=$('#viewport');
  if(!f||!e||f.fade<.02){if(fx)fx.hidden=true;return;}
  if(!fx){fx=document.createElement('canvas');fx.id='harePaintedFallback';fx.setAttribute('aria-hidden','true');
   Object.assign(fx.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});e.append(fx);}
  const w=e.clientWidth,h=e.clientHeight;
  if(fx.width!==w)fx.width=w;if(fx.height!==h)fx.height=h;
  const ctx=fx.getContext('2d');if(!ctx)return;
  fx.hidden=false;ctx.clearRect(0,0,w,h);
  const ya=viewer.yaw*Math.PI/180,pi=viewer.pitch*Math.PI/180,d=viewer.dist/viewer.zoom,t=viewer.target;
  const eye=[t[0]+d*Math.cos(pi)*Math.sin(ya),t[1]+d*Math.sin(pi),t[2]+d*Math.cos(pi)*Math.cos(ya)];
  const mat=mvLookAt(eye,t,[0,1,0]),fov=h/(2*Math.tan(.62/2));
  function proj(p){const a=vfxPoint(mat,...p);return a[2]<-.10?[w*.5-a[0]*fov/a[2],h*.5+a[1]*fov/a[2]]:null;}
  if(f.shape==='hareRewindGate'){
   const at=(theta,r)=>proj(surface(f,.5+.5*r*Math.cos(theta),.5+.5*r*Math.sin(theta),0));
   const sign=f.exit?-1:1,phase=f.u;
   ctx.fillStyle=f.style[1];ctx.globalAlpha=f.fade;ctx.beginPath();
   for(let i=0;i<64;i++){
    const a=2*Math.PI*i/64,k=a+sign*(phase+1.02),r=.75+.16*Math.max(0,Math.cos(k*3))**4+.037*Math.cos(a*5-sign*phase);
    const p=at(a,r);if(p)ctx.lineTo(...p);
   }
   ctx.closePath();ctx.fill();
   for(let arm=0;arm<3;arm++)for(let band=0;band<2;band++){
    ctx.fillStyle=f.style[band?3:2];ctx.globalAlpha=f.fade*(band?.65+.34*f.accent:.94);
    ctx.beginPath();
    for(let side=0;side<2;side++)for(let i=0;i<=22;i++){
     const x=(side?22-i:i)/22,r=.22+x*.60,roll=3.45*(1-r)+2.05*(1-r)**2;
     const ang=arm*2.094-sign*(phase+roll)+band*.19;
     const taper=Math.sin(Math.PI*x)**.72;
     const skew=(side?-1:1)*(band?.17:.58)*taper*(.78+.22*Math.sin(x*33+arm));
     const p=at(ang+skew,r);if(p)ctx.lineTo(...p);
    }
    ctx.closePath();ctx.fill();
   }
   if(f.accent>.22){
    ctx.fillStyle=f.style[3];ctx.globalAlpha=f.fade*f.accent*.84;ctx.beginPath();
    for(let i=0;i<12;i++){
     const a=2*Math.PI*i/12,r=(i%2?.054:.128)*f.accent;
     const p=at(a+phase,r);if(p)ctx.lineTo(...p);
    }
    ctx.closePath();ctx.fill();
   }
   ctx.globalAlpha=1;return;
  }
  if(f.cel){
   const layers=f.castLite?1:(f.tag==='loom'||f.tag==='unwind')?(f.variant===0?2:3):f.cel&&f.type==='windup'?1:2;
   for(let l=0;l<layers;l++)for(let band=0;band<3;band++){
    ctx.fillStyle=f.style[band+1];ctx.globalAlpha=f.cel?Math.min(1,f.fade*(l?1.11:1.55)):f.fade*([.85,.89,.81][band])*(l?.49:1);
    ctx.beginPath();
    for(let k=0;k<2;k++)for(let i=0;i<=36;i++){
     const x=(k?36-i:i)/36,taper=Math.sin(Math.PI*x)**.72;
     const rough=.05*Math.sin(91*x+band)+.035*Math.sin(143*x);
     const y=.5+(band===2?.095:0)+(k?-1:1)*([.35,.245,.058][band]+rough)*taper*(f.cel&&f.hits?1-.78*sat((f.u-.48)/.52):1);
     const p=proj(surface(f,x,y,l));if(p)ctx.lineTo(...p);
    }
    ctx.closePath();ctx.fill();
   }
   ctx.globalAlpha=1;return;
  }
 }
 const previousDraw=window.magpieNativeDraw;
 let warmedCastScene=null;
 function prewarmHareCast(T,scene,camera,renderer){
  if(warmedCastScene===scene||id!=='hare'||clip!=='idle'||!window.hareWeaverQA?.woven||
     !renderer?.compile)return;
  warmedCastScene=scene;
  const run=()=>{
   if(id!=='hare'||clip!=='idle'||warmedCastScene!==scene){warmedCastScene=null;return;}
   const mesh=meshKit(T,scene).meshes[0];
   mesh.visible=true;mesh.material.uniforms.op.value=0;
   try{if(renderer.compileAsync)renderer.compileAsync(scene,camera).catch(()=>{});else renderer.compile(scene,camera);}
   finally{mesh.visible=false;}
  };
  if(window.requestIdleCallback)requestIdleCallback(run,{timeout:320});else setTimeout(run,0);
 }
 window.magpieNativeDraw=function(T,scene,camera,renderer){
  const r=previousDraw?.(T,scene,camera,renderer);if(id==='hare'||state?.meshes.some(m=>m.visible))draw(T,scene);prewarmHareCast(T,scene,camera,renderer);
  if(fx)fx.hidden=true;return r;
 };
 const baseline=window.forgeVfxV2.sample;
 window.forgeVfxV2.sample=function(source){
  if(id==='hare'&&['attack','cast'].includes(clip))return [];
  return baseline.call(this,source);
 };
 window.forgeHareSpaceDraw=true;
 window.forgeHareArtFallback=fallback;
 window.forgeHareArtQA={sample,surface,stats:()=>nativeStats,frame:()=>frame,depth:()=>state?.meshes.every(m=>m.material.depthTest)??true};
})();
