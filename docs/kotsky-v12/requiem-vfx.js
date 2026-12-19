// Pan Kotsky / Requiem. One deterministic world-space command stream, one textured
// GPU draw per stratum, and the same painted artwork in the no-WebGL renderer.
const N=12, TILE=88, H=68, COLS=3, TYPES=7, W=TILE*COLS, ATLAS_H=H*3;
const MAX=104, TAU=2*Math.PI;
const sat=(x)=>Math.min(1,Math.max(0,x));
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
const bump=(x,center,width)=>{const q=(x-center)/width;return Math.exp(-q*q);};
const fract=x=>x-Math.floor(x);
const hash=(a,b,s=0)=>fract(Math.sin(a*127.1+b*311.7+s*53.61)*43758.5453);
function noise(x,y,s){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);
 return mix(mix(hash(i,j,s),hash(i+1,j,s),u),mix(hash(i,j+1,s),hash(i+1,j+1,s),u),v);}
const ART=Object.freeze([
 // base soot, color in brush, hot edge
 [[34,19,44],[206,65,91],[255,205,151]],
 [[22,14,31],[156,62,94],[255,160,119]],
 [[32,24,49],[146,80,149],[240,157,154]],
 [[81,25,64],[222,91,117],[255,219,156]],
 [[40,23,56],[169,77,143],[255,206,149]],
 [[58,15,39],[222,70,102],[255,227,170]],
 [[43,20,37],[227,104,75],[255,229,161]],
]);
let sharedPixels=null;
function makeAtlas(){
 if(sharedPixels)return sharedPixels;
 const pixels=new Uint8Array(W*ATLAS_H*4);
 const rim=(u,v)=>smooth(0,.12,u)*smooth(0,.12,1-u)*smooth(0,.11,v)*smooth(0,.10,1-v);
 for(let k=0;k<TYPES;k++)for(let y=1;y<H-1;y++)for(let x=1;x<TILE-1;x++){
  const u=x/(TILE-1),v=y/(H-1),q=u*2-1;
  const n=noise(u*7,v*7,k),grain=.57*n+.29*noise(u*21+2,v*18,k+7)+.14*noise(u*61,v*53,k+21);
  const ed=rim(u,v),arch=.50-.21*q*q+.095*Math.sin((u-.17)*5.5),sp=n-.5;
  let mass=0,dye=0,hot=0;
  if(k===0||k===6){
   // A scorched, curled lip with fingers, soot volume under it, white-hot at a few pressure seams.
   const lip=arch+.069*Math.sin(u*18+(k===6?1.52:.6))+sp*.20;
   const a0=bump(v,lip+.095,.205+.09*grain),a1=bump(v,lip+.032,.058+.032*n);
   const tears=smooth(.22,.62,grain+.10*Math.sin(u*32+v*11));
   mass=.91*a0*(.29+.71*tears)+.46*a1*(.33+.67*tears);
   dye=.23+.71*a1*(.49+.51*grain)+.19*grain;
   hot=.99*bump(v,lip-.013,.025+.018*grain)*smooth(.34,.57,grain+.082*Math.sin(u*37));
   mass+=hot*.65;
  }else if(k===1){
   const curve=.49+.063*Math.sin(v*5.7)+sp*.23;
   const breadth=.055+.32*Math.pow(Math.sin(Math.PI*v),.70)*mix(.58,1.08,n);
   const core=bump(u,curve,breadth),knots=smooth(.25,.68,grain+.07*Math.sin(v*21+u*15));
   mass=core*(.43+.57*knots);dye=knots*.79+.14;
   hot=.29*bump(Math.abs(u-curve),breadth*.63,.036)*smooth(.52,.75,grain);
  }else if(k===2){
   const curve=.53+.13*Math.cos(v*6.4)+sp*.26;
   const soft=bump(u,curve,.12+.17*v),curls=.47+.53*Math.cos(v*12+u*10+n*4);
   mass=soft*smooth(.21,.64,grain+.10*curls)*(.54+.46*curls);
   dye=.38+.55*grain;hot=.19*smooth(.48,.75,grain);
  }else if(k===3){
   const p=mix(.74,.30,v)+.055*Math.sin(v*5)+sp*.061;
   const faint=bump(u,p,.16*(.34+.66*v)),core=bump(u,p,.044*(.30+.70*v));
   mass=(.45*faint+.64*core)*smooth(.03,.46,v)*smooth(.0,.13,1-v);
   dye=.55+.35*faint;hot=.81*core*smooth(.36,.90,v);
  }else if(k===4){
   const curve=.46+.25*Math.sin((v+.04)*3.3)+sp*.17;
   const body=bump(u,curve,.21),thread=bump(u,curve-.061,.036+.023*n);
   mass=smooth(.25,.62,grain+.10)*(.57*body+.48*thread);
   dye=.30+.52*thread+.20*grain;hot=.72*thread*smooth(.49,.74,grain);
  }else{
   const v0=.19+.42*Math.abs(q)+sp*.17;
   const core=bump(v,v0,.096)*(1-.29*Math.abs(q));
   const rays=smooth(.29,.64,grain+.14*Math.sin(Math.atan2(v-.86,q)*47));
   mass=.53*bump(v,v0+.17,.20)*rays+.62*core*(.41+.59*rays);
   dye=.36+.61*core;hot=.96*core*smooth(.42,.64,grain+.08);
  }
  const [ink,mid,flare]=ART[k],i=((y+Math.floor(k/COLS)*H)*W+x+k%COLS*TILE)*4;
  // Retain real darkness in ash and tiny color fringes in the hot seams; no additive white wash.
  for(let c=0;c<3;c++)pixels[i+c]=Math.round(mix(mix(ink[c],mid[c],sat(dye)),flare[c],sat(hot)));
  pixels[i+3]=Math.round(255*sat(mass*ed));
 }
 return (sharedPixels=pixels);
}
function batch(T,root,map,name,order){
 const mesh=new T.BufferGeometry(),p=new Float32Array(MAX*12),uv=new Float32Array(MAX*8),op=new Float32Array(MAX*4),idx=new Uint16Array(MAX*6);
 for(let i=0;i<MAX;i++){const j=i*4,k=i*6;idx.set([j,j+1,j+2,j,j+2,j+3],k);}
 const position=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),texCoord=new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage),opacity=new T.BufferAttribute(op,1).setUsage(T.DynamicDrawUsage);
 mesh.setAttribute('position',position);mesh.setAttribute('uv',texCoord);mesh.setAttribute('inkOpacity',opacity);mesh.setIndex(new T.BufferAttribute(idx,1));
 const mat=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
  uniforms:{inkAtlas:{value:map}},vertexShader:`attribute float inkOpacity;varying vec2 inkUV;varying float inkFade;void main(){inkUV=uv;inkFade=inkOpacity;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D inkAtlas;varying vec2 inkUV;varying float inkFade;void main(){vec4 c=texture2D(inkAtlas,inkUV);gl_FragColor=vec4(c.rgb,c.a*inkFade);}`});
 const draw=new T.Mesh(mesh,mat);draw.name=name;draw.frustumCulled=false;draw.renderOrder=order;draw.visible=false;root.add(draw);
 return {draw,mesh,position,texCoord,opacity,p,uv,op};
}
function point(v,fallback){
 if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z))return [v.x,v.y,v.z];
 return Array.isArray(v)&&v.length>=3&&v.every(Number.isFinite)?v:fallback;
}
export function createRequiemVFX(T,scene){
 const root=new T.Group();root.name='kotsky-requiem-layered';scene.add(root);
 const pixels=makeAtlas(),tex=new T.DataTexture(pixels,W,ATLAS_H,T.RGBAFormat,T.UnsignedByteType);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 const ground=batch(T,root,tex,'kotsky-requiem-shadow-wakes',4),air=batch(T,root,tex,'kotsky-requiem-ash-fronts',6);
 const lists=[[],[]],pool=Array.from({length:MAX*2},()=>new Float32Array(14));let used=0,canvas=null,lastRadius=0,lastImpact=false;
 const stat={fronts:0,depths:0,ground:0,air:0,radius:0,impact:false};
 function add(pass,k,x,y,z,rx,ry,rz,ux,uy,uz,a,front=0){
  if(a<.013||used>=pool.length||lists[pass].length>=MAX)return;
  const c=pool[used++];c[0]=k;c[1]=x;c[2]=y;c[3]=z;c[4]=rx;c[5]=ry;c[6]=rz;c[7]=ux;c[8]=uy;c[9]=uz;c[10]=Math.min(a,1);c[11]=front;lists[pass].push(c);
 }
 function surf(k,x,y,z,a,w,h,lean,opacity,front=0,roll=0){
  const co=Math.cos(a),si=Math.sin(a),ss=Math.sin(roll),cc=Math.cos(roll);
  const rx=co*w*.5,rz=-si*w*.5,ux=si*lean*h*.5,uz=co*lean*h*.5;
  add(1,k,x,y,z,rx*cc-ux*ss,-h*.5*ss,rz*cc-uz*ss,ux*cc+rx*ss,h*.5*cc,uz*cc+rz*ss,opacity,front);
 }
 function wake(x,z,a,w,h,alpha,k=1){
  const c=Math.cos(a),s=Math.sin(a);
  add(0,k,x,.018,z,c*w*.5,0,-s*w*.5,s*h*.5,0,c*h*.5,alpha);
 }
 function flush(layer,list){
  const {draw,mesh,p,uv,op,position,texCoord,opacity}=layer;
  draw.visible=list.length>0;mesh.setDrawRange(0,list.length*6);if(!list.length)return;
  for(let i=0;i<list.length;i++){
   const c=list[i],k=c[0],x0=(k%COLS*TILE+.5)/W,y0=(Math.floor(k/COLS)*H+.5)/ATLAS_H;
   const x1=x0+(TILE-1)/W,y1=y0+(H-1)/ATLAS_H;
   for(let j=0;j<4;j++){
    const su=j===0||j===3?-1:1,sv=j<2?1:-1,o=i*12+j*3;
    p[o]=c[1]+su*c[4]+sv*c[7];p[o+1]=c[2]+su*c[5]+sv*c[8];p[o+2]=c[3]+su*c[6]+sv*c[9];
    uv[i*8+j*2]=su<0?x0:x1;uv[i*8+j*2+1]=sv>0?y0:y1;op[i*4+j]=c[10];
   }
  }
  position.needsUpdate=texCoord.needsUpdate=opacity.needsUpdate=true;
 }
 function step(s){
  lists[0].length=lists[1].length=0;used=0;lastRadius=0;lastImpact=false;stat.fronts=stat.depths=0;
  if(s&&Number.isFinite(s.castAge)){
   const {castAge:a}=s,t=Number.isFinite(s.t)?s.t:a+1.40,rank=s.rank??1,max=Number.isFinite(s.maxRadius)?s.maxRadius:4.608;
   const gather=sat(s.gather??0), reduced=s.reducedMotion===true;
   if(a>=-.86&&a<.065){
    const charge=Math.max(gather*.97,.64*smooth(-.76,-.19,a))*(1-smooth(-.047,.063,a));
    const p=smooth(-.78,-.01,a),org=point(s.chargeOrigin,[0,.82,.22]);
    for(let i=0;i<(reduced?6:11);i++){
     const k=hash(i,6),l=hash(i,19),u=sat(p+(.5-k)*.31),theta=i*2.399963+t*(.73+.16*k),r=.22+(1-u)*(1.32+.34*k),y=.15+u*(.68+.21*k);
     wake(Math.sin(theta)*r*.83,Math.cos(theta)*r*.83,theta+.36,.36+.22*l,.52+.20*k,charge*.46*(.71+.28*k));
     surf(4,Math.sin(theta)*r*.65+org[0]*u*.36,y+org[1]*u*.11,Math.cos(theta)*r*.65+org[2]*u*.46,theta+.81,.48+.30*k,.33+.27*l,.20,charge*(.49+.43*u),0,.42*(l-.5));
    }
    if(p>.44){
     for(let i=0;i<3;i++)surf(4,org[0]+(i-1)*.12,Math.max(.22,org[1]-.17+i*.10),org[2]+.16,i*2.09,.31+.20*p,.40+.25*p,.26,charge*.58*p,0,i*.36-.30);
    }
   }
   if(a>=0&&a<1.10){
    const u=sat(s.uCast??a/.76),r=Math.max(.16,u*max),push=smooth(0,.105,a),fade=1-smooth(.59,1.02,a);
    const f0=(.59+.41*push)*fade,joint=1-smooth(.035,.18,a);
    lastRadius=r;
    if(joint>.018){
     const org=point(s.chargeOrigin,[0,.72,.18]);
     for(let i=0;i<4;i++){const th=i*Math.PI*.5;
      surf(5,org[0]*.49+Math.sin(th)*.13,.37+.22*org[1],org[2]*.49+Math.cos(th)*.13,th,.83+.80*push,.47+.50*push,.30,.71*joint,0,.10);
     }
    }
    // Twelve discrete fronts in the true stage reach, with embroidered ash wakes behind them.
    for(let i=0;i<N;i++){
     const k=hash(i,7),l=hash(i,17),th=i*TAU/N+(k-.5)*.11;
     const s0=Math.sin(th),c0=Math.cos(th),t0=Math.cos(th),t1=-Math.sin(th);
     const spr=.27*Math.sin(th*3+a*5)*push;
     const bunch=Math.sin(i*2.7+a*7.7)*(.11+.15*u)*push;
     const headR=Math.max(.14,Math.min(max,r-.08-.14*k*push+(i===0?0:bunch)));
     const x=s0*headR+t0*spr,z=c0*headR+t1*spr;
     const width=.32+push*(.39+.65*u)+.28*k,high=.34+.72*k+.31*u+.27*Math.sin(i*2.399963+a*9.3)*push;
     const layer=f0*(.76+.22*l)*(1+.045*(rank-1));
     const back=Math.max(.11,headR-(.28+.72*u));
     wake(s0*back+t0*spr*.62,c0*back+t1*spr*.62,th+(k-.5)*.29,width*(.77+.20*k),.51+1.76*u,.81*layer);
     if(!reduced&&i%2===0&&push>.23){
      const crack=Math.max(.12,back-.28-.24*l),splay=(.21+.34*l)*push;
      for(const wing of [-1,1])wake(s0*crack+t0*(spr+wing*splay),c0*crack+t1*(spr+wing*splay),
       th+wing*(.46+.22*k),.15+.13*u,.34+.80*u,layer*(.35+.24*l),4);
     }
     const wedge=(i%2===0?1:-1)*(.51+.46*k);
     surf(i%5===0||i===8?6:0,x,.049+high*.60,z,th+wedge,width,high,.61-.34*k,layer,1,wedge*.40);
     if(layer>.03)stat.fronts++;
     const drift=(.19+.26*u)*Math.sin(t*5+i*4.77);
     const sh=.19+.29*u+.22*l;
     const smoke=(.26+.54*push)*(1-smooth(.64,1.10,a))*(.64+.35*k);
     if(!reduced||i%2===0){
      surf(2,s0*back+t0*(spr+drift),.18+sh*.54+.24*push,c0*back+t1*(spr+drift),th+wedge*1.6,width*(1.18+.59*u),sh+.26*u,.62,smoke,0,wedge*.50);
      if(push>.18){
       const rr=Math.max(.17,headR-.19-.31*l),out=k>.5?1:-1;
       surf(3,s0*rr+t0*(spr+out*width*.29),.23+.46*l+.20*push,c0*rr+t1*(spr+out*width*.29),th+.2,.14+.24*k,.14+.31*l,.42,layer*push*(.54+.36*(1-u)),0,(.8+.65*l)*out);
      }
     }
     if(!reduced&&i%2===0&&push>.24){
      const rr=Math.max(.12,back-.28-.32*u);
      surf(2,s0*rr-t0*spr,.50+.12*u,c0*rr-t1*spr,th-wedge*1.1,width*1.05,.56+.24*u,.53,smoke*.56,0,.36);
     }
    }
   }
   const ia=s.impactAge;
   if(s.castImpact&&Number.isFinite(ia)&&ia>=-1e-8&&ia<.41){
    const zed=Math.max(0,ia),op=(1-smooth(.035,.39,zed))*(.68+.32*smooth(0,.040,zed));
    const hit=point(s.hitPoint,[0,.78,3.54]);lastImpact=op>.02;
    for(let i=0;i<3;i++){
     const th=i*Math.PI*2/3;
     surf(5,hit[0]+Math.sin(th)*zed*.52,hit[1]+.05+zed*.45,hit[2]+Math.cos(th)*zed*.56,th+.27,.58+1.77*zed,.49+1.28*zed,.31,op*.89,0,.12-i*.18);
    }
    for(let i=0;i<(reduced?5:12);i++){
     const n=hash(i,9),th=i*2.39996;const rr=.10+zed*(.47+2.10*n);
     surf(3,hit[0]+Math.sin(th)*rr,hit[1]+.04+zed*(.54+2.4*n),hit[2]+Math.cos(th)*rr,th,.11+.11*n,.21+.23*n,.34,op*(.62+.38*n),0,-.95+n*1.9);
    }
   }
  }
  flush(ground,lists[0]);flush(air,lists[1]);root.visible=used>0;
  stat.depths=used;stat.ground=lists[0].length;stat.air=lists[1].length;stat.radius=lastRadius;stat.impact=lastImpact;
 }
 function prepareCanvas(ctx){
  if(canvas)return canvas;
  const doc=ctx.canvas?.ownerDocument??globalThis.document;
  try {canvas=doc?.createElement?.('canvas')??(typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,ATLAS_H):null);
   if(!canvas)return null;
   canvas.width=W;canvas.height=ATLAS_H;
   const g=canvas.getContext('2d');const image=g.createImageData(W,ATLAS_H);image.data.set(pixels);g.putImageData(image,0,0);
   return canvas;
  }catch{canvas=null;return null;}
 }
 function paint(ctx,project,pass){
  const list=lists[pass==='ground'?0:1];if(!list.length)return 0;
  const src=prepareCanvas(ctx);if(!src)return 0;
  const ordered=list.map(c=>[c,project(c[1],c[2],c[3])[2]]).sort((a,b)=>b[1]-a[1]);
  ctx.save();let painted=0;
  for(const [c,z] of ordered){
   if(z>=1||!Number.isFinite(z))continue;
   const x=c[1],y=c[2],zz=c[3],rx=c[4],ry=c[5],rz=c[6],ux=c[7],uy=c[8],uz=c[9];
   const A=project(x-rx+ux,y-ry+uy,zz-rz+uz), B=project(x+rx+ux,y+ry+uy,zz+rz+uz), C=project(x-rx-ux,y-ry-uy,zz-rz-uz);
   if(Math.abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))<.12)continue;
   ctx.save();ctx.globalAlpha=c[10];
   ctx.transform((B[0]-A[0])/TILE,(B[1]-A[1])/TILE,(C[0]-A[0])/H,(C[1]-A[1])/H,A[0],A[1]);
   const k=c[0];ctx.drawImage(src,k%COLS*TILE,Math.floor(k/COLS)*H,TILE,H,0,0,TILE,H);ctx.restore();painted++;
  }
  ctx.restore();return painted;
 }
 function dispose(){step(null);scene.remove(root);for(const l of [ground,air]){l.mesh.dispose();l.draw.material.dispose();}tex.dispose();canvas=null;}
 return {step,paint,stats:()=>({...stat}),dispose};
}
