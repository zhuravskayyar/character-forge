// ★★ Вербова берегиня. This is a separate rank, not a scale or a recolour.
// All points use the original bind-space / joint contract from model.mjs.
export function sculptFormTwo({box,cord,mix,clamp,prof}) {
 const teal=0x284b4b, thread=0x557c70, rush=0x8c9576, pewter=0x88aa9a,
 silver=0xc4d3bb, smoked=0x375850, night=0x214348, PI=Math.PI;
 const line=(j,p,w,c)=>cord(j,p,w,c,.008,'solid',.012);
 const curve=(a,b,c,t)=>a.map((v,i)=>(1-t)*(1-t)*v+2*t*(1-t)*b[i]+t*t*c[i]);
 // A folded lanceolate leaf, in six to ten broad stepped facets. The
 // coloured edge is confined to the upper side of its ridge, not an outline.
 function leaf(j,a,b,c,r,lite,mid,shadow){
   const len=Math.hypot(...a.map((x,i)=>x-c[i])), n=Math.max(5,Math.ceil(len/.016));
   const dx=c[0]-a[0],dy=c[1]-a[1],dl=Math.hypot(dx,dy)||1;
   const ux=-dy/dl,uy=dx/dl;
   for(let i=0;i<=n;i++){
    const t=i/n,p=curve(a,b,c,t),hw=(.10+.90*Math.sin(PI*t)**.83)*(1-.18*t)*r;
    for(let k=-1;k<=1;k++){const x=k*hw*.55,z=k===0?.0035:0;
     box(j,[p[0]+x*ux,p[1]+x*uy,p[2]+z],
       [Math.max(.011,Math.abs(ux)*hw*.71+.010),Math.max(.011,Math.abs(uy)*hw*.72+.010),k===0?.015:.012],
       k===0?mid:k===1?lite:shadow);}
   }
 }
 // Fitted band under the crown of the hair, NOT a ring above her. It disappears
 // into the existing part at the rear and never crosses the eyes or loose forelock.
 const cap=[[2.585,.142,.126,-.026,-.019],[2.674,.140,.129,-.022,-.015],
  [2.745,.127,.121,-.020,-.016],[2.787,.096,.096,-.018,-.015]];
 function circ(a,y,inset=0){const [w,d,x,z]=prof(cap,y);
  return [x+(w+inset)*Math.sin(a),y,z+(d+inset)*Math.cos(a)];}
 const band=[],edge=[];for(let i=0;i<=27;i++){const a=-1.38+4.25*i/27,
  y=2.697+.033*Math.cos(a+.48)+.011*Math.sin(2*a);
  band.push(circ(a,y,.009));edge.push(circ(a,y+.004,.016));}
 line('head',band,.024,smoked);line('head',edge,.009,pewter);
 // Across the part (not around a gap): a flat laurel braid also reads when
 // viewed from the far shoulder. Its feet sit in the hair at both ends.
 const crown=[[.114,2.705,.055],[.104,2.744,.056],[.082,2.780,.047],
  [.047,2.802,.035],[.007,2.815,.019],[-.031,2.818,.004],
  [-.070,2.808,-.009],[-.100,2.795,-.020],[-.125,2.764,-.035]];
 line('head',crown,[.018,.027,.030,.030,.031,.028,.024,.021,.010],teal);
 for(let k=0;k<2;k++){
   const plait=[];for(let i=1;i<crown.length;i++){for(let q=0;q<5;q++){
    const t=q/5,u=(i-1+t),a=crown[i-1],b=crown[i],ph=u*2.9+PI*k;
    plait.push([mix(a[0],b[0],t),mix(a[1],b[1],t)+.009+.003*Math.cos(ph),
                mix(a[2],b[2],t)+.009*Math.sin(ph)]);}}
   line('head',plait,.013,k?silver:rush);
 }
 // Along that incline two low overlapping leaves catch the rim light as
 // separate steps, including from the opposite three-quarter camera.
 leaf('head',[.078,2.781,.048],[.069,2.805,.055],[.048,2.822,.052],.017,pewter,silver,smoked);
 leaf('head',[.029,2.811,.031],[.016,2.834,.039],[-.016,2.845,.035],.020,pewter,silver,smoked);
 // One unmistakable crescent of broad silver-willow leaves. The comb sweeps
 // outward and back from the right temple; no full crown or symmetrical horns.
 const socket=[.103,2.673,.047],root=[.112,2.685,.044];
 line('head',[socket,root,[.151,2.716,.029],[.196,2.731,.005],[.225,2.739,-.019]],
      [.027,.028,.021,.015,.007],rush);
 const plume=[
  [root,[.139,2.724,.037],[.157,2.789,.040],.023,silver,pewter,thread],
  [[.127,2.700,.038],[.178,2.745,.027],[.220,2.779,.003],.031,silver,0x9eb8a1,thread],
  [[.151,2.716,.029],[.209,2.740,.015],[.278,2.735,-.038],.038,0xc0cdb2,0x9aad92,thread],
  [[.168,2.721,.018],[.213,2.706,-.003],[.239,2.663,-.063],.027,pewter,0x789688,smoked],
  [[.129,2.703,.043],[.163,2.687,.046],[.186,2.657,.016],.021,pewter,0x6d8e81,smoked]
 ];
 for(const s of plume)leaf('head',...s);
 box('head',[.116,2.692,.051],[.038,.036,.027],teal);
 box('head',[.120,2.694,.065],[.025,.023,.012],silver);
 box('head',[.119,2.694,.072],[.013,.013,.008],0x36726d);
 // Curved short mantle runs from the nape over only her right (-X) shoulder.
 // Fastener and woven shawl are sewn to the fitted upper chest, staying inboard
 // of the arm's basin. The asymmetry exposes the underlying embroidered shirt.
 const body=[[2.015,.180,.135,-.012,0],[2.16,.205,.135,-.017,.003],
  [2.255,.217,.132,-.019,-.002],[2.302,.204,.123,-.019,-.008],
  [2.34,.154,.104,-.019,-.004],[2.372,.084,.077,-.021,.001]];
 function shell(a,y,r=0){const [w,d,cx,cz]=prof(body,y),
 f=1+.021*Math.sin(a*8+9*y)+.017*Math.cos(11*a-4*y);
 return [cx+(w*f+r)*Math.sin(a),y,cz+(d*f+r)*Math.cos(a)];}
 function seam(u,v,d=0){
  const a=mix(-2.87,.77,u),top=2.360-.034*Math.sin(PI*u)**1.4,
   // Tapers at the brooch, deeper hanging point just ahead of the shoulder.
   bottom=top-.04-.14*Math.sin(PI*u)**.80-.073*Math.exp(-((u-.61)**2)/.022);
  const scallop=.009*(.5+.5*Math.cos(PI*2*(u*8)));
  return shell(a,mix(top,bottom+scallop,v),.018+.012*v+.003*Math.sin(PI*4*v)+d);
 }
 const dye=[night,0x2d5554,0x3e6965,0x385c59,teal,0x315557];
 for(let i=0;i<=44;i++){const u=i/44;
  for(let k=0;k<=14;k++){
   const v=k/14,p=seam(u,v),r=(i+Math.floor(k/3))%9,
    c=k===14?smoked:k===12?thread:dye[r<3?1:r<6?0:r===6?4:r===7?5:3];
   box('chest',p,[.025,.023,.024],c);
  }}
 // Three tightly interwoven cords run along the lower edge; alternating light
 // crossings produce a readable pattern even from the overhead board camera.
 for(let k=0;k<3;k++){
  const p=[];for(let i=0;i<=62;i++){const u=i/62,ph=u*PI*15+k*PI*2/3;
   p.push(seam(u,.89+.055*Math.sin(ph),.011+.004*Math.cos(ph)));}
  line('chest',p,.012,[0x759385,rush,0x486b64][k]);
 }
 const top=[];for(let i=0;i<=30;i++)top.push(seam(i/30,.05,.009));
 line('chest',top,.015,thread);
 // A few long chevrons set into the wrap; restrained geometries rather than
 // scattered luminous dots. No charms dangling into the shoulders or fingers.
 for(const u of [.25,.39,.53,.67,.81]){
  const p=[seam(u-.05,.45,.012),seam(u,.63,.014),seam(u+.048,.45,.012)];
  line('chest',p,[.009,.013,.009],pewter);
 }
 const clasp=seam(.926,.26,.013);
 box('chest',clasp,[.041,.039,.020],smoked);
 box('chest',[clasp[0]+.002,clasp[1],clasp[2]+.012],[.030,.025,.014],silver);
 box('chest',[clasp[0]+.003,clasp[1],clasp[2]+.020],[.014,.012,.008],0x47756d);
}
