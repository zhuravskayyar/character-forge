// Rusalka's water. The shoreline comes from the actual triangulated surface, not an ellipse.
// A 96² linear-data atlas bakes distances and sediment once; only two fetches shade a pixel.
const N=96, sat=x=>Math.max(0,Math.min(1,x)),sm=(a,b,x)=>{let k=sat((x-a)/(b-a));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k;
const hash=(x,y)=>{let q=Math.sin(x*127.1+y*311.7)*43758.5453;return q-Math.floor(q)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
function prep(T,geo){
 const pos=geo.getAttribute('position'),P=Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i),pos.getZ(i)]),I=geo.index?Array.from(geo.index.array):P.map((_,i)=>i),edges=new Map();let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 const edgeKey=(i,j)=>i<j?i+':'+j:j+':'+i;
 for(const [x,,z] of P){x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1)}
 for(let k=0;k<I.length;k+=3){for(let j=0;j<3;j++){const a=I[k+j],b=I[k+(j+1)%3],h=edgeKey(a,b),e=edges.get(h);if(e)e.n++;else edges.set(h,{a,b,n:1})}}
 const E=[];for(const e of edges.values())if(e.n===1){const a=P[e.a],b=P[e.b],dx=b[0]-a[0],dz=b[2]-a[2];E.push([a[0],a[2],dx,dz,1/Math.max(1e-10,dx*dx+dz*dz)])}
 const depth=(x,z)=>{let d=1e6;for(const [ax,az,dx,dz,inv] of E){const u=x-ax,v=z-az,k=sat((u*dx+v*dz)*inv);d=Math.min(d,(u-dx*k)**2+(v-dz*k)**2)}return Math.sqrt(d)};
 const silt=(x,z)=>.62*noise(x*5+.7,z*4+.9)+.25*noise(x*12-.3,z*14)+.13*noise(x*32,z*29-3);
 const peat=(x,z)=>.65*noise(4*x+z,2.2*z+.7)+.35*noise(x*9+.31*z,z*6-1);
 function palette(d,g,p){const bank=(1-sm(.008,.20+d*.08,d))*(.64+.32*g),murk=sm(.28,.72,p)*(.18+.34*sm(.045,.21,d));let f=[];for(let i=0;i<3;i++){let c=mix([.013,.028,.029][i],[.042,.059,.046][i],murk);c=mix(c,[.109,.087,.049][i]*(.66+.48*g),bank);f[i]=c+[.020,.030,.028][i]*(.32+.68*g)}return f}
 // Only the fallback sees these colors. Split large original triangles to show the basin
 // while the GL shader still uses a single draw and the exact original outer silhouette.
 const pts=P.slice(),out=[],midpoints=new Map();function mid(a,b){const k=edgeKey(a,b);if(midpoints.has(k))return midpoints.get(k);const p=pts[a],q=pts[b],n=pts.push([.5*(p[0]+q[0]),.5*(p[1]+q[1]),.5*(p[2]+q[2])])-1;midpoints.set(k,n);return n}
 const L=(a,b)=>(pts[a][0]-pts[b][0])**2+(pts[a][2]-pts[b][2])**2;
 function split(a,b,c,lev){const ab=L(a,b),bc=L(b,c),ca=L(c,a);if(lev===0||Math.max(ab,bc,ca)<.24**2){out.push(a,b,c);return}let i=a,j=b,k=c;if(bc>ab&&bc>=ca){i=b;j=c;k=a}else if(ca>ab&&ca>=bc){i=c;j=a;k=b}const m=mid(i,j);split(i,m,k,lev-1);split(m,j,k,lev-1)}
 for(let k=0;k<I.length;k+=3)split(I[k],I[k+1],I[k+2],7);
 // The shore is a material coordinate, not a world-space mask. Animate position,
 // never this rest coordinate; a shifted lobe still has mud at its very tip.
 const rest=new Float32Array(2*pts.length),base=new Float32Array(3*pts.length),depthMix=new Float32Array(pts.length);
 for(let i=0;i<pts.length;i++){const [x,,z]=pts[i],d=depth(x,z);rest[2*i]=x;rest[2*i+1]=z;base.set(palette(d,silt(x,z),peat(x,z)),3*i);depthMix[i]=.13+.87*sm(.013,.16,d)}
 const baked=new T.BufferGeometry();baked.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));baked.setAttribute('pondRestXZ',new T.BufferAttribute(rest,2));baked.setAttribute('color',new T.BufferAttribute(base.slice(),3).setUsage(T.DynamicDrawUsage));baked.setIndex(out);baked.computeBoundingSphere();
 const px=.014,spanX=x1-x0+2*px,spanZ=z1-z0+2*px,bytes=new Uint8Array(N*N*4);
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=x0-px+(c+.5)*spanX/N,z=z0-px+(r+.5)*spanZ/N,k=(r*N+c)*4,g=silt(x,z);bytes[k]=Math.round(255*sat(depth(x,z)/.65));bytes[k+1]=Math.round(g*255);bytes[k+2]=Math.round(peat(x,z)*255);bytes[k+3]=255}
 const tex=new T.DataTexture(bytes,N,N,T.RGBAFormat,T.UnsignedByteType);tex.name='Peat shoals · linear bathymetry';tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 return {baked,tex,base,depthMix,bounds:new T.Vector4(x0-px,z0-px,1/spanX,1/spanZ)};
}
const VS=`attribute vec2 pondRestXZ;varying vec2 mrBedXZ;varying vec2 mrPoint;varying vec3 mrEye;`;
const VS_BODY=`vec3 mrW=(modelMatrix*vec4(position,1.0)).xyz;
 vec3 mrV=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):cameraPosition-mrW;
 mrEye=vec3(dot(mrV,normalize(modelMatrix[0].xyz)),dot(mrV,normalize(modelMatrix[1].xyz)),dot(mrV,normalize(modelMatrix[2].xyz)));
 mrPoint=position.xz;mrBedXZ=pondRestXZ;`;
const FS=`varying vec2 mrBedXZ;varying vec2 mrPoint;varying vec3 mrEye;
 uniform sampler2D mrAtlas;uniform vec4 mrFrame;uniform float mrClock,mrTravel,mrDrive;
 uniform vec3 mrLeft,mrRight,mrTail;uniform vec2 mrWaist;
 // A dimple and a broken reflection on the upstream shoulder, not a circling neon ring.
 vec3 mrContact(vec2 p,vec3 source,float radius,float side){vec2 q=(p-source.xy)/radius;
 q.x+=.22*q.y*side;q.y*=.82;float d=length(q);vec2 dir=q/max(d,.002);
 float wake=1.0-smoothstep(.72,2.35,d),press=source.z*wake;
 float flank=smoothstep(.04,.77,dot(dir,vec2(.75*side,-.65)));flank*=.48+.52*smoothstep(-.32,.56,dir.y+.25*dir.x*side);
 float face=exp(-25.0*abs(d-.83-.13*q.y-.10*q.x*side));float returnLip=.28*exp(-19.0*abs(d-1.42-.16*q.x));
 return vec3(press*dir*.16*flank*(face-.46*returnLip),press*(face+returnLip)*flank);}`;
const COLOR=`vec2 mrP=mrPoint,mrUv=(mrBedXZ-mrFrame.xy)*mrFrame.zw;
 vec3 mrBed=texture2D(mrAtlas,mrUv).rgb;float mrDepth=mrBed.r*.65;
 vec2 mrBody=mrP-mrWaist;
 // Currents slide rearward through this sheet (+Z forward). The material shore
 // rides the mesh but the glancing light and wave packets do not, even in idle.
 float mrPull=mrTravel*.85+mrClock*.092;
 vec2 mrF=mrP+vec2(.031*sin(mrClock*.43+mrP.y*2.7),mrPull);
 float mrAlong=mrF.y+.20*sin(3.2*mrP.x+1.50*mrF.y)+.22*mrP.x*mrP.x-.15*mrP.x;
 float mrCross=mrF.x+.18*sin(4.0*mrF.y-1.6*mrF.x)+.20*mrF.y;
 float mrW1=sin(16.2*mrAlong+.86*sin(5.3*mrCross-.34*mrClock));
 float mrW2=sin(12.4*mrCross+4.4*mrAlong-.91*mrClock);
 float mrShort=sin(34.0*mrAlong+1.8*mrW2+.72*sin(8.0*mrCross));
 float mrPacket=smoothstep(-.75,.65,sin(4.6*mrF.x+2.7*mrF.y+.7*sin(4.*mrF.y)));
 float mrDeep=smoothstep(.008,.165,mrDepth);
 float mrFlank=abs(mrBody.x)-.36;float mrCheek=exp(-6.5*mrFlank*mrFlank-1.9*mrBody.y*mrBody.y);
 float mrStrength=(.50+.50*mrDeep)*(.75+.25*mrPacket)*(1.+mrDrive*.43*mrCheek);
 vec2 mrSlope=vec2(.092*mrW2-.046*mrW1,.157*mrW1+.054*mrW2+.052*mrShort*mrPacket)*mrStrength;
 vec3 mrA=mrContact(mrP,mrLeft,.13,1.0)+mrContact(mrP,mrRight,.13,-1.0)+mrContact(mrP,mrTail,.17,-1.0);
 mrSlope+=mrA.xy;
 vec3 mrView=normalize(mrEye),mrN=normalize(vec3(-mrSlope.x,1.0,-mrSlope.y));
 vec3 mrR=reflect(-mrView,mrN);float mrFres=.10+.72*pow(1.0-clamp(abs(dot(mrN,mrView)),0.0,1.0),2.65);
 // The second atlas sample is a canopy reflected in a tilted, moving surface.
 // Warped streaks of dark reeds break up the diffuse opening in that canopy.
 vec2 mrProj=mrP*.84+mrR.xz*(.59+mrR.y*.39)+mrSlope*.92;
 vec2 mrSkyUV=.50+.405*sin(mrProj*1.95+vec2(.3,1.2));
 float mrSkyPatch=texture2D(mrAtlas,mrSkyUV).b;
 float mrCanopy=smoothstep(.21,.76,mrSkyPatch+.18*mrR.y);
 float mrStems=smoothstep(.82,.985,sin(27.0*mrProj.x+15.0*mrProj.y+1.4*sin(5.8*mrProj.y)))*smoothstep(.15,.55,1.0-mrSkyPatch);
 vec3 mrSky=mix(vec3(.019,.051,.056),vec3(.39,.66,.65),mrCanopy)*(1.0-.49*mrStems);
 float mrBank=1.-smoothstep(.009,.17+.075*mrBed.g,mrDepth);
 vec3 mrWater=mix(vec3(.009,.043,.049),vec3(.046,.089,.059),mrBed.b*.81);
 mrWater=mix(mrWater,vec3(.128,.101,.064)*(.62+.62*mrBed.g),mrBank*(.64+.31*mrBed.g));
 vec3 mrOut=mix(mrWater,mrSky,mrFres);
 // A long reflected slit of sky, distorted across several scales, resolves
 // into broken pearl facets. It cannot form an outline or a concentric ring.
 float mrOpening=smoothstep(.22,.74,mrSkyPatch+.115*mrW2);
 float mrFlash=1.-smoothstep(.027,.255,abs(mrW1+.44*mrW2+.18*mrShort-.62));
 float mrBroken=smoothstep(-.3,.80,mrShort*.54+.60*mrPacket+.29*mrW2);
 float mrWindow=mrOpening*(.35+.65*mrPacket)*(.64+.36*mrCheek);
 float mrGlaze=mrDeep*(.08+.41*mrFres)*mrOpening*(.30+.7*mrPacket)*smoothstep(-.30,.84,mrW1);
 float mrGlint=mrFlash*mrWindow*(.12+.88*mrBroken)*(.10+.90*mrDeep)*(.86+.38*mrDrive);
 mrOut+=vec3(.08,.31,.30)*mrGlaze+vec3(.22,.36,.33)*mrGlint;
 mrOut+=vec3(.21,.35,.33)*mrA.z*(.33+.67*mrCanopy);diffuseColor.rgb=mrOut;`;
// Per-vertex sky for the offline/software renderer (no fragment stage). This
// is a low-frequency approximation of the same travelling/warped sky opening,
// not sheet-wide color pulsing. Reuse 250 vertices; no frame-time allocation.
function softWater(geo,base,depth,t,travel,drive){
 const col=geo.attributes.color,colors=col.array,p=geo.attributes.position.array,pull=travel*.85+t*.092;
 for(let i=0,k=0;i<depth.length;i++,k+=3){const z=p[k+2],x=p[k],y=z+pull;
  const along=y+.20*Math.sin(3.2*x+1.50*y)+.22*x*x-.15*x,cross=x+.031*Math.sin(t*.43+z*2.7)+.18*Math.sin(4*y-1.6*x)+.20*y;
  const a=Math.sin(9.4*along+.86*Math.sin(5.3*cross-.34*t)),b=Math.sin(8.4*cross+4.4*along-.91*t);
  const win=sm(-.85,.78,Math.sin(4.6*x+2.7*y+.7*Math.sin(4*y))),f=sm(-.45,.91,a+.31*b);
  const sheen=depth[i]*(.28+.72*win)*(.23+.65*f+.18*drive*f),spark=depth[i]*win*sm(.35,1.16,a+.46*b);
  colors[k]=base[k]+sheen*.047+spark*.082;colors[k+1]=base[k+1]+sheen*.129+spark*.12;colors[k+2]=base[k+2]+sheen*.125+spark*.108;
 }col.needsUpdate=true;
}
export function bindMarshShader(T,mesh){
 const geometry=mesh.geometry,mat=mesh.material,oldCompile=mat.onBeforeCompile,oldKey=mat.customProgramCacheKey,vc=mat.vertexColors,{baked,tex,base,depthMix,bounds}=prep(T,geometry),u={mrAtlas:{value:tex},mrFrame:{value:bounds},mrClock:{value:0},mrTravel:{value:0},mrDrive:{value:0},mrLeft:{value:new T.Vector3(0,0,0)},mrRight:{value:new T.Vector3(0,0,0)},mrTail:{value:new T.Vector3(0,0,0)},mrWaist:{value:new T.Vector2()}};
 // No transparent queue sorting for a sheet below the actor. Preserve caller's draw order.
 mesh.geometry=baked;mat.vertexColors=true;mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=VS+'\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+VS_BODY);sh.fragmentShader=FS+'\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+COLOR)};mat.customProgramCacheKey=()=> 'ru40-travelling-sky-4';mat.needsUpdate=true;
 let dead=false,lastSoft=-Infinity,lastTravel=-Infinity,lastDrive=-Infinity;const coord=(v,c,w)=>{v.set(c?.x||0,c?.z||0,c?sat(w||0):0)};
 return {update(s={}){if(dead)return;u.mrClock.value=s.t||0;u.mrTravel.value=s.travel||0;u.mrDrive.value=sat(s.drive||0);if(u.mrClock.value!==lastSoft||u.mrTravel.value!==lastTravel||u.mrDrive.value!==lastDrive){softWater(baked,base,depthMix,u.mrClock.value,u.mrTravel.value,u.mrDrive.value);lastSoft=u.mrClock.value;lastTravel=u.mrTravel.value;lastDrive=u.mrDrive.value}coord(u.mrLeft.value,s.contacts?.[0],s.pressures?.[0]);coord(u.mrRight.value,s.contacts?.[1],s.pressures?.[1]);coord(u.mrTail.value,s.tail,s.tailPower);u.mrWaist.value.set(s.waist?.x||0,s.waist?.z||0)},dispose(){if(dead)return;dead=true;mesh.geometry=geometry;mat.vertexColors=vc;mat.onBeforeCompile=oldCompile;mat.customProgramCacheKey=oldKey;mat.needsUpdate=true;tex.dispose();baked.dispose()}};
}
