// Русалка №40: weight-bearing, reed-root hands. All design coordinates are bind/world.
// Local +Z points forward. The ten named digit joints remain independently animatable.
  const fingerShapes=[ // thumb, index, middle, ring, little: sideways offset, length, arch, width
    [-.166,.092,.032,.039],[-.103,.224,.056,.043],[-.004,.253,.061,.045],
    [.081,.215,.060,.041],[.151,.153,.045,.034]
  ];

// Shared bind landmarks. The mesh, skin pivots, and arrow socket reference
// exactly the same joints: the projectile cannot leave a phantom rigid finger.
export function fingerLandmarks(side,i){
 const sign=side==='L'?1:-1,[dx,len,arch]=fingerShapes[i],x=sign*(.57+(i-2)*.028),z=.438+.014*(2-Math.abs(i-2));
 const at=(u,y,v)=>[x+sign*u,y,z+v];
 return {base:at(0,1.677,-.008),kn:at(dx*.16,1.686,.017),pip:at(dx*.64,1.668+arch,len*.43),
  dip:at(dx*.91,1.673+arch*.29,len*.76),nailBed:at(dx,1.6617,len*.934),pad:at(dx*1.012,1.6555,len),toe:at(dx*1.022,1.6538,len+.006)};
}
export function sculptHands({pos,box,limb,surface,lerp,cmix,col,clamp}) {
  const bone=0xb3b6a2, shade=0x6a8075, ridge=0xc6c7ae, joint=0x8e9d8c;
  const nail=0x687d78, nailRoot=0x85988a;
  for(const s of ['L','R']){
    const sign=s==='L'?1:-1,f='fore'+s,h='hand'+s,w=pos(h),e=pos(f);
    // Leave elbow flex to fore pivot, not hand. Cut in behind the raised fabric cuff.
    const c=lerp(e,w,.447), end=[w[0],w[1]-.001,w[2]+.021];
    limb(f,c,end,[[0,.054,.054],[.18,.063,.057],[.38,.054,.049],[.74,.043,.039],[.9,.046,.039],[1,.048,.038]],bone,.0135,'solid',(x,y,z,n,t)=>{
      const p=lerp(c,end,t),u=(x-p[0])*sign,top=(z-p[2])*.72+(y-p[1])*.69;
      // Two bone ridges, one softer medial plane; broad facets are readable from the side.
      const flutes=Math.max(0,1-Math.abs(u+.014)/.016)+.66*Math.max(0,1-Math.abs(u-.025)/.014);
      return col(cmix(shade,ridge,clamp(.45+top*3.1+(top>.008?.17*flutes:0)-.16*Math.max(0,1-Math.abs(u-.005)/.012))),.985+.035*n);
    });
    const local=(u,y,v)=>[w[0]+u*sign,y,w[2]+v];
    // The palm is a flattened, flared spatula with a hollow between the wrist bones,
    // distinct thenar heel and four scalloped knuckles, rather than a balloon / mitten.
    const palmShape=(x,y,z)=>{
      const u=(x-w[0])*sign,v=z-w[2],t=clamp((v+.028)/.133),q=clamp((v+.015)/.09);
      const wide=.044+.055*q-.014*Math.max(0,(t-.82)/.18),off=-.007*(1-q);
      if(v<-.024||v>.097||Math.abs(u-off)>wide)return false;
      const flank=1-Math.min(1,Math.abs((u-off)/wide))**3;
      const top=1.673+.018*flank+.010*Math.sin(t*Math.PI)-.011*t+(.004*Math.cos(u*150)*q);
      const low=1.651+.007*(1-flank)+.009*(1-t);
      return y>=low&&y<=top&&Math.abs(u)<wide*(v<-.005?.86:1)&& (v<.083||Math.cos(u*160)>.0);
    };
    surface(h,local(-.107,1.644,-.032).map((v,i)=>i===0?Math.min(v,w[0]+.107*sign):v),
      [w[0]+.107,1.713,w[2]+.107],.0105,palmShape,(x,y,z,n)=>{
        const u=(x-w[0])*sign,v=z-w[2],crease=Math.cos((u-.006)*165+v*5);
        return col(cmix(shade,ridge,clamp(.43+(y-1.664)*6+(.5+.5*crease)*.17)),.975+.055*n);
      });
    // Exposed tendons converge at the wrist but diverge toward the knuckles.
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.045;
      for(let k=0;k<8;k++){const t=k/7;box(h,local(u*(.25+.75*t),1.691+.006*Math.sin(Math.PI*t)-.003*t,.003+.073*t),[.012,.011,.016],i%2?0xb7bba5:0xbac0aa)}
    }
    function segment(j,a,b,wa,wb,ha,hb,c0,c1){
      const d=b.map((x,i)=>x-a[i]),n=Math.max(2,Math.ceil(Math.max(...d.map(Math.abs))/.012));
      for(let k=0;k<n;k++){const t=(k+.5)/n,p=lerp(a,b,t),ww=wa+(wb-wa)*t,hh=ha+(hb-ha)*t;
        // Step sections overlap throughout steep tapers; phalanges stay faceted, not cylinders.
        box(j,p,[Math.max(Math.abs(d[0])/n+.005,ww),Math.abs(d[1])/n+hh,Math.max(Math.abs(d[2])/n+.007,ww*.84)],cmix(c0,c1,t));
      }
    }
    for(let i=0;i<5;i++){
      const j='digit'+s+i,[,,,wd]=fingerShapes[i],thumb=i===0,
        {base,kn,pip,dip,nailBed,pad,toe}=fingerLandmarks(s,i),middle=j+'Pip',distal=j+'Dip';
      const w2=wd*(thumb?.83:.79), w3=wd*.64;
      segment(j,base,kn,wd*.85,wd*1.05,.026,.032,joint,bone);
      box(j,kn,[wd*1.11,.031,wd*.94],bone);
      segment(j,kn,pip,wd*.86,w2,.023,.021,bone,0xb6b9a2);
      box(j,pip,[wd*.98,.028,wd*.84],0xabb29d);
      segment(middle,pip,dip,w2,w3,.022,.021,ridge,joint);
      box(middle,dip,[wd*.77,.023,wd*.67],0x99a592);
      segment(distal,dip,nailBed,w3,w3*.97,.021,.018,bone,0xa0ae98);
      segment(distal,nailBed,pad,w3*.99,w3*.89,.017,.015,nailRoot,nail);
      box(distal,toe,[w3*.78,.0126,.0145],nail); // lowest bind Y = 1.6475
    }
  }
}
