/* HEDGEHOG_NATIVE_V4 — rounded silhouette, anchored quills, planted brawler */
(function installHedgehog(){
'use strict';
const H='hedgehog',joints=[],parts=[],baseEuler={},quills=[];
const fur='#b67e50',cream='#f2c99a',tan='#e1af77',dark='#402920',brown='#70452d',red='#a63529';
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.02,0]);J('Head','Body',[0,.58,.23]);
// Stepped ellipsoid: every horizontal layer narrows at its top/bottom and sides.
function rounded(j,center,radii,rows,cols,paint){
 const [cx,cy,cz]=center,[rx,ry,rz]=radii,dy=2*ry/rows,dx=2*rx/cols;
 for(let row=0;row<rows;row++){let y=-ry+(row+.5)*dy;
  for(let col=0;col<cols;col++){let x=-rx+(col+.5)*dx,k=1-(x/rx)**2-(y/ry)**2;if(k<=.05)continue;
   let depth=rz*Math.sqrt(k),mid=cz+depth*.10;
   B(j,[cx+x,cy+y,(cz-depth+mid)/2],[dx+.003,dy+.003,mid-(cz-depth)+.003],paint(x,y,false));
   B(j,[cx+x,cy+y,(cz+depth+mid)/2],[dx+.003,dy+.003,cz+depth-mid+.003],paint(x,y,true));
  }
 }
}
rounded('Body',[0,.035,-.10],[.67,.66,.64],7,7,(x,y,front)=>front&&Math.abs(x)<.41&&y>-.47?tan:(front?fur:'#684333'));
// Narrow front belt and buckle, not a solid horizontal slab or a neck collar.
B('Body',[0,-.32,.37],[.54,.12,.10],brown);B('Body',[0,-.32,.435],[.18,.15,.06],'#c28b42');B('Body',[0,-.32,.47],[.09,.075,.025],dark);
J('Scarf','Body',[-.27,.39,.39],[0,0,-12]);B('Scarf',[0,0,0],[.27,.115,.09],red);B('Scarf',[-.09,-.10,.02],[.13,.21,.08],'#8c2c24');
rounded('Head',[0,.035,-.035],[.46,.43,.43],5,5,(x,y,front)=>front?tan:'#684333');
B('Head',[0,-.11,.36],[.55,.29,.27],cream);B('Head',[0,-.095,.52],[.36,.22,.24],cream);B('Head',[0,-.055,.66],[.19,.15,.13],'#30221d');B('Head',[0,-.225,.53],[.19,.035,.045],'#694132');
for(const side of [-1,1]){
 const k=side<0?'L':'R';
 J('Ear'+k,'Head',[side*.46,.31,.13],[0,0,-side*16]);B('Ear'+k,[0,.08,0],[.24,.29,.19],fur);B('Ear'+k,[0,.08,.105],[.14,.18,.045],'#b77564');
 J('Eye'+k,'Head',[side*.23,.11,.52]);B('Eye'+k,[0,0,0],[.20,.20,.055],'#f6dfb4');B('Eye'+k,[-side*.025,-.015,.034],[.105,.15,.04],'#30221d');B('Eye'+k,[-side*.05,.035,.057],[.035,.035,.015],'#fff4d8');J('Brow'+k,'Head',[side*.23,.25,.55],[0,0,side*13]);B('Brow'+k,[0,0,0],[.25,.075,.075],dark);
 J('Arm'+k,'Body',[side*.64,.22,.19]);J('Elbow'+k,'Arm'+k,[0,-.36,0]);J('Fist'+k,'Elbow'+k,[0,-.34,0]);
 B('Arm'+k,[0,-.15,0],[.29,.39,.33],fur);B('Elbow'+k,[0,-.14,0],[.30,.35,.34],tan);B('Elbow'+k,[0,-.19,0],[.34,.18,.37],brown);B('Fist'+k,[0,0,0],[.37,.31,.39],tan);for(let n=0;n<3;n++)B('Fist'+k,[(n-1)*.112,.045,.20],[.085,.15,.09],cream);B('Fist'+k,[-side*.17,-.045,.075],[.13,.19,.20],fur);
 J('Hip'+k,'Root',[side*.26,.60,.03]);J('Knee'+k,'Hip'+k,[0,-.28,0]);J('Foot'+k,'Knee'+k,[0,-.25,0]);B('Hip'+k,[0,-.11,0],[.37,.30,.41],brown);B('Knee'+k,[0,-.12,0],[.31,.27,.33],fur);B('Foot'+k,[0,.035,.11],[.39,.21,.56],dark);for(let n=0;n<3;n++)B('Foot'+k,[(n-1)*.12,.025,.40],[.08,.075,.065],'#b88d64');
 B('Arm'+k,[0,-.035,-.015],[.39,.20,.43],'#88624a',[2,3]);B('Arm'+k,[0,-.035,-.015],[.43,.12,.45],'#b49a7d',[3,3]);B('Elbow'+k,[0,-.18,.01],[.37,.13,.40],'#c38b4e',[3,3]);
}
for(const d of [-1,1]){B('Head',[d*.29,-.13,.34],[.17,.23,.18],cream);B('Fist'+(d<0?'L':'R'),[0,-.12,.08],[.29,.08,.28],fur);B('Foot'+(d<0?'L':'R'),[0,.13,.12],[.33,.08,.31],brown);}
function quill(parent,at,dir,len,w){
 const n='Quill'+quills.length,dy=Math.asin(dir[0])*180/Math.PI,rx=Math.atan2(-dir[1],dir[2])*180/Math.PI;
 J(n,parent,at,[rx,dy,0]);quills.push({n,rx,dy,at,parent});
 // Each rank reuses the same socket, never adds a new collar.
 for(let rank=1;rank<=3;rank++){const L=len*(1+.12*(rank-1)),pal=rank===3?['#513325','#a66739','#efc18b']:rank===2?['#4b3026','#8d5838','#d9a367']:['#432c25','#714832','#b88250'];
  for(let i=0;i<3;i++){let f=[1,.64,.29][i];B(n,[0,0,L*(i+.48)/3],[w*f,w*f,L*.35],pal[i],[rank,rank]);}
 }
}
// Staggered rows on an ellipsoidal BACK, not a cylinder around the shoulders.
for(let row=0;row<6;row++){let lat=[-1.05,-.65,-.25,.15,.55,.93][row],N=[5,7,9,9,7,5][row],c=Math.cos(lat),y=Math.sin(lat);
 for(let i=0;i<N;i++){let a=-1.24+2.48*i/(N-1)+(row%2?.055:-.055),x=Math.sin(a)*c,z=-Math.cos(a)*c;
  let at=[x*.59,.035+y*.60,-.10+z*.57],dir=vfxNorm([x*.80,y*.47+.23,z*1.10-.13]);
  quill('Body',at,dir,.32+.15*c+.06*vfxRand(row*19+i),.16+.045*c);
 }
}
// A small swept-back crest, merging with the spine; ears and face stay exposed.
for(let row=0;row<2;row++)for(let i=0;i<5;i++){let a=-.84+i*.42,x=Math.sin(a),z=-Math.cos(a);
 quill('Head',[x*.29,.12+row*.16,-.035+z*(row?.24:.36)],vfxNorm([x*.47,.30+row*.25,z-.24]),.29+row*.07,.15);
}
MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.2',name:'Їжачок-хитрячок',weapon:'none',attack:'bare_paws',skills:{q:{id:'quill_spray',radiusCells:2,base:[25,45,80],perStack:[15,25,40],maxStacks:5},passive:{id:'spiky_back',rear:[.2,.3,.4],side:[.1,.15,.2],triggerMaxHp:.2}}}};
let ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#222820"/><text x="320" y="160" fill="#e8b880" font-size="26" text-anchor="middle" font-family="sans-serif">Їжачок-хитрячок</text><text x="320" y="205" fill="#c6a37b" font-size="18" text-anchor="middle" font-family="sans-serif">Бій двома лапами · без зброї</text></svg>');
info[H]={name:'Їжачок-хитрячок',no:14,price:1,role:'melee',class:'Звір / Танк',origin:'Лісові',hp:[600,1080,1944],atk:[55,91,150],range:1,as:1,move:2,mana:60,ref,colors:[dark,fur,cream,red,brown,'#e6ac60'],q:'Колючий залп',qt:'Фізична шкода 25/45/80 + 15/25/40 за попередній стак, до 5. Радіус 2 клітини. Без перекату.',p:'Колюча спина',pt:'Спина −20/30/40% шкоди, боки −10/15/20%. Отримано зі спини 20% max HP — безкоштовний Q.',e2:'Міцніші голки і захист спини.',e3:'Посилені голки та накопичувана шкода.',notes:'V4 · округлий воксельний корпус, голки вздовж спини, п’ять ударів із перенесенням ваги. Баланс не змінено.'};
const D=()=>({idle:3.2,walk:.88,attack:1.04,cast:1.70,hit:.98,stun:1.6,knock:1.04,jump:1.04,victory:2.6,death:1.95})[clip]||1.2;
const dist=()=>training.preset==='auto'?(clip==='cast'?2.8:1.55):training.preset==='near'?1.55:training.preset==='far'?6:training.distance;
const E=x=>forgeEase(x);
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){if(u<=keys[i][0]){let [a,b]=keys[i-1],[c,d]=keys[i],f=E((u-a)/(c-a));return Array.isArray(b)?b.map((x,j)=>x+(d[j]-x)*f):b+(d-b)*f;}}return keys.at(-1)[1];}
let lab={stacks:0,charge:0,hp:600,mode:'',trigger:false,dir:'rear'};
function reset(rank=star){lab={stacks:0,charge:0,hp:info[H].hp[rank-1],mode:'',trigger:false,dir:'rear'};}
const variant=()=>((attackIndex-1)%5+5)%5;
function arm(k,target){
 const W=viewer.W,I=viewer.jidx,B=W[I.Body],side=k==='L'?-1:1,origin=vfxPoint(B,side*.64,.22,.19),delta=target.map((v,i)=>v-origin[i]),d=Math.hypot(...delta)||.001,unit=delta.map(v=>v/d),l=clamp(d,.065,.695),a=.36,b=.34,end=origin.map((v,i)=>v+unit[i]*l),along=(a*a-b*b+l*l)/(2*l),height=Math.sqrt(Math.max(0,a*a-along*along)),pole=vfxPoint(B,side*1.18,-.34,.19).map((v,i)=>v-origin[i]),dot=pole.reduce((s,v,i)=>s+v*unit[i],0),perp=vfxNorm(pole.map((v,i)=>v-dot*unit[i])),elbow=origin.map((v,i)=>v+unit[i]*along+perp[i]*height);
 W[I['Arm'+k]]=mvTRS(origin,mvSwing([0,-1,0],vfxNorm(elbow.map((v,i)=>v-origin[i]))));W[I['Elbow'+k]]=mvTRS(elbow,mvSwing([0,-1,0],vfxNorm(end.map((v,i)=>v-elbow[i]))));const f=vfxNorm(end.map((v,i)=>v-elbow[i]));W[I['Fist'+k]]=mvTRS(end,mvSwing([0,0,1],f));
}
function pose(t,initial=false){
 const P=viewer.pose,I=viewer.jidx,C=initial?'idle':clip,u=clamp(t/(initial?3.2:D()),0,1),a=u*2*Math.PI,s=Math.sin(a),bell=Math.sin(Math.PI*u);
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let targets={L:[-.50,.12,.53],R:[.50,.12,.53]},wind=0,hit=0,flare=0;
 r('Body',2*s,3*s,1.8*s);r('Head',2*s,-4*s,2*s);tr('Body',0,.025*s,0);r('Scarf',0,8*s,-12+5*s);
 if(C==='walk'){let step=s;tr('Root',0,.05*(1-Math.cos(2*a)),0);for(let k of ['L','R']){let d=k==='L'?1:-1;r('Hip'+k,27*step*d,0,0);r('Knee'+k,30*Math.max(0,-step*d),0,0);r('Foot'+k,-15*step*d,0,0);targets[k]=[-d*.52,-.13,.25+.24*step*d];}r('Body',5,9*step,3*step);r('Head',-3,-5*step,-2*step);r('Scarf',7*Math.sin(a-.65),9*step,-12+7*Math.sin(a-.4));}
 if(C==='attack'){
 const v=variant(),k=v%2===0?'L':'R',other=k==='L'?'R':'L',side=k==='L'?-1:1,hook=v===1||v===2,upper=v===3;
 wind=K(u,[[0,0],[.16,.65],[.29,1],[.43,0],[1,0]]);
 hit=K(u,[[0,0],[.29,0],[.46,1],[.57,.82],[.80,.18],[1,0]]);
 const step=K(u,[[0,0],[.18,.15],[.35,.8],[.46,1],[.66,.92],[1,0]]);
 tr('Root',side*.045*(wind-hit),-.07*wind+.025*hit,.40*step-.045*wind);
 r('Body',-9*wind+10*hit,side*(hook?32:22)*wind-side*(hook?30:19)*hit,side*(8*wind-5*hit));
 r('Head',-3*wind-3*hit,-side*(hook?20:14)*wind+side*(hook?19:12)*hit,0);
 // Lead foot steps, rear foot is planted through impact; recovery returns to guard.
 for(const hand of ['L','R']){let d=hand==='L'?-1:1,lead=hand===k;
  tr('Hip'+hand,0,0,lead?-.06*step:-.40*step+.045*wind);
  r('Hip'+hand,lead?-16*step+8*wind:8*step,0,d*(3+3*wind));
  r('Knee'+hand,lead?22*wind+7*step:12*wind+5*step,0,0);r('Foot'+hand,lead?9*step-6*wind:-8*step,0,0);
 }
 const guard=[side*.50,.12,.53],back=[side*(hook?.94:.67),upper?-.31:.09,hook?.27:.22];
 targets[k]=K(u,[[0,guard],[.16,[side*.60,.15,.48]],[.29,back],[.38,[side*(hook?.66:.43),upper?-.03:.18,.63]],[.46,[side*(hook?.14:.28),upper?.40:.22,.93]],[.57,[side*(hook?-.20:.20),upper?.46:.20,.82]],[.76,[side*.60,.14,.56]],[1,guard]]);
 targets[other]=[-side*(.50+.06*wind),.12+.10*wind+.04*hit,.53-.08*hit];
 if(v===4){r('Body',-14*wind+18*hit,0,0);r('Head',-4*wind,0,0);for(const hand of ['L','R']){let d=hand==='L'?-1:1;targets[hand]=K(u,[[0,[d*.50,.12,.53]],[.29,[d*.86,.12,.15]],[.38,[d*.64,.20,.63]],[.46,[d*.25,.22,.94]],[.57,[d*.24,.18,.79]],[.76,[d*.62,.14,.56]],[1,[d*.50,.12,.53]]]);}}
 }
 if(C==='cast'){wind=K(u,[[0,0],[.28,1],[.37,1],[.47,0],[1,0]]);flare=K(u,[[0,0],[.28,.24],[.39,.35],[.42,1],[.55,.72],[.80,.06],[1,0]]);tr('Root',0,-.15*wind+.06*flare,0);r('Body',34*wind-12*flare,0,0);r('Head',-15*wind+5*flare,0,0);for(let k of ['L','R']){let d=k==='L'?-1:1;targets[k]=[d*(.48+.21*flare),.07-.20*wind,.49-.13*flare];r('Hip'+k,-18*wind,0,d*5);r('Knee'+k,28*wind,0,0);}}
 if(C==='hit'||C==='knock'){let k=K(u,[[0,0],[.18,1],[.40,.48],[1,0]]),rear=lab.dir==='rear',side=lab.dir==='side';tr('Root',side?-.13*k:0,C==='knock'?.28*bell:0,side?0:(rear?.16:-.19)*k);r('Body',(rear?24:-17)*k,side?-12*k:0,side?17*k:5*k);r('Head',(rear?-13:9)*k,0,side?8*k:0);for(let hand of ['L','R']){let d=hand==='L'?-1:1;targets[hand]=[d*(.48+.12*k),.08+.16*k,.51-.16*k];r('Knee'+hand,18*k,0,0);}flare=lab.trigger?K(u,[[0,0],[.17,1],[.45,.5],[1,0]]):0;}
 if(C==='stun'){r('Body',5*s,0,7*s);r('Head',7*s,10*Math.cos(a),8*s);}
 if(C==='jump'||C==='victory'){let k=C==='victory'?Math.sin(Math.PI*u*2)**2:bell;tr('Root',0,.48*k,0);for(let x of ['L','R']){r('Hip'+x,-22*k,0,0);r('Knee'+x,35*k,0,0);targets[x]=[(x==='L'?-1:1)*.61,.12+.50*k,.33];}r('Head',-10*k,0,0);}
 if(C==='death'){let k=K(u,[[0,0],[.25,.12],[.72,1],[1,1]]);r('Root',0,0,78*k);tr('Root',0,.52*k,0);r('Body',12*k,0,0);targets={L:[-.66,-.20,.30],R:[.66,-.20,.30]};}
 for(let q of quills){let pulse=2*(Math.sin(a+q.rx*.04)-Math.sin(q.rx*.04))*(C==='idle'||C==='walk'?1:0);r(q.n,q.rx+flare*12*Math.sign(q.rx||1)+pulse,q.dy+flare*7*Math.sign(q.dy||1),0);}
 let blink=C==='idle'?Math.max(0,1-Math.abs(u-.69)/.022):0;for(let k of ['L','R']){tr('Eye'+k,0,-.04*blink,-.08*blink);r('Brow'+k,0,0,(k==='L'?-1:1)*(13+wind*12));}
 viewer._fk(0);let body=viewer.W[I.Body];for(let k of ['L','R'])arm(k,vfxPoint(body,...targets[k]));
}
function contact(){
 if(!training.enabled||!['cast','attack'].includes(clip))return null;const z=dist();
 if(clip==='cast')return z<=3.35?{time:.71+z*.10,point:[0,1.15,z-.25]}:null;
 let key=[star,attackIndex,z].join('/');if(viewer._hedgeContact?.key===key)return viewer._hedgeContact.value;
 let oldW=viewer.W,oldP=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();let value=null,k=variant()%2===0?'L':'R';
 for(let t=.31;t<=.66;t+=.012){pose(t);let hands=variant()===4?['L','R']:[k];for(let hand of hands){let p=vfxPoint(viewer.W[viewer.jidx['Fist'+hand]],0,0,.18);if(Math.abs(p[0])<.57&&p[1]>.62&&p[1]<1.80&&Math.abs(p[2]-z)<.44){value={time:t,point:[p[0],p[1],z-.29]};break;}}if(value)break;}
 viewer.W=oldW;viewer.pose=oldP;viewer._hedgeContact={key,value};return value;
}
// Cache world-space sockets at the exact release frame. No moving emitter after launch.
let sprayCache=null;
function spraySockets(release){let key=[star,clip,release,lab.dir].join('/');if(sprayCache?.key===key)return sprayCache.data;
 const oldW=viewer.W,oldP=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();pose(release);
 const data=quills.map(q=>{let m=viewer.W[viewer.jidx[q.n]];return {p:vfxPoint(m,0,0,.24),d:vfxNorm([m[8],m[9],m[10]])};});
 const center=vfxPoint(viewer.W[viewer.jidx.Body],0,.04,-.10);viewer.W=oldW;viewer.pose=oldP;sprayCache={key,data:{data,center}};return sprayCache.data;
}
function quillFX(t,release=.71){
 const age=t-release;if(age<0||age>.64)return;const S=spraySockets(release),N=[18,22,26][star-1],u=age/.56;
 // Visible individual tapered needles, released from their actual back sockets.
 for(let i=0;i<N;i++){let a=2*Math.PI*i/N,dx=Math.sin(a),dz=Math.cos(a),delay=(i%3)*.018,v=(age-delay)/.51;if(v<0||v>1)continue;
  // choose nearest outward-facing socket; forward needles start over the shoulder, not inside the belly.
  let score=-Infinity,src=S.data[0];for(let q of S.data){let k=q.d[0]*dx+q.d[2]*dz+(dz>.2?(q.p[1]-S.center[1])*.70:0);if(k>score){score=k;src=q;}}
  let r=.12+v*3.0,arc=(dz>.2?.72:.34)*Math.sin(Math.PI*v),p=[src.p[0]+dx*r,src.p[1]+arc-.44*v*v,src.p[2]+dz*r],f=vfxNorm([dx,(dz>.2?.40:.18)*Math.cos(Math.PI*v)-.32*v,dz]),fade=1-K(v,[[0,0],[.72,0],[1,1]]),l=.40+.13*(1-v);
  const at=d=>p.map((x,k)=>x+f[k]*d);
  fxLine(at(-l*.72),at(l*.10),.095*fade,'#855035',.15);
  fxLine(at(l*.10),at(l*.43),.055*fade,'#f1c48b',.48);
  if(i%2===0&&v<.7)fxLine(at(-l*1.55),at(-l*.75),.028*(1-v/.7),'#bd8751',.20);
 }
 // Broken low ground shock, not a full glowing disc.
 if(u<.60){let rad=.65+u*3.1,f=1-u/.60;for(let i=0;i<16;i++){let a=i*Math.PI/8,b=a+.19;fxLine([Math.cos(a)*rad,.07,Math.sin(a)*rad],[Math.cos(b)*rad,.07,Math.sin(b)*rad],.044*f,'#d7a06a',.20);}}
}
function fx(){particles=[];flash=0;if(!viewer)return;let t=clock;
 if(clip==='cast'){if(t>.28&&t<.71){let f=Math.sin(Math.PI*(t-.28)/.43);for(let i=0;i<8;i++){let q=quills[i*6%quills.length],m=viewer.W[viewer.jidx[q.n]];fxLine(vfxPoint(m,0,0,.12),vfxPoint(m,0,0,.34),.032*f,'#f0bc78',.40);}}quillFX(t);}
 if(clip==='hit'&&lab.trigger)quillFX(t,.17);
 if(clip==='hit'&&t>.09&&t<.35&&lab.dir!=='front'){let u=(t-.09)/.26;for(let i=0;i<7;i++){let a=(lab.dir==='side'?Math.PI/2:Math.PI)+(i-3)*.19,pt=[Math.sin(a)*.85,.75+(i%3)*.35,Math.cos(a)*.82];fxLine(pt,pt.map((x,k)=>x+[Math.sin(a),.28,Math.cos(a)][k]*(.16+u*.36)),.055*(1-u),'#e9b65e',.7);}}
 if(clip==='attack'){let h=contact(),u=t/D(),k=variant()%2===0?'L':'R',hands=variant()===4?['L','R']:[k];if(u>.35&&u<.57){let f=Math.sin(Math.PI*(u-.35)/.22);for(let hand of hands){let m=viewer.W[viewer.jidx['Fist'+hand]],p=vfxPoint(m,0,0,.10),d=vfxNorm([m[8],m[9],m[10]]);fxLine(p.map((x,j)=>x-d[j]*.30),p,.055*f,'#d5a26c',.18);}}if(h&&t>=h.time&&t<h.time+.22){let v=(t-h.time)/.22;fxBurst(h.point,v,9,['#fce5b3','#e5ad68','#a66c3b'],10);}}
}
function labRender(){let el=document.getElementById('hedgeLabStatus');if(el)el.textContent='HP '+lab.hp.toFixed(0)+' / '+info[H].hp[star-1]+' · Стаки '+lab.stacks+'/5 · Спина '+lab.charge.toFixed(0)+'/'+(info[H].hp[star-1]*.2).toFixed(0)+(lab.mode?' · '+lab.mode:'');}
function spray(){let i=star-1,damage=[25,45,80][i]+lab.stacks*[15,25,40][i];lab.stacks=Math.min(5,lab.stacks+1);lab.mode='Q: '+damage+' шкоди';labRender();}
function damage(dir){let i=star-1,net=100*(1-(dir==='rear'?[.2,.3,.4][i]:dir==='side'?[.1,.15,.2][i]:0)),cap=info[H].hp[i]*.2;lab.dir=dir;lab.hp=Math.max(0,lab.hp-net);if(dir==='rear')lab.charge+=net;lab.trigger=lab.charge>=cap;if(lab.trigger)lab.charge-=cap;lab.mode='Отримано '+net.toFixed(0)+' / 100';if(lab.trigger){spray();lab.mode='Отримано '+net.toFixed(0)+' · '+lab.mode;}setClip('hit');labRender();}
const prevUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return prevUpdate.call(this,dt);};
const prevPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevPose(t);};
const prevEffects=effects;effects=function(dt){if(id===H)fx();else prevEffects(dt);};
const prevDur=clipDuration;clipDuration=function(){return id===H?D():prevDur();};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist();};
const prevContact=trainingContact;trainingContact=function(){if(id===H){training.contact=contact();return training.contact;}return prevContact();};
const prevDummy=dummyBoxesBase;dummyBoxesBase=function(z){if(id!==H)return prevDummy(z);return [{c:[0,.09,z],s:[.86,.18,.82],col:'#3e4843',base:true},{c:[0,.51,z],s:[.19,.72,.20],col:'#795238'},{c:[0,1.17,z],s:[.84,.93,.58],col:'#b39159',hit:true},{c:[0,1.88,z],s:[.51,.49,.50],col:'#c9ae78',hit:true},{c:[0,1.24,z-.33],s:[.29,.29,.07],col:'#713b2c'}];};
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H)return prevScene();let out=particles.slice();if(!training.enabled)return out;let z=dist(),h=contact(),a=h?clock-h.time:-1,impact=a>=0&&a<.2,positions=clip==='cast'?[[0,z],[-z*.85,-z*.45],[z*.85,-z*.45]]:clip==='hit'&&lab.dir==='rear'?[[0,-z]]:clip==='hit'&&lab.dir==='side'?[[z,0]]:[[0,z]];for(let [x,zz] of positions){for(let b of dummyBoxesBase(zz)){let p=b.c.slice();p[0]+=x;out.push({p,s:b.s[0],scale:b.s,col:impact&&b.hit?'#e7a666':b.col,em:0});}if(clip==='cast'&&h&&clock>=h.time&&lab.stacks>0)for(let k=0;k<Math.min(5,lab.stacks);k++)out.push({p:[x+(k-2)*.13,1.42,zz-.32],s:.04,scale:[.035,.035,.16],col:'#c28b52',em:.15});}return out;};
const prevCamera=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),z=dist(),fit=training.enabled;viewer.target=[0,1.27,fit&&clip!=='cast'&&clip!=='hit'?z*.34:0];viewer.dist=(fit?(clip==='cast'?8.1:5.7+Math.min(z,6)*.52):5.6)*Math.max(1,.95/(rect.width/Math.max(1,rect.height)));}prevCamera(dt);};
const prevSync=syncTraining;syncTraining=function(){if(id!==H){$('#dummyDistance').min='2.5';return prevSync();}$('#dummyDistance').min='1.3';for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}let z=dist(),el=$('#trainingStatus'),h=trainingContact(),past=h&&clock>=h.time;$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(1)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled;el.textContent=clip==='attack'?(['ЛІВИЙ ПРЯМИЙ','ПРАВИЙ ХУК','ЛІВИЙ ХУК','ПРАВИЙ АПЕРКОТ','УДАР ДВОМА ЛАПАМИ'][variant()]+' · '+(past?'КОНТАКТ':clock>=D()-.02?'ПРОМАХ':'ЗАМАХ')):clip==='cast'?'Q · '+(past?'КОЛЮЧКИ':'ЗАЛП'):clip==='hit'?'P · '+(lab.trigger?'АВТОЗАЛП':lab.dir==='rear'?'СПИНА':lab.dir==='side'?'БІК':'ПЕРЕД'):'ДВІ ЛАПИ · БЕЗ ЗБРОЇ';el.style.color=past?'#9ed3a2':'#e4b96c';};
function hedgeReference(){
const W=viewer.W,I=viewer.jidx,V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];let art='<svg xmlns="http://www.w3.org/2000/svg" width="660" height="320" viewBox="0 0 660 320"><rect width="660" height="320" fill="#19221e"/><text x="20" y="24" fill="#eac38a" font-size="14" font-family="sans-serif">ЇЖАЧОК · ★'+star+' · БЕЗ ЗБРОЇ</text>';
for(let [n,angle] of [28,90,180].entries()){let a=angle*Math.PI/180,eye=[Math.sin(a),.30,Math.cos(a)],right=[Math.cos(a),0,-Math.sin(a)],up=vfxNorm([-eye[0]*.30,1,-eye[2]*.30]),dot=(v,w)=>v.reduce((z,x,k)=>z+x*w[k],0),faces=[];for(let p of parts){if(star<p.st[0]||star>p.st[1])continue;let m=mvMul(W[I[p.j]],mvTRS(p.c,[0,0,0,1])),vs=V.map(v=>vfxPoint(m,...v.map((x,k)=>x*p.s[k]/2)));for(let [ids,norm] of F){let N=vfxPoint(m,...norm).map((x,k)=>x-m[12+k]);if(dot(N,eye)<=0)continue;let pts=ids.map(i=>vs[i]),light=.58+.42*Math.max(0,dot(N,[-.35,.8,.50])),color=mvHex(p.col).map(v=>Math.round(v*light*255));faces.push({depth:pts.reduce((x,p)=>x+dot(p,eye),0)/4,poly:'<polygon points="'+pts.map(v=>(110+n*220+dot(v,right)*73).toFixed(1)+','+(263-dot(v,up)*73).toFixed(1)).join(' ')+'" fill="rgb('+color.join(',')+')" stroke="#221c18" stroke-opacity=".22" stroke-width=".45"/>'});}}art+='<ellipse cx="'+(110+n*220)+'" cy="266" rx="70" ry="12" fill="#101611"/>'+faces.sort((x,y)=>x.depth-y.depth).map(x=>x.poly).join('')+'<text x="'+(110+n*220)+'" y="300" fill="#afbaaa" font-size="12" font-family="sans-serif" text-anchor="middle">'+['3/4','БОК','СПИНА'][n]+'</text>';}
return 'data:image/svg+xml,'+encodeURIComponent(art+'</svg>');
}
const prevInfo=renderInfo;renderInfo=function(){prevInfo();if(id!==H)return;const src=hedgeReference();$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Три ракурси поточної 3D-моделі · без зброї.';let b=document.createElement('div');b.innerHTML='<hr style="border:0;border-top:1px solid #49534d"><strong>Тест колючої спини</strong><div class="controls"><button data-h="front">100 · перед</button><button data-h="side">100 · бік</button><button data-h="rear">100 · спина</button><button data-h="q">Q · стак</button><button data-h="reset">Скинути</button></div><p class="hint" id="hedgeLabStatus"></p>';$('#abilities').append(b);b.querySelectorAll('button').forEach(x=>x.onclick=()=>{let k=x.dataset.h;if(k==='reset'){reset();setClip('idle');labRender();}else if(k==='q'){spray();setClip('cast');}else damage(k);});labRender();};
const prevLoad=load;load=function(n){if(n===H)reset(1);prevLoad(n);if(n===H){viewer._forgeCamera=null;state.yaw=32;state.pitch=15;}};
const prevClip=setClip;setClip=function(c){if(id===H){sprayCache=null;if(c!=='hit')lab.trigger=false;}prevClip(c);};
for(let b of document.querySelectorAll('#stars button'))b.addEventListener('click',()=>{if(id===H){reset();labRender();}});
let opt=document.createElement('option');opt.value=H;opt.textContent=info[H].name+' · 1 золота';$('#mobilePick').append(opt);renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();
/* FORGE_STUDIO_UI_V2 */
(()=>{'use strict';const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const icons={roster:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',viewer:'<path d="M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',stats:'<path d="M4 20V4m0 16h17M8 16v-5m5 5V7m5 9V3"/>',reference:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-5 4 4 4-6 4 5"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
function init(){if(document.body.dataset.forgeUi)return;document.body.dataset.forgeUi='2';
const header=q('header'),brand=header.firstElementChild,mark=document.createElement('span');mark.className='forge-mark';mark.innerHTML=svg('viewer');const group=document.createElement('div');group.className='forge-brand';header.insertBefore(group,brand);group.append(mark,brand);const tools=document.createElement('div');tools.className='forge-head-tools';const v=document.createElement('span');v.className='forge-release';v.textContent='STUDIO 2.0';tools.append(v,q('#rendererLabel'));header.append(tools);
const nav=q('.mobile-nav');const roster=document.createElement('button');roster.type='button';roster.dataset.tab='roster';nav.prepend(roster);
const labels={roster:'Каталог',viewer:'3D-модель',stats:'Уміння',reference:'Референс'};
function tab(name,scroll=true){document.body.dataset.mobileTab=name;qa('.mobile-nav button').forEach(b=>{const on=b.dataset.tab===name;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))});if(scroll)window.scrollTo({top:0,behavior:'instant'});}
nav.setAttribute('role','tablist');qa('.mobile-nav button').forEach(b=>{const n=b.dataset.tab;b.innerHTML=svg(n)+'<span>'+labels[n]+'</span>';b.setAttribute('role','tab');b.onclick=()=>tab(n);});tab('viewer',false);
const left=q('.left'),eyebrow=left.querySelector('.eyebrow');const title=document.createElement('div');title.className='forge-roster-title';title.innerHTML='<strong>Персонажі</strong><span class="forge-roster-count" id="forgeRosterCount"></span>';eyebrow.replaceWith(title);
const search=q('#search'),filter=document.createElement('div');filter.className='forge-filters';filter.innerHTML='<select id="forgePrice" aria-label="Вартість персонажа"><option value="">Усі ціни</option></select><select id="forgeOrigin" aria-label="Походження персонажа"><option value="">Усі альянси</option></select>';search.after(filter);
const catalog=q('#catalog'),count=q('#forgeRosterCount'),price=q('#forgePrice'),origin=q('#forgeOrigin');const empty=document.createElement('p');empty.className='forge-empty';empty.textContent='Немає персонажів за цими фільтрами.';empty.hidden=true;catalog.after(empty);
const getEntries=()=>typeof info!=='undefined'?Object.entries(info):[];const entries=getEntries();for(const n of [...new Set(entries.map(([k,a])=>a.price))].sort((a,b)=>a-b)){const o=document.createElement('option');o.value=n;o.textContent=n+' золота';price.append(o)}for(const n of [...new Set(entries.map(([k,a])=>a.origin))].sort((a,b)=>a.localeCompare(b,'uk'))){const o=document.createElement('option');o.value=n;o.textContent=n;origin.append(o)}
function updateRoster(){const map=Object.fromEntries(getEntries());let visible=0;for(const b of catalog.querySelectorAll('.unit')){const a=map[b.dataset.id];if(!a)continue;const match=(!price.value||String(a.price)===price.value)&&(!origin.value||a.origin===origin.value);b.hidden=!match;if(match)visible++;const avatar=b.querySelector('.avatar');if(avatar){const short=a.name.split(/[\s–-]+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase();if(avatar.textContent!==short)avatar.textContent=short;}b.setAttribute('aria-current',b.classList.contains('active')?'true':'false');}count.textContent=visible+' / '+getEntries().length;empty.hidden=visible!==0;}
price.addEventListener('change',updateRoster);origin.addEventListener('change',updateRoster);search.addEventListener('input',()=>queueMicrotask(updateRoster));const obs=new MutationObserver(()=>updateRoster());obs.observe(catalog,{childList:true});updateRoster();left.querySelector('.foot').innerHTML=getEntries().length+' персонажів · 3 зіркові форми<br>Chees / Character Forge';
catalog.addEventListener('click',e=>{if(e.target.closest('.unit')&&matchMedia('(max-width:900px)').matches)tab('viewer');});
const camera=q('.camera'),full=document.createElement('button');full.className='forge-full';full.type='button';full.textContent='⛶';full.setAttribute('aria-label','Розгорнути 3D-модель');full.title='Повноекранний перегляд';camera.append(full);
function expand(on){document.body.classList.toggle('forge-expanded',on);full.textContent=on?'✕':'⛶';full.setAttribute('aria-label',on?'Закрити повноекранний режим':'Розгорнути 3D-модель');full.setAttribute('aria-pressed',String(on));requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));}
full.onclick=()=>expand(!document.body.classList.contains('forge-expanded'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('forge-expanded'))expand(false)});
q('#download').textContent='Експорт JSON ↓';q('#search').placeholder='Пошук за назвою…';
for(const b of qa('.stars button'))b.setAttribute('aria-label','Рівень '+b.dataset.star+' зірки');
const section=document.createElement('div');section.className='forge-section-title';section.innerHTML='<span>Бойове тестування</span><small>Манекен / VFX</small>';q('.training').before(section);
const play=document.createElement('div');play.className='forge-section-title';play.innerHTML='<span>Таймлайн і відтворення</span><small>30 FPS</small>';q('.timeline-meta').before(play);
const mq=matchMedia('(max-width:900px)');mq.addEventListener?.('change',()=>{if(!mq.matches)tab('viewer',false);expand(false)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
