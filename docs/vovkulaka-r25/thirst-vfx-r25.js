/* Private skill-look demo, not a match simulation. Input is a verified contact. */
const Y=[0,1,0],Z=[0,0,1],X=[1,0,0];
const hot=[1,.47,.29],ore=[1,.13,.25],ruby=[.91,.068,.206],deep=[.60,.034,.132],wood=[.68,.37,.24];
const clamp=x=>Math.max(0,Math.min(1,x)),S=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>add(a,b,-1);
const len=a=>Math.hypot(...a),U=(a,f=X)=>{const l=len(a);return l>1e-8?a.map(q=>q/l):f;};
const C=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,s)=>add(a,sub(b,a),s);
const H=i=>{const f=Math.sin(23.839+i*117.179)*11965.838;return f-Math.floor(f);};
function strip(list,side,color,emit,kind){
 for(let j=1;j<list.length;j++){
  const a=list[j-1],b=list[j],s=side(j,list),p=add(a.p,s,-a.r*.7),q=add(b.p,s,-b.r*.7),r=add(a.p,s,a.r),z=add(b.p,s,b.r);
  emit(p,q,a.p,color,[0,0,a.a],kind);emit(a.p,q,b.p,color,[a.a,0,b.a],kind);
  emit(a.p,b.p,r,color,[a.a,b.a,0],kind);emit(r,b.p,z,color,[0,b.a,0],kind);
 }
}
export function woundReveal25(t,finish,duration=2.3){
 if(!finish||t<finish.time)return 0;
 return S(t-finish.time,.07,.29)*(1-S(t,duration-.142,duration-.012));
}
export function drawThirstVFX25({t,variant,clip,rank,contacts,finish,chest,eyeRoot,view,emit,reduced,scale,targetZ,duration}){
 const impact=contacts.filter(c=>c.time<=t).at(-1),delta=impact?t-impact.time:Infinity;
 const dt=finish?t-finish.time:-1,scar=[0,2.14*scale,(targetZ+.376)*scale];
 const alpha=1-woundReveal25(t,finish,duration);
 if(alpha>.025){
  // Wet fracture in the wounded practice plate. A shallow two-sided etched
  // detail, not a ring, hit sprite, health bar, or permanent fake sparks.
  const bp=variant===1?.44:variant===2?.41:clip==='cast'?.82:.40;
  const gain=.66+.25*S(t,bp-.19,bp);
  for(const [j,lane] of [[0,-.104],[1,.013],[2,.107]]){
   const nodes=[];
   for(let i=0;i<=(reduced?6:9);i++){
    const u=i/(reduced?6:9),w=Math.sin(Math.PI*u)**.73, x=lane+(u-.5)*(.31-.024*j)+.019*Math.sin(u*11+j*1.6), y=(u-.5)*(.52-.038*j)+.037*Math.sin(u*8.6+j);
    nodes.push({p:add(scar,[x,y,0]),r:w*(j===1?.050:.036),a:w*gain*alpha*(j===1?.96:.63)});
   }
   strip(nodes,()=>X,j===1?ore:deep,emit,'thirst');
  }
  // Opposite face remains legible from the side the character actually sees.
  const scarBack=[.021,2.36*scale,(targetZ-.366)*scale];
  const traced=[];
  for(let i=0;i<=6;i++){
   const u=i/6,w=Math.sin(Math.PI*u);traced.push({p:add(scarBack,[(u-.5)*.24+.025*Math.sin(u*9),(u-.5)*.29,0]),r:w*.045,a:w*gain*alpha*.73});
  }
  strip(traced,()=>X,ruby,emit,'thirst');
 }
 if(dt>=0&&dt<.52){
  // Fibrous break from the training plate, followed by two converging streams.
  // Nonfinal contacts never activate the return/heal layers.
  for(let i=0;i<(reduced?9:18);i++){
   const seed=i+124,age=dt-H(seed+6)*.105;if(age<=0||age>=.41)continue;
   const dr=[(H(seed+1)-.5)*2.8,H(seed+8)*1.8-.16,(H(seed+2)-.5)*1.7],root=add(scar,[(H(seed+9)-.5)*.54,(H(seed+4)-.5)*.55,-.15]);
   const p=add(add(root,dr,age),[0,-2.7*age*age,0]),side=U(C(view,dr)),v=U(dr),life=(1-S(age,.07,.41))*.86;
   const a=add(p,v,-.101*life),b=add(p,side,.031*life),c=add(p,v,.056*life),d=add(p,side,-.041*life);
   emit(a,b,c,i%4?wood:hot,[0,life*.7,life],'edge');emit(a,c,d,i%4?wood:hot,[0,life,life*.57],'edge');
  }
  const depart=[finish.point[0]*scale,finish.point[1]*scale,(targetZ+.073)*scale],n=reduced?10:17;
  for(let k=0;k<(reduced?2:3);k++){
   const age=dt-.025*k,portion=S(age,.052,.30),tail=S(age,.17,.46);
   if(portion-tail<.003)continue;
   const nodes=[];
   for(let j=0;j<=n;j++){
    const u=j/n,v=tail+(portion-tail)*u,fluff=Math.sin(Math.PI*u)**.60;
    const curve=Math.sin(Math.PI*v),scaleRank=1+.09*(rank-1),loft=(.51+.14*k)*curve;
    const fn=age*9.5+v*11.4+k*2.35;
    const p=add(mix(depart,chest,v),[Math.sin(fn)*(.21+.08*k)*curve,loft+.058*Math.sin(fn*1.13),-.22*curve]);
    nodes.push({p,r:fluff*(k===0?.120:.072)*scaleRank*(.72+.28*Math.sin(v*28+age*18)),a:fluff*(1-S(age,.345,.49))*(k===0?1:.75)});
   }
   strip(nodes,(j,nodes)=>U(C(view,sub(nodes[j].p,nodes[j-1].p))),k===0?ore:ruby,emit,'thirst');
  }
  // Arrival is once, as ruby threads briefly climb the front of the ribs.
  const pulse=S(dt,.205,.28)*(1-S(dt,.30,.48));
  if(pulse>.015){
   for(let k=0;k<(reduced?2:3);k++){
    const nodes=[];
    for(let i=0;i<=9;i++){
     const v=i/9,w=Math.sin(Math.PI*v)**.8,s=k===1?-1:1;
     const p=add(chest,[s*(.12+.32*v+.054*Math.sin(v*10+k)),(v-.48)*.55,.098+.05*Math.sin(v*7+k)]);
     nodes.push({p,r:w*.041,a:pulse*w*.74});
    }
    strip(nodes,()=>X,ore,emit,'thirst');
   }
   return {position:chest.slice(),color:[1.,.11,.20],radius:.97,gain:.81*pulse};
  }
 }
 if(delta>=0&&delta<.17&&(!finish||impact!==finish)){
  const flash=(1-S(delta,.025,.17))*.72;
  const p=eyeRoot;return {position:p.slice(),color:[1,.11,.14],radius:.48,gain:flash};
 }
 return null;
}
