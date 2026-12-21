// Character Forge production Magpie #15, 9f5f5a718c4e699388ea537eb4e80fac97637391. Geometry and native pose/IK preserved.
import {attackFire, attackMotion} from './combat-attack-motion.js?forgeRev=04bccf95ecf76304e9f1';
import {castMotion, guardMotion} from './combat-cast-motion.js?forgeRev=6da55d3e9174087e3f8e';
function mvMul(a, b) {
  var o = new Array(16);
  for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c*4 + r] = a[r]*b[c*4] + a[4 + r]*b[c*4 + 1] + a[8 + r]*b[c*4 + 2] + a[12 + r]*b[c*4 + 3];
  return o;
}
function mvQmul(a, b) {
  var x1 = a[0], y1 = a[1], z1 = a[2], w1 = a[3], x2 = b[0], y2 = b[1], z2 = b[2], w2 = b[3];
  return [w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2, w1*w2 - x1*x2 - y1*y2 - z1*z2];
}
function mvQaxis(ax, deg) { var h = deg * Math.PI / 360, s = Math.sin(h); return [ax[0]*s, ax[1]*s, ax[2]*s, Math.cos(h)]; }
function mvQeuler(rx, ry, rz) { return mvQmul(mvQmul(mvQaxis([1,0,0], rx), mvQaxis([0,1,0], ry)), mvQaxis([0,0,1], rz)); }
function mvTRS(t, q) {
  var x = q[0], y = q[1], z = q[2], w = q[3];
  var xx = x*x, yy = y*y, zz = z*z, xy = x*y, xz = x*z, yz = y*z, wx = w*x, wy = w*y, wz = w*z;
  return [1 - 2*(yy+zz), 2*(xy+wz), 2*(xz-wy), 0,  2*(xy-wz), 1 - 2*(xx+zz), 2*(yz+wx), 0,  2*(xz+wy), 2*(yz-wx), 1 - 2*(xx+yy), 0,  t[0], t[1], t[2], 1];
}
function mvMatQuat(m) {
  var t = m[0] + m[5] + m[10], q;
  if (t > 0) { var s = Math.sqrt(t + 1) * 2; q = [(m[6]-m[9])/s, (m[8]-m[2])/s, (m[1]-m[4])/s, s/4]; }
  else if (m[0] > m[5] && m[0] > m[10]) { var s1 = Math.sqrt(1 + m[0] - m[5] - m[10]) * 2; q = [s1/4, (m[4]+m[1])/s1, (m[8]+m[2])/s1, (m[6]-m[9])/s1]; }
  else if (m[5] > m[10]) { var s2 = Math.sqrt(1 + m[5] - m[0] - m[10]) * 2; q = [(m[4]+m[1])/s2, s2/4, (m[9]+m[6])/s2, (m[8]-m[2])/s2]; }
  else { var s3 = Math.sqrt(1 + m[10] - m[0] - m[5]) * 2; q = [(m[8]+m[2])/s3, (m[9]+m[6])/s3, s3/4, (m[1]-m[4])/s3]; }
  return q;
}
function mvSwing(from, to) {
  var d = from[0]*to[0] + from[1]*to[1] + from[2]*to[2];
  if (d < -0.9999) return [1, 0, 0, 0];
  var c = [from[1]*to[2]-from[2]*to[1], from[2]*to[0]-from[0]*to[2], from[0]*to[1]-from[1]*to[0]];
  var q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0]/l, q[1]/l, q[2]/l, q[3]/l];
}
function vfxPoint(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
export function nativeMagpie({dazzleStance=false,showCombat=false}={}){
const info={},MODELS={},training={preset:'auto'};let clip='idle',star=1,attackIndex=1;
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
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'4.0.0',archetype:'Dazzle',name:data.name,price:data.price,role:data.role,hp:data.hp,atk:data.atk,range:data.range,attackSpeed:data.as,moveSpeed:data.move,mana:data.mana,skills:{q:{id:'shadow_wave',heal:[150,270,486],damage:[75,135,243],damageType:'physical',targets:[3,4,5],jumpRadius:2.4,damageRadius:1.1,oncePerEnemy:true},p:{id:'life_cross',trigger:'lethal_damage_to_ally',duration:5,minHp:1,chargesPerBattle:1,revives:false}},animations:['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']}};
const D=()=> (showCombat && clip==='hit')?6.76:({idle:3.2,walk:1.02,attack:1.20,cast:3.2,hit:5.8,stun:1.8,knock:1.10,jump:1.05,victory:2.8,death:1.95})[clip]||1.2;
const dist=()=>training.preset==='auto'?3.6:training.preset==='near'?2.4:training.preset==='far'?7:training.distance;
const E=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function K(u,keys){if(u<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(u<=keys[i][0]){let [a,b]=keys[i-1],[c,d]=keys[i],f=E((u-a)/(c-a));return Array.isArray(b)?b.map((x,j)=>x+(d[j]-x)*f):b+(d-b)*f;}return keys.at(-1)[1];}
function norm(v){let d=Math.hypot(...v)||1;return v.map(x=>x/d);}
function solve(origin,target,a,b,pole){
 let delta=target.map((x,i)=>x-origin[i]),d=Math.hypot(...delta)||.001,v=delta.map(x=>x/d),L=clamp(d,Math.abs(a-b)+.006,a+b-.002),along=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-along*along)),dot=pole.reduce((z,x,i)=>z+x*v[i],0),p=norm(pole.map((x,i)=>x-dot*v[i]));return [origin.map((x,i)=>x+v[i]*along+p[i]*h),origin.map((x,i)=>x+v[i]*L)];
}
function orient(a,b){return mvTRS(a,mvSwing([0,-1,0],norm(b.map((x,i)=>x-a[i]))));}
function propagate(n,m){const I=viewer.jidx,W=viewer.W;W[I[n]]=m;for(let i=I[n]+1;i<viewer.J.length;i++){const j=viewer.J[i];if(j.p!==n)continue;let p=viewer.pose[i];propagate(j.n,mvMul(m,mvTRS(j.t.map((x,k)=>x+p.t[k]),mvQeuler(...p.r))));}}
function mvDir(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z];}
// Build a shoulder-relative anatomical frame instead of the shortest quaternion
// from world's down vector. A single wing surface stays on the same side of the
// bone throughout a forwards sweep. Up/out/front keeps the same dorsal side
// in both the bent windup and wide release, without a near-parallel frame.
function freeWingFrame(a,b,B){
 const y=norm(a.map((p,i)=>p-b[i])),face=mvDir(B,.61,.61,.52),x=norm(cross3(y,face)),z=cross3(x,y);
 return [x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,a[0],a[1],a[2],1];
}
function arm(k,target,handQ,freeWrist,leftTurn=0){
 const W=viewer.W,I=viewer.jidx,s=k==='L'?-1:1,Bd=W[I.Body],o=vfxPoint(Bd,s*.35,.35,-.025),[el,end]=solve(o,target,.31,.28,freeWrist?mvDir(Bd,1,-.19,-.32):[s,leftTurn*.80,-.20]);
 if(freeWrist){
   const upper=freeWingFrame(o,el,Bd),fore=freeWingFrame(el,end,Bd);
   // Flexion is in the local forearm, never in world Euler. The axis limits
   // keep the folding "palm" facing the same anatomical side of the forewing.
   const palm=fore.slice();palm[12]=end[0];palm[13]=end[1];palm[14]=end[2];
   const q=mvQeuler(clamp(freeWrist[0],-19,12),clamp(freeWrist[1],-12,12),clamp(freeWrist[2],-15,15));
   propagate('WingR',upper);propagate('ElbowR',fore);propagate('WingTipR',mvMul(palm,mvTRS([0,0,0],q)));
   return;
 }
 // Bank the staff-side forearm around its own long axis. The bend pole and
 // bank open a clearance lane at release without moving the wrist socket.
 const fore=orient(el,end),held=leftTurn?mvMul(fore,mvTRS([0,0,0],mvQaxis([0,1,0],-15*leftTurn))):fore;
 propagate('Wing'+k,orient(o,el));propagate('Elbow'+k,held);propagate('WingTip'+k,k==='L'?mvTRS(end,handQ):mvTRS(end,mvSwing([0,-1,0],norm(end.map((x,i)=>x-el[i])))));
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
// In the hunched stance the hand folds back towards the shoulder. The shaft
// has its own pitch: it does not lean as far as the torso or act like a cane.
function carryStaff(B,L,angles,dead){
 const head=viewer.W[viewer.jidx.Head];
 const goal=[clamp(L[0]-.060,-.82,-.60),clamp(L[1]+.145,.12,.43),clamp(L[2]+.12,-.08,.46)];
 const carry=[11+angles[0]*.78,angles[1]*.45,clamp(angles[2]*.55+15,7,52)];
 const alternate=[-.76,.24,.31];
 function apply(f){
  let target=goal.map((v,i)=>v+(alternate[i]-v)*f);
  let q=mvQeuler(carry[0]+(22-carry[0])*f,carry[1]*(1-f),carry[2]+(20-carry[2])*f);
  arm('L',vfxPoint(B,...target),q);
 }
 apply(0);
 if(dead||staffGap(head)>=.025&&staffGround()>=.025)return;
 let prev=0;
 for(let i=1;i<=8;i++){
  const f=i/8;apply(f);
  if(staffGap(head)>=.025&&staffGround()>=.025){
   let lo=prev,hi=f;
   for(let j=0;j<5;j++){const m=(lo+hi)/2;apply(m);if(staffGap(head)>=.025&&staffGround()>=.025)hi=m;else lo=m;}
   apply(hi);return;
  }
  prev=f;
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
const release=()=>clip==='cast'?.92:showCombat&&clip==='hit'?.42:showCombat&&clip==='attack'?attackFire(attackIndex,D()):ATTACKS[variant()].fire;
// Collision proxies are cheap to evaluate and separate from the decorative parts.
// Reserve extra reach beside the open crown where the real geometry is widest.
const combatShaft={c:[0,-.08,0],s:[.10,1.71,.105]};
const combatCrown={c:[0,.04,0],s:[.39,.45,.17]};
const crownGuard=[[[0,.03,0],[.44,.38,.36]],[[0,-.05,.42],[.16,.13,.21]],[[0,.38,-.09],[.27,.20,.25]]];
function combatHold(B,L,angles,leftTurn){
 const W=viewer.W,I=viewer.jidx;
 arm('L',vfxPoint(B,...L),mvQeuler(...angles),null,leftTurn);
 const ground=(m,p)=>vfxPoint(m,...p.c)[1]-.5*(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2]);
 const guard=()=>{
   const head=W[I.Head],s=W[I.Staff],c=W[I.Crystal];
   return Math.min(ground(s,combatShaft)-.028,ground(c,combatCrown)-.028,
     ...crownGuard.map(b=>boxGap(c,combatCrown,head,b)-.020),
     ...crownGuard.map(b=>boxGap(s,combatShaft,head,b)-.015));
 };
 // Pose the authored grip. If the crown approaches the body, rotate it
 // outward progressively instead of jumping to an unrelated grip pose.
 let g=guard();if(g>=0)return;
 const fallback=[Math.max(29,angles[0]),-25,30], goal=[Math.min(L[0]-.055,-.76),Math.max(L[1],.28),Math.max(L[2],.40)];
 const apply=f=>{
  const target=L.map((v,i)=>v+(goal[i]-v)*f);
  const a=angles.map((v,i)=>v+(fallback[i]-v)*f);
  arm('L',vfxPoint(B,...target),mvQeuler(...a),null,leftTurn);
 };
 let lo=0;
 for(let f of [.28,.47,.68,.85,1]){
   apply(f);if(guard()<0){lo=f;continue;}
   let hi=f;for(let i=0;i<5;i++){const m=(lo+hi)/2;apply(m);if(guard()>=0)hi=m;else lo=m;}
   apply(hi);return;
 }
}
function pose(t,initial=false){
 const C=initial?'idle':clip, u=clamp(t/(initial?3.2:D()),0,1),a=u*2*Math.PI,s=Math.sin(a),I=viewer.jidx,P=viewer.pose;
 for(let i=0;i<P.length;i++){P[i].r=(viewer.J[i].br||[0,0,0]).slice();P[i].t=[0,0,0];P[i].w=0;}
 const r=(n,x,y,z)=>{P[I[n]].r=[x,y,z];},tr=(n,x,y,z)=>{P[I[n]].t=[x,y,z];};
 let L=[-.57,.01,.15],R=[.43,-.12,-.13],feet={L:[-.22,.075,.04],R:[.22,.075,.04]},staff=[0,0,-8],hand=[0,0,14],wind=0,send=0,leftTurn=0,root=[0,0,0],body=[0,0,0],dead=false;
 const idle=C==='idle',walk=C==='walk',combat=C==='attack'||C==='cast';
 const authored=showCombat&&(combat||C==='hit');
 // Only the two exposed model-study clips opt in. Authored combat clips keep
 // their original grip and root motion until choreography is retargeted.
 const hunched=dazzleStance&&(idle||walk);
 if(idle){body=[2*s,3*s,1.8*s];tr('Body',0,.012*s,0);r('Head',-2*s,-5*s,2*s);L[1]+=.012*s;R[1]+=.025*s;staff[2]+=.9*s;}
 if(walk){root=[.017*s,.009*(1-Math.cos(2*a)),0];body=[8,6*s,3*s];r('Head',-6,-4*s,-2*s);for(let k of ['L','R']){let side=k==='L'?-1:1,phase=(u+(k==='L'?0:.5))%1,swing=phase>.60,v=swing?(phase-.60)/.40:phase/.60;feet[k]=[side*.22,.075+(swing?.11*Math.sin(Math.PI*v):0),.04+(swing?-.14+.28*E(v):.14-.28*v)];}R[2]+=.17*s;L[2]-=.09*s;staff[0]=6+8*s;}
 if(authored){
  const m=C==='attack'?attackMotion(t,D(),attackIndex):C==='cast'?castMotion(t,D(),release()):guardMotion(t,1.66,.56);
  ({L,R,root,body,staff,wind,send}=m);
  if(m.feet)feet=m.feet;if(m.hand)hand=m.hand;leftTurn=m.leftTurn??0;
  if(C==='hit'&&t>1.66){
    const calm=Math.sin(Math.PI*clamp((t-1.66)/(D()-1.66),0,1));
    body[1]+=1.7*calm*Math.sin(4*t);body[2]+=.9*calm*Math.sin(2.4*t);
    m.head[1]+=4.8*calm*Math.sin(2.3*t);R[1]+=.024*calm*Math.sin(5.2*t);
  }
  tr('Body',...(m.bodyOffset||[-.014,-.138,-.031]));
  tr('Head',...(m.headOffset||[0,-.042,.080]));
  r('Head',...m.head);
  if(m.tail)r('Tail',...m.tail);
 }else if(C==='attack'){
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
 if((C==='hit'&&!authored)||C==='knock'){let f=K(C==='hit'?Math.min(1,t/.65):u,[[0,0],[.18,1],[.50,.4],[1,0]]);body=[-21*f,8*f,-13*f];root=[0,C==='knock'?.28*Math.sin(Math.PI*u):0,-.19*f];R=[.52+.20*f,-.08+.24*f,.17-.16*f];staff=[-22*f,0,-8-16*f];r('Head',-10*f,0,12*f);}
 if(C==='stun'){body=[4*s,5*s,9*s];r('Head',8*s,15*Math.cos(a),8*s);staff=[0,0,-8+8*s];}
 if(C==='jump'||C==='victory'){let f=C==='jump'?Math.sin(Math.PI*u):Math.sin(2*Math.PI*u)**2;root=[0,.40*f,0];body=[-8*f,0,0];R=[.52+.24*f,-.08+.42*f,.17];L=[-.61-.13*f,-.02+.14*f,.16];staff=[0,0,-8-17*f];r('Head',-12*f,0,0);}
 if(C==='death'){let f=K(u,[[0,0],[.22,.08],[.76,1],[1,1]]);r('Root',0,0,-83*f);root=[.13*f,.38*f,0];body=[12*f,0,0];dead=true;L=[-.61,-.20,.05];R=[.58,-.16,.08];staff=[0,0,-8];}
 if(hunched){
  // Thorax pitches forward over planted hips; head keeps its sightline.
  // Lowering the thorax (rather than the IK root) leaves both gait arcs intact.
  let poseWeight=dead?.30:1, head=P[I.Head].r, drift=walk?.014*Math.cos(a*2):.009*s;
  body[0]+=poseWeight*(28+3*wind-5*send);
  tr('Body',-.014*poseWeight,(-.138+drift)*poseWeight,-.031*poseWeight);
  tr('Head',0,-.042*poseWeight,.080*poseWeight);
  r('Head',head[0]-25*poseWeight,head[1],head[2]+1.5*poseWeight);
  if(idle||walk)R=[.396,-.135+.016*s,-.105+(walk?.14*s:0)];
 }
 tr('Root',...root);r('Body',...body);
 let tail=walk?8*Math.sin(a-.6):idle?3*s:-12*wind+10*send;if(!authored)r('Tail',(hunched?43:65)+tail,walk?7*Math.sin(a-.3):3*s,0);
 r('Vial',walk?12*Math.sin(a-.7):5*s+10*send,0,-12+5*s);
 for(let f of feathers){if(!/Covert|Primary|Royal|CrownWing|TipRemex/.test(f.n))continue;let k=f.n.includes('L')?-1:1,flutter=(walk?5*Math.sin(a-.7):idle?1.5*s:0)+10*send;r(f.n,f.rot[0]+flutter,f.rot[1],f.rot[2]+k*(7*wind+18*send));}
 let blink=idle?Math.max(0,1-Math.abs(u-.69)/.022):0;for(let k of ['L','R']){tr('Eye'+k,0,-.055*blink,-.08*blink);r('Brow'+k,0,k==='L'?-18:18,(k==='L'?1:-1)*(13+8*wind));}
 // Feet are world-space planted on the stage, except explicitly airborne clips.
 const airborne=C==='jump'||C==='victory'||C==='knock';
 if(airborne)for(let k of ['L','R'])feet[k][1]+=root[1];
 if(!dead){for(let k of ['L','R']){let d=k==='L'?-1:1,f=feet[k],dx=f[0]-(root[0]+d*.20),dz=f[2]-(root[2]+.025),height=Math.sqrt(Math.max(.02,.468**2-dx*dx-dz*dz));root[1]=Math.min(root[1],f[1]+height-.52);}tr('Root',...root);}
 viewer._fk(0);let B=viewer.W[I.Body];
 if(authored)combatHold(B,L,staff,leftTurn);
 else if(hunched)carryStaff(B,L,staff,dead);
 else gripStaff(B,L,staff,dead);
 arm('R',vfxPoint(B,...R),mvQeuler(...hand),authored?hand:null);
 if(!dead)for(let k of ['L','R'])leg(k,feet[k],k==='L'?-8:8);
}

const viewer={J:joints,jidx:Object.fromEntries(joints.map((j,i)=>[j.n,i])),W:[],pose:joints.map(()=>({r:[0,0,0],t:[0,0,0],w:0})),_fk(){for(let i=0;i<joints.length;i++){const j=joints[i],p=this.pose[i],m=mvTRS(j.t.map((x,k)=>x+p.t[k]),mvQeuler(...p.r));this.W[i]=j.p?mvMul(this.W[this.jidx[j.p]],m):m;}}};
return {data,meta:MODELS[H].meta,parts,joints,viewer,poseAt(name,t,rank,index=1){clip=name;star=rank;attackIndex=index;pose(t);return viewer.W;},duration(c){clip=c;return D()},fire(c,index){clip=c;attackIndex=index;return release()}};
}
