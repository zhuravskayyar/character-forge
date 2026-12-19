/* Hand-authored replacement effects. Coordinates are sampled from Forge poses,
   flight or confirmed contacts. No movement, timing, damage or collision changes. */
const pi=Math.PI, tau=2*pi;
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
const add=(p,x,y,z)=>[p[0]+x,Math.max(.038,p[1]+y),p[2]+z];
const mix=(p,q,u)=>p.map((x,j)=>x+(q[j]-x)*u);
const env=(t,a,b,c,d)=>smooth((t-a)/(b-a))*smooth((d-t)/(d-c));
function make(ctx){
 const all=[], n=ctx.small?11:21;
 const curve=(fn,N=n)=>Array.from({length:N},(_,i)=>fn(i/(N-1)));
 const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 function sheet(fn,col,a,style,w=.07,N=n){
  if(!(a>.014))return;
  const rails=curve(fn,N);
  if(!rails.every(pair=>pair.every(valid)))return;
  all.push({kind:'ribbon',pts:rails.map(([p,q])=>mix(p,q,.5)),rails,w,col,a,artStyle:style,heroRework:ctx.id});
 }
 function line(fn,w,col,a,style,N=n){
  if(!(a>.014))return;
  const pts=curve(fn,N);
  if(!pts.every(valid))return;
  all.push({kind:'ribbon',pts,w,col,a,artStyle:style,heroRework:ctx.id});
 }
 return {all,curve,sheet,line};
}
function kolobok(f,a,G){
 const {t,star,clip,small}=f, {sheet,line}=G;
 if(clip==='attack'){
  for(const beat of [.365]){
   const k=env(t,beat-.071,beat-.026,beat+.035,beat+.111);
   if(k<.02)continue;
   const start=Math.max(beat-.081,t-.110);
   const get=u=>a.blade(start+(t-start)*u);
   sheet(u=>{const [root,tip]=get(u),w=Math.sin(pi*u)**.43;
    return [mix(root,tip,1-.57*w),mix(root,tip,1+.12*w)];},'#ff9450',.98*k,41,.16);
   line(u=>get(u)[1],.046,'#fff2bf',.96*k,41);
  }
 }else{
  const end=star===1?1.58:2.53;
  const k=env(t,.395,.52,end,end+.27);
  if(k>.015){
   const elapsed=Math.max(0,Math.min(t,end)-.40);
   const at=u=>a.path(.40+Math.max(0,elapsed-(1-u)*.55));
   for(const side of [-1,1]){
    sheet(u=>{
     let p=at(u), yaw=p.yaw*pi/180, spread=(.16+.86*(1-u))*Math.sin(pi*u)**.36;
     const skirt=side*(.29+spread+.15*Math.sin(u*19-t*16));
     const y=.055+(.15+.28*(1-u))*Math.sin(pi*u);
     return [[p.x+skirt*Math.cos(yaw),y,p.z-skirt*Math.sin(yaw)],[p.x+(skirt+side*.29*u)*Math.cos(yaw),.043,p.z-(skirt+side*.29*u)*Math.sin(yaw)]];
    },side===1?'#ffc365':'#bf642f',.89*k,42,.16);
   }
   for(let j=0;j<(small?7:13);j++){
    const u=(j+.75)/(small?8:14), p=at(u), side=j%2?1:-1;
    const age=.24+.50*u, x=side*(.19+.44*(1-u)), z=-.21*(1-u);
    line(v=>[p.x+x+side*v*(.1+.23*age),.045+.40*age*Math.sin(pi*v*.79),p.z+z-.26*v],.021+(j%3)*.008,j%3?'#ffc574':'#fff0ab',k*(.50+.32*u),42,6);
   }
  }
 }
 const h=a.contact(),age=h?(t-h.time)/.31:-1;
 if(age>=0&&age<1)for(let j=0;j<(small?5:9);j++){
  const angle=.29+j*2.399963,span=(.15+.66*age)*(.66+(j%3)*.21);
  const p=h.point;
  line(u=>add(p,Math.cos(angle)*span*u,.12*u+(j%3===0?.34:.53)*age*Math.sin(u*pi*.79),-.27*u+Math.sin(angle)*span*u),.023*(1-age)+.008,j%3?'#ffbd56':'#fff4ce',(1-age)*.88,42,7);
 }
}
function mouse(f,a,G){
 const {clip,t,star,small}=f,{sheet,line}=G, am=star===3?'#fb75a6':'#a97af1', pale=star===3?'#ffe9bd':'#e5e2ff';
 if(clip==='attack'){
  const k=env(t,.17,.265,.405,.56);
  if(k>.015){
   const blade=a.variant()===1?'Shard':'Blade';
   const sample=u=>a.blade(Math.max(.16,t-(1-u)*.125),blade);
   sheet(u=>{const [p,q]=sample(u); return [mix(p,q,.81-.58*Math.sin(pi*u)),q];},am,.99*k,43,.12);
   line(u=>sample(u)[1],.032,pale,k,43);
  }
 }else{
  const x=a.local(t);
  const point=a.shard(x!==t);
  if(point&&x>=.73&&x<1.06){
   const k=env(x,.73,.77,1.016,1.06);
   for(let j=0;j<3;j++){
    const side=j-1, L=.56+.72*smooth((x-.73)/.12), phase=5*x+j*2.1;
    sheet(u=>{
     const x=side*(.02+.25*Math.sin(pi*u))*u, z=L*(u-1);
     return [add(point,x,.11*Math.sin(phase+u*5)*(1-u),z),add(point,x+.15*Math.sin(pi*u),.12+.05*Math.cos(phase+u*4),z-.19*(1-u))];
    },j===1?pale:am,k*(j===1?.93:.72),43,.08);
   }
  }
 }
 const h=a.contact(), x=a.local(t), age=h?(x-h.time)/(clip==='cast'?.38:.23):-1;
 if(age>=0&&age<1)for(let j=0;j<(small?6:11);j++){
  const theta=j*2.399963, span=(.24+age*.65)*(.6+(j%5)*.12), p=h.point;
  const at=u=>add(p,Math.cos(theta)*span*u,Math.sin(theta)*span*u-.38*age*age,(j%3-.9)*.35*age*u);
  sheet(u=>[at(u),add(at(u),-.10*Math.sin(theta)*Math.sin(pi*u),.10*Math.cos(theta)*Math.sin(pi*u),.025*Math.sin(pi*u))],j%3?am:pale,(1-age)*.96,43,.06,7);
 }
}
function hare(f,a,G){
 const {clip,t,small,star}=f,{sheet,line}=G;
 if(clip==='cast'){
  if(a.distance()>9)return;
  const k=env(t,.23,.33,.68,.94);
  if(k>.014)for(const side of [-1,1]){
   const path=u=>a.path(Math.max(.23,Math.min(.78,t-(1-u)*.21)),a.distance());
   sheet(u=>{const p=path(u), flare=Math.sin(pi*u)**.65;return [
    add(p,side*(.29+.14*(1-u)),.30+flare*.12,-.10*flare),
    add(p,side*(.44+flare*.60),.32+flare*(.69+.07*star),-.27*flare)
   ];},side<0?'#62fadb':'#ad76ff',.90*k,44,.16);
   for(let j=0;j<(small?2:4);j++)
    line(u=>{const p=path(u),k=Math.sin(pi*u);return add(p,side*(.29+.13*j)*k,.25+.28*j*k+.09*Math.sin(u*12+j),-.12*j*(1-u));},.024,j%2?'#bb89f4':'#c3fff4',.87*k,44);
  }
 }else for(const shot of a.shots()){
  const u=(t-shot.release)/shot.flight;
  if(u<0||u>=1)continue;
  for(let j=0;j<shot.starts.length;j++){
   const k=env(u,0,.13,.86,1), side=j?1:-1, at=v=>mix(shot.starts[j],shot.end,sat(u-(1-v)*.68));
   sheet(v=>{const p=at(v),b=Math.sin(pi*v);return [p,add(p,side*(.09+.13*b)*b,.23*b,-.08*b)];},j?'#ac80ff':'#55e6c6',.92*k,44,.093);
   line(v=>at(v),.024,'#e5fff5',.95*k,44);
  }
 }
 const h=a.contact(),u=h?(t-h.time)/.28:-1;
 if(u>=0&&u<1)for(let j=0;j<(small?5:8);j++){
  const p=h.point,angle=j*2.399963, s=.28+.73*u;
  line(v=>add(p,Math.cos(angle+v*.74)*s*v,(.27+.24*Math.sin(j))*Math.sin(v*pi*.91)+.11*u,Math.sin(angle+v*.74)*s*v),.038*(1-u)+.005,j%2?'#a981f4':'#99fff5',.86*(1-u),44,8);
 }
}
function frog(f,a,G){
 const {clip,t,small,star}=f,{sheet,line}=G,F=a.flight(t),o=a.orb(t);
 const cast=clip==='cast', hues=['#78ffe1','#69d9ff','#ba94ff'], c=hues[star-1];
 if(o&&o.a>.08){
  if(t<F.release){
   const p=o.p;
   for(let j=0;j<(cast?4:2);j++){
    const theta=j*tau/(cast?4:2)+t*5;
    sheet(u=>{const r=(.24+.56*(1-u))*o.a, angle=theta+u*1.77, y=-.54*(1-u)**1.4;return [add(p,r*Math.cos(angle),y,r*Math.sin(angle)),add(p,(r+.19*Math.sin(pi*u))*Math.cos(angle),y+.08*Math.sin(pi*u),(r+.19*Math.sin(pi*u))*Math.sin(angle))];}, c,.80*o.a,45,.11);
   }
  }else if(F.u>=0&&F.u<1){
   const at=u=>F.at(sat(F.u-(1-u)*(cast?.57:.48)));
   for(const side of [-1,1]){
    sheet(u=>{const p=at(u),w=Math.sin(pi*u)**.58,r=o.r*w,phi=8*u-t*13+side*.32;
     return [add(p,side*r*(.30+.24*Math.cos(phi)),r*Math.sin(phi)*.33,0),add(p,side*r*(.79+.31*Math.cos(phi)),r*(.20+.39*Math.sin(phi)),0)];
    },side===1?c:'#f0fff2',.88,45,cast?.19:.075);
   }
   line(u=>at(u),cast?.056:.032,'#ddfff3',.78,45);
  }
 }
 const h=a.contact(),u=h?(t-h.time)/(cast?.48:.23):-1;
 if(u>=0&&u<1){
  const p=h.point,k=1-u,N=cast?(small?5:8):3;
  for(let j=0;j<N;j++){
   const angle=j*2.399963+.2; const spread=(.07+1.23*u)*(cast?1:.45)*(.81+(j%4)*.1);
   const at=v=>add(p,Math.cos(angle)*spread*v,-(.40+.13*(j%3))*v*v+(.18+.64*k)*Math.sin(pi*v),Math.sin(angle)*spread*v);
   sheet(v=>[at(v),add(at(v),.16*Math.sin(angle)*Math.sin(pi*v),.13*Math.sin(pi*v),-.16*Math.cos(angle)*Math.sin(pi*v))],j%3?c:'#e7fff5',.96*k,45,cast?.085:.043);
  }
 }
}
function crayfish(f,a,G){
 const {t,clip,star,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const {list,hit}=a.sample(), k=env(t,.32,.44,.60,.78);
  const trail=list.filter(x=>x.t<=t&&x.t>=t-.125);
  if(trail.length>1&&k>.02){
   const tail=a.tail(),col=tail?'#aaf657':'#e7a255';
   const p=u=>trail[Math.round(u*(trail.length-1))].p;
   for(const side of [-1,1])sheet(u=>{const x=p(u),w=Math.sin(pi*u);return [add(x,side*.025,0,0),add(x,side*.37*w,-.19*w,-.29*w)];},col,.98*k,46,.13);
   if(hit){const r=(t-hit.time)/.31;if(r>=0&&r<1)for(let i=0;i<5;i++){
    const turn=i*2.39, span=.21+.63*r; line(u=>add(hit.point,Math.cos(turn)*span*u,.40*Math.sin(pi*u)*(1-r),Math.sin(turn)*span*u),.023,i%2?'#e7b876':'#dfff9c',.85*(1-r),46,7);
   }}
  }
  return;
 }
 const A=a.timing();if(!A.reach)return;
 const path=u=>a.burrow(Math.max(.35,Math.min(1.16,t-(1-u)*.29))).z;
 const k=env(t,.32,.48,1.10,1.30);
 if(k>.015)for(const side of [-1,1]){
  sheet(u=>{const w=Math.sin(pi*u),z=path(u);return [[side*(.12+.31*w),.05+.28*w*k,z],[side*(.19+.57*w),.045,z-.18*w]];},'#d89b56',.96*k,46,.18);
  line(u=>[side*(.14+.27*Math.sin(pi*u)),.061+.27*Math.sin(pi*u),path(u)],.035,'#ffe0a2',.94*k,46);
 }
 for(const h of a.events(t).filter(e=>e.type==='hit')){
  const u=(t-h.time)/.46;if(u<0||u>=1)continue;
  for(let i=0;i<(small?3:6);i++){
   const angle=i*2.39, r=.14+.69*u, p=[h.point[0],.07,h.point[2]];
   sheet(v=>[add(p,Math.cos(angle)*r*v,1.16*Math.sin(pi*v)*(1-u),Math.sin(angle)*r*v),add(p,Math.cos(angle+.34)*r*v,.19*v,Math.sin(angle+.34)*r*v)],i%2?'#f0ab67':'#975b3e',.9*(1-u),46,.14,11);
  }
 }
}
function goats(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const H=a.events(t).filter(e=>e.type==='hit'&&t-e.time<.27).slice(-3);
  for(const h of H)for(const d of [-1,1]){
   const u=(t-h.time)/.27;if(u<0)continue;
   sheet(v=>[add(h.point,d*(.04+v*(.29+u*.44)),.22*Math.sin(pi*v),-.06),add(h.point,d*(.04+v*(.54+u*.39)),.16*Math.sin(pi*v),-.15+.11*v)],'#edbb75',.91*(1-u),47,.09,9);
  }
  return;
 }
 for(const h of a.events(t).filter(e=>e.type==='summon'||e.type==='revive')){
  const u=(t-h.time)/.43;if(u<0||u>=1)continue;
  const [x,,z]=h.point, N=small?2:4, k=Math.sin(pi*u)**.68;
  for(let j=0;j<N;j++){
   const angle=j*tau/N+.34*h.index,r=.42+.38*u;
   sheet(v=>{const R=r*(.36+.72*v),an=angle+v*1.17;return [[x+Math.cos(an)*R,.09+1.54*k*v,z+Math.sin(an)*R],[x+Math.cos(an+.28)*R,.055+.98*k*v,z+Math.sin(an+.28)*R]];},j%2?'#a3deff':'#76bdda',.90*k,47,.125);
  }
 }
}
function bull(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const k=env(t,.32,.44,.63,.79), states=a.swings().frames.filter(o=>o.t<=t&&o.t>t-.15);
  if(states.length<2||k<.015)return;
  sheet(u=>{const {p,tip}=states[Math.round(u*(states.length-1))],w=Math.sin(pi*u);return [add(p,0,.08*w,-.17*w),add(tip,0,-.27*w,.19*w)];},'#ffa54e',.98*k,48,.21);
  const h=a.contact(),age=h?(t-h.time)/.28:-1;
  if(age>=0&&age<1)for(let i=0;i<(small?4:8);i++){
   const angle=i*2.39, r=.12+.86*age;
   line(u=>add(h.point,Math.cos(angle)*r*u,.22*Math.sin(pi*u)-.48*u*age,Math.sin(angle)*r*u),.034*(1-age)+.007,i%2?'#ffde8c':'#d5a258',.9*(1-age),48,8);
  }
  return;
 }
 const T=a.timing(),age=(t-T.impact);
 if(t>=T.release&&age<0){
  const u=(t-T.release)/(T.impact-T.release),from=a.launch(T);
  const at=v=>{const k=Math.max(0,u-(1-v)*.51),p=mix(from,[0,.13,T.goal],k);return add(p,0,.52*Math.sin(pi*k),0);};
  for(let m of [-1,1])sheet(v=>{const p=at(v),w=Math.sin(pi*v);return [add(p,m*w*.12,0,0),add(p,m*w*.34,-.16*w,0)];},m<0?'#472120':'#c48432',.88,48,.13);
 }else if(age>=0&&age<T.pool){
  const k=smooth(age/.14)*smooth((T.pool-age)/.60), center=T.goal, N=small?5:9;
  for(let j=0;j<N;j++){
   const ang=j*2.399963,span=T.radius*(.53+(j%4)*.1)*smooth(age/.45);
   sheet(v=>{const an=ang+.22*Math.sin(v*5+j),x=Math.cos(an)*v*span,z=center+Math.sin(an)*span*v;return [[x,.049,z],[x+.11*Math.sin(pi*v),.065+.18*k*Math.sin(pi*v),z-.19*Math.sin(pi*v)]];},j%2?'#ffbb57':'#9b512e',.86*k,48,.09);
  }
 }
}
function fox(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const k=env(t,.31,.43,.57,.72);if(k<.02)return;
  const at=u=>a.blade(Math.max(.28,t-.13*(1-u)));
  sheet(u=>{const [p,q]=at(u),w=Math.sin(pi*u);return [mix(p,q,.32+.44*(1-w)),add(q,0,-.22*w,.11*w)];},'#ffb6a3',.96*k,49,.16);
  line(u=>at(u)[1],.031,'#ffe6c6',.89*k,49);return;
 }
 if(!a.state(t).valid)return;
 const T=a.timing(), z=a.distance();
 const close=env(t,T.start-.16,T.start+.06,T.start+.18,T.start+.41);
 const open=env(t,T.end-.13,T.end+.065,T.end+.24,T.end+.55);
 const rest=env(t,T.start+.22,T.start+.44,T.end-.29,T.end-.14);
 for(const side of [-1,1]){
  const k=Math.max(close,open); if(k>.02)sheet(u=>{
   const y=.18+2.03*u, w=Math.sin(pi*u)**.71;
   const shift=side*(-.11+w*(.57+.20*Math.sin(6*u+t*4)));
   const m=1+open*.6;
   return [[shift*m,y,z-.19],[shift*m+side*.33*w,y+.22*w,z+.40*w]];
  },side>0?'#802cbd':'#f39cff',.96*k,49,.14);
  if(rest>.015)line(u=>[side*(.28+.47*Math.sin(pi*u)),.06+.31*Math.sin(pi*u)*rest,z-.44+.82*u],.06,'#ae62ed',.64*rest,49);
  if(open>.04&&!small)line(u=>[side*.48*Math.sin(pi*u)+u*(side>0?1.15:0),.14+1.36*Math.sin(pi*u),z+.11*u],.034,'#ffd3ff',open*.92,49);
 }
}
function sirko(f,a,G){
 const {t,clip,star,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const k=env(t,.22,.38,.52,.76);
  if(k>.015){
   const H=u=>a.hammer(Math.max(.19,t-(1-u)*.13));
   sheet(u=>{const [p,q]=H(u),b=Math.sin(pi*u);return [mix(p,q,.32+.43*(1-b)),add(q,-.13*b,-.10*b,.12*b)];},'#e7a34e',.98*k,50,.14);
   line(u=>H(u)[1],.031,'#ffdea4',.84*k,50);
  }
  const h=a.contact(),age=h?(t-h.time)/.31:-1;
  if(age>=0&&age<1)for(let j=0;j<(small?5:9);j++){
   const th=j*2.39, r=(.10+.73*age)*(1+(j%4)*.12);
   line(u=>add(h.point,r*u*Math.cos(th),(.21+.21*(j%3))*Math.sin(pi*u)*age-.38*u*u*age,r*u*Math.sin(th)),.018+(j%2)*.021,'#ffd082',.94*(1-age),50,8);
  }
  return;
 }
 const z=a.distance();if(z>6.5||!a.active())return;
 const eta=a.time(z);
 const hand=a.hammer(.98)[1];
 for(const [j,[x,zz]] of a.targets(z).entries()){
  const clock=t-(j?.24:0),p=[x,1.08,zz],u=j?(t-eta)/.24:(t-.98)/(eta-.98);
  const from=j?[0,1.08,z]:hand;
  if(u>=0&&u<1)sheet(v=>{
   const d=sat(u-(1-v)*.58),p0=mix(from,p,d),w=Math.sin(pi*v);
   return [add(p0,-.045*w,.31*Math.sin(pi*d),0),add(p0,.15*w,.31*Math.sin(pi*d)+.10*w,0)];
  },j?'#96f1c7':'#ceeb9d',.94,51,.10);
  const age=(clock-eta)/1.2,k=env(age,0,.11,.44,1);
  if(k>.015){
   for(const d of [-1,1]){
    sheet(v=>{
     const h=Math.sin(pi*v),x=d*(.22+.22*h),y=.95*(v-.5);
     const furrow=.11*Math.sin(13*v-.64+d*.9)*h;
     return [add(p,x,y,-.35+furrow),add(p,x+d*(.22+.14*star)*h,y+.19*h,-.40+.16*h)];
    },star===3?'#cef6c0':d<0?'#62c995':'#b8e3a9',.98*k,51,.12);
    line(v=>{const h=Math.sin(pi*v);return add(p,d*(.23+.40*h),.94*(v-.5),-.40+.045*Math.sin(19*v));},
     .049,d<0?'#bbf6ba':'#f3edc2',.98*k,51,13);
   }
   for(let j=0;j<(small?3:6);j++){
    const d=j%2?1:-1,y=.17+j*.12,h=(.23+.06*j)*k;
    line(v=>add(p,d*(.27+h*v),y+.24*v-.43*v*v,-.38-.12*v),.026,'#d7f0a7',.91*k,51,7);
   }
  }
 }
}
function ramrider(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 const run=clip==='cast',U=a.frames().filter(o=>t-o.t<.21);
 if(U.length>1){
  const k=run?env(t,1.12,1.25,1.41,1.65):env(t,.4,.51,.65,.82);
  sheet(u=>{const {blade:[p,q]}=U[Math.round(u*(U.length-1))],w=Math.sin(pi*u);
   return [add(p,0,0,-.20*w),add(q,0,.19*w,.13*w)];},'#ffd393',.93*k,52,.16);
  if(run){
   const k=env(t,.39,.61,.90,1.11);
   for(const side of [-1,1])sheet(u=>{
    const {root:p}=U[Math.round(u*(U.length-1))],b=Math.sin(pi*u),x=p[0]+side*(.35+.46*(1-u));
    return [[x,.046,p[2]-.30],[x+side*.36*b,.10+b*.39*k,p[2]-.48]];
   },'#bc8555',.84*k,53,.13);
  }
 }
 for(const h of a.hits(t).filter(o=>o.type==='hit')){
  const horns=h.source==='ram',age=(t-h.time)/(horns?.41:.29);if(age<0||age>=1)continue;
  for(let j=0;j<(small?4:8);j++){
   const th=j*2.39,r=(.16+.86*age)*(horns?1.18:.82);
   line(u=>add(h.point,r*u*Math.cos(th),.44*Math.sin(pi*u)*age-.56*u*u*age,r*u*Math.sin(th)),horns?.042:.020,horns?'#cc984e':'#ffce87',(1-age)*.91,horns?53:52,8);
  }
 }
}
function ivasyk(f,a,G){
 const {t,clip,small,joint}=f,{sheet,line}=G;
 const cast=clip==='cast', from=a.origin(), hits=a.events();
 const hit=hits.find(e=>e.type==='hit'||e.type==='arrow_stun');
 const launch=a.release(),end=launch+a.flight(),u=(t-launch)/(end-launch);
 const dest=hit?.point??[0,1.15,Math.min(a.dist(),cast?6:4.2)];
 if(u>=0&&u<1)for(const side of [-1,1]){
  sheet(v=>{const rat=Math.max(0,u-(1-v)*.73),p=mix(from,dest,rat), bob=.14*Math.sin(pi*rat),w=Math.sin(pi*v);
   return [add(p,side*.046*w,bob,0),add(p,side*(cast?.38:.19)*w,bob+w*(.17+.08*Math.sin(v*18-t*12)),-.12*w)];
  },side>0?'#84e9ee':'#338cae',.99,54,cast?.15:.083);
 }
 if(cast){
  const boat=joint('Boat'),k=env(t,.21,.42,1.28,1.52);
  if(boat&&k>.02)for(const d of [-1,1])sheet(v=>{
   const b=Math.sin(pi*v);
   return [[boat[0]+d*(.24+.52*v),.06+.06*b,boat[2]-.98*v],[boat[0]+d*(.24+.81*v),.06+.27*b*k,boat[2]-1.12*v]];
  },'#86f3e5',.88*k,54,.18);
 }
 const age=hit?(t-hit.time)/(cast?.53:.27):-1;
 if(age>=0&&age<1)for(let j=0;j<(small?4:7);j++){
  const th=j*2.399,r=.15+.57*age,p=hit.point;
  line(v=>add(p,Math.cos(th)*r*v,.34*Math.sin(pi*v)*(1-age)-.14*v*v,Math.sin(th)*r*v),.031,'#a9fff4',.89*(1-age),54,8);
 }
}
function duckhealer(f,a,G){
 const {clip,t,small}=f,{sheet,line}=G,heal=clip==='cast',release=heal?.76:.42,end=heal?1.46:.73;
 const side=heal?'L':a.side(),P=a.origin(release,side),z=a.distance(),hit=a.contact();
 const u=(t-release)/(end-release),color=heal?'#88df76':'#ffbd50',dest=[0,1.22,Math.min(z,5.5)];
 if(u>=0&&u<1){
  const at=v=>a.path(P,dest,sat(u-(1-v)*.62),side==='L'?1:-1,heal,0,a.girl(release));
  line(at,.044,'#fff5ca',.97,55);
  for(const d of [-1,1]){
   sheet(v=>{const p=at(v),w=Math.sin(pi*v)*(.25+.115*Math.sin(v*34));
    return [p,add(p,d*w,.12*Math.sin(pi*v),-.23*w)];
   },d<0?(heal?'#6dbc81':'#bf733a'):color,.99,55,.13);
   if(u>.12)line(v=>{const p=at(.33+.52*v),w=Math.sin(pi*v);return add(p,d*.18*w,.11*w,-.19*w);},
    .028,heal?'#baf2ae':'#fff3c4',.90,55,12);
  }
 }
 const age=hit?(t-end)/(heal?.83:.31):-1;
 if(age>=0&&age<1)for(let i=0;i<(small?4:7);i++){
  const p=hit.point,th=i*2.399,r=(.18+.57*age)*(heal?1.06:.71);
  sheet(v=>{const P=add(p,r*v*Math.cos(th),.23*Math.sin(pi*v)+.28*age*v,r*v*Math.sin(th));return [P,add(P,.09*Math.sin(th)*Math.sin(pi*v),.12*Math.sin(pi*v),-.08*Math.cos(th)*Math.sin(pi*v))];},color,.85*(1-age),55,.075,9);
 }
}
function domovyk(f,a,G){
 const {t,clip,star,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const k=env(t,.22,.35,.52,.78);
  const at=v=>a.staff(Math.max(.19,t-(1-v)*.14));
  sheet(v=>{const [p,q]=at(v),w=Math.sin(pi*v)**.53;
   return [mix(p,q,.32+.43*(1-w)),add(q,.10*w,-.19*w,.08*w)];
  },'#e89d4c',.97*k,56,.14);
  const hit=a.contact(),age=hit?(t-hit.time)/.31:-1;
  if(age>=0&&age<1)for(let j=0;j<(small?4:8);j++){
   const h=j*2.39, r=(.16+.68*age)*(.76+(j%3)*.17);
   line(v=>add(hit.point,Math.cos(h)*r*v,.33*Math.sin(pi*v)*age-.24*v*v,Math.sin(h)*r*v),.020+(j%3)*.009,j%3?'#ffc270':'#fff0aa',.94*(1-age),56,7);
  }
  return;
 }
 const k=env(t,.29,.68,1.26,1.76),p=f.joint('Root')??[0,0,0];
 if(k>.014){
  const n=small?5:8;
  for(let j=0;j<n;j++){
   const a=j*tau/n+.17*t, width=(.20+.14*(star-1))*k;
   const at=v=>{const r=(.64+.16*k)*Math.sin(pi*(.17+.59*v)),h=a+.49*v;return add(p,r*Math.cos(h),.048+1.89*v,r*Math.sin(h));};
   sheet(v=>{const x=at(v),fold=width*Math.sin(pi*v);return [x,add(x,-Math.sin(a)*fold,.06*Math.sin(pi*v),Math.cos(a)*fold)];},j%2?'#e5924a':'#ffa856',.76*k,57,.10);
   line(v=>at(v),.018,j%2?'#c16f43':'#ffce87',.89*k,57);
  }
 }
}
function masha(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G, cast=clip==='cast';
 for(const s of a.shots()){
  const u=(t-s.fire)/s.flight;if(u<0||u>=1)continue;
  const pos=v=>a.shotPos(s,Math.max(0,u-(1-v)*(cast?.46:.39)));
  for(const side of [-1,1])sheet(v=>{
   const p=pos(v),w=Math.sin(pi*v), air=(.17+.13*cast)*w;
   return [add(p,side*.08*w,.04*w,0),add(p,side*air,w*(.15+.09*Math.sin(v*18-t*12)),-.12*w)];
  },cast?'#ff8b38':'#f8cb82',.92,58,.12);
  for(let j=0;j<(small?3:6);j++){
   const p=pos(.37+j*.08),dx=(j%2?1:-1)*.08;
   line(v=>add(p,dx*v,.14*Math.sin(pi*v)-.12*v,-.24*v),.020,j%2?'#e78240':'#ffb96a',.91,58,8);
  }
 }
 for(const hit of a.events().filter(e=>e.type==='fire_impact'||e.type==='hit')){
  const u=(t-hit.time)/(cast?.53:.29);if(u<0||u>=1)continue;
  for(let j=0;j<(small?4:8);j++){
   const th=j*2.39, r=(.18+.90*u)*(cast?1.15:.66),p=hit.point;
   sheet(v=>{
    const L=add(p,r*v*Math.cos(th),(.46+.12*(j%3))*Math.sin(pi*v)*(1-u),r*v*Math.sin(th));
    return [L,add(L,.18*Math.sin(th)*Math.sin(pi*v),.23*Math.sin(pi*v),-.18*Math.cos(th)*Math.sin(pi*v))];
   },j%2?'#f97631':'#ffce80',.89*(1-u),58,.12);
  }
 }
 if(cast)for(const e of a.events().filter(o=>o.type==='burn')){
  const age=(t-e.time)/e.duration,k=env(age,0,.13,.71,1);if(k<.02)continue;
  for(let j=0;j<(small?2:4);j++){
   const th=j*2.39, h=.49+.46*Math.sin(t*6+j)**2, p=e.point;
   sheet(v=>{
    const f=Math.sin(pi*v), x=.31*Math.cos(th)+.13*Math.sin(v*11-t*13+j), z=.22*Math.sin(th);
    return [add(p,x,.05+h*v,z),add(p,x+.13*f,.05+h*v-.10*f,z+.11*f)];
   },j%2?'#e37433':'#ffb058',.68*k,58,.12,12);
  }
 }
 // The authored poison scatter stays semantic: no green effect without that exact event.
 const sc=a.events().find(e=>e.type==='scatter_cone');
 if(sc){const age=(t-sc.time)/.31;
  if(age>=0&&age<1)for(let i=0;i<4;i++)line(v=>{
   let p=mix(sc.origin,sc.point,sat(age-(1-v)*.36));return add(p,(i-1.5)*.49*v,.13*Math.sin(pi*v),0);
  },.035,i%2?'#7dce42':'#c3ef77',.86*(1-age),59,13);
 }
}
function hedgehog(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const v=a.variant(),hands=v===4?['L','R']:[v%2===0?'L':'R'],k=env(t,.26,.38,.56,.73);
  for(const side of hands){
   const H=u=>a.fist(Math.max(.23,t-.14*(1-u)),side),d=side==='L'?-1:1;
   sheet(u=>{const [p,q]=H(u),b=Math.sin(pi*u);return [mix(p,q,.38),add(q,d*.23*b,.12*b,-.20*b)];},'#e8c588',.91*k,60,.13);
  }
  const h=a.contact(),age=h?(t-h.time)/.31:-1;
  if(age>=0&&age<1)for(let j=0;j<(small?5:9);j++){
   const th=j*2.39,p=h.point,r=.13+.63*age;
   line(v=>add(p,r*v*Math.cos(th),.42*Math.sin(pi*v)*age-.16*v,r*v*Math.sin(th)),.023,'#ffecbb',.86*(1-age),60,8);
  }
  return;
 }
 const launch=.71;
 const shots=a.spraySockets(launch).shots;
 const active=shots.map(s=>({s,u:(t-launch-s.delay)/s.duration})).filter(x=>x.u>=0&&x.u<1);
 for(const {s,u} of active.sort((x,y)=>Number(y.s.aimed)-Number(x.s.aimed)).slice(0,small?8:15)){
  const k=env(u,0,.12,.87,1),p=v=>a.curve(s,Math.max(0,u-.25*(1-v)));
  sheet(v=>[p(v),add(p(v),.049*Math.sin(pi*v),.095*Math.sin(pi*v),-.025)],'#f1d29a',.95*k,60,.076,8);
 }
 for(const s of shots.filter(o=>o.aimed)){
  const u=(t-launch-s.delay-s.duration)/.23;
  if(u>=0&&u<1)for(let j=0;j<4;j++)line(v=>add(s.end,v*Math.cos(j*2.39)*u*.5,v*.32*Math.sin(pi*u),v*Math.sin(j*2.39)*u*.5),.029,'#ffe9b7',.90*(1-u),60,7);
 }
}
function ryaba(f,a,G){
 const {clip,t,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const release=a.release(),u=(t-release)/.36,P=a.origin(),z=Math.min(a.distance(),a.range),d=[0,.99,z];
  if(u>=0&&u<1){
   const at=v=>{const q=sat(u-.57*(1-v));return add(mix(P,d,q),0,.26*Math.sin(pi*q),0);};
   line(at,.030,'#ffedbc',.96,61);
   for(const side of [-1,1])sheet(v=>[at(v),add(at(v),side*(.14+.025*Math.cos(v*37))*Math.sin(pi*v),.10*Math.sin(pi*v),-.13*Math.sin(pi*v))],'#ffc85e',.89,61,.10);
  }
  const h=a.contact(),age=h?(t-h.time)/.26:-1;
  if(age>=0&&age<1)for(let i=0;i<5;i++){
   const th=i*2.39;line(v=>add(h.point,Math.cos(th)*age*v*.52,.24*Math.sin(pi*v)*age,Math.sin(th)*age*v*.52),.029,'#ffe7ac',.94*(1-age),61,8);
  }
  return;
 }
 for(const egg of a.simulate(t).eggs){
  const u=(t-egg.born-.85)/.48;if(u<-.26||u>=1)continue;
  const k=u<0?env(u,-.26,-.04,0,.1):1-u;
  for(let j=0;j<(small?4:8);j++){
   const th=j*2.39,r=.14+.46*Math.max(0,u),P=[egg.x,.35,egg.z];
   sheet(v=>{
    const p=add(P,r*v*Math.cos(th),.28*Math.sin(pi*v)+u*.42*v,r*v*Math.sin(th));
    return [p,add(p,.10*Math.sin(th)*Math.sin(pi*v),.10*Math.sin(pi*v),-.10*Math.cos(th)*Math.sin(pi*v))];
   },j%3?'#eba849':'#ffebc1',.84*k,62,.092,9);
  }
 }
}
function dereza(f,a,G){
 const {clip,t,duration,small,star}=f,{sheet,line}=G;
 if(clip==='attack'){
  const k=env(t/duration,.27,.39,.57,.72),P=v=>a.blade(Math.max(.22*duration,t-(1-v)*.14));
  for(const side of [-1,1])sheet(v=>{const {edge,heel}=P(v),w=Math.sin(pi*v);
   return side>0?[edge,mix(edge,heel,.63*w)]:[heel,add(heel,-.12*w,.12*w,-.19*w)];
  },side>0?'#fac879':'#ce6849',.91*k,63,.15);
  const h=a.contact(),u=h?(t-h.time)/.31:-1;
  if(u>=0&&u<1)for(let j=0;j<(small?4:7);j++){
   const th=j*2.39, r=.14+.73*u;line(v=>add(h.point,r*v*Math.cos(th),.33*Math.sin(pi*v)*u-.32*v*v*u,r*v*Math.sin(th)),.026,'#ffd9a1',.92*(1-u),63,8);
  }
  return;
 }
 const u=(t-a.aggroAt(0,0))/.48; if(!(u>=0&&u<1))return;
 const k=1-u, root=f.joint('Root')??[0,0,0],n=small?4:7;
 for(let j=0;j<n;j++){
  const th=(j-(n-1)/2)*.49,r=(.27+1.23*u)*(1+.12*(star-1));
  sheet(v=>{
   const x=r*v*Math.sin(th),z=r*v*Math.cos(th),h=.14+(.42+.23*Math.sin(j))*Math.sin(pi*v);
   return [add(root,x,h*k,z),add(root,x+.14*Math.sin(pi*v),.10,z-.14*Math.sin(pi*v))];
  },j%2?'#e26650':'#ad4642',.84*k,64,.10,13);
 }
}
function greywolf(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const {list,hit}=a.sampleAttack(), v=a.variant(), sliced=list.filter(o=>o.t<=t&&t-o.t<.15&&o.phase>=.34&&o.phase<=.68);
  const phase=a.attackPhase(t),k=env(phase,.32,.43,.58,.72);
  if(sliced.length>1&&k>.02)for(let j=0;j<(v===0?2:3);j++)sheet(u=>{
   const [p,q]=sliced[Math.round(u*(sliced.length-1))].pts,b=Math.sin(pi*u),s=j-1;
   return v===0?[j?q:p,add(j?q:p,0,(j?.16:-.12)*b,-.12*b)]:[add(p,s*.078,0,0),add(mix(q,p,.26),s*.098*b,-.14*b,-.18*b)];
  },j===1?'#91eac8':'#449f87',.96*k,65,.098);
  const age=hit?(t-hit.time)/.31:-1;
  if(age>=0&&age<1)for(let j=0;j<(small?4:8);j++){
   const p=hit.point,r=.13+.63*age,th=j*2.39;
   line(v=>add(p,Math.cos(th)*r*v,.21*Math.sin(pi*v)-.23*v*age,Math.sin(th)*r*v),.026,'#b3eed3',.93*(1-age),65,8);
  }
  return;
 }
 if(a.mode()==='pact'){
  const k=env(t,.55,.68,.78,1.24),p=f.joint('Root');
  if(p&&k>.023)for(let j=0;j<(small?5:9);j++)sheet(v=>{
   const th=j*2.39+.34*Math.sin(v*6+j),r=(.23+1.15*(1-k))*v;
   return [add(p,r*Math.cos(th),.065+.36*Math.sin(pi*v),r*Math.sin(th)),add(p,r*Math.cos(th+.20),.075+.13*Math.sin(pi*v),r*Math.sin(th+.20))];
  },'#565f86',.88*k,66,.095);
  return;
 }
 if(!a.contact())return;
 const k=env(t,.30,.42,.80,1.08);
 if(k>.015)for(const d of [-1,1])sheet(u=>{
  const {y,z}=a.leapCurve(Math.max(.32,Math.min(.82,t-(1-u)*.25))),w=Math.sin(pi*u),x=d*(.26+.26*w);
  return [[x,.33+y,z-.36],[x+d*.23*w,.31+y+.28*w,z-.52]];
 },d>0?'#377d78':'#7bc6c2',.90*k,65,.19);
}

function mavka(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const v=a.variant(),r=a.release(),end=r+.38;
  const src=a.source(r,v===1?'L':'R'),hit=a.contact(),goal=hit?.point??[0,1.04,Math.min(a.distance(),a.range)],u=(t-r)/.38;
  if(u>=0&&u<1)for(const d of [-1,1])sheet(k=>{
   const q=sat(u-.51*(1-k)),p=mix(src,goal,q),w=Math.sin(pi*k);
   p[0]+=.28*Math.sin(q*6+v)*Math.sin(pi*q);p[1]+=.32*Math.sin(pi*q);
   return [p,add(p,d*.29*w,.102*(1+.44*Math.sin(k*14))*w,-.15*w)];
  },d<0?'#50ae75':'#b8e595',.91,67,.11);
  const age=hit?(t-end)/.33:-1;
  if(age>=0&&age<1)for(let j=0;j<(small?4:7);j++){
   const th=j*2.39,R=(.14+.52*age);line(k=>add(goal,Math.cos(th)*R*k,.34*Math.sin(pi*k)*(1-age),Math.sin(th)*R*k),.023,'#dcf2a4',.89*(1-age),67,8);
  }
  return;
 }
 // Already-authored butterfly body remains; the illuminated leaves are only at its receiver.
 for(const e of a.events(t)){
  const u=(t-e.arrive)/.88,k=env(u,0,.13,.43,1);
  if(k<.02){
   if(t<e.protectUntil&&u>.52){
    const power=.53*smooth((e.protectUntil-t)/.24);
    for(const side of [-1,1])sheet(v=>{
     const h=Math.sin(pi*v),x=e.x+side*(.21+.18*h);
     return [[x,.18+.85*v,e.z],[x+side*.11*h,.22+.81*v,e.z+.09*h]];
    },'#74ba7f',power,67,.074,11);
   }
   continue;
  }
  const N=small?5:8;
  for(let j=0;j<N;j++)sheet(v=>{
   const th=j*tau/N+.17*u,r=(.12+.58*Math.sin(pi*v))*Math.sin(v*pi*.91);
   const p=[e.x+r*Math.cos(th),.055+.91*v*k,e.z+r*Math.sin(th)];
   return [p,add(p,-.13*Math.sin(th)*Math.sin(pi*v),.15*Math.sin(pi*v),.13*Math.cos(th)*Math.sin(pi*v))];
  },j%2?'#b8e679':'#59c982',.89*k,67,.14,13);
 }
}

function mykyta(f,a,G){
 const {t,clip,duration,small,star}=f,{sheet,line}=G, u=t/duration;
 const z=a.distance(),dest=[0,1.12,Math.min(7,z)],spell=a.spell();
 if(clip==='attack'){
  if(u>=.44&&u<.72){
   const q=(u-.44)/.28,src=a.launchPoint(.44),v=a.variant();
   const at=k=>{const h=sat(q-(1-k)*.51),p=mix(src,dest,h);return add(p,[.17,-.28,.06][v]*Math.sin(pi*h),[.18,.27,.12][v]*Math.sin(pi*h),0);};
   for(const d of [-1,1])sheet(k=>{
    const p=at(k),v=Math.sin(pi*k),w=1+.22*Math.sign(Math.cos(k*26));
    return [p,add(p,d*.16*v*w,.10*v*w,-.13*v)];
   },d<0?'#398f73':'#bcf3c2',.97,68,.13);
  }
  const hit=a.contact();
  if(hit){const r=(t-hit.time)/.28;if(r>=0&&r<1)for(let i=0;i<5;i++){
   const th=i*2.39;line(v=>add(hit.point,.58*r*v*Math.cos(th),.22*Math.sin(pi*v)-.24*r*v,.54*r*v*Math.sin(th)),.023,'#d4f7bd',(1-r)*.91,68,8);
  }}
  return;
 }
 if(z>7)return;
 if(u>=.14&&u<.39){
  const q=(u-.14)/.25,staff=a.staffTip();
  line(v=>{const p=mix(dest,staff,sat(q-(1-v)*.45));return add(p,0,.30*Math.sin(pi*v),0);},.029,'#ffd77d',.87,69);
 }
 for(const s of star===3?[.53,.82]:[.53]){
  const q=(u-s)/.15;if(q<0||q>=1)continue;
  const src=a.launchPoint(s), power=s>.8?.68:1;
  sheet(v=>{
   const h=sat(q-(1-v)*.46),p=mix(src,dest,h),b=Math.sin(pi*v);
   return [add(p,.076*Math.sin(h*21)*b,.10*b,0),add(p,.23*b,.42*b,-.08*b)];
  },spell.color,.95*power,68,.145);
  for(const side of [-1,1])line(v=>{
   const h=sat(q-(1-v)*.49),p=mix(src,dest,h),b=std(v),w=.28+.38*b;
   return add(p,side*Math.sin(h*8.9)*.22*b,w*b+.06,side*.13*b);
  },.035,side<0?'#d296df':'#f7d8b8',.82*power,69);
 }
}

function emelia(f,a,G){
 const {t,clip,duration,small}=f,{sheet,line}=G,u=t/duration,z=a.distance();
 if(clip==='attack'){
  const k=env(u,.26,.38,.55,.72);
  sheet(v=>{const [p,q]=a.bladeAt(u-.17*(1-v)),b=Math.sin(pi*v);return [mix(p,q,.50-.29*b),q];},'#c2d7e5',.97*k,70,.15);
  line(v=>a.bladeAt(u-.14*(1-v))[1],.030,'#ffefe1',.84*k,70);
  const h=a.meleeContact(z),r=h?(t-h.time)/.28:-1;
  if(r>=0&&r<1)for(let j=0;j<(small?4:7);j++){
   const th=j*2.39;line(v=>add(h.point,(.18+.48*r)*v*Math.cos(th),.39*Math.sin(pi*v)*(1-r),(.18+.48*r)*v*Math.sin(th)),.023,'#ffd7af',.86*(1-r),70,7);
  }
  return;
 }
 if(typeof window!=='undefined'&&window.forgeDotaStoveFire&&typeof backend!=='undefined'&&backend==='three')return;
 const fade=env(u,.24,.34,.72,.90);
 if(fade>.02)for(const d of [-1,1]){
  sheet(v=>{
   const p=a.stovePosition(Math.max(.24,u-(1-v)*.23),z),b=Math.sin(pi*v),x=d*(.36+.49*(1-v));
   return [[x,.047,p-.43],[x+d*.27*b,.14+.38*b,p-.58]];
  },d>0?'#fdaa63':'#b94526',.93*fade,71,.17);
  for(let j=0;j<(small?3:6);j++){
   let p=a.stovePosition(Math.max(.24,u-.04*j),z),k=(j+1)/(small?4:7);
   line(v=>[d*(.38+.23*k+.27*v),.05+.43*Math.sin(pi*v)*k,p-.53-v*.44],.033,'#ffbc67',.85*fade,71,7);
  }
 }
 if(u>=.72&&u<.99&&a.contact()){
  const r=(u-.72)/.27;
  for(let j=0;j<(small?5:9);j++){
   const th=j*2.39,R=.26+1.35*r;
   sheet(v=>[[R*v*Math.cos(th),.065+(.31+.11*(j%3))*Math.sin(pi*v)*(1-r),z+R*v*Math.sin(th)],[R*v*Math.cos(th+.20),.07,z+R*v*Math.sin(th+.20)]],j%3?'#eb6a38':'#ffb875',.93*(1-r),71,.14,11);
  }
 }
}

function pike(f,a,G){
 const {t,clip,duration,small}=f,{sheet,line}=G,u=t/duration,z=a.distance();
 const cast=clip==='cast', points=cast?a.chain(Math.min(7.5,z)):[[0,.99,Math.min(7.5,z)]];
 const start=cast?.30:.48, dt=cast?.62/points.length:.26,i=Math.floor((u-start)/dt);
 if(i>=0&&i<points.length){
  const from=i?points[i-1]:a.origin(start), to=points[i],w=sinPhase((u-start-i*dt)/dt);
  const q=sat((u-start-i*dt)/dt);
  for(const d of [-1,1])sheet(v=>{
   const h=sat(q-.6*(1-v)),p=mix(from,to,h),f0=Math.sin(pi*v),r=.13+.076*(jitter(v));
   return [p,add(p,d*r*f0,.16*f0,-.08*f0)];
  },d<0?'#8ac9f9':'#d5eaff',.82+.13*w,72,.086);
 }
 if(!a.active()||z>7.5)return;
 for(let j=Math.max(0,i-2);j<Math.min(points.length,i);j++){
  const age=(u-start-(j+1)*dt)/.11;if(age<0||age>=1)continue;
  const p=points[j];for(let k=0;k<(small?4:7);k++){
   const th=k*2.39,r=(.19+.57*age)*(1+(k%3)*.10);
   line(v=>add(p,Math.cos(th)*r*v,.13+.37*Math.abs(Math.sin(v*5.1))*age,Math.sin(th)*r*v),.029,'#a7e1fb',.91*(1-age),72,9);
  }
 }
}

const sinPhase=x=>Math.sin(pi*sat(x));
const jitter=x=>Math.sin(x*27)+.35*Math.cos(x*58);
function ivan(f,a,G){
 const {t,clip,duration,small,star}=f,{sheet,line}=G,u=t/duration;
 if(clip==='attack'){
  const k=env(u,.27,.39,.61,.77);
  sheet(v=>{const [p,q]=a.club(u-.15*(1-v)),w=Math.sin(pi*v);
   return [mix(p,q,.27+.43*(1-w)),add(q,0,-.17*w,.14*w)];
  },'#ce914f',.92*k,73,.145);
  const h=a.meleeContact(a.distance()),age=h?(t-h.time)/.31:-1;
  if(age>=0&&age<1)for(let j=0;j<(small?5:9);j++){
   const th=j*2.39,r=age*(.55+.11*(j%3)),p=h.point;
   line(v=>add(p,r*v*Math.cos(th),-.44*v+.49*age*Math.sin(pi*v),r*v*Math.sin(th)),.031,'#edc28a',.91*(1-age),73,8);
  }
  return;
 }
 for(const e of a.events()){
  const u=(t-e.time)/.58,k=env(u,0,.09,.36,1);if(k<.022)continue;
  for(let j=0;j<(small?5:9);j++){
   const th=j*2.399+e.index*.67,s=j%3, p=[e.point[0],.042,e.point[2]];
   sheet(v=>{
    const d=(.14+.59*Math.sin(pi*v))*(.60+.49*u),angle=th+v*.54*Math.sin(t*7+j);
    const h=(.38+.09*star+.18*s)*Math.sin(pi*v)+v*(.83+.24*s);
    return [add(p,Math.cos(angle)*d,h*k,Math.sin(angle)*d),add(p,Math.cos(angle+.39)*d,h*k*.72,Math.sin(angle+.39)*d)];
   },j%2?'#f47a37':'#ffb74c',.97*k,74,.15);
  }
 }
}
function sivka(f,a,G){
 const {t,clip,small,star}=f,{sheet,line}=G;
 const foam='#acfff7',cold='#25cfd9',deep='#176197',gold='#ffc165';
 // A hot edge rides the pressure front. Sparks move independently once detached.
 function burst(p,age,power,bash){
  const u=age/(bash?.51:.32);
  if(u<0||u>=1)return;
  const alpha=(1-u)**1.4,r=power*(.1+1.18*(1-(1-u)**3));
  for(const d of [-1,1]){
   const arc=v=>add(p,d*r*Math.sin(pi*v),r*(v-.5)*1.84,r*(.38+.49*Math.sin(pi*v))-.19);
   sheet(v=>{
    const b=Math.sin(pi*v),q=arc(v);
    return [q,add(q,-d*.22*b*power,-.11*b,-.47*b*power)];
   },d<0?deep:cold,.93*alpha,75.3,.22);
   line(arc,.065*power,foam,alpha,75);
  }
  for(let i=0;i<(small?4:bash?10:6);i++){
   const h=i*2.399+.3,dx=Math.sin(h),dy=Math.cos(h),z=.26+.19*(i%4);
   line(v=>{
    const s=r*(.48+.17*(i%3)+v*.52);
    return add(p,s*dx,s*dy+.19*u-.52*u*u,s*z);
   },(i%3?.064:.114)*power,i%3===0?gold:foam,alpha,75.3,7);
  }
  if(bash)for(const d of [-1,1]){
   sheet(v=>{
    const h=pi*v,b=Math.sin(h),q=[p[0]+d*r*Math.sin(h),.048,p[2]+r*Math.cos(h)];
    return [q,add(q,-d*.17*b,.49*b*(1-u)*(.7+.3*Math.sin(13*h)),.14*b)];
   },cold,.86*alpha,75.3,.14);
  }
 }
 if(clip==='attack'){
  const hit=a.contact(),phase=a.attackPhase(t);
  if(hit)burst(hit.point,t-hit.time,hit.type==='greaterBash'?1.16:.76,hit.type==='greaterBash');
  if(phase.drive<.015)return;
  for(const hoof of a.activeHooves()){
   const edge=v=>a.hoof(t-.164*(1-v),hoof),d=hoof.startsWith('FL')?-1:1;
   sheet(v=>{const p=edge(v),w=Math.sin(pi*v);return [p,add(p,d*.17*w,.25*w,-.24*w)]},cold,phase.drive,75.3,.17);
   line(edge,.073,foam,phase.drive,75);
  }
  return;
 }
 const events=a.events().filter(e=>e.time<=t).reverse();
 for(const h of events.slice(0,2)){
  const path=h.type==='pathBash';
  burst(h.point,t-h.time,path?.52:1.14+.055*star,!path);
 }
 const z=a.run(t),speed=sat(a.velocity(t)*.24),wind=env(t,.055,.32,.38,.68);
 const k=Math.max(speed,wind*.64);
 if(k<.016||!a.events().length)return;
 const length=.58+2.48*speed;
 for(const d of [-1,1]){
  const rail=v=>{
   const h=v*4.44-7*t+d*.52,b=Math.sin(pi*v);
   return [d*(.32+.34*b+.18*v+.09*Math.sin(h)),1.18+.45*Math.sin(h)*b+.28*v,z+.89-length*v];
  };
  sheet(v=>{
   const p=rail(v),w=Math.sin(pi*v)**.75;
   return [p,add(p,d*w*.11,-w*(.23+.085*star),-.26*w)];
  },d<0?deep:cold,.91*k,75.3,.21);
  line(rail,.046,foam,k,75);
  line(v=>add(rail(v),d*.064,-.33*Math.sin(pi*v),-.14),.026,gold,k*.81,75);
  if(speed>.04){
   sheet(v=>{
    const b=Math.sin(pi*v),p=[d*(.26+.54*v),.052,z+.19-length*v];
    return [p,add(p,d*.15*b,.39*b*(1-v),-.35*b)];
   },cold,speed*.86,75.3,.15);
   for(let j=0;j<(small?1:4);j++){
    const u=(t*2.7+j*.249)%1;
    line(v=>[d*(.53+.25*u),.22+j*.395+.16*u,z+.6-length*(u+.19*v)],.028,j===0?gold:foam,speed*Math.sin(pi*u),75.3,6);
   }
  }
 }
}

function snigur(f,a,G){
 const {t,clip,small,star}=f,{sheet,line}=G;
 if(clip==='attack'){
  const F=a.attackFlight(t);
  if(t>=F.rel&&t<F.end)for(const d of [-1,1])sheet(v=>{
   const q=sat(F.u-.48*(1-v)),p=F.arc(q),w=Math.sin(pi*v),edge=.11+.06*Math.floor((7*v)%2);
   return [p,add(p,d*w*edge,.12*w,-.08*w)];
  },d<0?'#c5ecff':'#8fc5ee',.94,76,.11);
  const age=(t-F.end)/.31;
  if(F.valid&&age>=0&&age<1)for(let j=0;j<(small?5:8);j++){
   const th=j*2.399,r=.17+.66*age;
   line(v=>add(F.dest,r*Math.cos(th)*v,.20+.34*Math.abs(Math.sin(v*5.))*(1-age),r*Math.sin(th)*v),.026,'#d7f5ff',.91*(1-age),76,7);
  }
  return;
 }
 const mouth=f.joint('Mouth'),p=env(t,.68,.85,1.31,1.63);
 if(mouth&&p>.02)for(const s of [-1,1]){
  const D=Math.min(2.15,Math.max(1.05,a.dist()*.82));
  sheet(v=>{
   const q=mix(mouth,[0,.28,D],v),e=Math.sin(pi*v),b=.17*Math.sin(v*10-t*16);
   return [add(q,s*.31*v,p*.21*e,0),add(q,s*(.26+.57*v)+.14*b,p*.43*e,.12*v)];
  },s===1?'#96d9f8':'#badff3',.75*p,77,.18);
 }
 if(typeof window!=='undefined'&&window.forgeDotaStoneFrost&&typeof backend!=='undefined'&&backend==='three')return;
 for(const e of a.events())if(e.type==='freeze'||e.type==='retaliate'){
  const u=(t-e.time)/.85,k=env(u,0,.12,.43,1);if(k<.02)continue;
  for(let j=0;j<(small?4:6);j++){
   const th=j*2.39,r=.28+.38*(j%3)/2,P=[e.point[0],.044,e.point[2]];
   sheet(v=>[add(P,r*v*Math.cos(th),k*(.68+.21*(j%3))*v,r*v*Math.sin(th)),add(P,r*v*Math.cos(th+.17),k*.54*v,r*v*Math.sin(th+.17))],'#a2dcfa',.87*k,76,.11,10);
  }
 }
}
function nesmiyanna(f,a,G){
 const {t,clip,small}=f,{sheet}=G;
 if(clip==='attack'){
  const F=a.flight(t);if(F.u<=0||F.u>=1)return;
  for(const d of [-1,1])sheet(v=>{
   const p=F.arc(sat(F.u-.52*(1-v))),e=Math.sin(pi*v);
   return [p,add(p,d*.26*e,.13*e*Math.sin(v*9+t*5),-.12*e)];
  },d<0?'#8a6caa':'#cf93c6',.92,78,.13);
  return;
 }
 const fronts=a.mode()==='q'?a.lamentFlights(t):[];
 for(const F of fronts)sheet(v=>{
  const p=F.arc(sat(F.u-.43*(1-v))),b=Math.sin(pi*v),r=.21+.11*Math.sin(13*v-t*9);
  return [add(p,-r*b,-.13*b,0),add(p,r*b,.24*b,0)];
 },'#9facf9',.86*F.scale,78,.16);
 if(a.mode()==='q')return;
 for(const e of a.spirits().filter(o=>t>=o.born&&t<o.home).slice(0,small?4:7)){
  const life=env(t,e.born,e.born+.1,e.home-.18,e.home),ret=t>e.hit;
  sheet(v=>{const P=a.ghostFlight(e,Math.max(e.born,t-(1-v)*.31)),w=Math.sin(pi*v);
   return [add(P,-.20*w,-.09*w,0),add(P,.24*w,.17*w,-.11*w)];
  },ret?'#93d3b9':'#8d9cda',.95*life,79,.16);
 }
 for(const e of a.events().filter(o=>o.type==='heal')){
  const u=(t-e.time)/.43,k=env(u,0,.18,.61,1);if(k<.02)continue;
  for(let j=0;j<3;j++)sheet(v=>{
   const th=j*tau/3,r=.37*Math.sin(pi*v),y=.81+v*.92;
   return [[r*Math.cos(th),y,r*Math.sin(th)],[r*Math.cos(th+.25),y+.08,r*Math.sin(th+.25)]];
  },'#a4e8bb',.86*k,79,.091,10);
 }
}
function sumy_twins(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='cast'){
  const p=f.joint('Sack',0,.08,.28),k=env(t,a.born-.34,a.born,a.born+.23,a.born+.75);
  if(p&&k>.02)for(const d of [-1,1])sheet(v=>{
   const h=Math.sin(pi*v),c=Math.sign(Math.cos(v*37));
   return [add(p,d*.11*v,.60*v*k,-.20*v),add(p,d*(.15+.44*h+.024*c),.62*v*k+.19*h,-.34*v)];
  },d<0?'#bf945c':'#82c4be',.90*k,80,.15);
 }
 for(const e of a.shots()){
  const end=a.impact(e.r,e.x),u=(t-e.r)/(end-e.r);
  if(u>=0&&u<1)for(const d of [-1,1])sheet(v=>{
   const q=Math.max(0,u-(1-v)*.48),p=a.flight(e,q,a.shotOrigin(e)),b=Math.sin(pi*v),w=e.echo?.21:.136;
   return [p,add(p,d*w*b,w*b*.73,-.17*b)];
  },e.echo?'#88d5cb':'#dfb16c',.92,e.echo?81:80,.13);
  const z=a.distance(),age=(t-end)/.26;
  if(a.active()&&z<=4&&age>=0&&age<1)for(let j=0;j<(small?3:6);j++){
   const th=j*2.39,d=.28+.54*age,p=[0,1.0,z];
   line(v=>add(p,d*v*Math.cos(th),.30*Math.sin(pi*v)*(1-age),d*v*Math.sin(th)),.023,e.echo?'#a2e3dd':'#ffe0a6',.87*(1-age),e.echo?81:80,7);
  }
 }
}
function silverhoof(f,a,G){
 const {t,clip,star,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const r=a.release(),end=a.hitTime(),u=(t-r)/(end-r);
  if(u>=0&&u<1)for(const d of [-1,1])sheet(v=>{
   const p=a.shot(Math.max(0,u-.53*(1-v))),r=Math.sin(pi*v), scallop=.12+.08*Math.abs(Math.sin(v*34));
   return [p,add(p,d*r*scallop,.17*r,-.14*r)];
  },d<0?'#99b6e4':'#e9f4ff',.93,82,.12);
  for(const e of a.events()){
   const u=(t-e.time)/.31;if(u<0||u>=1)continue;
   for(let j=0;j<(small?4:7);j++){
    const th=j*2.39,r=(.13+.64*u)*(.81+.08*(j%3));
    line(v=>add(e.point,r*v*Math.cos(th),.37*Math.sin(pi*v)*(1-u),r*v*Math.sin(th)),.025,'#d7efff',.89*(1-u),82,7);
   }
  }
  return;
 }
 if(a.mode()==='w'){
  const k=env(t,.53,.81,3.04,3.33);
  for(let i=0;i<5;i++){
   if(a.events().some(e=>e.i===i&&e.time<=t))continue;
   sheet(v=>{const p=a.spirit(i,Math.max(.52,t-.23*(1-v))),b=Math.sin(pi*v);
    return [p,add(p,.15*b,.18*b,-.10*b)];
   },i%2?'#bcebe8':'#b0a1ef',.87*k,82,.13);
  }
  return;
 }
 if(!a.valid())return;
 const mode=a.mode(),q=a.ally(t),p=f.joint('Body',0,.12,.51);
 const k=env(t,.52,.86,f.duration-.48,f.duration-.06)*(mode==='e'&&a.resonance(t)!=='active'?0:1);
 if(p&&k>.02)for(const d of [-1,1])sheet(v=>{
  const x=mix(p,q,v),b=Math.sin(pi*v),yaw=v*18-t*6+d*.7;
  return [add(x,d*b*.13*Math.cos(yaw),b*.24*Math.sin(yaw),0),add(x,d*b*.21*Math.cos(yaw),b*.24*Math.sin(yaw)+b*.14,0)];
 },mode==='e'?'#d9b477':'#a2d4eb',.88*k,83,.10);
 for(const e of a.events()){
  const u=(t-e.time)/.49,k=env(u,0,.13,.4,1);if(k<.02)continue;
  for(let j=0;j<4;j++)sheet(v=>{
   const th=j*2.39,r=.23+.22*std(v);
   return [add(e.point,r*Math.cos(th),-.45+.94*v,r*Math.sin(th)),add(e.point,r*Math.cos(th+.37),-.40+.89*v,r*Math.sin(th+.37))];
  },e.type==='heal'?'#a1ebbd':e.type==='buff'?'#e4c078':'#c6ebff',.84*k,83,.103);
 }
}
const std=v=>Math.sin(pi*v);

function humpback(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const u=(t-a.release())/(a.hitTime()-a.release());
  if(u>=0&&u<1)for(const d of [-1,1])sheet(v=>{
   const p=a.shot(Math.max(0,u-.58*(1-v))),w=Math.sin(pi*v);
   return [p,add(p,d*w*(.23+.065*jitter(v)),.18*w,-.19*w)];
  },d<0?'#f68b45':'#ffe6a1',.94,84,.125);
 }else if(a.mode()==='q'){
  for(const horse of a.herd(t)){
   const k=horse.alpha;
   if(k>.016)for(const d of [-1,1])sheet(v=>{
    const f0=a.herd(t-(1-v)*.26).find(x=>x.i===horse.i)??horse;
    const w=std(v),x=f0.x+d*.15;
    return [[x,.22+f0.y+.17*w,f0.z-.40],[x+d*.37*w,.26+f0.y+.57*w,f0.z-.53]];
   },d<0?'#d57f5a':'#ffe3a1',.89*k,84,.15);
  }
 }else{
  for(const e of a.manaEvents()){
   const q=(t-e.time+.38)/.38;
   if(q<0||q>=1)continue;
   const src=a.source(e.time-.38);
   sheet(v=>{const r=sat(q-(1-v)*.49),p=mix(src,e.point,r),w=std(v);
    return [add(p,-.13*w,.36*std(r),0),add(p,.13*w,.36*std(r)+.14*w,0)];
   },'#83d0f9',.94,85,.11);
  }
 }
 for(const e of a.events()){
  const u=(t-e.time)/.38;if(u<0||u>=1)continue;
  for(let j=0;j<(small?4:7);j++){
   const th=j*2.399,r=(.16+.63*u);
   line(v=>add(e.point,r*v*Math.cos(th),.41*std(v)*(1-u),r*v*Math.sin(th)),.027,e.type==='mana'?'#a9ecff':'#ffce87',.89*(1-u),e.type==='mana'?85:84,8);
  }
 }
}

function tsarevich(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G, F=a.trailState(t);
 if(F?.alpha>.013){
  const at=v=>a.edge(Math.max(F.start,t-F.span*(1-v)));
  sheet(v=>{const [p,q]=at(v),b=std(v);return [mix(p,q,.32+.43*(1-b)),add(q,0,.09*b,.04*b)];},clip==='cast'?'#e9a549':'#b7d0e6',.92*F.alpha,86,.19);
  line(v=>at(v)[1],.031,'#fff0c4',.89*F.alpha,86);
 }
 for(const h of a.events()){
  const u=(t-h.time)/(h.crit?.38:.30);if(u<0||u>=1)continue;
  for(let j=0;j<(small?4:7);j++){
   const th=j*2.39,r=(.17+.80*u)*(h.type==='cleave'?.7:1.04);
   line(v=>add(h.point,r*v*Math.cos(th),.42*std(v)*(1-u),r*v*Math.sin(th)),.027,h.type==='q'||h.crit?'#ffcd79':'#d7f0ff',.93*(1-u),86,8);
  }
 }
}
function vernyhora(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const B=a.beat(), k=env(t,B-.22,B-.12,B+.08,B+.28), hands=a.hands();
  if(k>.015)for(const hand of hands)sheet(v=>{
   const p=a.sample(Math.max(0,t-.16*(1-v)),[hand])[0],b=std(v),d=hand==='R'?1:-1;
   return [p,add(p,d*.31*b,.085*b,-.19*b)];
  },'#c98d76',.86*k,87,.16);
 }else{
  const k=env(t,1.42,1.58,2.01,2.17);
  if(k>.02)for(const d of [-1,1])sheet(v=>{
   const p=a.tossed(Math.max(1.42,t-.17*(1-v))),w=std(v);
   return [[p[0]+d*.14,p[1]+.65,p[2]],[p[0]+d*.41*w,p[1]+.51,p[2]-.16*w]];
  },'#c1a08f',.72*k,87,.13);
 }
 if(clip==='cast'&&typeof window!=='undefined'&&window.forgeDotaStoneFrost&&typeof backend!=='undefined'&&backend==='three')return;
 for(const e of a.events().filter(x=>x.type!=='grab')){
  const u=(t-e.time)/.50;if(u<0||u>=1)continue;
  const p=e.point,n=small?5:9;
  for(let j=0;j<n;j++){
   const th=j*2.39,R=(.20+1.12*u)*(clip==='cast'?1:.58);
   sheet(v=>{
    const x=R*v*Math.cos(th),z=R*v*Math.sin(th),y=.06+(e.type==='rockfall'?.92:.57)*(1-u)*std(v);
    return [add(p,x,y,z),add(p,x+.13*std(v),.04,z-.12*std(v))];
   },j%3?'#b09079':'#e6b07f',.91*(1-u),87,.10,9);
  }
 }
}
function vernedub(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 if(clip==='attack'){
  const beat=a.lashPeak(),k=env(t,beat-.26,beat-.08,beat+.12,beat+.32);
  if(k>.02)for(const hand of a.hands())sheet(v=>{
   const p=a.sample(Math.max(0,t-.20*(1-v)),[hand])[0],b=std(v),d=hand==='R'?1:-1;
   return [p,add(p,d*.28*b,.24*b,-.18*b)];
  },'#94be69',.95*k,88,.13);
 }
 for(const e of a.events()){
  const duration=e.type==='root'?Math.min(.61,e.duration):.33,u=(t-e.time)/duration;
  if(u<0||u>=1)continue;
  for(let j=0;j<(small?4:7);j++){
   const r=.11+.69*u,th=j*2.399,p=e.point;
   sheet(v=>{
    const an=th+.29*Math.sin(v*7+j),y=e.type==='root'?.11+.35*std(v):.14+.27*std(v);
    return [add(p,r*v*Math.cos(an),y,r*v*Math.sin(an)),add(p,r*v*Math.cos(an+.24),y*.48,r*v*Math.sin(an+.24))];
   },e.type==='seed_heal'?'#a2eda0':j%2?'#8f7146':'#b4ce78',.90*(1-u),88,.10,10);
  }
 }
}
function krutivus(f,a,G){
 const {t,clip,star,small}=f,{sheet,line}=G;
 if(typeof window!=='undefined'&&window.forgeDotaRavage&&typeof backend!=='undefined'&&backend==='three')return;
 if(clip==='attack'){
  const peak=a.peak(),k=env(t,peak-.27,peak-.11,peak+.10,peak+.29);
  sheet(v=>{const p=a.sample(Math.max(0,t-.19*(1-v))),w=std(v);return [add(p,-.12*w,0,-.045*w),add(p,.35*w,.27*w,-.37*w)];},
   a.lashIndex()<0?'#a1e2e4':'#63ccdc',.98*k,89,.20);
  if(k>.024)line(v=>{const p=a.sample(Math.max(0,t-.17*(1-v))),w=std(v);return add(p,.31*w,.20*w,-.26*w);},.037,'#cffcf1',.84*k,89,13);
 }else if(clip==='cast'){
  const n=small?5:8+star;
  for(let j=0;j<n;j++){
   const F=a.abyssTentacle(j,n,t,star);if(F.a<.02)continue;
   sheet(v=>{
    const p=F.pts[Math.round(v*(F.pts.length-1))],w=std(v),th=j*tau/n+.3;
    return [add(p,-.09*Math.sin(th)*w,-.08*w,.09*Math.cos(th)*w),add(p,.31*Math.sin(th)*w,.12*w,-.31*Math.cos(th)*w)];
   },j%2?'#41b0c1':'#9ae6e1',.92*F.a,89,.19);
  }
 }
 for(const e of a.events()){
  const u=(t-e.time)/.40;if(u<0||u>=1)continue;
  for(let j=0;j<(small?3:6);j++){
   const th=j*2.39,r=.12+.62*u;
   line(v=>add(e.point,r*v*Math.cos(th),.40*std(v)*(1-u),r*v*Math.sin(th)),.031,'#b3f2ea',.93*(1-u),89,8);
  }
 }
}

function molfar(f,a,G){
 const {t,clip,small}=f,{sheet,line}=G;
 for(const q of a.shotVisuals(t).slice(0,small?5:11)){
  const pro=q.u;
  if(pro>=0&&pro<1)for(const d of [-1,1])sheet(v=>{
   const h=Math.max(0,pro-.48*(1-v)),p=q.curve(h),w=std(v);
   return [p,add(p,d*.14*w,.18*w+.04*Math.sin(v*17),-.13*w)];
  },clip==='attack'?'#af9be8':d>0?'#dfb675':'#74619a',.91*q.alpha,90,.12);
  const u=(t-q.end)/.23;
  if(q.valid&&u>=0&&u<1)for(let j=0;j<4;j++){
   const theta=j*2.39,r=(.15+.49*u);
   line(v=>add(q.b,r*v*Math.cos(theta),.19*std(v)-.21*v*u,r*v*Math.sin(theta)),.021,'#ddc1f1',.91*(1-u),90,8);
  }
 }
 if(clip==='cast')for(const ward of a.totems()){
  const u=(t-ward.born)/.47,k=env(u,0,.15,.44,1);if(k<.02)continue;
  for(const d of [-1,1])sheet(v=>{
   const b=std(v),x=ward.x+d*(.16+.28*b);
   return [[x,.045+.94*v*k,ward.z],[x+d*.24*b,.08+.63*v*k,ward.z+.16*b]];
  },d<0?'#625290':'#c5a669',.90*k,90,.12);
 }
}
const artists={kolobok,mouse,hare,frog,crayfish,goats,bull,fox,sirko,ramrider,ivasyk,duckhealer,domovyk,masha,hedgehog,ryaba,dereza,greywolf,mavka,mykyta,emelia,pike,ivan,sivka,snigur,nesmiyanna,sumy_twins,silverhoof,humpback,tsarevich,vernyhora,vernedub,krutivus,molfar};
export function rework(f,prior,budget,anchor){
 const render=artists[f.id];
 if(!render||!anchor||!['attack','cast'].includes(f.clip))return null;
 const geometry=make(f);
 render(f,anchor,geometry);
 // Replace the previous look rather than piling a new layer on top of it.
 // The adapter passes only status cues from the existing event engine.
 const retained=prior;
 return retained.concat(geometry.all.slice(0,Math.max(0,budget-retained.length)));
}
export function base(id,clip,input){
 if(!['attack','cast'].includes(clip))return input;
 switch(id){
  case 'kolobok': case 'domovyk': return [];
  case 'hedgehog': case 'ryaba': case 'dereza': return input.filter(o=>o.smoke);
  case 'masha': return input.filter(o=>o.smoke||o.kind==='ground');
  case 'mavka': return clip==='cast'?input.filter(o=>o.healScope==='flight'||o.healScope==='target'&&o.kind!=='ring'&&o.kind!=='glow'&&o.w===.026):[];
  case 'greywolf': return input.filter(o=>o.smoke||['#f1bb74','#b46e3d','#c4a26b'].includes(o.col));
  case 'mykyta': case 'emelia': case 'ivan': case 'pike': return input.filter(o=>o.smoke);
  case 'sivka': case 'snigur': case 'nesmiyanna': case 'sumy_twins': return input.filter(o=>o.smoke);
  case 'silverhoof': case 'humpback': case 'tsarevich': case 'vernyhora': case 'vernedub': case 'krutivus': case 'molfar': return input.filter(o=>o.smoke);
  case 'mouse': return clip==='attack'?input.filter(o=>o.smoke):input.filter(o=>o.kind==='glow'&&o.r<.24||o.smoke);
  case 'hare': return input.filter(o=>o.smoke||o.kind==='glow'&&o.r<.18);
  case 'frog': return input.filter(o=>o.kind==='glow'&&o.r<.21);
  case 'bull': return clip==='attack'?input.filter(o=>o.smoke):input.filter(o=>o.kind==='glow'&&o.r<.22||o.smoke);
  case 'fox': case 'sirko': case 'ramrider': case 'ivasyk': case 'duckhealer': return input.filter(o=>o.smoke||o.kind==='glow'&&o.r<.16);
  case 'crayfish': return input.filter(o=>o.smoke||['#9edf54','#e8ffb7','#64a82c','#d4ff83','#8edb38','#c7ff70','#79bf31','#567f25','#426d22','#aff355','#bcff56'].includes(o.col));
  case 'goats': return input.filter(o=>o.smoke||o.kind==='glow'&&o.r<.2);
  default: return input;
 }
}
if(typeof window!=='undefined')window.forgeRosterRework=Object.freeze({rework,base,ids:Object.keys(artists)});
