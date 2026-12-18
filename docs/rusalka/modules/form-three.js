// ★★★ Moonwater regalia. Additive costume pieces; all coordinates follow the
// existing bind-space rig. Crown and its lappets stay behind the open face;
// the mantle ends above the elbows and does not follow the hands.
export function sculptFormThree({box,cord,cmix,pos}) {
  const H='head', C='chest', X=-.022, tau=Math.PI*2;
  const root=0x29443f,reed=0x7d977b,rim=0xbfd2aa,glint=0xd6e8ce;
  const pearl=0xbbe8d9, moon=0xefefd8, ink=0x203c43, silk=0x386f72;
  const coord=(s,u,y,z)=>[X+s*u,y,z];
  const curve=(a,b,c,t)=>a.map((v,k)=>(1-t)*(1-t)*v+2*t*(1-t)*b[k]+t*t*c[k]);
  // One cut freshwater pearl: a broad horizontal waist, taper at top/bottom,
  // soft green underside and off-centre pinprick. No isolated spark particles.
  function bead(j,p,r){
    const [x,y,z]=p;
    box(j,p,[r*1.72,r*1.35,r*1.55],pearl);
    box(j,[x,y+r*.76,z-.001],[r*1.12,r*.45,r],moon);
    box(j,[x,y-r*.73,z-.001],[r*1.13,r*.45,r*1.02],0x81b7aa);
    box(j,[x-r*.2,y+r*.27,z+r*.74],[r*.60,r*.43,r*.18],0xf4f5de,'eye');
  }
  // Faceted curved rush-leaf with layered light spine and dark stepped flank.
  function blade(j,p0,p1,p2,span,{depth=.018,shine=rim,bark=root,mid=reed,n=14}={}){
    const P=Array.from({length:n+1},(_,i)=>curve(p0,p1,p2,i/n));
    for(let i=0;i<n;i++){
      const a=P[i],b=P[i+1],t=(i+.5)/n;
      const w=span*(.16*(1-t)+.84*Math.sin(Math.PI*t)**.77)+.002;
      const [x,y,z]=a.map((v,k)=>(v+b[k])*.5), h=Math.abs(b[1]-a[1])+.007;
      box(j,[x,y,z],[w+Math.abs(b[0]-a[0]),h,depth+Math.abs(b[2]-a[2])],cmix(bark,mid,.28+.46*t));
      box(j,[x+.06*w,y,z+depth*.46],[w*.73,h*.96,depth*.72],cmix(mid,shine,.22+.38*t));
      if(i>1 && i<n-2)box(j,[x+.11*w,y,z+depth*.90],[Math.max(.003,w*.13),h*.84,depth*.17],cmix(rim,shine,.7));
    }
  }
  // A low raft of reeds embeds every branch into the cap, with a notched
  // frontal line and exposed dark hair at its centre.
  for(let k=0;k<2;k++){
    const pts=Array.from({length:29},(_,i)=>{const a=tau*i/28;return [X+(.119+.003*k)*Math.sin(a),2.712+.027*Math.cos(a)-.010*Math.cos(2*a)+.019*k,-.014+(.104+.003*k)*Math.cos(a)]});
    cord(H,pts,k?.020:.029,k?0x97ad91:root,.014);
  }
  for(const s of [-1,1]){
    // Off-axis forks grow from a shared tapered stalk. The two branches are
    // different lengths in depth as well as silhouette, not unrooted antlers.
    const sprig=[
      coord(s,.095,2.724,-.017),coord(s,.115,2.779,-.028),
      coord(s,.141,2.821,-.037),coord(s,.171,2.856,-.046),
      coord(s,.187,2.898,-.056),coord(s,.184,2.926,-.060)
    ];
    cord(H,sprig,[.043,.038,.033,.026,.016,.009],root,.012);
    cord(H,sprig.map(([x,y,z])=>[x-.004*s,y+.004,z+.008]),[.024,.020,.017,.013,.010,.005],reed,.010);
    blade(H,sprig[2],coord(s,.210,2.835,-.031),coord(s,.219,2.874,-.033),.027,{n:8,depth:.016});
    bead(H,coord(s,.182,2.928,-.057),.011);
    blade(H,coord(s,.054,2.742,-.048),coord(s,.118,2.826,-.082),coord(s,.092,2.968,-.101),.060,{n:15});
    blade(H,coord(s,.109,2.789,-.067),coord(s,.132,2.865,-.088),coord(s,.147,2.934,-.094),.039,{n:12});
    bead(H,coord(s,.101,2.874,-.076),.009);
    // Drop-shaped temple clasp stays lateral of the cheek/moving jaw.
    bead(H,coord(s,.131,2.704,.018),.015);
  }
  // Highest blade curls over a dark, moonlit nacre bud. A lower dark backing
  // preserves its edges against pale, rather than only dark, backgrounds.
  blade(H,[X,2.757,-.084],[X-.052,2.929,-.147],[X+.006,3.019,-.120],.078,
    {depth:.027,bark:0x344c53,mid:0x708e82,shine:0xd9d8b7,n:20});
  blade(H,[X,2.771,-.036],[X+.061,2.847,-.073],[X+.027,2.916,-.082],.044,
    {depth:.018,bark:root,mid:0x95ac8e,shine:glint,n:13});
  bead(H,[X+.014,2.838,-.040],.019);
  // Overlapping back petals form a tall scalloped, waterfall-shaped mantle:
  // darker throat, staggered embroidered seams, one fine pearl on each hem.
  // Emit flat facets along an ellipsoidal torso, not full duplicate shirt layers.
  for(let layer=0;layer<2;layer++){
    const count=layer?6:9;
    for(let k=0;k<count;k++){
      const theta=1.02+(tau-2.04)*(k+.5)/count;
      const central=(1-Math.cos(theta))*.5,phase=k%2,top=2.344-.030*Math.abs(Math.sin(theta));
      const len=(layer?.135:.185)+central*(layer?.082:.167)+.015*phase;
      const pAt=(u,v)=>{
        let ang=theta+u*(.21+.08*layer)*Math.pow(Math.sin(Math.PI*v),.58)+.028*Math.sin(Math.PI*v*1.4+k);
        const radial=(layer?.017:0)+.017*Math.sin(Math.PI*v)+.012*v;
        return [X+(.170+.040*Math.sin(Math.PI*(.18+.75*v))+radial)*Math.sin(ang),
          top-v*len, -.009+(.135+radial+.025*central*v)*Math.cos(ang)];};
      const n=layer?8:11;
      for(let i=0;i<n;i++){
        const v=(i+.5)/n;
        const stripes=5;
        for(let q=0;q<stripes;q++){
          const a=pAt(-1+2*q/stripes,v),b=pAt(-1+2*(q+1)/stripes,v),f=q/(stripes-1),edge=i===n-1;
          const tint=edge?0x8db6a3:q===2?cmix(silk,0x68a395,.60):cmix(ink,silk,(layer?.55:.26)+.22*f+.07*phase);
          box(C,a.map((v,j)=>(v+b[j])*.5),[Math.abs(a[0]-b[0])+.009,len/n+.005,Math.abs(a[2]-b[2])+.010],tint);
        }
      }
      if(!layer&&k%2===0)bead(C,pAt(0,1),.012);
    }
  }
  // Split lily-sepal epaulettes. A shallow overlapping fan rides each
  // scapula. Only the rear lip rises: finger, elbow and release lanes stay open.
  for(const s of [-1,1]){
    const j='mantle'+(s===1?'L':'R'),[ax,ay,az]=pos(j);
    for(let k=0;k<4;k++){
      const n=9,depth=-.081+.044*k;
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,u=-.068+.212*t,
          fold=Math.sin(Math.PI*t),lobe=.011+.046*fold,
          x=ax+s*u,y=ay+.054+.016*fold-.118*t*t+.004*(3-k),z=az+depth+.023*t*k/3;
        box(j,[x,y,z],[.030,.020+.008*fold,lobe],cmix(0x244e56,0x56968d,.23+.17*k+.16*fold));
        if(i>1 && i<8)box(j,[x,y+.011,z+lobe*.27],[.026,.006,.008],k%2?0xa9c3aa:0x79a69c);
      }
    }
  }
  // Ceremonial collar shortens above the shooting shoulder and fastens in
  // front. It follows the existing woven neckline, not the forearm animation.
  for(const s of [-1,1]){
    const path=[[X+s*.199,2.30,-.064],[X+s*.181,2.328,.009],[X+s*.142,2.317,.077],
      [X+s*.112,2.281,.110],[X+s*.078,2.246,.135],[X+s*.041,2.233,.149],[X,2.217,.159]];
    cord(C,path,[.027,.030,.028,.022,.018,.014,.011],silk,.011);
    cord(C,path.map(([x,y,z])=>[x,y+.004,z+.007]),[.012,.013,.013,.011,.009,.009,.009],reed,.009);
    for(const i of [2,3,4,5])bead(C,[path[i][0],path[i][1]-.010,path[i][2]+.012],i===3?.012:.009);
  }
  box(C,[X,2.207,.160],[.047,.048,.021],0x315860);
  bead(C,[X,2.210,.177],.020);
  box(C,[X,2.175,.166],[.012,.031,.012],rim);bead(C,[X,2.157,.166],.012);
}
