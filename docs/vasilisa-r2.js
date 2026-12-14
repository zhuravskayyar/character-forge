/* VASILISA_NATIVE_R2 — reconstructed Recovery R1; single-target Lina / Underlords. */
;(function installVasilisa(){
'use strict';
const H='vasilisa';if(MODELS[H])return;
const joints=[],parts=[],baseEuler={},all=[1,3],first=[1,1],high=[2,3],last=[3,3];
const ink='#391622',wine='#691d2b',red='#a82e30',scarlet='#d24b37',gold='#bb7835',bright='#f5cb70',ivory='#fff1cc',skin='#f4bc98',shadow='#d69175',hair='#7d3a25',lightHair='#bc6940',ember='#ff6b25',hot='#fff3b1',deep='#b82b12';
const C=x=>Math.max(0,Math.min(1,x)),S=x=>{x=C(x);return x*x*(3-2*x)},pi=Math.PI,mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),curve=(f,n=16)=>Array.from({length:n+1},(_,i)=>f(i/n));
function J(n,p,t){const br=[0,0,0];joints.push({n,p,t,q:[0,0,0,1],br});baseEuler[n]=br}
function B(j,c,s,col,st=all,em=0){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em,form:'box'})}
function band(j,y,rx,rz,h,col,st=all,z=0,n=9){for(let i=0;i<n;i++){let f=(i+.5)*2/n-1;B(j,[rx*f,y,z],[2*rx/n+.002,h,2*rz*Math.sqrt(Math.max(.05,1-f*f))],typeof col==='function'?col(f):col,st)}}
function gem(j,x,y,z,w,h,st=all){for(let i=-2;i<=2;i++){let u=1-Math.abs(i)*.27;B(j,[x,y+i*h/5,z],[w*u,h/5+.002,.035],gold,st);B(j,[x,y+i*h/5,z+.024],[w*u*.68,h/5,.019],ember,st,.48)}}
J('Root',null,[0,0,0]);J('Hips','Root',[0,.89,0]);J('Body','Hips',[0,.05,0]);J('Skirt','Hips',[0,.06,0]);J('Head','Body',[0,.59,0]);J('Eyes','Head',[0,.23,0]);
for(let r=1;r<=3;r++){const st=[r,r],col=[null,wine,red,ink][r],side=[null,red,wine,red][r];
 for(let i=0;i<11;i++){let u=i/10,y=.035+.045*i,rx=.153+.071*Math.sin(u*pi*.8),rz=.116+.049*Math.sin(u*pi);band('Body',y,rx,rz,.048,f=>Math.abs(f)>.56?side:col,st);for(let d of [-1,1])B('Body',[d*(.067+.065*u),y,rz*.94+.009],[.025,.049,.026],r===1?ivory:gold,st)}
 const L=[0,.53,.70,.79][r],N=[0,9,12,14][r];for(let i=0;i<N;i++){let u=(i+.5)/N,y=-u*L,rx=.184+u*(.12+r*.043),rz=.18+.115*u,h=L/N+.002;band('Skirt',y,rx,rz,h,f=>i===N-1?bright:Math.abs(f)<.20?scarlet:Math.abs(f)>.65?side:col,st);for(let d of [-1,1]){B('Skirt',[d*(.046+.055*u),y,rz+.008],[.022,h,.025],gold,st);if(r>1)B('Skirt',[d*(.132+.15*u),y,rz*.70],[.054,h,.044],i>N-3?bright:red,st)}}
 B('Body',[0,.056,0],[.345,.075,.29],r===1?red:gold,st);gem('Body',0,.055,.16,.095,.082,st);
 for(let d of [-1,1])for(let i=0;i<5;i++){let u=i/4;B('Skirt',[d*(.09+.12*u),-.13-u*.31,.205+u*.06],[.032,.04,.025],i===2?bright:gold,st)}
}
B('Body',[0,.525,0],[.15,.16,.14],skin);B('Body',[0,.459,.13],[.15,.085,.043],skin);gem('Body',0,.38,.187,.075,.11);
for(let i=0;i<12;i++){let y=.025+i*.039,u=i/11,rx=.104+.148*Math.sin(pi*u*.91),rz=.132+.127*Math.sin(pi*u*.89);band('Head',y,rx,rz,.041,f=>Math.abs(f)>.64?shadow:skin,all,.005)}
B('Head',[0,.16,.248],[.043,.048,.045],shadow);B('Head',[0,.093,.239],[.084,.019,.025],'#943a39');B('Head',[0,.081,.246],[.053,.012,.014],'#df8070');
for(let d of [-1,1]){B('Eyes',[d*.104,0,.255],[.098,.068,.025],ivory);B('Eyes',[d*.103,0,.272],[.058,.067,.017],'#9c5729');B('Eyes',[d*.103,.002,.283],[.029,.044,.009],ink);B('Eyes',[d*.09,.016,.29],[.016,.016,.007],ivory);B('Eyes',[d*.104,.038,.267],[.106,.02,.026],hair);B('Head',[d*.105,.305,.247],[.093,.021,.022],hair);B('Head',[d*.167,.15,.235],[.058,.027,.016],'#e79b82');
 for(let i=0;i<8;i++){let u=i/7,x=.21+.034*Math.sin(u*pi),y=.08+.40*u;B('Head',[d*x,y,-.035],[.092,.075,.31],hair);B('Head',[d*(x+.024),y,.055],[.052,.076,.17],lightHair);B('Head',[d*(.022+.19*u),.47-.108*u+(d>0?.025:0),.205-.028*u],[.073,.092,.095],i%2?hair:lightHair)}
 B('Head',[d*.246,.14,.045],[.051,.095,.077],skin);B('Head',[d*.252,.086,.092],[.038,.052,.04],gold,high);B('Head',[d*.254,.043,.095],[.029,.05,.028],ivory,last);
}
for(let i=0;i<9;i++){let u=(i-4)/4,k=Math.sqrt(1-.72*u*u);B('Head',[u*.24,.28,-.126*k],[.055,.43*k,.25*k],hair);B('Head',[u*.24,.435+.046*k,-.015],[.055,.115,.39*k],i%2?hair:lightHair)}
// Anchor braid forward of shoulder; bounded delayed motion.
for(let i=0;i<9;i++){const n='Braid'+i;J(n,i?'Braid'+(i-1):'Head',i?[.004,-.091,.005]:[.222,.055,.19]);let w=.105-.005*i;for(let d of [-1,1]){B(n,[d*w*.19,-.045,.012],[w*.73,.104,w*.78],hair);B(n,[d*w*.24,-.028,d*.012+.045],[w*.51,.056,.033],lightHair)}if(i===7)B(n,[0,-.071,.018],[w*.95,.026,w*.82],gold);if(i===8)B(n,[0,-.065,.024],[.057,.091,.064],red)}
for(let r=1;r<=3;r++){const st=[r,r];for(let i=-5;i<=5;i++){let u=i/5;B('Head',[u*.237,.417+.025*(1-u*u),.239*Math.sqrt(1-.75*u*u)],[.049,r===1?.036:.069,.041],r===1?red:gold,st);if(r>1){let h=(r===3?.24:.12)*(1-.68*Math.abs(u));for(let k=0;k<Math.ceil(h/.035);k++)B('Head',[u*.237,.461+.031*k,.234*Math.sqrt(1-.75*u*u)],[.039*(1-k/(h/.035+2)),.037,.039],k%2?bright:gold,st);if(i%2===0)gem('Head',u*.236,.45,.25*Math.sqrt(1-.75*u*u),.038,.045,st)}}}
for(let d of [-1,1]){const k=d<0?'L':'R';J(k+'Arm','Body',[d*.243,.443,0]);J(k+'Fore',k+'Arm',[0,-.253,0]);J(k+'Hand',k+'Fore',[0,-.23,0]);J(k+'Palm',k+'Hand',[0,-.075,.026]);
 for(let i=0;i<6;i++){let u=(i+.5)/6;band(k+'Arm',-.25*u,.082-.013*u,.083-.012*u,.045,i===0?scarlet:red);band(k+'Fore',-.23*u,.069-.013*u,.067-.011*u,.041,i>3?gold:wine)}
 B(k+'Arm',[d*.023,-.01,0],[.20,.12,.20],gold,high);B(k+'Arm',[d*.054,.008,0],[.17,.085,.24],bright,last);B(k+'Hand',[0,-.045,0],[.111,.128,.10],skin);B(k+'Hand',[-d*.055,-.015,.022],[.044,.063,.045],shadow);
 for(let i=0;i<3;i++)B(k+'Hand',[d*(i-1)*.025,-.103,.015],[.024,.042,.063],skin);
 J(k+'Thigh','Hips',[d*.124,0,0]);J(k+'Shin',k+'Thigh',[0,-.38,0]);J(k+'Foot',k+'Shin',[0,-.38,0]);B(k+'Thigh',[0,-.19,0],[.155,.39,.166],ink);B(k+'Shin',[0,-.18,0],[.15,.37,.155],wine);B(k+'Shin',[0,-.25,.04],[.154,.06,.10],gold);B(k+'Foot',[0,-.085,.067],[.177,.09,.28],ink);B(k+'Foot',[0,-.023,.048],[.173,.06,.23],red);
 J('Cape'+k,'Body',[d*.147,.43,-.15]);for(let i=0;i<12;i++){let u=i/11,y=-.078*i,z=-.03-.16*u-.14*u*u;B('Cape'+k,[d*(.06+.10*u),y,z],[.26+.14*u,.081,.084],i===11?gold:wine,high);B('Cape'+k,[d*(.178+.16*u),y,z],[.05,.082,.09],bright,last);if(i>6)B('Cape'+k,[d*(.18+.16*u),y-.01,z-.03],[.083,.095,.034],scarlet,last,.11)}
 J('Train'+k,'Cape'+k,[d*.16,-.84,-.30]);for(let i=0;i<5;i++){let u=i/4;B('Train'+k,[d*.06*u,-.015-.018*i,-.058*i],[.29+.09*u,.063,.063],i===4?gold:red,last)}
}
J('Doll','Hips',[-.22,-.045,.16]);B('Doll',[0,-.04,0],[.105,.12,.08],ivory,first);B('Doll',[0,.055,0],[.079,.077,.072],skin,first);B('Doll',[0,.095,0],[.09,.043,.08],red,first);B('Doll',[0,-.02,.049],[.084,.022,.021],red,first);
const lengths={idle:3.2,walk:1.04,attack:1.45,cast:6.25,hit:1.05,stun:1.5,knock:1.1,jump:1.2,victory:2.9,death:2};
const data={name:'Василіса Прекрасна',no:37,price:3,role:'ranged',class:'Шаман / Чаклун',origin:'Царський двір',hp:[650,1170,2106],atk:[50,90,162],range:4,as:.85,move:1.75,mana:100,colors:[wine,red,gold,ember,ivory],q:'Удар Жар-птиці',qt:'Одна ціль: 600 / 800 / 1500 магічної шкоди; горіння 5 секунд.',p:'—',pt:'Окрема пасивна здібність не передбачена.',e2:'800 магічної шкоди.',e3:'1500 магічної шкоди.',notes:'R2 · QA preview. Поза Q числові характеристики попередні; burn DPS не затверджено.'};
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'0.2.0-r2',name:data.name,archetype:'Lina (Underlords)',deathEffect:'voxel_fracture_v1',skills:{q:{id:'laguna_blade',damage:[600,800,1500],burnSeconds:5,targetCount:1,damageType:'magic'}}}};
const dist=()=>training.preset==='custom'?Math.max(1.3,training.distance):training.preset==='near'?1.65:training.preset==='far'?6.2:3.4;
const variant=()=>((attackIndex||0)%3+3)%3,release=.55,impact=.91,qRelease=.80,qImpact=1.12;
const phase=(t,a,b,c,d)=>S((t-a)/(b-a))*(1-S((t-c)/(d-c)));
function pose(t,initial=false,A=clip){if(initial)A='idle';const I=viewer.jidx,P=viewer.pose,u=C(t/(lengths[A]||3.2)),a=u*2*pi,s=Math.sin(a),v=variant(),walk=A==='walk',attack=A==='attack',cast=A==='cast';
 const wind=attack?phase(t,.02,.30,.34,.55):0,drive=attack?phase(t,.30,.55,.63,1.22):0,charge=cast?phase(t,.02,.59,.63,.89):0,fire=cast?phase(t,.54,.8,1.00,1.65):0,hit=A==='hit'||A==='knock'?phase(t,0,.20,.27,.87):0,leap=A==='jump'?Math.sin(pi*C((t-.18)/.78)):0,fall=A==='death'?S(t/.55):0,win=A==='victory'?phase(t,.10,.65,1.75,2.7):0,stun=A==='stun'?1:0;
 for(const p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}const R=(n,x,y=0,z=0)=>P[I[n]].r=[x,y,z];const T=(n,x,y,z)=>P[I[n]].t=[x,y,z];let side=v===1?-1:1,twist=(v===2?6:side*21)*wind-(v===2?4:side*23)*drive+12*charge-9*fire+3*s;
 T('Root',0,.44*leap,A==='knock'?-.40*hit:0);let sink=.012+.06*wind+.045*drive+.05*charge+.065*hit+.12*fall;T('Hips',0,-sink,.06*drive-.06*wind);R('Body',2*s+5*walk-10*wind+14*drive-9*charge+15*fire-15*hit+36*fall+9*stun,twist,-side*5*drive+18*fall+7*stun*s);R('Head',-4*wind-7*fire+7*hit+12*stun,-.68*twist,2*s);
 R('Skirt',walk?3*Math.sin(2*a):-4*fire,twist*.18);if(Math.abs(s)>.995&&!attack&&!cast)T('Eyes',0,-.027,-.03);
 for(let i=0;i<9;i++){let lag=(i+1)*.025,bill=attack?phase(t,.28+lag,.55+lag,.64+lag,1.22+lag):cast?phase(t,.5+lag,.80+lag,1.1+lag,1.85+lag):0;R('Braid'+i,(i===0?-8:0)-1.4*Math.sin(a-i*.52)-1.6*bill,1.1*s,1.3*Math.sin(a-i*.4)+(i===0?-5:.8)*bill)}
 for(let d of [-1,1]){let k=d<0?'L':'R',active=v===2||d===side;let w=active?wind:wind*.18,b=active?drive:drive*.12;
 let pitch=-8+(walk?d*19*s:0)+(v===1?8:19)*w-(v===2?70:v===1?78:94)*b-62*charge-91*fire-22*win-18*hit+10*stun;
 R(k+'Arm',pitch,d*(9*w-(v===1?26:12)*b+12*charge),d*(10+20*w+(v===1?27:9)*b+12*charge+12*fire));R(k+'Fore',-7-48*w-(v===2?35:18)*b-43*charge+8*fire-32*win,0,d*4*w);R(k+'Hand',-12*b+18*fire,0,d*7*b);
 // Two-link sagittal solve: foot centre remains .13 above floor at plant.
 let step=walk?d*.13*s:0,lift=walk?.075*Math.max(0,d*Math.cos(a))**2:0,dy=.76-sink-lift,z=step-(.06*drive-.06*wind),knee=Math.acos(C(Math.hypot(dy,z)/.76))*180/pi,hip=-Math.atan2(z,dy)*180/pi-knee;R(k+'Thigh',hip);R(k+'Shin',2*knee);R(k+'Foot',-hip-2*knee);
 R('Cape'+k,3+3*Math.sin(a+d*.5)+9*drive+13*fire+10*leap,d*4*fire,d*(3+4*fire));R('Train'+k,4*Math.sin(a-d*.4)+6*drive,0,d*2*s)}
 R('Doll',3*s+8*drive,0,4*Math.sin(a+.7));viewer._fk(0);
}
let cache=new Map(),cacheViewer=null;function socketAt(A,t,k){if(cacheViewer!==viewer){cache.clear();cacheViewer=viewer}const key=[star,variant(),dist(),A,t,k].join('/');if(cache.has(key))return cache.get(key).slice();let W=viewer.W,P=viewer.pose;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(t,false,A);let p=vfxPoint(viewer.W[viewer.jidx[k+'Palm']],0,0,0);if(cache.size>40)cache.clear();cache.set(key,p);return p.slice()}finally{viewer.W=W;viewer.pose=P}}
const target=()=>[0,1.05,dist()-.16],valid=()=>training.enabled&&dist()<=data.range;
function flight(t){let v=variant(),p=v===2?mix(socketAt('attack',release,'L'),socketAt('attack',release,'R'),.5):socketAt('attack',release,v===1?'L':'R'),end=[0,1.05,Math.min(data.range,dist()-.16)],u=C((t-release)/(impact-release)),arc=k=>{let q=mix(p,end,k),h=Math.sin(pi*k);q[0]+=h*[.20,-.35,0][v];q[1]+=h*[.18,.24,.49][v];return q};return {u,arc,p:arc(u),end}}
function events(){if(!valid())return [];if(clip==='attack')return [{type:'damage',time:impact,amount:data.atk[star-1],target:0,point:target()}];if(clip==='cast')return [{type:'damage',time:qImpact,amount:[600,800,1500][star-1],target:0,point:target()},{type:'burn',time:qImpact,end:qImpact+5,target:0,point:target()}];return []}
function paint(f){const t=f.t,r=f.star,power=1+.14*(r-1),small=f.small;let count=0,max=small?26:48;
 const G=(p,s,c,a,sm=false)=>{if(p&&a>.005&&count<max){count++;f.glow(p,s,c,a,sm)}},R=(p,w,c,a,sm=false)=>{if(p&&a>.005&&count<max){count++;f.ribbon(p,w,c,a,sm)}};
 if(f.clip==='attack'){
 const v=variant(),k=phase(t,.06,.33,.41,release);for(const hand of v===2?['L','R']:[v===1?'L':'R']){let p=f.joint(hand+'Palm',0,0,0);if(p&&k>.02){G(p,.25*power,ember,.62*k);G(p,.08*power,hot,k);R(curve(u=>[p[0]+.14*Math.sin(6*u+t*11)*(1-u),p[1]+.17*Math.cos(6*u+t*11)*(1-u),p[2]-.22*(1-u)]),.034,bright,k)}}
 if(t>=release&&t<impact){let q=flight(t),trail=curve(u=>q.arc(Math.max(0,q.u-u*.58)));R(trail,.15*power,deep,.70);R(trail,.09*power,ember,.94);R(trail,.031*power,hot,.97);G(q.p,.13*power,hot,.95);G(q.p,.32*power,ember,.52);for(let i=0;i<(small?3:6);i++){let p=q.arc(Math.max(0,q.u-i*.08));p[0]+=.05*Math.sin(i*2.4+t*19);G(p,.04*power,bright,.65)}}
 let age=t-impact;if(valid()&&age>=0&&age<.40){let fade=1-S(age/.40),p=target();G(p,.35*power,ember,fade);G(p,.14*power,hot,fade);for(let i=0;i<(small?4:8);i++){let a=i*2.39996;R([p,[p[0]+Math.cos(a)*age*.8,p[1]+age*1.1,p[2]+Math.sin(a)*age*.8]],.025,bright,fade)}}
 }else if(f.clip==='cast'){
 let k=phase(t,.04,.60,.65,qRelease);if(k>.01){for(let side of ['L','R']){let p=f.joint(side+'Palm',0,0,0);if(!p)continue;G(p,.31*power,ember,.65*k);G(p,.09*power,hot,k);for(let j=0;j<2;j++)R(curve(u=>[p[0]+.20*(1-u)*Math.cos(8*u+t*11+j*pi),p[1]+.20*(1-u)*Math.sin(8*u+t*11+j*pi),p[2]-.25*(1-u)]),.034,bright,k)}}
 if(t>=qRelease&&t<qImpact+.17){let a=mix(socketAt('cast',qRelease,'L'),socketAt('cast',qRelease,'R'),.5),b=[0,1.05,Math.min(data.range,dist()-.16)],u=C((t-qRelease)/(qImpact-qRelease)),fade=1-S((t-qImpact)/.17),mid=mix(a,b,u),span=.28+.13*r,flap=.72+.28*Math.sin(u*pi);
  const path=curve(v=>{let p=mix(a,mid,v);p[1]+=.15*Math.sin(pi*v);return p});R(path,.21*power,deep,.70*fade);R(path,.13*power,ember,.92*fade);R(path,.042*power,hot,fade);G(mid,.29*power,hot,.84*fade);
  for(let d of [-1,1])for(let i=0;i<(small?3:4+r);i++){let p=curve(v=>[mid[0]+d*span*(.14+i*.11+v*.80)*Math.sin(v*pi*.68),mid[1]+span*flap*(.70*Math.sin(pi*v)-i*.09*v),mid[2]-.16-v*(.28+i*.08)]);R(p,(i===0?.077:.047)*power,i===0?hot:i%2?bright:ember,.90*fade)}
  for(let i=-1;i<=1;i++)R(curve(v=>[mid[0]+i*.16*v,mid[1]-.14*v+.07*Math.sin(v*pi*2),mid[2]-.12-v*.72]),.043*power,i===0?hot:ember,.85*fade);
  G([mid[0],mid[1]+.09,mid[2]+.12],.095*power,hot,fade);
 }
 const age=t-qImpact;if(valid()&&age>=0&&age<5){let p=target(),fade=Math.min(1,(5-age)/.22),n=small?5:7;if(age<.4){G(p,.70*power,ember,(1-age/.4)*.85);G(p,.24*power,hot,1-age/.4)}for(let i=0;i<n;i++){let a=i*2.39996+age*.6,k=(age*.8+i*.19)%1;R(curve(u=>[p[0]+(.20-.11*u)*Math.cos(a+u*1.5),.12+u*(.62+k*.65),p[2]+(.20-.11*u)*Math.sin(a+u*1.5)]),.05*power,i%2?bright:ember,fade*.66)}G([p[0],.48,p[2]],.42*power,ember,.24*fade);
 if(age>.12)for(let i=0;i<(small?2:4);i++){let k=(age*.53+i*.27)%1;G([p[0]+.12*Math.sin(i*2.4+age),.9+k*.87,p[2]-.02],.22+.15*k,'#59403c',.19*(1-k)*fade,true)}
 }
 }else if(f.clip==='hit'){let a=phase(t,.02,.13,.16,.45),p=f.joint('Body',0,.25,.16);if(p)G(p,.21,ember,a*.40)}
}
window.forgeVfxV2.register(H,paint);window.forgeVfxV2.replace(H,paint);
// Existing native procedural molten/sun shader variants, not a new uncompiled GLSL program.
if(window.forgeSignatures){const old=window.forgeSignatures.paint;window.forgeSignatures.paint=function(f,commands,budget){if(f.id!==H)return old.call(this,f,commands,budget);for(const o of commands){if(!o.smoke)o.signature=f.clip==='cast'?10:1}}}
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H)return pose(0,true);return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?(lengths[clip]||lengths.idle):prevD()};const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H||clip==='death')return prevScene();let out=[];if(training.enabled&&['attack','cast','hit'].includes(clip)){const z=dist(),hp=Math.max(0,2000-events().filter(e=>e.type==='damage'&&e.time<=clock).reduce((a,e)=>a+e.amount,0));const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});box([0,.055,z],[.42,.11,.44],'#394550');box([0,.44,z],[.13,.68,.15],'#766650');box([0,.92,z],[.40,.53,.30],'#a98060');box([0,1.32,z],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([d*.30,.92,z],[.18,.39,.22],'#9e7659');box([0,1.58,z],[.48,.06,.065],'#182028');if(hp>0)box([-.22+.22*hp/2000,1.58,z+.04],[.44*hp/2000,.035,.027],'#63bd80')}return window.forgePhysicalScene(out)};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();let e=events()[0];return training.contact=e?{type:'hit',time:e.time,point:e.point,preview:true}:null};
const oldSync=syncTraining;syncTraining=function(){if(id!==H)return oldSync();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled;let e=events(),b=e.find(e=>e.type==='burn');el.textContent=!valid()?'ПОЗА ДАЛЬНІСТЮ':b&&clock>=b.time&&clock<b.end?'ГОРІННЯ · '+(b.end-clock).toFixed(1)+' с':e[0]&&clock>=e[0].time?'ВЛУЧАННЯ · '+e[0].amount:'ЦІЛЬ · '+z.toFixed(1)+' u';el.style.color=bright;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){const rect=$('#viewport').getBoundingClientRect(),fight=training.enabled&&['attack','cast','hit'].includes(clip);viewer.target=[0,1.12,fight?Math.min(dist(),4)*.43:0];viewer.dist=(fight?7.2:4.7)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();const el=document.querySelector('[data-id="vasilisa"] .avatar');if(el)el.textContent='ВП'};const opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.vasilisaQA={version:'R2',model:MODELS[H],pose,events,flight,paint,duration:()=>lengths[clip]||lengths.idle,variant,base:'c3769deb2756adfbacbd853ef136b4ebf7032741',socketAt};
renderCatalog();if(typeof URLSearchParams!=='undefined'&&new URLSearchParams(location.search).get('hero')===H)load(H);
})();
