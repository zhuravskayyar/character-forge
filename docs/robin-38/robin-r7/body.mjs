/* ROBIN HOOD R7 · Sherwood patrol leathers. R6 geometry and rig preserved.
   Fill functions use world-neutral cell centres. Mesh faces are exclusively ±x/y/z
   on occupied-to-empty cell boundaries; the rig only transforms whole local grids. */
import {voxelPart} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
const rot=(p,yaw=0,pitch=0,roll=0)=>{let [x,y,z]=p,c=Math.cos(yaw),s=Math.sin(yaw),xx=x*c+z*s,zz=z*c-x*s;c=Math.cos(pitch);s=Math.sin(pitch);let yy=y*c-zz*s;zz=y*s+zz*c;c=Math.cos(roll);s=Math.sin(roll);return [xx*c-yy*s,xx*s+yy*c,zz]};
const basis=(yaw,pitch,roll)=>[[1,0,0],[0,1,0],[0,0,1]].map(a=>rot(a,yaw,pitch,roll));
const trans=(B,p)=>p.reduce((v,n,i)=>add(v,mul(B[i],n)),[0,0,0]);
export const bodyPoint=(T,p)=>add(T.origin,trans(T.basis,p));
const pose=(B,neutral,at)=>({origin:sub(at,trans(B,neutral)),basis:B});
export function bodyBases(q){
 const l=q?.LS||[.345,1.981,.018],r=q?.RS||[-.345,1.984,.025],sh=mix(l,r,.5),
   pelvis=q?.legs?.length>=2?mix(q.legs[0].hip,q.legs[1].hip,.5):[0,1.16-(q?.crouch||0),0],
   twist=q?.twist||0,lean=q?.lean||0,hipYaw=q?.body?.hipYaw||0;
 const sb=basis(twist*.77,lean*-.042,clamp((l[1]-r[1])/.69,-.21,.21)*.68);
 const hb=basis(hipYaw,0,0),torso=pose(sb,[0,1.9825,.0215],sh),hip=pose(hb,[0,1.16,0],pelvis);
 const ba=q?.head||{},neck={origin:bodyPoint(torso,[0,2.18,0]),basis:basis(ba.yaw||0,ba.pitch||0,ba.roll||0)};
 return {torso,hip,shoulder:torso,neck};
}
const palette={
 // Matte waxed broadcloth, dark olive leather, moss braid, aged iron and bronze.
 // Finer colors stay on seams/hardware; the large silhouette keeps 3 tonal planes.
 stone:'#26332c', pine0:'#1d3028',pine1:'#2a4134',pine2:'#395640',pine3:'#506d4c',pine4:'#799065',
 pineQuiet:'#596e50', shadow:'#252f27', nap:'#425743', darkNap:'#25352a',
 spruce:'#273f34',deep:'#172722',marine:'#304d3b',moss:'#415c43',mossHi:'#63805b',olive:'#6f7a43',
 yew0:'#342b26',yew1:'#4c3b2d',yew2:'#694e39',yew3:'#866649',stitch:'#9f845e',
 iron0:'#66695a',iron1:'#898b74',iron2:'#c3baa0', buckle:'#ae996e',
 trim0:'#304132',trim1:'#48634a',trim2:'#637b54',trim3:'#84906c',
 tan0:'#3f4838',tan1:'#4b563e',tan2:'#59674a',tan3:'#6a7653',tan4:'#89906a',
 red0:'#422b2b',red1:'#5a3231',red2:'#743d37',red3:'#8f4b3b',red4:'#ae6950',
 metal0:'#73694a', metal1:'#a68e58',metal2:'#c6a674',metal3:'#e1c590',
 linen0:'#747962',linen1:'#98967b',linen2:'#c2b79a',
};
const yr=(y,rows)=>{if(y<rows[0][0]||y>rows.at(-1)[0])return null;for(let i=1;i<rows.length;i++){if(y>rows[i][0])continue;let a=rows[i-1],b=rows[i],u=(y-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>v+(b[1+j]-v)*u);}return rows.at(-1).slice(1)};
const cloth=(x,y,z,cell)=>{const a=Math.round(x/cell),b=Math.round(y/cell),c=Math.round(z/cell);return (((a*293+b*113+c*173)^((b*79)>>>1))>>>0)%31;};
// Eight row-fitted cross-sections quantized by the voxel kernel. The triple taper
// at pelvis, waist and upper shoulder reads at distance without a rectangular torso.
const jacket=[
 [1.32,.219,.154,.132],[1.405,.273,.170,.156],[1.51,.262,.182,.172],
 [1.63,.253,.171,.171],[1.75,.294,.209,.179],[1.865,.342,.223,.201],
 [1.968,.374,.222,.187],[2.033,.329,.197,.173],[2.097,.231,.159,.139],
 [2.145,.144,.123,.114],
];
function chestFill(rank,x,y,z){
 let p=yr(y,jacket);if(!p)return null;
 let [w,front,back]=p,ax=Math.abs(x),corner=clamp((ax/w-.55)/.45);
 let f=front-.073*corner-.023*corner*corner,b=-back+.043*corner;
 let edgeFold=(y>1.72&&y<1.96&&ax> .16)?(.017*Math.sin((x*4.5+y*3.1)*5)*corner):0;
 f+=edgeFold;if(ax>w||z<b||z>f+.036)return null;
 const stitched=y>1.57&&y<1.97&&x>.10&&Math.abs(x-(.122+(y-1.57)*.37))<.021;
 const cross=-.215+(2.07-y)*.805;
 if(z>f-.012&&y>=1.50&&y<=2.10&&Math.abs(x-cross)<.063){
   const e=Math.abs(x-cross), stitch=(Math.floor(y/.034)%4)===1;
   if(e>.039)return stitch?'stitch':'yew2';
   // A narrow adjustable slider reads as the harness fastener, not as a crest.
   if(y>1.82&&y<1.93&&(y<1.855||y>1.885||e>.026))return rank===3?'buckle':'iron1';
   return e<.018?'yew0':'yew1';
 }
 if(z>f+.006)return null;
 if(z<=b+.018)return y>1.925?'trim1':'pine0';
 if(z>f-.069){
   const seam=.047+y*.024,pattern=cloth(x,y,z,.034);
   const upper=y>1.94+(ax-.13)*-.16&&ax>.107;
   if(upper&&z>f-.041)return rank===3?(y>1.999&&ax<.24?'trim2':'pine3'):(ax>.218?'pine1':'trim1');
   // Front yoke seam arcs towards each shoulder. Continuous dark ribs keep this
   // recognizable as a tailored hunting doublet rather than a toy breastplate.
   const yoke=1.924-(ax-.139)*.45;
   if(y<yoke&&y>yoke-.043&&ax>.084&&z>f-.035)return 'trim0';
   if(stitched&&z>f-.035)return rank===3?'trim2':'mossHi';
   if(Math.abs(ax-seam)<.019&&y<1.78)return rank===3?'mossHi':'trim1';
   if(ax>.202&&y<1.83&&z>f-.034)return (ax>.262||y<1.62)?'pine1':'moss';
   if(pattern===0&&z>f-.031)return 'pineQuiet';
   if(y<1.61||z<f-.051)return 'pine1';
   return rank===3?'marine':'pine2';
 }
 return 'pine1';
}
function skirtFill(rank,x,y,z){
 const ax=Math.abs(x),side=x>=0?1:-1;
 if(y>=1.414&&y<=1.513){
   const corner=clamp((ax-.18)/.127);
   const depth=.198-.071*corner;
   if(ax<=.307&&Math.abs(z-.007)<=depth+.004){
     const ends=y>=1.476||y<=1.433;
     if(ends&&z>.109)return Math.round((x+.4)/.034)%4===1?'stitch':'yew2';
     if(z>.151&&x<-.10&&x>-.187&&y<1.481&&y>1.439)return 'iron0';
     return ax>.251?'yew0':'yew1';
   }
 }
 // Soft wallet runs continuously into belt, not floating outside it.
 if(x>=-.391&&x<=-.213&&y>=1.205&&y<=1.472){
   const taper=(x<-.352?.045:0)+(y<1.263?.041:0);
   if(z>=-.062+taper&&z<=.188-taper){
    if(y>=1.382&&z>.127-taper)return 'yew3';
    if(y<1.289||x<-.339)return 'yew1';return 'yew2';
   }
 }
 const hem=(side>0&&rank===2?1.006:1.027)+.085*clamp((ax-.16)/.18)+.039*(side<0?1:0);
 if(y<hem||y>1.443)return null;
 const f=clamp((1.444-y)/.41),w=.250+.080*f,cut=.019+.052*f*f,corner=clamp((ax/w-.57)/.43);
 if(ax>w|| (ax<cut && y<1.277 && z>.023))return null;
 const dz=.015*Math.sin((x+.09)*12+(1.45-y)*4);
 const front=.173+.071*f-.083*corner+dz,back=-.174+.012*f+.032*corner;
 if(z<back||z>front)return null;
 if(rank===2&&x>.207&&x<.306&&y<1.407&&y>.991&&z>front-.066)return y<1.075?'metal0':(x>.268?'red1':'red2');
 if(y<hem+.042 && z>-.087)return rank===3?'metal0':rank===2?'trim2':'trim1';
 if(z>front-.04){
   const d=ax-(.121+.048*f);
   if(d>.018&&d<.054)return rank===3?'trim2':'trim1';
   if((d<-.054&&d>-.102)||(side>0&&f>.54&&ax>.262))return 'moss';
   return rank===3?'marine':'pine2';
 }
 return 'pine0';
}
function scarfFill(rank,x,y,z){
 const a=Math.abs(x),f=clamp((y-1.955)/.217),w=.160+.057*Math.sin(f*Math.PI);
 let knot=x>.021&&x<.154&&y>2.065&&y<2.165&&z>.139&&z<.242- .22*Math.abs(x-.085);
 if(knot)return y>2.124?'red4':x>.109?'red2':'red3';
 if(y>2.061&&y<2.178 && a<w && z>-.161+(a>.131?.042:0)&&z<.182-.055*clamp((a-.08)/.12))return y<2.092?'red1':z>.068?'red3':(x<.035?'red2':'red1');
 if(y<1.968||y>2.124||z<.158||z>.233||(y<2.021&&x<.123))return null;
 const mid=.104+(2.124-y)*.31,wd=.057-(2.12-y)*.186;
 return Math.abs(x-mid)<wd?(z>.194?'red3':'red1'):null;
}
// Rank 2 is a single warm forester mantle with diagonal leftward scalloped ending.
// Rank 3 is two green satin tails with a central opening and gold selvage.
function mantleFill(rank,x,y,z){
 if(rank===1)return null;
 // Five front-edge cells trimmed for the drawing forearm's release recovery.
 if(rank===2&&Math.floor(z/.035)===6){
   const u=Math.floor(x/.035), v=Math.floor(y/.035);
   if((u===-4&&(v===54||v===59||v===60))||(u===-5&&(v===54||v===59)))return null;
 }
 const long=rank===3;
 const h=long?1.34:.755,f=clamp((2.093-y)/h),a=Math.abs(x),side=x>0?1:-1;
 if(y>2.124 || y<(long?.704:1.322))return null;
 if(!long){
   // Voids cut around the bow arm. Map the off shoulder into local textile cells
   // so the corner extends one arm farther than the other even in front view.
   if(x<-.098&&x>-.557&&y>1.752&&z>-.202&&z<.242){
    let u=clamp((-x-.065)/.49),cap=2.155-.225*u-.032*Math.abs(z),drop=1.998-.249*u-.082*clamp((z+.05)/.31);
    let sweep=.24-.092*u*u;
    if(z<sweep&&y<cap&&y>drop){if(y<drop+.041)return 'trim3';if(z>.151)return y>1.970?'tan3':'tan2';
      if(y>cap-.057&&u>.30)return 'trim0';return u>.57?'tan2':'tan1';}
   }
   const crest=(2.111-y)/.782,centre=-.071-.116*f,ww=.296+.133*f,nx=Math.abs(x-centre)/ww;
   const hem=1.367+.16*clamp((x+.19)/.36)+.051*nx;
   if(nx>1||y<hem)return null;
   const arc=-.129-.224*f*(.68+nx*.32)-.078*nx*nx + .043*Math.cos((x+.19)*15.9)*f;
   const thick=.035+.018*Math.sin(nx*8+crest*2.7)**2;
   if(z<arc-thick||z>arc+thick)return null;
   if(y<hem+.055||nx>.918)return nx>.6?'trim3':'trim2';
   if(z>arc+.020)return 'pine2';return Math.cos((x+.18)*17)>0?'moss':'pine1';
 }
 const g=Math.pow(f,1.4),max=.297+.30*g,notch=.019+.143*g*g;
 if(a>max|| (f>.27&&a<notch*(1+.14*side)))return null;
 const hem=.787+.135*Math.sin(Math.PI*clamp((a-notch)/.48))*-1+.15*clamp((a-.36)/.27)+.054*(side>0?1:0);
 if(y<hem)return null;
 const nx=a/max,zMid=-.143-.347*f-.043*nx+(.049+.023*g)*Math.sin((a+.034*side)*24+f*3.2);
 const thickness=.035+.018*(.5+.5*Math.cos(a*18+f*4))+.012*nx;
 if(z<zMid-thickness||z>zMid+thickness)return null;
 if(y<hem+.052||nx>.945||(f>.46&&a<notch+.042))return z>zMid?'metal0':(y<hem+.034?'metal1':'trim2');
 if(a>.205&&a<.425&&y>.916&&y<1.43 && Math.abs(a-(.258+(1.43-y)*.198))<.027)return 'metal0';
 if(z>zMid+.017)return nx<.68?'red1':'red0';
 if((Math.floor((a+.035*side)*19.5)%4)===1)return f<.44?'pine3':'trim1';
 return nx<.71?'marine':'pine0';
}
const cache=new Map();
export function bodyCellDefinitions(rank){
 if(![1,2,3].includes(rank))throw new RangeError('Invalid Robin body rank');
 return [
  {name:'tunic',owner:'torso',cell:.034,bounds:[[-.409,1.319,-.260],[.416,2.167,.290]],materials:palette,fill:(x,y,z)=>chestFill(rank,x,y,z)},
  {name:'lower tunic and sash',owner:'hip',cell:.034,bounds:[[-.429,.984,-.254],[.384,1.535,.283]],materials:palette,fill:(x,y,z)=>skirtFill(rank,x,y,z)},
  {name:'neckerchief',owner:'shoulder',cell:.029,bounds:[[-.234,1.949,-.184],[.234,2.205,.257]],materials:palette,fill:(x,y,z)=>scarfFill(rank,x,y,z)},
  ...(rank>1?[{name:rank===2?'half mantle':'split cloak',owner:'cloth',cell:.035,bounds:[[-.635,.632,-.608],[.637,2.173,.252]],materials:palette,fill:(x,y,z)=>mantleFill(rank,x,y,z)}]:[]),
 ];
}
export function bodyParts(rank,q){
 let m=cache.get(rank);
 if(!m){m=bodyCellDefinitions(rank).map(({owner,...spec})=>({owner,part:voxelPart(spec)}));cache.set(rank,m);}
 const B=bodyBases(q),s=B.shoulder;
 const flap=(q?.aim||0)*.05+(q?.stride||0)*.018, y=(q?.lean||0)*.026;
 // bind the cape at its actual shoulder, not at a floating torso origin.
 const rig=basis((q?.twist||0)*.74+flap,.08*(q?.aim||0)+y,0),cape=pose(rig,[0,2.077,-.16],bodyPoint(s,[0,2.077,-.16]));
 return m.map(({owner,part})=>({part,...(owner==='cloth'?cape:B[owner])}));
}
