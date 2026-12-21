/* KOLO PANGO R4 · Shield Crash: grounded heel impact, two staggered painted fronts. */
;(()=>{
'use strict';
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x);};
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const valid=a=>Array.isArray(a)&&a.length>=3&&a.slice(0,3).every(Number.isFinite),rand=i=>{const x=Math.sin(81.378*i+63.72)*38264.437;return x-Math.floor(x);};
const colors=['#221c20','#5b3e31','#a3754d','#d5a160','#ffde94','#fff4d7','#3e3836','#8c7257','#dcc3a0','#625547','#896543','#ebb779'];
const active=()=>typeof id!=='undefined'&&id==='kolobok'&&clip==='cast'&&!!window.koloPangoActive?.();
function local(j,x,y,z){const ix=viewer?.jidx?.[j],m=viewer?.W?.[ix];return m?vfxPoint(m,x,y,z):null;}

function shield(){
 const fromModel=(window.koloPangoShieldR4??window.koloPangoShieldR3??window.koloPangoShieldR2??window.koloShieldR3)?.rimWorld?.();
 if(fromModel&&fromModel.length>=4&&fromModel.every(valid))return fromModel;
 const f=(x,y,z)=>local('Shield',x,y,z),rank=typeof star==='number'?star:1,z=rank===3?.472:.365;
 if(rank===1){
  const g=(x,y,z)=>local('LHand',x,y,z);
  return [g(-.085,.06,.133),g(-.087,-.038,.155),g(.022,-.093,.165),g(.099,.002,.146),g(.101,.057,.128)];
 }
 return [f(-.23,.444,z),f(-.43,.399,z),f(-.505,.225,z),f(-.50,.075,z),f(-.43,-.11,z)];
}
function current(t){
 if(!active())return null;
 const f=window.koloPangoQA?.frame(t);if(!f)return null;
 const anchor=t>=(f.impactTime??.4)&&t<(f.impactTime??.4)+.43?window.koloPangoMotion?.landingPoint?.():null;
 return {...f,time:t,groundContact:valid(anchor)?anchor:f.origin,plate:shield(),rank:star};
}
const pinch=x=>Math.sin(Math.PI*C(x)),H=(a,b,t)=>S((t-a)/(b-a)),V=[0,1,0];
// Two separate, interrupted brush fronts drawn on the arena. All world-space
// azimuths are fixed per pose, independent of orbit. No torus/billboard ring.
const FRONT=[
 [[-.15,.83,1.04,-.05,154],[.95,.87,.96,.08,132],[2.13,.77,1.06,.12,271],[3.17,.77,.95,-.10,302],[4.42,1.01,1.02,.08,343],[5.53,.61,.90,.04,391]],
 [[-.63,.84,.97,-.13,471],[.46,1.03,1.09,.12,497],[1.89,.81,1.00,-.05,544],[3.13,.89,1.02,.11,595],[4.71,.89,1.08,-.08,642]]
];
function write(F,eye,small,line,chip,paint){
 if(!F)return;
 const t=F.time,d=t-(F.impactTime??.4),ground=valid(F.groundContact)?F.groundContact:F.origin,R=F.result||{},hits=(R.hits||[]).filter(h=>valid(h?.point));
 if(!valid(ground))return;
 const view=norm(valid(eye)?sub(eye,ground):[.8,.4,-.78]),right=norm(cross(V,view)),L=F.plate;
 const ink=(p,w,c,h,e,seed,side,alpha=1)=>{if(w>.005&&p.every(valid))line(p,w,c,h,e,seed,side,alpha);};
 const off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 const hasPlate=Array.isArray(L)&&L.length>2&&L.every(valid);
 function edge(u,z){u=(u+1)%1;const l=L.length,x=u*l,i=Math.floor(x);return add(mix(L[i],L[(i+1)%l],x-i),mul(view,z));}
 // Tiny foil accent during the landing's opening, never the wake of a shield
 // strike. The rolling body and weight transfer remain the strongest silhouette.
 if(hasPlate&&d>-.078&&d<0){
  const u=C((d+.078)/.078),q=.03+.17*u,pow=pinch(u);
  ink([edge(q-.062,.022),edge(q-.008,.029),edge(q+.047,.028)],.048*pow,4,0,5,241,right);
 }
 const hit=hits.length>0,beat=d>=0?1-H(.005,.054,d):0;
 if(d>=0&&d<.43){
  const scale=(small?.85:1)*(.93+Math.min(3,F.rank||1)*.040); // only art, not range
  const at=(a,rad,y)=>off(ground,Math.cos(a)*rad,Math.max(.006,y),Math.sin(a)*rad);
  // Dense chalk wake then an echo, already moving before the stance re-opens.
  // Same weight and origin on hit or whiff: it is the feet that strike the floor.
  for(let f=0;f<FRONT.length;f++){
   const echo=f===1,lag=echo?.027:0;if(d<lag)continue;
   const duration=echo?.285:.34,age=C((d-lag)/duration);
   if(age>=1)continue;
   const env=1-H(echo?.32:.27,1,age),head=1-(1-age)**(echo?3.12:3.87),hot=1-H(echo?.075:.21,echo?.82:.74,age);
   const radius=scale*((echo?.49:.37)+(echo?2.08:2.84)*head), width=scale*(echo?.33:.46)*env*(.79+.72*Math.sin(Math.PI*age)**.60);
   const rise=(echo?.085:.165)*env*(.67+.78*H(0,.15,age)*(1-H(.19,.62,age)));
   for(let i=0;i<FRONT[f].length;i++){
    const [mid,span,len,slant,seed]=FRONT[f][i],a=mid+slant*head*.27,r=radius*len;
    if(paint){
     paint({ground,a,span:span*(.88+.20*head),r,len,w:width*(.72+.30*len),y:rise*(.74+.28*len),hot,seed,age,small,iv:i,echo});
    }else{
     const delta=span*.43,km=echo?2:(hot>.50?4:3);
     ink([at(a-delta,r-.10,rise*.52),at(a-.18,r+.02,rise*.97),at(a+.14,r+.035,rise*.76),at(a+delta,r-.10,rise*.31)],
       width*.42,km,echo?6:1,hot>.37?4:3,seed,V,env);
    }
   }
  }
  // Body impact's short, ragged fan just above the foot plane.
  if(d<.070){
   const b=1-H(.015,.070,d),r=.43+2.9*d;
   for(const [a,s] of [[.12,709],[1.92,729],[4.02,749]]){
    const p0=at(a-.43,r*.80,.022),p1=at(a-.21,r*.99,.077),p2=at(a+.03,r*1.14,.073),p3=at(a+.29,r*1.01,.026);
    ink([p0,p1,p2,p3],.159*b,beat>.44?5:4,2,4,s,V);
   }
  }
  if(chip&&d>.008){
   for(let i=0;i<(small?12:17);i++){
    const seed=891+i*19,a=rand(seed)*Math.PI*2,spread=.61+.58*rand(seed+1);
    const life=C((d-.008)/(.19+.17*rand(seed+2))),front=1-(1-life)**2;
    const r=(.48+1.55*front)*scale*spread,h=.024+(.14+.54*spread)*2*life*(1-life)**1.5;
    chip(at(a,r,h),(.091+.095*rand(seed+4))*(1-life)**.86,life<.27?8:7,6,seed,a);
   }
  }
 }
 if(hasPlate&&d>=0&&d<.052){
  const w=.068*beat;
  ink([edge(.01,.03),edge(.07,.043),edge(.12,.038)],w,5,3,4,414,right);
 }
 // Short actor-contact accent uses the real damage event, never the expanding
 // paint footprint: damage and taunt mechanics remain in the canonical fixture.
 if(hit&&d>=0&&d<.117){
  const p=hits[0].point,near=norm(valid(eye)?sub(eye,p):[.8,.4,-.7]),x=norm(cross(V,near));
  const spin=H(0,.051,d),grow=.42+.59*spin,power=1-H(.023,.117,d);
  const u=(xx,yy,zz)=>add(add(add(p,mul(x,xx*grow)),[0,yy*grow,0]),mul(near,zz));
  ink([u(.39,-.07,.19),u(.11,.065,.30),u(-.16,.19,.28),u(-.46,.36,.25)],.141*power,beat>.09?5:4,2,4,993,x);
  ink([u(-.08,.04,.32),u(.19,.103,.33),u(.39,.19,.32)],.068*power,4,1,5,994,x);
 }
 const protectedNow=hits.length&&R.reduction>0&&d>=0&&d<(Number(R.duration)||10);
 if(hasPlate&&protectedNow){
   const start=H(.040,.101,d),shine=1-H(.09,.25,d),w=(F.rank===1?.028:.041)*(1+shine*.62+C(R.reduction/.32)*.21)*start;
   ink([edge(.035,.025),edge(.24,.027),edge(.43,.025)],w,4,2,5,514,right,.78+.20*shine);
   ink([edge(.48,.025),edge(.65,.027),edge(.81,.025)],.76*w,4,2,8,525,right,.74);
 }
}
function create(T,scene){
 let n=0;const max=3960,P=new Float32Array(max*3),K=new Float32Array(max*3),B=new Float32Array(max*3),g=new T.BufferGeometry();
 for(const [name,array] of [['position',P],['color',K],['paintCoord',B]])g.setAttribute(name,new T.BufferAttribute(array,3).setUsage(T.DynamicDrawUsage));
 const col=colors.map(s=>new T.Color(s)),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 paintCoord; varying vec3 vPaint;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPaint = paintCoord;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vPaint;`).replace('#include <color_fragment>',`#include <color_fragment>
if(vPaint.z>=0.0){
  float f=vPaint.x, z=vPaint.y, grain=vPaint.z;
  // Woven brush channels cut through the pigment instead of outlining a mesh.
  float bristle=sin(f*146.0+sin(z*13.0+grain*5.0)*2.1)*.52+sin(f*67.0+z*28.0+grain*7.0)*.33+sin(f*258.0+z*34.0)*.15;
  float dry=sin(f*38.0+sin(z*15.0)*1.8+grain*4.0)*.58+sin(z*25.0+f*86.0)*.42;
  float damp=4.0*z*(1.0-z);
  float mask=min(min(f*9.0,(1.0-f)*8.5),damp)*1.19;
  float weight=mask+.20*dry+.118*bristle;
  if(weight<.13+.12*grain) discard;
  float coat=smoothstep(-.44,.50,dry+bristle*.29);
  diffuseColor.rgb *= mix(.70,1.10,coat);
}`);
 };
 mat.customProgramCacheKey=()=> 'kolo-painted-pressure-4';
 const mesh=new T.Mesh(g,mat);mesh.name='Kolobok: painted Shield Crash';mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
 function tri(a,b,c,k,v=1,u=null){if(n+3>max)return;let i=0;for(const p of [a,b,c]){P.set(p,n*3);K.set([col[k].r*v,col[k].g*v,col[k].b*v],n*3);B.set(u?u[i]:[0,0,-1],n*3);i++;n++;}}
 function draw(pts,width,k,shade,edge,seed,side,alpha){

   const seg=pts.length-1, steps=4, total=seg*steps;let prev=null;
   for(let i=0;i<=total;i++){
    const j=Math.min(seg-1,Math.floor(i/steps)),u=i===total?1:(i%steps)/steps,A=pts[j],B=pts[j+1],f=i/total,center=mix(A,B,u);
    let tangent=norm(sub(B,A));
    if(i>0&&i<total&&i%steps===0)tangent=norm(add(tangent,norm(sub(A,pts[j-1]))));
    let up=cross(tangent,side);if(Math.hypot(...up)<.08)up=cross(tangent,[.1,.77,.49]);
    up=norm(up);const wing=norm(cross(up,tangent));
    const nib=(Math.max(.001,Math.sin(Math.PI*f))**.61)*(.86+.14*Math.sin(f*13.4+seed));
    const len=width*nib, rough=.82+.25*rand(seed+i*13), bend=Math.sin(f*4.5+seed)*len*.17;
    const p=add(center,mul(wing,bend)),l=add(p,mul(wing,len*rough)),r=add(p,mul(wing,-len*(.48+.32*rand(seed+i*5+2)))),t0=add(p,mul(up,len*.25+.002)),e=add(t0,mul(wing,len*.23));
    if(prev){const [lo,ro,to,eo]=prev, val=(.76+.24*alpha)*(.94+.05*rand(seed+i));
     tri(lo,l,t0,k,val);tri(lo,t0,to,k,val);tri(ro,to,t0,shade,val);tri(ro,t0,r,shade,val);
     if(i%5!==4){tri(to,t0,eo,edge,val);tri(eo,t0,e,edge,val);}
    }prev=[l,r,t0,e];
   }
 }
 // Irregular raised cross-sections, silhouette nicks and sparse dry-paint
 // cavities use baked vertex colors within one mesh/draw.
 function paint(F){
   if(F.w<.015||F.y<.014)return;
   const count=F.small?7:9,{ground:g,a,span,r,len,w,y,hot,seed,age,iv,echo}=F;
   let prev=null;
   for(let j=0;j<=count;j++){
    const f=j/count,b=a+span*(f-.5)+.032*Math.sin(f*4.8+seed),c=Math.cos(b),s=Math.sin(b);
    const s1=.5+.29*Math.sin(f*5.2+seed)+.11*Math.sin(f*19+seed*.1);
    const s2=.5+.30*Math.sin(f*8+seed*.07)+.18*Math.sin(f*21+seed*.10);
    const flap=Math.sin(Math.PI*f)**.60,p=.27+.73*flap;
    const nick=.74+.24*s2+.10*Math.sin(f*22+seed),rr=r+(s1-.5)*w*.83;
    const point=(d,h)=>[g[0]+c*d,g[1]+h,g[2]+s*d];
    const spot=[point(Math.max(.02,rr-w*(.75+.54*s2)*p),.012+Number(echo)*.005),
       point(Math.max(.03,rr-w*(.30+.18*s1)*p),y*p*.27+.014),
       point(rr+w*(.13+.28*s2)*p,y*p*nick+.014),
       point(rr+w*(.30+.41*s1)*p,y*p*(.38+.10*s1)+.012),point(rr+w*(.66+.48*s2)*p,.011)];
    if(prev){
      const zz=[.005,.27,.54,.73,.996],stripe=.40*age+(seed%17)*.034,
       uv=i=>[(j-1)/count,zz[i],stripe],v=i=>[f,zz[i],stripe];
      const band=(l,r,c,t)=>{tri(prev[l],spot[l],spot[r],c,t,[uv(l),v(l),v(r)]);tri(prev[l],spot[r],prev[r],c,t,[uv(l),v(r),uv(r)]);};
      const bl=echo?6:1,k=echo?7:(hot>.29?2:10),lit=hot>.62?(echo?8:4):(echo?7:(age<.66?11:7)),earth=echo?9:(hot>.38?3:7);
      const tint=.86+.14*s2;
      if(j!==count||age<.56){
       band(0,1,bl,tint);band(1,2,k,tint);
      }
      if(j%5!==1||age<.24)band(2,3,lit,tint);
      if(j%5!==3)band(3,4,earth,tint);
      if(j%3===2&&hot>.32&&!echo){
       const cc=point(rr+w*(.63+.77*s1),.012),aa=mix(prev[3],spot[3],.53),bb=mix(prev[4],spot[3],.39);
       tri(aa,bb,cc,lit,tint,[[f-.04,.73,stripe],[f-.08,.87,stripe],[f,.995,stripe]]);
      }
    }
    prev=spot;
   }
 }
 // The ejected pigment is a small lens of textured powder. A toothy
 // shader edge and tapered shape prevent sprite squares or solid shards.
 function chip(p,d,k,h,seed,a){
   if(d<.006)return;
   const u=[Math.cos(a),0,Math.sin(a)],v=[-u[2],.37,u[0]],tag=.48+(seed%19)*.027;
   const q=(x,y)=>add(add(p,mul(u,d*x)),mul(v,d*y));
   const l=q(-1.35,.09),r=q(.96,-.08),m=q(.09,-.02),n=q(-.14,.49),b=q(.28,-.45);
   tri(l,n,m,k,.88,[[0,.46,tag],[.41,.84,tag],[.52,.47,tag]]);
   tri(n,r,m,k,.94,[[.41,.84,tag],[1,.44,tag],[.52,.47,tag]]);
   tri(l,m,b,h,.81,[[0,.46,tag],[.52,.47,tag],[.63,.080,tag]]);
   tri(m,r,b,k,.86,[[.52,.47,tag],[1,.44,tag],[.63,.080,tag]]);
 }
 return {warm(r,c){if(typeof r?.compile==='function')r.compile(mesh,c);},update(F,eye,small){n=0;write(F,eye,small,draw,chip,paint);mesh.visible=n>0;g.setDrawRange(0,n);if(n)for(const k of ['position','color','paintCoord']){const a=g.attributes[k];a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*3);a.needsUpdate=true;}return n;},
 dispose(){scene.remove(mesh);g.dispose();mat.dispose();}};
}
window.createKoloPangoPaint=create;
window.paintKoloPangoFallback=function(f){
 if(!active()||typeof backend!=='undefined'&&backend==='software')return;
 let n=0;
 const a=typeof state!=='undefined'?state.yaw*Math.PI/180:.85;
 write(current(f.t),[Math.sin(a)*8,4,Math.cos(a)*8],f.small,(p,w,k,h,e,s,di,al)=>{if(n++<(f.small?24:32))f.ribbon(p,w,colors[k],al);if(e===5&&n++<(f.small?24:32))f.ribbon(p,w*.27,colors[e],al*.86);});
};
const original=window.magpieNativeDraw;
let kit=null,last=null;
window.magpieNativeDraw=function(T,scene,c,r){
 const v=original?.(T,scene,c,r);
 if(!window.koloPangoActive?.()){if(kit){kit.dispose();kit=null;last=null;}return v;}
 if(!kit||last!==scene){kit?.dispose();last=scene;kit=create(T,scene);kit.warm(r,c);}
 if(!active()){kit.update(null,[],false);return v;}
 const p=c.position,u=r?.domElement?.clientWidth||0;
 kit.update(current(clock),[p.x,p.y,p.z],u>0&&u<540);
 return v;
};
if(typeof SoftViewer!=='undefined'&&typeof SoftViewer.prototype.render==='function'){
 let canvas=null,ctx=null;const before=SoftViewer.prototype.render;
 SoftViewer.prototype.render=function(){
  const v=before.apply(this,arguments);
  if(!active()){if(canvas)canvas.hidden=true;return v;}
  if(!canvas){
   const host=document.getElementById('viewport');if(!host)return v;
   canvas=document.createElement('canvas');canvas.id='kolo-pango-software-ink';canvas.setAttribute('aria-hidden','true');
   Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2'});
   host.append(canvas);ctx=canvas.getContext('2d',{alpha:true});
  }
  if(!ctx)return v;
  const w=this.canvas.width,h=this.canvas.height;if(w<2||h<2)return v;
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  const ya=this.yaw*Math.PI/180,pi=this.pitch*Math.PI/180,d=this.dist/this.zoom,target=this.target;
  const eye=add(target,[d*Math.cos(pi)*Math.sin(ya),d*Math.sin(pi),d*Math.cos(pi)*Math.cos(ya)]),view=mvLookAt(eye,target,[0,1,0]),fov=h/(2*Math.tan(.62/2));
  function project(p){const a=vfxPoint(view,...p),depth=-a[2];return depth>.12?[w*.5+a[0]*fov/depth,h*.5-a[1]*fov/depth,depth]:null;}
  let n=0;ctx.clearRect(0,0,w,h);
  write(current(clock),eye,w<540,(p,ww,k,s,e,ss,di,a)=>{
   if(n++>=22)return;
   const v=p.map(project);if(v.some(z=>!z))return;
   const z=v[0][2],sw=Math.max(1.05,fov*ww/z);
   ctx.beginPath();v.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineJoin='round';ctx.lineCap='round';
   ctx.globalAlpha=Math.min(1,a);ctx.strokeStyle=colors[s];ctx.lineWidth=sw*1.12;ctx.stroke();
   ctx.strokeStyle=colors[k];ctx.lineWidth=sw*.79;ctx.stroke();
   ctx.globalAlpha=Math.min(1,a*.92);ctx.strokeStyle=colors[e];ctx.lineWidth=sw*.28;ctx.stroke();
  });
  canvas.hidden=n===0;ctx.globalAlpha=1;
  return v;
 };
}
})();
