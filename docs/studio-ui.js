/* HEDGEHOG_NATIVE_V11 — compact athletic hedgehog, tapered muzzle, close-set swept spines */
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
 J('Hip'+k,'Root',[side*.235,.49,.11]);J('Knee'+k,'Hip'+k,[0,-.23,0]);J('Foot'+k,'Knee'+k,[0,-.215,0]);
 // V11: short, muscular animal legs, with continuous overlapping volumes.
 // Hip cap is buried in the belly; knee is a soft transition, not a separate plate.
 const hip='Hip'+k,shin='Knee'+k,paw='Foot'+k,legFur='#b17b50';
 function legVolume(j,y,w,h,d,z){
  B(j,[0,y,z],[w*.66,h,d],legFur);
  B(j,[0,y,z],[w,h,d*.66],legFur);
 }
 legVolume(hip,.025,.245,.144,.235,.025);
 legVolume(hip,-.065,.235,.154,.218,.019);
 legVolume(hip,-.155,.187,.134,.180,.008);
 legVolume(hip,-.213,.152,.084,.144,.012);
 legVolume(shin,.012,.160,.103,.155,.012);
 legVolume(shin,-.055,.169,.108,.161,-.005);
 legVolume(shin,-.129,.151,.108,.141,-.012);
 legVolume(shin,-.195,.132,.093,.125,.003);
 // broad, low, flat-bottomed paw. Small claws on the ends, not exposed joints.
 B(paw,[0,-.025,.065],[.236,.086,.211],legFur);
 B(paw,[0,-.025,.033],[.184,.086,.250],legFur);
 B(paw,[0,.031,.034],[.196,.061,.185],legFur);
 B(paw,[0,.066,.007],[.145,.052,.129],legFur);
 for(let n=0;n<3;n++){
  const x=(n-1)*.075,z=n===1?.176:.161;
  B(paw,[x,-.026,z],[.071,.082,.084],legFur);
  B(paw,[x,.020,z-.008],[.058,.024,.064],tan);
  B(paw,[x,-.039,z+.054],[.036,.040,.034],dark);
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
MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.9.0',name:'Їжачок-хитрячок',weapon:'none',attack:'bare_paws',skills:{q:{id:'quill_spray',radiusCells:2,base:[25,45,80],perStack:[15,25,40],maxStacks:5},passive:{id:'spiky_back',rear:[.2,.3,.4],side:[.1,.15,.2],triggerMaxHp:.2}}}};
let ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#222820"/><text x="320" y="160" fill="#e8b880" font-size="26" text-anchor="middle" font-family="sans-serif">Їжачок-хитрячок</text><text x="320" y="205" fill="#c6a37b" font-size="18" text-anchor="middle" font-family="sans-serif">Бій двома лапами · без зброї</text></svg>');
info[H]={name:'Їжачок-хитрячок',no:14,price:1,role:'melee',class:'Звір / Танк',origin:'Лісові',hp:[600,1080,1944],atk:[55,91,150],range:1,as:1,move:2,mana:60,ref,colors:[dark,fur,cream,red,brown,'#e6ac60'],q:'Колючий залп',qt:'Фізична шкода 25/45/80 + 15/25/40 за попередній стак, до 5. Радіус 2 клітини. Без перекату.',p:'Колюча спина',pt:'Спина −20/30/40% шкоди, боки −10/15/20%. Отримано зі спини 20% max HP — безкоштовний Q.',e2:'Міцніші голки і захист спини.',e3:'Посилені голки та накопичувана шкода.',notes:'V11 · короткі звірині лапи з цілісним об’ємом, м’якими переходами, широкою опорною стопою та прихованим у тулубі тазом. Баланс не змінено.'};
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
 const W=viewer.W,I=viewer.jidx,R=W[I.Root],side=k==='L'?-1:1,origin=vfxPoint(R,side*.235,.49,.11),d=target.map((x,i)=>x-origin[i]),n=Math.hypot(...d)||.001,v=d.map(x=>x/n),L=clamp(n,.04,.444),a=.23,b=.215,along=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-along*along)),end=origin.map((x,i)=>x+v[i]*L),pole=[side*.06,0,1],dot=pole.reduce((z,x,i)=>z+x*v[i],0),p=vfxNorm(pole.map((x,i)=>x-dot*v[i])),knee=origin.map((x,i)=>x+v[i]*along+p[i]*h);
 W[I['Hip'+k]]=mvTRS(origin,mvSwing([0,-1,0],vfxNorm(knee.map((x,i)=>x-origin[i]))));
 W[I['Knee'+k]]=mvTRS(knee,mvSwing([0,-1,0],vfxNorm(end.map((x,i)=>x-knee[i]))));
 W[I['Foot'+k]]=mvTRS(end,mvQeuler(0,side*7,0));
}
function pose(t,initial=false){
 const P=viewer.pose,I=viewer.jidx,C=initial?'idle':clip,u=clamp(t/(initial?3.2:D()),0,1),a=u*2*Math.PI,s=Math.sin(a),bell=Math.sin(Math.PI*u);
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let targets={L:[-.52,.03,.62],R:[.52,.03,.62]},feet={L:[-.265,.068,.135],R:[.265,.068,.135]},wind=0,hit=0,flare=0;
 r('Body',3+1.6*s,2*s,1.4*s);r('Head',-3+2*s,-4*s,2*s);tr('Body',0,.025*s,0);r('Scarf',0,8*s,-12+5*s);
 if(C==='walk'){
  tr('Root',.014*s,.008*(1-Math.cos(2*a)),0);for(let k of ['L','R']){let d=k==='L'?-1:1,phase=(u+(k==='L'?0:.5))%1,swing=phase>.58,tt=swing?(phase-.58)/.42:phase/.58;feet[k]=[d*.265,.068+(swing?.075*Math.sin(Math.PI*tt):0),.135+(swing?-.09+.18*E(tt):.09-.18*tt)];targets[k]=[d*.57,-.04,.46+.15*s*d];}
  r('Body',7,7*s,3*s);r('Head',-5,-4*s,-2*s);r('Scarf',7*Math.sin(a-.65),9*s,-12+7*Math.sin(a-.4));
 }
 if(C==='attack'){
 const v=variant(),k=v%2===0?'L':'R',other=k==='L'?'R':'L',side=k==='L'?-1:1,hook=v===1||v===2,upper=v===3,double=v===4;
 wind=K(u,[[0,0],[.12,.25],[.28,1],[.40,.28],[.48,0],[1,0]]);
 hit=K(u,[[0,0],[.28,0],[.40,.48],[.48,1],[.59,.78],[.72,.35],[.90,0],[1,0]]);
 const step=K(u,[[0,0],[.12,0],[.30,.64],[.41,1],[.66,1],[.92,0],[1,0]]);
 const lift=K(u,[[0,0],[.12,0],[.26,.085],[.41,0],[.67,0],[.80,.065],[.92,0],[1,0]]);
 const load=K(u,[[0,0],[.28,1],[.47,0],[1,0]]);
 tr('Root',double?0:side*(.08*wind-.045*hit),-(upper?.08:.055)*load+(upper?.016:.008)*hit,.35*step-.07*wind);
 r('Body',3+(upper?14:-12)*wind+(upper?-15:12)*hit,double?0:side*(hook?39:upper?25:22)*wind-side*(hook?33:upper?20:19)*hit,double?0:side*(10*wind-7*hit));
 r('Head',-3-7*wind+2*hit,double?0:-side*(hook?28:16)*wind+side*(hook?23:12)*hit,0);
 for(const hand of ['L','R']){let d=hand==='L'?-1:1,lead=hand===k;
  feet[hand]=[d*(.265+(lead?.025*step:0)),.068+(lead?lift*.75:0),.135+(lead?.30:.23)*step];
 }
 const guard=[side*.52,.03,.62],back=[side*(hook?.98:.78),upper?-.39:.02,hook?.23:.17];
 targets[k]=K(u,[[0,guard],[.12,[side*.60,.10,.53]],[.28,back],[.36,[side*(hook?.85:.57),upper?-.24:.07,.48]],[.48,[side*(hook?.19:.25),upper?.31:.06,1.08]],[.59,[side*(hook?-.16:.18),upper?.38:.05,.91]],[.73,[side*.58,.09,.65]],[.92,guard],[1,guard]]);
 targets[other]=[-side*(.52+.08*wind),.03+.09*wind,.62-.09*hit];
 if(double){r('Body',3-16*wind+19*hit,0,0);r('Head',-3-5*wind,0,0);for(const hand of ['L','R']){let d=hand==='L'?-1:1;targets[hand]=K(u,[[0,[d*.52,.03,.62]],[.28,[d*.90,.08,.14]],[.38,[d*.63,.10,.60]],[.48,[d*.27,.06,1.09]],[.61,[d*.26,.08,.90]],[.79,[d*.60,.10,.59]],[1,[d*.52,.03,.62]]]);}}
 }
 if(C==='cast'){
  wind=K(u,[[0,0],[.18,.45],[.34,1],[.40,1],[.46,0],[1,0]]);
  flare=K(u,[[0,0],[.37,0],[.43,1],[.54,.42],[.67,.17],[1,0]]);
  tr('Root',0,-.085*wind+.012*flare,0);r('Body',3+41*wind-15*flare,0,0);r('Head',-3-18*wind+7*flare,0,0);
  for(let k of ['L','R']){let d=k==='L'?-1:1;feet[k]=[d*(.265+.025*wind),.068,.135];targets[k]=[d*(.54+.20*flare),.03-.17*wind,.62-.15*flare];}
 }
 if(C==='hit'||C==='knock'){let k=K(u,[[0,0],[.18,1],[.40,.48],[1,0]]),rear=lab.dir==='rear',side=lab.dir==='side';tr('Root',side?-.13*k:0,C==='knock'?.28*bell:0,side?0:(rear?.16:-.19)*k);r('Body',(rear?24:-17)*k,side?-12*k:0,side?17*k:5*k);r('Head',(rear?-13:9)*k,0,side?8*k:0);for(let hand of ['L','R']){let d=hand==='L'?-1:1;targets[hand]=[d*(.48+.12*k),.08+.16*k,.51-.16*k];if(C==='knock')feet[hand]=[(hand==='L'?-1:1)*.265,.068+.28*bell,.135];}flare=(lab.trigger?1:lab.dir==='front'?0:.36)*K(u,[[0,0],[.17,1],[.45,.5],[1,0]]);}
 if(C==='stun'){r('Body',5*s,0,7*s);r('Head',7*s,10*Math.cos(a),8*s);}
 if(C==='jump'||C==='victory'){let k=C==='victory'?Math.sin(Math.PI*u*2)**2:bell;tr('Root',0,.48*k,0);for(let x of ['L','R']){feet[x]=[(x==='L'?-1:1)*.265,.068+.54*k,.135+.08*k];targets[x]=[(x==='L'?-1:1)*.61,.12+.50*k,.33];}r('Head',-10*k,0,0);}
 if(C==='death'){let k=K(u,[[0,0],[.25,.12],[.72,1],[1,1]]);r('Root',0,0,78*k);tr('Root',0,.52*k,0);r('Body',12*k,0,0);targets={L:[-.66,-.20,.30],R:[.66,-.20,.30]};}
 for(let q of quills){
  let pulse=(C==='idle'||C==='walk')?1.6*(Math.sin(a-q.row*.45)-Math.sin(-q.row*.45)):0;
  let local=C==='hit'?(lab.dir==='rear'?1:lab.dir==='side'?Math.max(0,q.at[0]/.6):0):1;
  const wave=C==='cast'?K(u,[[0,0],[.14+(.06*(6-q.row)/6),0],[.30+(.06*(6-q.row)/6),1],[.40,1],[.46,0],[1,0]]):0;let erect=flare*local*(q.dir[1]<-.1?7:23),flatten=C==='cast'?wave*17:0;
  // negative local Z sweep is preserved; only pitch and minor lateral spread change.
  r(q.n,q.rx+erect-flatten+pulse,q.dy*(1+.16*flare*local),0);
 }
 let blink=C==='idle'?Math.max(0,1-Math.abs(u-.69)/.022):0;for(let k of ['L','R']){tr('Eye'+k,0,-.04*blink,-.08*blink);r('Brow'+k,0,(k==='L'?-1:1)*15,(k==='L'?-1:1)*(13+wind*12));}
 // Keep both target ankles within reach before FK, so IK does not lift a planted paw.
 if(C!=='death'){const root=P[I.Root].t;for(const k of ['L','R']){const d=k==='L'?-1:1,f=feet[k],dx=f[0]-(root[0]+d*.235),dz=f[2]-(root[2]+.11),height=Math.sqrt(Math.max(.04,.443**2-dx*dx-dz*dz));root[1]=Math.min(root[1],f[1]+height-.49);}}
 viewer._fk(0);let body=viewer.W[I.Body];for(let k of ['L','R']){arm(k,vfxPoint(body,...targets[k]));if(C!=='death')leg(k,feet[k]);}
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
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H)return prevScene();let out=particles.slice();if(!training.enabled)return out;let z=dist(),h=contact(),a=h?clock-h.time:-1,impact=a>=0&&a<.2,positions=clip==='cast'?[[0,z],[-z*.85,-z*.45],[z*.85,-z*.45]]:clip==='hit'&&lab.dir==='rear'?[[0,-z]]:clip==='hit'&&lab.dir==='side'?[[z,0]]:[[0,z]];for(let [x,zz] of positions){for(let b of dummyBoxesBase(zz)){let p=b.c.slice();p[0]+=x;out.push({p,s:b.s[0],scale:b.s,col:impact&&b.hit?'#e7a666':b.col,em:0,forgeSolid:true});}if(clip==='cast'&&h&&clock>=h.time&&lab.stacks>0)for(let k=0;k<Math.min(5,lab.stacks);k++)out.push({p:[x+(k-2)*.13,1.42,zz-.32],s:.04,scale:[.035,.035,.16],col:'#c28b52',em:.15});}return out;};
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
window.hedgeV5QA={variant,pose,contact,spraySockets,curve,trigger:()=>lab.trigger};
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();
/* MAGPIE_NATIVE_V3 — Dazzle-inspired chain wave and lethal-save ritual */
(function installMagpie(){
'use strict';
const H='magpie',joints=[],parts=[],baseEuler={}, feathers=[];
const ink='#24273c',navy='#343951',blue='#244c67',teal='#326f72',trim='#65a59b',white='#e8e2d9',shade='#aaaeb6',wood='#705043',metal='#acb7bd',gem='#42e3a8',mint='#baffd8';
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
function shell(j,c,r,rows,cols,paint){
 const [x0,y0,z0]=c,[rx,ry,rz]=r,dy=2*ry/rows,dx=2*rx/cols;
 for(let a=0;a<rows;a++){let y=-ry+(a+.5)*dy;for(let b=0;b<cols;b++){let x=-rx+(b+.5)*dx,k=1-(x/rx)**2-(y/ry)**2;if(k<.09)continue;let d=rz*Math.sqrt(k),m=z0+.015;B(j,[x0+x,y0+y,(z0-d+m)/2],[dx+.002,dy+.002,m-z0+d+.002],paint(x,y,false));B(j,[x0+x,y0+y,(z0+d+m)/2],[dx+.002,dy+.002,z0+d-m+.002],paint(x,y,true));}}
}
function feather(n,p,at,rot,len,w,col,tip,st=[1,3]){
 J(n,p,at,rot);feathers.push({n,rot});
 B(n,[0,-len*.25,0],[w,len*.52,.085],col,st);
 B(n,[0,-len*.60,0],[w*.83,len*.28,.075],col,st);
 B(n,[0,-len*.82,.002],[w*.64,len*.21,.062],tip,st);
 B(n,[0,-len*.95,.003],[w*.36,len*.10,.044],tip,st);
}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.10,0]);J('Head','Body',[0,.69,.06]);
shell('Body',[0,.12,0],[.40,.56,.31],9,7,(x,y,f)=>f&&Math.abs(x)<.23&&y>-.34?(y>.17?white:shade):y>.1?navy:ink);
shell('Head',[0,.035,0],[.435,.375,.355],9,9,(x,y,f)=>f&&y<.025&&Math.abs(x)>.15?white:(y>.13?navy:ink));
// Dark face mask, deep orbital surrounds, contrasting cheeks and tapered corvid bill.
for(let side of [-1,1]){
 const k=side<0?'L':'R';
 J('Eye'+k,'Head',[side*.213,.095,.322],[0,side*18,0]);
  B('Eye'+k,[0,0,0],[.236,.211,.105],'#171927');
 for(let [y,w,h] of [[-.078,.125,.043],[-.037,.190,.05],[.015,.198,.058],[.061,.158,.039],[.087,.105,.021]])B('Eye'+k,[0,y,.057],[w,h,.036],'#f4e9d8');
 B('Eye'+k,[-side*.015,-.005,.080],[.107,.145,.027],'#665144');B('Eye'+k,[-side*.015,-.004,.095],[.073,.115,.016],'#171b27');
 B('Eye'+k,[-side*.035,.040,.105],[.036,.036,.012],'#ffffff');B('Eye'+k,[side*.012,-.038,.106],[.015,.015,.010],'#c6c1b6');
 J('Brow'+k,'Head',[side*.219,.212,.337],[0,side*18,-side*13]);B('Brow'+k,[0,0,0],[.238,.073,.105],navy);
 B('Head',[side*.30,-.10,.244],[.20,.12,.105],white);
 B('Head',[side*.34,-.16,.19],[.12,.09,.13],shade);
 for(let i=0;i<3;i++)feather('Cheek'+k+i,'Head',[side*(.33-.035*i),.01+.075*i,-.19-.018*i],[-25,side*20,side*30],.22+.055*i,.14,navy,ink);
}
for(let [z,w,h,y] of [[.28,.26,.20,-.035],[.38,.22,.17,-.045],[.46,.17,.13,-.062],[.53,.10,.08,-.077],[.575,.045,.045,-.092]])B('Head',[0,y,z],[w,h,.09],'#4b4d60');
B('Head',[0,-.135,.38],[.19,.038,.19],'#222435');
for(let i=0;i<5;i++)feather('Crest'+i,'Head',[(i-2)*.085,.27,-.11-i*.018],[116+i*6,0,(i-2)*6],.20+.028*(4-i),.14,navy,ink);
// Nape and back feathers follow the body curvature.
for(let row=0;row<4;row++)for(let i=-1;i<=1;i++)feather('Back'+row+'_'+i,'Body',[i*.13,.47-row*.15,-.245],[22,0,i*12],.25,.15,row%2?navy:ink,row>1?blue:navy);
// Layered white breast plumage: overlapping individual feather plates, not an apron.
for(let row=0;row<4;row++)for(let i=-1;i<=1;i++){let j='Breast'+row+'_'+i;feather(j,'Body',[i*(.145-row*.016),.37-row*.145,.29+(.025*Math.sin(row))],[5,0,i*7],.19,.155,row%2?white:'#d5d4ce',row%2?'#c5c6ca':white);}
// Mantle / clasp, rope belt, split teal tabard and vials.
for(let s of [-1,1]){
 J('Mantle'+s,'Body',[s*.16,.10,.316],[0,s*12,s*17]);B('Mantle'+s,[0,0,0],[.29,.085,.045],teal);B('Mantle'+s,[0,-.052,.008],[.29,.025,.042],trim);B('Body',[s*.27,.10,-.26],[.18,.11,.06],teal);
 for(let i=0;i<5;i++){let a=s*(.25+i*.27);B('Body',[.34*Math.sin(a),-.21,.28*Math.cos(a)],[.12,.09,.11],i%2?wood:'#a08567');}
 J('Tabard'+s,'Body',[s*.12,-.22,.265],[9,0,s*8]);B('Tabard'+s,[0,-.19,.015],[.22,.37,.075],teal);B('Tabard'+s,[0,-.37,.014],[.14,.11,.07],trim);
}
B('Body',[0,.02,.347],[.145,.145,.06],metal);B('Body',[0,.02,.383],[.085,.085,.032],gem,[1,3],.65);
J('Vial','Body',[.29,-.22,.28],[8,0,-12]);B('Vial',[0,-.12,0],[.115,.20,.12],gem,[1,3],.4);B('Vial',[0,-.01,0],[.105,.06,.105],metal);B('Vial',[0,-.23,0],[.105,.035,.105],metal);
for(const s of [-1,1]){
 const k=s<0?'L':'R';
 J('Wing'+k,'Body',[s*.35,.35,-.025],[0,0,s*13]);
 shell('Wing'+k,[0,-.13,-.035],[.205,.235,.185],5,5,(x,y,f)=>f?navy:blue);
 J('Elbow'+k,'Wing'+k,[0,-.31,0]);
 shell('Elbow'+k,[0,-.12,-.055],[.168,.205,.135],5,5,(x,y,f)=>f?ink:navy);
 J('WingTip'+k,'Elbow'+k,[0,-.28,0]);
 if(k==='L'){
  B('WingTipL',[-.072,0,.015],[.15,.22,.20],navy);
  B('WingTipL',[-.015,-.09,.12],[.19,.105,.17],blue);
  B('WingTipL',[.092,-.045,.13],[.075,.18,.16],ink);
  B('WingTipL',[.105,.056,.075],[.074,.095,.13],teal);
  for(let i=0;i<4;i++)feather('GripRemex'+i,'WingTipL',[-.09+i*.042,-.01-i*.023,-.075],[24,0,-12-i*7],.25+i*.045,.125,i%2?navy:blue,ink);
 }else{
  B('WingTipR',[0,-.035,-.035],[.21,.20,.16],navy);
  for(let i=0;i<6;i++)feather('TipRemex'+i,'WingTipR',[.025+i*.032,-.015-i*.023,-.065],[18+i*5,0,10+i*7],.43+i*.045,.135,i%2?navy:blue,i>1?white:shade);
 }
 // Covert feathers hug the limb, primaries fan backward, away from grip.
 for(let i=0;i<7;i++)feather('Covert'+k+i,'Wing'+k,[s*(.015+i*.021),.015-i*.034,-.14],[13+i*3,0,s*(5+i*4)],.28+i*.025,.145,i%2?blue:navy,i%2?teal:blue);
 for(let i=0;i<8;i++)feather('Primary'+k+i,'Elbow'+k,[s*(.015+i*.022),-.025-i*.026,-.10],[24+i*3,0,s*(5+i*5)],.40+i*.039,.155,i%2?navy:ink,i>1?white:shade);
 for(let i=0;i<3;i++)feather('Royal'+k+i,'Wing'+k,[s*.09,-.015-i*.065,-.17],[22,0,s*(9+i*6)],.36+i*.04,.15,blue,trim,[2,3]);
 for(let i=0;i<3;i++)feather('CrownWing'+k+i,'Elbow'+k,[s*.10,-.04-i*.09,-.19],[32,0,s*(9+i*7)],.47+i*.045,.15,teal,white,[3,3]);
 J('Hip'+k,'Root',[s*.20,.52,.025]);B('Hip'+k,[0,-.09,0],[.23,.25,.23],ink);
 J('Shin'+k,'Hip'+k,[0,-.24,0]);B('Shin'+k,[0,-.105,0],[.105,.24,.11],wood);
 for(let i=0;i<3;i++)B('Shin'+k,[0,-.04-i*.069,.053],[.103,.026,.027],i%2?'#8f746b':'#b09a8e');
 J('Foot'+k,'Shin'+k,[0,-.23,0]);B('Foot'+k,[0,0,.045],[.18,.10,.16],wood);
 for(let i=-1;i<=1;i++){J('Toe'+k+i,'Foot'+k,[i*.057,-.01,.07],[0,i*17,0]);B('Toe'+k+i,[0,-.018,.063],[.061,.065,.16],'#9c8276');B('Toe'+k+i,[0,-.025,.155],[.043,.045,.07],'#5b5055');}
 B('Foot'+k,[0,-.025,-.10],[.075,.055,.13],'#8c736c');
}
J('Tail','Body',[0,-.16,-.28],[65,0,0]);
for(let i=-2;i<=2;i++)feather('TailFeather'+(i+2),'Tail',[i*.093,0,-Math.abs(i)*.015],[0,0,i*8],1.19-Math.abs(i)*.17,.18,blue,ink);
for(let i=-1;i<=1;i++)feather('TailCovert'+(i+1),'Tail',[i*.11,-.04,.07],[0,0,i*10],.55,.17,blue,navy);
// Staff is rigidly attached to the folded left wing; socket is the actual crystal centre.
J('Staff','WingTipL',[.026,0,.085]);B('Staff',[0,-.065,0],[.105,1.71,.105],wood);B('Staff',[.013,-.065,.047],[.028,1.63,.026],'#99735a');
for(let y of [-.85,-.35,.20,.72])B('Staff',[0,y,0],[.15,.095,.15],metal);
J('ForkL','Staff',[-.04,.78,0],[0,0,-26]);B('ForkL',[0,.18,0],[.105,.42,.12],wood);
J('ForkR','Staff',[.045,.78,0],[0,0,26]);B('ForkR',[0,.18,0],[.105,.42,.12],wood);
J('Crystal','Staff',[0,1.17,0],[0,0,45]);
for(let [y,w,h] of [[-.20,.095,.09],[-.12,.19,.09],[0,.265,.17],[.12,.19,.09],[.20,.095,.09]])B('Crystal',[0,y,0],[w,h,w],gem,[1,3],.85);
B('Crystal',[.035,.035,.13],[.045,.18,.018],mint,[1,3],.85);
for(let s of [-1,1]){J('Crown'+s,'Staff',[s*.20,1.16,0],[0,0,s*26]);B('Crown'+s,[0,.15,0],[.095,.26,.095],metal,[2,3]);B('Crown'+s,[0,.31,0],[.10,.12,.10],gem,[3,3],.75);}
J('Diadem','Head',[0,.26,.30]);B('Diadem',[0,0,0],[.25,.065,.07],metal,[2,3]);B('Diadem',[0,.052,.025],[.09,.12,.06],gem,[2,3],.6);B('Diadem',[0,.14,.015],[.065,.10,.06],mint,[3,3],.8);
for(let s of [-1,1]){B('Body',[s*.26,.08,.315],[.11,.085,.045],metal,[3,3]);B('Body',[s*.26,.08,.348],[.063,.055,.025],gem,[3,3],.65);}
const data={name:'Сорока-білобока',no:15,price:2,role:'staff',class:'Птах / Цілитель',origin:'Лісові',hp:[490,882,1588],atk:[40,66,109],range:3.6,as:1,move:2,mana:70,colors:[ink,navy,blue,white,teal,gem,wood,metal],q:'Тіньова хвиля',qt:'Ланцюгова магічна блискавка від посоха до пораненого союзника, потім між сусідніми союзниками (до 3/4/5). Лікує на 150/270/486; вороги біля зціленої цілі отримують 75/135/243 фізичної шкоди (один раз за хвилю).',p:'Хрест життя',pt:'Один раз за бій смертельний удар по союзнику активує оберіг на 5 с. HP не може впасти нижче 1; після завершення ціль виживає лише якщо не отримує нового смертельного удару. Не воскресіння.',e2:'Четверта ціль хвилі, посилене оперення.',e3:'П’ята ціль хвилі; посилений посох і діадема.',notes:'V4 · Dazzle; нативні прозорі VFX: стрічки замаху, різані імпульси, розгалужені електричні дуги, світлові спалахи та цілющі руни. Чотири різні замахи посохом, ланцюгова хвиля лікування і шкоди, окремий тест смертельного удару та 5-секундного Хреста життя. Числа шкоди/ліміти цілей — робочий баланс.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#192520"/><text x="320" y="175" fill="#aafbd0" text-anchor="middle" font-size="28">Сорока-білобока</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.0.0',archetype:'Dazzle',name:data.name,price:data.price,role:data.role,hp:data.hp,atk:data.atk,range:data.range,attackSpeed:data.as,moveSpeed:data.move,mana:data.mana,skills:{q:{id:'shadow_wave',heal:[150,270,486],damage:[75,135,243],damageType:'physical',targets:[3,4,5],jumpRadius:2.4,damageRadius:1.1,oncePerEnemy:true},p:{id:'life_cross',trigger:'lethal_damage_to_ally',duration:5,minHp:1,chargesPerBattle:1,revives:false}},animations:['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']}};
const D=()=>({idle:3.2,walk:1.02,attack:1.20,cast:3.2,hit:5.8,stun:1.8,knock:1.10,jump:1.05,victory:2.8,death:1.95})[clip]||1.2;
const dist=()=>training.preset==='auto'?3.6:training.preset==='near'?2.4:training.preset==='far'?7:training.distance;
const E=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(u<=keys[i][0]){let [a,b]=keys[i-1],[c,d]=keys[i],f=E((u-a)/(c-a));return Array.isArray(b)?b.map((x,j)=>x+(d[j]-x)*f):b+(d-b)*f;}return keys.at(-1)[1];}
function norm(v){let d=Math.hypot(...v)||1;return v.map(x=>x/d);}
function solve(origin,target,a,b,pole){
 let delta=target.map((x,i)=>x-origin[i]),d=Math.hypot(...delta)||.001,v=delta.map(x=>x/d),L=clamp(d,Math.abs(a-b)+.006,a+b-.002),along=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-along*along)),dot=pole.reduce((z,x,i)=>z+x*v[i],0),p=norm(pole.map((x,i)=>x-dot*v[i]));return [origin.map((x,i)=>x+v[i]*along+p[i]*h),origin.map((x,i)=>x+v[i]*L)];
}
function orient(a,b){return mvTRS(a,mvSwing([0,-1,0],norm(b.map((x,i)=>x-a[i]))));}
function propagate(n,m){const I=viewer.jidx,W=viewer.W;W[I[n]]=m;for(let i=I[n]+1;i<viewer.J.length;i++){const j=viewer.J[i];if(j.p!==n)continue;let p=viewer.pose[i];propagate(j.n,mvMul(m,mvTRS(j.t.map((x,k)=>x+p.t[k]),mvQeuler(...p.r))));}}
function arm(k,target,handQ){
 const W=viewer.W,I=viewer.jidx,s=k==='L'?-1:1,Bd=W[I.Body],o=vfxPoint(Bd,s*.35,.35,-.025),[el,end]=solve(o,target,.31,.28,[s,0,-.20]);
 propagate('Wing'+k,orient(o,el));propagate('Elbow'+k,orient(el,end));propagate('WingTip'+k,k==='L'?mvTRS(end,handQ):mvTRS(end,mvSwing([0,-1,0],norm(end.map((x,i)=>x-el[i])))));
}
const staffParts=parts.filter(p=>/^(Staff|ForkL|ForkR|Crystal|Crown-1|Crown1)$/.test(p.j));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const axes=m=>[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]];
function boxGap(m,p,head,box){
 const A=axes(m),B=axes(head),ca=vfxPoint(m,...p.c),cb=vfxPoint(head,...box[0]),d=ca.map((x,i)=>x-cb[i]),hs=p.s.map(x=>x/2),ht=box[1];
 let best=-Infinity;
 for(let v of [...A,...B,...A.flatMap(a=>B.map(b=>cross3(a,b)))]){let l=Math.hypot(...v);if(l<1e-6)continue;let n=v.map(x=>x/l);let g=Math.abs(dot(d,n))-A.reduce((z,a,i)=>z+Math.abs(dot(a,n))*hs[i],0)-B.reduce((z,a,i)=>z+Math.abs(dot(a,n))*ht[i],0);best=Math.max(best,g);}
 return best;
}
const headBoxes=[[[0,.03,0],[.44,.38,.36]],[[0,-.06,.43],[.14,.11,.20]],[[0,.40,-.10],[.26,.20,.25]],[[0,.19,.34],[.34,.16,.13]]];
function clearance(m,head,p){return Math.min(...headBoxes.map(box=>boxGap(m,p,head,box)));}
function staffGap(head){let W=viewer.W,I=viewer.jidx,min=Infinity;for(let p of staffParts){if(star<p.st[0]||star>p.st[1])continue;min=Math.min(min,clearance(W[I[p.j]],head,p));}return min;}
function staffGround(){let W=viewer.W,I=viewer.jidx,min=Infinity;for(let p of staffParts){if(star<p.st[0]||star>p.st[1])continue;let m=W[I[p.j]],y=vfxPoint(m,...p.c)[1]-.5*(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2]);min=Math.min(min,y);}return min;}
function gripStaff(B,L,angles,dead){
 let head=viewer.W[viewer.jidx.Head],bq=mvMatQuat(B),goal=[clamp(L[0]-.20,-.90,-.82),clamp(L[1]+.09,.10,.49),clamp(L[2],-.17,.25)];
 const preferred=[angles[0],angles[1]*.18,clamp(angles[2]+12,6,26)];
 function apply(f){let target=goal.map((v,i)=>v+([-.925,.28,.14][i]-v)*f);let q=mvQmul(bq,mvQeuler(preferred[0],preferred[1]*(1-f),preferred[2]*(1-f)+4*f));arm('L',vfxPoint(B,...target),q);}
 apply(0);if(dead)return;
 if(staffGap(head)<.025||staffGround()<.02){
  let prev=0,found=false;
  for(let i=1;i<=8;i++){let f=i/8;apply(f);if(staffGap(head)>=.025&&staffGround()>=.02){let lo=prev,hi=f;for(let j=0;j<5;j++){let m=(lo+hi)/2;apply(m);if(staffGap(head)>=.025&&staffGround()>=.02)hi=m;else lo=m;}apply(hi);found=true;break;}prev=f;}
  if(!found){for(let i=0;i<=10;i++){let f=i/10;arm('L',vfxPoint(B,-.925,.28,.14),mvQmul(bq,mvQeuler(preferred[0]*(1-f)+30*f,0,4)));if(staffGap(head)>=.025&&staffGround()>=.02)break;}}
 }
}
function leg(k,target,yaw=0){
 const W=viewer.W,I=viewer.jidx,s=k==='L'?-1:1,o=vfxPoint(W[I.Root],s*.20,.52,.025),[el,end]=solve(o,target,.24,.23,[s*.12,0,-1]);
 propagate('Hip'+k,orient(o,el));propagate('Shin'+k,orient(el,end));propagate('Foot'+k,mvTRS(end,mvQeuler(0,yaw,0)));
}
const ATTACKS=[
 {name:'ВЕРХНІЙ РУБАЮЧИЙ',fire:.40,wind:.25,rot:[[0,[0,0,-8]],[.25,[-53,-12,28]],[.31,[-39,-10,31]],[.40,[66,0,17]],[.49,[83,0,23]],[.69,[34,0,24]],[1.02,[0,0,-8]]],l:[[-.70,.30,-.10],[-.68,.22,.40]],body:[-19,-12,14,25,9,-9],step:.13},
 {name:'БІЧНИЙ ЗРІЗ',fire:.43,wind:.28,rot:[[0,[0,0,-8]],[.28,[6,24,85]],[.34,[14,15,76]],[.43,[43,-10,18]],[.51,[60,-18,12]],[.70,[25,-8,31]],[1.04,[0,0,-8]]],l:[[-.88,.18,-.03],[-.66,.25,.36]],body:[-9,38,16,13,-30,-12],step:.09},
 {name:'ПРЯМИЙ ВИПАД',fire:.34,wind:.21,rot:[[0,[0,0,-8]],[.21,[62,-6,23]],[.27,[77,0,17]],[.34,[83,0,11]],[.43,[84,0,18]],[.62,[39,0,22]],[.98,[0,0,-8]]],l:[[-.62,.12,-.17],[-.64,.24,.53]],body:[-18,-18,9,24,8,-5],step:.20},
 {name:'ПІДСІКАННЯ',fire:.46,wind:.30,rot:[[0,[0,0,-8]],[.30,[70,8,66]],[.36,[62,8,62]],[.46,[-24,-6,20]],[.56,[-43,-8,24]],[.72,[-19,0,24]],[1.08,[0,0,-8]]],l:[[-.78,-.10,.13],[-.70,.38,.32]],body:[22,24,14,-16,-19,-9],step:.11}
];
function variant(){return ((attackIndex-1)%4+4)%4;}
const release=()=>clip==='cast'?.92:ATTACKS[variant()].fire;
function pose(t,initial=false){
 const C=initial?'idle':clip, u=clamp(t/(initial?3.2:D()),0,1),a=u*2*Math.PI,s=Math.sin(a),I=viewer.jidx,P=viewer.pose;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let L=[-.57,.01,.15],R=[.43,-.12,-.13],feet={L:[-.22,.075,.04],R:[.22,.075,.04]},staff=[0,0,-8],hand=[0,0,14],wind=0,send=0,root=[0,0,0],body=[0,0,0],dead=false;
 const idle=C==='idle',walk=C==='walk',combat=C==='attack'||C==='cast';
 if(idle){body=[2*s,3*s,1.8*s];tr('Body',0,.012*s,0);r('Head',-2*s,-5*s,2*s);L[1]+=.012*s;R[1]+=.025*s;staff[2]+=.9*s;}
 if(walk){root=[.017*s,.009*(1-Math.cos(2*a)),0];body=[8,6*s,3*s];r('Head',-6,-4*s,-2*s);for(let k of ['L','R']){let side=k==='L'?-1:1,phase=(u+(k==='L'?0:.5))%1,swing=phase>.60,v=swing?(phase-.60)/.40:phase/.60;feet[k]=[side*.22,.075+(swing?.11*Math.sin(Math.PI*v):0),.04+(swing?-.14+.28*E(v):.14-.28*v)];}R[2]+=.17*s;L[2]-=.09*s;staff[0]=6+8*s;}
 if(C==='attack'){
  const v=variant(),spec=ATTACKS[v],fire=spec.fire,peak=spec.wind;
  wind=K(t,[[0,0],[.09,.18],[peak,1],[fire,0],[1.06,0]]);
  send=K(t,[[0,0],[peak,0],[fire,1],[fire+.09,.85],[.67,.30],[1.04,0]]);
  let w=wind,k=send,step=K(t,[[0,0],[peak*.6,0],[fire-.025,1],[fire+.14,1],[.80,0],[1.1,0]]);
  let toe=K(t,[[0,0],[peak*.6,0],[peak,.075],[fire-.025,0],[fire+.14,0],[.63,.065],[.80,0],[1.1,0]]);
  let A=spec.body;body=[A[0]*w+A[3]*k,A[1]*w+A[4]*k,A[2]*w+A[5]*k];
  root=[(v===1?-.10:-.065)*w+.035*k,-(v===3?.12:.065)*w+.035*k,-.095*w+spec.step*k];
  r('Head',-body[0]*.63,-body[1]*.70,-body[2]*.55);
  L=K(t,[[0,[-.57,.01,.15]],[peak,spec.l[0]],[fire,spec.l[1]],[fire+.10,spec.l[1]],[1.04,[-.57,.01,.15]]]);staff=K(t,spec.rot);
  R=[.43+(v===2?.18:.38)*w+.29*k,-.12+.25*w+(v===3?.43:.19)*k,-.13-.20*w-.12*k];
  feet.L[2]+=spec.step*step;feet.L[1]+=toe;feet.R[2]-=.025*step;
 }else if(C==='cast'){
  const fire=release();wind=K(t,[[0,0],[.23,.4],[.65,1],[fire,0],[1.50,0]]);
  send=K(t,[[0,0],[.70,0],[fire,1],[1.10,.8],[1.60,0]]);
  let w=wind,k=send;root=[-.05*w,-.08*w,.09*k-.08*w];body=[-16*w+17*k,-28*w+15*k,12*w-9*k];
  r('Head',8*w-12*k,18*w-9*k,0);
  L=K(t,[[0,[-.57,.01,.15]],[.65,[-.78,.31,-.10]],[fire,[-.65,.30,.40]],[1.10,[-.65,.27,.39]],[1.65,[-.57,.01,.15]]]);
  staff=K(t,[[0,[0,0,-8]],[.65,[-28,-15,43]],[.78,[-16,-6,35]],[fire,[65,0,15]],[1.10,[56,0,14]],[1.65,[0,0,-8]]]);
  R=[.43+.34*w+.42*k,-.12+.35*w+.35*k,-.13-.15*w+.13*k];feet.L[2]+=.10*k;
 }
 if(C==='hit'||C==='knock'){let f=K(C==='hit'?Math.min(1,t/.65):u,[[0,0],[.18,1],[.50,.4],[1,0]]);body=[-21*f,8*f,-13*f];root=[0,C==='knock'?.28*Math.sin(Math.PI*u):0,-.19*f];R=[.52+.20*f,-.08+.24*f,.17-.16*f];staff=[-22*f,0,-8-16*f];r('Head',-10*f,0,12*f);}
 if(C==='stun'){body=[4*s,5*s,9*s];r('Head',8*s,15*Math.cos(a),8*s);staff=[0,0,-8+8*s];}
 if(C==='jump'||C==='victory'){let f=C==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2;root=[0,.40*f,0];body=[-8*f,0,0];R=[.52+.24*f,-.08+.42*f,.17];L=[-.61-.13*f,-.02+.14*f,.16];staff=[0,0,-8-17*f];r('Head',-12*f,0,0);}
 if(C==='death'){let f=K(u,[[0,0],[.22,.08],[.76,1],[1,1]]);r('Root',0,0,-83*f);root=[.13*f,.38*f,0];body=[12*f,0,0];dead=true;L=[-.61,-.20,.05];R=[.58,-.16,.08];staff=[0,0,-8];}
 tr('Root',...root);r('Body',...body);
 let tail=walk?8*Math.sin(a-.6):idle?3*s:-12*wind+10*send;r('Tail',65+tail,walk?7*Math.sin(a-.3):3*s,0);
 r('Vial',walk?12*Math.sin(a-.7):5*s+10*send,0,-12+5*s);
 for(let f of feathers){if(!/Covert|Primary|Royal|CrownWing|TipRemex/.test(f.n))continue;let k=f.n.includes('L')?-1:1,flutter=(walk?5*Math.sin(a-.7):idle?1.5*s:0)+10*send;r(f.n,f.rot[0]+flutter,f.rot[1],f.rot[2]+k*(7*wind+18*send));}
 let blink=idle?Math.max(0,1-Math.abs(u-.69)/.022):0;for(let k of ['L','R']){tr('Eye'+k,0,-.055*blink,-.08*blink);r('Brow'+k,0,k==='L'?-18:18,(k==='L'?1:-1)*(13+8*wind));}
 // Feet are world-space planted on the stage, except explicitly airborne clips.
 const airborne=C==='jump'||C==='victory'||C==='knock';
 if(airborne)for(let k of ['L','R'])feet[k][1]+=root[1];
 if(!dead){for(let k of ['L','R']){let d=k==='L'?-1:1,f=feet[k],dx=f[0]-(root[0]+d*.20),dz=f[2]-(root[2]+.025),height=Math.sqrt(Math.max(.02,.468**2-dx*dx-dz*dz));root[1]=Math.min(root[1],f[1]+height-.52);}tr('Root',...root);}
 viewer._fk(0);let B=viewer.W[I.Body];
 gripStaff(B,L,staff,dead);
 arm('R',vfxPoint(B,...R),mvQeuler(...hand));
 if(!dead)for(let k of ['L','R'])leg(k,feet[k],k==='L'?-8:8);
}
let cache=null;
function socket(){
 let key=[star,clip,variant()].join('/');if(cache?.key===key)return cache.p;
 let w=viewer.W,p=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(release());let point=vfxPoint(viewer.W[viewer.jidx.Crystal],0,0,0);cache={key,p:point};return point;}finally{viewer.W=w;viewer.pose=p;}
}
function targets(){const z=dist(),n=clip==='cast'?star+2:1,positions=[[0,0],[1.35,.35],[.65,1.65],[-.70,1.65],[-1.40,.35]];return positions.slice(0,n).map(([x,dz])=>[x,1.19,z+dz]);}
function enemies(){return [[.67,1.19,dist()-.72],[-.1,1.19,dist()+.85],[-1.36,1.19,dist()+1.25]];}
function waveTime(i){return release()+.24+i*.15;}
function flight(){return clip==='cast'?.24:clamp(dist()*.065,.16,.43);}
let lifeLab={used:false,hp:100,until:-1,trigger:false,events:[]};
function lifeReset(){lifeLab={used:false,hp:100,until:-1,trigger:false,events:[]};}
function lifeDamage(amount,t){if(lifeLab.hp<=0)return;let next=lifeLab.hp-amount;if(next<=0&&t<lifeLab.until)lifeLab.hp=1;else if(next<=0&&!lifeLab.used){lifeLab.used=true;lifeLab.trigger=true;lifeLab.until=t+5;lifeLab.hp=1;}else lifeLab.hp=Math.max(0,next);lifeLab.events.push({time:t,hp:lifeLab.hp});}
function lifePreview(t){let hp=100;for(let e of lifeLab.events)if(e.time<=t)hp=e.hp;return {hp,protected:lifeLab.trigger&&t>=.35&&t<lifeLab.until,remaining:Math.max(0,lifeLab.until-t)};}
function lifeTest(){lifeReset();lifeDamage(120,.35);lifeDamage(90,1.7);lifeDamage(90,3.8);lifeDamage(90,5.55);training.enabled=true;setClip('hit');}

function contact(){return training.enabled&&['attack','cast'].includes(clip)&&dist()<=5.2?{time:release()+flight(),point:targets()[0].map((x,i)=>i===2?x-.26:x)}:null;}
function ring(p,rad,y,w,c,n=18){if(w<.009)return;for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;fxLine([p[0]+rad*Math.cos(a),y,p[2]+rad*Math.sin(a)],[p[0]+rad*Math.cos(b),y,p[2]+rad*Math.sin(b)],w,c,.55);}}
function cross(p,size,col){vfxP(p,size,col,.72,[size*.32,size, size*.24]);vfxP(p,size,col,.72,[size,size*.32,size*.24]);}
function path(a,b,u,side,q){return a.map((v,k)=>v+(b[k]-v)*u+(k===1?Math.sin(Math.PI*u)*(q?.60:.23):k===0?Math.sin(Math.PI*u)*side*.28:0));}
function spark(p,size,col,em=.65,rot=0){if(size>.008)vfxP(p,size,col,em,[size*.35,size,size*.35],mvQeuler(0,0,rot));}
function glow(p,size,col,em=.75){if(size>.008)vfxP(p,size,col,em,[size,size,size],mvQeuler(35,45,20));}
function ribbon(fn,u,n,width,outer,core){
 for(let i=0;i<n;i++){let hi=Math.max(0,u-i*.046),lo=Math.max(0,u-(i+1)*.046),f=1-i/n,w=width*(.24+.76*f);
  fxLine(fn(lo),fn(hi),w,outer,.28);if(i<Math.ceil(n*.7))fxLine(fn(lo),fn(hi),w*.39,core,.92);
 }
}
function featherBolt(p,d,w,outer,core){let n=norm(d),a=t=>p.map((x,i)=>x+n[i]*t),side=norm([n[2],0,-n[0]]);
 fxLine(a(-.27),a(.21),w*.35,core,.9);
 for(let i=0;i<3;i++){let base=a(-.03-i*.075),end=a(-.14-i*.075);for(let sign of [-1,1])fxLine(base,end.map((x,k)=>x+side[k]*sign*w*(1-i*.17)),w*.26,outer,.42);}
 glow(a(.15),w*.55,core,.95);
}
function petal(p,angle,r,h,w,col){let a=[p[0]+Math.cos(angle)*r,p[1],p[2]+Math.sin(angle)*r],b=[p[0]+Math.cos(angle)*r*1.25,p[1]+h,p[2]+Math.sin(angle)*r*1.25];fxLine(a,b,w,col,.45);}
let swingCache=null;
function staffSamples(){let key=[star,variant()].join('/');if(swingCache?.key===key)return swingCache.samples;
 let prevW=viewer.W,prevP=viewer.pose,samples=[],fire=release();
 viewer.W=[];viewer.pose=viewer._emptyPose();try{for(let i=0;i<=24;i++){let t=fire-.14+i*.012;pose(t);let m=viewer.W[viewer.jidx.Staff];samples.push({t,tip:vfxPoint(m,0,1.26,0),inner:vfxPoint(m,0,.77,0)});}}finally{viewer.W=prevW;viewer.pose=prevP;}swingCache={key,samples};return samples;}
function staffTrail(t){let samples=staffSamples(),col=['#82a8ff','#b3a0ff','#80c6ff','#82a8ff'][variant()];
 for(let i=1;i<samples.length;i++){let a=samples[i-1],b=samples[i],age=t-b.t;if(age<0||age>.13)continue;let f=1-age/.13;fxLine(a.tip,b.tip,.13*f,col,.40);fxLine(a.tip,b.tip,.043*f,'#e1efff',.90);fxLine(a.inner,b.inner,.036*f,'#597fb1',.32);if(i%3===0)fxLine(b.inner,b.tip,.025*f,col,.40);}
}
function arc(A,B,t,seed,w,col,core,n=12){let d=B.map((x,i)=>x-A[i]),right=norm([d[2],0,-d[0]]),v=[];for(let i=0;i<=n;i++){let u=i/n,k=Math.sin(Math.PI*u),f=(Math.sin(i*12.7+seed*3.1+t*30)*.12+Math.sin(i*3.7-t*18)*.07)*k;v.push(A.map((x,j)=>x+d[j]*u+right[j]*f+(j===1?.15*k+.09*Math.sin(i*9.5+seed+t*27)*k:0)));}for(let i=1;i<v.length;i++){fxLine(v[i-1],v[i],w,col,.32);fxLine(v[i-1],v[i],w*.37,core,.93);}return v;}
function blast(p,b,healing){let u=b/.35,f=1-u;if(f<=0||u<0)return;let col=healing?'#43ed9d':'#bb80f7',core=healing?'#d7ffe4':'#f6dfff';glow(p,.38*f,core,.9);for(let i=0;i<8;i++){let a=i*2.39996,r=.08+.51*E(u),pos=[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),p[2]+.09*Math.sin(a*2)];fxLine(pos,[pos[0]-.13*f*Math.cos(a),pos[1]-.13*f*Math.sin(a),pos[2]],.042*f,col,.65);}}
function fx(){
 particles=[];flash=0;if(!viewer)return;let t=clock,W=viewer.W,I=viewer.jidx,p=vfxPoint(W[I.Crystal],0,0,0),q=clip==='cast',green='#26d894',mint='#daffe8',purple='#a26ae4',violet='#ead6ff';
 if(clip==='hit'&&lifeLab.trigger){let st=lifePreview(t),dest=[0,1.19,dist()];if(st.protected){let f=Math.min(1,(t-.35)/.09,st.remaining/.18),y=2.40+.04*Math.sin(t*5);ring(dest,.74,.065,.044*f,'#e6c45f',24);ring(dest,.66,.085,.023*f,green,18);cross([0,y,dest[2]],.58*f,'#fff0a0');cross([0,y,dest[2]+.045],.34*f,mint);for(let i=0;i<8;i++){let a=i*Math.PI/4+t*.6,rr=.65,pt=[rr*Math.cos(a),.25+((t*.5+i*.13)%1)*1.8,dest[2]+rr*Math.sin(a)];spark(pt,.075*f,i%2?green:'#ffe9a3',.75);}if(t-.35<.28)blast(dest,t-.35,true);}return;}
 if(clip==='idle'){for(let i=0;i<3;i++){let a=t*2*Math.PI/3.2+i*2.094;spark([p[0]+.13*Math.cos(a),p[1]+.10*Math.sin(a*2),p[2]+.13*Math.sin(a)],.035,green,.35,a*57);}return;}
 if(!q&&clip!=='attack')return;
 let fire=release(),age=t-fire,o=socket(),valid=training.enabled&&dist()<=5.2;
 if(q){
  if(age<0&&age>-.62){let f=E((age+.62)/.62),r=.47*(1-.65*f);glow(p,.22*f,mint,.8);for(let i=0;i<3;i++){let a=t*8+i*2.094,A=[p[0]+r*Math.cos(a),p[1]+r*.40,p[2]+r*Math.sin(a)];arc(A,p,t,i,.035*f,green,mint,4);}ring([0,0,0],.60+.13*f,.065,.026*f,green,18);}
  if(age>=0&&age<.24)blast(o,age,true);
  let ts=targets(),es=enemies(),hitEnemies=new Set();
  for(let i=0;i<ts.length;i++){let end=ts[i],start=i===0?o:ts[i-1],arrival=waveTime(i),begin=i===0?fire:waveTime(i-1),u=clamp((t-begin)/(arrival-begin),0,1);
   if(t>=begin&&t<arrival+.09){let point=start.map((x,k)=>x+(end[k]-x)*u);arc(start,point,t,i,.11,green,mint,9);glow(point,.16,mint,.9);}
   if(!valid)continue;let b=t-arrival;
   if(b>=0&&b<.8){let f=1-b/.8;blast(end,b,true);ring(end,.24+.63*E(b/.36),.065,.044*Math.max(0,1-b/.42),green,18);cross([end[0],2.20+b*.32,end[2]],.27*f,mint);for(let k=0;k<4;k++){let a=k*1.57+b*3;spark([end[0]+.39*Math.cos(a),.6+b*1.7,end[2]+.39*Math.sin(a)],.08*f,green,.65);}}
   for(let j=0;j<es.length;j++){let e=es[j];if(Math.hypot(e[0]-end[0],e[2]-end[2])>1.1||hitEnemies.has(j))continue;hitEnemies.add(j);if(b>=0&&b<.23){arc(end,e,t,j,.075,purple,violet,7);blast(e,b,false);}}
  }return;
 }
 staffTrail(t);let dt=flight(),u=age/dt,end=targets()[0].slice();end[2]=Math.min(end[2]-.26,5.2);let v=variant(),h=[.02,.04,.01,.30][v],bend=[0,-.38,0,.08][v],fn=k=>o.map((x,i)=>x+(end[i]-x)*k+(i===1?h*Math.sin(Math.PI*k):i===0?bend*Math.sin(Math.PI*k):0));
 if(u>=0&&u<=1){let pt=fn(u),d=norm(fn(Math.min(1,u+.02)).map((x,i)=>x-fn(Math.max(0,u-.02))[i])),right=norm([d[2],0,-d[0]]),up=norm([right[1]*d[2]-right[2]*d[1],right[2]*d[0]-right[0]*d[2],right[0]*d[1]-right[1]*d[0]]),at=(x,y,z)=>pt.map((a,k)=>a+right[k]*x+up[k]*y+d[k]*z);
  ribbon(fn,u,7,.13,purple,violet);if(v===2){fxLine(at(0,0,-.28),at(0,0,.24),.12,purple,.55);fxLine(at(0,0,-.28),at(0,0,.24),.045,violet,.95);}else{let prev=null;for(let i=0;i<=10;i++){let a=-1.05+2.10*i/10,rr=.30,xy=v===1?[rr*Math.sin(a),.08*Math.sin(a)]:[.08*Math.sin(a),rr*Math.sin(a)],point=at(xy[0],xy[1],.22*Math.cos(a));if(prev){fxLine(prev,point,.085,purple,.5);fxLine(prev,point,.033,violet,.95);}prev=point;}}}
 if(valid&&u>1)blast(end,age-dt,false);
}
// MAGPIE_NATIVE_ART_V4 — two batched layers of tapered, depth-tested emissive geometry.
const mix3=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),add3=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),sub3=(a,b)=>a.map((x,i)=>x-b[i]),mul3=(a,k)=>a.map(x=>x*k);
const MGC={purple:'#9955ed',violet:'#d3a1ff',white:'#f7edff',deep:'#5926a9',green:'#22d28b',jade:'#075f48',mint:'#a3ffc9',pure:'#edfff4'};
function magpieArt(t){
 let list=[],q=clip==='cast',v=variant(),fire=release(),age=t-fire,valid=training.enabled&&dist()<=5.2;
 if(!q&&clip!=='attack')return list;
 const add=(o)=>{if(o.a>.008)list.push(o);};
 const glow=(p,r,col,a)=>add({kind:'glow',p,r,col,a});
 const beam=(pts,w,col,a,core=null)=>add({kind:'beam',pts,w,col,a,core});
 const ring=(p,r,w,col,a,phase=0,count=1)=>add({kind:'ring',p,r,w,col,a,phase,count});
 const rune=(p,r,col,a)=>add({kind:'rune',p,r,col,a});
 const ribbon=(edges,col,a)=>add({kind:'ribbon',edges,col,a});
 const spark=(p,d,len,w,col,a)=>beam([p,add3(p,d,len)],w,col,a);
 const P=vfxPoint(viewer.W[viewer.jidx.Crystal],0,0,0),O=socket();
 function lightning(A,B,w,col,core,a,seed,branches=2){
  let d=sub3(B,A),len=Math.hypot(...d);if(len<.025)return;
  let axis=norm(d),right=norm(cross3(axis,[0,1,0]));if(Math.hypot(...right)<.1)right=[1,0,0];let up=norm(cross3(right,axis)),n=Math.max(5,Math.min(17,Math.ceil(len*7))),pts=[];
  let tick=Math.floor(t*28),noise=(i,k)=>Math.sin((i+1)*127.1+(seed+1)*311.7+tick*74.7+k*19.9);
  for(let i=0;i<=n;i++){let f=i/n,amp=Math.sin(Math.PI*f)*Math.min(.20,.045+len*.047);pts.push(add3(add3(mix3(A,B,f),right,noise(i,0)*amp),up,noise(i,1)*amp*.75+.16*Math.sin(Math.PI*f)));}
  beam(pts,w,col,a,core);
  for(let j=0;j<branches;j++){let i=Math.max(1,Math.min(n-2,Math.floor(n*(.28+j*.31)))),from=pts[i],side=j%2?1:-1,offset=add3(mul3(right,side*(.18+len*.045)),up,.12+.04*j),p1=add3(mix3(from,pts[i+1],.6),offset,.55),p2=add3(mix3(from,pts[Math.min(n,i+2)],.8),offset);beam([from,p1,p2],w*.27,col,a*.7,core);}
 }
 function burst(p,b,heal,seed=0){
  if(b<0||b>.65)return;let col=heal?MGC.green:MGC.purple,core=heal?MGC.pure:MGC.white,f=Math.max(0,1-b/.65),imp=Math.max(0,1-b/.15);
  glow(p,.20+.34*E(b/.20),col,.48*f);glow(p,.20+.21*imp,core,.90*imp);
  for(let j=0;j<(heal?10:13);j++){let a=j*2.39996+seed*.8,d=norm([Math.cos(a),.25+.75*Math.sin(j*1.7+seed),Math.sin(a)]),r=.06+b*(.8+.65*(j%3)),pos=add3(p,d,r);spark(pos,d,(.10+.17*(j%3)/2)*f,.023+.020*f,j%3?col:core,.85*f);}
  if(heal){
   let floor=[p[0],.065,p[2]],f2=Math.max(0,1-b/.52);ring(floor,.26+.83*E(b/.40),.105*f2+.018,col,.72*f2);
   ring(floor,.59+.09*E(b/.4),.032,core,.65*f,0,4);rune(floor,.57,col,.38*f);
   let h=.15+1.9*E(b/.62),center=[p[0],.28+h*.50,p[2]];
   // Broad soft healing shaft and thin crossing vertical ribbons.
   glow(center,.40,col,.24*f);
   for(let j=0;j<4;j++){let a=j*Math.PI/2+b*3.1,r=.31-.14*E(b/.65),lo=[p[0]+r*Math.cos(a),.17,p[2]+r*Math.sin(a)],hi=[p[0]+r*.42*Math.cos(a+.7),.30+h,p[2]+r*.42*Math.sin(a+.7)];beam([lo,mix3(lo,hi,.52),hi],.065,col,.42*f,core);}
   if(b<.60){let py=2.15+.36*E(b/.60),k=.19+.13*Math.min(1,b/.10);add({kind:'cross',p:[p[0],py,p[2]],r:k,col:core,a:.85*f});}
  }else{
   ring([p[0],.07,p[2]],.15+.52*E(b/.32),.075,MGC.purple,.45*Math.max(0,1-b/.34),.6,3);
  }
 }
 if(q){
  if(age<0&&age>-.78){let f=E((age+.78)/.78),rr=.62-.42*f;glow(P,.18+.18*f,MGC.green,.50*f);glow(P,.11+.11*f,MGC.pure,.75*f);rune([0,.07,0],.62+.14*f,MGC.green,.45*f);
   for(let i=0;i<3;i++){let pts=[];for(let j=0;j<=16;j++){let z=j/16,ang=t*9+i*2.094+z*2.6,rad=rr*(1-.45*z);pts.push([P[0]+Math.cos(ang)*rad,P[1]+.28*Math.sin(ang*.75)*(1-z),P[2]+Math.sin(ang)*rad]);}beam(pts,.055,MGC.green,.65*f,MGC.mint);}
   for(let j=0;j<7;j++){let a=t*3+j*2.39996,rr=.68*(1-f)+.14;glow([P[0]+rr*Math.cos(a),P[1]+rr*.6*Math.sin(a*2),P[2]+rr*Math.sin(a)],.045,MGC.mint,.55*f);}
  }
  if(age>=0&&age<.28){glow(O,.49*E(1-age/.28),MGC.green,.88);glow(O,.29*Math.max(0,1-age/.19),MGC.pure,.95);ring([0,.065,0],.36+1.0*E(age/.28),.09,MGC.green,.66*(1-age/.28));}
  const ts=valid?targets():[targets()[0].map((x,i)=>i===2?Math.min(x,5.2):x)],es=enemies(),seen=new Set();
  for(let i=0;i<ts.length;i++){
   let end=ts[i],anchor=[end[0],1.96,end[2]],start=i?[ts[i-1][0],1.96,ts[i-1][2]]:O,arr=waveTime(i),begin=i?waveTime(i-1):fire,span=arr-begin,local=t-begin;
   // Pulse is not a permanent laser: it grows to the target, then dies from the tail.
   if(local>=0&&t<arr+.20){let u=clamp(local/span,0,1),p=mix3(start,anchor,u),tail=clamp((t-arr)/.20,0,1),A=mix3(start,anchor,tail*.94),fade=1-tail;lightning(A,p,.135+Math.min(i,2)*.008,MGC.green,MGC.pure,.98*fade,31+i,3);glow(p,.27,MGC.mint,.85*fade);}
   if(!valid)continue;
   let b=t-arr;burst(end,b,true,i);if(b>=0&&b<.22){let f=1-b/.22;lightning(anchor,[end[0],.48,end[2]],.075,MGC.green,MGC.pure,.80*f,120+i,1);glow(anchor,.25+.16*(1-f),MGC.mint,.72*f);}
   for(let j=0;j<es.length;j++){let e=es[j];if(Math.hypot(e[0]-end[0],e[2]-end[2])>1.1||seen.has(j))continue;seen.add(j);if(b>=0&&b<.27){let f=1-b/.27;lightning(anchor,[e[0],1.85,e[2]],.105,MGC.purple,MGC.white,.93*f,90+j,2);glow([e[0],1.85,e[2]],.23,MGC.violet,.70*f);}burst(e,b,false,j);}
  }
  return list;
 }
 // Attack: actual staff sweep surface, not disjoint cubes or a generic feather bolt.
 let samples=staffSamples(),edges=[];
 for(let sample of samples){let a=t-sample.t;if(a<-.006||a>.24)continue;edges.push({tip:sample.tip,inner:sample.inner,a:Math.max(0,1-a/.24)});}
 if(edges.length>1){ribbon(edges,MGC.purple,.97);beam(edges.map(x=>x.tip),.105,MGC.violet,.90,MGC.white);}
 if(age<0&&age>-.18){let f=E((age+.18)/.18);glow(P,.19*f,MGC.purple,.57*f);glow(P,.10*f,MGC.white,.75*f);}
 if(age>=0&&age<.13){glow(O,.29*(1-age/.13),MGC.violet,.87);glow(O,.16*(1-age/.13),MGC.white,.95);}
 let dt=flight(),u=age/dt,end=targets()[0].slice();end[2]=Math.min(end[2]-.26,5.2);
 const fn=k=>O.map((x,i)=>x+(end[i]-x)*k+(i===1?[.02,.04,.01,.30][v]*Math.sin(Math.PI*k):i===0?[0,-.38,0,.08][v]*Math.sin(Math.PI*k):0));
 if(u>=0&&u<=1){
  let p=fn(u),d=norm(sub3(fn(Math.min(1,u+.03)),fn(Math.max(0,u-.03)))),right=norm(cross3(d,[0,1,0])),up=norm(cross3(right,d)),axis=v===1?right:up,ortho=v===1?up:right;
  let pts=[];for(let i=0;i<=12;i++)pts.push(fn(Math.max(0,u-(12-i)*.032)));beam(pts,.18,MGC.purple,.72,MGC.violet);
  if(v===2){
   beam([add3(p,d,-.46),add3(p,d,.21)],.105,MGC.violet,.95,MGC.white);for(let i of [-1,1])beam([add3(add3(p,d,-.31),right,.12*i),add3(p,d,.16)],.035,MGC.purple,.74);
  }else{
   let arc=[],edge=[];for(let j=0;j<=18;j++){let a=-1.24+j*2.48/18,k=Math.cos(a),rr=.53+(v===1?.07:0),tip=add3(add3(p,axis,Math.sin(a)*rr),d,k*.30),inside=add3(add3(p,axis,Math.sin(a)*rr*.74),d,k*.30-.28*k);arc.push(tip);edge.push({tip,inner:inside,a:k});}
   ribbon(edge,MGC.purple,.92);beam(arc,.085,MGC.violet,.98,MGC.white);
   for(let j of [-1,1]){let tip=add3(add3(p,axis,.27*j),d,-.04),tail=add3(add3(p,axis,.36*j),d,-.28);beam([tail,tip],.034,MGC.violet,.68);}
  }
  glow(p,.35,MGC.purple,.55);
 }
 if(valid&&u>1)burst(end,age-dt,false,v);
 return list;
}
let artNative=null,preparedArt=null;
function magpieNativeDraw(T,scene,camera,renderer){
 if(id!==H||!viewer||!['cast','attack'].includes(clip)){if(artNative)artNative.mesh.visible=false;return;}
 try{
  if(!artNative||artNative.scene!==scene){
   if(artNative){artNative.scene.remove(artNative.mesh);artNative.geometry.dispose();artNative.material.dispose();}
   const capacity=48000,positions=new Float32Array(capacity*3),colors=new Float32Array(capacity*4),geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
   geometry.setAttribute('fxColor',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage));
   const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:'attribute vec4 fxColor; varying vec4 vColor; void main(){vColor=fxColor;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec4 vColor; void main(){gl_FragColor=vColor;}'});
   const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=10;scene.add(mesh);artNative={scene,geometry,material,mesh,positions,colors,capacity};
  }
  camera.updateMatrixWorld?.(true);
  const A=artNative,cmds=preparedArt||magpieArt(clock),view=[camera.position.x,camera.position.y,camera.position.z],cam=camera.matrixWorld.elements,camRight=[cam[0],cam[1],cam[2]],camUp=[cam[4],cam[5],cam[6]],cacheColor=new Map();let n=0;
  preparedArt=null;
  function color(col){if(!cacheColor.has(col))cacheColor.set(col,mvHex(col));return cacheColor.get(col);}
  function vertex(p,c,a){if(n>=A.capacity)return;A.positions.set(p,n*3);A.colors.set([c[0],c[1],c[2],clamp(a,0,1)],n*4);n++;}
  function quad(a,b,c,d,col,aa,ab,ac,ad){if(n+6>A.capacity)return;vertex(a,col,aa);vertex(b,col,ab);vertex(c,col,ac);vertex(a,col,aa);vertex(c,col,ac);vertex(d,col,ad);}
  function tri(a,b,c,col,aa,ab,ac){if(n+3>A.capacity)return;vertex(a,col,aa);vertex(b,col,ab);vertex(c,col,ac);}
  function strip(pts,w,col,alpha){if(pts.length<2||w<.002)return;let rgb=color(col),sides=pts.map((p,i)=>{let d=norm(sub3(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)])),r=norm(cross3(d,sub3(view,p)));return Math.hypot(...r)<.01?camRight:r;});
   for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i];if(Math.hypot(...sub3(a,b))<1e-5)continue;let r=sides[i-1],s=sides[i];
    for(let k of [-1,1])quad(a,b,add3(b,s,k*w),add3(a,r,k*w),rgb,alpha,alpha,0,0);}
  }
  function disk(p,r,col,alpha){let rgb=color(col),at=(a,s)=>add3(add3(p,camRight,Math.cos(a)*r*s),camUp,Math.sin(a)*r*s);for(let i=0;i<20;i++){let a=i*Math.PI/10,b=(i+1)*Math.PI/10;tri(p,at(a,.35),at(b,.35),rgb,alpha,alpha*.44,alpha*.44);quad(at(a,.35),at(a,1),at(b,1),at(b,.35),rgb,alpha*.44,0,0,alpha*.44);}}
  function groundRing(p,r,w,col,alpha,phase,count){let rgb=color(col),at=(ang,rr)=>[p[0]+rr*Math.cos(ang),p[1],p[2]+rr*Math.sin(ang)],segments=count===1?48:Math.ceil(36/count);for(let j=0;j<count;j++){let start=phase+j*2*Math.PI/count,span=2*Math.PI/count*(count===1?1:.76);for(let i=0;i<segments;i++){let a=start+span*i/segments,b=start+span*(i+1)/segments,f=count===1?1:Math.sin(Math.PI*(i+.5)/segments)**.35;quad(at(a,r),at(b,r),at(b,r+w),at(a,r+w),rgb,alpha*f,alpha*f,0,0);quad(at(a,r),at(a,Math.max(0,r-w)),at(b,Math.max(0,r-w)),at(b,r),rgb,alpha*f,0,0,alpha*f);}}}
  for(let o of cmds){
   if(o.kind==='beam'){strip(o.pts,o.w*1.75,o.col,o.a*.16);strip(o.pts,o.w*.73,o.col,o.a*.67);if(o.core)strip(o.pts,o.w*.27,o.core,o.a*.98);}
   else if(o.kind==='glow')disk(o.p,o.r,o.col,o.a);
   else if(o.kind==='ring')groundRing(o.p,o.r,o.w,o.col,o.a,o.phase,o.count);
   else if(o.kind==='rune'){groundRing(o.p,o.r,.026,o.col,o.a,0,6);let rgb=color(o.col);for(let k=0;k<6;k++){let a=k*Math.PI/3+.18,at=(rad,ang)=>[o.p[0]+Math.cos(ang)*rad,o.p[1]+.006,o.p[2]+Math.sin(ang)*rad];tri(at(o.r*.73,a),at(o.r*.94,a-.12),at(o.r*.94,a+.12),rgb,o.a*.6,o.a,o.a);}}
   else if(o.kind==='cross'){let p=o.p;strip([add3(p,camUp,-o.r),add3(p,camUp,o.r)],o.r*.22,o.col,o.a);strip([add3(p,camRight,-o.r*.70),add3(p,camRight,o.r*.70)],o.r*.22,o.col,o.a);}
   else if(o.kind==='ribbon'){let rgb=color(o.col);for(let i=1;i<o.edges.length;i++){let a=o.edges[i-1],b=o.edges[i],m1=mix3(a.inner,a.tip,.68),m2=mix3(b.inner,b.tip,.68);quad(a.inner,b.inner,m2,m1,rgb,0,0,o.a*b.a*.70,o.a*a.a*.70);quad(m1,m2,b.tip,a.tip,rgb,o.a*a.a*.70,o.a*b.a*.70,o.a*b.a*.98,o.a*a.a*.98);}}
  }
  A.geometry.setDrawRange(0,n);A.geometry.attributes.position.needsUpdate=true;A.geometry.attributes.fxColor.needsUpdate=true;A.mesh.visible=n>0;
  window.magpieNativeReady=true;window.magpieArtStats={commands:cmds.length,vertices:n,drawCalls:n?1:0,version:4};
 }catch(err){if(artNative)artNative.mesh.visible=false;window.magpieNativeReady=false;console.warn('Magpie native VFX fallback',err);}
}

function reference(){
 // Render the live model using depth-sorted voxel faces at three angles, independent of WebGL.
 let out='<svg xmlns="http://www.w3.org/2000/svg" width="750" height="340" viewBox="0 0 750 340"><rect width="750" height="340" fill="#182322"/>';
 const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];
 let oldW=viewer.W,oldP=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(0,true);
 for(let k=0;k<3;k++){let a=[28,90,180][k]*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cx=125+250*k,faces=[];let project=p=>[cx+86*(p[0]*ca-p[2]*sa),282-86*(p[1]+.12*(p[0]*sa+p[2]*ca)),p[0]*sa+p[2]*ca];for(let p of parts){if(star<p.st[0]||star>p.st[1])continue;let m=viewer.W[viewer.jidx[p.j]],vs=V.map(v=>project(vfxPoint(m,...v.map((x,i)=>p.c[i]+x*p.s[i]/2))));for(let [idx,n] of F){let z=m[2]*n[0]+m[6]*n[1]+m[10]*n[2],x=m[0]*n[0]+m[4]*n[1]+m[8]*n[2];if(x*sa+z*ca<-.015&&n[1]!==1)continue;let shade=n[1]===1?1.12:n[1]===-1?.67:.82+.16*Math.max(0,x*sa+z*ca),rgb=mvHex(p.col).map(v=>Math.round(clamp(v*shade,0,1)*255));faces.push({d:idx.reduce((s,i)=>s+vs[i][2],0)/4,svg:'<polygon points="'+idx.map(i=>vs[i].slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ')+'" fill="rgb('+rgb.join(',')+')" stroke="rgb('+rgb.join(',')+')" stroke-width=".25"/>'});}}
 out+='<ellipse cx="'+cx+'" cy="282" rx="83" ry="13" fill="#101817"/>'+faces.sort((x,y)=>x.d-y.d).map(x=>x.svg).join('')+'<text x="'+cx+'" y="318" fill="#b3c9c1" text-anchor="middle" font-size="13">'+['¾','ПРОФІЛЬ','СПИНА'][k]+'</text>';}
 }finally{viewer.W=oldW;viewer.pose=oldP;}
 return 'data:image/svg+xml,'+encodeURIComponent(out+'</svg>');
}
const prevUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return prevUpdate.call(this,dt);};
const prevPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevPose(t);};
const prevEffects=effects;effects=function(dt){if(id===H)fx();else prevEffects(dt);};
const prevDur=clipDuration;clipDuration=function(){return id===H?D():prevDur();};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist();};
const prevContact=trainingContact;trainingContact=function(){if(id===H){training.contact=contact();return training.contact;}return prevContact();};
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H)return prevScene();let out=(typeof backend!=='undefined'&&backend==='three'&&window.magpieNativeReady&&['cast','attack'].includes(clip))?[]:particles.slice();if(!training.enabled||!['cast','attack','hit'].includes(clip))return out;
 function dummy(p,ally,active,hp=100){for(let b of [{c:[0,.09,0],s:[.72,.18,.72],col:ally?'#245e43':'#67352e',base:true},{c:[0,.51,0],s:[.17,.72,.18],col:'#795238'},{c:[0,1.15,0],s:[.65,.88,.48],col:ally?'#5c997b':'#9d665b'},{c:[0,1.76,0],s:[.40,.36,.33],col:ally?'#a4bf9e':'#c3a28b'}]){let pos=[p[0]+b.c[0],b.c[1],p[2]];if(hp<=0&&!b.base){pos[1]=.20;pos[0]+=b.c[1]*.6;}out.push({p:pos,s:Math.max(...b.s),scale:hp<=0&&!b.base?[b.s[1],b.s[0],b.s[2]]:b.s,col:active&&!b.base?(ally?'#a8e7ae':'#c88be8'):b.col,em:active?.25:0,forgeSolid:true});}
 if(ally){out.push({p:[p[0],2.10,p[2]],s:.65,scale:[.65,.055,.05],col:'#202c2b',em:0,forgeSolid:true});if(hp>0)out.push({p:[p[0]-.32+.32*hp/100,2.10,p[2]+.01],s:.65*hp/100,scale:[.65*hp/100,.044,.055],col:'#58d68d',em:.3,forgeSolid:true});}}
 if(clip==='hit'){let st=lifePreview(clock);dummy([0,1.19,dist()],true,st.protected,st.hp);return out;}
 let h=contact();if(clip==='cast'){let ts=targets();for(let i=0;i<ts.length;i++)dummy(ts[i],true,!!h&&clock>=waveTime(i)&&clock<waveTime(i)+.25, h&&clock>=waveTime(i)?90:30);for(let e of enemies()){let first=ts.findIndex(p=>Math.hypot(p[0]-e[0],p[2]-e[2])<=1.1);dummy(e,false,!!h&&first>=0&&clock>=waveTime(first)&&clock<waveTime(first)+.23);}}else dummy(targets()[0],false,!!h&&clock>=h.time&&clock<h.time+.23);return out;};
const prevCamera=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),fit=training.enabled&&['attack','cast','hit'].includes(clip),z=dist();viewer.target=[0,1.27,fit?z*.40:0];viewer.dist=(fit?(clip==='cast'?8.1:6.5)+z*.70:6.25)*Math.max(1,.90/(rect.width/Math.max(1,rect.height)));}return prevCamera(dt);};
const prevSync=syncTraining;syncTraining=function(){if(id!==H)return prevSync();$('#dummyDistance').min='2.4';for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}let h=contact(),active=h&&clock>=h.time,z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(1)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));let msg=!training.enabled?'Манекен вимкнено':clip==='hit'&&lifeLab.trigger?('P · HP '+lifePreview(clock).hp+' · '+(lifePreview(clock).protected?'ХРЕСТ '+lifePreview(clock).remaining.toFixed(1)+' с':clock>=lifeLab.until?'ЗАХИСТ ЗАВЕРШЕНО':'ОЧІКУВАННЯ СМЕРТЕЛЬНОГО УДАРУ')):clip==='cast'?(active?'Q · ЛАНЦЮГОВА ХВИЛЯ · '+Math.min(star+2,1+Math.floor((clock-waveTime(0))/.15))+' ціл.':h?'НАКОПИЧЕННЯ ХВИЛІ':'ПОЗА ДАЛЬНІСТЮ'):clip==='attack'?(ATTACKS[variant()].name+' · '+(active?'КОНТАКТ':h?'ЗАМАХ':'ПОЗА ДАЛЬНІСТЮ')):'Готово до тесту';if(el.textContent!==msg)el.textContent=msg;el.hidden=!training.enabled;el.style.color=active?'#9ed3a2':'#e4b96c';};
const prevInfo=renderInfo;renderInfo=function(){prevInfo();if(id!==H)return;let src=reference();$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Три ракурси поточної моделі, вибрана зірка. Архетип Dazzle.';let lab=document.createElement('div');lab.innerHTML='<hr><strong>Хрест життя · P</strong><div class="controls"><button type="button" data-life="test">Тест смертельного удару</button><button type="button" data-life="reset">Скинути</button></div><p class="hint">120 шкоди → 1 HP → 5 с захисту → наступний смертельний удар після завершення.</p>';$('#abilities').append(lab);lab.querySelector('[data-life="test"]').onclick=lifeTest;lab.querySelector('[data-life="reset"]').onclick=()=>{lifeReset();setClip('idle');};};
const prevLoad=load;load=function(n){prevLoad(n);if(n===H){viewer._forgeCamera=null;state.yaw=28;state.pitch=13;cache=null;swingCache=null;lifeReset();}};
const prevClip=setClip;setClip=function(c){if(id===H){cache=null;swingCache=null;if(c==='cast'||c==='attack'){training.enabled=true;state.yaw=48;viewer._forgeCamera=null;}}prevClip(c);};
magpieNativeDraw.sample=t=>(preparedArt=magpieArt(t));
window.magpieNativeDraw=magpieNativeDraw;
window.magpiePassiveV8=t=>({...lifePreview(t),point:[0,1.19,dist()]});
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


/* RYABA_NATIVE_V2 — plumage, anticipation, layered golden spell VFX */
(function installRyaba(){
'use strict';
const H='ryaba',joints=[],parts=[],baseEuler={},cream='#f3dfb8',ivory='#fff0ce',sand='#d6b98b',tan='#ae7541',brown='#88502c',dark='#60391f',red='#bc3528',gold='#e4a126',sun='#ffce55',light='#fff4ae';
const J=(n,p,t,br=[0,0,0])=>{joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;};
const B=(j,c,s,col,st=[1,3],em=0)=>parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});
const C=x=>Math.max(0,Math.min(1,x)),E=x=>{x=C(x);return x*x*(3-2*x);},L=(a,b,u)=>a+(b-a)*u;
function K(t,k){for(let i=1;i<k.length;i++)if(t<=k[i][0])return L(k[i-1][1],k[i][1],E((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k.at(-1)[1];}
function shell(j,c,r,ny,nx,paint){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let a=0;a<ny;a++)for(let b=0;b<nx;b++){let x=-r[0]+(b+.5)*dx,y=-r[1]+(a+.5)*dy,k=1-(x/r[0])**2-(y/r[1])**2;if(k<.10)continue;let z=r[2]*Math.sqrt(k);for(let sg of [-1,1])B(j,[c[0]+x,c[1]+y,c[2]+sg*z/2],[dx+.001,dy+.001,z+.002],paint(x,y,sg>0,a,b));}}
function plume(n,p,at,rot,len,w,col,tip,st=[1,3],em=0){J(n,p,at,rot);for(let [f,d,h,c] of [[.24,1,.48,col],[.60,.84,.25,col],[.81,.61,.18,tip],[.94,.34,.10,tip]])B(n,[0,-len*f,0],[w*d,len*h,.10*d+.015],c,st,em);}
J('Root',null,[0,0,0]);J('Body','Root',[0,.83,0]);J('Neck','Body',[0,.32,.27]);J('Head','Neck',[0,.37,.075]);J('Jaw','Head',[0,-.12,.24]);J('Tail','Body',[0,.13,-.45],[112,0,0]);
shell('Body',[0,.03,0],[.51,.49,.59],8,8,(x,y,f,a,b)=>f?(y<-.18?sand:(a+b)%4===0?ivory:cream):(y>.03?tan:cream));
shell('Neck',[0,.15,.025],[.30,.31,.29],6,6,(x,y,f,a,b)=>f?ivory:(a+b)%3===0?sand:cream);
shell('Head',[0,.015,0],[.32,.30,.30],7,7,(x,y,f,a,b)=>y<-.15?sand:(a+b)%5===0?ivory:cream);
for(let s of [-1,1]){
 let k=s<0?'L':'R';
 J('Eye'+k,'Head',[s*.218,.07,.224],[0,s*43,0]);B('Eye'+k,[0,0,0],[.17,.215,.074],dark);B('Eye'+k,[0,0,.044],[.133,.176,.025],ivory);B('Eye'+k,[-s*.016,0,.060],[.084,.13,.021],'#2d211b');B('Eye'+k,[-s*.035,.039,.074],[.032,.032,.012],'#ffffff');
 J('Lid'+k,'Head',[s*.218,.178,.224],[0,s*43,0]);B('Lid'+k,[0,0,.046],[.18,.047,.05],cream);
 J('Wattle'+k,'Jaw',[s*.068,-.04,.02],[0,0,s*8]);B('Wattle'+k,[0,-.09,0],[.10,.17,.10],red);B('Wattle'+k,[0,-.175,0],[.06,.055,.07],'#e64e35');
 J('Hip'+k,'Root',[s*.225,.54,-.055]);B('Hip'+k,[0,-.07,0],[.22,.22,.23],sand);
 J('Shin'+k,'Hip'+k,[0,-.237,0]);B('Shin'+k,[0,-.115,.025],[.115,.24,.13],gold);for(let i=0;i<3;i++)B('Shin'+k,[0,-.045-i*.067,.088],[.12,.023,.025],tan);
 J('Foot'+k,'Shin'+k,[0,-.248,0]);B('Foot'+k,[0,0,.045],[.15,.095,.15],gold);
 for(let i=-1;i<=1;i++){J('Toe'+k+i,'Foot'+k,[i*.047,-.006,.082],[0,i*19,0]);B('Toe'+k+i,[0,-.01,.07],[.061,.072,.16],sun);B('Toe'+k+i,[0,-.023,.166],[.045,.047,.055],tan);}B('Foot'+k,[0,-.012,-.075],[.061,.055,.10],gold);
 J('Wing'+k,'Body',[s*.43,.24,.10],[0,0,s*12]);shell('Wing'+k,[s*.025,-.15,-.095],[.18,.30,.36],6,5,(x,y,f,a,b)=>(a+b)%3===0?tan:brown);
 for(let i=0;i<5;i++)plume('WingCovert'+k+i,'Wing'+k,[s*.15,-.025-i*.071,.10-i*.072],[32+i*5,0,s*(6+i*3)],.27+i*.035,.15,i%2?tan:brown,i%2?brown:tan);
 for(let i=0;i<6;i++)plume('WingFlight'+k+i,'Wing'+k,[s*.075,-.18-i*.028,-.22-i*.025],[54+i*4,0,s*(8+i*4)],.33+i*.055,.15,i%2?brown:dark,tan);
 for(let i=0;i<3;i++)plume('WingGilt'+k+i,'Wing'+k,[s*.19,-.06-i*.10,-.04-i*.08],[44+i*9,0,s*(10+i*8)],.30+i*.05,.10,gold,sun,[3,3],.25);
 J('Mantle'+k,'Body',[s*.49,.14,.035],[0,s*4,s*8]);B('Mantle'+k,[0,0,0],[.075,.32,.36],red,[2,3]);B('Mantle'+k,[s*.047,-.15,0],[.035,.035,.37],gold,[2,3]);B('Mantle'+k,[s*.045,.015,0],[.035,.10,.10],sun,[2,3],.1);
}
for(let [z,w,h,y] of [[.27,.20,.16,-.05],[.37,.17,.13,-.06],[.44,.105,.08,-.075]])B('Head',[0,y,z],[w,h,.10],gold);
B('Jaw',[0,.012,.09],[.165,.067,.21],sun);B('Jaw',[0,.019,.212],[.085,.044,.065],gold);
for(let i=0;i<5;i++){let z=.19-i*.095,h=[.17,.26,.30,.24,.14][i];B('Head',[0,.24+h/2,z],[.105,h,.12],i%2?'#e64e35':red);}
for(let i=-2;i<=2;i++){let n=Math.abs(i);plume('TailMain'+i,'Tail',[i*.11,0,n*.025],[0,0,i*12],.86-n*.10,.18,n%2?tan:brown,dark);}
for(let i=-1;i<=1;i++)plume('TailCover'+i,'Tail',[i*.12,.02,.10],[0,0,i*14],.51,.18,tan,brown);
for(let i=-2;i<=2;i++)plume('TailGold'+i,'Tail',[i*.125,-.025,-.065],[0,0,i*15],1.01-Math.abs(i)*.08,.14,gold,sun,[3,3],.42);
for(let s of [-1,1]){B('Head',[s*.075,.32,.17],[.055,.10,.12],gold,[3,3],.22);B('Neck',[s*.15,-.06,.255],[.15,.065,.09],red,[3,3]);}
B('Neck',[0,-.09,.292],[.17,.17,.065],gold,[3,3]);B('Neck',[0,-.09,.335],[.09,.09,.04],sun,[3,3],.5);
// Secondary feathers follow the convex breast and flank, not a flat shell.
for(let row=0;row<4;row++)for(let i=-2;i<=2;i++){let x=i*(.155-row*.012),y=.32-row*.13,z=.59*Math.sqrt(Math.max(.12,1-(x/.53)**2-((y-.03)/.49)**2))+.012;
 plume('BreastFeather'+row+'_'+i,'Body',[x,y,z],[4+row*5,i*8,i*5],.15+row*.012,.15,row%2?cream:ivory,row>1?sand:cream);}
for(let sg of [-1,1]){let k=sg<0?'L':'R';
 for(let row=0;row<3;row++)for(let i=0;i<4;i++){let y=.08-row*.09,z=.17-i*.105,x=sg*(.16+.023*Math.sin(i+row));plume('WingScallop'+k+row+'_'+i,'Wing'+k,[x,y,z],[38+i*8,0,sg*(5+row*5)],.15+.02*i,.115,(i+row)%3===0?tan:brown,(i+row)%2?tan:dark);}
 for(let i=0;i<4;i++)plume('GiltEdge'+k+i,'Wing'+k,[sg*.18,.03-i*.075,.14-i*.075],[32+i*11,0,sg*14],.21+i*.035,.085,gold,sun,[3,3],.3);
 for(let i=0;i<3;i++){B('Mantle'+k,[sg*.051,.09-i*.085,.13-i*.10],[.028,.04,.055],sun,[2,3],.12);B('Mantle'+k,[sg*.049,-.12,-.12+i*.12],[.03,.055,.05],gold,[2,3]);}
 B('Head',[sg*.063,.25,.13],[.045,.055,.29],gold,[3,3],.15);
}
for(let i=0;i<3;i++){B('Neck',[(i-1)*.07,-.15,.282],[.045,.06,.04],gold,[3,3],.22);}
const stats={hp:[300,550,830],atk:[20,33,55],attackSpeed:.85,move:1.75};
const data={name:'Курочка Ряба',no:16,price:2,role:'ranged',class:'Звір / Призивач',origin:'Обійстя',hp:[550,990,1782],atk:[45,74,122],range:3.6,as:1,move:1.8,mana:80,colors:[cream,ivory,sand,tan,brown,dark,red,gold,sun],q:'Золоте яйце',qt:'80 мани · 6 с перезарядки. Один виклик = одне бойове курча. Попередні курчата не зникають. Вилуплення після 0,85 с; ★3 — призов біля ворожого тилу.',p:'Квочка',pt:'Курчата мають власні HP 300/550/830 та ATK 20/33/55, швидкість атаки 0,85/с. Живуть до смерті або кінця раунду; бонус альянсу Призивачів +20%/+40%.',e2:'Міцніше курча, посилене оперення та червона попона.',e3:'Золоті курчата призиваються біля задньої лінії.',notes:'V2 · Nature’s Prophet (Underlords). Додані багатошарові контурні пера, золоті акценти, поліпшений силует, кінетичний слід зерна, призов із сигілою та ударною хвилею. Авторська геометрія, 10 станів, три атаки зерном, золотий вихор, об’ємна шкаралупа, самостійне пересування та удари дзьобом. Стенд: повторний Q, HP курчат і ворогів, вибір альянсу та загибель квочки. Стати й таймінги — прототип, не інтеграція в основний бойовий рушій.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="650" height="360"><rect width="650" height="360" fill="#192520"/><text x="325" y="175" fill="#ffce55" text-anchor="middle" font-size="28">Курочка Ряба</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'2.0.0',archetype:'Nature’s Prophet / Underlords',name:data.name,price:data.price,role:data.role,hp:data.hp,atk:data.atk,range:data.range,attackSpeed:data.as,moveSpeed:data.move,mana:data.mana,skills:{q:{id:'golden_egg',mana:80,cooldown:6,hatchDelay:.85,count:1,replaceExisting:false,spawnPolicy:['near_caster','near_caster','enemy_backline_free_cell'],summon:{...stats,attackRange:.48,retainsAfterCasterDeath:true,expires:'round_end_or_death',countsRoster:false,canSummon:false}},p:{id:'summoner_alliance',damageBonus:[0,.2,.4]}},animations:['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']}};
let demo='single',alliance=0,cache=null,socketCache=null;const dist=()=>training.preset==='auto'?3.6:training.preset==='near'?2.4:training.preset==='far'?6:training.distance;
const D=()=>({idle:3.2,walk:.94,attack:1.24,cast:demo==='single'?6:18,hit:.72,stun:1.8,knock:1.12,jump:1.1,victory:2.8,death:2.2})[clip]||1.2;
const release=()=>[.37,.49,.42][((attackIndex-1)%3+3)%3],hatch=.85,castFire=.72;
function norm(v){let d=Math.hypot(...v)||1;return v.map(x=>x/d);}
function propagate(n,m){const I=viewer.jidx;viewer.W[I[n]]=m;for(let i=I[n]+1;i<viewer.J.length;i++){let j=viewer.J[i];if(j.p!==n)continue;let p=viewer.pose[i];propagate(j.n,mvMul(m,mvTRS(j.t.map((x,k)=>x+p.t[k]),mvQeuler(...p.r))));}}
function leg(k,target,yaw){const I=viewer.jidx,W=viewer.W,o=vfxPoint(W[I.Root],k==='L'?-.225:.225,.54,-.055),v=norm(target.map((x,i)=>x-o[i])),len=Math.min(.483,Math.max(.035,Math.hypot(...target.map((x,i)=>x-o[i])))),a=.237,b=.248,along=(a*a-b*b+len*len)/(2*len),h=Math.sqrt(Math.max(0,a*a-along*along)),pole=[0,0,-1],dot=pole.reduce((z,x,i)=>z+x*v[i],0),p=norm(pole.map((x,i)=>x-dot*v[i])),knee=o.map((x,i)=>x+v[i]*along+p[i]*h),end=o.map((x,i)=>x+v[i]*len);
 propagate('Hip'+k,mvTRS(o,mvSwing([0,-1,0],norm(knee.map((x,i)=>x-o[i])))));propagate('Shin'+k,mvTRS(knee,mvSwing([0,-1,0],norm(end.map((x,i)=>x-knee[i])))));propagate('Foot'+k,mvTRS(end,mvQeuler(0,yaw,0)));
}
function pose(t,initial=false){
 const cl=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*2*Math.PI,I=viewer.jidx,P=viewer.pose;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let pitch=0,roll=0,head=0,headYaw=0,neckZ=0,root=[0,0,0],wing=0,wingSweep=0,tail=0,jaw=0,dead=0,s=Math.sin(a);
 if(cl==='idle'){pitch=2*s;head=-3*s;headYaw=7*Math.sin(a-.4);neckZ=.022*s;tail=3*s;wing=2*s;}
 if(cl==='walk'){pitch=7;head=-5+5*Math.sin(2*a);neckZ=.055*Math.sin(2*a-.7);root[1]=.018*(1-Math.cos(2*a));roll=4*s;tail=5*s;wing=3*s;}
 if(cl==='attack'){let f=release(),v=((attackIndex-1)%3+3)%3,w=K(t,[[0,0],[f-.13,1],[f,0],[1,0]]),k=K(t,[[0,0],[f-.13,0],[f,1],[f+.10,.65],[1,0]]);pitch=[-13,-8, -18][v]*w+[21,12,16][v]*k;head=[-25,-14,-32][v]*w+[28,20,19][v]*k;headYaw=[-15,0,26][v]*w;neckZ=-.13*w+.22*k;root[2]=-.09*w+.13*k;root[1]=-.045*w;wing=[22,38,12][v]*w+14*k;wingSweep=[-26,0,27][v]*w;tail=14*w-17*k;jaw=32*k;roll=[-11,4,12][v]*w;}
 if(cl==='cast'){let local=t%6;if(demo==='orphan'&&t>=9)dead=E((t-9)/.75);else if(local<1.6&&t<D()-.1){let w=K(local,[[0,0],[.36,1],[.72,.9],[1.5,0]]),k=K(local,[[0,0],[.48,0],[.72,1],[1.05,.5],[1.5,0]]);root[1]=-.13*w;pitch=-9*w+13*k;head=-15*w+9*k;headYaw=8*w;wing=56*w+20*k;tail=-19*w+13*k;neckZ=-.04*w;jaw=11*k;}}
 if(cl==='hit'||cl==='knock'){let f=K(u,[[0,0],[.18,1],[.55,.3],[1,0]]);pitch=-22*f;head=-18*f;wing=32*f;roll=10*f;root[2]=-.16*f;root[1]=cl==='knock'?.28*Math.sin(Math.PI*u):0;}
 if(cl==='stun'){roll=9*s;head=12*s;headYaw=18*Math.cos(a);wing=7*s;tail=6*s;}
 if(cl==='jump'||cl==='victory'){let f=cl==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2;root[1]=.42*f;pitch=-10*f;wing=55*f;head=-12*f;tail=12*f;}
 if(cl==='death')dead=E((u-.17)/.64);
 if(dead){root=[.12*dead,.38*dead,0];r('Root',0,0,-88*dead);wing=27*dead;pitch=8*dead;head=14*dead;}
 tr('Root',...root);r('Body',pitch,0,roll);tr('Neck',0,0,neckZ);r('Head',head,headYaw,-roll*.5);r('Jaw',jaw,0,0);r('Tail',112+tail,4*s,0);for(let j of joints){if(/^(WingFlight|WingCovert|WingScallop|WingGilt|GiltEdge|TailMain|TailGold)/.test(j.n)){let br=j.br,sg=j.n.includes('L')?-1:1,flutter=(cl==='idle'||cl==='walk'?Math.sin(a-.55)*2:wing*.09);r(j.n,br[0]+flutter,br[1],br[2]+sg*wing*.045);}}
 for(let sg of [-1,1]){let k=sg<0?'L':'R';r('Wing'+k,wingSweep*sg,0,sg*(12+wing));r('Wattle'+k,head*.18,0,sg*8+wing*.07);let blink=cl==='idle'?Math.max(0,1-Math.abs(u-.73)/.022):0;tr('Lid'+k,0,-.15*blink,0);tr('Eye'+k,0,0,-.075*blink);}
 viewer._fk(0);
 if(!dead)for(let sg of [-1,1]){let k=sg<0?'L':'R',phase=(u+(sg<0?0:.5))%1,swing=phase>.59,v=swing?(phase-.59)/.41:phase/.59,z=cl==='walk'?(swing?-.14+.28*E(v):.14-.28*v):0,up=cl==='walk'&&swing?.12*Math.sin(Math.PI*v):0;leg(k,[sg*.225,.065+up+(['jump','victory','knock'].includes(cl)?root[1]:0),z+root[2]*.35],sg*6);}
}
const targets=()=>[{x:-.86,z:Math.max(1.7,dist()-.65),hp:380,max:380},{x:.87,z:Math.max(1.8,dist()+.15),hp:380,max:380},{x:0,z:dist()+1.15,hp:320,max:320}];
function spawnAt(i,enemies,S,chicks){let e=enemies.filter(e=>e.hp>0).sort((a,b)=>b.z-a.z)[0]||enemies[2],opts=S===3?[[e.x-.69,e.z+.71],[e.x+.69,e.z+.71],[e.x,e.z+1.35]]:[[-.82,.18],[.82,.18],[0,-.83]],p=opts[(i%3)];for(let j=0;j<opts.length;j++){let v=opts[(i+j)%3];if(!chicks.some(c=>c.hp>0&&Math.hypot(c.x-v[0],c.z-v[1])<.5)){p=v;break;}}return {x:p[0],z:p[1]};}
function simulation(t,S=star,mode=demo,bonus=alliance){
 let steps=Math.floor(Math.max(0,t)*30+1e-6),key=[steps,S,mode,bonus,dist()].join('/');if(cache?.key===key)return cache.value;
 let enemies=targets(),chicks=[],eggs=[],damage=0,casts=mode==='single'?1:mode==='orphan'?2:3,spawned=0,lastHit=[];
 for(let n=0;n<=steps;n++){let time=n/30;
  if(spawned<casts&&time+1e-6>=spawned*6+castFire){let p=spawnAt(spawned,enemies,S,chicks);eggs.push({...p,index:spawned,born:spawned*6+castFire});spawned++;}
  for(let e of eggs)if(!e.done&&time>=e.born+hatch){e.done=true;chicks.push({x:e.x,z:e.z,index:e.index,hp:stats.hp[S-1],max:stats.hp[S-1],next:time+.35,hit:-99,hurt:-99,yaw:0,walking:false,deadAt:-1});}
  for(let c of chicks){if(c.hp<=0)continue;let e=enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0];c.walking=false;if(!e)continue;
   let dx=e.x-c.x,dz=e.z-c.z,len=Math.hypot(dx,dz);c.yaw=Math.atan2(dx,dz)*180/Math.PI;
   if(len>.50){let k=Math.min(len-.49,stats.move/30);c.x+=dx/len*k;c.z+=dz/len*k;c.walking=true;}
   else if(time>=c.next){let hit=Math.round(stats.atk[S-1]*(1+bonus));damage+=Math.min(e.hp,hit);e.hp=Math.max(0,e.hp-hit);c.hit=time;c.next=time+1/stats.attackSpeed;lastHit.push({x:e.x,z:e.z,t:time});}
  }
  for(let j=0;j<enemies.length;j++){let e=enemies[j];if(e.hp<=0||n%(45+j*3)!==0)continue;let c=chicks.filter(c=>c.hp>0&&Math.hypot(e.x-c.x,e.z-c.z)<.83).sort((a,b)=>Math.hypot(e.x-a.x,e.z-a.z)-Math.hypot(e.x-b.x,e.z-b.z))[0];if(c){c.hp=Math.max(0,c.hp-32);c.hurt=time;if(!c.hp)c.deadAt=time;}}
  for(let i=0;i<chicks.length;i++)for(let j=i+1;j<chicks.length;j++){let a=chicks[i],b=chicks[j];if(a.hp<=0||b.hp<=0)continue;let dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.36){if(l<.001){dx=.01;dz=0;l=.01;}let k=(.36-l)*.5;a.x-=dx/l*k;a.z-=dz/l*k;b.x+=dx/l*k;b.z+=dz/l*k;}}
 }
 const value={enemies,chicks,eggs,damage,spawned,lastHit:lastHit.filter(h=>t-h.t<.35)};cache={key,value};return value;
}
function box(out,p,s,col,em=0,rot=null){out.push({p,s:Math.max(...s),scale:s,col,em,rot,forgeSolid:true});}
function egg(out,x,z,y,scale,crack){
 for(let [dy,w,h] of [[-.30,.18,.12],[-.18,.37,.14],[-.04,.47,.14],[.10,.44,.14],[.23,.33,.13],[.34,.17,.10]])for(let sg of [-1,1])box(out,[x+sg*(w*.25+crack*.23)*scale,y+(dy+crack*(dy>0?.15:-.07))*scale,z],[w*.5*scale,h*scale,w*scale],dy>0?sun:gold,.55,mvQeuler(0,0,sg*crack*20));
 for(let i=0;i<5;i++){let a=i*2.399;box(out,[x+Math.sin(a)*.20*scale,y+Math.cos(a)*.24*scale,z+.23*scale],[.055*scale,.07*scale,.026*scale],light,.85);}
}
function chick(out,c,t,S){if(c.hp<=0&&t-c.deadAt>.6)return;let dead=c.hp<=0?E((t-c.deadAt)/.35):0,age=t-c.hit,k=age<.26?Math.sin(Math.PI*C(age/.26)):0,a=t*11+c.index*1.7,walk=c.walking?1:0,bob=.036*Math.abs(Math.sin(a))*walk,s=S===3?1.13:S===2?1.06:1,rot=mvQeuler(0,c.yaw,0),m=mvTRS([c.x,.025+bob,c.z],rot),col=S===3?gold:'#edb940',pale=S===3?sun:'#ffe071',hurt=t-c.hurt<.12;
 const b=(p,sz,co,em=0)=>{let pt=p.slice();if(dead)pt=[pt[0]+pt[1]*dead*.6,pt[1]*(1-dead)+.04,pt[2]];box(out,vfxPoint(m,...pt.map(x=>x*s)),sz.map(x=>x*s),hurt?'#f8cb8e':co,em,rot);};
 b([0,.27,0],[.36,.34,.40],col);b([0,.27,.11],[.31,.27,.26],pale);b([0,.46,.12+.12*k],[.29,.29,.29],pale);
 b([0,.41-.035*k,.29+.12*k],[.13,.088,.14],gold);for(let sg of [-1,1]){b([sg*.104,.49,.247+.12*k],[.052,.085,.027],'#34241b');b([sg*.115,.515,.258+.12*k],[.018,.021,.012],'#fff4d2');b([sg*.185,.28,-.015],[.09,.18,.24],col);let f=Math.sin(a+(sg<0?0:Math.PI))*walk;b([sg*.092,.045+.065*Math.max(0,f),f*.08],[.09,.09,.16],gold);b([sg*.185,.24,-.11],[.085,.10,.15],S===3?sun:'#d99c27');}
 b([0,.30,-.24],[.18,.15,.17],col);b([0,.36,-.245],[.13,.10,.13],pale);b([0,.24,.17],[.24,.10,.10],pale);b([0,.625,.08],[.10,.095,.13],S>=2?red:pale);if(S>=2)b([0,.30,.245],[.27,.064,.035],red);if(S===3){b([0,.65,.08],[.16,.045,.15],sun,.5);b([0,.685,.08],[.05,.058,.06],light,.65);}
 if(c.hp>0){box(out,[c.x,.84*s,c.z],[.36,.035,.045],'#28392b');box(out,[c.x-.18*(1-c.hp/c.max),.843*s,c.z],[.36*c.hp/c.max,.038,.047],'#75d98a',.2);}
}
function dummy(out,e,active){let fallen=e.hp<=0;for(let [p,s,c] of [[[0,.055,0],[.64,.11,.64],'#633e33'],[[0,.44,0],[.15,.62,.18],'#75513a'],[[0,.99,0],[.56,.74,.43],'#916157'],[[0,1.52,0],[.36,.32,.33],'#b3977c']]){if(fallen&&p[1]>.10){p=[p[1]*.48,.14,p[2]];s=[s[1],s[0],s[2]];}box(out,[e.x+p[0],p[1],e.z+p[2]],s,active?'#e7ab58':c,active?.3:0);}
 if(!fallen){box(out,[e.x,1.83,e.z],[.59,.055,.05],'#402a25');box(out,[e.x-.295*(1-e.hp/e.max),1.835,e.z],[.59*e.hp/e.max,.061,.055],'#e2705c');}}
function origin(){let key=star+'/'+attackIndex;if(socketCache?.key===key)return socketCache.p;let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(release());let p=vfxPoint(viewer.W[viewer.jidx.Head],0,-.075,.49);socketCache={key,p};return p;}finally{viewer.W=W;viewer.pose=P;}}
function contact(){if(!training.enabled||clip!=='attack'||dist()>data.range+.001)return null;return {time:release()+.36,point:[0,.99,dist()]};}
// Layered geometric light: two-tone trails, rotating segmented sigils and sparks.
function ray(a,b,w,c1,c2){fxLine(a,b,w,c1,.55);fxLine(a,b,w*.34,c2,1);}
function sigil(x,z,y,r,t,w=.026){for(let i=0;i<12;i++){let a=i*Math.PI/6+t,b=a+.33;let p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],q=[x+Math.cos(b)*r,y,z+Math.sin(b)*r];ray(p,q,w,gold,light);let rr=r*.76;ray([x+Math.cos(a)*rr,y,z+Math.sin(a)*rr],[x+Math.cos(a)*r*.90,y,z+Math.sin(a)*r*.90],w,sun,light);}for(let i=0;i<4;i++){let a=t+i*Math.PI/2,p=[x+Math.cos(a)*r*.51,y+.005,z+Math.sin(a)*r*.51],q=[x+Math.cos(a+.55)*r*.70,y+.005,z+Math.sin(a+.55)*r*.70],n=[x+Math.cos(a+1.1)*r*.51,y+.005,z+Math.sin(a+1.1)*r*.51];ray(p,q,w,gold,light);ray(q,n,w,gold,light);}}
function art(t){
 particles=[];flash=0;
 if(clip==='attack'){let o=origin(),f=release(),z=Math.min(dist(),data.range),target=[0,.99,z],u=(t-f)/.36,wind=C((t-f+.19)/.19);
  if(t<f&&t>f-.19){let p=vfxPoint(viewer.W[viewer.jidx.Head],0,-.075,.49);for(let i=0;i<8;i++){let a=i*Math.PI/4+t*8;vfxP([p[0]+Math.cos(a)*.13*(1-wind),p[1]+Math.sin(a)*.13*(1-wind),p[2]],.025,sun,.8);}}
  const arc=k=>o.map((x,i)=>L(x,target[i],C(k))+(i===1?.26*Math.sin(Math.PI*C(k)):0));
  if(u>=0&&u<=1){let p=arc(u);let prev=arc(u-.025),direction=norm(p.map((x,i)=>x-prev[i])),rot=mvSwing([0,0,1],direction);vfxP(p,.17,gold,.65,[.13,.13,.28],rot);vfxP(p,.10,light,1,[.075,.075,.19],rot);for(let j=0;j<3;j++){let off=(j-1)*.072;vfxP([p[0]+off,p[1],p[2]],.045,sun,.85,[.045,.045,.18],rot);}for(let i=0;i<9;i++){let k=u-i*.035;if(k<=0)continue;ray(arc(k),arc(k-.035),.10*(1-i/11),i%2?gold:sun,light);}for(let i=0;i<7;i++){let a=i*2.4;vfxP([p[0]+Math.sin(a)*.13,p[1]+Math.cos(a)*.12,p[2]-.10],.028,sun,.7);}}
  let hit=contact(),a=hit?t-hit.time:-1;if(a>=0&&a<.32){fxBurst(target,a/.32,21,[light,sun,gold],22);fxRing(target[0],target[2],.04,.13+a*1.7,.035*(1-a/.32),gold,.7);for(let i=0;i<7;i++){let ang=i*2.399,r=.05+a*2.6,pt=[target[0]+Math.cos(ang)*r,target[1]+Math.sin(ang)*r*.60,target[2]+.12*Math.sin(ang)];ray(pt,[pt[0]+Math.cos(ang)*.14,pt[1]+Math.sin(ang)*.11,pt[2]+.05],.036*(1-a/.32),sun,light);}flash=.15*(1-a/.32);}
 }
 if(clip==='cast'){let sim=simulation(t);for(let e of sim.eggs){let age=t-e.born;if(age<0||age>=1.30)continue;
  if(age<hatch){let k=E(age/.24),rad=.32+.32*k;fxRing(e.x,e.z,.035,rad,.035,gold,.7);sigil(e.x,e.z,.045,rad*1.24,age*1.6);for(let i=0;i<12;i++){let a=i*Math.PI/6+age*3.1,r=rad*(1-.35*age),p=[e.x+Math.cos(a)*r,.13+.5*Math.sin(i*.9+age*4)**2,e.z+Math.sin(a)*r];fxLine(p,[p[0]+Math.cos(a+.6)*.12,p[1]+.15,p[2]+Math.sin(a+.6)*.12],.025,i%2?gold:light,.8);}for(let i=0;i<8;i++){let a=i*Math.PI/4;fxLine([e.x+Math.cos(a)*rad,.052,e.z+Math.sin(a)*rad],[e.x+Math.cos(a)*rad*.82,.052,e.z+Math.sin(a)*rad*.82],.036,light,.8);}}
  else{let u=C((age-hatch)/.45);fxBurst([e.x,.32,e.z],u,27+e.index,[light,sun,'#fff0c8',gold],30);sigil(e.x,e.z,.045,.35+u*.85,age*2,.032*(1-u));if(u<.30){let k=1-u/.30;for(let i=0;i<6;i++){let ang=i*Math.PI/3;ray([e.x,.32,e.z],[e.x+Math.cos(ang)*.45*k,.45+.37*k,e.z+Math.sin(ang)*.45*k],.075*k,sun,light);}}fxRing(e.x,e.z,.045,.25+u*.85,.045*(1-u),sun,.8);for(let i=0;i<9;i++){let a=i*2.4,r=.17+u*.58,y=.32+.72*u-.80*u*u;vfxP([e.x+Math.cos(a)*r,y,e.z+Math.sin(a)*r],.09*(1-u*.5),i%2?cream:gold,.3,[.12,.065,.09],mvQeuler(i*23+u*240,i*30,u*180));}}
 }let local=t%6;if(local>.20&&local<castFire&&!(demo==='orphan'&&t>=9)){let u=E((local-.20)/.52);for(let i=0;i<16;i++){let a=i*Math.PI/8+u*3,r=.73-.38*u;vfxP([Math.cos(a)*r,.22+u*.24+(i%3)*.06,Math.sin(a)*r],.035,sun,.7);}fxRing(0,0,.035,.65-.25*u,.033,gold,.7);sigil(0,0,.045,.74-.19*u,-local*2.3);}
 for(let h of sim.lastHit){let u=C((t-h.t)/.35);fxBurst([h.x,.43,h.z],u,11,[sun,light],9);for(let i=0;i<3;i++){let x=h.x+(i-1)*.10,y=.40+u*.28;ray([x,y,h.z-.05],[x+.09*(i-1),y+.14*(1-u),h.z+.04],.035*(1-u),gold,light);}}
 }
}
function reference(){let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(0,true);
 const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];let svg='<svg xmlns="http://www.w3.org/2000/svg" width="750" height="330" viewBox="0 0 750 330"><rect width="750" height="330" fill="#17211b"/><text x="375" y="24" fill="#ffce55" text-anchor="middle" font-size="16">Курочка Ряба · '+star+'★</text>';
 for(let k=0;k<3;k++){let a=[28,90,180][k]*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cx=125+250*k,faces=[];let project=p=>[cx+94*(p[0]*ca-p[2]*sa),270-94*(p[1]+.14*(p[0]*sa+p[2]*ca)),p[0]*sa+p[2]*ca+.14*p[1]];for(let p of parts){if(star<p.st[0]||star>p.st[1])continue;let m=viewer.W[viewer.jidx[p.j]],vs=V.map(v=>project(vfxPoint(m,...v.map((x,i)=>p.c[i]+x*p.s[i]/2))));for(let [idx,n] of F){let z=m[2]*n[0]+m[6]*n[1]+m[10]*n[2],x=m[0]*n[0]+m[4]*n[1]+m[8]*n[2],y=m[1]*n[0]+m[5]*n[1]+m[9]*n[2];if(x*sa+z*ca+.14*y<0)continue;let shade=.78+.30*Math.max(0,y)+.12*Math.max(0,z),rgb=mvHex(p.col).map(v=>Math.round(clamp(v*shade,0,1)*255));faces.push({d:idx.reduce((s,i)=>s+vs[i][2],0)/4,svg:'<polygon points="'+idx.map(i=>vs[i].slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ')+'" fill="rgb('+rgb.join(',')+')" stroke="rgb('+rgb.join(',')+')" stroke-width=".28"/>'});}}
 svg+=faces.sort((a,b)=>a.d-b.d).map(f=>f.svg).join('')+'<text x="'+cx+'" y="304" font-size="13" fill="#c6bd9d" text-anchor="middle">'+['3/4','Збоку','Ззаду'][k]+'</text>';}
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>');}finally{viewer.W=W;viewer.pose=P;}}
const prevUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return prevUpdate.call(this,dt);};
const prevPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevPose(t);};
const prevEffects=effects;effects=function(dt){if(id===H)art(clock);else prevEffects(dt);};
const prevDur=clipDuration;clipDuration=function(){return id===H?D():prevDur();};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist();};
const prevContact=trainingContact;trainingContact=function(){if(id===H){training.contact=contact();return training.contact;}return prevContact();};
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H)return prevScene();let out=particles.slice(),t=clock;if(clip==='cast'){let s=simulation(t);for(let e of s.eggs){let a=t-e.born;if(a>=0&&a<hatch)egg(out,e.x,e.z,.35,E(a/.16)*(.96+.035*Math.sin(a*19)),E((a-.50)/.35));}for(let c of s.chicks)chick(out,c,t,star);if(training.enabled)for(let e of s.enemies)dummy(out,e,s.lastHit.some(h=>h.x===e.x&&h.z===e.z));}
 else if(training.enabled&&clip==='attack'){let h=contact();dummy(out,{x:0,z:dist(),hp:100,max:100},!!h&&t>=h.time&&t<h.time+.2);}return out;};
const prevCamera=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),fit=clip==='cast'||(training.enabled&&clip==='attack'),z=dist();viewer.target=[0,.95,fit?z*.49:0];viewer.dist=(fit?7.2+z*.66:5.7)*Math.max(1,.90/(rect.width/Math.max(1,rect.height)));}return prevCamera(dt);};
const prevSync=syncTraining;syncTraining=function(){if(id!==H)return prevSync();for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}$('#dummyDistance').min='2.4';$('#dummyDistance').value=dist();$('#dummyValue').textContent=dist().toFixed(1)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));let el=$('#trainingStatus'),lab=document.getElementById('ryabaStatus');if(clip==='cast'){let s=simulation(clock),alive=s.chicks.filter(c=>c.hp>0),msg='Q '+s.spawned+' · Курчата '+alive.length+'/'+s.chicks.length+' · Шкода '+s.damage+(demo==='orphan'&&clock>=9?' · КВОЧКА ЗАГИНУЛА':'');if(el.textContent!==msg)el.textContent=msg;el.hidden=false;el.style.color='#ffce55';if(lab){let msg2=alive.map(c=>'Курча '+(c.index+1)+': '+c.hp+'/'+c.max+' HP').join(' · ')||'Очікування вилуплення';if(lab.textContent!==msg2)lab.textContent=msg2;}}else{let h=contact();el.hidden=!training.enabled;el.style.color='#e4b96c';el.textContent=clip==='attack'?(h?(clock>=h.time?'ВЛУЧАННЯ':'ЗЕРНО · ЗАМАХ'):'ПОЗА ДАЛЬНІСТЮ'):'Готово до тесту';if(lab)lab.textContent='Оберіть сценарій.';}};
const prevInfo=renderInfo;renderInfo=function(){prevInfo();if(id!==H)return;let src=reference();$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Три ракурси поточної 3D-геометрії, не оригінальний концепт-арт.';let lab=document.createElement('div');lab.innerHTML='<hr><strong>Стенд призивача</strong><div class="controls"><button data-ryaba="single">Q · один призов</button><button data-ryaba="wave">Q ×3 · 18 с</button><button data-ryaba="orphan">Смерть квочки</button></div><label class="hint">Альянс <select id="ryabaAlliance"><option value="0">0%</option><option value="0.2">+20%</option><option value="0.4">+40%</option></select></label><p class="hint" id="ryabaStatus" aria-live="polite">Оберіть сценарій.</p>';$('#abilities').append(lab);let sel=lab.querySelector('select');sel.value=String(alliance);sel.onchange=()=>{alliance=+sel.value;cache=null;};for(let b of lab.querySelectorAll('button'))b.onclick=()=>{demo=b.dataset.ryaba;cache=null;setClip('cast');};};
const prevLoad=load;load=function(n){if(n===H){demo='single';alliance=0;cache=null;socketCache=null;}prevLoad(n);if(n===H){viewer._forgeCamera=null;state.yaw=32;state.pitch=13;}};
const prevClip=setClip;setClip=function(c){if(id===H){cache=null;socketCache=null;if(c==='cast'||c==='attack'){training.enabled=true;state.yaw=48;viewer._forgeCamera=null;}}prevClip(c);};
window.ryabaQA={model:MODELS[H],simulate:simulation,pose,art,reference,alliance:()=>alliance,selectDemo:m=>{demo=m;cache=null;}};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* KOTSKY_NATIVE_V3_3 */
(function installKotsky(){
'use strict';
const H='kotsky',joints=[],parts=[],baseEuler={},fur='#686570',shade='#484550',cream='#e5cdb5',white='#f6e2c6',ink='#24202b',wine='#651a2b',red='#a63243',gold='#c9983e',leather='#553429',steel='#c5ccd3',purple='#a34cff',violet='#54228e',light='#f3caff';
const J=(n,p,t,br=[0,0,0])=>{joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;};
const B=(j,c,s,col,st=[1,3],em=0)=>parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});
const C=x=>clamp(x,0,1),E=x=>forgeEase(x),mix=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
function K(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],E((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k.at(-1)[1];}
function shell(j,c,r,ny,nx,paint,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let a=0;a<ny;a++)for(let b=0;b<nx;b++){let x=-r[0]+(b+.5)*dx,y=-r[1]+(a+.5)*dy,k=1-(x/r[0])**2-(y/r[1])**2;if(k<.09)continue;let z=r[2]*Math.sqrt(k);for(let sg of [-1,1])B(j,[c[0]+x,c[1]+y,c[2]+sg*z/2],[dx+.002,dy+.002,z+.002],paint(x,y,sg>0,a,b),st);}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.97,0]);J('Head','Body',[0,.62,.045]);J('Jaw','Head',[0,-.17,.23]);J('Hat','Head',[0,.39,-.025],[0,0,-9]);
shell('Body',[0,.20,0],[.38,.46,.255],7,7,(x,y,f,a,b)=>f&&Math.abs(x)<.10?cream:(a+b)%5===0?'#423647':'#342d3b');
B('Body',[0,-.075,0],[.70,.13,.51],leather);B('Body',[0,-.075,.272],[.23,.20,.075],gold);B('Body',[0,-.075,.317],[.13,.105,.025],wine);
for(let s of [-1,1]){for(let i=0;i<4;i++){B('Body',[s*(.17+.025*i),.26-i*.08,.22],[.095,.10,.045],leather);B('Body',[s*.12,.33-i*.10,.258],[.042,.042,.027],gold);}
for(let i=0;i<3;i++)B('Body',[s*.20,-.20-i*.055,.045],[.29-i*.04,.12,.43-i*.035],i%2?'#3c3444':ink);}
B('Body',[0,.47,.235],[.19,.18,.10],white);B('Body',[0,.31,.267],[.105,.18,.04],cream);
shell('Head',[0,.025,0],[.425,.36,.33],9,10,(x,y,f,a,b)=>f&&y<-.07&&Math.abs(x)<.29?cream:(a+b)%7===0?shade:fur);
for(let s of [-1,1]){
const k=s<0?'L':'R';
J('Ear'+k,'Head',[s*.355,.185,-.025],[0,0,-s*16]);
for(let i=0;i<4;i++){let w=.225-i*.044;B('Ear'+k,[0,.025+i*.062,0],[w,.069,.14-i*.023],i===0?shade:fur);if(i<3)B('Ear'+k,[0,.032+i*.062,.073-i*.01],[w*.60,.060,.025],i===0?'#704650':'#bd8580');}
J('Eye'+k,'Head',[s*.19,.095,.284],[0,s*13,0]);B('Eye'+k,[0,0,0],[.206,.151,.053],ink);B('Eye'+k,[0,-.012,.029],[.177,.104,.018],cream);B('Eye'+k,[0,.056,.025],[.194,.045,.026],shade);B('Eye'+k,[-s*.012,-.008,.045],[.086,.101,.015],'#5b812c');B('Eye'+k,[-s*.012,-.027,.054],[.070,.049,.008],'#93bc41');B('Eye'+k,[-s*.012,-.008,.054],[.030,.10,.013],ink);B('Eye'+k,[-s*.028,.026,.064],[.022,.025,.009],white);
J('Brow'+k,'Head',[s*.19,.19,.28],[0,s*13,s*12]);B('Brow'+k,[0,0,.03],[.22,.065,.09],shade);
for(let i=0;i<3;i++){B('Head',[s*(.15+i*.073),-.11-i*.013,.30-i*.035],[.15,.14-i*.025,.17],i===0?white:cream);J('Whisker'+k+i,'Head',[s*.20,-.105-i*.042,.385-i*.017],[0,0,s*(7-i*8)]);B('Whisker'+k+i,[s*.135,0,0],[.28,.022,.023],white);}
for(let i=0;i<4;i++){B('Head',[s*(.348+i*.014),.018-i*.068,.025],[.12-i*.011,.084,.26-i*.035],i%2?shade:fur);B('Head',[s*(.36+i*.018),-.003-i*.068,.116-i*.018],[.075,.046,.09],i%2?'#7b7680':'#a39c9b');}for(let i=0;i<3;i++){B('Head',[s*(.267+i*.045),.215-i*.032,.21-i*.042],[.083,.049,.038],shade);B('Head',[s*(.19+i*.045),-.15-i*.025,.344-i*.021],[.075,.047,.05],i%2?cream:white);}
B('Jaw',[s*.084,.020,.11],[.037,.065,.045],white);
J('Arm'+k,'Body',[s*.37,.39,0]);J('Elbow'+k,'Arm'+k,[0,-.34,0]);J('Hand'+k,'Elbow'+k,[0,-.31,0]);
B('Arm'+k,[0,-.12,0],[.25,.33,.26],'#403545');B('Arm'+k,[0,-.05,0],[.31,.16,.32],wine,[2,3]);B('Arm'+k,[0,-.10,.145],[.25,.035,.035],gold,[2,3]);
B('Elbow'+k,[0,-.13,0],[.22,.29,.23],leather);B('Elbow'+k,[0,-.23,0],[.255,.10,.26],cream);B('Hand'+k,[0,0,0],[.20,.21,.23],fur);for(let i=0;i<3;i++)B('Hand'+k,[(i-1)*.059,-.035,.112],[.052,.11,.045],shade);B('Hand'+k,[-s*.095,.025,.055],[.09,.12,.11],fur);for(let i=0;i<3;i++)B('Hand'+k,[(i-1)*.059,-.076,.125],[.037,.04,.026],cream);
J('Hip'+k,'Root',[s*.20,.52,.025]);J('Knee'+k,'Hip'+k,[0,-.23,0]);J('Foot'+k,'Knee'+k,[0,-.23,0]);
B('Hip'+k,[0,-.08,0],[.26,.25,.29],ink);B('Knee'+k,[0,-.11,0],[.23,.25,.25],leather);B('Knee'+k,[0,-.05,0],[.28,.09,.28],'#794e38');B('Knee'+k,[s*.13,-.08,.04],[.035,.065,.085],gold,[2,3]);B('Foot'+k,[0,-.025,.075],[.26,.13,.36],leather);B('Foot'+k,[0,-.08,.075],[.27,.04,.37],'#35251f');B('Foot'+k,[0,.034,.14],[.24,.06,.20],'#764b35');for(let i=0;i<3;i++)B('Foot'+k,[(i-1)*.07,-.002,.225],[.058,.061,.057],i%2?'#81563d':'#6a432f');B('Foot'+k,[0,.05,.12],[.19,.028,.042],'#a7784e');
}
// Stepped hat brim with asymmetric fold, crown, band and a segmented curved feather.
for(let x=-5;x<=5;x++)for(let z=-4;z<=4;z++){let k=(x/5.5)**2+(z/4.5)**2;if(k>1)continue;B('Hat',[x*.108,.028+Math.max(0,-x-2)*.027,z*.108],[.111,.065,.111],k>.72?red:wine);}
for(let y=0;y<4;y++)for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){if((x/(3.5-y*.18))**2+(z/(2.7-y*.1))**2>1)continue;B('Hat',[x*.10,.095+y*.087,z*.108-.035],[.102,.09,.11],y===0?leather:y===1?'#462033':wine);}
for(let n=0;n<11;n++){let a=n*2*Math.PI/11;B('Hat',[.32*Math.cos(a),.12,.245*Math.sin(a)-.035],[.058,.026,.057],gold,[2,3]);}B('Hat',[.105,.126,.249],[.145,.125,.043],gold);B('Hat',[.105,.126,.276],[.078,.063,.022],wine);
J('Feather','Hat',[.27,.24,-.03],[0,0,-18]);
for(let i=0;i<9;i++){let a=i/8*Math.PI*.86;B('Feather',[Math.sin(a)*.25,.10+i*.057-.12*Math.max(0,i-5),-.025*i],[.115-.006*i,.12,.075],i%3?cream:white,[2,3]);}
for(let i=0;i<4;i++)B('Feather',[.04+i*.032,.08+i*.067,-.025*i],[.085,.10,.055],cream,[1,1]);
B('Hat',[-.27,.15,.23],[.10,.17,.055],gold,[3,3]);B('Hat',[-.27,.18,.265],[.055,.065,.025],'#8541b0',[3,3],.3);
B('Head',[0,-.036,.375],[.126,.077,.068],'#c56e70');B('Head',[0,-.011,.410],[.084,.025,.014],'#e9a1a0');B('Head',[0,-.080,.407],[.032,.048,.015],ink);for(let n=0;n<3;n++)B('Head',[0,.276-n*.062,.207+n*.024],[.054+n*.032,.049,.04],shade);B('Jaw',[0,-.014,.09],[.24,.10,.16],cream);B('Jaw',[0,.032,.17],[.13,.027,.02],ink);
J('Cape','Body',[0,.47,-.23],[10,0,0]);J('CapeMid','Cape',[0,-.285,-.025],[9,0,0]);J('CapeEnd','CapeMid',[0,-.285,-.025],[8,0,0]);
for(let seg=0;seg<3;seg++){const j=['Cape','CapeMid','CapeEnd'][seg];for(let i=-4;i<=4;i++){let x=i*(.075+seg*.016),z=-.06+.075*(Math.abs(i)/4)**2;B(j,[x,-.15,z],[.084+seg*.016,.325,.065],i%2?wine:red,seg===2?[2,3]:[1,3]);if(seg===2){B(j,[x,-.30,z],[.082+seg*.016,.047,.07],gold,[2,3]);if(i%2===0){B(j,[x,-.23,z-.04],[.043,.08,.019],gold,[3,3]);B(j,[x,-.19,z-.04],[.083,.025,.019],gold,[3,3]);}}if(seg>0&&Math.abs(i)===4)B(j,[x,-.15,z],[.035,.30,.075],gold,[3,3]);}}
for(let s of [-1,1]){B('Body',[s*.30,.47,-.02],[.26,.14,.40],red);B('Body',[s*.22,.46,.22],[.105,.09,.055],gold,[2,3]);for(let i=0;i<5;i++)B('Body',[s*(.14+i*.062),.52-i*.022,.035],[.125,.135,.29-i*.015],i%2?cream:white,[3,3]);}
for(let d of [-1,1]){for(let n=0;n<3;n++)B('Body',[d*(.28+n*.027),.14-n*.09,.23-n*.01],[.044,.034,.024],gold,[3,3]);B('Body',[d*.32,-.06,.19],[.13,.17,.10],leather,[2,3]);}B('Body',[0,.43,.29],[.13,.13,.065],gold,[3,3]);B('Body',[0,.43,.33],[.065,.065,.025],'#7a3dba',[3,3],.35);
J('Tail0','Body',[0,-.11,-.23],[35,0,0]);for(let i=0;i<6;i++){let j='Tail'+i;if(i)J(j,'Tail'+(i-1),[0,-.035,-.145],[i>2?-21:-12,0,0]);B(j,[0,-.015,-.075],[.14-i*.012,.15-i*.013,.19],i%2?shade:fur);}
J('Saber','HandR',[0,0,0]);
B('Saber',[0,0,0],[.085,.09,.24],leather);B('Saber',[0,0,-.15],[.12,.12,.075],gold);
for(let i=-2;i<=2;i++){B('Saber',[i*.062,0,.16+Math.abs(i)*.02],[.071,.10,.075],gold);}
for(let i=0;i<4;i++)B('Saber',[.15+.04*Math.sin(i*Math.PI/3),0,.12-i*.075],[.065,.065,.092],gold);
const blade=[];
for(let i=0;i<12;i++){let z=.24+i*.082,x=.24*(i/11)**2,w=.15*(1-.58*(i/11)**3);blade.push([x,0,z]);B('Saber',[x,0,z],[w,.043,.091],steel);B('Saber',[x-w*.40,.009,z],[.027,.049,.09],white);if(i<10)B('Saber',[x+.024,.026,z],[.032,.015,.082],'#8993a3');}
for(let i=0;i<4;i++)B('Saber',[.035+i*.016,.031,.28+i*.15],[.035,.014,.078],gold,[3,3],.15);
const data=info[H]={name:'Пан Коцький',no:18,price:2,role:'melee',class:'Звір / Хитрун',origin:'Лісові',hp:[590,1062,1912],atk:[52,86,142],range:1.3,as:1.0,move:2.4,mana:65,ref:'',colors:[fur,cream,wine,red,leather,gold,steel,purple],q:'Ще й мало!',qt:'Страх: змушує ціль тікати від героя. ★3 — перший каст лякає до трьох цілей. У стенді 1,7 с, дальність 4,2 u (тестові).',p:'Грізна слава',pt:'Аура зниження ATK ворогів: −10 / −15 / −20%, радіус 2 / 2 / 2,8 u (тестові пороги).',e2:'Власні вбивства тимчасово посилюють ауру (+5 п.п. за вбивство, до 3 стеків, тестово 5 с).',e3:'Перший Q лякає кілька цілей, наступний — одну.',notes:'V3.3 · Суцільна приземна аура страху, тіньові потоки та мітки ослаблених ворогів, плавний плащ, адаптивна щільність VFX, воксельна шерсть, глибші очі, розшитий плащ, 4 індивідуальні фехтувальні рухи, захист леза від самоперетинів, об’ємний спектр страху, аура та контактні сліди. Стати та числові коефіцієнти — попередні; стенд не є повною бойовою симуляцією.'};
MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'3.3.0',name:data.name,weapon:'saber',archetype:'Rogue',skills:{q:{id:'fear',duration:1.7,range:4.2,firstCastTargets:[1,1,3]},p:{id:'fear_aura',atkReduction:[.10,.15,.20],radius:[2,2,2.8],killBuff:.05,maxStacks:3,seconds:5}}}};
const D=()=>({idle:3.2,walk:.88,attack:1.05,cast:2.98,hit:.60,stun:1.65,knock:1.12,jump:1.1,victory:2.6,death:1.9})[clip]||1.2;
const dist=()=>training.preset==='auto'?(clip==='cast'?3.25:1.65):training.preset==='near'?1.65:training.preset==='far'?7:training.distance;
const V=()=>((attackIndex-1)%4+4)%4, names=['ГОРИЗОНТАЛЬНИЙ ЗРІЗ','ЗВОРОТНИЙ ЗРІЗ','ВИПАД','ДІАГОНАЛЬНИЙ УДАР'];
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>vfxNorm(a);
function ik(k,origin,target,a,b,pole,j1,j2,j3,q){let delta=sub(target,origin),d=clamp(Math.hypot(...delta),.045,a+b-.004),u=norm(delta),end=add(origin,mul(u,d)),along=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-along*along)),perp=norm(sub(pole,mul(u,dot(pole,u)))),mid=add(add(origin,mul(u,along)),mul(perp,h)),W=viewer.W,I=viewer.jidx;
 W[I[j1]]=mvTRS(origin,mvSwing([0,-1,0],norm(sub(mid,origin))));W[I[j2]]=mvTRS(mid,mvSwing([0,-1,0],norm(sub(end,mid))));W[I[j3]]=mvTRS(end,q);return end;
}
function safeBlade(end,dir,W,I,dead){
 const test=q=>{let M=mvTRS(end,q),score=0;for(let i=0;i<blade.length;i++){let p=vfxPoint(M,...blade[i]);if(!dead&&p[1]<.075)score+=(.075-p[1])*5;for(let [n,c,r] of [['Head',[0,.025,0],[.48,.41,.38]],['Body',[0,.20,0],[.41,.48,.29]]]){let w=W[I[n]],v=sub(p,vfxPoint(w,...c)),local=[dot(v,[w[0],w[1],w[2]]),dot(v,[w[4],w[5],w[6]]),dot(v,[w[8],w[9],w[10]])],d=local.reduce((sum,x,k)=>sum+(x/r[k])**2,0);if(d<1)score+=(1-d)*2;}}return score;};
 let d=norm(dir),q=mvSwing([0,0,1],d),best=test(q);if(best<.00001)return q;
 for(let n of [.25,.5,.75,1])for(let bias of [[.72,.12,.69],[.20,.15,.97],[.75,.48,.45]]){let cand=mvSwing([0,0,1],norm(mix(d,bias,n))),v=test(cand);if(v<best){best=v;q=cand;}if(best<.00001)return q;}return q;
}
function pose(t,initial=false){
const P=viewer.pose,I=viewer.jidx,A=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*Math.PI*2,s=Math.sin(a);
for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
let root=[0,0,0],body=[2*s,2*s,1.3*s],head=[-2*s,-4*s,0],hands={L:[-.48,-.10,.24],R:[.55,-.08,.18]},feet={L:[-.22,.10,.035],R:[.22,.10,.035]},dir=[.55,-.59,.48],wind=0,send=0,dead=false;
if(A==='walk'){root=[.015*s,.012*(1-Math.cos(2*a)),0];body=[8,6*s,3*s];head=[-5,-3*s,-2*s];for(let k of ['L','R']){let d=k==='L'?-1:1,ph=(u+(k==='L'?0:.5))%1,sw=ph>.58,f=sw?(ph-.58)/.42:ph/.58;feet[k]=[d*.22,.10+(sw?.105*Math.sin(Math.PI*f):0),.035+(sw?-.15+.30*E(f):.15-.30*f)];hands[k][2]+=.15*s*d;}dir=[.54,-.58,.44+.12*s];}
if(A==='attack'){
let v=V(),rev=v===1,thrust=v===2,diag=v===3,sign=rev?-1:1,peak=[.29,.34,.25,.36][v],hit=[.47,.52,.43,.54][v];
wind=K(u,[[0,0],[.10,.20],[peak,1],[hit,0],[1,0]]);send=K(u,[[0,0],[peak,0],[hit,1],[.61,.78],[.82,0],[1,0]]);
let step=K(u,[[0,0],[.15,0],[.40,1],[.64,1],[.93,0],[1,0]]),lift=K(u,[[0,0],[.15,0],[.27,.07],[.40,0],[.65,0],[.77,.06],[.93,0],[1,0]]);
root=[.07*sign*wind-.045*sign*send,-(thrust?.10:.065)*wind-.025*send,(thrust?.34:.27)*step-.075*wind];body=[(diag?-14:-9)*wind+(thrust?20:13)*send,(thrust?14:46)*sign*wind-(thrust?7:37)*sign*send,sign*(8*wind-7*send)];head=[-body[0]*.5,-body[1]*.75,-body[2]*.5];
feet.R[2]+=(thrust?.36:.28)*step;feet.R[0]+=.05*sign*step;feet.R[1]+=lift;feet.L[2]+=.045*step;
let pre=rev?[.09,.10,.53]:diag?[.67,.53,.18]:thrust?[.55,.02,.08]:[.76,.12,.09],release=thrust?[.18,.06,.61]:[.20,diag?-.06:.07,.60],follow=rev?[.72,.03,.35]:[-.09,diag?-.20:.045,.57];
hands.R=K(u,[[0,hands.R],[peak,pre],[hit,release],[.64,follow],[.91,[.55,-.08,.18]],[1,[.55,-.08,.18]]]);hands.L=[-.50-.12*wind,.03+.10*wind,.16-.15*send];
dir=K(u,[[0,dir],[peak,rev?[-.88,.18,.46]:diag?[.45,.86,.24]:thrust?[.06,.05,1]:[.95,.11,.05]],[hit,[rev?.07:-.07,diag?-.23:.015,1]],[.64,thrust?[.05,.02,1]:[rev?.92:-.92,diag?-.38:.10,.40]],[.94,[.55,-.59,.48]],[1,[.55,-.59,.48]]]);
}
if(A==='cast'){
wind=K(t,[[0,0],[.20,.2],[.52,1],[.73,0],[2.75,0]]);send=K(t,[[0,0],[.52,0],[.73,1],[1.10,.78],[1.42,.25],[1.85,0],[2.75,0]]);
root=[0,-.055*wind,.09*send];body=[-12*wind+16*send,10*wind-8*send,-5*wind];head=[-10*wind+8*send,-body[1]*.6,0];
hands.R=[.56+.04*wind,-.08+.13*wind,.18-.06*send];dir=[.62,-.54,.45];hands.L=K(t,[[0,hands.L],[.52,[-.65,.35,.03]],[.73,[-.32,.27,.54]],[1.10,[-.35,.27,.52]],[1.8,[-.48,-.10,.24]],[2.75,[-.48,-.10,.24]]]);
}
if(A==='hit'||A==='knock'){let f=K(u,[[0,0],[.20,1],[.48,.5],[1,0]]);root=[0,A==='knock'?.26*Math.sin(Math.PI*u):0,-.13*f];body=[-19*f,9*f,-10*f];head=[-10*f,0,7*f];hands.R=[.58,.05*f-.08,.12];dir=[.65,-.50,.44];}
if(A==='stun'){body=[4*s,5*s,7*s];head=[7*s,10*Math.cos(a),8*s];dir=[.58,-.58,.40];}
if(A==='jump'||A==='victory'){let f=A==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2;root=[0,.40*f,0];body=[-7*f,0,0];hands.L=[-.55-.10*f,-.10+.55*f,.24];hands.R=[.55,-.08+.30*f,.18];dir=[.60,-.55+1.31*f,.40];head=[-10*f,0,0];}
if(A==='death'){let f=K(u,[[0,0],[.24,.10],[.76,1],[1,1]]);r('Root',0,0,-82*f);root=[.12*f,.48*f,0];body=[12*f,0,0];dead=true;hands.R=[.55,-.10,.10];dir=[.69,-.45,.40];}
tr('Root',...root);r('Body',...body);r('Head',...head);r('Jaw',A==='cast'?24*send+6*wind:A==='hit'?12*Math.sin(Math.PI*u):0,0,0);
r('Hat',-2*wind+3*send,0,-9+1.6*s+3*send);r('Feather',8*Math.sin(a-.5)+19*send,6*Math.sin(a-.8),-18-8*wind);
r('Cape',16+(A==='walk'?9+5*s:0)+8*wind+12*send,4*s+body[1]*.19,0);r('CapeMid',8+4*Math.sin(a-.6)+7*send,body[1]*.12,2*s);r('CapeEnd',7+5*Math.sin(a-1.0)+6*send,body[1]*.09,2*s);
for(let i=0;i<6;i++)r('Tail'+i,i===0?35+5*s:i>2?-21:-12,7*Math.sin(a-i*.45)+body[1]*.12,2*s);
let blink=A==='idle'?Math.max(0,1-Math.abs(u-.69)/.022):0;for(let k of ['L','R']){let d=k==='L'?-1:1;tr('Eye'+k,0,-.045*blink,-.057*blink);r('Brow'+k,0,d*13,d*(12+14*wind+5*send));r('Ear'+k,0,0,-d*(16+5*wind));}
if(['jump','victory','knock'].includes(A))for(let k of ['L','R'])feet[k][1]+=root[1];
if(!dead){for(let k of ['L','R']){let d=k==='L'?-1:1,f=feet[k],dx=f[0]-(root[0]+d*.20),dz=f[2]-(root[2]+.025),h=Math.sqrt(Math.max(.02,.456**2-dx*dx-dz*dz));root[1]=Math.min(root[1],f[1]+h-.52);}tr('Root',...root);}
viewer._fk(0);let W=viewer.W,B=W[I.Body],R=W[I.Root];for(let k of ['L','R']){let d=k==='L'?-1:1,origin=vfxPoint(B,d*.37,.39,0),target=vfxPoint(B,...hands[k]),q=k==='R'?mvSwing([0,0,1],norm(dir)):mvQeuler(A==='cast'?-40*send:0,0,d*12);
let end=ik(k,origin,target,.34,.31,[d,.05,-.35],'Arm'+k,'Elbow'+k,'Hand'+k,q);if(k==='R'){q=safeBlade(end,dir,W,I,dead);W[I.HandR]=mvTRS(end,q);W[I.Saber]=mvTRS(end,q);}
if(!dead)ik(k,vfxPoint(R,d*.20,.52,.025),feet[k],.23,.23,[d*.08,0,1],'Hip'+k,'Knee'+k,'Foot'+k,mvQeuler(0,d*8,0));}
}
let samples=null,contactCache=null,first=true,castFirst=true,alliance=0,kills=0,pulseStart=-1e9,lastCastFX=-1;
function sample(){let key=[star,V()].join('/');if(samples?.key===key)return samples.list;let W=viewer.W,P=viewer.pose,list=[];viewer.W=[];viewer.pose=viewer._emptyPose();try{for(let i=0;i<=48;i++){let t=.24+i*.012;pose(t);let m=viewer.W[viewer.jidx.Saber];list.push({t,tip:vfxPoint(m,...blade.at(-1)),mid:vfxPoint(m,...blade[5]),inner:vfxPoint(m,...blade[0])});}}finally{viewer.W=W;viewer.pose=P;}samples={key,list};return list;}
function contact(){if(!training.enabled||!['attack','cast'].includes(clip))return null;if(clip==='cast')return dist()<=4.2?{time:.73+dist()*.085,point:[0,1.12,dist()]}:null;
let z=dist(),key=[star,V(),z].join('/');if(contactCache?.key===key)return contactCache.hit;for(let f of sample()){if(f.t<.32||f.t>.72)continue;for(let [a,b] of [[f.inner,f.mid],[f.mid,f.tip]])for(let q=0;q<=8;q++){let p=mix(a,b,q/8);if(Math.abs(p[0])<.40&&Math.abs(p[2]-z)<.30&&p[1]>.40&&p[1]<1.50)return (contactCache={key,hit:{time:f.t,point:p}}).hit;}}contactCache={key,hit:null};return null;}
function targets(){let z=dist();return [[0,z],[-.85,z+.20],[.85,z+.20]];}
function fearArrival(i){return .73+Math.hypot(...targets()[i])*.085;}function frightened(i,t){let h=contact();return !!h&&clip==='cast'&&i<(star===3&&castFirst?3:1)&&Math.hypot(...targets()[i])<=4.2&&t>=fearArrival(i)&&t<fearArrival(i)+1.7;}
function targetPos(i,t){let [x,z]=targets()[i],h=contact(),u=h&&clip==='cast'&&i<(star===3&&castFirst?3:1)&&Math.hypot(x,z)<=4.2?C((t-fearArrival(i))/1.7):0;return [x+Math.sign(x)*u*.42,z+u*1.50];}
function aura(t){let stack=star>=2&&performance.now()-pulseStart<=5000?kills:0;return {reduction:[10,15,20][alliance]+5*stack,radius:alliance===2?2.8:2,stack};}
function line(a,b,w,col=purple){fxLine(a,b,w,col,.55);fxLine(a,b,w*.32,light,.92);}
// Connected flat ribbon: every chord joins the next with overlap; no dashed segments.
function groundBand(x,z,y,r,width,col,em,n=48,phase=0){
 if(r<.02||width<.008)return;
 for(let i=0;i<n;i++){let a=phase+i*2*Math.PI/n,b=phase+(i+1)*2*Math.PI/n,mid=(a+b)/2,chord=2*r*Math.sin(Math.PI/n),rr=r*Math.cos(Math.PI/n);
 vfxP([x+Math.cos(mid)*rr,y,z+Math.sin(mid)*rr],width,col,em,[width,.014,chord+width*.48],mvQeuler(0,-mid*180/Math.PI,0));}
}
function arc(x,z,y,rad,phase,w){groundBand(x,z,y,rad,w*1.65,'#9452c4',.55,24,0);}
function auraCenter(){let root=viewer.W[viewer.jidx.Root];return root?[root[12],root[14]]:[0,0];}
function weakened(x,z,t){let [cx,cz]=auraCenter();return clip!=='death'&&Math.hypot(x-cx,z-cz)<=aura(t).radius;}
function shadowAura(t,lite){
 let a=aura(t),[x,z]=auraCenter(),r=a.radius,boost=a.stack/3;
 vfxP([x,.049,z],.20,'#251637',.08,[r*1.48,.018,r*1.48]);
 vfxP([x,.067,z],.17,'#513080',.15+boost*.10,[r*1.16,.025,r*1.04]);
 const count=lite?4:6;
 for(let i=0;i<count;i++){
  const phase=i*Math.PI*2/count+t*.38,reach=r*(.72+.22*vfxRand(i+23)),flow=.6+.4*Math.sin(t*1.8+i*1.7);
  const pts=Array.from({length:10},(_,k)=>{let u=k/9,rr=.26+(reach-.26)*u,ang=phase+1.6*u+.18*Math.sin(t*2+u*5+i);return [x+Math.cos(ang)*rr,.073+.29*Math.sin(Math.PI*u)**2*flow,z+Math.sin(ang)*rr];});
  for(let k=1;k<pts.length;k++){let fade=Math.sin(Math.PI*(k-.5)/(pts.length-1));fxLine(pts[k-1],pts[k],.15*fade,'#482266',.12);if(k>1&&k<8)fxLine(pts[k-1],pts[k],.039*fade,'#ad72e9',.48*fade);}
  for(let k=0;k<2;k++){let p=pts[3+k*3],v=(t*.38+i/count+k*.27)%1,f=Math.sin(Math.PI*v);if(f>.01)vfxP([p[0],p[1]+.35*v,p[2]],.14*f,'#8650b4',.16,[.20*f,.32*f,.20*f]);}
 }
 for(let k=0;k<(lite?5:9);k++){let u=(t*.42+k*.137)%1,th=k*2.399+t*.34,rr=.40+.24*vfxRand(k+4),f=Math.sin(Math.PI*u),p=[x+Math.cos(th)*rr,.16+u*.85,z+Math.sin(th)*rr];fxLine(p,[p[0]+.06*Math.sin(th),p[1]+.17*f,p[2]+.06*Math.cos(th)],.029*f,boost?'#e1adff':'#bc86f2',.56*f);}
 for(let k=0;k<a.stack;k++){let th=t*.45+k*2*Math.PI/3,p=[x+.55*Math.cos(th),.37+.08*Math.sin(t*3+k),z+.55*Math.sin(th)];vfxP(p,.075,'#e1adff',.7,[.12,.17,.12]);}
}
function weaknessMark(x,z,t,lite){
 // Downward chevrons above the affected enemy and a restrained shadow at its feet.
 let y=1.48+.025*Math.sin(t*5);
 for(let i=0;i<2;i++){let yy=y+i*.12;fxLine([x-.13,yy+.075,z],[x,yy,z],.036,'#c088ef',.66);fxLine([x,yy,z],[x+.13,yy+.075,z],.036,'#c088ef',.66);}
 vfxP([x,.049,z],.14,'#48215e',.13,[.71,.021,.64]);
}
function art(t){
particles=[];flash=0;const lite=typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches;
if(clip!=='death')shadowAura(t,lite);
if(training.enabled&&clip!=='death'&&['attack','cast','idle'].includes(clip)){
 let count=clip==='cast'?3:1;
 for(let k=0;k<count;k++){let [x,z]=clip==='cast'?targetPos(k,t):[0,dist()];if(weakened(x,z,t)&&!frightened(k,t))weaknessMark(x,z,t,lite);}
}
if(clip==='attack'){
let frames=sample();for(let i=1;i<frames.length;i++){let a=frames[i-1],b=frames[i],age=t-b.t;if(age<0||age>.16||b.t<.32||b.t>.70)continue;let f=1-age/.16;fxLine(a.tip,b.tip,.145*f,'#5729a3',.37);line(a.tip,b.tip,.080*f,purple);line(a.mid,b.mid,.039*f,steel);if(i%2===0){for(let q of (lite?[.52]:[.30,.57,.79])){let p=mix(a.mid,a.tip,q),n=mix(b.mid,b.tip,q);fxLine(p,n,.040*f,'#a770e6',.48);}fxLine(b.mid,b.tip,.034*f,'#c7a6ff',.62);}}
let h=contact(),age=h?t-h.time:-1;if(age>=0&&age<.34){let u=age/.34;fxBurst(h.point,u,17,[light,'#f9d699',purple],20);for(let i=0;i<5;i++){let a=i*2.4,r=.08+u*.58,p=[h.point[0]+Math.cos(a)*r,h.point[1]+Math.sin(a)*r,h.point[2]-.10];line(p,[p[0]+Math.cos(a)*.19*(1-u),p[1]+Math.sin(a)*.19*(1-u),p[2]+.05],.035*(1-u));}flash=.13*(1-u);}
}
if(clip==='cast'){
let k=E((t-.18)/.55);
if(t>.18&&t<.73){let m=viewer.W[viewer.jidx.HandL],p=vfxPoint(m,0,0,.13);for(let i=0;i<12;i++){let a=i*Math.PI/6+t*12,r=.32-.20*k;vfxP([p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]+.05*Math.sin(a*2)],.043,purple,.8);}arc(0,0,.045,.58+.48*k,t*2,.032);}
let u=C((t-.73)/.36);if(t>=.73&&t<1.13){let r=Math.min(4.2,Math.max(.15,(t-.73)/.085));let fan=star===3&&castFirst?.84:.40;let count=lite?12:20;for(let i=0;i<count;i++){let a=-fan+i*fan*2/count,b=a+fan*1.8/count,fade=1-u*.52,p=[Math.sin(a)*r,.07+.11*Math.sin(Math.PI*u),Math.cos(a)*r],q=[Math.sin(b)*r,p[1],Math.cos(b)*r];fxLine(p,q,.16*fade,violet,.32);line(p,q,.055*fade,purple);if(i%2===0){let height=(.22+.24*Math.sin(i*.8)**2)*fade,top=[p[0]*.94,p[1]+height,p[2]*.94];fxLine(p,top,.09*fade,'#7633b8',.52);line(top,[top[0]*.88,top[1]+.10,top[2]*.88],.028*fade,purple);}}for(let i=0;i<(lite?7:14);i++){let a=(vfxRand(i+62)-.5)*fan*2,d=r*(.63+.32*vfxRand(i+80)),y=.08+.27*vfxRand(i+22);let p=[Math.sin(a)*d,y,Math.cos(a)*d];fxLine(p,[p[0]*.93,p[1]+.09,p[2]*.93],.035*(1-u*.6),i%2?purple:violet,.5);}}
if(t>.54&&t<1.48){let f=E((t-.54)/.20)*(1-E((t-1.06)/.42)),z=.65+1.45*E((t-.73)/.45),y=2.20+.40*E((t-.54)/.55),sz=(.47+.25*f),q=sz*f;if(f>.03){
const face=(x,yy,zz,w,h,d,c,em=.4)=>vfxP([x*q,y+yy*q,z+zz*q],Math.max(w,h,d)*q,c,em,[w*q,h*q,d*q]);
for(let row=0;row<5;row++){let yy=-.48+row*.23,w=[.58,.86,1.04,1.06,.84][row];face(0,yy,-.10,w*2,.24,.58+(row%2)*.07,row%2?'#32144e':'#452060',.25);for(let side of [-1,1])face(side*(w-.08),yy,.16,.20,.25,.24,row%2?'#7134ad':'#592887',.46);}
for(let side of [-1,1]){for(let k=0;k<4;k++){let w=.51-k*.11;face(side*(.70+k*.033),.52+k*.13,-.02,w,.17,.49-k*.07,'#6930a0',.46);face(side*(.70+k*.033),.52+k*.13,.22,w*.47,.13,.11,'#aa55e8',.65);}
let a=[side*.75*q,y+.12*q,z+.34*q],b=[side*.20*q,y-.055*q,z+.40*q];fxLine(a,b,.25*q,'#a254f4',.85);fxLine(a,b,.105*q,light,1);face(side*.29,-.39,.31,.16,.20,.13,'#d4a0ff',.85);for(let k=0;k<3;k++)line([side*.36*q,y+(-.19-k*.13)*q,z+.31*q],[side*(1.12+.09*k)*q,y+(-.16-k*.20)*q,z+.27*q],.037*f,purple);}
face(0,-.23,.33,.23,.12,.12,'#b16af2',.7);face(0,-.53,.25,.53,.20,.15,'#170c2a',.1);
for(let k=0;k<(lite?6:12);k++){let a=k*2.399+t*3,r=(.74+.28*vfxRand(k+6))*sz,p=[Math.cos(a)*r,y+Math.sin(a)*r*.7,z-.22-.36*vfxRand(k+31)];fxLine(p,[p[0]*1.18,p[1]+.22*f,p[2]-.16],.065*f,k%2?'#482178':'#9550d4',.42);}
}}
for(let i=0;i<targets().length;i++)if(frightened(i,t)){let [x,z]=targetPos(i,t),age=t-fearArrival(i);arc(x,z,.035,.50,t*3,.036);let bob=.05*Math.sin(t*8);line([x,1.96+bob,z],[x,2.18+bob,z],.08,purple);vfxP([x,1.85+bob,z],.09,light,.95);if(age<.36)fxBurst([x,1.2,z],age/.36,45+i,[purple,light,violet],lite?7:12);for(let j=0;j<3;j++){let p=[x+(j-1)*.18,.16+.09*Math.sin(t*15+j),z-.22-j*.10];fxLine(p,[p[0],p[1]+.09,p[2]-.18],.035,violet,.5);}}
}
}
function dummy(out,x,z,f,t){let phase=t*18,step=f?Math.sin(phase):0,side=f?.045*Math.sin(phase):0;for(let k of [-1,1]){let leg=.11*step*k;out.push({p:[x+k*.15,.22+Math.abs(leg),z+leg],s:.45,scale:[.19,.44,.23],col:'#655044',em:0,forgeSolid:true});out.push({p:[x+k*.33,.79+leg,z-leg],s:.44,scale:[.17,.42,.18],col:'#865b56',em:0,forgeSolid:true});}for(let [y,w,h,d,c] of [[.72,.52,.54,.35,'#9b615b'],[1.13,.34,.33,.30,'#c7a28a']])out.push({p:[x+side,y+Math.abs(step)*.035,z],s:Math.max(w,h,d),scale:[w,h,d],col:c,em:f?.15:0,forgeSolid:true});}
function ref(){let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(0,true);let svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="330"><rect width="720" height="330" fill="#171b23"/><text x="360" y="23" text-anchor="middle" fill="#eacb8d" font-size="16">Пан Коцький · '+star+'★</text>';const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];
for(let k=0;k<3;k++){let a=[28,90,180][k]*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cx=120+240*k,faces=[];let project=p=>[cx+94*(p[0]*ca-p[2]*sa),278-94*(p[1]+.13*(p[0]*sa+p[2]*ca)),p[0]*sa+p[2]*ca+.13*p[1]];for(let p of parts){if(star<p.st[0]||star>p.st[1])continue;let m=viewer.W[viewer.jidx[p.j]],vs=V.map(v=>project(vfxPoint(m,...v.map((x,i)=>p.c[i]+x*p.s[i]/2))));for(let [ix,n] of F){let x=m[0]*n[0]+m[4]*n[1]+m[8]*n[2],y=m[1]*n[0]+m[5]*n[1]+m[9]*n[2],z=m[2]*n[0]+m[6]*n[1]+m[10]*n[2];if(x*sa+z*ca+.13*y<0)continue;let sh=.76+.28*Math.max(0,y)+.12*Math.max(0,z),rgb=mvHex(p.col).map(v=>Math.round(clamp(v*sh,0,1)*255)),color='rgb('+rgb.join(',')+')';faces.push({d:ix.reduce((s,i)=>s+vs[i][2],0)/4,svg:'<polygon points="'+ix.map(i=>vs[i].slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ')+'" fill="'+color+'" stroke="'+color+'" stroke-width=".27"/>'});}}svg+=faces.sort((a,b)=>a.d-b.d).map(f=>f.svg).join('')+'<text x="'+cx+'" y="312" text-anchor="middle" fill="#bcb7b5" font-size="13">'+['3/4','Збоку','Ззаду'][k]+'</text>';}return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>');}finally{viewer.W=W;viewer.pose=P;}}
const pu=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return pu.call(this,dt);};
const pp=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else pp(t);};
const pe=effects;effects=function(dt){if(id===H){if(clip==='cast'){if(dt>0&&clock+.15<lastCastFX)castFirst=false;if(dt>0)lastCastFX=clock;}art(clock);}else pe(dt);};
const pd=clipDuration;clipDuration=function(){return id===H?D():pd();};
const pdi=trainingDistance;trainingDistance=function(){return id===H?dist():pdi();};
const pc=trainingContact;trainingContact=function(){if(id===H){training.contact=contact();return training.contact;}return pc();};
const ps=sceneParticles;sceneParticles=function(){if(id!==H)return ps();let out=particles.slice();if(training.enabled&&['attack','cast','idle'].includes(clip)){let n=clip==='cast'?3:1;for(let i=0;i<n;i++){let [x,z]=clip==='cast'?targetPos(i,clock):[0,dist()];dummy(out,x,z,frightened(i,clock),clock);}}return out;};
const pcam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),fit=training.enabled&&['attack','cast','idle'].includes(clip);viewer.target=[0,clip==='cast'?1.56:1.28,fit?dist()*.54:0];viewer.dist=(fit?(clip==='cast'?7.8:6.25)+dist()*.68:6.05)*Math.max(1,.90/(rect.width/Math.max(1,rect.height)));}return pcam(dt);};
const pst=syncTraining;syncTraining=function(){if(id!==H)return pst();for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}$('#dummyDistance').min='1.5';$('#dummyDistance').value=dist();$('#dummyValue').textContent=dist().toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));let h=contact(),active=h&&clock>=h.time,el=$('#trainingStatus'),a=aura(clock);let msg=clip==='attack'?names[V()]+' · '+(h?(active?'КОНТАКТ':'ЗАМАХ'):'ПРОМАХ'):clip==='cast'?(h?(active?'СТРАХ · '+targets().filter((_,i)=>frightened(i,clock)).length+' ціл.':'Q · ПІДГОТОВКА'):'ПОЗА ДАЛЬНІСТЮ'):'P · ATK −'+a.reduction+'%';if(el.textContent!==msg)el.textContent=msg;el.hidden=!training.enabled;el.style.color=active?'#e1a2ff':'#e4b96c';let p=$('#kotskyStatus'),label='Аура: −'+a.reduction+'% ATK · радіус '+a.radius+' · стаки '+a.stack+' · '+(castFirst?'перший Q':'повторний Q');if(p&&p.textContent!==label)p.textContent=label;};
const pi=renderInfo;renderInfo=function(){pi();if(id!==H)return;let src=ref();$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Ракурси поточної воксельної моделі, вибрана зірка.';let lab=document.createElement('div');lab.innerHTML='<hr><strong>Стенд страху та аури</strong><div class="controls"><button data-k="first">Перший Q</button><button data-k="next">Повторний Q</button><button data-k="kill">+1 вбивство</button><button data-k="reset">Скинути</button></div><label class="hint">Поріг альянсу <select><option value="0">База</option><option value="1">2</option><option value="2">3</option></select></label><p class="hint" id="kotskyStatus"></p>';$('#abilities').append(lab);let sel=lab.querySelector('select');sel.value=String(alliance);sel.onchange=()=>{alliance=+sel.value;syncTraining();};for(let b of lab.querySelectorAll('button'))b.onclick=()=>{let k=b.dataset.k;if(k==='kill'){if(star>=2){if(performance.now()-pulseStart>5000)kills=0;kills=Math.min(3,kills+1);pulseStart=performance.now();}syncTraining();}else if(k==='reset'){kills=0;pulseStart=-1e9;first=true;castFirst=true;setClip('idle');}else{first=k==='first';setClip('cast');}};syncTraining();};
const pl=load;load=function(n){if(n===H){first=true;castFirst=true;kills=0;pulseStart=-1e9;alliance=0;samples=null;}pl(n);if(n===H){viewer._forgeCamera=null;state.yaw=28;state.pitch=13;}};
const pcl=setClip;setClip=function(c){if(id===H){samples=null;contactCache=null;if(c==='cast'){castFirst=first;first=false;lastCastFX=-1;}if(c==='cast'||c==='attack'){training.enabled=true;state.yaw=48;viewer._forgeCamera=null;}}pcl(c);};
window.kotskyQA={model:MODELS[H],pose,contact,art,reference:ref,aura,frightened,weakened,shadowAura,affected(t){return (clip==='cast'?targets().map((_,i)=>targetPos(i,t)):[[0,dist()]]).filter(p=>weakened(...p,t)).map(p=>[p[0],1.05,p[1]])}};
const catalogBefore=renderCatalog;renderCatalog=function(){catalogBefore();let a=document.querySelector('[data-id="'+H+'"] .avatar');if(a)a.textContent='ПК';};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


/* GREYWOLF_NATIVE_R6 — R5 anatomy and attacks, pulsing Dark Pact shroud */
(function installGreyWolf(){
'use strict';
const H='greywolf',joints=[],parts=[],baseEuler={},dark='#343b49',slate='#505c6a',grey='#76828d',pale='#b1b8b8',cream='#d0d0bf',black='#171e27',green='#38c8b3',mint='#b7ffe8',deep='#145b60',amber='#e8a94b';
const J=(n,p,t,br=[0,0,0])=>{joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;};
const B=(j,c,s,col,st=[1,3],em=0)=>parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});
const C=x=>clamp(x,0,1),E=x=>forgeEase(x),mix=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
function K(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],E((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k.at(-1)[1];}
function shell(j,c,r,nx,ny,paint,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let i=0;i<nx;i++)for(let k=0;k<ny;k++){let x=(i+.5)*dx-r[0],y=(k+.5)*dy-r[1],v=1-(x/r[0])**2-(y/r[1])**2;if(v<.07)continue;let z=r[2]*Math.sqrt(v);B(j,[c[0]+x,c[1]+y,c[2]],[dx+.003,dy+.003,2*z],paint(x,y,i,k),st);}}
const fur=(x,y,i,k)=>y<-.11?(Math.abs(x)<.14?cream:pale):y>.13?(i+k)%4===0?slate:dark:(i+k)%5===0?grey:slate;
J('Root',null,[0,0,0]);J('Body','Root',[0,.89,0]);J('Chest','Body',[0,.045,.36]);J('Rump','Body',[0,-.045,-.40]);
shell('Body',[0,0,0],[.255,.27,.54],7,7,fur);
shell('Chest',[0,.04,.06],[.32,.34,.37],9,9,fur);
shell('Rump',[0,.02,-.055],[.245,.24,.31],7,7,fur);
J('Neck','Chest',[0,.18,.24],[-15,0,0]);shell('Neck',[0,.10,.08],[.25,.27,.28],7,7,fur);
J('Head','Neck',[0,.22,.21],[15,0,0]);
shell('Head',[0,0,.03],[.263,.224,.235],9,9,(x,y,i,k)=>y<-.055?pale:y>.10?dark:grey);
// Tapered, long canine muzzle: stepped upper jaw and independently hinged lower jaw.
for(let i=0;i<6;i++){let f=i/5,w=.34-.155*f,h=.19-.095*f;B('Head',[0,-.07-.035*f,.19+i*.045],[w,h,.071],i<2?grey:pale);B('Head',[0,-.015-.027*f,.198+i*.045],[w*.67,.073,.065],i<4?slate:grey);}
B('Head',[0,-.10,.456],[.17,.102,.105],black);B('Head',[0,-.057,.487],[.11,.023,.040],'#67727a');
J('Jaw','Head',[0,-.132,.115]);for(let i=0;i<6;i++){let f=i/5;B('Jaw',[0,-.023-.015*f,.065+i*.046],[.30-.12*f,.075-.021*f,.068],i<2?slate:pale);B('Jaw',[0,.017,.065+i*.046],[.23-.08*f,.022,.065],'#4b2929');}
for(let s of [-1,1]){
 const k=s<0?'L':'R';
 J('Ear'+k,'Head',[s*.174,.135,-.045],[0,s*8,-s*19]);
 for(let i=0;i<6;i++){let w=.164-.024*i;B('Ear'+k,[0,.025+i*.046,-i*.006],[w,.052,.125-.015*i],i===0?dark:grey);if(i<5)B('Ear'+k,[0,.033+i*.046,.064-i*.011],[w*.56,.038,.020],i%2?'#9b8585':'#776e78');}
 J('Eye'+k,'Head',[s*.179,.051,.191],[0,s*27,s*9]);B('Eye'+k,[0,0,0],[.145,.097,.045],black);B('Eye'+k,[0,-.003,.026],[.105,.056,.019],amber,[1,3],.38);B('Eye'+k,[-s*.012,0,.041],[.043,.056,.012],black);B('Eye'+k,[-s*.021,.017,.047],[.022,.019,.012],'#fff4c2',[1,3],.75);
 J('Brow'+k,'Head',[s*.177,.104,.183],[0,s*25,s*14]);B('Brow'+k,[0,0,.008],[.166,.050,.073],dark);B('Brow'+k,[0,.022,-.006],[.15,.026,.067],grey);
 for(let i=0;i<5;i++){let f=i/4;B('Head',[s*(.225+.025*f),-.05-.068*f,-.035-.043*f],[.13-.018*f,.108-.013*f,.22-.020*f],i%2?pale:grey);}
 for(let i=0;i<3;i++){B('Head',[s*(.127-.014*i),-.142,.24+i*.059],[.032,.060-(i===1?.018:0),.035],cream);B('Jaw',[s*(.119-.014*i),.040,.095+i*.057],[.028,.047,.028],cream);}
 // Layered cheek and shoulder guard hairs follow the body instead of making a detached collar.
 for(let i=0;i<6;i++){let f=i/5;B('Neck',[s*(.18+.035*f),.14-.067*f,-.075-.026*f],[.14-.019*f,.13,.22+.02*f],i%2?grey:slate);}
 for(let i=0;i<7;i++){let f=i/6;B('Chest',[s*(.27-.03*f),.18-.058*f,.05-.28*f],[.12,.12,.19],i%2?slate:grey);}
 for(let i=0;i<5;i++){let f=i/4;B('Rump',[s*(.20-.025*f),.13-.06*f,-.13-.07*f],[.095,.10,.18],i%2?grey:slate);}
 // Articulated forelegs: narrow wrist, broad paw. Rear legs have a separate hock.
 for(let fore of [true,false]){
  let prefix=(fore?'F':'H')+k,pa=fore?'Chest':'Rump';
  J(prefix+'Upper',pa,[s*(fore?.235:.185),fore?-.105:-.035,fore?.10:-.065]);
  J(prefix+'Lower',prefix+'Upper',[0,fore?-.39:-.32,0]);
  if(!fore)J(prefix+'Hock',prefix+'Lower',[0,-.31,0]);
  J(prefix+'Paw',prefix+(fore?'Lower':'Hock'),[0,fore?-.39:-.16,0]);
  const U=prefix+'Upper',L=prefix+'Lower',P=prefix+'Paw';
  for(let i=0;i<5;i++){let f=i/4;B(U,[0,-.04-.057*i,0],[ (fore?.19:.25)*(1-.35*f),.077,(fore?.22:.30)*(1-.35*f)],i<2?slate:grey);}
  for(let i=0;i<5;i++){let f=i/4;B(L,[0,-.028-(fore?.067:.053)*i,0],[.139-.035*f,fore?.082:.073,.15-.035*f],i>1?pale:grey);}
  if(!fore){for(let i=0;i<3;i++)B(prefix+'Hock',[0,-.026-.046*i,0],[.104,.061,.123],pale);}
  B(P,[0,-.005,.046],[.173,.132,.231],pale);B(P,[0,-.056,.044],[.173,.028,.225],dark);
  for(let i=0;i<4;i++){let x=(i-1.5)*.043;B(P,[x,-.015,.15],[.043,.102,.092],i%2?cream:pale);B(P,[x,-.033,.207],[.028,.040,.053],black);}
  if(fore){B(U,[s*.101,-.06,-.035],[.049,.14,.15],dark,[2,3]);B(U,[s*.127,-.04,-.026],[.019,.063,.078],green,[3,3],.48);}
 }
 // Ranked markings embedded into the fur, no heavy armour or weapons.
 for(let i=0;i<5;i++){let f=i/4;B('Chest',[s*(.304-.021*f),.17-.045*f,-.09-.038*f],[.023,.053,.085],deep,[2,3],.2);B('Chest',[s*(.319-.021*f),.17-.045*f,-.09-.038*f],[.012,.025,.060],green,[2,3],.75);}
 for(let i=0;i<5;i++){let f=i/4;B('Rump',[s*(.238-.022*f),.14-.038*f,-.04-.042*f],[.021,.052,.064],green,[3,3],.64);}
 for(let i=0;i<3;i++)B('Head',[s*(.235-.021*i),.115+i*.035,-.005-i*.032],[.034,.05,.077],slate,[2,3]);
}
for(let i=0;i<9;i++){let f=i/8;const j=i<4?'Chest':i<7?'Body':'Rump',z=i<4?.19-i*.12:i<7?.10-(i-4)*.16:.02-(i-7)*.15;let y=i<4?.34-.012*i:i<7?.25:.24;B(j,[0,y+.045,z],[.19-.035*f,.13,.19],dark);B(j,[0,y+.10,z-.035],[.12,.07,.17],slate,[2,3]);B(j,[0,y+.14,z-.07],[.08,.06,.12],i%2?grey:deep,[3,3]);}
J('Tail0','Rump',[0,.075,-.30],[18,0,0]);for(let i=0;i<7;i++){const j='Tail'+i;if(i)J(j,'Tail'+(i-1),[0,-.025,-.139],[i<3?-12:8,0,0]);const w=[.16,.19,.23,.24,.22,.17,.10][i];B(j,[0,0,-.077],[w,w*.91,.19],i>4?pale:slate);for(let s of [-1,1])B(j,[s*w*.31,-.033,-.10],[w*.40,w*.63,.16],i>4?cream:grey);if(i===3||i===4)B(j,[0,.105,-.07],[.11,.035,.15],deep,[3,3],.28);}
// R5: ranked silhouettes with articulated guard hairs attached to the existing rig.
for(const s of [-1,1]){
 for(let i=0;i<5;i++){
  const u=i/4,j=i<3?'Neck':'Chest',k=i<3?i:i-3;
  B(j,[s*(.19+.037*k),.20-.06*k,-.05-.065*k],[.10,.14-.014*u,.18+.034*u],i%2?grey:dark,[2,3]);
  B(j,[s*(.225+.031*k),.23-.065*k,-.09-.065*k],[.055,.10,.135],i%2?pale:slate,[3,3]);
 }
 for(let i=0;i<4;i++){
  const u=i/3;
  B('Chest',[s*(.29-.02*u),.25-.045*u,-.08-.06*u],[.075,.15-.025*u,.16], '#282536',[3,3]);
  B('Chest',[s*(.32-.02*u),.25-.045*u,-.08-.06*u],[.025,.075,.09], '#705294',[3,3],.24);
 }
 B('Ear'+(s<0?'L':'R'),[0,.29,-.035],[.039,.078,.045],slate,[2,3]);
}
for(let i=0;i<4;i++)B('Rump',[0,.285+.013*i,-.05-.065*i],[.105-.014*i,.07,.095],i%2?dark:'#504562',[3,3]);
const data=info[H]={name:'Сірий Вовк',no:19,price:2,role:'assassin',class:'Звір / Убивця',origin:'Лісові',hp:[520,936,1685],atk:[47,78,129],range:1,as:1.10,move:2.6,mana:0,ref:'',colors:[dark,slate,grey,pale,cream,amber,deep,green,mint],q:'Хижий стрибок (Pounce)',qt:'Пасивний ефект стрибка асасина: після успішного приземлення роззброює ціль на 3 с. Q у студії — демонстрація, без витрати мани. Не дає стаків і не накладає кровотечу.',p:'Вовча хватка (Essence Shift)',pt:'Кожне підтверджене влучання автоатакою: +3/4/5 ATK та +3/4/5 пунктів AS (3/4/5% базової швидкості). Стаки діють до кінця раунду, промахи не зараховуються.',e2:'Сильніше накопичення: +4 ATK / +4 пунктів AS за влучання.',e3:'Дика сутність (Dark Pact): кожні 7 с, після затримки, очищає негативні ефекти, 300 магічної шкоди ворогам у радіусі 2 клітин, 150 собі (не смертельно). +5 ATK / AS за влучання.',notes:'R5 · Чотири атаки: укус, два кігті та низька підсічка. Розвинені рангові гриви, окремий імпульс підтвердженого накопичення. Некубічний рендер VFX: фіолетово-чорний Dark Pact, м’який дим, суцільні градієнтні хвилі, стрічки кігтів та Pounce. Окремі фази атаки зі скороченням recovery при стаках, асиметрична опора, інерція шиї/таза/хвоста, балістичний Pounce із рознесеною посадкою лап. VFX: об’ємні сліди кігтів, видимий потік поглинання, ударні хвилі, очищення Dark Pact. Прототип воксельної моделі за референсом; числа базових статів, дальність стрибка та масштаб клітини — тестові. Стенд не є повним ігровим бойовим рушієм.'};
MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'5.1.0',name:data.name,archetype:'Slark (Underlords)',anatomy:'quadruped',weapon:'natural',skills:{p:{id:'essence_shift',damagePerHit:[3,4,5],attackSpeedPointsPerHit:[3,4,5],duration:'round',requiresHit:true},q:{id:'pounce',trigger:'assassin_leap_landing',disarmSeconds:3,manaCost:0},star3:{id:'dark_pact',cooldown:7,delay:.55,radiusCells:2,damage:300,damageType:'magical',selfDamage:150,nonlethal:true,purge:'negative'}}}};
let rankState=1,stacks=0,roundTime=0,nextPact=7,pactStart=-100,pactResolved=true,hp=data.hp[0],debuff=false,pacts=0,damageDone=0,lastHit=-1,mode='leap',requestPact=false,attackKey='',attackD=.91,contactCache=null,lastDisarm=-100,phaseCuts=[0,.30,.49,.66,1],cycleRate=1,leapSerial=0,lastLeap=-1,lastLeaptTime=-1;
const gain=()=>[3,4,5][star-1],V=()=>((attackIndex-1)%4+4)%4, names=['УКУС','ПРАВИЙ КІГОТЬ','ЛІВИЙ КІГОТЬ','НИЗЬКА ПІДСІЧКА'];
// The combat AS stays exact; the preview protects readable contact and follow-through.
function attackDuration(){
 let k=star+'/'+attackIndex;if(attackKey!==k){
  attackKey=k;const target=1+gain()*stacks/100;cycleRate=target<cycleRate?target:cycleRate+(target-cycleRate)*.72;
  const total=Math.max(.40,.91/cycleRate),base=[.273,.173,.155,.309],floor=[.115,.103,.078,.104],loss=[.23,.12,.17,.48];
  let d=base.slice(),remain=.91-total;
  for(let n=0;n<6&&remain>1e-6;n++){let live=d.map((v,i)=>v>floor[i]+1e-6?loss[i]:0),sum=live.reduce((a,b)=>a+b,0);if(!sum)break;let used=0;for(let i=0;i<4;i++){let take=Math.min(d[i]-floor[i],remain*live[i]/sum);d[i]-=take;used+=take;}remain-=used;}
  attackD=d.reduce((a,b)=>a+b,0);phaseCuts=[0];for(let n of d)phaseCuts.push(phaseCuts.at(-1)+n/attackD);
 }
 return attackD;
}
function attackPhase(t){const u=C(t/attackDuration()),ref=[0,.30,.49,.66,1];for(let i=1;i<5;i++)if(u<=phaseCuts[i]+1e-9)return mix(ref[i-1],ref[i],C((u-phaseCuts[i-1])/Math.max(1e-6,phaseCuts[i]-phaseCuts[i-1])));return 1;}
function phaseTime(p){attackDuration();const ref=[0,.30,.49,.66,1];for(let i=1;i<5;i++)if(p<=ref[i])return attackD*mix(phaseCuts[i-1],phaseCuts[i],C((p-ref[i-1])/(ref[i]-ref[i-1])));return attackD;}
function attackBridge(){return Math.max(.035,Math.min(.11,attackDuration()*.105));}
function wave(x){return Math.sin(Math.PI*C(x))**2;}
function lag(t,start,end){return wave((t-start)/(end-start));}
const LAND=.82,HIND_LAND=.96,TAKEOFF=.32;
function leapCurve(t){let p=C((t-TAKEOFF)/(LAND-TAKEOFF));return {p,z:leapTravel()*p,y:leapOK()?4*.80*p*(1-p):0};}

const D=()=>({idle:3.4,walk:.88,attack:attackDuration(),cast:mode==='pact'?2.35:4.08,hit:.56,stun:1.6,knock:1.06,jump:1.08,victory:2.6,death:1.9})[clip]||1.2;
const dist=()=>training.preset==='auto'?(clip==='cast'?(mode==='pact'?1.65:3.65):1.66):training.preset==='near'?1.48:training.preset==='far'?7:clamp(training.distance,1.35,7);
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>vfxNorm(a);
function ik(o,target,a,b,pole){let v=sub(target,o),d=clamp(Math.hypot(...v),.045,a+b-.002),u=norm(v),end=add(o,mul(u,d)),l=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-l*l)),p=norm(sub(pole,mul(u,dot(pole,u)))),mid=add(add(o,mul(u,l)),mul(p,h));return {mid,end};}
function legPose(prefix,fore,target,pawPitch=0){
 const W=viewer.W,I=viewer.jidx,U=prefix+'Upper',L=prefix+'Lower',P=prefix+'Paw',o=Array.from(W[I[U]]).slice(12,15),side=prefix.endsWith('L')?-1:1;
 let end=target;if(!fore)end=add(target,[0,.15,-.095]);
 let k=ik(o,end,fore?.40:.32,fore?.40:.32,[side*.10,0,fore?-1:1]);
 W[I[U]]=mvTRS(o,mvSwing([0,-1,0],norm(sub(k.mid,o))));W[I[L]]=mvTRS(k.mid,mvSwing([0,-1,0],norm(sub(k.end,k.mid))));
 if(!fore){let foot=add(k.end,mul(norm(sub(target,k.end)),Math.min(.18,Math.hypot(...sub(target,k.end)))));W[I[prefix+'Hock']]=mvTRS(k.end,mvSwing([0,-1,0],norm(sub(foot,k.end))));target=foot;}
 else target=k.end;
 W[I[P]]=mvTRS(target,mvQeuler(pawPitch,side*3,0));
}
function leapOK(){return dist()<=5.2;}
function leapTravel(){return leapOK()?Math.max(0,dist()-1.28):0;}
function pose(t,initial=false){
 const A=initial?'idle':clip,P=viewer.pose,I=viewer.jidx,d=initial?3.4:D(),u=A==='attack'?attackPhase(t):C(t/d),a=2*Math.PI*u,s=Math.sin(a);
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let root=[0,-.016+.009*s,0],body=[1.6*s,0,1.1*s],chest=[-1.3*s,0,0],rump=[1.8*s,0,0],neck=[-15+2*s,2*s,0],head=[15-2*s,3*s,0],jaw=2,dead=0,feet={},pitch={},charge=0,send=0,tailPitch=0,tailYaw=0,earLag=0;
 for(let fore of [true,false])for(let side of [-1,1]){let k=(fore?'F':'H')+(side<0?'L':'R');feet[k]=[side*(fore?.255:.204),.071,fore?.52:-.57];pitch[k]=0;}
 if(A==='walk'){root=[.012*s,-.022+.018*Math.cos(2*a),0];body=[1.6*Math.cos(2*a),2*s,2*s];chest=[-3*s,0,0];rump=[3*s,0,0];head=[13,-4*s,0];
  for(let fore of [true,false])for(let side of [-1,1]){let k=(fore?'F':'H')+(side<0?'L':'R'),ph=(u+(side<0?0:.50)+(fore?0:.24))%1,f=ph<.62?ph/.62:(ph-.62)/.38,sw=ph>=.62;feet[k][2]+=sw?-.18+.36*E(f):.18-.36*f;feet[k][1]+=sw?.14*Math.sin(Math.PI*f):0;pitch[k]=sw?-12*Math.sin(Math.PI*f):0;}
 }
 if(A==='attack'){
  let v=V(),side=v>=2?-1:1,peak=v===0?.30:v===3?.28:.34,hit=v===0?.49:.54;
  charge=K(u,[[0,0],[.12,.25],[peak,1],[hit,0],[1,0]]);
  send=K(u,[[0,0],[peak,0],[hit,1],[.62,.76],[.81,.16],[1,0]]);
  const push=K(u,[[0,0],[peak,0],[hit,1],[.62,1],[.96,0],[1,0]]),recoil=lag(u,hit,.87),late=lag(u,hit+.025,.98),headLead=lag(u,peak-.035,hit+.10),hipDrive=lag(u,.14,.68);
  const sx=v?side:0;
  // Counterweight over the planted side, delayed pelvis rotation and elastic chest/neck follow.
  root=[sx*(-.10*charge+.035*send),-.016-.118*charge+.025*send-.032*recoil,-.10*charge+.39*push-.035*recoil];
  body=[v?-8*charge+6*send+4*recoil:10*charge-9*send+6*recoil,sx*(13*charge-14*send),sx*(-7*charge+8*send-3*late)];
  chest=[-5*charge+5*send-4*recoil,sx*(7*charge-9*send),sx*4*send];
  rump=[4*charge-7*hipDrive+3*late,sx*(-7*hipDrive+5*late),-sx*4*hipDrive];
  neck=[-15+12*charge-12*headLead+5*recoil,sx*(9*charge-6*send),-sx*3*send];
  head=[15-17*charge+7*send-5*recoil,sx*(-10*charge+7*send),sx*3*late];
  jaw=v===0?K(u,[[0,2],[.16,12],[.32,45],[.43,40],[.49,4],[.57,0],[.73,15],[1,2]]):2+18*charge+5*recoil;
  // Footfalls: support paws stay planted through impact; short catch-up steps after the strike.
  for(let k of Object.keys(feet)){
   const fore=k[0]==='F',left=k.endsWith('L'),off=left?.024:0;
   let start=fore?.39+off:.53+off,end=fore?.65+off:.79+off,backStart=fore?.73+off:.82+off,backEnd=Math.min(.99,fore?.93+off:.98+off);
   let stride=(fore?.26:.17)*(E((u-start)/(end-start))-E((u-backStart)/(backEnd-backStart)));
   feet[k][2]+=stride;feet[k][1]+=(fore?.083:.064)*(lag(u,start,end)+lag(u,backStart,backEnd));
   pitch[k]=fore?-12*lag(u,start,end):9*lag(u,start,end);
  }
  if(v){let k='F'+(side<0?'L':'R'),other='F'+(side<0?'R':'L');
   feet[other]=[-side*.255,.071,.52+.19*(E((u-.61)/.15)-E((u-.82)/.17))];feet[other][1]+=.06*lag(u,.61,.76);
   feet[k]=K(u,[[0,[side*.255,.071,.52]],[.16,[side*.28,.14,.48]],[peak,[side*.43,.69,.43]],[.44,[side*.32,.75,.91]],[hit,[side*.105,.61,1.43]],[.65,[-side*.10,.43,1.34]],[.77,[side*.02,.16,.96]],[.93,[side*.255,.071,.52]],[1,[side*.255,.071,.52]]]);
   pitch[k]=-17*charge-29*send+9*late;
  }
  // Low sweeping strike: a crouch with three supporting paws and a lateral forepaw arc.
  if(v===3){
   const wind=lag(u,.05,.47),drive=lag(u,.28,.74),settle=lag(u,.58,.96);
   root=[.065*wind-.045*drive,-.016-.16*wind-.085*drive+.018*settle,-.09*wind+.42*push];
   body=[10*wind+8*drive,-17*wind+14*drive,9*wind-9*drive];
   chest=[-3*wind+5*drive,-7*wind+12*drive,4*wind-6*drive];
   rump=[5*wind-6*drive,5*wind-5*drive,3*wind];
   neck=[-15+9*wind+8*drive,-8*wind+12*drive,0];
   head=[15-13*wind+8*drive,8*wind-9*drive,3*settle];
   jaw=2+15*wind+7*drive;
   feet.FR=[.255,.071,.52+.19*(E((u-.61)/.15)-E((u-.82)/.17))];
   feet.FL=K(u,[[0,[-.255,.071,.52]],[.17,[-.32,.12,.44]],[.28,[-.46,.25,.49]],[.42,[-.38,.29,1.04]],[.54,[-.055,.39,1.51]],[.66,[.20,.31,1.25]],[.79,[.06,.14,.94]],[.96,[-.255,.071,.52]],[1,[-.255,.071,.52]]]);
   pitch.FL=12*wind-28*drive+9*settle;
   pitch.FR=0;
  }
  tailPitch=13*lag(u,.12,.56)-17*lag(u,.49,.99);tailYaw=sx*(21*lag(u,.23,.70)-17*lag(u,.56,1));earLag=13*lag(u,.40,.77)-7*lag(u,.70,1);
 }
 if(A==='cast'&&mode==='leap'){
  const ok=leapOK(),f=leapCurve(t),z=f.z,flight=ok?Math.sin(Math.PI*f.p):0;
  const crouch=K(t,[[0,0],[.11,.22],[.24,1],[.30,.92],[TAKEOFF,0],[LAND,0],[4.08,0]]);
  const drive=ok?lag(t,.235,.47):0,brace=ok?lag(t,.64,.94):0,impact=ok?K(t,[[0,0],[LAND,0],[.90,1],[1.02,.52],[1.19,0],[4.08,0]]):0;
  const rearCatch=ok?lag(t,LAND,1.12):0,recoil=ok?lag(t,.95,1.29):0;
  root=[0,-.016-.16*crouch+f.y-.10*impact+.025*recoil,z-.075*crouch];
  body=[11*crouch-16*drive-11*flight+11*brace+10*impact-4*recoil,0,0];
  chest=[-5*crouch-8*drive-6*flight+14*impact-4*recoil,0,0];
  rump=[8*crouch-18*drive+9*flight-7*impact+6*rearCatch,0,0];
  neck=[-15+10*crouch-13*drive-8*flight+8*brace+12*impact-6*recoil,0,0];
  head=[15-7*crouch+8*drive+8*flight-5*brace-10*impact+4*recoil,0,0];
  jaw=2+17*crouch+25*drive+16*flight+18*impact;
  for(let k in feet){const fore=k[0]==='F',left=k.endsWith('L'),sign=left?-1:1,offset=left?.014:0,finish=fore?LAND+offset:HIND_LAND+offset;
   // The forequarters catch the ground first; hocks finish the stride behind them.
   if(ok&&t>=TAKEOFF&&t<finish){
    let u=C((t-TAKEOFF)/(finish-TAKEOFF)),air=4*u*(1-u),tuck=lag(u,.06,.77),reach=lag(u,.43,1);
    feet[k][2]+=z+(fore?.27*reach-.17*tuck:-.32*tuck-.16*reach);
    feet[k][1]+=Math.max(0,f.y)+(fore?.20:.30)*air-(fore&&u>.82?f.y*E((u-.82)/.18):0);
    feet[k][0]+=sign*.025*air;pitch[k]=fore?(-34*tuck+20*reach):-24*reach+25*tuck;
   }else if(ok&&t>=finish){feet[k][2]+=leapTravel();feet[k][1]=.071;}
  }
  tailPitch=-28*drive+22*flight+23*impact-13*recoil;tailYaw=4*flight;earLag=24*drive+16*impact-7*recoil;
 }

 if(A==='cast'&&mode==='pact'){let w=K(t,[[0,0],[.60,0],[1.05,1],[1.15,.22],[1.70,0],[2.35,0]]),p=lag(t,1.13,1.68);root[1]-=.11*w;root[2]-=.045*p;body=[6*w-10*p,0,3*p];chest=[-7*w+13*p,0,0];rump=[5*w-6*p,0,0];neck=[-15-22*w+14*p,0,0];head=[15-20*w+21*p,0,0];jaw=2+38*w+12*p;tailPitch=15*w-17*p;earLag=18*p;}
 if(A==='hit'||A==='knock'){let f=Math.sin(Math.PI*u);root[2]=-.17*f;root[1]+=(A==='knock'?.30*f:0);body=[-13*f,0,8*f];head=[15+14*f,-8*f,0];jaw=20*f;for(let k in feet){feet[k][1]+=(A==='knock'?.30*f:0);feet[k][2]-=.12*f;}}
 if(A==='stun'){body=[4*s,0,5*s];head=[15+5*s,12*s,4*s];jaw=7;}
 if(A==='jump'){let f=Math.sin(Math.PI*u);root[1]+=.55*f;body=[-9*f,0,0];for(let k in feet)feet[k][1]+=.66*f;}
 if(A==='victory'){let f=Math.sin(Math.PI*u)**2;neck=[-15-28*f,0,0];head=[15-26*f,0,0];jaw=8+34*f;body=[-4*f,0,0];}
 if(A==='death'){dead=E((u-.12)/.65);root=[.06*dead,.25*dead,0];r('Root',0,0,-83*dead);body=[7*dead,0,0];head=[15+19*dead,8*dead,0];jaw=19*dead;}
 tr('Root',...root);r('Body',...body);r('Chest',...chest);r('Rump',...rump);r('Neck',...neck);r('Head',...head);r('Jaw',jaw,0,0);
 for(let side of [-1,1]){let k=side<0?'L':'R';r('Ear'+k,charge*23-send*10+earLag,side*8,-side*(19+8*charge)+3*s);r('Brow'+k,0,side*25,side*(14+9*charge+6*send));let blink=A==='idle'?Math.max(0,1-Math.abs(u-.67)/.025):0;tr('Eye'+k,0,-.014*blink,-.05*blink);}
 for(let i=0;i<7;i++){
  const lagU=C(u-i*.025),lagT=C(t-i*.033),envelope=A==='attack'?Math.sin(Math.PI*lagU)**2:A==='cast'?lag(lagT,.13,1.35):1;
  let tp=tailPitch*(.48+i*.075),ty=tailYaw*(.45+i*.085);
  if(A==='attack'){tp=(13*lag(lagU,.12,.56)-17*lag(lagU,.49,.99))*(.50+i*.10);ty=(V()>=2?-1:V()===1?1:0)*(21*lag(lagU,.23,.70)-17*lag(lagU,.56,1))*(.45+i*.10);}
  r('Tail'+i,(i===0?18:i<3?-12:8)+tp+4*Math.sin(a-i*.6)*envelope,ty+7*Math.sin(a-i*.55)*(A==='idle'?.45:envelope),0);
 }
 viewer._fk(0);if(dead<.20)for(let k in feet)legPose(k,k[0]==='F',feet[k],pitch[k]);else{ // tuck the legs against the flank instead of leaving straight poles in the ground
  for(let k in feet){let I=viewer.jidx,P=viewer.pose;P[I[k+'Upper']].r=[k[0]==='F'?-35:46,0,0];P[I[k+'Lower']].r=[k[0]==='F'?58:-62,0,0];}
  viewer._fk(0);
 }
}
function socket(n,p){return vfxPoint(viewer.W[viewer.jidx[n]],...p);}
function attackPoints(){return V()===0?[socket('Head',[0,-.10,.49]),socket('Jaw',[0,.02,.34])]:[socket('F'+(V()===1?'R':'L')+'Paw',[0,-.025,.23]),socket('F'+(V()===1?'R':'L')+'Paw',[0,0,.16])];}
function sampleAttack(){
 let key=[star,V(),dist(),attackDuration()].join('/');if(contactCache?.key===key)return contactCache;
 const W=viewer.W,P=viewer.pose,list=[];viewer.W=[];viewer.pose=viewer._emptyPose();let hit=null,d=attackDuration(),z=dist();
 try{for(let i=0;i<=52;i++){let u=.30+i*.008,t=phaseTime(u);pose(t);let pts=attackPoints();list.push({t,phase:u,pts});if(!hit&&u>=.39&&u<=.65)for(let p of pts){if(Math.abs(p[0])<.43&&p[1]>.22&&p[1]<1.55&&Math.abs(p[2]-z)<.25){hit={time:t,point:p.slice()};break;}}}}finally{viewer.W=W;viewer.pose=P;}
 return contactCache={key,list,hit};
}
function contact(){if(!training.enabled)return null;if(clip==='attack')return sampleAttack().hit;if(clip==='cast'&&mode==='leap'&&leapOK())return {time:.82,point:[0,.60,dist()-.25]};return null;}
function stats(){return {stacks,atk:data.atk[star-1]+stacks*gain(),as:data.as*(1+stacks*gain()/100),hp:Math.min(hp,data.hp[star-1]),debuff,roundTime,nextPact,pacts,damageDone,lastDisarm,disarmed:roundTime<lastDisarm+3};}
function reset(){rankState=star;stacks=0;roundTime=0;nextPact=7;pactStart=-100;pactResolved=true;hp=data.hp[star-1];debuff=false;pacts=0;damageDone=0;lastHit=-1;lastDisarm=-100;attackKey='';cycleRate=1;attackD=.91;phaseCuts=[0,.30,.49,.66,1];lastLeap=-1;lastLeaptTime=-1;contactCache=null;}
function pactAge(t){return mode==='pact'&&clip==='cast'&&star===3?t-.60:roundTime-pactStart;}
function tick(dt,t){
 if(dt<=0||!training.enabled||!['attack','cast'].includes(clip))return;
 roundTime+=dt;let h=contact();
 if(clip==='attack'&&h&&t>=h.time&&t<=h.time+.13&&lastHit!==attackIndex){lastHit=attackIndex;stacks++;}
 if(clip==='cast'&&mode==='leap'){
  if(t+.12<lastLeaptTime)leapSerial++;
  lastLeaptTime=t;
  if(h&&t>=h.time&&t<h.time+.12&&lastLeap!==leapSerial){lastLeap=leapSerial;lastDisarm=roundTime;}
 }
 if(star===3){if(roundTime>=nextPact){pactStart=roundTime;nextPact+=7;pactResolved=false;}
  if(!pactResolved&&roundTime>=pactStart+.55){pactResolved=true;pacts++;hp=Math.max(1,Math.min(hp,data.hp[star-1])-150);debuff=false;let r=viewer.W[viewer.jidx.Root],z=r?r[14]:0;damageDone+=Math.hypot(0,dist()-z)<=2*.85?300:0;}
 }
}
// V4: these commands never enter the studio's box-particle pool.
let wolfFX=[],nativeFX=null,overlayFX=null;
const clampAlpha=a=>clamp(a,0,1);
function cmd(o){if(o.a>.002&&wolfFX.length<1500)wolfFX.push(o);}
function ribbon(pts,w,col,a=.8){if(pts.length>1&&w>.001)cmd({kind:'ribbon',pts,w,col,a:clampAlpha(a)});}
function fxLine(a,b,w,col,em=.65){if(Math.hypot(...sub(b,a))>.002)ribbon([a,b],w*.68,col,.28+.66*em);}
function glow(p,r,col,a=.6,smoke=false){if(r>.002)cmd({kind:'glow',p,r,col,a:clampAlpha(a),smoke});}
function vfxP(p,r,col,em=1,scale=null){glow(p,Math.max(r,scale?Math.max(...scale)*.5:0),col,em*.82);}
function fxBurst(at,t,seed,colors,count=20){let u=C(t);if(u<=0||u>=1)return;for(let i=0;i<count;i++){let a=i*2.39996+seed,v=.5+vfxRand(i+seed)*1.25,rad=.08+u*v,p=[at[0]+Math.cos(a)*rad,at[1]+Math.sin(a)*rad*.72+.3*u,at[2]+(vfxRand(i*3+seed)-.5)*u*1.6],w=(.026+.045*vfxRand(i*7+seed))*(1-u),col=colors[i%colors.length];ribbon([p,add(p,[Math.cos(a)*.20*(1-u),Math.sin(a)*.20*(1-u),.07])],w,col,(1-u)*.85);if(i%3===0)glow(p,w*2.4,col,(1-u)*.36);}}
function line(a,b,w,col=green,em=.65){fxLine(a,b,w,col,em);if(w>.026)fxLine(a,b,w*.34,mint,.95);}
function band(x,z,y,r,w,col,em=1,n=36){if(r>.025&&w>.003)cmd({kind:'ring',p:[x,y,z],r,w,col,a:clampAlpha(em),n:Math.max(32,n)});}
function shadowArc(center,r,h,phase,span,w,col,a,steps=25){let pts=[];for(let i=0;i<=steps;i++){let u=i/steps,t=phase+u*span,rr=r*(.86+.14*Math.sin(Math.PI*u));pts.push([center[0]+Math.cos(t)*rr,center[1]+h*Math.sin(Math.PI*u),center[2]+Math.sin(t)*rr]);}ribbon(pts,w,col,a);}
function shadowSpiral(center,phase,r0,r1,h,turns,w,col,a){let pts=[];for(let i=0;i<=36;i++){let u=i/36,ang=phase+u*turns*Math.PI*2,r=mix(r0,r1,u);pts.push([center[0]+Math.cos(ang)*r,center[1]+h*Math.sin(u*Math.PI*.72),center[2]+Math.sin(ang)*r]);}ribbon(pts,w,col,a);}
// FORGE_SHADER_V4: shared material families, no additional draw calls.
const shaderFamilies=Object.freeze({
 zmey:2,ivan:2,ivasyk:1,pike:6,snigur:6,fox:3,nesmiyanna:3,hare:3,
 goats:3,magpie:3,greywolf:3,mavka:4,duckhealer:4,ryaba:4,crayfish:5,
 bull:7,masha:2,sivka:8,frog:1,vovkulaka:0,mouse:0,ramrider:0,sirko:0,
 kolobok:0,hedgehog:0,kotsky:0,domovyk:0,mykyta:0,emelia:2,dereza:0,sumy_twins:8
});
function shaderStyle(hero,c,smoke){
 if(smoke)return 9;
 if(hero==='masha'&&c[1]>c[0]*1.17&&c[1]>c[2]*1.12)return 5;
 if(hero==='duckhealer'&&c[1]>c[0]*1.10&&c[1]>c[2]*1.12)return 4;
 return shaderFamilies[hero]??0;
}
function nativeDraw(T,scene,camera,renderer,commands=wolfFX,active=id===H){
 if(overlayFX)overlayFX.style.display='none';
 if(!active||!viewer){if(nativeFX)for(let b of nativeFX.batches)b.mesh.visible=false;return;}
 try{
  if(!nativeFX||nativeFX.scene!==scene){
   if(nativeFX)for(let b of nativeFX.batches){nativeFX.scene.remove(b.mesh);b.geometry.dispose();b.material.dispose();}
   const capacity=72000,batches=[false,true].map(smoke=>{
    const positions=new Float32Array(capacity*3),colors=new Float32Array(capacity*4),geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('fxColor',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage));
    geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(capacity*2),2).setUsage(T.DynamicDrawUsage));
    geometry.setAttribute('fxSurface',new T.BufferAttribute(new Float32Array(capacity*2),2).setUsage(T.DynamicDrawUsage));
    const material=new T.ShaderMaterial({uniforms:{fxTime:{value:0}},transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:smoke?T.NormalBlending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`attribute vec4 fxColor;attribute vec2 fxSurface;varying vec4 vColor;varying vec2 vRadial;varying vec2 vSurface;varying vec3 vWorld;
void main(){vColor=fxColor;vRadial=uv;vSurface=fxSurface;vWorld=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec4 vColor;
varying vec2 vRadial;
varying vec2 vSurface;
varying vec3 vWorld;
uniform float fxTime;
float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise21(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);}
void main(){
 float kind=vSurface.x,style=vSurface.y,t=fxTime;
 if(kind<0.5){gl_FragColor=vColor;return;}
 bool radial=kind<1.5||kind>2.5;
 vec2 uv=vRadial;
 float edge=radial?1.0-length(uv):1.0-abs(uv.y);
 if(edge<=0.0)discard;
 vec2 p=vWorld.xz+vWorld.y*vec2(.31,.67);
 float n=noise21(p*6.0+vec2(-t*1.6,t*.8));
 float fine=noise21(p*15.0+vec2(t*.3,-t*2.7));
 float phase=radial?length(uv)*17.0:p.x*15.0+p.y*11.0;
 float wave=.5+.5*sin(phase-t*12.0+n*4.0);
 float outer=smoothstep(0.0,.38,edge),inner=pow(edge,3.0);
 float pattern=1.0,hot=.3,emission=1.0;
 if(style>20.5){float edgeWave=pow(.5+.5*sin(uv.x*33.-t*22.+n*1.4),4.);pattern=.42+.58*edgeWave;hot=.90;emission=1.38;}
 else if(style>19.5){float needle=pow(.5+.5*sin(uv.x*28.-t*16.+fine*2.),3.);pattern=.55+.45*needle;hot=.70;emission=1.22;}
 else if(style>18.5){float ward=smoothstep(.15,.83,n*.65+wave*.35);pattern=.30+.70*ward;hot=.52;emission=1.26;}
 else if(style>17.5){float resin=smoothstep(.12,.85,n*.72+fine*.28);pattern=.38+.62*resin;hot=.26;emission=1.15;}
 else if(style>16.5){float speed=pow(.5+.5*sin(uv.x*26.-t*20.+n*2.),3.);pattern=.45+.55*speed;hot=.78;emission=1.42;}
 else if(style>15.5){float facet=abs(sin(p.x*17.+p.y*13.+fine*3.-t*10.));pattern=.22+.78*smoothstep(.35,.91,facet);hot=.82;emission=1.36;}
 else if(style>14.5){float claw=pow(.5+.5*sin(uv.x*22.-t*16.+n*4.),3.);pattern=.45+.55*claw;hot=.77;emission=1.36;}
 else if(style>13.5){float tendril=pow(.5+.5*sin(p.x*7.0+p.y*9.0+t*.9+n*6.0),2.0);pattern=.10+.90*smoothstep(.21,.80,n*.58+tendril*.42);hot=.10;emission=.88;}
 else if(style>12.5){float ribs=pow(.5+.5*sin((radial?length(uv):uv.x)*36.0-t*19.0),3.0);pattern=.42+.58*ribs;hot=.72;emission=1.30;}
 else if(style>11.5){float blade=pow(.5+.5*sin((radial?length(uv):uv.x)*22.0-t*12.0+n*2.0),4.0);pattern=.32+.68*blade;hot=.88;emission=1.46;}
 else if(style>10.5){float threads=pow(.5+.5*sin(p.x*12.0-p.y*8.0-t*9.0+n*5.0),3.0);pattern=.23+.77*threads;hot=.80;emission=1.35;}
 else if(style>9.5){float seam=abs(sin(p.x*12.0+p.y*7.0+n*6.0));pattern=.22+.78*smoothstep(.55,.95,seam);hot=.45;emission=1.15;}
 else if(style>8.5){pattern=smoothstep(.15,.83,n*.75+fine*.25);hot=0.;emission=.8;}
 else if(style>7.5){pattern=.2+.8*pow(wave,6.0);hot=.8;emission=1.4;}
 else if(style>6.5){pattern=.35+.65*smoothstep(.22,.72,n);hot=.12;emission=.85;}
 else if(style>5.5){float facets=abs(sin(p.x*24.0+p.y*10.0+n*2.0));pattern=.22+.78*smoothstep(.45,.95,facets);hot=.8;emission=1.25;}
 else if(style>4.5){pattern=.18+.82*smoothstep(.24,.68,n);hot=.12;emission=1.1;}
 else if(style>3.5){pattern=.4+.6*smoothstep(.24,.72,wave);hot=.35;emission=1.1;}
 else if(style>2.5){pattern=.25+.75*pow(wave,2.0);hot=.58;emission=1.3;}
 else if(style>1.5){pattern=.18+.82*smoothstep(.15,.8,n*.7+fine*.3);hot=.7;emission=1.4;}
 else if(style>0.5){pattern=.25+.75*smoothstep(.4,.83,wave);hot=.6;emission=1.3;}
 else{pattern=.52+.48*wave;hot=.5;emission=1.2;}
 if(kind>2.5){hot*=.18;emission=min(1.,emission);}
 float coverage=radial?outer*mix(.35,1.,edge):mix(.2,1.,outer);
 float alpha=vColor.a*coverage*mix(pattern,1.,inner*.65)*emission;
 vec3 colour=mix(vColor.rgb,vec3(1.),inner*hot*pattern);
 gl_FragColor=vec4(colour,clamp(alpha,0.,1.));
}`});
    const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=smoke?8:9;scene.add(mesh);return {smoke,positions,colors,geometry,material,mesh,n:0,capacity};
   });nativeFX={scene,batches};
  }
  camera.updateMatrixWorld?.(true);const view=[camera.position.x,camera.position.y,camera.position.z],cam=camera.matrixWorld.elements,cr=[cam[0],cam[1],cam[2]],cu=[cam[4],cam[5],cam[6]],cache=new Map();
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],rgb=col=>{if(!cache.has(col))cache.set(col,mvHex(col));return cache.get(col);};
  for(let b of nativeFX.batches){b.n=0;b.style=0;b.material.uniforms.fxTime.value=Number.isFinite(clock)?clock:0;}
  function vertex(b,p,c,a,x=0,y=0,kind=0){
   const i=b.n++,u=b.geometry.attributes.uv.array;
   b.positions.set(p,i*3);u[2*i]=x;u[2*i+1]=y;
   const surface=b.geometry.attributes.fxSurface.array;surface[2*i]=kind;surface[2*i+1]=b.style;
   b.colors[4*i]=c[0];b.colors[4*i+1]=c[1];b.colors[4*i+2]=c[2];b.colors[4*i+3]=clampAlpha(a);
  }
  function tri(b,p,q,r,c,a1,a2,a3){if(b.n+3>b.capacity)return;vertex(b,p,c,a1);vertex(b,q,c,a2);vertex(b,r,c,a3);}
  function quad(b,p,q,r,s,c,a1,a2,a3,a4){tri(b,p,q,r,c,a1,a2,a3);tri(b,p,r,s,c,a1,a3,a4);}
  function strip(b,o){let pts=o.pts,c=rgb(o.col),sides=pts.map((p,i)=>{let d=norm(sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)])),r=norm(cross(d,sub(view,p)));return Math.hypot(...r)<.01?cr:r;});
   for(let i=1;i<pts.length;i++){let a=pts[i-1],z=pts[i];if(Math.hypot(...sub(a,z))<.0001)continue;let ra=sides[i-1],rz=sides[i],fa=pts.length===2?1:Math.max(.05,Math.sin(Math.PI*(i-1)/(pts.length-1))**.35),fz=pts.length===2?1:Math.max(.05,Math.sin(Math.PI*i/(pts.length-1))**.35);
    for(let k of [-1,1]){let pa=add(a,mul(ra,k*o.w*fa)),pz=add(z,mul(rz,k*o.w*fz));if(b.n+6>b.capacity)continue;let u=(i-1)/(pts.length-1),v=i/(pts.length-1);
     vertex(b,a,c,o.a*fa,u,0,2);vertex(b,z,c,o.a*fz,v,0,2);vertex(b,pz,c,0,v,k,2);
     vertex(b,a,c,o.a*fa,u,0,2);vertex(b,pz,c,0,v,k,2);vertex(b,pa,c,0,u,k,2);}
   }
  }
  // Analytic radial coverage retains the soft edge at any zoom. Only six vertices
  // per disc instead of 216-360, leaving room in the same batches for hero trails.
  function radial(b,o,x,y,kind=1){
   if(b.n+6>b.capacity)return;
   const c=rgb(o.col),lo=sub(o.p,y),hi=add(o.p,y),a=sub(lo,x),d=add(lo,x),e=add(hi,x),g=sub(hi,x);
   vertex(b,a,c,o.a,-1,-1,kind);vertex(b,d,c,o.a,1,-1,kind);vertex(b,e,c,o.a,1,1,kind);
   vertex(b,a,c,o.a,-1,-1,kind);vertex(b,e,c,o.a,1,1,kind);vertex(b,g,c,o.a,-1,1,kind);
  }
  function disk(b,o){radial(b,o,mul(cr,o.r),mul(cu,o.r));}
  function ring(b,o){let c=rgb(o.col),at=(a,r)=>[o.p[0]+Math.cos(a)*r,o.p[1],o.p[2]+Math.sin(a)*r],n=Math.max(48,o.n);for(let i=0;i<n;i++){let a=i*2*Math.PI/n,z=(i+1)*2*Math.PI/n;quad(b,at(a,o.r),at(z,o.r),at(z,o.r+o.w),at(a,o.r+o.w),c,o.a,o.a,0,0);quad(b,at(a,o.r),at(a,Math.max(0,o.r-o.w)),at(z,Math.max(0,o.r-o.w)),at(z,o.r),c,o.a,0,0,o.a);}}
  function ground(b,o){radial(b,o,[o.rx,0,0],[0,0,o.rz],3);}
  for(let o of commands){let b=nativeFX.batches[o.smoke?1:0];b.style=o.parityV8??window.forgeTargetV5?.style(id,clip,o)??o.shaderV4??shaderStyle(id,rgb(o.col),!!o.smoke);if(o.kind==='ribbon')strip(b,o);else if(o.kind==='glow')disk(b,o);else if(o.kind==='ring')ring(b,o);else if(o.kind==='ground')ground(b,o);}
  let n=0,calls=0;
  for(let b of nativeFX.batches){
   b.geometry.setDrawRange(0,b.n);b.mesh.visible=b.n>0;
   if(!b.n)continue;
   for(const a of Object.values(b.geometry.attributes)){
    a.clearUpdateRanges?.();a.addUpdateRange?.(0,b.n*a.itemSize);a.needsUpdate=true;
   }
   n+=b.n;calls++;
  }
  const stat={renderer:'native-ribbon',commands:commands.length,vertices:n,drawCalls:calls,boxParticles:0,version:6};if(id===H)window.greyWolfFXStats=stat;else window.forgeSmoothFXStats={...stat,hero:id};
 }catch(err){if(nativeFX)for(let b of nativeFX.batches)b.mesh.visible=false;if(id===H)window.greyWolfFXStats={renderer:'error',boxParticles:0};else window.forgeSmoothFXStats={renderer:'error',hero:id};console.warn('Smooth FX',err);drawOverlay(commands,active);}
}
function drawOverlay(commands=wolfFX,active=id===H){
 // Smooth projected strokes/radial gradients for WebGL1 and Canvas fallback; never boxes.
 if(!active||!viewer){if(overlayFX)overlayFX.style.display='none';return;}
 let base=document.getElementById('cv'),parent=document.getElementById('viewport');if(!base||!parent)return;
 if(!overlayFX){overlayFX=document.createElement('canvas');overlayFX.id='greyWolfFXOverlay';Object.assign(overlayFX.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});parent.insertBefore(overlayFX,parent.querySelector('.overlay')||null);}
 overlayFX.style.display='block';let w=base.width,h=base.height;if(overlayFX.width!==w)overlayFX.width=w;if(overlayFX.height!==h)overlayFX.height=h;let ctx=overlayFX.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,w,h);
 let ya=viewer.yaw*Math.PI/180,pi=viewer.pitch*Math.PI/180,d=viewer.dist/viewer.zoom,t=viewer.target,eye=[t[0]+d*Math.cos(pi)*Math.sin(ya),t[1]+d*Math.sin(pi),t[2]+d*Math.cos(pi)*Math.cos(ya)],view=mvLookAt(eye,t,[0,1,0]),f=h/(2*Math.tan(.62/2));
 function proj(p){let a=vfxPoint(view,...p),depth=-a[2];return depth>.12?[w/2+a[0]*f/depth,h/2-a[1]*f/depth,depth]:null;}
 function stroke(pts,width,col,alpha){let ps=pts.map(proj);if(ps.length<2||ps.some(p=>!p))return;let px=Math.max(.6,width*f/ps[Math.floor(ps.length/2)][2]);ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=px*2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(ps[0][0],ps[0][1]);for(let p of ps.slice(1))ctx.lineTo(p[0],p[1]);ctx.stroke();}
 function taper(o){
  const ps=o.pts.map(proj),last=ps.length-1;
  if(ps.some(p=>!p))return;
  // Nested continuous silhouettes avoid bright seams between line segments.
  const edges=ps.map((p,i)=>{
   const a=ps[Math.max(0,i-1)],b=ps[Math.min(last,i+1)],dx=b[0]-a[0],dy=b[1]-a[1];
   const r=Math.max(.65,f*o.w/p[2])*Math.pow(Math.sin(Math.PI*i/last),.55)/(Math.hypot(dx,dy)||1);
   return [-dy*r,dx*r];
  });
  ctx.fillStyle=o.col;
  for(const [k,opacity] of [[1,.18],[.62,.31],[.28,.45]]){
   ctx.globalAlpha=o.a*opacity;ctx.beginPath();ctx.moveTo(ps[0][0],ps[0][1]);
   for(let i=1;i<=last;i++)ctx.lineTo(ps[i][0]+k*edges[i][0],ps[i][1]+k*edges[i][1]);
   for(let i=last-1;i>=0;i--)ctx.lineTo(ps[i][0]-k*edges[i][0],ps[i][1]-k*edges[i][1]);
   ctx.closePath();ctx.fill();
  }
 }
 ctx.save();for(let smoke of [true,false]){ctx.globalCompositeOperation=smoke?'source-over':'lighter';for(let o of commands){if(!!o.smoke!==smoke)continue;if(o.kind==='glow'){let p=proj(o.p);if(!p)continue;let r=Math.max(1,o.r*f/p[2]),g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,o.col);g.addColorStop(.42,o.col+'7a');g.addColorStop(.75,o.col+'15');g.addColorStop(1,o.col+'00');ctx.globalAlpha=o.a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.fill();}else if(o.kind==='ribbon'){if(o.detail)taper(o);else{stroke(o.pts,o.w,o.col,o.a*.28);stroke(o.pts,o.w*.44,o.col,o.a*.7);}}else if(o.kind==='ring'){let pts=Array.from({length:65},(_,i)=>{let a=i*Math.PI/32;return [o.p[0]+Math.cos(a)*o.r,o.p[1],o.p[2]+Math.sin(a)*o.r];});stroke(pts,o.w,o.col,o.a*.32);stroke(pts,o.w*.42,o.col,o.a*.76);}else if(o.kind==='ground'){let p=proj(o.p),a=proj([o.p[0]+o.rx,o.p[1],o.p[2]]),b=proj([o.p[0],o.p[1],o.p[2]+o.rz]);if(!p||!a||!b)continue;ctx.save();ctx.translate(p[0],p[1]);ctx.transform(a[0]-p[0],a[1]-p[1],b[0]-p[0],b[1]-p[1],0,0);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,o.col);g.addColorStop(.42,o.col+'7a');g.addColorStop(.75,o.col+'15');g.addColorStop(1,o.col+'00');ctx.globalAlpha=o.a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();}}}ctx.restore();let stat={renderer:'canvas-gradient',commands:commands.length,boxParticles:0,version:4};if(id===H)window.greyWolfFXStats=stat;else window.forgeSmoothFXStats={...stat,hero:id};
}
function art(t){
 wolfFX=[];particles=[];flash=0;const lite=typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches,root=socket('Root',[0,0,0]),x=root[0],z=root[2],boost=Math.min(1,stacks/16),now=roundTime;
 const darkTeal='#124952',aqua='#25bfae',whiteTeal='#baffed',dust='#73877e',violet='#9b6fc8';
 function streak(a,b,width,fade=1,col=green){if(fade<=.015)return;fxLine(a,b,width*fade,col,.42);fxLine(a,b,width*.38*fade,whiteTeal,.92);}
 function slash(a,b,w,f){if(f<=.02)return;fxLine(a,b,w*1.7*f,darkTeal,.30);fxLine(a,b,w*f,aqua,.76);fxLine(a,b,w*.25*f,whiteTeal,.98);}
 // Actual stack count controls pulse density; no constant ring or screen-filling aura.
 if(stacks&&clip!=='death'){
  const n=lite?4:7;
  for(let side of [-1,1])for(let i=0;i<n;i++){
   let f=(now*(.55+boost*1.35)+i/n)%1,g=Math.sin(Math.PI*f),q=socket(i%3?'Chest':'Rump',[side*(.29-.045*f),.06+.21*f,-.14+.24*f]),p=add(q,[side*.035*g,-.09*g,-.16*g]);
   streak(p,q,.019+.025*boost,g,deep);
   if(i%3===0&&boost>.15){let end=add(q,[side*.035,.07,.07]);fxLine(q,end,.018*g,green,.72);}
  }
 }
 if(clip==='attack'){
  let sample=sampleAttack(),h=sample.hit,v=V(),d=attackDuration(),life=Math.max(.095,Math.min(.21,d*.33)),ph=attackPhase(t);
  for(let i=1;i<sample.list.length;i++){
   const a=sample.list[i-1],b=sample.list[i],age=t-b.t;if(age<0||age>life||b.phase<.36||b.phase>.69)continue;
   const f=(1-age/life)**1.35,offsets=v?[-.046,0,.046]:[-.036,.036];
   for(let k of offsets){let p=add(a.pts[0],[k,0,k*.25]),q=add(b.pts[0],[k,0,k*.25]);slash(p,q,.065+.035*boost,f);}
   if(!lite&&i%2===0){const p=mix(a.pts[0],a.pts[1],.46),q=mix(b.pts[0],b.pts[1],.46);fxLine(p,q,.038*f,green,.52);}
  }
  if(h&&t>=h.time&&t<h.time+.34){
   const u=(t-h.time)/.34,f=1-u,at=h.point;
   // Bright contact core, claw fan (or opposed bite) and small flying fragments.
   if(u<.28){vfxP(at,.17*(1-u/.28),whiteTeal,.96,[.24*(1-u/.28),.19*(1-u/.28),.16]);}
   fxBurst(at,u,190,[whiteTeal,green,'#f8e4ae'],lite?10:21);
   for(let k=0;k<(v?3:2);k++){
    let off=(k-(v?1:.5))*.105,sign=v>=2?-1:1,aa=add(at,[off-.15*sign,-.22,.04]),bb=add(at,[off+.18*sign,.20,.01]);
    if(v===3)slash(add(at,[-.30,off*.65,-.04]),add(at,[.32,off*.65+.045,.045]),.064,f);else if(v)slash(aa,bb,.058,f);else{slash(add(at,[off,.15,.08]),add(at,[off*.55,-.06,-.035]),.050,f);slash(add(at,[off,-.17,.08]),add(at,[off*.55,-.055,-.035]),.040,f);}
   }
   const end=socket('Chest',[0,.18,.09]),n=lite?4:8;
   for(let k=0;k<n;k++){let p=E(C((u-k*.045)/.78)),q=E(C((u-k*.045-.17)/.78)),path=f=>add(mix(at,end,f),[.25*Math.sin(Math.PI*f)*Math.cos(k*2.4),.33*Math.sin(Math.PI*f),.07*Math.sin(Math.PI*f)*Math.sin(k*2.4)]);streak(path(q),path(p),.052,f,green);}
   if(u>.42&&u<.95){let r=.08+.21*wave((u-.42)/.53),p=socket('Chest',[0,.20,.13]);for(let k=0;k<6;k++){let a=k*Math.PI/3;streak(add(p,[Math.cos(a)*r,Math.sin(a)*r,0]),add(p,[Math.cos(a)*r*1.30,Math.sin(a)*r*1.30,.06]),.026,wave((u-.42)/.53),green);}}
   if(lastHit===attackIndex&&u>.15&&u<.95){const p=socket('Chest',[0,.17,.13]),q=wave((u-.15)/.80);glow(p,.19+.16*q,deep,.42*q);glow(p,.09+.07*q,mint,.80*q);for(let side of [-1,1]){const e=socket('Chest',[side*.27,.10,-.04]);ribbon([e,add(e,[side*.03,.08,.04]),p],.028,green,.72*q);}}
   flash=.09*f;
  }
 }
 if(clip==='cast'&&mode==='leap'&&leapOK()){
  const f=leapCurve(t),base=leapTravel();
  if(t>.12&&t<TAKEOFF+.10){let charge=lag(t,.12,.42);for(let side of [-1,1])for(let k=0;k<5;k++){let p=socket('H'+(side<0?'L':'R')+'Paw',[0,0,.03]),a=k*1.256;let q=add(p,[Math.cos(a)*(.18+.21*charge),.04,Math.sin(a)*(.18+.21*charge)]);streak(q,add(p,[0,.04,0]),.038,charge,green);}}
  if(t>TAKEOFF&&t<LAND+.16){
   let begin=Math.max(TAKEOFF,t-.23),end=Math.min(LAND,t),fade=C((LAND+.16-t)/.16);
   if(end>begin)for(let side of [-1,1]){let pts=Array.from({length:24},(_,i)=>{let u=i/23,f=leapCurve(mix(begin,end,u));return [side*(.21+.065*Math.sin(Math.PI*u)),.48+f.y+.035*Math.sin(u*6),f.z-.42];});ribbon(pts,.16,deep,.43*fade);ribbon(pts,.078,green,.80*fade);ribbon(pts,.023,mint,.88*fade);}
   let tail=Math.max(0,t-.22),n=lite?9:17;
   for(let k=0;k<n;k++){let ta=t-(t-tail)*k/n,tb=t-(t-tail)*(k+1)/n;if(ta<TAKEOFF||tb>LAND)continue;let a=leapCurve(Math.min(LAND,ta)),b=leapCurve(Math.max(TAKEOFF,tb)),fade=(1-k/n)*C((LAND+.16-t)/.16);
    for(let side of [-1,1]){let p=[side*.22,.47+a.y,a.z-.41],q=[side*.22,.47+b.y,b.z-.41];slash(p,q,.092,fade);if(!lite)streak(add(p,[side*.12,.10,0]),add(q,[side*.12,.10,0]),.045,fade,deep);}
   }
   for(let k=0;k<(lite?5:12);k++){let u=(t*4+k*.21)%1,a=k*2.399,p=[Math.cos(a)*.23,.40+f.y+Math.sin(a)*.14,f.z-.20-u*.5];streak(p,add(p,[0,-.05,-.21]),.033,1-u,dust);}
  }
  let elapsed=t-LAND;
  if(elapsed>=0&&elapsed<.53){
   let u=elapsed/.53,fade=1-u,r=.24+1.10*E(u);
   band(x,z+.20,.043,r,.115*fade,deep,.38,lite?20:36);band(x,z+.20,.059,r,.038*fade,green,.85,lite?20:36);
   for(let k=0;k<(lite?8:16);k++){let a=k*2.399+u*.14,rr=r*(.78+.22*Math.sin(k*3)**2),p=[x+Math.cos(a)*rr,.06,z+.20+Math.sin(a)*rr];streak(p,add(p,[Math.cos(a)*.12,.08+.29*fade,Math.sin(a)*.12]),.052,fade,k%3?green:dust);}
   fxBurst([x,.11,z+.55],u,210,[whiteTeal,green,dust],lite?10:20);
   if(elapsed<.24){let f=1-elapsed/.24,at=[0,.71,dist()-.19];for(let side of [-1,1])slash(add(at,[side*.34,-.16,-.05]),add(at,[-side*.13,.26,0]),.088,f);}
  }
 }
 // Debuff indicator is intentionally amber, distinct from green power gain.
 const disarm=(clip==='cast'&&mode==='leap'&&leapOK()&&t>=LAND&&t<LAND+3)||(now<lastDisarm+3&&clip==='attack');
 if(training.enabled&&disarm){
  const tz=dist(),y=1.89+.035*Math.sin(now*5);for(let side of [-1,1]){fxLine([side*.20,y+.18,tz],[side*.045,y+.025,tz],.065,'#f1bb74',.92);fxLine([-side*.045,y-.055,tz],[-side*.18,y-.18,tz],.055,'#b46e3d',.65);}
  for(let k=0;k<3;k++){let u=(now*1.4+k/3)%1,a=k*2.094;let p=[Math.cos(a)*.36,.18+.57*u,tz+Math.sin(a)*.32];fxLine(p,add(p,[0,.10,0]),.028*Math.sin(Math.PI*u),'#c4a26b',.40);}
 }
 const age=pactAge(t);
 if(star===3&&age>=0&&age<1.65&&clip!=='death'){
  // GREYWOLF_DARK_PACT_R6: a compressed shadow shroud, then successive
  // radial pressure fronts. Visual pulses only: preserve the .55s damage event.
  const ink='#10091d',night='#261437',purple='#8246bc',edge='#c48bf0',core='#f1d9ff';
  const chest=socket('Chest',[0,.12,0]),center=[x,.56,z],radius=1.70;
  if(age<.55){
   const u=C(age/.55),pull=1-E(u),charge=.25+.75*E(u);
   glow(chest,.34+.27*charge,ink,.67*charge,true);
   glow(chest,.17+.13*charge,purple,.55*charge);
   glow(chest,.09+.05*charge,core,.64*charge);
   for(let k=0;k<(lite?5:8);k++){
    const a=k*2.39996+age*4.2,rr=.27+.70*pull;
    const p=[x+Math.cos(a)*rr,.22+.38*(.5+.5*Math.sin(k*2.1))*pull,z+Math.sin(a)*rr];
    glow(p,.26+.10*pull,night,.43*charge,true);
    const pts=Array.from({length:15},(_,j)=>{let v=j/14,h=a+v*1.35,r=rr*(1-v)+.10*v;return [mix(x,chest[0],v)+Math.cos(h)*r,mix(p[1],chest[1],v)+.12*Math.sin(Math.PI*v),mix(z,chest[2],v)+Math.sin(h)*r];});
    ribbon(pts,.065,night,.48*charge);ribbon(pts,.020,purple,.72*charge);
   }
  }else{
   const elapsed=age-.55,u=C(elapsed/1.10),fade=(1-u)**1.5;
   // Overlapping rolling cloud fronts, each born at the caster, not at the target.
   for(let k=0;k<(lite?6:9);k++){
    let a=k*2.39996+elapsed*.8,rr=.28+1.00*E(C(elapsed/.46)),h=.19+.26*Math.sin(Math.PI*u);
    glow([x+Math.cos(a)*rr,h+.10*Math.sin(k*2.1),z+Math.sin(a)*rr],.32+.20*E(u),ink,.54*fade,true);
   }
   for(let k=0;k<5;k++){
    const p=elapsed-k*.105;if(p<0||p>=.31)continue;
    const v=p/.31,f=(1-v)**1.35,r=.18+(radius-.18)*E(v);
    // Closed, irregular, lifted wavefront instead of a thin ground marker.
    const pts=Array.from({length:65},(_,j)=>{let a=j*Math.PI/32,rr=r*(1-.055*(.5+.5*Math.sin(a*7+k*1.7)));return [x+Math.cos(a)*rr,.13+.20*Math.sin(Math.PI*v)+.075*(.5+.5*Math.sin(a*5+k)),z+Math.sin(a)*rr];});
    ribbon(pts,.16*f,night,.58*f);ribbon(pts,.052*f,purple,.83*f);
    if(!lite||k%2===0)ribbon(pts,.014*f,edge,.76*f);
   }
   if(elapsed<.24){const f=1-elapsed/.24;glow(center,.52*f,purple,.58*f);glow(chest,.21*f,core,.90*f);}
   for(let k=0;k<(lite?4:7);k++){
    const a=k*2.39996+u,rr=.20+1.05*E(u),p=[x+Math.cos(a)*rr,.35+.55*u,z+Math.sin(a)*rr];
    ribbon([p,add(p,[.07,.12,.02]),add(p,[Math.cos(a)*.10,.28,Math.sin(a)*.10])],.025*fade,edge,.64*fade);
   }
   if(training.enabled&&Math.hypot(x,dist()-z)<=radius&&elapsed<.30){
    const f=1-elapsed/.30,p=[0,.73,dist()];glow(p,.29,night,.42*f,true);glow(p,.14,edge,.73*f);
   }
   flash=.07*fade;
  }
 }
}
function dummy(out){
 let z=dist(),h=contact(),active=h&&clock>=h.time&&clock<h.time+.20,disarm=clip==='cast'&&mode==='leap'&&h&&clock>=h.time&&clock<h.time+3;
 let push=(p,s,col,em=0)=>out.push({p,s:Math.max(...s),scale:s,col,em});
 for(let k of [-1,1]){push([k*.125,.22,z],[.20,.44,.23],'#625044');push([k*.31,.83,z],[.17,.44,.21],disarm?'#665b53':'#926c53');}
 push([0,.76,z],[.52,.60,.39],active?'#ce9e71':'#815b51');push([0,1.19,z],[.34,.34,.33],'#b79b80');push([0,.82,z-.208],[.28,.25,.05],'#b58b52');if(!disarm&&!(clip==='attack'&&roundTime<lastDisarm+3))push([.42,.84,z],[.08,.50,.08],'#bcb3a3');else push([.48,.08,z+.12],[.45,.055,.08],'#9c978e');
}
function reference(){
 let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(0,true);
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="780" height="300"><rect width="780" height="300" fill="#141e25"/><text x="390" y="24" font-size="16" fill="#bcdfd5" text-anchor="middle">Сірий Вовк · '+star+'★</text>';
 const vs=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],fs=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];
 for(let k=0;k<3;k++){let a=[37,90,160][k]*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cx=130+k*260,faces=[],project=p=>[cx+82*(p[0]*ca-p[2]*sa),238-82*(p[1]+.14*(p[0]*sa+p[2]*ca)),p[0]*sa+p[2]*ca+.14*p[1]];
  for(let p of parts){if(star<p.st[0]||star>p.st[1])continue;let m=viewer.W[viewer.jidx[p.j]],v=vs.map(q=>project(vfxPoint(m,...q.map((x,i)=>p.c[i]+x*p.s[i]/2))));for(let [ix,n] of fs){let x=m[0]*n[0]+m[4]*n[1]+m[8]*n[2],y=m[1]*n[0]+m[5]*n[1]+m[9]*n[2],z=m[2]*n[0]+m[6]*n[1]+m[10]*n[2];if(x*sa+z*ca+.14*y<0)continue;let sh=.70+.30*Math.max(0,y)+.13*Math.max(0,z),c='rgb('+mvHex(p.col).map(v=>Math.round(clamp(v*sh,0,1)*255)).join(',')+')';faces.push({d:ix.reduce((s,i)=>s+v[i][2],0)/4,svg:'<polygon points="'+ix.map(i=>v[i].slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ')+'" fill="'+c+'" stroke="'+c+'" stroke-width=".25"/>'});}}
  svg+=faces.sort((a,b)=>a.d-b.d).map(f=>f.svg).join('')+'<text x="'+cx+'" y="280" fill="#9eb4b6" font-size="13" text-anchor="middle">'+['3/4','Збоку','Ззаду'][k]+'</text>';
 }
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>');}finally{viewer.W=W;viewer.pose=P;}
}
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#17232b"/></svg>');
const pu=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return pu.call(this,dt);};
const pp=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else pp(t);};
// Do not speculatively mutate the next attack duration while interpolating a bridge.
const pBridge=forgeBridge;forgeBridge=function(d){return id===H&&clip==='attack'?attackBridge():pBridge(d);};
const pSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){if(id===H&&clip==='attack'&&repeat&&t>d){pose(d);return;}return pSample(t,d,repeat);};
const pe=effects;effects=function(dt){if(id===H){tick(dt,clock);art(clock);}else pe(dt);};
const pd=clipDuration;clipDuration=function(){return id===H?D():pd();};
const pdi=trainingDistance;trainingDistance=function(){return id===H?dist():pdi();};
const pc=trainingContact;trainingContact=function(){if(id===H){training.contact=contact();return training.contact;}return pc();};
const ps=sceneParticles;sceneParticles=function(){if(id!==H)return ps();let out=[];if(training.enabled&&['idle','attack','cast'].includes(clip))dummy(out);return out;};
const pcam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),fit=training.enabled&&['attack','cast','idle'].includes(clip);viewer.target=[0,.95,fit?dist()*.42:0];viewer.dist=(fit?5.8+dist()*.72:5.7)*Math.max(1,.90/(rect.width/Math.max(1,rect.height)));}return pcam(dt);};
const pst=syncTraining;syncTraining=function(){if(id!==H)return pst();for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}let h=contact(),active=h&&clock>=h.time,el=$('#trainingStatus'),s=stats(),msg=clip==='attack'?names[V()]+' · '+(h?(active?'КОНТАКТ':'ЗАМАХ'):'ПРОМАХ'):clip==='cast'?(mode==='pact'?'DARK PACT · '+(pactAge(clock)<.55?'НАКОПИЧЕННЯ':'ОЧИЩЕННЯ'):h?(active?(clock<h.time+3?'РОЗЗБРОЄНО · '+Math.max(0,h.time+3-clock).toFixed(1)+' с':'ЕФЕКТ ЗАВЕРШЕНО'):'СТРИБОК'):'ПОЗА ДАЛЬНІСТЮ'):'P · '+stacks+' стаків';
 $('#dummyDistance').min='1.35';$('#dummyDistance').value=dist();$('#dummyValue').textContent=dist().toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));if(el.textContent!==msg)el.textContent=msg;el.hidden=!training.enabled;el.style.color=active?mint:'#e4b96c';
 let l=$('#greyWolfStatus'),txt='Стаки '+s.stacks+' · ATK '+s.atk+' · AS '+s.as.toFixed(2)+'/с · HP '+s.hp+' · негативний ефект '+(s.debuff?'активний':'відсутній')+(star===3?' · Dark Pact через '+Math.max(0,s.nextPact-s.roundTime).toFixed(1)+' с · спрацювань '+s.pacts+' · маг. шкода '+s.damageDone:'');if(l&&l.textContent!==txt)l.textContent=txt;
};
const pi=renderInfo;renderInfo=function(){pi();if(id!==H)return;if(rankState!==star)reset();let src=reference();$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Ракурси поточної моделі, обрана зірка.';let lab=document.createElement('div');lab.innerHTML='<hr><strong>Стенд Essence Shift / Dark Pact</strong><div class="controls"><button data-w="attack">Автоатака</button><button data-w="leap">Стрибок</button><button data-w="pact">Dark Pact ★3</button><button data-w="debuff">Накласти дебаф</button><button data-w="reset">Новий раунд</button></div><p class="hint" id="greyWolfStatus"></p>';$('#abilities').append(lab);
 lab.querySelector('[data-w=pact]').disabled=star!==3;for(let b of lab.querySelectorAll('button'))b.onclick=()=>{let k=b.dataset.w;if(k==='attack')setClip('attack');else if(k==='leap')setClip('cast');else if(k==='pact'&&star===3){reset();roundTime=6.4;debuff=true;requestPact=true;training.preset='near';setClip('cast');}else if(k==='debuff'){debuff=true;syncTraining();}else if(k==='reset'){reset();setClip('idle');}};syncTraining();};
const pl=load;load=function(n){if(n===H){mode='leap';requestPact=false;reset();}pl(n);if(n===H){rankState=star;hp=data.hp[star-1];viewer._forgeCamera=null;state.yaw=38;state.pitch=14;}};
const pcl=setClip;setClip=function(c){if(id===H){mode=c==='cast'&&requestPact?'pact':'leap';requestPact=false;contactCache=null;if(c==='cast'||c==='attack'){training.enabled=true;state.yaw=57;viewer._forgeCamera=null;}if(c==='attack')attackKey='';if(c==='cast'){leapSerial++;lastLeaptTime=-1;}}pcl(c);};
window.greyWolfQA={variant:V,variantNames:names.slice(),lastHit:()=>lastHit,fxCommands:()=>wolfFX.slice(),model:MODELS[H],pose,contact,art,reference,stats,reset,attackPoints,sampleAttack,leapTravel,mode:()=>mode,tick,attackDuration,attackPhase,phaseTime,attackBridge,leapCurve};
// Existing installed Three.js hook is chained; old heroes retain their original draw.
/* FORGE_SMOOTH_VFX_V1 — shared migration; physical props stay in the model pool */
let commonFX=[],commonSolid=0;
const fxColor=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:typeof c==='string'&&/^#[0-9a-f]{3}$/i.test(c)?'#'+c.slice(1).split('').map(v=>v+v).join(''):'#d4e5e3';
const physical=p=>{p.forgeSolid=true;return p;};
// Function declarations in the studio are global; original descriptors remain available for hit detection.
const sharedLine=globalThis.fxLine,sharedRing=globalThis.fxRing,sharedP=globalThis.vfxP;
if(typeof sharedP==='function')globalThis.vfxP=function(...args){const n=particles.length;let result=sharedP.apply(this,args);for(let i=n;i<particles.length;i++)particles[i].forgeFx=true;return result;};
if(typeof sharedLine==='function')globalThis.fxLine=function(a,b,w,col,em=1){let n=particles.length;let result=sharedLine.apply(this,arguments);for(let i=n;i<particles.length;i++)particles[i].forgeTrail=true;return result;};
if(typeof sharedRing==='function')globalThis.fxRing=function(x,z,y,r,w,col,em=1){let n=particles.length;let result=sharedRing.apply(this,arguments);for(let i=n;i<particles.length;i++){particles[i].forgeFx=true;particles[i].forgeRingMember=true;if(i===n)particles[i].forgeRing={p:[x,y,z],r,w,col,em};}return result;};
// Preserve physical pie layers, not its magical trail.
if(typeof mashaPieV5==='function'){const prev=mashaPieV5;mashaPieV5=function(...args){let n=particles.length,r=prev.apply(this,args);for(let i=n;i<Math.min(n+18,particles.length);i++)physical(particles[i]);return r;};}
const markFirst=(items,n)=>{for(let i=0;i<Math.min(n,items.length);i++)physical(items[i]);return items;};
// Only discard the original floor markers in the training builders. Body geometry,
// motion, damage tints, impact bursts and status indicators stay in their own pass.
const guide=p=>{
 const [x,y,z]=p.scale;
 return (p.p[1]===.04&&x===.13&&y===.045&&z===.13)||
        (p.p[1]===.025&&p.col==='#71806f'&&y===.035)||
        (p.p[1]===.028&&p.col==='#9caa92'&&y===.036);
};
const td=dragonTrainingVisuals;dragonTrainingVisuals=function(){return td().filter(p=>!guide(p)).map(physical);};
const tv=trainingVisuals;trainingVisuals=function(){let out=tv();if(!trainingVisible()||id==='zmey')return out;return markFirst(out.filter(p=>!guide(p)),dummyBoxes(trainingDistance()).length);};
const mt=mashaTrainingVisuals;mashaTrainingVisuals=function(){return mt().map(physical);};
const dtv=duckTrainingVisuals;duckTrainingVisuals=function(){
 const out=dtv();if(clip!=='cast')return out;
 return out.filter(p=>!(p.p[1]===.035&&p.s===.085&&p.scale[1]===.025)).map(physical);
};
const smoothSource=sceneParticles;
const oldScale=forgeScaleParticle;forgeScaleParticle=function(p,k){let r=oldScale(p,k);if(r.forgeRing)r.forgeRing={...r.forgeRing,w:r.forgeRing.w*k,em:r.forgeRing.em*k};return r;};
// Per-archetype art tuning: preserve original emission timing, hue and gameplay targeting.
const profiles={zmey:[1.28,1.15],vovkulaka:[.90,.98],mouse:[.78,.92],hare:[.90,1.04],frog:[1.16,1.05],crayfish:[.90,1.04],goats:[.88,.85],bull:[1.10,1.08],fox:[1.18,.92],ramrider:[.90,.92],sirko:[.92,.93],ivasyk:[1.08,.91],kolobok:[1.0,1.07],duckhealer:[1.17,.97],masha:[1.14,1.0],hedgehog:[.85,.94],magpie:[1,1],ryaba:[1.04,1.08],kotsky:[1.13,.91]};
function convert(p,out){
 // Retain the continuous shock and healing wreath, omit their old dotted accents.
 if(id==='masha'&&clip==='cast'&&p.p[1]===.045&&(p.col==='#bd79d9'||p.col==='#d99a55'))return;
 if(id==='duckhealer'&&clip==='cast'&&p.forgeTrail&&Math.abs(p.p[1]-.0625)<1e-6&&(p.col==='#a1ff60'||p.col==='#72ed40'))return;
 if(id==='duckhealer'&&p.forgeTrail&&p.p[1]===.078&&p.col==='#64ed37')return;
 let col=fxColor(p.col),s=(p.scale||[p.s,p.s,p.s]).map(x=>Math.max(.001,Math.abs(Number(x)||0))),em=Number.isFinite(p.em)?p.em:1,m=fxMat(p),alpha=clamp(p.mashaAlpha??(em===0?.68:.27+.65*Math.min(1,em)),0,1),l=Math.max(...s),small=Math.min(...s),mid=s.slice().sort((a,b)=>a-b)[1],dark=mvHex(col).reduce((a,b)=>a+b,0)/3<.26;
 const profile=profiles[id]||[1,1];const push=o=>{o.a=clamp(o.a*profile[1],0,1);if(o.kind==='glow')o.r*=profile[0];if(o.kind==='ribbon')o.w*=Math.sqrt(profile[0]);if(o.a>.008)out.push(o);};
 if(p.forgeRingMember){if(p.forgeRing){let r=p.forgeRing;push({kind:'ring',p:r.p,r:r.r,w:Math.max(.013,r.w*1.35),col:fxColor(r.col),a:clamp(.38+.45*r.em,0,1),n:56});}return;}
 if(p.mashaShape==='ring'){let pts=Array.from({length:49},(_,i)=>{let a=i*Math.PI/24;return vfxPoint(m,Math.cos(a)*s[0]*.45,Math.sin(a)*s[1]*.45,0);});push({kind:'ribbon',pts,w:Math.max(.013,s[2]*.42),col,a:alpha});return;}
 if(p.p[1]<.23&&s[1]<Math.min(s[0],s[2])*.34&&(!p.rot||Math.abs(m[5])>.85)){push({kind:'ground',p:p.p,rx:s[0]*.68,rz:s[2]*.68,col,a:alpha*.77,smoke:dark||em===0});return;}
 if(p.forgeTrail||l>mid*2.15){
  let k=s.indexOf(l),v=[0,0,0];v[k]=l*.53;let a=vfxPoint(m,...v.map(x=>-x)),b=vfxPoint(m,...v),w=Math.max(.006,mid*.72);
  push({kind:'ribbon',pts:[a,b],w,col,a:alpha*.86,smoke:dark||em===0});if(!dark&&em>.45)push({kind:'ribbon',pts:[a,b],w:w*.28,col,a:alpha*.84});return;
 }
 // Real radial gradient sprites: even square source descriptors cannot create square pixels.
 const r=l*(p.mashaShape==='orb'?.76:.68),smoke=dark||em===0||em<.16;push({kind:'glow',p:p.p,r,col,a:alpha*(smoke?.78:.90),smoke});if(!smoke&&em>.75&&l>.065)push({kind:'glow',p:p.p,r:r*.31,col:'#fff6dc',a:alpha*.48});
}
function captureSmooth(){
 let all=id==='kotsky'&&window.kotskyR25QA&&clip!=='death'?window.kotskyR25QA.physical():id==='masha'&&window.mashaR1QA&&clip!=='death'?window.mashaR1QA.scene():id==='ivasyk'&&window.ivasykR1QA&&clip!=='death'?window.ivasykR1QA.scene():id==='tsarevich'&&window.tsarevichQA&&clip!=='death'?window.tsarevichQA.scene():id==='humpback'&&window.humpbackQA&&clip!=='death'?window.humpbackQA.scene():id==='silverhoof'&&window.silverhoofQA&&clip!=='death'?window.silverhoofQA.scene():id==='sumy_twins'&&window.sumyTwinsQA&&clip!=='death'?window.sumyTwinsQA.scene():id==='dereza'&&window.derezaQA&&clip!=='death'?window.derezaQA.scene():id==='snigur'&&window.snigurQA&&clip!=='death'?window.snigurQA.scene():id==='sivka'&&window.sivkaQA&&clip!=='death'?window.sivkaQA.scene():id==='ivan'&&window.ivanQA?window.ivanQA.scene():id==='pike'&&window.pikeQA?window.pikeQA.scene():id==='mavka'&&window.mavkaQA?window.mavkaQA.scene():smoothSource(),solid=[],out=[],isWolf=id===H;
 let resinWash=false;
 for(let p of all){
  // Summon parts, enemy bodies and health bars are physical scene objects, never VFX.
  if(window.forgeTargetV5?.omit(id,clip,p))continue;
  if(p.forgeSolid||isWolf){solid.push(p);continue;}
  if(p.art||p.sirkoLegacy||(id==='ivasyk'&&p.waterFX&&backend==='three'))continue;
  if(id==='fox'&&!training.enabled&&p.col==='#7031a4'&&p.s===.15){solid.push(physical(p));continue;}
  // Keep the moving resin meniscus. Replace the 24 stationary radius dashes
  // with one soft wash at the authored radius while the pool spreads.
  if(id==='bull'&&clip==='cast'&&p.forgeTrail&&p.p[1]===.035&&p.col==='#d99b55'){
   if(!resinWash){
    const {goal,radius}=bullResinTiming();
    out.push({kind:'ground',p:[0,.035,goal],rx:radius,rz:radius,col:p.col,a:.16});
    resinWash=true;
   }
   continue;
  }
  convert(p,out);
 }
 // Join matching contiguous streaks into continuous curved strips; never replace the source hitboxes.
 const joined=[],bins=new Map(),key=(p,c,w,sm)=>c+'/'+Math.round(w*1000)+'/'+!!sm+'/'+p.map(v=>Math.round(v*1000)).join(',');
 for(let o of out){if(o.kind!=='ribbon'||o.pts.length!==2){joined.push(o);continue;}let k=key(o.pts[0],o.col,o.w,o.smoke),prev=bins.get(k);
  if(prev&&prev.pts.length<96&&Math.abs(prev.a-o.a)<.12){bins.delete(k);prev.pts.push(o.pts[1]);prev.a=(prev.a+o.a)*.5;bins.set(key(o.pts[1],o.col,o.w,o.smoke),prev);}
  else{joined.push(o);bins.set(key(o.pts[1],o.col,o.w,o.smoke),o);}
 }
 if(id==='mavka'&&window.mavkaQA)joined.push(...window.mavkaQA.commands());if(id==='mykyta'&&window.mykytaQA)joined.push(...window.mykytaQA.commands());if(id==='emelia'&&window.emeliaQA){joined.push(...window.emeliaQA.commands());solid.push(...window.emeliaQA.props());}if(id==='pike'&&window.pikeQA)joined.push(...window.pikeQA.commands());if(id==='ivan'&&window.ivanQA)joined.push(...window.ivanQA.commands());commonSolid=solid.length;
 // Build a fresh draw list, even when scrub/QA captures the same pose twice.
 // Native Magpie keeps its independent base pass. Wolf owns a reusable source array.
 if(id==='kotsky'&&window.kotskyR25QA&&clip!=='death')joined.push(...window.kotskyR25QA.ambient());
 const base=isWolf?wolfFX:joined;
 const source=id==='magpie'&&prevNative?.sample?prevNative.sample(clock):base;
 const detail=window.forgeVfxV2?.sample(source);
 commonFX=detail?.length?base.concat(detail):base;
 window.forgeSmoothFXAudit={hero:id,source:all.length,physical:solid.length,commands:commonFX.length,boxEffects:0,kindCounts:commonFX.reduce((o,p)=>(o[p.kind]=(o[p.kind]||0)+1,o),{})};
 return solid;
}
sceneParticles=captureSmooth;
window.forgeSmoothQA={capture:captureSmooth,commands:()=>commonFX.slice(),convert,roster:()=>Object.entries(info).map(([id,v])=>({id,name:v.name})),audit:()=>window.forgeSmoothFXAudit};
const prevNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){prevNative?.(T,scene,camera,renderer);nativeDraw(T,scene,camera,renderer,commonFX,true);};
const prevGLRender=DomViewer.prototype.render;DomViewer.prototype.render=function(){let v=prevGLRender.apply(this,arguments);if(backend!=='three')drawOverlay(commonFX,true);return v;};
const prevSoftRender=SoftViewer.prototype.render;SoftViewer.prototype.render=function(){let v=prevSoftRender.apply(this,arguments);if(backend!=='three')drawOverlay(commonFX,true);return v;};
// Keep the initial Masha framing. The generic frame loop otherwise targets
// the tall-rig height (3.15 / 3.60) even after the camera settles.
const legacyCamera=forgeCamera;
forgeCamera=function(dt){
 if(id==='masha')viewer.target=training.enabled?[0,1.05,trainingDistance()*.40]:[0,1.08,0];
 return legacyCamera(dt);
};
const cat=renderCatalog;renderCatalog=function(){cat();let a=document.querySelector('[data-id="'+H+'"] .avatar');if(a)a.textContent='СВ';};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


/* CRAYFISH_SANDKING_V5 — low broad crayfish abdomen, articulated tail attacks + Burrowstrike */
(function sandKingCrayfish(){
'use strict';
const H='crayfish',model=MODELS[H],data=info[H],legacyPose=crayPose,legacyIK=crayFootIK;
const E=x=>forgeEase(clamp(x,0,1)),C=x=>clamp(x,0,1),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),wave=x=>Math.sin(Math.PI*C(x))**2;
const N=10,L=.235,tailNames=Array.from({length:N},(_,i)=>'Tail'+i);
model.parts=model.parts.filter(p=>!/^Tail\d+$|^Fan$/.test(p.j));
model.joints=model.joints.filter(j=>!/^Tail\d+$|^Fan$/.test(j.n));
for(let i=0;i<N;i++){const j=tailNames[i];model.joints.push({n:j,p:i?tailNames[i-1]:'Body',t:i?[0,0,-L]:[0,-.015,-.58],q:[0,0,0,1],br:[0,0,0]});}
model.joints.push({n:'Fan',p:tailNames[N-1],t:[0,0,-L],q:[0,0,0,1],br:[0,0,0]});
function B(j,c,s,col,st=[1,3],em=0){model.parts.push({n:'sandking_'+j+'_'+model.parts.length,j,c,s,col,st,em});}
const shades=['#783829','#98472e','#b65d36','#d28244','#e8ae63'];
// Overlapping tapered carapace plates, articulated pale ventral ridges, recognizable crayfish tail fan.
for(let i=0;i<N;i++){let j=tailNames[i],f=i/(N-1),w=.53-.29*f,h=.19-.095*f;
 for(let a=0;a<8;a++)for(let z=0;z<3;z++){let an=a*Math.PI/4,xx=Math.cos(an)*w*.67,yy=Math.sin(an)*h*.66,sw=.13-.064*f,sh=.115-.045*f;
  B(j,[xx,yy,-.035-z*.071],[sw*1.35,sh,.080],Math.sin(an)>.1?shades[2+(a+z)%2]:Math.sin(an)<-.4?shades[0]:shades[1]);}
 B(j,[0,0,-.117],[w*1.17,h*1.25,L+.035],shades[0]);B(j,[0,h*.68,-.085],[w*1.35,.055,.14],shades[3]);
 for(let side of [-1,1]){B(j,[side*w*.83,-.025,-.105],[.095,.115,.13],shades[1]);B(j,[side*w*.68,h*.55,-.14],[.074,.045,.09],shades[4],[2,3]);if(i>2)B(j,[side*w*.76,h*.46,-.12],[.033,.026,.08],'#a5e665',[3,3],.38);}
}
// Five broad, flat overlapping uropod/telson lobes; no pointed stinger.
for(let l=-2;l<=2;l++)for(let k=0;k<5;k++){let u=k/4,x=l*(.085+.059*u),z=-.035-.066*k+Math.abs(l)*.025;B('Fan',[x,.012,z],[.14+.025*u,.065,.09],k===4?'#dca460':l%2?'#a95334':'#c87943');B('Fan',[x,.051,z],[.085,.024,.075],'#e0a254');}
Object.assign(data,{q:'Підземний прорив (Burrowstrike)',qt:'Заривається, проривається крізь ворогів на лінії та підкидає їх. Магічна шкода 1.8 ATK × сила заклять, оглушення 1.1/1.3/1.5 с; накладає їдку отруту. Прототип дальності 5.2 сценічних одиниць.',p:'Їдка отрута (Caustic Finale)',pt:'Успішна автоатака або Q позначає ціль на 3.5 с; повторне влучання оновлює тривалість. Позначена ціль має −15/20/25% швидкості атаки. При смерті — магічний вибух 1.2 ATK у радіусі 1 клітини, без рекурсивних вибухів.',e2:'Посилює сповільнення й оглушення прориву.',e3:'Епіцентр: три сейсмічні імпульси після виходу з землі; кожен 0.45 ATK магічної шкоди, радіус 2 клітини. Не накладають повторно отруту.',notes:'Sand King V5 · Рак із коротким широким 10-сегментним черевцем і плоским віялом, ліва клешня → права клешня → хвіст, 8 опорних лап, підземний рух, Caustic Finale та Епіцентр. Числа прототипні; існуючі базові характеристики, клас, ціна та ID збережені. Стенд демонструє події, не є повним рушієм автобою.'});
model.meta={...(model.meta||{}),id:H,archetype:'Sand King (Underlords) + Epicenter (Chees ★3)',version:'sandking-v5',tailSegments:N,tailLinkLength:L,attackCycle:['ClawL','ClawR','Fan'],skills:{q:{id:'burrowstrike',damageATK:1.8,stun:[1.1,1.3,1.5],rangePreview:5.2,poison:true},p:{id:'caustic_finale',duration:3.5,attackSpeedReduction:[.15,.20,.25],deathDamageATK:1.2,radiusCells:1,recursive:false},star3:{id:'epicenter',pulses:3,damageATK:.45,radiusCells:2,poison:false}}};
let cache=null,deathDemo=false,deathRequest=false,poisonMark=null;
const V=()=>((attackIndex||0)%3+3)%3;
const tailAttack=()=>V()===2,clawSide=()=>V()===0?'L':'R';
craySide=clawSide;
crayDuration=function(){return ({idle:3.2,walk:.88,attack:deathDemo?2.45:1.20,cast:training.enabled?4.65:star===3?3.9:2.55,hit:.56,death:2.35,victory:2.75,stun:1.65,knock:1.05,jump:1.05})[clip]||1.2;};
crayDistance=function(){return training.preset==='auto'?(clip==='cast'?2.85:2.25):training.preset==='near'?1.85:training.preset==='far'?9.5:training.distance;};
function crossing(z,goal){let lo=0,hi=1;for(let i=0;i<20;i++){let mid=(lo+hi)/2;if(E(mid)<z/goal)lo=mid;else hi=mid;}return .35+.66*(lo+hi)/2;}function timing(){let z=trainingDistance(),big=clip==='cast',reach=z<=(big?5.2:3.05),goal=big&&reach?z+1.45:0;return {z,big,reach,goal,impact:big&&reach?crossing(z,goal):tailAttack()?.58:.46,range:big?5.2:3.05};}function targets(){let a=timing();return a.big&&a.reach?(a.z>=2.6?[a.z*.39,a.z*.70,a.z]:[a.z]):[];}
crayTiming=timing;
function burrow(t){let a=timing(),u=E((t-.35)/.66),sink=E((t-.19)/.23)*(1-E((t-.94)/.27));return {z:a.goal*u,y:-3.35*sink,active:a.reach&&t>.35&&t<1.10,sink};}
function cubic(a,b,c,d,u){let v=1-u;return a.map((x,i)=>v*v*v*x+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i]);}
function chain(base,end,side){
 // Find an arch of the fixed tail length, then sample it by arclength. FABRIK enforces rigid links.
 const total=N*L,dist=len(sub(end,base));if(dist>total-.04)end=add(base,mul(norm(sub(end,base)),total-.04));
 function curve(h){let d=norm(sub(end,base)),c1=add(base,[d[0]*.62+side*.26,h,d[2]*.62]),c2=add(end,[-d[0]*.52+side*.15,h*.50,-d[2]*.52]),arr=[],sum=0;for(let i=0;i<=64;i++){let p=cubic(base,c1,c2,end,i/64);if(i)sum+=len(sub(p,arr[i-1].p));arr.push({p,s:sum});}return {arr,sum};}
 let lo=0,hi=2;for(let i=0;i<13;i++){let mid=(lo+hi)/2;if(curve(mid).sum<total)lo=mid;else hi=mid;}let {arr,sum}=curve((lo+hi)/2),pts=[base],at=1;
 for(let k=1;k<N;k++){let d=sum*k/N;while(at<arr.length-1&&arr[at].s<d)at++;let a=arr[at-1],b=arr[at];pts.push(mix(a.p,b.p,(d-a.s)/Math.max(.0001,b.s-a.s)));}pts.push(end);
 for(let k=0;k<16;k++){pts[N]=end;for(let i=N-1;i>=0;i--)pts[i]=add(pts[i+1],mul(norm(sub(pts[i],pts[i+1])),L));pts[0]=base;for(let i=1;i<=N;i++)pts[i]=add(pts[i-1],mul(norm(sub(pts[i],pts[i-1])),L));}
 return pts;
}
function tailTip(){let W=viewer.W[viewer.jidx.Fan];return vfxPoint(W,0,.012,-.34);}
function pose(t){
 let A=clip,a=timing(),D=crayDuration(),v=V(),side=v===1?-1:v===2?1:0,s=Math.sin(t*3.1),rootShift=0,sink=0,prep=0,hit=0,rec=0;
 // Reuse vetted leg gait, face and death from legacy rig, not its combat pincer motion.
 const baseClip=A==='cast'||(A==='attack'&&tailAttack())?'idle':A;
 try{clip=baseClip;legacyPose(t);}finally{clip=A;}
 if(A==='attack'&&tailAttack()){
  prep=E(t/.27)*(1-E((t-.29)/.22));
  hit=E((t-.31)/.27)*(1-E((t-.66)/.49));rec=wave((t-.57)/.50);rootShift=(a.reach?Math.max(.15,Math.min(1.05,a.z-1.1)):.12)*hit;
  const P=viewer.pose,I=viewer.jidx;
  const turnSign=side<0?-1:1,turn=E(t/.40)*(1-E((t-.68)/.52));P[I.Root].r[1]+=turnSign*(180*turn-16*prep);P[I.Root].t[2]+=rootShift-.10*prep;P[I.Root].t[1]-=.09*prep+.04*rec;
  P[I.Body].r[0]+=5*prep-9*hit+4*rec;P[I.Body].r[2]+=turnSign*(-9*prep+8*hit-3*rec);P[I.Head].r[0]+=7*prep-5*hit;P[I.Head].r[1]+=-turnSign*12*prep;
  for(let n of ['L','R']){let sign=n==='L'?1:-1;P[I['Arm'+n]].r[1]+=sign*(22*prep+12*hit)+turnSign*9*rec;P[I['Arm'+n]].r[0]+=10*prep-8*hit+sign*turnSign*7*rec;P[I['Fore'+n]].r[0]-=12*prep+4*hit;}
  viewer._fk(0);legacyIK(t);
 }
 if(A==='cast'){
  let b=burrow(t);if(!a.reach)b={z:0,y:0,sink:0};rootShift=b.z;sink=b.y;
  let p=viewer.pose,I=viewer.jidx,wind=wave((t-.02)/.40),rise=wave((t-.93)/.45);
  let pulse=0,anticipation=0;if(star===3&&a.reach)for(let i=0;i<3;i++){let age=t-(1.48+i*.48);anticipation+=wave((age+.19)/.19)*(.65+.17*i);pulse+=E(age/.065)*(1-E((age-.065)/.29))*(.75+.125*i);}
  p[I.Root].t[1]-=.13*wind+.10*anticipation+.08*pulse;p[I.Body].r[0]+=19*wind-14*rise-7*anticipation+10*pulse;p[I.Head].r[0]+=12*wind-7*rise+5*pulse;
  for(let n of ['L','R']){let sign=n==='L'?1:-1;p[I['Arm'+n]].r[0]+=28*wind-17*rise-14*anticipation+19*pulse;p[I['Arm'+n]].r[1]+=sign*10*wind;}
  viewer._fk(0);legacyIK(t);for(let m of viewer.W){m[14]+=rootShift;m[13]+=sink;}
 }
 let base=vfxPoint(viewer.W[viewer.jidx.Body],0,-.015,-.58),rest=vfxPoint(viewer.W[viewer.jidx.Body],.08*Math.sin(t*2.7),-.30,-2.83),tip=rest,curveSide=.13*s;
 if(A==='attack'&&tailAttack()){
  let aimZ=Math.min(a.z-.23,2.77),aim=[side*.025,1.24,aimZ],wind=add(base,[side*.93,.10+(.18*(v===0)),1.44]),strike=[aim[0],aim[1]+.045,aim[2]-.26];
  const K=(keys)=>{if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(t<=keys[i][0])return mix(keys[i-1][1],keys[i][1],E((t-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));return keys.at(-1)[1];};
  tip=K([[0,rest],[.30,wind],[.46,add(mix(wind,strike,.63),[side*.32,v===0?.12:-.06,0])],[.58,strike],[.67,add(strike,[-side*.42,-.07,.08])],[.92,add(rest,[-side*.32,.09,0])],[1.20,rest]]);
  curveSide=side*(.78*prep-.32*hit)+.11*s*(1-hit);
 }
 if(A==='cast'){let b=burrow(t),curl=E((t-.08)/.25)*(1-E((t-1.08)/.34));tip=mix(rest,add(base,[0,-.40,-1.80]),curl*.70);curveSide=.09*Math.sin(t*8)*(1-b.sink);}if(A==='walk'){tip=add(rest,[.14*Math.sin(t*2*Math.PI/.88-.8),.065*Math.sin(t*4*Math.PI/.88),0]);curveSide=.15*Math.sin(t*2*Math.PI/.88-.4);}
 if(A==='death'){tip=add(base,[.88,.18,-.9]);curveSide=.8;}
 if(A==='victory')tip=add(rest,[.35*Math.sin(t*3),.30*Math.sin(t*2)**2,.18]);
 const pts=chain(base,tip,curveSide);
 for(let i=0;i<N;i++)viewer.W[viewer.jidx[tailNames[i]]]=mvTRS(pts[i],mvSwing([0,0,-1],norm(sub(pts[i+1],pts[i]))));
 // Terminal fan points along the actual strike vector; contact is measured on its visible tip.
 let dir=norm(sub(pts[N],pts[N-1]));if(A==='attack'&&tailAttack()&&hit>.6)dir=norm(mix(dir,[0,-.06,1],E((hit-.6)/.4)));
 viewer.W[viewer.jidx.Fan]=mvTRS(pts[N],mvSwing([0,0,-1],dir));
}
crayPose=pose;
// The outer transition code may call foot IK again: never snap buried feet back above the surface.
crayFootIK=function(t,keepPose=false){if(id===H&&clip==='cast')return;return legacyIK(t,keepPose);};
function sample(){
 let a=timing(),key=[star,clip,V(),a.z].join('/');if(cache?.key===key)return cache;
 let list=[],hit=null,W=viewer.W,P=viewer.pose,amb0=viewer.amb;viewer.W=[];viewer.pose=viewer._emptyPose();
 try{if(clip==='attack'){for(let i=0;i<=64;i++){let t=.26+i*.010;pose(t);let p=tailAttack()?tailTip():vfxPoint(viewer.W[viewer.jidx['Claw'+clawSide()]],0,.06,.47);list.push({t,p});if(!hit&&a.reach&&t>=.34&&t<=.75){if(tailAttack()){if(overlapDummy(p,[.10,.10,.12],dummyBoxes(a.z)))hit={type:'hit',time:t,point:p,source:'Fan',preview:true};}else{for(let part of viewer.model.parts){if(!part.j.startsWith('Jaw'+clawSide())||!/pincer tooth/.test(part.n)||(part.st&&(star<part.st[0]||star>part.st[1])))continue;let m=viewer.W[viewer.jidx[part.j]],pt=vfxPoint(m,...part.c),sz=[0,1,2].map(k=>Math.abs(m[k])*part.s[0]+Math.abs(m[4+k])*part.s[1]+Math.abs(m[8+k])*part.s[2]);if(overlapDummy(pt,sz,dummyBoxes(a.z))){hit={type:'hit',time:t,point:pt,source:'Claw'+clawSide(),preview:true};break;}}}}}}
 else if(clip==='cast'&&a.reach)hit={type:'hit',time:a.impact,point:[0,1.17,a.z],source:'burrowstrike',preview:true};
 }finally{viewer.W=W;viewer.pose=P;viewer.amb=amb0;}
 return cache={key,list,hit};
}
crayContact=function(){let h=training.enabled&&['attack','cast'].includes(clip)?sample().hit:null;training.contact=h;return h;};
crayEvents=function(t){
 let h=crayContact();if(!h)return [];let out=[],a=timing(),hits=clip==='cast'?targets().map((z,i)=>({type:'hit',time:crossing(z,a.goal),point:[0,1.17,z],target:i,source:'burrowstrike',damageATK:1.8,preview:true})):[h];
 for(let e of hits){if(t<e.time)continue;out.push(e,{type:'poison',time:e.time,point:e.point,target:e.target,duration:3.5,attackSpeedReduction:[.15,.20,.25][star-1],preview:true});if(clip==='cast')out.push({type:'stun',time:e.time,point:e.point,target:e.target,duration:[1.1,1.3,1.5][star-1],preview:true});}
 if(clip==='cast'&&star===3)for(let i=0;i<3;i++){let time=1.48+i*.48;if(t>=time)out.push({type:'epicenter',time,point:[0,.12,a.goal],radius:1.7,damageATK:.45,preview:true});}
 if(deathDemo&&t>=h.time+.70)out.push({type:'poison_death_burst',time:h.time+.70,point:h.point,damageATK:1.2,recursive:false,preview:true});return out;
};
function trail(pts,w,c,em=.8){for(let i=1;i<pts.length;i++){let u=i/(pts.length-1),taper=.20+.80*Math.sin(Math.PI*u*.83);fxLine(pts[i-1],pts[i],w*taper,c,em*taper);}}
function dust(p,r,a,seed){if(a<=.01)return;for(let i=0;i<6;i++){let th=i*2.399+seed,rr=r*(.45+.50*vfxRand(i+seed)),q=[p[0]+Math.cos(th)*rr,p[1]+.08+.22*vfxRand(i+4),p[2]+Math.sin(th)*rr];vfxP(q,.24*a,'#8e6d4e',.05,[.60*a,.26*a,.49*a]);}}
// Three equal gameplay radii, progressively stronger visual impacts. Time is in seconds.
function epicenterFX(t,z){
 const center=[0,.07,z],radius=1.7;
 const charge=E((t-1.10)/.30)*(1-E((t-1.46)/.10));
 if(charge>.01){fxRing(0,z,.045,.58+.22*charge,.11*charge,'#c18343',.65*charge);vfxP(center,.36*charge,'#f3bb66',.68*charge,[.80*charge,.12,.80*charge]);for(let k=0;k<8;k++){let an=k*Math.PI/4+t*.6,rr=.80-.50*charge;fxLine([Math.cos(an)*rr,.06,z+Math.sin(an)*rr],[Math.cos(an)*(rr-.16),.09,z+Math.sin(an)*(rr-.16)],.035*charge,'#ffe2ac',.75*charge);}}
 for(let i=0;i<3;i++){
  const age=t-(1.48+i*.48);if(age<0||age>.76)continue;
  const u=C(age/.76),f=(1-u)**1.4,power=.75+i*.125,r=.16+(radius-.16)*(1-(1-u)**2.5),flash=1-E(age/.17);
  if(flash>.01){vfxP(center,(.34+.20*i)*flash,'#ffe9b1',.93*flash);vfxP([0,.27,z],.21*flash,'#fff5d5',.95*flash);}
  fxRing(0,z,.045,r,.20*f*power,'#9b6036',.48*f);
  fxRing(0,z,.070,r,.095*f*power,'#e3a65b',.86*f);
  fxRing(0,z,.082,r*.96,.026*f,'#fff1c8',.96*f);
  fxRing(0,z,.036,Math.max(.06,r-.19),.20*f,'#b28254',.24*f);
  // Jagged radial fissures stay on the ground; dust expands in an organic rolling front.
  for(let k=0;k<10;k++){
   const an=k*Math.PI/5+i*.19,rr=r*(.84+.13*vfxRand(k+73*i)),side=k%2?1:-1;
   let pts=Array.from({length:5},(_,j)=>{let q=j/4,theta=an+side*.12*Math.sin(q*7+k),d=rr*(.23+.77*q);return [Math.cos(theta)*d,.045,z+Math.sin(theta)*d]});
   trail(pts,.055*f,'#583b28',.35*f);trail(pts,.019*f,'#eac084',.68*f);
   if(k%2===0){let p=pts[3],q=[p[0]+Math.cos(an+side*.8)*.21,.047,p[2]+Math.sin(an+side*.8)*.21];fxLine(p,q,.022*f,'#c69558',.58*f);}
   const p=[Math.cos(an)*rr,.09+.13*Math.sin(Math.PI*u),z+Math.sin(an)*rr];
   vfxP(p,.22*f*power,'#a1825c',.06*f,[.52*f,.25*f,.48*f]);
   const h=Math.sin(Math.PI*u)*(.20+.20*i+.34*vfxRand(k+33)),d=rr+.12*u;
   const q=[Math.cos(an)*d,.07+h,z+Math.sin(an)*d];
   fxLine(q,add(q,[-Math.cos(an)*.13*f,-.12*f,-Math.sin(an)*.13*f]),.035*f,'#e0ad71',.65*f);
  }
  if(i===2&&age<.32){let q=1-age/.32;fxRing(0,z,.12,Math.max(.1,r*.72),.06*q,'#ffe7b0',.85*q);dust(center,.30+r*.45,q*.8,97);}
 }
}
function rupture(z,u){let f=1-C(u);if(f<=0)return;fxRing(0,z,.045,.15+u*1.17,.085*f,'#e1ac68',.72);fxRing(0,z,.055,.10+u*.88,.025*f,'#fff0bf',.85);dust([0,.05,z],.35+u*.65,f,19);for(let i=0;i<8;i++){let a=i*2.399,r=.19+u*.70,p=[Math.cos(a)*r,.07,z+Math.sin(a)*r],q=add(p,[.09*Math.cos(a),.70*Math.sin(Math.PI*C(u))*(.4+.6*vfxRand(i)),.09*Math.sin(a)]);fxLine(p,q,.055*f,'#ddb071',.65);}}
crayVFX=function(){
 const t=clock,a=timing(),poison='#9edf54',pale='#e8ffb7',earth='#ce9552',dark='#65462d';
 if(clip==='walk'){let u=(t%.44)/.44;for(let side of [-1,1])dust([side*.85,.04,-.35],.24,u*(1-u)*2,side+20);return;}
 if(clip==='idle'&&star>=2){let p=tailTip();vfxP(p,.075,poison,.32);return;}
 if(!['attack','cast'].includes(clip))return;
 let h=training.enabled?sample().hit:null;
 if(clip==='attack'){
  let samples=sample().list,pts=samples.filter(o=>o.t<=t&&t-o.t<.20&&o.t>.36&&o.t<.75).map(o=>o.p);
  if(pts.length>1){trail(pts,.23,'#a86b32',.28);trail(pts,.12,'#f3bd72',.74);trail(pts,.038,'#fff0c8',.95);trail(pts.map((p,i)=>add(p,[0,-.055*Math.sin(i*.25),0])),.052,poison,.74);}
  if(h&&t>=h.time&&t<h.time+.30){let u=(t-h.time)/.30;fxBurst(h.point,u,34,[pale,poison,earth],18);vfxP(h.point,.32*(1-u),pale,.85);fxRing(h.point[0],h.point[2],.06,.14+.72*u,.07*(1-u),earth,.62);dust([h.point[0],.04,h.point[2]],.2+.65*u,1-u,37);flash=.08*(1-u);}
 }else if(a.reach){
  let b=burrow(t);
  if(t>.12&&t<.42){let u=E((t-.12)/.30);dust([0,.035,0],.28+.3*u,u*.75,21);}
  if(t>.35&&t<1.15){for(let j=0;j<3;j++){let z=Math.max(0,b.z-j*.40);dust([0,.04,z],.29,.50*(1-j/3),23+j);}}
  if(h)for(let z of targets()){let age=t-crossing(z,a.goal);if(age>=0&&age<.57)rupture(z,age/.57);}
  if(t>=1.04&&t<1.64)rupture(a.goal,(t-1.04)/.60);
  if(star===3)epicenterFX(t,a.goal);
 }
 if(clip==='attack'&&training.enabled){let serial=attackIndex||0,now=serial*1.40+t;if(poisonMark&&(poisonMark.z!==a.z||now<poisonMark.start))poisonMark=null;if(h&&t>=h.time){let start=serial*1.40+h.time;if(!poisonMark||start>=poisonMark.start)poisonMark={start,z:a.z};}}const marks=clip==='cast'&&h?targets().map(z=>({z,age:t-crossing(z,a.goal)})):clip==='attack'&&poisonMark?[{z:poisonMark.z,age:(attackIndex||0)*1.40+t-poisonMark.start}]:[];for(let {z,age} of marks){if(age<0||age>=3.5||(deathDemo&&age>1.38))continue;
  const fade=1-E((age-3.15)/.35),live=deathDemo&&age>=.70?0:fade,pulse=.78+.22*Math.sin(age*7);if(live>0){fxRing(0,z,.045,.53+.035*Math.sin(age*5),.115*live,'#64a82c',.68*live);fxRing(0,z,.06,.47,.035*live,'#d4ff83',.85*live);vfxP([0,.075,z],.42*live,'#426d22',.14,[.95*live,.055,.82*live]);for(let i=0;i<12;i++){let u=(age*.52+i/12)%1,an=i*2.399+age*1.4,p=[Math.cos(an)*(.35+.08*u),.22+u*1.38,z+Math.sin(an)*.34],q=add(p,[.10*Math.sin(an+.8),.22,.08*Math.cos(an)]);vfxP(p,(.16+.09*u)*live,'#567f25',.12,[.38*live,.46*live,.38*live]);fxLine(p,q,.055*live,'#8edb38',.72*live*pulse);vfxP(q,.055*live,'#c7ff70',.72*live);}for(let i=0;i<3;i++){let y=.35+i*.38;vfxP([0,y,z],.25*live,'#79bf31',.24*live*pulse);}}
  if(deathDemo&&age>=.70&&age<1.38){let u=(age-.70)/.68;fxBurst([0,1.03,z],u,91,[pale,poison,'#557527'],35);fxRing(0,z,.08,.2+.80*u,.075*(1-u),poison,.88);dust([0,.06,z],u*.7,(1-u)*.7,44);}
 }
};
const origTraining=trainingVisuals;trainingVisuals=function(){if(id!==H||!training.enabled)return origTraining();if(clip!=='cast'){
 let out=origTraining();if(clip==='attack'&&poisonMark&&!deathDemo){let age=(attackIndex||0)*1.40+clock-poisonMark.start;if(age>=0&&age<3.5)for(let p of out)if(p.forgeSolid&&p.p[1]>.19){p.col='#77964a';p.em=.12;}}if(clip==='attack'&&deathDemo){let h=sample().hit;if(h&&clock>=h.time+.70){let u=E((clock-h.time-.70)/.36);for(let p of out)if(p.forgeSolid&&p.p[1]>.19){p.p=p.p.slice();p.p[0]+=p.p[1]*u*.4;p.p[1]=mix([p.p[1]],[.16],u)[0];}}}return out;
 }
 let a=timing(),out=[],zs=a.reach?targets():[a.z];for(let z of zs){let age=a.reach?clock-crossing(z,a.goal):-1,lift=age>=0&&age<.52?.58*Math.sin(Math.PI*age/.52):0;for(let b of dummyBoxesBase(z)){let p=b.c.slice();if(!b.base)p[1]+=lift;out.push({p,s:b.s[0],scale:b.s,col:age>=0&&age<.24&&b.hit?'#dca95e':b.col,em:0,forgeSolid:true});}}return out;
};
const oldCamera=forgeCamera;forgeCamera=function(dt){if(id===H){let a=timing(),r=$('#viewport').getBoundingClientRect();viewer.target=[0,1.18,training.enabled?(a.big?a.goal*.42:a.z*.35):0];viewer.dist=(training.enabled?7.3+a.z*.60:7.8)*Math.max(1,.95/(r.width/Math.max(1,r.height)));}return oldCamera(dt);};
const oldInfo=renderInfo;renderInfo=function(){oldInfo();if(id!==H)return;let el=document.createElement('div');el.innerHTML='<hr><button id="crayPoisonDeath">Тест: загибель отруєної цілі</button><p class="hint" id="craySandStatus"></p>';$('#abilities').append(el);el.querySelector('button').onclick=()=>{deathRequest=true;setClip('attack');};$('#refnote').textContent='Старий концепт панцира; хвіст перероблено в 3D.';};
const oldSync=syncTraining;syncTraining=function(){oldSync();if(id!==H)return;let el=$('#craySandStatus');if(!el)return;let ev=crayEvents(clock);el.textContent=ev.map(e=>({hit:'КОНТАКТ',poison:'ОТРУТА 3.5 с',stun:'ПІДКИДАННЯ / ОГЛУШЕННЯ',epicenter:'ЕПІЦЕНТР',poison_death_burst:'ВИБУХ ОТРУТИ'}[e.type]||e.type)).join(' · ')||'Хвіст / підземний прорив';};
const oldSet=setClip;setClip=function(c){if(id===H){deathDemo=c==='attack'&&deathRequest;deathRequest=false;cache=null;poisonMark=null;}return oldSet(c);};const oldLoad=load;load=function(n){if(n===H){cache=null;deathDemo=false;deathRequest=false;poisonMark=null;}return oldLoad(n);};
window.craySandQA={model,pose,tailTip,chain,sample,events:crayEvents,burrow,timing,targets};
if(id===H)load(H);
})();


/* MAVKA_NATIVE_V7 */
(function installMavka(){
'use strict';
const H='mavka',joints=[],parts=[],baseEuler={},hair=[],skirts=[];
const skin='#e9bb91',tan='#c58b65',cream='#f7d2a7',dark='#293923',deep='#40502a',leaf='#6d833b',lime='#a6be57',pale='#cedb85',ivory='#fff0c1',gold='#e6ac48',bark='#76502e',mint='#a5ff9b',green='#46d981',white='#eaffcc';
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
const C=x=>Math.max(0,Math.min(1,x)),E=x=>{x=C(x);return x*x*(3-2*x);},L=(a,b,u)=>a+(b-a)*u,mix=(a,b,u)=>a.map((v,i)=>L(v,b[i],u));
function K(t,k){for(let i=1;i<k.length;i++){if(t<=k[i][0])return L(k[i-1][1],k[i][1],E((t-k[i-1][0])/(k[i][0]-k[i-1][0])));}return k.at(-1)[1];}
function shell(j,c,r,ny,nx,paint,st=[1,3]){
 let dx=2*r[0]/nx,dy=2*r[1]/ny;
 for(let a=0;a<ny;a++)for(let b=0;b<nx;b++){
  let x=-r[0]+(b+.5)*dx,y=-r[1]+(a+.5)*dy,k=1-(x/r[0])**2-(y/r[1])**2;
  if(k<.09)continue;let z=r[2]*Math.sqrt(k);
  for(let sg of [-1,1])B(j,[c[0]+x,c[1]+y,c[2]+sg*z/2],[dx+.001,dy+.001,z+.002],paint(x,y,sg,a,b),st);
 }
}
function blade(n,p,at,rot,len,w,col,tip,st=[1,3]){
 J(n,p,at,rot);
 for(let i=0;i<6;i++){let u=(i+.5)/6,wide=(.20+.80*Math.sin(Math.PI*u)**.7)*w;
 B(n,[0,-len*u,.026*Math.sin(Math.PI*u)],[wide,len/6+.012,.05],i>3?tip:col,st);
 if(i<5)B(n,[0,-len*u,.056],[.019,len/6+.009,.012],i>3?tip:lime,st);}
}
function flower(n,p,at,rot,sc,st=[1,3]){
 J(n,p,at,rot);B(n,[0,0,.045],[.10*sc,.10*sc,.09*sc],gold,st,.1);
 for(let i=0;i<5;i++){let a=i*2*Math.PI/5;for(let k=0;k<2;k++){let rr=(.076+k*.057)*sc;B(n,[Math.cos(a)*rr,Math.sin(a)*rr,.025+k*.012],[(k?.085:.102)*sc,(k?.085:.102)*sc,.065*sc],k?ivory:pale,st);}}
 B(n,[0,0,.10],[.055*sc,.055*sc,.025*sc],'#fff4aa',st,.32);
}
J('Root',null,[0,0,0]);J('Pelvis','Root',[0,1.19,0]);J('Chest','Pelvis',[0,.25,0]);J('Neck','Chest',[0,.245,0]);J('Head','Neck',[0,.105,.018]);
shell('Pelvis',[0,.02,0],[.245,.19,.175],7,7,(x,y,f,a,b)=>a%3===0?deep:leaf);
shell('Chest',[0,.09,0],[.265,.245,.173],8,8,(x,y,f,a,b)=>y>.145?skin:b%3===0?deep:leaf);
for(let sg of [-1,1]){blade('BodiceCup'+sg,'Chest',[sg*.105,.195,.155],[5,sg*10,sg*12],.27,.225,leaf,deep);blade('BodiceCover'+sg,'Chest',[sg*.066,.211,.164],[7,sg*7,sg*11],.19,.135,deep,lime);blade('BodiceSeam'+sg,'Chest',[sg*.13,.09,.181],[5,sg*15,-sg*11],.27,.085,lime,deep);blade('WaistLeaf'+sg,'Pelvis',[sg*.13,.16,.173],[5,sg*15,sg*14],.25,.17,leaf,deep);}
B('Neck',[0,.035,0],[.164,.145,.16],skin);B('Neck',[0,-.013,.018],[.19,.065,.154],skin);
// Sculpted face with independent cheek/chin profile and recessed eye sockets.
const faceSkin='#efbd91',faceLight='#f7cca2',faceShade='#d8a47c',faceRose='#e4a181';
const headRows=[[.005,.104,.147,.072],[.050,.158,.218,.088],[.095,.207,.256,.107],[.140,.245,.277,.138],[.185,.275,.284,.162],[.230,.294,.278,.183],[.275,.300,.269,.195],[.320,.303,.260,.202],[.365,.304,.267,.207],[.410,.302,.272,.207],[.455,.287,.265,.20],[.500,.262,.241,.18],[.545,.213,.191,.15],[.590,.135,.125,.09]];
for(let [yy,rx,front,back] of headRows){
 const n=11,dx=2*rx/n;
 for(let j=0;j<n;j++){
  const xx=-rx+(j+.5)*dx,u=Math.abs(xx/rx),edge=Math.sqrt(Math.max(.04,1-u*u));
  let z=front*(.76+.24*edge)-.11*u*u;
  if(yy>.255&&yy<.365&&u>.20&&u<.79)z-=.023;
  let c=(yy<.045||u>.89)?faceShade:faceSkin;
  if(yy>.13&&yy<.19&&u>.65&&u<.82)c='#e9b38e';
  const bz=-back*edge;B('Head',[xx,yy,(z+bz)/2],[dx+.0012,.047,z-bz],c);
 }
}
B('Head',[0,.211,.279],[.045,.082,.024],faceSkin);
B('Head',[0,.179,.295],[.062,.037,.034],faceLight);
B('Head',[0,.158,.290],[.045,.014,.021],faceShade);
J('Smile','Head',[0,.106,.258]);
for(let j=-2;j<=2;j++){let v=Math.abs(j);B('Smile',[j*.017,.0018*v*v,-.002*v],[.0175,.009,.014],'#9c624a');}
B('Smile',[0,-.009,.001],[.045,.008,.013],'#d99a7c');
// Face, articulated hands, bare feet and leaf bracelets.
for(let sg of [-1,1]){
 const k=sg<0?'L':'R';
 J('Ear'+k,'Head',[sg*.285,.243,-.018],[0,sg*24,-sg*20]);
 B('Ear'+k,[sg*.025,.020,0],[.100,.139,.086],faceSkin);
 B('Ear'+k,[sg*.054,.073,-.005],[.069,.070,.075],faceLight);
 B('Ear'+k,[sg*.035,.024,.044],[.055,.084,.013],faceShade);
 J('Eye'+k,'Head',[sg*.131,.288,.242],[0,sg*13,sg*2]);
 const rows=[[-.045,.084],[-.026,.127],[-.005,.148],[.015,.145],[.036,.119],[.051,.075]];
 for(let [yy,ww] of rows){
  B('Eye'+k,[0,yy,.010],[ww+.008,.022,.023],yy>.01?'#46382a':'#ae8061');
  B('Eye'+k,[0,yy-.002,.026],[ww-.006,.019,.012],'#f5eedb');
 }
 J('Iris'+k,'Eye'+k,[-sg*.008,0,.039]);
 for(let [yy,ww] of [[-.036,.050],[-.020,.076],[0,.085],[.020,.076],[.038,.047]]){
  B('Iris'+k,[0,yy,0],[ww,.020,.014],yy<-.01?'#86a842':'#557e2d');
  if(Math.abs(yy)<.037)B('Iris'+k,[0,yy,.010],[.032,.021,.011],'#263d23');
 }
 B('Iris'+k,[-.018,.024,.019],[.019,.021,.009],'#fff9e6');
 B('Iris'+k,[.017,-.018,.018],[.009,.010,.009],'#d7ef9b');
 for(let j=0;j<5;j++)B('Eye'+k,[(j-2)*.029,.052-.007*Math.abs(j-2),.035],[.031,.013,.017],'#403429');
 B('Eye'+k,[sg*.077,.026,.031],[.015,.014,.014],'#403429');
 J('Brow'+k,'Head',[sg*.131,.379,.252],[0,sg*13,sg*3]);
 for(let j=0;j<5;j++)B('Brow'+k,[(j-2)*.030,.008*(1-Math.abs(j-2)/2),0],[.031,.019,.023],'#435031');
 J('Lid'+k,'Eye'+k,[0,.155,-.095]);
 for(let [yy,ww] of rows)B('Lid'+k,[0,yy,0],[ww+.019,.026,.016],faceSkin);
 if(sg===-1)for(let [dx,dy,sz] of [[0,0,.022],[.027,.020,.016],[.019,-.023,.014]])B('Head',[sg*(.205+dx),.200+dy,.220-dx*.62],[sz,sz*.86,.011],dy>0?'#849e51':'#6d853d');
 J('Arm'+k,'Chest',[sg*.267,.205,0],[0,0,sg*16]);J('Elbow'+k,'Arm'+k,[0,-.355,0]);J('Hand'+k,'Elbow'+k,[0,-.33,0]);J('Palm'+k,'Hand'+k,[0,-.06,.02]);
 for(let [j,w,l,d] of [['Arm'+k,.17,.375,.18],['Elbow'+k,.14,.35,.155]])shell(j,[0,-l*.46,0],[w*.58,l*.54,d*.55],5,5,(x,y,f)=>f>0?skin:tan);
 B('Hand'+k,[0,-.034,.015],[.145,.15,.09],skin);
 for(let i=0;i<4;i++){let n='Finger'+k+i;J(n,'Hand'+k,[(i-1.5)*.032,-.09,.025],[0,0,(i-1.5)*4]);B(n,[0,-.042,0],[.028,.09,.036],cream);}
 B('Hand'+k,[-sg*.078,-.025,.04],[.047,.09,.055],skin);
 for(let i=0;i<3;i++)blade('Wrist'+k+i,'Elbow'+k,[(i-1)*.056,-.235,.065],[0,0,(i-1)*28],.105,.075,deep,lime);
 for(let i=0;i<3;i++)blade('Shoulder'+k+i,'Arm'+k,[sg*.03,.015,.04-i*.037],[20+i*10,0,sg*(25+i*10)],.17+i*.025,.13,leaf,lime,[2,3]);
 J('Hip'+k,'Root',[sg*.125,1.165,0]);J('Knee'+k,'Hip'+k,[0,-.54,0]);J('Foot'+k,'Knee'+k,[0,-.54,0]);
 shell('Hip'+k,[0,-.23,0],[.135,.30,.135],9,7,(x,y,f)=>f>0?skin:tan);
 shell('Knee'+k,[0,-.24,0],[.105,.285,.11],9,7,(x,y,f)=>f>0?skin:tan);
 B('Foot'+k,[0,-.042,.064],[.16,.086,.25],skin);B('Foot'+k,[0,.015,.022],[.145,.08,.14],skin);
 for(let i=0;i<5;i++)B('Foot'+k,[(i-2)*.028,-.041,.19-Math.abs(i-2)*.012],[.026,.052,.065],cream);
 for(let i=0;i<3;i++)blade('Ankle'+k+i,'Knee'+k,[(i-1)*.052,-.45,.092],[0,0,(i-1)*31],.13,.075,leaf,lime);
}
// Reference-proportioned face, dense layered S-wave hair, split leaf skirt.
function strand(n,p,at,curve,radii,col1,col2,rows=18){
 J(n,p,at);hair.push(n);
 for(let i=0;i<rows;i++){
  let u=(i+.5)/rows,pt=curve(u),prev=curve(i/rows),next=curve((i+1)/rows),d=next.map((x,k)=>Math.abs(x-prev[k])),r=radii(u);
  B(n,pt,[r[0]*1.25+d[0],r[1]*1.22+d[1],r[2]*1.30+d[2]],col1);
  B(n,[pt[0],pt[1],pt[2]+r[2]*.43],[r[0]*.78+d[0],r[1]+d[1],r[2]*.50+d[2]],col2);
  if(i%4===0&&!/^(Sweep|FrontTemple|FrontCurl)/.test(n))B(n,[pt[0]-r[0]*.35,pt[1]+.008,pt[2]+r[2]*.48],[r[0]*.27+d[0],r[1]*.83+d[1],r[2]*.40+d[2]],leaf);
 }
}
// Hairline: sculpted scalp wraps around the forehead. Asymmetric, broad swept
// front locks flow into temple curls; the hairline does not resemble a thin headband.
shell('Head',[0,.411,-.062],[.355,.309,.276],11,11,(x,y,f,a,b)=>(a+b)%7===0?deep:dark);
function fore(n,at,curve,radii,col1,col2,rows){strand(n,'Head',at,curve,radii,col1,col2,rows);}
for(let i=0;i<4;i++){
 let off=i*.032;
 fore('SweepLeft'+i,[.085+off*.18,.635-off*.75,.180+off*.25],
 u=>[-(.38+off*.25)*u,.014*Math.sin(Math.PI*u)-(.25+off*.30)*u*u,.100*Math.sin(Math.PI*u*.89)+.075*u],
 u=>[.105*(1-.42*u),.054,.083*(1-.30*u)],i%2?dark:deep,i===1?'#596b36':deep,14);
}
for(let i=0;i<3;i++){
 let off=i*.039;
 fore('SweepRight'+i,[.118+off*.45,.628-off*.65,.179-off*.25],
 u=>[(.22+off*.25)*u,.012*Math.sin(Math.PI*u)-(.25+off*.28)*u*u,.112*Math.sin(Math.PI*u*.94)+.055*u],
 u=>[.103*(1-.40*u),.048,.078*(1-.25*u)],i===0?deep:dark,i===2?'#596b36':deep,12);
}
// Separate side fringe and long curls sitting in front of the ear, outside the eyes.
for(let sg of [-1,1]){
 for(let i=0;i<3;i++){
  let n='FrontTemple'+sg+'_'+i;
  fore(n,[sg*(.281+i*.027),.455-i*.026,.167-i*.045],
   u=>[sg*(.045+.065*Math.sin(Math.PI*u*.9)+.024*u),-(.47+i*.09)*u,.062*Math.sin(u*Math.PI)-.043*u],
   u=>[.108*(1-.46*u),.04,.086*(1-.42*u)],i%2?deep:dark,i===1?'#596b36':deep,13);
 }
 // Shoulder-length front locks, tapering away from the casting arm.
 for(let i=0;i<2;i++){
  fore('FrontCurl'+sg+'_'+i,[sg*(.330+i*.03),.232-i*.055,.12-i*.065],
   u=>[sg*(.055+.065*Math.sin(u*Math.PI*1.35)+.025*u),-(.70+i*.16)*u,-.02-.20*u+.045*Math.sin(u*6)],
   u=>[.105*(1-.59*u),.038,.078*(1-.48*u)],dark,i?deep:'#596b36',15);
 }
}
for(let i=0;i<10;i++){
 let a=(i-4.5)*.29,sg=a<0?-1:1,x=Math.sin(a)*.30,z=-.090-Math.cos(a)*.22,spread=.065+.085*Math.abs(Math.sin(a)),len=1.37+.18*(i%3)+.09*Math.sin(i*2.2);
 strand('Wave'+i,'Head',[x,.32,z],u=>[sg*(spread*Math.sin(Math.PI*u)+.13*Math.sin(u*2.7*Math.PI)),-len*u,-.13*Math.sin(u*Math.PI)-.05*u],u=>[.125*(1-.60*u),.035,.115*(1-.50*u)],i%3===0?deep:dark,i%3===0?leaf:deep,18);
 strand('Wave'+i+'Outer','Head',[x*1.1,.16,z-.10],u=>[sg*(.26*Math.sin(Math.PI*u)+.16*Math.sin(u*2.4*Math.PI+.4)),-1.40*u,-.14*Math.sin(u*Math.PI)-.08*u],u=>[.11*(1-.65*u),.036,.095*(1-.6*u)],deep,i%2?dark:leaf,16);
}
// Radial local axes: rotate yaw at the parent, then pitch the leaf outward.
function radial(n,at,az,tilt,len,w,col,tip,st=[1,3]){
 let pivot=n+'Pivot';J(pivot,'Pelvis',at,[0,az,0]);J(n,pivot,[0,0,0],[-tilt,0,0]);skirts.push(n);
 const rows=9,seg=len/rows,side=Math.sin(az*.093);
 for(let i=0;i<rows;i++){
  let u=(i+.5)/rows,ww=w*(.16+.84*Math.sin(Math.PI*u)**.65),x=side*.035*u*u,z=.06*Math.sin(u*Math.PI)-.08*u*u,co=i>7?(col===ivory?pale:col):col;
  B(n,[x,-len*u,z],[ww,seg+.005,.046],co,st);
  if(i<8)B(n,[x,-len*u,z+.025],[.019*(1-.5*u),seg+.007,.012],col===ivory?'#ebd69b':lime,st);
  if(i%3===1&&i<8)for(let sg of [-1,1])B(n,[x+sg*ww*.34,-len*u+.015,z+.024],[ww*.19,.018,.011],col===ivory?pale:leaf,st);
 }
}
for(let sg of [-1,1])for(let i=0;i<2;i++){
 let n='SideCurl'+sg+'_'+i;
 strand(n,'Head',[sg*(.27+i*.05),.27-i*.11,-.03-i*.11],u=>[sg*(.11+.20*Math.sin(u*Math.PI*1.35)), -(1.28+i*.23)*u, -.09-.14*u+.10*Math.sin(u*7)],u=>[.11*(1-.66*u),.035,.10*(1-.55*u)],dark,i===0?deep:leaf,19);
}
for(let i=0;i<14;i++){
 let a=i*Math.PI/7,front=Math.cos(a),n='Skirt'+i,len=(front>.72?.40:front>.15?.62:front>-.45?.83:1.03)+.075*Math.sin(i*2.7);
 radial(n,[Math.sin(a)*.235,-.035,Math.cos(a)*.18],a*180/Math.PI,front>.7?10:front<-.4?19:24,len,.225,i%3===0?lime:leaf,deep);
 if(front<.84){let q='UnderLeaf'+i;radial(q,[Math.sin(a+.13)*.23,-.055,Math.cos(a+.13)*.18],(a+.13)*180/Math.PI,24,Math.min(1.16,len+.16+.09*Math.sin(i*1.7)),.245,i%4===0?ivory:deep,leaf,[2,3]);}
 if(front<.65){let q='Train'+i;radial(q,[Math.sin(a)*.27,-.015,Math.cos(a)*.21],a*180/Math.PI,30,Math.min(1.27,len+.32+.12*Math.sin(i*2.3)),.31,i%3!==1?ivory:deep,i%2===0?pale:lime,[3,3]);}
 B('Pelvis',[Math.sin(a)*.25,.10+.035*Math.sin(a*2),Math.cos(a)*.196],[.113,.065,.083],bark);
}
for(let sg of [-1,1])for(let i=0;i<6;i++){let u=i/5;B('Pelvis',[sg*(.03+.19*u),.09+.085*u,.205-.025*u],[.055,.052,.045],i%2?bark:'#a17848');}
for(let sg of [-1,1])for(let i=0;i<4;i++)blade('CollarLeaf'+sg+'_'+i,'Chest',[sg*(.08+.053*i),.20-.025*i,.12],[24,sg*23,sg*(37+8*i)],.17,.105,leaf,lime,[2,3]);
flower('TempleFlower','Head',[-.365,.445,.255],[0,-24,-12],.85);flower('TempleFlower2','Head',[-.305,.57,.229],[0,-20,-12],.91,[2,3]);for(let i=0;i<3;i++)blade('HairLeaf'+i,'Head',[-.36,.45+i*.07,.18],[8,-35,-100-i*19],.17,.085,leaf,lime,i===0?[1,3]:[2,3]);
flower('ChestFlower','Chest',[.03,.22,.22],[0,0,0],.72,[2,3]);flower('BeltFlower','Pelvis',[-.12,.12,.25],[0,0,0],.95,[2,3]);
for(let i=0;i<5;i++)flower('DressBloom'+i,'Pelvis',[Math.sin(i*1.25)*.35,-.18-(i%3)*.14,Math.cos(i*1.25)*.29],[0,i*72,0],.72,[3,3]);
for(let sg of [-1,1]){
 let n='Crown'+sg;J(n,'Head',[sg*.18,.59,-.06],[0,0,-sg*28]);
 for(let i=0;i<13;i++){let u=i/12;B(n,[sg*(.04+.26*Math.sin(u*1.6)),.03+u*.49,-.025*u],[.099-.049*u,.072,.10-.048*u],i%2?bark:'#a57942',[3,3]);}
 for(let k=0;k<3;k++){
  let q=n+'Twig'+k;J(q,n,[sg*(.13+k*.07),.13+k*.13,0],[0,0,-sg*(55-k*13)]);
  for(let i=0;i<4;i++)B(q,[0,i*.058,0],[.06-i*.009,.075,.06-i*.009],bark,[3,3]);
  blade(q+'Leaf',q,[0,.21,0],[0,0,sg*140],.18,.13,leaf,lime,[3,3]);if(k!==1||sg===1)flower(q+'Bloom',q,[0,.25,.02],[0,0,0],.60,[3,3]);
 }
}
// More branched floral crown: asymmetric tertiary branches and foliage.
for(let sg of [-1,1]){
 let n='Crown'+sg;
 for(let i=0;i<2;i++){let q=n+'OuterTwig'+i;J(q,n,[sg*(.05+.075*i),.08+i*.13,-.04],[12,sg*10,-sg*(78-23*i)]);
 for(let j=0;j<7;j++){let u=j/6;B(q,[sg*.08*u*u,.05+u*.32,0],[.062-.029*u,.065,.060-.028*u],j%2?bark:'#a57942',[3,3]);}
 blade(q+'LeafA',q,[sg*.045,.22,0],[0,0,sg*125],.19,.13,leaf,lime,[3,3]);if(i===0||sg===1)flower(q+'BloomA',q,[sg*.08,.37,.025],[0,0,0],.58,[3,3]);}
}
B('Head',[0,.66,.20],[.085,.20,.075],mint,[3,3],.65);
const originalParts=parts.length;
// Merge equal-section contiguous voxel volumes without changing the model silhouette.
function compact(axis){
 const groups=new Map();
 for(let p of parts){
  let k=[p.j,p.col,p.em,p.st.join(','),...p.c.filter((_,i)=>i!==axis).map(x=>x.toFixed(5)),...p.s.filter((_,i)=>i!==axis).map(x=>x.toFixed(5))].join('/');
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);
 }
 const out=[];
 for(let group of groups.values()){
  group.sort((a,b)=>(a.c[axis]-a.s[axis]/2)-(b.c[axis]-b.s[axis]/2));let q=null;
  for(let p of group){
   let lo=p.c[axis]-p.s[axis]/2,hi=p.c[axis]+p.s[axis]/2;
   if(q&&lo<=q.c[axis]+q.s[axis]/2+.00005){
    let start=q.c[axis]-q.s[axis]/2,end=Math.max(hi,q.c[axis]+q.s[axis]/2);
    q.c[axis]=(start+end)/2;q.s[axis]=end-start;
   }else{q=p;out.push(p);}
  }
 }
 parts.splice(0,parts.length,...out);
}
for(let axis of [2,0,1])compact(axis);
const data=info[H]={name:'Мавка',no:20,price:2,role:'ranged',class:'Містик / Цілитель',origin:'Лісові',hp:[540,972,1750],atk:[42,69,114],range:3.6,as:1,move:2,mana:75,colors:[dark,deep,leaf,lime,pale,ivory,bark,skin],q:'Лісове цілення',qt:'Одна найбільш поранена ціль (Мавка або союзник) у радіусі 2,8. Метелик лікує при прильоті на (60 + 3 × ATK) × множник заклять.',p:'Духи лісу',pt:'Зцілені цілі тимчасово отримують менше шкоди. Поріг 2 — довше; поріг 3 — також Мавка.',e2:'Метелики додатково відновлюють ману цілі.',e3:'Під час польоту метеликів вороги не обирають Мавку новою ціллю, якщо є інші доступні герої.',notes:'V7.1 · витончений образ за референсом, коротша шия, об’ємна зачіска спереду, природна міміка, довгі ноги, вузький корсет, об’ємна хвиляста грива, асиметрична сукня, розгалужена корона, три магічні жести. Стати та числові параметри захисту/мани — демонстраційні значення стенда; чинний баланс гри не змінено.',ref:''};
const model=MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'7.1.0',name:data.name,archetype:'Enchantress / Dazzle',skills:{q:{id:'forest_heal',radius:2.8,maxTargets:1,includeCaster:true,selection:'most_wounded_allies',healBase:60,healAtk:3,apply:'on_arrival',spellMultiplier:true},p:{id:'forest_spirits',effect:'damage_reduction',tiers:['base','longer','also_caster']},star2:{manaOnArrival:true},star3:{avoidNewTargetDuringFlight:true,onlyIfAlternative:true}},animations:['idle','walk','attack','cast','hit','stun','knock','jump','victory','death'],previewStats:true}};
const duration=()=>({idle:3.8,walk:1.12,attack:1.45,cast:5.3,hit:.72,stun:1.8,knock:1.18,jump:1.12,victory:3.2,death:2.2})[clip]||1.2;
const variant=()=>((attackIndex-1)%3+3)%3,release=()=>[.43,.54,.48][variant()];
let tier=0,mult=1,cache=new Map(),refCache=new Map();
function propagate(n,m){const I=viewer.jidx;viewer.W[I[n]]=m;for(let i=I[n]+1;i<viewer.J.length;i++){let j=viewer.J[i];if(j.p!==n)continue;let p=viewer.pose[i];propagate(j.n,mvMul(m,mvTRS(j.t.map((x,k)=>x+p.t[k]),mvQeuler(...p.r))));}}
function leg(k,target,yaw){
 const I=viewer.jidx,W=viewer.W,o=vfxPoint(W[I.Root],k==='L'?-.125:.125,1.165,0),d=target.map((x,i)=>x-o[i]),len=Math.max(.035,Math.min(1.079,Math.hypot(...d))),v=vfxNorm(d),a=.54,h=Math.sqrt(Math.max(0,a*a-len*len/4)),pole=[0,0,1],dot=pole.reduce((z,x,i)=>z+x*v[i],0),p=vfxNorm(pole.map((x,i)=>x-dot*v[i])),knee=o.map((x,i)=>x+v[i]*len/2+p[i]*h),end=o.map((x,i)=>x+v[i]*len);
 propagate('Hip'+k,mvTRS(o,mvSwing([0,-1,0],vfxNorm(knee.map((x,i)=>x-o[i])))));
 propagate('Knee'+k,mvTRS(knee,mvSwing([0,-1,0],vfxNorm(end.map((x,i)=>x-knee[i])))));
 propagate('Foot'+k,mvTRS(end,mvQeuler(0,yaw,0)));
}
function pose(t,initial=false){
 const cl=initial?'idle':clip,u=C(t/(initial?3.8:duration())),a=u*Math.PI*2,I=viewer.jidx,P=viewer.pose;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];},w=Math.sin(a);
 let root=[0,-.024,0],pitch=1.6*w,yaw=4*w,roll=2*w,head=-2*w,arms=[[-5,0,-19],[-14,-8,40]],elbows=[[-13,0,-7],[-26,0,88]],hands=[[0,0,-6],[-12,39,-6]],force=0,dead=0;
 if(cl==='walk'){root[1]-=.033*(1-Math.cos(2*a));pitch=5;yaw=7*w;roll=3*w;arms=[[24*w,0,-14],[-24*w,0,14]];elbows=[[-22,0,0],[-22,0,0]];}
 if(cl==='attack'){
  let f=release(),v=variant(),b=K(t,[[0,0],[f-.15,1],[f,0],[1.45,0]]),k=K(t,[[0,0],[f-.15,0],[f,1],[f+.16,.65],[1.45,0]]),j=v===1?0:1,sg=j===0?-1:1;
  force=b+k;pitch=-13*b+14*k;yaw=sg*(22*b-18*k);roll=sg*6*b;root[2]=-.09*b+.08*k;
  arms[j]=[-22-54*b-68*k,sg*18*b,sg*(24+37*b-12*k)];elbows[j]=[-35-47*b+24*k,0,0];hands[j]=[-20*k,0,sg*14*b];arms[1-j]=[-15-18*b,0,-sg*(19+24*k)];
 }
 if(cl==='cast'){
  let b=K(t,[[0,0],[.48,1],[.85,.85],[1.4,.15],[2.5,0],[4.7,0]]),k=K(t,[[0,0],[.45,0],[.82,1],[1.30,.55],[2.2,0],[4.7,0]]);
  force=b+k;pitch=-10*b+4*k;head=-12*b;root[1]-=.045*b;arms=[[-35-60*k,-12,-25-37*b],[-35-60*k,12,25+37*b]];elbows=[[-62*b-18,0,0],[-62*b-18,0,0]];hands=[[-15*k,0,-10],[-15*k,0,10]];
 }
 if(cl==='hit'||cl==='knock'){let k=K(u,[[0,0],[.21,1],[.62,.35],[1,0]]);pitch=-24*k;roll=12*k;root[2]=-.12*k;force=k;arms=[[-15,0,-18-25*k],[-15,0,18+25*k]];if(cl==='knock')root[1]+=.31*Math.sin(Math.PI*u);}
 if(cl==='stun'){pitch=8*w;roll=9*w;head=12*Math.sin(a*2);}
 if(cl==='jump'||cl==='victory'){let k=cl==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2;root[1]+=.34*k;arms=[[-40-70*k,0,-22-23*k],[-40-70*k,0,22+23*k]];force=k;}
 if(cl==='death'){dead=E((u-.16)/.68);root=[.12*dead,-.024+.11*dead,0];r('Root',0,0,-89*dead);pitch=12*dead;arms=[[-10,0,-48*dead],[-10,0,45*dead]];}
 tr('Root',...root);r('Pelvis',pitch*.28,-yaw*.3,-roll*.4);r('Chest',pitch,yaw,roll);r('Head',head,-yaw*.45,-roll*.35);
 for(let i=0;i<2;i++){
  let k=i?'R':'L';r('Arm'+k,...arms[i]);r('Elbow'+k,...elbows[i]);r('Hand'+k,...hands[i]);
  let blink=cl==='idle'?E(1-Math.abs(u-.73)/.045):cl==='cast'?E(1-Math.abs(t-.45)/.17):0;tr('Lid'+k,0,-.155*blink,.164*E((blink-.10)/.32));tr('Iris'+k,.0028*Math.sin(a),.0014*Math.sin(a+.7),0);
  for(let j=0;j<4;j++)r('Finger'+k+j,cl==='idle'&&k==='R'?-3: -8-force*11,0,(j-1.5)*(cl==='idle'&&k==='R'?8:4));
 }
 hair.forEach((n,i)=>{let b=baseEuler[n],v=Math.sin(a-i*.54);r(n,b[0]+(/^(Sweep|FrontTemple)/.test(n)?0.55:n.startsWith('FrontCurl')?1.5:3)*v+force*(/^(Sweep|FrontTemple)/.test(n)?0.6:2.5),b[1]+v*(/^(Sweep|FrontTemple)/.test(n)?.35:1.6),b[2]+v*(/^(Sweep|FrontTemple)/.test(n)?.35:1.6));});
 skirts.forEach((n,i)=>{let b=baseEuler[n],v=Math.sin(a-i*.48);r(n,b[0]+v*(cl==='walk'?7:2)-force*3,b[1],b[2]+v*3);});
 viewer._fk(0);
 if(!dead)for(let i=0;i<2;i++){
  let k=i?'R':'L',ph=(u+i*.5)%1,sw=ph>.59,v=sw?(ph-.59)/.41:ph/.59,z=cl==='walk'?(sw?-.18+.36*E(v):.18-.36*E(v)):0,up=cl==='walk'&&sw?.13*Math.sin(Math.PI*v)**2:0;
  if(['jump','knock','victory'].includes(cl))up+=Math.max(0,root[1]+.024);
  let neutral=['idle','cast','attack','stun'].includes(cl),stance=neutral?(i?.105:-.12):0;leg(k,[(i?1:-1)*(neutral?.145:.125),.086+up,z+stance],(i?1:-1)*8);
 }
}
const allies=[[-1.28,1.02,210],[1.32,1.03,260],[0,2.2,180],[2.04,-.35,310],[-.89,-1.89,380],[.90,-1.9,410],[0,2.52,580],[0,-3.15,30]];
let healPreview='ally';
const candidates=()=>[...allies.map(([x,z,hp],i)=>({id:i,x,z,hp,max:600})),{id:-1,x:0,z:0,hp:healPreview==='self'?90:600,max:600}].filter(o=>Math.hypot(o.x,o.z)<=2.8&&o.hp<o.max).sort((a,b)=>a.hp/a.max-b.hp/b.max||a.id-b.id).slice(0,1);
function events(t,rank=star){return candidates().map((o,i)=>({...o,launch:.82+i*.085,arrive:1.60+i*.15,amount:Math.min(o.max-o.hp,Math.round((60+3*data.atk[rank-1])*mult))})).filter(o=>t>=o.arrive).map(o=>({...o,type:'heal',mana:rank>=2?15:0,protectUntil:o.arrive+(tier>=1?2.8:1.8),reduction:.15}));}
function status(t){let e=events(t),fly=candidates().some((o,i)=>t>=.82+i*.085&&t<1.60+i*.15);return {events:e,flight:fly,avoid:star===3&&fly,selfProtect:tier===2&&e.some(o=>t<o.protectUntil)};}
function source(t,k){
 let key=[star,clip,variant(),t,k].join('/');if(cache.has(key))return cache.get(key);
 let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();let p;
 try{pose(t);p=vfxPoint(viewer.W[viewer.jidx['Palm'+k]],0,-.04,.025);}finally{viewer.W=W;viewer.pose=P;}
 cache.set(key,p);return p;
}
const dist=()=>training.preset==='auto'?3.4:training.preset==='near'?2.2:training.preset==='far'?6:training.distance;
function contact(){return training.enabled&&clip==='attack'&&dist()<=data.range?{time:release()+.38,point:[0,1.04,dist()-.19],type:'hit'}:null;}
let commands=[];
const glow=(p,r,col,a)=>{if(r>.001&&a>.001)commands.push({kind:'glow',p,r,col,a:C(a)});};
const ribbon=(pts,w,col,a)=>{if(w>.001&&a>.001&&pts.length>1)commands.push({kind:'ribbon',pts,w,col,a:C(a)});};
const ring=(x,z,r,w,col,a,y=.065)=>{if(a>.001)commands.push({kind:'ring',p:[x,y,z],r,w,col,a:C(a),n:56});};
const arc=(fn,n=20)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function trail(fn,u,width,col,core,len=.25){let a=Math.max(0,u-len),p=arc(v=>fn(L(a,u,v)),22);ribbon(p,width,col,.42);ribbon(p,width*.30,core,.88);}
function butterfly(p,t,size,seed,alpha=1){
 let flap=.25+.75*(.5+.5*Math.cos(t*25+seed)),ang=.35*Math.sin(t*3+seed),ca=Math.cos(ang),sa=Math.sin(ang);
 const loc=(x,y,z)=>[p[0]+size*(x*ca-z*sa),p[1]+size*y,p[2]+size*(x*sa+z*ca)];
 for(let sg of [-1,1])for(let w=0;w<2;w++){
  let shape=w===0?[[0,0],[.35,.67],[.78,1.02],[1.04,.69],[.85,.27],[.39,.06],[0,0]]:[[0,0],[.45,.10],[.78,-.13],[.67,-.51],[.27,-.39],[0,0]],pts=[];
  for(let i=1;i<shape.length;i++)for(let j=0;j<4;j++){let f=j/4,x=L(shape[i-1][0],shape[i][0],f),y=L(shape[i-1][1],shape[i][1],f);pts.push(loc(sg*x*flap,y,sg*x*.22*Math.cos(t*16+seed)));}
  pts.push(loc(0,0,0));ribbon(pts,.017,green,.72*alpha);ribbon(pts,.006,white,.95*alpha);
  let tip=loc(sg*.50*flap,w===1?-.18:.45,0);glow(tip,size*.55,mint,.32*alpha);ribbon([loc(0,0,0),tip],.006,mint,.85*alpha);
 }
 ribbon([loc(0,-.28,0),loc(0,.27,0)],.012,white,.95*alpha);
 for(let sg of [-1,1])ribbon([loc(0,.25,0),loc(sg*.18,.44,0),loc(sg*.27,.49,0)],.006,mint,.8*alpha);
}
function aura(x,z,t,f){
 ring(x,z,.34+.025*Math.sin(t*5),.045,green,.62*f);
 for(let k=0;k<3;k++){let a=k*2.094+t*1.7;ribbon(arc(u=>[x+(.35-.14*u)*Math.cos(a+u*1.6),.10+u*.95,z+(.35-.14*u)*Math.sin(a+u*1.6)],15),.026,green,.48*f);}
 glow([x,.11,z],.41,green,.16*f);
}
function art(t){
 commands=[];particles=[];flash=0;
 if(clip==='idle'&&star>=2)for(let i=0;i<(star===3?3:1);i++){let a=t/3.8*Math.PI*2+i*2.1;butterfly([Math.sin(a)*(.63+i*.13),1.85+.22*Math.sin(a+i),Math.cos(a)*.47],t,.12,i,.55);}
 if(clip==='attack'){
  let f=release(),h=contact(),k=variant()===1?'L':'R',A=source(f,k),B=h?h.point:[0,1.04,Math.min(dist(),data.range)],u=C((t-f)/.38);
  const fn=v=>{let p=mix(A,B,v),q=Math.sin(Math.PI*v);return [p[0]+q*.28*Math.sin(v*6+variant()),p[1]+.32*q,p[2]];};
  if(t>f-.22&&t<f){let w=E((t-f+.22)/.22),p=vfxPoint(viewer.W[viewer.jidx['Palm'+k]],0,-.04,.025);glow(p,.22*w,green,.8);for(let i=0;i<3;i++)ribbon(arc(v=>[p[0]+.14*Math.cos(v*5+t*13+i*2),p[1]+.12*Math.sin(v*5+t*13+i*2),p[2]+(v-.5)*.18],14),.018,mint,.72*w);}
  if(t>=f&&t<=f+.38){trail(fn,u,.085,green,white,.45);glow(fn(u),.20,mint,.9);for(let i=0;i<3;i++)ribbon(arc(v=>{let q=fn(Math.max(0,u-v*.24));return [q[0]+.07*Math.cos(v*8+t*10+i*2),q[1]+.07*Math.sin(v*8+t*10+i*2),q[2]];},14),.019,lime,.55);}
  if(h&&t>=h.time&&t<h.time+.36){let a=(t-h.time)/.36,f=1-a;glow(B,.36*f,white,.9*f);ring(0,dist(),.12+.55*E(a),.045*f,green,.8*f);for(let i=0;i<9;i++){let v=i*2.399,r=.08+.43*a,p=[B[0]+Math.cos(v)*r,B[1]+.17*Math.sin(a*Math.PI)+Math.sin(v)*r,B[2]+Math.sin(v*2)*.15*a];ribbon([p,mix(p,B,.26*f)],.023*f,mint,.8*f);}}
 }
 if(clip==='cast'){
  let w=K(t,[[0,0],[.23,.25],[.72,1],[1.18,.5],[1.65,0],[4.7,0]]);
  if(w>0){
   for(let k of ['L','R']){let p=vfxPoint(viewer.W[viewer.jidx['Palm'+k]],0,-.04,.025);glow(p,.25*w,green,.8*w);for(let i=0;i<2;i++)ribbon(arc(v=>[p[0]+.20*Math.cos(v*5+t*6+i*3),p[1]+.19*Math.sin(v*5+t*6+i*3),p[2]+.16*v],20),.027*w,mint,.82*w);}

  }
  for(let [i,o] of candidates().entries()){
   let launch=.82+i*.085,arrive=1.60+i*.15,age=t-arrive,k=i%2?'R':'L',A=source(launch,k),B=[o.x,1.04,o.z];
   const fn=v=>{let q=Math.sin(Math.PI*v),p=mix(A,B,v),d=vfxNorm([B[2]-A[2],0,A[0]-B[0]]);return [p[0]+d[0]*q*.36*Math.sin(v*6+i),p[1]+q*(.42+.07*i)+.055*q*Math.sin(v*13+i),p[2]+d[2]*q*.36*Math.sin(v*6+i)];};
   const fromFlight=commands.length;
   if(t>=launch&&t<arrive){let u=C((t-launch)/(arrive-launch));trail(fn,u,.045,green,mint,.36);butterfly(fn(u),t,.18+(star-1)*.018,i);for(let j=1;j<=4;j++)glow(fn(Math.max(0,u-j*.075)),.052*(1-j/5),mint,.6*(1-j/5));}
   for(let j=fromFlight;j<commands.length;j++)commands[j].healScope='flight';
   const fromTarget=commands.length;
   if(age>=0&&age<.55){let u=age/.55,f=1-u;glow(B,.43*f,white,.9*f);for(let j=0;j<5;j++){let a=j*2.399+t*1.2;glow([o.x+.25*Math.cos(a),.48+u*.9,o.z+.25*Math.sin(a)],.075*f,mint,.85*f);}let y=1.58+.35*u;ribbon([[o.x-.085,y,o.z],[o.x+.085,y,o.z]],.026,green,.9*f);ribbon([[o.x,y-.085,o.z],[o.x,y+.085,o.z]],.026,green,.9*f);if(star>=2)glow([o.x,1.74+.18*u,o.z],.14*f,'#83baff',.85*f);}
   if(age>=0&&age<(tier>=1?2.8:1.8))aura(o.x,o.z,t,1-E((age-(tier>=1?2.45:1.45))/.35));
   for(let j=fromTarget;j<commands.length;j++)commands[j].healScope='target';
  }
  let st=status(t); // Passive self protection does not create a second healing marker.
  if(st.avoid)for(let i=0;i<3;i++)ribbon(arc(u=>{let a=u*4.5+t*1.5+i*2.094,r=.55+.16*Math.sin(u*Math.PI);return [Math.cos(a)*r,.32+1.78*u,Math.sin(a)*r];},28),.048,green,.32);
 }
}
function scene(){
 if(!training.enabled&&clip!=='cast')return [];let out=[];
 const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});
 const dummy=(x,z,hp,max,ally)=>{
  let c=ally?'#638f7a':'#a66e54';
  for(let [p,s,col] of [[[0,.055,0],[.46,.11,.44],'#34483d'],[[0,.44,0],[.13,.64,.15],'#76634a'],[[0,.91,0],[.43,.55,.31],c],[[0,1.30,0],[.29,.29,.28],'#c4ae8e']])box([x+p[0],p[1],z+p[2]],s,col);
  box([x,1.61,z],[.46,.044,.055],'#304039');box([x-.23*(1-hp/max),1.613,z],[.46*hp/max,.048,.058],ally?'#68d78b':'#d46f5c');
 };
 if(clip==='cast'){let ev=events(clock);for(let [i,o] of allies.entries()){let h=ev.find(e=>e.id===i);dummy(o[0],o[1],Math.min(600,o[2]+(h?.amount||0)),600,true);}}
 else if(clip==='attack'){let h=contact();dummy(0,dist(),h&&clock>=h.time?600-data.atk[star-1]:600,600,false);}
 return out;
}
function reference(){
 let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();
 try{
  pose(0,true);
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360"><rect width="720" height="360" fill="#192520"/><text x="360" y="22" text-anchor="middle" fill="#c6dfaa" font-size="16">Мавка · '+star+'★</text>';
  const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],F=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];
  for(let k=0;k<3;k++){
   let a=[28,90,180][k]*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cx=120+240*k,faces=[];
   const project=p=>[cx+85*(p[0]*ca-p[2]*sa),315-85*(p[1]+.13*(p[0]*sa+p[2]*ca)),p[0]*sa+p[2]*ca+.13*p[1]];
   for(let p of parts){
    if(star<p.st[0]||star>p.st[1])continue;
    let m=viewer.W[viewer.jidx[p.j]],vs=V.map(v=>project(vfxPoint(m,...v.map((x,i)=>p.c[i]+x*p.s[i]/2))));
    for(let [ix,n] of F){
     let x=m[0]*n[0]+m[4]*n[1]+m[8]*n[2],y=m[1]*n[0]+m[5]*n[1]+m[9]*n[2],z=m[2]*n[0]+m[6]*n[1]+m[10]*n[2];
     if(x*sa+z*ca+.13*y<0)continue;
     let sh=.76+.28*Math.max(0,y)+.12*Math.max(0,z),rgb=mvHex(p.col).map(v=>Math.round(C(v*sh)*255)),color='rgb('+rgb.join(',')+')';
     faces.push({d:ix.reduce((sum,i)=>sum+vs[i][2],0)/4,svg:'<polygon points="'+ix.map(i=>vs[i].slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ')+'" fill="'+color+'" stroke="'+color+'" stroke-width=".27"/>'});
    }
   }
   svg+=faces.sort((a,b)=>a.d-b.d).map(f=>f.svg).join('')+'<text x="'+cx+'" y="341" text-anchor="middle" fill="#b9c9b0" font-size="13">'+['3/4','Збоку','Ззаду'][k]+'</text>';
  }
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>');
 }finally{viewer.W=W;viewer.pose=P;}
}
const pu=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return pu.call(this,dt);};
const pp=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else pp(t);};
const nativeSample=forgeSamplePose;forgeSamplePose=function(t,d,repeat=false){
 if(id===H&&forgeNativeLoop()){pose(((t%d)+d)%d);return;}
 return nativeSample(t,d,repeat);
};
const nativeEffects=forgeSampleEffects;forgeSampleEffects=function(dt,t,d,repeat=false){
 if(id===H){art(forgeNativeLoop()?((t%d)+d)%d:Math.min(t,d));return;}
 return nativeEffects(dt,t,d,repeat);
};
const pe=effects;effects=function(dt){if(id===H)art(clock);else pe(dt);};
const pd=clipDuration;clipDuration=function(){return id===H?duration():pd();};
const pdi=trainingDistance;trainingDistance=function(){return id===H?dist():pdi();};
const pc=trainingContact;trainingContact=function(){if(id===H){training.contact=contact();return training.contact;}return pc();};
const pcam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect(),fit=clip==='cast'||(training.enabled&&clip==='attack');viewer.target=[0,1.30,clip==='attack'&&fit?dist()*.43:0];viewer.dist=(fit?(clip==='cast'?9.5:6.4+dist()*.55):(star===3?7.2:6.2))*Math.max(1,.92/(rect.width/Math.max(1,rect.height)));}return pcam(dt);};
const pst=syncTraining;syncTraining=function(){
 if(id!==H)return pst();for(let name of ['mouseLab','mashaPoisonLab','sirkoGuardTest']){let e=document.getElementById(name);if(e)e.hidden=true;}
 $('#dummyDistance').min='1.5';$('#dummyDistance').value=dist();$('#dummyValue').textContent=dist().toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));
 let el=$('#trainingStatus'),st=status(clock);el.hidden=!training.enabled&&clip!=='cast';el.style.color='#a9efaa';el.textContent=clip==='cast'?'Q · '+st.events.length+'/1 зцілено · '+(st.flight?'МЕТЕЛИКИ В ПОЛЬОТІ':'')+(st.avoid?' · ПОКРОВ ЛІСУ':''):clip==='attack'?(contact()?'МАГІЧНИЙ ПАГІН':'ПОЗА ДАЛЬНІСТЮ'):'Духи лісу';
 let p=$('#mavkaStatus');if(p)p.textContent=clip==='cast'?'HP +'+st.events.reduce((s,o)=>s+o.amount,0)+' · мана +'+st.events.reduce((s,o)=>s+o.mana,0)+' · під захистом '+st.events.filter(o=>clock<o.protectUntil).length+(st.selfProtect?' + Мавка':''):'Оберіть Q для перевірки однієї цілі.';
};
const pi=renderInfo;renderInfo=function(){
 pi();if(id!==H)return;let src=refCache.get(star);if(!src){src=reference();refCache.set(star,src);}$('#ref').src=src;$('#bigref').src=src;$('#refnote').textContent='Три ракурси нової моделі поточної зірки.';
 let lab=document.createElement('div');lab.innerHTML='<hr><strong>Стенд лісового лікування</strong><div class="controls"><button id="mavkaHeal">Q · один союзник</button><button id="mavkaSelf">Q · самолікування</button></div><label class="hint">Поріг пасивки <select id="mavkaTier"><option value="0">База</option><option value="1">2</option><option value="2">3</option></select></label><label class="hint">Множник заклять <select id="mavkaMult"><option value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select></label><p class="hint" id="mavkaStatus"></p>';$('#abilities').append(lab);
 lab.querySelector('#mavkaTier').value=String(tier);lab.querySelector('#mavkaMult').value=String(mult);
 lab.querySelector('#mavkaTier').onchange=e=>{tier=+e.target.value;syncTraining();};lab.querySelector('#mavkaMult').onchange=e=>{mult=+e.target.value;syncTraining();};lab.querySelector('#mavkaHeal').onclick=()=>{healPreview='ally';setClip('cast');};lab.querySelector('#mavkaSelf').onclick=()=>{healPreview='self';setClip('cast');};
};
const pl=load;load=function(n){if(n===H){tier=0;mult=1;cache.clear();}pl(n);if(n===H){viewer._forgeCamera=null;state.yaw=28;state.pitch=13;}};
const pcl=setClip;setClip=function(c){if(id===H){cache.clear();if(c==='cast'||c==='attack'){training.enabled=true;state.yaw=43;viewer._forgeCamera=null;}}pcl(c);};
window.mavkaQA={originalParts,model,pose,art,commands:()=>commands.slice(),scene,candidates,events,status,contact,reference,setTier:t=>{tier=t;},setMultiplier:m=>{mult=m;},setHealPreview:m=>{healPreview=m==='self'?'self':'ally';}};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';if(!$('#mobilePick').querySelector('[value="'+H+'"]'))$('#mobilePick').append(opt);renderCatalog();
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
const play=document.createElement('div');play.className='forge-section-title';play.innerHTML='<span>Таймлайн і відтворення</span><small>60 FPS</small>';q('.timeline-meta').before(play);
const mq=matchMedia('(max-width:900px)');mq.addEventListener?.('change',()=>{if(!mq.matches)tab('viewer',false);expand(false)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* HARE_GLITCH_AFTERIMAGE_V1 — frozen takeoff silhouette, separate from smooth particle migration. */
/* HARE_PHASE_AFTERIMAGE_V2 — projected model silhouettes, no scanline or cube fragments. */
(function harePhaseAfterimage(){
'use strict';
const H='hare',start=.23,sample=.229;
let overlay=null,mask=null,tint=null,snapshot=null;
const clamp01=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp01(x);return x*x*(3-2*x);};
function timing(t,rank){let age=t-start,duration=rank===3?1.20:.78;return {age,duration,alpha:age<0||age>=duration?0:(.85+.15*ease(age/.055))*(1-ease((age-duration*.38)/(duration*.62)))};}
function frozen(){
 const z=training.enabled?trainingDistance():4.5;
 if(snapshot?.owner===viewer&&snapshot.rank===star&&snapshot.z===z)return snapshot.parts;
 const oldPose=viewer.pose,oldW=viewer.W,oldAmb=viewer.amb,parts=[];
 let origin=[0,1.02,0];
 try{
  viewer.pose=viewer._emptyPose();viewer.W=[];harePose(sample);
  const root=viewer.W[viewer.jidx.Root];if(root)origin=[root[12],root[13],root[14]];
  for(const p of viewer.parts){
   if(p.st&&(star<p.st[0]||star>p.st[1]))continue;
   const joint=viewer.W[p.ji];if(!joint)continue;
   const m=mvMul(joint,p.mat),corners=[];
   for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])corners.push(vfxPoint(m,x*p.s[0]/2,y*p.s[1]/2,z*p.s[2]/2));
   parts.push(corners);
  }
 }finally{viewer.pose=oldPose;viewer.W=oldW;viewer.amb=oldAmb;}
 snapshot={owner:viewer,rank:star,z,parts,origin};return parts;
}
function hull(points){
 const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],hi=[];
 for(const a of p){while(lo.length>1&&cross(lo.at(-2),lo.at(-1),a)<=0)lo.pop();lo.push(a);}
 for(const a of p.slice().reverse()){while(hi.length>1&&cross(hi.at(-2),hi.at(-1),a)<=0)hi.pop();hi.push(a);}
 return lo.slice(0,-1).concat(hi.slice(0,-1));
}
function ensure(){
 if(overlay)return;
 const parent=document.getElementById('viewport');if(!parent)return;
 overlay=document.createElement('canvas');overlay.id='hareGlitchAfterimage';overlay.setAttribute('aria-hidden','true');
 Object.assign(overlay.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1',display:'none'});
 parent.insertBefore(overlay,parent.querySelector('.overlay')||null);
 mask=document.createElement('canvas');tint=document.createElement('canvas');
}
function draw(T,camera,renderer){
 if(id!==H||clip!=='cast'||!viewer||(training.enabled?trainingDistance():4.5)>9){if(overlay)overlay.style.display='none';return;}
 const t=timing(clock,star);if(t.alpha<=.005){if(overlay)overlay.style.display='none';return;}
 ensure();if(!overlay)return;
 const base=renderer?.domElement||document.getElementById('cv'),w=base.width,h=base.height;if(!w||!h)return;
 if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h;}
 const ctx=overlay.getContext('2d');if(!ctx)return;
 let project;
 if(T&&camera){camera.updateMatrixWorld(true);const v=new T.Vector3();project=p=>{v.set(...p).project(camera);return v.z>=-1&&v.z<=1?[(v.x+1)*w/2,(1-v.y)*h/2]:null;};}
 else{const ya=viewer.yaw*Math.PI/180,pi=viewer.pitch*Math.PI/180,d=viewer.dist/viewer.zoom,a=viewer.target,eye=[a[0]+d*Math.cos(pi)*Math.sin(ya),a[1]+d*Math.sin(pi),a[2]+d*Math.cos(pi)*Math.cos(ya)],view=mvLookAt(eye,a,[0,1,0]),f=h/(2*Math.tan(.62/2));project=p=>{const v=vfxPoint(view,...p),depth=-v[2];return depth>.12?[w/2+v[0]*f/depth,h/2-v[1]*f/depth]:null;};}
 const polys=[];let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const part of frozen()){const ps=part.map(project);if(ps.some(p=>!p))continue;const poly=hull(ps);if(poly.length<3)continue;polys.push(poly);for(const p of poly){minX=Math.min(minX,p[0]);minY=Math.min(minY,p[1]);maxX=Math.max(maxX,p[0]);maxY=Math.max(maxY,p[1]);}}
 ctx.clearRect(0,0,w,h);
 if(!polys.length||maxX<0||maxY<0||minX>w||minY>h){overlay.style.display='none';return;}
 const pad=Math.max(8,Math.round(h*.025)),x0=Math.floor(Math.max(-pad,minX-pad)),y0=Math.floor(Math.max(-pad,minY-pad)),mw=Math.ceil(Math.min(w+pad,maxX+pad)-x0),mh=Math.ceil(Math.min(h+pad,maxY+pad)-y0);
 if(mw<2||mh<2)return;
 overlay.style.display='block';
 for(const c of [mask,tint]){if(c.width!==mw)c.width=mw;if(c.height!==mh)c.height=mh;}
 const m=mask.getContext('2d'),g=tint.getContext('2d');m.clearRect(0,0,mw,mh);m.fillStyle='#fff';
 for(const poly of polys){m.beginPath();m.moveTo(poly[0][0]-x0,poly[0][1]-y0);for(const p of poly.slice(1))m.lineTo(p[0]-x0,p[1]-y0);m.closePath();m.fill();}
 const col=star===3?'#8ff3df':star===2?'#c198e4':'#b28bd1',life=t.age/t.duration;
 g.globalCompositeOperation='source-over';g.clearRect(0,0,mw,mh);g.drawImage(mask,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,mw,mh);g.globalCompositeOperation='source-over';
 const origin=snapshot?.origin||[0,1.02,0],basePoint=project(origin)||[w/2,h*.55],z=training.enabled?trainingDistance():4.5;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.shadowColor=col;ctx.shadowBlur=Math.max(5,h*.012);
 // Two soft silhouettes sit behind the runner along the actual sampled dash path.
 for(let i=2;i>=1;i--){
  const at=Math.max(.23,clock-i*.105),p=harePath(at,z),aim=project([origin[0]+p[0],origin[1]+p[1],origin[2]+p[2]]);
  if(!aim)continue;
  const fade=t.alpha*(.24-i*.055)*(1-ease((life-.64)/.36));
  ctx.globalAlpha=Math.max(0,fade);ctx.drawImage(tint,x0+aim[0]-basePoint[0],y0+aim[1]-basePoint[1]);
 }
 // The origin echo is the rank-three decoy; lower ranks keep only a brief phase trace.
 const originFade=t.alpha*(star===3?.30:.16)*(1-ease((life-.58)/.42));
 ctx.globalAlpha=Math.max(0,originFade);ctx.drawImage(tint,x0,y0);
 ctx.shadowBlur=0;ctx.restore();
 window.hareGlitchAudit={rank:star,age:t.age,alpha:t.alpha,parts:polys.length,source:'projected-silhouette',boxEffects:0,scanBands:0};
}
const native=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){const r=native?.(T,scene,camera,renderer);draw(T,camera,renderer);return r;};
for(const C of [DomViewer,SoftViewer]){const old=C.prototype.render;C.prototype.render=function(){const r=old.apply(this,arguments);if(backend!=='three')draw();return r;};}
window.hareGlitchQA={timing,freeze:()=>id===H&&clip==='cast'?frozen():[],audit:()=>window.hareGlitchAudit};
})();

/* DOMOVYK_NATIVE_V1 — compact hearth guardian. */
(function installDomovyk(){
'use strict';
const H='domovyk',joints=[],parts=[],baseEuler={};
const ink='#362c29',wood='#67432c',coat='#6b5140',ochre='#aa7950',linen='#e1ca9f',skin='#c69a72',shade='#a97552',hair='#b7a58d',light='#e8ddc7',red='#863b35',gold='#d4a655',amber='#ffba50';
const J=(n,p,t,br=[0,0,0])=>{joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;};
const B=(j,c,s,col,st=[1,3],em=0)=>parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});
const C=x=>clamp(x,0,1),E=forgeEase;
function shell(j,c,r,ny,nx,paint){
 const dx=2*r[0]/nx,dy=2*r[1]/ny;
 for(let a=0;a<ny;a++)for(let b=0;b<nx;b++){
  const x=-r[0]+(b+.5)*dx,y=-r[1]+(a+.5)*dy,k=1-(x/r[0])**2-(y/r[1])**2;
  if(k<.09)continue;const z=r[2]*Math.sqrt(k);
  for(const sign of [-1,1])B(j,[c[0]+x,c[1]+y,c[2]+sign*z/2],[dx+.002,dy+.002,z+.002],paint(x,y,sign,a,b));
 }
}
J('Root',null,[0,0,0]);J('Body','Root',[0,.78,0]);J('Head','Body',[0,.55,.04]);J('Beard','Head',[0,-.17,.23]);J('Cap','Head',[0,.31,-.025]);J('Pouch','Body',[-.34,-.03,.12]);
shell('Body',[0,.17,0],[.39,.40,.265],7,7,(x,y,f,a,b)=>f>0&&Math.abs(x)<.115?linen:(a+b)%7===0?ochre:coat);
B('Body',[0,-.08,0],[.70,.115,.50],wood);B('Body',[0,-.08,.27],[.18,.145,.05],gold);B('Body',[0,-.08,.30],[.10,.075,.025],ink);
for(const s of [-1,1]){
 for(let i=0;i<4;i++){B('Body',[s*(.12+i*.012),.34-i*.105,.25],[.075,.079,.055],ochre);B('Body',[s*.073,.32-i*.105,.277],[.034,.034,.023],gold);}
 for(let i=0;i<3;i++)B('Body',[s*.18,-.16-i*.055,.018],[.34-i*.045,.12,.43-i*.025],i===0?coat:wood);
}
shell('Head',[0,.025,0],[.32,.30,.275],8,8,(x,y,f,a,b)=>f>0&&y>-.13?skin:(a+b)%6===0?hair:shade);
for(const s of [-1,1]){
 B('Head',[s*.31,-.005,0],[.11,.15,.13],shade);B('Head',[s*.338,.005,.046],[.06,.08,.06],skin);
 for(let i=0;i<3;i++)B('Head',[s*(.24+i*.024),-.04-i*.057,-.06],[.125-i*.01,.10,.26-i*.038],i===1?light:hair);
 B('Head',[s*.137,.073,.245],[.13,.084,.045],ink);B('Head',[s*.137,.068,.271],[.101,.054,.013],linen);B('Head',[s*.132,.069,.28],[.037,.053,.012],'#654d2b');B('Head',[s*.144,.080,.289],[.015,.018,.009],light);
 J('Brow'+s,'Head',[s*.137,.145,.265],[0,0,s*7]);B('Brow'+s,[0,0,0],[.148,.048,.045],hair);
 B('Head',[s*.22,-.065,.24],[.12,.10,.08],shade);B('Head',[s*.081,-.12,.30],[.15,.064,.10],hair);B('Head',[s*.14,-.143,.297],[.105,.075,.095],light);
}
B('Head',[0,.003,.302],[.105,.12,.15],skin);B('Head',[0,-.045,.373],[.15,.075,.072],shade);B('Head',[0,-.159,.284],[.12,.025,.035],ink);
for(let row=0;row<5;row++){const w=[.54,.51,.44,.32,.16][row],z=[.105,.12,.14,.12,.08][row];B('Beard',[0,-.045-row*.07,.04],[w,.081,z],row%2?hair:light);for(const s of [-1,1])B('Beard',[s*w*.30,-.045-row*.07,.04+z*.43],[w*.20,.079,.035],row%2?'#9d8c75':hair);}
B('Cap',[0,-.005,0],[.70,.11,.58],red);B('Cap',[0,.087,-.015],[.59,.13,.49],red);B('Cap',[0,.18,-.03],[.45,.105,.39],'#a44b3b');B('Cap',[.018,.25,-.04],[.30,.075,.29],red);
B('Cap',[0,-.021,.285],[.57,.045,.045],ochre);B('Cap',[0,-.021,.311],[.13,.09,.04],gold,[2,3]);B('Cap',[0,.31,-.04],[.13,.09,.13],linen,[3,3]);
B('Pouch',[0,-.07,0],[.20,.23,.17],wood);B('Pouch',[0,.045,.013],[.21,.06,.18],ochre);B('Pouch',[0,-.028,.095],[.053,.06,.03],gold);
for(const s of [-1,1]){
 const k=s<0?'L':'R';
 J('Arm'+k,'Body',[s*.36,.34,0],[0,0,s*8]);J('Elbow'+k,'Arm'+k,[0,-.265,0]);J('Hand'+k,'Elbow'+k,[0,-.235,0]);
 B('Arm'+k,[0,-.095,0],[.23,.27,.25],coat);B('Arm'+k,[0,-.015,0],[.27,.12,.28],ochre,[2,3]);B('Arm'+k,[0,-.025,.146],[.22,.035,.035],gold,[2,3]);
 B('Elbow'+k,[0,-.105,0],[.20,.235,.21],coat);B('Elbow'+k,[0,-.195,0],[.23,.076,.25],linen);
 B('Hand'+k,[0,-.045,.02],[.18,.17,.19],skin);B('Hand'+k,[-s*.075,.002,.081],[.072,.095,.082],shade);
 for(let i=0;i<3;i++)B('Hand'+k,[(i-1)*.047,-.075,.112],[.042,.07,.04],skin);
 J('Hip'+k,'Root',[s*.18,.41,0]);J('Knee'+k,'Hip'+k,[0,-.18,0]);J('Foot'+k,'Knee'+k,[0,-.18,0]);
 B('Hip'+k,[0,-.07,0],[.23,.21,.24],wood);B('Knee'+k,[0,-.075,0],[.21,.19,.23],ink);
 B('Foot'+k,[0,.02,.075],[.25,.13,.34],wood);B('Foot'+k,[0,-.03,.075],[.26,.04,.35],ink);B('Foot'+k,[0,.075,.12],[.23,.05,.22],ochre);
 B('Foot'+k,[0,.065,.09],[.24,.025,.06],gold,[2,3]);
}
J('Staff','HandR',[0,-.02,.04],[-9,0,0]);
B('Staff',[0,0,.12],[.075,.075,.48],wood);B('Staff',[0,0,.30],[.082,.082,.10],ochre);B('Staff',[0,0,.42],[.22,.22,.21],gold);B('Staff',[0,0,.53],[.155,.155,.07],amber,[1,3],.28);
for(const s of [-1,1]){B('Staff',[s*.115,0,.42],[.04,.17,.17],wood);B('Staff',[0,s*.115,.42],[.17,.04,.17],gold);}
B('Staff',[0,0,-.13],[.12,.12,.08],gold);B('Staff',[0,0,.42],[.28,.25,.13],gold,[2,3]);B('Staff',[0,0,.57],[.11,.11,.06],'#ffe8a6',[3,3],.75);
J('Mantle','Body',[0,.37,-.20]);J('MantleEnd','Mantle',[0,-.30,0]);
B('Mantle',[0,-.12,-.06],[.62,.31,.095],red,[2,3]);B('MantleEnd',[0,-.11,-.06],[.57,.25,.085],red,[2,3]);B('MantleEnd',[0,-.235,-.06],[.58,.045,.10],gold,[3,3]);
for(const s of [-1,1]){B('Body',[s*.27,.33,.15],[.16,.19,.23],gold,[3,3]);B('Body',[s*.27,.34,.283],[.11,.12,.034],amber,[3,3],.25);}
const data={name:'Домовик',no:29,price:2,role:'melee',class:'Воїн / Дух',origin:'Обійстя',hp:[650,1170,2106],atk:[32,53,87],range:1.3,as:.8,move:1.6,mana:60,colors:[skin,coat,wood,hair,red,gold,amber],q:'Хатній оберіг',qt:'Щит на себе: (120 + 4 ATK) × сила заклять, 5 с. Чинна формула гри.',p:'Господар на обійсті',pt:'Захист сусідніх союзників від магічної шкоди; параметри за Біблією TBD.',e2:'Посилене спорядження; передача залишку щита — запланована механіка.',e3:'Золоті накладки та посилений оберіг; імунітет до контролю під щитом — заплановано.',notes:'V1.1 · компактний казковий хранитель вогнища. Детальне обличчя, ступінчаста борода, коротка зброя з кріпленням до кисті, три форми, 10 кліпів, 3 варіанти атаки. Базові характеристики та чинний Q збережено.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#26221e"/><text x="320" y="160" fill="#edc58b" text-anchor="middle" font-size="32">Домовик</text><text x="320" y="210" fill="#d5ba95" text-anchor="middle" font-size="18">Хранитель вогнища · №29</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.1.0',name:data.name,archetype:'Omniknight / Abaddon',skills:{q:{id:'hearth_guard',base:120,atkMultiplier:4,duration:5}}}};
const D=()=>({idle:3.2,walk:.94,attack:1.12,cast:1.8,hit:.56,stun:1.65,knock:.95,jump:1.1,victory:2.6,death:1.85})[clip]||1.2;
function K(u,k){if(u<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(u<=k[i][0]){let a=k[i-1],b=k[i],v=E((u-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*v;}return k.at(-1)[1];}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*Math.PI*2,s=Math.sin(a),P=viewer.pose,I=viewer.jidx;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let yaw=2*s,lean=1.5*s,roll=1.7*s,ry=.009*s,rx=0,rz=0,armR=-16,armL=-9,elR=-20,elL=-16,staff=-9,wind=0,hit=0,hop=0;
 if(A==='walk'){yaw=6*s;lean=6;roll=3*s;rx=.025*s;ry=.018*(1-Math.cos(2*a));armR+=14*s;armL-=25*s;elR-=8*Math.max(0,s);elL-=10*Math.max(0,-s);}
 if(A==='attack'){
  const v=((attackIndex%3)+3)%3,sign=v===1?-1:1;
  wind=K(u,[[0,0],[.25,1],[.44,0],[1,0]]);hit=K(u,[[0,0],[.25,0],[.44,1],[.65,.65],[1,0]]);
  lean=-8*wind+18*hit;yaw=sign*(34*wind-27*hit);roll=sign*(5*wind-4*hit);rz=.10*hit-.045*wind;ry=-.035*wind;
  armR=v===2?-16+53*wind-80*hit:-16+30*wind-83*hit;armL=-9-23*wind+10*hit;elR=-20-43*wind+17*hit;elL=-16-18*wind;staff=-9+(v===2?50:16)*wind-13*hit;
 }
 if(A==='cast'){
  wind=K(u,[[0,0],[.27,1],[.44,.2],[1,0]]);hit=K(u,[[0,0],[.27,0],[.44,1],[.70,.70],[1,0]]);
  lean=-9*wind+8*hit;ry=-.04*wind;armR=-16-65*wind-92*hit;armL=-9-80*wind-70*hit;elR=-20-24*wind;elL=-16-25*wind;staff=-9-28*hit;
 }
 if(A==='hit'||A==='knock'){let f=K(u,[[0,0],[.20,1],[.5,.4],[1,0]]);lean=-17*f;roll=10*f;rz=-.09*f;hop=A==='knock'?.16*Math.sin(Math.PI*u):0;}
 if(A==='stun'){lean=5*s;roll=8*s;yaw=7*Math.cos(a);}
 if(A==='jump'||A==='victory'){hop=(A==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2)*.24;armR-=40*hop/.24;armL-=70*hop/.24;lean=-7*hop/.24;}
 if(A==='death'){let f=K(u,[[0,0],[.28,.48],[1,1]]);r('Root',0,0,-66*f);ry=.23*f;lean=18*f;armR+=30*f;armL-=30*f;}
 tr('Root',rx,ry+hop,rz);r('Body',lean,yaw,roll);r('Head',-lean*.55,-yaw*.58,-roll*.50);r('Beard',-lean*.45+3*Math.sin(a-.3),-yaw*.22,roll*.25);
 r('Cap',2*s,0,1.5*s);r('Pouch',4*s,0,5*s);r('Mantle',6+(A==='walk'?7+5*s:0)+10*hit,2*s,0);r('MantleEnd',4+5*Math.sin(a-.7)+8*hit,0,2*s);
 const variant=((attackIndex%3)+3)%3,side=A==='attack'?(variant===1?-1:1):0;
 r('ArmR',armR,side*(15*wind-9*hit),8+14*wind+(A==='cast'?18*hit:0));r('ArmL',armL,0,-8-13*wind-(A==='cast'?15*hit:0));r('ElbowR',elR,0,0);r('ElbowL',elL,0,0);r('Staff',staff,side*12*wind,side*17*hit);
 for(const side of ['L','R']){let d=side==='L'?-1:1,ph=s*d,step=A==='walk'?ph:0,lift=Math.max(0,step);
  r('Hip'+side,-28*step+8*wind-10*hit,0,0);r('Knee'+side,36*lift+12*wind,0,0);r('Foot'+side,15*step-36*lift,0,0);r('Brow'+d,0,0,d*(7+8*wind));}
 viewer._fk(0);
 // Maintain floor contact during idle and gait without changing airborne or death poses.
 if(A==='idle'||A==='walk'){
  let floor=Infinity;
  for(const part of parts){if(!part.j.startsWith('Foot'))continue;const m=viewer.W[I[part.j]],y=vfxPoint(m,...part.c)[1],h=(Math.abs(m[1])*part.s[0]+Math.abs(m[5])*part.s[1]+Math.abs(m[9])*part.s[2])*.5;floor=Math.min(floor,y-h);}
  if(Number.isFinite(floor))for(const m of viewer.W)m[13]-=floor;
 }
}
function art(t){
 particles=[];flash=0;
 if(clip==='attack'){
  const u=C(t/D()),f=Math.sin(Math.PI*C((u-.23)/.44));if(u>.23&&u<.67){
   let m=viewer.W[viewer.jidx.Staff],tip=vfxPoint(m,0,0,.55),base=vfxPoint(m,0,0,.14);
   fxLine(base,tip,.06*f,amber,.7);vfxP(tip,.14*f,'#ffe7aa',.85);
   if(u>.39&&u<.59)fxBurst(tip,C((u-.39)/.20),29,[gold,'#fff0c8',amber],10);
  }
 }
 if(clip==='cast'){
  const u=C(t/D()),charge=E((u-.08)/.25),release=E((u-.34)/.16),fade=1-E((u-.75)/.25);
  let p=vfxPoint(viewer.W[viewer.jidx.Staff],0,0,.55);
  if(u<.55)vfxP(p,.18+.18*charge,'#ffe9a8',.8*charge);
  if(u>.18&&fade>.01){let r=.43+release*.39;
   fxRing(0,0,.055,r,.045*fade,gold,.75*fade);fxRing(0,0,.09,r*.91,.018*fade,'#fff2bb',.9*fade);
   for(let i=0;i<10;i++){let k=i*Math.PI/5+t*.7,b=k+.22,lo=[Math.cos(k)*r,.12,Math.sin(k)*r],hi=[Math.cos(b)*r*.68,.80+release*.42,Math.sin(b)*r*.68];fxLine(lo,hi,.022*fade,amber,.45*fade);vfxP(hi,.065*fade,'#fff1c1',.58*fade);}
   if(u>.39&&u<.66)fxBurst([0,.66,0],C((u-.39)/.27),87,[gold,amber,'#fff3d1'],16);
  }
 }
}
const update=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return update.call(this,dt);};
const raw=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else raw(t);};
const fx=effects;effects=function(dt){if(id===H)art(clock);else fx(dt);};
const duration=clipDuration;clipDuration=function(){return id===H?D():duration();};
const distance=trainingDistance;trainingDistance=function(){return id===H?(training.preset==='far'?3.5:training.preset==='custom'?training.distance:1.3):distance();};
const priorContact=trainingContact;let cachedContact=null;
trainingContact=function(){
 if(id!==H)return priorContact();
 if(!training.enabled||clip!=='attack'){training.contact=null;return null;}
 const z=trainingDistance(),key=[z,star,attackIndex].join('/');
 if(cachedContact?.key===key)return training.contact=cachedContact.hit;
 const W=viewer.W,P=viewer.pose;let contact=null;viewer.W=[];viewer.pose=viewer._emptyPose();
 try{const boxes=dummyBoxes(z);for(let i=0;i<=36&&!contact;i++){const t=D()*(.25+i*.0125);pose(t);const m=viewer.W[viewer.jidx.Staff];for(let q=.34;q<=.58;q+=.06){const point=vfxPoint(m,0,0,q);if(overlapDummy(point,[.20,.20,.20],boxes)){contact={time:t,point};break;}}}}finally{viewer.W=W;viewer.pose=P;}
 cachedContact={key,hit:contact};return training.contact=contact;
};
const priorSync=syncTraining;syncTraining=function(){if(id!==H)return priorSync();const z=trainingDistance(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';const h=trainingContact();el.textContent=clip==='cast'?(clock<D()*.44?'ОБЕРІГ · ЗАРЯД':'ОБЕРІГ · ЩИТ НА СЕБЕ'):clip==='attack'?(h?(clock>=h.time?'КОНТАКТ':'ЗАМАХ'):'ПОЗА ДАЛЬНІСТЮ'):'ХРАНИТЕЛЬ ВОГНИЩА';el.style.color='#e8ca85';};
const cam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,.94,0];viewer.dist=5.1*Math.max(1,.9/(rect.width/Math.max(1,rect.height)));}return cam(dt);};
const priorInfo=renderInfo;renderInfo=function(){priorInfo();if(id===H)$('#refnote').textContent='Нативна модель Домовика · три ранги, без зовнішнього асету.';};
const catalog=renderCatalog;renderCatalog=function(){catalog();let e=document.querySelector('[data-id="domovyk"] .avatar');if(e)e.textContent='ДМ';};
const option=document.createElement('option');option.value=H;option.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(option);renderCatalog();
window.domovykQA={model:MODELS[H],pose,art,duration:D};
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


/* CHEES_GLOBAL_DEATH_V1 — shared, seekable voxel fracture for all character rigs. */
(function installGlobalDeath(){
'use strict';
const spec=Object.freeze({id:'voxel_fracture_v1',start:.28,releaseEnd:.49,cleanup:.96,desktopBudget:176,mobileBudget:92});
const C=x=>Math.max(0,Math.min(1,x)),E=x=>{x=C(x);return x*x*(3-2*x);},R=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const hex=c=>'#'+c.map(x=>Math.round(C(x)*255).toString(16).padStart(2,'0')).join('');
const accents={mavka:'#9bec91',fox:'#c797fa',magpie:'#c593ef',crayfish:'#d9a270',ivasyk:'#79d6ef',duckhealer:'#a1e7a5',zmey:'#ff9b55',hare:'#c8f2d1',greywolf:'#ab9ce4',vovkulaka:'#b7a3d8',sirko:'#e7c889',ryaba:'#ffdc80',kotsky:'#ac98e2'};
let cache=null,frameData=null,overlay=null,wrapped=null;
function profile(){return accents[id]||'#e4c19b';}
function collect(v,rank,budget){
 const parts=[];let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],total=0;
 for(let i=0;i<v.parts.length;i++){
  const p=v.parts[i];if(p.st[0]>rank||rank>p.st[1]||!v.W[p.ji]||!forgePiePartVisible(v,p))continue;
  const m=mvMul(v.W[p.ji],p.mat),o=[m[12],m[13],m[14]],s=p.s.map(Math.abs);
  if(!o.every(Number.isFinite)||o[1]<-.6||Math.max(...s)<.006)continue;
  for(let k=0;k<3;k++){let ex=(Math.abs(m[k])*s[0]+Math.abs(m[4+k])*s[1]+Math.abs(m[8+k])*s[2])*.5;min[k]=Math.min(min[k],o[k]-ex);max[k]=Math.max(max[k],o[k]+ex);}
  const weight=Math.max(.00002,s[0]*s[1]+s[1]*s[2]+s[2]*s[0]);total+=weight;parts.push({i,m,o,s,col:hex(p.col),end:total});
 }
 if(!parts.length)return {parts:[],chunks:[],center:[0,.8,0],height:1,radius:.65};
 const height=Math.max(.35,max[1]-min[1]),center=min.map((x,k)=>(x+max[k])*.5),radius=Math.max(.3,Math.max(max[0]-min[0],max[2]-min[2])*.5);
 for(const p of parts)p.release=spec.start+(1-C((p.o[1]-min[1])/height))*.14+R(p.i+5)*.045;
 // Stratified surface-area sampling: large voxels split into many equal-sided fragments,
 // detailed meshes retain their palette without spawning a draw call per source voxel.
 let chunks=[],at=0;
 for(let i=0;i<budget;i++){
  let pick=(i+.18+.64*R(i+51))*total/budget;while(at<parts.length-1&&parts[at].end<pick)at++;
  const p=parts[at],seed=i+1,axis=Math.floor(R(seed*7)*3),offset=p.s.map((s,k)=>s*(R(seed*13+k*23)-.5)*.85);
  offset[axis]=p.s[axis]*(R(seed*19)>.5?.40:-.40);
  const pos=vfxPoint(p.m,...offset),a=R(seed*29)*Math.PI*2,dx=pos[0]-center[0],dz=pos[2]-center[2],len=Math.hypot(dx,dz)||1;
  const unit=Math.max(.035,Math.min(.24,height*.063)),size=unit*(.42+.85*R(seed*31)),speed=(.55+R(seed*37)*1.1)*Math.max(.7,Math.min(2.2,height*.58));
  chunks.push({pos,col:p.col,size,release:p.release+R(seed*17)*.018,vx:(.68*dx/len+.55*Math.cos(a))*speed,vz:(.68*dz/len+.55*Math.sin(a))*speed,vy:(.35+R(seed*41)*1.15)*Math.max(.7,height*.55),spin:[150+R(seed*43)*310,120+R(seed*47)*330,90+R(seed*53)*420],seed});
 }
 return {parts,chunks,center,height,radius};
}
function sample(data,u,duration){
 const hidden=new Set(),fragments=[];
 for(const p of data.parts)if(u>=p.release)hidden.add(p.i);
 if(u>=spec.cleanup)return {hidden,fragments};
 for(const c of data.chunks){
  if(u<c.release)continue;
  const age=(u-c.release)*duration,life=C((u-c.release)/(spec.cleanup-c.release)),size=c.size*(1-E((life-.58)/.42));
  if(size<.003)continue;
  const floor=Math.max(.018,size*.5*Math.sqrt(3)),g=7.8,groundAge=(c.vy+Math.sqrt(c.vy*c.vy+2*g*Math.max(0,c.pos[1]-floor)))/g;
  let y=c.pos[1]+c.vy*age-.5*g*age*age;
  if(age>groundAge){const b=age-groundAge,v=(g*groundAge-c.vy)*.24;y=floor+Math.max(0,v*b-.5*g*b*b);}
  const travel=age<=groundAge?age:groundAge+(1-Math.exp(-(age-groundAge)*4))*.20;
  const p=[c.pos[0]+c.vx*travel,Math.max(floor,y),c.pos[2]+c.vz*travel];
  fragments.push({p,s:size,scale:[size,size,size],col:c.col,em:0,rot:mvQeuler(...c.spin.map(v=>v*age)),forgeSolid:true,forgeDeathFragment:true});
 }
 return {hidden,fragments};
}
function clear(){cache=null;frameData=null;if(overlay)overlay.style.display='none';}
const previousSet=setClip;setClip=function(c){clear();return previousSet(c);};
const previousLoad=load;load=function(n){clear();if(MODELS[n]){MODELS[n].meta=MODELS[n].meta||{};MODELS[n].meta.deathEffect=spec.id;}return previousLoad(n);};
for(const model of Object.values(MODELS)){model.meta=model.meta||{};model.meta.deathEffect=spec.id;}
const previousPose=forgeSamplePose;
forgeSamplePose=function(t,d,repeat=false){
 if(clip!=='death')return previousPose(t,d,repeat);
 // Freeze the actual death choreography only at fracture onset. Timeline seeks are deterministic.
 return previousPose(Math.min(t,d*spec.start),d,false);
};
const previousScene=sceneParticles;
sceneParticles=function(){const old=previousScene();return clip==='death'&&frameData?old.concat(frameData.fragments):old;};
function hideDuring(v,fn){
 if(clip!=='death'||!frameData||v!==viewer)return fn();
 const saved=[];
 try{
  for(const i of frameData.hidden){const p=v.parts[i];if(p){saved.push([p,p.st]);p.st=[4,4];}}
  return fn();
 }finally{for(const [p,st] of saved)p.st=st;}
}
function projectFactory(w,h){
 const ya=viewer.yaw*Math.PI/180,pi=viewer.pitch*Math.PI/180,d=viewer.dist/viewer.zoom,t=viewer.target,eye=[t[0]+d*Math.cos(pi)*Math.sin(ya),t[1]+d*Math.sin(pi),t[2]+d*Math.cos(pi)*Math.cos(ya)],view=mvLookAt(eye,t,[0,1,0]),f=h/(2*Math.tan(.62/2));
 return p=>{const a=vfxPoint(view,...p),depth=-a[2];return depth>.12?[w/2+a[0]*f/depth,h/2-a[1]*f/depth,f/depth]:null;};
}
function art(){
 if(clip!=='death'||!frameData||!cache||frameData.u>=spec.cleanup){if(overlay)overlay.style.display='none';return;}
 const u=frameData.u;if(u<.17){if(overlay)overlay.style.display='none';return;}
 const base=document.getElementById(backend==='three'?'threecv':'cv');if(!base?.width||!base.height)return;
 if(!overlay){overlay=document.createElement('canvas');overlay.id='forge-death-vfx';overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;';document.getElementById('viewport').append(overlay);}
 const w=base.width,h=base.height;if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h;}
 overlay.style.display='block';const ctx=overlay.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,w,h);
 const {center,height,radius}=cache.data,project=projectFactory(w,h),color=profile(),origin=[center[0],Math.max(.2,center[1]),center[2]],a=C((u-spec.start)/.58),fade=1-E(a);
 function glow(p,r,col,alpha){const q=project(p);if(!q||alpha<.004)return;const rr=Math.max(1,r*q[2]);let g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],rr);g.addColorStop(0,col);g.addColorStop(.24,col+'bb');g.addColorStop(1,col+'00');ctx.globalAlpha=C(alpha);ctx.fillStyle=g;ctx.fillRect(q[0]-rr,q[1]-rr,rr*2,rr*2);}
 function ring(rad,col,alpha,width){if(alpha<=.005)return;ctx.beginPath();for(let i=0;i<=64;i++){const t=i*Math.PI/32,q=project([center[0]+Math.cos(t)*rad,.055,center[2]+Math.sin(t)*rad]);if(!q)return;i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);}ctx.closePath();ctx.strokeStyle=col;ctx.lineWidth=width;ctx.globalAlpha=C(alpha);ctx.stroke();}
 ctx.save();ctx.globalCompositeOperation='lighter';
 const pulse=Math.exp(-(((u-.32)/.075)**2));glow(origin,height*.48,color,pulse*.68);glow(origin,height*.17,'#fff3d4',pulse*.90);
 if(u>=spec.start){const q=project(origin),px=q?q[2]:40,r0=Math.max(.20,radius*.32),rad=r0+a*Math.max(.95,radius*1.72);
 ring(rad,color,fade*.56,Math.max(1,px*.036*(1-a)));ring(rad*.94,'#fff0c8',fade*.36,Math.max(.8,px*.012));
 for(let i=0;i<28;i++){
  const angle=i*2.399963,travel=(.15+a*(.85+R(i*8)*1.5))*Math.max(.45,radius),y=Math.max(.06,origin[1]*(1-a)+Math.sin(a*Math.PI)*height*(.18+R(i*11)*.27)),p=[center[0]+Math.cos(angle)*travel,y,center[2]+Math.sin(angle)*travel],q=project(p),tail=project([p[0]-Math.cos(angle)*height*.09*fade,p[1]-.11*fade,p[2]-Math.sin(angle)*height*.09*fade]);
  if(q&&tail){ctx.globalAlpha=fade*(.22+.48*R(i*3));ctx.strokeStyle=i%4===0?'#fff5dc':color;ctx.lineWidth=Math.max(.7,q[2]*.013*fade);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...tail.slice(0,2));ctx.lineTo(...q.slice(0,2));ctx.stroke();}
  if(i%3===0)glow(p,height*.055,color,fade*.48);
 }}
 ctx.restore();ctx.save();ctx.globalCompositeOperation='source-over';
 if(u>=spec.start)for(let i=0;i<11;i++){let b=i*2.399,r=(.25+a*.95)*Math.max(.4,radius);glow([center[0]+Math.cos(b)*r,.08+a*.25,center[2]+Math.sin(b)*r],height*(.13+a*.12),'#b2a28f',Math.sin(Math.PI*C(a))*.11);}
 ctx.restore();
}
function installThree(){
 if(!threeView||wrapped===threeView)return;
 wrapped=threeView;const original=wrapped.draw;
 wrapped.draw=function(...args){const result=hideDuring(viewer,()=>original.apply(this,args));art();return result;};
}
for(const K of [DomViewer,SoftViewer]){const original=K.prototype.render;K.prototype.render=function(...args){const result=hideDuring(this,()=>original.apply(this,args));if(this===viewer&&backend!=='three')art();return result;};}
const previousEffects=forgeSampleEffects;
forgeSampleEffects=function(dt,t,d,repeat=false){
 const result=previousEffects(dt,t,d,repeat);installThree();
 if(clip!=='death'){if(frameData||cache)clear();return result;}
 const u=C(t/d),rank=viewer.star,budget=matchMedia('(max-width: 760px), (pointer: coarse)').matches?spec.mobileBudget:spec.desktopBudget;
 if(u>=spec.start&&(!cache||cache.viewer!==viewer||cache.rank!==rank||cache.budget!==budget)){
  cache={viewer,rank,budget,data:collect(viewer,rank,budget)};
 }
 if(cache){frameData={...sample(cache.data,u,d),u};}
 else frameData={hidden:new Set(),fragments:[],u};
 // Legacy death smoke/bursts are replaced by the dedicated shared art layer after fracture.
 if(u>=spec.start)particles=[];
 window.forgeDeathAudit={hero:id,rank,progress:u,sourceParts:cache?.data.parts.length||0,hidden:frameData.hidden.size,fragments:frameData.fragments.length,budget,finished:u>=spec.cleanup};
 return result;
};
window.forgeDeathQA={spec,collect,sample,audit:()=>window.forgeDeathAudit,roster:()=>Object.keys(MODELS)};
})();


/* MYKYTA_NATIVE_V5 — signature fade-bolt silhouettes, spell extraction and distinct copied magic. */
(function installMykyta(){
'use strict';
const H='mykyta';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={};
const dark='#17352d',green='#285c43',jade='#36785a',gold='#c9a35a',lightGold='#f1d78c',fur='#bc5d29',orange='#e08b3f',cream='#f2d8af',ink='#302723',leather='#62432c',mint='#a6ffd0',emerald='#44dc83';
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
function ell(j,c,r,ny,nx,paint){const dx=2*r[0]/nx,dy=2*r[1]/ny;for(let a=0;a<ny;a++)for(let b=0;b<nx;b++){let x=-r[0]+(b+.5)*dx,y=-r[1]+(a+.5)*dy,k=1-(x/r[0])**2-(y/r[1])**2;if(k<.10)continue;let z=r[2]*Math.sqrt(k);for(const s of [-1,1])B(j,[c[0]+x,c[1]+y,c[2]+s*z*.5],[dx+.002,dy+.002,z+.002],paint(x,y,s,a,b));}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.99,0]);J('Head','Body',[0,.57,.035]);
ell('Body',[0,.20,0],[.35,.39,.245],7,7,(x,y,s,a,b)=>s>0&&Math.abs(x)<.10?cream:(a+b)%7===0?jade:dark);
B('Body',[0,-.055,0],[.59,.105,.43],leather);B('Body',[0,-.055,.237],[.13,.14,.065],gold);B('Body',[0,-.055,.278],[.072,.081,.026],dark);
for(const s of [-1,1]){
 const k=s<0?'L':'R';
 // Fitted lapels, stepped gold piping and separate skirt panels that clear legs.
 for(let i=0;i<5;i++){B('Body',[s*(.22-.027*i),.43-.087*i,.218],[.10,.10,.060],green);B('Body',[s*(.17-.022*i),.43-.087*i,.254],[.037,.10,.024],gold);}
 J('Skirt'+k,'Body',[s*.19,-.12,.01],[0,0,s*7]);
 for(let i=0;i<5;i++){B('Skirt'+k,[s*.035*i,-.058-.105*i,-.015],[.28+.025*i,.115,.39+.014*i],i%2?dark:green);B('Skirt'+k,[s*(.135+.047*i),-.058-.105*i,.193],[.045,.115,.045],gold);}
 B('Skirt'+k,[s*.16,-.51,.005],[.40,.065,.49],gold);
 J('Arm'+k,'Body',[s*.345,.40,.005],[0,0,s*12]);J('Elbow'+k,'Arm'+k,[0,-.31,0]);J('Hand'+k,'Elbow'+k,[0,-.285,0]);
 B('Arm'+k,[0,-.11,0],[.23,.29,.26],green);B('Arm'+k,[0,-.025,0],[.28,.13,.31],dark);B('Arm'+k,[0,-.024,.164],[.25,.04,.034],gold);
 B('Elbow'+k,[0,-.105,0],[.21,.25,.23],cream);B('Elbow'+k,[0,-.22,0],[.235,.10,.26],dark);B('Elbow'+k,[0,-.24,.14],[.19,.035,.035],gold);
 B('Hand'+k,[0,-.025,.015],[.17,.17,.18],leather);B('Hand'+k,[-s*.075,-.01,.07],[.075,.095,.105],leather);
 for(let i=0;i<3;i++)B('Hand'+k,[(i-1)*.049,-.055,.103],[.044,.078,.050],ink);
 J('Hip'+k,'Root',[s*.16,.61,0]);J('Knee'+k,'Hip'+k,[0,-.29,0]);J('Foot'+k,'Knee'+k,[0,-.25,0]);
 B('Hip'+k,[0,-.12,0],[.22,.31,.23],ink);B('Knee'+k,[0,-.09,0],[.18,.24,.20],leather);
 B('Foot'+k,[0,-.025,.08],[.23,.11,.32],ink);B('Foot'+k,[0,.035,.04],[.20,.09,.24],leather);B('Foot'+k,[0,-.07,.08],[.24,.036,.33],ink);
 B('Foot'+k,[0,.065,.14],[.21,.045,.09],gold,[2,3]);B('Arm'+k,[0,-.025,0],[.33,.115,.33],gold,[3,3]);
}
// Adult fox: angled cheeks, narrow eyes and tapered protruding muzzle.
ell('Head',[0,.035,0],[.35,.31,.28],8,9,(x,y,s,a,b)=>s>0&&y<-.045?cream:(a+b)%6===0?orange:fur);
for(let i=0;i<4;i++){let w=[.45,.36,.28,.19][i],h=[.20,.17,.14,.11][i];B('Head',[0,-.075+i*.018,.245+i*.073],[w,h,.09],cream);B('Head',[0,-.015+i*.016,.245+i*.073],[w*.73,.065,.087],orange);}
B('Head',[0,.045,.514],[.14,.11,.095],ink);B('Head',[0,.075,.555],[.075,.024,.016],'#746057');B('Head',[0,-.145,.355],[.21,.022,.035],ink);
for(const s of [-1,1]){
 const k=s<0?'L':'R';
 for(let i=0;i<4;i++)B('Head',[s*(.25+.038*i),-.035-.04*i,.12-.02*i],[.14-.02*i,.105,.20-.033*i],i===0?orange:cream);
 J('Ear'+k,'Head',[s*.23,.24,-.035],[0,0,-s*16]);
 for(let i=0;i<5;i++){let w=.21-i*.036;B('Ear'+k,[0,.04+i*.076,0],[w,.085,.15-i*.020],i===4?ink:fur);if(i<4)B('Ear'+k,[0,.04+i*.076,.077-i*.01],[w*.55,.075,.025],'#ca987c');}
 J('Eye'+k,'Head',[s*.175,.105,.247],[0,s*15,-s*8]);B('Eye'+k,[0,0,0],[.15,.095,.047],ink);B('Eye'+k,[0,-.004,.025],[.118,.052,.016],cream);B('Eye'+k,[-s*.012,0,.037],[.041,.051,.014],'#8caa4a');B('Eye'+k,[-s*.012,0,.046],[.018,.043,.012],ink);B('Eye'+k,[-s*.023,.016,.054],[.013,.014,.008],'#fff4d8');
 J('Brow'+k,'Head',[s*.175,.174,.26],[0,s*15,s*10]);B('Brow'+k,[0,0,0],[.17,.045,.055],ink);
}
// Articulated back mantle, deliberately narrow around tail root.
J('Cape','Body',[0,.43,-.22]);J('CapeEnd','Cape',[0,-.39,-.025]);
for(let i=0;i<5;i++){let y=-.04-i*.077,w=.53+i*.025;B('Cape',[0,y,-.035],[w,.082,.08],dark);for(const s of [-1,1])B('Cape',[s*w*.49,y,-.053],[.035,.082,.034],gold);}
for(let i=0;i<5;i++){let y=-.04-i*.072,w=.65-i*.018;B('CapeEnd',[0,y,-.04],[w,.077,.08],green,[2,3]);for(const s of [-1,1])B('CapeEnd',[s*w*.48,y,-.064],[.035,.077,.03],gold,[2,3]);}
B('CapeEnd',[0,-.355,-.035],[.60,.045,.09],lightGold,[3,3]);
J('Tail0','Root',[0,.81,-.22],[18,0,0]);for(let i=1;i<7;i++)J('Tail'+i,'Tail'+(i-1),[0,0,-.135],[i<3?10:-12,0,0]);
for(let i=0;i<7;i++){let w=[.15,.25,.34,.36,.29,.19,.085][i],h=w*.85,col=i>4?cream:i===0?fur:orange;B('Tail'+i,[0,0,-.062],[w*.75,h,.16],col);B('Tail'+i,[0,0,-.062],[w,h*.64,.16],col);}
 // Staff's grip stays fixed in right palm. Crown and physical crystal are geometry, not VFX.
J('Staff','HandR',[0,-.025,.068],[0,0,0]);
B('Staff',[0,.17,0],[.065,1.30,.065],leather);B('Staff',[0,-.49,0],[.09,.095,.09],gold);B('Staff',[0,.53,0],[.095,.12,.095],gold);
for(let i=0;i<5;i++){let y=.63+i*.075,w=[.08,.14,.18,.13,.065][i];B('Staff',[0,y,0],[w,.084,w],i%2?'#76d696':'#2b8a58',[1,3],.24);}
for(const s of [-1,1])for(let i=0;i<6;i++){let u=i/5,ang=Math.PI*u;B('Staff',[s*(.055+.16*Math.sin(ang)),.58+.40*u,0],[.075,.083,.086],i>3?lightGold:gold);}
for(const s of [-1,1]){B('Staff',[s*.19,.77,0],[.054,.16,.11],gold,[2,3]);B('Staff',[s*.22,.80,0],[.046,.10,.075],lightGold,[3,3]);B('Body',[s*.28,.40,.09],[.13,.12,.22],gold,[2,3]);}
J('Pouch','Body',[-.27,-.095,.12]);B('Pouch',[0,-.055,0],[.19,.18,.15],leather);B('Pouch',[0,.021,.015],[.20,.055,.16],gold);B('Pouch',[0,-.03,.09],[.045,.05,.025],lightGold);
// V2: layered high collar, cloth seams, gold filigree and gem settings.
for(const side of [-1,1]){
 const k=side<0?'L':'R';
 J('Collar'+k,'Body',[side*.23,.47,-.07],[0,side*18,-side*18]);
 B('Collar'+k,[0,.065,0],[.15,.22,.115],dark);
 B('Collar'+k,[0,.16,.008],[.15,.032,.12],gold);
 for(let i=0;i<5;i++){
  const y=-.09-i*.093, x=side*(.04+.026*i);
  B('Skirt'+k,[x,y,.207],[.024,.062,.025],jade);
  B('Skirt'+k,[x+side*.037,y-.018,.211],[.049,.021,.022],gold,[2,3]);
  B('Skirt'+k,[x-side*.024,y+.014,.211],[.038,.017,.022],lightGold,[3,3]);
 }
 for(let i=0;i<3;i++){B('Elbow'+k,[side*.063,-.176-i*.022,.121],[.022,.013,.025],gold);B('Arm'+k,[side*.055,-.065-i*.021,.146],[.028,.013,.023],lightGold,[2,3]);}
 B('Head',[side*.22,-.085,.229],[.14,.055,.065],cream);
 B('Head',[side*.274,-.11,.196],[.105,.043,.074],'#e8c498');
 B('HandR',[side*.065,-.028,.068],[.035,.13,.087],leather);
 B('Staff',[side*.084,.585,0],[.038,.095,.105],gold);
 B('Staff',[side*.125,.941,0],[.041,.115,.085],lightGold,[2,3]);
 B('Staff',[side*.156,.99,0],[.034,.095,.067],lightGold,[3,3]);
}
B('Body',[0,.36,.25],[.105,.13,.04],gold);
B('Body',[0,.36,.278],[.065,.085,.023],emerald,[1,3],.3);
for(let i=0;i<5;i++){const y=-.05-i*.064;B('Cape',[0,y,-.083],[.023,.042,.023],gold,[2,3]);for(const d of [-1,1])B('Cape',[d*(.023+i*.021),y,-.083],[.044,.019,.023],gold,[2,3]);}
for(let i=0;i<5;i++){const y=-.05-i*.064;B('CapeEnd',[0,y,-.087],[.022,.043,.023],lightGold,[3,3]);for(const d of [-1,1])B('CapeEnd',[d*(.12-i*.022),y,-.087],[.047,.022,.023],gold,[3,3]);}
for(let i=0;i<4;i++)B('Staff',[0,-.19+i*.049,0],[.085,.018,.085],i%2?gold:ink);
B('Staff',[0,.83,0],[.065,.16,.065],mint,[3,3],.6);
const data={name:'Лис Микита',no:21,price:2,role:'ranged',class:'Містик / Хитрун',origin:'Лісові',hp:[550,990,1782],atk:[40,66,109],range:4,as:1,move:2,mana:80,colors:[fur,cream,dark,green,gold,emerald],q:'Крадіжка закляття',qt:'Копіює останнє сумісне вороже закляття та застосовує його. Стенд демонструє три тестові типи магії.',p:'Майстер ілюзій',pt:'Посилює скопійовані закляття.',e2:'Отримує ману, коли вороги застосовують здібності.',e3:'Повторно застосовує вкрадене закляття зі зниженою силою.',notes:'V5 · фірмові арканні болти: розгалужена блискавка, вигнутий клинок і пронизуючий спис. Q: видиме вилучення чужої магії, її поглинання та три окремі стилі копії. Хореографія й IK V4 збережені. Характеристики стенда попередні; Q демонструє бойові події, не інтеграцію в автобій.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#172c25"/><text x="320" y="156" fill="#eac981" text-anchor="middle" font-size="35">Лис Микита</text><text x="320" y="204" fill="#a6e6bc" text-anchor="middle" font-size="18">№21 · Містик / Хитрун</text><text x="320" y="240" fill="#a6e6bc" text-anchor="middle" font-size="14">Native model preview · V5</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'5.0.0',name:data.name,archetype:'Rubick',skills:{q:{id:'spell_steal',source:'last_compatible_enemy_cast'},p:{id:'copied_spell_amp'},star2:{id:'enemy_cast_mana'},star3:{id:'recast_reduced_power'}}}};
const C=x=>clamp(x,0,1),E=x=>forgeEase(C(x)),D=()=>({idle:3.2,walk:.90,attack:1.16,cast:star===3?3.5:2.55,hit:.56,stun:1.65,knock:1.05,jump:1.05,victory:2.8,death:1.95})[clip]||1.2;
const V=()=>((attackIndex||0)%3+3)%3;
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(u<=keys[i][0]){let a=keys[i-1],b=keys[i];return a[1]+(b[1]-a[1])*E((u-a[0])/(b[0]-a[0]));}return keys.at(-1)[1];}
// The entire right arm follows a side-local grip target. No detached staff offset or head-crossing swing.
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((z,v,i)=>z+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1));
// All offsets are relative to one shared guard; keyframes describe distinct full-body attacks.
const guardGrip=[.765,.105,.20],guardAim=[.32,.94,.16];
const phrases=[
 {name:'Верхній замах',body:[[0,0,0,0,0,0,0],[.12,.025,-.03,-.035,-9,-18,-5],[.23,.050,-.075,-.075,-13,-31,-8],[.44,-.025,-.035,.10,17,17,6],[.51,-.015,-.055,.065,5,11,3],[.65,.008,-.023,.035,7,5,1],[1,0,0,0,0,0,0]],
 grip:[[0,...guardGrip],[.23,.70,.34,-.08],[.34,.79,.24,.05],[.44,.69,.15,.39],[.53,.76,.19,.28],[.72,.77,.12,.22],[1,...guardGrip]],
 aim:[[0,...guardAim],[.23,.49,.80,-.48],[.34,.70,.65,.25],[.44,.44,.28,.96],[.53,.43,.70,.60],[.72,.35,.92,.28],[1,...guardAim]],
 step:'R',dx:.045,dz:.15,left:[-14,18,24],sway:1},
 {name:'Бокова дуга',body:[[0,0,0,0,0,0,0],[.13,.07,-.04,.015,3,-24,-10],[.23,.09,-.065,.01,2,-43,-12],[.44,-.065,-.045,.065,10,31,11],[.53,-.045,-.06,.04,1,16,6],[.72,-.015,-.022,.02,3,-3,-1],[1,0,0,0,0,0,0]],
 grip:[[0,...guardGrip],[.23,.86,.12,-.09],[.34,.85,.18,.13],[.44,.67,.12,.40],[.55,.76,.13,.31],[.73,.79,.10,.20],[1,...guardGrip]],
 aim:[[0,...guardAim],[.23,.98,.30,-.46],[.34,1,.28,.10],[.44,.56,.27,.92],[.55,.60,.50,.70],[.73,.36,.91,.20],[1,...guardAim]],
 step:'L',dx:-.12,dz:.10,left:[-28,10,35],sway:-1},
 {name:'Арканний випад',body:[[0,0,0,0,0,0,0],[.15,-.035,-.065,-.045,9,10,5],[.23,-.025,-.095,-.055,12,16,3],[.35,.025,-.04,.055,7,-9,-3],[.44,.045,-.055,.13,23,-12,-6],[.52,.025,-.08,.085,6,-5,-3],[.68,.01,-.025,.025,4,0,0],[1,0,0,0,0,0,0]],
 grip:[[0,...guardGrip],[.23,.66,.03,-.10],[.35,.76,.08,.28],[.44,.67,.15,.45],[.52,.73,.11,.25],[.72,.77,.10,.20],[1,...guardGrip]],
 aim:[[0,...guardAim],[.23,.47,.86,-.25],[.35,.53,.42,.90],[.44,.48,.13,1],[.52,.40,.65,.70],[.72,.32,.94,.16],[1,...guardAim]],
 step:'R',dx:.02,dz:.22,left:[12,-22,14],sway:1}
];
function pathAt(u,keys){return keys[0].slice(1).map((_,i)=>K(u,keys.map(k=>[k[0],k[i+1]])));}
function stanceFoot(A,k,u){
 const d=k==='L'?-1:1,base=[d*.19,.088,k==='R'?-.045:.045];
 if(A==='attack'){
  const p=phrases[V()];if(k!==p.step)return base;
  const advance=K(u,[[0,0],[.11,0],[.34,1],[.65,1],[.89,0],[1,0]]);
  const lift=K(u,[[0,0],[.11,0],[.22,.065],[.34,0],[.65,0],[.77,.055],[.89,0],[1,0]]);
  return [base[0]+p.dx*advance,base[1]+lift,base[2]+p.dz*advance];
 }
 if(A==='cast'){
  if(k!=='L')return base;
  const advance=K(u,[[0,0],[.08,0],[.26,1],[.75,1],[.97,0],[1,0]]);
  const lift=K(u,[[0,0],[.08,0],[.17,.055],[.26,0],[.75,0],[.86,.05],[.97,0],[1,0]]);
  return [base[0]-.09*advance,base[1]+lift,base[2]+.12*advance];
 }
 if(A==='walk'){
  const f=(u+(k==='L'?0:.5))%1,swing=f>.58,q=swing?(f-.58)/.42:f/.58;
  return [base[0],.088+(swing?.105*Math.sin(Math.PI*E(q)):0),swing?-.21+.42*E(q):.21-.42*q];
 }
 return base;
}
function plantedLeg(k,target,toe=0){
 const W=viewer.W,I=viewer.jidx,R=W[I.Root],d=k==='L'?-1:1,origin=vfxPoint(R,d*.16,.61,0),a=.29,b=.25,delta=sub(target,origin),l=clamp(Math.hypot(...delta),.045,.5395),axis=norm(delta),end=add(origin,mul(axis,l)),along=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-along*along)),pole=[d*.10,0,1],p=norm(sub(pole,mul(axis,dot(pole,axis)))),knee=add(add(origin,mul(axis,along)),mul(p,h));
 W[I['Hip'+k]]=mvTRS(origin,mvSwing([0,-1,0],norm(sub(knee,origin))));
 W[I['Knee'+k]]=mvTRS(knee,mvSwing([0,-1,0],norm(sub(end,knee))));
 W[I['Foot'+k]]=mvTRS(end,mvQeuler(toe,d*9,0));
}
const staffPieces=parts.filter(p=>p.j==='Staff');
function staffClearance(){
 const W=viewer.W,I=viewer.jidx,B=W[I.Body],M=W[I.Staff],o=vfxPoint(B,0,0,0),x=[B[0],B[1],B[2]],y=[B[4],B[5],B[6]],z=[B[8],B[9],B[10]];
 let gap=Infinity;
 for(const p of staffPieces){
  const q=sub(vfxPoint(M,...p.c),o),r=[x,y,z].map(axis=>.5*(Math.abs(dot(axis,[M[0],M[1],M[2]]))*p.s[0]+Math.abs(dot(axis,[M[4],M[5],M[6]]))*p.s[1]+Math.abs(dot(axis,[M[8],M[9],M[10]]))*p.s[2]));
  const xx=dot(q,x),yy=dot(q,y),zz=dot(q,z);
  // Conservative envelope around head, muzzle, ears and collar, expressed in body space.
  if(yy+r[1]>=.23&&yy-r[1]<=1.40&&zz+r[2]>=-.40&&zz-r[2]<=.72)gap=Math.min(gap,xx-r[0]-.49);
 }
 return Number.isFinite(gap)?gap:1;
}
function sideStaff(A,phase,wind,hit){
 const W=viewer.W,I=viewer.jidx,B=W[I.Body],v=V(),wave=Math.sin(phase*Math.PI*2);
 const origin=vfxPoint(B,.345,.40,.005),walk=A==='walk',attack=A==='attack',cast=A==='cast';
 const grip=attack?pathAt(phase,phrases[v].grip):cast?pathAt(phase,[[0,...guardGrip],[.19,.76,.30,-.07],[.39,.73,.25,.12],[.53,.68,.14,.41],[.70,.76,.16,.24],[.82,.70,.18,star===3?.39:.22],[1,...guardGrip]]):[.765,.105+(walk?.035*wave:0),.20+(walk?.055*wave:0)];
 const aim=attack?pathAt(phase,phrases[v].aim):cast?pathAt(phase,[[0,...guardAim],[.19,.49,.9,-.35],[.39,.48,.93,.25],[.53,.47,.24,.96],[.70,.40,.90,.30],[.82,.47,star===3?.28:.9,star===3?.93:.25],[1,...guardAim]]):[.32,.94,.16+(walk?.12*wave:0)];
 function apply(extra){
  const target=vfxPoint(B,grip[0]+extra*.08,grip[1],grip[2]),delta=sub(target,origin),len=clamp(Math.hypot(...delta),.045,.594),axis=norm(delta),end=add(origin,mul(axis,len)),a=.31,b=.285,k=(a*a-b*b+len*len)/(2*len),h=Math.sqrt(Math.max(0,a*a-k*k));
  const pole=sub(vfxPoint(B,.99,-.10,.02),origin),perp=norm(sub(pole,mul(axis,dot(pole,axis)))),elbow=add(add(origin,mul(axis,k)),mul(perp,h));
  const d=norm(sub(vfxPoint(B,aim[0]+extra*.40,aim[1],aim[2]),vfxPoint(B,0,0,0))),q=mvSwing([0,1,0],d);
  W[I.ArmR]=mvTRS(origin,mvSwing([0,-1,0],norm(sub(elbow,origin))));
  W[I.ElbowR]=mvTRS(elbow,mvSwing([0,-1,0],norm(sub(end,elbow))));
  W[I.HandR]=mvTRS(end,q);
  W[I.Staff]=mvMul(W[I.HandR],mvTRS([0,-.025,.068],[0,0,0,1]));
 }
 // Keep a positive clearance even during anticipation, release, hit and recovery.
 apply(0);
 if(staffClearance()<.035){for(let i=1;i<=8;i++){apply(i/8);if(staffClearance()>=.035)break;}}
}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*Math.PI*2,s=Math.sin(a),P=viewer.pose,I=viewer.jidx;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let yaw=3*s,lean=1.6*s,roll=1.4*s,ry=.008*s,rz=0,rx=0,ar=-13,al=-8,er=-52,el=-12,sr=65,wind=0,hit=0,hop=0,ay=0,az=12,sy=0,sz=0;
 if(A==='walk'){yaw=9*s;lean=7;roll=4*s;rx=.023*s;ry=-.035+.018*(1-Math.cos(2*a));ar+=7*s;er-=7*s;al-=33*s;el-=18*Math.max(0,-s);}
 if(A==='attack'){
  const p=phrases[V()],v=V(),recoil=K(u,[[0,0],[.44,0],[.51,1],[.68,0],[1,0]]);
  wind=K(u,[[0,0],[.23,1],[.44,0],[1,0]]);
  hit=K(u,[[0,0],[.23,0],[.44,1],[.64,.52],[1,0]]);
  [rx,ry,rz,lean,yaw,roll]=pathAt(u,p.body);
  // Counterbalance, not a punch: empty hand trails the body and opens away from target.
  al+=p.left[0]*wind+p.left[1]*hit;el-=22*wind+10*recoil;
  az=12+p.left[2]*wind;ay=p.sway*10*wind;
 }
 if(A==='cast'){wind=K(u,[[0,0],[.19,1],[.38,.2],[1,0]]);hit=K(u,[[0,0],[.32,0],[.53,1],[.70,.65],[1,0]]);let repeat=star===3?K(u,[[0,0],[.72,0],[.82,1],[1,0]]):0;yaw=-24*wind+20*hit+12*repeat;lean=-12*wind+16*hit+8*repeat;roll=-6*wind+5*hit;rx=-.045*wind+.035*hit;ry=-.065*wind-.038*hit-.03*repeat;ar-=24*wind+35*hit+24*repeat;er-=20*wind;sr+=20*wind-32*hit-15*repeat;al-=65*wind+48*hit+22*repeat;el-=30*wind;rz=-.035*wind+.09*hit+.055*repeat;}
 if(A==='hit'||A==='knock'){let f=K(u,[[0,0],[.2,1],[.5,.4],[1,0]]);lean=-16*f;roll=10*f;rz=-.08*f;hop=A==='knock'?.16*Math.sin(Math.PI*u):0;}
 if(A==='stun'){lean=5*s;roll=7*s;yaw=6*Math.cos(a);}
 if(A==='jump'||A==='victory'){hop=(A==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2)*.22;ar-=24*hop/.22;al-=48*hop/.22;}
 if(A==='death'){let f=K(u,[[0,0],[.28,.48],[1,1]]);r('Root',0,0,-64*f);ry=.23*f;lean=15*f;ar+=25*f;al-=25*f;}
 tr('Root',rx,ry+hop,rz);r('Body',lean,yaw,roll);r('Head',-lean*.72,-yaw*.86,-roll*.64);
 r('ArmR',ar,A==='attack'?ay:10*wind-8*hit,A==='attack'?az:12+12*wind);r('ArmL',al,A==='attack'?0:-12*wind,A==='attack'?-12-5*wind:-12-16*wind-10*hit);r('ElbowR',er,0,0);r('ElbowL',el,0,0);r('Staff',sr,A==='attack'?sy:0,A==='attack'?sz:-9*wind+9*hit);
 for(const k of ['L','R']){let d=k==='L'?-1:1,step=A==='walk'?s*d:0,lift=Math.max(0,step);r('Hip'+k,-25*step+7*wind-6*hit,0,0);r('Knee'+k,31*lift+7*wind,0,0);r('Foot'+k,13*step-31*lift,0,0);r('Skirt'+k,4+10*lift+5*hit,0,d*(7+3*wind));r('Ear'+k,3*Math.sin(a+d),0,-d*(16+5*wind));r('Brow'+k,0,d*15,d*(10+8*wind));}
 const action=A==='attack'||A==='cast',lag=action?K(u,[[0,0],[.23,-.65],[.40,-1],[.56,1],[.77,-.32],[1,0]]):0;
 r('Cape',12+12*wind+19*hit+(A==='walk'?10+5*s:0),3*s+14*lag,5*lag);r('CapeEnd',8+4*Math.sin(a-.6)+16*hit+9*lag,8*lag,2*s-6*lag);
 for(let i=0;i<7;i++){const follow=action?K(C(u-i*.025),[[0,0],[.24,-1],[.54,1],[.72,-.4],[.85,0],[1,0]]):0;r('Tail'+i,(i===0?18:i<3?10:-12)+follow*(i===0?11:4),Math.sin(a-i*.52)*(i===0?10:4)+yaw*.20+follow*(i===0?22:9),2*Math.sin(a-i*.6)+follow*5);}
 r('Pouch',4*s,0,5*s);viewer._fk(0);if(A!=='death')sideStaff(A,u,wind,hit);
 if(A==='attack'||A==='cast'||A==='walk')for(const k of ['L','R'])plantedLeg(k,stanceFoot(A,k,u));
 if(A==='idle'||A==='walk'||A==='attack'||A==='cast'){let floor=Infinity;for(const p of parts){if(!p.j.startsWith('Foot'))continue;const m=viewer.W[I[p.j]],y=vfxPoint(m,...p.c)[1],h=(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2])*.5;floor=Math.min(floor,y-h);}if(Number.isFinite(floor))for(const m of viewer.W)m[13]-=floor;}
}
const spellTypes={fire:{name:'Вогняна хвиля',color:'#f9a84d',core:'#fff0af'},ice:{name:'Крижаний імпульс',color:'#67bdec',core:'#dafaff'},arcane:{name:'Магічний імпульс',color:'#b18cf6',core:'#efe1ff'}};
let lastCast={id:'arcane',time:0},previewMana=0;
function recordEnemyCast(event){if(!event||!spellTypes[event.id]||!Number.isFinite(event.time)||event.time<lastCast.time)return false;lastCast={id:event.id,time:event.time};if(star>=2)previewMana++;return true;}
function previewEvents(){const spell=lastCast.id,events=[{type:'spell_steal',spell,time:.38},{type:'copied_cast',spell,time:.53}];if(star===3)events.push({type:'copied_recast',spell,time:.82,reducedPower:true});return events.map(e=>({...e,time:e.time*D(),preview:true}));}
const dist=()=>training.preset==='far'?9.5:training.preset==='custom'?training.distance:training.preset==='near'?2.4:4.2;
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
// Native smooth VFX commands: one continuous strip per strand, not per-segment boxes.
const tip=()=>vfxPoint(viewer.W[viewer.jidx.Staff],0,.91,0);
let commands=[],launchCache=new Map();
const TAU=Math.PI*2;
function cmd(o){if(o.a>.004&&commands.length<100)commands.push(o);}
function glow(p,r,col,a,smoke=false){if(r>.002)cmd({kind:'glow',p,r,col,a:C(a),smoke});}
function ribbon(pts,w,col,a){if(pts.length>1&&w>.001)cmd({kind:'ribbon',pts,w,col,a:C(a)});}
function ring(p,r,w,col,a){if(r>.025)cmd({kind:'ring',p,r,w,col,a:C(a),n:56});}
function pointAt(phase){
 const key=[clip,V(),star,phase].join('/');
 if(launchCache.has(key))return launchCache.get(key).slice();
 const W=viewer.W,P=viewer.pose;let p;
 try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(D()*phase);p=tip();}
 finally{viewer.W=W;viewer.pose=P;}
 if(launchCache.size>40)launchCache.clear();launchCache.set(key,p.slice());return p;
}
function orb(p,r,a,col,core,t){
 if(a<=.005)return;
 glow(p,r*2.7,col,a*.23);glow(p,r*1.35,col,a*.64);glow(p,r*.52,core,a*.95);
 for(let n=0;n<3;n++){const pts=[];for(let i=0;i<=32;i++){
  const f=i/32,ang=f*TAU*.84+t*4+n*2.094,rr=r*(1.15+.22*Math.sin(f*TAU+n));
  pts.push([p[0]+rr*Math.cos(ang),p[1]+rr*Math.sin(ang)*Math.cos(n*1.05),p[2]+rr*Math.sin(ang)*Math.sin(n*1.05)]);
 }ribbon(pts,r*.12,col,a*.72);ribbon(pts,r*.032,core,a*.85);}
}
function flight(from,to,u,power,col,core,seed,steal=false){
 const f=C(u),head=mix(from,to,f),amp=(steal?.23:.12)*Math.sin(Math.PI*f);
 head[0]+=amp*Math.sin(f*7+seed);head[1]+=amp;
 const fade=(.65+.35*Math.sin(Math.PI*f))*power;
 for(let n=0;n<3;n++){const pts=[],len=steal?.48:.31;for(let i=0;i<=30;i++){
  const k=i/30,v=Math.max(0,f-len*(1-k)),p=mix(from,to,v),env=Math.sin(Math.PI*v),ang=TAU*(v*1.8+k*.7)+n*TAU/3+seed,rad=(steal?.20:.105)*env*(.40+.60*k);
  p[0]+=Math.cos(ang)*rad+(steal?.23:.12)*env*Math.sin(v*7+seed);p[1]+=Math.sin(ang)*rad+(steal?.23:.12)*env;pts.push(p);
 }ribbon(pts,(n===0?.12:.048)*power,col,fade*(n===0?.38:.66));ribbon(pts,(n===0?.035:.013)*power,core,fade*.9);}
 orb(head,(steal?.11:.14)*power,fade,col,core,seed+f);return head;
}
function impact(p,u,power,col,core,ground=false){
 const f=C(u),fade=(1-f)**1.5*power;if(fade<=.005)return;
 glow(p,.24+.40*f,col,fade*.63);glow(p,.16*(1-f),core,fade);
 for(let i=0;i<13;i++){const angle=i*2.399963,reach=(.16+.56*f)*(1+.3*Math.sin(i*12.7)),dy=.10+(.23+.28*Math.sin(i*3.1))*f,pts=[];
  for(let k=0;k<=7;k++){let q=k/7,rad=reach*(.45+.55*q);pts.push([p[0]+Math.cos(angle)*rad,p[1]+dy*q-.10*f*q*q,p[2]+Math.sin(angle)*rad]);}
  ribbon(pts,.019*fade,i%3===0?core:col,fade*.86);
 }
 if(ground){ring([p[0],.065,p[2]],.14+.92*f,.06*(1-f)*power,col,fade*.65);ring([p[0],.079,p[2]],.12+.80*f,.015*(1-f)*power,core,fade*.8);}
}
// V5 — arcane shapes rather than interchangeable glowing spheres. No boxes, dots or dashed circles.
const jadeFX='#00bc79', acidFX='#b7ff55', whiteFX='#f1ffce', tealFX='#126c65';
const crossFX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function frameFX(a,b){const d=norm(sub(b,a)),r=norm(crossFX(Math.abs(d[1])>.94?[0,0,1]:[0,1,0],d)),up=norm(crossFX(d,r));return {d,r,up};}
function layers(pts,w,a,col=jadeFX,core=whiteFX){ribbon(pts,w*2.7,col,a*.19);ribbon(pts,w,col,a*.86);ribbon(pts,w*.26,core,a);}
function pathFX(fn,n=32){return Array.from({length:n+1},(_,i)=>fn(i/n));}
function around(p,F,x,y,z=0){return add(add(add(p,mul(F.r,x)),mul(F.up,y)),mul(F.d,z));}
function fork(p,F,angle,len,w,a,col=jadeFX,core=whiteFX,seed=0){
 const pts=pathFX(k=>{const bend=Math.sin(Math.PI*k)*(.13*Math.sin(k*17+seed)+.055*Math.sin(k*35+seed));return around(p,F,Math.cos(angle)*len*k-Math.sin(angle)*bend,Math.sin(angle)*len*k+Math.cos(angle)*bend,-len*.24*k);},24);
 layers(pts,w,a,col,core);
}
function attackCharge(p,u,t){
 const a=E((u-.055)/.23)*(1-E((u-.40)/.044));if(a<=.005)return;
 const M=viewer.W[viewer.jidx.Staff],axis=norm([M[4],M[5],M[6]]),F=frameFX(p,add(p,axis)),v=V(),radius=.20+.22*a;
 glow(p,.46*a,jadeFX,.36*a);glow(p,.14,whiteFX,.86*a);
 // Four luminous curved petals fold inward into the crystal, readable as a unique casting gesture.
 for(let n=0;n<4;n++){let angle=n*TAU/4+t*4+v*.45;const pts=pathFX(k=>{const q=angle+1.32*k,rr=radius*(1-k)*(.85+.15*Math.sin(Math.PI*k));return around(p,F,Math.cos(q)*rr,Math.sin(q)*rr,-.29*(1-k));},26);layers(pts,.030*a,a*.83,jadeFX,acidFX);}
 for(let n=0;n<3;n++)fork(p,F,t*5+n*TAU/3,.16+.15*a,.013,a*.55,acidFX,whiteFX,n);
}
function attackBolt(from,to,u,v){
 const f=C(u),F=frameFX(from,to),amp=[.27,-.32,.08][v],env=Math.sin(Math.PI*f);
 function track(k){const q=C(k),e=Math.sin(Math.PI*q);return around(mix(from,to,q),F,amp*e+.075*Math.sin(q*16+v)*e,v===1?.36*e:.14*e);}
 const h=track(f),tail=Math.min(.40,.07+f*.42),fade=1-E((f-.93)/.07)*.18;
 const trail=pathFX(k=>track(f-tail*(1-k)),44);
 layers(trail,v===2?.061:.045,fade,jadeFX,whiteFX);
 // Side flares follow the bolt, not the caster. A tapered glyph-like head is formed by flowing ribbons.
 for(let side of [-1,1]){
  const wing=pathFX(k=>{const q=Math.max(0,f-tail*.75*k),e=Math.sin(Math.PI*k)*Math.min(1,f*9),width=(v===1?.29:v===2?.18:.23)*e;return around(track(q),F,side*width,(v===1?.17:side*.085)*e);},32);
  layers(wing,.032,fade*.9,acidFX,whiteFX);
 }
 if(v===0){ // Fade-bolt-style branching lightning: one continuous backbone and two snapping branches.
  for(let n=0;n<3;n++){const q=Math.max(0,f-tail*(.25+.23*n)),base=track(q),sg=n%2?-1:1,pts=pathFX(k=>{const x=sg*(.22+.04*n)*k+.07*Math.sin(k*19+n)*Math.sin(Math.PI*k),y=.15*Math.sin(k*8+n)*k;return around(base,F,x,y,-.28*k);},26);layers(pts,.020,fade*.8,acidFX,whiteFX);}
 }else if(v===1){ // Crescent spell: a sweeping asymmetrical blade of light.
  for(let n=0;n<2;n++){const pts=pathFX(k=>{const angle=(-.95+1.9*k)*Math.PI,r=(.18+.10*n)*Math.min(1,f*8);return around(h,F,Math.sin(angle)*r,Math.cos(angle)*r*.55,-.16*(1-Math.cos(angle)));},32);layers(pts,.027,fade*(n?.48:.93),jadeFX,acidFX);}
 }else{ // A focused dart, two trailing vanes and an extended bright needle.
  const needle=pathFX(k=>around(h,F,0,0,-.32*k),16);layers(needle,.075,fade,acidFX,whiteFX);
  for(let n=0;n<2;n++){const sign=n?1:-1;layers(pathFX(k=>around(h,F,sign*.15*Math.sin(Math.PI*k),.08*Math.sin(Math.PI*k),-.40*k),28),.026,fade,tealFX,acidFX);}
 }
 glow(h,.33,jadeFX,.48*fade);glow(h,.095,whiteFX,.98*fade);
 for(let n=0;n<5;n++){const q=Math.max(0,f-tail*(.17+.16*n));glow(around(track(q),F,.10*Math.sin(f*13+n*2.4),.09*Math.cos(f*13+n*2.4)),.045*(1-n*.11),acidFX,.47*fade*(1-n*.12));}
}
function attackImpact(p,u){
 const f=C(u),fade=(1-f)**1.55, F=frameFX([p[0],p[1],p[2]-1],p);
 glow(p,.31+.57*f,jadeFX,.58*fade);glow(p,.20*(1-f),whiteFX,fade);
 // A short branching shock rather than a persistent ground circle.
 for(let n=0;n<7;n++)fork(p,F,n*TAU/7+f*.5,(.16+.67*E(f))*(.8+.2*Math.sin(n*2.3)),.028*fade,fade,jadeFX,whiteFX,n);
 cmd({kind:'ground',p:[p[0],.065,p[2]],rx:.22+.55*f,rz:.16+.40*f,col:jadeFX,a:.25*fade,smoke:false});
}
function stealFX(from,to,k,spell,t){
 const f=C(k),F=frameFX(from,to),inward=E(f*5),fade=1-E((f-.75)/.25)*.35;
 // The victim's spell signature visibly peels away and is carried into the staff.
 if(f<.60){for(let n=0;n<3;n++){const a=n*TAU/3+t*4,pts=pathFX(q=>{const angle=a+q*TAU*.62,r=(.51-.25*f)*(1-.55*q);return [from[0]+Math.cos(angle)*r,from[1]-.43+.86*q,from[2]+Math.sin(angle)*r];},38);layers(pts,.04,inward*(1-f)*.94,jadeFX,spell.core);}}
 function track(q){const v=C(q),e=Math.sin(Math.PI*v);return around(mix(from,to,v),F,.18*e*Math.sin(v*TAU*1.3),.58*e);}
 const head=track(f),tail=Math.min(.57,.08+f*.62);
 const body=pathFX(q=>track(f-tail*(1-q)),44);layers(body,.082,fade,jadeFX,acidFX);
 for(let side of [-1,1]){const pt=pathFX(q=>{const v=Math.max(0,f-tail*(1-q)),e=Math.sin(Math.PI*q),ang=q*TAU*1.8+f*TAU;return around(track(v),F,side*.18*e*Math.cos(ang),side*.17*e*Math.sin(ang));},38);layers(pt,.036,fade,side===1?spell.color:acidFX,spell.core);}
 // Distinct spell-colored seed held between two curling emerald tendrils.
 glow(head,.34,jadeFX,.55*fade);glow(head,.16,spell.color,.91*fade);glow(head,.064,spell.core,fade);
 for(let n=0;n<3;n++){const a=t*7+n*TAU/3,pts=pathFX(q=>{const ang=a+q*2.6,r=.18*(1-.65*q);return around(head,F,Math.cos(ang)*r,Math.sin(ang)*r,-.23*q);},24);layers(pts,.021,fade*.85,jadeFX,spell.core);}
 if(f>.78)glow(to,.25+.28*E((f-.78)/.22),jadeFX,.8*E((f-.78)/.22));
}
function copiedFX(from,to,k,power,kind,spell){
 const f=C(k),F=frameFX(from,to),h=mix(from,to,f),tail=Math.min(.38,.09+f*.42),fade=power*(.86+.14*Math.sin(Math.PI*f));
 if(kind==='fire'){ // Broad, living flame tongue with heated center and embers.
  for(let n=0;n<5;n++){const a=n*TAU/5,pts=pathFX(q=>{const v=Math.max(0,f-tail*(1-q)),r=Math.sin(Math.PI*q)*(.12+.16*Math.sin(f*8+n)**2);return around(mix(from,to,v),F,Math.cos(a+q*3)*r,Math.sin(a+q*3)*r);},32);layers(pts,.065*power,fade*.78,n%2?'#ff6436':'#ffb451','#fff3ba');}
  glow(h,.42*power,spell.color,fade*.65);glow(h,.12,spell.core,fade);
 }else if(kind==='ice'){ // Tight crystalline-looking lances drawn as continuous tapered streaks, never cube particles.
  for(let n=-2;n<=2;n++){const pts=pathFX(q=>{const v=Math.max(0,f-tail*(1-q)),e=Math.sin(Math.PI*v),r=n*.12*e;return around(mix(from,to,v),F,r,.11*e*Math.abs(n));},30);layers(pts,(n===0?.073:.038)*power,fade,'#63d9ef','#e5fcff');}
  glow(h,.29*power,'#90eeff',fade*.6);glow(h,.085,spell.core,fade);
 }else{ // Purple arcane pulse folds three crossing ribbons into an expanding spear.
  for(let n=0;n<3;n++){const pts=pathFX(q=>{const v=Math.max(0,f-tail*(1-q)),e=Math.sin(Math.PI*v)*Math.sin(Math.PI*q),a=q*TAU+f*5+n*TAU/3;return around(mix(from,to,v),F,.26*e*Math.cos(a),.26*e*Math.sin(a));},36);layers(pts,.055*power,fade,spell.color,spell.core);}
  glow(h,.36*power,spell.color,.7*fade);glow(h,.11,spell.core,fade);
 }
 // Green casting signature stays present, but does not erase the copied element.
 layers(pathFX(q=>mix(from,to,Math.max(0,f-tail*.55*(1-q))),22),.018*power,fade*.64,jadeFX,spell.core);
}
function copiedImpact(p,f,power,kind,spell){
 const a=(1-C(f))**1.4*power,F=frameFX([p[0],p[1],p[2]-1],p);
 glow(p,.32+.43*f,spell.color,.63*a);glow(p,.14,spell.core,.92*a);
 const n=kind==='ice'?5:kind==='fire'?9:7;
 for(let i=0;i<n;i++){const angle=i*TAU/n,reach=(.16+.62*f)*(kind==='fire'?1.1:1);fork(p,F,angle,reach,.026*a,a,spell.color,spell.core,i);}
 cmd({kind:'ground',p:[p[0],.065,p[2]],rx:.18+.54*f,rz:.18+.50*f,col:spell.color,a:.21*a,smoke:false});
}
function art(t){
 commands=[];particles=[];flash=0;
 if(!['attack','cast','idle'].includes(clip))return;
 const u=C(t/D()),p=tip(),z=dist(),reach=z<=7,target=[0,1.12,reach?z:7];
 if(clip==='idle'){if(star>=2)glow(p,.11,emerald,.18);return;}
 if(clip==='attack'){
  attackCharge(p,u,t);
  if(u>.29&&u<.55){const strength=K(u,[[.29,0],[.40,.75],[.44,1],[.55,0]]),trail=[];for(let i=0;i<=10;i++){let q=Math.round(C(u-.13*(1-i/10))*48)/48;trail.push(pointAt(q));}ribbon(trail,.095*strength,'#299d69',.48*strength);ribbon(trail,.025*strength,'#caffaa',.86*strength);}
  if(u>=.44&&u<.72)attackBolt(pointAt(.44),target,(u-.44)/.28,V());
  if(u>=.44&&u<.52){const f=C((u-.44)/.08);glow(pointAt(.44),.38*(1-f)+.04,'#dfffba',.88*(1-f));}
  if(reach&&u>=.72&&u<.96)attackImpact(target,(u-.72)/.24);
  return;
 }
 const spell=spellTypes[lastCast.id],charge=E((u-.04)/.16)*(1-E((u-.34)/.06));
 orb(p,.15+.11*charge,charge,emerald,mint,t);
 if(!reach)return;
 if(u>=.14&&u<.39){
  const k=C((u-.14)/.25);stealFX(target,p,k,spell,t);
 }
 if(u>=.36&&u<.53){
  const a=Math.sin(Math.PI*C((u-.36)/.17)),F=frameFX(p,add(p,[0,1,0]));
  glow(p,.47,jadeFX,.43*a);glow(p,.22,spell.color,.85*a);glow(p,.08,spell.core,a);
  for(let n=0;n<4;n++){const pts=pathFX(q=>{const angle=n*TAU/4+t*5+q*TAU*.75,r=(.34-.18*q)*a;return around(p,F,Math.cos(angle)*r,Math.sin(angle)*r,-.22*(1-q));},30);layers(pts,.035,a,n%2?jadeFX:spell.color,spell.core);}
 }
 for(const start of star===3?[.53,.82]:[.53]){
  const k=(u-start)/.15,power=start>.8?.65:1;
  if(k>=0&&k<1)copiedFX(pointAt(start),target,k,power,lastCast.id,spell);
  const f=(u-start-.15)/.12;
  if(f>=0&&f<1)copiedImpact(target,f,power,lastCast.id,spell);
 }
}
const oldUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return oldUpdate.call(this,dt);};
const oldPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldPose(t);};
const oldEffects=effects;effects=function(dt){if(id===H)art(clock);else oldEffects(dt);};
const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD();};
const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist();};
const oldContact=trainingContact;trainingContact=function(){if(id!==H)return oldContact();const hit=training.enabled&&dist()<=7&&['attack','cast'].includes(clip)?{type:'hit',time:D()*(clip==='attack'?.72:.68),point:[0,1.12,dist()],preview:true}:null;return training.contact=hit;};
const oldSync=syncTraining;syncTraining=function(){if(id!==H)return oldSync();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';el.textContent=z>7?'ПОЗА ДАЛЬНІСТЮ':clip==='cast'?'КОПІЯ · '+spellTypes[lastCast.id].name:clip==='attack'?'МАГІЧНИЙ СНАРЯД':'ЛИС МИКИТА';el.style.color=mint;trainingContact();let status=$('#mykytaSpellStatus');if(status)status.textContent='Останнє закляття: '+spellTypes[lastCast.id].name+' · події мани ★2: '+previewMana;};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.13,training.enabled?Math.min(dist(),7)*.38:0];viewer.dist=(training.enabled?6.7+Math.min(dist(),7)*.56:5.7)*Math.max(1,.95/(rect.width/Math.max(1,rect.height)));}return oldCam(dt);};
const oldInfo=renderInfo;renderInfo=function(){oldInfo();if(id!==H)return;$('#refnote').textContent='Нативна модель за концептом Лиса Микити; текстова заглушка ескізу.';let box=document.createElement('div');box.innerHTML='<hr><label for="mykytaSpell">Тестове вороже закляття</label><select id="mykytaSpell"><option value="arcane">Магічний імпульс</option><option value="fire">Вогняна хвиля</option><option value="ice">Крижаний імпульс</option></select><button id="mykytaSteal">Записати каст і перевірити Q</button><p class="hint" id="mykytaSpellStatus"></p>';$('#abilities').append(box);$('#mykytaSpell').value=lastCast.id;$('#mykytaSteal').onclick=()=>{recordEnemyCast({id:$('#mykytaSpell').value,time:lastCast.time+1});setClip('cast');syncTraining();};};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="mykyta"] .avatar');if(a)a.textContent='ЛМ';};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
window.mykytaQA={model:MODELS[H],pose,art,duration:D,recordEnemyCast,previewEvents,spellTypes,commands:()=>clip==='death'?[]:commands.slice(),launchPoint:pointAt,staffTip:tip,staffClearance,phrases,stanceFoot,fxStyles:['forked_bolt','crescent','arcane_dart','spell_siphon','fire','ice','arcane']};
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* EMELIA_NATIVE_V6 — continuous edge-led saber arcs, wrist roll and grounded follow-through. */
(function installEmelia(){
'use strict';
const H='emelia';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={};
const ink='#26282b',navy='#283a46',blue='#40515a',fur='#d9c0a0',furShade='#a98a6e',skin='#c99065',skinLight='#e1b18a',hair='#493024',red='#923b2f',gold='#be8b49',steel='#777c7d',hot='#ed7738',cream='#fff0b0';
const C=x=>clamp(x,0,1),E=x=>forgeEase(C(x)),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((z,x,i)=>z+x*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),TAU=Math.PI*2;
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
function shell(j,c,r,ny,nx,paint){const dx=2*r[0]/nx,dy=2*r[1]/ny;for(let a=0;a<ny;a++)for(let b=0;b<nx;b++){const x=-r[0]+(b+.5)*dx,y=-r[1]+(a+.5)*dy,k=1-(x/r[0])**2-(y/r[1])**2;if(k<.09)continue;const z=r[2]*Math.sqrt(k);for(const d of [-1,1])B(j,[c[0]+x,c[1]+y,c[2]+d*z*.5],[dx+.003,dy+.003,z+.003],paint(x,y,d,a,b));}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.97,0]);J('Head','Body',[0,.58,.035]);
shell('Body',[0,.19,0],[.40,.41,.275],8,8,(x,y,d,a,b)=>d>0&&Math.abs(x)<.10?red:(a+b)%7===0?blue:navy);
B('Body',[0,-.045,0],[.68,.105,.48],hair);B('Body',[0,-.045,.255],[.15,.135,.064],gold);B('Body',[0,-.045,.291],[.075,.074,.022],ink);
for(const d of [-1,1]){
 const k=d<0?'L':'R';
 // Furred collar, asymmetrical coat lapels, overlapping leather panels and stitches.
 for(let i=0;i<5;i++){B('Body',[d*(.13+i*.043),.43-i*.043,.22],[.10,.11,.13],i%2?furShade:fur);B('Body',[d*(.11+i*.029),.36-i*.074,.267],[.035,.083,.026],gold);}
 J('Coat'+k,'Body',[d*.20,-.11,0],[0,0,d*5]);
 for(let i=0;i<5;i++){B('Coat'+k,[d*.021*i,-.05-.092*i,-.03],[.32+.015*i,.10,.46+.01*i],i%2?navy:blue);B('Coat'+k,[d*(.12+.03*i),-.05-.092*i,.21],[.04,.10,.034],gold,[2,3]);}
 B('Coat'+k,[d*.07,-.46,-.03],[.39,.10,.54],fur);for(let i=0;i<4;i++)B('Coat'+k,[d*.09+(i-1.5)*.084,-.51,.19],[.075,.055,.10],i%2?furShade:fur);
 J('Arm'+k,'Body',[d*.405,.36,0]);J('Elbow'+k,'Arm'+k,[0,-.32,0]);J('Hand'+k,'Elbow'+k,[0,-.28,0]);
 B('Arm'+k,[0,-.135,0],[.25,.285,.27],navy);B('Arm'+k,[0,-.018,0],[.32,.13,.34],fur);
 B('Arm'+k,[0,-.265,0],[.215,.105,.23],navy);
 B('Elbow'+k,[0,0,0],[.225,.125,.23],navy);B('Elbow'+k,[0,-.023,0],[.248,.095,.245],blue);
 B('Elbow'+k,[0,-.123,0],[.226,.215,.235],blue);B('Elbow'+k,[0,-.228,0],[.25,.084,.26],fur);B('Elbow'+k,[0,-.12,.125],[.16,.13,.038],hair);
 if(k==='R'){
  // Fist closes around the actual Z-axis of the hilt; no open fingers away from the handle.
  B('HandR',[0,.018,0],[.15,.115,.14],skin);B('HandR',[0,.008,.025],[.18,.14,.155],skin);
  for(let i=0;i<4;i++)B('HandR',[.057,-.039,-.042+i*.038],[.068,.075,.041],skinLight);
  B('HandR',[-.072,-.018,.043],[.074,.095,.10],skinLight);
 }else{B('Hand'+k,[0,-.026,.018],[.19,.18,.19],skin);B('Hand'+k,[-d*.077,-.012,.075],[.075,.11,.10],skinLight);for(let i=0;i<4;i++)B('Hand'+k,[(i-1.5)*.042,-.067,.105],[.037,.075,.045],skinLight);}
 J('Hip'+k,'Root',[d*.19,.61,0]);J('Knee'+k,'Hip'+k,[0,-.29,0]);J('Foot'+k,'Knee'+k,[0,-.25,0]);
 B('Hip'+k,[0,-.12,0],[.26,.31,.28],ink);B('Knee'+k,[0,-.08,0],[.23,.26,.25],hair);B('Knee'+k,[0,.045,0],[.26,.105,.28],furShade);
 B('Foot'+k,[0,-.02,.083],[.26,.13,.35],hair);B('Foot'+k,[0,-.069,.08],[.27,.038,.36],ink);B('Foot'+k,[0,.04,.06],[.24,.09,.26],hair);B('Foot'+k,[0,.046,.183],[.22,.045,.095],gold,[2,3]);
 B('Arm'+k,[0,-.018,0],[.34,.10,.36],gold,[3,3]);
}
shell('Head',[0,.025,0],[.305,.31,.27],9,9,(x,y,d,a,b)=>d>0&&y<.17?skin:(d<0||y>.17)?hair:skinLight);
B('Head',[0,-.065,.271],[.085,.11,.10],skinLight);B('Head',[0,-.14,.28],[.15,.026,.023],'#78452f');B('Head',[0,-.185,.238],[.18,.07,.07],hair);
for(const d of [-1,1]){
 B('Head',[d*.30,-.015,0],[.095,.135,.12],skin);
 B('Head',[d*.13,.057,.247],[.13,.065,.037],'#54372a');B('Head',[d*.13,.057,.27],[.10,.039,.013],'#e8d7ba');B('Head',[d*.126,.056,.28],[.033,.039,.015],ink);B('Head',[d*.13,.115,.264],[.15,.038,.046],hair);
 for(let i=0;i<4;i++)B('Head',[d*(.22+.017*i),.24-.065*i,.05-.018*i],[.115,.10,.33-i*.03],i%2?'#5e3b2b':hair);
}
for(let i=0;i<5;i++)B('Head',[-.20+i*.086,.24+(i%2)*.036,.19],[.12,.14,.18],i%2?'#62412d':hair);
J('Cap','Head',[0,.265,-.025]);B('Cap',[0,.055,-.065],[.52,.17,.43],red);B('Cap',[0,.13,-.09],[.39,.11,.34],red);B('Cap',[0,-.012,-.015],[.57,.087,.48],fur);B('Cap',[0,.10,-.27],[.16,.13,.14],fur,[2,3]);
J('Scarf','Body',[-.13,.38,-.16]);J('ScarfEnd','Scarf',[0,-.25,-.06]);B('Scarf',[0,-.1,-.04],[.18,.29,.075],red);B('ScarfEnd',[0,-.105,-.02],[.15,.25,.065],red);B('ScarfEnd',[0,-.22,-.02],[.16,.045,.07],gold,[2,3]);
J('Saber','HandR',[0,0,.06]);
B('Saber',[0,0,-.055],[.077,.077,.27],hair);B('Saber',[0,0,.095],[.28,.074,.075],gold);B('Saber',[0,0,-.19],[.11,.10,.08],gold);
const blade=[];
for(let i=0;i<10;i++){let f=i/9,x=.17*f*f,z=.16+i*.081,w=.13+.07*Math.sin(Math.PI*f)-.085*Math.max(0,(f-.72)/.28);B('Saber',[x,0,z],[w,.061,.092],steel);B('Saber',[x+w*.43,.005,z],[.034,.036,.091],hot,[1,3],.22);B('Saber',[x-.016,.034,z],[w*.30,.019,.089],gold,[2,3]);blade.push([x,0,z]);}
B('Saber',[.19,0,.94],[.065,.055,.085],hot,[3,3],.4);
// V2 outfit: structured coat seams, layered fur, brass fasteners and a curved saber edge.
for(const d of [-1,1]){
 const k=d<0?'L':'R';
 for(let i=0;i<5;i++){B('Body',[d*(.155+.037*i),.49-.039*i,.247],[.066,.065,.09],i%2?'#e7d3b2':fur);B('Coat'+k,[d*(.10+.022*i),-.06-.091*i,.225],[.025,.068,.025],'#77818a');}
 for(let i=0;i<3;i++){B('Body',[d*.185,.28-i*.09,.274],[.045,.045,.025],gold);B('Elbow'+k,[d*.055,-.10-i*.038,.165],[.022,.025,.02],gold);}
 B('Arm'+k,[0,-.045,.167],[.23,.035,.025],'#b29b7c',[2,3]);B('Foot'+k,[0,.02,.22],[.17,.055,.024],steel,[2,3]);
 B('Head',[d*.175,-.085,.242],[.105,.075,.05],'#b37a55');B('Head',[d*.105,-.113,.292],[.095,.035,.03],hair);B('Head',[d*.21,-.15,.22],[.075,.095,.07],hair);
}
for(let i=0;i<4;i++){B('Saber',[0,0,-.145+i*.046],[.088,.088,.017],i%2?gold:ink);}
J('Satchel','Body',[-.31,-.08,-.08]);B('Satchel',[0,-.06,0],[.19,.25,.18],hair);B('Satchel',[0,.03,.01],[.20,.075,.20],furShade);B('Satchel',[0,-.025,.10],[.055,.066,.027],gold);
B('Body',[0,.23,.287],[.13,.14,.037],red);B('Body',[0,.23,.315],[.065,.076,.025],gold,[2,3]);
const data={name:'Ємеля',no:22,price:2,role:'melee',class:'Воїн / Контроль',origin:'Казкові',hp:[650,1170,2106],atk:[50,83,137],range:1,as:1,move:2,mana:100,colors:[navy,fur,red,gold,hot,ink],q:'Зачарована піч',qt:'Піч мчить у напрямку ворога, розкидає жарини, у кінці шляху вибухає та оглушує. Числа балансу TBD.',p:'Розпечений замах',pt:'Періодичний посилений удар шаблею, що створює вогняний cleave. Інтервал та шкода TBD.',e2:'Міцніше спорядження, посилений жар.',e3:'Золоті накладки, розпечена шабля та піч із посиленою топкою.',notes:'V6 · безперервні ріжучі дуги, поворот тулуба в напрямку удару, контроль ріжучої кромки, фактичний контакт без перетворення розтину на випад. Вогняна піч збережена.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#30251e"/><text x="320" y="160" fill="#f3c98e" text-anchor="middle" font-size="35">Ємеля</text><text x="320" y="210" fill="#ff9851" text-anchor="middle" font-size="19">№22 · Вогняний мандрівник</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'6.0.0',name:data.name,archetype:'Kunkka',skills:{q:{id:'enchanted_stove',element:'fire',impact:'aoe_stun'},p:{id:'ember_cleave',interval:null}}}};
const D=()=>({idle:3.2,walk:.94,attack:1.16,cast:3.1,hit:.56,stun:1.6,knock:.95,jump:1.1,victory:2.6,death:1.95})[clip]||1.2,V=()=>((attackIndex||0)%3+3)%3;
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(u<=keys[i][0]){const a=keys[i-1],b=keys[i];return a[1]+(b[1]-a[1])*E((u-a[0])/(b[0]-a[0]));}return keys.at(-1)[1];}
function ik(o,target,a,b,pole,j1,j2,j3,q){const W=viewer.W,I=viewer.jidx,d=sub(target,o),l=clamp(Math.hypot(...d),.04,a+b-.002),v=norm(d),end=add(o,mul(v,l)),along=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-along*along)),perp=norm(sub(pole,mul(v,dot(pole,v)))),mid=add(add(o,mul(v,along)),mul(perp,h));W[I[j1]]=mvTRS(o,mvSwing([0,-1,0],norm(sub(mid,o))));W[I[j2]]=mvTRS(mid,mvSwing([0,-1,0],norm(sub(end,mid))));W[I[j3]]=mvTRS(end,q);return end;}
const guard=[.66,.08,.23],guardDir=[.34,.19,.95];
const phrases=[
 {name:'Діагональний розтин',step:'R',dx:.065,dz:.28,body:[[0,0,0,0,0,0,0],[.15,.045,-.065,-.045,-9,-24,-6],[.26,.07,-.09,-.07,-14,-44,-10],[.46,-.045,-.07,.23,16,6,6],[.58,-.06,-.075,.17,12,38,10],[.76,-.015,-.03,.035,3,8,2],[1,0,0,0,0,0,0]],grip:[[0,...guard],[.13,.70,.19,.08],[.26,.75,.50,-.22],[.35,.84,.40,.22],[.46,.42,.16,.63],[.58,.12,-.035,.52],[.75,.59,.055,.29],[1,...guard]],dir:[[0,...guardDir],[.13,.60,.57,.45],[.26,.52,.73,-.70],[.35,.65,.56,.52],[.46,-.20,-.25,1],[.58,-.96,-.24,.23],[.75,.30,.15,.95],[1,...guardDir]]},
 {name:'Боковий cleave',step:'L',dx:-.13,dz:.25,body:[[0,0,0,0,0,0,0],[.13,.045,-.04,-.02,3,-23,-5],[.26,.09,-.08,-.04,5,-56,-10],[.46,-.065,-.065,.23,12,9,7],[.58,-.08,-.075,.16,8,47,10],[.78,-.01,-.02,.02,3,8,0],[1,0,0,0,0,0,0]],grip:[[0,...guard],[.13,.72,.15,.04],[.26,.91,.20,-.25],[.35,.92,.16,.12],[.46,.40,.13,.64],[.58,.04,.12,.50],[.78,.64,.08,.23],[1,...guard]],dir:[[0,...guardDir],[.13,.73,.22,.46],[.26,.93,.12,-.85],[.35,1,.08,.30],[.46,-.13,.02,1],[.58,-1,.10,.08],[.78,.34,.19,.95],[1,...guardDir]]},
 {name:'Висхідний розтин',step:'R',dx:.06,dz:.29,body:[[0,0,0,0,0,0,0],[.15,.035,-.08,-.025,12,-16,4],[.26,.06,-.13,-.06,20,-28,9],[.46,-.025,-.045,.24,7,5,-4],[.58,-.04,-.04,.16,-10,28,-7],[.78,0,-.025,.03,3,5,0],[1,0,0,0,0,0,0]],grip:[[0,...guard],[.13,.70,.025,.13],[.26,.82,-.10,-.19],[.35,.82,-.06,.27],[.46,.43,.20,.63],[.58,.39,.57,.32],[.78,.68,.11,.23],[1,...guard]],dir:[[0,...guardDir],[.13,.61,-.23,.71],[.26,.70,-.60,-.20],[.35,.70,-.32,.81],[.46,-.13,.22,1],[.58,.05,1,.22],[.78,.34,.19,.95],[1,...guardDir]]}
];
const pathAt=(u,keys)=>keys[0].slice(1).map((_,i)=>K(u,keys.map(k=>[k[0],k[i+1]])));
// Anticipation holds, then a short acceleration into contact and slower weighted follow-through.
const combatPhase=u=>u;
const leftPhrases=[
 [[0,-12,-14,-22],[.26,22,-33,-48],[.46,-36,-24,-36],[.58,-21,-31,-45],[.80,-12,-14,-22],[1,-12,-14,-22]],
 [[0,-12,-14,-22],[.26,-34,-48,-55],[.46,12,-31,-22],[.58,20,-42,-35],[.80,-12,-14,-22],[1,-12,-14,-22]],
 [[0,-12,-14,-22],[.26,8,-29,-65],[.46,-52,-36,-25],[.58,-31,-46,-44],[.80,-12,-14,-22],[1,-12,-14,-22]]
];
function footTarget(A,k,u){const d=k==='L'?-1:1,base=[d*.21,.089,k==='L'?.025:-.025];
 if(A==='attack'||A==='cast'){const p=A==='attack'?phrases[V()]:{step:'L',dx:-.09,dz:.16};if(k!==p.step)return base;
 const step=K(u,[[0,0],[.12,0],[.36,1],[.65,1],[.91,0],[1,0]]),lift=K(u,[[0,0],[.12,0],[.24,.075],[.36,0],[.65,0],[.78,.06],[.91,0],[1,0]]);
 return [base[0]+p.dx*step,base[1]+lift,base[2]+p.dz*step];}
 if(A==='walk'){let ph=(u+(k==='L'?0:.5))%1,swing=ph>.58,f=swing?(ph-.58)/.42:ph/.58;return [base[0],.089+(swing?.10*Math.sin(Math.PI*E(f)):0),swing?-.21+.42*E(f):.21-.42*f];}
 return base;
}
// Shoulder leads, a deliberately bent elbow follows, then the wrist and blade.
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const reject=(a,n)=>sub(a,mul(n,dot(a,n)));
const vector=(m,v)=>sub(vfxPoint(m,...v),vfxPoint(m,0,0,0));
const basis=(p,x,y,z)=>[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1];
const poleKeys=[
 [[0,.95,-.46,-.22],[.26,.98,.18,-.46],[.35,1,-.28,-.35],[.46,.94,-.68,-.08],[.58,.85,-.83,-.17],[1,.95,-.46,-.22]],
 [[0,.95,-.46,-.22],[.26,.98,-.38,-.50],[.35,1,-.37,-.29],[.46,1,-.42,-.33],[.58,.93,-.62,-.28],[1,.95,-.46,-.22]],
 [[0,.95,-.46,-.22],[.26,1,-.08,-.43],[.35,1,-.21,-.35],[.46,.95,-.70,-.34],[.58,.85,-.66,-.49],[1,.95,-.46,-.22]]
];
function solveSaberArm(o,target,pole,reach){
 const a=.32,b=.28,d=sub(target,o),axis=norm(d),l=clamp(Math.hypot(...d),.285,reach),end=add(o,mul(axis,l)),along=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-along*along));
 let perp=reject(pole,axis);if(Math.hypot(...perp)<.001)perp=reject([0,-1,0],axis);
 const elbow=add(add(o,mul(axis,along)),mul(norm(perp),h)),upper=norm(sub(elbow,o)),lower=norm(sub(end,elbow)),plane=norm(cross(upper,lower));
 return {o,elbow,end,upper,lower,plane,bend:Math.acos(clamp(dot(upper,lower),-1,1))*180/Math.PI};
}
function limbMatrix(p,d,plane){const y=mul(d,-1),x=norm(reject(plane,y)),z=norm(cross(x,y));return basis(p,x,y,z);}
function wristMatrix(arm,desired,Bm){
 const z=norm(desired);
 // The fist's downward axis follows the forearm as far as the saber grip allows.
 // A fixed body-relative fallback prevents roll flips when the sword is almost parallel.
 let down=reject(arm.lower,z),fallback=reject(vector(Bm,[0,-1,.16]),z);
 if(Math.hypot(...fallback)<.04)fallback=reject(vector(Bm,[1,0,0]),z);
 const len=Math.hypot(...down),blend=E((.30-len)/.30);
 down=add(down,mul(norm(fallback),blend*.32));
 if(Math.hypot(...down)<.001)down=fallback;
 const y=mul(norm(down),-1),x=norm(cross(y,z));return basis(arm.end,x,norm(cross(z,x)),z);
}
// Arc is a true angular sweep through a cutting plane. +X is the sharpened edge.
const cutSettings={...{"blade":72,"arm":30,"tilts":[0.4,0.04,-0.4]},reach:.594};
function cutArc(u,v,o,Bm){
 const aim=norm(sub([0,1.15,Math.min(dist(),2.1)],o));
 const right=norm(cross([0,1,0],aim)),up=norm(cross(aim,right)),tilt=cutSettings.tilts[v];
 const side=norm(add(mul(right,Math.cos(tilt)),mul(up,Math.sin(tilt))));
 const q=E((u-.24)/.44),angle=cutSettings.blade*(1-2*q)*Math.PI/180,armAngle=cutSettings.arm*(1-2*q)*Math.PI/180;
 const radial=a=>norm(add(mul(aim,Math.cos(a)),mul(side,Math.sin(a))));
 const edge=norm(add(mul(aim,Math.sin(angle)),mul(side,-Math.cos(angle))));
 const extension=.49+(cutSettings.reach-.49)*Math.sin(Math.PI*q);
 const active=E((u-.07)/.17)*(1-E((u-.68)/.27));
 const hand=add(o,mul(radial(armAngle),extension)),neutral=vfxPoint(Bm,...guard),neutralDir=norm(vector(Bm,guardDir));
 const dir=norm(mix(neutralDir,radial(angle),active));
 // Blend the edge itself from a body-relative guard, avoiding a discontinuous signed roll angle.
 const guardEdge=norm(vector(Bm,[-1,-.10,.28]));
 return {grip:mix(neutral,hand,active),dir,edge:norm(mix(guardEdge,edge,active)),weight:active,extension};
}
function edgeHand(arm,d,edge,Bm){let x=norm(reject(edge,d));if(Math.hypot(...x)<.05)x=norm(reject(vector(Bm,[-1,0,0]),d));return basis(arm.end,x,norm(cross(d,x)),d);}
function saberMatrix(hand){return mvMul(hand,mvTRS([0,0,.06],[0,0,0,1]));}
function bladeClearance(M,W,I){let score=Infinity;
 for(const p of blade){const q=vfxPoint(M,...p);score=Math.min(score,q[1]-.08);for(const [n,o,r] of [['Body',[0,.19,0],[.46,.46,.32]],['Head',[0,.025,0],[.35,.35,.32]]]){let m=W[I[n]],v=sub(q,vfxPoint(m,...o)),x=[dot(v,[m[0],m[1],m[2]]),dot(v,[m[4],m[5],m[6]]),dot(v,[m[8],m[9],m[10]])];score=Math.min(score,(Math.sqrt(x.reduce((z,a,i)=>z+(a/r[i])**2,0))-1)*.30-.065);}}return score;}
function pose(t,initial=false){
 const A=initial?'idle':clip,raw=C(t/(initial?3.2:D())),u=A==='attack'?combatPhase(raw):raw,a=u*TAU,s=Math.sin(a),P=viewer.pose,I=viewer.jidx,W=viewer.W;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let wind=0,hit=0,rx=0,ry=.008*s,rz=0,yaw=2*s,lean=1.5*s,roll=1.4*s,hop=0,v=V();
 if(A==='attack'){wind=K(u,[[0,0],[.26,1],[.46,0],[1,0]]);hit=K(u,[[0,0],[.26,0],[.46,1],[.65,.55],[1,0]]);[rx,ry,rz,lean,yaw,roll]=pathAt(u,phrases[v].body);yaw=-yaw*.74;roll=-roll*.65;}
 if(A==='cast'){wind=K(u,[[0,0],[.14,.65],[.19,1],[.24,0],[1,0]]);hit=K(u,[[0,0],[.19,0],[.24,1],[.40,.64],[.70,.20],[1,0]]);yaw=-30*wind+23*hit;lean=-14*wind+20*hit;roll=-7*wind+5*hit;rx=-.04*wind+.03*hit;ry=-.09*wind-.055*hit;rz=-.045*wind+.13*hit;}
 if(A==='walk'){yaw=8*s;lean=6;roll=4*s;ry=-.035+.018*(1-Math.cos(2*a));rx=.02*s;}
 if(A==='hit'||A==='knock'){let f=Math.sin(Math.PI*u);lean=-16*f;roll=10*f;rz=-.09*f;hop=A==='knock'?.16*f:0;}
 if(A==='stun'){lean=5*s;roll=7*s;}
 if(A==='jump'||A==='victory')hop=.22*Math.sin(Math.PI*u);
 if(A==='death'){r('Root',0,0,-65*E(u));ry=.2*E(u);lean=16*E(u);}
 tr('Root',rx,ry+hop,rz);r('Body',lean,yaw,roll);r('Head',-lean*.7,-yaw*.7,-roll*.5);
 const lag=A==='attack'||A==='cast'?K(u,[[0,0],[.26,-.6],[.42,-1],[.59,1],[.78,-.25],[1,0]]):0;r('Scarf',8+24*hit+5*s,10*wind-24*hit+15*lag,4*s+9*lag);r('ScarfEnd',10+25*hit+6*Math.sin(a-.5),-20*hit+16*lag,6*s-7*lag);r('Satchel',4*s+10*lag,0,6*s+8*lag);
 for(let k of ['L','R']){let d=k==='L'?-1:1;r('Arm'+k,-12-(k==='L'?30*wind-15*hit:0),k==='L'?12*lag:0,d*(14+(k==='L'?16*wind+14*hit:0)));r('Elbow'+k,-22-(k==='L'?20*wind:0),0,0);r('Coat'+k,7+19*hit+(A==='walk'?10*s*d:0)+8*lag,9*lag,d*(5+8*wind));}
 if(A==='attack'){const [p,z,e]=pathAt(u,leftPhrases[v]);r('ArmL',p,12*lag,z);r('ElbowL',e,0,0);}
 r('Saber',-60,0,0);viewer._fk(0);
 if(A!=='death'){
 const Bm=W[I.Body],o=vfxPoint(Bm,.405,.36,0);
 let g=guard.slice(),dir=guardDir.slice();
 if(A==='attack'){g=pathAt(u,phrases[v].grip);dir=pathAt(u,phrases[v].dir);}
 if(A==='cast'){g=pathAt(u,[[0,...guard],[.19,.76,.41,-.09],[.24,.53,.18,.44],[.43,.67,.12,.34],[.72,.70,.05,.22],[1,...guard]]);dir=pathAt(u,[[0,...guardDir],[.19,.46,.88,-.24],[.24,.18,.20,1],[.43,.54,.42,.80],[.72,...guardDir],[1,...guardDir]]);}
 if(A==='walk'){g=add(g,[0,.025*s,.045*s]);dir=add(dir,[.08*s,.10*s,0]);}
 let desired=norm(vector(Bm,dir)),gripTarget=vfxPoint(Bm,...g),edge=null;
 const pole=vector(Bm,A==='attack'?pathAt(u,poleKeys[v]):[.95,-.46,-.22]);
 let maxReach=.54;
 if(A==='attack'){const cut=cutArc(u,v,o,Bm);gripTarget=cut.grip;desired=cut.dir;edge=cut.edge;maxReach=.596;}
 const arm=solveSaberArm(o,gripTarget,pole,maxReach);
 W[I.ArmR]=limbMatrix(o,arm.upper,arm.plane);W[I.ElbowR]=limbMatrix(arm.elbow,arm.lower,arm.plane);
 const handFor=d=>edge?edgeHand(arm,d,edge,Bm):wristMatrix(arm,d,Bm);
 let hand=handFor(desired),score=bladeClearance(saberMatrix(hand),W,I);
 // The attack arc is authored for clearance; no per-frame direction snapping on the cut.
 if(A!=='attack'&&score<.015){
  const biases=[[.85,.18,.65],[.42,.64,.85],[.95,.38,.2]];let best=desired,bestScore=score;
  for(const d of biases){const candidate=norm(vector(Bm,d)),gap=bladeClearance(saberMatrix(handFor(candidate)),W,I);if(gap>bestScore){bestScore=gap;best=candidate;}}
  if(bestScore>score){let lo=0,hi=1;for(let j=0;j<7;j++){const f=(lo+hi)*.5,trial=handFor(norm(mix(desired,best,f)));if(bladeClearance(saberMatrix(trial),W,I)>=.015)hi=f;else lo=f;}hand=handFor(norm(mix(desired,best,bestScore>=.015?hi:1)));}
 }
 W[I.HandR]=hand;W[I.Saber]=saberMatrix(hand);
 if(A==='attack'||A==='walk'||A==='cast')for(const k of ['L','R']){const d=k==='L'?-1:1;ik(vfxPoint(W[I.Root],d*.19,.61,0),footTarget(A,k,u),.29,.25,[d*.1,0,1],'Hip'+k,'Knee'+k,'Foot'+k,mvQeuler(0,d*8,0));}
 }
 if(['idle','walk','attack','cast'].includes(A)){let floor=Infinity;for(const p of parts){if(!p.j.startsWith('Foot'))continue;const m=W[I[p.j]],y=vfxPoint(m,...p.c)[1],h=(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2])*.5;floor=Math.min(floor,y-h);}if(Number.isFinite(floor))for(const m of W)m[13]-=floor;}
}
const dist=()=>training.preset==='far'?6:training.preset==='custom'?training.distance:training.preset==='near'?1.5:clip==='cast'?4.2:1.5;
let commands=[],props=[];
function cmd(o){if(o.a>.004&&commands.length<200)commands.push(o);}
function glow(p,r,col,a,smoke=false){if(r>.002)cmd({kind:'glow',p,r,col,a:C(a),smoke});}
function ribbon(pts,w,col,a){if(pts.length>1&&w>.001)cmd({kind:'ribbon',pts,w,col,a:C(a)});}
function layers(pts,w,a){ribbon(pts,w*2.7,'#c74419',a*.25);ribbon(pts,w,'#ff8536',a*.8);ribbon(pts,w*.28,cream,a*.94);}
function path(fn,n=32){return Array.from({length:n+1},(_,i)=>fn(i/n));}
function stovePosition(u,z){const f=C((u-.24)/.48),start=Math.min(.98,z*.55);return start+(z-start)*(f*f*(2-f));}
function oven(z,u){
 const fade=1-E((u-.73)/.10),rank=star,scale=1+(rank-1)*.075;
 if(fade<=.01)return;
 const white='#f4ecdb',ivory='#fff9eb',shade='#d1c7b5',trim='#a84336',leaf='#557451',brass='#c79a54',iron='#363333',bob=.018*Math.sin(u*48);
 const b=(p,s,col,em=0)=>props.push({p:[p[0]*scale,p[1]*scale+bob,z+p[2]*scale],s:Math.max(...s)*scale,scale:s.map(x=>x*scale),col,em,forgeSolid:true});
 // Solid plaster silhouette, stepped cornice, recessed firebox and white chimney. No exposed brick.
 b([0,.15,0],[1.08,.22,1.26],shade);b([0,.28,0],[1.15,.10,1.30],ivory);
 b([0,.63,-.12],[1.01,.64,.92],white);b([0,1.00,-.12],[1.10,.14,1.00],ivory);b([0,1.11,-.12],[.99,.11,.91],white);
 b([0,1.19,-.18],[.86,.075,.72],ivory);
 for(const d of [-1,1]){
  b([d*.404,.64,.44],[.21,.64,.21],white);b([d*.30,.86,.44],[.19,.20,.21],ivory);b([d*.20,.98,.44],[.20,.11,.21],ivory);
  b([d*.275,.61,.56],[.045,.42,.055],shade);b([d*.276,.84,.56],[.09,.075,.055],brass);
  // painted floral rosettes on front and both sidewalls, two-tone leaves and stems.
  for(let n=0;n<3;n++){const zz=-.37+n*.28;
   b([d*.516,.65,zz],[.018,.068,.068],trim);
   for(let j=0;j<4;j++){const a=j*Math.PI/2;b([d*.518,.65+Math.cos(a)*.075,zz+Math.sin(a)*.075],[.021,.067,.067],trim);}
   b([d*.521,.65,zz],[.023,.036,.036],brass);b([d*.518,.52,zz],[.02,.105,.022],leaf);b([d*.519,.54,zz-.046],[.02,.032,.075],leaf);b([d*.519,.57,zz+.046],[.02,.033,.075],leaf);
  }
  for(const yy of [.40,.91])b([d*.515,yy,-.10],[.022,.027,.84],trim);
  for(let j=0;j<3;j++){b([d*(.37+(j%2)*.024),.42+j*.105,.552],[.044,.045,.018],trim);}
 }
 b([0,.39,.46],[.58,.12,.21],shade);b([0,.63,.46],[.43,.34,.105],iron);b([0,.82,.46],[.34,.10,.105],iron);b([0,.63,.52],[.34,.25,.026],'#691b12',.35);b([0,.57,.539],[.27,.09,.022],'#ff8b23',.8);
 b([0,.99,.555],[.18,.06,.025],trim);b([0,1.02,.555],[.06,.12,.028],brass);
 b([-.20,1.39,-.31],[.34,.40,.35],white);b([-.20,1.59,-.31],[.42,.10,.42],ivory);b([-.20,1.65,-.31],[.27,.032,.27],iron);b([-.20,1.47,-.12],[.34,.035,.026],trim);
 // Enchanted stone runners sit in the fire, not wooden wheels.
 for(const d of [-1,1]){b([d*.40,.055,0],[.19,.11,1.16],shade);b([d*.40,.10,.53],[.19,.12,.16],ivory);if(rank>=2)b([d*.40,.15,.64],[.15,.07,.07],brass);}
 if(rank===3){b([0,1.17,.32],[.27,.06,.06],brass);for(const d of [-1,1])b([d*.51,1.0,-.12],[.035,.10,.86],brass);}
}
function fireWave(z,u,scale=1){
 const f=C((u-.24)/.48),a=E(f*8)*(1-E((u-.72)/.10)),power=scale;if(a<=.005)return;
 // A tall rolling bow of flame spanning the stove's width, curling outward like a ship's bow wave.
 for(let n=0;n<7;n++){const layer=n/6,wide=(1.03+layer*.70)*power,h=(1.10+layer*.75)*power,front=.48+layer*.38;
  const pts=path(k=>{const x=(2*k-1),curve=Math.sqrt(Math.max(0,1-x*x)),t=u*24+layer*2.7;
  return [x*wide,.13+h*curve*(.84+.16*Math.sin(k*14+t)),z+front+.44*curve-.20*Math.sin(k*9-t)*curve];},42);
  layers(pts,(.115-.055*layer)*power,a*(.82-.18*layer));
 }
 // Thick rolling flame skirts beneath the crest, bright at the base and transparent at the edge.
 for(let d of [-1,1])for(let n=0;n<3;n++){const h=n/2,pts=path(k=>{const x=d*(.22+1.48*k)*power,y=.12+(.42+.75*h)*Math.sin(Math.PI*k*.85),zz=z+.85-.9*k-.45*h;return [x,y,zz];},36);ribbon(pts,.27*power,'#b53517',.30*a);ribbon(pts,.12*power,'#ff7b2c',.66*a);ribbon(pts,.025*power,cream,.72*a);}
 // Flame tongues curl from the base toward the crest, with brighter centers.
 for(let n=0;n<9;n++){let x=(n-4)*.26*power,amp=(.8+.45*Math.sin(n*2.3+u*19)**2)*power,pts=path(k=>[x+Math.sin(k*5+n+u*13)*.14*k,.08+amp*k,z+.45+.62*Math.sin(Math.PI*k)-.32*k],24);layers(pts,.055*power,a*.76);}
 glow([0,.50,z+.66],.94*power,hot,.45*a);glow([0,.36,z+.75],.39*power,cream,.46*a);
}
function wake(u,z){
 const age=Math.min(.28,Math.max(0,u-.24)),fade=1-E((u-.75)/.24);if(age>.005&&fade>.005)for(const d of [-1,1])for(let n=0;n<2;n++){const pts=path(k=>{const p=stovePosition(u-age*(1-k),z);return [d*(.43+.75*(1-k)+.13*n),.10+.15*n+.13*Math.sin(Math.PI*k),p-.54];},32);ribbon(pts,.25,'#c64417',.32*fade);ribbon(pts,.085,'#ff8b38',.66*fade);}
 for(let n=0;n<12;n++){const age=.018+n*.024,at=u-age;if(at<.24||at>.72)continue;const f=C(age/.31),p=stovePosition(at,z),d=n%2?-1:1,spread=.40+f*1.35,fade=(1-f)**1.35;
  const pts=path(k=>[d*spread*k,.08+(.30+.50*Math.sin(n*2.1)**2)*Math.sin(Math.PI*k)*fade,p-.18-.62*k],23);layers(pts,.095*fade,.85*fade);
  glow([d*spread,.12+.7*Math.sin(Math.PI*f),p-.24],.09*fade+.015,cream,.85*fade);
  if(n%2===0)glow([d*spread*.43,.21+f*.79,p-.44],.32+f*.47,'#57433a',.26*fade,true);
 }
}
function blast(p,f,big=false){const a=(1-C(f))**1.5,scale=big?1.75:1;
 glow(p,(.38+.85*f)*scale,hot,.68*a);glow(p,.24*scale,cream,.95*a);
 for(let n=0;n<(big?16:9);n++){const th=n*2.399963,reach=(.16+1.15*E(f))*scale,pts=path(k=>[p[0]+Math.cos(th)*reach*k,p[1]+Math.sin(Math.PI*k)*(.2+.75*f)*scale,p[2]+Math.sin(th)*reach*k],22);layers(pts,.032*a*scale,a*.85);}
 if(big)for(let n=0;n<5;n++){const th=n*TAU/5,pts=path(k=>{const angle=th+.9*k,r=(.17+1.0*f)*scale*Math.sin(Math.PI*k);return [p[0]+Math.cos(angle)*r,.08+(1.0+.45*f)*k,p[2]+Math.sin(angle)*r];},24);layers(pts,.082*a,a*.76);}
 cmd({kind:'ground',p:[p[0],.065,p[2]],rx:(.25+1.25*f)*scale,rz:(.25+1.25*f)*scale,col:hot,a:.35*a,smoke:false});
}
let trailCache=new Map();
function bladeAt(u){const phase=Math.round(C(u)*64)/64,key=[star,V(),phase,dist()].join('/');if(trailCache.has(key))return trailCache.get(key);const W=viewer.W,P=viewer.pose;let pts;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(D()*phase);let M=viewer.W[viewer.jidx.Saber];pts=[vfxPoint(M,...blade[0]),vfxPoint(M,...blade.at(-1)),vfxPoint(M,...blade[4])];}finally{viewer.W=W;viewer.pose=P;}if(trailCache.size>100)trailCache.clear();trailCache.set(key,pts);return pts;}
let contactCache=new Map();
function meleeContact(z){if(z>2.1)return null;const key=[star,V(),z].join('/');if(contactCache.has(key))return contactCache.get(key);let h=null;
 for(let i=20;i<=47&&!h;i++){const u=i/64,cur=bladeAt(u),prev=bladeAt((i-1)/64);for(let a=0;a<=5&&!h;a++)for(let b=0;b<=5&&!h;b++){const p=mix(mix(prev[0],prev[1],a/5),mix(cur[0],cur[1],a/5),b/5);if(Math.abs(p[0])<.43&&Math.abs(p[2]-z)<.38&&p[1]>.40&&p[1]<1.62)h={time:D()*u,point:p,preview:true};}}
 if(contactCache.size>64)contactCache.clear();contactCache.set(key,h);return h;}
function art(t){
 commands=[];props=[];particles=[];flash=0;const u=C(t/D()),z=dist(),reach=z<=2.1,mat=viewer.W[viewer.jidx.Saber],tip=vfxPoint(mat,...blade.at(-1));
 if(clip==='idle'){if(star>=2)glow(tip,.09,hot,.17);return;}
 if(clip==='attack'){
 const a=E((u-.27)/.10)*(1-E((u-.60)/.12));
 if(a>.005){for(let j=0;j<2;j++){const pts=path(k=>bladeAt(u-.17*(1-k))[j===0?2:1],11);layers(pts,(j===1?.11:.055)*a,a);}glow(tip,.24,hot,.56*a);}
 const contact=meleeContact(z),at=contact?contact.time/D():Infinity;if(reach&&u>=at&&u<at+.33){const f=(u-at)/.33;blast(contact.point,f);if(V()===2){const a=(1-f)**1.4;for(let n=0;n<3;n++)layers(path(k=>{const th=(-.53+1.06*k)*Math.PI,r=.65+1.45*f+n*.14;return [Math.sin(th)*r,.15+.30*Math.sin(Math.PI*k)+n*.10,.50+Math.cos(th)*r];},38),(.13-n*.03)*a,a);}}return;}
 if(clip!=='cast')return;
 if(u>=.12&&u<.24){const f=E((u-.12)/.12);const spawn=stovePosition(.24,z);glow([0,.22,spawn],.62*f,hot,.7*f);for(let n=0;n<5;n++)layers(path(k=>[Math.sin(n*TAU/5+k*1.3)*.65*k,.08+.65*Math.sin(Math.PI*k),spawn+Math.cos(n*TAU/5+k*1.3)*.55*k],24),.05*f,f*.8);}
 if(u>=.24&&u<.83){const pz=stovePosition(u,z);oven(pz,u);fireWave(pz,u,1+(star-1)*.08);glow([0,.61,pz+.55],.32,hot,.73);glow([0,.60,pz+.57],.14,cream,.92);}
 if(u>=.24&&u<.99)wake(u,z);
 if(u>=.72&&u<.99)blast([0,.48,z],(u-.72)/.27,true);
}
const oldUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return oldUpdate.call(this,dt);};
const oldPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldPose(t);};
const oldEffects=effects;effects=function(dt){if(id===H)art(clock);else oldEffects(dt);};
const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD();};
const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist();};
const oldContact=trainingContact;trainingContact=function(){if(id!==H)return oldContact();return training.contact=training.enabled?(clip==='cast'?{time:D()*.72,point:[0,.9,dist()],preview:true}:clip==='attack'?meleeContact(dist()):null):null;};
const oldSync=syncTraining;syncTraining=function(){if(id!==H)return oldSync();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';el.textContent=clip==='cast'?(clock<D()*.24?'ВИКЛИК ПЕЧІ':clock<D()*.72?'ПІЧ · РОЗСИПАЄ ЖАРИНИ':'УДАР · ОГЛУШЕННЯ'):clip==='attack'?(V()===2?'РОЗПЕЧЕНИЙ CLEAVE':'УДАР ШАБЛЕЮ'):'ЄМЕЛЯ';el.style.color=hot;trainingContact();};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.08,clip==='cast'?dist()*.38:training.enabled?dist()*.25:0];viewer.dist=(clip==='cast'?8.4+dist()*.5:6.1)*Math.max(1,.95/(rect.width/Math.max(1,rect.height)));}return oldCam(dt);};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="emelia"] .avatar');if(a)a.textContent='ЄМ';};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
window.emeliaQA={model:MODELS[H],pose,art,duration:D,stovePosition,phrases,footTarget,bladeClearance,meleeContact,combatPhase,solveSaberArm,poleKeys,wristMatrix,cutArc,commands:()=>clip==='death'?[]:commands.slice(),props:()=>clip==='cast'?props.slice():[]};
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* PIKE_NATIVE_V3 — forward-facing pike, expressive scanning and target-tracked head articulation. */
(function installPike(){
'use strict';
const H='pike';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},TAU=Math.PI*2;
const deep='#234b48',jade='#467b69',olive='#688c62',silver='#a7c7af',belly='#d6daca',fin='#668c83',finDark='#385e58',ice='#6ce1f6',core='#e9ffff',wood='#80604a',brass='#a88c55',iron='#42535b';
const C=x=>clamp(x,0,1),E=x=>forgeEase(C(x)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),norm=v=>mul(v,1/(Math.hypot(...v)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br;}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(u<=keys[i][0])return keys[i-1][1]+(keys[i][1]-keys[i-1][1])*E((u-keys[i-1][0])/(keys[i][0]-keys[i-1][0]));return keys.at(-1)[1];}
function VAt(u,keys){return keys[0].slice(1).map((_,i)=>K(u,keys.map(k=>[k[0],k[i+1]])));}
J('Root',null,[0,0,0]);J('Bucket','Root',[0,0,0]);J('Water','Bucket',[0,.565,0]);
// True hollow coopered bucket: 16 individually oriented staves, open mouth, inner water below rim.
for(let i=0;i<16;i++){
 const a=i*TAU/16,n='Stave'+i;J(n,'Bucket',[0,0,0],[0,i*360/16,0]);
 B(n,[0,.12,.324],[.136,.23,.062],i%3===0?'#967459':wood);
 B(n,[0,.35,.366],[.151,.25,.064],i%3===1?'#977157':'#89664c');
 B(n,[0,.535,.397],[.163,.15,.062],i%3===2?'#a58260':'#8c6b51');
 B(n,[0,.088,.352],[.143,.085,.075],iron);B(n,[0,.435,.399],[.161,.077,.068],iron);
 B(n,[0,.618,.406],[.167,.064,.084],'#b69772');B(n,[0,.64,.405],[.154,.017,.068],'#d2b58a');
 if(i%2===0){B(n,[0,.435,.44],[.027,.035,.025],brass);B(n,[0,.25,.409],[.025,.105,.018],'#674b3e');}
 if(i%4===0){B(n,[0,.53,.435],[.044,.067,.018],ice,[2,3],.38);B(n,[0,.53,.445],[.024,.036,.014],core,[3,3],.55);}
}
B('Bucket',[0,.055,0],[.57,.10,.57],'#654b3e');
for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++){let x=i*.09,z=k*.09;if(Math.hypot(x,z)>.295)continue;B('Water',[x,.007+(i+k)%2*.003,z],[.092,.025,.092],(i-k)%3===0?'#68a7b3':'#467f8a');}
for(const d of [-1,1]){J('Handle'+d,'Bucket',[d*.423,.48,0]);B('Handle'+d,[0,0,0],[.072,.13,.10],iron);B('Handle'+d,[d*.044,.01,-.013],[.048,.08,.048],brass);}
J('Bail','Bucket',[0,.48,-.10]);
for(let i=0;i<11;i++){const a=(i/10)*Math.PI;B('Bail',[Math.cos(a)*.44,Math.sin(a)*.34,-.10],[.095,.055,.06],iron);}
J('Fish','Bucket',[0,1.04,0]);J('Spine','Fish',[0,-.17,0]);J('Tail1','Spine',[0,-.14,0]);J('Tail2','Tail1',[0,-.13,0]);J('TailFan','Tail2',[0,-.10,0]);J('Head','Fish',[0,.16,0],[-18,0,0]);J('Jaw','Head',[0,-.045,.075]);
// Esox lucius: long narrow body, flattened continuous head profile, rear-set dorsal and anal fins.
// Coordinates: fish longitudinal axis +Y, head's +Z follows that axis; belly faces +Z.
const back='#354d32',sideGreen='#536b3b',moss='#667c45',pale='#b4c58a',flank='#82986b',creamBelly='#d6d9bd',mouthDark='#392e2b',lip='#7d9060',finBronze='#887550',finRays='#c4ac75';
function section(j,y,rx,rz,h,seed){const n=7,dx=rx*2/n;for(let i=0;i<n;i++){const x=-rx+(i+.5)*dx,k=Math.sqrt(Math.max(.05,1-(x/rx)**2)),z=rz*k;B(j,[x,y,-z*.43],[dx+.003,h,z*1.14],(i+seed)%4===0?moss:back);B(j,[x,y,z*.57],[dx+.003,h,z*.86],Math.abs(x)<rx*.45?creamBelly:flank);}}
for(let i=0;i<6;i++)section('Fish',-.15+i*.064,.135+.023*Math.sin(i*Math.PI/5),.136+.023*Math.sin(i*Math.PI/5),.066,i);
for(let i=0;i<3;i++)section('Spine',-.02-i*.045,.133-i*.014,.125-i*.009,.048,i);
for(let i=0;i<3;i++)section('Tail1',-.02-i*.043,.092-i*.012,.086-i*.012,.046,i);
for(let i=0;i<2;i++)section('Tail2',-.02-i*.043,.058-i*.013,.055-i*.010,.046,i);
// Pale elongated irregular markings on the flanks, not dolphin-like smooth skin.
for(const d of [-1,1]){
 for(let i=0;i<7;i++){const y=-.145+i*.046,w=.136+.022*Math.sin(i*Math.PI/6);for(let n=0;n<2;n++){const z=n===0?-.045+(i%3)*.016:.046-(i%2)*.018;B('Fish',[d*(w-.016),y,z],[.026,.018+(i%3)*.008,.033+(i%2)*.021],pale);}}
 for(let i=0;i<3;i++)for(let n=0;n<2;n++)B('Spine',[d*(.133-i*.014-.016),-.025-i*.043,n===0?-.034:.034],[.023,.022,.035],pale);
 for(let i=0;i<3;i++)B('Tail1',[d*(.092-i*.012-.012),-.02-i*.043,.008],[.019,.025,.038],pale);
 // Caudal fin lobes are vertical in swimming orientation, in the YZ plane.
 for(let i=0;i<5;i++){const z=d*(.024+i*.036),y=-.035-i*.027;B('TailFan',[0,y,z],[.031,.076,.056],i%2?finBronze:finDark);B('TailFan',[0,y-.045,z],[.026,.047,.040],finBronze);B('TailFan',[d*.012,y-.02,z],[.011,.052,.019],finRays);}
 B('TailFan',[0,-.172,d*.184],[.030,.068,.047],finBronze);
 B('TailFan',[0,-.194,d*.19],[.034,.035,.030],ice,[2,3],.28);
 J('Fin'+d,'Fish',[d*.12,.028,.052],[0,0,d*16]);
 for(let i=0;i<4;i++){B('Fin'+d,[d*(.025+i*.028),-.028-i*.030,.012],[.052,.075,.026],i%2?finBronze:finDark);B('Fin'+d,[d*(.026+i*.028),-.019-i*.03,.027],[.012,.055,.013],finRays);}
}
B('TailFan',[0,-.025,0],[.045,.078,.115],sideGreen);
// Low wedge-shaped skull with no domed forehead or dolphin-like beak constriction.
const skull=[[-.055,.128,.120,.070], [.025,.143,.126,.094],[.115,.143,.107,.095],[.205,.139,.080,.095],[.295,.134,.061,.095],[.385,.127,.046,.095],[.468,.116,.037,.075]];
for(const [z,w,h,l] of skull){
 B('Head',[0,.004+h*.39,z],[w*1.68,h*.80,l],sideGreen);
 for(const d of [-1,1]){B('Head',[d*w*.72,.004+h*.28,z],[w*.56,h*.60,l],moss);B('Head',[d*w*.82,-.008,z],[w*.33,.026,l],lip);}
 B('Head',[0,.010,z],[w*1.65,.027,l],back);
}
// Long lower jaw hinges behind eye and follows the entire upper jaw length.
for(const [z,w,h,l] of skull.slice(1)){
 const jz=z-.075;B('Jaw',[0,-.012,jz],[w*1.80,.056,l],creamBelly);
 B('Jaw',[0,.018,jz],[w*1.64,.018,l],mouthDark);
 for(const d of [-1,1])B('Jaw',[d*w*.83,-.004,jz],[w*.32,.042,l],lip);
}
for(const d of [-1,1]){
 // Gill cover, jaw articulation, side-facing predatory eye behind the snout.
 B('Head',[d*.133,-.015,-.035],[.035,.13,.105],flank);
 B('Head',[d*.153,-.014,-.066],[.012,.11,.025],back);
 B('Head',[d*.144,.072,.036],[.036,.075,.092],back);
 B('Head',[d*.165,.070,.045],[.018,.061,.071],'#c7a84c');
 B('Head',[d*.176,.070,.048],[.010,.041,.039],'#1b2419');
 B('Head',[d*.183,.083,.061],[.009,.013,.013],core,[1,3],.08);
 B('Head',[d*.076,.044,.427],[.025,.012,.030],back);
 // Small backward-facing teeth along the full jaw, rather than a mammalian grin.
 for(let i=0;i<7;i++){let z=.13+i*.050;B('Head',[d*(.120-i*.002),-.024,z],[.014,.028,.018],'#e8e4c8');B('Jaw',[d*(.111-i*.002),.029,z-.075],[.013,.018,.016],'#e8e4c8');}
}
J('Dorsal','Tail1',[0,.025,-.066]);
J('Anal','Tail1',[0,.005,.063]);
for(const [name,d] of [['Dorsal',-1],['Anal',1]]){
 for(let i=0;i<5;i++){const len=.045+.105*Math.sin(Math.PI*(i+1)/6),y=.005-i*.032;
 B(name,[0,y,d*len*.50],[.030,.046,len],i%2?finBronze:finDark);
 B(name,[0,y,d*(len-.01)],[.034,.027,.025],finRays);
 B(name,[0,y,d*(len+.006)],[.034,.025,.030],ice,[2,3],.20);
 B(name,[0,y,d*(len+.026)],[.027,.023,.024],core,[3,3],.34);}
}
const data={name:'Чарівна щука',no:23,price:2,role:'ranged',class:'Маг / Масова шкода',origin:'Казкові',hp:[540,972,1750],atk:[45,75,125],range:4,as:1,move:2,mana:100,colors:[jade,silver,wood,brass,ice,core],q:'Крижаний ланцюг',qt:'Крижана сфера відскакує між різними ворогами, завдаючи шкоди й уповільнення. Стенд: 4/6/8 влучань; баланс попередній.',p:'Морозний сплеск',pt:'Щука вистрибує з відра, змахом хвоста й рухом тіла випускає крижаний заряд із рота. Уповільнення — концепт.',e2:'Морозний іней, світні плавники та посилена сфера.',e3:'Яскраві крижано-срібні плавники й руни відра.',notes:'V3 · голова дивиться вперед, оглядається, компенсує нахили відра та при пострілі супроводжує ціль. Анатомія щуки, стрибки та крижаний ланцюг збережені.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#16383e"/><text x="320" y="160" fill="#d2f5ee" text-anchor="middle" font-size="35">Чарівна щука</text><text x="320" y="210" fill="#7ee5ef" text-anchor="middle" font-size="19">№23 · Щука у відрі</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'3.0.0',name:data.name,archetype:'Lich',skills:{q:{id:'chain_frost',element:'ice',bounces:[4,6,8],slow:true,preview:true},p:{id:'frost_splash',preview:true}}}};
const D=()=>({idle:3.2,walk:.90,attack:1.42,cast:4.15,hit:.56,stun:1.6,knock:.95,jump:1.1,victory:2.6,death:1.95})[clip]||1.2,V=()=>((attackIndex||0)%3+3)%3;
const phrases=[
 {name:'Прямий виплиг',keys:[[0,0,0,0,0,0,0],[.12,0,-.07,0,0,0,0],[.28,0,.91,.025,-12,0,0],[.40,.035,1.08,.20,-54,8,-8],[.48,.06,1.07,.23,-66,12,-15],[.59,.04,.91,.12,-34,5,-10],[.74,0,.70,0,0,0,0],[.91,0,-.035,0,0,0,0],[1,0,0,0,0,0,0]]},
 {name:'Боковий розворот',keys:[[0,0,0,0,0,0,0],[.12,0,-.07,0,0,0,0],[.28,.04,.96,0,0,0,-10],[.40,.26,1.16,.11,-40,-32,-33],[.48,.29,1.12,.21,-61,-6,-37],[.59,.17,.94,.13,-28,18,-22],[.74,0,.72,0,0,0,0],[.91,0,-.035,0,0,0,0],[1,0,0,0,0,0,0]]},
 {name:'Високий хвостовий удар',keys:[[0,0,0,0,0,0,0],[.12,0,-.08,0,0,0,0],[.28,0,1.11,0,4,0,0],[.40,-.12,1.39,.06,-28,22,22],[.48,-.17,1.32,.19,-58,7,26],[.59,-.09,1.04,.10,-33,-8,14],[.74,0,.73,0,0,0,0],[.91,0,-.04,0,0,0,0],[1,0,0,0,0,0,0]]}
];
const castKeys=[[0,0,0,0,0,0,0],[.06,0,-.07,0,0,0,0],[.18,0,1.08,0,-8,0,0],[.25,0,1.33,.16,-51,0,0],[.30,0,1.32,.21,-63,0,0],[.37,0,.91,.10,-25,0,0],[.44,0,.71,0,0,0,0],[.55,0,-.035,0,0,0,0],[.65,0,0,0,0,0,0],[1,0,0,0,0,0,0]];
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*TAU,P=viewer.pose,I=viewer.jidx;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let bx=0,by=0,bz=0,pitch=0,roll=0,fx=0,fy=.013*Math.sin(a),fz=0,fp=1.5*Math.sin(a),yaw=3*Math.sin(a),fr=0,tail=2*Math.sin(a),jaw=3+2*Math.sin(a),splash=0;
 if(A==='walk'||A==='jump'){let phase=A==='walk'?u:u,air=Math.sin(Math.PI*phase)**2;by=.29*air;bz=.11*Math.sin(a);pitch=9*Math.sin(a)*air;roll=5*Math.sin(a)*air;fy=-.04*air;fp=-3*Math.sin(a)*air;tail=3*Math.sin(a);splash=air;}
 if(A==='attack'||A==='cast'){
  const cast=A==='cast',keys=cast?castKeys:phrases[V()].keys;[fx,fy,fz,fp,yaw,fr]=VAt(u,keys);
  const lash=cast?K(u,[[0,0],[.18,-.55],[.25,-1],[.30,1],[.37,-.35],[.44,0],[1,0]]):K(u,[[0,0],[.28,-.45],[.40,-1],[.48,1],[.60,-.32],[.74,0],[1,0]]);
  tail=lash*(cast?65:55);jaw=cast?K(u,[[0,0],[.22,5],[.30,32],[.35,0],[1,0]]):K(u,[[0,0],[.35,4],[.48,26],[.54,0],[1,0]]);
  const recover=cast?K(u,[[0,0],[.47,0],[.55,1],[.67,0],[1,0]]):K(u,[[0,0],[.82,0],[.91,1],[1,0]]);
  pitch=5*recover;roll=3*recover;by=.022*recover;splash=recover;
 }
 if(A==='hit'||A==='knock'){let f=Math.sin(Math.PI*u);roll=12*f;pitch=-9*f;fy=-.06*f;by=A==='knock'?.16*f:0;}
 if(A==='stun'){roll=6*Math.sin(a);fy=-.035;}
 if(A==='victory'){by=.16*Math.sin(Math.PI*u)**2;fy=.05*Math.sin(a)**2;tail=3*Math.sin(a);}
 if(A==='attack'||A==='cast'){const free=E((fy-.73)/.24);tail*=free;fp*=-free;yaw*=free;fr*=free;fx*=free;fz*=free;}tr('Root',bx,by,bz);r('Bucket',pitch,0,roll);r('Bail',-72+pitch*-.6+6*Math.sin(a)*splash,0,0);r('Water',-pitch*.35,0,-roll*.35);
 tr('Fish',fx,fy,fz);r('Fish',fp,yaw,fr);r('Spine',tail*.26,tail*.22,tail*.30);r('Tail1',tail*.60,tail*.34,tail*.44);r('Tail2',tail*.85,tail*.32,tail*.50);r('TailFan',tail*.50,0,tail*.18);
 // Resting gaze is almost horizontal, not parallel to the upright trunk.
 let headPitch=-18-fp*.82-pitch*.75,headYaw=-yaw*.60,headRoll=-fr*.75-roll*.70;
 if(A==='idle'){headPitch=-12+5*Math.sin(a*2-.5);headYaw=17*Math.sin(a)+5*Math.sin(a*2);headRoll=2*Math.sin(a);}
 if(A==='walk'||A==='jump'){headPitch=-11-fp-pitch*.85+4*Math.sin(a);headYaw=7*Math.sin(a);}
 if(A==='hit'||A==='knock'){headPitch=-15-pitch*.8+8*Math.sin(Math.PI*u);headYaw=-10*Math.sin(Math.PI*u);}
 if(A==='stun'){headPitch=-9+5*Math.sin(a*2);headYaw=10*Math.sin(a);}
 r('Head',headPitch,headYaw,headRoll);r('Jaw',jaw,0,0);
 for(const d of [-1,1])r('Fin'+d,10*Math.sin(a+d)*(.4+Math.abs(tail)/60),d*tail*.20,d*(16+14*Math.sin(a*2+d)*Math.min(1,Math.abs(tail)/25)));r('Dorsal',0,tail*.10,tail*.08);r('Anal',0,-tail*.10,-tail*.08);
 viewer._fk(0);
 // Aim the head and jaw together at the actual projectile destination during the release.
 // Smoothly enter and leave tracking; the whole fish retains its authored tail choreography.
 if(A==='attack'||A==='cast'){
  const cast=A==='cast',weight=cast?K(u,[[0,0],[.17,0],[.25,.84],[.30,1],[.36,.70],[.45,0],[1,0]]):K(u,[[0,0],[.28,0],[.40,.80],[.48,1],[.57,.72],[.72,0],[1,0]]);
  if(weight>.0001){
   const W=viewer.W,M=W[I.Head],p=M.slice(12,15),target=[0,.99,Math.min(dist(),7.5)],desired=norm(sub(target,p)),base=M.slice(8,11),forward=norm(mix(base,desired,weight));
   // Stable right/up vectors keep the pike's eyes and teeth upright as it rolls in the air.
   let right=norm(cross([0,1,0],forward));if(Math.hypot(...right)<.01)right=M.slice(0,3);
   const up=norm(cross(forward,right)),oldRight=M.slice(0,3),projected=norm(sub(oldRight,mul(forward,oldRight.reduce((n,x,i)=>n+x*forward[i],0))));
   right=norm(mix(projected,right,weight));const y=norm(cross(forward,right));
   W[I.Head]=[right[0],right[1],right[2],0,y[0],y[1],y[2],0,forward[0],forward[1],forward[2],0,p[0],p[1],p[2],1];
   const j=viewer.J[I.Jaw],jp=P[I.Jaw];W[I.Jaw]=mvMul(W[I.Head],mvTRS(add(j.t,jp.t),mvQeuler(...jp.r)));
  }
 }
 // Keep solid staves/handle/water attached to the same bucket root; no scaling or floating origin.
 if(A==='walk'||A==='jump'){const W=viewer.W;let floor=Infinity;for(const p of parts){if(!p.j.startsWith('Stave')&&p.j!=='Bucket')continue;const m=W[I[p.j]],y=vfxPoint(m,...p.c)[1],h=(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2])*.5;floor=Math.min(floor,y-h);}if(floor<0)for(const m of W)m[13]-=floor;}
}
const dist=()=>training.preset==='far'?9.5:training.preset==='near'?2.4:training.preset==='custom'?training.distance:4.2;
let commands=[],socketCache=new Map();
const path=(fn,n=28)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function cmd(o){if(o.a>.004&&commands.length<112)commands.push(o);}
function glow(p,r,col,a,smoke=false){if(r>.002)cmd({kind:'glow',p,r,col,a:C(a),smoke});}
function ribbon(pts,w,col,a){if(pts.length>1&&w>.001)cmd({kind:'ribbon',pts,w,col,a:C(a)});}
function layers(pts,w,a){ribbon(pts,w*2.6,'#267fba',a*.25);ribbon(pts,w,'#71d8ed',a*.85);ribbon(pts,w*.26,core,a*.9);}
function socket(n,p){return vfxPoint(viewer.W[viewer.jidx[n]],...p);}
function mouth(){return socket('Head',[0,-.024,.51]);}
function sampleSocket(u,n,p){const key=[clip,V(),star,Math.round(u*96),n,...p].join('/');if(socketCache.has(key))return socketCache.get(key);let W=viewer.W,P=viewer.pose,value;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(D()*Math.round(u*96)/96);value=socket(n,p);}finally{viewer.W=W;viewer.pose=P;}if(socketCache.size>350)socketCache.clear();socketCache.set(key,value);return value;}
function exactSocket(u,n,p){const key=[clip,V(),star,'exact',u,n,...p].join('/');if(socketCache.has(key))return socketCache.get(key);let W=viewer.W,P=viewer.pose,value;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(D()*u);value=socket(n,p);}finally{viewer.W=W;viewer.pose=P;}socketCache.set(key,value);return value;}
function frame(a,b){const f=norm(sub(b,a)),right=norm(cross(Math.abs(f[1])>.94?[1,0,0]:[0,1,0],f)),up=norm(cross(f,right));return {f,right,up};}
function splash(p,f,power=1){if(f<0||f>=1)return;const a=(1-f)**1.5;
 for(let i=0;i<8;i++){const th=i*TAU/8+.12,rad=(.15+.72*f)*power,hh=(.27+.54*Math.sin(Math.PI*f))*power;
 const pts=path(k=>[p[0]+Math.cos(th)*rad*k,p[1]+Math.sin(Math.PI*k)*hh,p[2]+Math.sin(th)*rad*k],19);layers(pts,.027*a*power,a*.8);glow([p[0]+Math.cos(th)*rad,p[1]+hh*.26,p[2]+Math.sin(th)*rad],.044*power*a+.012,core,a*.72);}
 const r=(.20+.65*f)*power;cmd({kind:'ground',p:[p[0],Math.max(.03,p[1]),p[2]],rx:r,rz:r,col:ice,a:.27*a});
}
function coldOrb(p,a,b,u,power=1){const F=frame(a,b),r=.15*power;glow(p,.44*power,'#438ce2',.36);glow(p,.23*power,ice,.75);glow(p,.105*power,core,.98);
 for(let n=0;n<3;n++){const pts=path(k=>{const th=n*TAU/3+u*TAU*1.5+k*TAU*.86,rr=r*(.45+.55*Math.sin(Math.PI*k));return add(add(add(p,mul(F.right,Math.cos(th)*rr)),mul(F.up,Math.sin(th)*rr)),mul(F.f,-.29*power*k));},22);layers(pts,.032*power,.83);}
}
function arcPoint(a,b,f,h){let p=mix(a,b,f);p[1]+=Math.sin(Math.PI*f)*h;return p;}
function projectile(a,b,f,power=1){const p=arcPoint(a,b,f,.27*power);coldOrb(p,a,b,f,power);
 for(let n=0;n<3;n++){const F=frame(a,b),pts=path(k=>{const q=C(f-.28*k),v=arcPoint(a,b,q,.27*power),rad=.085*power*Math.sin(Math.PI*k),th=n*TAU/3+k*TAU*1.25+f*10;return add(add(v,mul(F.right,rad*Math.cos(th))),mul(F.up,rad*Math.sin(th)));},23);layers(pts,.039*power,.73*(1-.45*n/3));}
}
function frostHit(p,f,power){if(f<0||f>=1)return;let a=(1-f)**1.7;glow(p,.50*power+f*.23,'#4ba0e6',.65*a);glow(p,.18*power,core,.95*a);
 for(let n=0;n<9;n++){let th=n*2.399963,reach=(.16+.72*E(f))*power,pts=path(k=>[p[0]+Math.cos(th)*reach*k,p[1]+Math.sin(Math.PI*k)*(.24+.27*f)*power,p[2]+Math.sin(th)*reach*k],16);layers(pts,.023*power*a,.8*a);}
 cmd({kind:'ground',p:[p[0],.035,p[2]],rx:(.3+.64*f)*power,rz:(.3+.64*f)*power,col:'#68c6ed',a:.27*a});
}
function targets(z){return [[0,.99,z],[-1.42,.99,z+.85],[1.42,.99,z+.70]];}
function chain(z){let n=[4,6,8][star-1],ts=targets(z),out=[];const order=[0,1,2,0,2,1,0,1];for(let i=0;i<n;i++)out.push(ts[order[i]]);return out;}
function chainEvents(z){const list=chain(z),start=.30,end=.92,leg=(end-start)/list.length;return list.map((p,i)=>({point:p,time:D()*(start+leg*(i+1)),index:i,preview:true}));}
function art(t){
 commands=[];particles=[];flash=0;const u=C(t/D()),z=dist(),reach=z<=7.5,p=mouth(),rim=socket('Bucket',[0,.64,0]);
 if(clip==='idle'){glow(rim,.34,ice,.12);if(star>=2)glow(p,.11,ice,.19);return;}
 if(clip==='walk'||clip==='jump'){splash(socket('Bucket',[0,.58,0]),(u-.64)/.36,.63);if(u>.20&&u<.70)glow(socket('Bucket',[0,.03,0]),.24,ice,.13);return;}
 if(clip==='attack'){
  splash(rim,(u-.13)/.24,.90);splash(rim,(u-.86)/.14,1.05);
  const lash=E((u-.34)/.08)*(1-E((u-.52)/.13));if(lash>.006){for(let j=0;j<2;j++){const pts=path(k=>sampleSocket(C(u-.15*(1-k)),'TailFan',[0,-.19,j===0?-.19:.19]),10);layers(pts,.048*lash,lash);}glow(p,.21,ice,.6*lash);}
  const from=exactSocket(.48,'Head',[0,-.024,.51]),to=[0,.99,Math.min(z,7.5)],f=(u-.48)/.26;
  if(f>=0&&f<1)projectile(from,to,f,.72+(star-1)*.12);if(reach)frostHit(to,(u-.74)/.24,.72+(star-1)*.12);return;
 }
 if(clip!=='cast')return;
 splash(rim,(u-.065)/.18,1.1);splash(rim,(u-.51)/.18,1.15);
 const charge=E((u-.13)/.10)*(1-E((u-.30)/.025));if(charge>.005){glow(p,.37,ice,.65*charge);glow(p,.16,core,.95*charge);for(let n=0;n<5;n++){const pts=path(k=>{let th=n*TAU/5+k*TAU*.7+u*20,r=.35*(1-k*.7);return [p[0]+Math.cos(th)*r,p[1]+Math.sin(th)*r,p[2]-.27*(1-k)];},20);layers(pts,.04*charge,charge);}}
 const list=chain(Math.min(z,7.5)),start=.30,end=.92,leg=(end-start)/list.length,i=Math.floor((u-start)/leg);
 if(i>=0&&i<list.length){const a=i===0?exactSocket(.30,'Head',[0,-.024,.51]):list[i-1],b=list[i],f=C((u-start-i*leg)/leg);projectile(a,b,f,1.12+(star-1)*.16);}
 if(reach)for(let k=Math.max(0,i-1);k<Math.min(list.length,i+1);k++){let f=(u-start-(k+1)*leg)/.10;if(f>=0&&f<1)frostHit(list[k],f,1.05+(star-1)*.14);}
}
function scene(){
 if(!training.enabled&&clip!=='cast')return [];const out=[],ts=clip==='cast'?targets(dist()):[[0,.99,dist()]],events=clip==='cast'?chainEvents(dist()):[];
 const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});
 for(let i=0;i<ts.length;i++){const [x,_,z]=ts[i],hits=dist()<=7.5?(clip==='cast'?events.filter(e=>e.time<=clock&&e.point[0]===x&&e.point[2]===z).length:clip==='attack'&&clock>=D()*.74?1:0):0;
 box([x,.055,z],[.48,.11,.46],'#334e50');box([x,.45,z],[.13,.68,.15],'#766650');box([x,.96,z],[.43,.56,.32],hits?'#8aabb7':'#9e7659');box([x,1.36,z],[.29,.29,.28],'#c6af91');
 const hp=Math.max(.08,1-hits*.19);box([x,1.61,z],[.49,.045,.055],'#35434a');box([x-.245*(1-hp),1.615,z],[.49*hp,.049,.058],'#c86b61');
 }return out;
}
const oldUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return oldUpdate.call(this,dt);};
const oldPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldPose(t);};
const oldEffects=effects;effects=function(dt){if(id===H)art(clock);else oldEffects(dt);};
const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD();};
const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist();};
const oldContact=trainingContact;trainingContact=function(){if(id!==H)return oldContact();return training.contact=training.enabled&&dist()<=7.5?(clip==='attack'?{type:'hit',time:D()*.74,point:[0,.99,dist()],preview:true}:clip==='cast'?{type:'hit',...chainEvents(dist())[0]}:null):null;};
const oldSync=syncTraining;syncTraining=function(){if(id!==H)return oldSync();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';el.textContent=z>7.5?'ПОЗА ДАЛЬНІСТЮ':clip==='cast'?'КРИЖАНИЙ ЛАНЦЮГ · '+chainEvents(z).filter(e=>e.time<=clock).length+'/'+chain(z).length:clip==='attack'?phrases[V()].name:'ЧАРІВНА ЩУКА';el.style.color=ice;trainingContact();};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.19,training.enabled||clip==='cast'?Math.min(dist(),7.5)*.37:0];viewer.dist=(training.enabled||clip==='cast'?6.9+Math.min(dist(),7.5)*.65:5.8)*Math.max(1,.95/(rect.width/Math.max(1,rect.height)));}return oldCam(dt);};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="pike"] .avatar');if(a)a.textContent='ЧЩ';};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
window.pikeQA={model:MODELS[H],pose,art,duration:D,phrases,castKeys,mouth,chain,chainEvents,scene,commands:()=>clip==='death'?[]:commands.slice()};
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* IVAN_DURNYK_NATIVE_V5 — one-headed bruiser, articulated club, layered fireblast, target stun and multicast. */
(function installIvanDurnyk(){
'use strict';
const H='ivan';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={};
const ink='#302820',skin='#c18b60',light='#e0b489',shade='#9b6343',hair='#49312a',cloth='#827b53',dark='#4d5342',leather='#62432c',iron='#666b69',gold='#c3974f',fire='#ff732a',core='#fff1b0';
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*x*(x*(x*6-15)+10)},T=Math.PI*2;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(a,mul(sub(b,a),t)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
function shell(j,c,r,ny,nx,paint){const dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k<.09)continue;let z=r[2]*Math.sqrt(k);for(let d of [-1,1])B(j,[c[0]+xx,c[1]+yy,c[2]+d*z*.5],[dx+.004,dy+.004,z+.004],paint(xx,yy,d,x,y));}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.83,0]);J('Head','Body',[0,.63,.045]);
shell('Body',[0,.24,0],[.52,.42,.33],9,10,(x,y,d,i,k)=>d>0&&y>.20&&Math.abs(x)<.23?skin:(i+k)%8===0?dark:cloth);
B('Body',[0,-.045,0],[.84,.13,.55],leather);B('Body',[0,-.045,.30],[.19,.15,.07],iron);B('Body',[0,-.045,.35],[.09,.075,.025],gold,[2,3]);
for(let d of [-1,1]){for(let i=0;i<5;i++){B('Body',[d*(.17+.045*i),.51-.07*i,.29],[.095,.10,.045],leather);B('Body',[d*.28,.14-.067*i,.32],[.045,.031,.026],gold,[2,3]);}B('Body',[d*.39,.36,.25],[.15,.20,.10],dark);}
shell('Head',[0,.015,0],[.34,.33,.31],9,9,(x,y,d,i,k)=>y>.18||d<0&&y>.025?hair:y<-.13?shade:skin);
B('Head',[0,-.03,.31],[.14,.13,.16],light);B('Head',[0,-.155,.287],[.23,.08,.105],shade);B('Head',[0,-.128,.349],[.17,.032,.022],ink);
for(let d of [-1,1]){B('Head',[d*.335,-.015,0],[.13,.16,.13],skin);B('Head',[d*.39,-.02,.025],[.045,.085,.075],shade);B('Head',[d*.147,.062,.28],[.15,.086,.055],shade);B('Head',[d*.147,.062,.316],[.116,.047,.021],'#f4e3bf');B('Head',[d*.13,.06,.33],[.037,.044,.016],ink);B('Head',[d*.145,.135,.302],[.18,.065,.055],hair);B('Head',[d*.21,-.087,.265],[.12,.10,.08],light);}
for(let i=0;i<7;i++)B('Head',[(i-3)*.075,.252+Math.sin(i*1.3)*.027,.13],[.10,.14,.27],i%2?hair:'#604032');
for(let d of [-1,1]){let k=d<0?'L':'R';J('Arm'+k,'Body',[d*.51,.39,0]);J('Elbow'+k,'Arm'+k,[0,-.40,0]);J('Hand'+k,'Elbow'+k,[0,-.35,0]);
B('Arm'+k,[0,-.07,0],[.39,.24,.39],dark);B('Arm'+k,[0,-.22,0],[.33,.27,.32],skin);B('Arm'+k,[0,-.35,0],[.28,.13,.28],shade);B('Elbow'+k,[0,-.10,0],[.30,.26,.30],skin);B('Elbow'+k,[0,-.235,0],[.31,.14,.31],leather);B('Elbow'+k,[0,-.275,0],[.32,.055,.32],iron);B('Elbow'+k,[0,-.19,.16],[.16,.11,.04],gold,[2,3]);
B('Hand'+k,[0,0,0],[.23,.21,.23],skin);for(let i=0;i<4;i++)B('Hand'+k,[(i-1.5)*.047,-.075,.10],[.047,.09,.078],light);B('Hand'+k,[-d*.105,-.012,.075],[.075,.13,.13],skin);
J('Hip'+k,'Root',[d*.24,.62,0]);J('Knee'+k,'Hip'+k,[0,-.29,0]);J('Foot'+k,'Knee'+k,[0,-.25,0]);B('Hip'+k,[0,-.12,0],[.35,.32,.35],dark);B('Knee'+k,[0,-.095,0],[.30,.27,.30],leather);B('Foot'+k,[0,-.025,.075],[.34,.13,.44],leather);B('Foot'+k,[0,-.081,.075],[.35,.045,.45],ink);B('Foot'+k,[0,.02,.22],[.26,.072,.10],iron,[2,3]);}
J('Club','HandR',[0,0,0]);B('Club',[0,0,.03],[.105,.105,.34],leather);B('Club',[0,0,-.15],[.16,.16,.09],iron);for(let i=0;i<5;i++)B('Club',[0,0,-.09+i*.049],[.12,.12,.021],i%2?leather:dark);
for(let i=0;i<8;i++){let z=.24+i*.104,w=.13+.028*i;B('Club',[0,0,z],[w,w,.115],i%2?'#80512f':'#92613b');for(let d of [-1,1]){B('Club',[d*w*.43,0,z],[.045,w*.8,.11],shade);B('Club',[0,d*w*.43,z],[w*.8,.045,.11],leather);}}
for(let z of [.48,.87]){B('Club',[0,0,z],[.34,.34,.075],iron);B('Club',[0,0,z],[.35,.08,.085],gold,[3,3]);for(let d of [-1,1])B('Club',[d*.17,0,z],[.063,.09,.08],gold,[2,3]);}
B('Club',[0,0,1.02],[.29,.29,.12],iron);B('Club',[0,0,1.09],[.19,.19,.05],gold,[3,3],.15);
J('Pouch','Body',[-.39,-.04,-.11]);B('Pouch',[0,-.07,0],[.24,.25,.23],leather);B('Pouch',[0,.025,.02],[.25,.085,.25],shade);B('Pouch',[0,-.03,.13],[.065,.07,.03],gold);
J('BeltTail','Body',[.29,-.06,.27]);B('BeltTail',[0,-.14,0],[.13,.30,.055],leather);B('BeltTail',[0,-.27,.005],[.15,.06,.065],iron);
// V2: authored silhouette details, carved wood, stitched hide, metal trims.
for(let d of [-1,1]){const k=d<0?'L':'R';
 for(let i=0;i<6;i++){
  B('Body',[d*(.20+i*.032),.44-i*.055,.335],[.028,.037,.023],gold,[1,3]);
  B('Body',[d*.345,-.035,.291+i*.002],[.042,.045,.025],i%2?iron:gold);
 }
 B('Body',[d*.32,.46,.294],[.17,.085,.12],leather);
 B('Arm'+k,[0,-.045,.202],[.25,.085,.035],iron);
 for(let i=0;i<4;i++)B('Arm'+k,[(i-1.5)*.064,-.045,.226],[.033,.036,.022],gold,[2,3]);
 for(let i=0;i<3;i++)B('Elbow'+k,[d*.10,-.18-i*.035,.159],[.026,.028,.021],gold,[1,3]);
 B('Foot'+k,[0,.005,.275],[.29,.056,.038],shade);
 for(let i=0;i<3;i++)B('Foot'+k,[(i-1)*.067,.035,.239],[.035,.028,.024],gold,[2,3]);
 B('Head',[d*.208,-.139,.295],[.073,.055,.033],shade);
 B('Head',[d*.09,-.172,.334],[.08,.035,.032],hair);
 for(let i=0;i<3;i++)B('Head',[d*(.23+i*.028),.205-i*.045,.096],[.066,.072,.16],i%2?hair:'#604032');
}
for(let i=0;i<5;i++){B('Pouch',[(i-2)*.036,.025,.146],[.021,.031,.023],gold);B('BeltTail',[0,-.064-i*.038,.036],[.035,.015,.013],shade);}
for(let i=0;i<5;i++)for(let d of [-1,1]){
 let z=.35+i*.125,w=.16+i*.024;
 B('Club',[d*w*.5,.02,z],[.019,.051,.081],i%2?'#b37b44':'#a16a38');
 B('Club',[.025,d*w*.5,z],[.05,.019,.081],i%2?'#b37b44':'#a16a38');
}
for(let z of [.48,.87])for(let d of [-1,1]){B('Club',[0,d*.17,z],[.085,.025,.039],gold,[2,3]);B('Club',[d*.17,0,z],[.025,.058,.039],iron);}
// IVAN_REFERENCE_MODEL_V3 — warm, stocky human peasant, not an armoured ogre.
const linen='#dfcbb1',linenShade='#b6a08a',vest='#754a30',fur='#b49261',sashRed='#a34a37',redLight='#ca7550',denim='#475365',denimLight='#596778',blond='#b9843c',blondLight='#e5bb6a',blondDark='#805323',pink='#b96e5a';
parts.length=0; // Rebuild geometry only. Existing 18 joints and tested motion remain intact.
const hash=(a,b)=>((a*17+b*31)%11+11)%11;
const P=(j,c,s,col,st=[1,3],em=0)=>B(j,c,s,col,st,em);
// Rounded belly, broad shoulders, cream linen under an open sheepskin vest.
shell('Body',[0,.24,0],[.52,.42,.33],10,12,(x,y,d,i,k)=>d<0||Math.abs(x)>.23+(y+.1)*.14? (hash(i,k)<3?'#855839':vest):hash(i,k)<2?linenShade:linen);
for(let d of [-1,1]){
 for(let i=0;i<8;i++){let y=.50-i*.077,x=d*(.205+i*.011),z=.305-Math.max(0,i-5)*.016;P('Body',[x,y,z],[.082,.085,.075],i%3===0?'#d0ac76':fur);P('Body',[d*(.36-i*.005),y,.245],[.13,.089,.075],i%2?vest:'#825436');}
 for(let i=0;i<6;i++)P('Body',[d*(.13+i*.057),.004,.305-i*.014],[.063,.073,.065],i%2?fur:'#a18055');
 // Embroidered V neck and chest stitching, not armour.
 for(let i=0;i<5;i++){P('Body',[d*(.115-i*.020),.49-i*.041,.326],[.043,.044,.024],sashRed);P('Body',[d*(.142-i*.020),.49-i*.041,.326],[.022,.025,.025],redLight);}
 // Cloth patches and visible stitch seams.
 for(let i=0;i<4;i++){let x=d*.33,y=.24-i*.03;P('Body',[x,y,.323],[.105,.036,.025],denim);P('Body',[x+d*.06,y,.339],[.018,.021,.015],fur);}
 for(let i=0;i<4;i++)P('Body',[d*(.19+i*.045),.28-i*.018,-.326],[.051,.075,.025],i%2?denim:'#6b6c71');
}
P('Body',[0,.02,0],[.85,.10,.55],sashRed);for(let i=0;i<3;i++){P('Body',[0,.058-i*.037,.287],[.75,.026,.057],i%2?redLight:sashRed);for(let k=0;k<8;k++)P('Body',[-.31+k*.087,.058-i*.037,.323],[.035,.020,.013],i%2?'#7b392d':'#ce7650');}
P('Body',[.27,.005,.327],[.17,.13,.11],redLight);P('Body',[0,-.08,.12],[.70,.13,.35],linen);for(let i=0;i<9;i++)P('Body',[(i-4)*.068,-.11,.304],[.041,.035,.023],i%2?sashRed:redLight);
// IVAN_HEAD_V4: continuous stepped volumes, broad cheeks, recessed eyes and swept blond locks.
const faceSkin='#e1aa82',faceShade='#c99272',faceLight='#ebbb91',lip='#ad6855';
// Skin volume with softly stepped silhouette and no high-contrast random square face patches.
shell('Head',[0,.015,0],[.335,.325,.302],15,15,(x,y,d,i,k)=>y>.21||d<0&&y>.09?blondDark:y<-.18?faceShade:y<-.07?'#dca47e':faceSkin);
for(let i=0;i<5;i++){let f=i/4;P('Head',[0,-.215+f*.024,.16+f*.016],[.30+.09*f,.036,.19+.035*f],i<2?faceShade:faceSkin);}
// Cheek and jaw volumes merge into the facial silhouette, nose rounded with stepped bridge/tip.
for(let d of [-1,1]){
 P('Head',[d*.309,-.005,0],[.105,.145,.12],faceSkin);P('Head',[d*.347,-.012,.045],[.047,.078,.042],lip);
 for(let i=0;i<3;i++){let f=i/2;P('Head',[d*(.171+.018*f),-.072-.032*f,.259-.012*f],[.13+.012*f,.049,.10],i===0?faceLight:faceSkin);}
 P('Head',[d*.122,.069,.285],[.157,.092,.043],faceShade);
 P('Head',[d*.122,.071,.310],[.123,.067,.028],'#f4e3ca');P('Head',[d*.106,.071,.330],[.048,.052,.016],'#6c8c9a');P('Head',[d*.103,.071,.341],[.024,.039,.012],'#37352e');P('Head',[d*.098,.085,.349],[.010,.012,.007],'#fff4dd');
 P('Head',[d*.120,.118,.313],[.139,.021,.027],faceSkin);for(let i=0;i<3;i++)P('Head',[d*(.079+i*.043),.143+.015*Math.sin(i*1.3),.306],[.058,.033,.036],blondDark);
 P('Head',[d*.156,-.119,.309],[.048,.035,.027],lip);
}
P('Head',[0,.006,.304],[.092,.085,.105],faceSkin);P('Head',[0,-.045,.345],[.127,.074,.096],faceLight);P('Head',[0,-.075,.353],[.106,.037,.067],faceShade);
// Curved smile: tapered corners, upper lip, lower lip, individually inset teeth.
for(let i=0;i<7;i++){let x=(i-3)*.039,y=-.151+.031*(x/.117)**2,z=.306+.027*(1-(x/.14)**2);P('Head',[x,y,z],[.045,.058-.020*Math.abs(i-3)/3,.036],'#6b3d30');if(i>0&&i<6)P('Head',[x,y+.013,z+.020],[.036,.025,.014],'#f3e5c7');P('Head',[x,y-.032,z+.01],[.046,.017,.024],lip);}
// Swept irregular locks; stepped taper instead of the previous uniform blocky cap.
for(let i=0;i<8;i++){let x=(i-3.5)*.069,y=.229+.045*Math.sin(i*1.7),z=.115+.022*Math.cos(i);for(let k=0;k<4;k++){let f=k/3;P('Head',[x+.053*f,y+.105*f,z+.047*f],[.091-.036*f,.067-.019*f,.21-.075*f],k===0?blondDark:k===3?blondLight:blond);}}
for(let d of [-1,1])for(let i=0;i<5;i++){let x=d*(.253+.017*(i%2)),y=.20-i*.043,z=-.015+i*.021;for(let k=0;k<2;k++)P('Head',[x+d*.019*k,y+.025*k,z+.03*k],[.092-.026*k,.074-.016*k,.16-.035*k],k?blondLight:blond);}
for(let i=0;i<5;i++){let x=(i-2)*.103,y=.274+.024*Math.sin(i*2);P('Head',[x,y,-.101],[.14,.095,.23],blond);P('Head',[x+.023,y+.043,-.055],[.096,.058,.15],blondLight);}
// Rolled linen sleeves, bare thick forearms, blue patched trousers, wrapped boots.
for(let d of [-1,1]){let k=d<0?'L':'R';
 P('Arm'+k,[0,-.09,0],[.39,.27,.39],linen);P('Arm'+k,[0,-.218,0],[.36,.095,.36],linenShade);P('Arm'+k,[0,-.245,0],[.35,.052,.35],linen);P('Arm'+k,[0,-.32,0],[.29,.17,.29],'#d6a078');
 for(let i=0;i<5;i++)P('Arm'+k,[(i-2)*.055,-.235,.184],[.034,.037,.020],sashRed);
 P('Elbow'+k,[0,-.10,0],[.31,.27,.30],'#d6a078');P('Elbow'+k,[0,-.245,0],[.28,.13,.27],'#c58e69');if(k==='R')P('ElbowR',[0,-.26,0],[.30,.09,.29],vest);
 P('Hand'+k,[0,0,0],[.23,.21,.23],'#d6a078');for(let i=0;i<4;i++)P('Hand'+k,[(i-1.5)*.047,-.075,.10],[.047,.09,.078],'#e2af85');P('Hand'+k,[-d*.105,-.012,.075],[.075,.13,.13],'#d09b76');
 shell('Hip'+k,[0,-.105,0],[.19,.18,.19],5,6,(x,y,f,i,j)=>hash(i,j)<3?denimLight:denim);P('Hip'+k,[d*.055,-.14,.173],[.15,.12,.035],d<0?'#a16a58':'#927e61');for(let i=0;i<4;i++)P('Hip'+k,[d*.055+(i-1.5)*.036,-.205,.193],[.018,.026,.017],linenShade);
 P('Knee'+k,[0,-.045,0],[.31,.17,.31],denim);P('Knee'+k,[0,-.15,0],[.28,.19,.28],linenShade);for(let i=0;i<4;i++)P('Knee'+k,[0,-.09-i*.043,0],[.30,.025,.30],i%2?'#c5ad84':'#9e8866');
 P('Foot'+k,[0,-.025,.075],[.34,.13,.44],'#79563a');P('Foot'+k,[0,-.081,.075],[.35,.045,.45],ink);P('Foot'+k,[0,.02,.15],[.30,.075,.28],'#94734e');for(let i=0;i<3;i++)P('Foot'+k,[0,.043,.03+i*.05],[.27,.035,.034],linenShade);
}
// Tapered rough wooden cudgel, iron hoops rather than golden armour. Same collision length.
P('Club',[0,0,.03],[.105,.105,.34],vest);P('Club',[0,0,-.15],[.14,.14,.09],iron);for(let i=0;i<5;i++)P('Club',[0,0,-.09+i*.049],[.12,.12,.021],i%2?vest:'#3f3026');
for(let i=0;i<10;i++){let z=.24+i*.083,w=.135+.018*i;P('Club',[0,0,z],[w,w,.092],i%3?'#936238':'#80522f');for(let d of [-1,1]){P('Club',[d*w*.45,0,z],[.028,w*.80,.087],i%2?'#ad7948':'#68452c');P('Club',[0,d*w*.45,z],[w*.80,.028,.087],i%2?'#ae7a49':'#754e2f');}}
for(let z of [.48,.87]){let w=z<.6?.25:.31;P('Club',[0,0,z],[w,w,.077],'#585b58');for(let d of [-1,1]){P('Club',[d*w*.51,0,z],[.035,.050,.045],'#b2b1a2');P('Club',[0,d*w*.51,z],[.050,.035,.045],'#b2b1a2');P('Club',[d*w*.39,d*w*.39,z],[.04,.04,.05],'#827e70',[2,3]);}}
P('Club',[0,0,1.02],[.28,.28,.12],'#8c5c37');P('Club',[0,0,1.09],[.19,.19,.05],'#b88851');
P('Pouch',[0,-.07,0],[.24,.25,.23],'#795337');P('Pouch',[0,.025,.02],[.20,.085,.20],'#a17a4d');P('Pouch',[0,.055,.02],[.13,.042,.14],linenShade);
P('BeltTail',[0,-.14,0],[.13,.30,.055],sashRed);for(let i=0;i<5;i++)P('BeltTail',[0,-.055-i*.045,.035],[.10,.020,.018],redLight);for(let i=0;i<3;i++)P('BeltTail',[(i-1)*.045,-.30,.005],[.032,.073,.045],redLight);

const data={name:'Іван-дурник',no:24,price:2,role:'melee',class:'Воїн / Маг',origin:'Казкові',hp:[800,1440,2592],atk:[45,81,146],range:1,as:1,move:2,mana:100,colors:[linen,blond,vest,sashRed,denim,fire],q:'Вогняний спалах',qt:'Fireblast: вогняний вибух у точці цілі. Стенд: оглушення 1,05 с після останнього влучання; інтервал повторів 0,48 с. Баланс попередній.',p:'Мультикаст',pt:'Повторне спрацювання Fireblast ×1–×4; у кузні кількість задається вручну.',e2:'Посилені заклепки дубини.',e3:'Міцніша дубина та посилений жар.',notes:'V5 · миттєвий вибух Fireblast на цілі, без снаряда, вогняна колона та ударні імпульси Multicast;  кремезний добродушний селянин за референсом, світле волосся, вишита сорочка, хутряний жилет, латки та червоний пояс, три удари, вогняний вибух, видиме оглушення цілі та синхронізований Multicast. Баланс попередній.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#302820"/><text x="320" y="180" fill="#f1c48b" text-anchor="middle" font-size="36">Іван-дурник</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'5.0.0',name:data.name,archetype:'Ogre Magi',skills:{q:{id:'fireblast',element:'fire',impact:'stun',previewStunSeconds:1.05,previewRepeatSeconds:.48},p:{id:'multicast',min:1,max:4}}}};
let count=1,commands=[];const durations={idle:3.2,walk:1.04,attack:1.42,cast:2.8,hit:.56,stun:1.6,knock:.95,jump:1.1,victory:2.6,death:1.95};
const D=()=>clip==='cast'?2.15+.48*(count-1):durations[clip]||1.2,V=()=>((attackIndex||0)%3+3)%3;
function key(u,ks){if(u<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(u<=ks[i][0])return mix(ks[i-1][1],ks[i][1],S((u-ks[i-1][0])/(ks[i][0]-ks[i-1][0])));return ks.at(-1)[1]}
const guard=[.82,.15,.30],guardDir=norm([.60,.76,.25]);
const phrases=[{name:'Діагональний удар',angles:[70,-65],tilt:.47},{name:'Горизонтальний замах',angles:[85,-80],tilt:0},{name:'Удар згори',angles:[72,-34],tilt:1.39}];
const dist=()=>training.preset==='far'?6:training.preset==='custom'?training.distance:training.preset==='near'?1.65:clip==='cast'?4.2:1.65;
function motion(A,u,v){let a=u*T,w=Math.sin(a),q=0,active=0,theta=0,yaw=0,lean=0,rx=0,ry=0,rz=0;
if(A==='attack'){
 // A long loaded windup, short accelerating stroke, heavy follow-through and relaxed recovery.
 q=S((u-.30)/.36);active=S((u-.035)/.265)*(1-S((u-.68)/.29));
 theta=(phrases[v].angles[0]*(1-q)+phrases[v].angles[1]*q)*Math.PI/180;
 const load=S((u-.04)/.25)*(1-S((u-.30)/.17)),drive=S((u-.30)/.20)*(1-S((u-.58)/.30));
 yaw=active*theta*32;lean=-7*load+(v===2?15:9)*drive;rz=.20*drive-.045*load;ry=-.065*load-.043*drive;rx=.065*load-.050*drive;}

if(A==='walk'){yaw=6*w;lean=5;rx=.022*w;ry=-.025+.016*(1-Math.cos(2*a));}
if(A==='idle'){yaw=1.6*w;ry=.009*w;lean=1.2*w;}
if(A==='cast'){const t=u*D();let wind=0,drive=0;for(const f of impacts()){let dt=t-f*D();wind=Math.max(wind,S((dt+.47)/.22)*(1-S((dt+.20)/.15)));drive=Math.max(drive,S((dt+.13)/.13)*(1-S(dt/.22)));}yaw=-24*wind+18*drive;lean=-12*wind+16*drive;ry=-.055*wind-.038*drive;rz=-.045*wind+.13*drive;rx=.04*wind-.03*drive;}

if(A==='hit'||A==='knock'){lean=-14*Math.sin(Math.PI*u);rz=-.09*Math.sin(Math.PI*u);}
if(A==='stun'){lean=5*w;yaw=8*w;}
if(A==='jump'||A==='victory')ry=.19*Math.sin(Math.PI*u);return{q,active,theta,yaw,lean,rx,ry,rz};}
function basis(p,z,yHint){z=norm(z);let y=norm(sub(yHint,mul(z,dot(yHint,z))));if(Math.hypot(...y)<.01)y=norm(sub([1,0,0],mul(z,z[0])));let x=norm(cross(y,z));y=norm(cross(z,x));return[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,...p,1]}
function ik(o,target,a,b,pole){let axis=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.006,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(axis,dot(pole,axis)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(axis,along)),mul(p,h)),end:add(o,mul(axis,l))};}
function vec(m,v){return sub(vfxPoint(m,...v),vfxPoint(m,0,0,0));}
function footTarget(A,k,u){let d=k==='L'?-1:1,base=[d*.25,.104,0];if(A==='walk'){let f=(u+(k==='L'?0:.5))%1,swing=f>.57,t=swing?(f-.57)/.43:f/.57;return [base[0],base[1]+(swing?.10*Math.sin(Math.PI*S(t)):0),swing?-.21+.42*S(t):.21-.42*S(t)]}if(A==='attack'&&k==='R'){let s=S((u-.08)/.25)*(1-S((u-.70)/.25)),lift=.075*(Math.sin(Math.PI*S((u-.08)/.25))+Math.sin(Math.PI*S((u-.70)/.25)));return[base[0],base[1]+lift,.16*s]}return base;}
function pose(t,initial=false){let A=initial?'idle':clip,u=C(t/(initial?durations.idle:D())),a=u*T,m=motion(A,u,V()),P=viewer.pose,I=viewer.jidx,W=viewer.W;
for(let i=0;i<P.length;i++){P[i].r=[0,0,0];P[i].t=[0,0,0];P[i].w=0;}const r=(n,x,y,z)=>P[I[n]].r=[x,y,z];P[I.Root].t=[m.rx,m.ry,m.rz];r('Body',m.lean,m.yaw,0);r('Head',-m.lean*.55,-m.yaw*.66,0);if(A==='idle')r('Head',3*Math.sin(a),6*Math.sin(a)-m.yaw*.66,2*Math.sin(a));if(A==='attack'){let load=S((u-.04)/.24)*(1-S((u-.30)/.16)),follow=S((u-.40)/.19)*(1-S((u-.67)/.28));r('Head',-m.lean*.6-7*load+5*follow,-m.yaw*.77+4*follow,-5*load+5*follow);}if(A==='cast')r('Head',-m.lean*.72,-m.yaw*.75,0);r('Pouch',4*Math.sin(a),0,3*Math.sin(a));r('BeltTail',5*Math.sin(a),0,-4*Math.sin(a));
let castWeight=0,castWind=0,recoil=0;if(A==='cast')for(const v of impacts()){let dt=u*D()-v*D();castWind=Math.max(castWind,S((dt+.49)/.20)*(1-S((dt+.21)/.15)));castWeight=Math.max(castWeight,S((dt+.18)/.12)*(1-S((dt-.02)/.20)));recoil=Math.max(recoil,pulse(dt,.19));}r('ArmL',-13-56*castWeight+32*castWind+19*recoil,-12*castWeight+19*castWind,-17-11*castWeight-21*castWind);r('ElbowL',-24-13*castWeight-49*castWind+20*recoil,0,0);if(A==='attack'){let load=S((u-.04)/.24)*(1-S((u-.30)/.16)),follow=S((u-.33)/.18)*(1-S((u-.65)/.30));r('ArmL',-13+25*load-35*follow,-10*load,-17-22*load-10*follow);r('ElbowL',-24-28*load-8*follow,0,0);}r('ArmR',-18,0,22);r('ElbowR',-25,0,0);if(A==='death')r('Root',0,0,-65*S(u));viewer._fk(0);
if(A==='death')return;let bm=W[I.Body],o=vfxPoint(bm,.51,.39,0),aim=norm(sub([0,1.20,Math.min(dist(),2.0)],o)),right=norm(cross([0,1,0],aim)),up=norm(cross(aim,right)),tilt=phrases[V()].tilt,side=add(mul(right,Math.cos(tilt)),mul(up,Math.sin(tilt))),rad=th=>norm(add(mul(aim,Math.cos(th)),mul(side,Math.sin(th))));
let hand=vfxPoint(bm,...guard),direction=norm(vec(bm,guardDir));if(A==='attack'){hand=mix(hand,add(o,mul(rad(m.theta*.35),.63+.105*Math.sin(Math.PI*m.q))),m.active);direction=norm(mix(direction,rad(m.theta),m.active));}
if(A==='walk')hand=add(hand,[0,.025*Math.sin(a),.045*Math.sin(a)]);
let arm=ik(o,hand,.40,.35,vec(bm,[1,-.35,-.25]));W[I.ArmR]=mvTRS(o,mvSwing([0,-1,0],norm(sub(arm.mid,o))));W[I.ElbowR]=mvTRS(arm.mid,mvSwing([0,-1,0],norm(sub(arm.end,arm.mid))));W[I.HandR]=basis(arm.end,direction,[0,1,0]);W[I.Club]=W[I.HandR].slice();
for(let k of ['L','R']){let d=k==='L'?-1:1,o=vfxPoint(W[I.Root],d*.24,.62,0),f=footTarget(A,k,u);if(A==='jump'||A==='victory')f[1]+=m.ry;let leg=ik(o,f,.29,.25,[0,0,1]);W[I['Hip'+k]]=mvTRS(o,mvSwing([0,-1,0],norm(sub(leg.mid,o))));W[I['Knee'+k]]=mvTRS(leg.mid,mvSwing([0,-1,0],norm(sub(leg.end,leg.mid))));W[I['Foot'+k]]=mvTRS(leg.end,mvQeuler(0,d*7,0));}
if(['idle','walk','attack','cast','hit','stun'].includes(A)){let floor=Infinity;for(let k of ['L','R'])floor=Math.min(floor,W[I['Foot'+k]][13]-.1035);if(Number.isFinite(floor))for(let m of W)m[13]-=floor;}}
function emit(o){if(o.a>.004&&commands.length<112)commands.push(o)}
function glow(p,r,col,a,smoke=false){emit({kind:'glow',p,r,col,a:C(a),smoke})}function ribbon(pts,w,col,a){emit({kind:'ribbon',pts,w,col,a:C(a)})}const path=(f,n=20)=>Array.from({length:n+1},(_,i)=>f(i/n));
const STUN=1.05,INTERVAL=.48,FIRST=.65;
function impacts(){return Array.from({length:count},(_,i)=>(FIRST+i*INTERVAL)/D())}
function events(){return dist()<=7?impacts().map((u,i)=>({time:u*D(),index:i,point:[0,.96,dist()],stunUntil:u*D()+STUN})):[]}
function stunAt(t){return events().filter(e=>e.time<=t&&t<e.stunUntil).at(-1)||null;}
function pulse(t,d){return t>=0&&t<d?Math.sin(Math.PI*t/d)**2:0;}
const amber='#ffb43c',red='#f34a20',white='#fff7da',soot='#49362d';
function layered(pts,w,a){ribbon(pts,w*1.65,red,a*.32);ribbon(pts,w,amber,a*.78);ribbon(pts,w*.26,white,a*.95);}
function blast(p,t,power,seed=0,melee=false){
 const life=melee?.34:.46;if(t<0||t>=life)return;let f=t/life,a=(1-f)**1.35,r=(.12+1.28*S(Math.min(1,f*2.2)))*power;
 // A sharp white-hot ignition, rapidly expanding amber fireball and an independent smoke plume.
 let ignition=Math.exp(-(((f-.07)/.105)**2)),body=Math.sin(Math.PI*Math.min(1,f*1.5))**.7;
 glow(p,(.75+.42*f)*power,red,.83*a);glow(p,(.44+.29*f)*power,amber,.94*a);glow(p,.37*power,white,.99*ignition);glow([p[0],p[1]+.28*power,p[2]],.64*power,white,.70*ignition);glow([p[0],.18,p[2]],.64*power,fire,.55*a);
 for(let i=0;i<12;i++){let th=i*2.399963+seed*.7,rr=r*(.28+.32*(i%3)/2),lift=(.12+.32*(i%4)/3+.28*f)*power;let pos=[p[0]+Math.cos(th)*rr,p[1]+lift,p[2]+Math.sin(th)*rr];glow(pos,(.30+.24*f)*power,i%3===0?red:fire,.75*body*(1-f)**.7);if(i%3===0)glow(pos,(.18+.16*f)*power,amber,.56*body*a);}
 for(let i=0;i<9;i++){let th=i*2.399963+seed*.53,rr=r*(.48+.24*Math.sin(i*3.1+1));const pts=path(k=>{let bend=.48*Math.sin(Math.PI*k)*Math.sin(i+f*2),az=th+bend;return [p[0]+Math.cos(az)*rr*k,p[1]+(.32+.74*f)*power*Math.sin(Math.PI*k)+(.20+.52*f)*k,p[2]+Math.sin(az)*rr*k]},16);layered(pts,.105*power*a,a*.63);}
 for(let i=0;i<10;i++){let th=i*2.399963+seed*.9,v=.55+(i%4)*.17,age=f,r2=power*v*(.1+1.4*age);let q=[p[0]+Math.cos(th)*r2,p[1]+power*(.10+1.5*age-1.35*age*age),p[2]+Math.sin(th)*r2];let tail=[q[0]-Math.cos(th)*.16*power,q[1]-.12*power,q[2]-Math.sin(th)*.16*power];ribbon([tail,q],.025*power*a,amber,.85*a);glow(q,.046*power*a+.009,white,.8*a);}
 // Continuous floor shockwave rather than a dashed targeting marker.
 const ground=[p[0],.035,p[2]],radius=(.14+1.55*S(f))*power;
 emit({kind:'ground',p:ground,rx:radius,rz:radius,col:fire,a:.27*a});
 let ring=path(k=>[p[0]+Math.cos(k*T)*radius,.045,p[2]+Math.sin(k*T)*radius],48);ribbon(ring,.075*power*a,amber,.83*a);ribbon(ring,.024*power*a,white,.88*a);const r2=radius*.77;ribbon(path(k=>[p[0]+Math.cos(k*T)*r2,.05,p[2]+Math.sin(k*T)*r2],36),.035*power*a,red,.64*a);
 for(let i=0;i<8;i++){let th=i*2.4+seed;glow([p[0]+Math.cos(th)*r*.48,p[1]+(.12+.85*f)*power+(i%3)*.10,p[2]+Math.sin(th)*r*.48],(.30+.34*f)*power,soot,.30*Math.sin(Math.PI*f)*S((f-.18)/.30),true);}
}
// IVAN_FIREBLAST_V5: direct unit-target ignition, no travelling missile or beam.
function fireblastTarget(p,dt,power,seed){
 if(dt<0||dt>=.78)return;
 const x=p[0],z=p[2],f=C(dt/.38),fade=(1-f)**1.35,exp=S(dt/.15),hot=Math.exp(-(((dt-.035)/.053)**2));
 // Immediate bright detonation envelops the victim, expanding vertically rather than moving from caster.
 if(dt<.38){
  glow([x,.88,z],( .51+.66*exp)*power,red,.94*fade);
  glow([x,.99,z],(.35+.54*exp)*power,amber,.96*fade);
  glow([x,1.04,z],.49*power,white,hot);
  glow([x,.24,z],(.44+.58*exp)*power,fire,.84*fade);
  const height=(.72+1.50*S(dt/.19))*power;
  for(let n=0;n<6;n++){
   const angle=n*T/6+seed*.83,rr=(.15+.62*exp)*power;
   const pts=path(k=>{const a=angle+.67*Math.sin(k*Math.PI+seed)*k,rad=rr*(.35+.85*Math.sin(Math.PI*k)-.18*k);return [x+Math.cos(a)*rad,.10+height*k,z+Math.sin(a)*rad]},22);
   layered(pts,(.15+.08*Math.sin(n+1))*power*fade,.92*fade);
   glow(pts[12],(.25+.10*exp)*power,n%2?fire:amber,.72*fade);
  }
  for(let n=0;n<4;n++){
   const a=n*2.399963+seed,rad=(.26+.43*exp)*power;
   glow([x+Math.cos(a)*rad,.47+n*.29+exp*.42,z+Math.sin(a)*rad],(.26+.22*exp)*power,n%2?red:amber,.78*fade);
  }
  const radius=(.16+1.30*S(dt/.23))*power;
  emit({kind:'ground',p:[x,.035,z],rx:radius,rz:radius,col:fire,a:.38*fade});
  const ring=path(k=>[x+Math.cos(k*T)*radius,.055,z+Math.sin(k*T)*radius],48);
  ribbon(ring,.095*power*fade,red,.78*fade);ribbon(ring,.033*power*fade,white,.92*fade);
 }
 // Independent ballistic embers and dark rising smoke, allowed to survive the next multicast.
 const age=dt/.78,rem=(1-age)**1.3;
 for(let n=0;n<8;n++){
  const a=n*2.399963+seed*.6,rad=(.12+1.40*age)*power*(.65+(n%4)*.14);
  const y=Math.max(.08,.30+power*(2.9*age-2.65*age*age)+(n%3)*.10);
  const q=[x+Math.cos(a)*rad,y,z+Math.sin(a)*rad];
  ribbon([[q[0]-Math.cos(a)*.19*power,q[1]-.12*power,q[2]-Math.sin(a)*.19*power],q],.024*power*rem,amber,.88*rem);
  if(n%2===0)glow(q,.055*power*rem+.01,white,.76*rem);
 }
 for(let n=0;n<5;n++){
  const a=n*2.4+seed,rad=(.16+.42*age)*power;
  glow([x+Math.cos(a)*rad,.52+1.65*age+(n%3)*.15,z+Math.sin(a)*rad],(.28+.40*age)*power,soot,.37*Math.sin(Math.PI*age),true);
 }
}
function stunArt(t,e){if(!e)return;let f=(t-e.time)/STUN,a=S((t-e.time)/.09)*(1-S((f-.76)/.24)),p=e.point;
 // Orbiting warm glyphs above the actual victim's head, never at the caster or under the floor.
 const center=[p[0],1.68,p[2]],r=.36;
 for(let i=0;i<3;i++){let th=t*5+i*T/3,q=[center[0]+Math.cos(th)*r,center[1]+.035*Math.sin(th*2),center[2]+Math.sin(th)*r];
 const starpath=path(k=>{let n=Math.round(k*10),v=n%2?.044:.095,az=n*T/10+t*2;return [q[0]+Math.sin(az)*v,q[1]+Math.cos(az)*v,q[2]]},10);
 glow(q,.12,amber,.47*a);ribbon(starpath,.022,white,.95*a);
 let trail=path(k=>[center[0]+Math.cos(th-.62*k)*r,center[1]+.035*Math.sin((th-.62*k)*2),center[2]+Math.sin(th-.62*k)*r],12);ribbon(trail,.026,amber,.6*a);}
}
const sampleCache=new Map(),hitCache=new Map();
function clubMatrix(u){let key=[star,V(),dist(),Math.round(C(u)*240)].join('/');if(sampleCache.has(key))return sampleCache.get(key);let W=viewer.W,P=viewer.pose;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(D()*Math.round(C(u)*240)/240);const m=viewer.W[viewer.jidx.Club].slice();if(sampleCache.size>=1600)sampleCache.clear();sampleCache.set(key,m);return m;}finally{viewer.W=W;viewer.pose=P}}
function clubAt(u){return vfxPoint(clubMatrix(u),0,0,1.05)}
function meleeContact(z){if(z>2.1)return null;const key=[star,V(),z].join('/');if(hitCache.has(key))return hitCache.get(key);let result=null;for(let i=58;i<=164&&!result;i++){let u=i/240,m=clubMatrix(u);for(let n=.32;n<=1.09;n+=.035){let p=vfxPoint(m,0,0,n);if(Math.abs(p[0])<.43&&Math.abs(p[2]-z)<.35&&p[1]>.40&&p[1]<1.68){result={type:'hit',time:D()*u,point:p,preview:true};break;}}}if(hitCache.size>=64)hitCache.clear();hitCache.set(key,result);return result;}
function art(t){commands=[];particles=[];flash=0;let u=C(t/D()),z=dist(),p=[0,.96,z];
 if(clip==='attack'){let a=S((u-.30)/.07)*(1-S((u-.65)/.16));if(a>.004){let pts=path(k=>clubAt(u-.14*(1-k)),14);layered(pts,.145*a,a*.92);let inner=path(k=>vfxPoint(clubMatrix(u-.12*(1-k)),0,0,.74),12);ribbon(inner,.055*a,'#ffd7a0',a*.47);}let hit=meleeContact(z);if(hit)blast(hit.point,t-hit.time,.72,0,true);}
 if(clip==='cast'){
  const h=vfxPoint(viewer.W[viewer.jidx.HandL],0,-.02,.10);
  // Brief palm ignition, then a short casting flash. Nothing travels between the actors.
  let charge=0,snap=0;
  for(const u0 of impacts()){const dt=t-u0*D();charge=Math.max(charge,S((dt+.25)/.15)*(1-S((dt+.055)/.055)));snap=Math.max(snap,pulse(dt+.028,.075));}
  glow(h,.27,fire,.72*charge);glow(h,.14,amber,.85*charge);glow(h,.24,white,.95*snap);
  for(let n=0;n<3;n++){const th=n*T/3+t*12;const pts=path(k=>[h[0]+Math.cos(th+k*2.1)*.18*k,h[1]+Math.sin(th+k*2.1)*.18*k,h[2]+.16*k],12);ribbon(pts,.028,amber,.65*charge);}
  // Status effect gets priority over residual particles when the command budget is tight.
  stunArt(t,stunAt(t));
  const recent=events().filter(e=>t>=e.time&&t-e.time<.78).reverse();
  for(const e of recent)fireblastTarget(e.point,t-e.time,1+(star-1)*.10,e.index);

 }
}
function scene(){if(!training.enabled&&clip!=='cast')return [];const z=dist(),t=clock,e=clip==='cast'?stunAt(t):null,hits=clip==='cast'?events().filter(v=>v.time<=t).length:clip==='attack'&&meleeContact(z)&&t>=meleeContact(z).time?1:0,out=[];
 const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});let wob=e?.045*Math.sin(t*18):0;const recoil=e?Math.exp(-(t-e.time)/.075)*Math.sin(Math.min(1,(t-e.time)/.035)*Math.PI/2):0;
 box([0,.055,z],[.48,.11,.46],'#424644');box([0,.44,z],[.13,.68,.15],'#766650');box([0,.96-.055*recoil,z+.075*recoil],[.44,.55,.33],e?'#b77a48':'#9e7659');box([wob,1.36-.10*recoil,z+.11*recoil],[.30,.28,.29],e?'#dda878':'#c6af91');
 for(let d of [-1,1])box([d*.32,.96,z],[.19,.40,.23],'#81634e');const hp=Math.max(.08,1-hits*.19);box([0,1.58,z],[.49,.045,.055],'#35434a');box([-.245*(1-hp),1.585,z],[.49*hp,.049,.058],e?'#edb34d':'#c86b61');return out;
}
const oldUpdate=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return;}return oldUpdate.call(this,dt)};
const oldPose=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldPose(t)};
const oldEffects=effects;effects=function(dt){if(id===H)art(clock);else oldEffects(dt)};
const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};
const oldContact=trainingContact;trainingContact=function(){if(id!==H)return oldContact();return training.contact=training.enabled?(clip==='attack'?meleeContact(dist()):clip==='cast'&&dist()<=7?{type:'hit',time:D()*impacts()[0],point:[0,.96,dist()],preview:true}:null):null;};
const select=document.createElement('select');select.setAttribute('aria-label','Multicast');for(let n=1;n<=4;n++){let o=document.createElement('option');o.value=n;o.textContent='Multicast ×'+n;select.append(o)}select.addEventListener('change',()=>{count=Number(select.value);syncTraining()});select.hidden=true;$('#trainingStatus').parentElement.append(select);
const oldSync=syncTraining;syncTraining=function(){select.hidden=id!==H;if(id!==H)return oldSync();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';el.textContent=clip==='cast'?'FIREBLAST ×'+count+' · '+events().filter(e=>e.time<=clock).length+'/'+count+(stunAt(clock)?' · ОГЛУШЕНО '+(stunAt(clock).stunUntil-clock).toFixed(1)+' с':dist()>7?' · ПОЗА ДАЛЬНІСТЮ':''):clip==='attack'?phrases[V()].name:'ІВАН-ДУРНИК';el.style.color=fire;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.02,clip==='cast'?Math.min(dist(),7)*.36:training.enabled?dist()*.18:0];viewer.dist=(clip==='cast'?6.8+Math.min(dist(),7)*.58:6.1)*Math.max(1,.95/(rect.width/Math.max(1,rect.height)));}return oldCam(dt);};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="ivan"] .avatar');if(a)a.textContent='ІД'};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);renderCatalog();
window.ivanQA={model:MODELS[H],pose,art,motion,footTarget,ik,impacts,events,stunAt,scene,phrases,meleeContact,duration:D,commands:()=>clip==='death'?[]:commands.slice(),setMulticast:n=>{count=Math.max(1,Math.min(4,Math.round(n)));select.value=count}};
if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* FORGE_COMBAT_VFX_V2 — deterministic detail, sampled after pose and before drawing. */
(function installCombatDetails(){
 // FORGE_INDIVIDUAL_V4
 const v4=(function installV4(){
 const P={
 zmey:[2,2,'flame',1.25,1.48,1.3],vovkulaka:[0,0,'claw',1.34,1.42,1.2],mouse:[8,3,'shard',1.28,1.36,1.22],hare:[8,3,'echo',1.25,1.35,1.24],frog:[1,1,'ripple',1.22,1.45,1.32],crayfish:[0,5,'venom',1.32,1.44,1.25],goats:[0,6,'flock',1.18,1.28,1.23],bull:[0,7,'resin',1.36,1.28,1.38],fox:[3,3,'rift',1.28,1.47,1.34],ramrider:[0,0,'crescent',1.42,1.45,1.17],sirko:[0,8,'hammer',1.38,1.48,1.2],ivasyk:[1,1,'foam',1.26,1.48,1.32],kolobok:[0,0,'spin',1.34,1.38,1.2],duckhealer:[0,4,'feather',1.22,1.34,1.26],masha:[2,5,'burst',1.22,1.35,1.3],hedgehog:[0,0,'quill',1.32,1.28,1.17],magpie:[3,8,'chain',1.28,1.38,1.25],ryaba:[2,4,'sun',1.22,1.35,1.3],kotsky:[0,3,'rapier',1.3,1.36,1.2],greywolf:[0,3,'fang',1.36,1.43,1.2],mavka:[4,4,'petal',1.22,1.38,1.32],domovyk:[0,2,'ember',1.25,1.35,1.3],mykyta:[4,4,'vine',1.24,1.4,1.24],emelia:[0,2,'forge',1.36,1.42,1.26],pike:[1,6,'ice',1.22,1.46,1.3],ivan:[0,2,'blast',1.42,1.48,1.32],sivka:[0,8,'tear',1.36,1.48,1.26],snigur:[6,6,'flake',1.28,1.46,1.35],dereza:[0,0,'helix',1.45,1.48,1.25],nesmiyanna:[3,3,'wraith',1.25,1.42,1.32],sumy_twins:[8,3,'glitch',1.3,1.42,1.24]
 };
 const M={flame:[2.3,.24,.8],claw:[.55,.18,.2],shard:[3.4,.15,1.0],echo:[1.2,.26,1.2],ripple:[2.8,.18,.45],venom:[4.1,.2,.6],flock:[2.1,.15,.65],resin:[1.5,.1,.25],rift:[3.6,.24,.95],crescent:[.8,.24,.25],hammer:[1.3,.19,.3],foam:[3.0,.2,.65],spin:[2.0,.18,.75],feather:[1.8,.2,.7],burst:[3.8,.22,.85],quill:[4.7,.13,.35],chain:[4.2,.14,.95],sun:[2.6,.22,.7],rapier:[.65,.12,.3],fang:[1.05,.17,.42],petal:[2.9,.23,.55],ember:[3.1,.19,.8],vine:[1.7,.25,.6],forge:[1.1,.2,.25],ice:[4.4,.17,.8],blast:[3.2,.24,.7],tear:[2.4,.26,1.1],flake:[4.8,.2,.85],helix:[2.5,.23,.75],wraith:[1.4,.26,1.2],glitch:[5.2,.16,1.15]};
 const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
 function decorate(hero,clip,star,t,commands,budget){
  const p=P[hero];if(!p||!['attack','cast','hit'].includes(clip)||!commands.length)return commands;
  const cast=clip==='cast',rank=clamp(star||1,1,3),[atk,skill,motif,aw,cw,corona]=p,[freq,spread,drift]=M[motif];
  function style(c){if(c.smoke)return 9;const hex=c.col||'';const rgb=/^#[0-9a-f]{6}$/i.test(hex)?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):null;
   if(rgb&&rgb[1]>rgb[0]*1.17&&rgb[1]>rgb[2]*1.12){if(hero==='masha'||hero==='crayfish')return 5;if(hero==='duckhealer'||hero==='mavka'||hero==='ryaba')return 4;}
   return cast?skill:atk;
  }
  const out=commands.map(c=>{if(c.parityV8!==undefined)return c;const n={...c,shaderV4:style(c),a:clamp(c.a*(c.smoke?1.12:1.28),0,1)};
   if(c.kind==='ribbon')n.w=c.w*(cast?cw:aw)*(1+.035*(rank-1));
   if(c.kind==='glow')n.r=c.r*corona;
   return n;});
  const usable=out.filter(c=>c.parityV8===undefined&&!c.smoke&&c.a>.12&&c.kind==='ribbon'&&c.pts?.length>=3&&c.pts.every(valid));
  const anchor=usable.sort((a,b)=>b.w*b.a-a.w*a.a)[0];
  if(anchor&&out.length<budget){
   const src=anchor.pts;const n=Math.min(24,Math.max(7,src.length));
   for(let layer=0;layer<(cast?2:1)&&out.length<budget;layer++){
    const sign=layer?1:-1;
    const pts=Array.from({length:n},(_,i)=>{const u=i/(n-1),k=u*(src.length-1),j=Math.min(src.length-2,Math.floor(k)),v=mix(src[j],src[j+1],k-j),d=src[j+1].map((x,z)=>x-src[j][z]);
     const len=Math.hypot(d[0],d[2])||1,env=Math.sin(Math.PI*u),phase=u*freq*Math.PI+t*drift*6+layer*Math.PI;
     const pattern=motif==='glitch'?Math.sign(Math.sin(phase*1.6))*.8:motif==='quill'||motif==='shard'||motif==='ice'||motif==='flake'?Math.abs(Math.sin(phase))-.35:Math.sin(phase);
     const w=anchor.w*spread*3*env*sign;return [v[0]-d[2]/len*w*pattern,Math.max(.035,v[1]+w*Math.cos(phase)*.7),v[2]+d[0]/len*w*pattern];});
    out.push({...anchor,pts,w:anchor.w*(layer?.28:.47),a:clamp(anchor.a*(layer?.42:.65),0,1),detail:true,shaderV4:style(anchor)});
   }
  }
  return out;
 }
 return {profiles:P,decorate};
})();
 const profiles=new Map(),isolatedProfiles=new Set(),mobile=typeof matchMedia==='function'?matchMedia('(max-width:760px)'):null;
 let commands=[],audit={};
 function register(hero,paint){
  if(typeof paint!=='function'||profiles.has(hero))throw Error('Invalid VFX profile: '+hero);
  profiles.set(hero,paint);
 }
 const valid=p=>p?.length===3&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Number.isFinite(p[2]);
 const above=p=>p[1]>=.035?p:[p[0],.035,p[2]];
 function joint(name,x=0,y=0,z=0){
  const m=viewer.W[viewer.jidx[name]];
  if(!m)return null;
  const p=vfxPoint(m,x,y,z);
  return valid(p)?p:null;
 }
 function sample(source){
  const small=!!mobile?.matches,budget=small?26:48,paint=profiles.get(id);
  commands=[];
  audit={hero:id,clip,star,small,budget,count:0,rejected:0,dropped:0};
  if(!paint||!viewer||(!['attack','cast','hit'].includes(clip)&&!(id==='snigur'&&clip==='passive')&&!(id==='ivasyk'&&isolatedProfiles.has(id)&&['idle','walk','jump'].includes(clip))))return commands;
  const t=clock,duration=clipDuration();
  if(!(t>0&&t<duration))return commands;
  const gain=Math.min(forgeEase(t/.045),forgeEase((duration-t)/.10));
  function push(o){
   if(!Number.isFinite(o.a)||!/^#[\da-f]{6}$/i.test(o.col)){audit.rejected++;return;}
   o.a=Math.min(1,o.a*gain);
   if(o.a<.004)return;
   if(commands.length>=budget){audit.dropped++;return;}
   o.detail=true;
   commands.push(o);
  }
  function glow(p,r,col,a,smoke=false){
   if(!valid(p)||!Number.isFinite(r)){audit.rejected++;return;}
   if(r>.001)push({kind:'glow',p:above(p),r,col,a,smoke});
  }
  function ground(p,rx,rz,col,a,smoke=false){
   if(!valid(p)||!Number.isFinite(rx)||!Number.isFinite(rz)){audit.rejected++;return;}
   if(rx>.001&&rz>.001)push({kind:'ground',p:above(p),rx,rz,col,a,smoke});
  }
  function ribbon(points,w,col,a,smoke=false){
   if(!Array.isArray(points)||!Number.isFinite(w)||!points.every(valid)){audit.rejected++;return;}
   if(points.length<2||w<=.001)return;
   // Short sparks still need interior samples for the lance-shaped width envelope.
   const n=Math.min(small?32:64,Math.max(5,points.length));
   const pts=Array.from({length:n},(_,i)=>{
    const u=i*(points.length-1)/(n-1),k=Math.floor(u),p=points[k],q=points[k+1];
    return above(u===k?p:p.map((v,j)=>v+(q[j]-v)*(u-k)));
   });
   push({kind:'ribbon',pts,w,col,a,smoke});
  }
  const context={id,clip,star,t,duration,source,small,joint,rand:vfxRand,glow,ribbon,ground};
  if(id==='frog'&&typeof window.frogAstralPaint==='function'){window.frogAstralPaint(context);audit.count=commands.length;return commands;}

  if(isolatedProfiles.has(id)){paint(context);audit.count=commands.length;return commands;}
  window.forgePassiveLogicV7?.paint(context);
  const parityStart=commands.length;
  window.forgeParityV8?.paint(context);
  for(let i=parityStart;i<commands.length;i++)commands[i].parityV8=window.forgeParityV8.material(id,commands[i]);
  audit.parity=commands.length-parityStart;
  if(!window.forgeTargetV5?.paint(context)){paint(context);commands=v4.decorate(id,clip,star,t,commands,budget);}
  audit.count=commands.length;
  return commands;
 }
 function replaceProfile(hero,paint){if(!profiles.has(hero)||typeof paint!=='function')throw Error('Missing VFX profile: '+hero);profiles.set(hero,paint);isolatedProfiles.add(hero);}
 window.forgeVfxV2={register,replace:replaceProfile,sample,ids:()=>Array.from(profiles.keys()),commands:()=>commands.slice(),audit:()=>({...audit})};
})();

// Wild heroes. Time is sampled, never integrated, so a scrub draws the same frame.
(function wildHeroVfx(){
 const register=(hero,paint)=>window.forgeVfxV2.register(hero,f=>{
  if(f.clip==='attack'||f.clip==='cast')paint(f);
 });
 const {sin,cos,PI}=Math, tau=2*PI;
 const curve=(fn,n=12)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const sat=x=>Math.max(0,Math.min(1,x));
 const bell=x=>sin(PI*sat(x));
 const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 const arc=(p,q,u,h)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+h*bell(u),p[2]+(q[2]-p[2])*u];
 const ivory='#fff3cf';

 // Short anisotropic flare, embedded in a softer bloom. Position always comes from a socket or event.
 function glint(f,p,k,r,col,angle){
  if(!p||k<.01)return;
  f.glow(p,r*1.35,col,.44*k);
  f.glow(p,r*.36,ivory,.91*k);
  for(let i=0;i<2;i++){
   const a=angle+i*PI/2,s=r*(i?.46:1)*k;
   f.ribbon([add(p,-s*cos(a),-s*sin(a),0),p,add(p,s*cos(a),s*sin(a),0)],r*.099,i?col:ivory,.92*k);
  }
 }

 register('zmey',f=>{
  const {t,clip,star,duration,glow,ribbon,small}=f;
  const cast=clip==='cast',phase=t/duration;
  for(const head of cast&&star<3?['C']:dragonHeads()){
   const release=cast?.40:shotRelease(head),heat=bell((phase-release+.22)/.26);
   if(heat>.01){
    const m=mouthSocket(head);
    glow(m.o,.62*heat,'#ff6921',.58*heat);
    for(let i=0;i<2;i++)ribbon(curve(u=>{
     const a=u*4+t*14+i*PI,r=(1-u)*.55+.04;
     return m.o.map((v,j)=>v+r*(cos(a)*m.right[j]+sin(a)*m.up[j]+m.f[j]));
    }),.055,'#ffda80',heat*.84);
   }
   if(phase<=release||phase>=(cast?.96:release+.25))continue;
   const S=rangedAim(cast?mouthSocket(head):releaseSocket(head),head,(cast?4.4:info.zmey.range)*ZMEY_SCENE_SCALE);
   const k=cast?sst(.40,.465,phase)*(1-sst(.78,.96,phase)):1-sst(release+.23,release+.25,phase);
   const length=S.length*(cast?k:sat((phase-release)/.23));
   if(length<.025)continue;
   const point=(d,a,r)=>S.o.map((v,j)=>v+S.f[j]*d+r*(S.right[j]*cos(a)+S.up[j]*sin(a)));
   const n=small?3:3+star;
   for(let i=0;i<n;i++){
    const plume=curve(u=>{
     const d=length-(1-u)*Math.min(length,cast?length:2.4);
     const r=cast?(.08+.52*u)*(.81+.19*sin(11*u-20*t+i))*k:.19*bell(u);
     return point(d,tau*i/n+d*1.48-t*13,r);
    },18);
    ribbon(plume,cast?.16:.085,i%2?'#ff711d':'#ffce57',.65*k);
   }
   glow(point(length,0,0),cast?.92:.64,'#ff6822',.34*k);
   if(cast)glow(S.o,.69,'#ffce60',.62*k);
  }
 });

 register('vovkulaka',f=>{
  if(typeof window.vovkulakaV9FX==='function')return window.vovkulakaV9FX(f);
  const {clip,t,joint,star,ribbon,glow,ground}=f,cast=clip==='cast';
  if(cast&&t>.10&&t<.64){
   const p=joint('Head',0,.49,1.57),k=bell((t-.10)/.54);
   glow(p,.8,'#e88d56',.36*k);
   for(let i=0;i<2+star;i++){
    const u=(t-.10-i*.056)/.33;
    if(u<=0||u>=1)continue;
    const r=.28+u*1.53;
    ribbon(curve(v=>{const a=(v-.5)*3.54;return add(p,sin(a)*r,cos(a)*r*.76,.14+u*1.8-.22*cos(a));}),.10,'#ffc091',.68*bell(u));
   }
  }
  if(cast&&t>WQ.launch&&t<WQ.land+.12){
   const k=bell((t-WQ.launch)/.62);
   for(const side of [-1,1])for(let i=0;i<star;i++){
    ribbon(curve(v=>{
     const age=Math.max(0,t-WQ.launch-.28*(1-v));
     return [side*(1.16+i*.18-.57*v),.55+i*.35+1.36*bell(age/.5),wolfTravel(WQ.launch+age)-1.4*(1-v)];
    }),.145-i*.033,i?'#ffbc78':'#cc4934',.66*k);
   }
  }
  const k=bell((t-(cast?1.13:.10))/(cast?.44:.30));
  if(k>.01)for(const side of cast||viewer.atk===2?['L','R']:[viewer.atk===1?'L':'R']){
   const claw=x=>joint(side+'LowerArm',x,-2.475,.50);
   glow(claw(0),.67,'#ff572c',.4*k);
   for(let i=0;i<4;i++)ribbon([joint(side+'LowerArm',-.375+i*.24,-1.98,.37),claw(-.375+i*.24)],.097,ivory,.88*k);
  }
  if(cast&&t>WQ.land&&t<WQ.land+.5){
   const u=(t-WQ.land)/.5;
   ground([0,.05,wolfTravel(WQ.land)+3.5],.7+u*1.5,1.2,'#d66e35',.42*(1-u));
  }
 });

 register('mouse',f=>{
  const {t,clip,star,joint,ribbon,glow}=f;
  if(clip==='attack'){
   const left=mouseAttackVariant()===1,p=joint(left?'Shard':'Blade',(left?1:-1)*(star===3?.64:.43),star===3?-1.03:-.81,0);
   glint(f,p,bell((t-.15)/.36),.26+star*.052,star===3?'#ff527f':'#bd98ff',left?.65:-.65);
   return;
  }
  const x=mouseCastLocal(t),second=x!==t,c=second?'#fc5c80':'#c77aff';
  if(x>.39&&x<.73)glint(f,joint('LHand',0,-.02,.04),bell((x-.39)/.34),.41,c,t*5);
  if(x>=.73&&x<1.06){
   // The middle facet of the active shard is its true center, even during a chained throw.
   const p=particles.find(o=>o.col===(second?'#fff0d6':'#f1d0ff'))?.p;
   if(!p)return;
   const k=bell((x-.73)/.33);
   glow(p,.48,c,.55*k);
   for(let i=0;i<2+star;i++){
    const a=tau*i/(2+star)+t*8;
    ribbon(curve(u=>{const r=.23*bell(u)*k;return add(p,cos(a)*r,sin(a)*r,(u-.5)*.8*k);},4),.036,i%2?c:'#f9eaff',.9*k);
   }
  }
  const z=training.enabled?trainingDistance():5.8;
  if(z<=9)glint(f,[0,1.34,z-.36],bell((x-1.06)/.25),.74,c,second?-.64:.64);
 });

 register('hare',f=>{
  const {clip,t,star,ribbon,joint,glow}=f,z=training.enabled?trainingDistance():4.5;
  const cast=clip==='cast',c=hareColor();
  if(cast&&z>9)return;
  if(cast&&t>.23&&t<.92){
   const fade=bell((t-.23)/.69);
   for(const side of [-1,1])for(let i=0;i<star;i++){
    const pts=curve(v=>{
     const time=Math.max(.23,t-(1-v)*(.25+.035*i));
     const twist=(time-.23)*10+i*.48;
     return add(harePath(time,z),side*.43*cos(twist),1+.45*side*sin(twist),0);
    },18);
    ribbon(pts,.075-i*.018,i?'#9ae2ff':c,.82*fade);
    if(!i)glow(pts[12],.29,c,.42*fade);
   }
  }
  for(const side of [-1,1]){
   const k=bell((t-(cast?.83:.16)-(side>0?.21:0))/.31);
   if(k<.01)continue;
   const blade=side>0?'LBlade':'RBlade';
   glint(f,joint(blade,side*.43,-.72,0),k,.32,c,side*.73);
   ribbon(curve(u=>joint(blade,side*.43*u*u,-.20-.52*u,.015)),.058,c,.9*k);
  }
 });

 register('frog',f=>{
  const {clip,t,star,source,ribbon,glow,joint}=f;
  const {release,finish}=frogTiming(),cast=clip==='cast';
  const c=['#70ecb3','#38f0e2','#74d6ff'][star-1],r=cast?.35+.065*(star-1):.135;
  if(t<finish){
   const p=t<release?joint('Staff',0,1.05,.08):source.find(o=>o.col==='#267ea1'&&o.kind==='glow')?.p;
   if(!p)return;
   const charge=sat(t/release),size=r*(.16+.84*charge);
   glow(p,size*2.15,c,.43*charge);
   for(let i=0;i<3;i++){
    const a=t*7+i*tau/3;
    ribbon(curve(u=>{const b=(u-.5)*2.65;
     return add(p,size*cos(b)*cos(a),size*sin(b),size*cos(b)*sin(a));
    }),.12*size,i?c:'#ecfff7',.90*charge);
   }
   if(t<release)for(let i=0;i<2+star;i++){
    const a=t*5+i*tau/(2+star);
    ribbon(curve(u=>{const d=(1-u)*.64+.07;
     return add(p,d*cos(a+2*u),-.78*(1-u),d*sin(a+2*u));
    }),.038,c,.73*bell(charge));
   }
   return;
  }
  const u=(t-finish)/.52;
  if(!cast||u>=1)return;
  const {z,end}=frogTiming(),p=frogV2Goal(frogSocket(release),z,end,true);
  for(let i=0;i<5+star;i++){
   const a=i*tau/(5+star),h=.36+.64*f.rand(i+25);
   const spray=curve(v=>{
    const q=sat(u-.25*(1-v)),d=1.55*q;
    return add(p,d*cos(a),bell(q)*h-.7*q,d*sin(a));
   });
   ribbon(spray,.057,c,.8*bell(u));
   glow(spray[12],.115,'#ddfff5',.84*bell(u));
  }
 });

 register('crayfish',f=>{
  const {t,clip,star,ribbon,glow,ground,small}=f;
  const qa=window.craySandQA;
  if(clip==='attack'){
   const {list,hit}=qa.sample(),k=bell((t-.30)/.54);
   const pts=list.filter(s=>s.t<=t&&s.t>t-.15).map(s=>s.p);
   if(k>.01&&pts.length>1){
    const tail=attackIndex%3===2;
    for(let i=0;i<star+1;i++)ribbon(pts.map((p,j)=>{
     const a=j*.34+i*tau/(star+1);
     return add(p,.11*cos(a),.11*sin(a),0);
    }),.043,tail?'#bcff56':'#ffd797',.85*k);
    glow(pts[pts.length-1],tail?.51:.32,tail?'#98dd31':'#ffb84c',.60*k);
   }
   if(hit&&training.enabled)glint(f,hit.point,bell((t-hit.time)/.24),.46,'#aff355',.83);
   return;
  }
  const {reach,goal}=qa.timing();
  if(!reach)return;
  if(t>.35&&t<1.15){
   const {z}=qa.burrow(t),k=bell((t-.35)/.8);
   for(const s of [-1,1])for(let i=0;i<star+1;i++){
    const d=z-.35*i;
    if(d<=0)continue;
    const pts=curve(v=>[s*(.12+v*(.34+.1*i)),.08+.48*bell(v)*k,d-.44*v]);
    ribbon(pts,.083,i%2?'#e98d36':'#ffe6b2',.84*k);
    glow(pts[6],.33,'#ad753f',.68*k,true);
   }
  }
  if(star!==3)return;
  for(let i=0;i<3;i++){
   const u=(t-1.48-i*.48)/.46;
   if(u<=0||u>=1)continue;
   const k=bell(u),r=1.7*(1-(1-u)**3);
   ground([0,.065,goal],r,r,'#e47827',.37*k);
   for(let j=0;j<(small?6:9);j++){
    const a=j*2.39996+i*.64;
    const vein=curve(v=>{
     const b=a+.14*sin(v*13+j);
     return [cos(b)*r*v,.08+.14*v*bell(v)*k,goal+sin(b)*r*v];
    },10);
    ribbon(vein,.095,'#d95818',.74*k);
    ribbon(vein,.032,'#ffe8ac',.92*k);
    glow(vein[10],.29+.065*i,'#ffb947',.58*k);
   }
  }
 });

 register('goats',f=>{
  const {t,clip,star,glow,ribbon,joint}=f;
  const swarm=goatSwarmOn(),cast=clip==='cast',ice='#a5f2ff';
  const hand=joint('G0HandL',0,0,.48);
  if(cast)glint(f,hand,bell((t-.25)/.97),.55,ice,t*4);
  // Read the already sampled swarm. Replaying a second simulation for sparks is too costly.
  if(!swarm){
   if(!cast)glint(f,joint('G0HandR',0,.62,.03),bell((t-.28)/.44),.40,'#ffc471',-.6);
   else for(let i=1;i<=star*2;i++){
    const u=(t-.65-(i-1)*.13)/.54;
    if(u<=0||u>=1)continue;
    const [x,z]=goatSpawn[i];
    ribbon(curve(v=>arc(hand,[x,.36,z],v,.6)),.08,ice,.7*bell(u));
    glow([x,.36,z],.49,ice,.62*bell(u));
   }
   return;
  }
  const state=goatSwarmCache.value;
  if(!state)return;
  const leader=state.a[0];
  for(const g of state.a){
   if(!g.alive)continue;
   const u=(t-g.spawn)/.49;
   if(g.i&&cast&&leader.alive&&u>0&&u<1){
    const target=[g.x,.31,g.z];
    ribbon(curve(v=>arc(hand,target,v,.60+.08*g.i)),.083,ice,.74*bell(u));
    ribbon(curve(v=>add(target,.45*cos(5*v+t*8),1.25*v-.17,.45*sin(5*v+t*8))),.064,'#eeffff',.83*bell(u));
    glow(target,.65,ice,.60*bell(u));
   }
   const k=bell((t-g.last-.12)/.40);
   if(k>.01){
    const p=joint('G'+g.i+'HandR',0,[.62,.42,.16,.40,.78,.12,-.22][g.i],.05);
    glow(p,.37,g.i?ice:'#ffcd70',.69*k);
    if(!g.i)glint(f,p,k,.4,'#ffc461',-.68);
   }
  }
 });

 register('bull',f=>{
  const {t,clip,star,ribbon,glow}=f,amber='#ffb049';
  if(clip==='attack'){
   const {frames,contact}=bullSwingData(),k=bell((t-.36)/.56);
   if(k>.01){
    const start=Math.max(0,Math.floor((t-.17)*120)),end=Math.floor(t*120);
    const pts=frames.slice(start,end+1).map(s=>s.tip);
    ribbon(pts,.15,amber,.67*k);
    for(let i=0;i<star+1;i++)ribbon(pts.map((p,j)=>add(p,.085*cos(i*2+j*.24),.093*sin(i*2+j*.24),0)),.033,ivory,.82*k);
   }
   if(contact)glint(f,contact.point,bell((t-contact.time)/.31),.71,amber,-.35);
   return;
  }
  const c=bullResinTiming(),age=t-c.impact;
  if(t<c.release){
   glint(f,bullMouthOpening(),bell((t-.38)/.47),.29,amber,.6);
   return;
  }
  if(age<0){
   const from=bullQLaunch(c),goal=training.enabled&&c.z<=c.range?[0,1.15,c.z-.25]:[0,.13,c.goal];
   const u=(t-c.release)/(c.impact-c.release);
   for(let i=0;i<2+star;i++){
    const a=i*tau/(star+2);
    ribbon(curve(v=>{
     const q=Math.max(0,u-(1-v)*.32),r=.14*v;
     return add(arc(from,goal,q,.44),cos(a)*r,sin(a)*r-.14*bell(v),0);
    }),i%2?.055:.085,i%2?amber:'#5b301d',.87*bell(u),i%2===0);
   }
   return;
  }
  if(age>=c.pool)return;
  const fade=sat((c.pool-age)/.40),k=fade*sat(age/.25);
  for(let i=0;i<4+star;i++){
   const a=i*2.39996,r=c.radius*(.32+.51*f.rand(i+32)),u=(age*.91+i*.3)%1;
   const p=[r*cos(a),.13,c.goal+r*sin(a)];
   const edge=curve(v=>add(p,.17*cos(3.4*v+u),.04*bell(u),.12*sin(3.4*v+u)));
   ribbon(edge,.029,amber,.83*k*bell(u));
   glow(edge[4],.121,amber,.65*k*bell(u));
  }
 });

 register('fox',f=>{
  const {t,clip,star,joint,ribbon,glow,ground}=f;
  const violet='#b461ff',rose='#ffb1ff';
  if(clip==='attack'){
   const left=star===3&&attackIndex%3===2,blade=left?'LBlade':'RBlade',k=bell((t-.26)/.48);
   glint(f,joint(blade,0,-.77,0),k,.43,violet,left?.76:-.76);
   if(k>.01)ribbon(curve(v=>joint(blade,.05*bell(v),-.22-.55*v,0)),.082,rose,.83*k);
   return;
  }
  const {start,end}=foxTiming(),{valid,copy}=foxState(t),z=foxDistance();
  const p=joint('LHand',0,-.11,.05);
  glint(f,p,bell((t-.12)/.60),.44,violet,t*3);
  if(!valid)return;
  if(t>.39&&t<start+.08){
   const u=sat((t-.39)/.33);
   for(const side of [-1,1])ribbon(curve(v=>add(arc(p,[0,1.15,z],v*u,side*.33),side*.17*bell(v*u),0,0)),.065,side<0?violet:rose,.86*bell((t-.39)/.41));
  }
  if(t>=start&&t<end+.26){
   const k=sat((t-start)/.16)*sat((end+.26-t)/.26);
   const r=(.69+.09*cos(t*4))*k;
   ground([0,.07,z],r*1.6,r*1.6,violet,.33*k);
   for(let i=0;i<3+star;i++){
    const a=tau*i/(3+star)+t*1.84;
    const pts=curve(u=>{
     const b=a+.55*sin(u*tau),d=r*bell(u);
     return [d*cos(b),.10+2.17*u,z+d*sin(b)];
    },20);
    ribbon(pts,.13,'#5b1d93',.66*k,true);
    ribbon(pts,.046,i%2?violet:rose,.93*k);
    glow(pts[Math.floor(10+8*sin(a))],.15,rose,.8*k);
   }
  }
  if(copy){
   const u=(t-end)/.64;
   if(u>=1)return;
   const x=1.25-.18*Math.max(0,sin((t-end)*7));
   for(let i=0;i<3;i++)ribbon(curve(v=>arc([0,.33+i*.26,z],[x,.64+i*.31,z-.1],v,.55)),.058,i?rose:violet,.75*bell(u));
   glint(f,[x,1.12,z-.1],bell(u),.56,violet,-.68);
  }
 });
})();

// FORGE_VFX_V2_FOLK. Follow the displayed rig, authored paths and sampled strikes.
;(function folkAccents(){
 const fx=window.forgeVfxV2, {PI,sin,cos,max,min}=Math;
 const honey='#ffb337',cream='#ffedb2',copper='#ec6929',mint='#84ffca',sea='#2be8cc',ice='#d7ffff';
 const sat=x=>max(0,min(1,x)), bell=x=>sin(PI*sat(x));
 const point=(p,x,y,z)=>[p[0]+x,max(.055,p[1]+y),p[2]+z];
 const curve=(fn,n=12)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const variant=n=>((attackIndex-1)%n+n)%n;
 const reg=(key,fn)=>fx.register(key,c=>{
  if((c.clip==='attack'||c.clip==='cast')&&c.t>0&&c.t<c.duration)fn(c,c.clip==='cast');
 });
 // A hot edge is thin enough to leave the underlying prop and hand visible.
 function edge(c,pts,w,col,core,a){
  if(a<.018||pts.length<2)return;
  c.ribbon(pts,w,col,a*.62);
  c.ribbon(pts,w*.31,core,a);
 }
 function spray(c,p,u,r,col,light,lift=1){
  if(u<0||u>=1)return;
  const f=1-u,n=c.small?5:6+2*c.star;
  c.glow(p,r*(.27+.40*u),col,.64*f*f);
  for(let i=0;i<n;i++){
   const a=i*2.39996+.5,d=r*(.48+.65*c.rand(i+8)),h=r*(.54+.75*c.rand(i+41))*lift;
   const at=k=>point(p,cos(a)*d*k,h*k-r*1.14*k*k,sin(a)*d*k);
   const head=at(u);
   if(head[1]<=.06)continue;
   c.ribbon(curve(v=>at(max(0,u-(1-v)*(.11+.13*f))),4),(.021+.036*f)*r,i%3?col:light,.90*f);
   c.glow(head,(.026+.048*f)*r,light,.8*f);
  }
 }
 // Two halves of a feather uncurl from one quill, then fade together.
 function plumes(c,p,u,r,col,core){
  if(u<0||u>=1)return;
  const f=bell(u)**.65,k=1-(1-u)**3;
  for(const s of [-1,1]){
   for(let i=0;i<2+c.star;i++){
    const b=i/(1+c.star);
    const pts=curve(v=>point(p,s*r*k*(.19+v*(.83-.38*b)),r*(u*.44+.26*sin(v*PI)+(.63-b*.78)*v*k),r*(.18*v*v-.10)));
    c.ribbon(pts,r*(.092-b*.036),i?col:core,.84*f);
    if(!c.small||!i)c.glow(pts.at(-1),.072*r,core,f*.8);
   }
  }
 }
 reg('ramrider',(c,q)=>{
  const {t,star,joint}=c;
  // Use the blade history already evaluated by ramFxTrack, including the rider's lean.
  const cut=particles.findLast(p=>p.art?.kind==='slash'&&p.art.strips);
  if(cut){
   const tips=cut.art.strips.map(s=>s[1]);
   edge(c,tips,.128+.016*star,copper,cream,cut.em);
   c.glow(tips.at(-1),.21,honey,cut.em*.8);
  }
  if(q&&t>.08&&t<1.10){
   const u=(t-.08)/1.02,k=sat((t-.30)/.44),fade=bell(u)**.66;
   for(const s of [-1,1]){
    const horn=joint('RamHead',s*.48,.30,.05);
    if(!horn)continue;
    for(let i=0;i<(c.small?2:star+1);i++){
     const pts=curve(v=>{const b=1-v;
      return point(horn,s*b*(.15+.46*sin(b*PI)+.07*i),b*(.19*i-.49)+.13*sin(PI*b),-b*(.35+1.6*k));
     });
     edge(c,pts,i?.05:.11,copper,i?honey:cream,fade);
    }
    c.glow(horn,.22+.08*k,honey,.88*fade);
   }
  }
  const cached=viewer._ramR6Contacts;
  if(training.enabled&&cached?.key===[star,c.clip,attackIndex%3,ramDistance()].join('/'))for(const h of cached.hits){
   spray(c,h.point,(t-h.time)/.31,h.source==='ram'?1.3:.85,copper,cream);
  }
 });
 reg('sirko',(c,q)=>{
  const {t,star,joint}=c,p=joint('Hammer',0,star===1?.70:.72,0);
  if(!p)return;
  if(!q){
   const u=bell((t-.19)/.66),axis=joint('Hammer',0,.95,0);
   if(u&&axis){
    c.glow(p,.30,honey,.52*u);
    for(const s of [-1,1]){
     const pts=curve(v=>point(axis,s*(.26+.1*sin(v*PI))*sin(v*PI),-.51*v,-.23*sin(v*PI)));
     edge(c,pts,.072,honey,cream,u);
    }
   }
   const hit=training.enabled&&viewer._sirkoCollision?.result;
   if(hit)spray(c,hit.point,(t-hit.time)/.32,.81+.08*star,honey,cream);
   return;
  }
  const wind=bell((t-.09)/.98);
  if(wind)for(const s of [-1,1]){
   const pts=curve(v=>point(p,s*(1-v)*(.32+.24*cos(v*5+t*7)),-min(1.6,p[1]-.08)*(1-v),.34*s*(1-v)*sin(v*5+t*7)),16);
   edge(c,pts,.084,s<0?sea:honey,cream,.86*wind);
  }
  const z=sirkoDistance();
  if(!training.enabled||z>6.5)return;
  const u=(t-sirkoHealTime(z))/1.40;
  if(u<0||u>=1)return;
  // A pair of arched golden ward ribs closes above the actual recipient.
  const f=bell(u)**.64;
  c.ground([0,.075,z],.84,.84,sea,.38*f);
  for(let i=0;i<star+1;i++){
   const a=PI*i/(star+1)+.4*u;
   const pts=curve(v=>{const h=PI*v,d=.86*cos(h);
    return [cos(a)*d,.1+(2.1+.33*star)*sin(h)*sat(u*5),z+sin(a)*d];
   },18);
   edge(c,pts,.057,sea,i%2?mint:cream,.72*f);
  }
 });
 reg('ivasyk',(c,q)=>{
  const {t,joint,star}=c,fire=q?.66:.43,end=q?2.03:.82;
  const tip=joint('Oar',0,.03,1.52),wind=bell((t-fire+.28)/.33);
  if(tip&&wind)c.glow(tip,.35,'#40dfff',.74*wind);
  if(t>fire&&t<end){
   const pivot=q?joint('Oar'):particles.find(p=>p.waterFX==='orb')?.p;
   if(!pivot)return;
   const f=min(1,(t-fire)*17,(end-t)*14);
   // Curl the foam back down the actual outgoing or returning water path.
   for(let i=0;i<1+star;i++){
    const points=curve(v=>{
     const b=1-v,a=t*16+i*2*PI/(1+star)-b*6.7;
     const path=ivaProjectile(max(fire,t-b*(q?.27:.17)));
     const k=sat(b*2.7),d=(q?.38:.22)*(.32+.82*bell(v));
     return point(pivot,(path[0]-pivot[0])*k+cos(a)*d,(path[1]-pivot[1])*k+sin(a)*d,(path[2]-pivot[2])*k);
    },16);
    edge(c,points,.115,i%2?'#158dde':'#27dcee',ice,.84*f);
    c.glow(points[4],.08,ice,.7*f);
   }
   if(q&&tip)c.glow(tip,.16,ice,f*.84);
  }
  const hit=ivaContact();
  if(hit)spray(c,point(hit.point,0,.12,-.22),(t-hit.time)/(q?.59:.32),q?1.46:.94,'#39caff',ice,1.64);
 });
 reg('kolobok',(c,q)=>{
  const {t,star}=c;
  if(!q){
   const [base,tip]=koloBlade();
   for(let i=0;i<3;i++){
    const f=bell((t-[.34,.48,.62][i]+.07)/.18);
    if(!f)continue;
    const s=i===1?-1:1;
    const pts=curve(v=>point(tip,s*v*(.59+.08*star),v*(i-1)*.52+.08*sin(v*PI),-.76*v*v));
    edge(c,pts,.11,honey,cream,f);
    c.glow(tip,.19,cream,f);
    c.ribbon([base,tip],.034,cream,.93*f);
   }
   return;
  }
  const stop=star===1?1.58:2.53;
  if(t>.4&&t<stop+.26){
   const fade=min(1,(t-.4)*6,(stop+.26-t)*4);
   for(const s of [-1,1])for(let i=0;i<star;i++){
    const pts=curve(v=>{
     const time=max(.4,min(stop,t-(1-v)*.43)),p=koloPath(time);
     // Smooth the tangent through the rebound to keep both trails continuous.
     const a=-145*PI/180*(star>1?sat((time-1.52)/.12):0),b=.56+.21*i+.15*sin(v*PI);
     return [p.x+s*b*cos(a),.12+.19*i+.24*(1-v)**2,p.z-s*b*sin(a)];
    },18);
    edge(c,pts,i?.048:.108,copper,i?honey:cream,.80*fade);
   }
   const p=koloPath(t);
   c.ground([p.x,.07,p.z],1.09,1.25,honey,.31*fade);
  }
  if(star>1)spray(c,[0,.36,7.1],(t-1.58)/.47,1.53,honey,cream,1.44);
 });
 reg('duckhealer',(c,q)=>{
  const {t,star}=c,fire=q?.76:.42,hit=q?1.46:.82,side=q||!(attackIndex%2)?'L':'R';
  const u=bell((t-fire+.21)/.35);
  if(u&&(!viewer._duckRound?.transforming||t>=.70)){
   const tip=duckSocketV5(side,t);
   c.glow(tip,.27,q?mint:cream,u*.72);
   for(let i=0;i<2+star;i++){
    const a=-.8+1.6*i/(1+star),s=duckFormAt(t)||side==='R'?-1:1;
    edge(c,curve(v=>point(tip,s*.48*v*cos(a),.46*v*sin(a)+.11*sin(v*PI),v*.18)),.064,q?'#61db37':honey,q?mint:cream,u);
   }
  }
  if(!training.enabled||duckDistance()>5.5)return;
  const p=[0,1.22,duckDistance()];
  if(q){
   for(let i=0;i<(star===1?1:2);i++){
    const target=point(p,1.65*i,.18,.28*i);
    plumes(c,target,(t-hit)/1.06,.87-.13*i,'#8df956','#e2ffc5');
   }
  }else spray(c,p,(t-hit)/.27,.62,honey,cream);
 });
 reg('masha',(c,q)=>{
  const {t,star}=c,sc=mashaSchedule();
  for(let i=0;i<sc.n;i++){
   const fire=i*sc.cycle+sc.release,age=t-fire,u=age/sc.flight,p=mashaImpact(i);
   if(age<-.34||age>sc.flight+.84)continue;
   if(age<0){
    const hand=c.joint('HandR',0,-.035,.04);
    if(hand)c.glow(hand,q?.32:.21,q?'#e89bff':honey,bell((age+.34)/.34)*.76);
   }else if(u<1){
    const origin=viewer._mashaOrigin?.p;
    if(!origin)continue;
    for(const s of [-1,1]){
     const pts=curve(v=>{
      const k=max(0,u-(1-v)*.44),a=k*9+s*PI/2,r=(q?.17:.09)*bell(v);
      return point(origin,(p[0]-origin[0])*k+r*cos(a),(p[1]-origin[1])*k+sin(k*PI)*(q?.71:.36)+r*sin(a),(p[2]-origin[2])*k);
     });
     edge(c,pts,q?.104:.063,q&&s<0?'#c673ec':copper,cream,.84*sat(u*8));
    }
   }else{
    const b=age-sc.flight;
    spray(c,p,b/(q?.61:.29),q?1.26+.08*star:.64,copper,cream,1.53);
    if(q&&b>.14){
     const v=(b-.14)/.70;
     for(let j=0;j<star+2;j++){
      const a=j*2.4+i*.52;
      const pts=curve(k=>{const h=v*k,d=.34+.54*v+.20*sin(5*h);
       return point(p,d*cos(a+h*1.7),-.86+h*1.87,d*sin(a+h*1.7));});
      c.ribbon(pts,.15,star>=2?'#b264cd':'#cf7135',.51*bell(v),true);
     }
    }
   }
  }
 });
 reg('hedgehog',(c,q)=>{
  const {t,star,joint}=c;
  if(!q){
   const f=bell((t/c.duration-.26)/.37),v=variant(5);
   if(!f)return;
   for(const s of v===4?[-1,1]:[v%2?1:-1]){
    const name=s<0?'FistL':'FistR',p=joint(name,0,0,.16);
    if(!p)continue;
    c.glow(p,.19,honey,.52*f);
    for(let i=0;i<star+1;i++){
     const a=i*2*PI/(star+1),hook=v===1||v===2;
     const pts=curve(u=>point(p,.15*cos(a)+(hook?s*u*.58:0),.15*sin(a)-(v===3?.67:.08)*u,-.56*u*u));
     edge(c,pts,.059,'#b9713e',cream,.84*f);
    }
   }
   return;
  }
  if(t>.23&&t<.77){
   // A travelling glint rises from the lowest row to the crown before the volley.
   const rows=[0,3,8,15,24,33,40];
   for(let i=0;i<6;i++){
    const f=bell((t-.23-i*.069)/.19);
    if(!f)continue;
    const pts=[];
    for(let j=rows[i];j<rows[i+1];j++){
     const p=joint('Quill'+j,0,0,[.11,.15,.20,.25,.27,.24][i]*(1+.075*(star-1)));
     if(p)pts.push(p);
    }
    edge(c,pts,.078,copper,cream,f);
   }
  }
  // Follow actual rendered ivory tips, including the staggered, untargeted shots.
  const u=(t-.71)/.48;
  if(u>=0&&u<1){
   let n=0;
   for(const shot of particles){
    if(shot.col!=='#ffdfa3'||!shot.p)continue;
    c.glow(shot.p,.083,cream,.81*(1-u));
    if(++n>=(c.small?9:10+star*4))break;
   }
  }
 });
 reg('magpie',(c,q)=>{
  const {t,star}=c,fire=q?.92:[.40,.43,.34,.46][variant(4)],p=c.joint('Crystal');
  if(!p)return;
  const f=bell((t-fire+(q?.61:.23))/(q?.71:.34));
  if(f)for(const s of [-1,1]){
   const pts=curve(v=>{const a=s*v*2.82+t*4,b=.56*(1-v);
    return point(p,b*cos(a),s*b*sin(a),-.28*(1-v));});
   edge(c,pts,.092,q?sea:'#a15aff',q?mint:'#efd6ff',f);
  }
  const z=trainingDistance();
  if(!training.enabled||z>5.2)return;
  if(!q){
   const age=t-fire-min(.43,max(.16,z*.065));
   spray(c,[0,1.19,z-.26],age/.37,.83+.06*star,'#a74df9','#f2dfff');
   return;
  }
  const targets=[[0,0],[1.35,.35],[.65,1.65],[-.70,1.65],[-1.40,.35]];
  for(let i=0;i<star+2;i++){
   const u=(t-fire-.24-i*.15)/.41;
   if(u<0||u>=1)continue;
   const [x,dz]=targets[i],a=bell(u),p=[x,1.96,z+dz];
   for(const s of [-1,1]){
    const pts=curve(v=>point(p,s*v*(.25+.32*u),u*.48+v*.49-.13*sin(v*PI),-.13*v));
    edge(c,pts,.088,sea,mint,a);
    c.glow(pts.at(-1),.067,mint,a);
   }
  }
 });
 reg('ryaba',(c,q)=>{
  const {t,star}=c;
  if(!q){
   const fire=[.37,.49,.42][variant(3)],age=t-fire;
   if(age<0&&age>-.19){
    const p=c.joint('Head',0,-.075,.49);
    if(p)c.glow(p,.21,honey,.85*bell((age+.19)/.19));
   }else if(age>=0&&age<.36){
    const p=particles[0]?.p;
    if(!p)return;
    const u=age/.36,f=bell(u)**.65;
    for(const s of [-1,1]){
     const pts=curve(v=>point(p,s*v*(.24+.09*star),.21*sin(v*PI-u*6)*v,-.58*v*v));
     edge(c,pts,.094,honey,cream,f);
    }
    c.glow(p,.19,cream,f*.77);
   }else if(training.enabled&&trainingDistance()<=info.ryaba.range+.001){
    spray(c,[0,.99,trainingDistance()],(age-.36)/.31,.78,honey,cream);
   }
   return;
  }
  const sim=window.ryabaQA.simulate(t);
  for(const egg of sim.eggs){
   const u=(t-egg.born)/.85,p=[egg.x,.35,egg.z];
   if(u>=0&&u<1){
    for(let i=0;i<2+star;i++){
     const a=i*2*PI/(2+star)+u*3.1;
     const pts=curve(v=>{const r=.49*sin(v*PI)*(1-.36*v);
      return point(p,cos(a+v*1.4)*r,-.27+.91*v,sin(a+v*1.4)*r);});
     edge(c,pts,.077,honey,cream,bell(u)**.6);
    }
   }else if(egg.done)plumes(c,p,(t-egg.born-.85)/.64,1.04,honey,cream);
  }
  for(const hit of sim.lastHit){
   const u=(t-hit.t)/.26;
   if(u>=0&&u<1)c.glow([hit.x,.43,hit.z],.18,honey,.75*(1-u));
  }
 });
})();

// V2 • Signature strokes follow existing poses, flights and preview events.
;(function registerEnchantedStrokes(){
 'use strict';
 const fx=window.forgeVfxV2, pi=Math.PI, turn=pi*2, sin=Math.sin, cos=Math.cos;
 const sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=sat(x);return x*x*(3-2*x);};
 const gate=(x,a,b,c,d)=>smooth((x-a)/(b-a))*(1-smooth((x-c)/(d-c)));
 const add=(p,x,y,z)=>[p[0]+x,Math.max(.035,p[1]+y),p[2]+z];
 const curve=(fn,n=12)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const glint=(f,p,r,col,a)=>{
  if(a<.01)return;
  f.glow(p,r,col,a*.45);
  f.glow(p,r*.28,'#fffbe1',a*.95);
  f.ribbon([add(p,-r*.94,-r*.30,0),p,add(p,r*.94,r*.30,0)],.024,col,a*.9);
 };
 // Moving highlights sweep the real prop edge, including reverse and overhead variants.
 function edge(f,name,fn,phase,col,core){
  if(phase<=0||phase>=1)return;
  const a=sin(pi*phase),at=k=>f.joint(name,...fn(k)),head=smooth(phase*1.6);
  const pts=curve(q=>at(head*(.18+.82*q)),8);
  f.ribbon(pts,.065+.012*f.star,col,.64*a);
  f.ribbon(pts,.019,core,.96*a);
  glint(f,pts[8],.20+.075*f.star,col,a);
 }
 // Directional fine sparks have individual arc lengths and drag. No ambient emitter state.
 function sparks(f,p,age,col,reach,seed){
  if(age<0||age>=1)return;
  const count=(f.small?3:6)+f.star;
  for(let i=0;i<count;i++){
   const h=i*2.39996+seed,speed=.45+.6*f.rand(seed+7*i),u=age*(1.3-.35*speed);
   if(u>=1)continue;
   const at=k=>{
    const r=reach*speed*(1-(1-k)**2);
    return add(p,cos(h)*r,reach*(k*(1.1+.36*sin(h*3))-1.35*k*k),sin(h)*r);
   };
   const q=at(u),a=(1-u)**1.25;
   f.ribbon([at(Math.max(0,u-.115)),at(Math.max(0,u-.04)),q],.028,col,.94*a);
   if(i%2===0)f.glow(q,.065,'#fff7dd',a);
  }
 }
 fx.register('kotsky',f=>{
  const {t,clip,star,joint,ribbon,glow}=f;
  if(clip==='attack'){
   edge(f,'Saber',k=>[.24*k*k,.028,.24+.902*k],(t-.17)/.54,'#c895ff','#fff3ff');
   const hit=window.kotskyQA.contact();
   if(hit)sparks(f,hit.point,(t-hit.time)/.45,'#ffcc7c',.67,12);
  }
  if(clip!=='cast')return;
  const charge=gate(t,.16,.51,.66,.76);
  if(charge>0)glint(f,joint('HandL',0,0,.13),.44,'#e690ff',charge);
  // The spectral cat unfurls curved whiskers that recoil as its fear wave passes.
  const a=gate(t,.54,.74,1.06,1.48);
  if(!a)return;
  const z=.65+1.45*smooth((t-.73)/.45),y=2.2+.40*smooth((t-.54)/.55),r=(.47+.25*a)*a;
  for(const s of [-1,1]){
   for(let i=0;i<star+1;i++){
    const pts=curve(k=>[s*r*(.39+k*(1.10+.15*i)),y+r*(-.19-.11*i+k*(.48-i*.21)+.14*sin(4*k+t*7)*k),z+r*(.34-.72*k*k)]);
    ribbon(pts,.038+i*.005,'#ae56f3',.66*a);
    ribbon(pts,.015,'#f6caff',.87*a);
    if(!f.small||i<3)glow(pts[12],.069,'#e5a5ff',a*.76);
   }
  }
 });
 fx.register('greywolf',f=>{
  const {t,clip,star,joint,ribbon,glow}=f,w=window.greyWolfQA;
  if(clip==='attack'){
   const a=gate(w.attackPhase(t),.19,.39,.5,.68);
   if(a){
    const [p,q]=w.attackPoints();
    glint(f,p,.18+star*.045,'#56fedd',a);
    ribbon([q,p,add(p,0,.04,.16*a)],.042,'#d7fff1',a);
   }
   const h=w.contact();
   if(h)sparks(f,h.point,(t-h.time)/.28,'#69ffd4',.51,26);
  }
  if(clip!=='cast')return;
  if(w.mode()==='pact')return; // R6 native pact shroud owns this effect.
  if(trainingDistance()>5.2)return;
  const a=gate(t,.31,.43,.78,.96);
  if(a)for(const s of [-1,1]){
   const p=joint(s<0?'FLPaw':'FRPaw',0,0,.11);
   for(let i=0;i<star+1;i++){
    const pts=curve(k=>{
     const back=w.leapCurve(t-.23*k);
     return [p[0]+s*(.17+.083*i)*sin(pi*k),p[1]*(1-k)+(.39+back.y)*k+.09*i*sin(pi*k),p[2]*(1-k)+(back.z-.41)*k];
    });
    ribbon(pts,.042,'#28dcbd',a*.64);
    ribbon(pts,.013,'#caffea',a*.88);
   }
  }
  if(t>=.82)sparks(f,joint('Root',0,-.36,.40),(t-.82)/.40,'#8de4cb',.72,7);
 });
 fx.register('mavka',f=>{
  const {t,clip,star,ribbon,glow,joint,source}=f;
  if(clip==='attack'){
   const variant=((attackIndex-1)%3+3)%3,release=[.43,.54,.48][variant];
   const p=joint(variant===1?'PalmL':'PalmR',0,-.04,.025);
   glint(f,p,.31,'#b7fc79',gate(t,release-.23,release-.06,release,release+.09));
   const trail=source.find(c=>c.kind==='ribbon'&&c.w===.085);
   if(trail&&t>=release&&t<release+.38){
    const end=trail.pts.at(-1),a=sin(pi*(t-release)/.38);
    for(let i=0;i<star+2;i++){
     const angle=i*turn/(star+2)+t*8;
     ribbon(curve(k=>add(end,.22*cos(angle)*sin(pi*k),.22*sin(angle)*sin(pi*k),-.40*k)),.03,'#e3ff8e',.86*a);
    }
   }
   const h=window.mavkaQA.contact();
   if(h)sparks(f,h.point,(t-h.time)/.43,'#c9ff81',.59,29);
  }
  if(clip!=='cast')return;
  // Pollen follows the exact butterfly spline. Only the actual heal event opens a blossom.
  const path=source.find(c=>c.healScope==='flight'&&c.kind==='ribbon');
  if(path)for(let i=0;i<4+star;i++){
   const u=(i+1)/(5+star),p=path.pts[Math.floor(u*(path.pts.length-1))];
   glow(add(p,.13*sin(i*3+t*6),.11*cos(i+t*7),0),.044+u*.026,'#ffed91',.72*u);
  }
  const [e]=window.mavkaQA.events(t);
  if(!e)return;
  const u=(t-e.arrive)/.95;
  if(u<0||u>=1)return;
  const a=gate(u,0,.13,.48,1),count=3+star;
  for(let i=0;i<count;i++){
   const angle=i*turn/count+.66*u,r=.26+.26*smooth(u*2);
   const pts=curve(k=>{
    const h=angle+.41*sin(turn*k),d=r*(.48+.65*sin(pi*k));
    return [e.x+cos(h)*d,.14+.62*u+(.48+.19*(i%2))*sin(pi*k),e.z+sin(h)*d];
   },16);
   ribbon(pts,.063,'#4ad77b',.58*a);
   ribbon(pts,.018,'#e6ffa6',.89*a);
   glow(pts[8],.087,'#ffd768',.85*a);
  }
 });
 fx.register('domovyk',f=>{
  const {t,duration,clip,joint,ribbon,glow,star}=f,u=t/duration;
  if(clip==='attack'){
   edge(f,'Staff',k=>[0,0,.14+.41*k],(u-.15)/.53,'#ffb03d','#fff6cb');
   const a=gate(u,.23,.43,.5,.70),p=joint('Staff',0,0,.55);
   if(a)for(let i=0;i<2+star;i++){
    const h=i*turn/(star+2)+t*9;
    ribbon(curve(k=>add(p,.24*k*cos(h+k),.22*k*sin(h+k),-.40*k)),.032,'#ffc252',.82*a);
   }
  }
  if(clip!=='cast')return;
  const a=gate(u,.17,.42,.71,.99);
  if(!a)return;
  // Each pair of woven ribs rises from the established ward and interlocks overhead.
  const r=.43+.39*smooth((u-.34)/.16),height=1.01+1.04*smooth((u-.25)/.29),n=3+star;
  for(let i=0;i<n;i++)for(const s of [-1,1]){
   const pts=curve(k=>{
    const h=i*turn/n+t*.7+s*pi/n*sin(pi*k),d=r*cos(k*1.43);
    return [cos(h)*d,.085+height*sin(k*1.43),sin(h)*d];
   },16);
   ribbon(pts,.041,s<0?'#ffa23d':'#fff1a7',a*.78);
   if(!f.small||s>0)glow(pts[8],.078,'#ffdc84',.71*a);
  }
  glint(f,[0,height+.06,0],.30,'#ffcf66',a);
 });
 fx.register('mykyta',f=>{
  const {clip,t,duration,ribbon,star,source}=f,u=t/duration,m=window.mykytaQA;
  if(clip!=='attack'&&clip!=='cast')return;
  const p=m.staffTip(),z=trainingDistance();
  if(clip==='attack'){
   glint(f,p,.38,'#daff85',gate(u,.18,.39,.44,.49));
   const core=source.find(c=>c.kind==='glow'&&c.r===.095);
   if(core&&u>=.44&&u<.72){
    const a=sin(pi*(u-.44)/.28);
    for(const s of [-1,1])ribbon(curve(k=>add(core.p,s*(.42+.04*star)*k*k,.19*sin(pi*k),-.43*k)),.041,'#72ffb7',.87*a);
   }
   if(z<=7)sparks(f,[0,1.12,z],(u-.72)/.23,'#bbff6a',.71,31);
   return;
  }
  if(z>7)return;
  const events=m.previewEvents(),spell=m.spellTypes[events[0].spell];
  // Stored magic forms a nested luminous spindle, then divides at each real release.
  for(const event of events.slice(1)){
   const dt=(t-event.time)/duration,a=gate(dt,event.reducedPower?-.08:-.22,-.035,0,.073)*(event.reducedPower?.65:1);
   if(a){
    glint(f,p,.38,spell.core,a);
    for(let i=0;i<3+star;i++){
     const pts=curve(k=>{
      const angle=i*turn/(3+star)+k*2.65+t*7,r=(.36-.18*a)*sin(pi*k);
      return add(p,r*cos(angle),k*.86-.43,r*sin(angle));
     });
     ribbon(pts,.043,i%2?spell.color:'#55ffa7',a*.78);
    }
   }
   if(dt>=.15)sparks(f,[0,1.12,z],(dt-.15)/.105,spell.color,event.reducedPower?.46:.76,44);
  }
 });
 fx.register('emelia',f=>{
  const {t,duration,clip,star,ribbon,glow}=f,u=t/duration,e=window.emeliaQA,z=trainingDistance();
  if(clip==='attack'){
   edge(f,'Saber',k=>[.17*k*k,.036,.16+.729*k],(u-.13)/.55,'#ff6428','#fff197');
   const h=e.meleeContact(z);
   if(h)sparks(f,h.point,(t-h.time)/.43,'#ffb03d',.87,36);
  }
  if(clip!=='cast')return;
  const a=gate(u,.24,.31,.70,.825),scale=1+(star-1)*.075;
  if(a){
   // The smoke column trails behind the moving chimney using historical stove positions.
   const plume=k=>[(-.20+.17*k*sin(t*7-k*5))*scale,1.67*scale+.018*sin((u-k*.12)*48)+.87*k,e.stovePosition(Math.max(.24,u-k*.12),z)-.31*scale-.25*k];
   for(let i=0;i<(f.small?5:9);i++){
    const k=(t*1.72+i/(f.small?5:9))%1;
    glow(plume(k),.20+.34*k,'#594041',.44*sin(pi*k)*a,true);
   }
   for(let i=0;i<star+2;i++){
    const pts=curve(k=>add(plume(k),.15*k*cos(i*2.4+k*5),.09*k*sin(i),.13*k*sin(i*2.4+k*5)));
    ribbon(pts,.026,'#ffaf45',.69*a);
   }
   const depth=e.stovePosition(u,z);
   for(const s of [-1,1])ribbon(curve(k=>[s*(.42*scale+.24*k*k),.075+.13*sin(pi*k),depth+.49*scale-k*(1.06+u)]),.07,'#ffad38',.84*a);
  }
  if(u>=.72)sparks(f,[0,.28,z],(u-.72)/.26,'#ffb83d',1.33,55);
 });
 fx.register('pike',f=>{
  const {clip,t,duration,star,source,ribbon,glow}=f,u=t/duration,p=window.pikeQA,z=trainingDistance();
  if(clip!=='attack'&&clip!=='cast')return;
  const cast=clip==='cast',release=cast?.30:.48;
  glint(f,p.mouth(),.33,'#88faff',gate(u,release-.18,release-.046,release,release+.021));
  const orb=source.find(c=>c.kind==='glow'&&c.r===.105);
  if(orb){
   for(let i=0;i<2+star;i++){
    const h=i*turn/(2+star)+t*6;
    const pts=curve(k=>add(orb.p,.27*cos(h)*sin(pi*k),.27*sin(h)*sin(pi*k),.18-.36*k));
    ribbon(pts,.023,'#bafcff',.82);
   }
  }
  if(z>7.5)return;
  const h=cast?p.chainEvents(z).filter(e=>e.time<=t).at(-1):{point:[0,.99,z],time:duration*.74,index:0};
  if(!h)return;
  const age=(t-h.time)/(duration*(cast?.62/[4,6,8][star-1]:.24));
  if(age<0||age>=1)return;
  // A branched frost rosette crystallises at the most recent chain contact.
  for(let i=0;i<6;i++){
   const angle=i*pi/3+.36*h.index,r=.12+.34*smooth(age*2),a=(1-age)**.8;
   const at=(k,off)=>add(h.point,r*(cos(angle)*k-sin(angle)*off),r*(sin(angle)*k+cos(angle)*off),-.16-.15*k);
   ribbon([at(.16,0),at(.57,0),at(1,0)],.033,'#c1faff',a);
   ribbon([at(.78,-.20),at(.57,0),at(.78,.20)],.022,'#7ae7ff',a*.92);
   if(!f.small)glow(at(1,0),.065,'#efffff',a*.86);
  }
 });
 fx.register('ivan',f=>{
  const {clip,t,duration,star,joint,ribbon,glow}=f,u=t/duration,hero=window.ivanQA;
  if(clip==='attack'){
   edge(f,'Club',k=>[0,0,.32+.73*k],(u-.14)/.65,'#ff7021','#ffe992');
   const h=hero.meleeContact(trainingDistance());
   if(h)sparks(f,h.point,(t-h.time)/.46,'#ffb342',1.02,82);
  }
  if(clip!=='cast')return;
  const palm=joint('HandL',0,-.02,.10);
  for(const q of hero.impacts())glint(f,palm,.30,'#ffb244',gate(t-q*duration,-.23,-.064,-.018,.07));
  // The detonation remains instantaneous. High-pressure curls fold outwards below the stun glyphs.
  const e=hero.events().filter(x=>x.time<=t).at(-1);
  if(!e)return;
  const v=(t-e.time)/.47;
  if(v>=1)return;
  const a=gate(v,0,.09,.38,1),power=1+.09*(star-1);
  for(let i=0;i<4+star;i++){
   const h=i*turn/(4+star)+e.index*.9;
   const pts=curve(k=>{
    const r=(.24+.88*smooth(v*1.6)+.28*sin(k*pi))*power,th=h+.47*k-.23*v;
    return [e.point[0]+cos(th)*r,.07+(.43+.66*v)*sin(k*pi*.74)+.13*k,e.point[2]+sin(th)*r];
   });
   ribbon(pts,.11,'#eb4112',.50*a);
   ribbon(pts,.032,'#ffdc75',.93*a);
   glow(pts[9],.12,'#ff9b27',.72*a);
  }
 });
})();

/* FORGE_SECONDARY_MOTION_V1 — analytic overlap, sampled before clip blending. */
;(function installSecondaryMotion(){
 'use strict';
 const base=forgeRawPose;
 // A compact pulse has zero velocity at both ends, including after a seek.
 function pulse(offset,width){
  return Math.abs(offset)<width?.5+.5*Math.cos(Math.PI*offset/width):0;
 }
 function flick(offset,width){
  return pulse(offset,width)-.44*pulse(offset-width*1.25,width*.78)+.14*pulse(offset-width*2.35,width*.6);
 }
 // Rebuild only the named decorative joints, parent first. Keep the original
 // pose, ground correction, IK matrices and all VFX sockets intact.
 function bend(name,x,y,z){
  const i=viewer.jidx[name],j=viewer.J[i],p=viewer.pose[i];
  const q=mvQeuler(p.r[0]+x,p.r[1]+y,p.r[2]+z);
  viewer.W[i]=mvMul(viewer.W[j.pi],mvTRS(j.t.map((a,k)=>a+p.t[k]),q));
 }
 function hare(t,cast){
  // The afterimage is sampled at .229, just before takeoff.
  if(cast&&(t<=.23||(training.enabled&&trainingDistance()>9)))return;
  for(const side of ['L','R']){
   const sign=side==='L'?1:-1,lag=sign===1?0:.026;
   if(cast){
    const land=flick(t-.855-lag,.105);
    bend('Ear'+side,-8*pulse(t-.385,.148)-12*land,0,-sign*8*land);
    bend('EarTip'+side,21*flick(t-.896-lag,.11),0,-sign*10*land);
   }else{
    const snap=pulse(t-.326-lag,.125)-pulse(t-.536-lag,.126);
    bend('Ear'+side,-10*Math.abs(snap),0,11*snap);
    bend('EarTip'+side,0,0,15*(pulse(t-.37-lag,.115)-pulse(t-.57-lag,.11)));
   }
  }
  if(cast) bend('ScarfTip',-23*flick(t-.83,.155),17*flick(t-.64,.19),0);
  else bend('ScarfTip',0,33*(pulse(t-.366,.15)-pulse(t-.575,.135)),0);
 }
 function fox(t,cast){
  const direction=star===3&&attackIndex%3===2?-1:1;
  const wave=offset=>cast?flick(t-.72-offset,.195)-.86*flick(t-3.22-offset,.215):
   direction*(flick(t-.49-offset,.14)-.54*pulse(t-.265-offset,.14));
  const tail=['Tail2','Tail3','Tail4','TailTip'];
  for(let i=0;i<tail.length;i++){
   const s=wave(.043*i);
   bend(tail[i],cast?4*s:0,(7+i)*s,0);
  }
  bend('LEar',-18*wave(.022),0,-5*wave(.022));
  bend('REar',-15*wave(.062),0,6*wave(.062));
 }
 function kotsky(t,cast){
  const v=((attackIndex-1)%4+4)%4;
  const beat=cast?.73:[.47,.52,.43,.54][v]*1.05;
  const dt=t-beat,turn=cast?.4:v===1?-1:v===2?.18:1;
  const lift=cast?1.2:v===2?1.25:1;
  for(const [i,name] of ['Cape','CapeMid','CapeEnd'].entries()){
   const snap=flick(dt-.012-.058*i,.118);
   bend(name,(5+2*i)*lift*snap,turn*7*snap,turn*(3+i)*snap);
  }
  bend('Feather',-15*lift*flick(dt-.056,.125),0,turn*18*flick(dt-.095,.123));
 }
 forgeRawPose=function(t){
  base(t);
  if(clip!=='attack'&&clip!=='cast')return;
  // Native quadruped/thread-runner rigs own their secondary motion; no legacy scarf.
  if(id==='hare'&&viewer.jidx.ScarfTip!==undefined)hare(t,clip==='cast');
  else if(id==='fox')fox(t,clip==='cast');
  else if(id==='kotsky')kotsky(t,clip==='cast');
 };
})();


/* SIVKA_NATIVE_V4_1 — equine anatomy, planted gallop, target charge and Greater Bash. */
(function installSivka(){
'use strict';
const H='sivka';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},ice='#65cfff',white='#eafaff',steel='#626f89',gold='#bb9257',hide='#777e91',shade='#50586e',mane='#c9d6e5',dark='#30394d';
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},pi=Math.PI,tau=2*pi;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1));
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function oval(j,c,r,ny,nx,paint){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k<.09)continue;let z=r[2]*Math.sqrt(k);B(j,[c[0]+xx,c[1]+yy,c[2]],[dx+.003,dy+.003,z*2+.003],paint(xx,yy,x,y))}}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.08,0]);
oval('Body',[0,.12,-.05],[.37,.37,.79],13,13,(x,y,i,k)=>y<-.18?shade:y>.21?'#929bac':Math.abs(x)>.24?'#808a9c':hide);
oval('Body',[0,.07,-.52],[.39,.38,.38],10,11,(x,y)=>y<-.16?shade:y>.19?'#8a94a5':hide);
oval('Body',[0,.10,.53],[.34,.40,.34],10,11,(x,y)=>y<-.16?shade:y>.20?'#929bac':hide);
J('Neck','Body',[0,.28,.48]);
for(let i=0;i<12;i++){let f=i/11;oval('Neck',[0,.035+i*.049,.025+.235*f],[.255-.105*f,.045,.244-.085*f],2,9,(x,y)=>y<0?hide:'#9099a9');}
for(const d of [-1,1])for(let i=0;i<6;i++)B('Neck',[d*(.187-.014*i),.08+i*.076,.115+i*.035],[.045,.085,.12],i<3?'#7c879b':'#9da8b9');
J('Head','Neck',[0,.56,.27]);oval('Head',[0,.065,.09],[.23,.27,.25],11,11,(x,y)=>y<-.12?shade:y>.13?'#bbc5d2':'#a5adba');
for(let i=0;i<6;i++){let f=i/5;B('Head',[0,.025-.20*f,.19+.28*f],[.35-.075*f,.18-.035*f,.12],i>3?'#81899a':'#a9b0bd')}
B('Head',[0,-.196,.49],[.285,.14,.12],shade);B('Head',[0,-.265,.43],[.24,.045,.18],dark);
for(const d of [-1,1]){
 let k=d<0?'L':'R';
 J('Ear'+k,'Head',[d*.135,.28,.025]);B('Ear'+k,[0,.09,0],[.104,.19,.10],hide);B('Ear'+k,[d*.014,.20,-.012],[.07,.08,.07],mane);B('Ear'+k,[0,.105,.055],[.052,.13,.019],shade);
 B('Head',[d*.217,.105,.135],[.055,.102,.127],dark);B('Head',[d*.25,.105,.148],[.028,.065,.079],ice,[1,3],.65);B('Head',[d*.266,.119,.155],[.012,.025,.038],white,[1,3],.65);
 B('Head',[d*.12,-.175,.549],[.058,.047,.016],dark);B('Head',[d*.18,-.075,.34],[.041,.066,.24],gold,[2,3]);B('Head',[d*.19,.01,.23],[.044,.24,.055],steel,[2,3]);
 for(let i=0;i<5;i++)B('Head',[d*(.08+i*.023),.29-i*.033,.07+i*.04],[.08,.12,.12],i%2?mane:white);
}
// MANE_ANCHORED_V41: roots follow the actual dorsal profile of the neck.
const maneRoots=[];
for(let i=0;i<7;i++){
 const f=1-i/6,y=.055+.50*f,zBack=-.219+.32*f;
 // Fixed continuous crest penetrates the neck shell; animated locks pivot inside it.
 const z=zBack+.055,n='Mane'+i;J(n,'Neck',[0,y,z]);maneRoots.push({name:n,y,z,zBack});
 B('Neck',[0,y,zBack+.017],[.18,.118,.165],'#a4b4c9');
 B('Neck',[0,y+.014,zBack-.034],[.15,.114,.10],mane);
 B(n,[0,0,-.013],[.176,.108,.13],mane);
 for(let k=0;k<5;k++){const v=k/4,d=i%2?1:-1;
  B(n,[d*.032*v,-.018-.084*v,-.045-.052*k],[.18-.085*v,.102-.035*v,.098],k===4?'#88bfe8':k%2?white:mane);
  B(n,[-d*(.052+.035*v),-.02-.065*v,-.045-.047*k],[.079-.025*v,.075-.025*v,.095],k%2?'#b2c2d7':'#d7e3ef');
  if(k>1)B(n,[d*.045,-.025-.068*v,-.065-.05*k],[.047,.048,.075],ice,[3,3],.3);
 }
}
// Head-bound poll and forelock. Their bases overlap the skull and neck crest even
// during the head's independent nod; no separate floating cap above the joint.
for(let i=0;i<6;i++){
 const f=i/5,y=.025+.205*f,z=-.075-.035*Math.sin(pi*f);
 B('Head',[0,y,z],[.17-.025*f,.075,.15],i%2?mane:'#a4b4c9');
 B('Head',[0,y+.013,z-.057],[.13,.070,.09],i%2?white:mane);
}
for(const d of [-1,1])for(let i=0;i<4;i++){let f=i/3;B('Head',[d*(.055+.022*f),.23-.05*f,.02+.11*f],[.083,.095-.02*f,.13],i%2?mane:white);}
J('Tail0','Body',[0,.25,-.76]);for(let i=0;i<5;i++){if(i)J('Tail'+i,'Tail'+(i-1),[0,-.13,-.15]);B('Tail'+i,[0,-.07,-.075],[.22-.02*i,.19,.21],i%2?mane:'#a6bad2');B('Tail'+i,[0,-.05,-.13],[.12,.10,.13],white,[2,3]);B('Tail'+i,[0,-.09,-.13],[.08,.07,.10],ice,[3,3],.45)}
const legs=[];
for(const fore of [true,false])for(const d of [-1,1]){
 const k=(fore?'F':'H')+(d<0?'L':'R'),z=fore?.54:-.54;
 J(k+'Upper','Body',[d*.245,-.10,z]);J(k+'Lower',k+'Upper',[0,-.47,0]);J(k+'Hoof',k+'Lower',[0,-.43,0]);legs.push({k,d,z,fore,phase:fore?(d<0?.05:.23):(d<0?.62:.80)});
 for(let i=0;i<5;i++){let f=i/4;B(k+'Upper',[0,-.047-.093*i,0],[.29-.13*f,.12,.30-.14*f],i%2?hide:shade)}
 for(let i=0;i<5;i++){let f=i/4;B(k+'Lower',[0,-.042-.084*i,0],[.16-.045*f,.105,.16-.025*f],i%2?hide:shade)}
 B(k+'Hoof',[0,-.055,.035],[.19,.13,.24],dark);B(k+'Hoof',[0,-.006,.035],[.20,.042,.25],steel,[2,3]);B(k+'Hoof',[0,-.075,.151],[.16,.045,.022],ice,[3,3],.55);
 B(k+'Upper',[d*.10,-.08,0],[.08,.22,.21],steel,[2,3]);B(k+'Upper',[d*.15,-.08,0],[.026,.17,.15],gold,[3,3]);
}
// Breastplate: stepped edge bands and separate side barding; no saddle or rider.
for(let i=0;i<7;i++){let x=(i-3)*.094,y=.17-.043*Math.abs(i-3);B('Body',[x,y,.80-.025*Math.abs(i-3)],[.108,.22,.09],steel);B('Body',[x,y+.113,.85-.025*Math.abs(i-3)],[.108,.045,.05],gold)}
B('Body',[0,.16,.87],[.15,.17,.08],gold);B('Body',[0,.16,.92],[.075,.10,.026],ice,[2,3],.65);
for(const d of [-1,1])for(let i=0;i<6;i++){let z=.39-i*.15;B('Body',[d*.36,.20-.013*i,z],[.095,.26,.17],steel,[2,3]);B('Body',[d*.415,.32-.013*i,z],[.035,.035,.16],gold,[2,3]);B('Body',[d*.414,.14-.013*i,z],[.028,.045,.045],gold,[3,3]);if(i%2===0)B('Body',[d*.42,.23,z],[.025,.075,.055],ice,[3,3],.45)}
// Fine silhouette and material changes, authored as physical model geometry.
for(const d of [-1,1]){
 for(let i=0;i<7;i++){let f=i/6;B('Head',[d*(.145-.033*f),-.07-.10*f,.24+.25*f],[.057,.069,.056],i>4?'#778398':'#b8c2ce');}
 B('Head',[d*.20,.177,.14],[.065,.044,.14],'#768398');
 B('Head',[d*.135,-.205,.54],[.048,.025,.025],'#454f60');
 for(let i=0;i<7;i++){
  const z=.40-i*.14,yy=.22-.009*i;
  B('Body',[d*.40,yy,z],[.07,.20,.13],'#414f68',[2,3]);
  B('Body',[d*.447,yy+.065,z],[.025,.036,.13],'#e2bc7e',[2,3]);
  B('Body',[d*.449,yy-.075,z],[.025,.028,.13],'#877044',[2,3]);
  B('Body',[d*.464,yy,z],[.024,.047,.045],i%2?'#a6d9fc':gold,[3,3],i%2?.40:0);
 }
 for(let i=0;i<5;i++){let x=d*(.07+i*.052);B('Body',[x,.16+.018*i,.91-.026*i],[.061,.12,.065],'#d2ad70',[3,3]);B('Body',[x,.16+.018*i,.954-.026*i],[.025,.064,.023],ice,[3,3],.60)}
}
// Secondary mane locks are integrated with the anchored crest above.
for(let i=0;i<5;i++)for(let d of [-1,1]){B('Tail'+i,[d*(.076-.009*i),-.04,-.10],[.075,.15,.19],i%2?'#c8d7e8':'#91a7c3');B('Tail'+i,[d*.048,-.075,-.15],[.043,.08,.12],ice,[3,3],.25)}
for(const l of legs){
 const j=l.k+'Hoof';B(j,[0,-.061,.055],[.218,.108,.248],'#364254');B(j,[0,-.10,.055],[.208,.040,.244],'#232d40');B(j,[0,-.021,.067],[.20,.045,.24],'#9da8b7',[2,3]);
 for(let d of [-1,1]){B(j,[d*.103,-.042,.05],[.024,.067,.185],steel,[2,3]);B(j,[d*.11,-.043,.11],[.019,.043,.09],ice,[3,3],.65);}
 B(l.k+'Lower',[0,-.345,.015],[.145,.125,.14],'#a0a9ba');B(l.k+'Upper',[0,-.40,0],[.155,.10,.155],'#8792a4');
}
const data={name:'Сивка-Бурка',no:25,price:2,role:'melee',class:'Звір / Громила',origin:'Чарівні помічники',hp:[760,1368,2462],atk:[48,86,155],range:1,as:.85,move:2.4,mana:100,colors:[hide,mane,steel,gold,ice],q:'Сивка, вперед!',qt:'Charge: розгін до дальньої цілі, гарантований Greater Bash при контакті. На ★2 збиває також ворогів на шляху.',p:'Копита · Greater Bash',pt:'17% шанс удару з додатковою шкодою від швидкості, відкиданням і оглушенням. У кузні кожна третя варіація демонструє баш; числа попередні.',e2:'Бронювання боків; розгін збиває ворогів на шляху.',e3:'Спектральне спорядження; при добиванні повторний розгін один раз.',notes:'V4 · розрив простору: силовий старт, прискорення, асиметричний галоп, різке гальмування, світні розломи в світових координатах, три окремі копитні хореографії та шлейфи фактичної траєкторії. Попередній баланс; бойовий стенд.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#19273b"/><text x="320" y="180" fill="#a5e5ff" text-anchor="middle" font-size="36">Сивка-Бурка</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.1.0',name:data.name,archetype:'Spirit Breaker',deathEffect:'voxel_fracture_v1',skills:{q:{id:'charge',maxRange:9,stun:1.2,knockback:.55,pathBashRank:2,repeatOnKillRank:3,maxRepeats:1},p:{id:'greater_bash',chance:.17,speedDamage:[.20,.30,.40]}}}};
let kill=false;const ds={idle:3,walk:.85,attack:1.30,cast:2.25,hit:.56,stun:1.5,knock:.95,jump:1.1,victory:2.6,death:2};
const dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?8.1:training.preset==='near'?1.65:clip==='cast'?5.4:1.65;
const repeat=()=>star===3&&kill&&dist()<=7.3;
const D=()=>clip==='cast'?ds.cast+(repeat()?1.35:0):ds[clip]||1.2;
const V=()=>((attackIndex||0)%3+3)%3;
const valid=()=>dist()<=9, goal=()=>Math.max(0,Math.min(9,dist())-1.42);
// Integral of a continuous velocity curve: slow launch, steep acceleration, short braking.
function progress(x){x=C(x);const a=.70,b=.90,total=.5*a+(b-a)*.85+(1-b)*.35; if(x<=a)return .5*a*(x/a)**2/total; if(x<=b){let u=(x-a)/(b-a);return (.5*a+(b-a)*(u-.15*u*u))/total;}let u=(x-b)/(1-b);return (.5*a+(b-a)*.85+(1-b)*.7*(u-.5*u*u))/total;}
const run=(t)=>{if(!valid())return 0;let z=goal()*progress((t-.35)/1.02);if(repeat())z+=1.55*progress((t-1.82)/.84);return z};
const velocity=t=>(run(t+.006)-run(t-.006))/.012;
const pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const chargeBody=t=>{let speed=Math.min(1,velocity(t)/Math.max(1,goal()*1.5)),prepare=S((t-.04)/.22)*(1-S((t-.26)/.11)),stop=pulse(t,1.39,.105)+(repeat()?pulse(t,2.68,.105):0),launch=pulse(t,.40,.10)+(repeat()?pulse(t,1.89,.10):0);return {speed,prepare,stop,launch};};
function events(){if(!valid())return [];const z=dist(),out=[];if(star>=2&&z>3)for(const f of [.40,.71]){let u=.0;while(u<1&&progress(u)<f)u+=.002;out.push({time:.35+1.02*u,point:[0,.85,goal()*f+1.42],type:'pathBash'})}out.push({time:1.37,point:[0,.85,z],type:'chargeBash',stunUntil:2.57});if(repeat())out.push({time:2.66,point:[0,.85,z+1.55],type:'repeatBash',stunUntil:3.86});return out}
const strikeTimes=[.53,.61,.72],strikeNames=['ЛІВЕ КОПИТО','ПРАВЕ КОПИТО','ПОДВІЙНИЙ УДАР'];
const activeHooves=()=>V()===0?['FLHoof']:V()===1?['FRHoof']:['FLHoof','FRHoof'];
const attackPhase=t=>{let v=V(),h=strikeTimes[v],w=v===2?.22:v===1?.18:.14;
 return {wind:S((t-.04)/(h-.25))*(1-S((t-(h-w)) /w)),drive:S((t-(h-w)) /w)*(1-S((t-h-.025)/.23)),recover:S((t-h)/.35), recoil:pulse(t,h+.10,.09),load:pulse(t,h-w-.05,.13)};};
const hoofCache=new Map();
function historicHoof(t,n){const key=[star,V(),dist(),clip,n,Math.round(t*120)].join('/');if(hoofCache.has(key))return hoofCache.get(key);const W=viewer.W,P=viewer.pose;let p;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(Math.max(0,t));p=vfxPoint(viewer.W[viewer.jidx[n]],0,-.055,.15)}finally{viewer.W=W;viewer.pose=P}if(hoofCache.size>1200)hoofCache.clear();hoofCache.set(key,p);return p;}
let contactCache=null;
function contact(){
 if(!training.enabled||!viewer||id!==H)return null;
 const z=dist(),key=[star,V(),z].join('/');if(contactCache?.key===key)return contactCache.hit;
 const W=viewer.W,P=viewer.pose;let hit=null;viewer.W=[];viewer.pose=viewer._emptyPose();
 try{
  let h=strikeTimes[V()];
  for(let i=0;i<=30&&!hit;i++){const t=h-.10+i*.008;pose(t);
   for(const hoof of activeHooves()){
    const m=viewer.W[viewer.jidx[hoof]],p=vfxPoint(m,0,-.055,.15);
    if(Math.abs(p[0])<=.44&&p[1]>=.22&&p[1]<=1.29&&Math.abs(p[2]-z)<=.22){hit={type:V()===2?'greaterBash':'hit',time:t,point:p,hoof};break}
   }
  }
 }finally{viewer.W=W;viewer.pose=P}
 contactCache={key,hit};return hit;
}
function ik(o,target,a,b,pole){let axis=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.004,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(axis,dot(pole,axis)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(axis,along)),mul(p,h)),end:add(o,mul(axis,l))}}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?ds.idle:D())),a=u*tau,W=viewer.W,I=viewer.jidx,P=viewer.pose;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const r=(n,x,y,z)=>P[I[n]].r=[x,y,z];let travel=0,bob=.009*Math.sin(a),pitch=1.5*Math.sin(a),stride=0,phase=u;
 const wind=S((u-.04)/.28)*(1-S((u-.34)/.16)),hit=S((u-.31)/.19)*(1-S((u-.56)/.29));
 if(A==='walk'){stride=.32;bob=.025*Math.cos(2*a);pitch=3*Math.sin(a)}
 if(A==='cast'){travel=run(t);if(valid()){let q=chargeBody(t);stride=.25*q.launch+.76*q.speed;phase=travel/.94+t*.64;bob=-.135*q.prepare+.12*q.launch+.085*q.speed*Math.sin(phase*tau)-.095*q.stop;pitch=12*q.prepare-13*q.launch+18*q.speed-21*q.stop;}}
 if(A==='attack'){const q=attackPhase(t);travel=-.16*q.wind+.55*q.drive-.06*q.recoil;pitch=-(V()===2?42:25)*q.wind+8*q.drive-8*q.recoil;bob=.075*q.wind-.08*q.drive;}
 if(A==='hit'||A==='knock'){pitch=-12*Math.sin(pi*u);travel=-.20*Math.sin(pi*u)}
 if(A==='jump'||A==='victory'){bob=.17*Math.sin(pi*u);pitch=-10*Math.sin(pi*u)}
 if(A==='stun')pitch=3*Math.sin(a*2);
 P[I.Root].t=[0,bob,travel];r('Body',pitch,A==='attack'?(V()===0?-6:V()===1?6:0)*attackPhase(t).wind:0,A==='death'?58*S(u*3):0);r('Neck',A==='cast'&&valid()?24*chargeBody(t).speed-10*chargeBody(t).stop:-pitch*.70+(A==='attack'?-9*attackPhase(t).wind+13*attackPhase(t).drive:0),A==='idle'?4*Math.sin(a):0,0);r('Head',A==='cast'?-.3*pitch:-pitch*.28,0,0);
 for(let i=0;i<7;i++){const weight=.35+.65*i/6;r('Mane'+i,weight*(3*Math.sin((A==='cast'?phase*tau:a)+i*.6)-Math.min(1,stride)*17),weight*3*Math.sin(a-i*.5),0);}
 for(let i=0;i<5;i++)r('Tail'+i,6*Math.sin((A==='cast'?phase*tau:a)-i*.7)-stride*28,9*Math.sin(a-i*.55),0);
 for(let k of ['L','R'])r('Ear'+k,4*Math.sin(a+(k==='L'?0:1.5)),0,0);
 viewer._fk(0);if(A==='death')return;
 for(let l of legs){let f=((phase+l.phase)%1+1)%1,swing=f>.57,k=swing?(f-.57)/.43:f/.57,step=stride*(swing?-.5+S(k):.5-S(k)),lift=swing?Math.sin(pi*S(k))*stride*.54:0;
 if(A==='attack'&&l.fore&&activeHooves().includes(l.k+'Hoof')){const q=attackPhase(t);lift+=(V()===2?.78:.66)*q.wind+(V()===2?.35:V()===1?.62:.43)*q.drive;step-=(V()===1?.32:.22)*q.wind;step+=(V()===2?.54:.58)*q.drive;} if(A==='attack'&&(!l.fore||!activeHooves().includes(l.k+'Hoof'))){step=-travel*.90;} if(A==='cast'&&l.fore&&valid()){let a1=S((t-1.14)/.23)*(1-S((t-1.39)/.22)),a2=repeat()?S((t-2.43)/.23)*(1-S((t-2.68)/.23)):0;let k=Math.max(a1,a2);lift+=.48*k;step+=.37*k;}
 let o=vfxPoint(W[I.Body],l.d*.245,-.10,l.z),target=[l.d*.245,.12+lift+(A==='jump'||A==='victory'?Math.max(0,bob):0),travel+l.z+step],q=ik(o,target,.47,.43,[0,0,l.fore?1:-1]);
 W[I[l.k+'Upper']]=mvTRS(o,mvSwing([0,-1,0],norm(sub(q.mid,o))));
 W[I[l.k+'Lower']]=mvTRS(q.mid,mvSwing([0,-1,0],norm(sub(q.end,q.mid))));
 W[I[l.k+'Hoof']]=mvTRS(q.end,mvQeuler(A==='attack'&&activeHooves().includes(l.k+'Hoof')?-25*attackPhase(t).wind+17*attackPhase(t).drive:swing?22*Math.sin(pi*k)*Math.min(1,stride*2):0,0,0));
 }
 if(!['jump','victory'].includes(A)){let floor=Math.min(...legs.map(l=>W[I[l.k+'Hoof']][13]-.12));for(let m of W)m[13]-=floor;}
}
function scene(){if(!training.enabled&&clip!=='cast')return [];let out=[],z=dist(),targets=clip==='cast'?[...events()]:[];if(!targets.some(e=>e.type==='chargeBash'))targets.push({point:[0,.85,z],time:Infinity});if(clip==='attack'&&contact())targets=[{...contact(),point:[0,.85,z]}];
 const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});
 for(const e of targets){let dt=clock-e.time,land=dt>=0,dead=kill&&repeat()&&e.type==='chargeBash'&&dt>.2;if(dead)continue;let zz=e.point[2]+(land? (e.type==='hit'?.065:.48)*S(dt/.20):0),x=0;box([x,.055,zz],[.42,.11,.44],'#394550');box([x,.44,zz],[.13,.68,.15],'#766650');box([x,.92,zz],[.40,.53,.30],land?'#689aba':'#9e7659');box([x,1.32,zz],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([d*.30,.92,zz],[.18,.39,.22],'#81634e');box([x,1.55,zz],[.44,.04,.05],'#35434a');box([land?-.10:0,1.555,zz],[land?.24:.44,.044,.052],'#b75756')}
 return out;
}
const path=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
window.forgeVfxV2.register(H,f=>{
 const {t,clip,star,joint,ribbon,glow,ground,small}=f;
 const impact=(p,age,bash)=>{
  const life=bash?.66:.43,u=age/life;if(u<0||u>=1)return;const a=(1-u)**1.4,power=(bash?1.35:1)*(1+.08*(star-1)),r=(.10+1.12*S(u))*power,hot=Math.exp(-(((u-.065)/.12)**2));
  glow(p,.52*power,ice,.84*a);glow(p,.21*power,white,hot);glow([p[0],.07,p[2]],.49*power,'#61a9e3',.44*a);
  ground([p[0],.042,p[2]],r,r*.83,'#4e9ddb',.27*a);
  for(let n=0;n<2;n++){const rr=r*(1-n*.25);ribbon(path(k=>[p[0]+rr*Math.cos(k*tau),.052+n*.023,p[2]+rr*.83*Math.sin(k*tau)],40),(.10-n*.055)*power*a,n?white:ice,a*.82);}
  for(let i=0;i<(small?3:6);i++){let h=i*2.39996+.4,rad=r*(.44+.12*(i%3));const at=k=>[p[0]+Math.cos(h)*rad*k,.075+Math.max(0,p[1]-.08)*(1-k)+power*.43*Math.sin(pi*k)*u,p[2]+Math.sin(h)*rad*k];let pts=path(at,12);ribbon(pts,.055*power*a,'#438dff',a*.7);ribbon(pts,.018*power*a,white,a*.93);glow(at(1),.065*power,white,a*.65);}
  for(let i=0;i<(small?2:4);i++){let h=i*2.4;glow([p[0]+Math.cos(h)*r*.58,.10+.30*u,p[2]+Math.sin(h)*r*.58],.18+.23*u,'#8195a8',.22*Math.sin(pi*u),true);}
 };
 const stun=(p,age,duration)=>{if(age<0||age>=duration)return;let a=Math.min(1,(duration-age)/.18),z=p[2]+.48*S(age/.20);for(let i=0;i<(small?2:3);i++){let h=t*5+i*tau/3,x=.25*Math.cos(h),y=1.69+.065*Math.sin(h*2);glow([x,y,z+.25*Math.sin(h)],.074,white,.85*a);ribbon(path(k=>[.25*Math.cos(h-.65*k),y-.04*k,z+.25*Math.sin(h-.65*k)],8),.025,ice,.72*a);}};
 if(clip==='attack'){const h=contact(),time=strikeTimes[V()],q=attackPhase(t),a=q.wind*.35+q.drive*.9;
  if(h){impact(h.point,t-h.time,h.type==='greaterBash');if(h.type==='greaterBash')stun([0,.85,dist()],t-h.time,1.2)}
  if(a>.015&&t<time+.19)for(const hoof of activeHooves()){const p=joint(hoof,0,-.055,.15);glow(p,.31,ice,.70*a);glow(p,.11,white,.9*a);const pts=path(k=>historicHoof(t-.19*k,hoof),small?9:15);ribbon(pts,.24,'#4527a8',.52*a);ribbon(pts,.13,'#4c9ffa',.83*a);ribbon(pts,.035,white,.98*a);}
  return;
 }
 if(clip!=='cast'||!valid())return;
 // Rifts persist at their world-space crossing coordinates; they never track the horse.
 const rift=(center,age,power,seed)=>{let u=age/.78;if(u<0||u>=1)return;let alpha=S(u*9)*(1-S((u-.38)/.62)),open=(.10+.52*S(u*5))*power;
  const seam=k=>[center[0]+(.07*Math.sin(k*17+seed)+.12*Math.sin(k*7+seed))*Math.sin(pi*k)*power,Math.max(.05,center[1]+(k-.5)*1.95*power),center[2]+.12*Math.sin(k*10+seed)*power];
  const core=path(seam,20);ribbon(core,.26*open,'#22204e',alpha*.88,true);ribbon(core,.075*power,'#79abff',alpha*.84);ribbon(core,.024*power,white,alpha*.94);
  for(const d of [-1,1]){const edge=path(k=>{let q=seam(k);q[0]+=d*open*Math.sin(pi*k)**.85; q[2]-=.16*Math.sin(pi*k);return q},20);ribbon(edge,.095*power,'#7355ee',alpha*.64);ribbon(edge,.023*power,'#b4eaff',alpha*.91);}
  if(!small){for(let j=0;j<2;j++){let k=.25+j*.45,q=seam(k),d=j?1:-1;const pts=path(v=>[q[0]+d*v*open*1.35,q[1]+v*.28+.065*Math.sin(v*18),q[2]-.18*v],8);ribbon(pts,.022,'#8dcfff',alpha*.8);}}
 };
 const recent=events().filter(e=>e.time<=t),latest=recent.at(-1);
 if(latest){const age=t-latest.time;impact(latest.point,age,true);stun(latest.point,age,1.2);
  if(latest.type!=='pathBash')rift([0,1.0,latest.point[2]-.32],age,1.12+(star-1)*.08,9);
 }
 const q=chargeBody(t),a=Math.max(q.speed,q.launch*.8,q.prepare*.55);if(a<.012&&t<.12)return;
 // Detached vertical shears at the launch and successive points across the path.
 const stages=[.35,.67,.91,1.12,...(repeat()?[1.82,2.17,2.40]:[])];
 for(let j=stages.length-1,count=0;j>=0&&count<(small?1:2);j--){let age=t-stages[j];if(age<0||age>=.78)continue;rift([0,1.02,run(stages[j])+.76],age,j===0?1:.80,j*2.7);count++;}
 if(a<.02)return;
 const speed=q.speed,body=joint('Body',0,.12,.82),span=.65+1.9*speed;
 // Two forward pressure blades frame the silhouette, the white-hot cores collapse behind.
 for(const d of [-1,1]){const pts=path(k=>[body[0]+d*(.13+.70*Math.sin(k*pi*.65)),Math.max(.055,body[1]+.38*Math.sin(pi*k)-.62*k),body[2]+.27-span*k],24);ribbon(pts,.27,'#4634b9',a*.47);ribbon(pts,.115,'#64baff',a*.83);ribbon(pts,.027,white,a*.95);}
 for(const d of [-1,1]){const p=joint('Neck',d*.14,.38,-.13),pts=path(k=>[p[0]+d*(.12+.32*k)*Math.sin(pi*k*.8),Math.max(.05,p[1]-.30*k+.10*Math.sin(k*9-t*22)*k),p[2]-.48*k-(run(t)-run(Math.max(0,t-.28*k)))],20);ribbon(pts,.18,'#6846da',a*.48);ribbon(pts,.045,white,a*.89);}
 if(speed>.10)for(const l of legs){const p=joint(l.k+'Hoof');const pts=path(k=>historicHoof(t-.11*k,l.k+'Hoof'),small?6:9);ribbon(pts,.084,'#6fceff',a*.77);}
 glow(body,.42+.23*speed,ice,a*.6);
 if(!small)for(let j=0;j<3;j++){let age=(t*.9+j*.27)%1,z=run(Math.max(0,t-.22*age))-.55;glow([.35*Math.sin(j*2.4),.10+.16*age,z],.20+.28*age,'#687a9e',a*.26*Math.sin(pi*age),true);}

});
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();return training.contact=clip==='attack'?contact():training.enabled&&clip==='cast'&&valid()?{type:'hit',time:1.37,point:[0,.85,dist()]}:null};
const toggle=document.createElement('label'),check=document.createElement('input');check.type='checkbox';toggle.append(check,document.createTextNode(' ★3: добивання → повтор'));toggle.hidden=true;$('#trainingStatus').parentElement.append(toggle);check.onchange=()=>{kill=check.checked;if(clip==='cast')setClip('cast');syncTraining()};
const prevS=syncTraining;syncTraining=function(){toggle.hidden=id!==H||star!==3;if(id!==H)return prevS();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';el.textContent=clip==='cast'?(!valid()?'ПОЗА ДАЛЬНІСТЮ':clock<.35?'ПІДГОТОВКА':clock<1.37?'РОЗГІН':repeat()&&clock>1.82&&clock<2.66?'ПОВТОРНИЙ РОЗГІН':'GREATER BASH · '+events().filter(e=>e.time<=clock).length):clip==='attack'?(strikeNames[V()]+' · '+(contact()?(clock>=contact().time?(V()===2?'GREATER BASH':'КОНТАКТ'):'ЗАМАХ'):'ПОЗА ДАЛЬНІСТЮ')):'СИВКА-БУРКА';el.style.color=ice;trainingContact()};
const prevCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.12,clip==='cast'?Math.min(dist(),9)*.46+(repeat()?.5:0):training.enabled?dist()*.16:0];viewer.dist=(clip==='cast'?5.9+Math.min(dist(),9)*.65:5.5)*Math.max(1,.95/(rect.width/Math.max(1,rect.height)));}return prevCam(dt)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();let a=document.querySelector('[data-id="sivka"] .avatar');if(a)a.textContent='СБ'};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.sivkaQA={model:MODELS[H],pose,scene,events,contact,activeHooves,strikeTimes,attackPhase,maneRoots,duration:D,run,velocity,ik,setKill:v=>{kill=!!v;check.checked=kill}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


/* SNIGURONKA_NATIVE_V6 — frost breath, woven winter coats and a breakable ice ward. */
(function installSnigur(){
'use strict';
const H='snigur';
if(MODELS[H])return;
const data={
 name:'Снігуронька',no:26,price:2,role:'ranged',class:'Чаклун / Містик',origin:'Зачаровані',hp:[460,828,1490],atk:[38,68,123],range:4,as:.85,move:1.75,mana:85,
 colors:['#124b61','#1a326c','#eaf7ff','#91e9ff','#ae2945'],
 q:'Крижаний подих',qt:'Заморожує ворогів навколо себе.',
 p:'Морозна аура',pt:'Сповільнює атаки ворогів поблизу. На ★2 сповільнення посилюється, на ★3 зростає радіус аури.',
 e2:'Захищає себе крижаним щитом.',e3:'Коли щит розбивається, нападник замерзає.',
 notes:'V6 · Морозна аура показана окремою дією. Від ★2 крижаний щит з’являється після подиху. Розбиття можна вимкнути. Бойові числа попередні.'
};
const {joints,parts,baseEuler}=buildSnowModel();
info[H]=data;
MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'6.0.0',name:data.name,archetype:'Crystal Maiden',deathEffect:'voxel_fracture_v1',skills:{q:{id:'frost_breath',radius:2.8,freezeSeconds:1.6,shieldRank:2,shieldBreakFreezeRank:3},p:{id:'frost_aura',attackSlow:[.10,.15,.20],radius:[2.4,2.4,3.0]}}}};

const {q:breathSpec}=MODELS[H].meta.skills;
const freezeAt=1.1,freezeEnd=freezeAt+breathSpec.freezeSeconds,breakAt=2.14;
let shieldBreak=true;
const targets=()=>!hasTargets()?[]:(clip==='cast'?castAngles:[0]).map(angle=>{
 const [x,,z]=target(angle,dist());return [x,z];
});
function frozen(p,t){
 return clip==='cast'&&((Math.hypot(...p)<=breathSpec.radius+1e-8&&t>=freezeAt&&t<freezeEnd)||
  (star===3&&shieldBreak&&p[0]===0&&t>=breakAt&&t<breakAt+1.25));
}
function attackFlight(t){
 const origin=releasePoint(),dest=attackEnd(),v=(attackIndex||0)%3,rel=.57,end=.99;
 const close=smooth((3.1-dest[2])/1.55),u=C((t-rel)/(end-rel));
 const arc=k=>{
  const h=Math.sin(Math.PI*k),p=origin.map((x,j)=>x+(dest[j]-x)*k);
  p[0]+=h*(v===1?-.30:.33);
  p[1]+=h*([.24,.32,.53][v]+.37*close);
  p[2]-=.48*close*h;
  return p;
 };
 const prev=arc(C(u-.01)),f=arc(C(u+.01)).map((x,i)=>x-prev[i]);
 return {rel,end,v,valid:hasTargets()&&dist()<=data.range,origin,dest,u,arc,p:arc(u),f};
}
const lengths={idle:3.4,walk:1.04,attack:1.65,cast:3.75,passive:2.2,hit:1.7,stun:1.6,knock:1.1,jump:1.22,victory:3.15,death:2};
const D=()=>lengths[clip]||lengths.idle;
const C=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=C(v);return v*v*(3-2*v)};
const tau=Math.PI*2,rad=180/Math.PI;
const dist=()=>training.preset==='custom'?Math.max(1.3,training.distance):training.preset==='near'?1.65:training.preset==='far'?6.2:clip==='attack'?3.4:2;
const hasTargets=()=>training.enabled&&['attack','cast','hit'].includes(clip);
const target=(a,z)=>[Math.sin(a)*z,.93,Math.cos(a)*z];
const castAngles=[0,97/rad,-139/rad];
// These are stage marks and cue times for the preview, not simulation values.
function events(){
 if(!hasTargets())return [];
 const z=dist();
 if(clip==='attack'&&z<=data.range)return [{type:'attack',time:.99,point:target(0,z)}];
 if(clip==='cast'){
  const affected=z<=breathSpec.radius?castAngles.map(a=>({type:'freeze',time:freezeAt,point:target(a,z)})):[];
  if(star===3&&shieldBreak&&clock>=breakAt)affected.push({type:'retaliate',time:breakAt,point:target(0,z)});
  return affected;
 }
 if(clip==='hit'&&star===3&&shieldBreak)return [{type:'retaliate',time:.89,point:target(0,z)}];
 return [];
}
const contact=()=>events()[0]||null;
const attackEnd=()=>target(0,training.enabled?Math.min(data.range,dist()):3.4);
// Sample release once, independently of seeks or later follow-through.
let release;
function releasePoint(){
 const key=star+'/'+(attackIndex%2)+'/'+dist();
 if(release?.key!==key){
  const W=viewer.W,P=viewer.pose;
  try{
   viewer.W=[];viewer.pose=viewer._emptyPose();pose(.57,false,'attack');
   release={key,p:vfxPoint(viewer.W[viewer.jidx.StaffTip],0,0,0)};
  }finally{viewer.W=W;viewer.pose=P}
 }
 return release.p.slice();
}
function pose(t,initial=false,A=clip){
 if(initial)A='idle';
 const I=viewer.jidx,P=viewer.pose,W=viewer.W;
 const u=C(t/lengths[A]),a=u*tau,s=Math.sin(a),s2=Math.sin(2*a);
 const phase=(first,peak,hold,last,delay=0)=>smooth((t-delay-first)/(peak-first))*(1-smooth((t-delay-hold)/(last-hold)));
 const accent=(at,width)=>Math.exp(-(((t-at)/width)**2));
 const walk=A==='walk',attack=A==='attack',cast=A==='cast',victory=A==='victory',hit=A==='hit',stun=A==='stun';
 const wind=attack?phase(.02,.31,.34,.56):0,drive=attack?phase(.32,.57,.62,1.14):0;
 const inhale=cast?phase(.02,.51,.53,.80):0,breath=cast?phase(.51,.81,1.38,2.1):0;
 const ward=hit&&star>1?phase(0,.27,.54,1.13):0;
 const recoil=hit?accent(.505,.113)*(star>1?.70:1):A==='knock'?phase(.02,.25,.32,.88):0;
 const leap=A==='jump'?Math.sin(Math.PI*C((t-.21)/.72)):0;
 const land=A==='jump'?accent(.17,.11)+accent(.98,.11):0;
 const collapse=A==='death'?smooth(u/.29):0;
 const salute=victory?phase(.32,.92,1.61,2.68):0;
 const aura=A==='passive'?phase(.06,.68,1.24,2.06):0;
 const alternate=attack&&attackIndex%2===0;
 // On short shots the staff flicks upward, leaving room for the lance to travel.
 const close=attack?1-smooth((dist()-1.6)/1.4):0;
 const sweep=breath*Math.sin(4.6*(t-.97));
 const lean=1.6*s+(walk?5:0)-12*wind+14*drive-12*inhale+27*breath-17*recoil+11*land+36*collapse-8*salute+(stun?12+5*s:0);
 const twist=3*s+(walk?10*s:0)-31*wind+(23-16*close)*drive+9*inhale-11*sweep-14*recoil+20*salute;
 const tilt=(walk?3*s:0)-5*wind+4*drive+4*breath-8*recoil+(stun?6*s:0)+19*collapse;
 const shift=-.074*wind+.095*drive+.12*breath-.072*recoil;
 const sink=.012-.009*s+(walk?.032+.022*Math.cos(2*a):0)+.07*wind+.055*drive+.095*breath+.085*recoil+.10*land+.22*collapse+.045*aura;
 for(const p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const r=(n,x,y=0,z=0)=>P[I[n]].r=[x,y,z];
 P[I.Root].t=[0,.44*leap,A==='knock'?-.43*recoil:0];
 P[I.Hips].t=[0,-sink,shift];
 r('Body',lean,twist,tilt);
 r('Head',-lean*.69+2*s-6*inhale-5*breath+6*recoil-12*salute+(stun?9*s2:0)+14*collapse,-.71*twist-9*sweep+3*s,3*s-tilt*.46);
 if(accent(lengths[A]*.72,.05)>.56||recoil>.55||collapse>.65||inhale>.86)P[I.Eyes].t[2]=-.09;
 r('Skirt',walk?3*s2:-3*breath+5*recoil,twist*.29,tilt*.16);
 for(let i=0;i<3;i++){
  const lag=(i+1)*.056,trail=cast?phase(.55,.89,1.45,2.17,lag):attack?phase(.39,.66,.68,1.23,lag):0;
  r('Braid'+i,-1.7-1.6*Math.sin(a-i*.52)-trail*(i?8:12)-3*leap,1.8*s,2.5*Math.sin(a-i*.66)-4*trail);
 }
 for(const [k,d] of [['L',-1],['R',1]]){
  const delay=d<0?.08:.14;
  const billow=cast?phase(.58,.93,1.61,2.29,delay):attack?phase(.40,.66,.73,1.24,delay):0;
  r('Cape'+k,4+2.6*Math.sin(a+d*.57)+Math.max(0,-lean)+13*billow+12*leap+(walk?9+4*s2:0),d*(2+3*s+6*billow),d*(3+7*billow+4*salute));
  // Two-link legs solve to level soles. The supporting ankle stays on the floor.
  const step=walk?d*.196*s:0,lift=walk?.125*Math.max(0,d*Math.cos(a))**2:0;
  const dy=.79-sink-lift,dz=step-shift;
  const knee=rad*Math.acos(C(Math.hypot(dy,dz)/.79));
  const hip=-rad*Math.atan2(dz,dy)-knee;
  r(k+'Thigh',hip);r(k+'Shin',2*knee);r(k+'Foot',-hip-2*knee,d*5);
 }
 const swing=walk?23*s:0;
 r('LArm',-8+swing*.55+15*wind-(48-24*close)*drive-11*inhale-4*breath-20*ward-47*salute-25*aura-19*leap,7*wind+10*drive,-5-18*wind-19*breath-10*recoil);
 r('LFore',-7+2*s-38*wind-8*drive-16*inhale-17*breath-18*ward-29*salute-26*aura,0,-6*wind+4*drive);
 r('RArm',-swing-11*wind+23*drive-31*inhale+24*breath-41*ward-18*recoil-22*aura-25*leap,14*wind-9*drive+13*sweep,3+6*s+28*drive+27*breath+42*aura+29*salute+22*leap);
 r('RFore',-7-5*s-35*inhale-44*ward-19*wind-22*salute-19*aura, -37*ward-22*inhale,8*breath);
 r('RHand',5*s+18*breath+13*ward,8*drive,12*salute+14*aura);
 viewer._fk(0);
 // World-space wrist roll keeps the branch shaft fixed in the grip through every gesture.
 const wrist=vfxPoint(W[I.LHand],0,0,0);
 const pitch=3*s-(alternate?38:17)*wind+((alternate?55:48)-41*close)*drive+29*breath-14*salute+14*ward+10*leap+22*collapse;
 const outward=7+13*wind+8*breath+9*aura+13*recoil;
 const clear=rad*Math.acos(C((wrist[1]-.016)/1.07));
 const q=mvQeuler(pitch,0,Math.max(outward,clear));
 W[I.LHand]=mvTRS(wrist,q);
 for(const n of ['Staff','StaffTip']){
  const j=viewer.J[I[n]];
  W[I[n]]=mvMul(W[j.pi],mvTRS(j.t,[0,0,0,1]));
 }
 if(breath>0)for(let i=4;i<7;i++)W[I.Mouth][i]*=1+breath*.86;
}
function buildSnowModel(){
 const joints=[],parts=[],baseEuler={},all=[1,3],first=[1,1],high=[2,3],last=[3,3];
 const pearl='#fffaf1',snow='#e6edff',frost='#c1cee9',shade='#8796bb',silver='#a7b9d1',navy='#182741',ink='#10182f',blue='#356caa',lake='#15496a',berry='#b62742',red='#f45554',ice='#67e1ff',light='#bcf9ff',wood='#604036';
 function joint(n,p,t){const br=[0,0,0];joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br}
 function box(j,c,s,col,st=all,em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
 function bead(j,x,y,z,w,col,st,em){box(j,[x,y,z],[w,w,w],col,st,em)}
 function jewel(j,x,y,z,r,st,core=ice){
  for(let k=-2;k<=2;k++)box(j,[x,y+k*.46*r,z],[(2-Math.abs(k)*.72)*r,.47*r,r*.82],Math.abs(k)===2?pearl:silver,st);
  box(j,[x,y,z+r*.48],[r*1.12,r*.98,r*.55],core,st,.46);
  bead(j,x-r*.21,y+r*.24,z+r*.79,r*.35,pearl,st,.41);
 }
 joint('Root',null,[0,0,0]);joint('Hips','Root',[0,.91,0]);joint('Body','Hips',[0,.05,0]);
 joint('Skirt','Hips',[0,.118,0]);joint('Head','Body',[0,.59,0]);joint('Eyes','Head',[0,.219,0]);joint('Mouth','Head',[0,.115,.283]);
 box('Body',[0,.545,0],[.176,.168,.146],'#f0b396');
 // Tailored panels: the arch above the boots opens into a split overskirt.
 for(let rank=1;rank<=3;rank++){
  const st=[rank,rank],base=['','#136379','#204982','#172e58'][rank],mid=['','#207e8d','#3463a4','#274681'][rank],shadow=['','#11455d','#172f62','#111d3d'][rank];
  for(let i=0;i<8;i++){
   const y=.051+i*.061,w=.171+.054*Math.sin(i*.32)+.015*Math.abs(i-2),d=.124+.046*Math.sin(i*.4);
   box('Body',[0,y,0],[w*1.55,.064,d*2],base,st);
   box('Body',[0,y,-.004],[w*2,.063,d*1.53],shadow,st);
   for(const s of [-1,1]){
    box('Body',[s*(w*.69),y,d*.89],[.045,.062,.032],mid,st);
    box('Body',[s*(.026+.015*i),y,d+.012],[.035,.064,.03],i>4?frost:rank===1?pearl:silver,st);
   }
  }
  const hem=[0,.58,.745,.815][rank],rows=[0,8,11,12][rank],h=hem/rows;
  for(let i=0;i<rows;i++){
   const u=(i+.5)/rows,y=-u*hem,w=.215+u*(.128+rank*.038),d=.147+.145*u,edge=i===rows-1,trim=edge||i===rows-3;
   for(let j=-5;j<=5;j++){
    const x=j*w/5.5,q=Math.abs(j)/5,z=d*Math.sqrt(1-.8*q*q),panel=Math.abs(j)<(u>.48?2:1)&&rank>1;
    const col=edge?frost:panel?(rank===2?snow:blue):trim?mid:j%2?base:shadow;
    box('Skirt',[x,y,0],[w/5.5+.001,h+.001,2*z],col,st);
    if(rank===1?j===0:Math.abs(j)===(u>.48?2:1))box('Skirt',[x,y,z+.009],[.034,h+.008,.026],rank===3&&u>.53?light:pearl,st,rank===3?.22:0);
    if(edge)box('Skirt',[x,y+.01*(j%2),z],[w/5.3,h*.84,.054],j%2?snow:pearl,st);
    if(i===rows-3){
     const a=j%2?.014:-.014;
     for(const side of [-1,1]){
      bead('Skirt',x,y+a,side*(z+.009),.023,pearl,st);
      bead('Skirt',x+.026,y-a,side*(z-.004*Math.sign(j)),.017,rank===1?ice:frost,st);
     }
    }
   }
   if(rank>1&&i<6)for(const s of [-1,1]){
    const v=i/5,w2=.25+.15*v;
    box('Skirt',[s*w2*.72,y,-.02],[w2*.61,h+.003,d*1.65],i===5?pearl:mid,st);
    box('Skirt',[s*(.08+.108*v),y,d+.014],[.091+.087*v,h+.003,.057],i===5?frost:base,st);
    box('Skirt',[s*(.04+.065*v),y,d+.048],[.024,h+.003,.024],snow,st);
   }
  }
  box('Body',[0,.075,0],[.396,.09,.334],rank===1?berry:ink,st);
  for(const s of [-1,1]){
   const arm=s<0?'LArm':'RArm',fore=s<0?'LFore':'RFore';
   for(let i=0;i<5;i++){
    const u=(i+.5)/5;
    box(arm,[s*.125*u,-.243*u,.032*u],[.165-.028*u,.098,.173-.024*u],i===3?mid:base,st);
    box(fore,[s*.148*u,-.085*u,.233*u],[.157+.027*u,.158+.025*u,.097],i===2?mid:base,st);
   }
  }
 }
 // Woven belt ends, silver clasp, and curved rowan strings.
 for(let k=0;k<8;k++){
  const u=k/7;
  box('Body',[.056+u*.098,.059-.036*k,.19+.009*k],[.077,.042,.035],k%3===1?pearl:berry,first);
  if(k%2===0)bead('Body',.056+u*.098,.059-.036*k,.218+.009*k,.02,red,first);
 }
 for(let i=-5;i<=5;i++)bead('Body',i*.033,.077,.175,.023,i%2?red:pearl,first);
 jewel('Body',0,.076,.195,.065,high);
 for(let i=-5;i<=5;i++){
  const u=i/5;
  bead('Body',u*.16,.364+.066*u*u,.207-.024*u*u,.045,i%2?berry:red);
  if(i%2===0)bead('Body',u*.16,.316+.066*u*u,.208-.024*u*u,.033,berry,first);
 }
 for(const s of [-1,1]){
  const side=s<0?'L':'R',thigh=side+'Thigh',shin=side+'Shin',foot=side+'Foot',arm=side+'Arm',fore=side+'Fore',hand=side+'Hand',cape='Cape'+side;
  joint(thigh,'Hips',[s*.141,0,0]);joint(shin,thigh,[0,-.395,0]);joint(foot,shin,[0,-.395,0]);
  box(thigh,[0,-.181,0],[.17,.43,.185],navy);
  box(shin,[0,-.19,0],[.157,.421,.165],ink);
  box(shin,[0,-.14,0],[.181,.244,.191],navy);
  box(shin,[0,-.055,0],[.21,.065,.222],snow);
  box(shin,[0,-.102,0],[.193,.029,.21],silver);
  box(shin,[0,-.216,0],[.188,.056,.205],snow,first);
  box(shin,[0,-.267,0],[.179,.046,.183],'#30476f');
  bead(shin,0,-.267,.098,.032,silver);
  box(foot,[0,-.092,.047],[.204,.056,.32],ink);
  box(foot,[0,-.042,.042],[.202,.085,.31],navy);
  box(foot,[0,.004,.011],[.18,.068,.216],'#243d64');
  jewel(foot,0,-.012,.155,.033,high);
  joint(arm,'Body',[s*.283,.446,0]);joint(fore,arm,[s*.125,-.243,.032]);joint(hand,fore,[s*.148,-.085,.233]);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=Math.cos(a)*.091,y=Math.sin(a)*.092;
   bead(fore,s*.107+x,-.056+y,.161-s*x*.52+y*.32,.074,i%2?snow:pearl);
  }
  box(hand,[s*.018,0,.009],[.143,.136,.146],navy);
  box(hand,[s*.03,.005,.044],[.133,.118,.098],'#263b5d');
  box(hand,[-s*.044,.039,.043],[.075,.075,.09],ink);
  if(s>0)for(let k=0;k<3;k++)box(hand,[.081,-.025+.016*k,.03+k*.034],[.129-.017*k,.066,.048],k===1?'#304767':navy);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/7;
   bead('Body',s*(.106+.153*Math.sin(a)),.476+.023*Math.sin(a),.154*Math.cos(a),.113,i%2?frost:snow);
   bead(arm,s*(.018+.079*Math.sin(a)),.003-.035*Math.sin(a),.131*Math.cos(a),.119,i%2?pearl:snow,high);
   bead(arm,s*(.07+.075*Math.sin(a)),-.05-.032*Math.sin(a),.126*Math.cos(a),.097,i%2?snow:frost,last);
  }
  joint(cape,'Body',[s*.133,.471,-.147]);
  // Embroidered eight-point snow stars on the two outer coat panels.
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4;
   for(let m=0;m<3;m++){
    const x=s*(.247+Math.cos(a)*(.016+.019*m)),dy=Math.sin(a)*(.016+.019*m);
    bead('Skirt',x,-.542+dy,.236-(Math.abs(x)-.247)*.53-dy*.18,.019,m===2?light:pearl,high);
    bead('Skirt',x,-.285+dy,.222-(Math.abs(x)-.247)*.45-dy*.18,.017,m===2?silver:pearl,last);
   }
  }
  for(let k=0;k<5;k++)bead('Body',s*(.184+.043*k),.475-.014*k,.192+.014*Math.sin(k),.073,k%2?snow:pearl,last);
  for(let i=0;i<13;i++){
   const u=i/12,y=-.082*i,z=-.041-.207*u-.081*u*u;
   box(cape,[s*.128*u,y,z],[.29+.19*u,.092,.102],i===12?frost:'#233e73',last);
   box(cape,[s*(.122+.234*u),y,z+.037],[.09,.092,.107],i>=10?ice:blue,last,i>=10?.4:0);
   box(cape,[s*(.058+.104*u),y,z-.052],[.066,.091,.032],i>9?light:'#365c9a',last,i>9?.32:0);
   if(i>7)box(cape,[s*(.166+.331*u),y-.022,z+.034],[.123-(i-8)*.023,.113,.082],i>10?light:ice,last,.39);
  }
  // Stitch on the moving panels, following the tiered back rather than the body.
  function stitch(x,y,r,col){
   const u=Math.round(-y/.082)/12;
   bead(cape,s*x,y,-.107-.207*u-.081*u*u,r,col,last,.18);
  }
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3,dx=Math.sin(a),dy=Math.cos(a);
   for(let i=1;i<=5;i++){
    const x=.064+.028*i*dx,y=-.52+.028*i*dy;
    stitch(x,y,.031,i===5?light:snow);
    if(i===3)for(const d of [-1,1])stitch(x+.018*dx+.027*d*dy,y+.018*dy-.027*d*dx,.025,ice);
   }
  }
  stitch(.064,-.52,.048,ice);
  for(let i=0;i<11;i++){
   const x=-.09+i*.044;
   stitch(x,-.887+.025*(i%2),.034,i%2?light:frost);
   box(cape,[s*x,-.992-.014*(i%3),-.388],[.046,.058+.035*(i%3),.038],i%3?light:ice,last,.23);
  }
 }
 // A stepped jaw, inset temple planes and separate lids keep the face readable in profile.
 const rows=[[.044,.106,.236],[.09,.165,.266],[.136,.206,.272],[.182,.232,.273],[.228,.25,.27],[.274,.264,.264],[.32,.273,.26],[.366,.272,.256],[.412,.26,.248],[.458,.236,.231],[.504,.185,.197]];
 for(const [y,w,z] of rows){
  // Narrow facets avoid a single wide cheek occluding the far eye in the Canvas painter.
  box('Head',[0,y,.016],[w*2,.047,z*1.13],'#ecac98');
  for(let i=-5;i<=5;i++){
   const edge=Math.abs(i)===5,front=edge?z-.025:z;
   box('Head',[i*w*.163,y,(front+.108)*.5],[w*.164,.047,front-.108],edge?'#ffccb0':'#ffdbc0');
  }
 }
 box('Head',[0,.162,.277],[.036,.028,.028],'#efac94');
 box('Mouth',[0,0,-.008],[.079,.016,.018],'#9b3b4e');
 box('Mouth',[0,-.011,-.008],[.051,.012,.017],'#ed8984');
 for(const s of [-1,1]){
  box('Head',[s*.107,.208,.272],[.108,.014,.017],'#44273c');
  box('Head',[s*.167,.161,.256],[.061,.026,.016],'#f28f86');
  box('Eyes',[s*.105,0,.283],[.098,.075,.026],pearl);
  box('Eyes',[s*.101,0,.293],[.062,.081,.017],'#124260');
  box('Eyes',[s*.1,-.011,.299],[.048,.052,.009],'#1596af');
  box('Eyes',[s*.1,-.026,.304],[.039,.02,.006],ice,all,.21);
  box('Eyes',[s*.101,.011,.308],[.032,.049,.008],ink);
  bead('Eyes',s*.088,.018,.315,.019,pearl);
  box('Eyes',[s*.11,.042,.29],[.121,.02,.03],ink);
  box('Eyes',[s*.17,.055,.274],[.036,.02,.025],ink);
  box('Head',[s*.111,.301,.268],[.091,.018,.02],'#6b4a57');
  box('Head',[s*.073,.29,.269],[.033,.013,.018],'#6b4a57');
  // Silver hair swept around the cheek and over the nape.
  for(let i=0;i<7;i++){
   const u=i/6,x=.238+.059*Math.sin(u*2.7),y=.09+u*.396;
   box('Head',[s*x,y,.007],[.106,.084,.331],frost);
   box('Head',[s*(x+.035),y,.109-.031*i],[.062,.116,.093],i<2?frost:snow);
   box('Head',[s*(x-.006),y,.184-.063*u],[.083,.083,.109],i%2?snow:frost);
  }
  for(let i=0;i<7;i++){
   const u=i/6;
   box('Head',[s*(.021+.224*u),.435-.137*u+(s>0?.034:0),.261-.072*u*u],[.078,.123,.093],i%2?snow:pearl);
   box('Head',[s*(.048+.205*u),.497-.113*u,.238-.073*u*u],[.08,.098,.083],i%2?frost:snow);
  }
  for(let i=0;i<5;i++)box('Head',[s*(.244+.045*Math.sin(i*.91)),.258-.037*i,.212+i*.006],[.057,.069,.067],i%2?snow:pearl);
 }
 for(let i=-5;i<=5;i++){
  const u=i/5,h=Math.sqrt(1-.81*u*u);
  const cut=.053*(1-h)+.014*Math.cos(i*1.6)+.014;
  box('Head',[u*.29,.258+cut,-.127*h],[.065,.526*h+.092-2*cut,.336*h],frost);
  box('Head',[u*.29,.453+.09*h*h,0],[.065,.127,.459*h],i%2?snow:frost);
  const arch=.514-.082*u*u,front=.296-.097*u*u;
  box('Head',[u*.29,arch,front],[.066,.068,.056],lake,first);
  bead('Head',u*.29,arch+(i%2?.012:-.012),front+.032,.022,i%2?pearl:ice,first);
  box('Head',[u*.29,arch,front],[.068,.032,.052],silver,high);
  bead('Head',u*.29,arch+(i%2?.021:-.021),front+.029,.025,i%2?pearl:light,high);
  if(i%2===0)box('Head',[u*.29,arch+.044,front],[.026,.092-.051*Math.abs(u),.037],frost,last);
  box('Head',[u*.29,.452+.025*h,-.32*h],[.077,.036,.047],silver,high);
  box('Head',[u*.29,.452+.025*h,-.32*h],[.077,.069,.047],lake,first);
  bead('Head',u*.29,.465+.023*h,-.348*h,.019,i%2?pearl:ice);
 }
 for(const s of [-1,1]){
  // Swept locks gather over the nape, the ends turning towards the left shoulder.
  for(let k=0;k<4;k++)for(let m=0;m<6;m++){
   const u=m/5,x=s*(.247-.207*u-.014*k)-.047*u*u,y=.405-.085*k-.097*u+.025*Math.sin(u*Math.PI);
   const depth=.293*Math.sqrt(1-(x/.341)**2)+.012*Math.sin(u*Math.PI)-.011*k;
   box('Head',[x,y,-depth],[.102-.035*u,.087+.016*(k%2),.081],k===3?frost:m<2?frost:k%2?snow:'#d4dff2');
  }
  for(let i=0;i<7;i++)bead('Head',s*.327,.454,-.164+.058*i,.068,silver,high);
  for(let i=0;i<7;i++)bead('Head',s*.327,.454,-.164+.058*i,.068,lake,first);
  for(const d of [-1,1]){
   bead('Head',s*.291,.46,d*.176,.076,lake,first);
   bead('Head',s*.291,.46,d*.176,.074,silver,high);
  }
  for(let i=0;i<2;i++){
   const x=s*(.084+i*.092),y=.51-i*.021,z=.284-i*.03;
   for(let k=0;k<4;k++)bead('Head',x+s*.008*k,y+.032*k,z-.014*k,.039,k>1?ice:silver,last,.28);
   jewel('Head',x+s*.025,y+.124,z-.037,.025,last);
  }
  for(let i=0;i<5;i++)bead('Head',s*(.23+(i%3)*.035),.419+.038*Math.floor(i/3),.2+.013*(i%2),.047,i%2?red:berry,high);
  for(let i=0;i<6;i++){
   const x=s*(.247+.026*i),y=.481+.037*i,z=.17-.014*i;
   bead('Head',x,y,z,.048,i<3?silver:ice,last,.23);
   if(i===2||i===4)for(let j=1;j<=2;j++)bead('Head',x-s*.013*j,y+.032*j,z,.037,light,last,.41);
  }
  jewel('Head',s*.38,.692,.1,.036,last);
 }
 jewel('Head',0,.513,.322,.044,high);
 // The root crosses the left shoulder from the nape; only the loose plait swings.
 for(let i=0;i<8;i++)bead('Body',-.226,.544+.025*Math.sin(i*.45),-.142+.066*i,.124,i%2?snow:frost);
 joint('Braid0','Body',[-.226,.548,.316]);joint('Braid1','Braid0',[.009,-.15,.011]);joint('Braid2','Braid1',[.013,-.15,0]);
 for(let i=0;i<9;i++){
  const j='Braid'+Math.floor(i/3),d=i%2?1:-1,w=.115-.004*i,y=-(i%3)*.05;
  box(j,[d*w*.46,y,0],[w,w*.79,w],i%2?frost:snow);
  box(j,[d*w*.26,y-.014,w*.35],[w*.71,w*.55,w*.73],i%2?snow:pearl);
  box(j,[-d*w*.112,y-.034,w*.52],[w*.63,w*.49,w*.65],i%2?frost:snow);
  box(j,[-d*w*.39,y-.044,0],[w*.83,w*.69,w*.9],shade);
 }
 box('Braid2',[0,-.18,0],[.128,.051,.121],lake);
 bead('Braid2',0,-.18,.061,.038,ice);
 for(let i=-1;i<=1;i++)box('Braid2',[i*.036,-.236,.008],[.044,.082+.029*(1-Math.abs(i)),.073],i?snow:pearl);
 // Branched ash staff with a physical snowflake and a separate cast socket.
 joint('Staff','LHand',[0,0,.03]);joint('StaffTip','Staff',[0,.85,0]);
 box('Staff',[0,-.214,0],[.05,1.702,.054],wood);
 box('Staff',[-.016,-.214,.026],[.014,1.69,.009],'#906650');
 box('Staff',[0,-1.03,0],[.07,.07,.07],silver);
 for(let i=0;i<8;i++){
  const y=-.94+i*.206;
  box('Staff',[0,y,0],[.061,.028,.064],i%2?silver:shade,high);
  for(let k=-1;k<=1;k++)bead('Staff',k*.019,y+.028+k*.02,.032,.02,pearl,high);
 }
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const x=s*(.017+.023*i),y=.576+.034*i;
  bead('Staff',x,y,0,.055,i<4?wood:silver);
  if(i===5)bead('Staff',x,y+.041,0,.044,ice,all,.39);
 }
 box('Staff',[0,.692,0],[.043,.18,.043],silver);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,dx=Math.sin(a),dy=Math.cos(a);
  for(let k=1;k<=8;k++){
   const x=dx*.035*k,y=dy*.035*k,st=k>6?last:high;
   bead('StaffTip',x,y,0,.042,k>5?ice:k%2?snow:frost,st,.22);
   if(k===4||k===6)for(const s of [-1,1])for(let m=1;m<=2;m++){
    bead('StaffTip',x+.025*m*(dx+s*dy),y+.025*m*(dy-s*dx),0,.032,m===1?frost:light,k===6?last:high,.28);
   }
  }
 }
 jewel('StaffTip',0,0,.013,.062,first);jewel('StaffTip',0,0,.022,.088,high);
 return {joints,parts,baseEuler};
}
// Hoarfrost is drawn in the shared gradient batches, never as physical geometry.
window.forgeVfxV2.register(H,({t,clip,star,joint,ribbon,glow,ground,small})=>{
 const {sin,cos,PI:pi,min,max}=Math,tau=2*pi;
 const ice='#68ddff',pearl='#edffff',blue='#429aff',mist='#a3d8f8';
 const sat=x=>min(1,max(0,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)};
 const envelope=(a,b,c,d)=>ease((t-a)/(b-a))*ease((d-t)/(d-c));
 const curve=(fn,n=14)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const offset=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 const polar=(angle,r,y)=>[r*sin(angle),y,r*cos(angle)];
 const mix=(p,q,u)=>p.map((v,i)=>v+(q[i]-v)*u);
 const arc=(p,q,u,h)=>offset(mix(p,q,u),.12*sin(pi*u),h*sin(pi*u),0);
 const flare=(p,a,r)=>{
  glow(p,r,blue,a*.72);glow(p,.41*r,pearl,a);
  for(const d of [-1,1])ribbon(curve(k=>offset(p,(k-.5)*d*r,(k-.5)*1.6*r,0),5),.03,pearl,a);
 };
 // Faceted frost fans sprout only at the resolved receiver, then sublimate.
 function freeze(e,until){
  const age=t-e.time;
  if(age<0||t>=until)return;
  const p=e.point,u=ease(age/.16),a=ease((until-t)/.36),flash=ease(1-age/.24);
  const count=small?3:5;
  glow(p,.56,ice,a*(.27+.5*flash));
  ground([p[0],.055,p[2]],.64,.64,blue,.45*a);
  for(let i=0;i<count;i++){
   const h=i*tau/count+.22,r=.30+(.14+.23*sin(i*2.36+.5)**2)*u,height=(.71+.68*cos(h+pi)**2)*u;
   const tip=offset(p,r*sin(h),.09+height-p[1],r*cos(h));
   const base=offset(p,.24*sin(h),.055-p[1],.24*cos(h));
   // A narrow splinter grows out of each main facet at a different angle.
   const facet=(k,x,z=0)=>offset(mix(base,tip,k),u*(x*cos(h)+z*sin(h)),0,u*(z*cos(h)-x*sin(h)));
   const shard=[base,facet(.16,-.08),facet(.52,-.092),facet(.76,-.063),tip,
    facet(.73,.054),facet(.49,.069),facet(.40,.078),facet(.62,.226,.13),
    facet(.33,.19,.09),facet(.13,.135),facet(.04,.05)];
   ribbon(shard,.122,i%2?'#3984da':'#48b3ee',.84*a,true);
   if(!small&&i%2===0){
    const edges=[facet(.09,-.04),facet(.5,-.05),tip,facet(.62,.015),facet(.23,.05),
     facet(.38,.112,.05),facet(.62,.226,.13),facet(.35,.176,.09),facet(.11,.12)];
    ribbon(edges,.024,ice,.73*a);
   }
  }
 }
 if(clip==='passive'){
  // The stalk and its pinnate branches grow from fixed points on the floor.
  const n=small?5:6,size=star===3?1.67:1.26,a=envelope(.03,.31,1.56,2.19);
  ground([0,.045,0],size,size,blue,.35*a);
  for(let i=0;i<n;i++){
   const az=tau*i/n+.19,progress=ease((t-.05-.05*(i%3))/.92);
   const stalk=(s,x=0)=>{
    const h=az+.55*s*s,r=.21+size*s*.85;
    return [sin(h)*r+x*cos(h),.052+.035*s*s,cos(h)*r-x*sin(h)];
   };
   const stem=curve(k=>stalk(k*progress));
   ribbon(stem,.033,pearl,.83*a);
   if(!small)ribbon(stem,.12,blue,.41*a);
   for(const sign of [-1,1]){
    const leaf=[];
    for(let j=0;j<3+star;j++){
     const s=.11+j*.65/(2+star),f=sat((progress-s)/.18);
     if(!f)continue;
     for(let k=0;k<=4;k++){
      const m=k/4,b=sin(pi*m);
      leaf.push(stalk(s+f*(.18*b+.10*m),sign*size*.14*f*b*(1.25-s)));
     }
    }
    if(leaf.length>1)ribbon(leaf,.024,ice,.87*a);
   }
   const p=stalk(progress),v=(t*.92+i*.61)%1;
   glow(p,.14,ice,a*.96);
   glow(offset(p,.06*sin(i+t*4),v*(.26+.08*star),.05*cos(i+t*4)),.048,pearl,a*sin(pi*v));
   if(!small)glow(offset(p,0,.08,0),.43,mist,.26*a,true);
  }
  return;
 }
 if(clip==='attack'){
  const charge=envelope(.09,.53,.57,.71),tip=joint('StaffTip');
  if(charge){
   flare(tip,charge,.32);
   for(let i=0;i<star+1;i++){
    const strand=curve(k=>{
     const h=i*tau/(star+1)+4*k+10*t,r=.31*(1-k);
     return offset(tip,r*cos(h),r*sin(h),k*.26-.26);
    });
    ribbon(strand,.025,ice,charge*.85);
   }
  }
  if(t<.57)return;
  const hit=events().find(e=>e.type==='attack');
  const {arc:flight,u}=attackFlight(t),a=ease((1.19-t)/.2);
  if(a){
   const head=flight(u),trail=curve(k=>flight(max(0,u-k*.54*min(1,u*2)*a)));
   ribbon(trail,.15,blue,.59*a);ribbon(trail,.046,pearl,.99*a);
   glow(head,.21,ice,.94*a);glow(head,.08,pearl,a);
   for(let i=0;i<star+1;i++){
    const helix=curve(k=>{
     const h=t*19-9*k+i*tau/(star+1),r=.088*sin(pi*k)*a;
     return offset(flight(max(0,u-.4*k*min(1,u*2.5)*a)),r*cos(h),r*sin(h),0);
    },18);
    ribbon(helix,.022,i%2?ice:pearl,.83*a);
   }
   for(let j=1;j<=6;j++)glow(offset(trail[j*2],sin(j*3)*.07,.06*cos(j*2.5),0),.053,ice,a*(1-j/8));
  }
  if(!hit||t<hit.time)return;
  const p=hit.point,v=sat((t-hit.time)/.51),f=(1-v)**1.55;
  flare(p,f,.58);
  for(let i=0;i<(small?6:9+star);i++){
   const h=i*2.4,r=.46+.2*sin(i*7);
   ribbon(curve(k=>{
    const l=r*(.18+.82*(1-(1-v)**3))*(.47+.53*k);
    return offset(p,l*sin(h),l*cos(h)-.26*v*v,-l*(.42+.32*cos(i)));
   },7),.044*f,i%2?pearl:ice,f);
  }
  return;
 }
 if(clip==='cast'){
  const mouth=joint('Mouth'),inhale=envelope(.15,.55,.63,.79);
  if(inhale)for(let i=0;i<3;i++){
   const h=i*tau/3+5*t;
   ribbon(curve(k=>offset(mouth,.39*cos(h+k)*(1-k),.27*sin(h+k)*(1-k),.44*(1-k))),.023,ice,.75*inhale);
  }
  const a=envelope(.68,.81,1.36,1.55),front=ease((t-.68)/.42);
  if(a){
   // The breath expands from the mouth, then sweeps down into the snow front.
   const end=[0,.28,min(2.15,max(1.05,dist()*.82))];
   const wind=k=>offset(mix(mouth,end,k),.11*sin(k*7-10*t)*k,.19*sin(pi*k),0);
   const jet=curve(k=>wind(k*front),20);
   ribbon(jet,.26,blue,.39*a);ribbon(jet,.042,pearl,.83*a);
   const tendrils=small?2:2+star;
   for(let i=0;i<tendrils;i++){
    const strand=curve(k=>{
     const v=k*front,h=i*tau/tendrils+v*(4.1+.38*i)-t*9,r=v*(.24+.085*star);
     return offset(wind(v),r*sin(h),.65*r*cos(h),.39*r*cos(h));
    },21);
    ribbon(strand,.022,i%2?pearl:ice,.65*a);
   }
   for(let i=0;i<(small?2:4);i++){
    const v=(t*2.3+i*.25)%1;
    glow(wind(v*front),.13+.48*v,mist,.53*a*sin(pi*v),true);
   }
  }
  const wave=envelope(.77,.96,1.23,1.78);
  if(wave){
   const r=.34+(min(breathSpec.radius,dist())-.34)*front+.48*ease((t-1.10)/.59);
   ground([0,.05,0],r,r,blue,.27*wave);
   for(let i=0;i<3;i++){
    const frontPts=curve(k=>{
     const h=tau*i/3+(k-.6)*1.73,d=r*(.48+.65*k)+.11*sin(11*h-9*t);
     return polar(h,d,.1+.30*k*k+.074*cos(8*h-12*t));
    },25);
    ribbon(frontPts,.26,'#6ea7db',.48*wave,true);
    if(!small)ribbon(frontPts,.035,ice,.75*wave);
   }
  }
  for(const e of events()){
   if(e.type==='freeze')freeze(e,freezeEnd);
   if(e.type==='retaliate')freeze(e,breakAt+1.25);
  }
  if(star>=2&&t>=freezeAt&&(!shieldBreak||t<breakAt)){
   const strength=ease((t-freezeAt)/.23),p=[0,1.08,0];
   if(t>=1.55)glow(p,.92,ice,.22*strength);
   if(backend!=='three'&&t>=1.55)for(const d of [-1,1]){
    ribbon(curve(k=>offset(p,d*1.03*sin(pi*k),1.08*cos(pi*k),0),25),.068,ice,.76*strength);
   }
  }
  return;
 }
 if(clip!=='hit'||star<2)return;
 // Project a translucent spherical edge into the current camera plane. The
 // fracture itself is world anchored at the front facing the striking dummy.
 if(!shieldBreak)t=min(t,.39);
 const rise=ease((t-.04)/.21),burst=ease((t-.60)/.21),a=rise*(1-burst);
 const impact=[0,1.1,1.19],crack=ease((t-.42)/.14);
 if(a){
  const yaw=viewer.yaw*pi/180,pitch=viewer.pitch*pi/180;
  const radius=1.24*(.75+.25*rise+.1*burst);
  const shell=(h,r=radius,z=.21)=>{
   const x=r*cos(h),y=r*sin(h);
   const forward=z*cos(pitch)-y*sin(pitch);
   return [x*cos(yaw)+forward*sin(yaw),1.2+y*cos(pitch)+z*sin(pitch),-x*sin(yaw)+forward*cos(yaw)];
  };
  glow(shell(0,0,.79),radius,ice,.17*a);
  for(const d of [0,pi]){
   const edge=curve(k=>shell(d+(k-.55)*pi*1.14),30);
   ribbon(edge,.22,blue,.53*a);ribbon(edge,.028,pearl,.84*a);
   ribbon(curve(k=>shell(d+.31+k*.96+.33*t,radius*.965)),.065,ice,.72*a);
   const wash=curve(k=>shell(d+(k-.56)*pi*1.16,radius*.77,.62),28);
   ribbon(wash,.31,'#4499ca',.40*a,true);
   if(!small)ribbon(curve(k=>shell(d+1.23+k*.84-.43*t,radius*(.73+.15*k),.61)),.047,ice,.5*a);
  }
  for(let j=0;j<(small?1:6);j++){
   const h=j*2.4+t*1.4;
   glow(shell(h),.16,pearl,.52*a);
  }
  if(crack){
   for(let i=0;i<(small?4:7);i++){
    const h=i*2.4+.12,length=crack*(.72+.24*sin(i*5));
    const fracture=curve(k=>{
     const r=length*k,b=h+.14*sin(k*19+i);
     return [r*cos(b),1.10+r*sin(b),Math.sqrt(1.19**2-r*r)];
    },8);
    ribbon(fracture,.022,pearl,.98*a);
    if(!small)ribbon(curve(k=>offset(fracture[4],.24*k*cos(h+1),.24*k*sin(h+1),-.12*k),5),.013,ice,.93*a*crack);
   }
  }
 }
 if(t<.42)return;
 const flash=ease((.87-t)/.3);
 if(flash)flare(impact,flash,.48);
 if(t<.60)return;
 const v=sat((t-.60)/.53);
 for(let i=0;i<(small?5:10);i++){
  const h=i*2.4+.2,d=(.39+v*.78)*(.92+.26*sin(i*3));
  const p=offset(impact,d*cos(h),d*sin(h)-.39*v*v,.26*v*cos(i));
  ribbon(curve(k=>offset(p,.26*k*cos(h+v),.27*k*sin(h+v),k*.15),6),.056,ice,(1-v)**1.2);
 }
 if(star<3)return;
 const e=events().find(e=>e.type==='retaliate');
 if(!e)return;
 if(t<e.time){
  const u=sat((t-.60)/(e.time-.60)),path=curve(k=>arc(impact,e.point,u*k,.18));
  ribbon(path,.12,blue,.85);ribbon(path,.048,pearl,.96);glow(path.at(-1),.26,ice,.94);
 }else freeze(e,1.68);
});
function scene(){
 const out=[];
 if(!hasTargets())return out;
 const marks=events(),z=dist(),angles=clip==='cast'?castAngles:[0];
 for(const [i,a] of angles.entries()){
  const [x,,depth]=target(a,z),dt=clock-(marks[i]?.time??Infinity);
  const frozenNow=clip==='cast'?frozen([x,depth],clock):dt>=0&&clip==='hit'&&clock<D()-.16;
  const sway=dt>=0&&clip==='attack'?.13*Math.sin(Math.PI*C(dt/.31)):0;
  const box=(dx,y,s,c)=>out.push({p:[x+dx*Math.cos(a),y,depth-dx*Math.sin(a)+sway*y],s:Math.max(...s),scale:s,col:c,em:0,rot:mvQeuler(0,a*rad,0),forgeSolid:true});
  box(0,.055,[.49,.11,.44],'#424752');
  box(0,.43,[.14,.68,.14],frozenNow?'#6c9cbd':'#735643');
  box(0,.93,[.43,.55,.31],frozenNow?'#77beda':'#a66e54');
  box(0,1.35,[.32,.29,.30],frozenNow?'#b3edff':'#d0b095');
  for(const d of [-1,1])box(.31*d,.98,[.18,.40,.22],frozenNow?'#8ccfe3':'#845244');
 }
 return out;
}
// A cached turntable sampled from this rig keeps the reference aligned with every rank.
const previews=new Map();
function reference(){
 if(previews.has(star))return previews.get(star);
 const W=viewer.W,P=viewer.pose;
 try{
  viewer.W=[];viewer.pose=viewer._emptyPose();pose(0,true);
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=480;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#132232';ctx.fillRect(0,0,1080,480);
  const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const F=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
  for(const [k,theta] of [24,90,180].entries()){
   const sa=Math.sin(theta/rad),ca=Math.cos(theta/rad),faces=[];
   for(const p of parts){
    if(star<p.st[0]||star>p.st[1])continue;
    const m=viewer.W[viewer.jidx[p.j]];
    const vertices=V.map(sign=>{
     const [x,y,z]=vfxPoint(m,...sign.map((s,i)=>p.c[i]+s*p.s[i]/2));
     const d=x*sa+z*ca;
     return [180+360*k+167*(x*ca-z*sa),421-167*(y-.094*d),d+.094*y];
    });
    for(const f of F){
     const [a,b,c,d]=f.map(n=>vertices[n]);
     if((b[0]-a[0])*(c[1]-a[1])>=(b[1]-a[1])*(c[0]-a[0]))continue;
     const shade=f[0]===3?1.1:f[0]===0?.81:.94;
     const rgb=mvHex(p.col).map(v=>Math.round(255*C(v*shade+p.em*.07)));
     faces.push({z:(a[2]+c[2])/2,v:[a,b,c,d],col:'rgb('+rgb.join(',')+')'});
    }
   }
   for(const face of faces.sort((a,b)=>a.z-b.z)){
    ctx.beginPath();for(const [x,y] of face.v)ctx.lineTo(x,y);ctx.closePath();
    ctx.fillStyle=ctx.strokeStyle=face.col;ctx.fill();ctx.stroke();
   }
  }
  const src=canvas.toDataURL();previews.set(star,src);return src;
 }finally{viewer.W=W;viewer.pose=P}
}
function attackSpark(i,t,p,power){
 const az=i*2.399963,dt=Math.max(0,t),speed=(.65+(i%5)*.24)*power;
 return [p[0]+Math.cos(az)*speed*dt,Math.max(.055,p[1]+(.70+(i%4)*.25)*dt-2.8*dt*dt),p[2]+Math.sin(az)*speed*dt];
}
const previousNative=window.magpieNativeDraw;let frost=null;
function releaseFrost(){if(!frost)return;frost.scene.remove(frost.group);for(const g of frost.geo)g.dispose();for(const m of frost.mat)m.dispose();frost=null;}
function frostDraw(T,scene){
 if(id!==H||clip!=='cast'){if(frost)frost.group.visible=false;return;}
 if(!frost||frost.scene!==scene){releaseFrost();const group=new T.Group();scene.add(group);
  const sphere=new T.IcosahedronGeometry(1,2),edgeSource=new T.IcosahedronGeometry(1,1),edge=new T.EdgesGeometry(edgeSource,1),shardGeo=new T.OctahedronGeometry(1,0),spikeGeo=new T.ConeGeometry(1,1,5,1);
  edgeSource.dispose();const shellMat=new T.MeshBasicMaterial({color:0x79dfff,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide});
  const edgeMat=new T.LineBasicMaterial({color:0xc2f4ff,transparent:true,opacity:.19,depthWrite:false});
  const spikeMat=new T.MeshPhongMaterial({color:0x87d9ff,emissive:0x286caa,emissiveIntensity:.24,shininess:85,transparent:true,opacity:.72,depthWrite:false,flatShading:true});
  const shardMat=new T.MeshPhongMaterial({color:0xb8efff,emissive:0x397db9,emissiveIntensity:.45,transparent:true,opacity:.85,depthWrite:false,flatShading:true});
  const shield=new T.Group(),shell=new T.Mesh(sphere,shellMat),wire=new T.LineSegments(edge,edgeMat);shield.add(shell,wire);group.add(shield);
  const spikes=Array.from({length:24},()=>{let m=new T.Mesh(spikeGeo,spikeMat);group.add(m);return m;});
  const shards=Array.from({length:16},()=>{let m=new T.Mesh(shardGeo,shardMat);group.add(m);return m;});
  frost={scene,group,shield,shellMat,edgeMat,spikeMat,shardMat,spikes,shards,geo:[sphere,edge,shardGeo,spikeGeo],mat:[shellMat,edgeMat,spikeMat,shardMat]};
 }
 frost.group.visible=true;const t=clock,small=typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches,visible=star>=2&&t>=freezeAt&&(!shieldBreak||t<breakAt);
 frost.shield.visible=visible;
 if(visible){let a=smooth((t-freezeAt)/.18),center=vfxPoint(viewer.W[viewer.jidx.Root],0,1.02,0);frost.shield.position.set(...center);frost.shield.scale.set(1.12*a,1.18*a,1.12*a);frost.shield.rotation.y=t*.28;frost.shellMat.opacity=.12+.05*Math.sin(t*5)**2;frost.edgeMat.opacity=.10+.12*Math.sin(t*3)**2;}
 for(const m of frost.spikes)m.visible=false;
 let count=0;for(const p of targets()){if(!frozen(p,t))continue;let begin=star===3&&shieldBreak&&p[0]===0&&t>=breakAt?breakAt:freezeAt,growth=Math.max(.12,smooth((t-begin)/.23));for(let j=0;j<(small?4:8);j++){let m=frost.spikes[count++],a=j*2.39996,h=(.63+.72*(j%4)/3)*growth,r=.25+.14*(j%2);m.visible=true;m.position.set(p[0]+Math.cos(a)*r,h*.5+.045,p[1]+Math.sin(a)*r);m.rotation.set(.16*Math.sin(a),a,.19*Math.cos(a));m.scale.set(.11*growth,h,.13*growth);}}
 const age=t-breakAt,shatter=star>=2&&shieldBreak&&age>=0&&age<.8;
 for(let j=0;j<frost.shards.length;j++){let m=frost.shards[j];m.visible=shatter&&(!small||j<8);if(!m.visible)continue;let a=j*2.39996,s=.09+.03*(j%3),r=.56+age*(1.1+(j%4)*.3),y=Math.max(.065,.65+(j%4)*.22+age*.9-2.6*age*age);m.position.set(r*Math.cos(a),y,r*Math.sin(a));m.rotation.set(a+age*7,j+age*5,age*8);m.scale.set(s*(1-age/.9),s*2.0*(1-age/.9),s*.55);}
 frost.shardMat.opacity=shatter?Math.max(0,.82*(1-age/.8)):0;
}

let attackIce=null;
function disposeAttackIce(){if(!attackIce)return;attackIce.scene.remove(attackIce.group);for(const g of attackIce.geo)g.dispose();for(const m of attackIce.mat)m.dispose();attackIce=null;}
function drawAttackIce(T,scene){
 if(id!==H||clip!=='attack'){if(attackIce)attackIce.group.visible=false;return;}
 if(!attackIce||attackIce.scene!==scene){
  disposeAttackIce();let group=new T.Group();scene.add(group);
  const crystal=new T.OctahedronGeometry(1,0),coreGeo=new T.IcosahedronGeometry(1,0);
  const material=new T.MeshPhongMaterial({color:0x9fe5ff,emissive:0x3479b7,emissiveIntensity:.65,shininess:115,flatShading:true,transparent:true,opacity:.91,depthWrite:false});
  const hot=new T.MeshBasicMaterial({color:0xedfaff,transparent:true,opacity:.86,depthWrite:false});
  let projectile=new T.Group(),shell=new T.Mesh(crystal,material),inner=new T.Mesh(coreGeo,hot);projectile.add(shell,inner);group.add(projectile);
  const shards=Array.from({length:10},()=>{let m=new T.Mesh(crystal,material);m.visible=false;group.add(m);return m});
  attackIce={scene,group,projectile,shell,inner,shards,geo:[crystal,coreGeo],mat:[material,hot]};
 }
 const q=attackFlight(clock),pwr=1+.13*(star-1),small=typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches;
 attackIce.group.visible=true;let flying=clock>=q.rel&&clock<q.end;attackIce.projectile.visible=flying;
 if(flying){
  attackIce.projectile.position.set(...q.p);
  attackIce.projectile.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...q.f).normalize());
  attackIce.shell.rotation.y=clock*(q.v===1?17:5);
  let size=[.067,.095,.135][q.v]*pwr,len=[.24,.15,.19][q.v]*pwr;
  attackIce.shell.scale.set(size,len,size*.76);attackIce.inner.scale.set(size*.48,len*.48,size*.48);
 }
 let age=clock-q.end,shatter=q.valid&&age>=0&&age<.40,fade=C(1-age/.40);
 for(let j=0;j<attackIce.shards.length;j++){
  const m=attackIce.shards[j];m.visible=shatter&&(!small||j<5);if(!m.visible)continue;
  const p=attackSpark(j,age,q.dest,pwr),s=(.025+.012*(j%3))*pwr*fade;m.position.set(...p);m.rotation.set(j+age*7,j*.7+age*11,age*9+j);m.scale.set(s,s*(2.2+(j%3)*.4),s*.65);
 }
}

window.magpieNativeDraw=function(T,scene,camera,renderer){previousNative?.(T,scene,camera,renderer);try{frostDraw(T,scene);drawAttackIce(T,scene)}catch(e){if(frost)frost.group.visible=false;if(attackIce)attackIce.group.visible=false;console.warn('Snigur frost mesh',e)}};

const toggle=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=true;toggle.append(check,document.createTextNode(' Розбиття щита'));toggle.hidden=true;$('#trainingStatus').parentElement.append(toggle);check.onchange=()=>{shieldBreak=check.checked;syncTraining()};
const prevU=DomViewer.prototype._update;
DomViewer.prototype._update=function(dt){if(id===H)return pose(0,true);return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();return training.contact=contact()};
const prevCam=forgeCamera;
forgeCamera=function(dt){
 if(id===H){
  const rect=$('#viewport').getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height);
  const z=hasTargets()?dist():0,radial=clip==='cast',action=clip==='attack'||clip==='hit';
  const passiveView=clip==='passive';
  const fit=radial?Math.max(7.5,4+z*1.5,(z+.6)*3.1/aspect):
   action?Math.max(5.85+z*.50,(z+2.35)*1.76/aspect):
   passiveView?Math.max(6.9,6.1/aspect):(clip==='jump'||clip==='victory'?5.8:4.95)*Math.max(1,.87/aspect);
  // Keep the boots and frost outside the two-row touch controls.
  const controls=$('#viewport .camera').getBoundingClientRect();
  const occupied=Math.max(0,Math.min(.42,(rect.bottom-controls.top)/Math.max(1,rect.height)));
  const extra=Math.max(0,occupied-.125);
  viewer.dist=fit*(1+extra/(1-occupied));
  viewer.target=[0,(passiveView?.79:radial?.82:1.09)-viewer.dist*extra*.56,action?.43*z:0];
 }
 return prevCam(dt);
};
const prevCat=renderCatalog;
renderCatalog=function(){prevCat();const el=document.querySelector('[data-id="snigur"] .avatar');if(el)el.textContent='СН'};
const opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
const passive=document.createElement('button'),choice=document.createElement('option');
passive.dataset.clip=choice.value='passive';passive.textContent=choice.textContent='Морозна аура';
passive.onclick=()=>setClip('passive');
const heading=$('.bottomline .eyebrow'),oldHeading=heading?.textContent;
const prevLoad=load;
load=function(n){
 if(n===H){
  clips.passive=passive.textContent;$('#states').append(passive);$('#mobileClip').append(choice);
  if(heading)heading.textContent=oldHeading.replace('10',String(Object.keys(clips).length));
 }else if(id===H){
  passive.remove();choice.remove();delete clips.passive;$('#dummyDistance').min='2.5';
  if(training.preset==='custom')training.distance=Math.max(2.5,training.distance);
  if(heading)heading.textContent=oldHeading;
 }
 prevLoad(n);
 if(n===H){state.yaw=24;state.pitch=10;viewer._forgeCamera=null}
};
const prevClip=setClip;
setClip=function(c){
 if(id===H){
  if(['attack','cast','hit'].includes(c)){training.enabled=true;state.yaw=c==='cast'?-59:57;state.pitch=c==='cast'?24:13}
  if(c==='passive')state.pitch=20;
  viewer._forgeCamera=null;
 }
 return prevClip(c);
};
const prevS=syncTraining;
syncTraining=function(){
 prevS();
 toggle.hidden=id!==H||star<2;
 if(id!==H)return;
 const field=$('#dummyDistance'),el=$('#trainingStatus'),h=trainingContact();
 field.min='1.3';field.value=dist();$('#dummyValue').textContent=dist().toFixed(2)+' u';
 el.hidden=!hasTargets()&&clip!=='passive';
 el.style.color='#9de8ff';
 el.textContent=clip==='passive'?'МОРОЗНА АУРА':
  clip==='hit'?star===1?'ВЛУЧАННЯ':!shieldBreak||clock<.6?'КРИЖАНИЙ ЩИТ':h&&clock>=h.time?'НАПАДНИК ЗАМЕРЗ':'ЩИТ РОЗБИТО':
  clip==='cast'&&star>=2&&clock>=freezeAt&&(!shieldBreak||clock>=breakAt)?(!shieldBreak?'КРИЖАНИЙ ЩИТ':star===3?'НАПАДНИК ЗАМЕРЗ':'ЩИТ РОЗБИТО'):
  !h?'ПОЗА ДАЛЬНІСТЮ':clip==='cast'?clock<.68?'ВДИХ':clock<h.time?'КРИЖАНИЙ ПОДИХ':'ЗАМОРОЖЕНО · '+events().length:
  clock<.57?'ЗАМАХ':clock<h.time?'ПОЛІТ':'ВЛУЧАННЯ';
};
const prevInfo=renderInfo;
renderInfo=function(){
 if(id===H)data.ref=reference();
 prevInfo();
 if(id===H)$('#refnote').textContent='Снігуронька · '+star+'★ · три ракурси поточної моделі.';
};
window.snigurQA={model:MODELS[H],pose,scene,events,contact,duration:D,dist,releasePoint,attackEnd,reference,targets,frozen,attackFlight,release:()=>.57,impact:()=>.99,setShieldBreak:v=>{check.checked=shieldBreak=!!v;syncTraining()}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* Native voxel geometry draft for Character Forge — no external assets. */
(function(g){'use strict';
g.buildDereza=function(){
 const joints=[],parts=[],baseEuler={},pi=Math.PI,stages=[[1,1],[2,2],[3,3]];
 const F='#e2d7c3',FS='#b3a38e',FD='#897c6e',D='#46332c',L='#684735',M='#343b43',ML='#676e73',E='#9d9a8d',G='#bd914d',R='#892a31',RD='#502229',H='#4d3529',HL='#826348',K='#24252b';
 function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
 function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em});}
 // stacked tapered cross sections, stepped at visible voxel resolution
 function mass(j,c,rx,ry,rz,n,paint,st=[1,3]){for(let k=0;k<n;k++){let f=(k+.5)/n*2-1,w=Math.sqrt(Math.max(.12,1-f*f)),y=c[1]+f*ry;for(let i=-3;i<=3;i++){let x=i/3.5,depth=rz*w*Math.sqrt(Math.max(.15,1-x*x));B(j,[c[0]+x*rx*w,y,c[2]],[rx*w/3.5+.003,2*ry/n+.003,2*depth],paint(i,k,n),st)}}}
 function voxline(j,a,b,w,col,st=[1,3],em=0){let l=Math.hypot(...a.map((v,i)=>v-b[i])),n=Math.ceil(l/(w*.65));for(let i=0;i<=n;i++)B(j,a.map((v,k)=>v+(b[k]-v)*i/n),[w,w,w],col,st,em)}
 J('Root',null,[0,0,0]);J('Body','Root',[0,1.12,0]);J('Head','Body',[0,.68,.045]);
 for(const k of ['L','R']){let d=k==='L'?-1:1;J('Hip'+k,'Root',[d*.185,.93,0]);J('Knee'+k,'Hip'+k,[0,-.37,.095]);J('Hock'+k,'Knee'+k,[0,-.31,-.15]);J('Foot'+k,'Hock'+k,[0,-.13,.08]);J('Arm'+k,'Body',[d*.40,.45,0]);J('Elbow'+k,'Arm'+k,[0,-.34,0]);J('Hand'+k,'Elbow'+k,[0,-.29,0]);}
 J('Axe','HandR',[0,0,0]);J('Apron','Body',[0,-.09,.205]);J('Cape','Body',[0,.48,-.205]);
 mass('Body',[0,.21,0],.40,.40,.255,13,(i,k)=>Math.abs(i)===3?D:k<4?L:'#564038');
 for(let d of [-1,1])for(let q=0;q<7;q++){let u=q/6;B('Body',[d*(.19+.105*u),.47-.029*q,-.005],[.095,.071,.32-.022*q],q%3===0?FS:F);}
 for(let q=0;q<7;q++){let y=.33-.045*q;B('Body',[0,y,.228],[.13,.027,.025],q%2?L:D);}
 mass('Body',[0,-.08,0],.31,.17,.235,6,(i,k)=>k%3===0?FD:FS);
 // waist cinch, front belt, buckle, crossing leather harness
 B('Body',[0,-.025,0],[.61,.14,.49],D);B('Body',[0,-.025,.244],[.145,.125,.045],G);B('Body',[0,-.025,.271],[.075,.061,.018],D);
 for(let d of [-1,1]){for(let i=0;i<10;i++){let u=i/9;B('Body',[d*(.29-.27*u),.47-.43*u,.22+.025*Math.sin(pi*u)],[.066,.061,.043],i%4===0?L:D);}
  for(let i=0;i<5;i++){B('Body',[d*(.09+i*.045),.33+i*.038,.221],[.041,.034,.023],G,[2,3]);}}
 // Neck and goat skull, native long muzzle, squared nasal plane, forward ears
 mass('Head',[0,-.07,-.01],.135,.19,.135,7,(i,k)=>k%3===0?FS:F);
 mass('Head',[0,.15,-.005],.206,.225,.188,12,(i,k)=>k<3?FS:Math.abs(i)>2?FS:F);
 mass('Head',[0,.005,.165],.147,.11,.14,7,(i,k)=>k<2?FS:F);
 B('Head',[0,.016,.291],[.17,.064,.043],'#4b3835');B('Head',[0,-.047,.25],[.20,.025,.065],D);B('Head',[0,-.069,.242],[.16,.045,.088],FS);for(let d of [-1,1]){B('Head',[d*.081,-.033,.280],[.029,.026,.028],'#f4ebd5');B('Head',[d*.115,.032,.248],[.060,.064,.09],FS);}
 for(let d of [-1,1]){B('Head',[d*.055,.034,.315],[.044,.022,.013],K);B('Head',[d*.075,-.021,.285],[.034,.022,.025],FD);B('Head',[d*.142,.14,.144],[.104,.064,.041],FD);B('Head',[d*.143,.138,.181],[.084,.047,.033],'#3e2d29');B('Head',[d*.144,.137,.200],[.063,.028,.016],'#f4b545',[1,3],.12);B('Head',[d*.144,.137,.211],[.039,.012,.008],K);B('Head',[d*.131,.148,.217],[.013,.009,.006],'#fff4d8',[1,3],.12);for(let q=0;q<4;q++)B('Head',[d*(.102+q*.029),.165+q*.011,.171],[.034,.036,.054],q===0?FS:F); B('Head',[d*.123,.117,.184],[.040,.03,.021],FD);
  for(let i=0;i<6;i++){let u=i/5;B('Head',[d*(.172+.20*u),.19+.07*u,-.027-.04*u],[.054,.079*(1-.65*u),.091*(1-.5*u)],i%2===0?FS:F);if(i>0&&i<5)B('Head',[d*(.18+.20*u),.19+.07*u,.015-.04*u],[.041,.043*(1-.55*u),.018],'#9c7065');}
  for(let i=0;i<5;i++){let u=i/4;B('Head',[d*(.105+.022*i),.161+.016*i,.204-.008*i],[.046,.045,.045],i%2?FS:F);}
  for(let i=0;i<12;i++){let a=i*Math.PI/6;B('Head',[d*.25+.031*Math.cos(a),.105+.040*Math.sin(a),.011],[.020,.020,.023],G);}
  for(let i=0;i<7;i++){let u=i/6;B('Head',[d*(.165+.021*Math.sin(pi*u)),.075-.14*u,.07-.035*u],[.065-.015*u,.054,.084],i%3===0?FS:F);}
 }
 // brow tuft and layered beard taper; do not extend into chest harness
 for(let i=0;i<5;i++){let u=i/4;B('Head',[0,.28+.018*Math.sin(i),.103-.034*i],[.19-.018*i,.075,.075],i%2?FS:F);B('Head',[0,-.095-.045*i,.18-.014*i],[.16-.024*i,.061,.083],i%2?FS:F);}
 for(let rank=0;rank<3;rank++){let st=stages[rank],a=1+.14*rank;
  for(let d of [-1,1]){for(let i=0;i<19;i++){let u=i/18,th=3.82-4.50*u;let x=d*(.275+(.175*Math.cos(th)+.025*u)*a),y=.405+(.18*Math.sin(th))*a,z=-.075-.11*Math.sin(pi*u)+.105*u;let w=(.113*(1-u)+.027)*a;B('Head',[x,y,z],[w,w*.93,w],i%4===0?HL:H,st);if(rank>0&&i>=5&&i<=6||rank===2&&i===12)B('Head',[x,y,z],[w+.009,w*.88+.007,w+.009],G,st);}}
  // shoulders: fur silhouette at rank 1, stepped layered armor on 2 and 3
  for(let k of ['L','R']){let d=k==='L'?-1:1;for(let i=0;i<7;i++){let u=i/6,x=d*(.04+.07*Math.sin(i*1.6));B('Arm'+k,[x,.025-.055*u,-.03],[.23-.065*u,.067,.25-.035*u],i%3===0?FS:F,st);}
   if(rank>0){for(let i=0;i<5;i++){let u=i/4;B('Arm'+k,[d*(.025+.055*u),.085-.045*u,0],[.22+.12*Math.sin(pi*u/2),.065,.27+.06*rank],i%2?M:ML,st);B('Arm'+k,[d*(.13+.055*u),.075-.045*u,.02],[.037,.066,.32+.04*rank],i===0?G:E,st);}
    for(let i=0;i<3;i++){let u=i/2;B('Arm'+k,[d*(.05+.06*u),.15+.04*u,-.09],[.083*(1-.45*u),.09,.075],rank===2?E:ML,st);}for(let i=0;i<3;i++){let z=-.115+i*.115;B('Arm'+k,[d*.14,.065,z],[.045,.047,.045],G,st);}if(rank===2){for(let j=0;j<5;j++){let v=j/4;B('Arm'+k,[d*(.13+.075*v),.065-.048*v,-.02],[.13-.035*v,.060,.33-.028*v],j%2?RD:R,st);B('Arm'+k,[d*(.19+.07*v),.135-.045*v,-.04],[.065-.009*v,.077,.078],j%2?ML:E,st);}}}
  }
  // layered fur mantle, chest contour and etched plates.
  for(let d of [-1,1]){for(let i=0;i<7;i++){let u=i/6,x=d*(.09+.25*u),y=.46-.12*u;B('Body',[x,y,.185+.037*Math.sin(pi*u)],[.083,.095,.115],i%3?F:FS,st);if(rank>0)B('Body',[x,y-.08,.273],[.074,.042,.032],rank===2?RD:M,st);}
   if(rank>0)for(let i=0;i<6;i++){let u=i/5;B('Body',[d*(.092+.12*u),.245-.042*i,.255+.03*Math.sin(pi*u)],[.19-.045*u,.052,.09],i%2?ML:M,st);B('Body',[d*(.17+.10*u),.245-.042*i,.292],[.029,.05,.025],i===0?G:E,st);}
   if(rank===2)for(let i=0;i<8;i++){let u=i/7;B('Arm'+(d<0?'L':'R'),[d*(.10+.08*u),.17-.045*u,-.08],[.14,.073,.28-.07*u],i%3?R:RD,st);}
  }
  if(rank===2){
   for(let d of [-1,1]){
    const j='Arm'+(d<0?'L':'R');for(let i=0;i<5;i++){let u=i/4;B(j,[d*(.15+.09*u),.10-.047*u,.035],[.21-.045*u,.074,.31-.025*u],i%2?M:ML,st);B(j,[d*(.25+.04*u),.10-.047*u,.04],[.04,.073,.30-.025*u],G,st);}
    for(let i=0;i<4;i++){let u=i/3;B(j,[d*(.20+.045*u),.17+.045*u,-.065],[.085*(1-.5*u),.080,.085*(1-.5*u)],i===0?M:E,st);}
    const f='Elbow'+(d<0?'L':'R');for(let i=0;i<5;i++)B(f,[d*.09,-.055-.044*i,.07],[.13,.052,.17],i%2?M:ML,st);B(f,[0,-.18,.155],[.13,.09,.04],G,st);
   }
   for(let i=0;i<5;i++)B('Body',[0,.35-.055*i,.303],[.075+.015*i,.051,.035],i%2?M:G,st);
  }
  // combat apron and layered red cloak
  for(let i=0;i<9;i++){let u=i/8,w=(.22+.07*rank)*(1-.26*u);B('Apron',[0,-.04-.043*i,.017+.024*Math.sin(pi*u)],[w,.049,.043],rank===0?RD:R,st);if(i>1&&i<7)for(let d of [-1,1])B('Apron',[d*(w/2-.017),-.04-.043*i,.043],[.022,.047,.016],rank===2?G:RD,st);}
  if(rank===2){for(let d of [-1,1]){for(let q=0;q<4;q++)B('Head',[d*(.102+q*.022),.246-q*.033,.139+.012*q],[.027,.04,.025],R,st);for(let q=0;q<7;q++){let v=q/6;B('Body',[d*(.095+.022*v),.36-.050*q,.233],[.21-.045*v,.057,.085],q%3===0?ML:M,st);B('Body',[d*(.185-.018*v),.36-.05*q,.27],[.035,.057,.033],q%2?ML:E,st);}}for(let d of [-1,1]){for(let i=0;i<7;i++){let u=i/6;B('Body',[d*(.16+.19*u),.47-.04*u,-.10],[.19,.084,.26],i%2?RD:R,st);B('Body',[d*(.16+.19*u),.44-.05*u,.16],[.14,.073,.14],i%2?R:'#a64043',st);}for(let i=0;i<4;i++){B('Body',[d*(.04+.037*i),.345-.029*i,.295],[.039,.042,.022],i%2?G:ML,st);}}for(let i=0;i<13;i++){let u=i/12,w=.89+.38*u;for(let j=-4;j<=4;j++){if(i>9&&Math.abs(j)>(i===12?2:3))continue;B('Cape',[j*w/9,-.05-.073*i,-.06-.22*u-.025*Math.cos(j)],[w/9+.004,.067,.039],Math.abs(j)===4?RD:j===0?'#ab4042':j%3===0?RD:R,st);}}}
  if(rank>0)for(let d of [-1,1])for(let i=0;i<5;i++){let u=i/4;B('Head',[d*(.13+.015*Math.sin(i)),.08-.062*u,-.115-.033*u],[.075,.079,.095],i%2?FS:F,st);}
  // Forged axe: long crescent cutting edge, cutaway beard and a thick central eye.
  const len=.82+.08*rank, scale=1+.12*rank;
  B('Axe',[0,.23,0],[.075,1.30+.16*rank,.083],H,st); B('Axe',[0,-.415,0],[.112,.10,.108],M,st);
  for(let i=0;i<20;i++)B('Axe',[0,-.395+.027*i,0],[.091,.024,.098],i%3?RD:L,st);
  for(let i=0;i<4;i++){let y=len-.24+i*.085;B('Axe',[0,y,0],[.15,.087,.165],i%2?M:ML,st);B('Axe',[0,y,.09],[.084,.055,.022],i===1?G:M,st);}
  B('Axe',[0,len+.10,0],[.10,.09,.11],M,st);
  const profile=[[0,.29,.41],[.12,.235,.53],[.26,.15,.61],[.40,.07,.63],[.55,.025,.59],[.70,.015,.52],[.85,.06,.43],[1,.15,.32]];
  const get=(u,i)=>{let n=Math.max(0,Math.min(profile.length-2,profile.findIndex(p=>p[0]>=u)-1)),a=profile[n],b=profile[n+1],f=(u-a[0])/(b[0]-a[0]);f=Math.max(0,Math.min(1,f));return a[i]+(b[i]-a[i])*f;};
  for(const side of rank===2?[-1,1]:[-1]){let k=side===1?.79:1;
   for(let i=0;i<27;i++){let u=i/26,y=len+(-.46+.70*u)*scale*k,inner=get(u,1)*scale*k,edge=get(u,2)*scale*k,bevel=Math.min(.09*scale, (edge-inner)*.42),h=.70*scale*k/26+.003;
    B('Axe',[side*(inner+edge-bevel)/2,y,0],[edge-inner-bevel,h,.115-.04*u],rank===2?'#444049':'#4b565f',st);
    B('Axe',[side*(edge-bevel*.55),y,0],[bevel,h,.075],rank===2?'#c94835':'#a2abb2',st,rank===2?.12:0);
    B('Axe',[side*(edge-.012),y,0],[.024,h,.044],rank===2?'#ff8b4e':'#d7d9d4',st,rank===2?.45:0);
    if(i>7&&i<22){let x=inner+(edge-inner)*.35;B('Axe',[side*x,y,.063],[.025,h,.012],rank===2?'#8f3732':'#707b80',st,rank===2?.13:0);}
   }
   // riveted gold collar and asymmetric inlaid diamond rather than decorative stripes
   for(let j=0;j<7;j++){let v=(j-3)/3, w=.018+.075*(1-Math.abs(v));for(let d of [-1,1])B('Axe',[side*.24*scale*k,len-.12+v*.085,d*.071],[w,.028,.017],rank===2?'#f97642':G,st,rank===2?.30:0);}
  }
  if(rank<2)for(let i=0;i<8;i++){let u=i/7;B('Axe',[.075+.13*u,len-.08+.09*u,0],[.038,.14*(1-u)+.025,.115*(1-u)+.02],ML,st);}

 }
 for(let k of ['L','R']){let d=k==='L'?-1:1;
  mass('Arm'+k,[0,-.17,0],.151,.20,.151,8,(i,k)=>Math.abs(i)===3?FS:F);mass('Elbow'+k,[0,-.14,0],.123,.165,.129,7,(i,k)=>Math.abs(i)>2?D:L);
  for(let i=0;i<4;i++){let y=-.07-.047*i;B('Elbow'+k,[0,y,.015],[.24,.037,.24],i%2?D:L,[1,1]);B('Elbow'+k,[0,y,.015],[.25,.04,.255],i%2?M:ML,[2,3]);}
  B('Hand'+k,[0,-.045,0],[.18,.15,.18],D);for(let i=0;i<4;i++)B('Hand'+k,[(i-1.5)*.043,-.055,.087],[.04,.105,.043],FS);B('Hand'+k,[-d*.095,-.018,.04],[.06,.09,.08],F);
  mass('Hip'+k,[0,-.17,0],.16,.22,.17,9,(i,k)=>Math.abs(i)===3?FS:F);mass('Knee'+k,[0,-.13,0],.105,.18,.115,7,(i,k)=>Math.abs(i)===3?FD:FS);
  B('Hip'+k,[0,-.18,.125],[.23,.26,.12],M,[2,3]);B('Hip'+k,[0,-.19,.194],[.19,.20,.035],ML,[2,3]);for(let q=0;q<4;q++){B('Knee'+k,[0,-.055-.044*q,.10],[.19-.015*q,.052,.09],q%2?M:ML,[3,3]);}B('Hock'+k,[0,-.035,.10],[.15,.095,.07],M,[3,3]);
  for(let i=0;i<5;i++){let u=i/4;B('Hip'+k,[d*(.125+.008*Math.sin(i)),.008-.067*i,-.005],[.063,.078,.14-.01*u],i%3===0?FS:F,[1,3]);}B('Hock'+k,[0,-.055,0],[.15,.19,.16],FD);B('Foot'+k,[0,-.025,.035],[.18,.10,.24],K);for(let i of [-1,1])B('Foot'+k,[i*.054,-.032,.128],[.087,.095,.10],M);
 }
 return {joints,parts,baseEuler};
};
})(typeof window==='undefined'?globalThis:window);

;(function(g){'use strict';
const PI=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
// V5: continuous authored poses; one rigid grip, reach-clamped arm IK.
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function track(keys,u){let i=keys.findIndex(k=>k[0]>=u);if(i<=0)return keys[i===0?0:keys.length-1].slice(1);let a=keys[i-1],b=keys[i],dt=b[0]-a[0],x=(u-a[0])/dt;return a.slice(1).map((v,j)=>{let k=j+1,delta=(b[k]-v)/dt,prev=i>1?(v-keys[i-2][k])/(a[0]-keys[i-2][0]):0,next=i+1<keys.length?(keys[i+1][k]-b[k])/(keys[i+1][0]-b[0]):0;const slope=(p,q)=>p*q>0?2*p*q/(p+q):0;let m=slope(prev,delta)*dt,n=slope(delta,next)*dt;return (2*x*x*x-3*x*x+1)*v+(x*x*x-2*x*x+x)*m+(-2*x*x*x+3*x*x)*b[k]+(x*x*x-x*x)*n;});}
// V7 combat choreography. Independent authored body, pelvis and weapon tracks.
// All variants share the same neutral stance and keep the weapon in two hands.
const ATK_BODY=[
 [[0,0,0,0,0,0,0],[.12,18,8,7,.035,-.035,-.04],[.28,42,-19,13,.08,.035,-.10],[.36,26,-8,6,.05,.01,-.05],[.46,-18,18,-8,-.04,-.055,.10],[.58,-40,26,-12,-.09,-.07,.15],[.71,-24,13,-8,-.06,-.035,.10],[.87,-7,4,-2,-.02,-.01,.025],[1,0,0,0,0,0,0]],
 [[0,0,0,0,0,0,0],[.14,-21,9,-9,-.05,-.055,-.05],[.30,-46,10,-15,-.09,-.08,-.06],[.37,-27,8,-8,-.05,-.05,0],[.48,20,16,10,.05,-.07,.11],[.60,43,9,13,.10,-.04,.13],[.73,21,3,7,.05,-.02,.08],[.89,6,0,2,.02,0,.02],[1,0,0,0,0,0,0]],
 [[0,0,0,0,0,0,0],[.14,18,19,7,.03,-.07,-.04],[.30,33,30,12,.07,-.12,-.09],[.37,20,20,8,.04,-.10,-.02],[.46,-13,-10,-6,-.035,-.035,.11],[.57,-34,-23,-10,-.08,.04,.16],[.69,-19,-10,-6,-.04,0,.10],[.86,-5,2,-2,-.01,-.01,.02],[1,0,0,0,0,0,0]]
];
function pose(mode,u,m,variant=0){const p=Object.fromEntries(m.joints.map(j=>[j.n,{r:[0,0,0],t:[0,0,0]}]));const r=(n,x,y,z)=>p[n].r=[x,y,z];const t=(n,x,y,z)=>p[n].t=[x,y,z];let a=u*2*PI,w=Math.sin(a),yaw=0,bend=0,roll=0,twist=0,rx=0,ry=0,rz=0,walk=mode==='walk',spin=mode==='spin',attack=mode==='attack',cast=mode==='cast',direction=variant===1?-1:1;
 if(attack)[yaw,bend,roll,rx,ry,rz]=track(ATK_BODY[variant%3],u);
 if(spin){
  let [angle,lean,lateral,depth]=track([[0,0,0,0,0],[.075,-24,14,.025,-.035],[.15,-47,22,.045,-.065],[.25,24,17,.025,-.045],[.39,150,8,-.025,.015],[.53,270,5,-.035,.025],[.66,352,12,.02,.01],[.75,374,6,.025,0],[.87,360,0,0,0],[1,360,0,0,0]],u);
  twist=angle*direction;bend=lean;roll=direction*8*Math.sin(PI*u);rx=lateral*direction;rz=depth;ry=-.08*Math.sin(PI*u);yaw=direction*track([[0,0],[.15,-22],[.30,18],[.55,10],[.74,-8],[1,0]],u)[0];r('Root',0,twist,0);
 }
 if(cast){[yaw,bend,roll,ry,rz]=track([[0,0,0,0,0,0],[.17,-10,19,4,-.085,-.04],[.31,-7,24,5,-.10,-.05],[.44,0,-24,0,.04,.06],[.53,0,-16,0,0,.04],[.69,0,-5,0,-.015,.01],[1,0,0,0,0,0]],u);}
 t('Root',rx,ry+(walk?.03*(1-Math.cos(2*a)):0),rz);r('Body',bend+(walk?5:0),yaw+(walk?6*w:mode==='idle'?1.5*w:0),roll);r('Head',-bend*.50+(cast?-5:0),-yaw*.63,-roll*.40);
 r('ArmR',-12,0,18);r('ElbowR',-32,0,0);r('HandR',0,0,0);r('Axe',0,0,0);r('ArmL',-12,0,-18);r('ElbowL',-28,0,0);
 for(const k of ['L','R']){let d=k==='L'?-1:1,s=d*w;
  if(walk){r('Hip'+k,29*s,0,d*6);r('Knee'+k,Math.max(0,-35*s),0,0);r('Hock'+k,-13*s,0,0);r('Foot'+k,-10*s,0,0);}
  else if(spin){let f=cl((u-.10)/.69),step=Math.sin(PI*f*4+(d===direction?0:PI)),envelope=Math.sin(PI*f),lift=Math.max(0,step)*envelope;r('Hip'+k,-5+22*step*envelope,d*6+direction*14*envelope,d*(6+5*envelope));r('Knee'+k,6+31*lift,0,0);r('Hock'+k,-2-17*lift,0,0);r('Foot'+k,1+12*lift,0,0);t('Hip'+k,d*.045*envelope,.025*lift,.055*step*envelope);}
  else if(attack){let lead=d===(variant===1?1:-1),f=track([[0,0,0],[.15,-.035,0],[.28,-.04,.01],[.42,.09,.055],[.49,.14,0],[.64,.13,0],[.79,.035,.035],[1,0,0]],u),weight=Math.sin(PI*u),z=lead?f[0]:-f[0]*.32,lift=lead?f[1]:.025*weight;r('Hip'+k,-5+(lead?-13:12)*weight,d*(lead?12:5)*weight,d*(6+4*weight));r('Knee'+k,6+(lead?17:10)*weight+lift*130,0,0);r('Hock'+k,-2-9*weight,0,0);r('Foot'+k,1+(lead?8:-5)*weight,0,0);t('Hip'+k,d*.025*weight,lift,z);}
  else {let en=cast?Math.sin(PI*u):0;r('Hip'+k,-5-9*en,0,d*(6+4*en));r('Knee'+k,6+17*en,0,0);r('Hock'+k,-2-8*en,0,0);r('Foot'+k,1,0,0);}
 }
 r('Apron',walk?6*w:-bend*.35,0,yaw*.20);r('Cape',walk?7*w:8*Math.sin(a)*Math.sin(PI*u)+bend*.45,spin?-direction*42*Math.sin(PI*u):yaw*.60,roll*.60);return p;}
function axesY(y,ref){y=unit(y);let x=sub(ref,mul(y,dot(ref,y)));if(Math.hypot(...x)<.05)x=sub([0,0,1],mul(y,y[2]));x=unit(x);let z=unit(cross(x,y));x=unit(cross(y,z));return [x,y,z];}
// V6: solve both arms against one rigid weapon. Never clamp the hands independently.
// Right hand leads; the left hand drives the lower end of the shaft.
const GRIP=.31, MAXREACH=.608, MINREACH=.065;
// Lower ready position keeps the face and horns visible.
const carry=[.19,1.22,.43,77,12,8];
const ATTACKS=[
 [[0,...carry],[.12,.27,1.32,.37,83,37,12],[.28,.34,1.67,.31,98,68,12],[.36,.37,1.62,.39,75,48,5],[.47,.24,1.30,.53,9,11,0],[.58,.04,1.14,.56,-53,-13,4],[.70,-.09,1.12,.43,-78,-8,12],[.87,.09,1.20,.43,35,10,9],[1,...carry]],
 [[0,...carry],[.13,.14,1.22,.48,18,7,48],[.28,-.20,1.30,.37,-83,9,160],[.36,-.28,1.42,.43,-75,18,180],[.46,-.24,1.30,.53,-9,11,180],[.58,.14,1.20,.56,55,-7,155],[.70,.29,1.17,.43,91,5,85],[.88,.20,1.22,.43,77,12,12],[1,...carry]],
 [[0,...carry],[.13,.27,1.17,.39,85,-17,8],[.29,.34,1.04,.31,100,-36,10],[.36,.37,1.13,.39,75,-18,5],[.47,.24,1.30,.53,9,13,0],[.58,.04,1.48,.56,-53,43,4],[.70,-.09,1.56,.43,-78,58,12],[.87,.09,1.28,.43,40,22,9],[1,...carry]]
];
const SPINS=[
 [[0,...carry],[.10,.22,1.19,.43,64,5,12],[.18,.34,1.19,.42,94,5,0],[.32,.36,1.25,.44,92,3,0],[.54,.37,1.23,.42,92,-2,0],[.68,.37,1.24,.42,92,5,0],[.81,.22,1.23,.43,75,10,8],[1,...carry]],
 [[0,...carry],[.10,.11,1.22,.43,35,5,42],[.18,-.19,1.20,.44,-87,4,172],[.32,-.24,1.26,.45,-91,3,180],[.54,-.23,1.24,.44,-92,-3,180],[.68,-.22,1.26,.44,-90,5,165],[.83,.08,1.24,.43,24,10,28],[1,...carry]]
];
const CAST=[[0,...carry],[.18,.18,1.12,.46,71,-8,12],[.32,.20,1.13,.46,83,-12,9],[.44,.24,1.25,.46,84,5,9],[.56,.22,1.25,.49,78,8,9],[.75,.19,1.22,.43,77,12,8],[1,...carry]];
function solveArm(world,mode,u,variant=0){
 const root=world.Root,base=root([0,0,0]);
 let k=mode==='attack'?track(ATTACKS[variant%3],u):mode==='spin'?track(SPINS[variant%2],u):mode==='cast'?track(CAST,u):[...carry];
 if(mode==='walk'){let w=Math.sin(u*2*PI);k[1]+=.024*Math.cos(u*4*PI);k[2]+=.04*w;k[3]+=4*w;}
 // Retain a physical grip even during hit reactions, jump, death and victory.
 const [x,y,z,yaw,pitch,roll]=k,theta=yaw*PI/180,phi=pitch*PI/180;
 const axis=[Math.sin(theta)*Math.cos(phi),Math.sin(phi),Math.cos(theta)*Math.cos(phi)],ref=[Math.cos(theta),0,-Math.sin(theta)];
 let Y=unit(sub(root(axis),base)),X=unit(sub(root(ref),base)),Z=unit(cross(X,Y)),rho=roll*PI/180;X=unit(add(mul(X,Math.cos(rho)),mul(Z,Math.sin(rho))));
 const frame=(o,y,ref)=>({o,axes:axesY(y,ref)}),R=world.ArmR([0,0,0]),L=world.ArmL([0,0,0]);
 // Transform lower-hand constraint into the same upper-hand coordinate.
 const LC=add(L,mul(Y,GRIP)),clampBall=(p,c)=>{let v=sub(p,c),n=Math.hypot(...v);return n>MAXREACH?add(c,mul(v,MAXREACH/n)):p;};
 let h=root([x,y,z]);
 // Project onto the intersection of both shoulder reach spheres, keeping the shaft rigid.
 for(let j=0;j<20;j++){h=clampBall(h,R);h=clampBall(h,LC);}
 const left=add(h,mul(Y,-GRIP));
 function limb(sh,p,d,ref){let v=sub(p,sh),n=Math.hypot(...v),dir=unit(v),len=Math.max(MINREACH,Math.min(.629,n)),along=(.34*.34-.29*.29+len*len)/(2*len),pole=sub(root([d,-.58,-.16]),base);pole=unit(sub(pole,mul(dir,dot(pole,dir))));let el=add(add(sh,mul(dir,along)),mul(pole,Math.sqrt(Math.max(0,.34*.34-along*along))));return {arm:frame(sh,sub(sh,el),ref),fore:frame(el,sub(el,p),ref)};}
 const right=limb(R,h,1,X),leftArm=limb(L,left,-1,mul(X,-1)),hand=frame(h,Y,X),off=frame(left,Y,mul(X,-1));
 return {ArmR:right.arm,ElbowR:right.fore,HandR:hand,Axe:hand,ArmL:leftArm.arm,ElbowL:leftArm.fore,HandL:off};
}
g.derezaPose=pose;g.derezaArm=solveArm;
})(typeof window==='undefined'?globalThis:window);

/* D E R E Z A / 017 — DRAFT; art gate: native WebGL screenshots required. */
;(function installDereza(){
'use strict';
const H='dereza';if(MODELS[H])return;
const model=window.buildDereza(),C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},pi=Math.PI,T=2*pi;
const data={name:'Коза-дереза',no:17,price:2,role:'melee',class:'Танк / Воїн',origin:'Обійстя',hp:[800,1440,2600],atk:[55,99,178],range:1,as:.75,move:1.55,mana:100,colors:['#46332c','#e2d7c3','#343b43','#bd914d','#892a31'],q:'Провокація',qt:'Примушує ворогів поблизу атакувати Козу-дерезу, підвищує її броню.',p:'Скажений оберт',pt:'При отриманні удару має шанс завдати кругового контрудару з чистою шкодою. У стенді: кліп отримання удару.',e2:'Сталеві обладунки, золоті кільця рогів.',e3:'Багряна мантія, темна броня і дволеза сокира.',notes:'V7: три дворучні удари, два напрямки контроберту, динамічна робота ніг та корпусу, посилені бойові VFX. Контрудар — 100/150/200 чистої шкоди (попередні значення стенду). Ціна, характеристики, шанс, радіус і тривалість — лише параметри стенду, не затверджений баланс.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#30282a"/><text x="320" y="180" text-anchor="middle" fill="#e2d7c3" font-size="36">Коза-дереза · WIP</text></svg>');
info[H]=data;MODELS[H]={...model,meta:{id:H,version:'0.7.0',name:data.name,archetype:'Axe',deathEffect:'voxel_fracture_v1',skills:{q:{id:'taunt',radius:2,armorBonus:15,duration:2.5,preview:true},p:{id:'counter_spin',trigger:'incoming_attack',chance:.25,damageType:'pure',radius:1.55,damage:[100,150,200],preview:true,damageBalance:'provisional'}}}};
const durations={idle:3,walk:.90,attack:1.28,cast:1.95,hit:1.02,death:2,stun:1.4,knock:.9,jump:1.1,victory:2.1};
let spinSerial=0,forcedVariant=null;const variant=()=>forcedVariant===null?(clip==='hit'?spinSerial%2:((attackIndex-1)%3+3)%3):forcedVariant%(clip==='hit'?2:3);const D=()=>durations[clip]||1.2,action=()=>clip==='hit'?'spin':clip;const prevClip=setClip;setClip=function(c){if(id===H&&c==='hit')spinSerial++;return prevClip(c)};
function pose(t,initial=false){const A=initial?'idle':action(),u=C(t/(initial?durations.idle:D())),P=viewer.pose,I=viewer.jidx;
 const p=window.derezaPose(A,u,model,initial?0:variant());if(A==='death'){p.Root.r=[0,0,-68*S(u*3)];p.Body.r=[-12*S(u*3),0,0];}if(A==='jump'||A==='victory')p.Root.t[1]+=.22*Math.sin(pi*u);if(A==='stun')p.Body.r[2]=6*Math.sin(u*T*2);if(A==='knock')p.Root.t[2]-=.16*Math.sin(pi*u);
 for(const [n,v] of Object.entries(p)){const q=P[I[n]];if(q){q.r=v.r;q.t=v.t;q.w=0}}viewer._fk(0);
 const world=Object.fromEntries(model.joints.map(j=>[j.n,v=>vfxPoint(viewer.W[I[j.n]],...v)])),arm=window.derezaArm(world,A,u,initial?0:variant());
 if(arm)for(const [n,f] of Object.entries(arm)){let [x,y,z]=f.axes;viewer.W[I[n]]=[...x,0,...y,0,...z,0,...f.o,1];}
 if(!['death','jump','victory'].includes(A)){let low=Infinity;for(let p of model.parts){if(!p.j.startsWith('Foot')||star<p.st[0]||star>p.st[1])continue;let w=viewer.W[I[p.j]],y=vfxPoint(w,...p.c)[1],ext=(Math.abs(w[1])*p.s[0]+Math.abs(w[5])*p.s[1]+Math.abs(w[9])*p.s[2])*.5;low=Math.min(low,y-ext)}if(Number.isFinite(low))for(let w of viewer.W)w[13]+=.025-low;}
}
const cache=new Map();function blade(t){const key=[star,clip,variant(),Math.round(t*240)].join('/');if(cache.has(key))return cache.get(key);let W=viewer.W,P=viewer.pose,point;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(Math.max(0,t));let a=viewer.W[viewer.jidx.Axe],len=.82+.08*(star-1),k=1+.12*(star-1);point={edge:vfxPoint(a,-.63*k,len-.18*k,0),mid:vfxPoint(a,-.20*k,len-.27*k,0),heel:vfxPoint(a,-.41*k,len-.46*k,0),back:vfxPoint(a,.63*k*.79,len-.18*k*.79,0)};}finally{viewer.W=W;viewer.pose=P}if(cache.size>1400)cache.clear();cache.set(key,point);return point;}
const dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?3.5:training.preset==='near'?1.0:1.30;
function targets(){const z=dist();return clip==='cast'||clip==='hit'?[[0,z],[-1.20,.7],[1.20,.7]]:[[0,z]];}
const roarTime=()=>.44*D();const aggroAt=(x,z)=>roarTime()+.22*Math.min(1,Math.hypot(x,z)/2);
let contactKey='',contactValue=null;function contact(){if(!training.enabled||clip!=='attack')return null;const z=dist(),key=[star,z,clip,variant()].join('/');if(contactKey===key)return contactValue;let best=null;for(let t=.33*D();t<=.69*D();t+=1/120){let a=blade(t);for(let p of [a.edge,a.mid,a.heel]){let dx=p[0],dy=Math.max(0,Math.abs(p[1]-1.02)-.34),dz=p[2]-z,err=Math.hypot(dx,dy,dz);if(err<.37&&(!best||t<best.time))best={type:'hit',time:t,point:p,preview:true};}if(best)break;}contactKey=key;return contactValue=best;}
// Counter targets use the angle of the real cutting edge as their impact clock.
// Radius and damage mechanics stay unchanged; the visual hit arrives during the sweep.
const counterCache=new Map();
function counterAt(x,z){const key=[star,x,z,variant()].join('/');if(counterCache.has(key))return counterCache.get(key);let best=Infinity,when=.43*D();for(let i=0;i<=72;i++){let t=(.18+.56*i/72)*D(),b=blade(t);let d=Math.abs(Math.atan2(b.edge[0]*z-b.edge[2]*x,b.edge[0]*x+b.edge[2]*z));if(d<best){best=d;when=t;}}counterCache.set(key,when);if(counterCache.size>80)counterCache.delete(counterCache.keys().next().value);return when;}
function derezaDamageState(points,events,t,maxHP=500){
 return points.map(([x,z],target)=>{let hit=events.filter(e=>e.target===target&&e.time<=t),damage=Math.min(maxHP,hit.reduce((sum,e)=>sum+e.amount,0));return {target,x,z,maxHP,hp:maxHP-damage,damage,hit:hit.length>0,hitTime:hit.length?hit[hit.length-1].time:null};});
}
function derezaCounterEvents(points,rank,impactTime){return points.flatMap(([x,z],target)=>Math.hypot(x,z)<=1.55?[{type:"damage",skill:"counter_spin",damageType:"pure",target,time:impactTime(x,z),amount:[100,150,200][rank-1],point:[x,.96,z]}]:[]);}
function counterEvents(){return clip==='hit'?derezaCounterEvents(targets(),star,counterAt):[];}
function damageEvents(){if(clip==='hit')return counterEvents();if(clip==='attack'){let h=contact();if(h)return [{...h,type:'damage',skill:'attack',damageType:'physical',target:0,amount:data.atk[star-1]}];}return [];}
function damageState(t=clock){return derezaDamageState(targets(),damageEvents(),t);}
function scene(){
 if(clip==='death'||!training.enabled&&clip!=='cast'&&clip!=='hit')return [];
 let out=[];const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});
 for(const st of damageState()){let {x,z,hp,maxHP,hitTime}=st,aggro=clip==='cast'&&clock>=aggroAt(x,z)&&Math.hypot(x,z)<=2,impact=hitTime!==null?clock-hitTime:Infinity,affected=aggro||impact>=0&&impact<.19;
 let recoil=impact>=0&&impact<.23?Math.sin(pi*impact/.23)*.095:0,dx=x/Math.max(.5,Math.hypot(x,z))*recoil,dz=z/Math.max(.5,Math.hypot(x,z))*recoil;
 box([x,.055,z],[.42,.11,.44],'#394550');box([x,.44,z],[.13,.68,.15],'#766650');
 box([x+dx,.92,z+dz],[.40,.53,.30],affected?'#d97555':'#a98060');box([x+dx,1.32,z+dz],[.29,.28,.29],affected?'#e1a47c':'#c6af91');
 for(let d of [-1,1])box([x+d*.30+dx,.92,z+dz],[.18,.39,.22],affected?'#c86f57':'#9e7659');
 const width=.44,f=hp/maxHP;
 box([x,1.58,z],[.48,.064,.071],'#182028');
 if(f>0)box([x-width/2+width*f/2,1.58,z+.045],[width*f,.037,.029],f<.45?'#e47538':'#60c67b');
 if(aggro)box([x,1.65,z],[.44,.024,.035],'#d65337');
 }
 return out;
}
const path=(fn,n=24)=>Array.from({length:n+1},(_,i)=>fn(i/n));
window.forgeVfxV2.register(H,f=>{
 const {t,clip,star,joint,ribbon,glow,ground,small}=f,u=t/D(),power=1+.13*(star-1),hot='#fff1cc',orange='#ff984f',red='#bc3436',dark='#572029';
 const flare=(p,age,gain=1,count=5)=>{if(age<0||age>.48)return;let a=(1-age/.48)**1.5;glow(p,.43*power,orange,.78*a*gain);glow(p,.15*power,hot,.98*Math.exp(-age*17)*gain);let cross=path(k=>[p[0]+(k-.5)*.62*(.35+age*2),p[1]+(k-.5)*.45,p[2]+(k-.5)*.15],9);ribbon(cross,.042*power,hot,a*.92*gain);for(let i=0;i<count;i++){let az=i*2.399963,speed=.8+(i%4)*.26;let pt=k=>{let q=Math.max(0,age-.045*k);return [p[0]+Math.cos(az)*speed*q,Math.max(.05,p[1]+(.9+i%3*.25)*q-2.8*q*q),p[2]+Math.sin(az)*speed*q]};ribbon(path(pt,5),.024*a*power,hot,a*.92*gain);}};
 const sweep=(field,begin,end,span,width,alpha)=>{let pts=path(k=>blade(Math.max(begin*D(),t-span*(1-k)))[field],small?15:27);ribbon(pts,width*1.22*power,dark,alpha*.48,true);ribbon(pts,width*.84*power,red,alpha*.80);ribbon(pts,width*.34*power,orange,alpha*.95);ribbon(pts,width*.08*power,hot,alpha*.98);};
 if(clip==='attack'||clip==='hit'){
  const counter=clip==='hit',begin=counter?.18:.32,end=counter?.77:.70,alpha=S((u-begin)/.05)*(1-S((u-end)/.15));
  if(counter){let a=S((u-.04)/.07)*(1-S((u-.17)/.09));if(a>.01){let target=joint('Body',0,.32,.22);glow(target,.25*power,orange,.6*a);glow(target,.085,hot,.85*a);}}
  if(alpha>.01){sweep('edge',begin,end,counter?.34:.27,counter?.54:.39,alpha);let mid=path(k=>blade(Math.max(begin*D(),t-.17*(1-k))).mid,18);ribbon(mid,.31*power,red,alpha*.40);glow(blade(t).edge,.24*power,orange,alpha*.65);let heel=path(k=>blade(Math.max(begin*D(),t-.22*(1-k))).heel,small?12:22);ribbon(heel,.24*power,orange,alpha*.38);if(star===3)sweep('back',begin,end,.23,.27,alpha*.70);
    if(counter){let o=joint('Root',0,.08,0),p=blade(t).edge;let dx=p[0]-o[0],dz=p[2]-o[2],th=Math.atan2(dz,dx),r=.95+.40*alpha;let dust=path(k=>[o[0]+r*Math.cos(th-1.25+1.25*k),.08+.07*Math.sin(pi*k),o[2]+r*Math.sin(th-1.25+1.25*k)],small?13:24);ribbon(dust,.33*power,'#936249',alpha*.42,true);let arc=path(k=>{let angle=th-(variant()===1?-1:1)*(1-k)*1.95;return [o[0]+r*Math.cos(angle),.10+.12*Math.sin(pi*k),o[2]+r*Math.sin(angle)]},small?15:24);ribbon(arc,.13*power,red,alpha*.48);ribbon(arc,.026*power,orange,alpha*.66);}}
  if(!counter){let h=contact();if(h)flare(h.point,t-h.time,1,small?4:8);}else for(const event of counterEvents())flare(event.point,t-event.time,.84,small?2:4);
  return;
 }
 if(clip!=='cast')return;
 const center=joint('Root',0,.065,0),mouth=joint('Head',0,-.015,.29),age=t-roarTime(),charge=S((u-.20)/.18)*(1-S((u-.42)/.10));
 if(charge>.01){glow(joint('Body',0,.26,.23),.34*power,red,.40*charge,true);glow(mouth,.16*power,orange,.35*charge);}
 // Roar originates at the mouth, followed by a widening pressure front rather than a static ring.
 if(age>=0&&age<.52){const q=age/.52,a=(1-q)**1.2,r=.16+1.84*S(q/.70);glow(mouth,.32*power,orange,.64*Math.exp(-age*11));for(let n=0;n<3;n++){let p=C((age-n*.045)/.35);if(p<=0||p>=1)continue;const rr=.12+.80*p;let arc=path(k=>{let angle=(-1.1+2.2*k);return [mouth[0]+Math.sin(angle)*rr,mouth[1]+.14*Math.sin(k*pi)*p,mouth[2]+rr*Math.cos(angle)]},small?15:23);ribbon(arc,.23*power,dark,.42*(1-p),true);ribbon(arc,.065*power,hot,.82*(1-p));}
  ground(center,r,r,red,.28*a,true);glow([center[0],.35,center[2]],.78*power,red,.28*a,true);
  for(let n=0;n<(small?3:6);n++){let start=n*T/(small?3:6),arc=path(k=>{let angle=start+k*.76;return [center[0]+r*Math.cos(angle),.10+.17*Math.sin(pi*k)*a,center[2]+r*Math.sin(angle)]},14);ribbon(arc,.28*power,red,.66*a);ribbon(arc,.065*power,orange,.86*a);}
 }
 const armor=S((u-.44)/.07)*(1-S((u-.91)/.08));if(armor>.01){for(let d of [-1,1])glow(joint('Body',d*.20,.33,.23),.21*power,orange,.30*armor);glow(joint('Body',0,.20,0),.40*power,red,.18*armor,true);}
 // Only affected targets get the inward-facing aggro marks, until the preview ends.
 for(let [x,z] of targets()){if(Math.hypot(x,z)>2)continue;let a=S((t-aggroAt(x,z))/.10)*(1-S((u-.92)/.07));if(a<=.01)continue;let p=[x,1.73+.025*Math.sin(t*7),z];glow([x,1.30,z],.17*power,red,.39*a);glow(p,.12*power,orange,.44*a);for(let d of [-1,1]){let q=[[p[0]+d*.14,p[1]+.055,p[2]],[p[0]+d*.045,p[1]-.02,p[2]],[p[0],p[1]-.10,p[2]]];ribbon(q,.037*power,orange,.87*a);ribbon(q,.012*power,hot,.91*a);}}
});
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();return training.contact=clip==='attack'?contact():clip==='hit'?(counterEvents().find(e=>e.target===0)||null):training.enabled&&clip==='cast'&&dist()<=2?{type:'hit',time:.44*D(),point:[0,.9,dist()],preview:true}:null;};
const prevS=syncTraining;syncTraining=function(){if(id!==H)return prevS();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast'&&clip!=='hit';let h=contact();el.textContent=clip==='hit'?(()=>{let st=damageState(),n=st.filter(q=>q.hit).length,total=st.reduce((a,q)=>a+q.damage,0);return 'КОНТРХЕЛІКС · '+n+'/'+counterEvents().length+' цілей · '+total+' чистої шкоди · HP '+st.map(q=>q.hp+'/'+q.maxHP).join(' | ')})():clip==='cast'?(clock<.44*D()?'ПРОВОКАЦІЯ · ПІДГОТОВКА':'ПРОВОКАЦІЯ · БРОНЯ'):(clip==='attack'?((['РУБАННЯ ЗВЕРХУ','ЗВОРОТНИЙ ЗАМАХ','УДАР ЗНИЗУ'][variant()]+' · '+(h?(clock<h.time?'ЗАМАХ':'КОНТАКТ'):'ПОЗА ДАЛЬНІСТЮ'))):'Коза-дереза');el.style.color='#ef713f';trainingContact()};
const prevCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.22,training.enabled?dist()*.18:0];viewer.dist=(clip==='cast'?6.5:5.9)*Math.max(1,1.05/(rect.width/Math.max(1,rect.height)));}return prevCam(dt)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();let a=document.querySelector('[data-id="dereza"] .avatar');if(a)a.textContent='КД'};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.derezaQA={model:MODELS[H],pose,blade,scene,targets,contact,duration:D,draft:false,gripSpacing:.31,counterAt,aggroAt,counterEvents,damageEvents,damageState,variant,setVariant(v){forcedVariant=v===null?null:Math.max(0,Math.floor(v));cache.clear();counterCache.clear();contactKey='';},variants:['overhead','backhand','rising']};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* NESMIYANNA_NATIVE_V4 — append to docs/studio-ui.js, not a standalone renderer. */
;(function installNesmiyanna(){
'use strict';
const H='nesmiyanna';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},T=Math.PI*2,pi=Math.PI;
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2)),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const ink='#20182c',purple='#42265f',violet='#755397',wine='#72314d',gold='#b28b4d',bright='#e1bb73',ivory='#ddd1c0',skin='#cdb3bc',shade='#a0859e',hair='#292034',teal='#47dfd4',deep='#176e83',hot='#dcfff7';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function line(j,a,b,w,col,st=[1,3],em=0){let n=Math.max(1,Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))/(w*.72)));for(let i=0;i<=n;i++)B(j,mix(a,b,i/n),[w,w,w],col,st,em)}
function gem(j,c,w,h,d,col,st=[1,3]){for(let i=0;i<7;i++){let f=(i-3)/3,k=.20+.8*(1-Math.abs(f));B(j,[c[0],c[1]+f*h*.43,c[2]],[w*k,h/6+.003,d*k],col,st,.22)}}
function solid(j,y,rx,rz,h,col,z=0,st=[1,3],n=9){for(let i=0;i<n;i++){let f=(i+.5)/n*2-1;B(j,[rx*f,y,z],[2*rx/n+.003,h,2*rz*Math.sqrt(Math.max(.04,1-f*f))],typeof col==='function'?col(f):col,st)}}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.40,0]);J('Head','Body',[0,.59,.025]);
// Sculpted torso, neckline, waist and corset. The floating skirt starts at the same waist joint.
for(let i=0;i<15;i++){let u=i/14,y=-.06+u*.53,rx=.145+.085*Math.sin(u*pi*.8),rz=.125+.039*Math.sin(pi*u);if(u>.85)rx*=1-.35*S((u-.85)/.15);solid('Body',y,rx,rz,.041,f=>Math.abs(f)>.56?ink:purple);if(i>8)B('Body',[0,y,rz+.005],[.095,.043,.018],skin);for(let d of [-1,1])B('Body',[d*(.08+.032*u),y,rz*.88],[.023,.043,.026],gold)}
B('Body',[0,-.045,0],[.34,.075,.29],ink);B('Body',[0,-.045,.161],[.16,.09,.04],gold);gem('Body',[0,-.045,.193],.074,.095,.032,wine);B('Head',[0,-.235,0],[.115,.145,.12],skin);B('Body',[0,.487,0],[.125,.115,.126],skin);for(let d of [-1,1]){line('Body',[d*.043,.462,.137],[d*.136,.42,.133],.023,gold);gem('Body',[d*.155,.406,.139],.039,.061,.025,wine)}gem('Body',[0,.373,.179],.079,.115,.035,bright);gem('Body',[0,.374,.205],.045,.079,.023,wine);
// Face: layered cheek and jaw profile, inset eyes, downturned mouth and single spectral tear.
const rows=[[.085,.10],[.13,.14],[.17,.169],[.194,.187],[.214,.196],[.222,.205],[.23,.211],[.232,.214],[.234,.213],[.225,.21],[.21,.198],[.183,.176],[.14,.135]];
rows.forEach(([rx,rz],i)=>solid('Head',-.222+i*.035,rx,rz,.038,f=>i<3?shade:skin,-.008,[1,3],13));
for(let d of [-1,1]){B('Head',[d*.221,-.026,0],[.053,.091,.065],skin);B('Head',[d*.098,.035,.194],[.122,.057,.024],shade);B('Head',[d*.098,.034,.209],[.113,.036,.014],ivory);B('Head',[d*.092,.034,.219],[.042,.035,.011],'#578c9b');B('Head',[d*.092,.034,.226],[.021,.031,.009],ink);B('Head',[d*.083,.045,.231],[.011,.010,.005],hot);line('Head',[d*.047,.065,.216],[d*.153,.056,.204],.015,ink);line('Head',[d*.045,.117,.208],[d*.156,.082,.196],.018,hair);B('Head',[d*.153,-.038,.183],[.035,.021,.015],'#bc96a8');B('Head',[d*.238,-.096,.013],[.033,.086,.041],gold);gem('Head',[d*.245,-.151,.018],.039,.078,.034,wine)}
B('Head',[0,-.024,.213],[.039,.06,.040],skin);B('Head',[0,-.053,.233],[.055,.024,.027],'#d9b8bf');for(let i=-2;i<=2;i++)B('Head',[i*.019,-.118-.007*Math.abs(i),.197+.006*(2-Math.abs(i))],[.021,.014,.017],'#70475c');line('Head',[-.146,.017,.209],[-.154,-.070,.182],.013,'#685590',[1,3]);gem('Head',[-.154,-.085,.183],.019,.037,.014,teal,[3,3]);
// Swept crown hair, continuous roots and separately articulated locks.
for(let i=0;i<13;i++){let x=(i-6)*.037,y=.214+.058*Math.sqrt(Math.max(0,1-(x/.25)**2));B('Head',[x,y,-.035],[.058,.09,.29],i%4?hair:'#48324e')}
for(let i=0;i<12;i++){let y=-.13+i*.034,rx=.26*Math.sqrt(Math.max(.20,1-((y-.06)/.25)**2));solid('Head',y,rx,.085,.039,f=>Math.abs(f)>.7?'#3e2d48':hair,-.155,[1,3],11)}
for(let d of [-1,1]){for(let i=0;i<8;i++){let u=i/7,x=d*(.024+.218*u),y=.245-.165*u;B('Head',[x,y,.158],[.077,.075,.104],i%3?hair:'#48324e')}let root='Hair'+(d<0?'L':'R');J(root,'Head',[d*.209,.035,-.11]);for(let k=0;k<4;k++){let n=root+k;J(n,k?root+(k-1):root,[k?d*.022:0,k?-.19:0,k?-.035:0]);for(let m=0;m<5;m++){let u=m/4;B(n,[d*.016*Math.sin(u*pi),-.035-u*.14,-.014],[.115-.013*k,.051,.128-.014*k],m%3?hair:'#46304f')}}}
// Tier-specific royal crown. No oversized headwear obscuring the face.
for(let i=0;i<22;i++){let a=i*T/22;B('Head',[.25*Math.sin(a),.247,.217*Math.cos(a)-.018],[.071,.058,.068],gold)}
for(let rank=1;rank<=3;rank++){let st=[rank,rank],count=rank===1?5:7;for(let i=0;i<count;i++){let a=(i-(count-1)/2)*.40,x=.246*Math.sin(a),z=.213*Math.cos(a)-.012,h=.077+.10*(1-Math.abs(a)/1.5)+.028*(rank-1);line('Head',[x,.275,z],[x*1.10,.275+h,z],.034,gold,st);gem('Head',[x*1.1,.275+h,z],.040,.065,.045,i===(count-1)/2?wine:violet,st);if(rank===3)line('Head',[x,.275+h,z],[x*1.26,.32+h,z-.015],.022,bright,st)}gem('Head',[0,.304,.236],.091,.12,.038,bright,st);gem('Head',[0,.31,.26],.052,.078,.023,wine,st)}
// Distinct royal silhouettes: modest coronet, ornate diadem, tall open-work crown.
for(let d of [-1,1]){
 for(let k=0;k<4;k++){let u=k/3;line('Head',[d*(.235+.013*u),.275+.035*u,.035-.065*u],[d*(.255+.025*u),.30+.055*u,-.005-.065*u],.024,bright,[2,3]);}
 for(let k=0;k<3;k++){let x=d*(.13+.065*k),y=.39+.075*(2-k),z=.12-.039*k;line('Head',[x*.75,.285,z],[x,y,z],.029,gold,[3,3]);line('Head',[x,y,z],[x+d*.06,y+.06,z-.015],.022,bright,[3,3]);gem('Head',[x,y,z+.016],.036,.068,.035,teal,[3,3]);}
 for(let k=0;k<6;k++){let u=k/5;B('Head',[d*(.198+.036*u),.242-.10*u,-.018-.07*u],[.024,.023,.024],k%2?bright:gold,[2,3]);}
}
// Continuous inner dress prevents gaps between independently moving outer panels.
for(let rank=1;rank<=3;rank++){let st=[rank,rank],len=[.86,.94,1.02][rank-1],flare=[.27,.33,.40][rank-1];for(let k=0;k<14;k++){let u=k/13,rx=.145+flare*.79*u**1.25,rz=.11+flare*.52*u**1.25;solid('Body',-.091-len*u,rx,rz,len/13+.012,k===13?wine:ink,0,st,7)}}
// Garments: eight joined skirt sectors, densely folded along the hem, no visible legs.
for(let i=0;i<8;i++){const a=(i+.5)*T/8,n='Skirt'+i;J(n,'Body',[0,-.073,0]);for(let rank=1;rank<=3;rank++){let st=[rank,rank],len=[.86,.94,1.02][rank-1],flare=[.27,.33,.40][rank-1];for(let k=0;k<19;k++){let u=k/18,rx=.17+flare*u**1.25,rz=.14+flare*.68*u**1.25,y=-.018-len*u,dy=len/18+.009;for(let m=0;m<5;m++){let th=a+(m-2)*T/40,x=rx*Math.sin(th),z=rz*Math.cos(th),front=Math.abs(Math.atan2(Math.sin(th),Math.cos(th)))<.34,fold=1+.07*Math.cos(m*pi);x*=fold;z*=fold;let w=T/40*Math.hypot(rx*Math.cos(th),rz*Math.sin(th))+.033;B(n,[x,y,z],[Math.max(.045,w*Math.abs(Math.cos(th))+.03),dy,Math.max(.045,w*Math.abs(Math.sin(th))+.03)],k===18?gold:front?ivory:m%3===0?ink:rank===1?purple:rank===2?wine:purple,st);if(k>10&&(k+m)%5===0&&Math.cos(th)>.0)B(n,[x+.018*Math.sin(th),y,z+.018*Math.cos(th)],[.024,.023,.024],front?wine:bright,st)}}}}
// Front brocade follows the skirt surface. Diamond motifs with wine centers and gold piping.
for(let i of [0,7]){let n='Skirt'+i,a=(i+.5)*T/8;for(let rank=1;rank<=3;rank++){let st=[rank,rank],len=[.86,.94,1.02][rank-1],flare=[.27,.33,.40][rank-1];for(let row=0;row<3;row++){let u=.47+row*.16,rx=.17+flare*u**1.25,rz=.14+flare*.68*u**1.25,th=a+(i===0?-.15:.15),x=rx*Math.sin(th),z=rz*Math.cos(th)+.025,y=-.018-len*u,unit=.014+rank*.002;for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){let d=Math.abs(j)+Math.abs(k);if(d!==2&&d!==0)continue;B(n,[x+j*unit,y+k*unit,z],[unit+.003,unit+.003,.018],d===0?wine:bright,st)}}}}
// Separate long rear mantle panels, rooted at shoulders. Star 3 adds royal train.
for(let d of [-1,1]){let n=d<0?'MantleL':'MantleR';J(n,'Body',[d*.14,.38,-.13]);for(let k=0;k<21;k++){let u=k/20,w=.14+.25*u;for(let m=0;m<6;m++){let f=m/5,x=d*(.015+f*w),y=-u*1.28,z=-.025-.20*u-.04*Math.sin(f*pi*2);if(u>.87+.13*Math.sin(f*pi))continue;B(n,[x,y,z],[w/5+.012,.071,.052],m===5?gold:m%3?ink:purple,[2,3]);if(m===5&&k%3===0)B(n,[x,y,z-.025],[.026,.028,.022],bright,[3,3])}}}
for(let d of [-1,1]){let k=d<0?'L':'R';J('Arm'+k,'Body',[d*.225,.39,0]);J('Elbow'+k,'Arm'+k,[0,-.285,0]);J('Hand'+k,'Elbow'+k,[0,-.255,0]);for(let i=0;i<8;i++){let u=i/7;B('Arm'+k,[0,-.026-u*.24,0],[.153+.025*Math.sin(pi*u),.054,.16+.026*Math.sin(pi*u)],i%4===0?violet:purple);B('Elbow'+k,[0,-.023-u*.20,0],[.13+.095*u,.05,.14+.085*u],i===7?gold:ivory);if(i%2===0)for(let s of [-1,1])B('Elbow'+k,[s*.039,-.023-u*.20,.082+.04*u],[.024,.025,.02],wine)}B('Hand'+k,[0,-.045,0],[.102,.116,.075],skin);for(let i=0;i<4;i++){let x=(i-1.5)*.021;B('Hand'+k,[x,-.107+.009*Math.abs(i-1.5),.008],[.022,.066-.008*Math.abs(i-1.5),.032],skin);B('Hand'+k,[x,-.133+.009*Math.abs(i-1.5),.019],[.015,.022,.012],wine)}B('Hand'+k,[-d*.054,-.038,.017],[.038,.067,.042],skin)}
const data={name:'Царівна Несміянна',no:27,price:4,role:'ranged',class:'Чаклун / Містик',origin:'Зачаровані',hp:[700,1260,2268],atk:[52,94,169],range:4,as:1.05,move:1.8,mana:100,colors:[ink,purple,wine,gold,teal,hot],q:'Плач царівни',qt:'Хвиля духів завдає магічної шкоди ворогам у конусі.',p:'Почет мертвих',pt:'Духи атакують ворогів, повертаються до царівни і відновлюють здоров’я. Окремий режим R у кузні.',e2:'Королівська мантія та посилений почет.',e3:'Корона потойбіччя, розширений шлейф та більше духів.',notes:'V4 · Hooded wraith missiles, flowing split shrouds, layered lament wave, spirit hunting and healing trails. Damage unchanged. Баланс попередній; damage/heal події лише стенд, не бойовий сервер.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#21172e"/><text x="320" y="170" text-anchor="middle" fill="#66ded5" font-size="34">Царівна Несміянна</text><text x="320" y="215" text-anchor="middle" fill="#d4b477" font-size="19">Плач царівни · Почет мертвих</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.0.0',name:data.name,archetype:'Death Prophet',deathEffect:'voxel_fracture_v1',skills:{q:{id:'royal_lament',range:5,halfAngle:32,damage:[110,180,300]},r:{id:'royal_exorcism',duration:7.2,spirits:[4,6,8],damage:[36,60,100],healFraction:.35}}}};
let mode='q',forced=null;
const durations={idle:3.6,walk:1.2,attack:1.64,cast:2.4,hit:.72,stun:1.8,knock:1.05,jump:1.1,victory:3.1,death:2.4};
const D=()=>clip==='cast'&&mode==='r'?7.2:durations[clip]||1.2,V=()=>forced??((attackIndex||0)%3+3)%3,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='near'?1.5:training.preset==='far'?6:clip==='cast'?3.4:3.6;
const release=()=>[.52,.62,.60][V()],impact=()=>release()+Math.max(.23,Math.min(.69,Math.min(dist(),4)/7.4)),castRelease=.76;
function pose(t,initial=false){const A=initial?'idle':clip,u=C(t/(initial?durations.idle:D())),a=u*T,P=viewer.pose,I=viewer.jidx;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}const r=(n,x,y,z)=>P[I[n]].r=[x,y,z];let bob=.035*Math.sin(a),lean=1.5*Math.sin(a),yaw=2*Math.sin(a),travel=0,wind=0,drive=0,follow=0;
 if(A==='attack'){let h=release();wind=bell(t,h-.25,.18)*S(t/.10);drive=bell(t,h,.125);follow=bell(t,h+.23,.22)*(1-S((t-D()+.20)/.20));lean=-12*wind+17*drive+5*follow;yaw=(V()===2?0:V()===1?-38:33)*wind+(V()===2?0:V()===1?24:-22)*drive;travel=-.06*wind+.13*drive;bob+=.045*wind+.065*drive}
 if(A==='cast'){wind=bell(t,.46,.29);drive=bell(t,castRelease,.17);follow=mode==='r'?S((t-.75)/.25)*(1-S((t-6.55)/.55))*.7:bell(t,1.04,.28);lean=-13*wind+17*drive;yaw=7*Math.sin(t*2)*follow;bob+=.10*wind+.055*follow}
 if(A==='walk'){lean=11;bob=.035*Math.sin(a);yaw=5*Math.sin(a)}if(A==='hit'||A==='knock'){lean=-16*Math.sin(pi*u);travel=-.15*Math.sin(pi*u)}if(A==='stun')yaw=8*Math.sin(a*2);if(A==='victory'||A==='jump')bob+=.17*Math.sin(pi*u);if(A==='death'){bob-=.17*S(u*3);lean=-25*S(u*3)}
 P[I.Root].t=[0,bob,travel];r('Body',lean,yaw,0);r('Head',-lean*.55,-yaw*.55,2*Math.sin(a));
 for(let k of ['L','R']){let d=k==='L'?-1:1,active=V()===2||V()===0&&k==='R'||V()===1&&k==='L',atk=A==='attack'&&active,cast=A==='cast';r('Arm'+k,-12-(atk?32*wind+82*drive+12*follow:cast?58*wind+52*drive+18*follow:0),d*(atk?(V()===2?8:27)*wind-12*drive:0),d*(17+(atk?29*wind+19*drive+8*follow:cast?33*wind+31*follow+19*drive:0)));r('Elbow'+k,-20-(atk?82*wind+12*drive-12*follow:cast?66*wind+12*drive:0),0,0);r('Hand'+k,atk?12*wind-34*drive+8*follow:cast?-18*drive:0,d*10,0);let n='Hair'+k;r(n,2*Math.sin(a),0,d*2);for(let j=0;j<4;j++)r(n+j,2.4*Math.sin(a-j*.7)+(A==='walk'?9:0)+10*follow,1.5*Math.sin(a-j),d*(1.7*Math.sin(a-j*.5)+3*wind));r('Mantle'+k,3*Math.sin(a)+21*follow+7*wind+(A==='walk'?16:0),0,d*(3*Math.sin(a)+11*drive+6*follow))}
 for(let i=0;i<8;i++){let h=(i+.5)*T/8;r('Skirt'+i,.65*Math.sin(a+h)+(A==='walk'?6:0)+2.4*follow+1.2*follow*Math.cos(h),yaw*.05,.75*Math.sin(a+h)+1.2*follow*Math.sin(h))}viewer._fk(0);
}
const cache=new Map();function handAt(t){let key=[star,V(),clip,mode,Math.round(t*120)].join('/');if(cache.has(key))return cache.get(key);let W=viewer.W,P=viewer.pose,out;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(t);let k=V()===1?'L':'R';out=vfxPoint(viewer.W[viewer.jidx['Hand'+k]],0,-.10,.025);if(clip==='cast'||V()===2)out=mix(vfxPoint(viewer.W[viewer.jidx.HandL],0,-.10,.025),vfxPoint(viewer.W[viewer.jidx.HandR],0,-.10,.025),.5)}finally{viewer.W=W;viewer.pose=P}if(cache.size>240)cache.clear();cache.set(key,out);return out}
const targets=()=>clip==='cast'?[[0,dist()],[-1.10,dist()*.82],[1.22,dist()*.88]]:[[0,dist()]],Q_RANGE=5,Q_SPEED=7,Q_ANGLE=32*pi/180,Q_TRAVEL=Q_RANGE/Q_SPEED,inCone=([x,z])=>Math.hypot(x,z)<=Q_RANGE&&z>0&&Math.abs(Math.atan2(x,z))<=Q_ANGLE;
function lamentArc(angle,k,origin=handAt(castRelease)){k=C(k);let r=Q_RANGE*k,attach=1-S(k/.20);return [r*Math.sin(angle)+origin[0]*attach,1.02+(origin[1]-1.02)*attach+.16*Math.sin(pi*k),r*Math.cos(angle)+origin[2]*attach]}
function lamentFlights(t){let n=star+3,u=(t-castRelease)/Q_TRAVEL;if(u<=0||u>=1)return [];const origin=handAt(castRelease);return Array.from({length:n},(_,i)=>{let angle=-Q_ANGLE+2*Q_ANGLE*i/(n-1),arc=k=>lamentArc(angle,k,origin);return {angle,u,arc,p:arc(u),q:arc(u+.015),scale:Math.min(1,u/.13,(1-u)/.15)}})}
function flight(t){let a=handAt(release()),b=[0,1.02,Math.min(4,dist())],u=C((t-release())/(impact()-release())),arc=k=>{k=C(k);let p=mix(a,b,k),s=Math.sin(k*pi);p[0]+=(V()===1?-.49:V()===2?0:.44)*s*s+(V()===2?.12*Math.sin(T*k)*s:0);p[1]+=[.23,.32,.61][V()]*s;return p};return {u,arc,p:arc(u),dest:b}}
function spirits(){let points=targets().filter(p=>Math.hypot(...p)<=5.4);if(!points.length)return [];let n=[4,6,8][star-1],out=[];for(let i=0;i<n;i++){let start=.91+i*.14;for(let round=0;round<2;round++){let born=start+round*2.7,hit=born+.82,home=born+1.84;if(home>7.05)continue;let target=points[(i+round)%points.length];out.push({i,born,hit,home,target,round})}}return out}
function ghostFlight(e,t){let a=[0,1.55,0],b=[e.target[0],1.0,e.target[1]],u=C((t-e.born)/(e.hit-e.born)),v=C((t-e.hit)/(e.home-e.hit)),ret=t>=e.hit,k=ret?v:u,p=ret?mix(b,a,S(v)):mix(a,b,S(u)),s=Math.sin(pi*k),d=e.i%2?1:-1;p[0]+=d*(.26+.055*(e.i%4))*s;p[1]+=(ret?.36:.18)*s;p[2]+=.16*Math.sin(T*k)*s;return p}
function events(){if(clip==='attack')return dist()<=4?[{type:'damage',skill:'attack',target:0,time:impact(),amount:data.atk[star-1]}]:[];if(clip!=='cast')return [];if(mode==='q')return targets().flatMap((p,i)=>inCone(p)?[{type:'damage',skill:'royal_lament',target:i,time:castRelease+Math.hypot(...p)/Q_SPEED,amount:[110,180,300][star-1]}]:[]);return spirits().flatMap(e=>{let amount=[36,60,100][star-1],i=targets().findIndex(p=>p[0]===e.target[0]&&p[1]===e.target[1]);return [{type:'damage',skill:'royal_exorcism',target:i,time:e.hit,amount},{type:'heal',skill:'royal_exorcism',target:'self',time:e.home,amount:Math.round(amount*.35)}]}).sort((a,b)=>a.time-b.time)}
const path=(fn,n=24)=>Array.from({length:n+1},(_,i)=>fn(i/n));
window.forgeVfxV2.register(H,f=>{const {t,clip,star,joint,small}=f,power=1+.11*(star-1),ribbon=f.ribbon,glow=f.glow,trail=(p,w,a)=>{if(a<=.005)return;ribbon(p,w*1.9,deep,a*.42,true);ribbon(p,w,teal,a*.90);ribbon(p,w*.29,hot,a*.98)};
function burst(p,age,heal=false){if(age<0||age>.52)return;let a=(1-age/.52)**1.4,col=heal?'#7ce89d':teal;glow(p,.56*power,col,.86*a);glow(p,.19*power,hot,.99*Math.exp(-age*12));for(let i=0;i<(small?1:4);i++){let az=i*2.399963;let pts=path(k=>{let r=(.04+age*1.8)*k;return [p[0]+r*Math.cos(az),p[1]+.28*Math.sin(pi*k)+age*.38,p[2]+r*Math.sin(az)]},12);ribbon(pts,.038*power*a,col,a*.85)}}
if(clip==='death')return;
// Cloth-like wisps anchored to the mantle, not a ground ring. Their width tapers via layered alpha.
if(clip==='hit')for(let d of [-1,1]){let root=joint('Body',d*.20,.34,-.16);if(!root)continue;let a=.34+.08*(star-1);for(let i=0;i<(star===3&&!small?2:1);i++){let pts=path(k=>[root[0]+d*(.16+.14*i)*Math.sin(k*pi)+d*.045*Math.sin(t*3-k*8)*k,root[1]-.96*k+.09*Math.sin(t*3-k*5)*k,root[2]-.30*k-.13*i*k+.07*Math.sin(t*4-k*7)*k],small?15:24);if(!small)ribbon(pts,.10*power,deep,a,true);ribbon(pts,.039*power,teal,a*.83)}}
if(clip==='attack'){
 const rel=release(),end=impact(),v=V(),charge=S((t-.05)/.20)*(1-S((t-rel+.06)/.13));
 const hands=v===2?['HandL','HandR']:[v===1?'HandL':'HandR'];
 if(charge>.005)for(const h of hands){const p=joint(h,0,-.10,.025);if(!p)continue;
  glow(p,.34*power,teal,.86*charge);glow(p,.105*power,hot,.98*charge);
  for(let i=0;i<(small?1:3);i++){let pts=path(k=>{let a=t*10+i*T/3+k*4,rad=.32*(1-k)+.018;return [p[0]+rad*Math.cos(a),p[1]+rad*.8*Math.sin(a),p[2]-.26*(1-k)]},18);trail(pts,.038*power,charge*.86);}
 }
 if(t>=rel&&t<end){
  let q=flight(t),u=q.u,pts=path(k=>q.arc(u*(1-k*.91)),28);
  ribbon(pts,.28*power,'#615098',.50,true);ribbon(pts,.10*power,teal,.72);glow(q.p,.21*power,teal,.54);
  let launch=1-S((t-rel)/.15);if(launch>.005){glow(q.arc(0),.40*power,teal,.85*launch);glow(q.arc(0),.13*power,hot,.98*launch)}
  for(let i=0;i<(small?1:2);i++){let p=path(k=>{let pos=q.arc(Math.max(0,u-k*.43)),a=i*pi+k*9+t*16,rad=.12*Math.sin(pi*k);return [pos[0]+rad*Math.cos(a),pos[1]+rad*Math.sin(a),pos[2]]},20);ribbon(p,.058*power,'#8e78e8',.8);ribbon(p,.018*power,hot,.88)}
 }
 if(t>=end&&dist()<=4){let p=[0,1.02,dist()],age=t-end;burst(p,age);if(age<.39){let a=1-S(age/.39);for(let i=0;i<(small?2:4);i++){let az=i*T/4+age*3,pts=path(k=>{let rad=(.08+age*2.15)*k;return [p[0]+rad*Math.cos(az+k*.85),p[1]+.45*Math.sin(pi*k)+age*.38,p[2]+rad*Math.sin(az+k*.85)]},18);ribbon(pts,.10*power,'#7761cf',a*.7,true);ribbon(pts,.030*power,teal,a*.9)}}}
 else if(t>=end)glow(flight(end).dest,.29*power,teal,.65*(1-S((t-end)/.25)));
 return
}
if(clip!=='cast')return;let hand=handAt(castRelease),charge=S((t-.06)/.26)*(1-S((t-.65)/.14));if(charge>.005){glow(hand,.52*power,deep,.65*charge);glow(hand,.16*power,hot,.9*charge);for(let d of [-1,1])trail(path(k=>[hand[0]+d*.48*(1-k),hand[1]+.32*Math.sin(pi*k),hand[2]-.14*(1-k)],24),.065,charge)}
if(mode==='q'){
 const flights=lamentFlights(t),u=(t-castRelease)/Q_TRAVEL;
 if(u>=0&&u<1){const a=S(u/.07)*(1-S((u-.83)/.17));
 for(let i=0;i<(small?2:3);i++){let v=Math.max(0,u-i*.075),front=path(k=>{let p=lamentArc(-Q_ANGLE+2*Q_ANGLE*k,v,hand);p[1]+=.14+.26*Math.sin(pi*k)+i*.12;return p},32);
 ribbon(front,(.22-i*.05)*power,i===0?'#8a6ce2':deep,.64*a,true);ribbon(front,.045*power,i===0?hot:teal,.82*a);}
 for(const g of flights){let pts=path(k=>{let p=g.arc(g.u-.40*k);p[1]+=.10*Math.sin(k*8+t*13+g.angle*4)*Math.sin(pi*k);return p},22);ribbon(pts,.25*power,teal,.76*a);if(!small)ribbon(pts,.038*power,hot,.83*a);glow(g.p,.24*power,teal,.56*a)}
 }
 for(let e of events())burst([targets()[e.target][0],1.02,targets()[e.target][1]],t-e.time);return
}
for(let e of spirits()){if(t>=e.born&&t<e.home){let p=ghostFlight(e,t),a=S((t-e.born)/.10)*(1-S((t-e.home+.13)/.13));let pts=path(k=>ghostFlight(e,Math.max(e.born,t-.31*k)),small?12:24);ribbon(pts,.25*power,t>=e.hit?'#79dea1':'#7760cc',.72*a);if(!small)ribbon(pts,.045*power,t>=e.hit?'#c4ffca':teal,.86*a);if(!small||e.i%2===0)glow(p,.25*power,t>=e.hit?'#79dea1':teal,.58*a)}}for(let e of spirits()){let age=t-e.hit,home=t-e.home;if(age>=0&&age<.34)glow([e.target[0],1.02,e.target[1]],.33*power,hot,.75*(1-age/.34));if(home>=0&&home<.34)glow([0,1.55,0],.37*power,'#7ce89d',.70*(1-home/.34))}
});
// V4: continuous sculpted spectral cloth and dark hood, no skulls or ball projectile.
function makeWraithKit(TH){
 const bodyGeo=new TH.BufferGeometry(),rings=18,around=24,ps=[],uv=[],idx=[];
 for(let i=0;i<=rings;i++){let u=i/rings,z=.23-.88*u;
  let head=Math.exp(-(((u-.19)/.19)**2)),shoulder=Math.exp(-(((u-.39)/.17)**2)),taper=Math.pow(1-u,.85);
  let rx=(.025+.15*head+.10*shoulder)*taper+.006,ry=(.035+.19*head+.045*shoulder)*taper+.006;
  for(let j=0;j<=around;j++){let v=j/around,a=v*T,fl=1+.13*Math.cos(a*3+u*5);ps.push(rx*Math.cos(a)*fl,ry*Math.sin(a)*fl+.045*Math.sin(pi*u),z);uv.push(v,u);if(i<rings&&j<around){let k=i*(around+1)+j;idx.push(k,k+1,k+around+1,k+1,k+around+2,k+around+1)}}}
 bodyGeo.setAttribute('position',new TH.Float32BufferAttribute(ps,3));bodyGeo.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));bodyGeo.setIndex(idx);bodyGeo.computeVertexNormals();
 const sphere=new TH.SphereGeometry(1,12,10);
 const cloth=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,toneMapped:false,uniforms:{time:{value:0}},vertexShader:'varying vec2 vUV;varying vec3 vN;uniform float time;void main(){vUV=uv;vec3 p=position;p.x+=sin(time*7.+uv.y*13.)*.055*uv.y*uv.y;p.y+=cos(time*5.+uv.y*9.)*.04*uv.y;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 vUV;varying vec3 vN;uniform float time;void main(){float u=vUV.y;float rim=pow(clamp(1.-abs(vN.z),0.,1.),1.7);float grain=.5+.5*sin(vUV.x*39.+u*14.-time*6.);float a=(.92-.55*u)*(1.-smoothstep(.72,1.,u));vec3 c=mix(vec3(.16,.09,.31),vec3(.16,.87,.79),rim*.7+grain*.22);c+=vec3(.38,.47,.42)*pow(rim,3.);gl_FragColor=vec4(c,a);}'}); 
 const mask=new TH.MeshBasicMaterial({color:0x233349,toneMapped:false,transparent:true,opacity:.94,depthWrite:false});
 const eyes=new TH.MeshBasicMaterial({color:0xb8fff0,toneMapped:false});
 const finGeo=new TH.BufferGeometry(),N=18,fp=[],fu=[],fi=[];
 for(let i=0;i<=N;i++){let u=i/N,w=(.08*Math.sin(pi*u)+.014)*(1-u);for(let d of [-1,1]){fp.push(d*w,.025*Math.sin(pi*u),-.78*u);fu.push((d+1)/2,u)}if(i<N){let k=i*2;fi.push(k,k+1,k+2,k+1,k+3,k+2)}}
 finGeo.setAttribute('position',new TH.Float32BufferAttribute(fp,3));finGeo.setAttribute('uv',new TH.Float32BufferAttribute(fu,2));finGeo.setIndex(fi);finGeo.computeVertexNormals();
 const finMat=new TH.ShaderMaterial({side:TH.DoubleSide,transparent:true,depthWrite:false,blending:TH.AdditiveBlending,toneMapped:false,uniforms:{time:cloth.uniforms.time},vertexShader:'varying vec2 vUV;uniform float time;void main(){vUV=uv;vec3 p=position;p.x+=sin(uv.y*10.-time*9.)*.095*uv.y;p.y+=cos(uv.y*8.-time*7.)*.09*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 vUV;void main(){float e=pow(max(0.,sin(vUV.x*3.14159)),1.4);float a=e*(1.-vUV.y)*.86;gl_FragColor=vec4(mix(vec3(.40,.18,.79),vec3(.55,1.,.92),e),a);}'}); 
 return {TH,bodyGeo,sphere,cloth,mask,eyes,finGeo,finMat,resources:[bodyGeo,sphere,cloth,mask,eyes,finGeo,finMat]};
}
function makeWraith(kit){
 const {TH,bodyGeo,sphere,cloth,mask,eyes,finGeo,finMat}=kit,g=new TH.Group(),fins=[];
 function mesh(geo,mat,p,s){let m=new TH.Mesh(geo,mat);m.position.set(...p);m.scale.set(...s);g.add(m);return m}
 mesh(bodyGeo,cloth,[0,0,0],[1,1,1]);mesh(sphere,mask,[0,-.005,.148],[.105,.121,.043]);
 for(let d of [-1,1]){let eye=mesh(sphere,eyes,[d*.044,.029,.185],[.038,.011,.014]);eye.rotation.z=d*.34}
 for(let i=0;i<4;i++){let d=i%2?1:-1,m=mesh(finGeo,finMat,[d*.085,.018+(i>1?-.075:.05),-.13],[1,1,1]);m.rotation.z=d*(i>1?.9:.35);fins.push(m)}
 return {g,fins};
}
function animateWraith(w,t,seed,scale,stretch=1){w.g.scale.set(scale,scale,scale*stretch);w.fins.forEach((f,i)=>{let d=i%2?1:-1;f.rotation.y=d*(.26+.26*Math.sin(t*9+i+seed));f.rotation.z=d*(.32+.25*Math.sin(t*7+i*1.1));f.rotation.x=.18*Math.sin(t*6+i);f.scale.z=1+.17*Math.sin(t*8+i)})}
function orientWraith(TH,g,p,q){let v=new TH.Vector3(...q).sub(new TH.Vector3(...p));if(v.lengthSq()>.00001)g.quaternion.setFromUnitVectors(new TH.Vector3(0,0,1),v.normalize())}
let ghosts=null;const oldDraw=window.magpieNativeDraw;
function drawGhosts(TH,scene){
 if(id!==H||clip!=='cast'){if(ghosts)ghosts.group.visible=false;return}
 if(!ghosts||ghosts.scene!==scene){if(ghosts){ghosts.group.removeFromParent();ghosts.kit.resources.forEach(r=>r.dispose())}const group=new TH.Group(),kit=makeWraithKit(TH),rigs=Array.from({length:16},()=>{let w=makeWraith(kit);group.add(w.g);return w});scene.add(group);ghosts={scene,group,kit,rigs}}
 let active=[];if(mode==='r'){for(let e of spirits())if(clock>e.born+.025&&clock<e.home-.025){let p=ghostFlight(e,clock),q=ghostFlight(e,Math.min(e.home,clock+.028));active.push({p,q,scale:Math.min(1,(clock-e.born)/.10,(e.home-clock)/.10)*1.12,seed:e.i})}}else{active=lamentFlights(clock).map((g,i)=>({p:g.p,q:g.q,scale:g.scale*1.36,seed:i}))}
 ghosts.group.visible=true;ghosts.kit.cloth.uniforms.time.value=clock;ghosts.rigs.forEach((w,i)=>{let a=active[i];w.g.visible=!!a;if(!a)return;w.g.position.set(...a.p);orientWraith(TH,w.g,a.p,a.q);animateWraith(w,clock,a.seed,Math.max(.01,a.scale)*(1+.10*(star-1)),mode==='q'?1.17:1)});
}
// V4 native VFX: independent of the detail-command renderer and its mobile cap.
// Reuse resources, no per-frame mesh creation, no hard-edged rings or box particles.
let spectral=null;
function drawSpectral(TH,scene,camera){
 if(id!==H||clip==='death'){if(spectral)spectral.group.visible=false;return}
 if(!spectral||spectral.scene!==scene){
  if(spectral){spectral.group.removeFromParent();spectral.resources.forEach(r=>r.dispose())}
  const group=new TH.Group(),sphere=new TH.SphereGeometry(1,16,12),plane=new TH.PlaneGeometry(2,2);
  const kit=makeWraithKit(TH);
  const moteMat=new TH.MeshBasicMaterial({color:0x7fffe8,transparent:true,opacity:.55,depthWrite:false,blending:TH.AdditiveBlending,toneMapped:false});
  const auraMat=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.AdditiveBlending,toneMapped:false,uniforms:{time:{value:0}},vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUV;uniform float time;void main(){vec2 p=(vUV-.5)*2.;float r=length(p);float n=.72+.28*sin(p.x*11.+p.y*7.+time*1.7)*cos(p.y*13.-time*1.3);float a=pow(max(0.,1.-r),1.6)*n*.54;vec3 c=mix(vec3(.05,.23,.33),vec3(.18,.92,.79),n);gl_FragColor=vec4(c,a);}'});
  const aura=new TH.Mesh(plane,auraMat);aura.rotation.x=-pi/2;group.add(aura);
  const motes=Array.from({length:9},()=>{let m=new TH.Mesh(sphere,moteMat);group.add(m);return m});
  const projectile=new TH.Group(),wraith=makeWraith(kit);projectile.add(wraith.g);group.add(projectile);
  const N=26,geo=new TH.BufferGeometry(),uv=[],idx=[];
  for(let i=0;i<N;i++){uv.push(i/(N-1),0,i/(N-1),1);if(i<N-1){let a=2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  geo.setAttribute('position',new TH.BufferAttribute(new Float32Array(N*6),3));geo.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const tailMat=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.AdditiveBlending,toneMapped:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUV;void main(){float e=pow(max(0.,sin(vUV.y*3.14159265)),2.0);float a=e*pow(max(0.,1.-vUV.x),.65);vec3 c=mix(vec3(.07,.72,.64),vec3(.85,1.,.96),pow(e,5.));gl_FragColor=vec4(c,a*.62);}'});
  const tail=new TH.Mesh(geo,tailMat);tail.frustumCulled=false;group.add(tail);
  const sparks=Array.from({length:7},()=>{let m=new TH.Mesh(sphere,moteMat);group.add(m);return m});
  scene.add(group);spectral={scene,group,aura,auraMat,motes,projectile,wraith,kit,tail,sparks,N,resources:[sphere,plane,geo,moteMat,auraMat,tailMat,...kit.resources]};
 }
 const fx=spectral,W=viewer.W,I=viewer.jidx,body=W[I.Body],root=W[I.Root];if(!body||!root){fx.group.visible=false;return}
 const time=clock,power=1+.12*(star-1),base=vfxPoint(root,0,0,0),small=typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches;
 fx.group.visible=true;fx.aura.position.set(base[0],.052,base[2]);fx.aura.scale.setScalar(.96*power);fx.auraMat.uniforms.time.value=time;
 fx.motes.forEach((m,i)=>{m.visible=!small||i<5;let u=(time*.52+i*.137)%1,a=i*2.399963+time*.72,r=(.56-.30*u)*power;m.position.set(base[0]+r*Math.cos(a),.075+.45*u,base[2]+r*.78*Math.sin(a));let q=.028*power*Math.sin(pi*u);m.scale.set(q*.85,q*2.1,q*.85)});
 fx.projectile.visible=false;fx.tail.visible=false;fx.sparks.forEach(m=>m.visible=false);
 if(clip!=='attack')return;
 const rel=release(),hit=impact(),v=V(),q=flight(time),inAir=time>=rel&&time<hit,charge=S((time-.06)/.24)*(1-S((time-rel+.02)/.07));
 if(inAir||time<rel&&charge>.025){
  let p;if(inAir)p=q.p;else{let h1=vfxPoint(W[I.HandR],0,-.10,.025),h2=vfxPoint(W[I.HandL],0,-.10,.025);p=v===2?mix(h1,h2,.5):v===1?h2:h1;}
  fx.projectile.visible=true;fx.projectile.position.set(...p);let z=power*(inAir?1:.32+.58*charge);
  fx.kit.cloth.uniforms.time.value=time;animateWraith(fx.wraith,time,v,z*(inAir?1.27:.86),v===2?1.18:1.04);
  if(inAir){
   const next=q.arc(Math.min(1,q.u+.025)),prev=q.arc(Math.max(0,q.u-.025)),dir=new TH.Vector3(...next).sub(new TH.Vector3(...prev)).normalize();
   if(dir.lengthSq()>.001)fx.projectile.quaternion.setFromUnitVectors(new TH.Vector3(0,0,1),dir);
   fx.tail.visible=true;let attr=fx.tail.geometry.attributes.position,cam=camera.position;
   for(let i=0;i<fx.N;i++){let k=i/(fx.N-1),f=Math.max(0,q.u-k*Math.min(.60,q.u)),pos=new TH.Vector3(...q.arc(f)),tan=new TH.Vector3(...q.arc(Math.min(1,f+.02))).sub(new TH.Vector3(...q.arc(Math.max(0,f-.02)))),side=tan.cross(new TH.Vector3().subVectors(cam,pos)).normalize();
    if(side.lengthSq()<.001)side.set(1,0,0);let width=.13*power*Math.pow(1-k,.72)+.004;for(let j=0;j<2;j++){let p=pos.clone().addScaledVector(side,(j?1:-1)*width);attr.setXYZ(i*2+j,p.x,p.y,p.z)}}
   attr.needsUpdate=true;
  }else fx.projectile.quaternion.setFromUnitVectors(new TH.Vector3(0,0,1),new TH.Vector3(0,.15,1).normalize());
 }
 const age=time-hit;if(age>=0&&age<.39&&dist()<=4){const fade=1-S(age/.39);fx.sparks.forEach((m,i)=>{m.visible=!small||i<4;let a=i*2.399963,r=age*(.85+.22*(i%3));m.position.set(q.dest[0]+Math.cos(a)*r,Math.max(.06,q.dest[1]+age*(1.4+i%3*.25)-3*age*age),q.dest[2]+Math.sin(a)*r);let w=.052*power*fade;m.scale.set(w,w*1.7,w)})}
}
let veil=null;
function drawVeil(TH,scene){
 if(id!==H||clip==='death'){if(veil)veil.group.visible=false;return}
 if(!veil||veil.scene!==scene){if(veil){veil.group.removeFromParent();for(let x of veil.resources)x.dispose()}const group=new TH.Group(),N=25,mat=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,uniforms:{time:{value:0}},vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vUV;uniform float time;void main(){float u=vUV.x;float edge=pow(max(0.,sin(vUV.y*3.14159)),1.6);float wave=.58+.42*sin(u*18.-time*2.7+vUV.y*5.);float a=edge*sin(u*3.14159)*(.19+.25*wave);vec3 c=mix(vec3(.12,.28,.48),vec3(.24,.91,.85),wave);gl_FragColor=vec4(c,a);}`});let resources=[mat],meshes=[];for(let i=0;i<4;i++){let geo=new TH.BufferGeometry(),pos=new Float32Array(N*6),uv=[],idx=[];for(let k=0;k<N;k++){uv.push(k/(N-1),0,k/(N-1),1);if(k<N-1){let a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}geo.setAttribute('position',new TH.BufferAttribute(pos,3));geo.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));geo.setIndex(idx);let mesh=new TH.Mesh(geo,mat);mesh.frustumCulled=false;group.add(mesh);meshes.push(mesh);resources.push(geo)}scene.add(group);veil={scene,group,meshes,resources,mat,N}}
 let W=viewer.W[viewer.jidx.Body];if(!W)return;veil.group.visible=true;veil.mat.uniforms.time.value=clock;
 veil.meshes.forEach((m,i)=>{m.visible=i<(star===1?2:star===2?3:4);if(!m.visible)return;let d=i%2?1:-1,layer=i>1?1:0,attr=m.geometry.attributes.position,length=.94+.10*(star-1)+layer*.14;
 for(let k=0;k<veil.N;k++){let u=k/(veil.N-1),phase=clock*3-u*7+i*.82,spread=(.19+.15*layer)*Math.sin(pi*u),x=d*(.19+layer*.045+spread)+.07*Math.sin(phase)*u,y=.32-length*u+.09*Math.sin(phase*.8)*u,z=-.17-(.30+layer*.23)*u-.10*Math.sin(phase)*u,width=(.025+.26*Math.sin(pi*u))*(1+.09*(star-1)),twist=.55+phase*.28;for(let side of [-1,1]){let pt=vfxPoint(W,x+side*width*.5*Math.cos(twist),y+side*.025*Math.sin(phase),z+side*width*.5*Math.sin(twist));pt[1]=Math.max(.12,pt[1]);attr.setXYZ(k*2+(side===1?1:0),...pt)}}attr.needsUpdate=true})
}
window.magpieNativeDraw=function(TH,scene,camera,renderer){oldDraw?.(TH,scene,camera,renderer);try{drawSpectral(TH,scene,camera)}catch(e){if(spectral)spectral.group.visible=false;console.warn('Nesmiyanna spectral V4',e)}try{drawVeil(TH,scene);drawGhosts(TH,scene)}catch(e){if(ghosts)ghosts.group.visible=false;if(veil)veil.group.visible=false;console.warn('Nesmiyanna native renderer',e)}};
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H||clip==='death')return prevScene();let out=[];if(!training.enabled&&clip!=='cast')return out;const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});targets().forEach(([x,z],i)=>{let hits=events().filter(e=>e.type==='damage'&&e.target===i&&e.time<=clock),hp=Math.max(0,500-hits.reduce((a,e)=>a+e.amount,0)),hit=hits.some(e=>clock-e.time<.15);box([x,.055,z],[.42,.11,.44],'#394550');box([x,.44,z],[.13,.68,.15],'#766650');box([x,.92,z],[.40,.53,.30],hit?'#b2d8d1':'#a98060');box([x,1.32,z],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([x+d*.30,.92,z],[.18,.39,.22],'#9e7659');box([x,1.58,z],[.48,.06,.065],'#182028');if(hp>0)box([x-.22+.22*hp/500,1.58,z+.04],[.44*hp/500,.035,.027],'#63bd80')});return out};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();let e=events().find(e=>e.type==='damage'&&e.target===0);return training.contact=training.enabled&&e?{type:'hit',time:e.time,point:[0,1.02,dist()],preview:true}:null};
const control=document.createElement('label'),select=document.createElement('select');control.hidden=true;control.append(document.createTextNode(' Здібність '),select);for(let [value,label] of [['q','Q · Плач царівни'],['r','R · Почет мертвих']]){let o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)}$('#trainingStatus').parentElement.append(control);select.onchange=()=>{mode=select.value;cache.clear();setClip('cast');syncTraining()};
const prevS=syncTraining;syncTraining=function(){control.hidden=id!==H;if(id!==H)return prevS();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let ev=events().filter(e=>e.time<=clock),dmg=ev.filter(e=>e.type==='damage').reduce((a,e)=>a+e.amount,0),heal=ev.filter(e=>e.type==='heal').reduce((a,e)=>a+e.amount,0);el.textContent=clip==='cast'?(mode==='q'?'ПЛАЧ ЦАРІВНИ':'ПОЧЕТ МЕРТВИХ')+' · шкода '+dmg+(mode==='r'?' · зцілення '+heal:''):clip==='attack'?['ПРАВИЙ ЖЕСТ','ЛІВИЙ ЖЕСТ','ПОДВІЙНИЙ ВИКИД'][V()]+(z>4?' · ПОЗА ДАЛЬНІСТЮ':''):'ЦАРІВНА НЕСМІЯННА';el.style.color=teal;trainingContact()};
const prevCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.22,clip==='cast'?dist()*.29:clip==='attack'?Math.min(4,dist())*.42:training.enabled?dist()*.22:0];viewer.dist=(clip==='cast'?7.3:clip==='attack'?5.0+Math.min(4,dist())*.48:training.enabled?5.8+dist()*.32:4.7)*Math.max(1,1.05/(rect.width/Math.max(1,rect.height)))}return prevCam(dt)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();let a=document.querySelector('[data-id="nesmiyanna"] .avatar');if(a)a.textContent='ЦН'};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.nesmiyannaQA={model:MODELS[H],pose,events,flight,spirits,ghostFlight,lamentArc,lamentFlights,targets,duration:D,setMode(v){if(v!=='q'&&v!=='r')throw Error('invalid mode');mode=v;select.value=v;cache.clear()},setVariant(v){forced=v===null?null:Math.max(0,Math.floor(v))%3;cache.clear()}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


/* SUMY_TWINS_V4 — original and temporal echo. Native Character Forge module. */
;(function installSumyTwins(){
'use strict';
const H='sumy_twins';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},pi=Math.PI,T=2*pi;
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2)),mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const skin='#d7a47c',shade='#a96b4e',hair='#482b23',hairLight='#75452c',linen='#e1cfb1',brown='#704c37',dark='#332b2a',gold='#c29a52',teal='#36d8cc',hot='#c9fff4',deep='#17677a',steel='#284d51';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function oval(j,c,r,ny,nx,col,st=[1,3]){for(let i=0;i<ny;i++){let y=(i+.5)/ny*2-1;for(let k=0;k<nx;k++){let x=(k+.5)/nx*2-1,f=1-x*x-y*y;if(f<=.035)continue;B(j,[c[0]+x*r[0],c[1]+y*r[1],c[2]],[2*r[0]/nx+.006,2*r[1]/ny+.006,2*r[2]*Math.sqrt(f)],typeof col==='function'?col(x,y):col,st)}}}
function line(j,a,b,w,col,st=[1,3],em=0){let n=Math.max(1,Math.ceil(Math.hypot(...a.map((x,i)=>x-b[i]))/(w*.8)));for(let i=0;i<=n;i++)B(j,mix(a,b,i/n),[w,w,w],col,st,em)}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.08,0]);J('Head','Body',[0,.65,.025]);J('Sack','Body',[.34,.48,-.15]);J('Scarf','Body',[0,.48,-.12]);J('CoatL','Body',[-.14,.015,-.09]);J('CoatR','Body',[.14,.015,-.09]);
oval('Body',[0,.24,0],[.32,.42,.20],11,11,(x,y)=>Math.abs(x)<.35?linen:brown);
oval('Body',[0,-.060,0],[.275,.165,.193],8,11,'#59483b');B('Body',[0,.015,0],[.55,.085,.38],brown);B('Body',[0,.018,.21],[.13,.11,.055],gold);B('Body',[0,.018,.24],[.075,.055,.018],dark);
B('Body',[0,.545,.015],[.16,.16,.15],skin);
for(let d of [-1,1]){line('Body',[d*.18,.51,.17],[d*.085,.12,.204],.046,brown);line('Body',[d*.18,.51,.20],[d*.085,.12,.232],.013,gold,[2,3]);}
// Recessed face sockets, angular jaw and cheek highlights instead of a uniform oval.
for(let i=0;i<15;i++){let y=-.214+i*.0305,u=i/14,rx=.125+.10*Math.sin(Math.PI*Math.pow(u,.72)),rz=.125+.077*Math.sin(Math.PI*u);for(let k=0;k<15;k++){let x=(k+.5)/15*2-1,depth=rz*Math.sqrt(Math.max(.04,1-x*x)),eyeCut=(i===8||i===9)&&Math.abs(x)>.18&&Math.abs(x)<.68?.032:0;B('Head',[rx*x,y,-.008-eyeCut*.5],[rx*2/15+.004,.034,depth*2-eyeCut],i<3?shade:Math.abs(x)>.7?'#bf8966':skin);}}
for(let d of [-1,1]){B('Head',[d*.14,-.024,.166],[.065,.044,.026],'#ca936e');B('Head',[d*.126,-.15,.116],[.065,.035,.042],shade);}
for(let d of [-1,1]){B('Head',[d*.215,.005,.006],[.057,.095,.07],skin);B('Head',[d*.089,.046,.183],[.12,.06,.025],shade);B('Head',[d*.09,.046,.199],[.104,.035,.017],linen);B('Head',[d*.09,.047,.211],[.038,.035,.009],steel);B('Head',[d*.09,.047,.217],[.019,.030,.007],dark);B('Head',[d*.083,.056,.222],[.009,.009,.006],hot);line('Head',[d*.04,.102,.196],[d*.149,.084,.185],.026,hair);}
B('Head',[0,-.025,.203],[.054,.077,.054],skin);B('Head',[0,-.061,.234],[.069,.029,.031],skin);
line('Head',[-.065,-.109,.185],[.063,-.091,.191],.014,'#684033');B('Head',[.015,-.101,.198],[.055,.011,.008],'#e8c1a0');B('Head',[.068,-.088,.194],[.015,.018,.012],shade);
oval('Head',[0,.164,-.055],[.245,.15,.207],9,13,(x,y)=>x>.15?hairLight:hair);
for(let i=0;i<9;i++){let u=i/8,x=-.205+.41*u;line('Head',[x,.213,-.16],[x+.045*Math.sin(pi*u),.285+.05*Math.sin(pi*u),.035],.063,i%3===0?'#97603b':hairLight);}
for(let i=0;i<7;i++){let u=i/6;line('Head',[-.22+.35*u,.225+.045*Math.sin(pi*u),-.03],[.01+.20*u,.285-.11*u,.19],.071,i%3===0?hairLight:hair);}
for(let d of [-1,1]){line('Head',[d*.21,.19,.01],[d*.23,-.025,-.03],.070,hair);line('Head',[d*.17,.26,-.10],[d*.15,.22,-.23],.077,hair);}
// Compact cross-sections preserve contour without oversampling finger and boot detail.
function limbOval(j,c,r,ny,nx,col,st=[1,3]){const hand=j.startsWith('Hand');let tiny=hand&&r[0]<.05;return oval(j,c,r,Math.min(ny,tiny?4:9),Math.min(nx,tiny?3:7),col,st)}
// Connected anatomical volumes; the cuffs and feet have separate profiles, not rectangular blocks.
for(let d of [-1,1]){
 let k=d<0?'L':'R';
 J('Arm'+k,'Body',[d*.325,.44,0]);J('Elbow'+k,'Arm'+k,[0,-.34,0]);J('Hand'+k,'Elbow'+k,[0,-.295,0]);
 J('Leg'+k,'Root',[d*.154,1.02,0]);J('Shin'+k,'Leg'+k,[0,-.445,0]);J('Foot'+k,'Shin'+k,[0,-.435,.025]);
 limbOval('Arm'+k,[d*.013,-.024,0],[.149,.132,.145],8,9,linen);
 limbOval('Arm'+k,[0,-.15,0],[.126,.21,.128],12,9,(x,y)=>Math.abs(x)>.65?'#b9a286':linen);
 limbOval('Arm'+k,[0,-.306,0],[.102,.088,.106],6,7,'#c7b499');
 limbOval('Elbow'+k,[0,-.015,0],[.105,.085,.108],6,7,skin);
 limbOval('Elbow'+k,[0,-.116,0],[.114,.176,.117],12,9,(x,y)=>Math.abs(x)>.7?shade:skin);
 limbOval('Elbow'+k,[0,-.195,0],[.117,.106,.12],8,9,brown);
 limbOval('Elbow'+k,[0,-.276,0],[.086,.053,.092],5,7,'#8e6246');
 // A tapered wrist, knuckled palm, four individually shaped fingers and opposing thumb.
 limbOval('Hand'+k,[0,-.010,0],[.083,.062,.081],6,7,brown);
 limbOval('Hand'+k,[0,-.072,.012],[.107,.097,.079],9,9,'#895d40');
 for(let f=0;f<4;f++){let x=(f-1.5)*.045,len=[.058,.083,.086,.068][f];limbOval('Hand'+k,[x,-.133-len*.18,.020],[.026,len,.046],6,5,f%2?'#7b5137':'#906245');B('Hand'+k,[x,-.112,.074],[.033,.035,.015],'#b6865d');}
 limbOval('Hand'+k,[-d*.090,-.064,.043],[.043,.071,.047],7,7,brown);
 // Trouser hips, quadriceps, knee articulation, calves and ankle.
 limbOval('Leg'+k,[0,-.048,0],[.151,.140,.155],9,9,'#66513f');
 limbOval('Leg'+k,[0,-.208,.015],[.143,.245,.144],13,9,(x,y)=>Math.abs(x)>.65?'#4e3e32':'#66513f');
 limbOval('Leg'+k,[0,-.407,.021],[.110,.079,.123],7,7,'#584738');
 limbOval('Shin'+k,[0,-.016,.008],[.111,.079,.12],7,7,'#6b5541');
 // The trouser ends at the folded boot cuff; the lower shaft is a continuous leather last.
 limbOval('Shin'+k,[0,-.066,.006],[.115,.115,.121],8,7,'#66513f');
 const shin='Shin'+k,foot='Foot'+k;
 // Rank-specific leather, with a folded cuff that follows the calf and ankle.
 for(let rank=1;rank<=3;rank++){
  const st=[rank,rank],leather=['#70482f','#68422d','#624331'][rank-1],lit=['#97653f','#98613b','#96663f'][rank-1],edge=['#bd8a58','#c19a60','#d7a45e'][rank-1],sole='#35271f';
  const shaft=[[-.095,.122,.125,.005],[-.13,.124,.126,.004],[-.17,.109,.113,.002],[-.22,.103,.106,-.003],[-.27,.094,.099,-.003],[-.32,.088,.093,.003],[-.37,.092,.101,.012],[-.42,.099,.108,.023],[-.455,.096,.105,.025]];
  for(let i=0;i<shaft.length;i++){
   let [y,rx,rz,z]=shaft[i],dy=i===0?.045:i===shaft.length-1?.050:(shaft[i-1][0]-shaft[i+1][0])*.5+.004;
   for(let n=0;n<9;n++){let x=(n+.5)/9*2-1,depth=rz*Math.sqrt(Math.max(.04,1-x*x));B(shin,[rx*x,y,z],[2*rx/9+.003,dy,2*depth],Math.abs(x)>.68?leather:lit,st);}
  }
  // Thick folded leather turn-down: open-looking lip, taper underneath, dark seam.
  const cuff=[[-.061,.132,.138],[-.079,.145,.146],[-.114,.144,.143],[-.149,.128,.130]];
  for(let [y,rx,rz] of cuff){for(let n=0;n<9;n++){let x=(n+.5)/9*2-1;B(shin,[rx*x,y,.004],[2*rx/9+.003,.028,2*rz*Math.sqrt(Math.max(.045,1-x*x))],y===-.061?edge:y===-.149?leather:lit,st);}}
  // Back heel seam and front straps, aligned to the convex surface.
  for(let i=0;i<6;i++)B(shin,[0,-.19-.035*i,-.102],[.022,.025,.014],leather,st);
  for(let i=0;i<2;i++){let y=-.255-i*.076,rx=.093-i*.006;for(let n=0;n<7;n++){let x=(n+.5)/7*2-1;B(shin,[rx*x,y,.005+.108*Math.sqrt(Math.max(.06,1-x*x))],[2*rx/7+.005,.029,.028],i?leather:edge,st);}}
  // Single foot last. Each fore/aft slice defines a heel, waist, instep, toe spring and rounded cap.
  // Unlike intersecting ellipsoids, the sole and vamp share the same footprint.
  const profile=[[-.122,.048,.024],[-.102,.085,.081],[-.073,.100,.119],[-.035,.098,.135],[.005,.091,.132],[.043,.096,.105],[.082,.110,.062],[.121,.122,.019],[.160,.124,-.006],[.198,.115,-.024],[.232,.091,-.041],[.256,.059,-.059],[.269,.025,-.075]];
  for(let i=0;i<profile.length;i++){
   let [z,w,top]=profile[i],dz=i===0?.023:i===profile.length-1?.017:(profile[i+1][0]-profile[i-1][0])*.5+.003;
   let shift=-d*.014*Math.max(0,z)/.27,arch=z>-.025&&z<.065?.013:0,base=-.119+arch,toe=z>.21?.016*(z-.21)/.06:0;
   // Separate narrow heel and continuous shaped outsole; no rectangular slab.
   B(foot,[shift,-.127+toe+arch*.3,z],[2*w+.016,.025,dz],sole,st);
   B(foot,[shift,-.109+toe,z],[2*w+.006,.015,dz],'#956940',st);
   for(let n=0;n<9;n++){
    let x=(n+.5)/9*2-1,yTop=base+(top-base)*Math.pow(Math.max(.02,1-x*x),.42),height=yTop-base;
    if(height<.009)continue;
    let col=Math.abs(x)>.72?leather:top>.055?leather:rank===3?'#865b3c':'#805438';
    B(foot,[shift+w*x,base+height*.5,z],[2*w/9+.003,height,dz],col,st);
   }
  }
  // Heel block has a rounded footprint and a small visible instep cutout.
  for(let i=0;i<4;i++){let z=-.101+i*.025,w=[.069,.091,.094,.076][i];B(foot,[0,-.135,z],[2*w,.015,.029],sole,st);}
  // Toe-cap seam follows the curved vamp, with a quiet highlight rather than stacked bars.
  for(let n=0;n<9;n++){let f=(n+.5)/9*2-1,x=.118*f-d*.009,z=.171-.022*f*f,top=-.119+(.111)*Math.pow(Math.max(.02,1-f*f),.42);B(foot,[x,top+.003,z],[.026,.006,.010],'#9c7047',st);}
  // Ankle strap and lateral metal buckle, mounted to the actual boot surface.
  for(let n=0;n<9;n++){let f=(n+.5)/9*2-1,x=.098*f;B(foot,[x,.025+.064*Math.sqrt(Math.max(.04,1-f*f)),.040+.015*f],[.023,.015,.035],'#593b28',st);}
  const bx=d*.098,by=.046,bz=.04;
  for(let v of [-1,1]){B(foot,[bx,by+v*.025,bz],[.022,.012,.063],edge,st);B(foot,[bx,by,bz+v*.025],[.022,.048,.012],edge,st);}
  B(foot,[bx+d*.007,by,bz],[.017,.010,.047],edge,st);
  if(rank>=2){for(let i=0;i<3;i++){let y=-.197-.027*i;B(shin,[d*.083,y,.080],[.028,.018,.024],rank===3?gold:edge,st);}}
 }
 for(let rank=2;rank<=3;rank++){let st=[rank,rank],w=rank===3?.175:.145;limbOval('Arm'+k,[d*.028,-.010,0],[w,.105,.15],7,9,rank===3?steel:brown,st);line('Arm'+k,[d*.032,.075,.11],[d*.13,-.055,.128],.032,gold,st);B('Elbow'+k,[0,-.18,.117],[.11,.15,.035],steel,st);line('Elbow'+k,[-.04,-.23,.143],[.04,-.12,.143],.018,teal,st,.22);B('Shin'+k,[0,-.191,.113],[.095,.065,.028],steel,st);}
}
// Shoulder-slung soft leather / cloth bag with a hanging body and independent socket at its mouth.
const BAG_MOUTH=[.06,.027,-.13];
for(let rank=1;rank<=3;rank++){
 let st=[rank,rank],col=rank===3?steel:rank===2?'#82553e':'#ac8259',r=[.235,.270,.30][rank-1];
 // Hand-authored asymmetric cross-sections, compressed neck, weighted lower body.
 const rings=[[.04,.082,.070],[-.015,.104,.082],[-.09,.125,.095],[-.17,.195,.145],[-.26,.263,.20],[-.35,.30,.23],[-.44,.315,.24],[-.53,.285,.215],[-.61,.215,.165],[-.66,.125,.095]];
 const levels=22,interp=u=>{let q=u*(rings.length-1),k=Math.min(rings.length-2,Math.floor(q));return mix(rings[k],rings[k+1],q-k)};
 for(let i=0;i<levels;i++){
  let u=i/(levels-1),[y,rx,rz]=interp(u),w=rx*r/.30,h=rz*r/.30,x=.06+.080*Math.sin(Math.PI*u),z=-.13-.09*Math.sin(Math.PI*u);
  let dy=i===0?.038:i===levels-1?.035:Math.max(.027,(interp((i-1)/(levels-1))[0]-interp((i+1)/(levels-1))[0])*.5+.009);
  for(let n=0;n<11;n++){let f=(n+.5)/11*2-1,fold=1+.035*Math.cos(f*10+u*5)*Math.sin(Math.PI*u),depth=h*Math.sqrt(Math.max(.04,1-f*f))*fold;B('Sack',[x+w*f,y,z],[2*w/11+.004,dy,2*depth],Math.abs(f)>.75?(rank===3?'#1f3a40':'#79543a'):col,st);}
  if(i>4&&i<levels-2&&i%2===0){B('Sack',[x+w*.64,y,z+h*.72],[.021,.025,.024],rank===1?'#dbc095':gold,st);B('Sack',[x-w*.72,y,z-h*.63],[.019,.025,.022],rank===1?'#745136':gold,st);}
 }
 // Short leather loop physically ties the gathered collar to the shoulder strap.
 line('Sack',[0,0,0],[.020,.053,-.065],.041,brown,st);
 line('Sack',[.020,.053,-.065],[.06,.040,-.115],.039,brown,st);
 // Recessed mouth, gathered collar, visible rope wrap and two loose ends.
 for(let i=0;i<20;i++){let a=i*T/20;B('Sack',[BAG_MOUTH[0]+.103*Math.cos(a),BAG_MOUTH[1],BAG_MOUTH[2]+.086*Math.sin(a)],[.034,.036,.034],rank===1?'#c3a16f':gold,st);}
 B('Sack',[BAG_MOUTH[0],BAG_MOUTH[1]-.018,BAG_MOUTH[2]],[.17,.016,.136],'#29231e',st);
 for(let i=0;i<16;i++){let a=i*T/16;B('Sack',[BAG_MOUTH[0]+.113*Math.cos(a),-.025,BAG_MOUTH[2]+.092*Math.sin(a)],[.028,.028,.028],rank===1?'#765239':gold,st);}
 line('Sack',[.14,-.026,-.058],[.19,-.165,-.027],.028,rank===1?'#b38b5e':gold,st);
 line('Sack',[.14,-.026,-.058],[.21,-.105,-.061],.026,rank===1?'#b38b5e':gold,st);
 if(rank>1)for(let i=0;i<8;i++){let a=i*T/8;B('Sack',[.17+.065*Math.cos(a),-.36+.072*Math.sin(a),-.025],[.022,.023,.013],teal,st,.28);}
}
// Wide shoulder strap wraps over the torso and terminates at the sack pivot.
line('Body',[.34,.48,-.15],[.27,.56,-.075],.068,brown);
line('Body',[.27,.56,-.075],[.245,.55,.135],.068,brown);
line('Body',[.34,.48,-.15],[-.13,.12,-.20],.063,brown);
line('Body',[.27,.56,-.075],[.245,.55,.135],.018,'#b38959');
line('Body',[.26,.51,.16],[-.13,.04,.20],.076,brown);line('Body',[.26,.51,.205],[-.13,.04,.245],.015,gold,[2,3]);
for(let rank=2;rank<=3;rank++){let st=[rank,rank];for(let d of [-1,1])for(let i=0;i<7;i++){let y=-.04-i*.045;B('Body',[d*(.14+i*.013),y,-.025],[.18,.051,.28],rank===3?steel:brown,st);if(i===6)B('Body',[d*.22,y,.12],[.18,.026,.025],gold,st)}B('Body',[0,.34,.204],[.11,.13,.053],gold,st);B('Body',[0,.34,.238],[.053,.066,.023],teal,st,.35)}
// Garment construction: folded scarf, laced vest, leather seams and three distinct silhouettes.
for(let rank=1;rank<=3;rank++){let st=[rank,rank],col=rank===3?steel:rank===2?'#84463b':'#986747';
for(let i=0;i<13;i++){let a=i*T/13;B('Body',[.14*Math.sin(a),.515+.026*Math.cos(a*2),.135*Math.cos(a)],[.078,.075,.075],i%4?col:brown,st)}
for(let i=0;i<10;i++){let u=i/9;B('Scarf',[.025+.08*u,-.05-.30*u,-.04-.10*u],[.15-.05*u,.044,.046],i===9?gold:col,st)}
for(let d of [-1,1]){let k=d<0?'L':'R';for(let i=0;i<10;i++){let u=i/9,side=.20+.05*u;B('Body',[d*side,.10+.34*u,.15+.04*Math.sin(pi*u)],[.043,.044,.038],rank===1?brown:gold,st);if(i%3===0)B('Body',[d*.09,.11+.32*u,.211],[.027,.023,.020],gold,st)}
for(let i=0;i<7;i++){let u=i/6;B('Elbow'+k,[0,-.071-u*.026,.109],[.14,.018,.034],i===0||i===6?gold:rank===3?steel:brown,st);/* boot trims authored with the continuous last above */}
if(rank===3){for(let i=0;i<11;i++){let u=i/10;B('Coat'+k,[d*(.05+.095*u),-.03-.45*u,-.02-.055*u],[.23+.065*u,.052,.13],i===10?gold:steel,st);B('Coat'+k,[d*(.16+.13*u),-.03-.45*u,.043-.055*u],[.029,.052,.027],gold,st)}for(let i=0;i<5;i++){let u=i/4;B('Arm'+k,[d*(.09+.055*u),.068-u*.03,.075],[.10,.055,.15],i===4?gold:steel,st)}B('Arm'+k,[d*.15,.06,.133],[.067,.064,.03],teal,st,.22)}
}


}
const data={name:'Двоє із суми',no:'TBD',price:4,role:'ranged',class:'Чаклун',origin:'Зачаровані',hp:[650,1170,2106],atk:[55,99,178],range:4,as:1.05,move:1.9,mana:100,colors:[brown,linen,steel,gold,teal,hot],q:'Двійник із суми',qt:'Брат з іншої реальності виходить із сумки, самостійно атакує та зникає через розпад просторових шарів.',p:'Часовий відбиток',pt:'Двійник має власний ритм атак; прототип: 50% шкоди оригіналу.',e2:'Посилені руни та броня, довше існування двійника.',e3:'Артефактна сума, посилений часовий розлом.',notes:'V4 candidate · shaped leather boots, connected anatomy and shoulder-slung bag. Arc Warden archetype. Native temporal projectile, portal and layered clothing. Значення прототипні, не фінальний баланс. Другий брат використовує окремий instance shader, не глобальний постпроцес.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#192426"/><text x="320" y="170" fill="#d2af72" text-anchor="middle" font-size="32">Двоє із суми</text><text x="320" y="215" fill="#6be2d9" text-anchor="middle" font-size="20">Temporal Double · V4</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.0.0',name:data.name,archetype:'Arc Warden',deathEffect:'voxel_fracture_v1',skills:{q:{id:'temporal_double',duration:[4,5,6],attackFraction:.5}}}};
const dur={idle:3.2,walk:1.1,attack:1.4,cast:8,hit:.65,stun:1.8,knock:1,jump:1.1,victory:2.6,death:2.3};
const D=()=>clip==='cast'?2+[4,5,6][star-1]:dur[clip]||1.2,V=()=>((attackIndex||0)%3+3)%3,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='near'?2:training.preset==='far'?6:3.5;
const release=v=>[.46,.53,.58][v],impact=(r,x=0)=>r+Math.hypot(Math.min(dist(),4),x)/8+.08;
const born=.84,expire=()=>born+[4,5,6][star-1],cloneAlpha=t=>S((t-born)/.48)*(1-S((t-expire()+.30)/.30)),cloneOffset=t=>{let u=S((t-born)/.58);return [0.34+1.00*u,0,.03+.18*u]};
function bagGrip(t){
 const I=viewer.jidx,W=viewer.W,weight=S((t-.18)/.32)*(1-S((t-1.10)/.30));if(weight<=.001)return;
 const shoulder=W[I.ArmR].slice(12,15),old=W[I.HandR].slice(12,15),grip=vfxPoint(W[I.Sack],BAG_MOUTH[0]+.085,BAG_MOUTH[1]-.02,BAG_MOUTH[2]+.055);
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((z,v,i)=>z+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1));
 let wish=mix(old,sub(grip,mul(norm(sub(grip,shoulder)),.065)),weight),delta=sub(wish,shoulder),axis=norm(delta),len=Math.max(.12,Math.min(.625,Math.hypot(...delta))),upper=.34,lower=.295;
 const h=(upper*upper-lower*lower+len*len)/(2*len),height=Math.sqrt(Math.max(0,upper*upper-h*h));
 let side=norm([1,-.58,.22]),pole=norm(sub(side,mul(axis,dot(side,axis)))),elbow=add(add(shoulder,mul(axis,h)),mul(pole,height)),wrist=add(shoulder,mul(axis,len));
 let q1=mvSwing([0,-1,0],norm(sub(elbow,shoulder))),q2=mvSwing([0,-1,0],norm(sub(wrist,elbow)));
 W[I.ArmR]=mvTRS(shoulder,q1);W[I.ElbowR]=mvTRS(elbow,q2);W[I.HandR]=mvTRS(wrist,q2);
}
function pose(t,initial=false,override=null,variant=V()){
 if(!override&&!initial&&clip==='cast'&&t>=1.55){let age=t-1.55;return pose(age%1.35,false,'attack',Math.floor(age/1.35)%3)}
 const A=override||(initial?'idle':clip),duration=override?(dur[A]||1.4):initial?dur.idle:D(),u=C(t/duration),a=u*T,P=viewer.pose,I=viewer.jidx;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}const r=(n,x,y,z)=>P[I[n]].r=[x,y,z];let bob=.018*Math.sin(a),lean=1.5*Math.sin(a),yaw=0,wind=0,drive=0,follow=0;
 if(A==='attack'){let h=release(variant);wind=bell(t,h-.22,.15)*S(t/.08);drive=bell(t,h,.12);follow=bell(t,h+.22,.19);lean=-15*wind+19*drive+5*follow;yaw=(variant===1?-1:variant===2?0:1)*(27*wind-23*drive);bob+=-.065*wind+.065*drive}
 if(A==='cast'){wind=bell(t,.42,.23);drive=bell(t,born,.20);lean=12*wind-12*drive;yaw=35*wind-22*drive;bob-=.07*wind;}
 if(A==='walk'){lean=8;bob=.055*Math.abs(Math.sin(a));yaw=5*Math.sin(a)}if(A==='hit'||A==='knock'){lean=-18*Math.sin(pi*u);bob+=.08*Math.sin(pi*u)}if(A==='jump'||A==='victory')bob+=.30*Math.sin(pi*u);if(A==='death'){lean=-25*S(u*3);bob-=.22*S(u*3)}
 P[I.Root].t=[(variant===1?-.10:.10)*drive,bob,A==='knock'?-.65*Math.sin(pi*u):-.10*wind+.18*drive];r('Body',lean,yaw,0);r('Head',-lean*.55,-yaw*.55,2*Math.sin(a));r('Sack',A==='cast'?8*wind-12*drive:-7*wind+12*drive,A==='cast'?-100*S((t-.18)/.55)*(1-S((t-1.0)/.44)):5*wind,A==='cast'?-8*wind+9*drive:-7*wind+6*drive);r('Scarf',8*Math.sin(a)+34*drive+18*follow,9*Math.sin(a),10*wind-15*drive);r('CoatL',6*Math.sin(a)+18*drive+10*follow,0,-6-12*wind);r('CoatR',-6*Math.sin(a)+18*drive+10*follow,0,6+12*wind);
 for(let k of ['L','R']){let d=k==='L'?-1:1,active=variant===2||variant===0&&k==='R'||variant===1&&k==='L',atk=A==='attack'&&active,cast=A==='cast';let swing=A==='walk'?Math.sin(a+(d<0?pi:0)):0;r('Arm'+k,-8-27*swing-(atk?42*wind+70*drive+24*follow:cast?45*wind+60*drive:0),d*(atk?18*wind-11*drive:0),d*(19+(atk?23*wind+22*drive:cast?35*wind+22*drive:0)));r('Elbow'+k,-17-(atk?86*wind-8*drive:cast?75*wind+26*drive:0),0,0);r('Hand'+k,atk?-25*drive:0,0,0);r('Leg'+k,29*swing-15*wind+(active?18:-12)*drive,0,d*(3+6*drive));r('Shin'+k,Math.max(0,-24*swing)+22*wind+8*drive,0,0);r('Foot'+k,-12*swing,0,0)}
 viewer._fk(0);
 if(A==='cast')bagGrip(t);
 if(!['jump','victory','death','knock'].includes(A)){
  let lowest=Infinity;
  if(!viewer._sumyBootParts)viewer._sumyBootParts=viewer.parts.filter(p=>p.ji===I.FootL||p.ji===I.FootR);
  for(let p of viewer._sumyBootParts){if(p.st[0]>star||p.st[1]<star)continue;let m=mvMul(viewer.W[p.ji],p.mat);let h=m[13]-.5*(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2]);lowest=Math.min(lowest,h);}
  if(Number.isFinite(lowest)){let correction=.012-lowest;for(let m of viewer.W)m[13]+=correction;}
 }
}
function echoAction(t){let age=t-born-.62;if(age<0)return {a:'idle',t:Math.max(0,t-born),v:0};let i=Math.floor(age/1.35),p=age-i*1.35;return {a:'attack',t:p,v:i%3};}
function sample(t,action=null,v=V()){let W=viewer.W,P=viewer.pose;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(t,false,action,v);return viewer.W.map(m=>m.slice())}finally{viewer.W=W;viewer.pose=P}}
function echoWorld(t){let a=echoAction(t),W=sample(a.t,a.a,a.v),off=cloneOffset(t),u=S((t-born)/.58),scale=.22+.78*u;let sack=viewer.W[viewer.jidx.Sack],origin=sack?vfxPoint(sack,...BAG_MOUTH):[.34,1.4,-.4];for(let m of W){for(let i of [0,1,2,4,5,6,8,9,10])m[i]*=scale;m[12]=m[12]*scale+mix(origin,off,u)[0];m[13]=m[13]*scale+mix(origin,off,u)[1];m[14]=m[14]*scale+mix(origin,off,u)[2]}return W}
function shots(){if(clip==='attack')return [{r:release(V()),v:V(),echo:false,x:0}];if(clip!=='cast')return [];let a=[];for(let i=0;i<6;i++){let v=i%3,r=born+.62+i*1.35+release(v),main=1.55+i*1.35+release(v);if(impact(r,1.34)<expire())a.push({r,v,echo:true,x:1.34});if(impact(main)<D()-.15)a.push({r:main,v,echo:false,x:0});}return a.sort((a,b)=>a.r-b.r)}
function events(){if(!training.enabled)return [];return shots().filter(e=>dist()<=4).map(e=>({type:'damage',time:impact(e.r,e.x),amount:Math.round(data.atk[star-1]*(e.echo?.5:1)),echo:e.echo}))}
const originCache=new Map();let originViewer=null;
function shotOrigin(e){if(originViewer!==viewer){originCache.clear();originViewer=viewer}let key=[star,clip,e.r,e.v,e.echo].join('/');if(originCache.has(key))return originCache.get(key);let W=e.echo?echoWorld(e.r):sample(release(e.v),'attack',e.v),n=e.v===1?'HandL':'HandR',p=vfxPoint(W[viewer.jidx[n]],0,-.09,.075);if(e.v===2)p=mix(p,vfxPoint(W[viewer.jidx.HandL],0,-.09,.075),.5);if(originCache.size>64)originCache.clear();originCache.set(key,p);return p}
function flight(e,k,a){let b=[0,1.0,Math.min(dist(),4)],p=mix(a,b,C(k));p[1]+=[.31,.43,.65][e.v]*Math.sin(pi*C(k));p[0]+=[.42,-.42,.09][e.v]*Math.sin(pi*C(k));return p}
window.forgeVfxV2.register(H,f=>{const {t,clip,star,small}=f;if(clip==='death')return;let power=1+.1*(star-1),path=(fn,n=20)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 if(clip==='cast'){let u=(t-born)/.70;if(u>-.55&&u<1){let p=f.joint('Sack',...BAG_MOUTH);if(p){let a=Math.sin(pi*C((u+.55)/1.55));f.glow(p,.65*power,teal,.68*a);f.glow(p,.20*power,hot,.85*a);for(let i=0;i<(small?3:6);i++){let pts=path(k=>{let th=i*T/6+k*2.7+t*4,r=.08+k*.59;return [p[0]+r*Math.cos(th),p[1]+.55*k,p[2]+r*Math.sin(th)]});f.ribbon(pts,.075*power,teal,.75*a,true);f.ribbon(pts,.025*power,gold,.78*a)}}}let v=(t-expire()+.35)/.48;if(v>0&&v<1){let p=cloneOffset(t);p[1]=1.05;f.glow(p,.7,teal,.45*Math.sin(pi*v));}}
 for(let e of shots()){let end=impact(e.r,e.x),u=(t-e.r)/(end-e.r);if(t<e.r-.30||t>end+.46)continue;let a=shotOrigin(e),col=e.echo?teal:gold;if(u<0){let q=S((t-e.r+.30)/.22),n=e.v===1?'HandL':'HandR',hand=e.echo?vfxPoint(echoWorld(t)[viewer.jidx[n]],0,-.09,.075):f.joint(n,0,-.09,.075);if(hand){f.glow(hand,.37*power,col,.9*q);f.glow(hand,.13*power,hot,.95*q);for(let i=0;i<(small?2:3);i++){let pts=path(k=>{let th=i*T/3+k*4+t*12,r=.32*(1-k)+.025;return [hand[0]+r*Math.cos(th),hand[1]+r*Math.sin(th),hand[2]-.16*(1-k)]});f.ribbon(pts,.043*power,col,.90*q)}}continue}if(u<1){let p=flight(e,u,a),pts=path(k=>flight(e,u*(1-.88*k),a));f.ribbon(pts,.28*power,col,.75,true);f.ribbon(pts,.095*power,col,.92);f.ribbon(pts,.032*power,hot,.98);f.glow(p,.38*power,col,.90);f.glow(p,.13*power,hot,.98);for(let i=0;i<(small?1:2);i++){let pp=path(k=>{let q=flight(e,Math.max(0,u-k*.42),a),th=k*10+t*13+i*pi;return [q[0]+.10*Math.sin(th)*Math.sin(pi*k),q[1]+.10*Math.cos(th)*Math.sin(pi*k),q[2]]});f.ribbon(pp,.025*power,col,.85)}}else if(dist()<=4){let fade=1-S((t-end)/.35);if(fade>.005){let p=flight(e,1,a);f.glow(p,.68*power,col,.88*fade);f.glow(p,.23*power,hot,.98*fade);for(let i=0;i<4;i++){let th=i*T/4,pts=path(k=>[p[0]+Math.cos(th)*k*(t-end+.08)*2,p[1]+.22*Math.sin(pi*k),p[2]+Math.sin(th)*k*(t-end+.08)*2]);f.ribbon(pts,.032*power,col,fade)}}}}
});
let kit=null;
function drawEcho(TH,scene){if(id!==H||clip!=='cast'||cloneAlpha(clock)<.002){if(kit)kit.mesh.visible=false;return}
 if(!kit||kit.scene!==scene){if(kit){kit.mesh.removeFromParent();kit.geo.dispose();kit.mat.dispose()}let geo=new TH.BoxGeometry(1,1,1);const tint=new TH.InstancedBufferAttribute(new Float32Array(parts.length*3),3);geo.setAttribute('echoTint',tint);let mat=new TH.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{time:{value:0},alpha:{value:1},origin:{value:new TH.Vector3()}},vertexShader:'uniform float time;uniform vec3 origin;attribute vec3 echoTint;varying vec3 vPos;varying vec3 vNorm;varying vec3 vTint;float hash(float n){return fract(sin(n*43.23)*43758.54);}void main(){vec4 p=instanceMatrix*vec4(position,1.);float band=floor((p.y-origin.y)*19.);float tick=floor(time*7.);float gate=step(.83,hash(band+tick*13.));p.x+=(hash(band*9.+tick)-.5)*.16*gate;p.z+=.035*gate;vPos=p.xyz-origin;vNorm=normalize(mat3(instanceMatrix)*normal);vTint=mix(echoTint,vec3(.16,.76,.72),.49);gl_Position=projectionMatrix*modelViewMatrix*p;}',fragmentShader:'uniform float time;uniform float alpha;varying vec3 vPos;varying vec3 vNorm;varying vec3 vTint;float hash(float n){return fract(sin(n*43.23)*43758.54);}void main(){float band=floor(vPos.y*19.);float tick=floor(time*7.);float broken=step(.87,hash(band+tick*13.));float scan=.5+.5*sin(vPos.y*105.-time*7.);float light=.42+.42*max(0.,dot(normalize(vNorm),normalize(vec3(-.4,.8,.55))));float rim=pow(1.-abs(normalize(vNorm).z),2.);vec3 c=mix(vTint*light,vec3(.25,1.,.91),.22+rim*.27+scan*.12);c=mix(c,vec3(.8,.96,1.),broken*.45);float dissolve=hash(floor(vPos.x*45.)+floor(vPos.y*45.)*53.+floor(vPos.z*45.)*97.);if(dissolve>alpha+.12)discard;gl_FragColor=vec4(c,alpha*(.83-.25*broken+.10*scan));}'});
 let mesh=new TH.InstancedMesh(geo,mat,parts.length);mesh.instanceMatrix.setUsage(TH.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);kit={scene,geo,mat,mesh,tint,m:new TH.Matrix4(),v:new TH.Vector3()}}
 let W=echoWorld(clock),n=0;for(let p of viewer.parts){if(p.ji===viewer.jidx.Sack||p.st[0]>star||p.st[1]<star||!W[p.ji])continue;kit.m.fromArray(mvMul(W[p.ji],p.mat)).scale(kit.v.set(...p.s));kit.mesh.setMatrixAt(n,kit.m);kit.tint.setXYZ(n,...p.col);n++}
 kit.mesh.count=n;kit.mesh.instanceMatrix.needsUpdate=true;kit.tint.needsUpdate=true;kit.mesh.visible=true;kit.mat.uniforms.time.value=clock;kit.mat.uniforms.alpha.value=cloneAlpha(clock);kit.mat.uniforms.origin.value.set(...cloneOffset(clock));
}
// Native shader VFX: pooled lances, energy ribbons and a real animated sack aperture.
let arsenal=null;
function drawArsenal(TH,scene,camera){
 if(id!==H||clip==='death'){if(arsenal)arsenal.group.visible=false;return}
 if(!arsenal||arsenal.scene!==scene){
 if(arsenal){arsenal.group.removeFromParent();arsenal.resources.forEach(r=>r.dispose())}
 const group=new TH.Group(),sphere=new TH.SphereGeometry(1,24,16),plane=new TH.PlaneGeometry(2,2),torus=new TH.TorusGeometry(.78,.045,10,64),resources=[sphere,plane,torus];
 const vert='varying vec2 vUV;varying vec3 vN;uniform float time;void main(){vUV=uv;vec3 p=position;p*=1.+.055*sin(uv.y*26.-time*17.);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
 const frag='varying vec2 vUV;varying vec3 vN;uniform float time;uniform vec3 tint;uniform float opacity;void main(){float rim=pow(1.-abs(vN.z),2.);float wave=.5+.5*sin(vUV.y*35.-time*21.+sin(vUV.x*25.)*2.);vec3 c=mix(tint,vec3(1.,.98,.86),.28+wave*.40+rim*.23);gl_FragColor=vec4(c,opacity*(.80+.20*wave));}';
 function shader(fragment){let m=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.AdditiveBlending,toneMapped:false,uniforms:{time:{value:0},tint:{value:new TH.Color(0xffc15c)},opacity:{value:1}},vertexShader:vert,fragmentShader:fragment});resources.push(m);return m}
 const halo=shader('varying vec2 vUV;uniform float time;uniform vec3 tint;uniform float opacity;void main(){vec2 p=vUV*2.-1.;float r=length(p);float a=pow(max(0.,1.-r),2.);float wave=.8+.2*sin(atan(p.y,p.x)*6.+r*20.-time*9.);gl_FragColor=vec4(mix(tint,vec3(1.),a*.7),a*wave*opacity);}');
 const boltMat=shader(frag),echoMat=shader(frag);echoMat.uniforms.tint.value.set(0x20ffe0);
 const portalMat=shader('varying vec2 vUV;uniform float time;uniform vec3 tint;uniform float opacity;void main(){vec2 p=vUV*2.-1.;float r=length(p);float th=atan(p.y,p.x);float whirl=.5+.5*sin(th*7.-r*24.+time*9.);float edge=exp(-pow((r-.72)/.115,2.));float core=(1.-smoothstep(.0,.73,r))*(.25+.75*whirl);vec3 c=mix(vec3(.015,.05,.13),tint,edge*.85+core*.45);gl_FragColor=vec4(c,(edge*.88+core*.52)*opacity*(1.-smoothstep(.91,1.,r)));}');
 const portal=new TH.Mesh(plane,portalMat);group.add(portal);
 const rim=new TH.Mesh(torus,boltMat);group.add(rim);
 const bolts=Array.from({length:4},()=>{let g=new TH.Group(),core=new TH.Mesh(sphere,boltMat),echoCore=new TH.Mesh(sphere,echoMat),bloom=new TH.Mesh(plane,halo);g.add(core,echoCore,bloom);group.add(g);return {g,core,echoCore,bloom}});
 const impactMat=shader('varying vec2 vUV;uniform vec3 tint;uniform float opacity;void main(){vec2 p=vUV*2.-1.;float r=length(p);float a=atan(p.y,p.x);float rays=pow(.5+.5*cos(a*9.),8.)*pow(max(0.,1.-r),1.2);float ring=exp(-pow((r-.68)/.06,2.));float flash=pow(max(0.,1.-r),4.);gl_FragColor=vec4(mix(tint,vec3(1.),flash),opacity*(rays*.75+ring*.5+flash));}');
 const impacts=Array.from({length:4},()=>{let m=new TH.Mesh(plane,impactMat);group.add(m);return m});
 scene.add(group);arsenal={scene,group,resources,portal,rim,portalMat,boltMat,echoMat,halo,bolts,impacts,impactMat};
 }
 let a=arsenal,t=clock,power=1+.13*(star-1);a.group.visible=true;for(let m of [a.portalMat,a.boltMat,a.echoMat,a.halo,a.impactMat])m.uniforms.time.value=t;
 a.portal.visible=a.rim.visible=false;a.bolts.forEach(b=>b.g.visible=false);a.impacts.forEach(m=>m.visible=false);
 if(clip==='cast'){let k=S((t-.30)/.25)*(1-S((t-1.30)/.32)),sack=viewer.W[viewer.jidx.Sack];if(k>.01&&sack){let p=vfxPoint(sack,...BAG_MOUTH);a.portal.visible=a.rim.visible=true;a.portal.position.set(...p);a.rim.position.copy(a.portal.position);a.portal.quaternion.set(...mvMatQuat(sack)).multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1,0,0),-pi/2));a.rim.quaternion.copy(a.portal.quaternion);a.portal.scale.setScalar((.24+.42*k)*power);a.rim.scale.setScalar((.23+.41*k)*power);a.portalMat.uniforms.tint.value.set(0x31ffe1);a.portalMat.uniforms.opacity.value=k;}}
 let n=0,hit=0;
 for(let e of shots()){let end=impact(e.r,e.x),u=(t-e.r)/(end-e.r),origin=shotOrigin(e);if(u>=0&&u<1&&n<a.bolts.length){let b=a.bolts[n++],p=flight(e,u,origin),q=flight(e,Math.min(1,u+.025),origin);b.g.visible=true;b.g.position.set(...p);let dir=new TH.Vector3(...q).sub(new TH.Vector3(...p));if(dir.lengthSq()>.00001)b.g.quaternion.setFromUnitVectors(new TH.Vector3(0,0,1),dir.normalize());b.core.visible=!e.echo;b.echoCore.visible=e.echo;let s=power*(.90+.10*Math.sin(t*23));b.core.scale.set(.12*s,.12*s,.28*s);b.echoCore.scale.copy(b.core.scale);b.bloom.scale.setScalar(.32*power);b.bloom.quaternion.copy(b.g.quaternion).invert().multiply(camera.quaternion)}
 if(u>=1&&t-end<.38&&dist()<=4&&hit<a.impacts.length){let m=a.impacts[hit++],p=flight(e,1,origin),age=(t-end)/.38;m.visible=true;m.position.set(...p);m.quaternion.copy(camera.quaternion);m.scale.setScalar((.16+age*.73)*power);a.impactMat.uniforms.opacity.value=1-S(age);a.impactMat.uniforms.tint.value.set(e.echo?0x37ffe2:0xffb64c)}}
}
const prevNative=window.magpieNativeDraw;window.magpieNativeDraw=function(TH,scene,camera,renderer){prevNative?.(TH,scene,camera,renderer);try{drawArsenal(TH,scene,camera);drawEcho(TH,scene)}catch(e){if(kit)kit.mesh.visible=false;if(arsenal)arsenal.group.visible=false;console.warn('Sumy twin shader',e)}};
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
function twinScene(){let out=[];const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});if(training.enabled){let z=dist(),hp=Math.max(0,500-events().filter(e=>e.time<=clock).reduce((a,e)=>a+e.amount,0));box([0,.06,z],[.45,.12,.45],dark);box([0,.48,z],[.13,.72,.15],brown);box([0,.96,z],[.43,.52,.30],brown);box([0,1.35,z],[.28,.27,.29],linen);box([0,1.61,z],[.49,.065,.06],dark);if(hp)box([-.23+.23*hp/500,1.61,z+.04],[.46*hp/500,.037,.03],'#6cbd80')}
 if(backend!=='three'&&clip==='cast'&&cloneAlpha(clock)>.08){let W=echoWorld(clock);for(let p of viewer.parts){if(p.ji===viewer.jidx.Sack||p.st[0]>star||p.st[1]<star||!W[p.ji])continue;let m=mvMul(W[p.ji],p.mat),shift=Math.sin(Math.floor(m[13]*19)*13+Math.floor(clock*7)*23)>.89?.09:0,s=p.s.map(x=>x*(.22+.78*S((clock-born)/.58)));out.push({p:[m[12]+shift,m[13],m[14]],s:Math.max(...s),scale:s,col:'#'+p.col.map((v,i)=>Math.round(255*Math.max(0,Math.min(1,v*.58+[.12,.64,.62][i]*.42))).toString(16).padStart(2,'0')).join(''),em:0,rot:mvMatQuat(m.map((x,i)=>[0,1,2,4,5,6,8,9,10].includes(i)?x/(.22+.78*S((clock-born)/.58)):x)),forgeSolid:true})}}return out};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();let e=events()[0];return training.contact=e?{type:'hit',time:e.time,point:[0,1,dist()],preview:true}:null};
const prevS=syncTraining;syncTraining=function(){if(id!==H)return prevS();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let e=events().filter(e=>e.time<=clock);el.textContent=clip==='cast'?(clock<born?'ВІДКРИТТЯ СУМИ':clock<expire()?'ДВІЙНИК · '+e.length+' влучань':'РОЗПАД ДВІЙНИКА'):clip==='attack'?(dist()>4?'ПОЗА ДАЛЬНІСТЮ':'ЧАСОВИЙ СНАРЯД'):'ДВОЄ ІЗ СУМИ';el.style.color=teal;trainingContact()};
const prevCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[clip==='cast'?.53:0,1.03,training.enabled?Math.min(dist(),5)*.28:0];viewer.dist=(clip==='cast'?7.6:training.enabled?6.7:5.45)*Math.max(1,1.05/(rect.width/Math.max(1,rect.height)))}return prevCam(dt)};
const previousSetClip=setClip;setClip=function(c){if(id===H&&['attack','cast'].includes(c)){state.yaw=65;state.pitch=13;if(viewer)viewer._forgeCamera=null;}return previousSetClip(c)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();let a=document.querySelector('[data-id="sumy_twins"] .avatar');if(a)a.textContent='ДС'};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.sumyTwinsQA={model:MODELS[H],pose,echoWorld,cloneAlpha,cloneOffset,shots,events,duration:D,expire,scene:twinScene};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* FORGE_TARGETED_V5 — six hero-specific revisions; event times and simulation untouched. */
;(function(){
 const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
 const sat=x=>Math.max(0,Math.min(1,x)),env=x=>x>0&&x<1?sin(PI*x):0;
 const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),lift=(p,x,y,z)=>[p[0]+x,Math.max(.038,p[1]+y),p[2]+z];
 const curve=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const palettes={earth:['#634331','#d78239','#ffdc91'],summon:['#315e8b','#72dcff','#efffff'],gold:['#8e411e','#ffad36','#fff0bd'],quill:['#70402c','#d69857','#fff1d2']};
 function stroke(f,p,w,pal,a){if(p.length<2||a<.01)return;f.ribbon(p,w*1.65,pal[0],a*.53);f.ribbon(p,w,pal[1],a*.89);f.ribbon(p,w*.28,pal[2],a);}
 function omit(hero,clip,p){
  if(p.forgeSolid)return false;
  if(hero==='masha'&&['attack','cast'].includes(clip)&&p.p&&p.p[1]<.14&&['#b9ed36','#e0ff88','#bd79d9','#d99a55','#ad6bd2','#cd8950'].includes(p.col))return true;
  if(hero==='goats'&&clip==='cast'&&(p.forgeRingMember||p.forgeRing))return true;
  if(hero==='masha'&&['attack','cast'].includes(clip)&&(p.mashaShape==='ring'||p.forgeRingMember))return true;
  if(hero==='ramrider'&&clip==='cast'&&p.forgeRingMember&&p.p?.[1]<.16)return true;
  return false;
 }
 function style(hero,clip,o){
  // Use soft frost for the mist and ground; the solid projectile carries its own facets.
  if(hero==='snigur')return o.smoke?9:o.kind==='ribbon'?4:7;
  const c=o.col||'';
  if(hero==='kotsky'&&['#251637','#513080','#482266','#ad72e9','#8650b4','#48215e','#bc86f2','#e1adff'].includes(c))return 14;
  if(o.smoke)return undefined;
  if(hero==='crayfish'&&clip==='cast'&&!['#9edf54','#e8ffb7','#64a82c','#d4ff83','#8edb38','#c7ff70','#79bf31','#567f25','#426d22','#aff355','#bcff56'].includes(c))return 10;
  if(hero==='goats'&&clip==='cast')return 11;
  if(hero==='kolobok'&&['attack','cast'].includes(clip))return 12;
  if(hero==='hedgehog'&&['attack','cast','hit'].includes(clip))return 13;
 }
 const historyCache=new Map();
 function history(key,pose,sockets){
  const old=historyCache.get(key);
  if(old&&old.viewer===viewer&&old.star===star&&old.index===attackIndex)return old.frames;
  const P=viewer.pose,W=viewer.W,S=viewer.parts.map(p=>p.st),face=viewer.faceExpression,amb=viewer.amb,frames=[];
  viewer.pose=viewer._emptyPose();viewer.W=[];
  try{for(let i=0;i<=64;i++){let t=i/80;pose(t);frames.push({t,p:sockets()});}}
  finally{viewer.pose=P;viewer.W=W;viewer.parts.forEach((p,i)=>p.st=S[i]);viewer.faceExpression=face;viewer.amb=amb;}
  historyCache.set(key,{viewer,star,index:attackIndex,frames});return frames;
 }
 function impact(f,h,pal,scale=1){
  if(!h)return;const u=(f.t-h.time)/.31;if(u<0||u>=1)return;const fade=1-u,p=h.point;
  if(u<.27)f.glow(p,.41*scale*(1-u/.28),pal[2],.97*(1-u/.28));
  for(let i=0;i<(f.small?6:9);i++){let a=i*2.399,r=(.10+u*.65)*scale,q=lift(p,cos(a)*r,sin(a)*r*.75,.12*u*cos(i));f.ribbon([lift(q,-cos(a)*.25*fade,-sin(a)*.18*fade,-.12*fade),q],.035*scale*fade,i%3?pal[1]:pal[2],.91*fade);}
  f.glow(p,.35+u*.42,pal[0],.22*fade,true);
 }
 function burrow(f){
  const qa=window.craySandQA,{reach,goal}=qa.timing(),t=f.t;if(!reach)return;
  const b=qa.burrow(t),pal=palettes.earth,dig=env((t-.10)/.32);
  if(dig>.01){
   f.ground([0,.052,0],.75,.71,pal[0],.42*dig,true);
   for(let side of [-1,1])stroke(f,curve(u=>[side*(.14+.62*u),.065+.75*sin(PI*u)*dig,-.22-.50*u]),.092,pal,.85*dig);
   f.glow([0,.25,0],.64,'#ac7953',.48*dig,true);
  }
  if(t>.35&&t<1.15){
   const fade=sat((t-.35)/.09)*sat((1.15-t)/.10),end=b.z,len=Math.min(2.2,end);
   if(len>.025&&fade>.01){
    f.ground([0,.049,end-len*.49],.56,len*.68,pal[0],.63*fade,true);
    for(let side of [-1,1]){
     const ridge=curve(u=>{const z=end-len*(1-u),a=sin(PI*u),w=.15+.32*a+.075*sin(u*22+side);return [side*w,.07+.36*a*a*fade,z];},24);
     stroke(f,ridge,.16,pal,.93*fade);
     for(let j=0;j<(f.small?2:3);j++){const u=(j+1)/4,z=end-len*(1-u);f.ribbon(curve(v=>[side*(.25+.49*v),.054+.11*sin(PI*v),z-.37*v+.06*sin(v*15+j)],8),.042,pal[2],.74*fade);}
    }
    stroke(f,curve(u=>[(u-.5)*1.18,.09+.73*sin(PI*u)*fade,end+.11-.36*abs(u-.5)],18),.12,pal,.94*fade);
    for(let i=0;i<(f.small?3:6);i++){let q=i/6,r=.18+q*.45,p=[(i%2?1:-1)*r,.20+.25*sin(q*PI),Math.max(0,end-q*len)];f.glow(p,.28+.13*q,'#a88058',.32*fade,true);}
   }
  }
  if(t>=.35&&t<1.8)for(const e of qa.events(t).filter(e=>e.type==='hit')){
    const u=(t-e.time)/.47;if(u<0||u>=1)continue;const fade=1-u,z=e.point[2];
    for(let side of [-1,1])stroke(f,curve(v=>[side*(.08+.67*v),.07+(1.33+.18*f.star)*sin(PI*v)*sin(PI*sat(u+.15)),z-.28*v],12),.115*fade,pal,fade);
    f.glow([e.point[0],.45,z],.49*fade,pal[2],.8*fade);
  }
  const up=env((t-1.04)/.60);
  if(up>.01){for(let side of [-1,1])stroke(f,curve(u=>[side*(.08+.83*u),.065+1.48*sin(PI*u)*up,goal-.42*u]),.115,pal,.90*up);f.glow([0,.58,goal],.72,pal[1],.46*up);}
  if(f.star===3)for(let i=0;i<3;i++){let u=(t-1.48-i*.48)/.54,k=env(u);if(!k)continue;const radius=1.7*(1-(1-u)**3);f.ground([0,.065,goal],radius,radius,pal[1],.42*k);for(let j=0;j<(f.small?5:8);j++){let a=j*TAU/(f.small?5:8)+i*.35;let p=curve(v=>[cos(a+.14*sin(v*13+j))*radius*v,.065+.31*sin(PI*v)*k,goal+sin(a+.14*sin(v*13+j))*radius*v],12);f.ribbon(p,.095,pal[1],.86*k);f.ribbon(p,.025,pal[2],.97*k);}}
 }
 function summon(f){
  const t=f.t,pal=palettes.summon,swarm=goatSwarmOn(),st=swarm?goatVisualState(t):null;
  const hand=f.joint('G0HandL',0,0,.48),charge=env((t-.23)/1.0);
  if(hand&&charge){f.glow(hand,.52,pal[2],charge*.82);stroke(f,curve(u=>lift(hand,.28*cos(u*TAU+t*5),.46*u-.12,.28*sin(u*TAU+t*5)),18),.072,pal,.85*charge);}
  const goats=st?st.a.filter(g=>g.i&&g.alive):goatSpawn.slice(1,1+f.star*2).map(([x,z],i)=>({i:i+1,x,z,spawn:.65+i*.13}));
  for(const g of goats){const u=(t-g.spawn)/.68,fade=env(u);if(!fade)continue;const target=[g.x,.31,g.z];
   if(hand)f.ribbon(curve(v=>lift(mix(hand,target,v),.10*sin(v*PI*3+g.i),.72*sin(PI*v),.06*sin(v*TAU))),.067,pal[1],.85*fade);
   stroke(f,curve(v=>{let a=v*TAU*1.25+t*7+g.i,r=(.56-.30*v)*(1-.24*u);return [g.x+cos(a)*r,.075+1.73*v*sin(PI*sat(u+.12)),g.z+sin(a)*r];},20),.11,pal,.92*fade);
   f.glow([g.x,.50,g.z],.60,pal[1],.58*fade);
   if(!f.small)f.glow([g.x,.85,g.z],.28,pal[2],.70*fade);
  }
 }
 function kolobok(f){
  const pal=palettes.gold,t=f.t;
  if(f.clip==='attack'){
   const frames=history('kolobok',koloPose,koloBlade);
   for(const center of [.34,.48,.62]){let k=env((t-center+.06)/.22);if(!k)continue;const set=frames.filter(x=>x.t<=t&&x.t>=Math.max(center-.08,t-.14)&&x.t<=center+.10);
    for(const fraction of [.60,1])stroke(f,set.map(x=>mix(x.p[0],x.p[1],fraction)),fraction===1?.14:.064,pal,k);
    if(set.length)f.glow(set.at(-1).p[1],.25,pal[2],.64*k);
   }
   impact(f,training.enabled?koloContact():null,pal,1.12);return;
  }
  const end=f.star===1?1.58:2.53;
  if(t<.40){let k=env(t/.40),root=koloPath(t);if(k)for(let side of [-1,1])stroke(f,curve(v=>[root.x+side*(.25+.80*v),.075+.28*sin(PI*v),root.z-.70*v]),.07,pal,.85*k);return;}
  if(t>end+.26)return;
  const now=koloPath(Math.min(t,end)),fade=sat((t-.40)/.11)*sat((end+.26-t)/.26),yaw=now.yaw*PI/180,side=[cos(yaw),0,-sin(yaw)],forward=[sin(yaw),0,cos(yaw)];
  if(fade>.01){
   for(let j=0;j<(f.small?2:3);j++)stroke(f,curve(v=>{let tm=Math.max(.40,Math.min(end,t-(1-v)*.36)),p=koloPath(tm),a=p.yaw*PI/180,ang=j*TAU/3+(p.dist/1.17)*2.1,rr=.78+.12*sin(v*PI);return [p.x+cos(a)*rr*cos(ang),1.01+.69*sin(ang),p.z-sin(a)*rr*cos(ang)];},24),.13,pal,.88*fade);
   for(let sign of [-1,1])stroke(f,curve(v=>{let a=t*12+sign*.8+v*PI*1.25;return [now.x+side[0]*sign*.26+forward[0]*sin(a)*1.12,1.12+cos(a)*1.05,now.z+side[2]*sign*.26+forward[2]*sin(a)*1.12];},20),.115,pal,.78*fade);
   f.ground([now.x,.058,now.z],.92,1.03,pal[0],.30*fade,true);
  }
  if(f.star>1){let u=(t-1.58)/.32;if(u>=0&&u<1)f.glow([0,.65,7.1],.8*(1-u),pal[1],.70*(1-u));}
  impact(f,training.enabled?koloContact():null,pal,1.35);
 }
 function hedgehog(f){
  const q=window.hedgeV5QA,pal=palettes.quill,t=f.t;if(!q)return;
  if(f.clip==='attack'){
   const variant=q.variant(),k=env((t-.32)/.35),hands=variant===4?['L','R']:[variant%2===0?'L':'R'];
   if(k){const frames=history('hedgehog',q.pose,()=>hands.map(h=>vfxPoint(viewer.W[viewer.jidx['Fist'+h]],0,0,.16))),set=frames.filter(x=>x.t<=t&&x.t>=Math.max(.28,t-.15));
    for(let i=0;i<hands.length;i++){const pts=set.map(x=>x.p[i]);stroke(f,pts,variant===3?.15:.12,pal,k);if(pts.length)f.glow(pts.at(-1),.23,pal[1],.67*k);}
   }
   impact(f,q.contact(),pal,1.06);return;
  }
  const release=f.clip==='hit'?.17:.71;if(f.clip==='hit'&&!q.trigger())return;
  const charge=env((t-(release-.43))/.43);
  if(charge&&f.clip==='cast')for(let i=0;i<6;i++){let p=f.joint('Quill'+(i*6+3),0,0,.18);if(p)f.glow(p,.19,pal[1],.66*charge);}
  const age=t-release;if(age<0||age>.72)return;
  const shots=q.spraySockets(release).shots,limit=f.small?7:12,active=shots.map((s,i)=>({s,i,u:(age-s.delay)/s.duration})).filter(x=>x.u>=0&&x.u<1);
  const aimed=active.filter(x=>x.s.aimed),free=active.filter(x=>!x.s.aimed),step=Math.max(1,Math.ceil(free.length/Math.max(1,limit-aimed.length)));
  for(const {s,i,u} of aimed.concat(free.filter((_,k)=>k%step===0)).slice(0,limit)){
   const tip=q.curve(s,u),tail=curve(v=>q.curve(s,Math.max(0,u-(1-v)*.26)),9);
   if(u>.02)f.ribbon(tail,.073,pal[1],.83*(1-u*.5));f.glow(tip,.115,pal[2],.84);
  }
  for(const s of shots.filter(s=>s.aimed)){const ageHit=age-s.delay-s.duration;if(ageHit>=0&&ageHit<.23)impact(f,{time:release+s.delay+s.duration,point:s.end},pal,.69);}
 }
 function paint(f){
  if(f.id==='crayfish'&&f.clip==='cast'){burrow(f);return true;}
  if(f.id==='goats'&&f.clip==='cast'){summon(f);return true;}
  if(f.id==='kolobok'&&['attack','cast'].includes(f.clip)){kolobok(f);return true;}
  if(f.id==='hedgehog'&&['attack','cast','hit'].includes(f.clip)){hedgehog(f);return true;}
  return false;
 }
 const legacyKolo=koloVFX;
 koloVFX=function(){if(id==='kolobok'&&['attack','cast'].includes(clip))return;return legacyKolo.apply(this,arguments);};
 window.forgeTargetV5={paint,omit,style,revision:5};
})();

/* SILVER_HOOF_NATIVE_V3 — hero 30; studio QA candidate, Io-inspired. */
;(function installSilverHoof(){
'use strict';
const H='silverhoof';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},ice='#65e8ec',white='#eaf7fa',silver='#a7c5d5',shadow='#718ca5',deep='#32556e',dark='#243b50',violet='#7776cf',green='#62e69b',gold='#e2d9a1';
const pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2)),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),path=(fn,n=20)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function oval(j,c,r,nx,ny,col,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k>.08)B(j,[c[0]+xx,c[1]+yy,c[2]],[dx+.003,dy+.003,2*r[2]*Math.sqrt(k)+.003],typeof col==='function'?col(xx,yy,x,y):col,st)}}
function line(j,a,b,w,col,st=[1,3],em=0){let n=Math.max(2,Math.ceil(Math.hypot(...sub(b,a))/(w*.73)));for(let i=0;i<=n;i++)B(j,mix(a,b,i/n),[w,w,w],col,st,em)}
function gem(j,c,w,h,d,col,st=[1,3],em=.32){for(let i=0;i<9;i++){let u=(i-4)/4,k=Math.max(.16,1-Math.abs(u)*.86);B(j,[c[0],c[1]+u*h*.46,c[2]],[w*k,h/8+.003,d*k],col,st,em)}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.88,0]);
const coat=(x,y,i,k)=>y<-.12?shadow:y>.15?white:(i+k)%7===0?'#bed5df':silver;
oval('Body',[0,.055,-.035],[.28,.27,.54],13,12,coat);oval('Body',[0,.025,-.35],[.29,.28,.27],11,11,coat);oval('Body',[0,.055,.34],[.245,.31,.25],11,12,coat);oval('Body',[0,-.045,.24],[.20,.19,.30],10,10,'#d7e6ea');
J('Neck','Body',[0,.20,.31]);
for(let i=0;i<9;i++){let u=i/8;oval('Neck',[0,.02+.34*u,.02+.17*u],[.205-.07*u,.035,.16-.025*u],10,3,(x,y)=>y<0?silver:white);}
J('Head','Neck',[0,.37,.18]);oval('Head',[0,.04,.055],[.205,.22,.21],12,12,coat);
for(let i=0;i<7;i++){let u=i/6;B('Head',[0,-.025-.095*u,.18+.18*u],[.26-.085*u,.165-.055*u,.082],i>4?'#c5dae0':'#dfedf1')}
B('Head',[0,-.118,.365],[.17,.087,.067],dark);B('Head',[0,-.17,.315],[.15,.027,.12],shadow);
for(const d of [-1,1]){
 let k=d<0?'L':'R';J('Ear'+k,'Head',[d*.165,.15,.02]);
 for(let i=0;i<6;i++){let u=i/5;B('Ear'+k,[d*(.023+.15*u),.023+.115*u,-.015],[.09-.045*u,.11-.045*u,.09],i>3?white:silver);if(i>0&&i<5)B('Ear'+k,[d*(.023+.15*u),.023+.115*u,.035],[.055-.018*u,.071-.023*u,.016],'#b48fa8')}
 B('Head',[d*.172,.053,.155],[.065,.105,.10],dark);B('Head',[d*.203,.061,.17],[.026,.061,.072],ice,[1,3],.45);B('Head',[d*.218,.071,.184],[.012,.025,.028],white,[1,3],.65);
 B('Head',[d*.083,-.113,.396],[.038,.026,.015],deep);for(let i=0;i<4;i++)B('Head',[d*(.09+.022*i),.12+.016*i,.177-.02*i],[.053,.029,.045],white);
 const root=[d*.105,.195,.015],tip=[d*.17,.47,-.10];line('Head',root,tip,.065,shadow,[1,1]);line('Head',mix(root,tip,.45),tip,.046,silver,[1,1]);gem('Head',tip,.065,.09,.06,ice,[1,1],.25);
 const h=[d*.21,.55,-.12],h2=[d*.30,.76,-.22];line('Head',root,h,.072,silver,[2,3]);line('Head',h,h2,.053,ice,[2,3],.25);line('Head',mix(root,h,.7),[d*.34,.57,.10],.049,silver,[2,3]);gem('Head',h2,.077,.14,.08,white,[2,3],.45);
 for(const [a,b] of [[h,[d*.39,.73,-.03]],[h2,[d*.47,.88,-.27]],[mix(h,h2,.54),[d*.32,.94,-.12]]]){line('Head',a,b,.052,ice,[3,3],.32);gem('Head',b,.06,.10,.055,white,[3,3],.48)}
}
gem('Head',[0,.135,.234],.09,.15,.045,ice,[2,3],.42);gem('Head',[0,.158,.258],.048,.09,.028,white,[3,3],.5);
for(let i=0;i<7;i++){B('Neck',[0,.065+.042*i,-.107+.025*i],[.20-.08*i/6,.079,.12],i%2?white:silver,[2,3]);for(let d of [-1,1])B('Neck',[d*(.12-.06*i/6),.075+.042*i,-.11+.025*i],[.075,.093,.13],i%2?white:'#c5d9e3',[3,3]);}
J('Tail','Body',[0,.15,-.52]);for(let i=0;i<6;i++){let u=i/5;B('Tail',[0,.025+.075*u,-.042-.22*u],[.15-.075*u,.14-.054*u,.10],i>2?white:silver);}
// Connected chest ruff, cheek contour and distinct rank-specific crystal mantle.
for(let d of [-1,1]){
 for(let i=0;i<5;i++){let u=i/4;B('Head',[d*(.155-.055*u),-.032-.060*u,.125+.10*u],[.061,.067,.085],i%2?white:'#c5dbe4');}
 for(let i=0;i<7;i++){let u=i/6;B('Neck',[d*(.14-.055*u),.023+.27*u,.08+.10*u],[.071,.076,.085],i%2?silver:white);}
 for(let i=0;i<5;i++){let u=i/4;gem('Body',[d*(.273-.08*u),.17+.115*u,-.24+.12*u],.075,.13+.07*u,.085,i%2?ice:'#a6e5f1',[3,3],.22);}
}
const legs=[];
for(let fore of [true,false])for(let d of [-1,1]){
 const k=(fore?'F':'H')+(d<0?'L':'R'),z=fore?.34:-.35;legs.push({k,d,z,fore,phase:fore?(d<0?0:.50):(d<0?.50:0)});
 J(k+'Upper','Body',[d*.19,-.07,z]);J(k+'Lower',k+'Upper',[0,-.38,0]);J(k+'Hoof',k+'Lower',[0,-.34,0]);
 for(let i=0;i<6;i++){let u=i/5;B(k+'Upper',[0,-.032-.062*i,0],[.205-.095*u,.077,.225-.105*u],i%2?silver:shadow)}
 for(let i=0;i<5;i++){let u=i/4;B(k+'Lower',[0,-.027-.068*i,0],[.12-.033*u,.087,.12-.02*u],i%2?silver:shadow)}
 const magic=k==='FR',hoofCol=magic?'#a6d9e6':deep;
 for(let side of [-1,1]){B(k+'Hoof',[side*.041,-.044,.023],[.076,.096,.137],hoofCol);B(k+'Hoof',[side*.041,-.083,.028],[.076,.025,.14],magic?ice:dark,[1,3],magic?.25:0)}
 B(k+'Hoof',[0,.016,.024],[.147,.038,.13],magic?white:shadow,[1,3],magic?.2:0);
 if(magic){gem(k+'Hoof',[0,-.01,.102],.086,.072,.027,ice,[1,3],.48);B(k+'Lower',[0,-.273,0],[.135,.045,.135],silver,[2,3]);gem(k+'Lower',[0,-.26,.08],.08,.12,.038,white,[3,3],.4)}
}
for(let d of [-1,1]){
 for(let i=0;i<5;i++){let z=.28-.12*i;B('Body',[d*.267,.10-.025*Math.abs(i-2),z],[.045,.10,.11],'#8aa8bd',[2,3]);B('Body',[d*.294,.13-.025*Math.abs(i-2),z],[.023,.03,.095],white,[2,3]);if(i%2===0)gem('Body',[d*.31,.07,z],.05,.10,.075,ice,[3,3],.3)}
 for(let i=0;i<6;i++){let u=i/5;B('Body',[d*(.038+.038*i),.18-.095*u,.56-.08*u],[.055,.084,.06],silver,[3,3]);}
}
gem('Body',[0,.12,.60],.16,.22,.07,silver,[2,3]);gem('Body',[0,.12,.65],.082,.13,.04,ice,[2,3],.4);
// V3: anatomical haunch/chest transitions and rank-specific silver harness.
for(const d of [-1,1]){
 oval('Body',[d*.155,-.045,-.345],[.145,.195,.205],7,8,(x,y)=>y<-.08?'#829aaf':y>.06?'#d8e6eb':silver);
 oval('Body',[d*.13,-.035,.33],[.14,.20,.18],7,8,(x,y)=>y<-.075?shadow:'#c3d9e3');
 for(let n=0;n<5;n++){let u=n/4;B('Head',[d*(.155+.036*u),.125-.032*u,.145-.048*u],[.054,.033,.061],u>.65?silver:white);}
 B('Head',[d*.208,.043,.180],[.012,.025,.029],dark);
 for(let n=0;n<4;n++){let u=n/3;B('Ear'+(d<0?'L':'R'),[d*(.04+.115*u),.04+.08*u,.045],[.035,.046,.017],u>.66?'#d6b3bd':'#967e9d');}
 for(let n=0;n<5;n++){let u=n/4;B('Neck',[d*(.15-.038*u),.035+.058*u,.13+.02*u],[.038,.052,.09],n%2?'#e4f0f3':'#b4cedc',[2,3]);}
 for(let n=0;n<4;n++){let u=n/3;gem('Body',[d*.29,.17+.03*Math.sin(pi*u),.29-.18*u],.047,.07,.07,n%2?'#91bfcf':'#e0eaf0',[2,3],.09);}
 for(let n=0;n<3;n++){let u=n/2;gem('Head',[d*(.18+.055*u),.47+.16*u,-.10-.055*u],.078-.018*u,.12,.064,ice,[3,3],.24);}
}
for(const l of legs){const k=l.k;for(let side of [-1,1]){B(k+'Hoof',[side*.042,-.067,.087],[.068,.040,.026],k==='FR'?'#d3f6f7':'#3c566a');B(k+'Lower',[side*.040,-.300,.025],[.043,.084,.085],k==='FR'?'#d0e7eb':'#a2baca');}}
const hoofParts=new Map(legs.map(l=>[l.k,parts.filter(p=>p.j===l.k+'Hoof')]));
const data={name:'Срібне копитце',no:30,price:2,role:'ranged',class:'Підтримка (попередньо)',origin:'Чарівні помічники (попередньо)',hp:[550,990,1782],atk:[38,68,122],range:4,as:.85,move:2.4,mana:100,colors:[white,silver,ice,violet,deep],q:'Срібний зв’язок',qt:'Магічна нитка з союзником; демонстрація передачі лікування.',p:'Зоряний резонанс',pt:'Режим E демонструє посилення пов’язаного союзника; баланс попередній.',e2:'Кришталеві гіллясті роги, срібна збруя, подвійний рисунок потоку.',e3:'Зоряна корона з гілками, кришталеві прикраси, третя енергетична стрічка.',notes:'V3 · тестові механіки Io (Q/W/E/R), три варіанти автоатаки срібним копитом, FK/IK, адресний зв’язок, плавні магічні потоки. Студійний QA-кандидат; характеристики попередні.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#19273b"/><text x="320" y="180" fill="#a5e5ff" text-anchor="middle" font-size="32">Срібне копитце</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'3.0.0',name:data.name,archetype:'Io',deathEffect:'voxel_fracture_v1',qaPending:true,skills:{q:{id:'silver_tether',target:'ally',preview:true},w:{id:'spirits',preview:true},e:{id:'overcharge',target:'ally',preview:true},r:{id:'relocate',target:'ally',preview:true}}}};
const ds={idle:3,walk:.90,attack:1.55,cast:3.40,hit:.56,stun:1.4,knock:.95,jump:1.05,victory:2.5,death:2};
let mode='q';
const D=()=>clip==='cast'?(mode==='w'?3.8:mode==='r'?3.5:ds.cast):ds[clip]||1.2;
const V=()=>((attackIndex||0)%3+3)%3;
const dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?6.5:training.preset==='near'?2.1:3.2;
const releases=[.55,.65,.76],names=['УДАР СРІБНИМ КОПИТОМ','БІЧНИЙ ЗАМАХ','СТРИБОК І УДАР'];
const release=()=>releases[V()],flightTime=()=>.22+Math.min(dist(),4.3)*.10,hitTime=()=>release()+flightTime(),valid=()=>dist()<=4.2,ally=()=>[.63,.98,Math.min(dist(),6.5)],enemy=()=>[0,.93,Math.min(dist(),8)],relocate=t=>valid()&&mode==='r'&&clip==='cast'&&t>=1.14&&t<2.55?2.45:0;
function ik(o,target,a,b,pole){let axis=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.004,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(axis,dot(pole,axis)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(axis,along)),mul(p,h)),end:add(o,mul(axis,l))}}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?ds.idle:D())),a=u*tau,W=viewer.W,I=viewer.jidx,P=viewer.pose;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const r=(n,x,y,z)=>P[I[n]].r=[x,y,z];
 let bob=.009*Math.sin(a),pitch=1.6*Math.sin(a),yaw=0,travel=0,stride=0,wind=0,drive=0,leap=0;
 if(A==='walk'){stride=.36;bob=.025*Math.cos(2*a);pitch=3*Math.sin(a)}
 if(A==='attack'){let h=release();wind=S((t-.05)/(h-.23))*(1-S((t-h+.14)/.14));drive=pulse(t,h,.095);let rebound=pulse(t,h+.11,.12);pitch=-(V()===2?25:V()===1?10:17)*wind+12*drive-4*rebound;yaw=(V()===1?26:V()===0?-8:0)*wind-(V()===1?15:0)*drive;leap=V()===2?.18*pulse(t,h-.22,.13):0;bob+=.045*wind-.08*drive+leap;travel=-.12*wind+.12*drive;}
 if(A==='cast'){let charge=pulse(t,.47,.23);pitch=-10*charge+5*pulse(t,.82,.16);bob+=.06*charge;travel=relocate(t);}
 if(A==='hit'||A==='knock'){pitch=-11*Math.sin(pi*u);travel=-.24*Math.sin(pi*u)}
 if(A==='jump'||A==='victory'){leap=.31*Math.sin(pi*u);bob+=leap;pitch=-11*Math.sin(pi*u)}
 if(A==='stun'){pitch=3*Math.sin(a*2);yaw=5*Math.sin(a)}
 P[I.Root].t=[0,bob,travel];r('Body',pitch,yaw,A==='death'?67*S(u*3):0);r('Neck',-pitch*.65+(A==='attack'?-10*wind+9*drive:0),-yaw*.45,0);r('Head',-pitch*.28,A==='idle'?5*Math.sin(a):0,0);
 for(let k of ['L','R'])r('Ear'+k,6*Math.sin(a+(k==='L'?0:1.7))-14*wind,0,(k==='L'?-1:1)*9*Math.sin(a*.5));r('Tail',8*Math.sin(a)-12*wind,12*Math.sin(a),0);
 viewer._fk(0);if(A==='death')return;
 for(let l of legs){let f=((u+l.phase)%1+1)%1,swing=f>.57,k=swing?(f-.57)/.43:f/.57,step=stride*(swing?-.5+S(k):.5-S(k)),lift=swing?Math.sin(pi*S(k))*stride*.54:0,dx=0;
 if(A==='attack'&&l.k==='FR'){lift+=(V()===1?.37:.43)*wind+.025*drive;step-=.13*wind;step+=(V()===1?.30:.20)*drive;dx=V()===1?.18*wind-.06*drive:0;}
 if(A==='attack'&&l.k!=='FR')step=-travel*.8;
 let o=vfxPoint(W[I.Body],l.d*.19,-.07,l.z),target=[l.d*.19+dx,.096+lift+leap,travel+l.z+step],q=ik(o,target,.38,.34,[0,0,l.fore?1:-1]);
 W[I[l.k+'Upper']]=mvTRS(o,mvSwing([0,-1,0],norm(sub(q.mid,o))));
 W[I[l.k+'Lower']]=mvTRS(q.mid,mvSwing([0,-1,0],norm(sub(q.end,q.mid))));
 W[I[l.k+'Hoof']]=mvTRS(q.end,mvQeuler(A==='attack'&&l.k==='FR'?-24*wind+7*drive:swing?18*Math.sin(pi*k)*Math.min(1,stride*2):0,0,0));
 }
 if(leap<.012){let floor=Infinity;for(let l of legs){let m=W[I[l.k+'Hoof']];for(let part of hoofParts.get(l.k)){for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){let c=part.c,s=part.s;floor=Math.min(floor,vfxPoint(m,c[0]+x*s[0]/2,c[1]+y*s[1]/2,c[2]+z*s[2]/2)[1]);}}}if(Number.isFinite(floor))for(let m of W)m[13]-=floor;}
}
const cache=new Map();
function source(t){let key=[star,V(),clip,mode,dist(),Math.round(t*120)].join('/');if(cache.has(key))return cache.get(key);let W=viewer.W,P=viewer.pose,p;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(t);p=vfxPoint(viewer.W[viewer.jidx.FRHoof],0,-.045,.08)}finally{viewer.W=W;viewer.pose=P}if(cache.size>240)cache.clear();cache.set(key,p);return p}
function shot(u){let a=source(release()),b=valid()?enemy():[0,.82,4.2],v=V();return [a[0]+(b[0]-a[0])*u+(v===1?.66:v===2?-.23:-.09)*Math.sin(pi*u),Math.max(.055,a[1]+(b[1]-a[1])*u+(v===2?.82:v===1?.34:.24)*Math.sin(pi*u)),a[2]+(b[2]-a[2])*u]}
function resonance(t){
 if(clip!=='cast'||mode!=='e')return 'off';
 const lab=window.forgePassiveLogicV7?.resultAt?.(t,D());
 if(lab){if(lab.reason==='waiting')return 'waiting';if(lab.reason==='break')return 'break';return lab.events.some(e=>e.type==='silver_resonance')&&valid()?'active':'no';}
 return !valid()?'no':t<.62?'waiting':'active';
}
const spiritRadius=t=>.48+1.50*S((t-.60)/1.15),spirit=(i,t)=>[Math.cos(t*2.7+i*tau/5)*spiritRadius(t),.72+.14*Math.sin(t*5+i),Math.sin(t*2.7+i*tau/5)*spiritRadius(t)];
function spiritHit(i){if(!training.enabled||mode!=='w')return null;const p=enemy();for(let t=.65;t<3.12;t+=.025){let q=spirit(i,t);if(Math.hypot(q[0]-p[0],q[2]-p[2])<.34)return {type:'damage',time:t,point:p,i}}return null}
function events(){if(clip==='attack')return training.enabled&&valid()?[{type:'hit',time:hitTime(),point:enemy()}]:[];if(clip!=='cast')return [];if(mode==='w')return Array.from({length:5},(_,i)=>spiritHit(i)).filter(Boolean);if(!valid())return [];if(mode==='q')return [1.05,1.70,2.35].map(time=>({type:'heal',time,point:ally()}));if(mode==='e')return resonance(.62)==='active'?[{type:'buff',time:.62,point:ally()}]:[];return [{type:'relocate',time:1.14,point:add(ally(),[0,0,2.45])},{type:'return',time:2.55,point:ally()}]}
function scene(){if(!training.enabled&&clip!=='cast')return [];let out=[];const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});let isAlly=clip==='cast'&&mode!=='w',p=isAlly?add(ally(),[0,0,relocate(clock)]):enemy(),x=p[0],z=p[2],heal=events().filter(e=>e.type==='heal'&&e.time<=clock).length,hp=isAlly?Math.min(1,.48+heal*.14):Math.max(0,1-events().filter(e=>(e.type==='hit'||e.type==='damage')&&e.time<=clock).length*.14);
 box([x,.055,z],[.42,.11,.44],dark);box([x,.44,z],[.13,.68,.15],shadow);box([x,.92,z],[.40,.53,.30],isAlly?'#4b8d78':'#9e7659');box([x,1.32,z],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([x+d*.30,.92,z],[.18,.39,.22],isAlly?'#4b8d78':'#81634e');box([x,1.57,z],[.48,.06,.06],dark);if(hp)box([x-.22+.22*hp,1.575,z+.032],[.44*hp,.035,.032],isAlly?'#5cce83':'#b75756');return out}
window.forgeVfxV2.register(H,f=>{
 const {t,clip,star,small,joint,ribbon,glow}=f;
 const stroke=(pts,w,a,col=ice)=>{if(a<.006)return;ribbon(pts,w*1.7,violet,a*.42);ribbon(pts,w,col,a*.81);ribbon(pts,w*.24,white,a*.95)};
 const burst=(p,age,heal=false)=>{let u=age/.40;if(u<0||u>=1)return;let a=(1-u)**1.4,col=heal?green:ice;glow(p,.30+.32*u,col,.72*a);glow(p,.13,white,.90*a);for(let i=0;i<(small?3:5);i++){let h=i*2.39996;let pts=path(k=>[p[0]+Math.cos(h)*k*.62*u,p[1]+Math.sin(h)*k*.42*u,p[2]+.20*k*u],8);ribbon(pts,.032,col,a*.85)}};
 if(clip==='attack'){let h=release(),a=pulse(t,h-.14,.13),p=joint('FRHoof',0,-.045,.08);if(p&&t<h+.07){glow(p,.19+.15*a,ice,.65*a);glow(p,.072,white,.86*a);let pts=path(k=>source(Math.max(0,t-.11*k)),small?7:12);if(t>.10){stroke(pts.reverse(),.10,a*.85);if(V()===0&&t>h-.13){let u=C((t-h+.13)/.13);f.ground([p[0],.045,p[2]],.14+.26*u,.12+.23*u,ice,.32*a,true);}if(V()===2&&star>1)glow(p,.34,violet,.33*a)}}
 let u=(t-h)/flightTime();if(u>=0&&u<=1){let tip=shot(u),pts=path(k=>shot(Math.max(0,u-(1-k)*.42)),small?12:22);stroke(pts,V()===2?.14:.105,1);glow(tip,.21,ice,.91);glow(tip,.075,white,.95);if(V()!==0||star>1){let strands=V()===2&&star===3?2:1;for(let j=0;j<strands;j++){let helix=path(k=>{let v=Math.max(0,u-(1-k)*.32),p=shot(v),r=(V()===1?.15:.10)*Math.sin(pi*k),a=k*tau*1.35+t*11+j*pi;return [p[0]+r*Math.cos(a),Math.max(.04,p[1]+r*Math.sin(a)),p[2]]},small?10:18);ribbon(helix,.037,V()===1?violet:ice,.85);}}for(let i=0;i<(small?2:4);i++){let q=shot(Math.max(0,u-i*.075));glow([q[0]+.055*Math.cos(i*2.4+t*19),q[1]+.06*Math.sin(i*2.4+t*19),q[2]],.036,white,.75)}}
 if(training.enabled&&valid()){let age=t-hitTime();burst(enemy(),age);if(age>=0&&age<.34){let p=enemy(),u=age/.34;for(let j=0;j<(small?3:6);j++){let a=j*tau/(small?3:6)+V()*.42;let pts=path(k=>[p[0]+Math.cos(a)*k*(.15+.48*u),p[1]+Math.sin(a)*k*(.15+.48*u),p[2]-.16*k*u],8);ribbon(pts,.025,white,(1-u)*.8);}}}return;}
 if(clip!=='cast')return;
 let charge=pulse(t,.42,.24),chest=joint('Body',0,.12,.51);if(chest&&charge>.02){glow(chest,.34,ice,.65*charge);glow(chest,.12,white,.84*charge)}
 if(mode==='w'){if(t<.52||t>3.32)return;let a=S((t-.52)/.25)*S((3.32-t)/.30);for(let i=0;i<5;i++){let ev=spiritHit(i);if(ev&&t>=ev.time){burst(ev.point,t-ev.time);continue;}let p=spirit(i,t),pts=path(k=>spirit(i,Math.max(.52,t-(1-k)*.19)),small?9:15);ribbon(pts,.094,ice,a*.78);glow(p,.17,ice,a*.9);glow(p,.061,white,a*.94)}return;}
 if(!valid()||!chest)return;
 let ap=add(ally(),[0,0,relocate(t)]),state=resonance(t),a=S((t-.55)/.30)*S((D()-t)/.38),layers=star;if(mode==='e'&&state!=='active')a=0;
 if(a>.005){for(let i=0;i<layers;i++){let pts=path(k=>{let p=mix(chest,ap,k),h=k*pi*3-t*5+i*tau/layers,env=Math.sin(pi*k);return [p[0]+.13*Math.cos(h)*env,p[1]+.18*Math.sin(h)*env,p[2]]},small?18:32);ribbon(pts,.15,mode==='e'?'#9c7b43':violet,a*.28);ribbon(pts,.075,mode==='e'?gold:ice,a*.83);ribbon(pts,.022,white,a*.88)}
 for(let i=0;i<(small?2:4);i++){let k=(t*1.4+i*.25)%1,p=mix(chest,ap,k);glow(p,.075,white,a*.85)}}
 if(mode==='q')for(let ev of events()){let age=t-ev.time;burst(ap,age,true);if(age>=0&&age<.45){let u=age/.45;for(let j=0;j<2;j++){let pts=path(k=>[ap[0]+(.20+.16*Math.sin(pi*k))*Math.cos(k*tau+j*pi+t*3),.20+.95*k+.12*u,ap[2]+(.20+.16*Math.sin(pi*k))*Math.sin(k*tau+j*pi+t*3)],14);ribbon(pts,.055,green,(1-u)*.72);}}}
 if(mode==='e'){
  let age=t-.62,life=S(age/.12)*S((D()-t)/.30);
  if(state==='active'){
   const gain=(1+.12*(star-1))*life;
   glow(ap,.32,gold,.38*gain);
   for(let d of [-1,1]){let pts=path(k=>[ap[0]+d*(.22+.14*Math.sin(pi*k)),.28+1.05*k,ap[2]+.15*Math.sin(k*7-t*11+d)],18);ribbon(pts,.12,violet,.35*gain);ribbon(pts,.055,gold,.84*gain);ribbon(pts,.018,white,.88*gain);}
   if(age>=0&&age<.52){let u=age/.52;for(let n=0;n<(small?3:6);n++){let h=n*tau/(small?3:6);ribbon(path(k=>[ap[0]+Math.cos(h)*k*(.20+.40*u),Math.max(.06,ap[1]+Math.sin(h)*k*.40*u),ap[2]+.12*Math.sin(pi*k)],8),.025,gold,(1-u)*.86);}}
  }else if(state==='waiting'&&t>.24){glow(chest,.18,ice,.30*S((t-.24)/.28));}
  else if((state==='break'||state==='no')&&age>=0&&age<.48){let u=age/.48,fade=(1-u)**1.5,col=state==='break'?'#af83cf':'#8497ab';
   for(let d of [-1,1])ribbon(path(k=>[chest[0]+d*k*(.15+.32*u),chest[1]+.10*Math.sin(pi*k),chest[2]-.16*k*u],12),.046,col,fade*.56);
   if(state==='break')glow(chest,.23,col,.36*fade);
  }
 }
 if(mode==='r'){for(let when of [1.14,2.55]){let age=Math.abs(t-when),k=S(1-age/.26);if(k<=0)continue;for(let p of [chest,ap]){glow(p,.50,ice,.85*k);glow(p,.18,white,.94*k);for(let i=0;i<3;i++){let pts=path(v=>[p[0]+(.20+.20*v)*Math.cos(v*tau+i*tau/3),Math.max(.06,p[1]-.65+1.4*v),p[2]+(.20+.20*v)*Math.sin(v*tau+i*tau/3)],18);ribbon(pts,.055,ice,.82*k)}}}}
});
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};
const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();let e=events().find(e=>e.type==='hit'||e.type==='damage');return training.contact=e?{type:'hit',time:e.time,point:e.point,preview:true}:null};
const control=document.createElement('label'),select=document.createElement('select');control.hidden=true;control.append(document.createTextNode(' Здібність '),select);for(let [value,label] of [['q','Q · Срібний зв’язок'],['w','W · Самоцвіти'],['e','E · Зоряний резонанс'],['r','R · Зоряний перехід']]){let o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)}$('#trainingStatus').parentElement.append(control);select.onchange=()=>{mode=select.value;cache.clear();setClip('cast');syncTraining()};
const prevS=syncTraining;syncTraining=function(){control.hidden=id!==H;if(id!==H)return prevS();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let ev=events().filter(e=>e.time<=clock);el.textContent=clip==='cast'?({q:'ЗВ’ЯЗОК · лікування '+ev.length,w:'САМОЦВІТИ · влучання '+ev.length,e:({active:'РЕЗОНАНС · АКТИВНИЙ',waiting:'РЕЗОНАНС · ПІДГОТОВКА',no:'РЕЗОНАНС · НЕМАЄ ПРОКУ',break:'РЕЗОНАНС · BREAK',off:'РЕЗОНАНС'})[resonance(clock)],r:'ЗОРЯНИЙ ПЕРЕХІД'})[mode]+(mode!=='w'&&!valid()?' · ПОЗА ДАЛЬНІСТЮ':''):clip==='attack'?names[V()]+(valid()?'':' · ПОЗА ДАЛЬНІСТЮ'):'СРІБНЕ КОПИТЦЕ';el.style.color=ice;trainingContact()};
const prevCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.04,clip==='cast'?Math.min(dist(),4.3)*.35+(mode==='r'?.70:0):training.enabled?Math.min(dist(),4.3)*.25:0];viewer.dist=(clip==='cast'?7.1:training.enabled?6.0:4.7)*Math.max(1,1.0/(rect.width/Math.max(1,rect.height)))}return prevCam(dt)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();let a=document.querySelector('[data-id="silverhoof"] .avatar');if(a)a.textContent='СК'};
let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
// Dedicated native crystal shader: procedural optical facets and soft spectral wave.
let silverKit=null;
const silverVertex='varying vec2 vUV;varying vec3 vN;void main(){vUV=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const silverFragment=`varying vec2 vUV;varying vec3 vN;uniform float tm;uniform float alpha;uniform float kind;uniform vec3 tint;
void main(){
 vec2 p=vUV*2.-1.;float r=length(p);float th=atan(p.y,p.x+0.00001);
 float wave=.5+.5*sin(7.*th-r*16.+tm*6.);
 float edge=1.-smoothstep(.72,1.,r);
 float soft=exp(-r*r*5.5)*edge;
 float fil=exp(-pow((r-.54-.09*sin(th*3.+tm*3.))/.12,2.))*edge;
 float rays=pow(max(0.,.5+.5*cos(th*6.+tm*1.6)),9.)*soft;
 float a=soft*.46+fil*.32+wave*rays*.43;
 vec3 col=mix(tint,vec3(.94,1.,1.),clamp(soft*.62+rays*.25,0.,1.));
 if(kind>1.5&&kind<2.5){float rim=pow(1.-abs(normalize(vN).z),2.);float f=.5+.5*cos(24.*vUV.y+9.*vUV.x-tm*5.);a=.72+.27*rim;col=mix(tint,vec3(.95,1.,1.),clamp(.24+rim*.54+f*.23,0.,1.));}
 if(kind>2.5){float cuts=smoothstep(.22,.38,abs(sin(th*4.+r*7.)));a=(soft*.20+fil*.38)*cuts;}
 gl_FragColor=vec4(col,clamp(a*alpha,0.,1.));}`;
function drawSilver(TH,scene,camera){
 if(id!==H||clip==='death'){if(silverKit){silverKit.group.removeFromParent();silverKit.resources.forEach(x=>x.dispose());silverKit=null;}return;}
 if(!silverKit||silverKit.scene!==scene){
  if(silverKit){silverKit.group.removeFromParent();silverKit.resources.forEach(x=>x.dispose());}
  const group=new TH.Group(),plane=new TH.PlaneGeometry(2,2),crystal=new TH.OctahedronGeometry(1,0),resources=[plane,crystal];
  function make(g,kind){let m=new TH.ShaderMaterial({vertexShader:silverVertex,fragmentShader:silverFragment,transparent:true,depthWrite:false,depthTest:true,side:TH.DoubleSide,blending:kind===2?TH.NormalBlending:TH.AdditiveBlending,toneMapped:false,uniforms:{tm:{value:0},alpha:{value:0},kind:{value:kind},tint:{value:new TH.Color(0x65e8ec)}}});resources.push(m);let mesh=new TH.Mesh(g,m);mesh.visible=false;group.add(mesh);return mesh;}
  const halos=Array.from({length:7},()=>make(plane,1)),cores=Array.from({length:5},()=>make(crystal,2)),fracture=make(plane,3);
  scene.add(group);silverKit={scene,group,resources,halos,cores,fracture};
 }
 const a=silverKit,t=clock;for(let m of [...a.halos,...a.cores,a.fracture])m.visible=false;
 let hi=0,ci=0;
 function place(mesh,p,scale,col,opacity,billboard=true){if(!mesh||!p||opacity<=.008||!p.every(Number.isFinite))return;mesh.visible=true;mesh.position.set(...p);mesh.scale.setScalar(scale);if(billboard)mesh.quaternion.copy(camera.quaternion);else mesh.rotation.set(t*1.7,t*2.9,t*.9);let u=mesh.material.uniforms;u.tm.value=t;u.alpha.value=C(opacity);u.tint.value.set(col);}
 function jewel(p,k=1,fade=1){place(a.halos[hi++],p,.25*k,ice,.70*fade);place(a.cores[ci++],p,.078*k,ice,.94*fade,false);}
 const m=viewer.W[viewer.jidx.FRHoof],body=viewer.W[viewer.jidx.Body],head=viewer.W[viewer.jidx.Head];if(!m||!body||!head)return;
 let hoof=vfxPoint(m,0,-.02,.08),chest=vfxPoint(body,0,.12,.51);
 if(star>=2)place(a.halos[hi++],vfxPoint(head,0,.14,.24),.135,ice,.30+.09*Math.sin(t*5));
 if(clip==='attack'){
  let u=(t-release())/flightTime();if(u>=0&&u<1)jewel(shot(u),1+.12*(star-1));
  else if(t<release()&&t>.16)place(a.halos[hi++],hoof,.24,ice,.52*pulse(t,release()-.11,.14));
  if(training.enabled&&valid()&&t>=hitTime()&&t<hitTime()+.34){let u=(t-hitTime())/.34;place(a.halos[hi++],enemy(),.25+.46*u,ice,1-u);}
 }else if(clip==='cast'){
  if(mode==='w'&&t>.52&&t<3.32){let fade=S((t-.52)/.22)*S((3.32-t)/.25);for(let n=0;n<5;n++){let e=spiritHit(n);if(e&&t>=e.time)continue;if(fade>.02)jewel(spirit(n,t),.72,fade);}}
  if(mode==='e'){
   let state=resonance(t),age=t-.62,fade=S(age/.12)*S((D()-t)/.30);
   if(state==='active'){place(a.halos[hi++],chest,.27,gold,.50*fade);place(a.halos[hi++],ally(),.59,gold,.66*fade);if(star===3)place(a.halos[hi++],[ally()[0],1.43,ally()[2]],.22,white,.53*fade);}
   else if(state==='break'&&age>=0&&age<.48)place(a.fracture,chest,.37+age*.40,'#b389d9',1-age/.48);
   else if(state==='no'&&age>=0&&age<.30)place(a.halos[hi++],chest,.18,'#8da0af',.22*(1-age/.30));
  }
  if(mode==='q'&&valid()){for(let e of events()){let age=t-e.time;if(age>=0&&age<.40)place(a.halos[hi++],e.point,.28+.54*age,green,.78*(1-age/.40));}}
  if(mode==='r'&&valid())for(let when of [1.14,2.55]){let k=S(1-Math.abs(t-when)/.26);if(k>.01){place(a.halos[hi++],chest,.65,ice,k);place(a.halos[hi++],add(ally(),[0,0,relocate(t)]),.65,ice,k);}}
 }
}
const previousSilverDraw=window.magpieNativeDraw;window.magpieNativeDraw=function(TH,scene,camera,renderer){previousSilverDraw?.(TH,scene,camera,renderer);try{drawSilver(TH,scene,camera)}catch(e){if(silverKit)silverKit.group.visible=false;console.warn('Silver Hoof V3 shader',e)}};
window.silverhoofQA={resonance,model:MODELS[H],pose,scene,events,shot,source,spirit,release,hitTime,duration:D,setMode(v){if(!['q','w','e','r'].includes(v))throw Error('invalid mode');mode=v;select.value=v;cache.clear()}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* FORGE_PASSIVE_LOGIC_V7: deterministic explicit passive QA inside the existing studio. */
;(function(){
 const core=(function createPassiveCore(){
 'use strict';
 // Prototype parameters are intentionally separate from published hero balance.
 const rules={
  silverhoof:{label:'Зоряний резонанс',clip:'cast',event:'linked_ally_buff',preview:true},
  fox:{label:'Хитра лиска',clip:'hit',event:'incoming_attack',chance:[.10,.15,.20],preview:true},
  kolobok:{label:'Не впіймаєш',clip:'hit',event:'incoming_attack',chance:[.10,.18,.25],speed:.25,duration:1.5,preview:true},
  hare:{label:'Прудкі лапи',clip:'hit',event:'incoming_attack',chance:[.15,.22,.30],grace:.6,preview:true},
  vovkulaka:{label:'Жага крові · Bloodseeker',clip:'attack',event:'attack_hit',attackSpeedMax:[.50,.75,1.00],healOnKill:[.18,.24,.30],nearbyRadius:1.55,preview:true},
  bull:{label:'Смоляний панцир',clip:'hit',event:'incoming_damage',reduction:[.12,.18,.24],preview:true},
  domovyk:{label:'Господар на обійсті',clip:'hit',event:'ally_damage',reduction:[.10,.15,.20],radius:1.5,preview:true},
  ivasyk:{label:'З човника',clip:'attack',event:'attack_hit',bonus:.20,rangeFraction:.75,preview:true},
  duckhealer:{label:'Тиха помічниця',clip:'cast',event:'regen_tick',regen:[4,8,12],radius:1.5,preview:true},
  emelia:{label:'Розпечений замах',clip:'attack',event:'attack_hit',interval:4,cleave:[.35,.45,.55],preview:true},
  pike:{label:'Морозний сплеск',clip:'attack',event:'attack_hit',slow:[.10,.15,.20],duration:2,preview:true},
  snigur:{label:'Морозна аура',clip:'cast',event:'aura_scan',slow:[.10,.15,.20],radius:[2.4,2.4,3.0],preview:true},
  mykyta:{label:'Майстер ілюзій',clip:'cast',event:'copied_cast',amp:[.10,.15,.20],mana:10,preview:true},
  hedgehog:{label:'Колюча спина',clip:'hit',event:'incoming_damage',rear:[.20,.30,.40],side:[.10,.15,.20],threshold:.20},
  greywolf:{label:'Вовча хватка',clip:'attack',event:'attack_hit',gain:[3,4,5]},
  crayfish:{label:'Їдка отрута',clip:'attack',event:'attack_hit',duration:3.5,slow:[.15,.20,.25]},
  sirko:{label:'Охоронець',clip:'hit',event:'ally_damage',radius:[1.9,2.1,2.65],externalAmount:true},
  mouse:{label:'Дрібна здобич',clip:'attack',event:'attack_hit',externalAmount:true}
 };
 const initial=()=>({seen:{},lastTime:-Infinity,stacks:0,charge:0,cooldownUntil:0,marks:{},quills:{}});
 const finite=(v,d=0)=>Number.isFinite(v)?v:d,nonneg=v=>Math.max(0,finite(v)),ratio=v=>Math.max(0,Math.min(1,finite(v)));
 function apply(hero,rank,prior,event){
  const rule=rules[hero],S=rank-1,t=event.time;
  if(!rule||![1,2,3].includes(rank)||!Number.isFinite(t)||t<0||typeof event.id!=='string'||!event.id||typeof event.target!=='string'||!event.target||!prior||t<prior.lastTime)return {state:prior,events:[],reason:'invalid'};
  if(Object.prototype.hasOwnProperty.call(prior.seen,event.id))return {state:prior,events:[],reason:'duplicate'};
  const state={...prior,seen:{...prior.seen,[event.id]:true},lastTime:t,marks:{...prior.marks},quills:{...prior.quills}},events=[];
  const emit=(kind,extra={})=>events.push({type:kind,hero,time:t,target:event.target,source:event.source||'self',provisional:!!rule.preview,...extra});
  // Cleansing and expiry are separate from Break, which prevents new passive procs.
  for(const key of Object.keys(state.marks))if(state.marks[key].until<=t)delete state.marks[key];
  if(event.type==='cleanse'){delete state.marks[event.target];return {state,events,reason:'cleanse'};}
  if(event.dead||event.break){return {state,events,reason:event.dead?'dead':'break'};}
  const hit=event.confirmed===true&&event.miss!==true&&!event.recursive,damage=nonneg(event.damage),distance=finite(event.distance,Infinity);
  if(hero==='fox'||hero==='kolobok'||hero==='hare'){
   const eligible=hero!=='hare'||event.moving===true||(rank===3&&Number.isFinite(event.sinceStop)&&event.sinceStop>=0&&event.sinceStop<=rule.grace);
   if(event.type==='incoming_attack'&&event.confirmed===true&&!event.miss&&eligible&&Number.isFinite(event.roll)&&event.roll>=0&&event.roll<rule.chance[S]){
    emit('dodge',{target:'self',prevented:damage});if(hero==='kolobok'&&rank===3)emit('speed_buff',{target:'self',amount:rule.speed,duration:rule.duration});
   }
  }else if(hero==='silverhoof'){
   if(event.type==='linked_ally_buff'&&event.confirmed===true&&event.ally===true&&event.linked===true&&event.target!=='self'&&distance<=4.2)emit('silver_resonance');
  }else if(hero==='vovkulaka'){
   if(event.type==='attack_hit'&&hit){const health=ratio(event.targetHPFraction);const bonus=rule.attackSpeedMax[S]*(1-health);if(bonus>0)emit('blood_hunt_haste',{target:'self',target:event.target,attackSpeedBonus:bonus});}
   if(event.type==='enemy_death'&&event.confirmed===true&&(event.killer==='self'||rank===3&&event.nearby===true&&distance<=rule.nearbyRadius)){
    const amount=Math.min(nonneg(event.missingHP),nonneg(event.maxHP)*rule.healOnKill[S]);if(amount>0)emit('blood_hunt_heal',{target:'self',amount});
   }
  }else if(hero==='bull'){
   if(event.type==='incoming_damage'&&hit&&event.damageType==='physical'&&event.direction==='rear'&&damage>0)emit('resin_mitigation',{target:'self',amount:damage*rule.reduction[S]});
  }else if(hero==='domovyk'){
   if(event.type==='ally_damage'&&hit&&event.ally===true&&event.target!=='self'&&event.damageType==='magic'&&distance<=rule.radius&&damage>0)emit('hearth_mitigation',{amount:damage*rule.reduction[S]});
  }else if(hero==='ivasyk'){
   if(event.type==='attack_hit'&&hit&&event.allianceRank===3&&finite(event.range)>0&&distance<=event.range&&distance>=event.range*rule.rangeFraction&&damage>0)emit('long_range_bonus',{amount:damage*rule.bonus});
  }else if(hero==='duckhealer'){
   if(event.type==='regen_tick'&&event.confirmed===true&&(event.target==='self'||rank===3&&event.ally===true&&distance<=rule.radius)){
    let amount=Math.min(nonneg(event.missingHP),rule.regen[S]*nonneg(event.dt));if(amount>0)emit('regen',{amount});
   }
  }else if(hero==='emelia'){
   if(event.type==='attack_hit'&&hit&&damage>0&&t>=state.cooldownUntil){
    state.cooldownUntil=t+rule.interval;for(const target of [...new Set(event.cleaveTargets||[])])if(typeof target==='string'&&target&&target!==event.target&&target!=='self')emit('ember_cleave',{target,amount:damage*rule.cleave[S],readyAt:state.cooldownUntil});
   }
  }else if(hero==='pike'){
   if(event.type==='attack_hit'&&hit){state.marks[event.target]={until:t+rule.duration,amount:rule.slow[S]};emit('frost_slow',{amount:rule.slow[S],duration:rule.duration});}
  }else if(hero==='snigur'){
   if(event.type==='aura_scan'&&event.ally===false&&event.target!=='self'){
    const inside=distance<=rule.radius[S];if(inside&&!state.marks[event.target]){state.marks[event.target]={until:Infinity,amount:rule.slow[S]};emit('aura_enter',{amount:rule.slow[S]});}
    else if(!inside&&state.marks[event.target]){delete state.marks[event.target];emit('aura_exit');}
   }
  }else if(hero==='mykyta'){
   if(event.type==='copied_cast'&&event.confirmed===true&&!event.recursive&&damage>0)emit('copied_amp',{amount:damage*rule.amp[S]});
   if(event.type==='enemy_cast'&&rank>=2&&event.confirmed===true&&!event.recursive&&event.nearby===true){let amount=Math.min(rule.mana,nonneg(event.missingMana));if(amount>0)emit('enemy_cast_mana',{target:'self',amount});}
  }else if(hero==='hedgehog'){
   if(event.type==='incoming_damage'&&hit&&damage>0&&event.direction!=='front'){
    const reduction=event.direction==='rear'?rule.rear[S]:event.direction==='side'?rule.side[S]:0,net=damage*(1-reduction);
    if(reduction>0)emit('spine_mitigation',{target:'self',amount:damage-net});
    if(event.direction==='rear'&&finite(event.maxHP)>0){
     state.charge+=net;const threshold=event.maxHP*rule.threshold;
     const count=Math.floor((state.charge+1e-8)/threshold);if(count){state.charge=Math.max(0,state.charge-count*threshold);emit('quill_counter',{target:'self',count});}
    }
   }
   if(event.type==='quill_hit'&&hit){const old=state.quills[event.target]||0,amount=[25,45,80][S]+old*[15,25,40][S];state.quills[event.target]=Math.min(5,old+1);emit('quill_stack',{amount,stacks:state.quills[event.target]});}
  }else if(hero==='greywolf'){
   if(event.type==='attack_hit'&&hit){state.stacks++;emit('essence_stack',{target:'self',stacks:state.stacks,attackBonus:state.stacks*rule.gain[S],attackSpeedPoints:state.stacks*rule.gain[S]});}
  }else if(hero==='crayfish'){
   if((event.type==='attack_hit'||event.type==='ability_hit')&&hit){state.marks[event.target]={until:t+rule.duration,amount:rule.slow[S]};emit('poison',{duration:rule.duration,amount:rule.slow[S]});}
   if(event.type==='target_death'&&state.marks[event.target]){delete state.marks[event.target];if(!event.recursive)emit('poison_death_burst',{amount:nonneg(event.atk)*1.2});}
  }else if(hero==='sirko'){
   if(event.type==='ally_damage'&&hit&&event.ally===true&&event.target!=='self'&&distance<=rule.radius[S]&&finite(event.appliedReduction)>0)emit('guardMitigation',{amount:Math.min(damage,event.appliedReduction)});
  }else if(hero==='mouse'){
   if(event.type==='attack_hit'&&hit&&event.isolated===true){emit('isolatedBonus',{amount:nonneg(event.appliedBonus)});if(event.allianceRank>=3){let amount=Math.min(10,nonneg(event.targetMana),nonneg(event.missingMana));if(amount>0)emit('manaSteal',{target:'self',amount});}}
  }
  return {state,events,reason:events.length?'proc':'condition'};
 }
 function scenario(hero,rank,mode,t){
  const r=rules[hero];if(!r)return [];
  const yes=mode!=='no',event={id:'preview-1',type:r.event,time:t,source:'self',target:'enemy',confirmed:true,miss:false,break:mode==='break',damage:160,damageType:'physical',roll:yes?0:.99,moving:yes,sinceStop:99,bleedUntil:yes?t+3:0,missingHP:100,direction:yes?'rear':'front',ally:false,distance:yes?1:9,range:4,allianceRank:yes?3:1,dt:1,cleaveTargets:yes?['enemy2','enemy3']:[],maxHP:600,appliedReduction:yes?24:0,appliedBonus:yes?30:0,isolated:yes,targetMana:50,missingMana:30,atk:80};
  if(hero==='silverhoof')Object.assign(event,{target:'ally',ally:true,linked:yes,distance:yes?3.2:9});
  if(hero==='domovyk'||hero==='sirko')Object.assign(event,{target:'ally',ally:true,damageType:'magic'});
  if(hero==='ivasyk')event.distance=yes?3.4:1;
  if(hero==='duckhealer')Object.assign(event,{target:yes?'self':'ally',ally:false,missingHP:yes?100:0});
  if(hero==='emelia'||hero==='pike'||hero==='mykyta'||hero==='greywolf'||hero==='crayfish'||hero==='mouse')event.miss=!yes;
  if(hero==='mykyta'&&!yes)event.recursive=true;
  if(hero==='vovkulaka'){event.targetHPFraction=yes?.20:1;event.missingHP=yes?100:0;}
  if(hero==='hedgehog')event.damage=yes?240:160;
  return [event];
 }
 return {rules,initial,apply,scenario};
})();

 const panel=document.createElement('div'), label=document.createElement('p'), controls=document.createElement('div'), output=document.createElement('p');
 panel.id='forgePassiveLogicV7';panel.hidden=true;panel.style.cssText='margin:10px 0;padding:9px;border:1px solid #59634e;border-radius:8px;';label.className='hint';output.className='hint';controls.className='controls';panel.append(label,controls,output);
 let session=null;
 const names={silver_resonance:'Зоряний резонанс · союзник',dodge:'Ухилення',speed_buff:'Прискорення',blood_hunt_haste:'Жага крові · швидкість',blood_hunt_heal:'Зцілення після добивання',bleed_lifesteal:'Лікування',resin_mitigation:'Смоляний захист',hearth_mitigation:'Захист сусіда',long_range_bonus:'Бонус дальності',regen:'Регенерація',ember_cleave:'Вогняний розтин',frost_slow:'Морозне уповільнення',aura_enter:'Вхід в ауру',aura_exit:'Вихід з аури',copied_amp:'Посилення копії',enemy_cast_mana:'Мана',spine_mitigation:'Колюча спина',quill_counter:'Автозалп',essence_stack:'Стак хватки',poison:'Отрута',guardMitigation:'Захист союзника',isolatedBonus:'Бонус ізоляції',manaSteal:'Крадіжка мани'};
 function result(t,duration){
  if(!session||session.hero!==id||session.rank!==star||session.clip!==clip)return null;
  const at=id==='silverhoof'?.62:duration*.35;if(t<at)return {events:[],reason:'waiting',at};
  let state=core.initial(),events=[],reason='condition';
  for(const e of core.scenario(id,star,session.mode,at)){const r=core.apply(id,star,state,e);state=r.state;events.push(...r.events);reason=r.reason;}
  return {state,events,reason,at};
 }
 function update(){
  const mount=document.querySelector('#abilities');if(mount&&panel.parentElement!==mount)mount.append(panel);
  const rule=core.rules[id];panel.hidden=!rule;if(!rule)return;
  label.textContent='P · '+rule.label+(rule.preview?' · тестові параметри, не баланс гри':' · контрольний сценарій');
  const r=result(clock,clipDuration());
  if(!r){output.textContent='Вибери сценарій: спрацювання, невиконана умова або Break.';return;}
  if(r.reason==='waiting'){output.textContent='Очікування бойової події';return;}
  if(!r.events.length){output.textContent=r.reason==='break'?'BREAK · пасивку заблоковано':'P · не спрацювала (умова не виконана або ранг недостатній)';return;}
  output.textContent=r.events.map(e=>{let amount=e.amount===undefined?'':e.type==='frost_slow'||e.type==='aura_enter'?' '+Math.round(e.amount*100)+'%':' '+Math.round(e.amount*10)/10;return (names[e.type]||e.type)+amount+(e.count?' ×'+e.count:'')+(e.stacks?' · '+e.stacks+' стак':'');}).join(' · ');
 }
 function start(mode){
  const rule=core.rules[id];if(!rule)return;
  training.enabled=true;training.cache='';if(id==='silverhoof'){window.silverhoofQA?.setMode('e');training.preset='auto';}setClip(rule.clip);
  session={hero:id,rank:star,clip:clip,mode};clock=0;paused=false;
  const pause=document.querySelector('#pause');if(pause)pause.textContent='Пауза';syncTraining();update();
  if(document.body.dataset.mobileTab==='stats')document.querySelector('.mobile-nav [data-tab="viewer"]')?.click();
 }
 for(const [mode,title] of [['proc','Тест P'],['no','Без P'],['break','Break']]){
  const button=document.createElement('button');button.type='button';button.textContent=title;button.onclick=()=>start(mode);controls.append(button);
 }
 document.querySelector('#abilities')?.append(panel);
 const prevLoad=load;load=function(n){session=null;const r=prevLoad.apply(this,arguments);update();return r;};
 const prevClip=setClip;setClip=function(c){session=null;const r=prevClip.apply(this,arguments);update();return r;};
 const prevSync=syncTraining;syncTraining=function(){const r=prevSync.apply(this,arguments);update();return r;};
 const prevInfo=renderInfo;renderInfo=function(){const r=prevInfo.apply(this,arguments);update();return r;};
 const sat=x=>Math.max(0,Math.min(1,x)),valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 function paint(f){
  if(f.id==='silverhoof')return;const r=result(f.t,f.duration);if(!r)return;
  const root=f.joint('Root')||[0,.05,0],self=[root[0],Math.max(.7,root[1]+.65),root[2]];
  const z=trainingDistance(),enemy=[0,1.05,z];
  for(const e of r.events){
   const age=f.t-e.time,life=Math.min(.48,f.duration-e.time),u=age/life,k=1-u;if(u<0||u>=1||!valid(enemy))continue;
   const p=e.target==='self'?self:e.target==='enemy2'?[-.65,.95,z+.25]:e.target==='enemy3'?[.65,.95,z+.25]:enemy;
   const heal=['bleed_lifesteal','regen','hearth_mitigation','guardMitigation'].includes(e.type),ice=['aura_enter','frost_slow','manaSteal','enemy_cast_mana'].includes(e.type),violet=['dodge','copied_amp'].includes(e.type);
   const color=heal?'#6bf6ad':ice?'#73dfff':violet?'#c986ff':'#ffb65e',light=heal?'#dcffe8':ice?'#efffff':violet?'#fff0ff':'#fff4cd';
   f.glow(p,.44*k,light,.98*k);
   for(let i=0;i<3;i++){const a=i*2.094+u*5,pts=Array.from({length:15},(_,j)=>{let v=j/14,rad=.24+.39*Math.sin(Math.PI*v),theta=a+v*1.6;return [p[0]+Math.cos(theta)*rad,Math.max(.06,p[1]-.34+v*.93),p[2]+Math.sin(theta)*rad];});f.ribbon(pts,.085*k,color,.80*k);f.ribbon(pts,.024*k,light,.94*k);}
   if(e.target!=='self'&&['hearth_mitigation','guardMitigation','long_range_bonus'].includes(e.type)){
    const pts=Array.from({length:16},(_,i)=>{let v=i/15;return [self[0]+(p[0]-self[0])*v,self[1]+(p[1]-self[1])*v+.35*Math.sin(v*Math.PI),self[2]+(p[2]-self[2])*v];});f.ribbon(pts,.09*k,color,.76*k);
   }
  }
 }
 window.forgePassiveLogicV7={version:7,core,paint,resultAt:result,result:()=>result(clock,clipDuration()),coverage:()=>Object.keys(info).map(id=>({id,lab:!!core.rules[id],passive:info[id].p||'',provisional:!!core.rules[id]?.preview}))};
 update();
})();

/* FORGE_VISUAL_PARITY_V8 — authored trails and real event cues; no balance changes. */
;(function installParityV8(){
 const PI=Math.PI,TAU=PI*2,clamp=x=>Math.max(0,Math.min(1,x)),env=x=>x>0&&x<1?Math.sin(PI*x):0,valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),offset=(p,x,y,z)=>[p[0]+x,Math.max(.038,p[1]+y),p[2]+z],curve=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const profiles={vovkulaka:[15,'#762737','#ff6248','#fff0d3',.21],mouse:[16,'#54269c','#c872ff','#fff1ff',.13],hare:[17,'#1959ab','#43dfff','#e7ffff',.14],bull:[18,'#60351d','#e69a42','#fff0b0',.24],hedgehog:[20,'#79503a','#e4a462','#fff1d2',.17],domovyk:[19,'#773c1c','#ffb04b','#fff1c8',.16],sirko:[19,'#18796d','#6af6cc','#fff5d5',.23],kolobok:[21,'#8e411e','#ffbd42','#fff5c9',.16]};
 const cache=new Map();
 function material(hero,o){if(o.smoke)return 9;const c=o.col;if(['#70f39a','#c8ffde','#7ce844','#d8ffac'].includes(c))return 4;if(['#74dcff','#dbf8ff','#62b9ff'].includes(c))return 16;return profiles[hero]?.[0]??(c==='#df9cff'?16:19);}
 function stroke(f,pts,w,pal,a){if(a<.018||pts.length<2||!pts.every(valid)||Math.hypot(...pts.at(-1).map((v,i)=>v-pts[0][i]))<.01)return;
  f.ribbon(pts,w*1.5,pal[0],.46*a);f.ribbon(pts,w,pal[1],.86*a);f.ribbon(pts,w*.26,pal[2],.96*a);
 }
 function spark(f,p,t,pal,power=1){if(!valid(p)||t<0||t>=.29)return;let u=t/.29,k=1-u;f.glow(p,.38*power*k,pal[2],.96*k);
  for(let i=0;i<4;i++){const a=i*2.39996,rr=(.10+.56*u)*power,q=offset(p,Math.cos(a)*rr,Math.sin(a)*rr*.68,.10*u*Math.cos(i));f.ribbon([offset(q,-Math.cos(a)*.24*k,-Math.sin(a)*.19*k,-.08*k),q],.04*k,pal[1],.85*k);}
 }
 function sampled(f,key,pose,sockets){
  const v=viewer,sig=[f.id,f.star,f.clip,attackIndex,v.atk,f.duration,training.enabled,trainingDistance()].join('/'),old=cache.get(key);
  if(old?.viewer===v&&old.sig===sig)return old.frames;
  const P=v.pose,W=v.W,A=v.amb,S=v.parts.map(p=>p.st),F=v.faceExpression,at=v.atk,frames=[];
  v.pose=v._emptyPose();v.W=[];
  try{const n=Math.min(96,Math.ceil(f.duration*84));for(let i=0;i<=n;i++){let t=i*f.duration/n;pose(t);frames.push({t,points:sockets()});}}
  finally{v.pose=P;v.W=W;v.amb=A;v.atk=at;v.faceExpression=F;v.parts.forEach((p,i)=>p.st=S[i]);}
  cache.set(key,{viewer:v,sig,frames});return frames;
 }
 function direct(f,key,sampler){const v=viewer,sig=[f.id,f.star,f.clip,attackIndex,v.atk,f.duration,trainingDistance()].join('/'),old=cache.get(key);if(old?.viewer===v&&old.sig===sig)return old.frames;const frames=Array.from({length:65},(_,i)=>{let t=i*f.duration/64;return {t,points:sampler(t)};});cache.set(key,{viewer:v,sig,frames});return frames;}
 function trail(f,frames,start,end,pal,w){const k=env((f.t-start)/(end-start));if(k<.02)return;const set=frames.filter(x=>x.t<=f.t&&x.t>=Math.max(start-.03,f.t-.23));if(set.length<2)return;
  for(let i=0;i<Math.min(set[0].points.length,4);i++){const pts=set.map(x=>x.points[i]);stroke(f,pts,w*(i===0?1:.64),pal,k);}
 }
 function attack(f){const p=profiles[f.id];if(!p||f.clip!=='attack')return;const pal=p.slice(1,4),w=p[4]*(1+.07*(f.star-1));let frames,start=.14,end=f.duration*.84,hit=null;
  switch(f.id){
   case 'vovkulaka':{let hands=viewer.atk===2?['L','R']:[viewer.atk===1?'L':'R'];frames=sampled(f,'wolf',wolfPose,()=>hands.flatMap(side=>[-.31,.31].map(x=>vfxPoint(viewer.W[viewer.jidx[side+'LowerArm']],x,-2.475,.50))));start=.10;end=.43;hit=training.enabled?trainingContact():null;break;}
   case 'mouse':{let n=mouseAttackVariant()===1?'Shard':'Blade';frames=direct(f,'mouse',t=>{let [a,b]=mouseBladeAt(t,n);return [b,mix(a,b,.62)];});start=.13;end=.59;hit=training.enabled?mouseContact():null;break;}
   case 'hare':{let side=f.t<.40?'R':'L';frames=direct(f,'hare'+side,t=>{let q=hareSampleBlade(t,side);return [q.tip,mix(q.base,q.tip,.65)];});start=side==='R'?.10:.35;end=side==='R'?.43:.75;trail(f,frames,start,end,pal,w);for(const q of hareV3Contacts())spark(f,q.point,f.t-q.time,pal);return;}
   case 'bull':{let d=bullSwingData();frames=d.frames.map(x=>({t:x.t,points:[x.tip,x.p]}));start=.33;end=.95;hit=d.contact;break;}
   case 'hedgehog':{let q=window.hedgeV5QA,v=q.variant(),hands=v===4?['L','R']:[v%2===0?'L':'R'];frames=sampled(f,'hedge',q.pose,()=>hands.map(k=>vfxPoint(viewer.W[viewer.jidx['Fist'+k]],0,0,.16)));start=.26;end=.77;hit=q.contact();let k=env((f.t-.29)/.43);if(k)for(let hand of hands){let m=viewer.W[viewer.jidx['Fist'+hand]],p=vfxPoint(m,0,0,.16);stroke(f,[vfxPoint(m,0,0,-.24),vfxPoint(m,0,0,-.04),p],.16,pal,k);f.glow(p,.28,pal[2],.70*k);}break;}
   case 'domovyk':{frames=sampled(f,'home',window.domovykQA.pose,()=>{let m=viewer.W[viewer.jidx.Staff];return [vfxPoint(m,0,0,.57),vfxPoint(m,0,0,.32)];});start=f.duration*.20;end=f.duration*.78;hit=training.enabled?trainingContact():null;break;}
   case 'sirko':{frames=direct(f,'sirko',t=>{let m=sirkoSampleHammer(t);return [vfxPoint(m,0,.93,0),vfxPoint(m,0,.58,0)];});start=.35;end=.99;hit=training.enabled?sirkoContact():null;break;}
   case 'kolobok':{frames=sampled(f,'kolo',koloPose,()=>{let [a,b]=koloBlade();return [b,mix(a,b,.62)];});for(const c of [.34,.48,.62]){const k=env((f.t-c+.09)/.30);if(k>.02){const [a,b]=koloBlade();stroke(f,[mix(a,b,.45),mix(a,b,.70),b],.21,pal,.94*k);trail(f,frames,c-.09,c+.21,pal,w*1.35);}}hit=training.enabled?koloContact():null;if(hit)spark(f,hit.point,f.t-hit.time,pal,1.38);return;}
  }
  if(frames)trail(f,frames,start,end,pal,w);if(hit)spark(f,hit.point,f.t-hit.time,pal,f.id==='bull'||f.id==='sirko'?1.4:1.03);
 }
 function ability(f){if(f.clip!=='cast')return;let p=profiles[f.id];if(!p)return;const pal=p.slice(1,4),t=f.t;
  switch(f.id){
   case 'vovkulaka':{let q=f.joint('Head',0,.49,1.57);if(q)for(let i=0;i<2;i++){let u=(t-.10-i*.08)/.44,k=env(u);if(k)stroke(f,curve(v=>{let a=(v-.5)*3.1,r=.35+u*1.65;return offset(q,Math.sin(a)*r,Math.cos(a)*r*.76,u*1.3);}),.12,pal,k);}if(t>WQ.launch&&t<WQ.land+.10){let k=env((t-WQ.launch)/.62);for(let side of [-1,1])stroke(f,curve(v=>{let tm=Math.max(WQ.launch,t-(1-v)*.28);return [side*(.95+.35*(1-v)),.72+1.15*env((tm-WQ.launch)/.5),wolfTravel(tm)-.4*(1-v)];},20),.22,pal,k);}let h=training.enabled?trainingContact():null;if(h)spark(f,h.point,t-h.time,pal,1.45);break;}
   case 'mouse':{let x=mouseCastLocal(t),second=x!==t,q=particles.find(o=>o.col===(second?'#fff0d6':'#f1d0ff'))?.p,k=env((x-.73)/.33);if(q&&k){for(let j=0;j<2;j++)stroke(f,curve(v=>{let a=v*TAU+t*12+j*PI,rr=.22*env(v);return offset(q,rr*Math.cos(a),rr*Math.sin(a),-.8*(1-v));}),.085,pal,k);}for(let e of mouseCombatEvents(t))if(e.type==='crystalHit'||e.type==='repeatCrystal')spark(f,e.point,t-e.time,pal,1.15);break;}
   case 'hare':{let z=training.enabled?trainingDistance():4.5,k=env((t-.23)/.55);if(z<=9&&k)for(let j=0;j<2;j++)stroke(f,curve(v=>{let q=harePath(Math.max(.23,t-.29*(1-v)),z),a=v*TAU+t*9+j*PI;return offset(q,.43*Math.cos(a),.92+.32*Math.sin(a),-.31*(1-v));},20),.13,pal,k);for(let e of hareV3Contacts())spark(f,e.point,t-e.time,pal,1.10);break;}
   case 'bull':{let c=bullResinTiming(),age=t-c.impact;if(age>=0&&age<c.pool){let fade=clamp((c.pool-age)/.36);for(let j=0;j<4;j++){let a=j*2.39996,rr=c.radius*(.32+.51*f.rand(j+32)),u=(age*.8+j*.17)%1,q=[Math.cos(a)*rr,.12,c.goal+Math.sin(a)*rr];f.ribbon(curve(v=>offset(q,.14*Math.cos(v*TAU+u),.23*env(v)*env(u),.14*Math.sin(v*TAU+u)),12),.095,pal[1],.8*fade*env(u));}if(age<.29)spark(f,[0,.15,c.goal],age,pal,1.14);}break;}
   case 'hedgehog':{let q=window.hedgeV5QA,age=t-.71;if(age>=0&&age<.72){let active=q.spraySockets(.71).shots.map(s=>({s,u:(age-s.delay)/s.duration})).filter(x=>x.u>.025&&x.u<1).sort((a,b)=>Number(b.s.aimed)-Number(a.s.aimed));for(let {s,u} of active.slice(0,f.small?3:5)){let pts=curve(v=>q.curve(s,Math.max(0,u-(1-v)*.36)),12);f.ribbon(pts,.083,pal[1],.83*(1-u*.4));f.ribbon(pts,.025,pal[2],.93*(1-u*.4));}}break;}
   case 'domovyk':{let u=t/f.duration,k=env((u-.34)/.65);if(k)for(let j=0;j<3;j++){let a=j*TAU/3+t*.55;stroke(f,curve(v=>{let rr=.83*Math.cos(v*PI*.48),th=a+v*.85;return [rr*Math.cos(th),.065+2.0*Math.sin(v*PI*.48),rr*Math.sin(th)];},20),.10,pal,.83*k);}break;}
   case 'sirko':{for(let e of sirkoEvents(t))if(e.type==='heal'||e.type==='physicalShield'){let k=env((t-e.time)/.75),q=e.point||[0,1.25,sirkoDistance()];if(k)for(let side of [-1,1])stroke(f,curve(v=>offset(q,side*.62*Math.cos(v*PI/2),-.78+1.53*v,.36*Math.sin(v*PI))),.095,['#18796d','#70f39a','#c8ffde'],.85*k);}break;}
   case 'kolobok':{let end=f.star===1?1.58:2.53;if(t<.40||t>end+.23)break;let q=koloPath(Math.min(t,end)),fade=clamp((t-.40)/.1)*clamp((end+.23-t)/.23);for(let j=0;j<2;j++)stroke(f,curve(v=>{let tm=Math.max(.40,Math.min(end,t-(1-v)*.45)),p=koloPath(tm),a=p.yaw*PI/180,phi=j*PI+p.dist/1.17*2.8,rr=1.16-.24*(1-v);return [p.x+Math.cos(a)*rr*Math.cos(phi),Math.max(.07,1.10+1.02*Math.sin(phi)),p.z-Math.sin(a)*rr*Math.cos(phi)];},24),.20,pal,.94*fade);
    for(let side of [-1,1]){let a=q.yaw*PI/180,pts=curve(v=>{let tm=Math.max(.40,Math.min(end,t-(1-v)*.42)),p=koloPath(tm),r=side*(.70+.14*Math.sin(v*PI));return [p.x+Math.cos(a)*r,.08+.18*env(v),p.z-Math.sin(a)*r];});f.ribbon(pts,.14,pal[1],.82*fade);}
    if(f.star>1&&t>=1.58&&t<1.87){let b=koloPath(1.58);spark(f,[b.x,.65,b.z],t-1.58,pal,1.28);}let h=training.enabled?koloContact():null;if(h)spark(f,h.point,t-h.time,pal,1.45);break;}
  }
 }
 const names={extra_head:'Додаткова голова',isolatedBonus:'Ізольована ціль',manaSteal:'Крадіжка мани',evasion_window:'Вікно ухилення',attack_speed_buff:'Прискорення',mana_gain_bonus:'Бонус мани',mana_restore:'Відновлення мани',poison:'Їдка отрута',poison_death_burst:'Вибух отрути',summon:'Новий побратим',summon_death:'Втрата побратима',revive:'Повернення побратима',attack_bonus:'Бонус побратимів',passiveStack:'Стак шкоди',armorReduction:'Зниження броні',guardMitigation:'Захист союзника',quill_counter:'Автозалп',poison_active:'Отрута',life_cross:'Хрест життя',chick_boost:'Бонус курчати',shadow_weakness:'Аура ослаблення',essence_stack:'Стак хватки',forest_protect:'Захист після лікування',copied_recast:'Повтор копії',multicast:'Мультикаст',greaterBash:'Greater Bash',counter_spin:'Контрудар',spirit_heal:'Повернення духу',echo_hit:'Удар двійника',resonance:'Резонанс E'};
 function collect(f){const h=f.id,t=f.t,self=offset(f.joint('Root')||[0,0,0],0,.95,0),out=[],add=(e,extra={})=>out.push({...e,...extra});
  switch(h){
   case 'zmey':if(f.clip==='attack'&&training.enabled){trainingContact();const hits=(training.contacts||[]).slice().sort((a,b)=>a.time-b.time);for(let e of hits.slice(1))add(e,{type:'extra_head'});}break;
   case 'mouse':for(let e of mouseCombatEvents(t))if(['isolatedBonus','manaSteal'].includes(e.type))add(e);break;
   case 'hare':for(let e of hareEvents(t)){if(e.type==='evasion_window')add(e,{time:.23,duration:.55,point:self,state:true});if(e.type==='attack_speed_buff')add(e,{time:.78,point:self});}break;
   case 'frog':for(let e of frogEvents(t))if(['mana_gain_bonus','mana_restore'].includes(e.type))add(e,{point:self});break;
   case 'crayfish':{let ev=window.craySandQA.events(t);for(let e of ev)if(e.type==='poison_death_burst'||e.type==='poison'&&!ev.some(k=>k.type==='poison_death_burst'&&k.time>=e.time&&k.time<=t&&Math.hypot(...k.point.map((v,i)=>v-e.point[i]))<.3))add(e,{state:e.type==='poison'});break;}
   case 'goats':for(let e of goatsEvents(t))if(['summon','summon_death','revive','attack_bonus'].includes(e.type)&&e.index!==0)add(e,{point:self});break;
   case 'ramrider':for(let e of ramEvents(t))if(['passiveStack','armorReduction'].includes(e.type))add(e,{point:e.type==='passiveStack'?self:(training.contact?.point||[0,1,trainingDistance()])});break;
   case 'sirko':for(let e of sirkoEvents(t))if(e.type==='guardMitigation')add(e,{point:[0,1.25,sirkoDistance()]});break;
   case 'hedgehog':if(f.clip==='hit'&&window.hedgeV5QA.trigger())add({type:'quill_counter',time:.17,point:self});break;
   case 'masha':if(training.enabled&&['attack','cast'].includes(f.clip)){let n=f.clip==='cast'&&f.star===3?3:1;for(let i=0;i<n;i++){let q=mashaPoisonState(i,t),last=q.hits.filter(x=>x<=t).at(-1);if(q.n&&Number.isFinite(last)){let d=mashaDest(i);add({type:'poison_active',time:last,duration:q.remaining+t-last,point:[d[0],1.2,d[2]],stacks:q.n,state:true});}}}break;
   case 'magpie':if(f.clip==='hit'){let q=window.magpiePassiveV8(t);if(q.protected)add({type:'life_cross',time:.35,duration:q.remaining+t-.35,point:q.point,state:true});}break;
   case 'ryaba':if(f.clip==='cast'&&window.ryabaQA.alliance()>0)for(let e of window.ryabaQA.simulate(t).lastHit)add({type:'chick_boost',time:e.t,point:[e.x,.99,e.z]});break;
   case 'kotsky':if(training.enabled)for(let q of window.kotskyQA.affected(t))add({type:'shadow_weakness',time:0,duration:f.duration,point:q,state:true});break;
   case 'greywolf':if(f.clip==='attack'){let q=window.greyWolfQA,e=q.contact(),stats=q.stats();if(e&&stats.stacks>0&&q.lastHit()===attackIndex)add({type:'essence_stack',time:e.time,point:self,stacks:stats.stacks});}break;
   case 'mavka':if(f.clip==='cast')for(let e of window.mavkaQA.events(t))if(t<e.protectUntil&&Number.isFinite(e.x)&&Number.isFinite(e.z))add({type:'forest_protect',time:e.arrive,duration:e.protectUntil-e.arrive,point:[e.x,1.05,e.z],state:true});break;
   case 'mykyta':if(f.clip==='cast')for(let e of window.mykytaQA.previewEvents())if(e.type==='copied_recast')add(e,{point:self});break;
   case 'ivan':if(f.clip==='cast')for(let e of window.ivanQA.events())if(e.index>0)add(e,{type:'multicast'});break;
   case 'sivka':if(f.clip==='attack'){let e=window.sivkaQA.contact();if(e?.type==='greaterBash')add(e);}break;
   case 'dereza':if(f.clip==='hit')for(let e of window.derezaQA.counterEvents())add(e,{type:'counter_spin'});break;
   case 'nesmiyanna':if(f.clip==='cast')for(let e of window.nesmiyannaQA.events())if(e.type==='heal'&&e.skill==='royal_exorcism')add(e,{type:'spirit_heal',point:self});break;
   case 'sumy_twins':if(['attack','cast'].includes(f.clip))for(let e of window.sumyTwinsQA.events())if(e.echo)add(e,{type:'echo_hit',point:[0,1,trainingDistance()]});break;
   case 'silverhoof':if(f.clip==='cast')for(let e of window.silverhoofQA.events())if(e.type==='buff')add(e,{type:'resonance'});break;
  }
  return out.filter(e=>names[e.type]&&Number.isFinite(e.time)&&valid(e.point)&&t>=e.time&&t<e.time+Math.max(.34,e.duration||0)).sort((a,b)=>b.time-a.time);
 }
 const passiveHeroes=new Set(['zmey','mouse','hare','frog','crayfish','goats','ramrider','sirko','hedgehog','masha','magpie','ryaba','kotsky','greywolf','mavka','mykyta','ivan','sivka','dereza','nesmiyanna','sumy_twins','silverhoof']);
 function cue(f,e){const t=f.t-e.time,k=clamp(1-t/.34),q=e.point;
  const green=['guardMitigation','forest_protect','spirit_heal','life_cross'].includes(e.type),poison=e.type.includes('poison'),blue=['manaSteal','mana_gain_bonus','mana_restore','resonance','echo_hit','evasion_window','attack_speed_buff'].includes(e.type);
  const pal=poison?['#23572a','#7ce844','#d8ffac']:green?['#18684a','#70f39a','#c8ffde']:blue?['#365eaa','#74dcff','#dbf8ff']:e.type==='shadow_weakness'?['#43266a','#a46cda','#df9cff']:['#8e411e','#ffb65e','#fff4cd'];
  if(e.type==='manaSteal'&&k>0){let root=f.joint('Root');if(root){let dst=offset(root,0,.95,0),u=clamp(t/.3);stroke(f,curve(v=>offset(mix(q,dst,Math.max(0,u-(1-v)*.48)),0,.36*env(v),0)),.07,pal,k);}}
  else if(e.type==='life_cross'){let fade=clamp((e.time+e.duration-f.t)/.16),p=offset(q,0,1.1,0);f.ribbon([offset(p,0,-.31,0),offset(p,0,.31,0)],.065,pal[2],.90*fade);f.ribbon([offset(p,-.24,0,0),offset(p,.24,0,0)],.065,pal[2],.90*fade);}
  else if(e.type==='counter_spin'||e.type==='greaterBash'||e.type==='multicast'||e.type==='poison_death_burst'){spark(f,q,t,pal,1.26);}
  else if(k>0&&!e.state){f.glow(q,.30*k,pal[2],.88*k);for(let j=0;j<2;j++){let a=j*PI+t*6;f.ribbon(curve(v=>offset(q,.34*env(v)*Math.cos(a+v*1.5),.05+.68*v,.34*env(v)*Math.sin(a+v*1.5))),.055,pal[1],.78*k);}}
  if(e.state&&e.duration>.34){let fade=clamp((e.time+e.duration-f.t)/.16);if(poison){for(let i=0;i<3;i++){let u=(f.t*.8+i/3)%1,a=i*2.399+f.t*.6,p=offset(q,.40*Math.cos(a),-.48+1.22*u,.40*Math.sin(a));f.glow(p,.115*env(u),pal[1],.71*env(u)*fade);}}
   else{let a=f.t*2.4;f.ribbon(curve(v=>offset(q,.45*Math.cos(a+v*2),-.32+.75*v,.45*Math.sin(a+v*2))),.046,pal[1],.62*fade);}}
 }
 let audit={hero:null,clip:null,events:[],commands:0,error:null};
 const note=document.createElement('p');note.className='hint';note.id='forgeParityV8Status';note.hidden=true;note.style.cssText='position:absolute;left:10px;top:43px;max-width:70%;margin:0;padding:3px 6px;border-radius:4px;background:#102019d9;color:#f1d6a0;font-size:10px;line-height:1.3;z-index:4;pointer-events:none;';document.querySelector('#viewport')?.append(note);
 function paint(f){
  let count=0,max=f.small?10:17,events=[];
  const limited={...f,ribbon(...a){if(count<max){count++;f.ribbon(...a);}},glow(...a){if(count<max){count++;f.glow(...a);}},ground(...a){if(count<max){count++;f.ground(...a);}}};
  audit={hero:f.id,clip:f.clip,events:[],commands:0,error:null};
  try{if(!window.forgePassiveLogicV7?.result()){events=collect(f);for(let e of events.slice(0,2))cue(limited,e);}attack(limited);ability(limited);window.forgeParityReviewV81?.paint(limited);}
  catch(e){audit.error=String(e);console.warn('Forge parity V8',f.id,f.clip,e);}
  audit.events=events.map(e=>({type:e.type,time:e.time,state:!!e.state,stacks:e.stacks}));audit.commands=count;
  let label=events.length?'P / стан · '+[...new Set(events.map(e=>names[e.type]+(e.stacks?' ×'+e.stacks:'')))].join(' · '):'';note.hidden=!label;if(note.textContent!==label)note.textContent=label;
 }
 const old=setClip;setClip=function(c){note.hidden=true;note.textContent='';audit={hero:null,clip:null,events:[],commands:0,error:null};return old.apply(this,arguments);};
 window.forgeParityV8={version:8,paint,material,collect,audit:()=>({...audit}),coverage:()=>Object.keys(info).map(id=>({id,authored:!!profiles[id],realEvent:passiveHeroes.has(id),lab:!!window.forgePassiveLogicV7?.core.rules[id]}))};
})();

/* FORGE_TRAINING_LAYOUT_V9 — scoped controls outside the viewport. */
;(function(){
 const viewport=document.getElementById('viewport'),trainingBox=document.getElementById('dummyToggle')?.parentElement;
 if(!viewport||!trainingBox)return;
 const ownerByOption={'Multicast ×1':'ivan','Q · Плач царівни':'nesmiyanna','Q · Срібний зв’язок':'silverhoof'};
 const scoped=[];
 for(const el of Array.from(viewport.children)){
  if(!['LABEL','SELECT'].includes(el.tagName))continue;
  const select=el.matches('select')?el:el.querySelector('select');
  const title=select?.options[0]?.textContent?.trim()||el.textContent.trim();
  const owner=ownerByOption[title]||(title.includes('добивання → повтор')?'sivka':title.includes('Розбиття щита')?'snigur':null);
  if(!owner)continue;
  el.dataset.forgeControlOwner=owner;el.classList.add('forge-training-control');
  if(select){select.setAttribute('aria-label',owner==='ivan'?'Кількість Multicast':'Здібність героя');}
  scoped.push(el);
 }
 const section=document.createElement('section');section.className='forge-training-extra';section.hidden=true;
 trainingBox.after(section);for(const el of scoped)section.append(el);
 let anchor=section;
 for(const key of ['forgePassiveLogicV7','forgeParityV8Status']){const el=document.getElementById(key);if(el){anchor.after(el);anchor=el;}}
 const style=document.createElement('style');style.textContent=`
 .forge-training-extra{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border:1px solid #394739;border-radius:12px;background:#181f18;min-width:0}
 .forge-training-extra[hidden],.forge-training-extra [hidden],#forgePassiveLogicV7[hidden],#forgeParityV8Status[hidden]{display:none!important}
 .forge-training-control{min-width:0;max-width:100%;margin:0;position:static!important;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:#c5cec1}
 .forge-training-control select,select.forge-training-control{min-width:0;max-width:100%;min-height:44px;padding:8px 10px;color:#f4f1e7;background:#20291f;border:1px solid #46533c;border-radius:9px;font-size:13px}
 .forge-training-control input[type=checkbox]{width:17px;height:17px;flex:none;accent-color:#e5bd79}
 #forgePassiveLogicV7{position:static!important;min-width:0;margin:0!important;padding:12px!important;background:#181f18;border:1px solid #394739!important;border-radius:12px!important;overflow-wrap:anywhere}
 #forgePassiveLogicV7 .controls{display:flex;flex-wrap:wrap;gap:7px;margin:6px 0;width:100%}
 #forgePassiveLogicV7 .controls button{flex:1 1 88px;min-width:0;min-height:44px;white-space:normal;padding:7px 10px;font-size:12px}
 #forgePassiveLogicV7 .hint,#forgeParityV8Status{position:static!important;margin:0;line-height:1.45;overflow-wrap:anywhere}
 #forgeParityV8Status{padding:7px 10px;border:1px solid #394739;border-radius:9px;background:#181f18}
 @media(max-width:600px){.forge-training-extra{padding:9px}.forge-training-control{width:100%;justify-content:space-between}.forge-training-control select,select.forge-training-control{flex:1 1 160px;width:100%}}
 `;document.head.append(style);
 function reconcile(){let visible=0;for(const el of scoped){const owner=el.dataset.forgeControlOwner;const show=owner===id&&(owner!=='sivka'||star===3)&&(owner!=='snigur'||star>=2);el.hidden=!show;if(show)visible++;}section.hidden=visible===0;}
 const previousSync=syncTraining;syncTraining=function(){try{return previousSync.apply(this,arguments)}finally{reconcile()}};
 const previousLoad=load;load=function(){try{return previousLoad.apply(this,arguments)}finally{reconcile()}};
 const previousInfo=renderInfo;renderInfo=function(){try{return previousInfo.apply(this,arguments)}finally{reconcile()}};
 reconcile();
})();

/* FORGE_PARITY_REVIEW_V81 — corrections based on 32 mobile hero screenshots. */
;(function installParityReview(){
 const PI=Math.PI,TAU=PI*2,sat=x=>Math.max(0,Math.min(1,x)),env=x=>x>0&&x<1?Math.sin(PI*x):0,valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(p,x,y,z)=>[p[0]+x,Math.max(.04,p[1]+y),p[2]+z],curve=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 // Compact stand dummies use the same dimensions for rendering and hit testing.
 const previousDummy=dummyBoxesBase,compact=new Set(['domovyk','mykyta','emelia','kolobok']);
 dummyBoxesBase=function(z){
  if(!compact.has(id))return previousDummy.apply(this,arguments);
  return [{c:[0,.075,z],s:[.78,.15,.74],col:'#3e4843',base:true},{c:[0,.45,z],s:[.18,.75,.19],col:'#795238'},{c:[0,1.05,z],s:[.72,.87,.49],col:'#b39159',hit:true},{c:[0,1.68,z],s:[.46,.42,.46],col:'#c9ae78',hit:true},{c:[-.52,1.20,z],s:[.34,.20,.25],col:'#927044',hit:true},{c:[.52,1.20,z],s:[.34,.20,.25],col:'#927044',hit:true},{c:[0,1.17,z-.27],s:[.29,.29,.07],col:'#713b2c'},{c:[0,1.17,z-.32],s:[.13,.13,.06],col:'#ffe3a2'}];
 };
 // Remove debug ruler and dotted radius, never hitboxes or physical props.
 const previousTraining=trainingVisuals,guideColors=new Set(['#71806f','#9caa92','#9e7f48','#ffbf57']);
 trainingVisuals=function(){return previousTraining.apply(this,arguments).filter(p=>!(p.p?.[1]<=.05&&guideColors.has(p.col)));};
 // Hero-specific test controls belong to abilities, not on top of the model.
 const viewport=document.getElementById('viewport'),controls=Array.from(viewport?.children||[]).filter(n=>n.tagName==='LABEL'||n.tagName==='SELECT'),holder=document.createElement('div');
 holder.id='forgeHeroScenarioControls';holder.style.cssText='display:flex;flex-direction:column;gap:6px;margin-top:8px;';for(const el of controls){holder.append(el);el.addEventListener('change',()=>{if(document.body.dataset.mobileTab==='stats')document.querySelector('.mobile-nav [data-tab="viewer"]')?.click();});}
 const mount=()=>{const p=document.getElementById('abilities');if(p&&holder.parentElement!==p)p.append(holder);holder.style.display=controls.some(c=>!c.hidden)?'flex':'none';};
 const oldInfo=renderInfo;renderInfo=function(){const r=oldInfo.apply(this,arguments);mount();return r;};const oldSync=syncTraining;syncTraining=function(){const r=oldSync.apply(this,arguments);mount();return r;};mount();
 function stroke(f,p,w,pal,k){if(k<.02||p.length<2||!p.every(valid))return;f.ribbon(p,w*1.45,pal[0],.48*k);f.ribbon(p,w,pal[1],.91*k);f.ribbon(p,w*.28,pal[2],.95*k);}
 function bloom(f,p,age,pal,r=.55){if(!valid(p)||age<0||age>=.36)return;let u=age/.36,k=1-u;f.glow(p,r*k,pal[2],.98*k);for(let j=0;j<3;j++){let a=j*TAU/3+.26,rr=(.11+.58*u)*r*1.8;f.ribbon([add(p,Math.cos(a)*rr*.5,Math.sin(a)*rr*.5,-.05),add(p,Math.cos(a)*rr,Math.sin(a)*rr,.06)],.048*k,pal[1],.88*k);}}
 function flight(f,from,to,release,end,pal,size,lift=0){if(!valid(from)||!valid(to)||end<=release)return;let u=(f.t-release)/(end-release);if(u<0||u>=1)return;const at=v=>add(mix(from,to,v),0,lift*env(v),0),q=at(u),fade=Math.min(1,u*7)*sat((1-u)*7);for(let j=0;j<2;j++){let path=curve(v=>{let a=v*TAU+u*5+j*PI,p=at(Math.max(0,u-(1-v)*.42));return add(p,.13*Math.cos(a)*env(v),.13*Math.sin(a)*env(v),0);});stroke(f,path,size,pal,.90*fade);}f.glow(q,size*2.6,pal[2],.85*fade);}
 function paint(f){
  const t=f.t,h=f.id,atk=f.clip==='attack',cast=f.clip==='cast';
  if(h==='goats'&&cast){const st=goatSwarmOn()?goatVisualState(t):null,units=st?st.a.filter(g=>g.i&&g.alive):goatSpawn.slice(1,1+f.star*2).map(([x,z],i)=>({x,z,spawn:.72+i*.13,i:i+1})),pal=['#244e90','#76dcff','#efffff'];
   for(const g of units){let u=(t-g.spawn+.025)/.86,k=env(u);if(!k)continue;const q=[g.x,.15,g.z];let p=curve(v=>{let a=v*TAU*1.15+t*5+g.i,r=.52*(1-.45*v);return add(q,Math.cos(a)*r,1.70*v,Math.sin(a)*r);},22);stroke(f,p,.135,pal,k);f.glow(add(q,0,.55,0),.57,pal[1],.72*k);}return;
  }
  if(h==='frog'&&(atk||cast)){const {z,release,finish,end}=frogTiming(),from=frogSocket(release),goal=frogV2Goal(from,z,end,cast),pal=['#1b7788','#67e8d9','#effff8'];flight(f,from,goal,release,finish,pal,cast?.14:.10,cast?0:.18);let hit=frogContact();if(hit)bloom(f,hit.point,t-hit.time,pal,cast?.72:.46);if(cast&&t>=finish&&t<finish+.48){let u=(t-finish)/.48;for(let j=0;j<4;j++){let a=j*TAU/4+u*.5;stroke(f,curve(v=>add(goal,Math.cos(a)*v*(.8+u),.56*env(v)*(1-u),Math.sin(a)*v*(.8+u))),.085,pal,1-u);}}return;}
  if(!atk)return;
  if(h==='mavka'){let hit=window.mavkaQA.contact(),pal=['#2d7d4a','#a7f873','#f2ffe0'];const ribbon=f.source.find(c=>c.kind==='ribbon'&&c.w===.085);if(ribbon&&ribbon.pts?.length>1)stroke(f,ribbon.pts,.12,pal,.92);if(hit)bloom(f,hit.point,t-hit.time,pal,.47);return;}
  if(h==='ryaba'){let p=particles.find(x=>x.p&&x.em>.1&&x.p[1]>.40&&x.col==='#fff5c9')?.p||particles[0]?.p,variant=((attackIndex-1)%3+3)%3,release=[.37,.49,.42][variant],k=env((t-release)/.36),pal=['#9d561d','#ffbf42','#fff2c2'];if(valid(p)&&k){let q=curve(v=>add(p,.18*Math.sin(v*TAU+t*9)*env(v),.21*Math.cos(v*TAU+t*9)*env(v),-.55*(1-v)));stroke(f,q,.12,pal,k);f.glow(p,.26,pal[2],.82*k);}return;}
  if(h==='magpie'){let hit=training.enabled?trainingContact():null,p=f.joint('Crystal'),pal=['#683a9d','#cf8cff','#f7eaff'];let k=env((t-.18)/.42);if(p&&k)for(let side of [-1,1])stroke(f,curve(v=>add(p,side*.38*env(v),.35*Math.sin(v*PI),-.38*(1-v))),.10,pal,k);if(hit)bloom(f,hit.point,t-hit.time,pal,.58);return;}
  if(h==='fox'){const left=f.star===3&&attackIndex%3===2,p=f.joint(left?'LBlade':'RBlade',0,-.77,0),q=f.joint(left?'LBlade':'RBlade',0,-.16,0),k=env((t-.23)/.51),pal=['#5f249b','#d38bff','#fff0ff'];if(p&&q&&k)stroke(f,[q,mix(q,p,.62),p],.12,pal,k);let hit=foxContact();if(hit)bloom(f,hit.point,t-hit.time,pal,.52);return;}
  if(h==='greywolf'){const w=window.greyWolfQA,[p,q]=w.attackPoints(),k=env((w.attackPhase(t)-.20)/.49),pal=['#195b58','#71ffd3','#e5fff4'];if(valid(p)&&valid(q)&&k)stroke(f,[q,mix(q,p,.55),p],.11,pal,k);let hit=w.contact();if(hit)bloom(f,hit.point,t-hit.time,pal,.51);return;}
  if(h==='duckhealer'){const side=!(attackIndex%2)?'L':'R',p=duckSocketV5(side,t),k=env((t-.25)/.54),pal=['#996a27','#ffcf69','#fff7cc'];if(valid(p)&&k)for(let j=0;j<2;j++)stroke(f,curve(v=>add(p,(j?1:-1)*.39*env(v),.28*env(v),-.38*(1-v))),.09,pal,k);let hit=duckContact();if(hit)bloom(f,hit.point,t-hit.time,pal,.44);}
 }
 window.forgeParityReviewV81={version:'8.1',paint};
})();

/* HUMPBACK_NATIVE_V4_1 — continuous foot trajectories, articulated hoof combat and gallop, QA candidate */
;(function installHumpback(){
'use strict';
const H='humpback';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2)),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),path=(fn,n=20)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const amber='#ffbc43',light='#fff4c2',orange='#c77524',dark='#4c2c23',cream='#f2d4a0',red='#933c2b',gold='#e4a435';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function oval(j,c,r,nx,ny,col,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k>.08)B(j,[c[0]+xx,c[1]+yy,c[2]],[dx+.003,dy+.003,2*r[2]*Math.sqrt(k)+.003],typeof col==='function'?col(xx,yy,x,y):col,st)}}
const paints=[['#a85b32','#713e2b','#bf7644'],['#bb7844','#915232','#e2a35f'],['#e8c38b','#b98b56','#f5e1b4']];
function hide(j,c,r,nx,ny){for(let st=1;st<=3;st++){let p=paints[st-1];oval(j,c,r,nx,ny,(x,y,i,k)=>y<-.12?p[1]:y>.13?p[2]:(i+2*k)%9===0?p[2]:p[0],[st,st])}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.83,0]);
hide('Body',[0,.07,-.04],[.30,.28,.52],11,10);hide('Body',[0,.12,-.32],[.31,.31,.29],9,10);hide('Body',[0,.03,.34],[.245,.29,.26],9,9);hide('Body',[0,.29,-.13],[.23,.20,.29],9,7);
oval('Body',[0,-.045,.32],[.18,.15,.25],8,6,cream);
J('Neck','Body',[0,.17,.30]);for(let i=0;i<8;i++){let u=i/7;hide('Neck',[0,.018+.32*u,.026+.15*u],[.197-.061*u,.037,.164-.025*u],8,3)}
J('Head','Neck',[0,.35,.17]);hide('Head',[0,.05,.035],[.205,.218,.204],10,10);
for(let i=0;i<6;i++){let u=i/5;B('Head',[0,-.016-.075*u,.135+.16*u],[.29-.075*u,.20-.06*u,.084],i>2?cream:'#c18a58')}
B('Head',[0,-.09,.316],[.206,.125,.095],cream);B('Head',[0,-.157,.291],[.174,.025,.11],dark);
const manePal=[['#693923','#985027','#bb7139'],['#b57422','#eab239','#ffd36b'],['#ce9022','#ffc84e','#fff0a1']];
for(let d of [-1,1]){let k=d<0?'L':'R';
 B('Head',[d*.169,.073,.112],[.073,.115,.118],'#573724');B('Head',[d*.206,.071,.128],[.022,.088,.084],'#211b20');B('Head',[d*.219,.091,.149],[.014,.033,.031],'#fff9ed');B('Head',[d*.216,.051,.121],[.014,.029,.045],'#8a532b');B('Head',[d*.077,-.078,.366],[.043,.031,.013],'#774e3b');
 J('Ear'+k,'Head',[d*.129,.19,-.015]);for(let i=0;i<6;i++){let u=i/5;B('Ear'+k,[d*(.023+.055*u),.023+.23*u,-.014-.015*u],[.119-.058*u,.080,.110-.04*u],i%2?'#bd743b':'#9b542b');if(i>0&&i<5)B('Ear'+k,[d*(.023+.055*u),.023+.23*u,.042-.015*u],[.064-.027*u,.065,.016],'#d99a86')}
 for(let st=1;st<=3;st++)for(let i=0;i<5;i++){let u=i/4;B('Head',[d*(.035+.034*i),.225-.056*u,.123+.025*u],[.104,.103-.024*u,.135],manePal[st-1][i%3],[st,st],st===3?.08:0)}
}
const locks=[];for(let i=0;i<8;i++){let u=i/7,n='Mane'+i,y=.02+.31*u,z=-.103+.14*u;J(n,'Neck',[0,y,z]);locks.push(n);for(let st=1;st<=3;st++){let pal=manePal[st-1];B('Neck',[0,y,z],[.19,.084,.15],pal[0],[st,st]);for(let j=0;j<5+(st===3?1:0);j++){let v=j/5,d=i%2?1:-1;B(n,[d*.045*v,-.022-.09*v,-.03-.042*j],[.17-.066*v,.092-.036*v,.086],pal[j%3],[st,st],st===3?.12:0);if(st>=2&&j>1)B(n,[-d*(.05+.025*v),-.05-.04*v,-.03-.038*j],[.075,.076,.085],pal[2],[st,st],st===3?.17:0)}}}
J('Tail','Body',[0,.14,-.50]);J('TailTip','Tail',[0,.12,-.23]);
for(let st=1;st<=3;st++){let pal=manePal[st-1];for(let i=0;i<7;i++){let u=i/6;B('Tail',[0,.13*u,-.03-.034*i],[.16+.065*Math.sin(pi*u),.13+.055*Math.sin(pi*u),.095],pal[i%3],[st,st],st===3?.11:0)}for(let i=0;i<9;i++){let u=i/8;B('TailTip',[.035*Math.sin(u*pi),.02+.14*Math.sin(u*pi)-.21*u,-.03-.037*i],[.24-.12*u,.19-.07*u,.10],pal[i%3],[st,st],st===3?.14:0)}}
const legs=[];for(let fore of [true,false])for(let d of [-1,1]){let k=(fore?'F':'H')+(d<0?'L':'R'),z=fore?.32:-.34;legs.push({k,d,z,fore,phase:fore?(d<0?0:.5):(d<0?.5:0)});J(k+'Upper','Body',[d*.19,-.065,z]);J(k+'Lower',k+'Upper',[0,-.34,0]);J(k+'Hoof',k+'Lower',[0,-.32,0]);for(let st=1;st<=3;st++){let p=paints[st-1];for(let i=0;i<6;i++){let u=i/5;B(k+'Upper',[0,-.027-.053*i,0],[.19-.072*u,.072,.20-.075*u],i%2?p[0]:p[2],[st,st])}for(let i=0;i<5;i++){let u=i/4;B(k+'Lower',[0,-.025-.061*i,0],[.12-.025*u,.078,.115-.017*u],i>1?cream:p[0],[st,st])}}B(k+'Hoof',[0,-.049,.018],[.152,.105,.177],dark);B(k+'Hoof',[0,-.09,.025],[.157,.026,.185],'#382823');B(k+'Hoof',[0,.008,.018],[.139,.033,.157],'#674431');B(k+'Lower',[0,-.253,0],[.142,.045,.147],gold,[2,3]);B(k+'Hoof',[0,-.015,.109],[.099,.028,.021],amber,[3,3],.22)}
for(let d of [-1,1]){for(let i=0;i<5;i++){let z=.19-.102*i;B('Body',[d*.292,.12,z],[.045,.145,.111],red,[2,3]);B('Body',[d*.317,.064,z],[.018,.027,.107],gold,[2,3]);B('Body',[d*.321,.174,z],[.017,.026,.107],cream,[3,3]);if(i%2===0)B('Body',[d*.329,.121,z],[.022,.056,.055],amber,[3,3],.12)}for(let i=0;i<4;i++){let u=i/3;B('Body',[d*(.055+.066*i),.30-.065*u,.11],[.08,.04,.48],red,[2,3])}for(let i=0;i<5;i++){let u=i/4;B('Neck',[d*(.14-.035*u),.035+.065*u,.14+.03*u],[.037,.053,.085],gold,[2,3])}}
B('Body',[0,.335,-.10],[.29,.052,.44],'#67402c',[2,3]);B('Body',[0,.372,-.09],[.20,.04,.32],'#d6a253',[3,3]);B('Neck',[0,.075,.192],[.105,.115,.035],gold,[2,3]);B('Neck',[0,.075,.214],[.057,.068,.025],amber,[3,3],.38);
const data={name:'Коник-Горбоконик',no:31,price:3,role:'ranged',class:'Підтримка (попередньо)',origin:'Чарівні помічники (попередньо)',hp:[650,1170,2106],atk:[45,81,146],range:4,as:.85,move:2.5,mana:100,colors:[dark,red,gold,amber,light],q:'Сонячний потік',qt:'Накопичує світло й випускає табун примарних коней, що завдає урону ворогам на лінії.',p:'Чарівна грива',pt:'Періодично відновлює ману союзнику з найбільшим дефіцитом. Режим P демонструє вибір цілі.',e2:'Золота грива, червона попона, чотири сонячні духи.',e3:'Світла шерсть, довша сяюча грива, золота збруя, п’ять сонячних духів.',notes:'V4 · Keeper of the Light; три акцентовані удари копитами, кроковий розворот, підйом на диби, астральний табун. QA-кандидат; характеристики попередні.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#19273b"/><text x="320" y="180" fill="#ffcf55" text-anchor="middle" font-size="32">Коник-Горбоконик</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.1.0',name:data.name,archetype:'Keeper of the Light',deathEffect:'voxel_fracture_v1',qaPending:true,skills:{q:{id:'solar_wave',target:'line',preview:true},p:{id:'magic_mane',target:'ally_max_mana_deficit',preview:true}}}};
const ds={idle:3,walk:.88,attack:2.05,cast:3.85,hit:.56,stun:1.4,knock:.95,jump:1.05,victory:2.5,death:2};let mode='q';
const D=()=>ds[clip]||1.2,V=()=>((attackIndex||0)%3+3)%3,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?6.5:training.preset==='near'?2.1:3.2;
const release=()=>[.56,.86,.75][V()],flight=()=>.24+Math.min(dist(),4.3)*.10,hitTime=()=>release()+flight(),valid=()=>dist()<=4.2,enemy=()=>[0,.93,Math.min(dist(),8)],maxWave=6,waveRelease=1.28,waveSpeed=5;
function ik(o,target,a,b,pole){let ax=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.004,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(ax,dot(pole,ax)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l))}}
// Choreography: deterministic piecewise curves and individually stepped foot locks.
// All authored timings are relative to the existing release events; no damage or mana changes.
const kickLeg=()=>['FR','HR','FL'][V()],rearKick=()=>V()===1;
const E=(t,a,b)=>S((t-a)/(b-a)),lerp=(a,b,u)=>a+(b-a)*u;
function keys(t,frames){if(t<=frames[0][0])return frames[0][1];for(let i=1;i<frames.length;i++)if(t<=frames[i][0])return lerp(frames[i-1][1],frames[i][1],E(t,frames[i-1][0],frames[i][0]));return frames[frames.length-1][1]}
const turnFrames=[[0,0],[.12,0],[.30,70],[.50,145],[.63,180],[1.02,180],[1.22,120],[1.43,50],[1.64,0],[2.05,0]];
const sideFrames=[[0,0],[.14,12],[.38,-48],[.54,-42],[.75,10],[.91,22],[1.18,0],[2.05,0]];
const turnAt=t=>rearKick()?keys(t,turnFrames):V()===2?keys(t,sideFrames):keys(t,[[0,0],[.24,-12],[.56,0],[.85,5],[1.12,0]]);
const worldFoot=(l,x,z,angle,travel=0,shift=0)=>{let r=angle*pi/180;return [x*Math.cos(r)+z*Math.sin(r)+shift,0,travel-x*Math.sin(r)+z*Math.cos(r)]};
function attackBody(t,v=V()){
 const h=release(),q=t-h,wind=E(q,-.36,-.16)*(1-E(q,-.08,.015)),drive=pulse(q,.005,.080),follow=pulse(q,.135,.13);
 if(v===0)return {wind,drive,pitch:keys(q,[[-.56,0],[-.27,5],[-.13,-13],[0,-3],[.10,13],[.23,-4],[.48,0]]),roll:keys(q,[[-.56,0],[-.25,8],[0,-5],[.32,0]]),bob:keys(q,[[-.56,0],[-.28,-.055],[-.13,.025],[0,.055],[.14,-.035],[.45,0]]),travel:keys(q,[[-.56,0],[-.24,-.09],[0,.12],[.17,.08],[.48,0]]),shift:-.075*wind+.035*drive,leap:0};
 if(v===1)return {wind,drive,pitch:keys(q,[[-.86,0],[-.36,2],[-.17,-10],[0,26],[.12,18],[.24,-6],[.48,0]]),roll:keys(q,[[-.86,0],[-.37,-4],[-.17,4],[0,-3],[.30,0]]),bob:keys(q,[[-.86,0],[-.23,-.055],[0,.025],[.12,.045],[.26,-.048],[.48,0]]),travel:keys(q,[[-.86,0],[-.20,-.06],[0,.10],[.18,.06],[.55,0]]),shift:.035*Math.sin(turnAt(t)*pi/180),leap:0};
 const leap=keys(q,[[-.75,0],[-.25,0],[-.14,.11],[0,.24],[.12,.13],[.25,0],[1,0]]);
 return {wind,drive,pitch:keys(q,[[-.75,0],[-.32,7],[-.16,-21],[0,-10],[.11,14],[.24,9],[.45,0]]),roll:keys(q,[[-.75,0],[-.25,-10],[0,12],[.15,-7],[.43,0]]),bob:leap-.05*pulse(q,-.30,.10)-.045*pulse(q,.25,.07),travel:keys(q,[[-.75,0],[-.28,-.13],[0,.11],[.16,.19],[.48,0]]),shift:keys(q,[[-.75,0],[-.26,.09],[0,-.08],[.26,-.04],[.52,0]]),leap};
}
// Each pivot foot remains at the last contact angle until its own swing.
function pivotFoot(l,t){
 const order={FR:0,HL:1,FL:2,HR:3},i=order[l.k];
 const windows=[[.08+i*.045,.32+i*.045,90],[.32+i*.045,.54+i*.045,180],[1.13+i*.04,1.35+i*.04,90],[1.35+i*.04,1.58+i*.04,0]];
 let angle=0;
 for(let [a,b,dest] of windows){if(t<a)break;if(t<b){let k=C((t-a)/(b-a));return {angle:lerp(angle,dest,S(k)),lift:.15*Math.sin(pi*k)**2,active:true}}angle=dest}
 return {angle,lift:0,active:false};
}
function footPlan(l,t,body,yaw){
 const h=release(),q=t-h,v=V(),isKick=l.k===kickLeg(),rear=v===1;
 let x=l.d*.19,z=l.z,lift=0,rot=yaw,tilt=0,stepTravel=0,stepShift=0;
 if(rear){
  const turn=pivotFoot(l,t);rot=turn.angle;lift=turn.lift;
  if(!l.fore){const d=l.k==='HL'?.035:0,qq=q-d;
   lift+=keys(qq,[[-.20,0],[-.12,.20],[-.045,.32],[.02,.37],[.11,.25],[.24,0]]);
   z+=keys(qq,[[-.20,0],[-.12,.12],[0,-.43],[.075,-.48],[.22,0]]);
   tilt=keys(qq,[[-.20,0],[-.12,-26],[0,57],[.12,20],[.24,0]]);
  }else if(l.fore){z+=.10*E(q,-.23,-.13)*(1-E(q,.17,.31));}
 }else if(v===0){
  if(isKick){lift=keys(q,[[-.56,0],[-.29,0],[-.19,.16],[-.10,.28],[0,.29],[.10,.17],[.26,0]]);z+=keys(q,[[-.56,0],[-.25,-.08],[-.12,-.19],[0,.39],[.085,.46],[.28,0]]);tilt=keys(q,[[-.56,0],[-.14,35],[0,-42],[.10,-18],[.28,0]]);}
  else if(l.k==='FL'){z+=.07*E(q,-.35,-.20)*(1-E(q,.20,.43))}
  rot=0;
 }else{
  rot=keys(q,[[-.75,0],[-.35,-18],[-.19,-30],[0,10],[.22,12],[.44,0]]);
  lift=body.leap;
  if(isKick){lift+=keys(q,[[-.75,0],[-.19,.12],[0,.22],[.12,.07],[.28,0]]);z+=keys(q,[[-.75,0],[-.22,-.13],[0,.43],[.12,.32],[.34,0]]);x-=.11*pulse(q,0,.12);tilt=-46*pulse(q,0,.14)}
  else if(l.fore){lift+=.11*pulse(q,-.055,.16);z+=.12*pulse(q,.04,.16)}
  else {z-=.12*pulse(q,-.09,.18)}
  const airborne=S(body.leap/.10);stepTravel=body.travel*airborne;stepShift=body.shift*airborne;
 }
 const p=worldFoot(l,x,z,rot,stepTravel,stepShift);p[1]=.103+lift;return {p,tilt,rot,lift};
}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?ds.idle:D())),a=u*tau,W=viewer.W,I=viewer.jidx,P=viewer.pose;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const r=(n,x,y,z)=>P[I[n]].r=[x,y,z];let bob=.009*Math.sin(a),pitch=1.1*Math.sin(a),yaw=0,roll=0,travel=0,shift=0,stride=0,wind=0,drive=0,leap=0,body=null;
 if(A==='walk'){stride=.36;bob=.027*Math.cos(2*a);pitch=3.5*Math.sin(a);roll=2.2*Math.sin(a)}
 if(A==='attack'){body=attackBody(t);({wind,drive,pitch,roll,bob,travel,shift,leap}=body);yaw=turnAt(t)}
 if(A==='cast'){
  if(mode==='q'){let q=t-waveRelease;wind=E(q,-1.12,-.35)*(1-E(q,-.10,.015));drive=pulse(q,.015,.11);pitch=keys(q,[[-1.28,0],[-.80,9],[-.38,-17],[-.16,-26],[0,-11],[.12,16],[.27,-5],[.55,0]]);bob=keys(q,[[-1.28,0],[-.76,-.065],[-.28,.08],[0,.10],[.15,-.045],[.36,0]]);travel=keys(q,[[-1.28,0],[-.48,-.10],[0,.09],[.20,.12],[.55,0]])}
  else {wind=pulse(t,.62,.27)+pulse(t,2.24,.25);drive=pulse(t,.95,.15)+pulse(t,2.58,.15);pitch=-12*wind+10*drive;bob+=.04*wind-.025*drive;shift=.035*Math.sin(t*5)*wind;}
 }
 if(A==='hit'||A==='knock'){let k=Math.sin(pi*u);pitch=-14*k;roll=9*k;travel=-.23*k;bob=-.045*k}
 if(A==='jump'||A==='victory'){leap=.30*Math.sin(pi*u);bob+=leap;pitch=-12*Math.sin(pi*u)}
 if(A==='stun'){pitch=4*Math.sin(a*2);yaw=7*Math.sin(a);roll=6*Math.sin(a)}
 P[I.Root].t=[shift,bob,travel];r('Body',pitch,yaw,A==='death'?67*S(u*3):roll);
 let recoil=A==='attack'?pulse(t,release()+.11,.11):A==='cast'&&mode==='q'?pulse(t,waveRelease+.12,.14):0;
 r('Neck',-pitch*.55-12*wind+12*drive-8*recoil,A==='attack'&&rearKick()?-32*wind:-yaw*.22,-roll*.40);
 r('Head',-pitch*.30-7*wind+9*drive+6*recoil,A==='idle'?5*Math.sin(a):A==='attack'&&rearKick()?-12*wind:0,roll*.22);
 for(let k of ['L','R'])r('Ear'+k,5*Math.sin(a+(k==='L'?0:1.7))-18*wind+10*drive+8*recoil,0,(k==='L'?-1:1)*7*Math.sin(a));
 locks.forEach((n,i)=>r(n,6*Math.sin(a-i*.46)-19*wind+20*drive+12*recoil,5*Math.sin(a-i*.45)+roll*.5,0));
 r('Tail',8*Math.sin(a)-13*wind+15*drive,15*Math.sin(a)+roll*1.4,0);r('TailTip',12*Math.sin(a-.8)+13*drive-12*recoil,14*Math.sin(a-.6)+roll,0);
 viewer._fk(0);if(A==='death')return;
 for(let l of legs){
  let f=((u+l.phase)%1+1)%1,swing=f>.57,k=swing?(f-.57)/.43:f/.57,step=stride*(swing?-.5+S(k):.5-S(k)),lift=swing?Math.sin(pi*S(k))*stride*.54:0,plan;
  if(A==='attack')plan=footPlan(l,t,body,yaw);
  else {if(A==='cast'&&l.fore&&mode==='q'){let q=t-waveRelease;lift+=keys(q,[[-1.28,0],[-.58,0],[-.29,.21],[-.12,.25],[0,.12],[.14,0]]);step+=keys(q,[[-1.28,0],[-.30,-.10],[0,.19],[.24,.06],[.52,0]])}let p=worldFoot(l,l.d*.19,l.z+step,yaw,A==='walk'||leap>.015?travel:0);p[1]=.103+lift+leap;plan={p,rot:yaw,tilt:swing?16*Math.sin(pi*k)*Math.min(1,stride*2):0};}
  let o=vfxPoint(W[I.Body],l.d*.19,-.065,l.z),rot=yaw*pi/180,q=ik(o,plan.p,.34,.32,[Math.sin(rot)*(l.fore?1:-1),0,Math.cos(rot)*(l.fore?1:-1)]);
  W[I[l.k+'Upper']]=mvTRS(o,mvSwing([0,-1,0],norm(sub(q.mid,o))));
  W[I[l.k+'Lower']]=mvTRS(q.mid,mvSwing([0,-1,0],norm(sub(q.end,q.mid))));
  W[I[l.k+'Hoof']]=mvTRS(q.end,mvQeuler(plan.tilt,plan.rot,0));
 }
 if(leap<.012){let floor=Math.min(...legs.flatMap(l=>[-1,1].flatMap(x=>[-1,1].map(z=>vfxPoint(W[I[l.k+'Hoof']],x*.079,-.103,z*.09)[1]))));if(Number.isFinite(floor))for(let m of W)m[13]-=floor}
}
const cache=new Map();function source(t){let key=[star,V(),clip,mode,dist(),Math.round(t*120)].join('/');if(cache.has(key))return cache.get(key);let W=viewer.W,P=viewer.pose,p;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(t);p=clip==='attack'?vfxPoint(viewer.W[viewer.jidx[kickLeg()+'Hoof']],0,-.035,rearKick()?-.09:.11):vfxPoint(viewer.W[viewer.jidx.Body],0,.16,.50)}finally{viewer.W=W;viewer.pose=P}if(cache.size>240)cache.clear();cache.set(key,p);return p}
function shot(u){let a=source(release()),b=valid()?enemy():[0,.9,4.2],v=V();return [a[0]+(b[0]-a[0])*u+(v===1?.62:v===2?-.22:0)*Math.sin(pi*u),Math.max(.055,a[1]+(b[1]-a[1])*u+(v===2?.65:v===1?.23:.10)*Math.sin(pi*u)),a[2]+(b[2]-a[2])*u]}
const spiritCount=()=>star+2;
function herd(t){let age=t-waveRelease,origin=.50;if(age<0)return [];let out=[];for(let i=0;i<spiritCount();i++){let lane=(i-(spiritCount()-1)/2)/(spiritCount()-1),delay=Math.abs(lane)*.12+(i%2)*.035,a=age-delay;if(a<0)continue;let z=origin+waveSpeed*a;if(z>maxWave+.62)continue;out.push({x:lane*1.72*S(a/.25),z,y:.08+.07*Math.sin(a*20+i*1.4),phase:a*25+i*1.9,alpha:S(a/.12)*S((maxWave+.62-z)/.64),scale:star===1?.67:star===2?.70:.73,i});}return out}
const foes=()=>[{p:[0,.93,Math.min(dist(),8)],i:0},{p:[-.72,.93,Math.min(dist()+.65,8.7)],i:1},{p:[.72,.93,Math.min(dist()+1.15,9.2)],i:2}],allies=()=>[{p:[-.72,.95,Math.min(dist(),6.5)],mana:18,max:100,i:0},{p:[.72,.95,Math.min(dist(),6.5)],mana:55,max:100,i:1}];
function manaEvents(){let a=allies(),out=[];if(dist()>4.2)return out;for(let time of [.96,2.58]){let target=a.filter(x=>x.mana<x.max).sort((a,b)=>(b.max-b.mana)-(a.max-a.mana)||a.i-b.i)[0];if(!target)continue;let amount=Math.min([30,45,65][star-1],target.max-target.mana);out.push({type:'mana',time,point:target.p,i:target.i,amount});target.mana+=amount}return out}
function events(){if(clip==='attack')return training.enabled&&valid()?[{type:'hit',time:hitTime(),point:enemy(),i:0}]:[];if(clip!=='cast')return [];if(mode==='p')return manaEvents();return foes().filter(e=>e.p[2]<=maxWave&&Math.abs(e.p[0])<=.97).map(e=>({type:'damage',time:waveRelease+Math.max(0,e.p[2]-.50)/waveSpeed,point:e.p,i:e.i}))}
function scene(){if(!training.enabled&&clip!=='cast')return [];let out=[];const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});let list=clip==='cast'?(mode==='p'?allies():foes()):[{p:enemy(),i:0}],ally=clip==='cast'&&mode==='p',ev=events().filter(e=>e.time<=clock);for(let obj of list){let [x,y,z]=obj.p,hit=ev.filter(e=>e.i===obj.i),hp=ally?1:1-hit.length*.28;box([x,.055,z],[.42,.11,.44],dark);box([x,.44,z],[.13,.68,.15],'#766047');box([x,.92,z],[.40,.53,.30],ally?'#437e70':'#9e7659');box([x,1.32,z],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([x+d*.30,.92,z],[.18,.39,.22],ally?'#437e70':'#81634e');box([x,1.57,z],[.48,.06,.06],dark);let bar=ally?(obj.mana+hit.reduce((s,e)=>s+e.amount,0))/100:hp;if(bar>0)box([x-.22+.22*bar,1.575,z+.032],[.44*bar,.035,.032],ally?'#67b6ee':'#b75756')}return out}
// HUMPBACK_SOLAR_VFX_V3: event-first budget, no combat cubes, no fake impacts.
window.forgeVfxV2.register(H,f=>{
 const {t,clip,star,small,joint,ribbon,glow,ground}=f;
 const cold='#58a9eb',cyan='#b3f1ff',deepBlue='#275bac',warm='#ff8538',hot='#fff1ba';
 let used=0,limit=small?26:48;
 const R=(p,w,c,a)=>{if(a>.008&&used<limit){used++;ribbon(p,w,c,a)}};
 const G=(p,r,c,a)=>{if(a>.008&&used<limit){used++;glow(p,r,c,a)}};
 const F=(p,x,z,c,a)=>{if(a>.008&&used<limit){used++;ground(p,x,z,c,a)}};
 const at=(p,x,y,z)=>[p[0]+x,Math.max(.05,p[1]+y),p[2]+z];
 const stroke=(pts,w,a,pal=[warm,amber,hot])=>{R(pts,w*1.6,pal[0],a*.30);R(pts,w,pal[1],a*.84);R(pts,w*.23,pal[2],a*.93)};
 function impact(p,age,mana=false,compact=false){let u=age/.46;if(u<0||u>=1)return;let a=(1-u)**1.6,col=mana?cold:amber,core=mana?cyan:hot;G(p,.25+.33*u,col,.72*a);G(p,.11+.06*u,core,.90*a);
 if(compact)return;
 for(let j=0;j<(small?3:6);j++){let h=j*2.39996;let len=.24+.57*u;R(path(k=>at(p,Math.cos(h)*k*len,.09+.49*k*Math.sin(h)+.07*Math.sin(pi*k),-.22*k),9),.032*(1-.65*u),j%2?col:core,a*.9)}
 if(!mana)F([p[0],.045,p[2]],.19+.57*u,.12+.38*u,warm,a*.25);
 }
 if(clip==='attack'){
   const h=release(),p=joint(kickLeg()+'Hoof',0,-.035,rearKick()?-.09:.11),a=pulse(t,h-.13,.15),u=(t-h)/flight(),variant=V();
   if(training.enabled&&valid())impact(enemy(),t-hitTime());
   if(p&&t<h+.07){G(p,.15+.17*a,amber,.63*a);G(p,.072,hot,.88*a);}
   let cut=S((t-h+.23)/.12)*S((h+.17-t)/.18);
   if(cut>.015){const lo=Math.max(0,t-.16),hi=Math.min(t,h+.08);if(hi>lo+.004){const trail=path(k=>source(lo+(hi-lo)*k),small?9:17);stroke(trail,variant===1?.17:.11,cut*.83);}
    if(variant===1){const other=joint('HLHoof',0,-.035,-.09);if(other){G(other,.19,amber,cut*.53);R([at(other,0,0,-.22),other,at(other,0,.07,.18)],.095,hot,cut*.73)}}
    if(variant===2&&p)R(path(k=>at(p,.42*(k-.5),.30*Math.sin(pi*k),-.24*(1-k)),17),.058,amber,cut*.7);
   }
   if(u>=0&&u<1){const tip=shot(u),len=variant===1?.34:variant===2?.44:.26;const track=path(k=>shot(Math.max(0,u-(1-k)*len)),small?12:24);
    stroke(track,variant===1?.12:variant===2?.13:.086,1);G(tip,.16,amber,.79);G(tip,.07,hot,.94);
    for(let j=0;j<(small?1:star);j++){const twist=path(k=>{const q=shot(Math.max(0,u-(1-k)*len*.88)),h=k*tau*.85+t*12+j*tau/star,r=(variant===2?.16:.09)*Math.sin(pi*k);return at(q,r*Math.cos(h),r*Math.sin(h),0)},16);R(twist,.026,j%2?warm:hot,.72);}
    for(let i=1;i<=(small?2:4);i++){let q=shot(Math.max(0,u-i*.075));G(at(q,.04*Math.sin(i*3+t*12),.05*Math.cos(i*4+t*8),0),.035,amber,.6*(1-i/6))}
   }return;
 }
 if(clip!=='cast')return;
 if(mode==='p'){
   const pal=[deepBlue,cold,cyan];
   for(let e of manaEvents()){const age=t-e.time,u=(age+.38)/.38;
    if(u>=0&&u<1){const start=source(e.time-.38),arc=k=>{let q=mix(start,e.point,k);return at(q,0,.42*Math.sin(pi*k),0)};const head=arc(u);stroke(path(k=>arc(Math.max(0,u-(1-k)*.52)),small?12:24),.093,1,pal);G(head,.17,cold,.84);G(head,.062,cyan,.97);
      for(let d of [-1,1])R(path(k=>{let q=arc(Math.max(0,u-(1-k)*.38));return at(q,d*.12*Math.sin(pi*k)*Math.cos(k*10-t*15),.12*Math.sin(pi*k)*Math.sin(k*10-t*15),0)},14),.025,cyan,.72);
    }
    impact(e.point,age,true);
    if(age>=0&&age<.62){let v=age/.62,fade=(1-v)**1.4;for(let j=0;j<2+(star===3?1:0);j++)R(path(k=>{let h=k*tau+v*5+j*tau/3,r=.25+.11*Math.sin(pi*k);return [e.point[0]+r*Math.cos(h),.18+1.22*k,e.point[2]+r*Math.sin(h)]},20),.044,cold,fade*.79);G(at(e.point,0,.43,0),.18,cyan,fade*.76)}
   }return;
 }
 // Q: resolve contact first; the formation's glow never consumes the impact budget.
 for(let e of events())impact(e.point,t-e.time,false,true);
 const p=joint('Body',0,.16,.50),charge=S((t-.08)/.55)*S((waveRelease-t)/.17);
 if(p&&charge>.005){G(p,.23+.24*charge,amber,.65*charge);G(p,.105,hot,.93*charge);
  for(let j=0;j<star+1;j++){let pts=path(k=>{let h=k*tau+t*5+j*tau/(star+1),r=.56*(1-.82*k);return at(p,r*Math.cos(h),r*Math.sin(h),-.36*(1-k))},20);R(pts,.043,j%2?hot:amber,charge*.79);}
 }
 let age=t-waveRelease,gate=S(age/.08)*S((.43-age)/.19);
 if(gate>.005){let z=.52+age*1.3;F([0,.045,z],.41+age*1.15,.22+age*.60,warm,gate*.35);G([0,.65,z],.28+age*.28,hot,gate*.76);R(path(k=>[(k*2-1)*(.35+age),.12+.85*Math.sin(pi*k),z-.16*Math.abs(k*2-1)],22),.15,amber,gate*.85);}
 const hs=herd(t).filter(h=>h.alpha>.01);
 // Fallback prioritizes all silhouettes before trails.
 if(backend!=='three')for(let h of hs){let {x,y,z,alpha:a,phase:ph,scale:k}=h,pt=(dx,dy,dz)=>[x+dx*k,Math.max(.05,y+dy*k),z+dz*k];R([pt(0,.74,-.40),pt(0,.83,.08),pt(0,1.08,.24),pt(0,1.26,.39),pt(0,1.17,.65)],.25,amber,a*.9);for(let fore of [true,false]){let q=Math.sin(ph+(fore?0:pi));R([pt(.09,.73,fore?.10:-.30),pt(.12,.43,(fore?.10:-.30)+q*.18),pt(.12,.10+Math.max(0,-q)*.23,(fore?.10:-.30)+q*.39)],.086,hot,a*.9)}}
 for(let h of hs){let {x,y,z,alpha:a,phase:ph,scale:k}=h,pt=(dx,dy,dz)=>[x+dx*k,Math.max(.05,y+dy*k),z+dz*k];let trail=path(v=>pt(.11*Math.sin(v*7+ph)*Math.sin(pi*v),.64-.30*v,-.44-1.42*v),small?10:21);R(trail,.19,warm,a*.40);R(trail,.082,amber,a*.80);
  if(backend==='three'){if(!small||star>=2)R(path(v=>pt(.15*Math.sin(v*5+ph),.62-.32*v,-.43-1.17*v),15),.025,hot,a*.63);F([x,.045,z-.18],.22,.44,warm,a*.22);}
 }
});
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return prevU.call(this,dt)};const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};const prevD=clipDuration;clipDuration=function(){return id===H?D():prevD()};const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();let e=events().find(e=>e.type==='hit'||e.type==='damage');return training.contact=e?{type:'hit',time:e.time,point:e.point,preview:true}:null};
const control=document.createElement('label'),select=document.createElement('select');control.hidden=true;control.className='forge-training-control';control.append(document.createTextNode(' Здібність '),select);for(let [value,label] of [['q','Q · Сонячний потік'],['p','P · Чарівна грива']]){let o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)}select.setAttribute('aria-label','Здібність Коника');const holder=document.createElement('section');holder.className='forge-training-extra';holder.hidden=true;holder.append(control);$('#dummyToggle').parentElement.after(holder);select.onchange=()=>{mode=select.value;cache.clear();setClip('cast');syncTraining()};
const prevS=syncTraining;syncTraining=function(){holder.hidden=control.hidden=id!==H;if(id!==H)return prevS();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let ev=events().filter(e=>e.time<=clock);el.textContent=clip==='cast'?(mode==='q'?'СОНЯЧНИЙ ПОТІК · влучання '+ev.length:'ЧАРІВНА ГРИВА · мана +'+ev.reduce((s,e)=>s+e.amount,0)):clip==='attack'?['ПЕРЕДНЄ КОПИТО','РОЗВОРОТ · ЗАДНІ КОПИТА','СТРИБОК · ПЕРЕДНЄ КОПИТО'][V()]+(valid()?'':' · ПОЗА ДАЛЬНІСТЮ'):'КОНИК-ГОРБОКОНИК';el.style.color=amber;trainingContact()};
const prevCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.04,clip==='cast'?Math.min(dist(),6)*.43:training.enabled?Math.min(dist(),4.2)*.25:0];viewer.dist=(clip==='cast'?8.3:training.enabled?6.0:4.7)*Math.max(1,1.0/(rect.width/Math.max(1,rect.height)))}return prevCam(dt)};const prevCat=renderCatalog;renderCatalog=function(){prevCat();let a=document.querySelector('[data-id="humpback"] .avatar');if(a)a.textContent='КГ'};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
let kit=null,herdKit=null;
const vs='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// Distinct procedural shapes: elongated bolt, kick flare, solar breach, mana bloom.
const fs=`
varying vec2 vUV;
uniform float tm;uniform float alpha;uniform float kind;uniform float phase;uniform vec3 tint;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
void main(){
 vec2 p=vUV*2.-1.;float r=length(p),th=atan(p.y,p.x+.00001);
 float edge=1.-smoothstep(.72,1.,r),core=exp(-r*r*11.);
 float n=noise(p*5.+vec2(tm*1.9,-tm*2.2));
 float rays=pow(max(0.,.5+.5*cos(th*7.+tm*4.+r*5.+n*1.4)),9.)*exp(-r*r*3.);
 float ring=exp(-pow((r-.53-.065*sin(th*4.+tm*3.)-.055*n)/.12,2.));
 float a=(.61*core+.28*rays+.17*ring)*edge;
 if(kind>.5&&kind<1.5){
  vec2 q=vec2(p.x*1.55,p.y*.82);float d=length(q);
  float blade=exp(-q.x*q.x*22.-q.y*q.y*2.7);
  float flame=exp(-q.x*q.x*(9.+3.*n)-pow(abs(q.y+.21),2.)*4.);
  a=(.75*blade+.23*flame+.09*rays)*(1.-smoothstep(.65,1.,d));
  core=blade;
 }else if(kind>1.5&&kind<2.5){
  float arc=exp(-pow((r-.20-.55*phase-.045*sin(th*3.+n*2.))/.10,2.));
  float shards=pow(max(0.,cos(th*6.+n*.8)),8.)*exp(-r*r*2.);
  a=(.48*arc+.43*core*(1.-phase)+.27*shards)*edge;
 }else if(kind>2.5){
  float arms=pow(abs(cos(th*2.+tm*.75)),12.)*exp(-r*r*2.9);
  float fil=exp(-pow((r-.35-.37*phase-.035*sin(th*5.+tm*3.))/.083,2.));
  a=(.54*core+.34*arms+.28*fil)*edge;
 }
 gl_FragColor=vec4(mix(tint,vec3(.99,.99,.93),clamp(core*.86+rays*.12,0.,1.)),clamp(a*alpha,0.,1.));
}`;
function draw(TH,scene,camera){
 if(id!==H||clip==='death'){if(kit){kit.group.removeFromParent();kit.resources.forEach(x=>x.dispose());kit=null}return}
 if(!kit||kit.scene!==scene){if(kit){kit.group.removeFromParent();kit.resources.forEach(x=>x.dispose())}let group=new TH.Group(),geo=new TH.PlaneGeometry(2,2),resources=[geo],meshes=[];for(let i=0;i<8;i++){let mat=new TH.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:true,blending:TH.AdditiveBlending,toneMapped:false,uniforms:{tm:{value:0},alpha:{value:0},kind:{value:0},phase:{value:0},tint:{value:new TH.Color(0xffbc43)}}});let m=new TH.Mesh(geo,mat);m.visible=false;group.add(m);resources.push(mat);meshes.push(m)}scene.add(group);kit={scene,group,resources,meshes}}
 let n=0,t=clock;kit.group.visible=true;for(let m of kit.meshes)m.visible=false;
 function place(p,s,c,a,kind=0,phase=0,elong=1,angle=0){if(!p||a<=.008||!p.every(Number.isFinite))return;let m=kit.meshes[n++];if(!m)return;m.visible=true;m.position.set(...p);m.scale.set(s,s*elong,s);m.quaternion.copy(camera.quaternion);m.rotateZ(angle);let u=m.material.uniforms;u.tm.value=t;u.alpha.value=C(a);u.kind.value=kind;u.phase.value=C(phase);u.tint.value.set(c)}
 if(clip==='attack'){let h=release(),u=(t-h)/flight();
  if(u>=0&&u<1){const p=shot(u),q=shot(Math.min(1,u+.03));let a=new TH.Vector3(...p).project(camera),b=new TH.Vector3(...q).project(camera);let angle=Math.atan2(-(b.x-a.x),b.y-a.y);place(p,.19,amber,.93,1,u,1.7,angle);}
  else if(t<h&&t>.12)place(source(t),.23,amber,.74*pulse(t,h-.11,.14),0);
  let kick=t-h;if(kick>=0&&kick<.20)place(source(h),.28+.65*kick,amber,1-kick/.20,2,kick/.20);
  if(training.enabled&&valid()&&t>=hitTime()&&t<hitTime()+.40){let u=(t-hitTime())/.40;place(enemy(),.33+.27*u,amber,1-u,2,u)}
 }else if(clip==='cast'){
  if(mode==='q'){let charge=S((t-.08)/.55)*S((waveRelease-t)/.17);if(charge>.01)place(source(t),.38,amber,charge,0);let age=t-waveRelease;if(age>=0&&age<.38)place([0,.67,.52+age*1.3],.35+age*.65,amber,1-age/.38,2,age/.38);}
  for(let e of events()){let age=t-e.time;if(e.type==='mana'&&age>=-.38&&age<0){let u=(age+.38)/.38,q=mix(source(e.time-.38),e.point,u);q[1]+=.42*Math.sin(pi*u);place(q,.18,'#66caff',.87,3,u);}
   if(age>=0&&age<.52)place(e.point,.30+age*.54,e.type==='mana'?'#69bfff':amber,1-age/.52,e.type==='mana'?3:2,age/.52);
  }
 }
}
// Pooled, smooth (non-voxel) spectral horses with animated joints and procedural transparent materials.
const ghostVS='varying vec3 vN;varying vec3 vP;varying vec3 vEye;void main(){vec4 view=modelViewMatrix*vec4(position,1.);vP=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(normalMatrix*normal);vEye=-view.xyz;gl_Position=projectionMatrix*view;}';
const ghostFS=`
varying vec3 vN;varying vec3 vP;varying vec3 vEye;
uniform float tm;uniform float alpha;uniform float seed;uniform float rank;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1.,0.,0.)),u.x),mix(h(i+vec3(0.,1.,0.)),h(i+vec3(1.,1.,0.)),u.x),u.y),mix(mix(h(i+vec3(0.,0.,1.)),h(i+vec3(1.,0.,1.)),u.x),mix(h(i+vec3(0.,1.,1.)),h(i+vec3(1.,1.,1.)),u.x),u.y),u.z);}
void main(){
 vec3 N=normalize(vN),V=normalize(vEye);
 float rim=pow(1.-clamp(abs(dot(N,V)),0.,1.),1.8);
 float flow=n(vP*vec3(4.,6.,2.)+vec3(seed,tm*.8,-tm*5.));
 float w=.5+.5*sin(vP.y*13.+vP.z*4.-tm*10.+flow*4.);
 float fil=pow(w,7.);
 float dissolve=smoothstep(.03,.24,alpha)*smoothstep((1.-alpha)*.55,(1.-alpha)*.55+.18,flow);
 float a=alpha*dissolve*(.22+.41*rim+.13*fil);
 vec3 bronze=vec3(.74,.29,.07),sun=vec3(1.,.72,.23),edge=vec3(1.,.96,.68);
 vec3 col=mix(bronze,sun,clamp(.24+flow*.42+rank*.045,0.,1.));col=mix(col,edge,clamp(rim*.80+fil*.28,0.,1.));
 gl_FragColor=vec4(col,clamp(a,0.,1.));
}`;
function clearHerd(){if(herdKit){herdKit.group.removeFromParent();herdKit.geo.dispose();herdKit.units.forEach(u=>u.mat.dispose());herdKit=null}}
function drawHerd(TH,scene){if(id!==H||clip!=='cast'||mode!=='q'){clearHerd();return}if(!herdKit||herdKit.scene!==scene){clearHerd();let group=new TH.Group(),geo=new TH.SphereGeometry(1,16,10),units=[];for(let i=0;i<5;i++){let g=new TH.Group(),mat=new TH.ShaderMaterial({vertexShader:ghostVS,fragmentShader:ghostFS,transparent:true,depthWrite:false,depthTest:true,blending:TH.NormalBlending,toneMapped:false,uniforms:{tm:{value:0},alpha:{value:0},seed:{value:i*3.17},rank:{value:1}}});let mk=(p,s)=>{let m=new TH.Mesh(geo,mat);m.position.set(...p);m.scale.set(...s);g.add(m);return m};mk([0,.72,-.06],[.24,.26,.49]);mk([0,.75,-.36],[.25,.25,.25]);let neck=mk([0,.99,.24],[.14,.33,.16]);neck.rotation.x=.44;mk([0,1.25,.39],[.16,.19,.24]);mk([0,1.16,.56],[.13,.11,.21]);for(let d of [-1,1]){let ear=mk([d*.10,1.45,.31],[.045,.14,.055]);ear.rotation.z=-d*.19;}let mane=[];for(let j=0;j<5;j++)mane.push(mk([0,1.15-j*.10,.11-j*.045],[.11,.16,.20]));let tail=[];for(let j=0;j<5;j++)tail.push(mk([0,.77-j*.065,-.48-j*.11],[.075,.095,.17]));let legs=[];for(let fore of [true,false])for(let d of [-1,1]){legs.push({fore,d,upper:mk([0,0,0],[1,1,1]),lower:mk([0,0,0],[1,1,1]),hoof:mk([0,0,0],[.075,.055,.10])})}group.add(g);units.push({g,mat,legs,mane,tail})}scene.add(group);herdKit={scene,group,geo,units}}
 const states=herd(clock);for(let u of herdKit.units)u.g.visible=false;let up=new TH.Vector3(0,1,0);function limb(m,a,b,r){let av=new TH.Vector3(...a),bv=new TH.Vector3(...b),v=bv.clone().sub(av);m.position.copy(av.add(bv).multiplyScalar(.5));m.scale.set(r,v.length()*.58,r);m.quaternion.setFromUnitVectors(up,v.normalize())}
 for(let h of states){let u=herdKit.units[h.i];u.g.visible=h.alpha>.008;u.g.position.set(h.x,h.y,h.z);u.g.scale.setScalar(h.scale);u.mat.uniforms.tm.value=clock;u.mat.uniforms.alpha.value=h.alpha;u.mat.uniforms.rank.value=star;u.g.rotation.x=.045*Math.sin(h.phase);for(let l of u.legs){let f=((h.phase/tau+(l.fore?0:.46)+(l.d<0?0:.16))%1+1)%1,sw=f>.56,k=sw?(f-.56)/.44:f/.56,z=l.fore?.23:-.33,step=sw?lerp(-.34,.34,S(k)):lerp(.34,-.34,k),lift=sw?.31*Math.sin(pi*k):0;let a=[l.d*.14,.68,z],b=[l.d*.15,.37+lift*.36,z+step*.45+(l.fore?.09:-.09)],c=[l.d*.15,.065+lift,z+step];limb(l.upper,a,b,.073);limb(l.lower,b,c,.051);l.hoof.position.set(...c);l.hoof.rotation.x=sw?Math.sin(pi*k)*.48:0}u.mane.forEach((m,j)=>m.rotation.x=.25*Math.sin(h.phase-j*.45));u.tail.forEach((m,j)=>{m.position.x=.065*Math.sin(h.phase-j*.7);m.rotation.x=.33*Math.sin(h.phase-j*.5)})}
}

const prevDraw=window.magpieNativeDraw;window.magpieNativeDraw=function(TH,scene,camera,renderer){prevDraw?.(TH,scene,camera,renderer);try{draw(TH,scene,camera);drawHerd(TH,scene)}catch(e){if(kit)kit.group.visible=false;if(herdKit)herdKit.group.visible=false;console.warn('Humpback solar shader',e)}};
window.humpbackQA={model:MODELS[H],pose,scene,events,manaEvents,shot,source,release,hitTime,herd,kickLeg,turnAt,attackBody,footPlan,legs,duration:D,setMode(v){if(!['q','p'].includes(v))throw Error('invalid mode');mode=v;select.value=v;cache.clear()}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();


;(function installTsarevich(){
'use strict';
const H='tsarevich';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],path=(fn,n=20)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const burg='#79283f',red='#a34755',shadow='#452331',iron='#65717d',silver='#a7b3bd',dark='#333b49',gold='#c69a54',hot='#fff3c9',amber='#ffbf55',skin='#d9a080',hair='#443027',leather='#483733';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function oval(j,c,r,nx,ny,col,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k>.045)for(let d of [-1,1]){let z=r[2]*Math.sqrt(k);B(j,[c[0]+xx,c[1]+yy,c[2]+d*z*.5],[dx+.003,dy+.003,z+.003],typeof col==='function'?col(xx,yy,d):col,st)}}}
J('Root',null,[0,0,0]);J('Body','Root',[0,1.02,0]);J('Head','Body',[0,.68,.015]);
// V3: tapered, articulated royal cuirass, separate belly lames and raised collar.
oval('Body',[0,.27,-.015],[.405,.385,.24],14,16,(x,y,d)=>y<-.19?shadow:Math.abs(x)>.31?burg:d>0?'#687784':'#3e4857');
oval('Body',[0,.015,0],[.31,.155,.205],8,10,shadow);
for(let row=0;row<8;row++){let u=row/7,y=.16+.045*row,w=.25+.125*Math.sin(u*pi*.73);
 for(let c=0;c<13;c++){let x=(c-6)*w/6,z=.22+.055*Math.sqrt(Math.max(0,1-(x/w)**2))-.018*u;
 B('Body',[x,y,z],[w/6+.005,.05,.058],c===6?'#9ca8af':Math.abs(c)>4?'#485866':row%3===0?'#8795a0':'#75848f');
 if(row===0||row===7||Math.abs(c)===6)B('Body',[x,y+.018,z+.035],[w/6+.006,.021,.022],gold);
 }}
for(let i=0;i<4;i++){let w=.29+.013*i,y=.10-i*.045;B('Body',[0,y,.225],[w*2,.055,.075],i%2?dark:iron);B('Body',[0,y-.021,.265],[w*2,.019,.022],gold)}
B('Body',[0,-.074,0],[.65,.105,.45],leather);B('Body',[0,-.07,.253],[.17,.12,.065],gold);B('Body',[0,-.07,.293],[.086,.059,.022],dark);
oval('Body',[0,.56,.01],[.125,.135,.12],9,10,skin);
for(let d of [-1,1]){
 for(let k=0;k<6;k++){let u=k/5;B('Body',[d*(.105+.071*u),.58-.035*u,.12+.065*u],[.075,.105,.079],k%2?burg:shadow);B('Body',[d*(.105+.071*u),.632-.035*u,.15+.065*u],[.068,.022,.03],gold)}
 for(let i=0;i<8;i++){let u=i/7,x=d*(.035+.035*i),y=.19+.036*i,z=.28-.005*i;B('Body',[x,y,z],[.049,.045,.025],gold,[2,3]);if(i%2===0)B('Body',[x,y+.009,z+.016],[.028,.018,.012],hot,[3,3])}
 for(let i=0;i<7;i++){let u=i/6;B('Body',[d*(.21+.045*u),-.13-.044*i,.06],[.24+.025*u,.057,.30],i%2?burg:red);B('Body',[d*(.33+.045*u),-.13-.044*i,.215],[.03,.057,.036],gold)}
 for(let i=0;i<4;i++){let y=-.13-i*.058,x=d*(.24+.014*i);B('Body',[x,y,.218],[.19,.075,.075],i%2?silver:iron,[2,3]);B('Body',[x,y-.032,.263],[.19,.018,.022],gold,[2,3])}
 for(let i=0;i<6;i++)B('Body',[d*(.12+i*.041),.34-i*.014,-.235],[.06,.052,.044],i%2?dark:iron);
 B('Body',[d*.29,.48,.225],[.105,.105,.04],gold,[2,3]);B('Body',[d*.29,.48,.25],[.049,.049,.025],red,[3,3],.1);
}
B('Body',[0,.29,.271],[.11,.16,.04],gold,[2,3]);B('Body',[0,.29,.298],[.055,.078,.026],'#9c273b',[3,3],.12);
// V3 face: a defined jaw and cheek plane, recessed eyes, layered swept hair.
const face='#dda584',faceLit='#efba98',faceDark='#bd8068',brow='#392a27',hairLight='#73503d';
for(let row=0;row<23;row++){let y=-.235+row*.024;let v=(y+.02)/.30,w=.238*Math.sqrt(Math.max(.02,1-v*v))*(y<-.06?1-.19*S((-y-.06)/.19):1);for(let c=0;c<19;c++){let x=(c-9)*w/9,z=.222*Math.sqrt(Math.max(.035,1-(x/.25)**2))*Math.sqrt(Math.max(.12,1-(y/.32)**2));if(Math.abs(x)>w+.005)continue;
 let col=y<-.15?faceDark:Math.abs(x)>.15?face:faceLit;if(y>.215)col=hair;
 B('Head',[x,y,z*.45],[w/9+.004,.027,z*1.10+.008],col);B('Head',[x,y,-z*.47],[w/9+.004,.027,z*1.10+.008],y>-.03?hair:faceDark);
}}
for(let d of [-1,1]){
 oval('Head',[d*.228,-.017,-.008],[.048,.088,.054],6,9,face);
 B('Head',[d*.255,-.021,.025],[.025,.071,.032],faceDark);
 for(let k=0;k<5;k++){let u=k/4;B('Head',[d*(.115+.018*k),-.061-.017*k,.213-.009*k],[.052,.049,.034],k<2?faceLit:face)}
 // Almond eyes with dark upper lids and muted grey-green irises.
 for(let k=0;k<7;k++){let x=d*(.055+.014*k),y=.073+.008*Math.sin(pi*k/6),z=.222-.012*k/6;B('Head',[x,y,z],[.018,.037+.014*Math.sin(pi*k/6),.033],faceDark);B('Head',[x,y+.003,z+.020],[.017,.020+.017*Math.sin(pi*k/6),.014],'#f4e3d3');B('Head',[x,y+.023,z+.026],[.018,.012,.010],brow)}
 B('Head',[d*.095,.079,.253],[.034,.036,.012],'#596f70');B('Head',[d*.092,.079,.261],[.018,.029,.008],'#211b20');B('Head',[d*.087,.087,.266],[.009,.010,.005],'#fff4e1');
 for(let k=0;k<6;k++)B('Head',[d*(.048+.020*k),.119+.017*Math.sin(pi*k/5)+.011*k/5,.240-.010*k],[.026,.028,.022],brow);
 for(let k=0;k<6;k++){let u=k/5;B('Head',[d*(.19+.038*Math.sin(pi*u)),.214-.043*k,-.045-.024*k],[.092-.02*u,.075,.155],k%3===0?hairLight:hair)}
}
for(let k=0;k<7;k++){let u=k/6;B('Head',[0,.096-.021*k,.228+.055*u],[.048+.029*u,.031,.042+.018*u],k===6?faceLit:face)}
for(let d of [-1,1])B('Head',[d*.034,-.047,.267],[.044,.028,.045],faceDark);
for(let k=0;k<9;k++){let x=(k-4)*.014,y=-.115+.015*(x/.056)**2,z=.234-.018*(x/.056)**2;B('Head',[x,y,z],[.017,.012,.018],'#8b554a');B('Head',[x,y-.014,z-.001],[.016,.012,.016],faceLit)}
for(let k=0;k<6;k++)B('Head',[(k-2.5)*.043,-.19+.009*Math.abs(k-2.5),.159],[.049,.044,.069],faceDark);
for(let i=0;i<10;i++){let x=(i-4.5)*.046,y=.224+.025*Math.sin(i*1.25);for(let k=0;k<5;k++){let u=k/4;B('Head',[x+.075*u,y+.085*Math.sin(pi*u*.8),.065+.096*u],[.074-.033*u,.058-.019*u,.166-.060*u],k===0?brow:k===3?hairLight:hair)}}
for(let i=0;i<8;i++){let u=i/7;B('Head',[(i-3.5)*.058,.237-.02*Math.abs(i-3.5),-.11],[.094,.12,.18],i%3?hair:hairLight)}
for(let i=0;i<16;i++){let a=i*tau/16,x=.252*Math.cos(a),z=.237*Math.sin(a);B('Head',[x,.213,z],[.105,.056,.095],gold,[3,3]);if(i%2===0){B('Head',[x,.27,z],[.078,.076,.073],gold,[3,3]);B('Head',[x,.322,z],[.043,.056,.045],silver,[3,3])}}
B('Head',[0,.29,.251],[.07,.083,.038],'#a32a39',[3,3],.12);
for(let d of [-1,1]){let k=d<0?'L':'R';
 J('Arm'+k,'Body',[d*.40,.40,0]);J('Elbow'+k,'Arm'+k,[0,-.44,0]);J('Hand'+k,'Elbow'+k,[0,-.41,0]);
 oval('Arm'+k,[0,-.105,0],[.145,.205,.152],7,8,burg);
 for(let i=0;i<5;i++){let u=i/4;B('Arm'+k,[0,-.25-.033*i,0],[.24-.027*u,.058,.24-.027*u],i%2?'#c5b6a6':'#dfcebc')}
 const rank=d>0?[1,3]:[2,3];for(let i=0;i<4;i++){let u=i/3;B('Arm'+k,[d*.045,-.02-.066*i,0],[.38-.05*u,.082,.37-.035*u],i%2?iron:silver,rank);B('Arm'+k,[d*(.22-.024*u),-.027-.066*i,0],[.035,.075,.31-.025*u],gold,rank)}
 for(let i=0;i<3;i++){let u=i/2;B('Arm'+k,[d*(.15+.04*u),.065+.07*u,0],[.105-.025*u,.10,.28-.05*u],gold,[3,3])}
 oval('Elbow'+k,[0,-.15,0],[.117,.23,.118],7,9,(x,y,d)=>d>0?iron:dark);
 for(let i=0;i<3;i++){B('Elbow'+k,[0,-.05-.115*i,.116],[.20-.025*i,.049,.036],gold,[2,3]);B('Elbow'+k,[0,-.05-.115*i,-.105],[.18,.032,.025],silver,[2,3])}
 B('Hand'+k,[0,0,0],[.17,.145,.16],leather);for(let i=0;i<4;i++)B('Hand'+k,[(i-1.5)*.036,-.055,.025],[.034,.066,.122],skin);B('Hand'+k,[d*.071,.017,.028],[.055,.074,.09],skin);
 J('Hip'+k,'Root',[d*.185,.97,0]);J('Knee'+k,'Hip'+k,[0,-.45,0]);J('Foot'+k,'Knee'+k,[0,-.43,0]);
 oval('Hip'+k,[0,-.16,0],[.147,.27,.15],7,9,dark);oval('Knee'+k,[0,-.17,0],[.119,.25,.12],7,9,leather);
 for(let i=0;i<5;i++){let u=i/4;B('Knee'+k,[0,-.02-.078*i,.113],[.22-.035*u,.083,.06],i%2?iron:silver,[2,3]);B('Knee'+k,[0,-.052-.078*i,.151],[.20-.035*u,.021,.022],gold,[2,3])}
 B('Knee'+k,[0,.02,.146],[.24,.18,.07],gold,[3,3]);B('Knee'+k,[0,.02,.19],[.15,.095,.035],iron,[3,3]);
 for(let i=0;i<5;i++){let u=i/4;B('Foot'+k,[0,-.028,.012+.043*i],[.23-.035*u,.12-.055*u,.089],leather)}B('Foot'+k,[0,-.083,.095],[.25,.04,.32],dark);B('Foot'+k,[0,-.018,.217],[.20,.072,.076],silver,[2,3]);
}
for(let i=0;i<6;i++){let n='Cape'+i;J(n,i?'Cape'+(i-1):'Body',i?[0,-.15,-.025]:[0,.49,-.22]);for(let rank=2;rank<=3;rank++){if(rank===2&&i>3)continue;let w=(rank===3?.67:.47)+i*.055;for(let k=0;k<9;k++){let x=(k-4)*w/8,z=-.025-.036*Math.cos(k*pi/4);B(n,[x,-.075,z],[w/8+.016,.163,.052],k%2?burg:shadow,[rank,rank]);if(k===0||k===8||i===(rank===2?3:5))B(n,[x,-.075,z-.034],[k===0||k===8?.032:w/8+.014,i===(rank===2?3:5)?.03:.163,.018],gold,[rank,rank])}}}
J('Sword','HandR',[0,0,0]);
B('Sword',[0,0,-.115],[.105,.105,.36],leather);for(let i=0;i<7;i++)B('Sword',[0,0,-.26+i*.046],[.119,.119,.021],i%2?dark:gold);
B('Sword',[0,0,-.326],[.17,.14,.12],gold);B('Sword',[0,0,.135],[.49,.12,.11],gold);
for(let d of [-1,1])for(let i=0;i<4;i++){let u=i/3;B('Sword',[d*(.16+.044*i),0,.14+.052*u],[.075,.11,.08],i%2?gold:silver,[2,3])}
for(let rank=1;rank<=3;rank++){let len=1.30+.09*(rank-1),wide=.24+.05*(rank-1);for(let i=0;i<24;i++){let u=i/23,z=.21+u*len,w=wide*(u>.83?Math.max(.07,(1-u)/.17):1-.14*u);B('Sword',[0,0,z],[w,.073,.064],iron,[rank,rank]);for(let d of [-1,1]){B('Sword',[d*w*.41,0,z],[w*.20,.042,.065],silver,[rank,rank]);B('Sword',[d*w*.48,0,z],[.018,.022,.065],'#dae4e6',[rank,rank]);if(rank>=2&&i>1&&i<21&&i%3!==0)B('Sword',[d*.033,.045,z],[.024,.016,.045],rank===3?amber:gold,[rank,rank],rank===3?.26:0)}}}
B('Sword',[0,.07,.20],[.115,.045,.16],gold,[2,3]);B('Sword',[0,.10,.20],[.059,.024,.075],'#b72839',[3,3],.20);
const data={name:'Іван-царевич',no:32,price:3,role:'melee',class:'Воїн / Мечник',origin:'Царський двір',hp:[850,1530,2754],atk:[65,117,211],range:1,as:.85,move:2,mana:100,colors:[burg,iron,gold,silver,hair],q:'Царський меч',qt:'Широкий силовий удар по ворогах перед собою. ★2: тимчасово посилює ATK; ★3: критичні удари під час посилення.',p:'Розмах',pt:'Частка фізичної шкоди автоатаки по сусідах цілі; зі зростанням рангу збільшуються частка та зона.',e2:'Повні наплічники, броня, коротка мантія та посилений меч.',e3:'Корона, довга золотооблямована мантія, рунічний меч та критичні удари в стані посилення.',notes:'TSAREVICH_V5 · Sven · авторські ключові пози, повний перенос ваги, різні траєкторії, процедурний шейдер леза, детальне обличчя та кіраса. Числа стенду попередні; QA pending.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#30282a"/><text x="320" y="180" text-anchor="middle" fill="#e2d7c3" font-size="36">Іван-царевич</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.4.0',name:data.name,archetype:'Sven',deathEffect:'voxel_fracture_v1',qaPending:true,skills:{q:{id:'royal_sword',target:'cone',preview:true},p:{id:'cleave',trigger:'attack_hit',preview:true}}}};
const durations={idle:3,walk:1,attack:1.55,cast:3.85,hit:.56,stun:1.4,knock:.95,jump:1.1,victory:2.5,death:2},D=()=>durations[clip]||1.2,V=()=>((attackIndex||0)%4+4)%4,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?3.5:training.preset==='near'?1.35:1.55;
const names=['ГОРИЗОНТАЛЬНИЙ УДАР','ДІАГОНАЛЬНИЙ УДАР','РУБАННЯ ЗГОРИ','ЗВОРОТНИЙ РОЗМАХ'];
// Each phrase has independently authored windup, contact and follow-through.
const axes=[
 [[0,.65,.38,0,0,0,0,0,0,0,0,0],[.18,1.08,.38,.15,.04,-.09,35,-9,-.055,.10,-.07,-8],[.33,1.68,.16,.25,.07,-.12,53,-13,-.11,.12,-.10,-13],[.49,0,-.07,0,.01,.17,0,11,-.08,-.03,.15,4],[.65,-1.47,-.18,-.21,-.07,.07,-53,13,-.10,-.16,.19,14],[.80,-.98,.12,-.10,0,.02,-25,4,-.04,-.06,.08,4],[1,.65,.38,0,0,0,0,0,0,0,0,0]],
 [[0,.65,.38,0,0,0,0,0,0,0,0,0],[.17,-.55,.65,-.10,.10,-.04,-22,-5,-.05,-.08,-.04,7],[.32,-1.15,1.03,-.19,.27,-.08,-43,-15,-.09,-.13,-.11,14],[.49,0,-.10,0,.02,.17,0,13,-.10,.02,.17,-4],[.64,1.45,-.58,.22,-.13,.02,49,21,-.14,.14,.21,-15],[.81,.85,-.13,.10,-.05,0,25,7,-.06,.05,.08,-6],[1,.65,.38,0,0,0,0,0,0,0,0,0]],
 [[0,.65,.38,0,0,0,0,0,0,0,0,0],[.18,.40,1.05,.06,.25,-.06,17,-15,-.06,.04,-.06,-3],[.33,.16,1.57,.02,.40,-.12,10,-23,-.13,.03,-.12,-4],[.49,0,-.16,0,.00,.21,0,22,-.14,0,.21,0],[.63,-.17,-.51,-.04,-.14,.08,-8,26,-.17,-.03,.24,4],[.79,.15,.05,0,-.05,.02,3,7,-.05,0,.08,0],[1,.65,.38,0,0,0,0,0,0,0,0,0]],
 [[0,.65,.38,0,0,0,0,0,0,0,0,0],[.18,-.85,-.24,-.16,-.09,-.08,-32,7,-.10,-.09,-.05,8],[.33,-1.69,-.32,-.24,-.10,-.09,-56,11,-.15,-.15,-.09,15],[.49,0,-.05,0,.01,.18,0,6,-.10,.04,.16,-2],[.65,1.52,.62,.20,.17,.04,52,-9,-.08,.13,.16,-14],[.81,1.10,.52,.09,.08,.01,24,-4,-.03,.05,.07,-4],[1,.65,.38,0,0,0,0,0,0,0,0,0]]
];
function keys(u,frames){let n=frames.findIndex(f=>f[0]>=u);if(n<=0)return frames[n===0?0:frames.length-1].slice(1);let a=frames[n-1],b=frames[n],k=S((u-a[0])/(b[0]-a[0]));return a.slice(1).map((v,i)=>v+(b[i+1]-v)*k)}
function basis(p,z,yHint){z=norm(z);let y=norm(sub(yHint,mul(z,dot(yHint,z))));if(Math.hypot(...y)<.01)y=norm(sub([1,0,0],mul(z,z[0])));let x=norm(cross(y,z));y=norm(cross(z,x));return [...x,0,...y,0,...z,0,...p,1]}
function ik(o,target,a,b,pole){let ax=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.002,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(ax,dot(pole,ax)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l))}}
const phase=(u,v,q=false)=>{let [angle,elevation,hx,hy,hz,yaw,lean,bob,shift,travel,roll]=keys(u,axes[v]);let load=S((u-.04)/.28)*(1-S((u-.33)/.15)),drive=S((u-.33)/.16)*(1-S((u-.66)/.26)),active=S(u/.17)*(1-S((u-.80)/.20));if(q){yaw*=1.17;roll*=1.12;bob-=.035*load;travel+=.05*drive;hx*=1.10}return{angle,elevation,hx,hy,hz,yaw,lean,bob,shift,travel,roll,load,drive,active}};
function action(t,A){if(A==='attack')return {u:C(t/durations.attack),v:V(),q:false};if(A==='cast'&&t<1.6)return {u:C(t/1.6),v:0,q:true};if(A==='cast'&&star>=2&&t>=1.88&&t<=3.35)return {u:C((t-1.88)/1.47),v:1,q:false};return null}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?durations.idle:D())),a=u*tau,act=action(t,A),m=act?phase(act.u,act.v,act.q):null,P=viewer.pose,I=viewer.jidx,W=viewer.W;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}const rot=(n,x,y,z)=>P[I[n]].r=[x,y,z];
 let yaw=m?m.yaw:A==='walk'?9*Math.sin(a):2*Math.sin(a),lean=m?m.lean:A==='walk'?7:1.5*Math.sin(a),bob=m?m.bob:.012*Math.sin(a),z=m?m.travel:0,x=m?m.shift:A==='walk'?.032*Math.sin(a):0,roll=m?m.roll:A==='walk'?3*Math.sin(a):1.2*Math.sin(a);
 if(A==='hit'||A==='knock'){let k=Math.sin(pi*u);lean=-22*k;z=-.23*k;roll=12*k;bob=-.08*k}if(A==='stun'){yaw=10*Math.sin(a);lean=8*Math.sin(2*a);roll=7*Math.sin(a)}if(A==='jump'||A==='victory'){bob=.27*Math.sin(pi*u);lean=-8*Math.sin(pi*u)}
 if(A==='walk')bob=-.055+.025*Math.cos(2*a);
 P[I.Root].t=[x,bob,z];rot('Body',lean,yaw,roll);rot('Head',-lean*.72+(m?-5*m.load+4*m.drive:0),-yaw*.83, -roll*.62);
 for(let i=0;i<6;i++){let delay=m?phase(Math.max(0,act.u-.045*(i+1)),act.v,act.q):null;rot('Cape'+i,7+3*Math.sin(a-i*.57)+(m?delay.drive*16+delay.load*5:A==='walk'?9:0),3*Math.sin(a-i*.4)-(delay?delay.yaw*.21:yaw*.15),delay?-delay.roll*.20:0)}
 if(A==='death'){rot('Root',0,0,-65*S(u*3));viewer._fk(0);return}viewer._fk(0);
 let bm=W[I.Body],oL=vfxPoint(bm,-.40,.40,0),oR=vfxPoint(bm,.40,.40,0),center=vfxPoint(bm,0,.07,.45),guard=norm([.65,.38,.63]),dir=guard;
 if(m){let e=m.elevation;dir=norm([Math.sin(m.angle)*Math.cos(e),Math.sin(e),Math.cos(m.angle)*Math.cos(e)]);center=add(center,[m.hx,m.hy,m.hz]);}
 else if(A==='walk'){center=add(center,[.04*Math.sin(a),.04*Math.cos(2*a),-.06]);dir=norm([.72+.05*Math.sin(a),.34+.08*Math.cos(a),.58])}
 else if(A==='hit'||A==='knock'){center=add(center,[.09*Math.sin(pi*u),.09*Math.sin(pi*u),-.12*Math.sin(pi*u)])}
 // V5: bounded analytic IK, no candidate search and no discontinuous elbow selection.
 const len=1.51+.09*(star-1),front=bm.slice(8,11),up=bm.slice(4,7),right=bm.slice(0,3);
 const inv=p=>{let q=sub(p,[bm[12],bm[13],bm[14]]);return [dot(q,right),dot(q,up),dot(q,front)]};
 let local=inv(center);
 // Keep the shared hilt clear of chest and collar, with a continuous outward offset.
 local[2]=Math.max(local[2],0.54+.14*Math.abs(local[0]));
 center=vfxPoint(bm,...local);
 function floorSafe(p,v){let y=Math.min(.99,Math.max(v[1],(.22-p[1])/len));if(y===v[1])return v;let h=Math.sqrt(Math.max(0,1-y*y)),xz=norm([v[0],0,v[2]]);return [xz[0]*h,y,xz[2]*h]}
 // Project both wrist targets into their reachable spheres; fixed iteration budget.
 for(let j=0;j<12;j++){dir=floorSafe(center,dir);let l=add(center,mul(dir,-.21)),dl=Math.hypot(...sub(l,oL)),dr=Math.hypot(...sub(center,oR));if(dl<=.843&&dr<=.843)break;if(dl>.843)center=add(center,mul(norm(sub(oL,l)),(dl-.843)*.8));if(dr>.843)center=add(center,mul(norm(sub(oR,center)),(dr-.843)*.8))}
 dir=floorSafe(center,dir);
 const sword=basis(center,dir,[0,1,0]);
 for(let k of ['L','R']){let sign=k==='L'?-1:1,o=k==='L'?oL:oR,target=add(center,mul(dir,k==='L'?-.21:0));
 // The pole stays on its anatomical side and follows the shoulder frame.
 let pole=add(add(mul(right,sign*1.05),mul(up,-1)),mul(front,0.38));
 let arm=ik(o,target,.44,.41,pole);
 W[I['Arm'+k]]=mvTRS(o,mvSwing([0,-1,0],norm(sub(arm.mid,o))));W[I['Elbow'+k]]=mvTRS(arm.mid,mvSwing([0,-1,0],norm(sub(arm.end,arm.mid))));W[I['Hand'+k]]=basis(arm.end,dir,[0,1,0]);}W[I.Sword]=sword;
 for(let k of ['L','R']){let d=k==='L'?-1:1,hip=vfxPoint(W[I.Root],d*.185,.97,0),f=(u+(d<0?0:.5))%1,swing=f>.58,step=swing?S((f-.58)/.42):f/.58,foot=[d*.22,.104,d*.045],turn=d*5;
 if(A==='walk'){foot[2]=swing?-.24+.48*step:.24-.48*step;foot[1]+=(swing?.13*Math.sin(pi*step):0);turn+=swing?12*Math.sin(pi*step):0}
 if(m){let v=act.v,lead=v===1||v===3?-1:1,uu=act.u;if(d===lead){let out=S((uu-.10)/.22),back=S((uu-.73)/.23),w=out*(1-back);foot[2]+=(v===2?.32:.25)*w;foot[0]+=d*.115*w;foot[1]+=.09*(Math.sin(pi*out)+Math.sin(pi*back));turn+=d*(v===3?30:18)*w}else{let p=S((uu-.20)/.17)*(1-S((uu-.71)/.22));foot[0]+=d*.06*p;turn+=m.yaw*.42;foot[2]-=.05*p}}
 if(A==='jump'||A==='victory')foot[1]+=bob;
 let leg=ik(hip,foot,.45,.43,[0,0,1]);W[I['Hip'+k]]=mvTRS(hip,mvSwing([0,-1,0],norm(sub(leg.mid,hip))));W[I['Knee'+k]]=mvTRS(leg.mid,mvSwing([0,-1,0],norm(sub(leg.end,leg.mid))));W[I['Foot'+k]]=mvTRS(leg.end,mvQeuler(0,turn,0))}
 if(!['jump','victory'].includes(A)){let floor=Math.min(...['L','R'].map(k=>W[I['Foot'+k]][13]-.103));if(Number.isFinite(floor))for(let w of W)w[13]-=floor;}
}
const cache=new Map();function blade(t){let key=[star,clip,V(),Math.round(t*120)].join('/');if(cache.has(key))return cache.get(key);let W=viewer.W,P=viewer.pose,m;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(Math.max(0,t));m=viewer.W[viewer.jidx.Sword].slice()}finally{viewer.W=W;viewer.pose=P}if(cache.size>1200)cache.clear();cache.set(key,m);return m}
const length=()=>1.51+.09*(star-1),tip=t=>vfxPoint(blade(t),0,0,length()),targets=()=>[{i:0,p:[0,.95,dist()]},{i:1,p:[-.65,.95,dist()+.18]},{i:2,p:[.65,.95,dist()+.18]}];
const hitCache=new Map();function contact(target,start,end){let key=[star,clip,V(),target.i,dist(),start,end].join('/');if(hitCache.has(key))return hitCache.get(key);let found=null;for(let t=start;t<=end&&!found;t+=1/120){let m=blade(t);for(let z=.26;z<=length();z+=.045){let p=vfxPoint(m,0,0,z);if(Math.hypot(p[0]-target.p[0],Math.max(0,Math.abs(p[1]-target.p[1])-.37),p[2]-target.p[2])<.27){found={time:t,point:target.p,i:target.i};break}}}if(hitCache.size>100)hitCache.clear();hitCache.set(key,found);return found}
function events(){if(clip!=='attack'&&clip!=='cast')return [];if(clip==='attack'&&!training.enabled)return [];let ts=targets(),out=[],base=data.atk[star-1],cleave=[.35,.50,.65][star-1],radius=[.82,.92,1.15][star-1];
 function normal(start,end,buffed){let h=contact(ts[0],start,end);if(!h)return;let crit=buffed&&star===3,amount=Math.round(base*(buffed?1.35:1)*(crit?1.65:1));out.push({...h,type:'hit',amount,crit});for(let e of ts.slice(1))if(Math.hypot(e.p[0],e.p[2]-ts[0].p[2])<=radius)out.push({type:'cleave',time:h.time,point:e.p,i:e.i,amount:Math.round(amount*cleave)})}
 if(clip==='attack')normal(.48,1.10,false);else{for(let target of ts){let h=contact(target,.50,1.16);if(h)out.push({...h,type:'q',amount:Math.round(base*1.6)})}if(star>=2)normal(2.36,2.95,true)}return out}
const buff=t=>clip==='cast'&&star>=2&&t>=1.08&&t<3.48;
function scene(){if(clip==='death'||!training.enabled&&clip!=='cast')return [];let out=[],ev=events(),box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});for(let e of targets()){let [x,y,z]=e.p,hits=ev.filter(h=>h.i===e.i&&h.time<=clock),age=hits.length?clock-hits.at(-1).time:9,recoil=age<.20?.09*Math.sin(pi*age/.2):0,f=Math.max(0,1-hits.reduce((s,h)=>s+h.amount,0)/800);box([x,.055,z],[.42,.11,.44],dark);box([x,.44,z],[.13,.68,.15],leather);box([x,.92,z+recoil],[.40,.53,.30],age<.15?'#d79b71':'#957963');box([x,1.32,z+recoil],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([x+d*.30,.92,z+recoil],[.18,.39,.22],'#81634e');box([x,1.57,z],[.48,.06,.06],dark);if(f>0)box([x-.22+.22*f,1.575,z+.032],[.44*f,.035,.032],'#b75756')}return out}
// V3: steel-blue normal slashes, warm royal Q, event-bound cleave and critical impacts.
const attackPal=[['#495c75','#b6d3e2','#f8fbff'],['#64728d','#c9e6ef','#fff9ec'],['#80737a','#e8d5af','#fff6da'],['#585c7d','#c2d5ee','#fff5e0']];
const royal=['#9c402c','#ffb54d','#fff3bf'];
function trailState(t){let a=action(t,clip);if(!a)return null;let u=a.u,alpha=S((u-.33)/.07)*(1-S((u-.67)/.17));return {a,alpha,pal:a.q||buff(t)?royal:attackPal[a.v],start:clip==='attack'?0:a.q?0:1.88,span:a.q?.34:[.22,.25,.19,.29][a.v]}}
window.forgeVfxV2.register(H,f=>{const {t,clip,star,small,joint,ribbon,glow,ground}=f;if(!['attack','cast'].includes(clip))return;let used=0,limit=small?26:48;
 const R=(p,w,c,a,sm=false)=>{if(a>.008&&used<limit&&p.every(q=>q&&q.every(Number.isFinite))){used++;ribbon(p,w,c,a,sm)}},G=(p,r,c,a)=>{if(a>.008&&used<limit&&p&&p.every(Number.isFinite)){used++;glow(p,r,c,a)}},F=(p,x,z,c,a)=>{if(a>.008&&used<limit){used++;ground(p,x,z,c,a)}};
 const tr=trailState(t),es=events();
 // The strongest hit and its cleave are rendered before secondary trails.
 for(let e of es){let age=t-e.time;if(age<0||age>.48)continue;let a=(1-age/.48)**1.5,p=e.point,c=e.type==='q'||e.crit?royal:attackPal[V()],pow=e.crit?1.38:e.type==='q'?1.16:e.type==='cleave'?.7:1;G(p,.34*pow,c[1],.72*a);G(p,.13*pow,c[2],.96*Math.exp(-age*15));let n=small?2:5;
 for(let i=0;i<n;i++){let ang=i*2.39996+.31*V(),speed=.75+.32*(i%3);const pt=k=>{let q=Math.max(0,age-.065*k);return [p[0]+Math.cos(ang)*speed*q,Math.max(.055,p[1]+(.9+.15*i)*q-3*q*q),p[2]+Math.sin(ang)*speed*q]};R(path(pt,8),.024*pow*a,c[2],.88*a)}
 if(e.type==='cleave'){let o=targets()[0].p,pts=path(k=>[o[0]+(p[0]-o[0])*k,.92+.21*Math.sin(pi*k),o[2]+(p[2]-o[2])*k],20);R(pts,.16,c[0],a*.30);R(pts,.046,c[2],a*.87)}
 else{let ang=e.crit?.8:tr?.a.v===2?1.3:.24;R(path(k=>[p[0]+(k-.5)*.72*Math.cos(ang),p[1]+(k-.5)*.72*Math.sin(ang),p[2]-.035],12),.065*pow,c[2],a*.91);F([p[0],.045,p[2]],.20+age*.72,.16+age*.49,c[0],.23*a)}
 }
 if(tr){let {a,alpha,pal,start,span}=tr,u=a.u,w=(a.q?.34:[.18,.21,.23,.26][a.v])*(1+.09*(star-1));if(alpha>.01){let points=path(k=>tip(Math.max(start,t-span*(1-k))),small?13:27);R(points,w*1.4,pal[0],alpha*.40,true);R(points,w*.44,pal[1],alpha*.85);R(points,w*.12,pal[2],alpha*.96);let inner=path(k=>vfxPoint(blade(Math.max(start,t-span*(1-k))),0,0,length()*.54),small?11:23);R(inner,w*.42,pal[1],alpha*.40);G(tip(t),w*.62,pal[2],alpha*.56);
 if(a.q){let o=joint('Root',0,.08,0),age=Math.max(0,u-.45),spread=.9+age*2.1;F([o[0],.045,o[2]+.58+age*.9],spread,.32+age*.5,royal[0],alpha*.21);for(let d of [-1,1])R(path(k=>[o[0]+d*(.1+k*spread),.085+.06*Math.sin(pi*k),o[2]+.72+k*.34],16),.14,royal[1],alpha*.42,true)}
 }
 if(u<.36&&a.q){let k=S(u/.20)*(1-S((u-.30)/.06)),p=joint('Sword',0,0,.48),q=joint('Sword',0,0,length());G(p,.28,royal[1],.63*k);R([p,q],.092,royal[1],.72*k);for(let j=0;j<star;j++)R(path(v=>{let p2=mix(p,q,v),h=v*tau*2-t*8+j*tau/star;return[p2[0]+.10*Math.cos(h),p2[1]+.10*Math.sin(h),p2[2]]},18),.025,royal[2],k*.70)}
 if(u>.13&&u<.37){let k=S((u-.13)/.08)*(1-S((u-.30)/.07)),p=joint(a.v===1||a.v===3?'FootL':'FootR',0,-.06,.08);if(p)F([p[0],.044,p[2]],.22,.26,'#846c54',k*.24)}
 }
 if(buff(t)){let a=S((t-1.08)/.12)*(1-S((t-3.30)/.18)),p=joint('Sword',0,0,.25),q=joint('Sword',0,0,length());R([p,q],.078,royal[1],.72*a);R([p,q],.025,royal[2],.92*a);G(joint('Body',0,.32,.28),.25,royal[1],.27*a);for(let j=0;j<star-1;j++)R(path(k=>{let v=mix(p,q,k),h=k*tau*2-t*7+j*pi;return[v[0]+.065*Math.cos(h),v[1]+.065*Math.sin(h),v[2]]},19),.021,royal[2],.58*a)}
});
// Native Three.js procedural swept-blade surface. UVs follow historical weapon motion,
// not a camera-facing ring. Pooled meshes and material uniforms; no per-frame GPU allocation.
let fxKit=null;
const vs='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const fs='varying vec2 vUV;uniform float tm;uniform float strength;uniform float rank;uniform vec3 tint;uniform vec3 core;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}void main(){float age=vUV.x,r=vUV.y;float wave=n(vec2(age*13.-tm*3.,r*9.+tm*2.));float edge=exp(-pow((r-.91+.035*wave)/.075,2.));float veil=pow(sin(3.14159*clamp(r,0.,1.)),.75);float cut=pow(age,1.5)*smoothstep(.0,.13,age);float streak=pow(max(0.,.5+.5*sin(r*34.+age*15.-tm*5.+wave*3.)),6.);float alpha=strength*cut*(.38*veil+.74*edge+.20*streak*veil)*(0.72+.28*wave);vec3 c=mix(tint,core,clamp(edge*.85+streak*.32+rank*.04,0.,1.));gl_FragColor=vec4(c,clamp(alpha,0.,.96));}';
function disposeFX(){if(fxKit){fxKit.mesh.removeFromParent();fxKit.geometry.dispose();fxKit.material.dispose();fxKit=null}}
function nativeTrail(T,scene){if(id!==H||clip==='death'){disposeFX();return}let tr=trailState(clock);if(!tr||tr.alpha<.01){if(fxKit)fxKit.mesh.visible=false;return}
 if(!fxKit||fxKit.scene!==scene){disposeFX();let geometry=new T.BufferGeometry(),N=28,pos=new Float32Array(N*2*3),uv=new Float32Array(N*2*2),idx=[];for(let i=0;i<N;i++){uv[i*4]=uv[i*4+2]=i/(N-1);uv[i*4+1]=0;uv[i*4+3]=1;if(i<N-1){let j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}}geometry.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.setIndex(idx);let material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,uniforms:{tm:{value:0},strength:{value:0},rank:{value:1},tint:{value:new T.Color()},core:{value:new T.Color()}}});let mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=8;scene.add(mesh);fxKit={scene,geometry,material,mesh,pos,N}}
 let {a,alpha,pal,start,span}=tr,{geometry,material,mesh,pos,N}=fxKit;mesh.visible=true;let len=length();
 for(let i=0;i<N;i++){let u=i/(N-1),t=Math.max(start,clock-span*(1-u)),m=blade(t),inner=vfxPoint(m,0,0,len*(a.q?.24:.42)),outer=vfxPoint(m,0,0,len+.035);for(let j=0;j<3;j++){pos[i*6+j]=inner[j];pos[i*6+j+3]=outer[j]}pos[i*6+1]=Math.max(.045,pos[i*6+1]);pos[i*6+4]=Math.max(.045,pos[i*6+4])}
 geometry.attributes.position.needsUpdate=true;let u=material.uniforms;u.tm.value=clock;u.strength.value=alpha*(a.q?.90:.72);u.rank.value=star;u.tint.value.set(pal[1]);u.core.value.set(pal[2]);
}
const prevNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){prevNative?.(T,scene,camera,renderer);try{nativeTrail(T,scene)}catch(e){if(fxKit)fxKit.mesh.visible=false;console.warn('Tsarevich native trail',e)}};
const oldU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return oldU.call(this,dt)};
const oldP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldP(t)};const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};const oldE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oldE(dt)};
const oldC=trainingContact;trainingContact=function(){if(id!==H)return oldC();let e=events().find(e=>e.i===0);return training.contact=e?{type:'hit',time:e.time,point:e.point,preview:true}:null};
const oldS=syncTraining;syncTraining=function(){if(id!==H)return oldS();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let ev=events().filter(e=>e.time<=clock);el.textContent=(clip==='cast'?'ЦАРСЬКИЙ МЕЧ':clip==='attack'?names[V()]:'ІВАН-ЦАРЕВИЧ')+(buff(clock)?' · ATK ↑':'')+(ev.some(e=>e.crit)?' · CRIT':'')+(ev.length?' · '+ev.length+' влучань / '+ev.reduce((s,e)=>s+e.amount,0)+' шкоди':'');el.style.color=amber;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.19,training.enabled||clip==='cast'?Math.min(dist(),2.1)*.25:0];viewer.dist=(clip==='cast'?6.4:5.7)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="tsarevich"] .avatar');if(a)a.textContent='ІЦ'};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.tsarevichQA={model:MODELS[H],pose,blade,events,targets,contact,scene,buff,duration:D,variant:V,phase,trailState,shader:{vertex:vs,fragment:fs}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

;(function installVernyhora(){
'use strict';
const H='vernyhora';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},bell=(u,a,b,c)=>S((u-a)/(b-a))*(1-S((u-b)/(c-b))),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),path=(fn,n=20)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const rock=['#343a38','#515852','#6b7166','#85877a','#a29c86'],vein='#c9a576',gold='#ffd59b',dust='#9b8872',core='#fff0c4',beard=['#5f5c52','#8d887a','#c1bba8'],cloth='#514236';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function stone(j,c,r,nx,ny,seed,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,u=1-(xx/r[0])**2-(yy/r[1])**2+.07*Math.sin(x*5.31+y*3.19+seed);if(u<.06)continue;let z=r[2]*Math.sqrt(Math.min(1.05,u)),h=Math.sin(x*19.1+y*11.7+seed*3.2);for(let d of [-1,1]){let k=Math.max(0,Math.min(4,Math.floor(2.1+1.15*h+yy/r[1]*.6+d*.25)));B(j,[c[0]+xx,c[1]+yy,c[2]+d*z*.48],[dx*.98,dy*.97,z+.014],rock[k],st)}}}
function seam(j,pts,w,st=[1,3],em=.12){for(let i=0;i<pts.length;i++){let p=pts[i];B(j,p,[w,w*.86,.019],vein,st,em);if(i%3===0)B(j,[p[0],p[1],p[2]+.012],[w*.45,w*.48,.012],gold,st,em*.8)}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.83,0]);J('Head','Body',[0,.66,.045]);
stone('Body',[0,.22,0],[.45,.42,.29],10,10,2);stone('Body',[0,-.08,-.015],[.31,.20,.25],7,5,7);
for(let d of [-1,1]){
 stone('Body',[d*.20,.33,.15],[.235,.22,.21],6,5,5+d);stone('Body',[d*.23,.30,-.18],[.20,.26,.12],5,6,9+d);
 seam('Body',path(k=>[d*(.06+.19*k+.025*Math.sin(k*17)),.48-.37*k,.31+.025*Math.sin(pi*k)],12),.030,[2,3],.22);
 stone('Body',[d*.30,.47,-.15],[.18,.15,.22],5,4,19+d,[2,3]);stone('Body',[d*.32,.56,-.11],[.16,.22,.17],4,6,13+d,[3,3]);
 for(let i=0;i<5;i++){B('Body',[d*(.12+i*.045),-.15-i*.024,.245],[.073,.28-i*.018,.047],i%2?cloth:'#695744');B('Body',[d*(.13+i*.045),-.035,.276],[.076,.054,.042],'#806b50')}
}
B('Body',[0,-.06,.286],[.60,.085,.075],cloth);B('Body',[0,-.06,.337],[.15,.12,.045],'#ae9270');B('Body',[0,-.06,.364],[.075,.064,.016],rock[1]);B('Body',[0,-.28,.27],[.18,.35,.055],cloth);
for(let i=0;i<6;i++)B('Body',[(i-2.5)*.032,-.40+.017*Math.abs(i-2.5),.30],[.034,.035,.025],'#947b5a');
stone('Head',[0,.025,0],[.25,.25,.23],8,8,11);
for(let d of [-1,1]){
 stone('Head',[d*.12,-.11,.095],[.13,.14,.15],5,5,7+d);
 B('Head',[d*.104,.065,.205],[.137,.076,.065],rock[0]);B('Head',[d*.105,.064,.243],[.095,.035,.018],gold,[1,3],.65);B('Head',[d*.10,.063,.254],[.037,.018,.009],core,[1,3],.85);
 for(let i=0;i<5;i++)B('Head',[d*(.048+i*.028),.117+.012*i,.205-.006*i],[.053,.052,.065],beard[1+i%2]);
 stone('Head',[d*.21,.025,-.03],[.067,.14,.105],3,4,8+d);
 for(let i=0;i<5;i++)for(let k=0;k<4;k++){let u=k/3;B('Head',[d*(.15+.016*i-.02*u),.22-.065*i-.10*u,-.08-.032*u],[.073,.078,.115],beard[(i+k)%3])}
 for(let i=0;i<5;i++)B('Head',[d*(.035+i*.030),-.083-.020*i,.281-.012*i],[.043,.056,.058],beard[(i+1)%3]);
}
stone('Head',[0,-.017,.19],[.075,.10,.10],4,5,8);B('Head',[0,-.115,.245],[.12,.025,.042],rock[0]);
for(let i=0;i<9;i++){let x=(i-4)*.036;for(let k=0;k<5;k++){let u=k/4;B('Head',[x*(1-.48*u),-.13-.055*k+.015*Math.abs(i-4),.26-.034*u],[.048-.015*u,.065,.07],beard[(i+2*k)%3]);}}
for(let i=0;i<8;i++)for(let k=0;k<3;k++)B('Head',[(i-3.5)*.055+.045*k,.22+.025*Math.sin(i)-.012*k,.09-.11*k],[.071,.068,.12],beard[(i+k)%3]);
stone('Head',[0,.18,-.14],[.15,.095,.13],5,3,33,[2,3]);
for(let d of [-1,1]){
 let k=d<0?'L':'R';
 J('Arm'+k,'Body',[d*.445,.40,0]);J('Elbow'+k,'Arm'+k,[0,-.43,0]);J('Hand'+k,'Elbow'+k,[0,-.39,0]);
 stone('Arm'+k,[d*.025,-.075,0],[.235,.25,.235],7,7,10+d);stone('Arm'+k,[0,-.275,0],[.155,.17,.16],5,5,13+d);stone('Elbow'+k,[0,-.16,.01],[.23,.245,.21],7,7,16+d);stone('Hand'+k,[0,-.025,.04],[.245,.19,.22],7,6,20+d);
 for(let i=0;i<4;i++)stone('Hand'+k,[(i-1.5)*.11,-.12,.145],[.062,.10,.10],3,4,33+i+d);
 stone('Hand'+k,[d*.205,-.015,.145],[.082,.12,.105],3,4,14+d);stone('Arm'+k,[d*.075,.04,-.05],[.245,.21,.23],6,5,28+d,[2,3]);stone('Elbow'+k,[d*.125,-.16,-.02],[.13,.23,.22],4,6,18+d,[2,3]);stone('Arm'+k,[d*.14,.16,-.075],[.185,.25,.20],5,6,45+d,[3,3]);stone('Arm'+k,[d*.23,.26,-.12],[.095,.14,.11],3,4,51+d,[3,3]);
 J('Hip'+k,'Root',[d*.21,.73,0]);J('Knee'+k,'Hip'+k,[0,-.30,0]);J('Foot'+k,'Knee'+k,[0,-.30,0]);stone('Hip'+k,[0,-.13,0],[.175,.19,.17],5,5,12+d);stone('Knee'+k,[0,-.11,.018],[.16,.19,.16],5,5,30+d);stone('Foot'+k,[0,-.055,.10],[.20,.075,.255],6,4,16+d);
 for(let i=0;i<3;i++)B('Foot'+k,[(i-1)*.12,-.085,.25],[.11,.075,.17],rock[2+i%2]);
 seam('Elbow'+k,path(u=>[d*(.025+.085*Math.sin(u*8)),.035-.35*u,.204+.01*Math.sin(u*8)],11),.027,[3,3],.40);
}
const data={name:'Вернигора',no:33,price:3,role:'melee',class:'Силач / Воїн',origin:'Богатирі',hp:[900,1620,2916],atk:[70,126,227],range:1,as:.75,move:2,mana:100,colors:rock,q:'Гора з плечей',qt:'Жбурляє ворога в скупчення противників та оглушує. ★3 — каменепад у місці падіння.',p:'Кам’яне тіло',pt:'Фізичний опір → посилений опір → частина захисту передається сусідньому союзнику.',e2:'Базальтові наплічники й укріплені кулаки; удар зачіпає сусідів цілі.',e3:'Скельний панцир, мінеральні тріщини та каменепад після кидка.',notes:'VERNYHORA_NATIVE_V2 · stable anatomical hinge / magma flow · Tiny · значення HP/ATK і таймінги попередні, лише стенд. Visual QA pending.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#303936"/><text x="320" y="180" text-anchor="middle" fill="#e2d7c3" font-size="36">Вернигора</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.1.0',name:data.name,archetype:'Tiny',deathEffect:'voxel_fracture_v1',qaPending:true,skills:{q:{id:'mountain_toss',target:'enemy_cluster',preview:true},p:{id:'stone_body',trigger:'physical_hit',preview:true}}}};
const durations={idle:3.2,walk:1.24,attack:1.68,cast:4.2,hit:.72,stun:1.5,knock:1,jump:1.1,victory:2.6,death:2},D=()=>durations[clip]||1.2,V=()=>((attackIndex-1)%4+4)%4,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?3.4:training.preset==='near'?1.0:1.25;
const hitTime=()=>[.83,.88,.94,.98][V()],grab=.74,release=1.42,land=2.16;
// Parallel transport from a fixed anatomical rest plane avoids pole-vector flips.
// No frame history: seeking/replay gives the identical result.
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function ik(o,target,a,b,pole,sign=1){
 let delta=sub(target,o);
 // The arm's upward reach is angled forward, never exactly opposite rest-down.
 if(delta[1]>0){delta[2]=Math.max(delta[2],.20+.50*delta[1]);}
 let ax=norm(delta),len=Math.hypot(...delta);if(len<.001)ax=[0,-1,0];
 let min=Math.sqrt(a*a+b*b+2*a*b*Math.cos(142*pi/180)),max=Math.sqrt(a*a+b*b+2*a*b*Math.cos(12*pi/180)),l=Math.max(min,Math.min(max,len)),along=(a*a-b*b+l*l)/(2*l);
 let q=mvTRS([0,0,0],mvSwing([0,-1,0],ax)),rest=norm([pole[0],0,pole[2]]),p=norm(vfxPoint(q,...rest)),h=Math.sqrt(Math.max(0,a*a-along*along));
 return {mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l)),normal:mul(norm(cross(ax,p)),sign)}
}
function hingeFrame(p,down,normal){let y=mul(norm(down),-1),x=norm(sub(normal,mul(y,dot(normal,y)))),z=norm(cross(x,y));return [...x,0,...y,0,...z,0,...p,1]}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?durations.idle:D())),a=u*tau,P=viewer.pose,I=viewer.jidx,W=viewer.W;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const rot=(n,x,y,z)=>P[I[n]].r=[x,y,z];
 let yaw=0,lean=0,roll=0,bob=.008*Math.sin(a),z=0,x=0;
 let v=V(),wind=0,drive=0,over=0;
 if(A==='walk'){yaw=6*Math.sin(a);roll=3.5*Math.sin(a);lean=6;bob=-.065+.017*Math.cos(a*2);x=.037*Math.sin(a)}
 if(A==='attack'){let side=v===1?-1:1,peak=hitTime()/D();wind=bell(u,.03,.29,peak);drive=bell(u,.29,peak,.79);over=bell(u,peak,.68,.94);yaw=side*(-[23,37,10,26][v]*wind+[24,39,9,28][v]*drive);roll=side*(5*wind-6*drive);lean=-[9,12,17,13][v]*wind+[12,17,25,19][v]*drive;z=-.075*wind+.36*drive+.04*over;bob=-.10*wind-.08*drive;x=side*(-.095*wind+.065*drive)}
 if(A==='cast'){let lift=bell(t,grab,1.21,release+.09),th=bell(t,1.17,release,1.96),crouch=bell(t,.10,grab,1.12);lean=18*crouch-11*lift+22*th;bob=-.18*crouch-.045*th;z=.20*crouch+.23*th;yaw=-6*lift+10*th;roll=3*th}
 if(A==='hit'||A==='knock'){let k=Math.sin(pi*u);lean=-20*k;bob=-.075*k;z=-.16*k;roll=8*k}
 if(A==='stun'){lean=8*Math.sin(2*a);yaw=8*Math.sin(a);roll=9*Math.sin(a)}
 if(A==='jump'||A==='victory'){bob=.21*Math.sin(pi*u);lean=-10*Math.sin(pi*u)}
 P[I.Root].t=[x,bob,z];rot('Body',lean,yaw,roll);rot('Head',-lean*.55,-yaw*.55,-roll*.40);
 if(A==='death'){rot('Root',0,0,-52*S(u*3));viewer._fk(0);return}
 viewer._fk(0);let bm=W[I.Body];
 for(let k of ['L','R']){let d=k==='L'?-1:1,o=vfxPoint(bm,d*.445,.40,0),target=[d*.53,.55,.19];
 if(A==='idle')target[1]+=.019*Math.sin(a+d);
 if(A==='walk')target=[d*.53,.61+.07*Math.sin(a*d),.15+.28*Math.sin(a*d)];
 if(A==='attack'){
   let active=v===3||k===(v===1?'L':'R');
   if(active){let wt=v===0?[d*.70,1.02,.04]:v===1?[d*.87,1.14,.20]:[d*(v===3?.49:.53),1.75,.31];let ct=v===2?[d*.22,1.10,1.13]:v===3?[d*.24,1.03,1.14]:[d*.16,1.14,1.14];target=add(target,add(mul(sub(wt,target),wind),mul(sub(ct,target),drive)));target[0]+=d*.06*over;target[2]+=.08*over}
   else target=add(target,[d*.12*wind,.22*drive,-.16*wind]);
 }
 if(A==='cast'){
  const catchP=[d*.32,1.00,Math.min(dist()-.13,1.10)],raised=[d*.35,1.66,.58],throwP=[d*.37,1.48,1.04];
  if(t<=grab)target=mix(target,catchP,S((t-.12)/(grab-.12)));
  else if(t<=1.19)target=mix(catchP,raised,S((t-grab)/(1.19-grab)));
  else if(t<=release)target=mix(raised,throwP,S((t-1.19)/(release-1.19)));
  else target=mix(throwP,target,S((t-release)/.75));
 }
 if(A==='hit'||A==='knock'){let q=Math.sin(pi*u);target=add(target,[-d*.14*q,.49*q,.18*q])}
 if(A==='victory')target=[d*.55,.66+.95*Math.sin(pi*u),.22];
 let arm=ik(o,target,.43,.39,[d*.38,0,-1]);W[I['Arm'+k]]=hingeFrame(o,sub(arm.mid,o),arm.normal);W[I['Elbow'+k]]=hingeFrame(arm.mid,sub(arm.end,arm.mid),arm.normal);W[I['Hand'+k]]=hingeFrame(arm.end,sub(arm.end,arm.mid),arm.normal);
 let hip=vfxPoint(W[I.Root],d*.21,.73,0),f=(u+(d<0?0:.5))%1,swing=f>.6,q=swing?S((f-.6)/.4):f/.6,foot=[d*.24,.13,0];
 if(A==='walk'){foot[2]=swing?-.21+.42*q:.21-.42*q;foot[1]+=swing?.12*Math.sin(pi*q):0}
 if(A==='attack'){let out=S((u-.08)/.22),back=S((u-.78)/.20),w=out*(1-back);if(d===(v===1?-1:1)){foot[2]+=.23*w;foot[0]+=d*.045*w;foot[1]+=.065*(Math.sin(pi*out)+Math.sin(pi*back))}else foot[0]+=d*.025*w} if(A==='cast'){foot[2]+=d*.065;foot[0]+=d*.065;}
 if(A==='jump'||A==='victory')foot[1]+=Math.max(0,bob);
 let leg=ik(hip,foot,.30,.30,[d*.12,0,1],-1);W[I['Hip'+k]]=hingeFrame(hip,sub(leg.mid,hip),leg.normal);W[I['Knee'+k]]=hingeFrame(leg.mid,sub(leg.end,leg.mid),leg.normal);W[I['Foot'+k]]=mvTRS(leg.end,mvQeuler(0,d*7,0));
 }
 if(A!=='jump'&&A!=='victory'){let floor=Math.min(...['L','R'].map(k=>W[I['Foot'+k]][13]-.13));if(Number.isFinite(floor))for(let w of W)w[13]-=floor}
}
function boxes(x,z,ally=false){let c=ally?'#60958d':'#997b53';return [{c:[x,.09,z],s:[.55,.18,.49],col:'#3e4843',base:true},{c:[x,.48,z],s:[.18,.62,.18],col:'#72583c'},{c:[x,1.05,z],s:[.56,.75,.36],col:c,hit:true},{c:[x,1.61,z],s:[.34,.40,.34],col:ally?'#87b8a5':'#c6a575',hit:true},{c:[x-.36,1.17,z],s:[.26,.17,.23],col:c,hit:true},{c:[x+.36,1.17,z],s:[.26,.17,.23],col:c,hit:true}]}
let cache=null,history=new Map(),historyViewer=null;
function sample(t,keys){if(historyViewer!==viewer){history.clear();historyViewer=viewer}let time=Math.round(t*120)/120,key=[star,clip,V(),dist(),time].join('/');let frame=history.get(key);if(!frame){let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(time);frame=Object.fromEntries(['L','R'].map(k=>[k,vfxPoint(viewer.W[viewer.jidx['Hand'+k]],0,-.10,.10)]))}finally{viewer.W=W;viewer.pose=P}if(history.size>750)history.clear();history.set(key,frame)}return keys.map(k=>frame[k].slice())}
const hands=()=>V()===3?['L','R']:[V()===1?'L':'R'];
function contact(){if(!training.enabled||clip!=='attack')return null;let key=[star,V(),dist()].join('/');if(cache?.viewer===viewer&&cache.key===key)return cache.value;let result=null,bs=boxes(0,dist());for(let i=0;i<29&&!result;i++){let t=hitTime()-.17+i*.012;for(let p of sample(t,hands()))if(overlapDummy(p,[.44,.36,.38],bs)){result={type:'hit',time:t,point:p,preview:true};break}}cache={viewer,key,value:result};return result}
function tossed(t){let z=dist(),goal=z+1.85;if(z>1.55||t<grab)return[0,0,z];if(t<release){let [l,r]=sample(t,['L','R']),m=mix(l,r,.5);let q=S((t-grab)/.16);return[0,Math.max(0,(m[1]-1.05)*q),z+(m[2]-z)*q]}let [l,r]=sample(release,['L','R']),m=mix(l,r,.5),u=C((t-release)/(land-release));return[.20*Math.sin(pi*u),Math.max(0,(m[1]-1.05)*(1-u)+1.08*Math.sin(pi*u)),m[2]+(goal-m[2])*u]}
function events(){if(clip==='attack'){let e=contact();return e?[e,...(star>=2?[{type:'cleave',time:e.time,point:[.78,1,dist()],preview:true}]:[])]:[]}if(clip==='cast'&&dist()<=1.55)return [{type:'grab',time:grab,point:[0,1,dist()],preview:true},{type:'toss_stun',time:land,point:[0,.13,dist()+1.85],preview:true},...(star===3?[2.52,2.94,3.36].map(time=>({type:'rockfall',time,point:[0,.12,dist()+1.85],preview:true})):[])];if(clip==='hit')return [{type:'physical_resist',time:.16,point:[0,1.15,0],preview:true},...(star===3?[{type:'share_guard',time:.16,point:[-1.1,1.03,0],preview:true}]:[])];return[]}
const prevVisual=trainingVisuals;trainingVisuals=function(){if(id!==H)return prevVisual();if(clip==='death'||!training.enabled&&clip!=='cast'&&clip!=='hit')return[];let z=dist(),out=[],ev=events(),q=clip==='cast',p=q?tossed(clock):null,addDummy=(x,zz,lift=0,ally=false,stun=false)=>{for(let b of boxes(x,zz,ally)){if(lift>.01&&b.base)continue;let p=b.c.slice();if(!b.base)p[1]+=lift;out.push({p,s:b.s[0],scale:b.s,col:stun&&b.hit?'#d9b786':b.col,em:stun?.12:0,forgeSolid:true})}};
 if(clip==='hit'){if(star===3)addDummy(-1.1,0,0,true);return out}
 if(q){addDummy(p[0],p[2],p[1],false,dist()<=1.55&&clock>=land&&clock<land+.8);if(dist()<=1.55){addDummy(-.64,z+2.10,0,false,clock>=land&&clock<land+.8);addDummy(.65,z+2.15,0,false,clock>=land&&clock<land+.8)}}else{addDummy(0,z,0,false,ev.length>0&&clock>=ev[0].time&&clock<ev[0].time+.22);if(star>=2)addDummy(.78,z,0,false,ev.length>0&&clock>=ev[0].time&&clock<ev[0].time+.22)}return out};
// Body-bound lava paths: 2-star gold fissures, 3-star flowing magma.
const magmaChannels=[];
function channel(j,rank,w,pts){magmaChannels.push({j,rank,w,pts})}
for(let d of [-1,1]){let k=d<0?'L':'R';
 channel('Body',2,.028,path(u=>[d*(.09+.16*u+.022*Math.sin(u*19)),.47-.30*u,.349+.014*Math.sin(pi*u)],16));
 channel('Body',3,.036,path(u=>[d*(.14+.09*Math.sin(u*7)),.54-.60*u,-.287-.025*Math.sin(pi*u)],18));
 channel('Arm'+k,2,.028,path(u=>[d*(.07+.045*Math.sin(u*13)),.10-.32*u,.234-.065*u],14));
 channel('Elbow'+k,2,.024,path(u=>[d*(.045+.042*Math.sin(u*15)),.035-.36*u,.222-.035*u],16));
 channel('Elbow'+k,3,.037,path(u=>[d*(.13+.036*Math.sin(u*18)),.02-.37*u,-.203+.035*u],16));
 channel('Knee'+k,3,.025,path(u=>[d*.035+.035*Math.sin(u*13),.015-.23*u,.167],14));
}
channel('Body',3,.043,path(u=>[.035*Math.sin(u*17),.43-.29*u,.326+.025*Math.sin(pi*u)],17));
function heatLevel(t){return clip==='cast'? .65+.35*bell(t,.08,release,land+.35):clip==='attack'?.58+.42*bell(t,.12,hitTime(),1.42):.56+.12*Math.sin(t*2.7)}
window.forgeVfxV2.register(H,f=>{
 const {t,clip,star,small,joint,ribbon,glow,ground}=f;
 let count=0,max=small?25:48;const R=(p,w,c,a)=>{if(a>.008&&count++<max&&p.every(q=>q.every(Number.isFinite)))ribbon(p,w,c,a)},G=(p,r,c,a)=>{if(a>.008&&count++<max&&p&&p.every(Number.isFinite))glow(p,r,c,a)},F=(p,x,z,c,a)=>{if(a>.008&&count++<max)ground(p,x,z,c,a)};
 function impact(p,age,big=false){let u=age/(big?.90:.45);if(u<0||u>=1)return;let a=(1-u)**1.4;G(p,.17+.39*u,gold,.75*a);G(p,.085+.12*u,core,.8*a);F([p[0],.047,p[2]],.2+u*(big?1.4:.75),.18+u*(big?1.1:.6),dust,.36*a);if(big){F([p[0],.052,p[2]],.25+u*1.72,.22+u*1.4,star>=2?'#e26a2c':vein,.34*a);G([p[0],.20+u*.36,p[2]],.30+.77*u,dust,.38*a);}for(let j=0;j<(small?3:6);j++){let h=j*2.39996;let rr=.16+u*(big?1.1:.56);R(path(k=>[p[0]+Math.cos(h)*rr*k,Math.max(.055,p[1]+.18*k+.38*Math.sin(pi*k)*u),p[2]+Math.sin(h)*rr*k],9),.035*(1-u*.6),j%2?dust:vein,.75*a);G([p[0]+Math.cos(h)*rr,.10+.3*Math.sin(pi*u),p[2]+Math.sin(h)*rr],.13+.16*u,dust,.25*a)}}
 if(clip==='attack'){for(let e of events())impact(e.point,t-e.time,e.type==='cleave');let h=hitTime(),a=bell(t,h-.32,h-.05,h+.18);if(a>.01)for(let k of hands()){let pts=path(u=>sample(Math.max(0,t-.17*(1-u)),[k])[0],small?8:14);R(pts,.24,dust,.38*a);R(pts,.09,vein,.66*a);G(pts.at(-1),.18,vein,.62*a)}return}
 if(clip==='cast'&&dist()<=1.55){let p=tossed(t);for(let e of events()){if(e.type==='toss_stun'||e.type==='rockfall')impact(e.point,t-e.time,true);if(e.type==='rockfall'&&t>=e.time-.24&&t<e.time){let u=(t-e.time+.24)/.24;R([[e.point[0]+.22,2.1-1.85*u,e.point[2]-.16],[e.point[0],1.6-1.38*u,e.point[2]]],.16,dust,.72);}}
 let charge=bell(t,.05,grab,release);if(charge>.01){for(let d of [-1,1]){let ft=joint(d<0?'FootL':'FootR',0,0,.10);if(ft){F([ft[0],.048,ft[2]],.24+.32*charge,.21+.27*charge,star>=2?'#bc572a':dust,charge*.45);for(let j=0;j<2;j++)R(path(u=>[ft[0]+d*(.05+u*.32),.055+.48*u,ft[2]+.12*Math.sin(u*7+t*4+j)],12),.10,dust,charge*.36)}}}
 if(t>=grab&&t<release){let k=bell(t,grab,1.12,release);for(let n of ['L','R']){let q=joint('Hand'+n,0,-.08,.10);if(q){G(q,.23,vein,k*.74);G(q,.10,core,k*.92);R(path(u=>[q[0]+.21*Math.sin(u*6+t*3),q[1]-.46*u,q[2]+.16*Math.cos(u*6+t*3)],16),.15,star>=2?'#e77531':dust,k*.50)}}}
 if(t>=release&&t<land){let u=C((t-release)/(land-release));let trail=path(k=>{let q=tossed(Math.max(release,t-.30*(1-k)));return[q[0],q[1]+.95,q[2]]},18);R(trail,.35,dust,.48);R(trail,.11,star>=2?'#ff8b38':vein,.76);R(trail,.037,core,.64);G([p[0],p[1]+1,p[2]],.28,vein,.7*Math.sin(pi*u))}
 if(t>=land&&t<land+.8){let a=1-(t-land)/.8;G([0,.27,dist()+1.85],.66+.6*(1-a),dust,a*.36);for(let x of [-.64,.65]){let z=dist()+2.1;R(path(k=>[x+.20*Math.cos(k*tau+t*4),1.95+.045*Math.sin(k*tau*2),z+.20*Math.sin(k*tau+t*4)],20),.034,gold,.72*a)}}return}
 if(clip==='walk'){for(let k of ['L','R']){let phase=(t/D()+(k==='L'?0:.5))%1,a=bell(phase,0,.07,.22),p=joint('Foot'+k,0,0,.13);if(p&&a>.01){F([p[0],.045,p[2]],.25+.15*a,.20,dust,a*.32);G([p[0],.13,p[2]],.22,dust,a*.24)}}} if(clip==='hit'){let a=bell(t,.06,.17,.56);for(let x of star===3?[0,-1.1]:[0]){let p=[x,1.08,0];G(p,.35,gold,.52*a);for(let j=0;j<3;j++){let h=j*tau/3;R(path(k=>[x+.4*Math.cos(h+k*1.6),.55+1.12*k,.4*Math.sin(h+k*1.6)],16),.065,vein,.85*a);}}}
});
let kit=null,heatKit=null;
const vs='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fs='varying vec2 vUV;uniform float age;uniform float alpha;uniform float rank;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 p=vUV*2.-1.;float r=length(p);float th=atan(p.y,p.x+.00001);float a=abs(sin(th*(5.+rank)+sin(r*15.)*.48+hash(floor(p*9.))*.19));float cracks=1.-smoothstep(.02,.12,a);float wave=exp(-pow((r-.14-age*.71)/.09,2.));float mask=(1.-smoothstep(.77,1.,r))*smoothstep(.01,.12,r);float v=(cracks*.58*exp(-r*1.4)+wave*.62)*mask*alpha;gl_FragColor=vec4(mix(vec3(.39,.25,.15),vec3(1.,.79,.49),clamp(wave+cracks*.35,0.,1.)),v);}';
// Pooled native magma strips with animated emissive flow, depth-tested on the rig.
const heatVS='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const heatFS=`varying vec2 vUV;uniform float tm;uniform float power;uniform float rank;uniform float seed;
void main(){float v=vUV.y,u=vUV.x;float flow=.5+.5*sin(v*27.-tm*(2.5+rank*.8)+seed);float drip=pow(.5+.5*sin(v*13.-tm*3.8+seed*2.),9.);float edge=1.-smoothstep(.17,.5,abs(u-.5));float center=exp(-pow((u-.5)/.14,2.));float a=edge*(.53+.47*flow)*power;vec3 c=mix(vec3(.54,.075,.016),vec3(1.,.51,.10),.35+.48*flow);c=mix(c,vec3(1.,.92,.56),center*(.50+.45*drip));gl_FragColor=vec4(c,a);}`;
function disposeHeat(){if(!heatKit)return;heatKit.group.removeFromParent();for(let x of heatKit.meshes){x.geometry.dispose();x.material.dispose()}heatKit.emberGeo.dispose();heatKit.emberMat.dispose();heatKit=null}
function heatNative(T,scene){if(id!==H||clip==='death'||star<2){disposeHeat();return}if(!viewer?.W?.length)return;
 if(!heatKit||heatKit.scene!==scene){disposeHeat();let group=new T.Group(),meshes=[];for(let i=0;i<magmaChannels.length;i++){let c=magmaChannels[i],n=c.pts.length,pos=new Float32Array(n*6),uv=new Float32Array(n*4),inds=[];for(let k=0;k<n;k++){uv[k*4]=0;uv[k*4+1]=k/(n-1);uv[k*4+2]=1;uv[k*4+3]=k/(n-1);if(k<n-1){let a=k*2;inds.push(a,a+1,a+2,a+1,a+3,a+2)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(inds);let m=new T.ShaderMaterial({vertexShader:heatVS,fragmentShader:heatFS,transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,uniforms:{tm:{value:0},power:{value:0},rank:{value:2},seed:{value:i*1.77}}});let mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=5;group.add(mesh);meshes.push(mesh)}
 let emberGeo=new T.IcosahedronGeometry(1,0),emberMat=new T.MeshBasicMaterial({color:0xff9a38,transparent:true,opacity:.85,depthWrite:false}),embers=Array.from({length:10},()=>{let m=new T.Mesh(emberGeo,emberMat);group.add(m);return m});scene.add(group);heatKit={scene,group,meshes,emberGeo,emberMat,embers}}
 heatKit.group.visible=true;let power=heatLevel(clock);for(let i=0;i<magmaChannels.length;i++){let c=magmaChannels[i],m=heatKit.meshes[i],w=viewer.W[viewer.jidx[c.j]];m.visible=star>=c.rank&&!!w;if(!m.visible)continue;let p=m.geometry.attributes.position.array;for(let j=0;j<c.pts.length;j++){let q=c.pts[j],wide=c.w*(star===3?1.20:.78),a=vfxPoint(w,q[0]-wide,q[1],q[2]),b=vfxPoint(w,q[0]+wide,q[1],q[2]);p.set(a,j*6);p.set(b,j*6+3)}m.geometry.attributes.position.needsUpdate=true;m.material.uniforms.tm.value=clock;m.material.uniforms.power.value=power*(star===3?.96:.61);m.material.uniforms.rank.value=star}
 for(let i=0;i<heatKit.embers.length;i++){let m=heatKit.embers[i],c=magmaChannels[(i*3)%magmaChannels.length],u=(clock*.64+i*.173)%1,w=viewer.W[viewer.jidx[c.j]];m.visible=star===3&&!!w;if(!m.visible)continue;let q=c.pts[Math.floor((c.pts.length-1)*Math.min(u*1.6,1))],p=vfxPoint(w,...q);let age=Math.max(0,(u-.62)/.38);m.position.set(p[0]+.10*age*Math.sin(i*3),Math.max(.055,p[1]-.42*age*age),p[2]+.08*age);m.scale.setScalar(.016+.017*Math.sin(pi*u));m.rotation.set(u*4,i,u*6)}
}
function dispose(){if(!kit)return;kit.group.removeFromParent();kit.geo.dispose();kit.mat.dispose();kit.rockGeo.dispose();kit.rockMat.dispose();kit=null}
function native(T,scene){if(id!==H||clip==='death'){dispose();return}let es=events(),e=es.filter(e=>['hit','cleave','toss_stun','rockfall'].includes(e.type)&&clock>=e.time&&clock-e.time<.72).at(-1);let falls=es.filter(e=>e.type==='rockfall'&&clock>=e.time-.31&&clock<e.time+.23);if(!e&&!falls.length){if(kit)kit.group.visible=false;return}
 if(!kit||kit.scene!==scene){dispose();let group=new T.Group(),geo=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,uniforms:{age:{value:0},alpha:{value:0},rank:{value:1}}}),mesh=new T.Mesh(geo,mat);mesh.rotation.x=-pi/2;mesh.renderOrder=3;group.add(mesh);let rockGeo=new T.IcosahedronGeometry(1,0),rockMat=new T.MeshStandardMaterial({color:0x81796a,roughness:.92}),rocks=Array.from({length:9},()=>{let m=new T.Mesh(rockGeo,rockMat);m.visible=false;group.add(m);return m});scene.add(group);kit={scene,group,mesh,geo,mat,rocks,rockGeo,rockMat}}
 kit.group.visible=true;kit.mesh.visible=!!e;if(e){let u=C((clock-e.time)/.72),s=(e.type==='hit'?.58:1.02)*(1+u*.36);kit.mesh.position.set(e.point[0],.051,e.point[2]);kit.mesh.scale.set(s,s,s);kit.mat.uniforms.age.value=u;kit.mat.uniforms.alpha.value=(1-u)**1.2;kit.mat.uniforms.rank.value=star}
 for(let m of kit.rocks)m.visible=false;let i=0;for(let f of falls)for(let k=0;k<3;k++){let m=kit.rocks[i++];if(!m)break;let u=C((clock-f.time+.31)/.31),after=C((clock-f.time)/.23),h=k*2.39996+f.time*2;m.visible=true;m.position.set(f.point[0]+.23*Math.cos(h)*(1+after),.12+2.0*(1-u*u)+.18*Math.sin(pi*after),f.point[2]+.23*Math.sin(h)*(1+after));m.rotation.set(h+u*2,h*.6+u*3,u*4);m.scale.setScalar((.13+k*.035)*(1-after));}}
const oldNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){oldNative?.(T,scene,camera,renderer);try{native(T,scene);heatNative(T,scene)}catch(e){if(kit)kit.group.visible=false;if(heatKit)heatKit.group.visible=false;console.warn('Vernyhora native VFX',e)}};
const oldU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return oldU.call(this,dt)};
const oldP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldP(t)};const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};const oldE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oldE(dt)};
const oldC=trainingContact;trainingContact=function(){if(id!==H)return oldC();return training.contact=clip==='attack'?contact():events().find(e=>e.type==='toss_stun')||null};
const oldS=syncTraining;syncTraining=function(){if(id!==H)return oldS();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast'&&clip!=='hit';let ev=events().filter(e=>e.time<=clock);el.textContent=(clip==='cast'?'ГОРА З ПЛЕЧЕЙ':clip==='attack'?['ПРЯМИЙ УДАР','БОКОВИЙ УДАР','УДАР ЗГОРИ','ПОДВІЙНИЙ УДАР'][V()]:clip==='hit'?'КАМ’ЯНЕ ТІЛО':'ВЕРНИГОРА')+(clip==='cast'&&z>1.55?' · ПОЗА ДАЛЬНІСТЮ':'')+(ev.length?' · '+ev.map(e=>({grab:'захват',toss_stun:'кидок / оглушення',rockfall:'каменепад',physical_resist:'фізичний опір',share_guard:'захист сусіда',hit:'контакт',cleave:'розмашистий удар'})[e.type]).join(' / '):'');el.style.color=gold;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.05,clip==='cast'?Math.min(dist()+1.85,4)*.43:training.enabled?Math.min(dist(),2)*.23:0];viewer.dist=(clip==='cast'?7.8:5.6)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="vernyhora"] .avatar');if(a)a.textContent='ВГ'};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.vernyhoraQA={model:MODELS[H],pose,events,contact,tossed,duration:D,variant:V,magmaChannels,shader:{vertex:vs,fragment:fs,heatVertex:heatVS,heatFragment:heatFS}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

;(function installVernedub(){
'use strict';
const H='vernedub';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},bell=(t,a,b,c)=>S((t-a)/(b-a))*(1-S((t-b)/(c-b))),path=(f,n=16)=>Array.from({length:n+1},(_,i)=>f(i/n));
const bark=['#3c2c20','#5a402a','#795535','#a17b48','#bc965c'],leaf=['#344b24','#53662b','#758b36','#a7b94b','#cfce6b'],green='#88dc74',gold='#ffd77d';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
function wood(j,pts,w,seed,st=[1,3],lit=false){for(let i=0;i<pts.length;i++){let p=pts[i],u=i/(pts.length-1),r=w*(1-.64*u),dy=i?Math.hypot(...p.map((v,k)=>v-pts[i-1][k])):.05;B(j,p,[r*1.52,Math.max(r*1.1,dy*1.35),Math.max(r*1.46,dy*.85)],bark[1+(i+seed)%3],st);if(i%2===0){B(j,[p[0]+r*.54,p[1],p[2]+r*.48],[r*.53,Math.max(r*.85,dy*1.6),r*.48],bark[3],st);if(lit)B(j,[p[0],p[1],p[2]+r*.77],[.019,Math.max(.034,dy*1.6),.016],gold,st,.7)}}}
function trunk(j,c,r,ny,nx,seed,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,u=1-(xx/r[0])**2-(yy/r[1])**2;if(u<.045)continue;let z=r[2]*Math.sqrt(u);for(let d of [-1,1])B(j,[c[0]+xx,c[1]+yy,c[2]+d*z*.5],[dx*.98,dy*.99,z+.006],bark[(x+Math.floor(y/3)+seed+(d===1?1:0))%5],st)}}
function foliage(j,p,r,seed,st){for(let i=0;i<10;i++){let a=i*2.39996+seed,u=.5+.4*Math.sin(i*7+seed),s=r*(.48+.12*Math.cos(i*3));let q=[p[0]+Math.cos(a)*r*u,p[1]+Math.sin(a*1.7)*r*.39,p[2]+Math.sin(a)*r*u];B(j,q,[s*1.6,s*.65,s*1.35],leaf[(i+seed)%5],st);if(i%3===0)B(j,[q[0],q[1]+s*.31,q[2]],[s*.75,s*.20,s*.72],leaf[4],st)}}
J('Root',null,[0,0,0]);J('Body','Root',[0,.83,0]);J('Head','Body',[0,.58,.035]);J('Crown','Head',[0,.18,-.045]);
for(let s of [1,2,3])trunk('Body',[0,.22,0],[.30+.05*s,.42,.20+.035*s],11,9,13+s,[s,s]);
trunk('Body',[0,-.12,0],[.25,.25,.19],7,7,18);trunk('Head',[0,0,0],[.21,.23,.19],9,8,33);
B('Head',[0,-.106,.215],[.105,.021,.022],bark[0]);wood('Head',path(u=>[.012*Math.sin(u*4),.075-.17*u,.18+.07*Math.sin(pi*u)],6),.061,4);
for(let d of [-1,1]){
 let k=d<0?'L':'R';
 for(let i=0;i<4;i++){let x=d*(.035+i*.067);wood('Body',path(u=>[x+d*.045*Math.sin(u*6+i),-.24+.83*u,.19+.06*Math.sin(pi*u)+.025*i],10),.055,41+i+d);wood('Body',path(u=>[x+d*.07*Math.sin(u*4+i),-.22+.88*u,-.24-.015*i],8),.063,81+i+d,[2,3]);}
 wood('Body',path(u=>[d*(.09+.28*u),.58-.72*u,.32+.012*Math.sin(u*9)],15),.041,61+d,[3,3],true);
 wood('Body',path(u=>[d*(.18+.31*u),.43+.32*u,-.09-.12*u],8),.13,112+d,[2,3]);foliage('Body',[d*.42,.65,-.18],.17,15+d,[2,3]);
 B('Head',[d*.086,.047,.186],[.12,.065,.036],bark[0]);B('Head',[d*.086,.047,.207],[.073,.028,.018],gold,[1,3],.95);
 wood('Head',path(u=>[d*(.04+.15*u),.095+.085*u,.205-.04*u],5),.045,73+d);
 wood('Head',path(u=>[d*(.13+.035*Math.sin(u*5)),.025-.27*u,.16+.04*u],8),.067,78+d);
 for(let i=0;i<3;i++)wood('Head',path(u=>[d*(.035+i*.035)*(1-.3*u),-.13-.29*u,.20-.035*u],7),.032,35+i+d,[2,3]);
 J('Arm'+k,'Body',[d*.335,.39,0]);J('Elbow'+k,'Arm'+k,[0,-.46,0]);J('Hand'+k,'Elbow'+k,[0,-.43,0]);
 trunk('Arm'+k,[0,-.17,0],[.155,.29,.145],8,6,40+d);trunk('Elbow'+k,[0,-.17,0],[.14,.28,.13],8,6,42+d);trunk('Hand'+k,[0,-.045,.025],[.17,.145,.14],6,7,45+d);
 for(let i=0;i<4;i++){let x=(i-1.5)*.073;wood('Hand'+k,path(u=>[x*(1+.18*u),-.10-.14*u,.07+.07*Math.sin(pi*u)],5),.05,53+i+d)}
 for(let n of ['Arm','Elbow']){wood(n+k,path(u=>[d*(.07+.045*Math.sin(u*6)),.03-.43*u,.12+.04*Math.sin(pi*u)],9),.073,61+d,[2,3]);wood(n+k,path(u=>[-d*.055+.02*Math.sin(u*10),.015-.42*u,.163],11),.033,72+d,[3,3],true)}
 foliage('Arm'+k,[d*.10,.01,-.05],.14,25+d,[2,3]);
 J('Hip'+k,'Root',[d*.18,.73,0]);J('Knee'+k,'Hip'+k,[0,-.31,0]);J('Foot'+k,'Knee'+k,[0,-.29,0]);
 trunk('Hip'+k,[0,-.12,0],[.15,.20,.14],7,6,83+d);trunk('Knee'+k,[0,-.11,0],[.125,.19,.12],7,6,90+d);trunk('Foot'+k,[0,-.045,.055],[.16,.085,.20],5,6,100+d);
 for(let i=0;i<4;i++){let a=(i-1.5)*.68;wood('Foot'+k,path(u=>[Math.sin(a)*(.065+.17*u),-.035-.055*u,.07+Math.cos(a)*(.08+.17*u)],7),.075,108+i+d)}
 for(let i=0;i<3;i++){let st=[i+1,3],x=d*(.27+.11*i),y=.26+.10*i,z=(i-1)*.17;wood('Crown',path(u=>[x*u,.02+y*u+.035*Math.sin(pi*u),z*u],9),.09+.018*i,200+i+d,st);for(let b=0;b<2;b++){let q=[x*(.62+.23*b),y*(.62+.23*b),z*(.62+.23*b)];wood('Crown',path(u=>[q[0]+d*.14*u,q[1]+.17*u,q[2]+(b?-.11:.11)*u],6),.046,215+i+b+d,st);foliage('Crown',[q[0]+d*.14,q[1]+.16,q[2]+(b?-.11:.11)],.12+.025*i,230+i*5+b+d,st)}foliage('Crown',[x,y,z],.15+.03*i,242+i+d,st)}
}
// More oak-like crown lobes, root ridges and dark face cavities; all are rig-bound model parts.
for(let d of [-1,1]){
 let k=d<0?'L':'R';
 for(let i=0;i<5;i++){let x=d*(.05+.048*i);wood('Head',path(u=>[x*(1-.45*u),-.13-.23*u,.19+.035*Math.sin(pi*u)],8),.034,300+i+d,[2,3]);}
 B('Head',[d*.09,.045,.211],[.049,.016,.009],'#fff4bf',[2,3],.95);
 for(let i=0;i<3;i++){let x=d*(.11+i*.09),z=.22-i*.03;wood('Body',path(u=>[x+d*.04*Math.sin(u*5+i),-.20+.70*u,z+.05*Math.sin(pi*u)],11),.048,312+i+d,[1,3]);}
 for(let i=0;i<4;i++){let u=i/3;foliage('Body',[d*(.27+.11*u),.47+.13*u,-.15-.08*u],.09+.025*u,320+i+d,[2,3]);}
 for(let i=0;i<6;i++){let a=i*tau/6;let x=d*(.30+.13*Math.cos(a)),y=.40+.13*Math.sin(a),z=-.05+.13*Math.sin(a*2);foliage('Crown',[x,y,z],.085,331+i+d,[2,3]);}
 for(let i=0;i<4;i++){let a=i*tau/4;wood('Foot'+k,path(u=>[.07*Math.cos(a)+.11*u*Math.cos(a),-.025-.06*u,.04+.18*u*Math.sin(a)],7),.059,350+i+d,[2,3]);}
}
const data={name:'Вернедуб',no:34,price:3,role:'melee',class:'Силач / Призивач',origin:'Богатирі',hp:[1000,1800,3240],atk:[62,112,202],range:2,as:.7,move:2,mana:100,colors:bark.concat(leaf),q:'Живе коріння',qt:'Утримує ворогів, заражає одну ціль насінням, сповільнює її атаки й передає життєву енергію пораненим союзникам поруч. ★2 — додаткова шкода коріння. ★3 — жива броня вилікуваних та бойове дерево.',p:'Міцний дуб',pt:'Регенерація сусідів → посилена регенерація → додаткова броня. Жива броня Q діє лише на отримувачах лікування.',e2:'Масивніша кора, мох та ширша крона.',e3:'Золоті магічні жили, прадавня крона, жива броня та бойове дерево.',notes:'VERNEDUB_NATIVE_V4_1 · Treant Protector / Underlords Leech Seed hybrid · числові параметри й таймінги стендові; visual QA pending.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#303936"/><text x="320" y="180" text-anchor="middle" fill="#e2d7c3" font-size="36">Вернедуб</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.3.1',name:data.name,archetype:'Treant Protector',deathEffect:'voxel_fracture_v1',qaPending:true,skills:{q:{id:'living_roots',seedSlow:.5,seedRadius:1.65,seedTicks:4,armor3:5,preview:true},p:{id:'living_oak',target:'adjacent_allies',preview:true}}}};
const durations={idle:3.4,walk:1.28,attack:1.58,cast:4.7,hit:.75,stun:1.5,knock:1,jump:1.1,victory:2.6,death:2},D=()=>durations[clip]||1.2,V=()=>((attackIndex-1)%3+3)%3,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?3.4:training.preset==='near'?1.0:2.1,impact=()=>[.76,.81,.92][V()],start=1.05,end=4.05;
const maxReach=2.45;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function ik(o,target,a,b,pole){let delta=sub(target,o),ax=norm(delta),len=Math.hypot(...delta);if(len<.001)ax=[0,-1,0];let l=Math.max(.15,Math.min(a+b-.015,len)),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(ax,dot(pole,ax))));if(Math.hypot(...p)<.1)p=norm(cross(ax,[1,0,0]));let h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l)),normal:norm(cross(ax,p))}}
function frame(p,down,n){let y=mul(norm(down),-1),x=norm(sub(n,mul(y,dot(n,y)))),z=norm(cross(x,y));return [...x,0,...y,0,...z,0,...p,1]}
// Actual hand socket travels along the lash. All geometry, VFX and collision use this same path.
// Choreography: the wrist leads, the flexible root follows, the hand carries inertia.
// Each variant has a different spatial swing, with no extra damage events.
const key=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let j=1;j<ks.length;j++)if(t<=ks[j][0]){let u=S((t-ks[j-1][0])/(ks[j][0]-ks[j-1][0]));return ks[j-1][1]+(ks[j][1]-ks[j-1][1])*u}return ks.at(-1)[1]};
function lashPeak(k){return impact()+(V()===2&&k==='L'?.10:0)}
function extend(t,k){let h=k?lashPeak(k):impact();return key(t,[[0,0],[h-.40,0],[h-.22,.18],[h-.07,.82],[h,1],[h+.105,.91],[h+.24,.38],[h+.43,0],[D(),0]])}
function activeHand(k){return V()===2||k===(V()===1?'L':'R')}
function wrist(W,I,k){return vfxPoint(W[I['Elbow'+k]],0,-.43,0)}
function vineCurve(W,I,k,t,n=24){let a=wrist(W,I,k),b=W[I['Hand'+k]].slice(12,15),delta=sub(b,a),len=Math.hypot(...delta),d=k==='L'?-1:1,v=V(),power=extend(t,k),h=lashPeak(k),phase=(t-h)*8;
 return path(u=>{let env=Math.sin(pi*u),wave=Math.sin(u*pi*2-phase+d*.5),q=add(a,mul(delta,u));q[0]+=env*(d*len*[.09,.34,.14][v]+.11*power*wave);q[1]=Math.max(.09,q[1]+env*len*[.10,.08,.28][v]+env*.06*power*Math.sin(u*6-phase));return q},n)}
function extendHand(W,I,k,t){let e=extend(t,k);if(e<.0001||!activeHand(k))return;let hand=W[I['Hand'+k]],a=hand.slice(12,15),d=k==='L'?-1:1,v=V(),z=Math.min(maxReach,training.enabled?dist():2.1),h=lashPeak(k);
 let swing=key(t,[[0,0],[h-.30,d*[.18,.66,.28][v]],[h-.13,d*[.12,.47,.16][v]],[h,0],[h+.16,-d*[.15,.62,.20][v]],[h+.37,0],[D(),0]]);
 let lift=key(t,[[0,0],[h-.28,[.08,.12,.43][v]],[h,0],[h+.16,-[.07,.06,.22][v]],[h+.4,0],[D(),0]]);
 let aim=[(v===2?d*.10:0)+swing,(v===2?.94:1.04)+lift,z-.22];
 let b=add(a,mul(sub(aim,a),e)),travel=norm(sub(b,a));if(Math.hypot(...travel)<.001)return;
 // Blend from the original rigid hand orientation; no snap on the first extended frame.
 let rest=mul(hand.slice(4,7),-1),dir=norm(add(mul(rest,1-S(e*2.7)),mul(travel,S(e*2.7))));
 if(Math.hypot(...dir)<.001)dir=travel;
 let normal=norm(sub(hand.slice(0,3),mul(dir,dot(hand.slice(0,3),dir))));
 if(Math.hypot(...normal)<.001)normal=norm(cross(dir,[0,1,0]));
 if(Math.hypot(...normal)<.001)normal=[1,0,0];
 W[I['Hand'+k]]=frame(b,dir,normal);
}
function pose(t,initial=false){
 const A=initial?'idle':clip,u=C(t/(initial?durations.idle:D())),a=u*tau,P=viewer.pose,I=viewer.jidx,W=viewer.W;
 for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const rot=(n,x,y,z)=>P[I[n]].r=[x,y,z];let yaw=0,lean=0,roll=0,bob=.012*Math.sin(a),z=0,x=0,v=V(),wind=0,drive=0,over=0;
 if(A==='walk'){yaw=6*Math.sin(a);roll=4*Math.sin(a);lean=5;bob=-.035+.015*Math.cos(a*2);x=.028*Math.sin(a)}
 if(A==='attack'){let side=v===1?-1:1,h=impact();wind=bell(t,.04,h-.30,h-.06);drive=bell(t,h-.32,h,h+.24);over=bell(t,h,h+.18,D()-.04);
 yaw=side*(-[28,47,10][v]*wind+[23,46,8][v]*drive+[8,17,3][v]*over);
 roll=side*(8*wind-9*drive-4*over);lean=-[11,7,24][v]*wind+[15,13,28][v]*drive+[4,3,7][v]*over;
 z=.19*drive-.095*wind+.07*over;bob=-.095*wind-.12*drive-.045*over;x=side*(-.10*wind+.07*drive+.05*over)}
 if(A==='cast'){let lift=bell(t,.05,.66,start),slam=bell(t,.66,start,1.56),hold=bell(t,start,1.55,3.8);lean=-12*lift+26*slam+6*hold;bob=-.15*slam-.06*hold;z=.10*slam}
 if(A==='hit'||A==='knock'){let k=Math.sin(pi*u);lean=-18*k;bob=-.05*k;z=-.13*k;roll=7*k}
 if(A==='stun'){lean=6*Math.sin(2*a);yaw=7*Math.sin(a);roll=6*Math.sin(a)}
 if(A==='jump'||A==='victory'){bob=.17*Math.sin(pi*u);lean=-7*Math.sin(pi*u)}
 P[I.Root].t=[x,bob,z];rot('Body',lean,yaw,roll);rot('Head',-lean*.47,-yaw*.42,-roll*.50);rot('Crown',3*Math.sin(a)-lean*.25+8*over,3*Math.sin(a)-yaw*.23+5*over,2*Math.cos(a)-roll*.3);
 if(A==='death'){rot('Root',0,0,-58*S(u*3));viewer._fk(0);return}
 viewer._fk(0);let bm=W[I.Body];
 for(let k of ['L','R']){let d=k==='L'?-1:1,o=vfxPoint(bm,d*.335,.39,0),target=[d*.48,.46,.15];
 if(A==='idle')target[1]+=.024*Math.sin(a+d);
 if(A==='walk')target=[d*.48,.52+.065*Math.sin(a*d),.14+.24*Math.sin(a*d)];
 if(A==='attack'){let h=lashPeak(k),w=bell(t,.04,h-.30,h-.06),f=bell(t,h-.32,h,h+.24),o=bell(t,h,h+.17,D()-.04);
 if(activeHand(k)){let wt=v===0?[d*.66,.98,-.19]:v===1?[d*.92,1.14,.02]:[d*.45,1.78,.31],ct=v===2?[d*.26,.78,.85]:[d*.16,1.02,.92],ft=[d*(v===1?.37:.56),.57,.48];target=add(target,add(add(mul(sub(wt,target),w),mul(sub(ct,target),f)),mul(sub(ft,target),o*.68)))}
 else target=add(target,[d*.13*w,.17*f,-.12*w])}
 if(A==='cast'){let lift=bell(t,.05,.66,start),slam=bell(t,.66,start,1.70),hold=bell(t,start,1.65,3.7);target=add(target,add(mul(sub([d*.49,1.74,.35],target),lift),mul(sub([d*.30,.22,.52],target),Math.max(slam,hold*.70))))}
 if(A==='hit'||A==='knock')target=add(target,[-d*.08*Math.sin(pi*u),.36*Math.sin(pi*u),.08*Math.sin(pi*u)]);
 if(A==='victory')target=[d*.49,.48+.94*Math.sin(pi*u),.25];
 let arm=ik(o,target,.46,.43,[d*.64,.12,-.78]);W[I['Arm'+k]]=frame(o,sub(arm.mid,o),arm.normal);W[I['Elbow'+k]]=frame(arm.mid,sub(arm.end,arm.mid),arm.normal);W[I['Hand'+k]]=frame(arm.end,sub(arm.end,arm.mid),arm.normal);
 let hip=vfxPoint(W[I.Root],d*.18,.73,0),f=(u+(d<0?0:.5))%1,swing=f>.58,q=swing?S((f-.58)/.42):f/.58,foot=[d*.22,.13,0];
 if(A==='walk'){foot[2]=swing?-.20+.40*q:.20-.40*q;foot[1]+=swing?.10*Math.sin(pi*q):0}
 if(A==='attack'){let out=S((t-.05)/.25),back=S((t-1.22)/.30),w=out*(1-back);if(d===(v===1?-1:1)){foot[2]+=[.20,.12,.14][v]*w;foot[0]+=d*(v===1?.11:.045)*w;foot[1]+=.075*(Math.sin(pi*out)+Math.sin(pi*back))}}
 if(A==='cast')foot[0]+=d*.045*bell(t,.15,.9,4.35);
 if(A==='jump'||A==='victory')foot[1]+=Math.max(0,bob);
 let leg=ik(hip,foot,.31,.29,[d*.08,0,1]);W[I['Hip'+k]]=frame(hip,sub(leg.mid,hip),leg.normal);W[I['Knee'+k]]=frame(leg.mid,sub(leg.end,leg.mid),leg.normal);W[I['Foot'+k]]=mvTRS(leg.end,mvQeuler(0,d*7,0));
 }
 if(A!=='jump'&&A!=='victory'){let floor=Math.min(...['L','R'].map(k=>W[I['Foot'+k]][13]-.13));if(Number.isFinite(floor))for(let w of W)w[13]-=floor}
 if(A==='attack')for(let k of ['L','R'])extendHand(W,I,k,t);
}
function boxes(x,z,ally=false){let c=ally?'#60958d':'#997b53';return [{c:[x,.09,z],s:[.55,.18,.49],col:'#3e4843',base:true},{c:[x,.48,z],s:[.18,.62,.18],col:'#72583c'},{c:[x,1.05,z],s:[.56,.75,.36],col:c,hit:true},{c:[x,1.61,z],s:[.34,.40,.34],col:ally?'#87b8a5':'#c6a575',hit:true}]}
let cache=null,history=new Map(),historyViewer=null;
const hands=()=>V()===2?['L','R']:[V()===1?'L':'R'];
function sample(t,keys){if(historyViewer!==viewer){history.clear();historyViewer=viewer}let time=Math.round(t*120)/120,key=[star,clip,V(),dist(),training.enabled,time].join('/');let f=history.get(key);if(!f){let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(time);f=Object.fromEntries(['L','R'].map(k=>[k,vfxPoint(viewer.W[viewer.jidx['Hand'+k]],0,-.12,.08)]))}finally{viewer.W=W;viewer.pose=P}if(history.size>650)history.clear();history.set(key,f)}return keys.map(k=>f[k].slice())}
function contact(){if(!training.enabled||clip!=='attack'||dist()>maxReach)return null;let key=[star,V(),dist()].join('/');if(cache?.viewer===viewer&&cache.key===key)return cache.value;let result=null,bs=boxes(0,dist());for(let i=0;i<30&&!result;i++){let t=impact()-.19+i*.013;for(let p of sample(t,hands()))if(overlapDummy(p,[.36,.33,.32],bs)){result={type:'hit',time:t,point:p,preview:true};break}}cache={viewer,key,value:result};return result}
const targets=()=>[[0,dist()],[-.62,dist()+.15],[.62,dist()+.15]].filter(p=>Math.hypot(...p)<=2.65),allies=[[-.78,.05],[.78,.05]],castAllies=[[-.78,.85],[.78,.85]],seedTimes=[1.28,2.03,2.78,3.53],seedRadius=1.65;
const seedDamage=[40,65,100],seedHeal=[25,40,60],rootDamage=[0,24,36],seedArmor=5,seedFlight=.24;
// Deterministic preview of a single seed. Optional death times support the transfer rule
// without restarting the duration. Never synthesize a replacement beyond transfer radius.
function seedTimeline(ts,deathTimes={}){
 let ix=ts.length?0:-1,transfers=[],ticks=[],born=start;
 const alive=(j,t)=>!(Number.isFinite(deathTimes[j])&&deathTimes[j]<=t);
 function advance(t){let guard=0;while(ix>=0&&!alive(ix,t)&&guard++<ts.length){
  let at=Math.max(born,deathTimes[ix]),from=ix,origin=ts[ix];let next=ts.map((q,j)=>({j,d:Math.hypot(q[0]-origin[0],q[1]-origin[1])})).filter(q=>q.j!==ix&&q.d<=1&&alive(q.j,at)).sort((a,b)=>a.d-b.d||a.j-b.j)[0];
  ix=next?next.j:-1;if(ix>=0)transfers.push({time:at,from,to:ix});born=at;
 }}
 for(let time of seedTimes){advance(time);if(ix>=0)ticks.push({time,index:ix})}
 advance(end-.001);return{ticks,transfers};
}
function seedRecipients(source,candidates=[{id:'self',point:[0,.95,0],missing:500},...castAllies.map(([x,z],i)=>({id:'ally'+i,point:[x,.95,z],missing:500}))]){
 return candidates.filter(c=>c.missing>0&&c.alive!==false&&Math.hypot(c.point[0]-source[0],c.point[2]-source[2])<=seedRadius).sort((a,b)=>a.id.localeCompare(b.id));
}
function seedEvents(ts,rank,deathTimes={},candidates){
 if(!ts.length)return[];let es=[{type:'seed',time:start,point:[ts[0][0],1.05,ts[0][1]-.20],targetIndex:0,attackSlow:.5,moveSlow:.5,duration:end-start,preview:true}],plan=seedTimeline(ts,deathTimes);
 for(let tr of plan.transfers)es.push({type:'seed_transfer',time:tr.time,point:[ts[tr.to][0],1.05,ts[tr.to][1]-.20],from:[ts[tr.from][0],1.05,ts[tr.from][1]-.20],targetIndex:tr.to,duration:Math.max(0,end-tr.time),preview:true});
 let armored=new Set(),remaining=new Map();
 for(let tick of plan.ticks){let q=ts[tick.index],source=[q[0],1.05,q[1]-.20];es.push({type:'seed_drain',time:tick.time,point:source,targetIndex:tick.index,amount:seedDamage[rank-1],preview:true});
 for(let c of seedRecipients([q[0],1.05,q[1]],candidates)){let missing=remaining.has(c.id)?remaining.get(c.id):c.missing,amount=Math.min(missing,seedHeal[rank-1]);if(amount<=0)continue;remaining.set(c.id,missing-amount);let time=tick.time+seedFlight;es.push({type:'seed_heal',time,launch:tick.time,point:c.point,from:source,recipient:c.id,amount,preview:true});if(rank===3&&!armored.has(c.id)){armored.add(c.id);es.push({type:'seed_armor',time,point:c.point,recipient:c.id,amount:seedArmor,duration:end-time,preview:true})}}
 }return es.sort((a,b)=>a.time-b.time);
}
function events(){if(clip==='attack'){let e=contact();return e?[e]:[]}if(clip==='cast'){let ts=targets(),a=[];for(let [x,z] of ts){a.push({type:'root',time:start,point:[x,.08,z],duration:end-start,preview:true});if(star>=2)for(let time of seedTimes)a.push({type:'root_tick',time,point:[x,.85,z],amount:rootDamage[star-1],preview:true})}a.push(...seedEvents(ts,star));if(star===3&&a.length)a.push({type:'summon',time:1.55,point:[-.78,0,.78],preview:true});return a.sort((a,b)=>a.time-b.time)}if((clip==='idle'||clip==='hit')&&training.enabled)return allies.flatMap(([x,z])=>[{type:'regen',time:clip==='hit'?.15:.85,point:[x,.95,z],preview:true},...(star===3?[{type:'armor',time:clip==='hit'?.15:.85,point:[x,1,z],preview:true}]:[])]);return[]}
const prevVisual=trainingVisuals;trainingVisuals=function(){if(id!==H)return prevVisual();if(clip==='death'||!training.enabled&&clip!=='cast')return[];let out=[],es=events(),addDummy=(x,z,ally=false,active=false)=>{for(let b of boxes(x,z,ally))out.push({p:b.c,s:b.s[0],scale:b.s,col:active&&b.hit?(ally?'#91c69d':'#c8af65'):b.col,em:active?.12:0,forgeSolid:true})};
 if(clip==='cast'){for(let j=0;j<castAllies.length;j++){let [x,z]=castAllies[j];addDummy(x,z,true,es.some(e=>e.type==='seed_heal'&&e.recipient==='ally'+j&&clock>=e.time&&clock<e.time+.25))}for(let [x,z] of [[0,dist()],[-.62,dist()+.15],[.62,dist()+.15]])addDummy(x,z,false,clock>=start&&clock<end&&targets().some(p=>p[0]===x&&p[1]===z));let e=es.find(e=>e.type==='summon');if(e&&clock>=e.time){let u=Math.max(.01,S((clock-e.time)/.45)),x=e.point[0],z=e.point[2];for(let i=0;i<7;i++)out.push({p:[x+.028*Math.sin(i),(.08+i*.105)*u,z],s:.16,scale:[.19-.009*i,.14*u,.16],col:bark[2],forgeSolid:true});for(let i=0;i<9;i++){let h=i*2.39996;out.push({p:[x+.18*Math.cos(h)*u,(.75+.10*Math.sin(h))*u,z+.18*Math.sin(h)*u],s:.16,scale:[.20,.12,.20],col:leaf[i%5],forgeSolid:true})}}}
 else if(clip==='idle'||clip==='hit'){for(let [x,z] of allies)addDummy(x,z,true,es.some(e=>clock>=e.time&&clock<e.time+.4))}
 else addDummy(0,dist(),false,es.some(e=>clock>=e.time&&clock<e.time+.2));return out};
window.forgeVfxV2.register(H,f=>{
 const {t,clip,star,small,joint,ribbon,glow,ground}=f;let count=0,max=small?25:48;const R=(p,w,c,a)=>{if(a>.008&&count++<max&&p.every(q=>q.every(Number.isFinite)))ribbon(p,w,c,a)},G=(p,r,c,a)=>{if(a>.008&&count++<max&&p&&p.every(Number.isFinite))glow(p,r,c,a)},F=(p,x,z,c,a)=>{if(a>.008&&count++<max)ground(p,x,z,c,a)};
 if(clip==='attack'){for(let k of hands()){let power=extend(t,k);if(power<=.012)continue;let pts=vineCurve(viewer.W,viewer.jidx,k,t,small?12:24);if(typeof threeView==='undefined'||!threeView){R(pts,.16,'#506533',.95);R(pts,.08,'#a5bc66',.85)}R(pts,.035,star===3?gold:green,.72*power);let tip=pts.at(-1);G(tip,.13,star===3?gold:green,.54*power);for(let j=1;j<=3;j++){let q=pts[Math.floor(j*(pts.length-1)/4)],a=j*2.39996;R([q,[q[0]+.10*Math.cos(a),q[1]+.08,q[2]+.10*Math.sin(a)]],.045,star===3?gold:'#a9c46c',.48*power)}}let h=impact(),a=bell(t,h-.32,h-.04,h+.18);if(a>.01)for(let k of hands()){let pts=path(u=>sample(Math.max(0,t-.17*(1-u)),[k])[0],small?8:14);R(pts,.23,'#9b7952',.45*a);R(pts,.065,star===3?gold:green,.78*a);G(pts.at(-1),.16,green,.48*a)}let e=contact();if(e){let u=(t-e.time)/.48;if(u>=0&&u<1){let a=(1-u)**1.5;G(e.point,.15+.24*u,gold,.65*a);F([e.point[0],.052,e.point[2]],.14+.52*u,.13+.38*u,'#6b5737',.38*a);G([e.point[0],.11+.20*u,e.point[2]],.20+.22*u,'#8e7750',.26*a);for(let j=0;j<(small?3:6);j++){let h=j*2.39996;R(path(k=>[e.point[0]+Math.cos(h)*u*.65*k,e.point[1]+.30*Math.sin(pi*k)*u,e.point[2]+Math.sin(h)*u*.65*k],9),.035,j%2?green:'#aa8b52',a*.8)}}}return}
 if(clip==='cast'){
 // Life transfer has priority over decorative roots in the shared command budget.
 const es=events(),seed=es.filter(e=>['seed','seed_transfer'].includes(e.type)&&e.time<=t).at(-1);
 if(seed&&t<end){let a=S((t-seed.time)/.13)*(1-S((t-(end-.20))/.20)),p=seed.point;
 G(p,.13,green,.72*a);G(p,.07,'#eaffbc',.85*a);
 for(let j=0;j<(small?2:3);j++)R(path(u=>[p[0]+.10*Math.cos(u*tau+j*tau/3+t*3),p[1]+.10*Math.sin(u*tau+j*tau/3+t*3),p[2]-.035-.055*u],14),.025,green,.48*a);
 }
 for(let e of es){
 if(e.type==='seed_drain'){let a=bell(t,e.time-.07,e.time+.04,e.time+.25);G(e.point,.24,'#c7ed77',.65*a)}
 if(e.type==='seed_heal'){let u=(t-e.launch)/(e.time-e.launch);if(u>=0&&u<=1){let f=S(u),delta=sub(e.point,e.from),curve=k=>add(add(e.from,mul(delta,k)),[.09*Math.sin(pi*k),.32*Math.sin(pi*k),0]),tip=curve(f);R(path(k=>curve(Math.max(0,f-.42*(1-k))),12),.12,'#319f54',.65);R(path(k=>curve(Math.max(0,f-.30*(1-k))),10),.038,'#d7ff9a',.9);G(tip,.13,'#b4ff95',.88)}
 let a=bell(t,e.time,e.time+.07,e.time+.30);if(a>.008){G(e.point,.25,'#68e78b',.7*a);R(path(k=>[e.point[0]+.12*Math.sin(k*tau),e.point[1]-.32+.62*k,e.point[2]-.16],13),.056,'#b4ff95',.7*a)}}
 }
 let charge=bell(t,.04,.68,start);let release=bell(t,.66,.85,start+.08);if(release>.008&&targets().length){let q=targets()[0],origin=sample(.66,['R'])[0];if(origin){let u=S((t-.66)/(start-.66)),dest=[q[0],1.05,q[1]-.20],curve=k=>add(add(origin,mul(sub(dest,origin),k)),[0,.34*Math.sin(pi*k),0]),tip=curve(u);R(path(k=>curve(Math.max(0,u-.42*(1-k))),14),.12,'#508b39',release*.8);R(path(k=>curve(Math.max(0,u-.28*(1-k))),12),.04,'#d7f0a2',release*.9);G(tip,.13,green,release*.9)}}for(let k of ['L','R']){let p=joint('Hand'+k,0,-.08,.06);if(p&&charge>.01){G(p,.17+.16*charge,green,charge*.8);R(path(u=>[p[0]+.13*Math.sin(u*9+t*4),p[1]-.40*u,p[2]+.10*Math.cos(u*9+t*4)],13),.09,gold,.7*charge)}}
 for(let [x,z] of targets()){let spread=bell(t,start-.08,start+.22,start+.65);if(spread>.01){let q=S((t-start+.08)/.31);R(path(k=>[x*k*q,.05+.08*Math.sin(pi*k),z*k*q],16),.14,'#5d7839',spread*.78);R(path(k=>[x*k*q+.035*Math.sin(k*18),.07,z*k*q],16),.039,star===3?gold:green,spread*.85)}let u=(t-start)/(end-start);if(u<0||u>=1)continue;let grow=S(u*7),fade=1-S((u-.82)/.18),a=grow*fade;F([x,.049,z],.35+.20*grow,.35+.20*grow,'#68783a',.28*a);
 for(let j=0;j<(small?1:3);j++){let h=j*tau/(small?1:3);R(path(k=>[x+(.36-.19*k)*Math.cos(h+k*2.0),.055+1.04*k*grow,z+(.36-.19*k)*Math.sin(h+k*2.0)],14),.12,'#745333',.94*a);R(path(k=>[x+(.36-.19*k)*Math.cos(h+k*2.0),.065+1.04*k*grow,z+(.36-.19*k)*Math.sin(h+k*2.0)],14),.035,star===3?gold:green,.72*a)}
 if(star>=2){let pulse=Math.max(...[1.65,2.4,3.15,3.9].map(v=>bell(t,v-.07,v,v+.25)));G([x,.85,z],.31,green,.70*pulse)}}
 if(star===3&&targets().length){let a=bell(t,1.50,1.85,2.65);G([-.78,.4,.78],.5,gold,.65*a);for(let j=0;j<3;j++)R(path(k=>[-.78+.23*Math.cos(j*tau/3+k*2),.06+.95*k,.78+.23*Math.sin(j*tau/3+k*2)],12),.065,green,.7*a)}return}
 if((clip==='idle'||clip==='hit')&&training.enabled){let base=clip==='hit'?.15:.85,a=bell(t,base-.1,base+.14,base+.55);for(let [x,z] of allies){G([x,.85,z],.28,green,.6*a);for(let j=0;j<3;j++)R(path(k=>[x+.23*Math.cos(j*tau/3+k*2.2),.22+1.1*k,z+.23*Math.sin(j*tau/3+k*2.2)],14),.045,green,.65*a);if(star===3)for(let j=0;j<3;j++)R(path(k=>[x+.30*Math.cos(j*tau/3+k*1.8),.52+.64*k,z+.30*Math.sin(j*tau/3+k*1.8)],12),.055,gold,.65*a)}}
 if(star>=2&&clip!=='death'){let p=joint('Crown',0,.28,0);if(p)for(let j=0;j<(star===3?5:3);j++){let u=(t*.36+j*.27)%1,h=j*2.39996;G([p[0]+.32*Math.cos(h),p[1]-.33*u,p[2]+.23*Math.sin(h)],.035,star===3?gold:green,.42*Math.sin(pi*u))}}
});
let kit=null;
const vs='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fs='varying vec2 vUV;uniform float age;uniform float alpha;uniform float rank;void main(){vec2 p=vUV*2.-1.;float r=length(p);float th=atan(p.y,p.x+.0001);float twist=th+sin(r*9.+th*2.)*.19+r*.30;float trunk=1.-smoothstep(.045,.15,abs(sin(twist*4.)));float branches=(1.-smoothstep(.035,.13,abs(sin(twist*7.+r*12.))))*smoothstep(.28,.65,r);float taper=1.-smoothstep(.54,.96,r);float flow=pow(.5+.5*sin(r*14.-age*19.+sin(th*3.)),5.);float veins=max(trunk,branches*.63)*taper*smoothstep(.02,.12,r);vec3 c=mix(vec3(.21,.42,.09),vec3(.91,.70,.24),clamp((rank-1.)*.25+flow*.34,0.,1.));gl_FragColor=vec4(c,veins*(.28+.72*flow)*alpha);}';
function dispose(){if(!kit)return;kit.group.removeFromParent();kit.geo.dispose();for(let m of kit.meshes)m.material.dispose();kit=null}
function native(T,scene){if(id!==H||clip==='death'){dispose();return}if(clip!=='cast'||clock<start||clock>=end){if(kit)kit.group.visible=false;return}
 if(!kit||kit.scene!==scene){dispose();let group=new T.Group(),geo=new T.PlaneGeometry(1.2,1.2),meshes=Array.from({length:3},()=>{let mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,uniforms:{age:{value:0},alpha:{value:0},rank:{value:1}}}),m=new T.Mesh(geo,mat);m.rotation.x=-pi/2;m.renderOrder=3;group.add(m);return m});scene.add(group);kit={scene,group,geo,meshes}}
 kit.group.visible=true;let ts=targets(),u=(clock-start)/(end-start);for(let i=0;i<3;i++){let m=kit.meshes[i],p=ts[i];m.visible=!!p;if(!p)continue;m.position.set(p[0],.052,p[1]);m.material.uniforms.age.value=u;m.material.uniforms.alpha.value=S(u*7)*(1-S((u-.82)/.18))*.67;m.material.uniforms.rank.value=star}}
// Native, depth-tested, continuous braided vine geometry. No per-frame GPU allocations.
let vineKit=null;
const vineVS='varying vec2 vUV;varying vec3 vN;void main(){vUV=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const vineFS='varying vec2 vUV;varying vec3 vN;uniform float tm;uniform float rank;uniform float power;void main(){float grain=.5+.5*sin(vUV.x*43.+sin(vUV.y*22.)*.85+vUV.y*9.);float fissure=pow(1.-grain,8.);float ridge=pow(grain,6.);float flow=pow(.5+.5*sin(vUV.y*31.-tm*13.+vUV.x*6.283),8.);float moss=smoothstep(.15,.83,.5+.5*sin(vUV.y*13.+cos(vUV.x*18.)*2.));vec3 c=mix(vec3(.21,.105,.043),vec3(.31,.43,.13),moss);c*=.62+.38*grain;c*=1.-.45*fissure;float light=.45+.55*max(0.,dot(normalize(vN),normalize(vec3(.4,.8,.6))));vec3 magic=mix(vec3(.33,.86,.23),vec3(1.,.72,.23),step(2.5,rank));c=c*light+magic*ridge*(.045+.32*flow)*power;gl_FragColor=vec4(c,1.);}';
function disposeVines(){if(!vineKit)return;vineKit.group.removeFromParent();for(let m of vineKit.meshes){m.geometry.dispose();m.material.dispose()}vineKit=null}
function nativeVines(T,scene){
 if(id!==H||clip==='death'){disposeVines();return}let e=clip==='attack'?Math.max(...hands().map(k=>extend(clock,k))):0;if(e<.008||!viewer?.W?.length){if(vineKit)vineKit.group.visible=false;return}
 const N=24,K=8;
 if(!vineKit||vineKit.scene!==scene){disposeVines();let group=new T.Group(),meshes=[];for(let i=0;i<6;i++){let pos=new Float32Array((N+1)*(K+1)*3),uv=new Float32Array((N+1)*(K+1)*2),idx=[];for(let u=0;u<=N;u++)for(let v=0;v<=K;v++){let k=u*(K+1)+v;uv[k*2]=v/K;uv[k*2+1]=u/N;if(u<N&&v<K)idx.push(k,k+1,k+K+1,k+1,k+K+2,k+K+1)}let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);let m=new T.ShaderMaterial({vertexShader:vineVS,fragmentShader:vineFS,side:T.DoubleSide,uniforms:{tm:{value:0},rank:{value:1},power:{value:0}}});let mesh=new T.Mesh(g,m);mesh.frustumCulled=false;group.add(mesh);meshes.push(mesh)}scene.add(group);vineKit={scene,group,meshes}}
 vineKit.group.visible=true;for(let k=0;k<2;k++){let side=k===0?'L':'R',power=extend(clock,side),active=activeHand(side)&&power>.008,pts=active?vineCurve(viewer.W,viewer.jidx,side,clock,N):null;for(let j=0;j<3;j++){let m=vineKit.meshes[k*3+j];m.visible=active;if(!active)continue;let pos=m.geometry.attributes.position.array;for(let u=0;u<=N;u++){let f=u/N,p=pts[u],dir=norm(sub(pts[Math.min(N,u+1)],pts[Math.max(0,u-1)])),right=norm(cross(dir,[0,1,0]));if(Math.hypot(...right)<.01)right=[1,0,0];let up=norm(cross(right,dir)),a=j*tau/3+f*tau*2.2,braid=.045*Math.sin(pi*f)*power,center=add(p,add(mul(right,Math.cos(a)*braid),mul(up,Math.sin(a)*braid))),rad=(.044+.007*star)*(1-.45*f)*Math.min(1,power*5);
 for(let v=0;v<=K;v++){let angle=v*tau/K;let q=add(center,add(mul(right,Math.cos(angle)*rad),mul(up,Math.sin(angle)*rad)));pos.set(q,(u*(K+1)+v)*3)}}
 m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();m.material.uniforms.tm.value=clock;m.material.uniforms.rank.value=star;m.material.uniforms.power.value=power}}
}
// Pooled native seed and living armor. Armor follows the healed recipient, not the caster.
let supportKit=null;
const supportVS='varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const supportFS='varying vec3 vP;varying vec3 vN;uniform float tm;uniform float power;uniform float mode;void main(){vec3 p=normalize(vP);float az=atan(p.z,p.x+.00001);float bands=.5+.5*sin(p.y*18.+sin(az*5.)*1.6);float veins=pow(.5+.5*sin(az*8.+p.y*13.+sin(p.y*7.)*.6),9.);float pulse=.5+.5*sin(tm*5.-p.y*9.);float edge=pow(1.-abs(normalize(vN).z),2.);if(mode<.5){vec3 c=mix(vec3(.10,.24,.055),vec3(.76,1.,.34),clamp(veins*.7+pulse*.36+edge*.35,0.,1.));gl_FragColor=vec4(c,power);}else{float lobes=abs(sin(az*5.+sin(p.y*8.)*.8));float plates=smoothstep(.30,.75,lobes)*smoothstep(.20,.72,bands);float seams=pow(1.-lobes,7.);float a=(plates*.27+seams*.46+veins*.32+edge*.14)*power;vec3 c=mix(vec3(.22,.39,.09),vec3(.94,.77,.24),clamp(seams*.65+veins*.25+pulse*.12,0.,1.));gl_FragColor=vec4(c,a);}}';
function disposeSupport(){if(!supportKit)return;supportKit.group.removeFromParent();supportKit.geo.dispose();for(let m of supportKit.meshes)m.material.dispose();supportKit=null}
function nativeSupport(T,scene){if(id!==H||clip==='death'){disposeSupport();return}if(clip!=='cast'||clock<start||clock>=end){if(supportKit)supportKit.group.visible=false;return}
 if(!supportKit||supportKit.scene!==scene){disposeSupport();let group=new T.Group(),geo=new T.SphereGeometry(1,20,14),meshes=Array.from({length:4},(_,j)=>{let mat=new T.ShaderMaterial({vertexShader:supportVS,fragmentShader:supportFS,transparent:j>0,depthWrite:j===0,depthTest:true,side:T.FrontSide,toneMapped:false,uniforms:{tm:{value:0},power:{value:0},mode:{value:j===0?0:1}}}),m=new T.Mesh(geo,mat);m.visible=false;m.renderOrder=j?4:1;group.add(m);return m});scene.add(group);supportKit={scene,group,geo,meshes}}
 supportKit.group.visible=true;for(let m of supportKit.meshes)m.visible=false;let es=events(),seed=es.filter(e=>['seed','seed_transfer'].includes(e.type)&&e.time<=clock).at(-1);
 if(seed){let m=supportKit.meshes[0],power=S((clock-seed.time)/.13)*(1-S((clock-(end-.16))/.16));let pulse=es.filter(e=>e.type==='seed_drain').reduce((n,e)=>Math.max(n,bell(clock,e.time-.07,e.time+.02,e.time+.2)),0);m.visible=power>.005;m.position.set(seed.point[0],seed.point[1],seed.point[2]-.04);m.scale.set(.10*power*(1+.28*pulse),.13*power*(1+.28*pulse),.085*power);m.material.uniforms.tm.value=clock;m.material.uniforms.power.value=power;}
 let j=1;for(let e of es.filter(e=>e.type==='seed_armor'&&e.time<=clock&&clock<e.time+e.duration)){let m=supportKit.meshes[j++];if(!m)break;let a=S((clock-e.time)/.18)*(1-S((clock-(end-.18))/.18));m.visible=a>.005;m.position.set(e.point[0],e.point[1],e.point[2]);m.scale.set(.36,.52,.30);m.rotation.y=.12*Math.sin(clock*1.7);m.material.uniforms.tm.value=clock;m.material.uniforms.power.value=a*.85}
}
const oldNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){oldNative?.(T,scene,camera,renderer);try{native(T,scene);nativeVines(T,scene);nativeSupport(T,scene)}catch(e){if(kit)kit.group.visible=false;if(vineKit)vineKit.group.visible=false;if(supportKit)supportKit.group.visible=false;console.warn('Vernedub native VFX',e)}};
const oldU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return oldU.call(this,dt)};
const oldP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldP(t)};const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};const oldE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oldE(dt)};
const oldC=trainingContact;trainingContact=function(){if(id!==H)return oldC();return training.contact=clip==='attack'?contact():events().find(e=>e.type==='root')||null};
const oldS=syncTraining;syncTraining=function(){if(id!==H)return oldS();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let ev=events().filter(e=>e.time<=clock);el.textContent=(clip==='cast'?'ЖИВЕ КОРІННЯ':clip==='attack'?['ПРЯМИЙ УДАР ЛІАНОЮ','РОЗМАШИСТА ЛІАНА','ПОДВІЙНИЙ УДАР ЛІАНАМИ'][V()]:'МІЦНИЙ ДУБ')+(clip==='cast'&&!targets().length?' · ПОЗА ДАЛЬНІСТЮ':'')+(ev.length?' · '+[...new Set(ev.map(e=>({hit:'контакт',root:'утримання',root_tick:'періодична шкода',seed:'насіння / −50% швидкості',seed_transfer:'перехід насіння',seed_drain:'висмоктування',seed_heal:'лікування',seed_armor:'жива броня +5',summon:'бойове дерево',regen:'регенерація',armor:'броня'})[e.type]))].join(' / '):'');el.style.color=green;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.10,clip==='cast'?Math.min(dist(),2.6)*.37:clip==='attack'?Math.min(dist(),2.6)*.38:training.enabled?Math.min(dist(),2)*.22:0];viewer.dist=(clip==='cast'?7:clip==='attack'?6.4:5.7)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();let a=document.querySelector('[data-id="vernedub"] .avatar');if(a)a.textContent='ВД'};let opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.vernedubQA={model:MODELS[H],pose,events,contact,duration:D,variant:V,targets,vineCurve,extend,lashPeak,sample,maxReach,seedTimeline,seedRecipients,seedEvents,shader:{vertex:vs,fragment:fs,vineVertex:vineVS,vineFragment:vineFS,supportVertex:supportVS,supportFragment:supportFS}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();

/* FORGE_PARITY_V9 — rank-aware choreography accents across the live roster. */
;(function installParityV9(){
 'use strict';
 const base=window.forgeParityV8?.paint,oldMaterial=window.forgeParityV8?.material;
 const specs={
  zmey:['#542329','#ef6935','#ffd577',15,.38,['HeadC','HeadL','HeadR','Mouth']],
  vovkulaka:['#762737','#df493b','#ffe3bd',15,.31,['FistR','LowerArmR','Head']],
  mouse:['#54269c','#bd6aff','#fff0ff',16,.42,['Blade','Crystal','HandR']],
  hare:['#1959ab','#43dfff','#e7ffff',17,.34,['RBlade','BladeR','HandR','FootR']],
  frog:['#176879','#51d9c8','#eafff7',17,.40,['Mouth','Head','HandR']],
  crayfish:['#425322','#92cf43','#efffb0',18,.39,['ClawL','ClawR','Tail']],
  goats:['#244e90','#76dcff','#efffff',17,.36,['HandR','Head','Staff']],
  bull:['#60351d','#d99038','#fff0b0',18,.43,['Mace','Hammer','HandR']],
  fox:['#4b236f','#b67bff','#fff0ff',16,.38,['LBlade','RBlade','HandR']],
  ramrider:['#713a22','#df8b43','#ffe6a4',18,.40,['Saber','Blade','HandR']],
  sirko:['#145e52','#55d7aa','#e4fff0',17,.42,['Hammer','Mace','HandR']],
  ivasyk:['#155b78','#52d4e5','#e7ffff',17,.41,['Paddle','Oar','HandR','Head']],
  kolobok:['#70411f','#f3ad36','#fff2c4',18,.37,['Rapier','Blade','HandR']],
  duckhealer:['#4d6d25','#86d746','#f2ffd2',17,.36,['Bill','HandR','HandL']],
  masha:['#6e376f','#d274c5','#ffe6ff',16,.41,['HandR','HandL','Head']],
  hedgehog:['#69472f','#d09256','#fff0d2',18,.39,['FistR','FistL','Quill0']],
  magpie:['#4f2c77','#bf85ff','#f8efff',16,.42,['Crystal','HandR','Beak']],
  ryaba:['#70461d','#e9ae3a','#fff2be',18,.38,['Beak','Head','HandR']],
  kotsky:['#49265f','#b077e5','#ffedff',16,.43,['Saber','Rapier','HandR']],
  greywolf:['#195b58','#57d9bc','#e5fff4',17,.36,['FLPaw','FRPaw','Head']],
  mavka:['#2d7d4a','#a7f873','#f2ffe0',17,.40,['PalmR','PalmL','HandR']],
  domovyk:['#773c1c','#ffb04b','#fff1c8',18,.40,['Staff','HandR']],
  mykyta:['#355d3d','#81d58d','#f0ffe0',19,.42,['Staff','HandR','HandL']],
  emelia:['#87331f','#ed7836','#fff0bb',18,.38,['Saber','Sword','HandR']],
  pike:['#28647a','#6ce5f1','#f0ffff',17,.41,['Mouth','Head','HandR']],
  ivan:['#7a321d','#f18b30','#fff0a8',18,.39,['Club','HandR']],
  sivka:['#38566f','#79d9ee','#f0ffff',17,.42,['HoofFR','FHoofR','Head']],
  snigur:['#527fae','#a6e2ff','#f5ffff',17,.39,['HandL','HandR','Head']],
  dereza:['#586537','#b5d77b','#fbf3d9',18,.40,['Axe','HandR','Head']],
  nesmiyanna:['#47356f','#b19aff','#fff0ff',16,.42,['HandL','HandR','Staff']],
  sumy_twins:['#265b69','#68d8d1','#edffff',16,.40,['HandR','HandL','Staff']],
  silverhoof:['#425d72','#91d9e3','#f5ffff',17,.41,['Muzzle','Head','HoofFR']],
  humpback:['#71401f','#e3a23d','#fff0b8',18,.39,['Club','Mane0','HandR']],
  tsarevich:['#51446c','#d5b6ff','#fff4d8',16,.40,['Sword','Saber','HandR']],
  vernyhora:['#66513b','#c79a57','#fff0c8',20,.39,['FistR','Hammer','HandR']],
  vernedub:['#385543','#91c777','#efffe0',19,.40,['Staff','HandR','Head']]
 };
 const ranged=new Set(['zmey','frog','goats','ivasyk','duckhealer','masha','magpie','ryaba','mavka','mykyta','pike','snigur','nesmiyanna','sumy_twins','silverhoof','humpback']);
 const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),curve=(fn,n=10)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 function contact(){if(!training?.enabled||typeof trainingContact!=='function')return null;try{const h=trainingContact();return h&&Number.isFinite(h.time)&&valid(h.point)?h:null;}catch{return null;}}
 function paint(f){
  if(base)base(f);
  const spec=specs[f.id];if(!spec||f.clip!=='attack'||f.t<=0||f.t>=f.duration||f.id==='mouse'||f.id==='hare')return;
  const [shadow,color,core,material,phase,sockets]=spec,rank=Math.max(1,Math.min(3,f.star||1)),small=f.small;
  let used=0;const limit=small?3:5;
  const ribbon=(...a)=>{if(used++<limit)f.ribbon(...a);};
  const glow=(...a)=>{if(used++<limit)f.glow(...a);};
  let origin=null;for(const name of sockets){origin=f.joint(name,0,0,.10);if(valid(origin))break;}
  if(!valid(origin))origin=f.joint('Root',0,.66,.12);
  if(!valid(origin))return;
  const release=f.duration*phase,pre=f.clip==='attack'?.20:.30,wind=sat((f.t-(release-pre))/pre),eased=wind*wind*(3-2*wind);
  if(f.t<release&&eased>.04)glow(origin,.085+.035*rank,color,.24*eased);
  const hit=f.clip==='attack'?contact():null,z=typeof trainingDistance==='function'?trainingDistance():3.6;
  const target=hit?.point||(training?.enabled?[0,1.05,Math.max(.7,z)]:null),end=hit?.time||release+Math.min(.48,.16+Math.abs(z)*.055);
  const live=f.t>=release&&f.t<end+.12;
  if(live){
   const u=sat((f.t-release)/Math.max(.08,end-release)),fade=Math.min(1,u*7,(1-sat((f.t-end)/.12))*8);
   if(ranged.has(f.id)&&valid(target)){
    const at=v=>{const p=mix(origin,target,v);p[1]+=(.16+.045*rank)*Math.sin(Math.PI*v);return p;};
    const head=at(u),tail=at(Math.max(0,u-.30));
    ribbon(curve(v=>mix(tail,head,v),9),.041+.008*(rank-1),shadow,.58*fade);
    if(rank>=2)ribbon(curve(v=>{const p=at(Math.max(0,u-.20+v*.20));p[1]+=.035*Math.sin(v*Math.PI);return p;},7),.015,color,.70*fade);
    glow(head,.065+.014*rank,color,.56*fade);
   }else{
    const angle=(f.id.length%2?1:-1),span=1.34+.08*(rank-1),rad=.24+.08*rank;
    const arc=curve(v=>{const a=(-.82+span*v)*angle;return [origin[0]+rad*Math.sin(a),Math.max(.06,origin[1]+.28*Math.cos(a)+.11*Math.sin(v*Math.PI)),origin[2]-.16+.32*v];},10);
    ribbon(arc,.052+.009*(rank-1),shadow,.60*fade);
    if(rank>=2)ribbon(arc.map((p,i)=>[p[0],p[1]+.025*Math.sin(i/10*Math.PI),p[2]]),.018,color,.72*fade);
    if(rank===3&&f.t<end+.08)glow(arc[7],.07,core,.37*fade);
   }
  }
  if(hit){const age=f.t-hit.time;if(age>=0&&age<.20){const k=1-age/.20,p=hit.point;glow(p,.20*k,core,.76*k);ribbon(curve(v=>[p[0]+(v-.5)*.28*k,p[1]+.12*Math.sin(v*Math.PI)*k,p[2]],6),.028*k,color,.68*k);}}
 }
 // V9.1: VFX only. Native pose/IK/world-matrix corrections are authoritative.
 // Never recompute FK after a hero's final pose or mutate its local channels here.
 const api=window.forgeParityV8;if(api){api.paint=paint;api.material=(hero,o)=>{if(o?.smoke)return oldMaterial?.(hero,o)??9;const s=specs[hero];if(!s)return oldMaterial?.(hero,o)??19;const rank=Math.max(1,Math.min(3,typeof star==='number'?star:1));return 15+((s[3]-15+(rank-1)*2)%7);};}
 window.forgeParityV9={version:9,revision:1,posePolicy:'native-authoritative',roster:Object.keys(specs),coverage:()=>Object.keys(info).map(id=>{const joints=Array.isArray(MODELS[id]?.joints)?MODELS[id].joints:[],root=joints.some(j=>j.n==='Root'&&j.p===null),body=joints.some(j=>j.n==='Body'&&j.p==='Root');return{id,covered:!!specs[id],profile:window.forgeVfxV2?.ids().includes(id),pose:'native-authoritative'};})};
})();

/* FROG_ASTRAL_R3 — planted hind feet, anatomically constrained forelimbs, fixed release sockets. */
(function installFrogAstral(){
'use strict';
const H='frog', M=MODELS[H];if(!M||M.meta?.frogAstral)return;
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},PI=Math.PI,TAU=PI*2;
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const deep='#285b77',jade='#3a9692',mint='#84d9bf',cream='#d8efd1',violet='#a88de2',pink='#eac1ed',white='#efffff';
const oldParts=M.parts.slice(), parts=M.parts;
parts.length=0;
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:'FA_'+j+'_'+parts.length,j,c,s,col,st,em});}
function oval(j,center,r,rows,cols,paint,st=[1,3]){
 const [cx,cy,cz]=center,[rx,ry,rz]=r,dy=2*ry/rows,dx=2*rx/cols;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const yy=-ry+(y+.5)*dy,xx=-rx+(x+.5)*dx,k=1-(xx/rx)**2-(yy/ry)**2;
  if(k<.07)continue;
  const z=rz*Math.sqrt(k),mid=cz+.04*z;
  B(j,[cx+xx,cy+yy,(cz-z+mid)/2],[dx+.002,dy+.002,mid-cz+z+.002],paint(xx/rx,yy/ry,-1),st);
  B(j,[cx+xx,cy+yy,(cz+z+mid)/2],[dx+.002,dy+.002,cz+z-mid+.002],paint(xx/rx,yy/ry,1),st);
 }
}
const skin=(x,y,z)=>z<0?y>.25?'#296c81':deep:Math.abs(x)<.50&&y<-.10?mint:y>.25?'#59a9ac':jade;
oval('Body',[0,.02,0],[.57,.48,.40],9,9,skin);
oval('Head',[0,.02,.025],[.65,.37,.45],9,11,(x,y,z)=>z<0?deep:y<-.22?mint:y>.25?'#56a5a9':jade);
oval('Throat',[0,-.045,.055],[.36,.27,.25],7,7,(x,y,z)=>z>0?Math.abs(x)<.6?cream:'#96c7c0':jade,[1,3]);
for(let side of [-1,1]){
 const h=side>0?'L':'R';
 oval(h+'Thigh',[side*.075,-.12,-.065],[.32,.34,.31],7,7,skin);
 oval(h+'Shin',[0,-.115,.04],[.135,.19,.15],5,5,skin);
 oval(h+'Arm',[0,-.13,.025],[.125,.19,.14],5,5,skin);
 oval(h+'Fore',[0,-.11,.025],[.105,.155,.13],5,5,skin);
 // Webbing is retained and extended into tapered toes and adhesive pads.
 for(const p of oldParts.filter(p=>p.j===h+'Foot'||p.j===h+'Hand')){
  const q={...p,c:p.c.slice(),s:p.s.slice(),col:p.n.includes('tip')?cream:p.n.includes('toe')||p.n.includes('finger')?mint:jade};
  parts.push(q);
 }
 for(let i=0;i<3;i++)B(h+'Hand',[(i-1)*.075,-.025,.23],[.065,.055,.07],mint);
 // Raised eye sockets maintain the original eyelid joint and forward-facing pupil.
 for(const p of oldParts.filter(p=>p.j==='Lid'+h||p.j==='Head'&&p.n.endsWith(' '+h)&&/eye|iris|pupil|nostril|cheek/.test(p.n)||p.j==='Head'&&p.n.startsWith('brow socket '+h+' '))){
  let q={...p,c:p.c.slice(),s:p.s.slice()};
  if(/brow socket|lid|cheek/.test(p.n))q.col=jade;
  if(p.n.includes('surround')||p.n.includes('nostril'))q.col='#173c51';
  if(p.n.startsWith('iris'))q.col=p.n.includes('shine')?'#c5adf3':'#9574d4';
  if(p.n.startsWith('pupil'))q.col='#102536';
  parts.push(q);
 }
 for(let i=0;i<3;i++)B('Head',[side*(.42+.044*i),-.07+.023*i,.445-.055*i],[.046,.043,.028],cream);
 // Tapered lotus fins: first form has a small leaf, second expands into two petals, third develops a crown of longer fins.
 const leaf='Leaf'+h;
 for(let i=0;i<7;i++){
  const u=i/6,x=side*(.025+.26*u),y=-.035-.19*u,z=-.025-.35*u,w=.25*Math.sin(PI*(.14+.76*u));
  B(leaf,[x,y,z],[Math.max(.055,w),.077-.025*u,.145],i%2?deep:jade);
  B(leaf,[x,y+.045,z],[.025,.022,.14],mint);
 }
 for(let i=0;i<8;i++){
  const u=i/7,x=side*(.03+.36*u),y=.07+.17*Math.sin(PI*u)-.20*u,z=-.07-.48*u,w=.32*Math.sin(PI*(.12+.80*u));
  B(leaf,[x,y,z],[Math.max(.05,w),.065,.15],i%2?violet:'#615c9d',[2,3]);
  B(leaf,[x,y+.041,z],[.025,.019,.13],pink,[2,3]);
  if(i<7)B(leaf,[x+side*.12,y+.14,z-.08],[Math.max(.045,w*.72),.046,.15],i%2?'#79c8d6':'#9b95d9',[3,3]);
 }
 for(let i=0;i<6;i++){
  const u=i/5;
  B('Head',[side*(.13+.34*u),.37+.18*Math.sin(PI*u),-.13-.13*u],[.10,.10+.10*Math.sin(PI*u),.12],i%2?pink:violet,[3,3]);
 }
}
for(const p of oldParts.filter(p=>p.j==='Jaw'||p.j==='Head'&&['broad muzzle','muzzle center','mouth inner'].includes(p.n))){
 parts.push({...p,c:p.c.slice(),s:p.s.slice(),col:p.n==='mouth inner'?'#24334b':p.n==='tongue'?'#b780a0':p.n==='chin'?cream:jade});
}
for(let i=0;i<5;i++){
 let a=(i-2)*.24;
 B('Head',[a,.35+.06*(1-Math.abs(a)),.03],[.09,.075,.10],i%2?violet:mint,[2,3]);
}
B('Head',[0,.53,.015],[.16,.19,.13],pink,[3,3],.22);
B('Body',[0,.19,.39],[.11,.13,.06],violet,[2,3],.12);
for(let i=0;i<5;i++)B('Cloak',[0,.13-i*.07,-.12-i*.035],[.15-.012*i,.08,.08],i%2?mint:deep,[1,3]);
M.meta={...(M.meta||{}),frogAstral:'R3'};

const oldPose=frogPose,baseDuration=frogDuration;
let phaseMode='proc';
const phaseTimes={start:.37,hidden:.55,return:1.04,end:1.25};
function phaseAmount(t){if(clip!=='hit'||phaseMode!=='proc')return 0;const a=phaseTimes;return S((t-a.start)/(a.hidden-a.start))*S((a.end-t)/(a.end-a.return));}
frogDuration=function(){return clip==='cast'?2.90:clip==='attack'?1.32:clip==='hit'?1.95:baseDuration();};
frogTiming=function(){
 const cast=clip==='cast',z=training.enabled?trainingDistance():cast?5.4:3.4,range=cast?8:6;
 const release=cast?.74:[.42,.48,.54][variant()],end=cast?Math.min(range,z+.75):Math.min(range,z);
 const finish=release+(cast?1.12:.52);
 return {z,range,end,release,finish,impact:finish};
};
const variant=()=>((attackIndex-1)%3+3)%3;
const joint=(n,x=0,y=0,z=0)=>{const m=viewer.W[viewer.jidx[n]];return m?vfxPoint(m,x,y,z):null;};
const mouth=()=>joint('Head',0,-.12,.78);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sum=(a,b)=>a.map((v,i)=>v+b[i]),norm=a=>mul(a,1/(Math.hypot(...a)||1));
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const world=n=>viewer.W[viewer.jidx[n]],pos=n=>world(n).slice(12,15);
function setWorld(n,m){viewer.W[viewer.jidx[n]]=m;}
function swingAt(m,oldDir,newDir,origin){
 const a=norm(oldDir),b=norm(newDir),d=dot(a,b);
 let q;if(d<-.9999){const other=Math.abs(a[0])<.8?[1,0,0]:[0,1,0],axis=norm(sub(other,mul(a,dot(a,other))));q=[...axis,0];}else q=mvSwing(a,b);
 const r=mvMul(mvTRS([0,0,0],q),m);r.splice(12,3,...origin);return r;
}
// Analytic two-link IK: endpoints remain attached to the original bones.
// Pole fixes the knee/elbow bend direction instead of allowing an inside-out flip.
function solveChain(upper,lower,tip,target,pole,levelTip){
 const A=pos(upper),B=pos(lower),E=pos(tip),u=world(upper),l=world(lower),e=world(tip);
 const l1=Math.hypot(...sub(B,A)),l2=Math.hypot(...sub(E,B));
 if(l1<.001||l2<.001)return;
 const D=sub(target,A),d=clampN(Math.hypot(...D),Math.abs(l1-l2)+.012,l1+l2-.012),axis=norm(D);
 let bend=sub(pole,mul(axis,dot(pole,axis)));
 if(Math.hypot(...bend)<.001)bend=sub([0,0,1],mul(axis,axis[2]));
 bend=norm(bend);
 const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
 const knee=sum(sum(A,mul(axis,x)),mul(bend,h)),end=sum(A,mul(axis,d));
 setWorld(upper,swingAt(u,sub(B,A),sub(knee,A),A));
 setWorld(lower,swingAt(l,sub(E,B),sub(end,knee),knee));
 if(levelTip){
  // Feet face forward and lie on the ground, independent of shin twist.
  setWorld(tip,mvTRS(end,mvQaxis([0,1,0],viewer.face||0)));
 }else{
  setWorld(tip,swingAt(e,sub(E,B),sub(end,knee),end));
  if(tip==='RHand'&&viewer.jidx.Staff!==undefined){const j=viewer.J[viewer.jidx.Staff];setWorld('Staff',mvMul(world(tip),mvTRS(j.t,[0,0,0,1])));}
 }
}
function footBottom(h){
 let lo=Infinity;const m=world(h+'Foot');
 for(const p of viewer.model.parts){if(p.j!==h+'Foot'||p.st&&(star<p.st[0]||star>p.st[1]))continue;
  const y=vfxPoint(m,...p.c)[1],ext=(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2])*.5;
  lo=Math.min(lo,y-ext);
 }return lo;
}
function constrainLimbs(t){
 const combat=clip==='attack'||clip==='cast',phase=clip==='hit'&&phaseMode==='proc',ph=phaseAmount(t);
 if(clip==='death')return;
 const root=world('Root'),baseX=viewer.pos?.[0]||0,baseZ=viewer.pos?.[1]||0;
 const face=viewer.face||0,rot=mvQaxis([0,1,0],face),local=(x,y,z)=>sum([baseX,0,baseZ],mvQrotV(rot,[x,y,z]));
 // During a grounded action the hip must not outrun the available leg reach.
 const airborne=clip==='jump'||clip==='walk'||clip==='victory'||(phase&&ph>.01);
 if(!airborne){
  const maxY=.65,excess=Math.max(0,root[13]-maxY);
  if(excess)for(const m of viewer.W)m[13]-=excess;
  for(const [h,sgn] of [['L',1],['R',-1]]){
   const target=local(sgn*.69,.086,.14);
   solveChain(h+'Thigh',h+'Shin',h+'Foot',target,mvQrotV(rot,[sgn*.83,.04,-.55]),true);
  }
  const low=Math.min(footBottom('L'),footBottom('R'));
  if(Number.isFinite(low)&&low<.028)for(const m of viewer.W)m[13]+=.028-low;
 }else{
  // Preserve the flight arc but keep the webbed feet out of the floor on landing.
  const low=Math.min(footBottom('L'),footBottom('R'));
  if(Number.isFinite(low)&&low<.028)for(const m of viewer.W)m[13]+=.028-low;
 }
 // Hands cannot sweep across the mouth, enter the belly, or cross the other hand.
 const body=world('Body'),b=body.slice(12,15),f=norm([body[8],0,body[10]]),side=norm([body[0],0,body[2]]);
 for(const [h,sgn] of [['L',1],['R',-1]]){
  const hand=pos(h+'Hand'),delta=sub(hand,b),x=dot(delta,side)*sgn,z=dot(delta,f),y=delta[1];
  const wide=clampN(x,.65,.94),front=clampN(z,-.11,.68),height=clampN(y,-.48,.26);
  if(Math.abs(wide-x)>.002||Math.abs(front-z)>.002||Math.abs(height-y)>.002){
   const target=sum(sum(sum(b,mul(side,sgn*wide)),mul(f,front)),[0,height,0]);
   const pole=sum(mul(side,sgn*.85),mul(f,-.35));pole[1]=-.45;
   solveChain(h+'Arm',h+'Fore',h+'Hand',target,pole,false);
  }
 }
}

frogPose=function(t){
 const combat=clip==='attack'||clip==='cast';
 if(!combat){
  oldPose(t);
  if(clip==='hit'&&phaseMode==='proc'){
   const P=viewer.pose,j=n=>P[viewer.jidx[n]],a=phaseAmount(t),rise=S((t-.18)/.19)*S((1.43-t)/.18);
   j('Root').t[2]=0;j('Root').t[1]=.20*rise+.25*a;
   j('Body').r[0]=-12*rise;j('Head').r[0]=-7*rise;j('Jaw').r[0]=4*rise;
   for(const [h,sgn] of [['L',1],['R',-1]]){
    j(h+'Arm').r[0]=-40*rise;j(h+'Arm').r[2]=sgn*32*rise;
    j(h+'Fore').r[0]=-27*rise;j(h+'Thigh').r[0]=-25*rise;j(h+'Shin').r[0]=34*rise;
    j('Leaf'+h).r[0]=-24*rise;j('Leaf'+h).r[2]=sgn*24*rise;
   }
  }
  const a=viewer.pose[viewer.jidx.RArm];
  // Remove staff-carrying shoulder bias now that the hands are free.
  if(a){a.r[2]+=32+(['idle','walk','victory'].includes(clip)?25:0);}
  viewer._fk(0);
 }else{
  const P=viewer.pose;for(const p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0;}
  const j=n=>P[viewer.jidx[n]],r=(n,i,v)=>j(n).r[i]+=v,tr=(n,i,v)=>j(n).t[i]+=v,K=(...frames)=>KF(t,frames);
  const {release,finish,z,range}=frogTiming(),cast=clip==='cast',D=frogDuration(),v=variant(),side=v===1?-1:1;
  const wind=K([0,0],[release*.37,.55],[release-.105,1],[release-.035,.88],[release+.035,0],[D,0]);
  const snap=K([0,0],[release-.12,0],[release,1],[release+.14,.80],[release+.37,0],[D,0]);
  const follow=K([0,0],[release,0],[release+.12,1],[release+.31,.35],[D,0]);
  const charge=cast?1.35:1,turn=cast?0:v===2?0:side;
  tr('Root',1,-(cast?.19:.13)*wind+(cast?.04:.02)*snap);
  tr('Root',2,-.10*wind+.16*snap);tr('Root',0,-.065*turn*wind+.05*turn*snap);
  r('Body',0,(cast?26:19)*wind-(cast?36:28)*snap+12*follow);r('Body',1,turn*(29*wind-23*snap));
  r('Head',0,-12*wind+10*snap-6*follow);r('Head',1,-turn*(16*wind-10*snap));
  r('Jaw',0,7*wind+28*snap*charge+5*follow);tr('Throat',2,.14*wind*charge);tr('Throat',1,.08*wind);
  r('Cloak',0,17*wind-26*snap+9*follow);
  for(const [h,sgn] of [['L',1],['R',-1]]){
   const lead=sgn===side||cast||v===2;
   r(h+'Arm',0,(lead?22:12)*wind-(lead?(cast?61:54):32)*snap+9*follow);
   r(h+'Arm',2,sgn*(25+15*wind+12*snap));
   r(h+'Fore',0,-24*wind-12*snap+8*follow);
   r(h+'Hand',0,8*wind-12*snap);
   r(h+'Thigh',0,22*wind-15*snap);r(h+'Shin',0,-26*wind+11*snap);
   r('Leaf'+h,0,-12*wind+34*snap-14*follow);r('Leaf'+h,2,sgn*(8*wind-15*snap));
  }
  // Hold a readable casting stance as the orb travels, then recover in place.
  if(cast){
   const focus=K([0,0],[release,0],[release+.18,1],[finish-.08,.7],[finish+.36,0],[D,0]);
   r('Body',0,-9*focus);r('Head',0,6*focus);
   for(const h of ['L','R']){r(h+'Arm',0,-12*focus);r('Leaf'+h,0,-12*focus);}
  }
  viewer.amb=t;viewer._fk(0);
 }
 // Final world-space IK; do not run FK again after these corrections.
 if(clip==='death'){if(!combat)oldPose(t);}else constrainLimbs(t);
};
frogSocket=function(t){
 const P=viewer.pose,W=viewer.W,A=viewer.amb;
 try{viewer.pose=viewer._emptyPose();viewer.W=[];frogPose(t);return mouth();}
 finally{viewer.pose=P;viewer.W=W;viewer.amb=A;}
};
frogEvents=function(t){
 const e=[];
 if(clip==='hit'&&phaseMode==='proc'){
  const a=phaseTimes;
  if(t>=a.start)e.push({type:'phase_enter',time:a.start,preview:true});
  if(t>=a.hidden)e.push({type:'phase_shift',time:a.hidden,duration:a.return-a.hidden,invulnerable:true,preview:true});
  if(t>=a.return)e.push({type:'phase_exit',time:a.return,preview:true});
  if(star===3&&t>=a.end){const z=trainingDistance(),to=[0,1.04,Math.min(6,z)];e.push({type:'projectile_release',time:a.end,source:'phase_exit',to,preview:true});if(training.enabled&&z<=6&&t>=a.end+.45)e.push({type:'hit',time:a.end+.45,point:to,preview:true});}
  return e;
 }
 if(!['attack','cast'].includes(clip))return e;
 const {z,release,finish,end,range}=frogTiming(),cast=clip==='cast',from=frogSocket(release),goal=frogV2Goal(from,z,end,cast),h=frogContact();
 if(t>=release)e.push({type:'projectile_release',time:release,source:'mouth',from,to:goal,flightTime:finish-release,piercing:cast,range});
 if(h&&t>=h.time)e.push(h);
 if(cast&&t>=finish)e.push({type:'aoe',time:finish,point:goal,radius:1.65,preview:true});
 return e;
};
const previousVisibility=forgePiePartVisible;
forgePiePartVisible=function(v,p){
 if(!previousVisibility(v,p))return false;
 if(id!==H||clip!=='hit')return true;
 const a=phaseAmount(clock);
 if(a<=.001)return true;if(a>=.999)return false;
 const m=v.W[p.ji],y=m?m[13]+(p.mat?.[13]||0):0;
 const hash=Math.abs(Math.sin((p.ji+1)*81.81+(p.mat?.[12]||0)*37.12+(p.mat?.[14]||0)*91.73)*43758.5453)%1;
 return .70*hash+.30*C(y/2.1)>a;
};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)frogPose(t);else prevP(t);};
const prevE=effects;effects=function(dt){if(id===H&&clip!=='death'){particles=[];flash=0;}else prevE(dt);};
const oldSetClip=setClip;setClip=function(c){
 if(id===H&&['attack','cast','hit'].includes(c)){
  if(c!=='hit'){training.enabled=true;if(training.preset==='auto')training.cache='';}
  state.yaw=77;state.pitch=13;state.zoom=1;auto=false;viewer._forgeCamera=null;
  document.getElementById('auto')?.classList.remove('active');
 }
 return oldSetClip(c);
};
const oldCamera=forgeCamera;
forgeCamera=function(dt){
 if(id===H&&['attack','cast','hit'].includes(clip)){
  const z=clip==='hit'?Math.min(4,training.enabled?trainingDistance():3.4):frogTiming().end;
  const rect=document.getElementById('viewport').getBoundingClientRect();
  const aspect=rect.width/Math.max(1,rect.height);
  viewer.target=[0,1.10,z*.49];viewer.dist=(5.4+z*.65)*Math.max(1,1.12/aspect);
 }
 return oldCamera(dt);
};
Object.assign(info[H],{q:'Астральна сфера',qt:'Магічна сфера летить крізь ворогів і вибухає наприкінці польоту.',p:'Фазовий зсув',pt:'При спрацюванні жабка тимчасово виходить в астрал і стає невразливою. У кузні обирай сценарій пасивки нижче.',e2:'Передбачено скорочення перезарядки фази; числове значення не затверджено.',e3:'Після матеріалізації випускає додаткову малу сферу.',colors:[deep,jade,mint,cream,violet,pink,white],notes:'Astral R3: анімація фазового зсуву та снарядів; пасивка демонстраційна, реальний тригер і cooldown визначає бойовий рушій.'});
const oldInfo=renderInfo;
renderInfo=function(){
 const result=oldInfo.apply(this,arguments);if(id!==H)return result;
 const panel=document.getElementById('abilities');if(!panel)return result;
 const controls=document.createElement('div');controls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
 const select=document.createElement('select');
 for(const [v,label] of [['proc','Фаза: спрацювання'],['no','Фаза: немає проку'],['break','Фаза: Break']]){const opt=document.createElement('option');opt.value=v;opt.textContent=label;select.append(opt);}
 select.value=phaseMode;select.onchange=()=>{phaseMode=select.value;setClip('hit');};
 const btn=document.createElement('button');btn.textContent='P · Показати астрал';btn.onclick=()=>{phaseMode=select.value;setClip('hit');};
 controls.append(select,btn);panel.append(controls);return result;
};
const oldTimeline=syncTimeline;syncTimeline=function(){
 oldTimeline();if(id!==H)return;
 const t=clock,T=frogTiming(),a=phaseTimes;
 let label=clip==='hit'?(phaseMode==='proc'?(t<a.start?'ВХІДНИЙ УДАР':t<a.hidden?'РОЗЧИНЕННЯ':t<a.return?'АСТРАЛ · НЕВРАЗЛИВІСТЬ':t<a.end?'МАТЕРІАЛІЗАЦІЯ':star===3&&t<a.end+.45?'КОНТР-СФЕРА':'ВІДНОВЛЕННЯ'):phaseMode==='break'?'BREAK · ФАЗА ВИМКНЕНА':'УДАР · БЕЗ ПРОКУ'):['attack','cast'].includes(clip)?(t<T.release?'НАКОПИЧЕННЯ':t<T.finish?'ПОЛІТ СФЕРИ':clip==='cast'&&t<T.finish+.48?'ВИБУХ':'ВІДНОВЛЕННЯ'):'';
 if(label){const el=document.getElementById('phase');if(el)el.textContent='КАДР '+Math.round(t*60)+' / '+Math.round(clipDuration()*60)+' · '+label;}
};
const path=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function flight(t){
 const {z,release,finish,end}=frogTiming(),cast=clip==='cast',from=frogSocket(release),goal=frogV2Goal(from,z,end,cast);
 const at=u=>{u=C(u);const p=frogV2Path(from,goal,u,cast?0:[.18,.32,.48][variant()]);if(!cast)p[0]+=[.16,-.16,0][variant()]*Math.sin(PI*u);return p;};
 return {from,goal,at,u:(t-release)/(finish-release),release,finish,cast};
}
function orbState(t){
 if(clip==='hit'){
  if(phaseMode==='proc'&&star===3&&t>=phaseTimes.end&&t<phaseTimes.end+.45){
   const u=C((t-phaseTimes.end)/.45),from=frogSocket(phaseTimes.end),to=[0,1.04,Math.min(6,trainingDistance())];
   return {p:mix(from,to,u),r:.20,a:1};
  }
  return null;
 }
 if(!['attack','cast'].includes(clip))return null;
 const f=flight(t),size=f.cast?.49+.07*(star-1):.18+.025*(star-1);
 if(t<f.release){let k=S((t-.06)/(f.release-.06));const p=mouth();return {p,r:size*(.28+.72*k),a:k};}
 if(f.u>=0&&f.u<1)return {p:f.at(f.u),r:size,a:1};
 return null;
}
window.frogAstralPaint=function(f){
 const t=f.t,cast=f.clip==='cast',pal=[deep,star===1?mint:star===2?'#8ac9ee':violet,white],n=f.small?10:18;
 const glow=(p,r,c,a)=>{if(p)f.glow(p,r,c,a);};
 const ribbon=(p,w,c,a)=>{if(p.every(Boolean))f.ribbon(p,w,c,a);};
 if(f.clip==='hit'){
  const p=f.joint('Body',0,.22,.07),a=phaseTimes,ph=phaseAmount(t);
  if(!p)return;
  // Incoming attack passes through the visible location during the phase window.
  if(t>.06&&t<a.hidden+.18){
   const u=C((t-.06)/(.67-.06)),from=[0,1.12,Math.min(4,training.enabled?trainingDistance():3.4)],to=[p[0],p[1],-1.1];
   const q=mix(from,to,u),trail=path(v=>mix(from,to,Math.max(0,u-(1-v)*.28)),n);
   ribbon(trail,.055,'#fa9768',.82);glow(q,.17,'#ffd9a8',.95);
  }
  if(phaseMode==='proc'){
   const env=S((t-.23)/.17)*S((1.44-t)/.19);
   if(env>.001){
    glow(p,.92,'#7655c8',.37*env);glow(p,.39,white,.70*env);
    for(let j=0;j<(f.small?4:6);j++){
     const alpha=env*(.62+.31*ph),angle=t*(j%2?7:-6)+j*TAU/6;
     ribbon(path(v=>{let r=(.18+.54*Math.sin(PI*v))*(.8+.35*ph),h=angle+v*TAU*1.35;return add(p,r*Math.cos(h),1.28*(v-.5),r*Math.sin(h));},n),.055,j%2?white:violet,alpha);
    }
    for(let i=0;i<(f.small?4:8);i++){let h=i*2.399+t*7,r=.38+.25*Math.sin(t*5+i);glow(add(p,r*Math.cos(h),.65*Math.sin(h*.75),r*Math.sin(h)),.043,white,.75*env);}
   }
   for(const time of [a.start,a.return])if(t>=time&&t<time+.25){let u=(t-time)/.25;glow(p,.75*(1-u)+.16,white,.83*(1-u));f.ground([p[0],.06,p[2]],.2+.65*u,.2+.65*u,violet,.33*(1-u));}
   const o=orbState(t);if(o){glow(o.p,.34,violet,.75);glow(o.p,.13,white,.92);const from=frogSocket(a.end);ribbon(path(v=>mix(from,o.p,v),n),.065,violet,.84);}
   if(star===3&&t>=a.end+.45&&t<a.end+.69&&training.enabled&&trainingDistance()<=6){const k=1-(t-a.end-.45)/.24;glow([0,1.04,trainingDistance()],.40,white,.82*k);}
  }else if(t>.32&&t<.67){const k=1-C((t-.32)/.35);glow(p,.28,phaseMode==='break'?'#d18aee':'#ffc194',.55*k);}
  return;
 }
 if(!['attack','cast'].includes(f.clip))return;
 const F=flight(t),o=orbState(t);
 if(o&&o.p){
  glow(o.p,o.r*1.85,pal[1],.63*o.a);glow(o.p,o.r*.85,pal[2],.96*o.a);
  for(let j=0;j<(cast?3:2);j++){
   const a=t*7+j*TAU/3;
   ribbon(path(v=>{let h=(v-.5)*PI*1.5;return add(o.p,o.r*Math.cos(h)*Math.cos(a),o.r*Math.sin(h),o.r*Math.cos(h)*Math.sin(a));},n),o.r*.12,pal[j%2?1:2],.70*o.a);
  }
  if(t<F.release){
   const k=S(t/F.release);for(let i=0;i<(cast?4:2);i++){let a=t*5+i*TAU/4;ribbon(path(v=>{let d=(1-v)*(.49+.12*star)+o.r*.7;return add(o.p,d*Math.cos(a+v*2),d*.58*Math.sin(a+v*2),-d*.31);},n),.025,pal[1],.66*k);}
  }else{
   const u=F.u,tail=v=>F.at(Math.max(0,u-(1-v)*(cast?.64:.52)));
   const spine=path(tail,n);
   ribbon(spine,cast?.29:.12,pal[0],.63);ribbon(spine,cast?.17:.07,pal[1],.95);ribbon(spine,cast?.047:.025,pal[2],.97);
   for(let j=0;j<(cast?3:1);j++)ribbon(path(v=>{const p=tail(v),a=v*TAU*1.4-t*10+j*TAU/3,r=o.r*Math.sin(PI*v);return add(p,r*Math.cos(a),r*Math.sin(a),0);},n),cast?.033:.017,pal[1],.78);
   for(let i=0;i<(f.small?3:6);i++){const p=F.at(Math.max(0,u-i*.043));glow(add(p,.07*Math.cos(i*2.4+t*14),.06*Math.sin(i*2.4+t*14),0),.035,pal[2],.60*(1-i/7));}
  }
 }
 const h=frogContact();if(h&&t>=h.time&&t<h.time+.30){let u=(t-h.time)/.30,k=1-u;glow(h.point,(cast?.49:.27)*k,pal[2],.84*k);for(let i=0;i<(cast?6:3);i++){let a=i*TAU/(cast?6:3);ribbon(path(v=>add(h.point,Math.cos(a)*v*(.18+.48*u),Math.sin(a)*v*(.18+.48*u),-.10*v),7),.026,pal[1],.75*k);}}
 if(cast&&t>=F.finish&&t<F.finish+.48){
  const u=(t-F.finish)/.48,k=1-u,p=F.goal;
  glow(p,.65+.35*u,pal[1],.55*k);
  for(let j=0;j<(f.small?4:7);j++){let a=j*TAU/(f.small?4:7);ribbon(path(v=>add(p,Math.cos(a)*v*(.25+u*1.25),Math.sin(PI*v)*(.25+.45*k),Math.sin(a)*v*(.25+u*1.25)),n),.055,pal[1],.80*k);}
  f.ground([p[0],.05,p[2]],.30+u*1.35,.30+u*1.35,pal[1],.19*k);
 }
};
let kit=null;
const vs='varying vec3 n; varying vec3 p; void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fs='varying vec3 n;varying vec3 p;uniform float tm;uniform float alpha;uniform vec3 tint;void main(){float rim=pow(1.-abs(normalize(n).z),2.1);float w=.5+.5*sin(p.y*18.+p.x*11.+sin(p.z*9.+tm*4.)*2.-tm*5.);float band=pow(w,5.);vec3 c=mix(tint,vec3(.95,.99,1.),clamp(rim*.83+band*.38,0.,1.));gl_FragColor=vec4(c,alpha*(.49+.40*rim+.11*band));}';
function cleanup(){if(kit){kit.group.removeFromParent();kit.geo.dispose();kit.mat.dispose();kit=null;}}
function skinShader(scene,t){
 scene.traverse(o=>{
  if(!o.isInstancedMesh||!o.instanceColor||!o.material?.isMeshStandardMaterial||o.count<30)return;
  const m=o.material;if(!m.userData.frogPearl){
   const u={value:t};m.userData.frogPearl=u;m.roughness=.60;m.metalness=.05;
   const before=m.onBeforeCompile,priorKey=m.customProgramCacheKey.bind(m);
   m.onBeforeCompile=function(sh,renderer){before.call(this,sh,renderer);sh.uniforms.frogTime=u;
    sh.fragmentShader='uniform float frogTime;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\nfloat frogMask=smoothstep(.02,.14,diffuseColor.g-diffuseColor.r);float frogFresnel=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);float frogWave=.5+.5*sin(vViewPosition.y*9.+vViewPosition.x*6.-frogTime*2.6);totalEmissiveRadiance+=frogMask*frogFresnel*mix(vec3(.015,.07,.07),vec3(.075,.035,.13),frogWave);');
   };
   m.customProgramCacheKey=()=>priorKey()+'-frog-pearlescent-r1';m.needsUpdate=true;
  }
  m.userData.frogPearl.value=t;
 });
}
const prevNative=window.magpieNativeDraw;
window.magpieNativeDraw=function(TH,scene,camera,renderer){
 prevNative?.(TH,scene,camera,renderer);
 if(id!==H){cleanup();return;}
 try{
  skinShader(scene,clock);
  if(clip==='death'){if(kit)kit.group.visible=false;return;}
  if(!kit||kit.scene!==scene){
   cleanup();const group=new TH.Group(),geo=new TH.SphereGeometry(1,32,20),mat=new TH.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.NormalBlending,toneMapped:false,uniforms:{tm:{value:0},alpha:{value:0},tint:{value:new TH.Color(mint)}}});
   const mesh=new TH.Mesh(geo,mat);group.add(mesh);scene.add(group);kit={scene,group,geo,mat,mesh};
  }
  const ph=phaseAmount(clock),o=ph>.01?{p:joint('Body',0,.22,.07),r:.54+.15*ph,a:.85*ph}:orbState(clock);kit.group.visible=!!(o&&o.p&&o.a>.01);
  if(kit.group.visible){kit.mesh.position.set(...o.p);kit.mesh.scale.setScalar(o.r);kit.mesh.rotation.set(clock*1.4,clock*.9,0);kit.mat.uniforms.tm.value=clock;kit.mat.uniforms.alpha.value=o.a;kit.mat.uniforms.tint.value.set(star===1?mint:star===2?'#8ac9ee':violet);}
 }catch(e){if(kit)kit.group.visible=false;console.warn('Frog astral R1',e);}
};
window.frogAstralQA={version:'R3',model:M,pose:frogPose,flight,orbState,events:frogEvents,phaseAmount,footBottom,setPhase(v){if(!['proc','no','break'].includes(v))throw Error('Invalid phase mode');phaseMode=v;},phaseTimes};
if(id===H)load(H);
})();

// IVASYK_R1_ISOLATED — new archer and animated living boat, scoped to existing hero ID.
;(function installIvasykR1(){
 'use strict';
 const H='ivasyk',old=info[H];if(!old||MODELS[H]?.meta?.rework==='R1')return;
 const joints=[],parts=[],baseEuler={},pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},E=(t,a,b)=>S((t-a)/(b-a)),bell=(t,a,b,c)=>E(t,a,b)*(1-E(t,b,c)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,u)=>add(a,mul(sub(b,a),u)),path=(f,n=16)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const wood='#875132',dark='#4c3027',gold='#e6b65d',linen='#e9dfbc',skin='#d9a577',hair='#744a32',blue='#25758a',teal='#40c4c0',foam='#dbfff8',deep='#145b75';
 function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
 function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em})}
 function oval(j,c,r,nx,ny,col,st=[1,3]){const dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k>.09)B(j,[c[0]+xx,c[1]+yy,c[2]],[dx+.003,dy+.003,2*r[2]*Math.sqrt(k)+.003],typeof col==='function'?col(xx,yy,x,y):col,st)}}
 J('Root',null,[0,0,0]);J('Boat','Root',[0,.30,0]);
 // Curved plank hull, stepped prow and stern; the deck is the rider's contact surface.
 for(let i=0;i<17;i++){let u=i/16,z=-.76+1.52*u,w=.07+.30*Math.sin(pi*u)**.64,h=.03+.13*Math.abs(2*u-1)**3;B('Boat',[0,-.11+h*.65,z],[w*1.65,.12,.099],dark);B('Boat',[0,.13+h*.2,z],[w*1.72,.075,.096],i%3===0?'#ab7143':wood);for(let d of [-1,1]){B('Boat',[d*w,.015+h,z],[.085,.25,.102],i%2?wood:'#9a6037');B('Boat',[d*(w+.005),.15+h,z],[.096,.055,.107],gold,[2,3]);B('Boat',[d*(w-.027),-.085+h,z],[.075,.078,.099],dark);if(i%3===1)B('Boat',[d*(w+.045),.065+h,z],[.025,.055,.037],teal,[3,3],.24)}}
 J('Prow','Boat',[0,.12,.64]);J('Jaw','Prow',[0,-.04,.17]);oval('Prow',[0,.11,.08],[.16,.22,.21],9,9,(x,y)=>y>0?'#b57e4a':wood);B('Prow',[0,.055,.25],[.18,.12,.13],wood);B('Jaw',[0,-.025,.07],[.16,.055,.20],dark);
 for(let d of [-1,1]){B('Prow',[d*.135,.15,.13],[.055,.084,.093],dark);B('Prow',[d*.164,.15,.146],[.018,.063,.071],teal,[1,3],.65);B('Prow',[d*.173,.167,.162],[.012,.025,.023],foam,[1,3],.8);J(d<0?'FinL':'FinR','Boat',[d*.25,-.035,-.08]);for(let k=0;k<6;k++){let u=k/5;B(d<0?'FinL':'FinR',[d*(.045+.25*u),-.03-.07*u,-.09*u],[.105-.035*u,.055,.25-.12*u],k%2?blue:deep);B(d<0?'FinL':'FinR',[d*(.07+.25*u),.005-.07*u,-.09*u],[.08,.019,.20-.1*u],teal,[2,3],.13)}}
 J('Tail','Boat',[0,.08,-.70]);for(let i=0;i<7;i++){let u=i/6;B('Tail',[0,.045+.16*u,-.035-.21*u],[.18-.08*u,.09,.085],i%2?wood:gold);if(i>2)B('Tail',[0,.11+.16*u,-.035-.21*u],[.105,.06,.073],blue,[2,3]);}
 for(let d of [-1,1])for(let i=0;i<5;i++){let u=i/4;B('Prow',[d*(.09+.04*u),.24+.12*u,.03-.09*u],[.065-.03*u,.075,.085],gold,[3,3],.08)}
 J('Body','Boat',[0,.67,-.10]);oval('Body',[0,.19,0],[.23,.26,.15],9,11,(x,y,i,k)=>y<-.11?blue:((i+k)%7===0?'#f7e9ca':linen));B('Body',[0,-.005,0],[.38,.095,.31],dark);B('Body',[0,.005,.166],[.11,.083,.045],gold);
 for(let d of [-1,1]){B('Body',[d*.14,.16,.139],[.09,.30,.055],blue);for(let i=0;i<5;i++)B('Body',[d*.11,.07+.053*i,.174],[.046,.028,.018],i%2?'#f6d783':'#b94939');B('Body',[d*.17,.32,0],[.14,.11,.26],blue,[2,3]);B('Body',[d*.18,.36,0],[.14,.045,.24],gold,[3,3]);}
 J('Head','Body',[0,.44,.015]);oval('Head',[0,.13,0],[.155,.188,.14],11,12,(x,y)=>y>.11?hair:skin);B('Head',[0,.095,.139],[.050,.075,.044],'#c88c61');B('Head',[0,.015,.133],[.09,.018,.021],'#92553c');for(let d of [-1,1]){B('Head',[d*.076,.137,.126],[.068,.047,.024],'#eee6cc');B('Head',[d*.077,.136,.143],[.028,.041,.013],'#223735');B('Head',[d*.069,.148,.152],[.011,.012,.008],foam);B('Head',[d*.076,.172,.137],[.076,.023,.024],hair);B('Head',[d*.154,.11,-.006],[.046,.080,.072],skin);for(let i=0;i<6;i++)B('Head',[d*(.018+.024*i),.27-.015*i,.06+.008*i],[.061,.105-.008*i,.15],i%2?'#9b6742':hair)}
 B('Head',[0,.245,-.04],[.29,.115,.23],hair);B('Head',[0,.22,.146],[.23,.045,.022],blue,[2,3]);B('Head',[0,.222,.16],[.09,.034,.02],gold,[3,3]);
 J('Cape','Body',[0,.37,-.13]);for(let i=0;i<7;i++){let u=i/6;B('Cape',[0,-.035-.052*i,-.028-.06*u],[.36+.10*u,.066,.044],blue,[2,3]);B('Cape',[0,-.035-.052*i,-.052-.06*u],[.035,.061,.012],gold,[3,3]);}
 for(let d of [-1,1]){let k=d<0?'L':'R';J('Arm'+k,'Body',[d*.21,.34,0]);J('Elbow'+k,'Arm'+k,[0,-.245,0]);J('Hand'+k,'Elbow'+k,[0,-.235,0]);for(let i=0;i<5;i++){B('Arm'+k,[0,-.027-.045*i,0],[.125-.008*i,.059,.13-.006*i],i===0?blue:linen);B('Elbow'+k,[0,-.025-.044*i,0],[.092-.004*i,.057,.098-.004*i],i<3?linen:dark)}if(k==='L'){B('HandL',[0,0,.014],[.080,.086,.055],skin);B('HandL',[-.049,0,.049],[.027,.086,.053],skin);for(let n=0;n<4;n++){let yy=-.032+n*.022;B('HandL',[-.027,yy,.092],[.047,.019,.022],'#c78c62');B('HandL',[.007,yy,.092],[.035,.019,.022],skin);}B('HandL',[.048,.033,.052],[.026,.041,.046],skin);}else{B('HandR',[0,0,.018],[.066,.068,.054],skin);for(let n=0;n<3;n++){let yy=-.019+n*.021;B('HandR',[.022,yy,.048],[.029,.018,.039],skin);B('HandR',[.006,yy,.067],[.023,.018,.021],'#c78c62');}B('HandR',[-.026,.025,.048],[.026,.029,.041],skin);B('HandR',[-.008,.026,.067],[.021,.020,.023],skin);}
 J('Hip'+k,'Body',[d*.12,-.045,0]);J('Knee'+k,'Hip'+k,[0,-.245,0]);J('Foot'+k,'Knee'+k,[0,-.235,0]);for(let i=0;i<5;i++){B('Hip'+k,[0,-.025-.046*i,0],[.158-.009*i,.059,.15-.009*i],blue);B('Knee'+k,[0,-.025-.044*i,0],[.119-.005*i,.057,.12-.004*i],i>1?dark:blue)}B('Foot'+k,[0,-.035,.036],[.145,.09,.23],dark);B('Foot'+k,[0,-.078,.04],[.153,.024,.24],'#39271f');B('Foot'+k,[0,-.005,.051],[.15,.025,.20],gold,[3,3]);}
 J('Bow','HandL',[0,0,0]);B('Bow',[0,0,0],[.075,.15,.081],dark);for(let d of [-1,1])for(let i=0;i<9;i++){let u=i/8,y=d*(.07+.40*u),z=.045+.17*Math.sin(pi*u)-.12*u;B('Bow',[0,y,z],[.057-.025*u,.061,.064-.022*u],i%3===0?gold:wood);if(i>4)B('Bow',[0,y,z-.025],[.025,.059,.018],teal,[3,3],.35)}
 J('Quiver','Body',[.17,.23,-.15]);B('Quiver',[0,-.03,-.04],[.12,.33,.13],dark);B('Quiver',[0,.135,-.04],[.145,.055,.145],gold);for(let i=0;i<4;i++){B('Quiver',[(i-1.5)*.026,.19+.024*(i%2),-.04],[.018,.19,.018],wood);B('Quiver',[(i-1.5)*.026,.28+.024*(i%2),-.04],[.034,.052,.045],teal)}
 const data={...old,role:'ranged',q:'Стріла Дніпра',qt:'Живий човник стрибає на віддалену вільну клітинку. Після приземлення Івасик випускає прицільну водяну стрілу з оглушенням.',p:'Водяний вершник',pt:'Після підтвердженого приземлення короткочасно підсилює атаки. Стенд показує події, не бойовий сервер.',e2:'Посилена стріла та оглушення; оздоблений човник.',e3:'Водяний сплеск під час приземлення, магічні плавники та корона човника.',notes:'IVASYK_R1 · новий стоячий лучник, живий човник, окремі суглоби, 3 постріли, стрибок → приземлення → постріл. Native visual QA pending.'};
 info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,name:data.name,version:'R1.0',rework:'R1',archetype:'Mirana (Underlords)',deathEffect:'voxel_fracture_v1',qaPending:true}};
 const durations={idle:3,walk:1,attack:1.9,cast:6.0,hit:.65,stun:1.4,knock:1,jump:1.2,victory:2.4,death:2},D=()=>clip==='cast'?[4.85,5.45,6.15][star-1]:clip==='attack'?[1.70,1.82,1.95][V()]:durations[clip]||1.2,V=()=>((attackIndex||0)%3+3)%3,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?6.5:training.preset==='near'?2:3.6;
 const release=()=>clip==='cast'?2.20:[.88,1.00,1.12][V()],land=1.08, valid=()=>dist()<= (clip==='cast'?6:4.2),enemy=()=>[0,1.15,dist()];
 function ik(o,target,a,b,pole){let ax=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.01,Math.min(a+b-.003,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(ax,dot(pole,ax)))),h=Math.sqrt(Math.max(0,a*a-along*along));return {mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l)),normal:norm(cross(ax,p))}}
 function frame(p,down,n){let y=mul(norm(down),-1),x=norm(sub(n,mul(y,dot(n,y)))),z=norm(cross(x,y));return [...x,0,...y,0,...z,0,...p,1]}
 function pose(t,initial=false){
  const A=initial?'idle':clip,u=C(t/(initial?durations.idle:D())),a=u*tau,P=viewer.pose,I=viewer.jidx,W=viewer.W;
  for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
  const rot=(n,x,y,z)=>P[I[n]].r=[x,y,z];let x=0,y=.014*Math.sin(a),z=0,pitch=2*Math.sin(a),roll=2*Math.sin(a),crouch=0,aim=0,draw=0,follow=0;
  if(A==='walk'){y=.05*Math.sin(a)**2;pitch=5*Math.sin(a);roll=5*Math.sin(a);z=.07*Math.sin(a)}
  if(A==='cast'){let leap=E(t,.27,land);x=-.92*leap;z=-.30*leap;y=.83*Math.sin(pi*leap)-.065*bell(t,land,land+.08,land+.28);pitch=-21*bell(t,.27,.54,.8)+18*bell(t,.64,.91,land+.14);roll=10*Math.sin(pi*leap);crouch=.12*bell(t,.03,.24,.50)+.13*bell(t,.89,land,1.30);aim=E(t,1.13,1.50)*(1-E(t,2.55,3.05));draw=E(t,1.44,release()-.24);follow=E(t,release(),release()+.09)*(1-E(t,release()+.26,3.05));pitch-=4*draw*aim;roll+=4*draw*aim}
  if(A==='attack'){let h=release();aim=E(t,.04,.30)*(1-E(t,h+.19,h+.60));draw=E(t,.30,h-.15);follow=E(t,h,h+.075)*(1-E(t,h+.19,h+.52));roll+=([3,-7,7][V()])*aim;crouch=[.025,.055,.10][V()]*aim;z=[.025,-.035,.06][V()]*aim;x=[0,-.07,.05][V()]*aim;pitch+=[-2,3,-7][V()]*draw*aim;}
  if(A==='jump'){y=.56*Math.sin(pi*u);pitch=-18*Math.sin(tau*u);crouch=.08*bell(u,0,.14,.32)}
  if(A==='hit'||A==='knock'){pitch=-22*Math.sin(pi*u);roll=13*Math.sin(pi*u);crouch=.09*Math.sin(pi*u);z=-.12*Math.sin(pi*u)}
  if(A==='stun'){roll=12*Math.sin(a*2);pitch=8*Math.sin(a)}
  if(A==='victory'){y=.15*Math.sin(pi*u);aim=.55*Math.sin(pi*u)}
  P[I.Root].t=[x,y,z];rot('Boat',pitch,0,roll);P[I.Body].t=[0,-crouch,0];rot('Body',-pitch*.65-4*draw*aim, 87*aim+5*follow,-roll*.70);rot('Head',pitch*.20,-87*aim-5*follow,roll*.25);
  rot('Prow',4*Math.sin(a)+8*crouch,0,0);rot('Jaw',-8*Math.max(0,Math.sin(a*2)),0,0);rot('FinL',0,0,16*Math.sin(a));rot('FinR',0,0,-16*Math.sin(a));rot('Tail',8*Math.sin(a-.8),12*Math.sin(a),0);rot('Cape',-8*Math.sin(a)-pitch*.8,0,3*Math.sin(a));
  if(A==='death'){rot('Root',0,0,-48*S(u*3));viewer._fk(0);return}
  viewer._fk(0);let bm=W[I.Body],boat=W[I.Boat];
  const shoulderL=vfxPoint(bm,-.21,.34,0),shoulderR=vfxPoint(bm,.21,.34,0),rest=vfxPoint(bm,-.29,.16,.14),face=vfxPoint(W[I.Head],0,.095,.13);
  // R2.4: cheek anchor and target define the arrow line, NOT the wrist.
  const combat=A==='attack'||A==='cast',h=release(),loadStart=A==='cast'?1.50:.30;
  const cheek=vfxPoint(W[I.Head],.205,.108,.022),shotDir=norm(sub(enemy(),cheek)),shotSide=norm(cross([0,1,0],shotDir)),shotUp=norm(cross(shotDir,shotSide));
  const fullShelf=add(cheek,mul(shotDir,.65));
  const grip=add(fullShelf,add(mul(shotSide,.045),mul(shotUp,-.065)));
  const desiredWrist=sub(grip,mul(shotDir,.053));
  const left=mix(rest,desiredWrist,aim),leftArm=ik(shoulderL,left,.245,.235,[-1,-.18,.0]),wrist=leftArm.end;
  const zaxis=norm(mix([.22,0,1],shotDir,aim)),xaxis=norm(cross([0,1,0],zaxis)),yaxis=norm(cross(zaxis,xaxis));
  const lhand=[...xaxis,0,...yaxis,0,...zaxis,0,...wrist,1];
  const bowMat=mvMul(lhand,mvTRS([0,0,.053],mvQeuler(0,0,-8*(1-aim))));
  const shelf=vfxPoint(bowMat,-.045,.065,0),dir=norm(sub(enemy(),shelf)),sx=norm(cross([0,1,0],dir)),sy=norm(cross(dir,sx));
  const reach=dot(sub(shelf,cheek),dir),pull=.11+(Math.max(.34,Math.min(.68,reach))-.11)*draw;
  const nock=sub(shelf,mul(dir,pull));
  const after=combat?E(t,h,h+.10)*(1-E(t,h+.25,h+.55)):0;
  const pinch=add(nock,add(mul(dir,-.085*after),mul(sx,.055*after)));
  const rightTarget=sub(pinch,mul(dir,.067));
  const right=mix(vfxPoint(bm,.28,.13,.115),rightTarget,aim);
  for(let k of ['L','R']){let d=k==='L'?-1:1,o=k==='L'?shoulderL:shoulderR,arm=k==='L'?leftArm:ik(o,right,.245,.235,[.85,.04,-1]);W[I['Arm'+k]]=frame(o,sub(arm.mid,o),arm.normal);W[I['Elbow'+k]]=frame(arm.mid,sub(arm.end,arm.mid),arm.normal);W[I['Hand'+k]]=k==='L'?lhand:[...sx,0,...sy,0,...dir,0,...arm.end,1];let hip=vfxPoint(bm,d*.12,-.045,0),foot=vfxPoint(boat,d*.14,.253,d*.14-.08),leg=ik(hip,foot,.245,.235,[d*.1,0,1]);W[I['Hip'+k]]=frame(hip,sub(leg.mid,hip),leg.normal);W[I['Knee'+k]]=frame(leg.mid,sub(leg.end,leg.mid),leg.normal);W[I['Foot'+k]]=mvTRS(leg.end,mvQeuler(pitch,d*8,roll))}
  W[I.Bow]=bowMat;for(let d of [-1,1]){let n=d>0?'BowUpper':'BowLower';if(I[n]!==undefined){let flex=draw*aim*(1-E(t,release(),release()+.10));let bounce=t>=release()&&t<release()+.15?Math.sin((t-release())/.15*4*pi)*(1-(t-release())/.15)*2:0;W[I[n]]=mvMul(W[I.Bow],mvTRS([0,d*.07,0],mvQeuler(-d*(12*flex+bounce),0,0)));}}
 }
 function arrowRig(W=viewer.W,t=null){const I=viewer.jidx,b=W[I.Bow],p=vfxPoint(b,0,0,0),hand=vfxPoint(W[I.HandR],0,0,.067),top=I.BowUpper===undefined?vfxPoint(b,0,.47,-.075):vfxPoint(W[I.BowUpper],0,.40,-.075),bottom=I.BowLower===undefined?vfxPoint(b,0,-.47,-.075):vfxPoint(W[I.BowLower],0,-.40,-.075),shelf=vfxPoint(b,-.045,.065,0),dir=norm(sub(shelf,hand)),tip=add(hand,mul(dir,.66));return{p,hand,top,bottom,dir,tip,shelf,grip:vfxPoint(W[I.HandL],0,0,.053)};}
 function sample(t){let W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(t);return arrowRig(viewer.W).tip}finally{viewer.W=W;viewer.pose=P}}
 let cached=null;
 function origin(){let key=[star,clip,V(),dist()].join('/');if(cached?.key!==key||cached.viewer!==viewer)cached={key,viewer,p:sample(release())};return cached.p}
 function flight(){const target=valid()?enemy():[0,1.15,Math.min(dist(),clip==='cast'?6:4.2)];return .18+Math.hypot(...sub(target,origin()))*.095}
 function events(){if(!['cast','attack'].includes(clip))return[];let a=clip==='cast'?[{type:'landed',time:land,point:[-.92,.04,-.30],preview:true},...(star===3?[{type:'landing_splash',time:land,point:[-.92,.04,-.30],preview:true}]:[])]:[];a.push({type:'launch_arrow',time:release(),point:origin(),preview:true});if(valid())a.push({type:clip==='cast'?'arrow_stun':'hit',time:release()+flight(),point:enemy(),duration:clip==='cast'?[1.5,2.1,2.8][star-1]:0,preview:true});return a}
 function contact(){return training.enabled?events().find(e=>e.type==='hit'||e.type==='arrow_stun')||null:null}
 const priorVisual=trainingVisuals;trainingVisuals=function(){if(id!==H)return priorVisual();if(clip==='death'||(!training.enabled&&clip!=='cast'))return[];let z=dist(),stun=events().find(e=>e.type==='arrow_stun'),active=stun&&clock>=stun.time&&clock<stun.time+stun.duration;return [{c:[0,.09,z],s:[.55,.18,.49],col:'#43514c'},{c:[0,.48,z],s:[.18,.62,.18],col:'#70563b'},{c:[0,1.04,z],s:[.56,.75,.36],col:active?'#84c3c6':'#997b53'},{c:[0,1.60,z],s:[.34,.40,.34],col:active?'#c5eff0':'#bda175'}].map(b=>({p:b.c,s:b.s[0],scale:b.s,col:b.col,em:active?.08:0,forgeSolid:true}))};
 window.forgeVfxV2.replace(H,f=>{
  const {t,clip,star,small,joint,ribbon,glow,ground}=f;let count=0,max=small?25:48;const R=(p,w,c,a)=>{if(a>.008&&count++<max&&p.every(q=>q.every(Number.isFinite)))ribbon(p,w,c,a)},G=(p,r,c,a)=>{if(p&&a>.008&&count++<max&&p.every(Number.isFinite))glow(p,r,c,a)},F=(p,x,z,c,a)=>{if(a>.008&&count++<max)ground(p,x,z,c,a)};
  let b=joint('Bow',0,0,0),h0=release(),startDraw=clip==='cast'?1.50:.30;
  if(b&&['attack','cast'].includes(clip)&&t>=startDraw&&t<h0){let a=E(t,startDraw,startDraw+.22),k=arrowRig();G(k.tip,.055+.015*a,teal,.20+.25*a);R([k.hand,k.tip],.016,teal,.40*a);}
  if(b&&['attack','cast'].includes(clip)&&t>=h0&&t<h0+.22){let u=(t-h0)/.22,a=(1-u)**1.5,k=arrowRig(),start=origin(),fwd=norm(sub(enemy(),start));G(start,.14+.24*u,foam,a*.95);R([sub(start,mul(fwd,.24)),add(start,mul(fwd,.38+.38*u))],.11,teal,a*.85);for(let d of [-1,1])R(path(v=>add(add(start,mul(fwd,v*.30)),[d*(.08+.22*u)*Math.sin(pi*v),.07*Math.sin(pi*v),0]),9),.035,foam,a*.8);}
  if(clip==='walk'||clip==='cast'||clip==='jump'){let p=joint('Boat',0,-.10,-.3),a=clip==='cast'?bell(t,.17,.56,1.31):.58;if(p&&a>.01){for(let d of [-1,1]){R(path(u=>[p[0]+d*(.20+.40*u),Math.max(.045,p[1]-.12*u+.07*Math.sin(u*9+t*8)),p[2]-.86*u],16),.15,teal,a*.65);R(path(u=>[p[0]+d*(.20+.39*u),Math.max(.05,p[1]-.1*u),p[2]-.82*u],12),.035,foam,a*.7)}}}
  if(clip==='cast'&&t>=land&&t<land+.75){let u=(t-land)/.75,a=(1-u)**1.4,p=[-.92,.045,-.30];F(p,.45+u*.85,.35+u*.70,deep,.55*a);F([p[0],.052,p[2]],.24+u*.69,.21+u*.55,teal,.55*a);for(let k=0;k<(small?4:8);k++){let h=k*tau/(small?4:8);R(path(s=>[p[0]+Math.cos(h)*(.20+.65*u)*s,.05+.48*Math.sin(pi*s)*Math.sin(pi*u),p[2]+Math.sin(h)*(.20+.65*u)*s],10),.075,foam,.8*a)}}
  if(!['attack','cast'].includes(clip))return;
  let start=origin(),goal=valid()?enemy():[0,1.15,Math.min(dist(),clip==='cast'?6:4.2)],h=release(),dt=flight(),u=C((t-h)/dt),power=clip==='cast'?1:.58;
  const pos=k=>{let p=mix(start,goal,k);p[1]+=.14*Math.sin(pi*k);return p};
  if(t>=h&&t<h+dt){let a=pos(u),tail=path(k=>pos(Math.max(0,u-(1-k)*.40)),16);R(tail,.18*power,deep,.8);R(tail,.080*power,teal,.93);R(tail,.025,foam,.96);G(a,.16*power,teal,.88);G(a,.065,foam,1);let dir=norm(sub(goal,start)),side=norm(cross([0,1,0],dir));for(let d of [-1,1])R([add(sub(a,mul(dir,.20)),mul(side,.10*d)),a],.035,foam,.88)}
  if(valid()&&t>=h+dt&&t<h+dt+.6){let v=(t-h-dt)/.6,a=(1-v)**1.5;G(goal,.20+.38*v,teal,a*.9);G(goal,.09+.13*v,foam,a);for(let k=0;k<(small?4:7);k++){let h=k*2.39996;R(path(s=>[goal[0]+Math.cos(h)*v*.65*s,goal[1]+Math.sin(h)*v*.48*s-.15*s*s,goal[2]+.12*v*s],10),.055,foam,.65*a)}}
  if(clip==='cast'&&valid()&&t>=h+dt&&t<h+dt+[1.5,2.1,2.8][star-1]){let a=1-E(t,h+dt+[1.5,2.1,2.8][star-1]-.25,h+dt+[1.5,2.1,2.8][star-1]);for(let k=0;k<3;k++){let r=.24,ang=t*3+k*tau/3;R(path(s=>[r*Math.cos(ang+s*1.15),1.84+.07*Math.sin(s*pi),dist()+r*Math.sin(ang+s*1.15)],9),.035,foam,a*.75)}}
 });

 // Native water arrow: procedural tapered liquid shell, no per-frame GPU allocation.
 let arrowKit=null;
 const arrowVS='varying vec3 vP; varying vec3 vN; void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const arrowFS='varying vec3 vP; varying vec3 vN; uniform float tm; uniform float power; void main(){float a=atan(vP.z,vP.x+.00001);float bands=.5+.5*sin(a*5.+vP.y*26.-tm*25.);float streak=pow(bands,7.);float fres=pow(1.-abs(normalize(vN).z),2.);vec3 c=mix(vec3(.015,.24,.38),vec3(.55,1.,.96),clamp(streak*.8+fres*.5,0.,1.));gl_FragColor=vec4(c,(.40+.40*fres+.18*streak)*power);}';
 function disposeArrow(){if(!arrowKit)return;arrowKit.mesh.removeFromParent();arrowKit.geo.dispose();arrowKit.mat.dispose();arrowKit=null}
 function drawArrow(T,scene){if(id!==H||clip==='death'){disposeArrow();return}if(!['cast','attack'].includes(clip)||clock<release()||clock>=release()+flight()){if(arrowKit)arrowKit.mesh.visible=false;return}
  if(!arrowKit||arrowKit.scene!==scene){disposeArrow();let geo=new T.CylinderGeometry(.008,.075,.42,12,8),mat=new T.ShaderMaterial({vertexShader:arrowVS,fragmentShader:arrowFS,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,side:T.DoubleSide,uniforms:{tm:{value:0},power:{value:1}}}),mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);arrowKit={scene,geo,mat,mesh,axis:new T.Vector3(0,1,0),dir:new T.Vector3()}}
  let u=C((clock-release())/flight()),from=origin(),goal=valid()?enemy():[0,1.15,Math.min(dist(),clip==='cast'?6:4.2)],p=mix(from,goal,u),q=sub(goal,from);p[1]+=.14*Math.sin(pi*u);q[1]+=.14*pi*Math.cos(pi*u);let d=arrowKit.dir.set(...q).normalize();arrowKit.mesh.position.set(...sub(p,mul([d.x,d.y,d.z],.13)));arrowKit.mesh.quaternion.setFromUnitVectors(arrowKit.axis,d);let scale=clip==='cast'?1:.72;arrowKit.mesh.scale.set(scale,scale,scale);arrowKit.mat.uniforms.tm.value=clock;arrowKit.mat.uniforms.power.value=clip==='cast'?1:.82;arrowKit.mesh.visible=true;
 }
 const previousNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){previousNative?.(T,scene,camera,renderer);try{drawArrow(T,scene)}catch(e){if(arrowKit)arrowKit.mesh.visible=false;console.warn('Ivasyk R1 native water arrow',e)}};
 const oldIvaVFX=ivaVFX;ivaVFX=function(){if(id===H)return;return oldIvaVFX.apply(this,arguments)};
 const oldIvaPose=ivaPose;ivaPose=function(t){if(id===H)pose(t,true);else oldIvaPose(t)};
 const oldU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return oldU.call(this,dt)};
 const oldP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldP(t)};
 const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};
 const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};
 const oldE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oldE(dt)};
 const oldC=trainingContact;trainingContact=function(){if(id!==H)return oldC();return training.contact=contact()};
 const r1Set=setClip;setClip=function(c){if(id===H&&['attack','cast'].includes(c)){training.enabled=true;cached=null;state.yaw=68;viewer._forgeCamera=null;}return r1Set(c)};
 const oldS=syncTraining;syncTraining=function(){if(id!==H)return oldS();let z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast';let ev=events().filter(e=>e.time<=clock);el.textContent=(clip==='cast'?'СТРІЛА ДНІПРА':clip==='attack'?'ВОДЯНИЙ ПОСТРІЛ':'ВОДЯНИЙ ВЕРШНИК')+(ev.length?' · '+ev.map(e=>({landed:'приземлення',landing_splash:'сплеск',launch_arrow:'випуск',arrow_stun:'оглушення',hit:'влучання'})[e.type]).join(' / '):'')+(!valid()?' · ПОЗА ДАЛЬНІСТЮ':'');el.style.color=teal;trainingContact()};
 const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[clip==='cast'?-.3:0,1.05,clip==='cast'?Math.min(dist(),6)*.33:training.enabled?Math.min(dist(),4.2)*.34:0];viewer.dist=(clip==='cast'?8.3:training.enabled?7.2:5.7)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
 window.ivasykR1QA={model:MODELS[H],pose,events,contact,duration:D,origin,flight,dist,release,land,arrowRig,scene:()=>trainingVisuals()};
 renderCatalog();if(id===H||new URLSearchParams(location.search).get('hero')===H)load(H);
})();


// MASHA_R1_ISOLATED — original character retained, redesigned oven launcher and artillery VFX.
;(function installMashaR1(){
 'use strict';
 const H='masha',old=info[H],m=MODELS[H];if(!old||!m||m.meta?.rework==='R1')return;
 const pi=Math.PI,tau=2*pi,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},E=(t,a,b)=>S((t-a)/(b-a)),bell=(t,a,b,c)=>E(t,a,b)*(1-E(t,b,c)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,u)=>add(a,mul(sub(b,a),u)),path=(f,n=16)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const burg='#9b2534',red='#cb4141',wood='#805032',wicker='#bd8550',iron='#453b38',copper='#bd7239',gold='#e5b55e',amber='#ff9c36',hot='#fff1bc',flame='#ff5629',smoke='#6d4643';
 const joints=m.joints.map(j=>({...j,t:j.t.slice()})),parts=m.parts.filter(p=>!['Basket','Pie'].includes(p.j)).map(p=>({...p}));
 const basket=joints.find(j=>j.n==='Basket');basket.p='Body';basket.t=[0,.035,.43];basket.br=[0,0,0];
 const baseEuler={...m.baseEuler,Basket:[0,0,0]};
 function B(c,s,col,st=[1,3],em=0){parts.push({n:'R1_oven_'+parts.length,j:'Basket',c,s,col,st,em})}
 // Hand-held enchanted wicker baking oven; curved forged nose, open hot chamber, dual side grips.
 for(let i=0;i<11;i++){let z=-.30+.055*i,w=.255*Math.sqrt(Math.max(.10,1-((z+.025)/.42)**2)),h=.19*Math.sqrt(Math.max(.10,1-((z+.025)/.41)**2));
  B([0,-h+.035,z],[2*w,.09,.062],wood);B([0,h-.02,z],[2*w,.075,.062],wicker);
  for(let d of [-1,1])for(let row=0;row<5;row++){let u=row/4,y=-h+.035+u*(2*h-.055),x=d*w*(.83+.17*Math.sin(pi*u));B([x,y,z],[.047,.07,.063],(i+row)%3===0?wood:wicker)}
  if(i%3===0){B([0,h+.016,z],[2*w+.035,.035,.067],iron);for(let d of [-1,1])B([d*(w+.025),.015,z],[.036,2*h,.06],iron)}
 }
 B([0,.015,-.295],[.39,.33,.06],burg);B([0,.026,-.337],[.24,.19,.042],iron);B([0,.028,-.360],[.13,.098,.019],amber,[1,3],.24);
 for(let d of [-1,1]){B([d*.296,.01,-.115],[.13,.065,.09],iron);B([d*.35,.01,-.005],[.065,.070,.26],wood);B([d*.296,.01,.115],[.13,.065,.08],iron);B([d*.262,.085,.03],[.04,.105,.25],burg,[2,3]);B([d*.287,.085,.03],[.016,.063,.17],gold,[3,3]);}
 // Annular oven mouth is actual hollow geometry, not an opaque glowing disk.
 for(let k=0;k<20;k++){let a=k*tau/20;let p=[Math.cos(a)*.177,.018+Math.sin(a)*.153,.325],p2=[Math.cos(a)*.215,.018+Math.sin(a)*.184,.27];B(p,[.064,.061,.14],k%2?copper:iron);B(p2,[.061,.061,.085],k%2?iron:copper);if(k%2===0)B([p2[0]*1.07,p2[1]*1.07,.293],[.035,.035,.032],gold,[2,3]);if(k%2===1)B([p[0]*.78,.018+(p[1]-.018)*.78,.299],[.025,.028,.070],amber,[3,3],.6)}
 B([0,.018,.19],[.24,.20,.025],iron);B([0,.018,.205],[.14,.11,.015],amber,[1,3],.7);
 for(let d of [-1,1]){for(let i=0;i<6;i++){let u=i/5;B([d*(.155+.065*u),.19+.06*Math.sin(pi*u),-.13+.20*u],[.048,.055,.049],gold,[2,3]);}B([d*.19,.25,-.13],[.10,.09,.11],burg,[3,3]);B([d*.19,.305,-.13],[.085,.06,.10],gold,[3,3]);B([d*.19,.34,-.13],[.04,.036,.047],amber,[3,3],.65)}
 B([0,.215,-.04],[.13,.045,.27],burg,[2,3]);B([0,.243,-.04],[.075,.022,.19],gold,[2,3]);
 const data={...old,name:'Червона Шапочка',role:'ranged',class:'Чаклун / Артилерист (проєкт)',colors:[burg,red,wicker,iron,copper,gold,amber],q:'Гарячі пиріжки',qt:'3/4/5 зачарованих снарядів навісом. Вибухи залишають вогняну зону на 2 с.',p:'Гарячий гостинець',pt:'Кожне четверте підтверджене влучання автоатакою спричиняє окремий конусний залп зі зниженням швидкості атак. У студії є тест 4 влучань.',e2:'Четвертий артилерійський снаряд, мідне оздоблення кошика-печі.',e3:'П’ять снарядів; конус знижує броню. Рунічні жаровні.',notes:'MASHA_R1 · оригінальний образ дівчинки збережено. Новий дворучний кошик-піч, 3 види пострілу, окремий тест P, 3/4/5 навісних пострілів, адресне горіння без старого отруєння. Проєкт класу і балансу, стенд; native visual QA pending.'};
 info[H]=data;MODELS[H]={...m,joints,parts,baseEuler,meta:{...m.meta,id:H,name:data.name,version:'R1.0',rework:'R1',archetype:'Snapfire (Underlords)',deathEffect:'voxel_fracture_v1',qaPending:true}};
 let passiveDemo=false;
 const V=()=>((attackIndex||0)%3+3)%3,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?6.5:training.preset==='near'?2.1:3.6;
 const valid=()=>dist()<=(clip==='cast'?5.8:4.2),n=()=>clip==='cast'?[3,4,5][star-1]:clip==='attack'&&passiveDemo?4:1;
 const shots=()=>Array.from({length:n()},(_,i)=>({i,fire:clip==='cast'?.82+i*.46:passiveDemo?.67+i*1.52:[.67,.76,.85][V()],flight:clip==='cast'?.66+Math.min(dist(),5.8)*.047:.18+Math.min(dist(),4.2)*.063,x:clip==='cast'?([0,-.55,.55,-.32,.32][i]):0}));
 const scatterTime=()=>clip==='attack'&&passiveDemo&&valid()?shots().at(-1).fire+shots().at(-1).flight+.32:Infinity;
 const D=()=>clip==='cast'?shots().at(-1).fire+shots().at(-1).flight+2.18:clip==='attack'?(passiveDemo?Math.max(shots().at(-1).fire+1.15,Number.isFinite(scatterTime())?scatterTime()+2.13:0):[1.82,1.91,2.00][V()]):({idle:3.2,walk:1.04,hit:.56,stun:1.8,knock:1,jump:1.1,victory:2.8,death:1.9})[clip]||1.2;
 function reloadState(t){if(clip!=='attack')return {open:0,hand:0,feed:1,phase:'ready'};let last=shots().filter(s=>s.fire<=t).at(-1);if(!last)return {open:0,hand:0,feed:1,phase:'aim'};let age=t-last.fire,sc=scatterTime();if(Number.isFinite(sc)&&t>=sc-.17&&t<sc+.27)return {open:0,hand:0,feed:0,phase:'scatter'};let open=E(age,.13,.36)*(1-E(age,.64,.85)),hand=E(age,.12,.30)*(1-E(age,.79,.99)),feed=E(age,.42,.71);return {open,hand,feed,phase:age<.13?'fire':age<.40?'open':age<.71?'feed':age<.99?'close':'ready'};}
 function ik(o,target,a,b,pole){let ax=norm(sub(target,o)),l=Math.max(Math.abs(a-b)+.01,Math.min(a+b-.003,Math.hypot(...sub(target,o)))),along=(a*a-b*b+l*l)/(2*l),p=norm(sub(pole,mul(ax,dot(pole,ax)))),h=Math.sqrt(Math.max(0,a*a-along*along));return{mid:add(add(o,mul(ax,along)),mul(p,h)),end:add(o,mul(ax,l)),normal:norm(cross(ax,p))}}
 function frame(p,down,n){let y=mul(norm(down),-1),x=norm(sub(n,mul(y,dot(n,y)))),z=norm(cross(x,y));return [...x,0,...y,0,...z,0,...p,1]}
 function pose(t,initial=false){
  const A=initial?'idle':clip,u=C(t/(initial?3.2:D())),a=u*tau,P=viewer.pose,I=viewer.jidx,W=viewer.W;
  for(let p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
  const rot=(n,x,y,z)=>{if(I[n]!==undefined)P[I[n]].r=[x,y,z]};let wind=0,recoil=0,aim=0,yaw=0,lean=1.5*Math.sin(a),roll=2*Math.sin(a),lift=0,crouch=0,z=0;
  if(A==='attack'||A==='cast'){let ss=shots(),sc=scatterTime(),fires=ss.map(s=>s.fire);if(Number.isFinite(sc))fires.push(sc);let end=fires.at(-1);wind=Math.max(...fires.map(f=>bell(t,f-.35,f-.10,f)));recoil=Math.max(...fires.map(f=>bell(t,f-.015,f+.055,f+.25)));aim=E(t,.08,.28)*(1-E(t,end+.18,end+.56));let v=V();yaw=(A==='cast'?4*Math.sin(t*5):[-14,14,0][v])*aim;lean=(A==='cast'?11:[8,14,19][v])*wind-(A==='cast'?19:[16,22,27][v])*recoil;roll=(v===1?-1:1)*(A==='cast'?4:7)*wind;crouch=(A==='cast'?.06:[.045,.075,.13][v])*wind+.065*recoil;z=-.07*recoil;}
  if(A==='walk'){lift=.025*(1-Math.cos(2*a));lean=6;roll=4*Math.sin(a)}
  if(A==='hit'||A==='knock'){recoil=Math.sin(pi*u);lean=-19*recoil;roll=10*recoil;z=-.10*recoil}
  if(A==='stun'){lean=9*Math.sin(a);roll=12*Math.sin(a*2)}
  if(A==='jump'){lift=.45*Math.sin(pi*u);lean=-13*Math.sin(tau*u)}
  if(A==='victory'){lift=.10*Math.sin(pi*u)**2;aim=.7*Math.sin(pi*u);lean=-5*aim}
  P[I.Root].t=[0,lift,z];P[I.Body].t=[0,-crouch,0];rot('Body',lean,yaw,roll);rot('Head',-lean*.55,-yaw*.55,-roll*.40);
  for(let d of [-1,1]){let k=d<0?'L':'R';rot('Braid'+k,7*Math.sin(a-d)+17*recoil,0,d*(3*Math.sin(a)+4*wind));rot('BraidMid'+k,5*Math.sin(a-.5)+9*recoil,0,d*3*Math.sin(a));rot('BraidTip'+k,6*Math.sin(a-.8)+12*recoil,0,0);rot('Cape'+k,-5*Math.sin(a)-15*recoil,0,d*(5+4*Math.sin(a)));}rot('Skirt',2*Math.sin(a),0,roll*.45);rot('SkirtMid',2*Math.sin(a-.3),0,roll*.25);rot('SkirtHem',3*Math.sin(a-.6),0,roll*.20);
  for(let k=0;k<4;k++){rot('HairFall'+k,-4*Math.sin(a-k*.4)-10*recoil,0,2*Math.sin(a));rot('HairEnd'+k,-4*Math.sin(a-k*.5)-12*recoil,0,0)}
  if(A==='death'){rot('Root',0,0,-55*S(u*3));viewer._fk(0);viewer._mashaPieHeld=false;return}
  viewer._fk(0);let bm=W[I.Body],root=W[I.Root],center=vfxPoint(bm,0,.075+.10*aim,.35-.065*recoil);
  let nearest=shots().reduce((a,b)=>Math.abs(a.fire-t)<Math.abs(b.fire-t)?a:b),goal=[nearest.x,.30,Math.min(dist(),5.8)],direction=A==='cast'?norm([nearest.x*.30,.80,1]):norm(sub([0,1.10,Math.min(dist(),4.2)],center));let reload=A==='attack'?reloadState(t):{open:0,hand:0};let forward=norm(mix([.15*reload.open,-.20*reload.open+.12*(1-reload.open),1],direction,aim*(1-.65*reload.open))),side=norm(cross([0,1,0],forward)),up=norm(cross(forward,side));
  let oven=[...side,0,...up,0,...forward,0,...center,1];W[I.Basket]=oven;
  const rs=A==='attack'?reloadState(t):{open:0,hand:0,feed:1},open=rs.open;
  if(I.Breech!==undefined){W[I.Breech]=mvMul(oven,mvTRS([0,.245,-.065-.085*open],mvQeuler(-55*open,0,0)));W[I.ReloadLever]=mvMul(oven,mvTRS([.32,.105,.055-.195*open],mvQeuler(0,0,-23*open)));}

  for(let d of [-1,1]){let k=d<0?'L':'R',o=vfxPoint(bm,d*.30,.40,0),grip=vfxPoint(oven,d*.35,.038,-.005),lever=I.ReloadLever===undefined?grip:vfxPoint(W[I.ReloadLever],.035,.035,0),handTarget=k==='R'?mix(grip,lever,rs.hand):grip,arm=ik(o,handTarget,.28,.25,[d*.8,-.25,-.4]);W[I['Arm'+k]]=frame(o,sub(arm.mid,o),arm.normal);W[I['Elbow'+k]]=frame(arm.mid,sub(arm.end,arm.mid),arm.normal);W[I['Hand'+k]]=mvMul(oven,mvTRS([d*.35,.038,-.005],mvQeuler(0,0,d*8+(k==='R'?rs.hand*-35:0))));W[I['Hand'+k]][12]=arm.end[0];W[I['Hand'+k]][13]=arm.end[1];W[I['Hand'+k]][14]=arm.end[2];
   let hip=vfxPoint(root,d*.14,.69-crouch,0),f=(u+(d<0?0:.5))%1,swing=f>.6,q=swing?S((f-.6)/.4):f/.6,foot=[d*(.14+.025*aim),.14+lift,0];if(A==='walk'){foot[2]=swing?-.14+.28*q:.14-.28*q;foot[1]+=swing?.10*Math.sin(pi*q):0}if(A==='attack'||A==='cast')foot[2]=d*.10*aim;let leg=ik(hip,foot,.30,.25,[d*.1,0,1]);W[I['Hip'+k]]=frame(hip,sub(leg.mid,hip),leg.normal);W[I['Knee'+k]]=frame(leg.mid,sub(leg.end,leg.mid),leg.normal);W[I['Boot'+k]]=mvTRS(leg.end,mvQeuler(0,d*9,0));
  }
  viewer._mashaPieHeld=false;
 }
 let cache=null,scatterCache=null;
 function scatterOrigin(){if(!Number.isFinite(scatterTime()))return null;let key=[star,clip,V(),dist(),passiveDemo].join('/');if(scatterCache?.viewer===viewer&&scatterCache.key===key)return scatterCache.p;let W=viewer.W,P=viewer.pose,held=viewer._mashaPieHeld;viewer.W=[];viewer.pose=viewer._emptyPose();let p;try{pose(scatterTime());p=vfxPoint(viewer.W[viewer.jidx.Basket],0,.018,.39)}finally{viewer.W=W;viewer.pose=P;viewer._mashaPieHeld=held}scatterCache={viewer,key,p};return p}
 function origins(){let key=[star,clip,V(),dist(),passiveDemo].join('/');if(cache?.viewer===viewer&&cache.key===key)return cache.value;let W=viewer.W,P=viewer.pose,held=viewer._mashaPieHeld,value=[];viewer.W=[];viewer.pose=viewer._emptyPose();try{for(let s of shots()){pose(s.fire);value.push(vfxPoint(viewer.W[viewer.jidx.Basket],0,.018,.39))}}finally{viewer.W=W;viewer.pose=P;viewer._mashaPieHeld=held}cache={viewer,key,value};return value}
 function target(s){return [s.x,clip==='cast'?.10:1.10,Math.min(dist(),clip==='cast'?5.8:4.2)]}
 function shotPos(s,u){let p=mix(origins()[s.i],target(s),u);if(clip==='cast')p[1]+=(1.34+.1*s.i)*Math.sin(pi*u);else p[1]+=.06*Math.sin(pi*u);return p}
 function events(){if(!['attack','cast'].includes(clip))return[];let es=[];for(let s of shots()){es.push({type:clip==='cast'?'artillery_shot':'launch',time:s.fire,point:origins()[s.i],i:s.i,preview:true});if(valid()){let p=target(s),time=s.fire+s.flight;es.push({type:clip==='cast'?'fire_impact':'hit',time,point:p,i:s.i,preview:true});if(clip==='cast')es.push({type:'burn',time,point:p,duration:2,i:s.i,preview:true});else if(passiveDemo&&s.i===3)es.push({type:'scatter_cone',time:scatterTime(),point:[0,1.05,dist()],origin:scatterOrigin(),duration:2,armorReduction:star===3?3:0,preview:true})}}return es}
 function contact(){return training.enabled?events().find(e=>e.type==='hit'||e.type==='fire_impact')||null:null}
 function visual(){if(!training.enabled||clip==='death')return[];let positions=clip==='cast'?[0,-.68,.68]:passiveDemo?[-.52,0,.52]:[0],z=dist(),ev=events(),out=[];for(let x of positions){let burn=ev.some(e=>e.type==='burn'&&Math.abs(e.point[0]-x)<.72&&clock>=e.time&&clock<e.time+e.duration),scatter=ev.some(e=>e.type==='scatter_cone'&&clock>=e.time&&clock<e.time+e.duration),hit=ev.some(e=>['hit','fire_impact'].includes(e.type)&&Math.abs(e.point[0]-x)<.6&&clock>=e.time&&clock<e.time+.16);for(let b of [{c:[x,.09,z],s:[.55,.18,.49],col:'#43514c'},{c:[x,.48,z],s:[.18,.62,.18],col:'#70563b'},{c:[x,1.04,z],s:[.55,.75,.36],col:'#997b53'},{c:[x,1.60,z],s:[.34,.40,.34],col:'#bda175'}])out.push({p:b.c,s:Math.max(...b.s),scale:b.s,col:b.c[1]>.6&&(burn||hit)?'#cd8750':b.col,em:b.c[1]>.6&&burn?.12:scatter?.06:0,forgeSolid:true})}return out}
 const oldVisual=mashaTrainingVisuals;mashaTrainingVisuals=function(){return id===H?visual():oldVisual()};
 function paint(f){
  const {t,clip,star,small,joint,ribbon,glow,ground}=f;if(!['cast','attack','hit'].includes(clip))return;
  let count=0,max=small?25:47;const R=(p,w,c,a,sm=false)=>{if(a>.008&&count++<max&&p.every(q=>q.every(Number.isFinite)))ribbon(p,w,c,a,sm)},G=(p,r,c,a,sm=false)=>{if(p&&a>.008&&count++<max&&p.every(Number.isFinite))glow(p,r,c,a,sm)},F=(p,x,z,c,a,sm=false)=>{if(a>.008&&count++<max)ground(p,x,z,c,a,sm)};
  const ss=shots(),near=ss.filter(s=>t>=s.fire-.28&&t<s.fire+.24);if(Number.isFinite(scatterTime())&&t>=scatterTime()-.28&&t<scatterTime()+.24)near.push({fire:scatterTime()});let mouth=joint('Basket',0,.018,.39),axis=mouth&&norm(sub(mouth,joint('Basket',0,.018,0)));
  if(mouth&&axis&&near.length){let k=Math.max(...near.map(s=>bell(t,s.fire-.28,s.fire,s.fire+.24)));G(mouth,.23,amber,k*.9);G(mouth,.10,hot,k*.9);R([mouth,add(mouth,mul(axis,.37*k))],.13,flame,.76*k);G(add(mouth,mul(axis,.18)),.25,smoke,.32*k,true)}
  for(let s of ss){let u=(t-s.fire)/s.flight;if(u>=0&&u<1){let p=shotPos(s,u),trail=path(k=>shotPos(s,Math.max(0,u-(1-k)*.38)),12);R(trail,.19,smoke,.51,true);R(trail,.085,flame,.85);R(trail,.028,hot,.88);G(p,clip==='cast'?.19:.10,amber,.94);G(p,.065,hot,.90)}}
  const impacts=events().filter(e=>['fire_impact','hit'].includes(e.type)&&t>=e.time&&t<e.time+.52);
  for(let e of impacts){let u=(t-e.time)/.52,a=(1-u)**1.4,p=e.point;G(add(p,[0,.12,0]),.24+.52*u,flame,.84*a);G(add(p,[0,.12,0]),.11+.20*u,hot,.90*a);if(clip==='cast')F([p[0],.047,p[2]],.24+.68*u,.22+.56*u,amber,.52*a);for(let k=0;k<(small?3:6);k++){let h=k*2.39996;R(path(s=>[p[0]+Math.cos(h)*u*.65*s,Math.max(.055,p[1]+.48*Math.sin(pi*s)*u),p[2]+Math.sin(h)*u*.65*s],9),.041,hot,.70*a)}}
  let burns=events().filter(e=>e.type==='burn'&&t>=e.time&&t<e.time+2);for(let e of burns){let u=(t-e.time)/2,a=E(u,0,.12)*(1-E(u,.77,1)),p=e.point;F([p[0],.048,p[2]],.57,.43,flame,.32*a);G([p[0],.20+.22*u,p[2]],.33,smoke,.30*a,true);if(!small||burns.length<3)R(path(k=>[p[0]+.22*Math.sin(k*7+t*6),.055+.42*k,p[2]+.16*Math.cos(k*6+t*3)],10),.12,amber,.64*a)}
  const sc=events().find(e=>e.type==='scatter_cone');if(sc&&t>=sc.time&&t<sc.time+.60){let u=(t-sc.time)/.60,a=(1-u)**1.5,p=sc.origin;for(let k=0;k<(small?5:9);k++){let d=(k/((small?5:9)-1)-.5)*1.25,g=[d,1.05,dist()];R(path(v=>mix(p,g,Math.min(1,v*.42+u*.88)),12),.065,amber,.88*a);G(g,.13,hot,.48*a)}}
  if(sc&&t>=sc.time&&t<sc.time+2){let a=1-E(t,sc.time+1.6,sc.time+2);for(let d of [-1,0,1]){let x=d*.52;R(path(k=>[x-.16+.32*k,1.77-.17*k,dist()+.05],8),.032,star===3?gold:flame,.7*a)}}
 }
 window.forgeVfxV2.replace(H,paint);
 // Native fire shader: a shared mesh pool for visible projectiles and persistent impact flames.
 let kit=null;const vs='varying vec3 vP; varying vec3 vN; void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const fs='varying vec3 vP;varying vec3 vN;uniform float tm;uniform float power;uniform float mode;void main(){float a=atan(vP.z,vP.x+.00001);float bands=.5+.5*sin(a*7.+vP.y*16.-tm*9.+sin(a*3.+tm*4.)*1.6);float grain=pow(bands,4.);float fres=pow(1.-abs(normalize(vN).z),2.);vec3 c=mix(vec3(.64,.035,.008),vec3(1.,.72,.12),clamp(grain*.8+fres*.5,0.,1.));c=mix(c,vec3(1.,.95,.58),pow(grain,4.)*.7);float alpha=(.40+.40*fres+.18*grain)*power;if(mode>.5)alpha*=smoothstep(-.5,-.1,vP.y)*(1.-smoothstep(.20,.50,vP.y));gl_FragColor=vec4(c,alpha);}';
 function dispose(){if(!kit)return;kit.group.removeFromParent();kit.geo.dispose();for(let x of kit.meshes)x.material.dispose();kit=null}
 function draw(T,scene){if(id!==H||clip==='death'){dispose();return}if(!['cast','attack'].includes(clip)){if(kit)kit.group.visible=false;return}
  if(!kit||kit.scene!==scene){dispose();let group=new T.Group(),geo=new T.SphereGeometry(1,16,12),meshes=Array.from({length:10},(_,i)=>{let mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,side:T.DoubleSide,uniforms:{tm:{value:0},power:{value:1},mode:{value:i<5?0:1}}}),mesh=new T.Mesh(geo,mat);mesh.visible=false;mesh.frustumCulled=false;group.add(mesh);return mesh});scene.add(group);kit={scene,group,geo,meshes}}
  kit.group.visible=true;for(let x of kit.meshes)x.visible=false;for(let s of shots()){let u=(clock-s.fire)/s.flight,m=kit.meshes[s.i];if(u>=0&&u<1){let p=shotPos(s,u),r=clip==='cast'?.14:.08;m.position.set(...p);m.scale.set(r,r*1.12,r);m.material.uniforms.tm.value=clock;m.material.uniforms.power.value=1;m.visible=true}
   let age=clock-s.fire-s.flight,b=kit.meshes[5+s.i];if(clip==='cast'&&valid()&&age>=0&&age<2){let p=target(s),a=E(age,0,.12)*(1-E(age,1.6,2)),h=.22+.10*Math.sin(clock*9+s.i);b.position.set(p[0],h,p[2]);b.scale.set(.32*a,h*a,.28*a);b.material.uniforms.tm.value=clock+s.i*.71;b.material.uniforms.power.value=a*.55;b.visible=a>.01}}
 }
 const oldNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){oldNative?.(T,scene,camera,renderer);try{draw(T,scene)}catch(e){if(kit)kit.group.visible=false;console.warn('Masha R1 native fire',e)}};
 const oldPose=mashaPose;mashaPose=function(t){if(id===H)pose(t,true);else oldPose(t)};
 const oldU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return oldU.call(this,dt)};
 const oldP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldP(t)};
 const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};
 const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};
 const oldE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oldE(dt)};
 const oldC=trainingContact;trainingContact=function(){if(id!==H)return oldC();return training.contact=contact()};
 const oldSet=setClip;setClip=function(c){if(id===H){if(c!=='attack')passiveDemo=false;if(['attack','cast'].includes(c)){training.enabled=true;cache=null;scatterCache=null;viewer._forgeCamera=null;}}return oldSet(c)};
 const oldS=syncTraining;syncTraining=function(){let b=document.getElementById('mashaR1Passive');if(id!==H){if(b)b.hidden=true;return oldS()}let lab=document.getElementById('mashaPoisonLab');if(lab)lab.hidden=true;if(!b&&lab){b=document.createElement('button');b.id='mashaR1Passive';b.type='button';b.textContent='Тест P · 4 влучання';b.onclick=()=>{passiveDemo=!passiveDemo;setClip('attack')};lab.after(b)}if(b){b.hidden=false;b.classList.toggle('active',passiveDemo);b.setAttribute('aria-pressed',String(passiveDemo))}let el=$('#trainingStatus'),z=dist();$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled;let ev=events().filter(e=>e.time<=clock),hits=ev.filter(e=>e.type==='hit').length,sc=ev.some(e=>e.type==='scatter_cone'),burns=ev.filter(e=>e.type==='burn'&&clock<e.time+2).length;el.textContent=(clip==='cast'?'ГАРЯЧІ ПИРІЖКИ · '+ev.filter(e=>e.type==='artillery_shot').length+'/'+n()+' · ГОРІННЯ '+burns:clip==='attack'&&passiveDemo?'ТЕСТ P · '+hits+'/4'+(sc?' · КОНУС / AS −':''):clip==='attack'?({aim:'ПРИЦІЛЮВАННЯ',fire:'ПОСТРІЛ',open:'ВІДКРИВАЄ КАМЕРУ',feed:'ЗАРЯДЖАЄ ПИРІЖОК',close:'ЗАКРИВАЄ КАМЕРУ',ready:'ГОТОВА ДО ПОСТРІЛУ',scatter:'КОНУСНИЙ ЗАЛП'}[reloadState(clock).phase]||'ПОСТРІЛ'):'КОШИК-ПІЧ')+(!valid()&&['attack','cast'].includes(clip)?' · ПОЗА ДАЛЬНІСТЮ':'');el.style.color=amber;trainingContact()};
 const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){let rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.12,['cast','attack'].includes(clip)?Math.min(dist(),5.8)*.36:0];viewer.dist=(clip==='cast'?8.1:clip==='attack'?6.9:5.6)*Math.max(1,1.02/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
 window.mashaR1QA={target,model:MODELS[H],pose,events,contact,duration:D,origins,shots,shotPos,dist,valid,paint,reloadState,scene:visual,passive(on){passiveDemo=!!on}};
 renderCatalog();if(id===H||new URLSearchParams(location.search).get('hero')===H)load(H);
})();
// R2 ART PASS — only the two R1 heroes; all other model data stays unchanged.
;(()=>{
 const PI=Math.PI,TAU=2*PI,cl=x=>Math.max(0,Math.min(1,x));
 const palettes={red:['#741a27','#a92536','#d34346'],gold:['#aa703c','#e1b967','#ffe4a0'],water:['#16455d','#287c8d','#60cbd1']};
 function add(m,j,c,s,col,st=[1,3],em=0){m.parts.push({n:'R2_'+j+'_'+m.parts.length,j,c,s,col,st,em})}
 function oval(m,j,c,r,nx,ny,col,st=[1,3]){let dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,k=1-(xx/r[0])**2-(yy/r[1])**2;if(k>.06)add(m,j,[c[0]+xx,c[1]+yy,c[2]],[dx+.002,dy+.002,2*r[2]*Math.sqrt(k)+.002],typeof col==='function'?col(x,y,xx,yy):col,st)}}
 const m=MODELS.masha,i=MODELS.ivasyk;
 // A red cloth hood, open face, no witch hat. Separate stitched panels in three ranks.
 m.parts=m.parts.filter(p=>p.j!=='Hat'&&!['CapeL','CapeR'].includes(p.j));
 let recolor={'#643666':'#852637','#703c78':'#902a38','#a74bc2':'#c44745','#d4a554':'#c9a264','#64263d':'#691d2a','#9c303e':'#ac2a37'};
 for(let p of m.parts)if(recolor[p.col])p.col=recolor[p.col];
 for(let st=1;st<=3;st++){
  let r=.345+st*.014,rr=.305+st*.012,dy=.044,dx=.041,stg=[st,st];
  for(let y=0;y<15;y++){let yy=-.30+y*dy;for(let x=0;x<19;x++){let xx=(x-9)*dx;let k=1-(xx/r)**2-((yy-.025)/(.37+st*.018))**2;if(k<.02)continue;let z=rr*Math.sqrt(k),c=palettes.red[(x+y*2)%7===0?2:y<4?0:1];
   // Back of hood, sides wrapping around face; the central front is entirely open.
   add(m,'Head',[xx,yy,-z-.035],[dx+.004,dy+.004,.085],c,stg);
   if(Math.abs(xx)>.245||yy>.246){let zf=z*.77+.047;add(m,'Head',[xx,yy,zf],[dx+.004,dy+.004,.13],c,stg);if(Math.abs(xx)<.29||yy<.293)add(m,'Head',[xx,yy,zf+.061],[dx+.002,dy*.58,.025],st===3?'#e7c679':'#d86657',stg);}
   if(Math.abs(xx)>.30)add(m,'Head',[xx,yy,0],[dx+.004,dy+.004,.39],c,stg);
  }}
  for(let d of [-1,1]){
   let j=d<0?'CapeL':'CapeR';for(let row=0;row<12;row++){let u=row/11;for(let col=0;col<6;col++){let v=col/5,x=d*(.012+v*(.18+.12*u)),yy=-.025-.055*row,z=-.13-.19*u-.045*Math.sin(v*PI);let colr=v>.8?'#7b202d':(row+col)%5===0?'#c73c43':'#a52a38';add(m,j,[x,yy,z],[.049+.018*u,.061,.075],colr,stg);if((row===11||col===5)&&st>=2)add(m,j,[x,yy,z-.045],[.044,.034,.023],st===3?'#f0ca7e':'#da9a5d',stg);if(st===3&&row>4&&row<10&&((row+col)%5===0))add(m,j,[x,yy,z-.045],[.022,.025,.02],'#eec987',stg);}}
   // Quilted leather bracers and reinforced boots.
   let arm=d<0?'ElbowL':'ElbowR',boot=d<0?'BootL':'BootR';for(let row=0;row<5;row++)for(let k=0;k<8;k++){let a=k*TAU/8;add(m,arm,[.076*Math.cos(a),-.075-row*.027,.082*Math.sin(a)],[.034,.031,.034],row===0||row===4?'#d9b36b':'#77312b',stg)}
   for(let row=0;row<5;row++)for(let k=0;k<7;k++){let a=k*TAU/7;add(m,boot,[.11*Math.cos(a),.068+row*.021,.093*Math.sin(a)],[.043,.027,.043],row===4?'#c89d60':'#795039',stg)}
  }
  // Bronze oven shoulders and visible heat vents; wood remains recognizable as a basket.
  for(let d of [-1,1])for(let row=0;row<5;row++)for(let k=0;k<7;k++){let z=-.21+k*.066,y=-.09+row*.044;add(m,'Basket',[d*(.232+.018*Math.sin(k*PI/6)),y,z],[.025,.025,.061],(row+k)%2?'#ce9a5a':'#965a35',stg)}
  for(let k=0;k<24;k++){let a=k*TAU/24,r=.205;add(m,'Basket',[r*Math.cos(a),.018+r*.86*Math.sin(a),.39],[.043,.039,.037],k%3===0?'#edc179':'#9d5736',stg);if(st>=2&&k%3===0)add(m,'Basket',[(r+.021)*Math.cos(a),.018+(r+.021)*.86*Math.sin(a),.408],[.022,.023,.016],'#f6d88b',stg,.10)}
  // A decorative pastry in the chamber, rather than a flat square light.
  for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){let rr=Math.hypot(x,y);if(rr>4.5)continue;add(m,'Basket',[x*.033,.018+y*.031,.251],[.036,.034,.025],rr>3.5?'#bc7132':(x+y)%3===0?'#f3c46b':'#e69b45',stg,rr<2?.13:0)}
  if(st===3)for(let d of [-1,1])for(let k=0;k<6;k++){let a=k*TAU/6;add(m,'Basket',[d*.19+.043*Math.cos(a),.343,.13+.043*Math.sin(a)],[.036,.033,.036],'#e9b65c',stg,.15)}
 }
 // Detailed carved boat spirit. Distinct progression: oak -> painted guardian -> river-dragon.
 for(let st=1;st<=3;st++){
  let stg=[st,st],wood=['#855335','#9e6d42','#b9854d'][st-1],dark=['#4b3228','#68432c','#6b482d'][st-1],edge=['#b88750','#d1aa68','#e9c579'][st-1],cyan=['#337d83','#429da6','#72e6df'][st-1];
  for(let d of [-1,1]){
   for(let row=0;row<5;row++)for(let k=0;k<24;k++){let u=k/23,z=-.73+1.46*u,w=.07+.30*Math.sin(PI*u)**.64,h=.03+.13*Math.abs(2*u-1)**3;let col=row===4?edge:row===0?dark:(k+row)%4===0?dark:wood;add(i,'Boat',[d*(w+.048),-.095+h+row*.052,z],[.025,.049,.063],col,stg);if(st>=2&&row===2&&k%4===0)add(i,'Boat',[d*(w+.065),-.095+h+row*.052,z],[.02,.031,.026],cyan,stg,st===3?.22:0)}
   // Fish-scale fins and carved cheek plates: each fin is still attached to its own joint.
   let fin=d<0?'FinL':'FinR';for(let row=0;row<5;row++)for(let k=0;k<8;k++){let u=k/7,v=row/4;if(v>1-u*.54)continue;add(i,fin,[d*(.045+.25*u),-.026-.07*u+.018,-.115*v-.055*u],[.042,.029,.035],v>.7?edge:(row+k)%3===0?cyan:'#235f75',stg,st===3?.09:0)}
   for(let k=0;k<9;k++){let u=k/8;add(i,'Prow',[d*(.13+.037*Math.sin(PI*u)),.08+.032*k,.18-.014*k],[.045,.039,.081],k%3===0?edge:wood,stg);if(st>=2)add(i,'Prow',[d*(.15+.04*Math.sin(PI*u)),.08+.032*k,.224-.014*k],[.025,.021,.027],cyan,stg,.18)}
   if(st>=2)for(let k=0;k<8;k++){let u=k/7;add(i,'Prow',[d*(.12+.05*u),.245+.16*u,.005-.10*u],[.063-.027*u,.045,.06],edge,stg);if(st===3)add(i,'Prow',[d*(.13+.05*u),.25+.16*u,.027-.10*u],[.027,.023,.028],cyan,stg,.26)}
   // Embroidered sleeves, trousers, belt, boots, scaled shoulder armor.
   for(let k=0;k<9;k++){let y=-.015-.023*k;for(let n=0;n<6;n++){let a=n*TAU/6;add(i,'Arm'+(d<0?'L':'R'),[.062*Math.cos(a),y,.065*Math.sin(a)],[.028,.026,.028],k===0||k===8?edge:k%3===0?'#c9b894':'#f1e4c9',stg)}}
   for(let k=0;k<7;k++){let y=-.019-.027*k;add(i,'Hip'+(d<0?'L':'R'),[d*.067,y,.055],[.017,.026,.031],k%2?edge:'#1a596b',stg)}
   for(let k=0;k<5;k++)add(i,'Foot'+(d<0?'L':'R'),[(k-2)*.025,-.006,.115],[.021,.021,.025],edge,stg);
   for(let k=0;k<6;k++){let u=k/5;add(i,'Body',[d*(.13+.025*Math.sin(u*PI)),.09+.041*k,.177],[.025,.031,.018],k%2?'#ae433b':edge,stg)}
  }
  // Better sculpted face, brows, collar and quiver detail.
  for(let d of [-1,1]){for(let k=0;k<4;k++)add(i,'Head',[d*(.035+k*.024),.209-.012*k,.146],[.028,.057,.032],k%2?'#a16a40':'#795033',stg);add(i,'Head',[d*.086,.103,.155],[.032,.023,.015],'#d79573',stg);add(i,'Head',[d*.080,.181,.151],[.066,.015,.017],'#60412e',stg)}
  for(let k=0;k<8;k++){let a=k*TAU/8;add(i,'Body',[.115*Math.cos(a),.418,.116*Math.sin(a)],[.047,.031,.045],st===3?edge:'#f0dfc0',stg)}
  for(let k=0;k<9;k++){let u=k/8;add(i,'Quiver',[0,.12-.028*k,.035],[.14,.014,.025],k%3===0?edge:'#74503a',stg)}
  if(st>=2)for(let k=0;k<11;k++){let u=k/10;add(i,'Cape',[0,-.055-.034*k,-.045-.052*u],[.036,.029,.018],edge,stg);for(let d of [-1,1])add(i,'Cape',[d*(.17+.052*u),-.055-.034*k,-.05-.052*u],[.03,.034,.025],st===3?edge:cyan,stg)}
  // Bow's limbs retain the bowstring anchor geometry; sculpted laminated edges.
  for(let d of [-1,1])for(let k=0;k<14;k++){let u=k/13,y=d*(.07+.40*u),z=.045+.17*Math.sin(PI*u)-.12*u;add(i,'Bow',[0,y,z+.035],[.055-.02*u,.037,.021],k%3===0?edge:wood,stg);if(st===3)add(i,'Bow',[0,y,z+.051],[.019,.031,.016],cyan,stg,.22)}
 }
 // Render count and metadata are derived from the exact upgraded rig.
 for(let h of ['masha','ivasyk']){let a=MODELS[h];a.meta.version='R2.0';a.meta.qaPending=true;info[h].notes=info[h].notes.replace(/R1/g,'R2')+' · Art pass: sculpted silhouette, rank-specific geometry and readable combat VFX.';}
 info.masha.colors=['#741a27','#a92536','#d34346','#e1b967','#805032','#ff9c36'];
 info.masha.class='Чаклун / Артилерист (проєкт)';
 info.ivasyk.e2='Посилена стріла, розписний човник-охоронець та вишитий плащ.';info.ivasyk.e3='Човник — річковий дух із золотими гребенями, магічними плавниками та водяним сплеском.';
 // Keep actual hero preview isolated from the old generic passive and poison panels.
 const prevLoad=load;load=function(h){prevLoad(h);if(['masha','ivasyk'].includes(h)){training.enabled=false;state.yaw=28;state.pitch=14;auto=false;viewer._forgeCamera=null;syncTraining();}};
 // Camera framing: reference-grade model close-up by default; wide only for actual combat.
 const prevCam=forgeCamera;forgeCamera=function(dt){if(!['masha','ivasyk'].includes(id))return prevCam(dt);let rect=$('#viewport').getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height),combat=['attack','cast'].includes(clip),z=trainingDistance();viewer.target=combat?[clip==='cast'&&id==='ivasyk'?-.28:0,1.08,Math.min(z,6)*.34]:[0,id==='ivasyk'?1.0:1.04,0];viewer.dist=(combat?(clip==='cast'?7.9:6.4):(id==='ivasyk'?4.45:4.7))*Math.max(1,1.04/aspect);let c=viewer._forgeCamera;if(!c){viewer._forgeCamera={t:viewer.target.slice(),d:viewer.dist};return}let k=1-Math.exp(-dt*12);c.t=c.t.map((x,j)=>x+(viewer.target[j]-x)*k);c.d+=(viewer.dist-c.d)*k;viewer.target=c.t.slice();viewer.dist=c.d;};
 // The two models always show the current grade in the quick navigation.
})();
// R2 final readability pass. Geometry represents real projectiles; effects stay in the original ribbon renderer.
;(()=>{
 const PI=Math.PI,TAU=2*PI,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a.map((v,k)=>v+(b[k]-v)*u),norm=a=>a.map(v=>v/(Math.hypot(...a)||1)),sub=(a,b)=>a.map((v,k)=>v-b[k]),mul=(a,n)=>a.map(v=>v*n),sum=(a,b)=>a.map((v,k)=>v+b[k]),path=(f,n=16)=>Array.from({length:n+1},(_,k)=>f(k/n));
 const M=window.mashaR1QA,I=window.ivasykR1QA;
 // Reserve physically recognizable ammunition. Both native and fallback render use the same centers.
 const oldScene=sceneParticles;sceneParticles=function(){let out=oldScene();if(!['masha','ivasyk'].includes(id)||!['attack','cast'].includes(clip))return out;
  function physical(p,s,col,rot,em=0){out.push({p,s:Math.max(...s),scale:s,col,rot,em,forgeSolid:true});}
  if(id==='masha')for(let shot of M.shots()){let u=(clock-shot.fire)/shot.flight;if(u<0||u>=1)continue;let p=M.shotPos(shot,u),radius=.15,q=mvQeuler(24+u*290,20+u*150,10*Math.sin(u*TAU)),mat=mvTRS(p,q);
   for(let [y,r,h,col] of [[-.36,.69,.22,'#864827'],[-.17,.92,.19,'#c47b36'],[.01,1,.20,'#e1a34b'],[.18,.87,.19,'#e9b65e'],[.35,.61,.16,'#ffe0a2']]){let w=radius*r;physical(vfxPoint(mat,0,y*radius,0),[w*1.65,h*radius,w*1.65],col,q,.03);for(let a of [0,PI/2,PI,PI*1.5])physical(vfxPoint(mat,Math.cos(a)*w*.73,y*radius,Math.sin(a)*w*.73),[w*.48,h*radius,w*.48],col,q,.03);}
   for(let k=-1;k<=1;k++)physical(vfxPoint(mat,k*radius*.32,radius*.48,0),[radius*.15,radius*.055,radius*.65],'#9c5527',q);
  }
  if(id==='ivasyk'){let t=clock-I.release(),u=t/I.flight();if(u>=0&&u<1){let from=I.origin(),goal=[0,1.15,Math.min(I.dist(),clip==='cast'?6:4.2)],p=mix(from,goal,u),d=sub(goal,from);p[1]+=.14*Math.sin(PI*u);d[1]+=.14*PI*Math.cos(PI*u);let f=norm(d),q=mvSwing([0,0,1],f),mat=mvTRS(p,q),s=clip==='cast'?1:.72;
   physical(vfxPoint(mat,0,0,-.17*s),[.026*s,.026*s,.43*s],'#a0e9e4',q,.25);physical(vfxPoint(mat,0,0,.065*s),[.077*s,.068*s,.12*s],'#1b7b92',q,.3);physical(vfxPoint(mat,0,0,.123*s),[.042*s,.042*s,.08*s],'#e1fffa',q,.9);for(let a=0;a<4;a++){let angle=a*90,qq=mvQmul(q,mvQeuler(0,0,angle));physical(vfxPoint(mat,Math.cos(angle*PI/180)*.032*s,Math.sin(angle*PI/180)*.032*s,-.30*s),[.058*s,.017*s,.115*s],'#358eae',qq,.25);}
  }}return out;};
 // Supplemental ribbons layer readable force and flow over the existing event-timed VFX.
 const oldM=M.paint;window.forgeVfxV2.replace('masha',f=>{oldM(f);if(f.small||!['cast','attack'].includes(f.clip))return;let ev=M.events(),hot=ev.filter(e=>e.type==='fire_impact'&&f.t>=e.time&&f.t<e.time+.65);for(let e of hot.slice(-2)){let u=(f.t-e.time)/.65,a=(1-u)**1.5,p=e.point;for(let k=0;k<4;k++){let angle=k*TAU/4+e.i*.9;f.ribbon(path(v=>[p[0]+Math.cos(angle)*(.16+.48*u)*v,.08+(.50+.45*u)*Math.sin(PI*v/2)*(1-.3*u),p[2]+Math.sin(angle)*(.16+.48*u)*v],13),.115,'#ffb35a',a*.7);}}});
 // Change the relative silhouette rather than merely painting rank 3 gold.
 let m=MODELS.masha;for(let p of m.parts)if(p.n.startsWith('R2_Head')&&p.col==='#e7c679'&&Math.abs(p.c[0])>.27&&p.c[1]<.24)p.col='#bf4e49';
 for(let st=1;st<=3;st++){let rank=[st,st];if(st===3){for(let d of [-1,1])for(let n=0;n<8;n++){let u=n/7;m.parts.push({n:'R2_hood_point_'+d+'_'+n,j:'Head',c:[d*(.105-.048*u),.32+.027*n,-.08-.018*u],s:[.16-.07*u,.035,.15-.06*u],col:n%3===0?'#be3440':'#921e2e',st:rank,em:0});}}}
 let i=MODELS.ivasyk;for(let st=1;st<=3;st++){let rank=[st,st];for(let d of [-1,1]){for(let [x,y,z,s,col,em] of [[.186,.16,.17,[.041,.076,.085],'#3c2b24',0],[.210,.16,.19,[.025,.060,.063],'#56ded6',.4],[.225,.17,.204,[.014,.026,.025],'#dffff8',.8]])i.parts.push({n:'R2_guardian_eye_'+st+'_'+d+'_'+x,j:'Prow',c:[x*d,y,z],s,col,st:rank,em});if(st===3)for(let k=0;k<5;k++)i.parts.push({n:'R2_dragon_fang_'+d+'_'+k,j:'Jaw',c:[d*(.04+k*.012),.002,.11+.017*k],s:[.022,.03,.027],col:'#edcf95',st:rank,em:0});}}
 // R2 metadata and local reference cards. No broken remote reference image URLs for these two.
 for(let h of ['masha','ivasyk']){let a=MODELS[h];a.meta.version='R2.1';a.meta.qaPending=true;info[h].notes=info[h].notes.replace('Native visual QA pending.','Canvas QA; native GPU verification pending.').replace('native visual QA pending.','Canvas QA; native GPU verification pending.');}
})();

// R2.2: physical bowstring and persistent, event-synchronized molten pastry foam.
;(()=>{
const I=window.ivasykR1QA,M=window.mashaR1QA,PI=Math.PI,TAU=2*PI,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},E=(t,a,b)=>S((t-a)/(b-a)),add=(a,b)=>a.map((v,k)=>v+b[k]),sub=(a,b)=>a.map((v,k)=>v-b[k]),mul=(a,n)=>a.map(v=>v*n),mix=(a,b,u)=>add(a,mul(sub(b,a),u)),norm=a=>mul(a,1/(Math.hypot(...a)||1)),path=(f,n=12)=>Array.from({length:n+1},(_,i)=>f(i/n)),rand=n=>{let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
const fire=['#6c2b1d','#a9431a','#e56c17','#ffb43e','#ffe391'];
const burns=t=>M.events().filter(e=>e.type==='burn'&&t>=e.time&&t<e.time+e.duration).map(e=>{let age=t-e.time,u=age/e.duration;return {...e,age,u,alpha:E(age,0,.09)*(1-E(u,.77,1)),spread:.62+.38*E(age,0,.22)}});
function profile(i,theta){return .85+.11*Math.sin(theta*3+i*1.7)+.09*Math.sin(theta*5-i*2.4)+.04*Math.cos(theta*9+i);}
function solid(out,p,s,col,em=0,rot){if(s.some(x=>x<=.001))return;out.push({p,s:Math.max(...s),scale:s,col,em,rot,forgeSolid:true});}
function rod(out,a,b,w,col,em=0){let d=sub(b,a),l=Math.hypot(...d);if(l<.001)return;solid(out,mix(a,b,.5),[w,w,l],col,em,mvSwing([0,0,1],norm(d)));}
const oldScene=sceneParticles;sceneParticles=function(){let out=oldScene();if(id==='ivasyk'&&clip!=='death'&&viewer?.W?.length){let k=I.arrowRig(),t=clock,h=I.release(),fighting=['attack','cast'].includes(clip),start=clip==='cast'?1.50:.30,loading=fighting&&t>=start&&t<h;let b=viewer.W[viewer.jidx.Bow],rest=mix(k.top,k.bottom,.5),nock=loading?k.hand:rest;if(fighting&&t>=h&&t<h+.14){let q=(t-h)/.14;nock=vfxPoint(b,0,0,-.075-.07*Math.sin(q*PI*4)*(1-q));}
 // Actual string is attached to the limb ends; even in Canvas fallback it is visible.
 rod(out,k.top,nock,.008,'#e7d6a1',.04);rod(out,nock,k.bottom,.008,'#e7d6a1',.04);
 if(loading){let tip=k.tip,dir=k.dir,q=mvSwing([0,0,1],dir);rod(out,nock,sub(tip,mul(dir,.075)),.026,'#99ddd9',.22);solid(out,sub(tip,mul(dir,.040)),[.070,.061,.10],'#217e96',.42,q);solid(out,tip,[.034,.034,.064],'#e1fff8',.8,q);for(let j=0;j<4;j++){let qq=mvQmul(q,mvQeuler(0,0,j*90));let mat=mvTRS(nock,qq);solid(out,vfxPoint(mat,.029,0,.055),[.049,.017,.09],'#3d9dba',.18,qq);}}
}
if(id==='masha'&&clip==='cast'&&backend!=='three')for(let e of burns(clock)){let {point:p,alpha:a,age,u,spread,i}=e;if(a<.025)continue;let r=.89*spread;
 // A coherent organic footprint: charcoal crust, thick amber interior, overlapping foam bubbles.
 // Depth-tested low voxel layers also work with the software renderer. No cubes in flight.
 for(let x=-8;x<=8;x++)for(let z=-6;z<=6;z++){let xx=x*.115,zz=z*.115,rr=Math.hypot(xx/(r||1),zz/(r*.86||1)),theta=Math.atan2(zz/.86,xx);if(rr>profile(i,theta))continue;let seed=i*213+x*19+z*13,edge=rr>.76,h=(.035+.085*(1-rr)+.036*rand(seed))*a,heat=rand(seed+51);solid(out,[p[0]+xx,.018+h/2,p[2]+zz],[.123,h,.123],edge?fire[0]:heat>.66?fire[2]:fire[1],edge?0:.14*a);if(!edge&&heat>.33){let b=.033+.045*rand(seed+1),rise=.5+.5*Math.sin(age*9+seed);solid(out,[p[0]+xx,.025+h+b*rise*.5,p[2]+zz],[b*1.24,b*(.45+.45*rise)*a,b*1.16],heat>.75?fire[4]:fire[3],.38*a);}}
 // Thick splashed lobes scattered around the irregular border, then settle and cool.
 for(let j=0;j<8;j++){let ang=j*TAU/8+i*.77,rad=r*profile(i,ang)*(.72+.18*rand(i*19+j)),x=p[0]+Math.cos(ang)*rad,z=p[2]+Math.sin(ang)*rad*.86,sz=.075+.055*rand(j+i*31);solid(out,[x,.025+.018*a,z],[sz,.033*a,sz*.86],fire[1],.13*a);}
}
return out;};
// Priority rendering: every active pool gets fire and smoke before decorative trails consume the budget.
const oldPaint=M.paint;
window.forgeVfxV2.replace('masha',f=>{if(f.clip!=='cast'){oldPaint(f);window.r23NormalFX?.(f);return;}let count=0,max=f.small?26:48;const G=(p,r,c,a,sm=false)=>{if(a>.008&&count++<max)f.glow(p,r,c,a,sm)},R=(p,w,c,a,sm=false)=>{if(a>.008&&count++<max)f.ribbon(p,w,c,a,sm)},F=(p,x,z,c,a)=>{if(a>.008&&count++<max)f.ground(p,x,z,c,a)};
let active=burns(f.t);for(let e of active){let p=e.point,a=e.alpha,age=e.age,i=e.i;if(a<.015)continue;F([p[0],.039,p[2]],.91*e.spread,.76*e.spread,'#ed5a16',a*.47);let x=.17*Math.sin(i*3+age*7),z=.12*Math.cos(i*2+age*8);R(path(v=>[p[0]+x+.10*Math.sin(v*5+age*8)*v,.055+v*(.47+.18*Math.sin(age*7+i)),p[2]+z+.09*Math.sin(v*4+age*5)*v]),.15,'#ff7b20',a*.92);R(path(v=>[p[0]+x+.075*Math.sin(v*5+age*8)*v,.06+v*.34,p[2]+z+.05*Math.sin(v*4+age*5)*v]),.063,'#ffe79d',a*.89);G([p[0]+.12*Math.sin(age*2+i),.34+.42*age,p[2]-.10],.27+.11*age,'#59403b',a*.47,true);}
for(let shot of M.shots()){let u=(f.t-shot.fire)/shot.flight;if(u>=0&&u<1){let p=M.shotPos(shot,u),trail=path(k=>M.shotPos(shot,Math.max(0,u-(1-k)*.40)));R(trail,.22,'#60403a',.60,true);R(trail,.12,'#ff6921',.89);R(trail,.035,'#ffe4a0',.98);G(p,.21,'#ffac34',.85);}}
for(let e of active.filter(e=>e.age<.48)){let p=e.point,u=e.age/.48,a=(1-u)**1.35;G([p[0],.20+.13*u,p[2]],.27+.50*u,'#ff8b22',a*.91);G([p[0],.14,p[2]],.15+.22*u,'#fff0bb',a*.85);for(let k=0;k<(f.small?3:6);k++){let ang=k*2.39996+e.i;R(path(v=>[p[0]+Math.cos(ang)*(.16+.58*u)*v,.06+(.75*u+.15)*Math.sin(v*PI*.85),p[2]+Math.sin(ang)*(.16+.58*u)*v]),.065,'#ffb74c',a*.88);}}
let mouth=f.joint('Basket',0,.018,.39),shot=M.shots().find(s=>Math.abs(f.t-s.fire)<.16);if(mouth&&shot){let a=1-Math.abs(f.t-shot.fire)/.16;G(mouth,.25,'#ffab3a',a);G(mouth,.10,'#fff2bb',a);}
// Floating embers continue rising from the foam until its actual expiry.
for(let e of active){for(let j=0;j<2;j++){let v=(e.age*1.4+j*.47)%1,x=e.point[0]+.27*Math.sin(j*4+e.age*3+e.i),z=e.point[2]+.20*Math.cos(j*2+e.age*4);R([[x,.15+v*.65,z],[x+.035,.24+v*.65,z-.025]],.024,'#ffd56d',e.alpha*(1-v)*.9);}}
});
// Native shader: opaque irregular liquid mask with animated Voronoi foam and hot cells.
let pool=null;const vs='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fs=`varying vec2 vUV;uniform float tm;uniform float power;uniform float seed;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 p=vUV*2.-1.;float th=atan(p.y,p.x+.0001);float rim=.85+.11*sin(th*3.+seed*1.7)+.09*sin(th*5.-seed*2.4)+.04*cos(th*9.+seed);float r=length(p);if(r>rim)discard;vec2 q=p*7.;vec2 cell=floor(q);vec2 f=fract(q);float d=9.;for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 c=cell+g;vec2 j=vec2(hash(c),hash(c+17.));vec2 v=g+.5+.28*sin(tm*4.+6.283*j)-f;d=min(d,length(v));}}float bubble=1.-smoothstep(.20,.43,d);float foam=smoothstep(.10,.29,d)*(1.-smoothstep(.31,.44,d));float edge=smoothstep(rim-.19,rim,r);vec3 col=mix(vec3(.82,.13,.025),vec3(1.,.51,.045),bubble);col=mix(col,vec3(1.,.91,.54),foam*.86);col=mix(col,vec3(.20,.035,.01),edge*.92);gl_FragColor=vec4(col,power);}`;
function dispose(){if(!pool)return;pool.g.removeFromParent();pool.geo.dispose();for(let x of pool.meshes)x.material.dispose();pool=null;}
const prevNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){prevNative?.(T,scene,camera,renderer);try{if(id!=='masha'||clip!=='cast'){if(pool)pool.g.visible=false;return;}if(!pool||pool.scene!==scene){dispose();let g=new T.Group(),geo=new T.PlaneGeometry(1,1),meshes=Array.from({length:5},()=>{let mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,toneMapped:false,uniforms:{tm:{value:0},power:{value:0},seed:{value:0}}}),m=new T.Mesh(geo,mat);m.rotation.x=-PI/2;m.renderOrder=4;g.add(m);return m;});scene.add(g);pool={g,geo,meshes,scene};}pool.g.visible=true;for(let m of pool.meshes)m.visible=false;for(let e of burns(clock)){let m=pool.meshes[e.i];if(!m)continue;m.visible=e.alpha>.01;m.position.set(e.point[0],.11+e.i*.001,e.point[2]);m.scale.set(1.78*e.spread,1.53*e.spread,1);m.material.uniforms.tm.value=e.age;m.material.uniforms.power.value=e.alpha*.92;m.material.uniforms.seed.value=e.i;}}catch(e){if(pool)pool.g.visible=false;console.warn('R2.2 foam shader',e);}};
// Flex laminated bow limbs about their riser. Every rank-specific decoration follows the limb.
let bowModel=MODELS.ivasyk;for(let d of [-1,1]){let n=d>0?'BowUpper':'BowLower';bowModel.joints.push({n,p:'Bow',t:[0,d*.07,0],q:[0,0,0,1],br:[0,0,0]});bowModel.baseEuler[n]=[0,0,0];for(let p of bowModel.parts)if(p.j==='Bow'&&d*p.c[1]>=.07){p.j=n;p.c=p.c.slice();p.c[1]-=d*.07;}}
const cameraBefore=forgeCamera;forgeCamera=function(dt){if(!['masha','ivasyk'].includes(id)||!['attack','cast'].includes(clip)||trainingDistance()>3)return cameraBefore(dt);let rect=$('#viewport').getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height);viewer.target=[id==='ivasyk'&&clip==='cast'?-.3:0,id==='ivasyk'?1.02:.98,trainingDistance()*.48];viewer.dist=(id==='ivasyk'?(clip==='cast'?6.5:5.7):7.6)*Math.max(1,1.04/aspect);let c=viewer._forgeCamera;if(!c){viewer._forgeCamera={t:viewer.target.slice(),d:viewer.dist};return}let k=1-Math.exp(-dt*12);c.t=c.t.map((x,j)=>x+(viewer.target[j]-x)*k);c.d+=(viewer.dist-c.d)*k;viewer.target=c.t.slice();viewer.dist=c.d;};
for(let h of ['masha','ivasyk']){MODELS[h].meta.version='R2.2';info[h].notes+=' · R2.2: '+(h==='masha'?'густі нерівні палаючі калюжі, піна, дим і жарини протягом дії горіння.':'бокова стійка лучника, утримання натягу, фізична тятива, стріла на тятиві, відведення кисті після випуску.');}
window.r22QA={burns,profile,arrowRig:I.arrowRig};
})();

// R2.3 mechanical contacts and oven chamber cycle.
;(()=>{
const M=window.mashaR1QA,I=window.ivasykR1QA,m=MODELS.masha,PI=Math.PI,C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},E=(t,a,b)=>S((t-a)/(b-a)),mix=(a,b,u)=>a.map((v,k)=>v+(b[k]-v)*u);
function J(n,p,t){m.joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});m.baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){m.parts.push({n:'R23_'+j+'_'+m.parts.length,j,c,s,col,st,em})}
J('Breech','Basket',[0,.205,-.17]);J('ReloadLever','Basket',[.30,.105,-.13]);
// Sliding bronze lid on rails, dark opening and wooden cycling handle.
for(let d of [-1,1]){B('Basket',[d*.122,.209,-.13],[.033,.045,.27],'#50382c');B('Basket',[d*.122,.235,-.13],[.024,.016,.27],'#dfae64');}
B('Basket',[0,.245,.045],[.20,.027,.22],'#2d211b');B('Breech',[0,.035,.075],[.235,.065,.185],'#995735');B('Breech',[0,.066,.075],[.208,.018,.158],'#c88a49');for(let z of [.009,.075,.141])B('Breech',[0,.076,z],[.207,.018,.025],'#e7b76b');B('Breech',[0,.086,.14],[.08,.034,.038],'#4f352a');B('ReloadLever',[0,0,0],[.065,.070,.105],'#6b4432');B('ReloadLever',[.033,.024,0],[.075,.035,.065],'#e0b367');B('ReloadLever',[.068,.035,0],[.045,.074,.135],'#83522e');
// Static decorative ammunition was in the chamber at all times. Now it is event-driven.
m.parts=m.parts.filter(p=>!(p.j==='Basket'&&p.n.startsWith('R2_Basket')&&Math.abs(p.c[2]-.251)<.00001));
function pastry(out,p,r,q){let mat=mvTRS(p,q);function B(c,s,col,em=0){out.push({p:vfxPoint(mat,...c),s:Math.max(...s),scale:s,col,em,rot:q,forgeSolid:true});}for(let [y,k,h,col] of [[-.36,.69,.22,'#864827'],[-.17,.92,.19,'#c47b36'],[.01,1,.20,'#e1a34b'],[.18,.87,.19,'#e9b65e'],[.35,.61,.16,'#ffe0a2']]){let w=r*k;B([0,y*r,0],[w*1.65,h*r,w*1.65],col);for(let a of [0,PI/2,PI,PI*1.5])B([Math.cos(a)*w*.73,y*r,Math.sin(a)*w*.73],[w*.48,h*r,w*.48],col);}for(let k=-1;k<=1;k++)B([k*r*.32,r*.48,0],[r*.15,r*.055,r*.65],'#9c5527');}
const old=sceneParticles;sceneParticles=function(){let out=old();if(id!=='masha'||clip==='death'||!viewer?.W?.length)return out;let b=viewer.W[viewer.jidx.Basket];if(!b)return out;let q=forgeQuat(b),rs=M.reloadState(clock);
 if(clip==='attack'){if(rs.phase==='aim'||rs.phase==='ready'){pastry(out,vfxPoint(b,0,.018,.25),.115,q);}else if(rs.phase==='feed'||rs.phase==='close'){let u=rs.feed,p=mix(vfxPoint(b,0,.34,.055),vfxPoint(b,0,.018,.22),u);pastry(out,p,.115,q);}}
 else if(clip!=='cast')pastry(out,vfxPoint(b,0,.018,.25),.115,q);
 return out;};
// Extra crisp pressure discharge and reload vent smoke for normal attacks only.
const oldPaint=M.paint;const oldReplace=window.forgeVfxV2.replace; // preserve the existing cast foam renderer
// Route standard attacks through an enhanced normal-attack painter, leaving Q untouched.
// The R2.2 profile calls the captured M.paint; wrap sample output using registered painter via a dispatch hook below.
window.r23NormalFX=f=>{if(f.clip!=='attack')return;let mouth=f.joint('Basket',0,.018,.39),vent=f.joint('Basket',0,.24,-.12);if(!mouth||!vent)return;let rs=M.reloadState(f.t);for(let s of M.shots()){let age=f.t-s.fire;if(age>=0&&age<.22){let u=age/.22,a=(1-u)**1.5,origin=M.origins()[s.i],p=M.shotPos(s,Math.min(1,u*.34));f.glow(origin,.19+.20*u,'#fff0bb',.90*a);f.ribbon([origin,p],.13,'#ffb341',.84*a);for(let k=0;k<3;k++){let d=(k-1)*.12;f.ribbon([origin,[origin[0]+d,origin[1]+.08,origin[2]+.32+.17*u]],.035,'#ff9b37',a*.8);}}}if(['open','feed','close'].includes(rs.phase)){let a=rs.open;f.glow([vent[0],vent[1]+.10,vent[2]],.14+.09*a,'#816455',.40*a,true);f.ribbon([vent,[vent[0]+.03,vent[1]+.24,vent[2]-.07],[vent[0]+.08,vent[1]+.38,vent[2]-.12]],.075,'#9b7c61',a*.30,true);}};
info.masha.notes+=' · R2.3: видима перезарядка печі, механічний затвор, важіль та подача пиріжка; автоатака не залишає палаючої піни.';
info.ivasyk.notes+=' · R2.3: окремий хват руків’я та контакт пальців із тятивою, анатомічна IK-стійка.';
for(let h of ['masha','ivasyk'])MODELS[h].meta.version='R2.3';
window.r23QA={reload:M.reloadState,arrowRig:I.arrowRig};
})();

;(()=>{MODELS.ivasyk.meta.version='R2.4';info.ivasyk.notes+=' · R2.4: нова стійка з опорою натягу біля правої щоки, незалежна геометрія хвату.';if(['masha','ivasyk'].includes(id))load(id);})();

;(function refreshR1Labels(){const p=document.getElementById('mobilePick');if(p)for(const h of ['masha','ivasyk']){const o=Array.from(p.options).find(x=>x.value===h);if(o)o.textContent=info[h].name+' · '+info[h].price+' золота';}const old=syncTraining;syncTraining=function(){const r=old.apply(this,arguments);if(['masha','ivasyk','kotsky'].includes(id)){const lab=document.getElementById('forgePassiveLogicV7');if(lab)lab.hidden=true;}return r;};})();


/* HARE_WEAVER_R4 — quadrupedal voxel chitin runner, natural-paw reference. R5 combat: carapace threads, Shukuchi transit, Mana Break preview. */
;(()=>{'use strict';
const H='hare',m=MODELS[H],V='HARE_WEAVER_R5',PI=Math.PI;
if(!m||m.meta?.version===V)return;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},bell=x=>Math.sin(PI*clamp(x));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),add=(a,b)=>a.map((v,i)=>v+b[i]),path=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const palette={fur:['#aaa1af','#c4b8cb','#d8ccdc'],cream:['#ded1d3','#e9dfe0','#fff0e8'],shade:['#665e77','#777087','#827792'],plum:['#26203e','#30234f','#322356'],violet:['#59419b','#7854c2','#9571e8'],edge:['#8c69d8','#a77cf1','#be9bff'],mint:['#43cebf','#39e7dc','#72fff0'],pink:['#9e607e','#b77497','#d890b4']};
const joints=[],parts=[],baseEuler={},sides=[['L',1],['R',-1]];
function J(n,p,t,br=[0,0,0]){joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br.slice();}
function B(n,j,c,s,col,st=[1,3],em=0){parts.push({n:'HWR4_'+n+'_'+parts.length,j,c,s,col,st,em,form:'box'});}
function part(n,j,c,s,key,lo=1,hi=3,em=0){for(let r=lo;r<=hi;r++)B(n,j,c,s,palette[key][r-1],[r,r],key==='mint'?.42+.16*r:em);}
const fur=(n,j,c,s)=>part(n,j,c,s,'fur'),cream=(n,j,c,s)=>part(n,j,c,s,'cream'),shade=(n,j,c,s)=>part(n,j,c,s,'shade');
const armor=(n,j,c,s,lo=1,hi=3)=>part(n,j,c,s,'plum',lo,hi),plate=(n,j,c,s,lo=1,hi=3)=>part(n,j,c,s,'violet',lo,hi,.035),rim=(n,j,c,s,lo=1,hi=3)=>part(n,j,c,s,'edge',lo,hi,.13),rune=(n,j,c,s,lo=1,hi=3)=>part(n,j,c,s,'mint',lo,hi);
/* Four-legged, stepped voxel anatomy. All extremities and shell pieces have attached pivots. */
J('Root',null,[0,.70,0]);J('Body','Root',[0,.045,.02]);J('Chest','Body',[0,.025,.32]);J('Neck','Chest',[0,.14,.21],[-12,0,0]);J('Head','Neck',[0,.12,.17],[12,0,0]);J('Jaw','Head',[0,-.085,.25]);J('Crown','Head',[0,.19,.015],[-9,0,0]);
for(const [s,k] of sides){
 J('Eye'+s,'Head',[k*.19,.027,.206],[0,k*34,0]);J('Ear'+s,'Head',[k*.17,.19,-.08],[-21,0,-k*10]);J('EarTip'+s,'Ear'+s,[0,.37,0],[-13,0,-k*4]);
 J(s+'UpperArm','Chest',[k*.235,-.035,.04]);J(s+'LowerArm',s+'UpperArm',[0,-.32,0]);J(s+'Hand',s+'LowerArm',[0,-.32,0]);J('Emitter'+s,'Chest',[k*.14,.075,.29]);
 J(s+'UpperLeg','Root',[k*.245,.035,-.40]);J(s+'LowerLeg',s+'UpperLeg',[0,-.36,0]);J(s+'Foot',s+'LowerLeg',[0,-.36,0]);
 J('ShoulderPlate'+s,s+'UpperArm',[k*.075,.055,0],[0,0,-k*14]);J('HipPlate'+s,s+'UpperLeg',[k*.13,.05,-.015],[-16,0,-k*12]);J('Mantle'+s,'Body',[k*.16,.22,-.07],[-14,k*15,k*14]);J('Fin'+s,'Mantle'+s,[k*.05,.03,-.21],[-15,k*9,k*10]);
}
J('Tail','Root',[0,.16,-.60],[-28,0,0]);J('TailTip','Tail',[0,.045,-.11],[-16,0,0]);
for(const [n,j,c,s,k] of [
 ['rump core','Root',[0,.015,-.37],[.54,.41,.53],'fur'],['rump bevel','Root',[0,.185,-.37],[.42,.14,.43],'fur'],['rump underside','Root',[0,-.175,-.36],[.43,.10,.39],'shade'],
 ['torso','Body',[0,-.015,-.04],[.52,.40,.73],'fur'],['back step','Body',[0,.16,-.03],[.43,.13,.61],'fur'],['belly','Body',[0,-.18,.00],[.39,.12,.63],'cream'],
 ['chest','Chest',[0,.005,.01],[.47,.40,.47],'fur'],['breast','Chest',[0,-.11,.16],[.36,.24,.22],'cream'],['neck','Neck',[0,0,.03],[.36,.33,.32],'fur'],['bib','Neck',[0,-.115,.105],[.30,.16,.21],'cream'],
 ['head','Head',[0,0,0],[.48,.39,.45],'fur'],['forehead step','Head',[0,.155,.05],[.39,.13,.34],'fur'],['skull back','Head',[0,.09,-.18],[.38,.21,.17],'fur'],['chin','Head',[0,-.155,.10],[.34,.13,.32],'cream'],
 ['tail base','Tail',[0,.01,-.035],[.22,.18,.22],'fur'],['tail puff','TailTip',[0,.012,-.035],[.185,.17,.18],'cream'],['tail tip','TailTip',[0,.056,-.12],[.115,.11,.09],'cream']
])part(n,j,c,s,k);
for(const [s,k] of sides){
 fur('cheek '+s,'Head',[k*.197,-.064,.099],[.16,.22,.29]);cream('muzzle '+s,'Jaw',[k*.073,.018,.036],[.155,.15,.19]);shade('cheek edge '+s,'Head',[k*.253,-.11,-.005],[.045,.08,.20]);
 B('eye socket '+s,'Eye'+s,[0,0,.003],[.15,.135,.06],'#23152f');B('iris '+s,'Eye'+s,[0,-.003,.038],[.105,.096,.025],'#a96bfa',[1,3],.38);B('pupil '+s,'Eye'+s,[-k*.012,-.004,.054],[.043,.08,.015],'#211431');B('eye glint '+s,'Eye'+s,[-k*.028,.026,.064],[.023,.022,.010],'#f4ebff',[1,3],.32);
 shade('brow '+s,'Head',[k*.174,.10,.217],[.17,.043,.08]);
 fur('ear base '+s,'Ear'+s,[0,.085,0],[.17,.22,.14]);fur('ear shaft '+s,'Ear'+s,[0,.26,0],[.20,.31,.115]);part('ear inner '+s,'Ear'+s,[0,.26,.061],[.12,.28,.018],'pink');fur('ear distal '+s,'EarTip'+s,[0,.095,0],[.17,.23,.10]);fur('ear end '+s,'EarTip'+s,[0,.225,-.004],[.105,.10,.075]);part('ear inner tip '+s,'EarTip'+s,[0,.095,.054],[.096,.18,.016],'pink');rune('ear vein '+s,'Ear'+s,[k*.018,.26,.074],[.023,.18,.010],2);rune('ear vein tip '+s,'EarTip'+s,[k*.018,.064,.064],[.018,.12,.01],3);
 const U=s+'UpperArm',A=s+'LowerArm',P=s+'Hand',H=s+'UpperLeg',K=s+'LowerLeg',F=s+'Foot',S='ShoulderPlate'+s,I='HipPlate'+s,M='Mantle'+s,N='Fin'+s;
 fur('front shoulder '+s,U,[0,-.052,0],[.245,.19,.25]);fur('front upper '+s,U,[0,-.174,0],[.175,.28,.18]);shade('front elbow '+s,U,[0,-.303,0],[.145,.105,.15]);fur('front shin '+s,A,[0,-.138,0],[.145,.28,.15]);cream('front wrist '+s,A,[0,-.265,.008],[.15,.13,.15]);fur('front paw heel '+s,P,[0,-.033,.036],[.19,.13,.20]);cream('front paw toes '+s,P,[0,-.038,.12],[.19,.12,.13]);
 fur('haunch '+s,H,[0,-.071,.015],[.34,.27,.39]);fur('haunch step '+s,H,[0,-.22,.005],[.26,.23,.30]);shade('hind knee '+s,H,[0,-.325,.004],[.19,.11,.21]);fur('hock '+s,K,[0,-.16,0],[.16,.32,.19]);fur('hock ankle '+s,K,[0,-.31,0],[.17,.12,.17]);fur('rear paw heel '+s,F,[0,-.032,.02],[.21,.13,.21]);cream('long rabbit paw '+s,F,[0,-.038,.17],[.215,.125,.25]);
 for(let i=0;i<3;i++){B('front toe '+s,P,[(i-1)*.059,-.014,.184],[.035,.06,.021],palette.shade[0]);B('rear toe '+s,F,[(i-1)*.066,-.013,.301],[.039,.061,.018],palette.shade[0]);}
 armor('shoulder shell '+s,S,[k*.025,.005,0],[.255,.16,.34]);plate('shoulder cap '+s,S,[k*.035,.066,-.035],[.205,.09,.27]);rim('shoulder edge '+s,S,[k*.04,.095,.064],[.17,.035,.075]);rune('shoulder vein '+s,S,[k*.04,.117,-.027],[.026,.018,.19]);
 armor('wrist shell '+s,A,[0,-.21,.015],[.19,.13,.19]);plate('wrist dorsal '+s,A,[0,-.20,.109],[.14,.095,.047]);rune('wrist vein '+s,A,[0,-.20,.137],[.034,.073,.018]);
 armor('hip shell '+s,I,[k*.015,.015,0],[.17,.25,.38]);plate('hip ridge '+s,I,[k*.09,.065,-.01],[.062,.17,.31]);rune('hip seam '+s,I,[k*.127,.055,.006],[.016,.028,.22]);
 armor('hock cuff '+s,K,[0,-.235,.008],[.19,.11,.22],2);rune('hock seam '+s,K,[0,-.235,.124],[.035,.09,.014],2);
 armor('mantle root '+s,M,[k*.017,0,-.05],[.24,.13,.31]);plate('mantle upper '+s,M,[k*.035,.076,-.086],[.20,.058,.24]);rim('mantle edge '+s,M,[k*.10,.042,-.13],[.047,.048,.24]);rune('mantle vein '+s,M,[k*.02,.112,-.093],[.029,.015,.20],2);
 armor('rank2 swept shell '+s,N,[k*.025,0,-.09],[.19,.10,.26],2,2);plate('rank2 shell face '+s,N,[k*.045,.052,-.07],[.15,.043,.22],2,2);rune('rank2 shell seam '+s,N,[k*.045,.078,-.07],[.022,.013,.18],2,2);
 armor('rank3 long fin '+s,N,[k*.025,.015,-.13],[.18,.09,.36],3);plate('rank3 stepped fin '+s,N,[k*.065,.075,-.21],[.13,.052,.23],3);rim('rank3 terminal vane '+s,N,[k*.08,.09,-.35],[.08,.044,.10],3);rune('rank3 fin channel '+s,N,[k*.045,.108,-.13],[.024,.018,.29],3);plate('rank3 shoulder '+s,S,[k*.034,.14,-.07],[.15,.10,.17],3);rim('rank3 shoulder edge '+s,S,[k*.034,.19,-.10],[.09,.043,.10],3);
 plate('crown side '+s,'Crown',[k*.15,.065,-.035],[.105,.13,.21],2);rim('crown tine '+s,'Crown',[k*.16,.145,-.079],[.066,.15,.106],3);rune('cheek line '+s,'Head',[k*.21,-.055,.231],[.065,.024,.016],2);
}
B('nose','Jaw',[0,.066,.132],[.092,.061,.046],'#8c5a77');B('mouth seam','Jaw',[0,-.054,.129],[.11,.018,.018],'#45314d');B('incisors','Jaw',[0,-.075,.122],[.068,.047,.027],'#f2e5df');
armor('crown core','Crown',[0,.015,.035],[.35,.105,.29]);plate('crown ridge','Crown',[0,.087,.015],[.22,.07,.22]);rune('forehead diamond upper','Head',[0,.145,.228],[.045,.071,.016]);rune('forehead diamond lower','Head',[0,.093,.239],[.024,.043,.014]);armor('chest carapace','Chest',[0,-.055,.216],[.33,.23,.085]);plate('chest upper shield','Chest',[0,.035,.252],[.25,.09,.055]);rune('chest core','Chest',[0,-.045,.266],[.072,.115,.023]);
for(let i=0;i<3;i++){const z=.20-i*.21;armor('spinal plate '+i,'Body',[0,.204,z],[.32,.11,.235]);plate('spinal ridge '+i,'Body',[0,.275,z-.02],[.20,.06,.17]);rune('spinal seam '+i,'Body',[0,.309,z-.02],[.027,.014,.14],2);}
m.joints=joints;m.parts=parts;m.baseEuler=baseEuler;m.meta={...(m.meta||{}),version:V,rig:'HareQuadrupedChitin',weapons:0,voxel:true};m.version=V;

const priorDistance=trainingDistance,dist=()=>training.enabled?trainingDistance():4.5;
trainingDistance=function(){
 if(id!==H)return priorDistance();
 if(training.preset==='auto')return clip==='cast'?4.5:2.55;
 if(training.preset==='near')return 2.4;
 if(training.preset==='far')return 9.5;
 return Math.max(0,Number(training.distance)||0);
};
const oldTimeline=syncTimeline;
const attackPattern=[
 {sides:['R','L'],release:.31,drive:.30,recovery:.64},
 {sides:['L','R'],release:.39,drive:.39,recovery:.72},
 {sides:['L','R'],release:.285,drive:.28,recovery:.66}
];
const variant=()=>((Number(attackIndex)||0)%3+3)%3;
const pattern=()=>attackPattern[variant()];
const durations={idle:3.2,walk:.72,attack:1.04,cast:1.72,hit:.56,stun:1.52,knock:1.22,jump:1.04,victory:2.48,death:2.25};
function hareDuration(){return durations[clip]||1.2;}
function hareLanding(z){return [0,0,z+1.35];}
function harePath(t,z){
 const u=clamp((t-.23)/.55),v=smooth(u),end=hareLanding(z)[2];
 return [.11*Math.sin(2*PI*u)*Math.sin(PI*u),.10*Math.sin(PI*u),end*v];
}
function phaseVisibility(t,z){return z>9?1:1-smooth((t-.23)/.075)*(1-smooth((t-.68)/.10));}
function crossingTime(z){let a=.23,b=.78;for(let i=0;i<24;i++){let q=(a+b)*.5;if(harePath(q,z)[2]<z)a=q;else b=q;}return (a+b)*.5;}
function followupSpec(z){if(star!==3||z>9||!training.enabled)return null;return {sides:['L','R'],release:1.13,flight:.16,seed:3,mode:'mana_preview'};}
function hareGround(t){
 let low=Infinity,W=viewer.W;
 for(const p of viewer.model.parts){
  if(p.st&&(star<p.st[0]||star>p.st[1]))continue;
  if(clip!=='death'&&!/(Hand|Foot)$/.test(p.j))continue;
  const M=W[viewer.jidx[p.j]];if(!M)continue;
  const cy=vfxPoint(M,...p.c)[1],extent=(Math.abs(M[1])*p.s[0]+Math.abs(M[5])*p.s[1]+Math.abs(M[9])*p.s[2])*.5;
  low=Math.min(low,cy-extent);
 }
 if(Number.isFinite(low)){const dy=Math.max(0,.015-low);for(const M of W)M[13]+=dy;}
}
function poseSample(t,read){
 const P=viewer.pose,W=viewer.W,A=viewer.amb;
 try{viewer.pose=viewer._emptyPose();viewer.W=[];harePose(Math.max(0,Math.min(t,hareDuration())));return read();}
 finally{viewer.pose=P;viewer.W=W;viewer.amb=A;}
}
function emitter(side,time){return poseSample(time,()=>{const M=viewer.W[viewer.jidx['Emitter'+side]];return M?vfxPoint(M,0,0,.045):[0,1.05,.5];});}
function targetPoint(z){return [0,1.26,Math.max(0,z)];}
function shotPath(shot,u,sideIndex=0){
 const p=mix(shot.starts[sideIndex],shot.end,u),sign=sideIndex===0?1:-1,w=Math.sin(PI*u);
 const twist=shot.seed===2?2*PI:PI;
 p[0]+=sign*(.09+.18*Math.sin(u*twist))*w;
 p[1]+=(.12+sign*.09*Math.cos(u*twist))*w;
 return p;
}
function threadShots(){
 if(!['attack','cast'].includes(clip))return [];
 const z=training.enabled?trainingDistance():(clip==='cast'?4.5:2.55),isCast=clip==='cast';
 const sig=[V,star,clip,z,variant(),training.enabled].join('/');if(viewer.hareR4Shots?.sig===sig)return viewer.hareR4Shots.shots;
 const base=pattern(),extra=isCast?followupSpec(z):null;
 const specs=isCast?(extra?[extra]:[]):[{sides:base.sides,release:base.release,flight:.105+Math.min(z,3)*.035,seed:variant(),mode:'attack'}];
 const shots=specs.map((s,i)=>{
  const endZ=isCast?z+.29:Math.max(.15,Math.min(z-.29,2.71)),end=targetPoint(endZ);
  return {...s,side:s.sides[0],end,starts:s.sides.map(side=>emitter(side,s.release)),
   impact:s.release+s.flight,hit:training.enabled&&!isCast&&z<=3,idx:i};
 });viewer.hareR4Shots={sig,shots};return shots;
}
function hareV3Contacts(){
 if(!training.enabled||!['attack','cast'].includes(clip))return [];
 const z=trainingDistance(),key=[V,star,clip,z,variant()].join('/');
 if(viewer.hareContactCache?.key===key)return viewer.hareContactCache.hits;
 const hits=clip==='cast'?(z<=9?[{time:crossingTime(z),point:[0,.90,z],source:H,type:'hit',method:'shukuchi',shot:'cast'}]:[]):
 threadShots().filter(s=>s.hit).map(s=>({time:s.impact,point:s.end.slice(),source:'Chest',sides:s.sides.slice(),type:'hit',method:'thread',shot:s.mode}));
 viewer.hareContactCache={key,hits};return hits;
}
function hareContact(){return hareV3Contacts()[0]||null;}
function hareEvents(t){
 const z=training.enabled?trainingDistance():4.5,events=[];
 if(clip==='attack')return hareV3Contacts().filter(e=>t>=e.time);
 if(clip!=='cast'||z>9)return events;
 if(t>=.23&&t<.78)events.push({type:'evasion_window',source:H,preview:true,eligible:true,simulatedDodge:false,untargetable:true});
 if(t>=.78)events.push({type:'land',point:hareLanding(z),distance:1.35});
 if(star===3&&t>=.78&&t<4.78)events.push({type:'mana_break_buff',time:.78,duration:4,source:H,preview:true});
 for(const hit of hareV3Contacts())if(t>=hit.time)events.push(hit);
 const shot=threadShots()[0];if(shot?.mode==='mana_preview'&&t>=shot.impact)events.push({type:'mana_break_preview',time:shot.impact,point:shot.end.slice(),maxMana:20,damagePerMana:2,preview:true,actualManaRemoved:null});
 return events;
}

/* Two-segment sagittal IK: planted forepaws and hocks keep their natural bend direction.
   For aerial phases the same target tracks follow the root; nothing detaches. */
function harePose(t){
 for(let i=0;i<viewer.pose.length;i++){const p=viewer.pose[i];p.r=(m.baseEuler[viewer.J[i].n]||[0,0,0]).slice();p.t=[0,0,0];p.w=0;}
 const P=n=>viewer.pose[viewer.jidx[n]],R=(n,i,x)=>{const j=P(n);if(j)j.r[i]+=x;},T=(n,i,x)=>{const j=P(n);if(j)j.t[i]+=x;},K=(...keys)=>KF(t,keys);
 const d=hareDuration(),u=clamp(t/d),a=2*PI*u;
 let flight=0,skipIK=false;
 const goals={L:{front:[.48,.11],hind:[-.47,.11]},R:{front:[.48,.11],hind:[-.47,.11]}};
 const set=(s,which,z,y)=>{goals[s][which]=[z,y];};
 R('Body',0,1.8*Math.sin(a));R('Head',0,-2*Math.sin(a));R('Neck',0,1.7*Math.sin(a));R('Tail',1,5*Math.sin(a*2));R('TailTip',1,7*Math.sin(a*2-.5));
 for(const [s,k] of sides){R('Ear'+s,0,3*Math.sin(a+k*.2));R('EarTip'+s,0,4*Math.sin(a-.5+k*.2));R('Mantle'+s,0,2*Math.sin(a+k*.5));R('Fin'+s,0,4*Math.sin(a-.5+k*.5));}
 if(clip==='idle'){
  T('Root',1,.012*Math.sin(a));R('Head',1,3*Math.sin(a));R('EarL',2,5*Math.sin(a*2));R('EarR',2,-4*Math.sin(a*2+.5));
 }
 if(clip==='walk'){
  /* Paired rabbit gallop: fore landing, folded hocks swing through, rear push, suspension. */
  const hop=bell(u)*.15;T('Root',1,hop-.055*bell(u));R('Body',0,12*Math.sin(a));R('Neck',0,-7*Math.sin(a));R('Head',0,-5*Math.sin(a));R('Tail',0,16*Math.sin(a-.8));
  for(const [s,k] of sides){
   const f=(u+(k===1?.035:0))%1,h=(u+.46+(k===1?.035:0))%1;
   const step=(p,z,span)=>p<.48?[z+span*(1-2*p/.48),.11]:[z-span+2*span*smooth((p-.48)/.52),.11+.20*bell((p-.48)/.52)];
   set(s,'front',...step(f,.48,.22));set(s,'hind',...step(h,-.42,.26));
   R('Ear'+s,0,-15-11*Math.sin(a-.6));R('EarTip'+s,0,-8-9*Math.sin(a-.9));R('Mantle'+s,0,-12*Math.sin(a-.5));R('Fin'+s,0,-10*Math.sin(a-.85));
  }
 }
 if(clip==='attack'){
  const q=pattern(),v=variant(),sign=v===1?1:-1;
  const w=K([0,0],[q.release-.11,1],[q.release,0],[d,0]);
  const drive=K([0,0],[q.release-.07,0],[q.release,1],[q.release+.10,.60],[q.release+.33,0],[d,0]);
  const follow=K([0,0],[q.release,0],[q.release+.15,1],[q.release+.40,0],[d,0]);
  const crouch=v===2?1.30:1,step=v===1?.14:.06;
  T('Root',1,-.15*w*crouch+(v===2?.18:.055)*drive);T('Root',2,-.12*w+.20*drive);
  R('Root',1,sign*(v===1?17:7)*(w-drive*.45));R('Root',2,sign*6*(w-follow*.6));
  R('Body',0,17*w-15*drive+6*follow);R('Chest',0,11*w-14*drive);R('Chest',1,-sign*12*w+sign*7*drive);
  R('Neck',0,-12*w+11*drive);R('Head',0,-7*w+9*drive);R('Head',1,-sign*7*w);
  for(const [side,k] of sides){
   const lead=(v===0?side==='R':side==='L')?1:0;
   set(side,'front',.48+lead*step*drive-.07*w,.11+(v===2?.12:0)*drive+lead*.035*follow);
   set(side,'hind',-.47-.13*drive,.11+(v===2?.06:0)*drive);
   R('Ear'+side,0,13*w-36*drive+12*follow);R('EarTip'+side,0,9*w-28*drive+12*follow);
   R('Mantle'+side,2,k*(14*w+20*drive));R('Mantle'+side,0,-15*w+10*follow);
   R('Fin'+side,0,-18*w+26*drive-12*follow);R('Fin'+side,2,k*9*drive);
  }
  R('Tail',1,sign*(-16*w+18*follow));
 }
 if(clip==='cast'){
  const z=training.enabled?trainingDistance():4.5,crouch=bell(t/.23),air=bell((t-.23)/.55),land=bell((t-.78)/.22);
  if(z<=9){
   const p=harePath(t,z),run=clamp((t-.23)/.55),gait=run*PI*8;
   const follow=star===3?K([0,0],[1.00,0],[1.065,1],[1.13,0],[d,0]):0;
   const snap=star===3?K([0,0],[1.08,0],[1.13,1],[1.25,.25],[1.43,0],[d,0]):0;
   T('Root',0,p[0]);T('Root',1,p[1]-.17*crouch-.14*land-.10*follow+.04*snap);T('Root',2,p[2]);flight=p[1];
   R('Root',1,180*smooth((t-.64)/.14));R('Body',0,22*crouch-10*air+18*land+12*follow-10*snap);
   R('Neck',0,-14*crouch+8*air-7*follow);R('Chest',0,10*follow-10*snap);R('Head',0,-6*land+6*snap);
   for(const [side,k] of sides){
    const stride=Math.sin(gait+(side==='L'?.23:0))*air;
    set(side,'front',.48+.18*stride+.08*snap,.11+flight+.10*Math.max(0,stride));
    set(side,'hind',-.47-.20*stride,.11+flight+.13*Math.max(0,-stride));
    R('Ear'+side,0,-56*air+19*land-18*snap);R('EarTip'+side,0,-29*air+16*land-10*snap);
    R('Mantle'+side,0,-34*air+16*land);R('Mantle'+side,2,k*(22*air+12*follow+15*snap));R('Fin'+side,0,-36*air+22*land+17*snap);
   }R('Tail',0,-20*air);
  }else{R('Head',1,8*Math.sin(t*5));R('EarL',0,10*crouch);}
 }

 if(clip==='hit'){const k=bell(u);T('Root',2,-.13*k);T('Root',1,-.06*k);R('Body',0,-10*k);R('Head',0,18*k);R('Head',1,12*k);for(const [s] of sides){R('Ear'+s,0,-28*k);R('EarTip'+s,0,15*k);}}
 if(clip==='stun'){R('Head',1,15*Math.sin(4*a));R('Body',0,4*Math.sin(3*a));R('EarL',0,-15+8*Math.sin(3*a));R('EarR',0,-15-8*Math.sin(3*a));}
 if(clip==='knock'){const k=bell(u);flight=.22*k;T('Root',2,-.42*k);T('Root',1,flight);R('Root',1,16*k);R('Body',0,-22*k);R('Head',0,16*k);for(const [s] of sides){set(s,'front',.45+.13*k,.11+flight+.11*k);set(s,'hind',-.42-.15*k,.11+flight+.10*k);R('Ear'+s,0,-34*k);}}
 if(clip==='jump'||clip==='victory'){
  const k=clip==='jump'?bell(u):Math.pow(Math.sin(a),2)*.55;flight=(clip==='jump'?.49:.27)*k;T('Root',1,flight-.07*bell(u));R('Body',0,-16*k);R('Head',0,10*k);R('Tail',0,-24*k);
  for(const [s] of sides){set(s,'front',.48+.10*k,.11+flight+.13*k);set(s,'hind',-.47-.13*k,.11+flight+.18*k);R('Ear'+s,0,-30*k);R('EarTip'+s,0,-13*k);}
 }
 if(clip==='death'){
  const brace=K([0,0],[.25,1],[.62,0],[d,0]),fall=K([0,0],[.32,0],[.62,1],[d,1]);T('Root',1,-.09*brace-.43*fall);R('Root',2,78*fall);R('Body',0,15*brace);R('Head',0,21*brace-24*fall);
  if(fall>.04){skipIK=true;for(const [s] of sides){R(s+'UpperArm',0,-18*fall);R(s+'LowerArm',0,-36*fall);R(s+'UpperLeg',0,-42*fall);R(s+'LowerLeg',0,70*fall);R('Ear'+s,0,-45*fall);}}
 }
 viewer.amb=t;viewer._fk(0);
 if(!skipIK){
  const root=viewer.W[viewer.jidx.Root],yaw=Math.atan2(root[8],root[10]),cs=Math.cos(yaw),sn=Math.sin(yaw);
  for(const [s,k] of sides)for(const rear of [false,true]){
   const U=s+(rear?'UpperLeg':'UpperArm'),A=s+(rear?'LowerLeg':'LowerArm'),F=s+(rear?'Foot':'Hand'),parent=rear?'Root':'Chest',par=viewer.W[viewer.jidx[parent]],pivot=viewer.W[viewer.jidx[U]],l=rear?.36:.32;
   const [z,y]=goals[s][rear?'hind':'front'],x=k*(rear?.245:.235);
   const target=[root[12]+cs*x+sn*z,y,root[14]-sn*x+cs*z],v=target.map((n,i)=>n-pivot[12+i]);
   let ly=v[0]*par[4]+v[1]*par[5]+v[2]*par[6],lz=v[0]*par[8]+v[1]*par[9]+v[2]*par[10];
   const dist=Math.max(.08,Math.min(2*l-.006,Math.hypot(ly,lz))),bend=(rear?1:-1)*Math.acos(Math.max(-1,Math.min(1,(dist*dist-2*l*l)/(2*l*l))));
   const theta=Math.atan2(-lz,-ly)-Math.atan2(l*Math.sin(bend),l+l*Math.cos(bend));
   const pitch=Math.atan2(par[6],par[5]);P(U).r[0]=theta*180/PI;P(A).r[0]=bend*180/PI;P(F).r[0]=(-pitch-theta-bend)*180/PI;
  }
  viewer._fk(0);
 }
 hareGround(t);
}
function shotAt(t,shot,sideIndex){
 const age=t-shot.release;if(age<0||t>shot.impact+.06)return null;
 const u=clamp(age/(shot.impact-shot.release)),start=shotPath(shot,0,sideIndex),end=shotPath(shot,u,sideIndex),tail=[];
 for(let i=7;i>=0;i--){const q=Math.max(0,u-i*.045),p=shotPath(shot,q,sideIndex);tail.push(p);}
 return {p:end,tail,progress:u,alpha:Math.min(1,(1-u)*7+.16)};
}
function hareColor(){return star===3?'#72fff0':star===2?'#55e8df':'#8c78f0';}
function hareVFX(){/* All attack and phase effects are drawn by the deterministic registered V2 profile. */}
function paint(f){
 const {t,clip:kind,star:rank,joint,ribbon,glow,ground,small}=f,z=training.enabled?trainingDistance():4.5;
 const main=rank===3?'#72fff0':rank===2?'#55e8df':'#9c7dff',core='#eaffff',dark='#51318e';
 let count=0,max=small?26:48;
 const R=(p,w,c,a)=>{if(count<max&&a>.01&&p.every(q=>q?.every(Number.isFinite))){count++;ribbon(p,w,c,a);}};
 const G=(p,r,c,a)=>{if(count<max&&a>.01&&p?.every(Number.isFinite)){count++;glow(p,r,c,a);}};
 const add3=(p,x,y,z0)=>[p[0]+x,p[1]+y,p[2]+z0];
 const center=(a,b)=>mix(a,b,.5);
 function flare(p,power,col=main){if(!p||power<=.01)return;G(p,.23*power,col,.68*power);G(p,.065*power,core,.94*power);}
 function drawThread(s){
  const age=t-s.release,duration=s.impact-s.release;
  if(age<-.13||age>duration+.08)return;
  const a=joint('EmitterL',0,0,.045),b=joint('EmitterR',0,0,.045);
  if(age<0&&a&&b){
   const k=smooth(1+age/.13),c=center(a,b);
   R(path(u=>add3(mix(a,b,u),0,.085*Math.sin(PI*u),.05*Math.sin(PI*u)),12),.065,main,.85*k);
   R(path(u=>add3(mix(a,b,u),0,.085*Math.sin(PI*u),.05*Math.sin(PI*u)),12),.022,core,.90*k);
   flare(c,.45*k);return;
  }
  const u=clamp(age/duration),alpha=1-smooth((age-duration)/.08);
  const trail=Math.min(u,.52);
  for(let i=0;i<s.sides.length;i++){
   const pts=path(k=>shotPath(s,Math.max(0,u-trail*(1-k)),i),18);
   R(pts,.135,dark,.48*alpha);R(pts,.060,main,.84*alpha);R(pts,.018,core,.95*alpha);
  }
  const front=center(shotPath(s,u,0),shotPath(s,u,1));
  // Leading braid remains open, never a ball or a blade; every rank converges at the same hit.
  if(u<.98)R(path(k=>{const p=mix(shotPath(s,u,0),shotPath(s,u,1),k);return add3(p,0,.05*Math.sin(PI*k),.085*Math.sin(PI*k));},12),.035,main,.68*alpha);
  if(rank>=2)for(let i=0;i<(rank===3?3:2);i++)R(path(k=>{let q=Math.max(0,u-.36*(1-k)),p=center(shotPath(s,q,0),shotPath(s,q,1)),a=k*PI*2+i*2.094+q*7;return add3(p,.13*Math.sin(a)*Math.sin(PI*q),.10*Math.cos(a)*Math.sin(PI*q),0);},12),.019,rank===3?'#9df4ef':'#bca9ff',.63*alpha);
  G(front,.10,main,.18*alpha);
 }
 function contact(p,age,phase=false,mana=false){
  if(age<0||age>.38)return;const a=1-age/.38,u=smooth(age/.20),r=.12+.59*u,c=mana?'#bd8bff':main;
  flare(p,a,core);
  if(phase)for(let n=0;n<3;n++)R(path(k=>add3(p,(k-.5)*(.55+.55*u),.60*Math.sin(PI*k)-.25+n*.13,(n-1)*.15+(k-.5)*.24),16),.075*(1-u)+.018,c,.72*a);
  for(let n=0;n<(small?6:9);n++){
   const an=n*2.39996;let v=[Math.cos(an)*r,.10+.45*u*Math.sin(n+1),Math.sin(an)*r*.58];
   R([p,add3(p,v[0]*.37,v[1]*.4+.12,v[2]*.37),add3(p,...v)],.037*(1-u)+.009,n%3?c:core,.76*a);
  }
  if(mana)for(let n=0;n<3;n++)R(path(k=>{let an=k*PI*1.35+n*2.094;return add3(p,Math.cos(an)*(.35+.25*u),.1+.65*k+.22*u,Math.sin(an)*.25);},13),.04,'#ad83fa',.85*a);
 }
 if(kind==='hit'){window.forgePassiveLogicV7?.paint(f);return;}
 if(kind==='attack'){for(const h of hareV3Contacts())contact(h.point,t-h.time);for(const shot of threadShots())drawThread(shot);return;}
 if(kind!=='cast'||z>9)return;
 const charge=bell(t/.23),move=bell((t-.23)/.55),land=bell((t-.78)/.22);
 for(const h of hareV3Contacts())contact(h.point,t-h.time,true);
 for(const e of hareEvents(t))if(e.type==='mana_break_preview')contact(e.point,t-e.time,false,true);
 if(charge>.01){
  const a=joint('EmitterL',0,0,.045),b=joint('EmitterR',0,0,.045),c=joint('Body',0,.23,.08);
  if(a&&b&&c){R([a,add3(c,0,.12,0),b],.068,main,.78*charge);flare(c,.78*charge);
   for(let n=0;n<3;n++)R(path(u=>add3(c,(n-1)*.14*Math.sin(PI*u),.07+.15*u,-.52*(1-u)),12),.034,core,.5*charge);}
 }
 if(move>.01){
  const pts=path(u=>{const p=harePath(Math.max(.23,t-.28*(1-u)),z);return [p[0],p[1]+.76,p[2]];},22);
  R(pts,.26,dark,.48*move);R(pts,.12,main,.88*move);R(pts,.037,core,.95*move);
  for(let n=0;n<(rank===3?4:rank===2?3:2);n++){
   const pts2=path(u=>{const p=harePath(Math.max(.23,t-.25*(1-u)),z),a=u*PI*2+n*2.094;return [p[0]+.31*Math.sin(a)*Math.sin(PI*u),p[1]+.69+.24*Math.cos(a),p[2]];},18);
   R(pts2,.035, n%2?core:main,.70*move);
  }
  const p=harePath(t,z);G([p[0],p[1]+.8,p[2]],.34,main,.38*move);
  for(let n=0;n<4;n++){const q=harePath(Math.max(.23,t-.035*n),z);R([[q[0]-.2,q[1]+.22,q[2]],[q[0]+.16,q[1]+.38,q[2]-.28]],.027,core,.38*move*(1-n*.16));}
 }
 if(land>.01){
  const p=hareLanding(z);for(let n=0;n<3;n++)R(path(u=>[p[0]+(u-.5)*1.25*land,.10+.16*Math.sin(PI*u),p[2]+(n-1)*.14+.24*Math.sin(PI*u)],16),.055,main,.62*land);
  G([p[0],.46,p[2]],.30,core,.43*land);
 }
 for(const shot of threadShots())drawThread(shot);
 if(rank===3&&t>.78&&t<1.72){
  for(const side of ['L','R']){const c=joint('Emitter'+side,0,0,.045);if(c)R(path(u=>add3(c,(side==='L'?1:-1)*.10*Math.sin(PI*u),.09*Math.sin(PI*u),-.40*u),12),.029,'#b592ff',.6*(1-smooth((t-1.48)/.24)));}
 }
}

window.forgeVfxV2.replace(H,paint);

/* Reused shader plane pool: a soft vertical time seam; the Canvas V2 painter is the fallback. */
const phaseVertex='varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const phaseFragment='precision mediump float; varying vec2 vUv; uniform float tm; uniform float power; uniform float rank; uniform float seed; void main(){vec2 p=vUv*2.0-1.0;float taper=pow(max(0.0,1.0-p.y*p.y),0.7);float x=p.x+0.12*sin(p.y*6.0+tm*11.0+seed);float strands=0.0;for(int i=0;i<3;i++){float k=float(i)-1.0;float wave=x-k*0.19*taper-0.045*sin(p.y*17.0-tm*12.0+k);strands+=exp(-pow(wave*22.0,2.0));}float halo=exp(-abs(x)*5.0)*taper;float pulse=0.65+0.35*sin(p.y*17.0-tm*15.0+seed);float alpha=(strands*0.32+halo*0.12)*power*taper*pulse;vec3 col=mix(vec3(0.37,0.19,0.81),vec3(0.25,0.95,0.87),clamp(0.5+0.24*sin(p.y*8.0+tm*7.0)+0.12*(rank-1.0),0.0,1.0));gl_FragColor=vec4(col,clamp(alpha,0.0,0.65));}';
let phasePool=null;
function clearPhasePool(){if(!phasePool)return;for(const entry of phasePool.entries){entry.mesh.removeFromParent();entry.material.dispose();}phasePool.geometry.dispose();phasePool=null;}
const native=window.magpieNativeDraw;
window.magpieNativeDraw=function(T,scene,camera,renderer){
 native?.(T,scene,camera,renderer);
 if(id!==H){clearPhasePool();return;}if(clip!=='cast'||!viewer||dist()>9||clock<.22||clock>.98){if(phasePool)for(const e of phasePool.entries)e.mesh.visible=false;return;}
 if(!phasePool||phasePool.scene!==scene){
  clearPhasePool();const geometry=new T.PlaneGeometry(1,2.2),entries=[];
  for(let i=0;i<3;i++){
   const material=new T.ShaderMaterial({vertexShader:phaseVertex,fragmentShader:phaseFragment,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:{tm:{value:0},power:{value:0},rank:{value:1},seed:{value:i*2.1}}});
   const mesh=new T.Mesh(geometry,material);mesh.renderOrder=3;scene.add(mesh);entries.push({mesh,material,index:i});
  }
  phasePool={scene,geometry,entries};
 }
 const z=dist(),p=harePath(clock,z);
 for(const e of phasePool.entries){
  const back=e.index*.105,at=harePath(Math.max(.23,clock-back),z),age=clock-.23-back,fade=(1-e.index*.24)*bell((clock-.20)/.78);
  e.mesh.visible=fade>.01;e.mesh.position.set(at[0]+.02*(e.index-1),.98+at[1],at[2]-.16);e.mesh.scale.set(.95-e.index*.13,.60-e.index*.06,1);e.mesh.quaternion.copy(camera.quaternion);
  e.material.uniforms.tm.value=clock;e.material.uniforms.power.value=fade*.72;e.material.uniforms.rank.value=star;e.material.uniforms.seed.value=e.index*2.1+age*2;
 }
};
syncTimeline=function(){const r=oldTimeline.apply(this,arguments);if(id===H&&clip==='cast'){const e=document.getElementById('phase');if(e)e.textContent='КАДР '+Math.round(clock*60)+' / '+Math.round(hareDuration()*60)+' · '+(clock<.23?'СТИСНЕННЯ ХІТИНУ':clock<.78?'SHUKUCHI / ФАЗА':star===3&&clock<1.45?'MANA BREAK / ПРЕВ’Ю':'ВІДНОВЛЕННЯ');}return r;};
info[H].range=3;info[H].q='Фазовий ривок';info[H].qt='Shukuchi: стає недоступним для вибору ціллю, прослизає крізь ворога й завдає шкоди під час проходження. ★3: наступні атаки протягом 4 с спалюють до 20 мани; 2 шкоди за одиницю. У кузні — прев’ю, без симуляції мани.';
info[H].notes='Weaver R5: незмінна воксельна модель R4, нитки з хітинового корпусу, три варіанти атаки, Shukuchi з контактом у проході, ★3 Mana Break (прев’ю). Дальність 3; візуальний QA ще не завершено.';info[H].colors=['#aaa1af','#ded1d3','#30234f','#7854c2','#a77cf1','#43cebf','#72fff0','#9e607e'];
window.harePhaseVisibility=()=>id===H&&clip==='cast'?phaseVisibility(clock,dist()):1;
// Native and fallback hide only the current hero during the central Shukuchi window.
if(typeof forgePiePartVisible==='function'){const oldVisible=forgePiePartVisible;forgePiePartVisible=function(v,p){return oldVisible(v,p)&&!(id===H&&v===viewer&&window.harePhaseVisibility()<.16);};}
window.harePose=harePose;window.hareDuration=hareDuration;window.hareLanding=hareLanding;window.harePath=harePath;window.hareV3Contacts=hareV3Contacts;window.hareContact=hareContact;window.hareEvents=hareEvents;window.hareColor=hareColor;window.hareVFX=hareVFX;
window.hareWeaverQA={
 version:V,model:()=>m,pose:harePose,variant,phaseVisibility,crossingTime,path:harePath,landing:hareLanding,shots:threadShots,contacts:hareV3Contacts,contact:hareContact,events:hareEvents,paint,
 forms:()=>[1,2,3].map(r=>parts.filter(p=>r>=p.st[0]&&r<=p.st[1]).length),
 reset:()=>{if(viewer){viewer.hareContactCache=null;viewer.hareR4Shots=null;}},
 range:()=>info[H].range
};
if(id===H)load(H);
})();

/* KRUTIVUS_NATIVE_R4 */
;(function installKrutivus(){
'use strict';
const H='krutivus';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},pi=Math.PI,tau=2*pi;
const clamp=x=>Math.max(0,Math.min(1,x)),S=x=>{x=clamp(x);return x*x*(3-2*x)},bell=(t,a,b,c)=>S((t-a)/(b-a))*(1-S((t-b)/(c-b)));
const path=(f,n=16)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sea=['#174b50','#22676c','#328987','#50a9a0','#78c5b1'],iron=['#35434b','#526775','#889ba2'],hair=['#302a25','#46362b','#654b37'],rope=['#8c6841','#c4a06a','#e1bf85'],red=['#692a30','#9f3d42','#c75a50'],foam='#e5fffa',water='#44cddc',deep='#176e93';
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em,form:'box'})}
function mass(j,c,r,nx,ny,pal,seed=1,st=[1,3]){const dx=2*r[0]/nx,dy=2*r[1]/ny;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const xx=-r[0]+(x+.5)*dx,yy=-r[1]+(y+.5)*dy,u=1-(xx/r[0])**2-(yy/r[1])**2;if(u<.04)continue;const z=r[2]*Math.sqrt(u);for(const d of [-1,1]){const k=Math.max(0,Math.min(pal.length-1,Math.floor(pal.length*.53+Math.sin(x*12.7+y*5.9+seed)*.9+yy/r[1]*.55+d*.25)));B(j,[c[0]+xx,c[1]+yy,c[2]+d*z*.49],[dx*.995,dy*.995,z+.013],pal[k],st)}}}
function blocks(j,pts,w,pal,st=[1,3]){pts.forEach((p,i)=>B(j,p,[w,w,w],pal[i%pal.length],st))}
J('Root',null,[0,0,0]);J('Body','Root',[0,.83,0]);J('Head','Body',[0,.61,.09]);
mass('Body',[0,.18,0],[.49,.43,.32],10,10,sea,3);mass('Body',[0,-.10,.01],[.37,.22,.29],8,5,sea,4);
for(const d of [-1,1]){mass('Body',[d*.20,.33,.15],[.24,.20,.18],5,5,sea,7+d);mass('Body',[d*.22,.25,-.17],[.24,.27,.15],5,6,sea,6+d);for(let i=0;i<5;i++){B('Body',[d*(.08+i*.055),-.18-.025*i,.25],[.10,.25,.065],iron[i%3]);B('Body',[d*(.08+i*.055),-.18-.025*i,-.25],[.10,.25,.065],iron[i%3]);B('Body',[d*(.13+i*.057),.31+.035*i,-.29],[.12,.18,.085],iron[i%3],[2,3]);B('Body',[d*(.12+i*.055),.35+.057*i,-.34],[.12,.13,.09],sea[i%3],[3,3],.08)}}
B('Body',[0,-.065,.30],[.71,.12,.07],red[1]);B('Body',[0,-.065,-.29],[.71,.12,.065],red[0]);for(const d of [-1,1])B('Body',[d*.35,-.065,0],[.06,.12,.54],red[0]);
for(let i=0;i<18;i++){const a=i*tau/18;B('Body',[.365*Math.cos(a),-.13,.31*Math.sin(a)],[.12,.055,.12],rope[i%3])}
B('Body',[.13,-.24,.325],[.18,.33,.055],red[1]);for(let i=0;i<4;i++)B('Body',[.07+i*.04,-.43+(i%2)*.025,.33],[.038,.12,.048],red[i%3]);mass('Body',[-.20,-.10,.34],[.11,.12,.07],5,5,rope,3);
mass('Head',[0,.02,0],[.26,.24,.24],8,8,sea,4);
for(const d of [-1,1]){B('Head',[d*.105,.07,.222],[.125,.077,.055],hair[0]);B('Head',[d*.105,.069,.257],[.087,.044,.019],'#e9eee1');B('Head',[d*.095,.068,.271],[.031,.036,.012],'#202e30');blocks('Head',path(u=>[d*(.045+.15*u),.123+.03*u,.239-.035*u],5),.05,hair);mass('Head',[d*.22,-.01,-.01],[.06,.12,.095],3,4,sea,5+d);blocks('Head',path(u=>[d*(.025+.21*u),-.065-.035*Math.sin(pi*u)+.045*u,.26-.055*u],7),.059,hair);blocks('Head',path(u=>[d*(.10-.055*u),-.11-.17*u,.24-.06*u],5),.057,hair)}
mass('Head',[0,-.018,.23],[.065,.085,.085],4,4,sea,7);blocks('Head',path(u=>[-.12*Math.sin(pi*u)+.16*u,.23+.17*Math.sin(pi*u),-.035-.15*u],10),.075,hair);
for(const d of [-1,1]){const k=d<0?'L':'R';J('Arm'+k,'Body',[d*.44,.34,0]);J('Elbow'+k,'Arm'+k,[0,-.37,0]);J('Hand'+k,'Elbow'+k,[0,-.34,0]);mass('Arm'+k,[d*.025,-.11,0],[.21,.25,.22],6,7,sea,2+d);mass('Elbow'+k,[0,-.14,0],[.17,.22,.18],6,6,sea,5+d);mass('Hand'+k,[0,-.025,.025],[.15,.135,.14],5,5,sea,7+d);for(let i=0;i<4;i++)B('Hand'+k,[(i-1.5)*.064,-.075,.12],[.058,.09,.075],sea[2+i%2]);for(let i=0;i<8;i++){const a=i*tau/8;B('Elbow'+k,[.17*Math.cos(a),-.20,.17*Math.sin(a)],[.085,.09,.085],iron[i%3])}J('Hip'+k,'Root',[d*.22,.68,0]);J('Knee'+k,'Hip'+k,[0,-.27,0]);J('Foot'+k,'Knee'+k,[0,-.28,0]);mass('Hip'+k,[0,-.12,0],[.17,.19,.16],5,5,sea,9+d);mass('Knee'+k,[0,-.12,0],[.14,.18,.15],5,5,sea,11+d);mass('Foot'+k,[0,-.055,.07],[.19,.075,.22],6,4,sea,5+d);for(let i=0;i<3;i++)B('Foot'+k,[(i-1)*.11,-.075,.23],[.10,.075,.095],sea[3]);mass('Arm'+k,[d*.06,.035,-.035],[.22,.19,.23],6,5,iron,8+d,[2,3]);for(let i=0;i<4;i++)B('Arm'+k,[d*.10,.11+i*.055,-.09],[.15,.09,.17],sea[i%3],[3,3])}
for(let i=0;i<4;i++){const x=-.25-i*.07;blocks('Body',path(u=>[x+.055*Math.sin(pi*u),.48-.25*u,.30-.61*u],10),.032,rope);blocks('Body',path(u=>[-.48+.38*u,.43-.20*i/3+.035*Math.sin(u*pi),.24+.07*Math.sin(pi*u)],9),.032,rope)}
for(let i=0;i<5;i++){const a=i*.72;B('Body',[-.34+.10*Math.cos(a),.33+.10*Math.sin(a),.34],[.078,.075,.045],rope[2])}
J('Anchor','HandR',[0,0,0]);B('Anchor',[0,-.35,0],[.085,.78,.085],iron[1]);B('Anchor',[0,-.35,.043],[.04,.71,.025],iron[2]);B('Anchor',[0,.045,0],[.19,.09,.11],rope[1]);B('Anchor',[0,-.65,0],[.43,.10,.13],iron[0]);for(const d of [-1,1]){blocks('Anchor',path(u=>[d*(.08+.27*u),-.66+.23*u*u,0],7),.10,iron);B('Anchor',[d*.35,-.42,0],[.17,.14,.12],iron[2]);B('Anchor',[d*.31,-.34,0],[.10,.10,.12],iron[1],[2,3]);B('Anchor',[d*.35,-.28,0],[.10,.11,.13],sea[2],[3,3],.2)}B('Anchor',[0,-.70,0],[.15,.13,.14],iron[2]);B('Anchor',[0,-.57,.081],[.10,.10,.035],water,[3,3],.55);
// Six tapered voxel appendages, with two more at each upgrade.
const tentCount=6,tentSeg=7;
for(let j=0;j<tentCount;j++){
 const d=j%2?1:-1,r=j<2?1:j<4?2:3;
 for(let i=0;i<tentSeg;i++){
  const n='Tent'+j+'_'+i,w=.115*(1-i/(tentSeg+1))*(j<2?1:.78);
  J(n,'Body',[d*.37,.03,-.20]);
  B(n,[0,-.5,0],[w*2,1.10,w*1.72],sea[(i+j)%3],[r,3]);
  B(n,[0,-.5,w*.79],[w*.72,.46,w*.46],i%2?sea[4]:water,[r,3],.09);
 }
}
const data={name:'Крутивус',no:35,price:3,role:'melee',class:'Танк / Воїн',origin:'Водяні',hp:[900,1620,2916],atk:[65,117,211],range:1,as:.75,move:2,mana:100,colors:[...sea,red[1],rope[1],iron[2]],q:'Поклик безодні',qt:'Удар якорем викликає радіальні водяні щупальця; уражені цілі підкидаються та оглушуються. Стендове прев’ю.',p:'Панцир глибин',pt:'Зменшує вхідну шкоду; реакція панцира на удар. Числа не затверджено.',e2:'Металеві наплічники, панцир та посилений якір.',e3:'Гребені панцира глибин і глибоководний якір.',notes:'Tidehunter · R4 · лише Q + пасивка · числа стендові, visual QA pending.'};
data.ref='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#174b50"/><text x="320" y="185" text-anchor="middle" fill="#e5fffa" font-size="36">Крутивус</text></svg>');
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.0.0',name:data.name,archetype:'Tidehunter',deathEffect:'voxel_fracture_v1',qaPending:true,skills:{q:{id:'abyss_call',target:'enemy_area',preview:true},p:{id:'deep_shell',trigger:'incoming_hit',preview:true}}}};
const durations={idle:3,walk:1.24,attack:1.55,cast:3.1,hit:.72,stun:1.4,knock:1,jump:1.1,victory:2.6,death:2},D=()=>durations[clip]||1.2,V=()=>((attackIndex-1)%6+6)%6,dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='far'?3.4:training.preset==='near'?1:1.25,release=1.02,peak=()=>[.72,.80,.88,.84,.69,.92][V()];
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function ik(o,target,a,b,pole,minFlex=12,maxFlex=135){
 const delta=sub(target,o),raw=Math.hypot(...delta),ax=raw>1e-6?mul(delta,1/raw):[0,-1,0],reach=f=>Math.sqrt(a*a+b*b+2*a*b*Math.cos(f*pi/180));
 const len=Math.max(reach(maxFlex),Math.min(reach(minFlex),raw)),along=(a*a-b*b+len*len)/(2*len);
 let p=sub(pole,mul(ax,dot(pole,ax)));if(Math.hypot(...p)<1e-4){const fallback=Math.abs(ax[1])<.9?[0,1,0]:[0,0,1];p=sub(fallback,mul(ax,dot(fallback,ax)))}p=norm(p);
 const mid=add(add(o,mul(ax,along)),mul(p,Math.sqrt(Math.max(0,a*a-along*along))));return {mid,end:add(o,mul(ax,len)),normal:norm(cross(ax,p))};
}
const pos=m=>[m[12],m[13],m[14]],dir=(m,v)=>sub(vfxPoint(m,...v),pos(m));
function legRig(side,target){const W=viewer.W,I=viewer.jidx,d=side==='L'?-1:1,root=W[I.Root],hip=vfxPoint(root,d*.22,.68,0),q=ik(hip,target,.27,.28,dir(root,[d*.14,0,1]),14,125),n=mul(q.normal,-1);W[I['Hip'+side]]=frame(hip,sub(q.mid,hip),n);W[I['Knee'+side]]=frame(q.mid,sub(q.end,q.mid),n);W[I['Foot'+side]]=mvTRS(q.end,mvQeuler(0,d*7,0));}
function armRig(side,target){const W=viewer.W,I=viewer.jidx,d=side==='L'?-1:1,body=W[I.Body],o=vfxPoint(body,d*.44,.34,0),pole=dir(body,[d*.72,-.12,-.88]);
 const q=ik(o,target,.37,.34,pole,18,142),n=q.normal;W[I['Arm'+side]]=frame(o,sub(q.mid,o),n);W[I['Elbow'+side]]=frame(q.mid,sub(q.end,q.mid),n);W[I['Hand'+side]]=frame(q.end,sub(q.end,q.mid),n);return q;
}
function grip(q,m){const W=viewer.W,I=viewer.jidx,fore=norm(sub(q.end,q.mid)),shaft=norm(dir(m,[0,-1,0])),cos=Math.max(-1,Math.min(1,dot(fore,shaft))),a=Math.acos(cos),limit=55*pi/180;let down=shaft;if(a>limit){let p=sub(shaft,mul(fore,cos));if(Math.hypot(...p)<1e-5)p=cross(q.normal,fore);down=add(mul(fore,Math.cos(limit)),mul(norm(p),Math.sin(limit)))}W[I.HandR]=frame(q.end,down,q.normal);W[I.Anchor]=m;}
function blendLimbs(a,b,t){const W=viewer.W,I=viewer.jidx;for(const side of ['L','R'])legRig(side,mix(pos(a[I['Foot'+side]]),pos(b[I['Foot'+side]]),t));for(const side of ['L','R']){const q=armRig(side,mix(pos(a[I['Hand'+side]]),pos(b[I['Hand'+side]]),t));if(side==='R'){const m=mvTRS(q.end,forgeSlerp(forgeQuat(a[I.Anchor]),forgeQuat(b[I.Anchor]),t));grip(q,m)}}}

function frame(p,down,n){const y=mul(norm(down),-1),x=norm(sub(n,mul(y,dot(n,y)))),z=norm(cross(x,y));return [...x,0,...y,0,...z,0,...p,1]}
const lashIndex=()=>V()===3?0:V()===5?1:-1;
function tentRoot(j){const d=j%2?1:-1,band=Math.floor(j/2);return [d*(.29-.025*band),.16+.095*band,-.255-.025*band]}
function tentPath(j,t,A,w=0,k=0){
 const d=j%2?1:-1,band=Math.floor(j/2),body=viewer.W[viewer.jidx.Body],a=t*tau/(durations[A]||3),base=tentRoot(j);
 const active=A==='attack'&&lashIndex()===j,busy=A==='attack'?Math.max(w,k):0;
 const root=vfxPoint(body,...base),p1=add(root,[d*.58,.18,-.16]),p2=[d*.90,1.18,.54],tip=[d*.045,.94,1.28];
 return path(u=>{
  const curl=Math.sin(u*pi),sway=Math.sin(a-u*3.1+j*.82),calm=1-.78*busy;
  const local=[base[0]+d*((.24+.035*band)*u+.055*curl*sway*calm),base[1]-.16*u+(.12+.025*band)*curl+.045*u*sway*calm,base[2]-(.46+.035*band)*u-.06*curl*Math.cos(a+j)*calm];
  if(A==='walk'){local[2]+=.08*u*Math.sin(a+j*.7);local[1]+=.04*u*Math.cos(a+j)}
  if(A==='cast'){local[0]+=d*u*(.10*w+.16*k);local[1]+=u*(.16*w+.14*k);local[2]-=.08*u*w}
  const rest=vfxPoint(body,...local);if(!active)return rest;
  const anticipation=vfxPoint(body,base[0]+d*(.47*u+.09*curl),base[1]+.20*curl,base[2]-.48*u);
  const strike=add(add(mul(root,(1-u)**3),mul(p1,3*(1-u)**2*u)),add(mul(p2,3*(1-u)*u*u),mul(tip,u**3)));
  return mix(mix(rest,anticipation,w),strike,k);
 },tentSeg);
}
function writeTent(j,pts){
 const W=viewer.W,I=viewer.jidx;
 for(let i=0;i<tentSeg;i++){
  const delta=sub(pts[i+1],pts[i]),len=Math.max(.001,Math.hypot(...delta)),axis=norm(delta);
  const pole=Math.abs(axis[2])<.9?[0,0,1]:[1,0,0],n=norm(cross(axis,pole));
  const m=frame(pts[i],delta,n);m[4]*=len;m[5]*=len;m[6]*=len;W[I['Tent'+j+'_'+i]]=m;
 }
}
function tentPose(t,A,w,k){for(let j=0;j<tentCount;j++)writeTent(j,tentPath(j,t,A,w,k))}
function blendTentacles(a,b,t){
 const I=viewer.jidx,body=viewer.W[I.Body];
 for(let j=0;j<tentCount;j++){
  const pts=Array.from({length:tentSeg+1},(_,i)=>{const n=I['Tent'+j+'_'+Math.min(i,tentSeg-1)],y=i===tentSeg?-1:0;return mix(vfxPoint(a[n],0,y,0),vfxPoint(b[n],0,y,0),t)});
  const correction=sub(vfxPoint(body,...tentRoot(j)),pts[0]);writeTent(j,pts.map(p=>add(p,correction)));
 }
}
if(typeof forgeBlend==='function'){const oldBlend=forgeBlend;forgeBlend=function(a,b,t){oldBlend(a,b,t);if(id===H&&t>0&&t<1&&a.length===joints.length&&b.length===joints.length){blendLimbs(a,b,t);blendTentacles(a,b,t)}}}
const anchorParts=[1,2,3].map(r=>parts.filter(p=>p.j==='Anchor'&&p.st[0]<=r&&p.st[1]>=r));
function pose(t,initial=false){
 const A=initial?'idle':clip,u=clamp(t/(initial?durations.idle:D())),a=u*tau,P=viewer.pose,I=viewer.jidx,W=viewer.W;
 for(const p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const rot=(n,x,y,z)=>{P[I[n]].r=[x,y,z]};let w=0,k=0,bob=-.045+.008*Math.sin(a),lean=0,yaw=0,roll=0,z=0;const v=V();
 let hand=[.57,.79,.18],left=[-.55,.66,.17],angle=[-52,0,-12];
 if(A==='walk'){yaw=6*Math.sin(a);roll=3*Math.sin(a);bob=-.055+.018*Math.cos(a*2);hand[2]+=.10*Math.sin(a);left[2]-=.18*Math.sin(a)}
 if(A==='attack'){
  w=bell(t,.02,.30,peak());k=bell(t,.30,peak(),1.42);const lash=lashIndex()>=0;const side=v===1?1:-1;yaw=v===4?-8*w+5*k:v===5?-24*w+37*k:v===3?24*w-37*k:side*30*w-side*23*k;lean=lash?-6*w+10*k:v===4?-10*w+26*k:-12*w+18*k;roll=v===4?0:v===5?7*w-5*k:0;bob=-.045-.08*w-.06*k;z=(lash?.08:v===4?.26:.20)*k;
  hand=mix(hand,[[.75,1.05,-.10],[.40,1.60,.32],[.68,.88,-.16],[.73,.79,-.08],[.56,.90,-.20],[.40,.73,.11]][v],w);hand=mix(hand,[[.19,1.03,.82],[.28,.95,.90],[.10,1.08,.76],[.60,.92,.19],[.24,.81,.94],[.30,.74,.16]][v],k);
  angle=mix(mix(angle,[[-45,-65,-25],[110,0,-10],[-35,65,35],[-38,15,-26],[-81,0,-9],[-30,-12,-12]][v],w),[[-84,-8,0],[-66,0,0],[-84,12,0],[-52,-18,-16],[-89,0,0],[-38,8,-12]][v],k);left[1]+=(lash?.25:.18)*k;left[2]+=(lash?.12:.16)*k;if(lash){left[0]-=.08*w;left[2]-=.12*w}if(v===4){left=mix(left,[-.39,.94,.46],k)}
 }
 if(A==='cast'){w=bell(t,.08,.61,release);k=bell(t,.61,release,1.80);lean=-14*w+20*k;bob=-.045-.10*w-.08*k;hand=mix(mix(hand,[.47,1.62,.39],w),[.36,.79,.60],k);angle=mix(mix(angle,[135,0,-9],w),[-10,0,0],k);left=mix(left,[-.42,1.0,.38],w)}
 if(A==='hit'||A==='knock'){const h=Math.sin(pi*u);lean=-18*h;z=-.13*h;left[1]+=.25*h;hand[1]+=.12*h}
 if(A==='stun'){yaw=9*Math.sin(a);roll=8*Math.sin(a*2)}
 if(A==='jump'||A==='victory'){bob=.20*Math.sin(pi*u);hand[1]+=.45*Math.sin(pi*u);left[1]+=.40*Math.sin(pi*u)}
 P[I.Root].t=[0,bob,z];rot('Body',lean,yaw,roll);rot('Head',-lean*.55,-yaw*.48,-roll*.4);
 if(A==='death'){rot('Root',0,0,-65*S(u*3));viewer._fk(0);tentPose(t,A,0,0);return}viewer._fk(0);
 for(const side of ['L','R']){
  const d=side==='L'?-1:1,hip=vfxPoint(W[I.Root],d*.22,.68,0),f=(u+(d<0?0:.5))%1,swing=f>.6,h=swing?S((f-.6)/.4):f/.6,foot=[d*.24,.13,0];
  if(A==='walk'){foot[2]=swing?-.18+.36*h:.18-.36*h;foot[1]+=swing?.10*Math.sin(pi*h):0}if(A==='attack'||A==='cast'){foot[0]+=d*.06*(w+k);foot[2]+=A==='attack'&&v===4?(d===1?.13:-.08)*k:d*.06*k}if(A==='jump'||A==='victory')foot[1]+=Math.max(0,bob);
  legRig(side,foot);
 }
 if(A!=='jump'&&A!=='victory'){const floor=Math.min(W[I.FootL][13],W[I.FootR][13])-.13;for(const m of W)m[13]-=floor}
 for(const side of ['L','R']){
  const d=side==='L'?-1:1,o=vfxPoint(W[I.Body],d*.44,.34,0),target=side==='R'?hand:left;
  if(A==='jump'||A==='victory')target[1]+=bob;
  const q=armRig(side,target);
  if(side==='R'){
   let m=mvTRS(q.end,mvQeuler(...angle));
   // Keep the entire anchor above the board by tipping its wrist, not by moving the weapon away from the grip.
   const bottom=m=>Math.min(...anchorParts[star-1].map(p=>vfxPoint(m,...p.c)[1]-.5*(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2])));
   if(bottom(m)<.025){for(let i=1;i<=12;i++){const test=mvTRS(q.end,mvQeuler(angle[0]-i*5,angle[1],angle[2]));if(bottom(test)>bottom(m))m=test;if(bottom(m)>=.025)break}}
   grip(q,m);
  }
 }
 tentPose(t,A,w,k);
}
function sample(t){const W=viewer.W,P=viewer.pose;viewer.W=[];viewer.pose=viewer._emptyPose();try{pose(t);return lashIndex()>=0?vfxPoint(viewer.W[viewer.jidx['Tent'+lashIndex()+'_'+(tentSeg-1)]],0,-1,0):vfxPoint(viewer.W[viewer.jidx.Anchor],0,-.65,0)}finally{viewer.W=W;viewer.pose=P}}
const radius=r=>[2.15,2.50,2.85][r-1],waveTime=(r,d)=>release+.52*d/radius(r);function targets(){return [[0,dist()],[-.90,dist()*.72],[.90,dist()*.72],[0,-1.25]].filter(p=>Math.hypot(...p)<=radius(star))}
let cache=null;function contact(){if(!training.enabled||clip!=='attack')return null;const key=[star,V(),dist()].join('/');if(cache?.viewer===viewer&&cache.key===key)return cache.value;let value=null;for(let i=0;i<31;i++){const time=peak()-.18+i*.012,p=sample(time);if(Math.abs(p[0])<.52&&Math.abs(p[2]-dist())<.38&&p[1]>.40&&p[1]<1.82){value={type:'hit',time,point:p,preview:true};break}}cache={viewer,key,value};return value}
function events(){if(clip==='attack'){const e=contact();return e?[e]:[]}if(clip==='cast')return targets().map(([x,z])=>({type:'abyss_stun',time:waveTime(star,Math.hypot(x,z)),point:[x,.13,z],preview:true}));if(clip==='hit')return[{type:'shell_guard',time:.16,point:[0,1.12,0],preview:true}];return[]}
const oldVisual=trainingVisuals;trainingVisuals=function(){if(id!==H)return oldVisual();if(clip==='death'||!training.enabled&&clip!=='cast')return[];const out=[],ts=clip==='cast'?[[0,dist()],[-.90,dist()*.72],[.90,dist()*.72],[0,-1.25]]:[[0,dist()]];for(const [x,z] of ts){const e=events().find(q=>q.type==='abyss_stun'&&q.point[0]===x&&q.point[2]===z),age=e?clock-e.time:-1,lift=age>=0&&age<.57?.65*Math.sin(pi*age/.57):0,stunned=age>=0&&age<.9;for(const [y,s,col] of [[.09,[.55,.18,.48],'#414c50'],[.49,[.18,.62,.18],'#72583c'],[1.05,[.56,.75,.36],'#927650'],[1.61,[.34,.40,.34],'#c6a575']]){if(y===.09&&lift>0)continue;out.push({p:[x,y+lift,z],s:s[0],scale:s,col:stunned&&y>.6?'#88c9cf':col,em:stunned?.12:0,forgeSolid:true})}}return out};
function abyssTentacle(j,count,t,r){
 const ang=j*tau/count+.18,dx=Math.cos(ang),dz=Math.sin(ang),sx=-dz,sz=dx;
 const age=(t-release)/.88,reach=clamp(age/.59),fade=1-S((age-.62)/.38);
 const rise=S(age/.22)*fade,root=.23+radius(r)*reach*.78;
 return {a:rise,pts:path(u=>{
  const side=(.12*u+.25*u*u)*Math.sin(j*1.7+age*2.7),out=reach*(.52*u+(.42+.10*r)*u*u);
  return [dx*(root+out)+sx*side,.06+rise*((.70+.19*r)*Math.sin(u*pi*.79)+.18*u),dz*(root+out)+sz*side];
 },16)};
}
function paint(f){const {t,clip,star,small,joint,ribbon,glow,ground}=f;let n=0;const max=small?26:48,R=(p,w,c,a)=>{if(a>.008&&n<max){n++;ribbon(p,w,c,a)}},G=(p,r,c,a)=>{if(p&&a>.008&&n<max){n++;glow(p,r,c,a)}},F=(p,x,z,c,a)=>{if(a>.008&&n<max){n++;ground(p,x,z,c,a)}};
if(clip==='attack'){const a=bell(t,peak()-.24,peak(),peak()+.24);if(a>.008){const pts=path(u=>sample(Math.max(0,t-.17*(1-u))),small?8:14);R(pts,lashIndex()>=0?.10:.20,deep,.53*a);R(pts,lashIndex()>=0?.045:.075,water,.85*a);R(pts,.025,foam,.72*a)}for(const e of events()){const age=(t-e.time)/.38;if(age<0||age>=1)continue;G(e.point,.15+.30*age,foam,(1-age)*.8);F([e.point[0],.05,e.point[2]],.2+.65*age,.2+.65*age,water,(1-age)*.45);for(let j=0;j<5;j++){const h=j*tau/5;R(path(u=>[e.point[0]+Math.cos(h)*age*u*.65,e.point[1]+.3*Math.sin(pi*u)*age,e.point[2]+Math.sin(h)*age*u*.65],8),.04,foam,(1-age)*.7)}}}
if(clip==='cast'){const charge=bell(t,.1,.61,release);G(joint('Anchor',0,-.65,0),.24,water,charge*.65);const u=(t-release)/.88;if(u>=0&&u<1){const count=small?5:8+star;for(let j=0;j<count;j++){const q=abyssTentacle(j,count,t,star),p=q.pts,a=q.a;R(p.slice(0,10),.28,deep,a*.85);R(p.slice(7,15),.17,water,a*.88);R(p.slice(12),.065,foam,a*.91);if(!small)G(p[p.length-1],.10,foam,a*.48)}}for(const e of events()){const a=1-(t-e.time)/.56;if(a>0&&a<=1){G([e.point[0],.8,e.point[2]],.28,foam,a*.63);F(e.point,.46,.46,water,a*.4)}}}
if(clip==='hit'){const a=bell(t,.02,.16,.60);for(let j=0;j<5;j++){const h=j*tau/5;R(path(u=>[.53*Math.cos(h+u*.48),.65+u*.73,.38*Math.sin(h+u*.48)],12),.065,water,a*.85)}G(joint('Body',0,.22,.30),.34,foam,a*.38)}}
window.forgeVfxV2.register(H,paint);
function wetSkin(scene,t){
 scene.traverse(o=>{
  if(!o.isInstancedMesh||!o.instanceColor||!o.material?.isMeshStandardMaterial||o.count<30)return;
  const m=o.material;
  if(!m.userData.krutWet){
   const u={value:t},previous=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);
   m.userData.krutWet=u;
   m.onBeforeCompile=function(sh,renderer){
    previous.call(this,sh,renderer);sh.uniforms.krutTime=u;
    sh.vertexShader='varying vec3 vKrutPos;\n'+sh.vertexShader.replace('#include <project_vertex>','vec4 krutPos=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nkrutPos=instanceMatrix*krutPos;\n#endif\nvKrutPos=(modelMatrix*krutPos).xyz;\n#include <project_vertex>');
    sh.fragmentShader='uniform float krutTime;varying vec3 vKrutPos;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float krutMask=smoothstep(.018,.085,diffuseColor.g-diffuseColor.r)*smoothstep(.006,.045,diffuseColor.b-diffuseColor.r);
    vec3 kp=vKrutPos;float drift=krutTime*1.8;
    float ka=sin(kp.x*23.+kp.y*15.+sin(kp.z*17.+drift)*1.8-drift);
    float kb=sin(kp.z*29.-kp.y*18.+sin(kp.x*14.-drift)*1.7+drift);
    float caustic=pow(1.-abs(ka*kb),7.);
    float fres=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.3);
    totalEmissiveRadiance+=krutMask*(caustic*.12*vec3(.12,.75,.73)+fres*.22*vec3(.11,.61,.85));`);
   };m.customProgramCacheKey=()=>key()+'-krut-water-r2';m.roughness=.49;m.metalness=.07;m.needsUpdate=true;
  }
  m.userData.krutWet.value=t;
 });
}

const vs='varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fs='varying vec2 vUV;uniform float age;uniform float power;uniform float mode;void main(){vec2 p=vUV*2.-1.;float r=length(p);float th=atan(p.y,p.x+.0001);float d=(r-age*.83)/.10;float w=exp(-d*d);float lace=pow(.5+.5*sin(th*15.+r*28.-age*17.),5.);float shell=pow(.5+.5*cos(p.x*21.+sin(p.y*18.)*2.),9.);float a=mode<.5?w*(.35+.65*lace):shell*.48;vec3 c=mix(vec3(.05,.35,.55),vec3(.76,1.,.96),clamp(lace*.7+shell*.3,0.,1.));gl_FragColor=vec4(c,a*power*(1.-smoothstep(.85,1.,r)));}';
let kit=null;function dispose(){if(!kit)return;kit.mesh.removeFromParent();kit.geo.dispose();kit.mat.dispose();kit=null}
const oldNative=window.magpieNativeDraw;window.magpieNativeDraw=function(T,scene,camera,renderer){oldNative?.(T,scene,camera,renderer);if(id!==H||clip==='death'){dispose();return}wetSkin(scene,clock);const q=clip==='cast'&&clock>=release&&clock<release+.88,hit=clip==='hit'&&clock<.6;if(!q&&!hit){if(kit)kit.mesh.visible=false;return}if(!kit||kit.scene!==scene){dispose();const geo=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:{age:{value:0},power:{value:0},mode:{value:0}}}),mesh=new T.Mesh(geo,mat);mesh.renderOrder=3;scene.add(mesh);kit={scene,geo,mat,mesh,bodyMatrix:new T.Matrix4()}}const m=kit.mesh;m.visible=true;m.rotation.x=q?-pi/2:0;if(q){m.position.set(0,.051,0);m.scale.set(radius(star),radius(star),1)}else{const body=viewer.W[viewer.jidx.Body],p=vfxPoint(body,0,.24,.35);m.position.set(...p);m.quaternion.setFromRotationMatrix(kit.bodyMatrix.fromArray(body));m.scale.set(.55,.65,1)}kit.mat.uniforms.age.value=q?clamp((clock-release)/.88):clock;kit.mat.uniforms.power.value=q?1-clamp((clock-release)/.88):bell(clock,.02,.16,.60);kit.mat.uniforms.mode.value=q?0:1};
const oldU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H){pose(0,true);return}return oldU.call(this,dt)};const oldP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else oldP(t)};const oldD=clipDuration;clipDuration=function(){return id===H?D():oldD()};const oldDist=trainingDistance;trainingDistance=function(){return id===H?dist():oldDist()};const oldE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else oldE(dt)};const oldC=trainingContact;trainingContact=function(){if(id!==H)return oldC();return training.contact=clip==='attack'?contact():events()[0]||null};
const oldS=syncTraining;syncTraining=function(){if(id!==H)return oldS();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled&&clip!=='cast'&&clip!=='hit';el.textContent=(clip==='cast'?'ПОКЛИК БЕЗОДНІ':clip==='attack'?['БОКОВИЙ ЗАМАХ','УДАР ЗГОРИ','ЗВОРОТНИЙ ЗАМАХ','ЛІВИЙ ХЛИСТ','ВИПАД ЯКОРЕМ','ПРАВИЙ ХЛИСТ'][V()]:'ПАНЦИР ГЛИБИН')+(events().some(e=>e.time<=clock)?' · СПРАЦЮВАННЯ':'');el.style.color=water;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){const rect=$('#viewport').getBoundingClientRect();viewer.target=[0,1.05,clip==='cast'?Math.min(dist(),2.8)*.16:training.enabled?Math.min(dist(),2)*.23:0];viewer.dist=(clip==='cast'?8:5.8)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
const oldCat=renderCatalog;renderCatalog=function(){oldCat();const a=document.querySelector('[data-id="krutivus"] .avatar');if(a)a.textContent='КР'};const opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.krutivusQA={version:'R4',model:MODELS[H],pose,events,contact,duration:D,variant:V,radius,waveTime,sample,paint,tentPath,tentRoot,blendTentacles,blendLimbs,lashIndex,abyssTentacle,shader:{vertex:vs,fragment:fs}};
renderCatalog();if(new URLSearchParams(location.search).get('hero')===H)load(H);
})();
