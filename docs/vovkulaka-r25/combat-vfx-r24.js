// Native stage combat VFX. Trails follow the historical nail path, not an extra attack.
const cap=x=>Math.max(0,Math.min(1,x)),S=(a,b,t)=>{const u=cap((t-a)/(b-a));return u*u*(3-2*u);};
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s], sub=(a,b)=>add(a,b,-1);
const len=p=>Math.hypot(...p),unit=(p,f=[1,0,0])=>{const n=len(p);return n<1e-8?f:p.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const split=(a,b,t)=>add(a,sub(b,a),t), H=k=>{const f=Math.sin(47.51+k*191.43)*34728.129;return f-Math.floor(f);};
const ember=[1,.43,.24], hot=[1,.76,.53], red=[.93,.11,.14], wine=[.37,.024,.067];
function point(track,k,t,scale,shift){
 const n=track.frames.length-1,z=cap((t-track.from)/(track.to-track.from))*n,i=Math.min(n-1,Math.floor(z));
 const a=track.frames[i][k],b=track.frames[i+1][k],v=split(a,b,z-i);
 return [v[0]*scale,v[1]*scale+shift,v[2]*scale];
}
function strip(points,emit,co,mat){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  emit(a.l,b.l,a.p,co,[0,0,a.alpha],mat);
  emit(a.p,b.l,b.p,co,[a.alpha,0,b.alpha],mat);
  emit(a.p,b.p,a.r,co,[a.alpha,b.alpha,0],mat);
  emit(a.r,b.p,b.r,co,[0,b.alpha,0],mat);
 }
}
export function drawHuntBlade({t,tracks,contacts=[],scale,shift,view,emit,reduced,targetZ=2.55,mode='cast',rank=1,variant=0}){
 const auto=mode==='attack',anime=rank===3;
 const neutral=[.77,.25,.178],wineEdge=[.92,.17,.078],ruby=[1.,.04,.105],neon=[1.,.22,.33];
 const bladeCore=anime?ruby:auto?neutral:red, hotCore=anime?neon:auto?[1.,.65,.45]:hot;
 const pathLength=auto?[.209,.233,.195][variant]:null;
 let clawLight=null;
 for(const [j,tr] of tracks.entries()){
  const begin=tr.from+(auto?.006:.011),end=tr.to-(auto?.011:.029),lead=Math.min(end,t),age=pathLength??(j===0?.216:.195);
  const start=Math.max(begin,t-age);
  if(lead<=start+.004)continue;
  const count=reduced?9:auto?14:17;
  // Three offset nail wakes with irregular edges, plus one narrow hot cutting edge.
  for(const nail of (reduced?[1,2]:[0,1,2,3])){
   const main=nail===1,broad=[],edge=[];
   for(let i=0;i<=count;i++){
    const u=i/count,s=start+(lead-start)*u,p=point(tr,nail,s,scale,shift);
    const v=sub(point(tr,nail,s+.006,scale,shift),point(tr,nail,s-.006,scale,shift));
    const across=unit(sub(point(tr,3,s,scale,shift),point(tr,0,s,scale,shift)));
    let side=unit(cross(unit(v),cross(unit(v),across)),[0,1,0]);
    if(Math.abs(side[0]*view[0]+side[1]*view[1]+side[2]*view[2])>.94)side=unit(cross(view,v),[0,1,0]);
    const env=S(begin,begin+.045,s)*(1-S(.036,age,t-s)),tip=S(0,.15,u)*(1-.55*S(.83,1,u));
    const speed=S(.006,.048,len(v)),alpha=env*tip*(.58+.42*speed)*(main?1:.76);
    const serration=Math.sin((auto?[16,22,12][variant]:19)*u+1.5*nail);
    const tooth=.72+.28*Math.pow(Math.max(0,serration),1.75);
    const opening=Math.sin(Math.PI*u)**.41;
    const w=(main?.235:.134)*(auto?[1.02,1.24,.91][variant]:1)*(anime?1.31:.87)*(.27+.73*env)*tooth*opening;

    // Keep hot edge on the actual nail. Only the broad wake drifts away.
    const q=add(p,[0,1,0],(t-s)*.14);broad.push({p:q,l:add(q,side,-w*(.20+nail*.073)),r:add(q,side,w),alpha});
    if(main||anime&&nail===2)edge.push({p,l:add(p,side,-w*(anime?.18:.12)),r:add(p,side,w*(anime?.34:.17)),alpha:alpha*(main?1:.86)});
   }
   strip(broad,emit,main?bladeCore:anime?wineEdge:auto?[.69,.13,.115]:[.79,.084,.114],'cut');
   if(edge.length)strip(edge,emit,hotCore,anime?'ruby':'edge');
  }
  // The cut has a translucent, torn pressure edge outside the nail tracks.
  // Its root never leads the actual hand. Trailing lobes peel off after the cut.
  const wake=[];
  for(let i=0;i<=count;i++){
   const u=i/count,s=start+(lead-start)*u,p=point(tr,1,s,scale,shift);
   const v=unit(sub(point(tr,1,s+.009,scale,shift),point(tr,1,s-.009,scale,shift)));
   const pair=unit(sub(point(tr,3,s,scale,shift),point(tr,0,s,scale,shift)));
   let spread=unit(cross(v,pair),[0,1,0]);
   const outward=unit([p[0],.37,p[2]-.45]);
   if(spread[0]*outward[0]+spread[1]*outward[1]+spread[2]*outward[2]<0)spread=add([0,0,0],spread,-1);
   const k=S(begin,begin+.057,s)*(1-S(.037,age,t-s));
   const span=(auto?[.37,.48,.35][variant]:(j===0?.37:.43))*(anime?1.32:1)*Math.sin(Math.PI*u)**.80*k*(.75+.25*Math.sin(u*19.7+t*23.4));
   const q=add(add(p,spread,span*.38),outward,span*.43);
   wake.push({p:q,l:p,r:add(q,spread,span*.62),alpha:k*(.34+.20*Math.sin(Math.PI*u))*(1-S(.83,1,u))*S(0,.15,u)});
  }
  strip(wake,emit,anime?[.91,.039,.127]:auto?[.70,.117,.095]:[.75,.066,.10],'cut');
  if(anime&&t<end+.025){
   const f=S(begin,begin+.045,t)*(1-S(end-.025,end+.025,t));
   if(f>.015){
    const p=point(tr,1,Math.min(end,t),scale,shift);
    clawLight={position:p,color:[1,.025,.13],radius:.56,gain:f*.78};
    for(let n=0;n<4;n++){
     const q=point(tr,n,Math.min(end,t),scale,shift),prev=point(tr,n,Math.min(end,t)-.024,scale,shift);
     const v=unit(sub(q,prev)),side=unit(cross(view,v),[0,1,0]),p1=add(q,v,.062),mid=add(q,v,-.049);
     emit(p1,add(mid,side,.024),add(mid,side,-.020),[1.,.15,.22],[.72*f,.54*f,.34*f],'ruby');
     emit(add(q,v,-.12),add(mid,side,-.020),add(mid,side,.024),[1.,.035,.13],[0,.34*f,.54*f],'ruby');
    }
   }
  }
  if(reduced)continue;
  for(let i=0;i<8;i++){
   const born=begin+(end-begin)*(.2+.78*H(i+13*j)),dt=t-born;
   if(dt<0||dt>.30)continue;
   const nail=i%4,p0=point(tr,nail,born,scale,shift),ahead=point(tr,nail,born+.015,scale,shift),v=unit(sub(ahead,p0));
   function particle(a){return add(add(p0,v,a*.90),[H(i+2)-.5,.30-2.6*a,H(i+9)-.5],a*.9);}
   fleck(particle(dt),particle(Math.max(0,dt-.036)),view,ember,.022*(1-dt/.30),.65*(1-dt/.30)*S(0,.025,dt),emit);
  }
 }
 let light=null;
 for(const {time,point:p0,hand} of contacts){
  const dt=t-time;if(dt<0||dt>.34)continue;
  // The collision proxy yields a point just inside wood. Project to its
  // near face for visible surface sparks, retaining verified event time.
  const side=Math.sign(p0[0])||1;
  const p=[side*Math.max(Math.abs(p0[0]),.685)*scale,(p0[1]-.035)*scale+shift,Math.max(p0[2],targetZ+.185)*scale];
  const tr=tracks.find(tr=>tr.hand===hand),motion=tr?unit(sub(point(tr,1,time+.02,scale,shift),point(tr,1,time-.02,scale,shift))):[1,0,0];
  const power=(1-S(.021,auto?.12:.16,dt))*(auto?.83:hand==='R'?1:.76),kick=(1-S(.037,auto?.23:.31,dt));
  if(power>.01)light={position:p,color:[1,.19,.075],radius:.88,gain:1.04*power};
  for(let i=0;i<(reduced?(auto?6:8):(auto?12:17));i++){
   const k=i+(hand==='R'?0:40),spread=[side*(.21+H(k)*.90)+(H(k+53)-.5)*.66,H(k+3)*1.54-.37,.21+H(k+5)*.59];
   const v=add(spread,motion,.62+H(k+15)*.64),speed=1.28+2.55*H(k+6);
   const get=a=>add(add(p,v,a*speed),[0,-2.8*a*a,0]);
   const trail=.028+.062*H(k+30),tail=get(Math.max(0,dt-trail));
   fleck(get(dt),tail,view,i%4===0?hot:i%2?ember:red,(.016+.040*H(k+9))*kick,kick*.97,emit);
  }
  // Two torn scorch threads on the outer face, visible even when the dummy
  // occludes the contact point. These are brief heat traces, not hit markers.
  if(!auto&&dt<.21){
   const wedge=1-S(.034,.21,dt),front=targetZ+.364;
   for(let j=0;j<3;j++){
    const pts=[];
    for(let i=0;i<=8;i++){
     const u=i/8,bite=Math.sin(Math.PI*u)**.80*(.55+.45*Math.sin(u*9+j*2.7)**2);
     const y=p[1]+(u-.5)*(.32+j*.021)+(j-1)*.067;
     const x=side*scale*(.43+.205*u)+Math.sin(u*5.7+j)*.023;
     const a=[x,y,front*scale],w=(.016+.014*bite)*wedge;
     pts.push({p:a,l:add(a,[1,0,0],-w),r:add(a,[1,0,0],w*.45),alpha:wedge*bite*(j===1?.96:.61)});
    }
    strip(pts,emit,j===1?hot:red,'edge');
   }
  }
  // Focused incandescent facets form for the first two frames, along the rake.
  if(dt<.072){
   const v=unit([motion[0],motion[1],-.18],[side,.4,-.14]),u=unit(cross([0,0,1],v),[0,1,0]);
   const r=.055+.26*S(0,.050,dt),a=power*(1-S(.024,.072,dt));
   for(const [f,d,w] of [[1,1,.48],[-1,.68,-.58],[1,.54,-.74]]){
    const q=add(p,v,f*r*d),b=add(q,u,w*r),c=add(p,u,-.25*w*r);
    emit(p,b,c,ember,[a,0,0],'edge');
    emit(p,q,b,hot,[a,0,0],'edge');
   }
  }
  // Scraped ember fragments fall below the strike instead of a ring at the feet.
  if(!auto&&!reduced&&dt>.07)for(let i=0;i<5;i++){
   const h=H(i+1),q=add(p,[(H(i+34)-.5)*1.5,-(1.7+h)*dt,-(H(i+7)+.15)*dt],dt);
   const dest=add(q,[.17*(h-.5),-.11,-.032]);
   fleck(dest,q,view,wine,.023*kick,kick*.44,emit);
  }
 }
 return light??clawLight;
}
function fleck(p,q,view,col,w,alpha,emit){
 if(w<.001||alpha<.012||len(sub(p,q))<.004)return;
 const side=unit(cross(view,sub(p,q)),[0,1,0]),center=split(p,q,.32),left=add(center,side,w),right=add(center,side,-w*.45);
 emit(p,left,right,col,[alpha,.46*alpha,.26*alpha],'edge');
 emit(q,right,left,col,[0,.26*alpha,.46*alpha],'edge');
}
export const huntVFXGLSL=`
vec4 robinPower(vec3 rgb,vec3 p,vec3 n,float tag,float time,vec3 viewDir){
 const vec3 d=vec3(19.2,12.7,-23.9);
 if(tag<2.8){
  float a=clamp((tag-2.04)/.68,0.,1.);
  float u=sin(dot(p,d)-13.2*time+.91*sin(p.z*34.8+p.x*28.5+time*8.9));
  float v=sin(dot(p,vec3(42.4,-32.1,49.5))+16.3*time+1.77*u);
  float folds=.52+.35*u+.13*v;
  vec3 c=rgb*vec3(1.13,.91,.94)+vec3(.11,.04,.034)*smoothstep(.32,.89,folds);
  return vec4(c,a*sqrt(a)*(.65+.35*smoothstep(.15,.80,folds)));
 }
 if(tag<3.8){
  float a=clamp((tag-3.04)/.68,0.,1.);
  float f=.5+.5*sin(dot(p,d)-time*17.+.94*sin(38.*p.z-time*8.));
  float grain=.53+.47*sin(49.*p.x-63.*p.y+85.*p.z+17.*time+1.84*f);
  vec3 c=mix(rgb*.73,rgb*vec3(1.14,1.56,1.25),smoothstep(.17,.91,f));
  return vec4(c,a*(.70+.30*f)*mix(.48,1.,smoothstep(0.,.9,grain)));
 }
 if(tag<4.8){
  float a=clamp((tag-4.04)/.68,0.,1.);
  return vec4(rgb,a*(.88+.12*sin(dot(p,d)+time*11.)));
 }
 float a=clamp((tag-5.04)/.68,0.,1.);
 float fire=.5+.5*sin(dot(p,vec3(19.2,-26.5,31.9))-time*24.);
 return vec4(mix(rgb*.84,rgb+vec3(.11,.06,.09),smoothstep(.20,.93,fire)),a*(.88+.12*fire));
}`;
export function huntVFXOpacity(tag,p,n,t,v){
 const k=tag<2.8?2:tag<3.8?3:tag<4.8?4:5,a=cap((tag-k-.04)/.68);
 const ph=19.2*p[0]+12.7*p[1]-23.9*p[2];
 if(k===2){
  const u=Math.sin(ph-13.2*t+.91*Math.sin(34.8*p[2]+28.5*p[0]+8.9*t));
  const f=.52+.35*u+.13*Math.sin(42.4*p[0]-32.1*p[1]+49.5*p[2]+16.3*t+1.77*u);
  return a*Math.sqrt(a)*(.65+.35*S(.15,.80,f));
 }
 if(k===3){const f=.5+.5*Math.sin(ph-t*17+.94*Math.sin(38*p[2]-t*8));return a*(.70+.30*f)*(.48+.52*S(0,.9,.53+.47*Math.sin(49*p[0]-63*p[1]+85*p[2]+17*t+1.84*f)));}
 if(k===5)return a*(.94+.06*Math.sin(19.2*p[0]-26.5*p[1]+31.9*p[2]-t*24));
 return a*(.88+.12*Math.sin(ph+t*11));
}
