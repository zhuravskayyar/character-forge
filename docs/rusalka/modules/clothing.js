// №40 — worn Polissian woven shirt, bog-soaked teal wrap and rush moss.
// Local sculpt in bind-space. Never owns hands, head, water or any leg mesh.
export function sculptClothes(ctx) {
  const {box,blob,surface,trunk,limb,cord,pos,hash,col,cmix,mix,clamp,lerp,sub,prof}=ctx;
  const PI=Math.PI,midnight=0x143636,teal=0x52796c,reed=0x7d855b;
  const flax=0x9ea28a,ivory=0xd7c8a6,ochre=0xc27854,garnet=0x713a32;
  function dye(x,y,z,n,a=0) {
    // Broad alternating folds; local threads do not speckle the whole shirt.
    let f=.44+.18*Math.cos(8*a+4*y)+.115*Math.sin(16*a-5.2*y)+.06*Math.sin((x-z)*37+5*y);
    return col(cmix(midnight,teal,clamp(f+.14*(y-1.6))),.975+.05*n);
  }
  const belly=[[1.625,.187,.134,-.01,-.012],[1.68,.183,.137,-.012,-.012],
    [1.73,.167,.127,-.012,-.009],[1.82,.153,.118,-.012,-.005],[1.9,.159,.119,-.011,0]];
  trunk('pelvis',belly,dye,.022,{fold:(a,y)=>1+.05*Math.cos(7*a+4*y)});
  const body=[[1.73,.151,.114,-.012,-.008],[1.85,.158,.121,-.012,-.004],[2.015,.180,.135,-.012,0],
    [2.16,.205,.135,-.017,.003],[2.255,.217,.132,-.019,-.002],[2.302,.204,.123,-.019,-.008],
    [2.34,.154,.104,-.019,-.004],[2.372,.084,.077,-.021,.001]];
  function field(a,y) {return 1+.021*Math.sin(a*8+9*y)+.017*Math.cos(11*a-4*y)}
  trunk('chest',body,(x,y,z,n,a)=>dye(x,y,z,n,a),.022,{fold:field});
  function shell(rows,a,y,offset=0){const [w,d,cx,cz]=prof(rows,y),f=rows===body?field(a,y):1;return [cx+(w*f+offset)*Math.sin(a),y,cz+(d*f+offset)*Math.cos(a)]}
  // Diagonal overlaps in the damp wrap: attached continuous ridges along the
  // torso rather than floating stripes or additional enlarged body shells.
  for(let i=0;i<5;i++){
    const pts=[];for(let k=0;k<=14;k++){const t=k/14,a=-1.52+3.03*t,y=1.81+i*.052+.063*t+.012*Math.sin(PI*t);
      if(y>2.065&&Math.abs(a)<.46)continue;
      pts.push(shell(body,a,y,.003));}
    if(pts.length>1)cord('chest',pts.map(p=>p),.023,i%2?0x40655a:0x385b53,.012);
  }
  // The neckline is cut visually from two slightly raised linen strips.
  // Three stepped lozenges per side form a continuous, mirrored woven chain.
  for(const s of [-1,1]){
    const pl=(t,off=0,depth=.006)=>{
      const y=mix(2.366,2.13,t),q=prof(body,y);
      const x=q[2]+s*(.083*(1-t)+.014*t+off),a=Math.asin(clamp((x-q[2])/q[0],-.96,.96));
      return shell(body,a,y,depth);
    };
    for(let i=0;i<28;i++){
      const t=i/27,p=pl(t);box('chest',p,[.048,.015,.022],i%4===0?0xc6b18c:ivory);
    }
    for(const k of [-.018,.018])cord('chest',Array.from({length:18},(_,i)=>pl(i/17,k,.021)),.009,0x76513d,.007);
    for(let k=0;k<3;k++){
      const t0=.05+k*.30;
      for(const m of [[0,0],[1,.008],[2,.014],[3,.008],[4,0],[1,-.008],[2,-.014],[3,-.008]]){
        const p=pl(t0+m[0]*.05,m[1],.022);box('chest',p,[.011,.012,.008],garnet);
      }
      box('chest',pl(t0+.10,0,.026),[.011,.011,.008],ochre);
    }
  }
  const throat=shell(body,0,2.125,.018);
  box('chest',throat,[.04,.027,.014],ivory);box('chest',[throat[0],throat[1]-.001,throat[2]+.012],[.016,.016,.009],garnet);
  // A rain-darkened shoulder yoke: a small mantle hugs the upper back/shoulders.
  const yoke=body.map(([y,w,d,cx,cz])=>[y,w+.005,d+.01,cx,cz]);
  trunk('chest',yoke,(x,y,z,n,a)=>col(cmix(0x263e37,0x74806a,.42+.17*Math.cos(9*a-5*y)),.97+.045*n),.021,
    {cut:(a,y)=>y>2.137+.185*Math.cos(a)+.03*Math.sin(4*a)&&y<2.35});
  // Reed fringe hangs away from the back and to the sides. The bottom tapers
  // INTO the waterline; no bands, ankles or tails continue below the surface.
  for(const [a,top,len] of [[-2.37,2.24,.19],[-2.08,2.25,.25],[2.47,2.2,.22],[1.83,2.26,.20]]){
    const pts=[];for(let i=0;i<5;i++){const t=i/4;pts.push(shell(body,a+.11*Math.sin(t*4+a),top-len*t,.012+.025*t));}
    cord('chest',pts,[.036,.032,.025,.017,.007],a<0?0x596547:0x758260,.010);
  }
  const edgeAngles=[-2.7,-2.14,-1.7,-1.28,-.85,.41,.83,1.42,1.96,2.59];
  for(let i=0;i<edgeAngles.length;i++){
    const a=edgeAngles[i],len=.066+.044*hash(i,8,2),top=1.66+len;
    const points=Array.from({length:6},(_,k)=>{const t=k/5;return shell(belly,a+.10*Math.sin(t*3+i),top-t*len,.004+.015*t);});
    cord('pelvis',points,[.027,.023,.022,.021,.015,.009],i%3===0?0x626e49:0x3f5846,.010);
  }
  function cs(a,b,t,angle,r){ // orthonormal tube frame follows each forearm pivot
    const d=sub(b,a),dl=Math.hypot(...d),v=d.map(x=>x/dl),u0=[v[2],0,-v[0]],ul=Math.hypot(...u0);
    const u=u0.map(x=>x/ul),w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
    const p=lerp(a,b,t);return p.map((c,i)=>c+r*(u[i]*Math.cos(angle)+w[i]*Math.sin(angle)));
  }
  for(const side of ['L','R']){
    const s=side==='L'?1:-1,j='upper'+side,f='fore'+side,a=pos(j),b=pos(f),w=pos('hand'+side);
    const clav='clavicle'+side, mantle='mantle'+side, ax=a[0], ay=a[1], az=a[2];
    // Two continuous planes of wet fabric run over the trapezius, collarbone
    // and scapular spine. Their taper follows the shoulder blade rather than
    // drawing the circular rim of a pad around the arm.
    const collarPos=pos(clav), inner=Math.abs(ax-collarPos[0])+ .045;
    function zone(x,y,z){
      const out=s*(x-ax), t=clamp(1+out/inner);
      if(out < -inner||out>.027)return false;
      const front=az+.016+.019*(1-t), width=.069+.032*Math.sin(Math.PI*t)+.010*t;
      const p=(z-front)/width, yTop=ay+.042+.031*(1-t)**2-.013*t-.019*p*p;
      const fall=.045+.034*t+.048*(1-t)*Math.max(0,-p);
      return Math.abs(p)<1 && y<=yTop && y>yTop-fall*(1-p*p*.54);
    }
    const aX=[ax-s*inner,ax+s*.037].sort((a,b)=>a-b);
    surface(clav,[aX[0],ay-.11,az-.134],[aX[1],ay+.091,az+.16],.015,zone,(x,y,z,n)=>{
      const t=clamp(1+s*(x-ax)/inner),back=(az+.013-z)/.1;
      const ridge=clamp(1-Math.abs(back-(.4-.55*t))*2.8);
      return col(cmix(0x304f47,0x6a8a74,.35+.21*t+.20*ridge),.97+.052*n);
    });
    // Deltoid: thick laterally, sloping to one insertion on the humerus.
    // Front and rear lobes sit lower than the cloth over the acromion.
    const outer=side==='L'?.145:.150, tip=lerp(a,b,.40);
    function cap(x,y,z){
      const u=s*(x-ax), v=y-ay, w=z-az; const t=clamp((.044-v)/.18);
      const centerU=.014+.084*t,centerW=.008+.010*t;
      const U=(u-centerU)/(.084-.048*t),W=(w-centerW)/(.095-.053*t);
      const top=.055-.046*(u/outer)**2-.040*(w/.101)**2;
      if(v>top||v<tip[1]-ay+.009||U*U+W*W>=1.04)return false;
      return true;
    }
    surface(mantle,[ax-.178,tip[1]+.006,az-.105],[ax+.178,ay+.064,az+.12],.015,cap,(x,y,z,n)=>{
      const t=clamp((ay+.05-y)/.18),w=z-az, outerPlane=clamp(s*(x-ax)/.15);
      const ridge=clamp(1-Math.abs(w-.023+.035*t)/.027);
      return col(cmix(0x305149,0x6d8e79,.26+.30*outerPlane+.14*ridge+.08*(1-t)),.97+.05*n);
    });
    const linenDye=(x,y,z,n,t=0)=>col(cmix(0x737e6c,0xc0c1a8,.52+.13*Math.cos(40*x+17*z)+.10*Math.sin(11*t+31*y)),.97+.055*n);
    limb(j,a,b,[[0,.047,.048],[.27,.052,.054],[.46,.057,.055],[.54,.065,.060],[.63,.080,.072],[.74,.073,.071],[.87,.064,.067],[1,.063,.065]],flax,.023,'solid',linenDye);
    const sleeve=lerp(a,b,side==='R'?.64:.58);
    limb(j,a,sleeve,[[0,.081,.085],[.19,.090,.096],[.40,.096,.089],[.67,.092,.084],[.80,.089,.083],[1,.086,.080]],
      midnight,.021,'solid',(x,y,z,n,t)=>{
        const local=lerp(a,sleeve,t), lateral=s*(x-local[0]);
        const angle=Math.atan2(z-local[2],lateral),fold=.5+.5*Math.cos(angle*2.7+.6*t);
        return col(cmix(0x305149,0x6d8a78,clamp(.27+.25*fold+.16*t+.6*lateral)),.976+.044*n);
      });
    // Fold crests and split scallops on a tailoring cap, not round pauldrons.
    for(let i=0;i<4;i++){
      const angle=PI*.30+i*PI*.40;
      const pts=[.12,.34,.57,.79,.98].map((t,k)=>cs(a,sleeve,t,angle+.22*t,.082+.011*Math.sin(t*PI)));
      cord(j,pts,[.009,.014,.017,.013,.008],i%3===0?0x698574:0x4c6a5f,.012);
      if(i%2===0){const [x,y,z]=pts.at(-1),ln=i===2?.062:.047;
        cord(j,[[x,y,z],[x+s*.003,y-ln*.46,z+.004],[x+s*.008,y-ln,z+.013]],
          [.019,.015,.007],i===2?0x69765b:0x4b614c,.012);}
    }
    blob(f,b,[.073,.074,.072],flax,.023,'solid',linenDye);
    const mid=lerp(b,w,.33),end=lerp(b,w,.49);
    limb(f,b,end,[[0,.073,.072],[.3,.085,.081],[.57,.087,.083],[.78,.079,.076],[1,.064,.061]],flax,.022,'solid',linenDye);
    // Flat woven cuff and real interlocking little chevrons around it (geometry, not text).
    // Cuff is a stack of tight voxel hoops to avoid hollow undercuts during turns.
    const pal=[0x58473b,0xc2b291,0xd1c2a4,0xd1c2a4,0xc5b18c,0x655143];
    for(let k=0;k<6;k++){const t=k/5,r=mix(.086,.068,t);for(let n=0;n<36;n++){
      const p=cs(mid,end,t,2*PI*n/36,r);box(f,p,[.018,.018,.018],pal[k]);}}
    for(let n=0;n<8;n++){
      const base=2*PI*n/8;for(let k=0;k<5;k++)for(const g of k===0||k===4?[1]:[-1,1]){
        const t=.18+k*.16,angle=base+g*(2-Math.abs(2-k))*.109;
        const p=cs(mid,end,t,angle,mix(.086,.068,t)+.008);box(f,p,[.012,.012,.012],g===1?garnet:0x8e4a3c);
      }
      const p=cs(mid,end,.50,base,.086);box(f,p,[.009,.010,.009],ochre);
    }
  }
}
