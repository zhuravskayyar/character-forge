/* CHEES · Пан Коцький R3.1 · ported from approved standalone R3.1 snapshot.
 * Includes baseball pitching, paw projectile, restored VFX, sculpted anatomy.
 * Load after studio-ui.js. Only the kotsky hero is changed.
 */
;(function installKotskyR26(){
'use strict';
const H='kotsky',m=MODELS[H],d=info[H],PI=Math.PI,TAU=2*PI,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},E=(t,a,b)=>S((t-a)/(b-a)),bell=(t,a,b,c)=>E(t,a,b)*(1-E(t,b,c)),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),mix=(a,b,u)=>add(a,mul(sub(b,a),u)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),path=(f,n=16)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink='#201725',wine='#512035',red='#a7384d',gold='#c89d60',cream='#e7d4be',purple='#a64cce',magenta='#ef6d91',hot='#ffe3cd',smoke='#503344',dark='#381528';
// Keep the folk cat, not a copy of the Dota model. New silhouette: three-piece mantle, soul brooch and claw gloves.
m.parts=m.parts.filter(p=>p.j!=='Saber');
function B(j,c,s,col,st=[1,3],em=0){m.parts.push({n:'R25_'+j+'_'+m.parts.length,j,c,s,col,st,em})}
function J(n,p,t){m.joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});m.baseEuler[n]=[0,0,0]}
for(let p of m.parts){if(p.j==='Cape'||p.j==='CapeMid'||p.j==='CapeEnd'){if(p.col==='#651a2b')p.col=wine;else if(p.col==='#a63243')p.col='#70253c'}if(p.j.startsWith('Eye')&&['#5b812c','#93bc41'].includes(p.col)){p.col=p.col==='#5b812c'?'#ca6e42':'#f7b76b';p.em=.18}}
for(let s of [-1,1]){let k=s<0?'L':'R';
 J('Mantle'+k,'Body',[s*.30,.49,-.13]);for(let row=0;row<8;row++){let u=row/7;for(let i=0;i<5;i++){let v=i/4;B('Mantle'+k,[s*(.035+.13*v+.08*u),-.03-.075*u,-.09-.13*u+.045*v],[.055,.084,.085],(row+i)%3===0?red:ink,[1,3]);if(i===4)B('Mantle'+k,[s*(.035+.13*v+.08*u),-.03-.075*u,-.055-.13*u+.045*v],[.026,.082,.026],gold,[2,3]);}}
 for(let i=0;i<7;i++){let u=i/6;B('Body',[s*(.21+.18*u),.49+.15*Math.sin(PI*u),.10-.13*u],[.075,.07,.17],i%2?wine:ink,[2,3]);B('Body',[s*(.21+.18*u),.53+.15*Math.sin(PI*u),.12-.13*u],[.052,.035,.15],gold,[3,3]);}
 for(let i=0;i<6;i++){let u=i/5;B('Elbow'+k,[s*.108,-.035-.043*i,.04],[.04,.049,.17],i%2?wine:ink,[1,3]);B('Elbow'+k,[s*.122,-.035-.043*i,.105],[.023,.037,.04],gold,[2,3]);}
 for(let i=0;i<3;i++){let x=(i-1)*.059;for(let j=0;j<4;j++){let u=j/3;B('Hand'+k,[x,-.06-.065*u,.11+.045*u],[.044-.023*u,.069,.043-.021*u],j===3?cream:'#d4b8a7',[1,3]);if(j>1)B('Hand'+k,[x,-.06-.065*u,.137+.045*u],[.024,.045,.02],magenta,[3,3],.24)}}
 for(let i=0;i<5;i++){let u=i/4;B('Head',[s*(.27+.11*u),-.04-.035*u,.18-.075*u],[.065,.044,.08],i%2?'#878087':'#4b414e',[1,3]);}
 for(let i=0;i<7;i++){let u=i/6;B('Hat',[s*(.35+.10*u),.06+.13*u,-.10-.15*u],[.073,.052,.082],i%2?wine:ink,[3,3]);B('Hat',[s*(.35+.10*u),.09+.13*u,-.10-.15*u],[.048,.023,.062],gold,[3,3]);}
}
// An enamel medallion and visible socket on the chest: visual source of the radial release.
for(let i=0;i<16;i++){let a=i*TAU/16;B('Body',[.115*Math.cos(a),.31+.115*Math.sin(a),.29],[.045,.045,.046],gold,[1,3]);B('Body',[.145*Math.cos(a),.31+.145*Math.sin(a),.278],[.036,.036,.035],wine,[3,3]);}
B('Body',[0,.31,.315],[.155,.155,.035],dark);B('Body',[0,.31,.34],[.055,.105,.024],magenta,[1,3],.45);B('Body',[0,.31,.35],[.025,.06,.02],hot,[3,3],.65);
for(let s of [-1,1])for(let i=0;i<6;i++){let u=i/5;B('CapeEnd',[s*(.07+.065*i),-.22+.055*Math.sin(u*PI),-.095],[.047,.048,.025],gold,[3,3]);}
// Rank-specific cloak panels, collar and shoulder armor.
for(let p of m.parts){if(p.j==='Cape'||p.j==='CapeMid'||p.j==='CapeEnd'){p.s[0]*=1.16;p.c[0]*=1.16;}if(p.j==='BrowL'||p.j==='BrowR'){p.col='#40303d';p.s[1]*=1.18;}if(p.j==='Hat'&&p.st[0]===1){p.c[1]+=.025;}}
for(let side of [-1,1]){let k=side<0?'L':'R';for(let i=0;i<8;i++){let u=i/7;for(let j=0;j<4;j++){let v=j/3;B('Mantle'+k,[side*(.06+.19*u),.05+.035*Math.sin(u*PI)-.12*v,-.03-.055*v],[.066,.055,.075],(i+j)%3===0?red:ink,[2,3]);if(j===0)B('Mantle'+k,[side*(.06+.19*u),.082+.035*Math.sin(u*PI),-.035],[.055,.022,.052],gold,[2,3]);}}
 for(let i=0;i<7;i++){let u=i/6;B('CapeEnd',[side*(.30+.13*u),-.13-.13*u,-.065],[.085,.11,.08],u>.65?ink:wine,[3,3]);B('CapeEnd',[side*(.32+.13*u),-.15-.13*u,-.105],[.032,.085,.023],gold,[3,3]);}
 for(let i=0;i<5;i++){let u=i/4;B('Hat',[side*(.28+.07*u),.28+.15*u,-.11-.08*u],[.055,.095,.07],ink,[3,3]);B('Hat',[side*(.28+.07*u),.30+.15*u,-.065-.08*u],[.034,.055,.025],magenta,[3,3],.22);}}
for(let side of [-1,1]){for(let j=0;j<7;j++){let u=j/6;B('Body',[side*(.14+.16*u),.49+.21*(1-u),-.18-.08*u],[.073,.087,.10],ink,[3,3]);B('Body',[side*(.14+.16*u),.52+.21*(1-u),-.14-.08*u],[.058,.032,.06],gold,[3,3]);}let k=side<0?'L':'R';for(let j=0;j<6;j++){let u=j/5;B('Mantle'+k,[side*(.20+.13*u),-.03-.12*u,-.09-.065*u],[.083,.087,.13],wine,[3,3]);B('Mantle'+k,[side*(.235+.13*u),-.03-.12*u,-.04-.065*u],[.038,.057,.055],gold,[3,3]);}}
Object.assign(d,{role:'ranged',range:4, q:'Грізна слава',qt:'Випускає 6/8/10 тіньових хвиль у всі боки. Ворог може отримати декілька влучань, якщо перетинає кілька хвиль.',p:'Зловісна присутність',pt:'Власні підтверджені вбивства накопичують до 8 зарядів слави (авторська механіка CHEES). ★3 — вороги поруч втрачають броню, не ATK.',e2:'8 хвиль, розшита мантія та золоті наплічники.',e3:'10 хвиль, аура зниження броні в радіусі 2 клітин, корона мантії та розжарені кігті.',notes:'R2.6 · Shadow Fiend (Underlords). Збережено образ казкового кота, прибрано шаблю. Чотири магічні постріли, два варіанти підготовки Q, радіальні хвилі, власний лічильник слави. IK-обмеження рук, процедурні спектральні шейдери. Параметри стенду попередні; бойовий сервер не змінено.'});
Object.assign(m.meta,{version:'R2.9',weapon:'spectral_paw',archetype:'Shadow Fiend (Underlords)',range:4,deathEffect:'voxel_fracture_v1',skills:{q:{id:'shadow_glory',lines:[6,8,10]},p:{id:'dread_presence',maxStacks:8,armor:[0,0,8],radius:2}}});
let kills=0,cache=null,castVariant=0,collisionAudit=[];const V=()=>((attackIndex||0)%4+4)%4,throwHand=()=>V()%2===0?'R':'L',N=()=>[6,8,10][star-1],R=()=>4.6,release=()=>clip==='cast'?1.30:[.77,.84,.99,.88][V()],dist=()=>training.preset==='auto'?clip==='cast'?2.55:3.3:training.preset==='near'?1.65:training.preset==='far'?6.5:Number(training.distance)||3.3,D=()=>({idle:3.2,walk:.94,attack:1.92,cast:3.45,hit:.60,stun:1.65,knock:1.12,jump:1.1,victory:2.6,death:1.9})[clip]||1.2;
function ik(o,target,a,b,pole){let ax=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.004,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(ax,dot(pole,ax)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l)),normal:norm(cross(ax,p))}}
function frame(p,down,n){let y=mul(norm(down),-1),x=norm(sub(n,mul(y,dot(n,y)))),z=norm(cross(x,y));return [...x,0,...y,0,...z,0,...p,1]}
function pose(t,initial=false){let A=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*TAU,I=viewer.jidx,P=viewer.pose,W=viewer.W;for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}let rot=(n,x,y,z)=>{if(I[n]!==undefined)P[I[n]].r=[x,y,z]},wind=0,send=0,lean=2*Math.sin(a),yaw=3*Math.sin(a),roll=2*Math.sin(a),bob=.014*Math.sin(a),shift=0,z=0,v=V(),h=release();
 if(A==='attack'){
  // Pitcher-style weight shift: hips open slightly before the shoulder and hand follow.
  wind=E(t,.08,h-.30)*(1-E(t,h-.135,h+.02));
  send=bell(t,h-.12,h+.035,h+.46);
  let side=throwHand()==='L'?-1:1;
  lean=[-9,-12,-15,-7][v]*wind+[14,16,19,12][v]*send;
  yaw=side*([21,24,18,18][v]*wind-[11,13,10,9][v]*send);
  roll=side*([-5,-7,-6,-5][v]*wind+[6,8,7,5][v]*send);
  bob=-.040*wind-.045*send;shift=side*.055*wind;
  z=-.05*wind+.15*send;
}
 if(A==='cast'){wind=E(t,.10,.95)*(1-E(t,1.11,h+.03));send=bell(t,h-.08,h+.07,2.18);lean=(castVariant?-19:9)*wind-12*send;yaw=(castVariant?14:-7)*wind-5*send;roll=castVariant?5*wind:0;bob=-.14*wind+.095*send;z=-.08*wind+.045*send}
 if(A==='walk'){lean=6;yaw=7*Math.sin(a);roll=4*Math.sin(a);bob=.02*Math.cos(a*2)}
 if(A==='hit'||A==='knock'){let f=Math.sin(PI*u);lean=-24*f;roll=10*f;z=-.14*f;bob=A==='knock'?.16*f:-.05*f}
 if(A==='stun'){lean=7*Math.sin(a);roll=12*Math.sin(a*2)}if(A==='jump'||A==='victory'){bob=.26*Math.sin(PI*u);lean=-9*Math.sin(PI*u)}
 if(!['jump','victory','knock','death'].includes(A))bob=Math.min(bob,.012-.055*send);P[I.Root].t=[shift,bob,z];rot('Body',lean,yaw,roll);rot('Head',-lean*.55,-yaw*.70,-roll*.50);rot('Jaw',A==='cast'?22*send+7*wind:6*send,0,0);rot('Hat',-4*wind+7*send,0,-9+3*Math.sin(a));rot('Feather',8*Math.sin(a-.5)+17*send,4*Math.sin(a),-18-9*wind);rot('Cape',16+12*wind+27*send,5*Math.sin(a)+yaw*.25,0);rot('CapeMid',9+6*Math.sin(a-.6)+15*send,yaw*.15,0);rot('CapeEnd',8+5*Math.sin(a-1)+10*send,0,0);
 for(let k of ['L','R']){let s=k==='L'?-1:1;rot('Mantle'+k,9*wind+17*send,0,s*(6+12*send));rot('Ear'+k,0,0,-s*(16+5*wind));rot('Brow'+k,0,s*13,s*(12+12*wind));}for(let i=0;i<6;i++)rot('Tail'+i,i===0?35+5*Math.sin(a):i>2?-21:-12,7*Math.sin(a-i*.45)+yaw*.2,0);
 if(A==='death'){rot('Root',0,0,-67*S(u*3));viewer._fk(0);return}
 viewer._fk(0);let bm=W[I.Body],root=W[I.Root];collisionAudit=[];for(let k of ['L','R']){let s=k==='L'?-1:1,rest=[s*.65,-.075,.30],p=rest;
 if(A==='attack'){
   if(k===throwHand()){
     // TRUE OVERHAND PITCH. The wrist stays beside/in front of the ear (local z>0),
     // the elbow stays outside the torso; no arm is ever folded behind the spine.
     // Four variants: quick overhand, mirrored overhand, high pitch, low overhand.
     let setup=[[s*.66,.25,.27],[s*.68,.27,.26],[s*.67,.31,.27],[s*.68,.20,.28]][v];
     let cock=[[s*.79,.44,.22],[s*.81,.47,.23],[s*.76,.53,.22],[s*.82,.38,.24]][v];
     let drive=[[s*.76,.41,.34],[s*.77,.44,.35],[s*.71,.49,.36],[s*.78,.34,.36]][v];
     let out=[[s*.44,.32,.58],[s*.46,.35,.57],[s*.43,.39,.57],[s*.48,.24,.57]][v];
     let follow=[[s*.30,.12,.51],[s*.31,.16,.49],[s*.29,.18,.50],[s*.32,.06,.49]][v];
     let frames=[[0,rest],[.08,rest],[h-.40,setup],[h-.23,cock],[h-.12,drive],[h,out],[h+.12,follow],[h+.36,[s*.49,-.02,.37]],[h+.68,rest],[D(),rest]];
     for(let j=1;j<frames.length;j++)if(t<=frames[j][0]){
       let [a0,p0]=frames[j-1],[a1,p1]=frames[j];p=mix(p0,p1,E(t,a0,a1));break;
     }
   }else{
     // Guide hand stays in front of the chest and never performs a second throw.
     p=mix(rest,[s*.66,-.045,.34],.38*wind+.10*send);
   }
 }
 if(A==='cast'){let gather=castVariant?[s*.43,.12,.58]:[s*.57,.025,.46],spread=castVariant?[s*.78,.29,.34]:[s*.87,.17,.27];p=mix(mix(rest,gather,wind),spread,send)}if(A==='walk')p[2]+=.11*Math.sin(a)*s;if(A==='hit'||A==='knock')p=mix(p,[s*.62,.06,.37],Math.sin(PI*u));
 let o=[s*.37,.39,0],best=null; // constrained wrist search in the body's local frame
 const boxDistance=(p,lo,hi)=>Math.hypot(...p.map((x,i)=>Math.max(lo[i]-x,0,x-hi[i])));
 // Proxies exclude the intentional shoulder seam. Check the forearm, hand and separated opposing hand lanes.
 function clearance(arm){let result=10;for(let i=0;i<=7;i++){let q=mix(arm.mid,arm.end,i/7);let rad=i===7?.23:.16;let width=i===7?.39:.32;result=Math.min(result,boxDistance(q,[-width,-.37,-.29],[width,.46,.29])-rad,boxDistance(q,[-.45,.49,-.28],[.45,.94,.46])-rad);if(i>2)result=Math.min(result,s*q[0]-.18);if(i>0)result=Math.min(result,boxDistance(q,[s<0?-.69:.29,.27,-.38],[s<0?-.29:.69,.66,-.10])-rad)}return result}
 if(A==='attack'){
   // Fixed outward/forward elbow pole for every animation frame. A per-frame search
   // previously chose a different pole and visibly inverted the shoulder/elbow.
   const a=ik(o,p,.34,.31,[s*1.10,.31,.36]);
   best={a,gap:clearance(a),score:0};
 }else{
   for(let j=0;j<10;j++){
     let target=[p[0]+s*.035*j,p[1]-.018*j,p[2]+.025*j];
     for(let pole of [[s*.95,-.65,.55],[s*.95,-.3,.80],[s*.9,-.85,.20]]){
       let a=ik(o,target,.34,.31,pole),gap=clearance(a),score=Math.min(gap,.045)-.003*j;
       if(!best||score>best.score)best={a,gap,score};
       if(gap>=.025&&j===0)break;
     }
     if(best.gap>=.025)break;
   }
 }
 let arm=best.a,world=q=>vfxPoint(bm,...q),sh=world(o),el=world(arm.mid),hand=world(arm.end),normal=norm(sub(world(arm.normal),world([0,0,0])));W[I['Arm'+k]]=frame(sh,sub(el,sh),normal);W[I['Elbow'+k]]=frame(el,sub(hand,el),normal);
 // Palm follows the actual forearm, with independent controlled wrist turn; no detached wrist.
 let palmDir=norm(mix(norm(sub(hand,el)),norm(sub(world([s*.07,-.12,.75]),world([0,0,0]))),.45*send+(A==='attack'?0:.22*wind))),palmNormal=norm(cross(palmDir,normal));W[I['Hand'+k]]=frame(hand,palmDir,normal);collisionAudit.push({k,gap:best.gap,elbowGap:Math.hypot(...sub(vfxPoint(W[I['Elbow'+k]],0,-.31,0),hand)),side:s*arm.end[0]});if(k==='R')W[I.Saber]=W[I.HandR].slice();
 let hip=vfxPoint(root,s*.20,.52,.025),foot=[s*(.23+.065*send),.10, .035+s*.055*send],ph=(u+(s<0?0:.5))%1;if(A==='attack'){
   // Pitching stride: opposite foot plants before the release, then returns.
   let lead=k!==throwHand(),plant=E(t,.16,h-.18)*(1-E(t,h+.28,h+.68));
   foot[2]+=(lead?.18:.04)*plant;
   if(lead)foot[1]+=.027*bell(t,.17,.27,h-.15);
 }
 if(A==='walk'){let sw=ph>.58,q=sw?(ph-.58)/.42:ph/.58;foot[2]=sw?-.14+.28*S(q):.14-.28*q;foot[1]+=sw?.11*Math.sin(PI*q):0}if(A==='jump'||A==='victory'||A==='knock')foot[1]+=Math.max(0,bob);let leg=ik(hip,foot,.23,.23,[s*.08,0,1]);W[I['Hip'+k]]=frame(hip,sub(leg.mid,hip),leg.normal);W[I['Knee'+k]]=frame(leg.mid,sub(leg.end,leg.mid),leg.normal);W[I['Foot'+k]]=mvTRS(leg.end,mvQeuler(0,s*9,0));}
}
function socket(k){return vfxPoint(viewer.W[viewer.jidx['Hand'+k]],0,-.10,.15)}
let swingCache=null;
function swingTrail(k,t){let key=[star,V(),dist()].join('/');if(swingCache?.viewer!==viewer||swingCache.key!==key){let W=viewer.W,P=viewer.pose,audit=collisionAudit;let poses=[];viewer.W=[];viewer.pose=viewer._emptyPose();try{for(let i=0;i<=Math.ceil(D()*60);i++){pose(Math.min(D(),i/60));poses.push({L:socket('L'),R:socket('R')})}}finally{viewer.W=W;viewer.pose=P;collisionAudit=audit}swingCache={viewer,key,poses}}
 return path(u=>{let f=Math.max(0,Math.min(swingCache.poses.length-1,(t-.18*(1-u))*60)),j=Math.floor(f),p=swingCache.poses[j][k],q=swingCache.poses[Math.min(swingCache.poses.length-1,j+1)][k];return mix(p,q,f-j)},16)}
function origin(){let key=[star,clip,V(),dist()].join('/');if(cache?.key===key&&cache.viewer===viewer)return cache.p;let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();let p,hands,audit=collisionAudit;try{pose(release());hands={L:socket('L'),R:socket('R')};p=hands[throwHand()]}finally{viewer.W=W;viewer.pose=P;collisionAudit=audit}cache={key,viewer,p,hands};return p}
const flight=()=>.16+Math.min(dist(),4.2)*.095,goal=()=>[0,1.03,Math.min(dist(),4.2)],projectile=u=>{let p=mix(origin(),goal(),u);p[1]+=.11*Math.sin(PI*u);return p};
// R2.8: a single coherent ghost paw, physically shaped rather than three separate bolts.
// The palm points along the actual velocity and has four hooked fingertips.
function pawPose(u){u=C(u);let p=projectile(u),v=norm(sub(projectile(Math.min(1,u+.005)),projectile(Math.max(0,u-.005)))),x=norm(cross([0,1,0],v)),y=norm(cross(v,x)),scale=1.10+.10*(star-1),roll=.19*Math.sin(u*PI)*Math.sin(u*5.5),xx=add(mul(x,Math.cos(roll)),mul(y,Math.sin(roll))),yy=add(mul(y,Math.cos(roll)),mul(x,-Math.sin(roll))),mat=[...xx,0,...yy,0,...v,0,...p,1];return {p,mat,scale,q:mvMatQuat(mat),at:q=>vfxPoint(mat,...mul(q,scale))}}
function pawDigits(){return [{x:-.177,z:.085,h:.135},{x:-.062,z:.15,h:.17},{x:.062,z:.15,h:.17},{x:.177,z:.085,h:.135}]}

function targets(){let z=dist();return clip==='cast'?[[0,z],[-.85,z+.25],[.85,z+.25],[0,-z*.82],[-z*.86,0],[z*.86,0]]:[[0,z]]}
function rays(){return Array.from({length:N()},(_,i)=>({i,a:TAU*i/N()}))}
function events(){if(clip==='attack'){return [{type:'launch',time:release(),point:origin()},...(dist()<=4.2?[{type:'hit',time:release()+flight(),point:goal()}]:[])]}if(clip!=='cast')return[];let es=rays().map(r=>({type:'wave',time:release(),index:r.i,angle:r.a}));for(let [i,[x,z]] of targets().entries())for(let r of rays()){let along=x*Math.sin(r.a)+z*Math.cos(r.a),perp=Math.abs(x*Math.cos(r.a)-z*Math.sin(r.a));if(along>=0&&along<=R()&&perp<=.38+.10*along)es.push({type:'wave_hit',target:i,index:r.i,time:release()+along/6.4,point:[x,.88,z]})}return es.sort((a,b)=>a.time-b.time)}
function affected(){return star===3?targets().filter(p=>Math.hypot(...p)<=2).map(p=>[p[0],1.15,p[1]]):[]}
function contact(){return training.enabled?events().find(e=>e.type==='hit'||e.type==='wave_hit')||null:null}
function paint(f){const {t,clip,star,small,joint,ribbon,glow,ground}=f;let count=0,max=small?25:47;const G=(p,r,c,a,sm=false)=>{if(p&&a>.01&&count++<max)glow(p,r,c,a,sm)},L=(p,w,c,a,sm=false)=>{if(a>.01&&count++<max)ribbon(p,w,c,a,sm)},F=(p,x,z,c,a)=>{if(a>.01&&count++<max)ground(p,x,z,c,a)};
 if(clip==='attack'){let h=release(),charge=bell(t,.09,h-.12,h),hands=[throwHand()];for(let k of hands){let p=joint('Hand'+k,0,-.10,.15);if(p&&charge>.01){G(p,.21,smoke,.65*charge,true);G(p,.11,magenta,.82*charge);L(path(u=>[p[0]+.13*Math.cos(u*TAU+t*9),p[1]+.11*Math.sin(u*TAU+t*9),p[2]-.1+.22*u],14),.045,purple,.83*charge)}}let swing=bell(t,h-.25,h-.02,h+.23);if(swing>.01){for(let k of hands){let pts=swingTrail(k,t);L(pts,.23,smoke,.58*swing,true);L(pts,.09,magenta,.92*swing);L(pts.map(p=>[p[0],p[1]+.045,p[2]]),.028,hot,.8*swing)}}let u=(t-h)/flight();if(u>=0&&u<1){let pose=pawPose(u),p=pose.p;
  // Four tapered, twisting ghost wakes, with a dark core and a hot edge. No generic ball.
  for(let j=0;j<4;j++){let off=(j-1.5)*.11;let trail=path(k=>{let age=(1-k)*.25,pp=pawPose(Math.max(0,u-age));return pp.at([off*(.45+.7*k)+.055*Math.sin(k*9+t*16+j)*Math.sin(PI*k),.04*Math.sin(k*5+j),-.15-.22*(1-k)])},18);L(trail,.14,smoke,.58,true);L(trail,.038,j%2?purple:red,.64);if(!small)L(trail,.012,magenta,.48)}
  G(p,.23,purple,.25);for(let d of pawDigits()){let tip=pose.at([d.x,.045,d.z+d.h]);G(tip,.07,magenta,.7)}
  // The projectile is fully detached at release; no line back to either hand.
 }let hit=events().find(e=>e.type==='hit');if(hit&&t>=hit.time&&t<hit.time+.48){let a=(t-hit.time)/.48,p=hit.point;G(p,.28+.36*a,smoke,.68*(1-a),true);G(p,.12+.17*a,magenta,.87*(1-a));for(let k=0;k<4;k++){let x=(k-1.5)*(.11+.12*a);L(path(s=>[p[0]+x+.08*Math.sin(PI*s),p[1]-.23+.48*s,p[2]-.08-.07*Math.sin(PI*s)],12),.072*(1-a*.5),magenta,.9*(1-a));L(path(s=>[p[0]+x+.08*Math.sin(PI*s),p[1]-.23+.48*s,p[2]-.085-.07*Math.sin(PI*s)],12),.019,hot,.9*(1-a))}}return}
 if(clip!=='cast')return;let h=release(),age=t-h,charge=E(t,.10,.91)*(1-E(t,1.16,h+.045)),p=joint('Body',0,.31,.35);if(!p)return;
 if(charge>.01){G(p,.44,smoke,.64*charge,true);G(p,.18,magenta,.90*charge);G(p,.073,hot,.90*charge);
 for(let side of ['L','R']){let hand=joint('Hand'+side,0,-.10,.15);if(!hand)continue;G(hand,.27,purple,.82*charge);G(hand,.10,hot,.83*charge);L(path(u=>{let q=mix(hand,p,u),r=.14*Math.sin(PI*u);return[q[0]+r*Math.sin(u*TAU*2-t*12),q[1]+r*Math.cos(u*TAU*2-t*12),q[2]+.10*Math.sin(PI*u)]},20),.10,magenta,.87*charge)}
 for(let i=0;i<(small?3:6);i++){let a=i*TAU/(small?3:6)+t*3;L(path(u=>{let r=(1.15-.89*u)*(1-.24*charge);return[p[0]+r*Math.cos(a+u*2.7),.12+(p[1]-.12)*u+.28*Math.sin(PI*u),p[2]+r*Math.sin(a+u*2.7)]},20),.105,purple,.82*charge)}
 }
 if(age>=0&&age<1.26){let a=1-E(age,.68,1.26),rad=Math.min(R(),age*6.4);if(age<.36){let a=1-E(age,.03,.36);G(p,.38+age*.9,magenta,.82*a);G(p,.16+age*.2,hot,.93*a);F([0,.045,0],.25+age*6,.25+age*6,purple,.43*a)}
 // Each ray is a broad, torn spectral wake with a hot spine and asymmetric turbulent edges.
 for(let r of rays()){let q=r.a;const pt=(u,off=0)=>{let l=Math.max(.08,rad-(1.4+.50*age)*(1-u)),y=.08+(.22+.55*u+.24*Math.sin(PI*u))*(1-E(age,.76,1.26));let side=off+.16*Math.sin(u*PI)*Math.sin(age*15+q*4);return[Math.sin(q)*l+Math.cos(q)*side,y,Math.cos(q)*l-Math.sin(q)*side]};L(path(u=>pt(u),20),.60,smoke,.76*a,true);L(path(u=>pt(u),20),.24,purple,.93*a);if(!small)L(path(u=>pt(u,.03),20),.055,hot,.86*a);if(!small&&r.i%2===0)L(path(u=>pt(u,.28*Math.sin(PI*u)),16),.09,magenta,.69*a);}
 }
 for(let e of events().filter(e=>e.type==='wave_hit'&&t>=e.time&&t<e.time+.48)){let u=(t-e.time)/.48,p=e.point;G(p,.21+.39*u,magenta,.77*(1-u));}

}
window.forgeVfxV2.replace(H,paint);
// Physical spectral masks, visible also on the fallback renderer. The wave head and trailing torn veil move together.
function physical(){let out=[],put=(p,s,col,em=0,rot=null)=>out.push({p,s:Math.max(...s),scale:s,col,em,rot,forgeSolid:true});if(clip==='death')return out;
 if(training.enabled){for(let [i,[x,z]] of targets().entries()){let a=affected().some(p=>p[0]===x&&p[2]===z),hit=events().some(e=>(e.target===i||clip==='attack'&&e.type==='hit')&&clock>=e.time&&clock<e.time+.20);for(let [p,s,c] of [[[x,.08,z],[.55,.16,.50],'#39413b'],[[x,.47,z],[.19,.62,.20],'#72553d'],[[x,1.02,z],[.52,.68,.34],a?'#885466':'#a17a53'],[[x,1.53,z],[.34,.36,.33],hit?magenta:'#c8ab80']])put(p,s,c,hit?.15:0);if(a){for(let j=0;j<2;j++)for(let side of [-1,1])put([x+side*.073,1.84+j*.10,z],[.15,.027,.035],magenta,.55,mvQeuler(0,0,side*27));}}}
 if(clip==='attack'){let u=(clock-release())/flight();if(u>=0&&u<1){let pose=pawPose(u),q=pose.q,B=(c,s,col,em=0)=>put(pose.at(c),mul(s,pose.scale),col,em,q);
  // Beveled solid spectral palm; four independent knuckles read clearly at board scale.
  for(let i=0;i<7;i++){let z=-.19+i*.045,w=[.14,.28,.37,.40,.39,.33,.23][i],h=.105+.055*Math.sin(i/6*PI);B([0,0,z],[w,h,.052],ink,.14);B([0,.045,z],[w*.84,.062,.047],wine,.26);B([0,.083,z],[w*.59,.022,.045],magenta,.43);}
  for(let d of pawDigits()){let side=Math.sign(d.x),w=.092;B([d.x,0,d.z],[w,.115,.105],dark,.26);B([d.x,.057,d.z],[w*.79,.036,.083],magenta,.56);for(let j=0;j<4;j++){let k=j/3,x=d.x+side*.022*k,z=d.z+.04+d.h*k,y=.012-.052*k*k;B([x,y,z],[w*(1-.64*k),.083*(1-.64*k),.051],j<2?wine:hot,.42+.45*k);}}
  // Tapered wrist and translucent-looking energy seams remain attached to the palm.
  for(let j=0;j<4;j++)B([0,.012,-.24-.045*j],[.15-.027*j,.075-.012*j,.053],j%2?purple:dark,.25+.12*j);
 }}
 if(clip==='cast'){let age=clock-release();if(age>=.035&&age<1.20){let radius=Math.min(R(),age*6.4),a=1-E(age,.69,1.20);for(let r of rays()){let x=Math.sin(r.a)*radius,z=Math.cos(r.a)*radius,y=.24+.39*Math.sin(PI*C(age/.78)),q=mvQeuler(0,r.a*180/PI,0),mat=mvTRS([x,y,z],q),B=(p,s,col,em=0)=>put(vfxPoint(mat,...p),s.map(v=>v*a*1.20),col,em*a,q);for(let j=0;j<3;j++){let w=[.24,.32,.27][j];B([0,j*.10,0],[w,.105,.14],j===1?wine:dark,.18)}for(let side of [-1,1]){B([side*.095,.23,0],[.073,.15,.13],wine,.22);B([side*.072,.128,.081],[.065,.035,.022],hot,.85);B([side*.115,.045,.075],[.03,.064,.03],magenta,.55)}B([0,.045,.081],[.071,.035,.024],ink);for(let j=0;j<10;j++)B([.12*Math.sin(j*.7+age*8),-.07+.045*j,-.13-j*.14],[.26-.027*j,.11,.17],j%2?red:dark,.19);for(let j=0;j<4;j++){let v=j/3;B([.22*Math.sin(j*2.4+age*8),.05+.22*v,-.24-.37*v],[.045,.065,.045],magenta,.7)}}}}
 // Souls are attached to the hero, count shown by explicit lab controls. No fake damage events.
 let chest=viewer.W[viewer.jidx.Body];if(chest)for(let k=0;k<kills;k++){let a=k*TAU/Math.max(1,kills)+amb*.9,p=vfxPoint(chest,.58*Math.cos(a),.20+.13*Math.sin(a*2),.58*Math.sin(a));put(p,[.06,.10,.06],magenta,.6)}
 return out;
}
// Native shader for low, smoky armor-weakening field. Ground follows the unit, with no debug circle.
let kit=null;function dispose(){if(!kit)return;kit.mesh.removeFromParent();kit.geo.dispose();kit.mat.dispose();kit=null}const oldNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){oldNative?.(T,scene,camera,renderer);try{if(id!==H||clip==='death'){dispose();return}if(star!==3){if(kit)kit.mesh.visible=false;return}if(!kit||kit.scene!==scene){dispose();let geo=new T.PlaneGeometry(4,4),mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tm:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float tm;void main(){float r=length(v),a=atan(v.y,v.x);float tendril=pow(.5+.5*sin(a*7.+r*13.-tm*1.8+sin(r*9.+tm)*.8),5.);float f=(1.-smoothstep(.72,1.,r))*smoothstep(.05,.30,r);gl_FragColor=vec4(mix(vec3(.12,.025,.10),vec3(.62,.13,.29),tendril),f*(.10+.26*tendril));}'}),mesh=new T.Mesh(geo,mat);mesh.rotation.x=-PI/2;mesh.position.y=.045;scene.add(mesh);kit={scene,geo,mat,mesh}}let root=viewer.W[viewer.jidx.Root];kit.mesh.position.set(root[12],.045,root[14]);kit.mat.uniforms.tm.value=amb;kit.mesh.visible=true}catch(e){if(kit)kit.mesh.visible=false;console.warn('Kotsky R25 aura',e)}};
// Pooled native spectral volumes with animated turbulence and view-dependent rim.
let spectral=null;const native26=window.magpieNativeDraw;
function disposeSpectral(){if(!spectral)return;spectral.group.removeFromParent();spectral.geo.dispose();spectral.ringGeo.dispose();for(let x of spectral.meshes)x.material.dispose();spectral.ring.material.dispose();spectral=null}
window.magpieNativeDraw=function(T,scene,camera,renderer){native26?.(T,scene,camera,renderer);try{if(id!==H||clip==='death'){disposeSpectral();return}if(clip!=='cast'){if(spectral)spectral.group.visible=false;return}if(!spectral||spectral.scene!==scene){disposeSpectral();const group=new T.Group(),geo=new T.SphereGeometry(1,20,14),ringGeo=new T.PlaneGeometry(1,1),vs='varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';const fs='varying vec3 vP;varying vec3 vN;uniform float tm;uniform float power;void main(){float a=atan(vP.z,vP.x+.0001);float ridges=pow(.5+.5*sin(a*7.+vP.y*12.-tm*8.+sin(vP.z*9.+tm*4.)*2.),3.);float rim=pow(1.-abs(normalize(vN).z),2.);vec3 c=mix(vec3(.10,.012,.17),vec3(.88,.16,.40),ridges*.75+rim*.25);c=mix(c,vec3(1.,.8,.72),pow(ridges,4.)*.55);gl_FragColor=vec4(c,power*(.12+.40*rim+.32*ridges));}';const meshes=Array.from({length:11},()=>{let mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tm:{value:0},power:{value:0}}}),mesh=new T.Mesh(geo,mat);mesh.visible=false;group.add(mesh);return mesh});let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tm:{value:0},power:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float tm;uniform float power;void main(){float r=length(v),a=atan(v.y,v.x);float n=.04*sin(a*11.+tm*13.)+.025*sin(a*19.-tm*7.);float f=exp(-pow((r-.72+n)*12.,2.));float w=pow(.5+.5*sin(a*13.+r*22.-tm*12.),3.);gl_FragColor=vec4(mix(vec3(.18,.025,.22),vec3(.92,.17,.41),w),f*power*(.35+.65*w));}'}),ring=new T.Mesh(ringGeo,mat);ring.rotation.x=-PI/2;group.add(ring);scene.add(group);spectral={scene,group,geo,ringGeo,meshes,ring}}
 spectral.group.visible=true;for(let x of spectral.meshes)x.visible=false;let age=clock-release(),charge=E(clock,.1,.95)*(1-E(clock,1.12,release()+.05));let heart=spectral.meshes[10];if(charge>.01){let p=vfxPoint(viewer.W[viewer.jidx.Body],0,.31,.36);heart.position.set(...p);let rr=.16+.18*charge;heart.scale.set(rr,rr,rr);heart.material.uniforms.tm.value=clock;heart.material.uniforms.power.value=charge;heart.visible=true}if(age>=.025&&age<1.20){let rad=Math.min(R(),age*6.4),a=1-E(age,.69,1.20);for(let r of rays()){let mesh=spectral.meshes[r.i];mesh.position.set(Math.sin(r.a)*rad,.34+.26*Math.sin(PI*C(age/.78)),Math.cos(r.a)*rad);mesh.rotation.y=r.a;mesh.scale.set(.24*a,.30*a,.70*a);mesh.material.uniforms.tm.value=clock+r.i*.37;mesh.material.uniforms.power.value=a*.85;mesh.visible=true}}
 let ring=spectral.ring;ring.visible=age>=0&&age<.54;if(ring.visible){let r=.35+age*9;ring.scale.set(r,r,1);ring.position.set(0,.048,0);ring.material.uniforms.tm.value=clock;ring.material.uniforms.power.value=.68*(1-E(age,.10,.54))}
}catch(e){if(spectral)spectral.group.visible=false;console.warn('Kotsky R26 spectral',e)}};
// Dedicated projectile shader: wisps crawl over a thin ghost-paw envelope.
let pawKit=null;const native28=window.magpieNativeDraw;
function disposePaw(){if(!pawKit)return;pawKit.mesh.removeFromParent();pawKit.geo.dispose();pawKit.mat.dispose();pawKit=null}
window.magpieNativeDraw=function(T,scene,camera,renderer){native28?.(T,scene,camera,renderer);try{
 if(id!==H||clip==='death'){disposePaw();return}let u=(clock-release())/flight();if(clip!=='attack'||u<0||u>=1){if(pawKit)pawKit.mesh.visible=false;return}
 if(!pawKit||pawKit.scene!==scene){disposePaw();let geo=new T.SphereGeometry(1,24,16),mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,toneMapped:false,side:T.DoubleSide,uniforms:{tm:{value:0}},vertexShader:'varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vP;varying vec3 vN;uniform float tm;void main(){float a=atan(vP.y,vP.x+.0001);float rim=pow(1.-abs(normalize(vN).z),2.5);float veins=pow(.5+.5*sin(a*8.+vP.z*16.-tm*18.+sin(vP.z*10.+a*4.)*2.),6.);float taper=smoothstep(-1.,-.35,vP.z)*(1.-smoothstep(.72,1.,vP.z));vec3 c=mix(vec3(.23,.035,.28),vec3(.99,.31,.43),clamp(veins+rim*.3,0.,1.));gl_FragColor=vec4(c,(.09+.35*rim+.27*veins)*taper);}'}),mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);pawKit={scene,geo,mat,mesh}}
 let p=pawPose(u);pawKit.mesh.position.set(...p.at([0,.015,-.015]));pawKit.mesh.quaternion.fromArray(p.q);pawKit.mesh.scale.set(.29*p.scale,.13*p.scale,.36*p.scale);pawKit.mat.uniforms.tm.value=clock;pawKit.mesh.visible=true;
}catch(e){if(pawKit)pawKit.mesh.visible=false;console.warn('Kotsky R28 paw shader',e)}};
const op=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else op(t)};const ou=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return ou.call(this,dt)};const od=clipDuration;clipDuration=function(){return id===H?D():od()};const odi=trainingDistance;trainingDistance=function(){return id===H?dist():odi()};const oe=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oe(dt)};const oc=trainingContact;trainingContact=function(){return id===H?(training.contact=contact()):oc()};
const osy=syncTraining;syncTraining=function(){if(id!==H)return osy();for(let n of ['mouseLab','mashaPoisonLab','mashaR1Passive','sirkoGuardTest']){let el=document.getElementById(n);if(el)el.hidden=true}let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));let es=events(),hits=es.filter(e=>['hit','wave_hit'].includes(e.type)&&clock>=e.time).length;el.hidden=!training.enabled;el.textContent=clip==='cast'?'ГРІЗНА СЛАВА · '+N()+' хвиль · '+hits+' влучань':clip==='attack'?'ТІНЬОВИЙ ПОСТРІЛ · '+(hits?'ВЛУЧАННЯ':clock>=release()?'ПОЛІТ':'ЗАМАХ'):'СЛАВА '+kills+'/8'+(star===3?' · БРОНЯ −8':'');el.style.color=magenta;let p=$('#kotskyR25Status');if(p)p.textContent='Заряди слави: '+kills+'/8 · '+(star===3?'Броня −8 · радіус 2':'Аура відкривається на ★3');trainingContact()};
const ori=renderInfo;renderInfo=function(){if(id!==H)return ori();ori();$('#refnote').textContent='Попередній референс; актуальна модель R3.1 у 3D-переглядачі.';let old=$('#kotskyStatus')?.parentElement;if(old)old.remove();let lab=document.createElement('div');lab.innerHTML='<hr><strong>Стенд слави</strong><div class="controls"><button type="button" data-k="kill">+1 вбивство</button><button type="button" data-k="reset">Скинути</button><button type="button" data-k="q">Q · хвилі</button></div><p class="hint" id="kotskyR25Status"></p>';$('#abilities').append(lab);for(let b of lab.querySelectorAll('button'))b.onclick=()=>{if(b.dataset.k==='kill')kills=Math.min(8,kills+1);else if(b.dataset.k==='reset')kills=0;else setClip('cast');syncTraining()};syncTraining()};
const ol=load;load=function(n){if(n===H){kills=0;cache=null}return ol(n)};const osc=setClip;setClip=function(c){if(id===H){cache=null;if(c==='cast')castVariant=1-castVariant;if(['attack','cast'].includes(c)){training.enabled=true;state.yaw=c==='cast'?36:62}}return osc(c)};const cam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.04,clip==='cast'?0:training.enabled&&clip==='attack'?Math.min(dist(),4.2)*.38:0];viewer.dist=(clip==='cast'?11.8:clip==='attack'?7.2:5.7)*Math.max(1,1.02/(rect.width/Math.max(1,rect.height)))}return cam(dt)};
function ambient(){if(clip==='death'||!viewer?.W?.length)return[];let out=[],root=viewer.W[viewer.jidx.Root],x=root[12],z=root[14],t=amb;
 if(star===3){out.push({kind:'ground',p:[x,.046,z],rx:1.85,rz:1.85,col:dark,a:.24,smoke:true});for(let i=0;i<5;i++){let a=i*TAU/5+t*.32;out.push({kind:'ribbon',pts:path(u=>{let r=.25+1.55*u,ang=a+u*1.6;return[x+Math.cos(ang)*r,.06+.18*Math.sin(PI*u),z+Math.sin(ang)*r]},18),w:.105,col:purple,a:.28,smoke:true});}}
 for(let k=0;k<kills;k++){let a=k*TAU/Math.max(1,kills)+t*.9,p=vfxPoint(viewer.W[viewer.jidx.Body],.58*Math.cos(a),.20+.13*Math.sin(a*2),.58*Math.sin(a));out.push({kind:'glow',p,r:.11,col:magenta,a:.7});}return out}
window.kotskyR25QA={model:m,pose,events,contact,rays,affected,physical,ambient,paint,duration:D,origin,release,dist,collision:()=>collisionAudit.slice(),variant:()=>castVariant,throwHand,pawPose,pawDigits,flight};info[H].notes+=' · R2.8: новий об’ємний снаряд — примарна котяча лапа, чотири кігті, тіньові шлейфи. R2.9: чотири анатомічні бейсбольні кидки над плечем без руху кисті за спину; один активний лікоть, інша рука балансує, снаряд відривається в точці випуску.';
let header=document.querySelector('header');if(header){let group=header.querySelector('nav')||header.querySelector('button')?.parentElement;if(group){let b=document.createElement('button');b.type='button';b.textContent='Пан Коцький R3.1';b.onclick=()=>load(H);group.append(b)}}

// R3.1 · Tailored feline anatomy and original trim restoration.
// The previous R3.0 filter discarded every embroidered elbow and articulated digit.
// Restore the actual R2.9 detail while replacing only the bulky rectangular anatomy.
const LIMB=/^(Arm|Elbow|Hand|Hip|Knee|Foot)[LR]$/;
const beforeLimbCount=m.parts.filter(p=>LIMB.test(p.j)).length;
const savedOriginalTrim=m.parts.filter(p=>p.n.startsWith('R25_')&&LIMB.test(p.j)&&/^(Elbow|Hand)/.test(p.j));
m.parts=m.parts.filter(p=>!LIMB.test(p.j));
function sculpt(j,c,s,color,ranks=[1,3],form='taper',em=0){
 m.parts.push({n:'R31_sculpt_'+j+'_'+m.parts.length,j,c,s,col:color,st:ranks,form,em});
}
for(let side of [-1,1]){
 let k=side<0?'L':'R';
 // The shoulder follows the deltoid contour; a narrowed sleeve reaches the elbow.
 sculpt('Arm'+k,[0,-.135,.002],[.285,.415,.265],'#493947');
 sculpt('Arm'+k,[side*.008,-.020,-.020],[.292,.136,.278],wine,[2,3],'round');
 sculpt('Arm'+k,[0,-.100,.134],[.188,.255,.045],'#352d39',[1,3],'box');
 sculpt('Arm'+k,[0,-.047,.149],[.210,.044,.052],gold,[3,3],'box');
 // Distinct elbow, pointed bracer and glove cuff. Avoid stacked puffball anatomy.
 sculpt('Elbow'+k,[0,-.147,.01],[.246,.369,.221],'#67515b');
 sculpt('Elbow'+k,[0,-.119,.126],[.154,.232,.050],'#342d37',[1,3],'box');
 sculpt('Elbow'+k,[0,-.252,.020],[.223,.092,.225],wine,[1,3],'round');
 sculpt('Elbow'+k,[0,-.252,.150],[.122,.040,.038],gold,[2,3],'box');
 // Flat feline palm, with a separate thumb; the recovered finger chain supplies claws.
 sculpt('Hand'+k,[0,-.012,.045],[.210,.144,.207],'#786b76',[1,3],'round');
 sculpt('Hand'+k,[side*.109,-.012,.117],[.085,.116,.112],'#8b7b82',[1,3],'round');
 sculpt('Hand'+k,[0,-.083,.116],[.169,.059,.130],'#493d48',[1,3],'round');
 // Trousers have angular seams and a narrow knee instead of stacked spheres.
 sculpt('Hip'+k,[0,-.120,.006],[.255,.305,.262],'#38313e');
 sculpt('Hip'+k,[0,-.095,.133],[.166,.164,.038],'#282631',[1,3],'box');
 sculpt('Hip'+k,[0,-.055,.140],[.135,.030,.041],wine,[2,3],'box');
 sculpt('Knee'+k,[0,-.141,.017],[.219,.327,.218],'#6b4c39');
 sculpt('Knee'+k,[0,-.110,.135],[.185,.202,.064],'#885c41',[1,3],'box');
 sculpt('Knee'+k,[0,-.065,.164],[.135,.042,.030],gold,[3,3],'box');
 // Foot is not a balloon: low-profile angular boot, long feline instep, separate toes.
 sculpt('Foot'+k,[0,-.032,.105],[.240,.124,.310],'#734b36',[1,3],'box');
 sculpt('Foot'+k,[0,-.082,.114],[.252,.043,.375],'#36261e',[1,3],'box');
 sculpt('Foot'+k,[0,-.018,.221],[.220,.097,.192],'#9c6746',[1,3],'taper');
 for(let toe=-1;toe<=1;toe++){
  let x=toe*.070;
  sculpt('Foot'+k,[x,-.037,.272],[.061,.063,.098],toe===0?'#ab784f':'#8d5f40',[1,3],'round');
  sculpt('Foot'+k,[x,-.024,.313],[.030,.025,.060],cream,[3,3],'box');
 }
 sculpt('Foot'+k,[0,.037,.103],[.164,.030,.070],gold,[3,3],'box');
}
// Restore narrow embroidery and 3 articulated fingers per hand from ORIGINAL R2.9.
// Their axes follow the same joints and the pitching hand stays above/in front of the shoulder.
for(let p of savedOriginalTrim)m.parts.push({...p,n:'R31_restored_'+p.n});
const newLimbCount=m.parts.filter(p=>LIMB.test(p.j)).length;
m.meta.version='R3.1';m.meta.limbModel='tailored_taper_and_preserved_R29_trim';
d.notes+=' · R3.1: звужені передпліччя і гомілки, анатомічні кисті, оригінальна вишивка наручів та пальці R2.9, без надутих циліндрів.';
window.kotskyR31QA={before:beforeLimbCount,after:newLimbCount,restoredTrim:savedOriginalTrim.length,hero:H,model:m};
// Add missing high-contrast signals without removing the R2.8/2.9 ghost paw and Q sources.
// This pass shares the standard desktop/mobile VFX command budget with the original profile.
const legacyPaint=paint;
window.forgeVfxV2.replace(H,f=>{
 legacyPaint(f);
 const {t,clip,star,small,glow,ribbon,ground,joint}=f;
 const h=release();
 if(clip==='attack'){
  const hand=joint('Hand'+throwHand(),0,-.10,.15),load=bell(t,.10,h-.20,h+.01);
  if(hand&&load>.01){
   glow(hand,.16+load*.15,smoke,.32*load,true);
   glow(hand,.065+load*.045,hot,.88*load);
   const a=t*10;
   for(let j=0;j<3;j++){let th=a+j*TAU/3,r=.095+.08*(1-load);ribbon(path(u=>[hand[0]+Math.cos(th+u*1.7)*r,hand[1]+.025*Math.sin(u*PI),hand[2]+Math.sin(th+u*1.7)*r],9),.022,magenta,load*.60)}
  }
  const flightU=(t-h)/flight();
  if(flightU>=0&&flightU<1){
   const pp=pawPose(flightU),fade=Math.sin(PI*flightU);
   // Four independently-readable spectral claw streaks around the original solid paw.
   for(const digit of pawDigits()){
    let tip=pp.at([digit.x,.055,digit.z+digit.h]);
    glow(tip,.071,hot,.68*(.65+.35*fade));
    if(!small){
     let trail=path(u=>{let q=pawPose(Math.max(0,flightU-.20*u));return q.at([digit.x*(1+.14*u),.065+.025*Math.sin(u*9+t*8),digit.z+digit.h+.05*u])},10);
     ribbon(trail,.030,hot,.72);
    }
   }
  }
  const hit=events().find(e=>e.type==='hit');
  if(hit){let age=t-hit.time;if(age>=0&&age<.49){let fade=(1-age/.49)**1.2,p=hit.point;
   ground([p[0],.055,p[2]],.24+age*1.15,.20+age*.82,smoke,.35*fade);
   for(let k=0;k<3;k++){let a=k*TAU/3+age*1.8;
    ribbon(path(u=>[p[0]+Math.cos(a)*u*(.24+age*.70),p[1]+(.26+.22*age)*Math.sin(PI*u),p[2]+Math.sin(a)*u*(.20+age*.52)],12),.071*fade,k===1?hot:magenta,.85*fade);
   }
  }}
  return;
 }
 if(clip==='cast'){
  const charge=bell(t,.15,.86,h+.08),heart=joint('Body',0,.31,.35);
  if(charge>.05&&heart){
   glow(heart,.22+charge*.26,smoke,.34*charge,true);
   if(!small)ribbon(path(u=>[heart[0]+Math.cos(t*3+u*TAU)*(.15+.30*u),heart[1]+.10*Math.sin(PI*u),heart[2]+Math.sin(t*3+u*TAU)*(.15+.30*u)],17),.037,magenta,.68*charge);
  }
  let age=t-h;if(age>=.035&&age<1.18){let a=1-E(age,.64,1.18),r=Math.min(R(),age*6.4);
   // Give every radial wave a luminous head; alternate heads on low-end mobile.
   for(let ray of rays()){
    if(small&&ray.i%3!==0)continue;
    let th=ray.a,p=[Math.sin(th)*r,.30+.32*Math.sin(PI*C(age/.78)),Math.cos(th)*r];
    glow(p,.16+.15*a,magenta,.66*a);
   }
  }
 }
});
// Native camera shaders preserved in the same file. Make Canvas additionally show the
// ranked passive, distinct from the main attack, without a debug ring or permanent mark.
const oldAmbient=ambient;
window.kotskyR25QA.ambient=function(){let out=oldAmbient();if(clip==='death'||!viewer?.W?.length)return out;
 let b=viewer.W[viewer.jidx.Body],t=amb;
 if(b&&star>=2){for(let i=0;i<Math.min(3,kills);i++){
   let a=t*.8+i*TAU/3,p=vfxPoint(b,.19*Math.cos(a),.34+.16*Math.sin(a),.34),q=vfxPoint(b,.29*Math.cos(a+.7),.50+.06*Math.sin(a*1.4),.26);
   out.push({kind:'ribbon',pts:[p,q],w:.032,col:magenta,a:.34});
 }}return out};
window.kotskyR31QA.effects={preservedOriginal:'R2.8/R2.9 spectral Q and ghost-paw',added:'charged hand, independent claws, hit shockwave, balanced wave heads, restored passive highlights'};
if(id===H)load(H);renderCatalog();
})();
