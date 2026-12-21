/* ОХ • forest gatekeeper — authored three-dimensional voxel sculpt.
   Unit grid is shared across anatomical pieces and textile accessories. Only exterior
   voxels emit quads; skin creases, embroidery, moss strands and fingers are geometry. */
import {applyRank2} from './rank2.js?forgeRev=3acc4a5854558dd56cbe';
import {applyRank3} from './rank3.js?forgeRev=00e1b7683ee71d49d27b';
export function makeOkh(T,rank=1) {
  rank=rank===3?3:rank===2?2:1;
  const N=98,H=108,D=68, X0=55,Y0=2,Z0=31, K=N*D, S=.0365;
  const vox=new Uint16Array(K*H), part=new Uint8Array(K*H);
  const names=['body','boots','garb','skin','hair','moss','hands','staff','amber','embroidery','mushroom'];
  const palettes={},colors=[[0,0,0]], emissive=[], paletteNames=[];
  function palette(n,values){palettes[n]=values.split(' ').map(h=>{let i=colors.length,c=new T.Color('#'+h);colors.push([c.r,c.g,c.b]);paletteNames[i]=n;if(n==='gem'||n.endsWith('Glow'))emissive[i]=true;return i;}); }
  palette('boot','514031 664c35 755838 8a6945 987651');palette('sole','342b28 45352f 564034 634b38');
  palette('bronze','6a502b 82623b a38046 b69254');palette('pants','332c31 42353a 503e40 584448');
  palette('coat','453039 573939 63413c 70483f 795043');palette('shadowCoat','392c33 483239 563a39');
  palette('belt','4b352d 604433 74503a 845f40');palette('gold','bb7831 cf903c dfa751 e9b362');palette('darkGold','865821 9d6828 b57b31');
  palette('skin','be794a d38a55 e39c65 ebab76 f1bb87');palette('flush','b96944 cc794e dd8c59');
  palette('crease','71402f 834b35 965c41');palette('mouth','312022 492a29');palette('ear','aa6247 bd7551 d3875c');
  palette('ivory','a29991 b6aaa1 c8baad d8c9b9 e5d6c3');palette('silver','89837e 9d938e b3a69c c2b6ab d1c5b7');
  palette('hairShade','66615e 77716c 87817b 9c9389');palette('leaf','637033 76813d 899348 9ea24e');
  palette('beard','4c5c30 61703c 748042 87904b 96994d');palette('mossDark','3c4928 47562b 526331 65763a');
  palette('lightLeaf','8c963e 9ea348 aeb456 bfc369');palette('lichen','c3c28a d6cf94 e0dcaa');
  palette('wood','473027 5b3e31 704b36 86583f');palette('woodLight','846044 956c48 a37851 b68a5c');
  palette('woodCut','916d4e a7805a b9966d');palette('gem','cb7820 ffab23 ffc339 ffdf66');palette('eyeGlow','e8aa3b ffcb59');
  palette('eye','392f27 554433');palette('cream','c3aa82 decc9e');palette('cap','b64c29 cd6334 e87c47');palette('gill','deba91 ebcfa0');
  let group=0,seed=1;
  function h(x,y,z){let a=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))|0;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function ix(x,y,z){return (x+X0)+N*(z+Z0)+K*(y+Y0)}
  function write(x,y,z,c){if(x < -X0||x>=N-X0||y<0||y>=H-Y0||z < -Z0||z>=D-Z0)return;const k=ix(x,y,z);vox[k]=c;part[k]=group;}
  function pigment(p,x,y,z,bias=0){if(typeof p==='number')return p;const arr=palettes[p],c=.54*h(Math.floor(x/3.2),Math.floor(y/3.6),Math.floor(z/3.2))+.28*h(Math.floor(x/1.7),Math.floor(y/1.6),Math.floor(z/2.1))+.18*h(x,y,z);return arr[Math.min(arr.length-1,Math.max(0,Math.floor((c+bias)*arr.length)))];}
  function shape(x0,y0,z0,x1,y1,z1,fn,p,bias=0){for(let y=Math.max(0,Math.ceil(y0));y<=y1;y++)for(let z=Math.ceil(z0);z<=z1;z++)for(let x=Math.ceil(x0);x<=x1;x++){if(!fn(x,y,z))continue;let pp=typeof p==='function'?p(x,y,z):p;if(pp)write(x,y,z,pigment(pp,x,y,z,bias));}}
  function el(x,y,z,rx,ry,rz,p,e=2,b=0){shape(x-rx,y-ry,z-rz,x+rx,y+ry,z+rz,(i,j,k)=>Math.abs((i-x)/rx)**e+Math.abs((j-y)/ry)**e+Math.abs((k-z)/rz)**e<=1,p,b)}
  function box(x0,y0,z0,x1,y1,z1,p){shape(x0,y0,z0,x1,y1,z1,()=>true,p)}
  function tube(points,p,e=2.2,bias=0){for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.85));for(let j=i===1?0:1;j<=n;j++){let t=j/n,v=Array.from({length:6},(_,k)=>(a[k]??a[3])+((b[k]??b[3])-(a[k]??a[3]))*t);el(...v,p,e,bias);}}}
  // Cross-section knots: height, centre X, centre Z, lateral/depth radii.
  function loft(knots,p,exp=2.5,cut=null){for(let y=Math.ceil(knots[0][0]);y<=knots.at(-1)[0];y++){let j=1;while(j<knots.length-1&&knots[j][0]<y)j++;let a=knots[j-1],b=knots[j],t=(y-a[0])/(b[0]-a[0]),[cx,cz,rx,rz]=a.slice(1).map((v,i)=>v+(b[i+1]-v)*t);for(let z=Math.ceil(cz-rz);z<=cz+rz;z++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){const dx=(x-cx)/rx,dz=(z-cz)/rz;if(Math.abs(dx)**exp+Math.abs(dz)**exp>1||cut&&cut(x,y,z,dx,dz))continue;let v=typeof p==='function'?p(x,y,z,dx,dz):p;if(v)write(x,y,z,pigment(v,x,y,z));}}}
  const mod=(a,n)=>(a%n+n)%n;
  // Boots: separate soles, offset toes and heel, layered welts, functional ankle strap.
  group=1;
  for(const s of [-1,1]){let c=s*10.4,z=s===-1?1.9:-1.3;
    loft([[0,c+s*.8,z+2,7.8,9.3],[1,c+s*.8,z+2.6,8.2,9.9],[2,c+s*.8,z+2.7,8.3,10],[3,c+s*.8,z+2.6,8.0,9.8]],'sole',3.4);
    loft([[3,c+s*.8,z+2.7,7.8,9.6],[5,c+s*.8,z+3.1,7.8,9.4],[7,c+s*.8,z+3.2,7.7,8.9],[9,c+s*.6,z+2.7,7.5,7.6],[11,c,z,6.3,6.1],[15,c,z-1,5.9,5.6]],(x,y,zz)=>y<6&&Math.abs(x-c)>5?'sole':'boot',3);
    loft([[11,c,z-.5,6.4,6.1],[13,c,z-.8,6.8,6.3],[15,c,z-.8,6.5,6.1]],'belt',3.6);
    box(c-3,12,z+5.1,c+2,14,z+6.6,'bronze');box(c-1.6,13,z+6,c+1.4,13,z+7,'wood');
    for(let i=0;i<5;i++){let x=c-5+i*2.4;el(x,7.8+1.15*Math.sin(i),z+10.1-Math.abs(i-2)*.7,1.8,1.4,1.4,'mossDark',2);}
    group=0;loft([[13,c,z-1,5,4.6],[16,c,z-1,6.6,6],[18,c-.3*s,z-1,7.3,6.7],[21,c-.3*s,z-1,7.1,6.6],[23,c-.8*s,z-1,6.6,6.1],[28,c-s*1.6,-1,7.9,7.3],[35,c-s*3,-1,8.6,7.7]],(x,y,zz)=>y===17||y===22?'shadowCoat':'pants',2.8);group=1;
  }
  // Flared short svyta with split hem, all-round woven diamond border and a centre fold.
  group=2;
  const robe=[[25,0,-1.2,18.3,10.3],[27,0,-1,19.1,10.55],[31,0,-1,18.7,10.6],[37,0,-1,16.9,10],[41,0,-1,15.3,9.45],[44,0,-1,14.4,9.2],[51,0,-1.3,16.8,9.7],[57,0,-1.7,19,10.15],[59,0,-2.1,18.7,9.4],[62,0,-1.9,12.4,7.3]];
  function textile(x,y,z,dx,dz){let ph=Math.round(Math.atan2(dx,dz)*16.4),xx=Math.abs(mod(ph+4,8)-4),yy=Math.abs(y-31); 
    if(y===26||y===35&&mod(ph,2)===0)return 'darkGold';
    if(y===27||y===34&&mod(ph+1,2)===0)return 'gold';
    if(y>=28&&y<=34&&(xx+yy===3||xx===0&&yy===0))return 'gold';
    if(dz>.58&&Math.abs(x)>(y<42?4:2)&&Math.abs(x)<(y<42?6.3:4.6))return mod(y,5)<2?'gold':'darkGold';
    if(dz>.56&&Math.abs(x)<(y<39?5.8:3.4))return 'shadowCoat';
    if(dz<-.6&&y>38&&y<55){let ax=Math.abs(x),ay=Math.abs(y-46);if(ax+ay===7||ax===ay&&ax>1&&ax<6||ax===0&&ay===2)return 'darkGold';}
    return 'coat';}
  loft(robe,textile,2.4,(x,y,z)=>z>1&&Math.abs(x)<(38-y)*.22&&y<38);
  loft([[38,0,-.8,15.1,9.45],[40,0,-.8,15.35,9.8],[42,0,-.8,15,9.65]],'belt',2.4);
  el(.6,40,9,3,2,1.8,'bronze',4);box(-.5,40,10.5,1.5,40,11,'belt');
  for(let n=0;n<2;n++)tube([[n*3-1,39,9.5,1.5,1.7,.8],[n*3-1,33,10.5,1.35,1.4,.85],[n*3-2.5,27+n,10.4,1.4,1,.6]],'belt',3);
  // Individual sleeves, cuff embroidered geometry. Staff grip nearer the viewer.
  const sleeves=[
    [[-15,57,-1,7,6.4,7.1],[-20,53,0,6.8,7.2,7.1],[-23,47,2,6,6.7,6.4],[-25,46,5.5,6.3,5.4,6.4],[-26.5,45.4,8,6.1,5.2,5.2]],
    [[15,57,-1.7,7.1,6.4,7.2],[19.9,52,-1,6.4,7.1,6.7],[22.8,46,0,5.8,7,6],[24.7,40,3.8,5.9,6.2,5.7],[25.4,37.8,5,5.7,4.7,5.4]]
  ];
  for(let j=0;j<2;j++){tube(sleeves[j],'coat',2.45);let c=sleeves[j].at(-1);el(c[0],c[1],c[2],6.1,5.7,5.4,(x,y,z)=>{let k=j===0?Math.round(.7*z-.3*y):Math.round(y-.27*z),m=mod(k,8);return m===0||m===5?'darkGold':m===1||m===4&&mod(x,3)!==1?'gold':'shadowCoat'},2.5);}
  // Neck, cheek volumes, angular ears, warm nose, hoodless broad brow.
  group=3;el(0,61.8,1.8,7,6.4,6.5,'skin',2.3);
  loft([[61,0,1.3,5.5,5.8],[64,0,2.2,9.4,7.2],[67,0,2.7,11.1,8.9],[71,0,1.9,12.7,10],[77,0,.7,12.9,10.5],[81,0,.1,11.6,9.9],[83,0,-.1,9,7.8]],'skin',2.45);
  for(const s of [-1,1]){el(s*12.7,72.7,1.7,3.8,4.8,3.5,'skin',2.1);
    el(s*14.25,72.9,3.5,2.2,2.65,1.38,'ear',2.3);
    el(s*8,70.1,9.25,4.6,2.15,2.6,'skin',2.55);
    tube([[s*3.1,71.3,11.7,1.2,.65,.65],[s*7,71.9,12,1.45,.65,.65],[s*9.5,72.5,10.3,1,.65,.55]],'crease',2.7);
    el(s*5.45,74.55,11.32,3.28,1.73,1.26,'eye',3.1);
    el(s*5.4,74.6,12.24,2.55,1.14,.55,'cream',3);
    el(s*5.0,74.44,12.69,1.42,1.24,.68,'eyeGlow',3);
    box(s*5-0.8,74,13,s*5+.2,75,13,'mouth');write(s*5,75,13,palettes.eye[0]);}
  // Pronounced off-centre nose: broad radix, narrow bridge, hanging tip and alae.
  tube([[0,77.5,10.6,2.2,1.4,1.7],[0,75.2,12.0,2.25,2.1,1.7],[.35,72.1,14,2.5,2.3,2.05],[.45,70.7,15.5,2.9,2,2.2],[.6,69.9,16.1,2.45,1.35,1.7]],'skin',2.5);
  for(let s of [-1,1])el(s*2.4,70.2,13.5,1.8,1.55,2,'flush',2.5);
  tube([[-3.4,66.1,11.65,.85,.7,.7],[.4,65.4,12.25,1.2,.56,.67],[3.4,66.1,11.65,.75,.65,.7]],'mouth',2.4);
  // Hair grows in overlapping wedge-like locks, combed away from the crown.
  group=4;el(-.3,78.5,-1.8,13.1,7.6,10.25,'hairShade',2.4);
  for(let i=0;i<33;i++){let a=i*2.399963,ring=Math.sqrt((i+.6)/33),dy=Math.sqrt(1-ring*ring),x=Math.sin(a)*11.8*ring,z=-1.55+Math.cos(a)*9.0*ring,y=77.9+dy*7.35; if(z>6&&y<79)continue;
    let down=2+ring*3,dx=2.0*Math.sin(a)-.75,dz=2*Math.cos(a)-.3;
    tube([[x,y,z,3.45,2.5,3],[x+dx*.7,y-.8,z+dz*.7,3.1,2.3,2.5],[x+dx,y-down,z+dz,1.7,1.25,1.8]],i%4===0?'ivory':'silver',2.6);}
  for(const s of [-1,1]){
    tube([[s*2.3,76.1,13.0,2.25,1.25,1.4],[s*5.6,77.7+(s>0?.6:0),12.8,2.45,1.4,1.65],[s*9.2,79.6,11.35,2.25,1.5,1.5],[s*11.8,80.8,8.8,1,1.04,1.15]],'ivory',2.65);
    for(let n=0;n<3;n++)tube([[s*(10.3+n*.5),76.6,7.1-n*.8,1.7,2,1.5],[s*(11.7+n*.2),74,6.6-n*.7,1.5,1.7,1.2],[s*11.6,71.5-n*.4,6.3-n*.8,.7,1,.8]],'silver',2.45);
  }
  // A wind-combed crown with rhythm and projecting ends rather than a smooth cap.
  for(const [x,y,z,dx,dz] of [[-8,83,4,-2,2],[-4,86,2,-2.5,1],[1,86.6,-1,-1.7,-.5],[5,84.8,3,2.9,1.3],[8,83,-.4,2.8,-1],[-9,82,-3,-2.7,-1]])tube([[x,y,z,2.65,1.8,2.2],[x+dx*.6,y+1,z+dz*.4,2.05,1.5,1.75],[x+dx,y-.7,z+dz,1.45,.95,1.25]],'ivory',2.65);
  // Beard: dark moss undercut plus tapered shingled individual leaf-like locks.
  group=5;
  loft([[46,1,7.2,1.2,1],[49,.8,8.7,4,2.1],[53,.4,9.1,7,2.65],[58,0,8.65,9.8,3.25],[63,0,7.9,11.4,4.2],[67,0,6.35,11.7,4],[69,0,5.6,10.5,3.7]],'mossDark',2.15);
  for(let row=0;row<3;row++){for(let j=-4;j<=4;j++){let x=j*(2.5-row*.3)+(row%2)*.5, q=Math.abs(j)/4, y=67-row*4.3+q*1.6,z=12.4-row*.47-q*q*3.55,len=(row===2?10:6.7)-q*2+rand()*2.2;let side=j===0?-.3:Math.sign(j);
    let p=['beard','leaf','beard','mossDark','beard'][(j+row*2+10)%5];tube([[x,y,z,2.5,1.65,1.3],[x+side*.4,y-2.5,z+.4,2.2,2.2,1.4],[x+side*.72,y-len*.75,z+.12,1.7,1.8,1.15],[x+side*(.4+rand()),y-len,z-.5,.85,1.1,.75]],p,2.7);}
  }
  // Single coherent, side-swept cascades create pointed strand ends on the silhouette.
  for(let i=0;i<11;i++){let x=i*1.83-9.15, v=Math.abs(x)/9.15, top=61.1+v*2.4+Math.sin(i*1.9),z=13.45-2.1*v*v, ll=9.6-2.4*v+Math.sin(i*2.37)*2.1;
    let pal=i%3===0?'mossDark':i%3===1?'beard':'leaf',ci=palettes[pal][i%3+1];
    tube([[x,top,z,1.5,1.4,.9],[x+.15,top-ll*.36,z+.5,1.42,1.5,.9],[x-.4,top-ll*.68,z+.12,1.05,1.45,.75],[x-.95,top-ll,z-.55,.74,1.25,.7]],ci,2.85);}
  // Muzzle is in front of moss, a one-voxel crooked smile joins the nose and moustache.
  group=3;el(-.3,66.1,13.1,4.2,2.05,1.7,'flush',2.45);
  tube([[-3.4,66.8,13.7,1,.65,.95],[-1.4,65.6,14.4,1.15,.62,.7],[1.3,65.3,14.2,1.15,.65,.9],[3.3,66.15,13.8,.75,.7,.65]],'mouth',2.7);
  group=5;
  // Swept moustache frames exposed crooked smile and long nose.
  for(const s of [-1,1])tube([[s*1.55,68.3,12.45,1.75,1,1.1],[s*4.2,68.6,12.2,2.1,1.05,1.15],[s*6.9,67.9,11.4,1.8,1,1.35],[s*8.6,66.1,10.75,.9,.9,.8]],'leaf',2.4);
  for(const [x,y,z] of [[-6,58,14],[-7.4,57,14],[6.8,61.3,13.6],[5.3,60,13.9]]){el(x,y,z,.65,1.04,.68,'lichen',2.8);el(x,y,z,.92,.6,.77,'lichen',2.8);}
  // Moss mantle round rear nape and shoulder tops; retains dark fabric negative space.
  for(let i=0;i<34;i++){let a=i/34*6.283,dx=Math.sin(a),dz=Math.cos(a);if(dz>.58)continue;let x=dx*(11+rand()*3.2),z=dz*8.3-1.8,y=(dz<0?62:60)+rand()*3.5;
    tube([[x,y,z,2.6,1.8,2.2],[x+dx*2.9,y-1.5,z+dz*1.8,2.5,1.6,2.1],[x+dx*3.9,y-3-rand()*3,z+dz*2.3,1.25,1.7,1.0]],i%3?'mossDark':'leaf',2.3);}
  for(let i=0;i<10;i++){let x=-4+rand()*6,z=-.7+rand()*6,y=84.2-Math.abs(x)*.13-Math.abs(z)*.19;el(x,y,z,1.7+rand(),1.1+rand(),1.8,'leaf',2.2);}
  for(let i=0;i<11;i++){let x=-4.5+rand()*5.6,z=rand()*4-2,y=87.1-Math.abs(x)*.13-Math.abs(z)*.19;el(x,y,z,1.05+rand(),1.1+rand()*1.25,1.4,i%3?'leaf':'lightLeaf',2.4);}
  group=10;tube([[15,59,-2,1.6,1.7,1.6],[15.6,63,-2.4,1.45,1.8,1.35]],'gill');el(15.7,64,-2.3,3.4,1.05,2.9,'gill',2.3);el(15.7,65,-2.3,3.5,2.05,3,'cap',2.1);el(15,66.6,-1.3,1,.5,.75,'gill',2.1);
  // Root staff: asymmetrical crooked shaft with a cut wood grain on each prong.
  group=7;
  const shaft=[[-29,0,10,1.8,1.6,1.7],[-28.8,14,10.6,1.8,2,1.65],[-27.8,26,10.2,1.6,2,1.8],[-28.1,40,11.3,1.6,2,1.6],[-28.6,55,11.5,1.75,2,1.6],[-28.8,68,11,1.95,2,1.8],[-27.7,73,10.6,2.4,2.2,1.9]];
  tube(shaft,'wood',2.8);
  tube([[-29.8,1,11, .65,.8,.65],[-29.5,18,11.8,.65,1,.65],[-28.4,28,11.5,.65,1,.67],[-28.6,38,12.7,.72,1,.65]],'woodLight',2.4);
  tube([[-28.3,54,12.4,.85,1,.83],[-27.7,61,12.9,.85,1,.87],[-28.5,67.5,12.7,1,1,.77],[-26.5,73.6,12.2,1.2,1,.8]],'woodLight',2.5);
  tube([[-28,70.5,10.8,2.1],[-29,74.9,10.8,2.55],[-33,78.6,10.5,2.45],[-35,82,10.1,2.2],[-34.9,87,9.95,2.15],[-32.1,91.1,9.5,2.05],[-29.2,94.6,9.3,1.47],[-26.8,95.3,8.9,.92]],'wood',2.7);
  tube([[-27.4,73.2,10.8,2.1],[-24.2,77,11,2],[-20.8,79.7,10.9,2.35],[-19.8,83.5,10.5,2],[-20.3,87,10.3,1.85],[-23.2,90.5,10.1,1.45]],'wood',2.65);
  tube([[-29.4,75.2,12.2,1.5],[-25.9,77.7,13.2,1.45],[-24.2,80.8,13.1,1.0],[-24.5,82.5,12.6,.65]],'woodLight',2.4);
  tube([[-32,80.2,11.4,1.05],[-32.1,83.4,11.7,1.3],[-30.5,85.3,12.0,1.0],[-29.1,86.3,12,.77]],'woodLight',2.6);
  for(const [x,y,z] of [[-26.8,95.3,8.9],[-23.2,90.5,10.1]])el(x,y,z,1.2,.65,1.05,'woodCut',2.8);
  group=5;for(const [x,y,z,d] of [[-34,87.7,11,1.5],[-33.3,89.7,10.9,1.7],[-31,91,10.5,1.25],[-34.6,86.1,11.2,1],[-27.3,68.5,12.1,1.15],[-29.7,22,10.4,.8]])el(x,y,z,d,d*.97,d*.8,'leaf',2.25);
  group=8;loft([[79.2,-28.3,10.4,.7,.7],[80.4,-28.2,10.45,2,1.85],[82.4,-27.9,10.4,3.55,3.1],[84.3,-27.55,10.2,3.15,2.8],[86.6,-27.1,10.1,1.6,1.5],[87.4,-27.2,10,.65,.6]],(x,y,z)=>{let t=palettes.gem;return t[z>12.2&&x< -27?3:x< -29?2:y<82?0:1];},1.6);
  group=6;
  // Staff hand: heel hidden behind grip, thumb presses diagonally down the other side.
  tube([[-26,45,7,3.6,3.7,3],[-26.1,46.6,10,3.75,4.35,2.65],[-27.3,47.1,11.2,3.4,4.35,2.4]],'skin',2.55);
  for(let i=0;i<4;i++){let y=49.85-i*2.03,edge=i===3?.65:0;
    tube([[-29, y,10,1.75,1,1.55],[-31.4+edge,y-.1,11,1.5,1,1.45],[-30.7+edge,y-.34,13.4,1.4,.95,1.05],[-28.1+edge,y-.45,14.4,1.5,.94,.88],[-26.2+edge,y-.6,14.1,.85,.82,.7]],i%2?'skin':'skin',2.6,i===3?-.07:0);}
  tube([[-23.4,47.3,10.5,1.75,2,1.5],[-23.5,49.5,12.3,1.65,1.65,1.4],[-25.1,50.2,14.2,1.65,1.15,1.1],[-26.6,49.7,14.8,1.05,.9,.85]],'skin',2.65);
  // Free hand. Separate articulated proximal/distal fingers, slightly bent inwards.
  tube([[25.6,35.9,6.1,4,3.2,3],[26,33,7.5,4.1,3.6,2.7],[26.4,31.8,8.1,3.75,2.8,2.35]],'skin',2.55);
  for(let i=0;i<4;i++){let x=23.35+i*2.35, y=32.4-Math.sin(i*.95)*.6, L=[4.65,5.85,5.15,3.65][i];tube([[x,y,9.15,1.12,1.45,1.32],[x+.48,y-2.0,10.1,1.05,1.3,1.1],[x+.12,y-L,10.57,.96,1.05,.95],[x-.65,y-L-.45,9.9,.72,.72,.86]],'skin',2.6,i%2?0:-.055);}
  tube([[23.75,33.95,8.5,1.65,1.45,1.5],[22.3,33.15,10.1,1.36,1.25,1.25],[21.5,31.15,10.85,1.12,1.16,1.08],[21.85,29.9,10.8,.85,.85,.85]],'skin',2.6);

  if(rank!==1){
    const within=(x,y,z)=>Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(z)&&x>=-X0&&x<N-X0&&y>=0&&y<H-Y0&&z>=-Z0&&z<D-Z0;
    const setPart=n=>{if(Number.isInteger(n) && n>=0 && n<names.length)group=n;else throw RangeError('Невідома частина воксельної моделі');};
    const erase=(x,y,z)=>{if(within(x,y,z)){const i=ix(x,y,z);vox[i]=0;part[i]=0;}};
    const read=(x,y,z)=>{const i=within(x,y,z)?ix(x,y,z):-1;const c=i<0?0:vox[i],g=i<0?0:part[i];return {part:g,pigment:c,partName:names[g],palette:paletteNames[c],occupied:c!==0};};
    const author=rank===2?applyRank2:applyRank3;
    author({palette,el,tube,loft,shape,write,pigment,setPart,erase,read});
  }
  const geom={};
  // Axes are consistently wound outward. Greedy merging of equal pigment/AO faces
  // removes tessellation in planar work; ambient contact darkening is baked per face.
  const strides=[1,K,N], lim=[N,H,D], origin=[X0,Y0,Z0],quads=new Uint32Array(11);
  const occ=(x,y,z)=>x<0||y<0||z<0||x>=N||y>=H||z>=D?0:vox[x+K*y+N*z];
  for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
    let u=(axis+1)%3,v=(axis+2)%3,U=lim[u],V=lim[v],mask=new Int32Array(U*V), a=[0,0,0], nrm=[0,0,0];nrm[axis]=sign;
    for(let d=0;d<lim[axis];d++){mask.fill(0);a[axis]=d;
      for(let j=0;j<V;j++){a[v]=j;for(let i=0;i<U;i++){a[u]=i;let k=a[0]+a[1]*K+a[2]*N,ci=vox[k];if(!ci)continue;let f=d+sign;if(f>=0&&f<lim[axis]&&vox[k+sign*strides[axis]])continue;
        let ao=0;if(f>=0&&f<lim[axis]){let kk=k+sign*strides[axis];ao=(i>0&&vox[kk-strides[u]]?1:0)+(i+1<U&&vox[kk+strides[u]]?1:0)+(j>0&&vox[kk-strides[v]]?1:0)+(j+1<V&&vox[kk+strides[v]]?1:0);}
        mask[j*U+i]=(ci<<8)|(Math.min(3,ao)<<5)|part[k];}}
      for(let j=0;j<V;j++)for(let i=0;i<U;){let at=j*U+i,val=mask[at];if(!val){i++;continue;}let w=1,hh=1;while(i+w<U&&mask[at+w]===val)w++;outer:while(j+hh<V){for(let q=0;q<w;q++)if(mask[at+hh*U+q]!==val)break outer;hh++;}
        for(let l=0;l<hh;l++)mask.fill(0,at+l*U,at+l*U+w);let ci=val>>>8,g=val&31,shade=1-((val>>>5)&3)*.10,key=emissive[ci]?'emit':names[g];
        if(!geom[key])geom[key]={p:[],n:[],c:[],idx:[]};let out=geom[key],base=out.p.length/3, rgb=colors[ci];quads[g]++;
        let pt=[0,0,0];pt[axis]=d+(sign===1?.5:-.5);let corners=sign>0?[[0,0],[w,0],[w,hh],[0,hh]]:[[0,0],[0,hh],[w,hh],[w,0]];
        for(let [di,dj] of corners){pt[u]=i+di-.5;pt[v]=j+dj-.5;out.p.push((pt[0]-origin[0])*S,(pt[1]-origin[1]+.5)*S,(pt[2]-origin[2])*S);out.n.push(...nrm);out.c.push(rgb[0]*shade,rgb[1]*shade,rgb[2]*shade);}
        out.idx.push(base,base+1,base+2,base,base+2,base+3);i+=w;}
    }
  }
  const out=new T.Group();out.name='Okh_42';
  let vertexCount=0,triangleCount=0;
  const surfaces=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:.015});surfaces.name='Forest pigments';
  for(let [key,data] of Object.entries(geom)){let geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(data.p,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(data.n,3));geometry.setAttribute('color',new T.Float32BufferAttribute(data.c,3));geometry.setIndex(data.idx);geometry.computeBoundingSphere();geometry.computeBoundingBox();
    let mat=key==='emit'?new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.06,emissive:rank===3?0x48ce9b:rank===2?0x5ab683:0xff9f25,emissiveIntensity:rank===3?.48:.42}):surfaces;if(key==='emit')mat.name=rank===1?'Lit amber':'Forest lantern';
    const obj=new T.Mesh(geometry,mat);obj.name='Okh_'+key;obj.castShadow=true;obj.receiveShadow=true;out.add(obj);vertexCount+=data.p.length/3;triangleCount+=data.idx.length/3;}
  let cells=0;for(let c of vox)if(c)cells++;
  out.userData={character:'Ох',catalogNumber:42,gridStep:S,voxelCount:cells,triangles:triangleCount,vertices:vertexCount,meshCount:out.children.length,front:'+Z'};
  return out;
}
