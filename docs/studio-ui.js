/* HEDGEHOG_NATIVE_V9 — compact athletic hedgehog, tapered muzzle, close-set swept spines */
(function installHedgehog(){
'use strict';
const H='hedgehog',joints=[],parts=[],baseEuler={},quills=[];
const fur='#b67e50',cream='#f2c99a',tan='#e1af77',dark='#402920',brown='#70452d',red='#a63529';
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.03,0]);J('Head','Body',[0,.54,.30]);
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
// Long, low rear-heavy ellipsoid. One continuous dorsal shell and a separate forward head.
const shell={c:[0,.09,.06],r:[.54,.63,.36]};
// Torso cross-sections: a full shoulder/upper-back cap, tapered waist and tucked rump.
function bodyProfile(y){const k=Math.max(0,1-(y/.65)**2),f=Math.sqrt(k),lower=clamp((.17-y)/.60,0,1);return {w:.54*f*(1-.34*lower),back:.36*f*(1-.66*lower),front:.43*f*(1-.18*lower),z:.055+.12*lower};}
for(let row=0;row<9;row++){const y=-.65+(row+.5)*1.30/9,p=bodyProfile(y),dy=1.30/9,dx=2*p.w/7;
 for(let i=0;i<7;i++){const x=-p.w+(i+.5)*dx,k=Math.sqrt(Math.max(0,1-(x/p.w)**2)),z0=p.z-p.back*k,z1=p.z+p.front*k,mid=p.z+.03;
  B('Body',[x,.09+y,(z0+mid)/2],[dx+.003,dy+.003,mid-z0+.003],y>.12?'#674735':'#9e6d49');
  B('Body',[x,.09+y,(z1+mid)/2],[dx+.003,dy+.003,Math.max(.01,z1-mid)+.003],Math.abs(x)<p.w*.55?'#dfb17f':fur);
 }
}
B('Body',[0,-.34,.40],[.34,.085,.055],brown);B('Body',[0,-.34,.437],[.12,.11,.035],'#b98747');B('Body',[0,-.34,.459],[.060,.055,.018],dark);
// Tiny neck knot on the chest, no wrap-around band or quills on the head.
J('Scarf','Body',[-.20,.12,.48],[0,0,-12]);B('Scarf',[0,0,0],[.15,.10,.08],red);B('Scarf',[-.06,-.10,.015],[.10,.17,.06],'#8c2c24');
rounded('Head',[0,.025,0],[.445,.36,.34],8,9,(x,y,front)=>front?(Math.abs(x)<.23?'#e7b77e':tan):'#a76e47');
// A stepped wedge, widening towards the cheeks, not a rectangular snout.
for(let [z,w,h,y] of [[.28,.53,.27,-.09],[.355,.44,.235,-.075],[.43,.34,.19,-.055],[.50,.24,.15,-.035]])B('Head',[0,y,z],[w,h,.096],cream);
B('Head',[0,-.012,.573],[.155,.115,.115],'#30221d');B('Head',[0,.025,.62],[.088,.032,.019],'#574238');B('Head',[0,-.145,.407],[.12,.024,.025],'#694132');
for(const side of [-1,1]){
 const k=side<0?'L':'R';
 J('Ear'+k,'Head',[side*.34,.265,-.015],[0,0,-side*22]);B('Ear'+k,[0,.06,0],[.19,.22,.15],fur);B('Ear'+k,[0,.155,0],[.12,.065,.13],fur);B('Ear'+k,[0,.066,.085],[.105,.125,.032],'#bd8169');
 J('Eye'+k,'Head',[side*.211,.116,.292],[0,side*15,0]);B('Eye'+k,[0,0,0],[.167,.165,.052],'#f6dfb4');B('Eye'+k,[-side*.015,-.009,.033],[.09,.125,.035],'#30221d');B('Eye'+k,[-side*.032,.028,.052],[.027,.028,.012],'#fff4d8');J('Brow'+k,'Head',[side*.21,.218,.292],[0,side*15,side*13]);B('Brow'+k,[0,0,0],[.19,.055,.058],dark);
 J('Arm'+k,'Body',[side*.465,.19,.225]);J('Elbow'+k,'Arm'+k,[0,-.39,0]);J('Fist'+k,'Elbow'+k,[0,-.37,0]);
 B('Arm'+k,[0,-.155,0],[.275,.39,.29],fur);B('Elbow'+k,[0,-.155,0],[.285,.36,.29],tan);B('Elbow'+k,[0,-.19,0],[.29,.125,.31],brown);B('Fist'+k,[0,0,.015],[.31,.26,.33],tan);for(let n=0;n<3;n++)B('Fist'+k,[(n-1)*.091,.033,.183],[.069,.12,.064],cream);B('Fist'+k,[-side*.133,-.035,.07],[.10,.145,.16],fur);
 J('Hip'+k,'Root',[side*.30,.55,.03]);J('Knee'+k,'Hip'+k,[0,-.32,0]);J('Foot'+k,'Knee'+k,[0,-.30,0]);
 // Articulated, stepped animal paws: oval cross-sections instead of two solid cubes.
 // Keep IK pivots and bone lengths unchanged. Adjacent slices touch and taper.
 function legSlice(j,y,w,h,d,z,main,edge){
  B(j,[0,y,z],[w*.56,h,d],main);
  for(const sign of [-1,1])B(j,[sign*w*.39,y,z+.012],[w*.22,h,d*.72],edge);
 }
 const hip='Hip'+k,shin='Knee'+k,paw='Foot'+k;
 for(const [y,w,h,d,z,c,e] of [
  [-.035,.304,.15,.278,-.014,'#9b6946','#805337'],
  [-.157,.273,.103,.257,.008,fur,'#9a6544'],
  [-.251,.225,.087,.216,.036,fur,'#a46e47'],
  [-.310,.185,.054,.184,.023,'#b67e50','#98643f']
 ])legSlice(hip,y,w,h,d,z,c,e);
 // Patella blends into the thigh; shin narrows into a compact hock.
 for(const [y,w,h,d,z,c,e] of [
  [.008,.214,.102,.218,.048,tan,fur],
  [-.077,.205,.076,.201,.015,fur,'#a06b44'],
  [-.153,.173,.076,.174,-.008,fur,'#98643f'],
  [-.225,.148,.068,.151,-.014,'#ad754b','#95623e'],
  [-.277,.143,.036,.142,.004,'#97603e','#805337']
 ])legSlice(shin,y,w,h,d,z,c,e);
 // Heel, instep, and three independently shaped digits with short dark claws.
 legSlice(paw,-.024,.244,.086,.246,.060,'#81543a','#704731');
 legSlice(paw,.036,.225,.052,.224,.056,fur,'#9c6743');
 legSlice(paw,.086,.170,.054,.157,.020,fur,'#9a6340');
 for(let n=0;n<3;n++){
  const x=(n-1)*.081,mid=n===1,front=mid?.246:.224;
  B(paw,[x,-.027,front-.038],[.078,.076,.119],fur);
  B(paw,[x,.020,front-.043],[.066,.026,.094],tan);
  B(paw,[x,-.025,front+.029],[.048,.052,.050],'#79543a');
  B(paw,[x,-.035,front+.059],[.032,.034,.027],dark);
 }

 B('Arm'+k,[0,-.055,-.015],[.30,.115,.31],'#88624a',[2,3]);B('Arm'+k,[0,-.055,-.015],[.325,.065,.335],'#b49a7d',[3,3]);B('Elbow'+k,[0,-.18,.01],[.31,.09,.33],'#c38b4e',[3,3]);
}
for(const d of [-1,1]){B('Head',[d*.205,-.105,.245],[.16,.19,.135],cream);B('Fist'+(d<0?'L':'R'),[0,-.10,.07],[.24,.07,.22],fur);}
function quill(at,dir,len,w,row,parent='Body'){
 const n='Quill'+quills.length,dy=Math.asin(dir[0])*180/Math.PI,rx=Math.atan2(-dir[1],dir[2])*180/Math.PI;
 J(n,parent,at,[rx,dy,0]);quills.push({n,rx,dy,at,len,row,dir,parent});
 // Overlapping tapered wedges with a narrow root, dark shaft, and ivory tip.
 for(let rank=1;rank<=3;rank++){const L=len*(1+.075*(rank-1)),pal=rank===3?['#52352a','#8e5c3b','#d8b381']:rank===2?['#50362b','#805337','#c4a172']:['#463229','#724b34','#b48d62'];
  B(n,[0,0,L*.10],[w,w*.88,L*.30],pal[0],[rank,rank]);
  B(n,[0,0,L*.36],[w*.77,w*.68,L*.30],pal[0],[rank,rank]);
  B(n,[0,0,L*.62],[w*.51,w*.45,L*.28],pal[1],[rank,rank]);
  B(n,[0,0,L*.83],[w*.31,w*.28,L*.19],pal[1],[rank,rank]);
  B(n,[0,0,L*.96],[w*.15,w*.14,L*.11],pal[2],[rank,rank]);
 }
}
// The spine is a close-fitting cap, not a second sphere. Short rear/lower quills, longest on the crown.
for(let row=0;row<6;row++){const y=[-.16,-.015,.13,.27,.40,.52][row],p=bodyProfile(y),N=[3,5,7,9,9,7][row];
 for(let i=0;i<N;i++){const spread=[.68,.87,1.04,1.12,1.10,.93][row],a=-spread+2*spread*i/(N-1)+(row%2?.028:-.028),x=Math.sin(a),z=Math.cos(a),edge=Math.abs(a)>.77,noise=vfxRand(row*19+i);
  const jitter=vfxRand(200+row*19+i)-.5,at=[x*(p.w-.015)+jitter*.035,.09+y+jitter*.065,p.z-(p.back+.006)*z];
  // Growth follows the dorsal surface: bottom points sweep down/back, crown points up/back. No front-facing collar.
  const dir=vfxNorm([x*.65+jitter*.31,[-.22,.04,.22,.43,.65,.83][row]+jitter*.27,-.88*z-.15]);
  quill(at,dir,[.095,.13,.18,.23,.25,.22][row]*(edge?.81:1)+.042*noise,edge?.083:.102,row);
 }
}
// Small rear crown patch joins the silhouette of the head and back without a collar.
for(let i=0;i<5;i++){let x=(i-2)*.125,y=.26-.045*Math.abs(i-2),z=-.14-.035*Math.abs(i-2);quill([x,y,z],vfxNorm([x*.92,.66,-.83]),.14+.025*vfxRand(i+500),.086,5,'Head');}
MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.7.0',name:'Їжачок-хитрячок',weapon:'none',attack:'bare_paws',skills:{q:{id:'quill_spray',radiusCells:2,base:[25,45,80],perStack:[15,25,40],maxStacks:5},passive:{id:'spiky_back',rear:[.2,.3,.4],side:[.1,.15,.2],triggerMaxHp:.2}}}};
let ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#222820"/><text x="320" y="160" fill="#e8b880" font-size="26" text-anchor="middle" font-family="sans-serif">Їжачок-хитрячок</text><text x="320" y="205" fill="#c6a37b" font-size="18" text-anchor="middle" font-family="sans-serif">Бій двома лапами · без зброї</text></svg>');
info[H]={name:'Їжачок-хитрячок',no:14,price:1,role:'melee',class:'Звір / Танк',origin:'Лісові',hp:[600,1080,1944],atk:[55,91,150],range:1,as:1,move:2,mana:60,ref,colors:[dark,fur,cream,red,brown,'#e6ac60'],q:'Колючий залп',qt:'Фізична шкода 25/45/80 + 15/25/40 за попередній стак, до 5. Радіус 2 клітини. Без перекату.',p:'Колюча спина',pt:'Спина −20/30/40% шкоди, боки −10/15/20%. Отримано зі спини 20% max HP — безкоштовний Q.',e2:'Міцніші голки і захист спини.',e3:'Посилені голки та накопичувана шкода.',notes:'V9 · сегментовані стегна, коліна та гомілки, округлені стопи з трьома пальцями й кігтями; компактна спина і спрямовані голки. Баланс не змінено.'};
const D=()=>({idle:3.2,walk:.88,attack:1.04,cast:1.70,hit:.98,stun:1.6,knock:1.04,jump:1.04,victory:2.6,death:1.95})[clip]||1.2;
const dist=()=>training.preset==='auto'?(clip==='cast'?2.8:1.55):training.preset==='near'?1.55:training.preset==='far'?6:training.distance;
const E=x=>forgeEase(x);
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){if(u<=keys[i][0]){let [a,b]=keys[i-1],[c,d]=keys[i],f=E((u-a)/(c-a));return Array.isArray(b)?b.map((x,j)=>x+(d[j]-x)*f):b+(d-b)*f;}}return keys.at(-1)[1];}
let lab={stacks:0,charge:0,hp:600,mode:'',trigger:false,dir:'rear'};
function reset(rank=star){lab={stacks:0,charge:0,hp:info[H].hp[rank-1],mode:'',trigger:false,dir:'rear'};}
const variant=()=>((attackIndex-1)%5+5)%5;
function arm(k,target){
 const W=viewer.W,I=viewer.jidx,B=W[I.Body],side=k==='L'?-1:1,origin=vfxPoint(B,side*.465,.19,.225),delta=target.map((v,i)=>v-origin[i]),d=Math.hypot(...delta)||.001,unit=delta.map(v=>v/d),l=clamp(d,.065,.755),a=.39,b=.37,end=origin.map((v,i)=>v+unit[i]*l),along=(a*a-b*b+l*l)/(2*l),height=Math.sqrt(Math.max(0,a*a-along*along)),pole=vfxPoint(B,side*1.18,-.30,.30).map((v,i)=>v-origin[i]),dot=pole.reduce((s,v,i)=>s+v*unit[i],0),perp=vfxNorm(pole.map((v,i)=>v-dot*unit[i])),elbow=origin.map((v,i)=>v+unit[i]*along+perp[i]*height);
 W[I['Arm'+k]]=mvTRS(origin,mvSwing([0,-1,0],vfxNorm(elbow.map((v,i)=>v-origin[i]))));W[I['Elbow'+k]]=mvTRS(elbow,mvSwing([0,-1,0],vfxNorm(end.map((v,i)=>v-elbow[i]))));const f=vfxNorm(end.map((v,i)=>v-elbow[i]));W[I['Fist'+k]]=mvTRS(end,mvSwing([0,0,1],f));
}
function leg(k,target){
 const W=viewer.W,I=viewer.jidx,R=W[I.Root],side=k==='L'?-1:1,origin=vfxPoint(R,side*.30,.55,.03),d=target.map((x,i)=>x-origin[i]),n=Math.hypot(...d)||.001,v=d.map(x=>x/n),L=clamp(n,.06,.619),a=.32,b=.30,along=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-along*along)),end=origin.map((x,i)=>x+v[i]*L),pole=[side*.20,0,1],dot=pole.reduce((z,x,i)=>z+x*v[i],0),p=vfxNorm(pole.map((x,i)=>x-dot*v[i])),knee=origin.map((x,i)=>x+v[i]*along+p[i]*h);
 W[I['Hip'+k]]=mvTRS(origin,mvSwing([0,-1,0],vfxNorm(knee.map((x,i)=>x-origin[i]))));
 W[I['Knee'+k]]=mvTRS(knee,mvSwing([0,-1,0],vfxNorm(end.map((x,i)=>x-knee[i]))));
 W[I['Foot'+k]]=mvTRS(end,mvQeuler(0,side*7,0));
}
function pose(t,initial=false){
 const P=viewer.pose,I=viewer.jidx,C=initial?'idle':clip,u=clamp(t/(initial?3.2:D()),0,1),a=u*2*Math.PI,s=Math.sin(a),bell=Math.sin(Math.PI*u);
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let targets={L:[-.52,.03,.62],R:[.52,.03,.62]},feet={L:[-.32,.071,.04],R:[.32,.071,.04]},wind=0,hit=0,flare=0;
 r('Body',3+1.6*s,2*s,1.4*s);r('Head',-3+2*s,-4*s,2*s);tr('Body',0,.025*s,0);r('Scarf',0,8*s,-12+5*s);
 if(C==='walk'){
  tr('Root',.025*s,.025*(1-Math.cos(2*a)),0);for(let k of ['L','R']){let d=k==='L'?-1:1,phase=(u+(k==='L'?0:.5))%1,swing=phase>.58,tt=swing?(phase-.58)/.42:phase/.58;feet[k]=[d*.32,.071+(swing?.13*Math.sin(Math.PI*tt):0),swing?-.16+.32*E(tt):.16-.32*tt];targets[k]=[d*.57,-.04,.46+.15*s*d];}
  r('Body',7,7*s,3*s);r('Head',-5,-4*s,-2*s);r('Scarf',7*Math.sin(a-.65),9*s,-12+7*Math.sin(a-.4));
 }
 if(C==='attack'){
 const v=variant(),k=v%2===0?'L':'R',other=k==='L'?'R':'L',side=k==='L'?-1:1,hook=v===1||v===2,upper=v===3,double=v===4;
 wind=K(u,[[0,0],[.12,.25],[.28,1],[.40,.28],[.48,0],[1,0]]);
 hit=K(u,[[0,0],[.28,0],[.40,.48],[.48,1],[.59,.78],[.72,.35],[.90,0],[1,0]]);
 const step=K(u,[[0,0],[.12,0],[.30,.64],[.41,1],[.66,1],[.92,0],[1,0]]);
 const lift=K(u,[[0,0],[.12,0],[.26,.085],[.41,0],[.67,0],[.80,.065],[.92,0],[1,0]]);
 const load=K(u,[[0,0],[.28,1],[.47,0],[1,0]]);
 tr('Root',double?0:side*(.08*wind-.045*hit),-(upper?.15:.085)*load+(upper?.055:.012)*hit,.35*step-.07*wind);
 r('Body',3+(upper?14:-12)*wind+(upper?-15:12)*hit,double?0:side*(hook?39:upper?25:22)*wind-side*(hook?33:upper?20:19)*hit,double?0:side*(10*wind-7*hit));
 r('Head',-3-7*wind+2*hit,double?0:-side*(hook?28:16)*wind+side*(hook?23:12)*hit,0);
 for(const hand of ['L','R']){let d=hand==='L'?-1:1,lead=hand===k;
  feet[hand]=[d*(.32+(lead?.035*step:0)),.071+(lead?lift:0),lead?.04+.30*step:.04];
 }
 const guard=[side*.52,.03,.62],back=[side*(hook?.98:.78),upper?-.39:.02,hook?.23:.17];
 targets[k]=K(u,[[0,guard],[.12,[side*.60,.10,.53]],[.28,back],[.36,[side*(hook?.85:.57),upper?-.24:.07,.48]],[.48,[side*(hook?.19:.25),upper?.31:.06,1.08]],[.59,[side*(hook?-.16:.18),upper?.38:.05,.91]],[.73,[side*.58,.09,.65]],[.92,guard],[1,guard]]);
 targets[other]=[-side*(.52+.08*wind),.03+.09*wind,.62-.09*hit];
 if(double){r('Body',3-16*wind+19*hit,0,0);r('Head',-3-5*wind,0,0);for(const hand of ['L','R']){let d=hand==='L'?-1:1;targets[hand]=K(u,[[0,[d*.52,.03,.62]],[.28,[d*.90,.08,.14]],[.38,[d*.63,.10,.60]],[.48,[d*.27,.06,1.09]],[.61,[d*.26,.08,.90]],[.79,[d*.60,.10,.59]],[1,[d*.52,.03,.62]]]);}}
 }
 if(C==='cast'){
  wind=K(u,[[0,0],[.18,.45],[.34,1],[.40,1],[.46,0],[1,0]]);
  flare=K(u,[[0,0],[.37,0],[.43,1],[.54,.42],[.67,.17],[1,0]]);
  tr('Root',0,-.17*wind+.025*flare,0);r('Body',3+41*wind-15*flare,0,0);r('Head',-3-18*wind+7*flare,0,0);
  for(let k of ['L','R']){let d=k==='L'?-1:1;feet[k]=[d*(.32+.06*wind),.071,.04];targets[k]=[d*(.54+.20*flare),.03-.17*wind,.62-.15*flare];}
 }
 if(C==='hit'||C==='knock'){let k=K(u,[[0,0],[.18,1],[.40,.48],[1,0]]),rear=lab.dir==='rear',side=lab.dir==='side';tr('Root',side?-.13*k:0,C==='knock'?.28*bell:0,side?0:(rear?.16:-.19)*k);r('Body',(rear?24:-17)*k,side?-12*k:0,side?17*k:5*k);r('Head',(rear?-13:9)*k,0,side?8*k:0);for(let hand of ['L','R']){let d=hand==='L'?-1:1;targets[hand]=[d*(.48+.12*k),.08+.16*k,.51-.16*k];r('Knee'+hand,18*k,0,0);}flare=(lab.trigger?1:lab.dir==='front'?0:.36)*K(u,[[0,0],[.17,1],[.45,.5],[1,0]]);}
 if(C==='stun'){r('Body',5*s,0,7*s);r('Head',7*s,10*Math.cos(a),8*s);}
 if(C==='jump'||C==='victory'){let k=C==='victory'?Math.sin(Math.PI*u*2)**2:bell;tr('Root',0,.48*k,0);for(let x of ['L','R']){r('Hip'+x,-22*k,0,0);r('Knee'+x,35*k,0,0);targets[x]=[(x==='L'?-1:1)*.61,.12+.50*k,.33];}r('Head',-10*k,0,0);}
 if(C==='death'){let k=K(u,[[0,0],[.25,.12],[.72,1],[1,1]]);r('Root',0,0,78*k);tr('Root',0,.52*k,0);r('Body',12*k,0,0);targets={L:[-.66,-.20,.30],R:[.66,-.20,.30]};}
 for(let q of quills){
  let pulse=(C==='idle'||C==='walk')?1.6*(Math.sin(a-q.row*.45)-Math.sin(-q.row*.45)):0;
  let local=C==='hit'?(lab.dir==='rear'?1:lab.dir==='side'?Math.max(0,q.at[0]/.6):0):1;
  const wave=C==='cast'?K(u,[[0,0],[.14+(.06*(6-q.row)/6),0],[.30+(.06*(6-q.row)/6),1],[.40,1],[.46,0],[1,0]]):0;let erect=flare*local*(q.dir[1]<-.1?7:23),flatten=C==='cast'?wave*17:0;
  // negative local Z sweep is preserved; only pitch and minor lateral spread change.
  r(q.n,q.rx+erect-flatten+pulse,q.dy*(1+.16*flare*local),0);
 }
 let blink=C==='idle'?Math.max(0,1-Math.abs(u-.69)/.022):0;for(let k of ['L','R']){tr('Eye'+k,0,-.04*blink,-.08*blink);r('Brow'+k,0,(k==='L'?-1:1)*15,(k==='L'?-1:1)*(13+wind*12));}
 viewer._fk(0);let body=viewer.W[I.Body];for(let k of ['L','R']){arm(k,vfxPoint(body,...targets[k]));if(['idle','walk','attack','cast','stun'].includes(C))leg(k,feet[k]);}
}
function contact(){
 if(!training.enabled||!['cast','attack'].includes(clip))return null;const z=dist();
 if(clip==='cast')return z<=3.35?{time:.71+z*.10,point:[0,1.15,z-.25]}:null;
 let key=[star,attackIndex,z].join('/');if(viewer._hedgeContact?.key===key)return viewer._hedgeContact.value;
 let oldW=viewer.W,oldP=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();let value=null,k=variant()%2===0?'L':'R';
 for(let t=.31;t<=.66;t+=.012){pose(t);let hands=variant()===4?['L','R']:[k];for(let hand of hands){let p=vfxPoint(viewer.W[viewer.jidx['Fist'+hand]],0,0,.18);if(Math.abs(p[0])<.57&&p[1]>.62&&p[1]<1.80&&Math.abs(p[2]-z)<.44){value={time:t,point:[p[0],p[1],z-.29]};break;}}if(value)break;}
 viewer.W=oldW;viewer.pose=oldP;viewer._hedgeContact={key,value};return value;
}
// Deterministic ballistic paths cached per cast, including actual radial target impacts.
let sprayCache=null;
const Q_RELEASE=.71;
function spraySockets(release){
 const z=dist(),key=[star,clip,release,lab.dir,z,training.enabled].join('/');
 if(sprayCache?.key===key)return sprayCache.data;
 const oldW=viewer.W,oldP=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();pose(release);
 const sockets=quills.filter(q=>q.parent==='Body').map(q=>{let m=viewer.W[viewer.jidx[q.n]];return {p:vfxPoint(m,0,0,q.len*.75),d:vfxNorm([m[8],m[9],m[10]]),q};});
 viewer.W=oldW;viewer.pose=oldP;
 const targets=training.enabled&&z<=3.35?(clip==='cast'?[[0,z],[-z*.85,-z*.45],[z*.85,-z*.45]]:[[0,-z]]):[];
 const count=[18,21,24][star-1],shots=[];
 for(let i=0;i<count;i++){
  const aimed=i<targets.length,T=aimed?targets[i]:null,angle=aimed?Math.atan2(T[0],T[1]):(i-targets.length)*2.399963,dx=Math.sin(angle),dz=Math.cos(angle),rnd=vfxRand(i+19),forward=dz>.15;
  let src=sockets[0],score=-Infinity;
  for(let q of sockets){const v=q.d[0]*dx+q.d[2]*dz+(forward?q.p[1]*2.4:0)+vfxRand(i*91+q.q.row*17)*.12;if(v>score){score=v;src=q;}}
  const p=src.p,delay=aimed?0:(i%4)*.026,duration=aimed?z*.10:.27+.13*rnd,R=2.6+.55*rnd;
  const end=aimed?[T[0]*.91,1.17+(i%2)*.13,T[1]*.91]:[dx*R,.19+.25*rnd,dz*R];
  const control=forward?[p[0]+dx*.12,p[1]+1.03,p[2]+.32]:[p[0]+dx*.78,p[1]+.28+.22*rnd,p[2]+dz*.78];
  shots.push({p,control,end,delay,duration,aimed,rnd});
 }
 sprayCache={key,data:{shots,targets}};return sprayCache.data;
}
function curve(q,u){const v=1-u;return q.p.map((x,k)=>v*v*x+2*v*u*q.control[k]+u*u*q.end[k]);}
function quillFX(t,release=Q_RELEASE){
 const age=t-release;if(age<0||age>.72)return;const S=spraySockets(release);
 for(let i=0;i<S.shots.length;i++){
  const q=S.shots[i],v=(age-q.delay)/q.duration;
  if(v>=0&&v<=1){
   const p=curve(q,v),vel=q.p.map((x,k)=>2*(1-v)*(q.control[k]-x)+2*v*(q.end[k]-q.control[k])),f=vfxNorm(vel),L=(q.aimed?.58:.35)+.17*q.rnd,at=d=>p.map((x,k)=>x+f[k]*d);
   // Three-tone tapered physical projectile + one thin streak, not a glowing beam.
   fxLine(at(-L*.63),at(-L*.23),.095,'#553326',0);
   fxLine(at(-L*.23),at(L*.17),.075,'#ad7548',.08);
   fxLine(at(L*.17),at(L*.42),.037,'#ffdfa3',.48);
   if(i%2===0&&v>.08){fxLine(curve(q,Math.max(0,v-.22)),at(-L*.63),.043,'#e1ae70',.30);if(q.aimed)fxLine(curve(q,Math.max(0,v-.27)),curve(q,Math.max(0,v-.15)),.023,'#ffe0a6',.38);}
  }else if(v>1&&age-q.delay-q.duration<.18&&(q.aimed||i%4===0)){
   const f=(age-q.delay-q.duration)/.18;
   fxBurst(q.end,f,27+i,['#ffdda0','#c38a54','#7a5239'],q.aimed?7:3);if(q.aimed&&f<.70){let r=.12+f*.42;for(let j=0;j<4;j++){let a=j*Math.PI/2+.24,b=a+.45;fxLine([q.end[0]+Math.cos(a)*r,q.end[1]+Math.sin(a)*r,q.end[2]],[q.end[0]+Math.cos(b)*r,q.end[1]+Math.sin(b)*r,q.end[2]],.036*(1-f),'#ffc984',.45);}}
  }
 }
 // Brief low dust fan, broken into staggered sectors rather than a full ring.
 if(age<.29){let u=age/.29;for(let i=0;i<12;i++){let a=Math.PI*.45+i*Math.PI*1.10/11,dx=Math.sin(a),dz=Math.cos(a),r=.54+u*1.75,y=.05+.13*Math.sin(Math.PI*u);fxLine([dx*r,y,dz*r],[dx*(r+.24+.10*vfxRand(i)),y+.025,dz*(r+.24)],.095*(1-u),'#a68a62',0);}}
 // Directional backflash, a compact burst of short dry splinters rather than a glow sphere.
 if(age<.12){let f=age/.12;for(let i=0;i<8;i++){let q=S.shots[(i*3)%S.shots.length],p=q.p,d=vfxNorm(q.control.map((x,k)=>x-p[k]));fxLine(p.map((x,k)=>x+d[k]*f*.18),p.map((x,k)=>x+d[k]*(.19+f*.23)),.05*(1-f),'#ffdfaa',.65);}}
}
function fx(){particles=[];flash=0;if(!viewer)return;let t=clock;
 if(clip==='cast'){
  if(t>.24&&t<Q_RELEASE){let f=Math.sin(Math.PI*(t-.24)/(Q_RELEASE-.24)),row=Math.min(6,Math.floor((t-.24)/.47*7));for(let q of quills){if(q.row!==row||q.n.slice(-1)%2)continue;let m=viewer.W[viewer.jidx[q.n]];fxLine(vfxPoint(m,0,0,q.len*.34),vfxPoint(m,0,0,q.len*.76),.036*f,'#dca56b',.28);}}
  quillFX(t);
 }
 if(clip==='hit'&&lab.trigger)quillFX(t,.17);
 if(clip==='hit'&&t>.08&&t<.30&&lab.dir!=='front'){
  let u=(t-.08)/.22,selected=quills.filter(q=>q.row%2===0&&(lab.dir==='rear'?Math.abs(q.at[0])<.36:q.at[0]>.25));
  for(let q of selected.slice(0,7)){let m=viewer.W[viewer.jidx[q.n]];fxLine(vfxPoint(m,0,0,q.len*.55),vfxPoint(m,0,0,q.len+.13*u),.045*(1-u),'#eac58c',.48);}
 }
 if(clip==='attack'){
  let h=contact(),u=t/D(),k=variant()%2===0?'L':'R',hands=variant()===4?['L','R']:[k];
  if(u>.35&&u<.59){
   let f=Math.sin(Math.PI*(u-.35)/.24),style=variant();
   for(let hand of hands){let m=viewer.W[viewer.jidx['Fist'+hand]],p=vfxPoint(m,0,0,.13),d=vfxNorm([m[8],m[9],m[10]]),side=hand==='L'?-1:1;
    fxLine(p.map((x,j)=>x-d[j]*.34),p,.052*f,'#d7ad79',.23);
    // Hook and uppercut get a compact oriented crescent; jab stays straight and narrow.
    if(style===1||style===2||style===3){for(let j=0;j<4;j++){let a=j*.24,b=a+.24,at=a=>style===3?[p[0],p[1]-.28*Math.sin(a),p[2]-.30*(1-Math.cos(a))]:[p[0]+side*.34*Math.sin(a),p[1]-.045,p[2]-.34*(1-Math.cos(a))];fxLine(at(a),at(b),.045*f*(1-j*.15),'#f5cb91',.27);}}
   }
  }
  if(h&&t>=h.time&&t<h.time+.24){
   let v=(t-h.time)/.24,p=h.point;fxBurst(p,v,9,['#fff0c4','#dba56b','#95613d'],12);
   if(v<.6){let f=1-v/.6,r=.12+.40*v;for(let j=0;j<6;j++){let a=j*Math.PI/3+.12;fxLine([p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]],[p[0]+Math.cos(a+.37)*r,p[1]+Math.sin(a+.37)*r,p[2]],.044*f,'#ffe2ac',.50);}}
   if(v<.85){for(let j=0;j<4;j++){let a=j*Math.PI/2+.5,r=.16+v*.45;fxLine([p[0]+Math.cos(a)*r,.065,p[2]+Math.sin(a)*r],[p[0]+Math.cos(a)*(r+.15),.085,p[2]+Math.sin(a)*(r+.15)],.07*(1-v),'#9f805a',0);}}
  }
 }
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
const prevCamera=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),z=dist(),fit=training.enabled;viewer.target=[0,1.12,fit&&clip!=='cast'&&clip!=='hit'?z*.34:0];viewer.dist=(fit?(clip==='cast'?8.1:6.25+Math.min(z,6)*.52):5.9)*Math.max(1,1.02/(rect.width/Math.max(1,rect.height)));}prevCamera(dt);};
const prevSync=syncTraining;syncTraining=function(){if(id!==H){$('#dummyDistance').min='2.5';return prevSync();}$('#dummyDistance').min='1.3';for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}let z=dist(),el=$('#trainingStatus'),h=trainingContact(),past=h&&clock>=h.time;$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(1)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled;el.textContent=clip==='attack'?(['ЛІВИЙ ПРЯМИЙ','ПРАВИЙ ХУК','ЛІВИЙ ХУК','ПРАВИЙ АПЕРКОТ','УДАР ДВОМА ЛАПАМИ'][variant()]+' · '+(past?'КОНТАКТ':clock>=D()-.02?'ПРОМАХ':'ЗАМАХ')):clip==='cast'?'Q · '+(past?'КОЛЮЧКИ':'ЗАЛП'):clip==='hit'?'P · '+(lab.trigger?'АВТОЗАЛП':lab.dir==='rear'?'СПИНА':lab.dir==='side'?'БІК':'ПЕРЕД'):'ДВІ ЛАПИ · БЕЗ ЗБРОЇ';el.style.color=past?'#9ed3a2':'#e4b96c';};
function hedgeReference(){
const W=viewer.W,I=viewer.jidx,V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];let art='<svg xmlns="http://www.w3.org/2000/svg" width="660" height="320" viewBox="0 0 660 320"><rect width="660" height="320" fill="#19221e"/><text x="20" y="24" fill="#eac38a" font-size="14" font-family="sans-serif">ЇЖАЧОК · ★'+star+' · БЕЗ ЗБРОЇ</text>';
for(let [n,angle] of [28,90,180].entries()){let a=angle*Math.PI/180,eye=[Math.sin(a),.30,Math.cos(a)],right=[Math.cos(a),0,-Math.sin(a)],up=vfxNorm([-eye[0]*.30,1,-eye[2]*.30]),dot=(v,w)=>v.reduce((z,x,k)=>z+x*w[k],0),faces=[];for(let p of parts){if(star<p.st[0]||star>p.st[1])continue;let m=mvMul(W[I[p.j]],mvTRS(p.c,[0,0,0,1])),vs=V.map(v=>vfxPoint(m,...v.map((x,k)=>x*p.s[k]/2)));for(let [ids,norm] of F){let N=vfxPoint(m,...norm).map((x,k)=>x-m[12+k]);if(dot(N,eye)<=0)continue;let pts=ids.map(i=>vs[i]),light=.58+.42*Math.max(0,dot(N,[-.35,.8,.50])),color=mvHex(p.col).map(v=>Math.round(v*light*255));faces.push({depth:pts.reduce((x,p)=>x+dot(p,eye),0)/4,poly:'<polygon points="'+pts.map(v=>(110+n*220+dot(v,right)*73).toFixed(1)+','+(263-dot(v,up)*73).toFixed(1)).join(' ')+'" fill="rgb('+color.join(',')+')" stroke="#221c18" stroke-opacity=".22" stroke-width=".45"/>'});}}art+='<ellipse cx="'+(110+n*220)+'" cy="266" rx="70" ry="12" fill="#101611"/>'+faces.sort((x,y)=>x.depth-y.depth).map(x=>x.poly).join('')+'<text x="'+(110+n*220)+'" y="300" fill="#afbaaa" font-size="12" font-family="sans-serif" text-anchor="middle">'+['3/4','БОК','СПИНА'][n]+'</text>';}
return 'data:image/svg+xml,'+encodeURIComponent(art+'</svg>');
}
const prevInfo=renderInfo;renderInfo=function(){prevInfo();if(id!==H)return;const src=hedgeReference();$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Три ракурси поточної 3D-моделі · без зброї.';let b=document.createElement('div');b.innerHTML='<hr style="border:0;border-top:1px solid #49534d"><strong>Тест колючої спини</strong><div class="controls"><button data-h="front">100 · перед</button><button data-h="side">100 · бік</button><button data-h="rear">100 · спина</button><button data-h="q">Q · стак</button><button data-h="reset">Скинути</button></div><p class="hint" id="hedgeLabStatus"></p>';$('#abilities').append(b);b.querySelectorAll('button').forEach(x=>x.onclick=()=>{let k=x.dataset.h;if(k==='reset'){reset();setClip('idle');labRender();}else if(k==='q'){spray();setClip('cast');}else damage(k);});labRender();};
const prevLoad=load;load=function(n){if(n===H)reset(1);prevLoad(n);if(n===H){viewer._forgeCamera=null;state.yaw=38;state.pitch=13;}};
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
