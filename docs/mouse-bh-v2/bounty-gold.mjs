export default function install(){
/* Mouse · Underlords ★3 hero bounty. Genuine KO ink only, no gameplay mutations. */
;(()=>{
'use strict';
const W=window, UP=[0,1,0];
const S=x=>Math.max(0,Math.min(1,x)), H=(a,b,t)=>{const u=S((t-a)/(b-a));return u*u*(3-2*u);};
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), N=a=>mul(a,1/(Math.hypot(...a)||1)), X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite),rand=i=>{const x=Math.sin(38.91*i+13.3)*6219.16;return x-Math.floor(x);};
const active=()=>typeof id!=='undefined'&&id==='mouse'&&!!W.mouseBountyGoldPreview&&W.forgeAnimeEnabled!==false;
const Q=.285;
function read(t){
 if(!active()||!['attack','cast'].includes(clip))return null;
 const f=W.mouseBountyGoldPreview.frame(t);
 if(!f||f.kind!=='bounty'||!vec(f.point)||!Number.isFinite(f.age)||f.age<0||f.age>=Q)return null;
 return f;
}
const inks=['#432407','#925009','#d79416','#f5bd35','#f8da52','#fff08c','#fff8c6'];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function strokes(F,eye,small,line,leaf){
 if(!F)return;
 const t=F.age,u=t/Q,p=F.point,c=N(sub(eye,p)),r=N(X(UP,c)),v=N(X(c,r));
 const side=F.variant===1?-1:1, slew=F.variant===2?.932:1;
 const tame=reduced(),f=1-(1-S(t/.118))**3.0,life=1-H(.08,Q,t),bloom=(.46+.64*f)*slew;
 // Camera facing only keeps the paint readable; the actual center never moves
 // off the collision socket. Tiny depth bias prevents sampling inside a box.
 const put=(x,y,z)=>add(add(add(p,mul(r,side*x*bloom)),mul(v,y*bloom)),mul(c,z+.078));
 function splash(A,B,C,D,w,seed,steps){
  if(w*life<.006)return;
  line(steps,s=>{
   const i=1-s,j=3*i*i*s,k=3*i*s*s;
   const mix4=(a,b,c,d)=>a*i*i*i+b*j+c*k+d*s*s*s;
   const x=mix4(A[0],B[0],C[0],D[0]),y=mix4(A[1],B[1],C[1],D[1]),z=mix4(A[2],B[2],C[2],D[2]);
   const dx=i*i*(B[0]-A[0])+2*s*i*(C[0]-B[0])+s*s*(D[0]-C[0]);
   const dy=i*i*(B[1]-A[1])+2*s*i*(C[1]-B[1])+s*s*(D[1]-C[1]);
   const ripple=1+.13*Math.sin(s*9.7+seed)+.072*Math.sin(s*19+seed*.61);
   const dorsal=Math.sin(Math.PI*s)**.62*(.72+.36*Math.sin((s+.1)*3.2))*ripple;
   return [put(x,y,z),N(add(mul(r,side*-dy),mul(v,dx))),w*dorsal*life];
  },seed,u);
 }
 const seg=tame?8:small?11:14;
 // The wide, uneven liquid collar catches light under the smaller lobes.
 // Curves fold at different times, never make a symmetric star.
 splash([-.56,-.30,.08],[-.34,-.64,.15],[.36,-.18,.24],[.94,.035+f*.08,.05],.234,29,seg);
 splash([-.58,-.38,.05],[-.16,-.17,.23],[.55,.47,.13],[.43,.88+u*.16,.10],.284,42,seg);
 splash([-.47,-.15,.06],[-.47,-.07,.20],[-.70,.20,.27],[-.83-f*.08,.54,.11],.207,58,seg);
 splash([.16,.00,.097],[.01,-.11,.26],[-.08,-.43,.22],[-.47,-.62,.08],.106,74,seg-2);
 const heat=1-H(.013,.072,t);
 if(heat>.035)splash([-.23,-.183,.164],[.00,.041,.204],[.30,.21,.23],[.48,.29,.15],.131*heat,91,9);
 if(leaf&&t>.010){
  for(let i=0;i<(tame?5:small?10:15);i++){
   const k=213+i*13,d=rand(k),a=.12+rand(k+1)*Math.PI*2;
   const span=.38+.82*rand(k+3),time=S((t-.01)/(.14+.154*d));
   if(time>=.99)continue;
   const ease=1-(1-time)**1.98, x=Math.cos(a)*span*(.33+.94*ease),y=Math.sin(a)*span*(.24+.88*ease)+.43*ease-.66*time*time;
   const z=.07+.14*rand(k+6)-.04*time,shape=(.038+.072*rand(k+4))*((1-time)**.69);
   const pos=put(x,y,z), phi=a+t*(4.4+11*rand(k+5));
   const along=N(add(mul(r,Math.cos(phi)),mul(v,Math.sin(phi)))), across=N(add(mul(r,-Math.sin(phi)*(.58+.42*Math.cos(t*25+k))),mul(v,Math.cos(phi))));
   leaf(pos,along,across,shape,k,u);
  }
 }
}
function create(T,scene){
 let n=0;const max=2304,g=new T.BufferGeometry(),P=new Float32Array(max*3),UV=new Float32Array(max*3);
 for(const [k,v] of [['position',P],['foil',UV]])g.setAttribute(k,new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
 const golden=inks.map(k=>new T.Color(k));
 const mat=new T.MeshBasicMaterial({color:'#fff8ca',side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.met0={value:golden[0]};shader.uniforms.met1={value:golden[1]};shader.uniforms.met2={value:golden[2]};
  shader.uniforms.met3={value:golden[3]};shader.uniforms.met4={value:golden[5]};shader.uniforms.met5={value:golden[6]};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 foil; varying vec3 vFoil;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFoil=foil;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 met0,met1,met2,met3,met4,met5; varying vec3 vFoil;`).replace('#include <color_fragment>',`#include <color_fragment>
float x=vFoil.x,y=vFoil.y,k=vFoil.z;
float wave=.48*sin(x*17.+k)+.35*sin(x*29.+k*.8)+.17*sin(x*117.+y*4.);
float coat=1.-abs(y*2.-1.);
if(coat < .091+.11*wave) discard;
float fold=y+.072*sin(x*8.6+k)+.024*sin(x*18.+k*.7);
float deep=smoothstep(.04,.31,fold)*(1.-smoothstep(.77,1.04,fold));
float reflection=exp(-pow((fold-.56)*6.7,2.));
float vein=exp(-pow((fold-.67-.009*sin(x*59.))*24.,2.));
float kiss=exp(-pow((fold-.27)*22.,2.))*(.5+.47*sin(x*15.+k));
vec3 base=mix(met0,met1,smoothstep(.05,.46,coat));
base=mix(base,met2,deep*.98);
base=mix(base,met3,reflection);
base=mix(base,met4,vein*.89+kiss*.30);
base=mix(base,met5,vein*.50*max(0.,wave+.24));
float tiny=.5*sin(x*215.+y*32.+k)+.31*sin(y*139.+x*65.);
diffuseColor.rgb=base*(.94+.08*tiny);
`);
 };
 mat.customProgramCacheKey=()=> 'mouse-bounty-molten-1';
 const mesh=new T.Mesh(g,mat);mesh.name='Mouse: molten hero bounty gold';mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
 const push=(p,u,v,k)=>{if(n>=max)return;P.set(p,n*3);UV.set([u,v,k],n*3);n++;};
 function row(steps,f,salt,age){
  let old=null;
  for(let i=0;i<=steps;i++){
   const u=i/steps,[p,right,width]=f(u),lean=.85+.15*Math.sin(u*19+salt),w=width*lean;
   const cross=[-1,-.60,-.04,.46,.88].map((x,j)=>add(p,mul(right,w*(x+.035*Math.sin((u+j)*30+salt)))));
   if(old)for(let k=0;k<4;k++){
    const a=k*.25,b=(k+1)*.25,z=salt*.23+age*2,last=(i-1)/steps;
    push(old[k],last,a,z);push(cross[k],u,a,z);push(cross[k+1],u,b,z);
    push(old[k],last,a,z);push(cross[k+1],u,b,z);push(old[k+1],last,b,z);
   }
   old=cross;
  }
 }
 function metal(p,a,b,d,key,age){
  const at=(x,y)=>add(add(p,mul(a,d*x)),mul(b,d*y)), k=key*.151+age*2;
  const l=at(-1.17,.10),r=at(.92,.0),c=at(.025,-.03),t=at(.11,.47),q=at(-.19,-.52);
  // A folded outline is shaded in perspective, not a screen icon or star.
  for(const [A,B,E] of [
   [[l,0,.49],[t,.52,.86],[c,.51,.55]],[[t,.52,.86],[r,1,.46],[c,.51,.55]],
   [[l,0,.49],[c,.51,.55],[q,.44,.10]],[[c,.51,.55],[r,1,.46],[q,.44,.10]]
  ]){push(A[0],A[1],A[2],k);push(B[0],B[1],B[2],k);push(E[0],E[1],E[2],k);}
 }
 return {warm(r,c){if(typeof r?.compile==='function')r.compile(mesh,c);},dispose(){scene.remove(mesh);g.dispose();mat.dispose();},
 update(F,eye,small){n=0;strokes(F,eye,small,row,metal);mesh.visible=n>0;g.setDrawRange(0,n);
  if(n)for(const a of Object.values(g.attributes)){a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*3);a.needsUpdate=true;}return n;}};
}
let kit,sceneRef,last={verts:0};
const before=W.magpieNativeDraw;
W.magpieNativeDraw=function(T,scene,c,r){
 const v=before?.apply(this,arguments);
 if(!active()){if(kit){kit.dispose();kit=null;sceneRef=null;}last={verts:0};return v;}
 if(!kit||scene!==sceneRef){kit?.dispose();sceneRef=scene;kit=create(T,scene);kit.warm(r,c);}
 const p=c.position,u=r?.domElement?.clientWidth||0,F=read(clock);
 const n=kit.update(F,[p.x,p.y,p.z],u>0&&u<540);last={verts:n,point:F?.point?.slice(),age:F?.age};return v;
};
let canvas,ctx;
if(typeof DomViewer!=='undefined'&&typeof DomViewer.prototype.render==='function'){
 const base=DomViewer.prototype.render;
 DomViewer.prototype.render=function(){
  const v=base.apply(this,arguments),F=backend!=='three'?read(clock):null;
  if(!F){if(canvas)canvas.hidden=true;return v;}
  const host=document.getElementById('viewport'),w=host?.clientWidth,h=host?.clientHeight;
  if(!w||!h)return v;
  if(!canvas){canvas=document.createElement('canvas');canvas.id='mouseBountyGoldFallback';canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});
    host.append(canvas);ctx=canvas.getContext('2d',{alpha:true});}
  if(!ctx)return v;
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  const a=this.yaw*Math.PI/180,b=this.pitch*Math.PI/180,d=this.dist/this.zoom,target=this.target;
  const eye=add(target,[d*Math.cos(b)*Math.sin(a),d*Math.sin(b),d*Math.cos(b)*Math.cos(a)]),m=mvLookAt(eye,target,UP),scale=h/(2*Math.tan(.62/2));
  function proj(p){const [x,y,z]=vfxPoint(m,...p);return z<-.10?[w*.5-x*scale/z,h*.5+y*scale/z]:null;}
  ctx.clearRect(0,0,w,h);let n=0;function path(A,B,color){ctx.beginPath();A.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));for(let i=B.length-1;i>=0;i--)ctx.lineTo(...B[i]);ctx.closePath();ctx.fillStyle=inks[color];ctx.fill();}
  strokes(F,eye,w<540,(s,f)=>{
   const a=[],b=[],c=[],d=[],e=[];
   for(let j=0;j<=s;j++){
    const [p,dire,w]=f(j/s),get=n=>proj(add(p,mul(dire,w*n))),A=get(1),B=get(-.87),C=get(.03),D=get(.29),E=get(-.45);
    if(!A||!B||!C||!D||!E)return;a.push(A);b.push(B);c.push(C);d.push(D);e.push(E);
   }
   path(a,c,2);path(c,b,1);path(d,e,4);path(c,e,5);n++;
  },(p,a,b,d)=>{
   const l=proj(add(p,mul(a,-d))),r=proj(add(p,mul(a,d))),t=proj(add(p,mul(b,d*.52))),q=proj(add(p,mul(b,-d*.37)));
   if(l&&r&&t&&q){path([l,t,r],[q],4);path([l,t,r],[],5);n++;}
  });
  canvas.hidden=n===0;return v;
 };
}
W.mouseBountyGoldFX=Object.freeze({sample:read,stats:()=>({...last}),create});
})();

}
