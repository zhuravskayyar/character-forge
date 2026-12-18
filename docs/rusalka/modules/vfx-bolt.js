// Hero shot: a little wedge of marsh water gathered between moving fingers,
// pulled into a whipping lens with two different, ragged sheets of surface tension.
// Model-space procedural surfaces; no sprites or screen-facing billboards.
const PI=Math.PI,TAU=PI*2,cap=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=cap(x);return x*x*(3-2*x)};
/*
 * The drawable is a small fishbone of brine, never the full release→impact
 * path. Two swept back flukes, a dark glass midrib, and a forked nock
 * distinguish it from both the old spindle and a continuous beam.
 */
export const arrowLength=(o,t)=>Math.min(.418,Math.max(.26,o.distanceTo(t)*.43));
const glassInk=[0x194450,0x378897,0x75b9bc,0xc0ebe1,0xeffbf0,0x50959e,0x8bd8ce,0x2a6476];
export function createWaterArrow(T,parent,name,order,small=false){
 const coords=[],inks=[],indices=[];
 const pal=glassInk.map(x=>new T.Color(x));
 const V=(s,x,y,shade)=>{const i=coords.length/3,co=pal[shade];coords.push(s,x,y);inks.push(co.r,co.g,co.b);return i};
 const tri=(a,b,c)=>indices.push(a,b,c);
 // Coordinate convention: (length from liquid nock, crosswise, above).
 // Axial differences are proportions; transverse dimensions are scene units.
 const rings=[[0,.006],[.085,.020],[.18,.014],[.33,.012],[.52,.012],[.70,.015],[.81,.020],[.90,.013],[1,0]];
 const R=rings.map(([s,r],i)=>[V(s,+r,0,1),V(s,0,r*.78,i%3===0?4:3),V(s,-r,0,5),V(s,0,-r*.78,0)]);
 for(let i=1;i<R.length;i++)for(let j=0;j<4;j++){const k=(j+1)%4;tri(R[i-1][j],R[i-1][k],R[i][k]);tri(R[i-1][j],R[i][k],R[i][j])}
 tri(R[0][0],R[0][2],R[0][1]);tri(R[0][0],R[0][3],R[0][2]);
 // Fishtail: inward notches and backswept lobes, not a circular cone.
 function blade(sign,front,tip,edge,heel,ribHeight,brightness){
   const f=V(front,0,0,4),rear=V(heel,0,0,1),fluke=V(tip[0],sign*tip[1],tip[2],brightness),
    notch=V(edge[0],sign*edge[1],edge[2],7),top=V((front+heel)/2,sign*tip[1]*.27,ribHeight,3),
    underside=V((front+heel)/2,sign*tip[1]*.28,-ribHeight*.55,0);
   for(const [a,b] of [[f,fluke],[fluke,notch],[notch,rear],[rear,f]]){tri(a,b,top);tri(b,a,underside)}
 }
 for(const s of [-1,1]){
   blade(s,1,[.65,.069,-.010],[.70,.032,.001],.79,.019,s===1?2:6);
   blade(s,.24,[.004,.036,.009],[.055,.019,0],.115,.010,s===1?1:2);
 }
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(coords.length),3);
 pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(inks,3));geo.setIndex(indices);
 const dashUV=coords.filter((_,i)=>i%3===0);
 const uv=[];for(const n of dashUV)uv.push(n,.5);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:false,depthWrite:true,toneMapped:false});
 const time={value:0};
 mat.onBeforeCompile=sh=>{
   sh.uniforms.uBrineTime=time;
   sh.vertexShader='varying float vR40Length; varying vec3 vR40View;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vR40Length=uv.x; vR40View=mvPosition.xyz;');
   sh.fragmentShader='varying float vR40Length; varying vec3 vR40View; uniform float uBrineTime;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 n=normalize(cross(dFdx(vR40View),dFdy(vR40View))+vec3(1e-6)); vec3 e=normalize(-vR40View);
     n=faceforward(n,-e,n); float f=pow(1.-clamp(dot(n,e),0.,1.),2.);
     vec3 l=normalize(vec3(-.6,.8,.55)); float spec=pow(max(0.,dot(n,normalize(l+e))),22.);
     float ribbon=max(0.,1.-abs(vR40Length-fract(uBrineTime*1.9))/.085);
     diffuseColor.rgb=diffuseColor.rgb*(.85+.22*max(0.,n.y)) + vec3(.12,.22,.21)*f+vec3(.69,.93,.87)*spec*(.5+.5*ribbon);`);
 };
 mat.customProgramCacheKey=()=> 'r40.fishbone-arrow.1';
 const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.renderOrder=order;mesh.visible=false;mesh.frustumCulled=false;parent.add(mesh);
 const dir=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(),vertical=new T.Vector3(0,1,0);
 function draw(tip,heading,len,width,age,roll=0){
  mesh.visible=width>.003&&len>.001;
  if(!mesh.visible)return;
  dir.copy(heading).normalize();if(dir.lengthSq()<.5)dir.set(0,0,1);side.crossVectors(vertical,dir);if(side.lengthSq()<.0001)side.set(1,0,0);else side.normalize();up.crossVectors(dir,side).normalize();
  const a=pos.array,w=width*(small?.80:1),cs=Math.cos(roll),ss=Math.sin(roll);
  time.value=age;
  for(let i=0;i<coords.length;i+=3){
   const u=coords[i],s=(u-1)*len;
   // Small transverse wave pinned at both ends: thins the shaft without
   // making the arrow-tip miss the target, or the release tail slip away.
   const wave=w*.006*Math.sin(Math.PI*u)*Math.sin(7.7*u-age*18);
   const x=(coords[i+1]*cs-coords[i+2]*ss)*w+wave, y=(coords[i+1]*ss+coords[i+2]*cs)*w+wave*.4;
   a[i]=tip.x+dir.x*s+side.x*x+up.x*y;a[i+1]=tip.y+dir.y*s+side.y*x+up.y*y;a[i+2]=tip.z+dir.z*s+side.z*x+up.z*y;
  }
  pos.needsUpdate=true;
 }
 return {mesh,draw,dispose(){mesh.removeFromParent();geo.dispose();mat.dispose()}};
}
// Head position: at release the nock is against the fingertips, a formed
// arrow-length in front of actor. At impact the actual tip reaches the mark.
export function sampleBoltPoint(out,origin,target,progress){
 const u=cap(progress),D=origin.distanceTo(target),pre=Math.min(.57,arrowLength(origin,target)/Math.max(.001,D));
 out.lerpVectors(origin,target,pre+(1-pre)*u);
 out.y+=Math.sin(PI*u)**2*Math.min(.10,.09*D);
 return out;
}

export function createBoltVfx(T,root){
  const group=new T.Group();group.name='Rusalka • riverglass dart';group.visible=false;root.add(group);
  const own=[],c=new T.Vector3();
  const arrow=createWaterArrow(T,group,'Riverglass arrow · twin fluke and forked nock',32);
  const tip=new T.Vector3(),next=new T.Vector3();
  const axis=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(),yaxis=new T.Vector3(0,1,0);
  const colorCache=new Map(),phaseTime={value:0};
  function color(rgb){let co=colorCache.get(rgb);if(!co){co=new T.Color(rgb);colorCache.set(rgb,co)}return co}
  function tube(name,rows,cols,baseColors,order,opacity=1,gloss=false){
    // Share topology across animation frames. UV.x follows the cast, UV.y follows the
    // wrap around its surface: a short, moving wet highlight, not procedural noise.
    const n=rows*cols,arr=new Float32Array(3*n),colsArr=new Float32Array(3*n),uv=new Float32Array(2*n),idx=[];
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const k=i*cols+j,u=i/(rows-1),co=color(baseColors[j%baseColors.length]);
      const shade=.69+.31*ease(u/.72);
      colsArr.set([co.r*shade,co.g*shade,co.b*shade],k*3);
      uv.set([u,j/cols],k*2);
      if(i+1<rows){let z=i*cols+(j+1)%cols;idx.push(k,z,z+cols,k,z+cols,k+cols)}
    }
    const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(arr,3);
    pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);geo.setAttribute('color',new T.BufferAttribute(colsArr,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity>=1,toneMapped:false});
    if(gloss){mat.onBeforeCompile=shader=>{
      shader.uniforms.uBrineAge=phaseTime;
      shader.vertexShader='varying vec2 vBrineUv; varying vec3 vBrineNormal;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vBrineUv=uv;').replace('#include <project_vertex>','#include <project_vertex>\n vBrineNormal=normalMatrix * normal;');
      // View-space surface curvature, a broken sky reflection and two sharp
      // specular islands. No time-based pulsing or ever-present luminous outline.
      shader.fragmentShader='varying vec2 vBrineUv; varying vec3 vBrineNormal; uniform float uBrineAge;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 n=normalize(vBrineNormal);
      vec3 e=vec3(0.,0.,1.); n=faceforward(n,-e,n);
      float rim=pow(1.-clamp(dot(n,e),0.,1.),2.8);
      float wave=sin(vBrineUv.x*11.+sin(6.28318*vBrineUv.y)*2.-uBrineAge*4.5);
      vec3 l=normalize(vec3(-.39,.72,.72));
      vec3 l2=normalize(vec3(.74,.49,.42));
      float flash=pow(max(0.,dot(n,normalize(l+e))),18.);
      float spark=pow(max(0.,dot(n,normalize(l2+e))),48.);
      vec3 wetSky=vec3(.18,.32,.32)*smoothstep(.20,.83,n.y+.075*wave);
      diffuseColor.rgb=diffuseColor.rgb*(.54+.34*max(0.,n.y)) + wetSky + rim*vec3(.13,.21,.17)
        + vec3(.90,1.,.84)*(.92*flash+.84*spark);`);
    };mat.customProgramCacheKey=()=> 'rusalka40.captured-water.v2';}
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;group.add(mesh);own.push(mesh);
    return {mesh,rows,cols,arr,pos};
  }
  // One connected volume is used through the scoop, the palm hold and release.
  // Never bolt shapes onto the wrist or the face. The bright marks lie on the water.
  const body=tube('Captured water · contiguous body',15,9,[0x246574,0x378793,0x60b6bb,0x99d5c6,0xc0ebe1,0x63adb1,0x398999,0x317888,0x245560],30,.96,true);
  body.mesh.material.depthWrite=true;body.mesh.material.side=T.FrontSide;
  const lip=tube('Wet highlight · bonded to the surface',9,4,[0x8bc4c1,0xcae9d8,0xe3f4dc,0x83bcb9],31,.91);
  const neck=tube('Scoop · stretching meniscus',11,6,[0x296e78,0x419099,0x7bbbaa,0xb6dacc,0x5da7a4,0x2c727e],29,.88,true);
  const wake=tube('Scoop · curved surface lip',16,4,[0x316c71,0x79a79a,0xabc8b4,0x3e888c],26,.78);
  const drops=tube('Snapped liquid · delayed droplets',12,5,[0x3f919a,0x86c3b5,0xd3e7d5,0x83b5a6,0x2f7580],32,.96);
  const dropIndices=[];for(let i=0;i<4;i++){const base=i*15;for(let r=0;r<2;r++)for(let j=0;j<5;j++){const a=base+r*5+j,b=base+r*5+(j+1)%5;dropIndices.push(a,b,b+5,a,b+5,a+5)}}drops.mesh.geometry.setIndex(dropIndices);
  function at(buf,i,j,center,sx,uy,az=0){const k=(i*buf.cols+j)*3;buf.arr[k]=center.x+side.x*sx+up.x*uy+axis.x*az;buf.arr[k+1]=center.y+side.y*sx+up.y*uy+axis.y*az;buf.arr[k+2]=center.z+side.z*sx+up.z*uy+axis.z*az}
  function orient(o,target){axis.subVectors(target,o);const l=axis.length();if(l<1e-5)axis.set(0,0,1);else axis.divideScalar(l);side.crossVectors(yaxis,axis);if(side.lengthSq()<1e-8)side.set(1,0,0);else side.normalize();up.crossVectors(axis,side).normalize();return Math.max(.001,l)}
  function position(buf,i,center,r1,r2,theta=0){for(let j=0;j<buf.cols;j++){const h=TAU*j/buf.cols,dx=r1*Math.cos(h),dy=r2*Math.sin(h);at(buf,i,j,center,dx*Math.cos(theta)-dy*Math.sin(theta),dx*Math.sin(theta)+dy*Math.cos(theta))}}
  const center=new T.Vector3(),handCenter=new T.Vector3(),rotated=new T.Vector3(),surface=new T.Vector3(),mark=new T.Vector3(),other=new T.Vector3(),waterline=.016;
  const hide=()=>{group.visible=false;arrow.mesh.visible=false;for(const m of own)m.visible=false};
  const satSin=x=>Math.max(0,Math.sin(PI*x));
  const pulse=(p,a,b,c,d)=>ease((p-a)/(b-a))*(1-ease((p-c)/(d-c)));
  function droplet(i,v,r,h){
    for(let k=0;k<3;k++)for(let j=0;j<5;j++){const q=TAU*j/5,rad=k===1?r:0;at(drops,3*i+k,j,v,rad*Math.cos(q),rad*.95*Math.sin(q),k===0?-h:k===1?h*.23:h)}
  }
  // Modified ellipsoid. Slight hydrostatic sag and a single curled rim, rather
  // than bands radiating from her hand. Complexion and eye remain unobscured.
  function showWater(base,length,width,depth,tilt,flow,stretch){
    function section(u){
      const theta=PI*u, cs=Math.cos(theta), sn=Math.max(0,Math.sin(theta));
      const axial=-cs*length+(stretch?length*(.20*sn-.15)*sn:0);
      const girth=sn*(1-.23*cs*stretch)*(1+.047*Math.sin(1.7*theta+flow));
      c.copy(base).addScaledVector(axis,axial).addScaledVector(up,-depth*(.19+.14*Math.sin(flow))*(1-cs*cs)).addScaledVector(side,width*.135*(1-cs*cs)*Math.sin(2.4*u+flow));
      return girth;
    }
    body.mesh.visible=lip.mesh.visible=true;
    for(let i=0;i<body.rows;i++){
      const u=i/(body.rows-1),g=section(u);
      position(body,i,c,width*g,depth*g,tilt+.45*u+.07*Math.sin(flow+TAU*u));
    }
    for(let i=0;i<lip.rows;i++){
      const v=i/(lip.rows-1),u=.45+.36*v,g=section(u),theta=tilt+.45*u+.07*Math.sin(flow+TAU*u),a=.81+.44*v+.15*Math.sin(flow);
      const x=width*g*Math.cos(a),y=depth*g*Math.sin(a);
      c.addScaledVector(side,x*Math.cos(theta)-y*Math.sin(theta)).addScaledVector(up,x*Math.sin(theta)+y*Math.cos(theta));
      const r=.063*width*Math.pow(satSin(v),.75);position(lip,i,c,r,r*.49,theta);
    }
    body.pos.needsUpdate=lip.pos.needsUpdate=true;body.mesh.geometry.computeVertexNormals();
  }
  function update(s){
    hide();const atk=s.attack,origin=s.origin,target=s.targets?.[0];
    if(s.mode!=='attack'||!atk||!origin||!target)return;
    const p=atk.p,age=atk.age,muzzle=s.muzzle||origin,palm=s.palm||muzzle;
    if(!Number.isFinite(p)||!Number.isFinite(age))return;
    const pre=age<-.00001,flight=s.flight??.40,wet=pulse(p,.043,.125,.186,.292);
    if((pre&&p<.044)||age>flight+.045)return;
    group.visible=true;phaseTime.value=s.t||0;
    const flow=5*p-.25;
    surface.copy(s.scoop||muzzle);surface.y=waterline+.003;
    if(pre){
      // In the scoop the mass sits IN the cupped hand. During extension it rolls
      // along the two leading digits; at release its center meets their tips.
      const roll=ease((p-.39)/.09),fill=ease((p-.055)/.127);
      handCenter.lerpVectors(palm,muzzle,.455+.545*roll);
      handCenter.y+=.043*fill*(1-roll);
      const knit=ease((p-.300)/.171),fillRadius=.035*fill*(1-knit),flat=.38+.62*ease((p-.09)/.14);
      other.subVectors(muzzle,palm);
      if(other.lengthSq()<1e-8)other.subVectors(target,muzzle);
      other.normalize();rotated.subVectors(target,muzzle).normalize();other.lerp(rotated,roll).normalize().add(handCenter);
      orient(handCenter,other);
      if(fillRadius>.001)showWater(handCenter,.050*fill*(1-knit),fillRadius,fillRadius*flat,.10+.55*(1-roll),flow,roll*.25);
      if(knit>.002){
        // The fluid collects against the lower palm, then the forked tail
        // tracks forward down the index and middle fingers during extension.
        const tail=mark.lerpVectors(handCenter,muzzle,ease((p-.321)/.145));
        next.subVectors(target,tail).normalize();const L=arrowLength(muzzle,target)*knit;
        tip.copy(tail).addScaledVector(next,L);
        arrow.draw(tip,next,L,knit,.02+1.82*p,1.24);
      }
      if(wet>.0005){
        // Water follows the fingers off the surface, then tears at its thinnest
        // point. Its lower edge withdraws toward the hand before it disappears.
        neck.mesh.visible=true;
        const peel=ease((p-.172)/.090),bottom=peel*.83;
        for(let i=0;i<neck.rows;i++){
          const v=i/(neck.rows-1),u=bottom+(1-bottom)*v;
          c.lerpVectors(surface,handCenter,u);c.y-=.036*satSin(u);c.x+=.028*satSin(u)*Math.cos(1.9+3.1*u);
          const rad=wet*(.012+.036*Math.pow(1-v,3)+.015*v*v)*(1-.70*peel*(1-v));
          // Cross-sections are horizontal, independent of how the palm rotates.
          for(let j=0;j<neck.cols;j++){let h=TAU*j/neck.cols,ind=(i*neck.cols+j)*3;neck.arr[ind]=c.x+rad*Math.cos(h);neck.arr[ind+1]=Math.max(.018,c.y);neck.arr[ind+2]=c.z+rad*Math.sin(h)}
        }neck.pos.needsUpdate=true;neck.mesh.geometry.computeVertexNormals();
      }
      const spread=pulse(p,.055,.116,.185,.300);
      if(spread>.001){
        // A short, broken crescent disturbed at the source, not a ping/radius decal.
        wake.mesh.visible=true;
        for(let i=0;i<wake.rows;i++){
          const u=i/(wake.rows-1),h=-.84+3.71*u+.16*Math.sin(3*u),rad=.049+.12*ease((p-.055)/.245);
          const rr=.009*spread*Math.pow(satSin(u),.8);c.copy(surface);c.x+=Math.cos(h)*rad;c.z+=Math.sin(h)*rad*.69;c.y+=.006+.008*satSin(u)*spread;
          for(let j=0;j<wake.cols;j++){const q=TAU*j/wake.cols,ind=(i*wake.cols+j)*3;wake.arr[ind]=c.x+rr*Math.cos(q)*Math.cos(h);wake.arr[ind+1]=c.y+rr*.63*Math.sin(q);wake.arr[ind+2]=c.z+rr*Math.cos(q)*Math.sin(h)}
        }wake.pos.needsUpdate=true;
      }
      const drip=pulse(p,.166,.208,.265,.334);
      if(drip>.001){
        drops.mesh.visible=true;orient(surface,handCenter);
        for(let i=0;i<4;i++){
          const q=cap((p-.167-i*.012)/.138),v=cap(.15+i*.13+.27*(1-q)-q*q*.41);
          mark.lerpVectors(surface,handCenter,v);mark.x+=drip*.013*Math.sin(2.2+i*2.489);mark.z+=drip*.019*Math.cos(i*2.489);mark.y=Math.max(.017,mark.y);
          const r=.0125*drip*(.63+.14*(i%3));droplet(i,mark,r,1.33*r);
        }drops.pos.needsUpdate=true;
      }
      return;
    }
    const q=cap(atk.progress||0),fade=1-ease((age-flight)/.047);
    if(fade<.005)return;
    sampleBoltPoint(tip,origin,target,q);
    const dq=q<.999?.005:-.005;
    sampleBoltPoint(next,origin,target,cap(q+dq));
    if(dq>0)axis.subVectors(next,tip);else axis.subVectors(tip,next);
    axis.normalize();
    // Exact straight orientation at the join. Arc rises gently after detachment.
    rotated.subVectors(target,origin).normalize();axis.lerp(rotated,1-ease(q/.13)).normalize();
    const length=arrowLength(origin,target)*fade,rank=cap(((s.rank||1)-1)/2);
    arrow.draw(tip,axis,length,fade*(1+.045*rank),s.t||age,1.24-.20*Math.sin(PI*q));
    const shed=ease(age/.072)*fade*(1-ease((q-.87)/.13));
    if(shed>.001){
      drops.mesh.visible=true;other.copy(tip).add(axis);orient(tip,other);
      for(let i=0;i<4;i++){
        const ageQ=cap((q-.008*(1+i))/.18),toss=ageQ*(1-ease((q-.78)/.22));
        const trail=.015+.027*i, theta=1.96+i*2.39996;
        mark.copy(tip).addScaledVector(axis,-length-(trail*toss))
           .addScaledVector(side,(.014+.012*i)*Math.cos(theta)*toss)
           .addScaledVector(up,(.021+.006*i)*Math.sin(theta)*toss-.009*toss);
        const r=(.0104-.00125*i)*shed;droplet(i,mark,r,1.9*r);
      }drops.pos.needsUpdate=true;
    }
  }
  hide();return {group,update,dispose(){group.removeFromParent();arrow.dispose();for(const m of own){m.geometry.dispose();m.material.dispose()}}};
}
