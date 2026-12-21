export default function install(){
/* Mouse #2 · Underlords Shuriken Toss paint, not a balance or mesh change. */
;(()=>{
'use strict';
const W=window, TAU=2*Math.PI, UP=[0,1,0];
const sat=x=>Math.max(0,Math.min(1,x)), H=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);};
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), norm=a=>mul(a,1/(Math.hypot(...a)||1)), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
const hash=i=>{const x=Math.sin(6.182*i+21.77)*9279.16;return x-Math.floor(x);};
const legacy=new URLSearchParams(location.search).get('mouseBhCanonFx')==='legacy';
const palette=['#261b24','#673b32','#a75839','#d48942','#f3b95d','#ffdc91','#fff3d4','#864b45','#c99c69'];
const ready=()=>!legacy&&typeof id!=='undefined'&&id==='mouse'&&!!W.mouseUnderlordsQA&&W.forgeAnimeEnabled!==false;
const replace=()=>ready()&&clip==='cast';
const lite=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.getElementById('mouseFxMode')?.value==='base';
const impactOn=()=>document.getElementById('mouseImpactToggle')?.checked!==false;
const compact=()=>W.forgeAnimeQA?.crowdReadability?.()===true;

function read(t){
 if(!replace())return null;
 const q=W.mouseUnderlordsQA,fx={rank:star,t,release:q.release,lite:lite(),compact:compact()};
 const shot=q.projectile(t);
 if(shot&&vec(shot.point)&&vec(shot.tangent)){
  const spin=typeof shot.spin==='number'?shot.spin:(85+(t-q.release)*1040)*Math.PI/180;
  return {...fx,phase:'flight',p:shot.point,tangent:shot.tangent,travel:shot.travel,u:shot.phase,spin};
 }
 if(W.mouseBountyGoldFX?.sample(t))return null;
 const h=q.outcome(t).find(x=>x.type==='shurikenHit');
 if(!h||!vec(h.point))return null;
 const age=t-h.time;if(age<0||age>=.195)return null;
 const origin=q.origin();
 return {...fx,phase:'contact',p:h.point,tangent:norm(vec(origin)?sub(h.point,origin):[0,0,1]),age,impact:h.time,strong:impactOn()};
}
function strokes(F,eye,small,line){
 if(!F)return;
 const p=F.p,quiet=F.lite||F.compact,step=quiet?6:small?8:11;
 const cam=norm(sub(eye,p)),right=norm(cross(UP,cam)),up=norm(cross(cam,right)),r=F.rank,spread=quiet?.86:1.04;
 if(F.phase==='flight'){
  // Two hand-inked curls follow the actual steel's leading blades. Their short
  // pitch asymmetry shows rotation, unlike a closed, shape-only tornado.
  // The axis uses the same fixed tip as studio starMetal().
  const [a,b]=typeof mvQeuler==='function'?(()=>{
   const q=mvQeuler(18,15,0);return [mvQrotV(q,[1,0,0]),mvQrotV(q,[0,1,0])];})():[right,up];
  const distance=F.travel||0,taper=H(.003,.101,distance),trail=Math.min(.46,Math.max(0,distance-.012));
  const size=(.97+Math.min(3,r)*.027)*(F.compact?.83:1);
  function blade(offset,turn,reach,shade,light,width,seed){
    line(step,u=>{
      const s=(1-u)**.75,v=F.spin+offset-turn*u,c=Math.cos(v),d=Math.sin(v);
      const sk=.017*Math.cos(8.1*u+F.spin*.5)+.011*Math.sin(u*19+seed);
      const radius=size*(reach+.048*s+.042*u+sk);
      const center=add(add(p,add(mul(a,c*radius),mul(b,d*radius))),mul(F.tangent,-trail*(u**1.29)));
      const radial=norm(add(mul(a,c),mul(b,d)));
      return [center,radial,width*size*Math.sin(Math.PI*u)**.60*(.71+.30*s)*taper];
    },shade,light,seed);
  }
  blade(.22,2.38,.249,[0,3,6],[1,4,5],.129,63);
  blade(Math.PI+.37,1.94,.274,[1,2,5],[0,3,4],.096,89);
  if(!quiet&&distance>.125)blade(1.71,1.03,.319,[0,2,4],[1,3,5],.047,93);
  return;
 }
 if(F.phase==='contact'){
  // A single asymmetric snap peels from the exact contact. The light sits a
  // few centimeters in front of the surface solely to avoid z-fighting.
  const e=F.age,u=sat(e/.195),peak=1-H(.039,.185,e);
  const grow=.45+.58*(1-(1-u)**3.2),impact=F.strong!==false,boost=(impact?1.12:.84)*spread;
  const point=add(p,mul(cam,.075));
  const put=(x,y,z)=>add(add(add(point,mul(right,x*grow*boost)),mul(up,y*grow*boost)),mul(cam,z));
  const flare=1-H(.011,.082,e);
  function stroke(A,B,C,width,c1,c2,seed,L=step){
   line(L,s=>{
    const f=1-s,m=2*s*f;
    const a=put(A[0]*f*f+B[0]*m+C[0]*s*s,A[1]*f*f+B[1]*m+C[1]*s*s,A[2]*f*f+B[2]*m+C[2]*s*s);
    const dx=(B[0]-A[0])*f+(C[0]-B[0])*s,dy=(B[1]-A[1])*f+(C[1]-B[1])*s,dir=norm(add(mul(right,-dy),mul(up,dx)));
    return [a,dir,width*peak*boost*Math.sin(Math.PI*s)**.61*(.62+.38*Math.cos((s-.30)*1.48))];
   },c1,c2,seed);
  }
  stroke([-.50,-.49,.067],[-.03,.028,.11],[.87,.39,.09],.246,[0,2,5],[1,4,6],327);
  stroke([-.68,-.38,.05],[-.10,.096,.18],[.69,.55,.13],.141,[1,4,6],[0,5,6],343);
  if(impact)stroke([.04,.00,.16],[.27,-.14,.20],[.59,-.34,.16],.098,[0,2,5],[1,3,4],357);
  if(flare>.013)stroke([-.20,-.16,.19],[.04,.037,.24],[.31,.154,.18],.115*flare,[2,6,6],[3,5,6],379);
  for(let i=0;i<(quiet?3:small?5:7);i++){
   const k=437+i*31,side=i%3===0?-1:1,travel=(.38+.78*hash(k));
   const x=(.06+u*.44+.38*hash(k+1))*side,y=(hash(k+3)-.45)*(.41+.66*grow);
   const v=(.066+.16*hash(k+2))*(1-u)*travel,sl=(hash(k+4)-.58)*.37;
   stroke([x,y,.062],[x+v*.54*side,y+sl*.51,.081],[x+v*side,y+sl,.057],.042+.015*hash(k+6),[1,2,5],[3,4,6],k,4);
  }
 }
}
function create(T,scene){
 let n=0;const max=2160,g=new T.BufferGeometry(),P=new Float32Array(max*3),C=new Float32Array(max*3),B=new Float32Array(max*3);
 for(const [k,v] of [['position',P],['color',C],['dryCoords',B]])g.setAttribute(k,new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
 const colors=palette.map(x=>new T.Color(x)), mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 dryCoords; varying vec3 dryPigment;').replace('#include <begin_vertex>','#include <begin_vertex>\ndryPigment=dryCoords;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 dryPigment;').replace('#include <color_fragment>',`#include <color_fragment>
float x=dryPigment.x, y=dryPigment.y, salt=dryPigment.z;
float warp=sin(x*14.+salt)*sin(x*23.+salt*.4);
float fiber=.5*sin(y*106.+x*9.+salt)+.31*sin(y*211.+x*28.-salt)+.19*sin(y*320.+warp*2.);
float tooth=.64*sin(x*51.5+warp*2.+salt)*sin(y*11.+salt)+.36*sin(x*103.+y*49.+salt*.5);
float face=1.-abs(y*2.-1.);
if(face+tooth*.24+fiber*.092<.14+sqrt(abs(x-.48))*.20)discard;
diffuseColor.rgb*=mix(.72,1.08,smoothstep(-.50,.50,tooth+fiber*.22));
`);
 };
 mat.customProgramCacheKey=()=> 'mouse-bh-opaque-ink-1';
 const mesh=new T.Mesh(g,mat);mesh.name='Mouse: dry-brush Shuriken Toss';mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);
 const push=(p,k,u,v,s)=>{P.set(p,n*3);C.set([colors[k].r,colors[k].g,colors[k].b],n*3);B.set([u,v,s],n*3);n++;};
 function paint(steps,f,c,h,seed){
  let old=null;
  for(let i=0;i<=steps;i++){
   const u=i/steps,[p,side,width]=f(u),stem=.8+.23*Math.sin(u*7.8+seed)+.12*Math.sin(u*14.+seed*1.1);
   const edge=width*(.72+.29*hash(seed+i*13)),crest=mul(side,width*.10*stem);
   const row=[add(p,mul(side,width*stem)),add(p,mul(side,width*.34)),add(p,crest),add(p,mul(side,-edge*.43)),add(p,mul(side,-edge))];
   if(old)for(let k=0;k<4;k++){
    if(n+6>max)return;
    const tone=[c[0],c[1],c[2],h[0]][k],tip=[h[0],h[1],h[2],h[0]][k],lo=k/4,hi=(k+1)/4,z=(seed%31)*.17,prev=(i-1)/steps;
    push(old[k],tone,prev,lo,z);push(row[k],tone,u,lo,z);push(row[k+1],tip,u,hi,z);
    push(old[k],tone,prev,lo,z);push(row[k+1],tip,u,hi,z);push(old[k+1],tip,prev,hi,z);
   }
   old=row;
  }
 }
 return {
  update(F,eye,small){
   n=0;strokes(F,eye,small,paint);mesh.visible=n>0;g.setDrawRange(0,n);
   if(n)for(const a of Object.values(g.attributes)){a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*3);a.needsUpdate=true;}return n;
  },
  warm(r,c){if(typeof r?.compile==='function')r.compile(mesh,c);},
  dispose(){scene.remove(mesh);g.dispose();mat.dispose();}
 };
}
let native,sceneRef,last={phase:'none',verts:0};
const before=W.magpieNativeDraw;
W.magpieNativeDraw=function(T,scene,c,r){
 const v=before?.apply(this,arguments);
 if(!ready()){if(native){native.dispose();native=null;sceneRef=null;}last={phase:'none',verts:0};return v;}
 if(!native||sceneRef!==scene){native?.dispose();sceneRef=scene;native=create(T,scene);native.warm(r,c);}
 const p=c.position,u=r?.domElement?.clientWidth||0,F=read(clock);
 const n=native.update(F,[p.x,p.y,p.z],u>0&&u<540);
 last={phase:F?.phase||'none',verts:n,point:F?.p?.slice(),impact:F?.impact};return v;
};
let overlay=null,ctx=null;
if(typeof DomViewer!=='undefined'&&typeof DomViewer.prototype.render==='function'){
 const base=DomViewer.prototype.render;
 DomViewer.prototype.render=function(){
  const v=base.apply(this,arguments);
  const F=backend!=='three'?read(clock):null;
  if(!F){if(overlay)overlay.hidden=true;return v;}
  const host=document.getElementById('viewport'),w=host?.clientWidth,h=host?.clientHeight;
  if(!w||!h)return v;
  if(!overlay){overlay=document.createElement('canvas');overlay.id='mouseBhCanonFallback';overlay.setAttribute('aria-hidden','true');
    Object.assign(overlay.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});
    host.append(overlay);ctx=overlay.getContext('2d',{alpha:true});}
  if(!ctx)return v;
  if(overlay.width!==w)overlay.width=w;if(overlay.height!==h)overlay.height=h;
  const ya=this.yaw*Math.PI/180,pi=this.pitch*Math.PI/180,d=this.dist/this.zoom,target=this.target;
  const eye=add(target,[d*Math.cos(pi)*Math.sin(ya),d*Math.sin(pi),d*Math.cos(pi)*Math.cos(ya)]),m=mvLookAt(eye,target,UP),scale=h/(2*Math.tan(.62/2));
  function proj(p){const [x,y,z]=vfxPoint(m,...p);return z<-.10?[w*.5-x*scale/z,h*.5+y*scale/z]:null;}
  ctx.clearRect(0,0,w,h);let n=0;
  strokes(F,eye,w<540,(s,f,a,b,k)=>{
   const l=[],r=[],mid=[];
   for(let j=0;j<=s;j++){
    const [p,d,w]=f(j/s),c=proj(p),x=proj(add(p,mul(d,w))),y=proj(add(p,mul(d,-.77*w)));
    if(!c||!x||!y)return;l.push(x);r.push(y);mid.push(c);
   }
   function path(L,R,c){ctx.beginPath();L.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));for(let i=R.length-1;i>=0;i--)ctx.lineTo(...R[i]);ctx.closePath();ctx.fillStyle=palette[c];ctx.fill();}
   path(l,mid,a[0]);path(mid,r,b[0]);
   const p=l.map((p,i)=>mix(p,mid[i],.45)),q=r.map((p,i)=>mix(p,mid[i],.65));path(p,q,a[2]);n++;
  });
  overlay.hidden=n===0;return v;
 };
}
W.mouseBountyCanonVFX=Object.freeze({replace,sample:read,stats:()=>({...last}),create});
})();

}
