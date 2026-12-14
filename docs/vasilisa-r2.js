/* VASILISA_NATIVE_R9 — Model Lab geometry, animation and VFX; legacy file path for compatibility. */
;(function installVasilisa(){
'use strict';
const H='vasilisa';if(MODELS[H])return;
/* Vasilisa R9: deterministic procedural voxel model, articulated animation and FX.
   Standalone Model Lab source. Joint and part records follow Character Forge R2 schema. */
const Vasilisa=(()=>{
const pi=Math.PI, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, pulse=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c))),lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u), seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const palette={skin:'#edbb9a',shade:'#c98c71',light:'#ffcfab',hair:'#2b2023',copper:'#533331',darkHair:'#19161e',wine:'#671c2a',red:'#a72b39',silk:'#cd4145',ink:'#173b3e',gold:'#d49a3e',shine:'#ffdf87',cream:'#f2dfbe',creamShade:'#cfb48c',pearl:'#fff0d6',fire:'#ff7625',white:'#fff2bd',deep:'#b62b12'};
const P=palette,joints=[],parts=[],baseEuler={};
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0]}
function B(j,c,s,col,st=[1,3],em=0,material='cloth'){parts.push({n:j+'_'+parts.length,j,c,s,col,st,em,material,form:'box'})}
// Greedy x-runs inside each voxel slice. Flush facial pigmentation, no overlay boxes.
function voxel(j,step,origin,dim,fn,st=[1,3]){for(let y=0;y<dim[1];y++)for(let z=0;z<dim[2];z++){let start=0,prev=null;for(let x=0;x<=dim[0];x++){let q=x<dim[0]?fn(x,y,z):null;let key=q?JSON.stringify(q):null;if(key!==prev){if(prev){let [c,e,m]=JSON.parse(prev); B(j,[origin[0]+(start+x-1)*step/2,origin[1]+y*step,origin[2]+z*step],[(x-start)*step,step,step],c,st,e||0,m||'cloth')}start=x;prev=key}}}}
function section(j,y,rx,rz,h,col,st,material='cloth',z0=0){const n=13;for(let i=0;i<n;i++){let f=(i+.5)*2/n-1;B(j,[rx*f,y,z0],[2*rx/n,h,2*rz*Math.sqrt(Math.max(.04,1-f*f))],typeof col==='function'?col(f):col,st,0,material)}}
function emblem(j,x,y,z,sz,st){for(let i=-2;i<=2;i++){let w=sz*(1-.24*Math.abs(i));B(j,[x,y+i*sz/5,z],[w,sz/5,.016],P.gold,st,0,'metal');if(i!==-2&&i!==2)B(j,[x,y+i*sz/5,z+.013],[w*.58,sz/5,.012],P.fire,st,.22,'gem')}}
J('Root',null,[0,0,0]);J('Hips','Root',[0,.91,0]);J('Body','Hips',[0,.035,0]);J('Skirt','Hips',[0,.025,0]);J('Head','Body',[0,.60,0]);J('Eyes','Head',[0,0,0]);
// R9: planar sculpt, with separately occupied hair volume on the same lattice.
const N=[19,20,19],hstep=.027,ho=[-.243,.015,-.243];
const widths=[3,4,5,6,6,7,7,7,7,7,7,7,7,7,7,7,6,5,4,0];
const fronts=[11,12,13,14,15,16,16,16,16,15,15,15,16,16,16,15,14,13,11,0];
function headShape(x,y,z){
 if(x<0||x>=19||y<0||y>=19||z<0||z>=19)return false;
 const a=Math.abs(x-9),w=widths[y];if(a>w)return false;
 let f=fronts[y]-(a>=w?2:a>=w-1?1:0);
 if(a<=1&&y>=7&&y<=11)f+=y===8||y===9?2:1;
 if(a>=2&&a<=5&&y>=10&&y<=11)f-=1;
 if(y===5&&a<=2)f+=1;
 const back=(y<3?6:y>15?4:3)+(a>=w?2:a>=w-1?1:0);
 return z>=back&&z<=f;
}
function hairShape(x,y,z){
 const a=Math.abs(x-9);
 if(a>8||y<4||y>19||z<1||z>17)return false;
 const cap=y>=15&&a<= (y===19?5:y===18?7:8)&&z>=2+(a===8?1:0)&&z<= (y>=18?13:15);
 const back=y>=6&&y<=18&&a<=(y===6?5:y===7?7:8)&&z<= (a>=7?9:6)&&z>= (a>=7?3:1);
 const side=y>=7&&y<=15&&a>=6&&z>=5&&z<=(y<=9?12:14);
 // Forehead fringe stays below the crown, with sculpted temple locks.
 const fringe=y>=13&&y<=15&&z>=14&&z<=(y===15?15:17)&&((x<=8&&y>=13+Math.floor(x/4)&&a<=7)||(x>=12&&y>=14&&a<=7));
 return cap||back||side||fringe;
}
const solid=(x,y,z)=>headShape(x,y,z)||hairShape(x,y,z);
voxel('Head',hstep,ho,N,(x,y,z)=>{
 if(!solid(x,y,z))return null;
 if([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].every(d=>solid(x+d[0],y+d[1],z+d[2])))return null;
 const a=Math.abs(x-9),hair=hairShape(x,y,z),front=!solid(x,y,z+1);
 if(hair){const streak=(x+Math.floor(y/3)+Math.floor(z/4))%6;return[streak===0?'#70473c':streak===1?P.copper:streak===4?P.darkHair:P.hair,0,'hair']}
 let c=P.skin;
 if(front){
  if(y===12&&a>=2&&a<=5)c=a===5?'#79493a':'#55322e';
  if(y===11&&a>=2&&a<=5)c='#39262a';
  if(y===10&&a>=2&&a<=5)c=a===2?'#f8e1cd':a===3?'#ae713e':a===4?'#302127':'#704137';
  if(y>=7&&y<=10&&a<=1)c=y===8?P.light:y===7?P.shade:P.skin;
  if(y===8&&a>=4&&a<=5)c='#e7a28d';
  if(y===6&&a<=1)c='#b97c68';
  if(y===5&&a<=2)c=a===0?'#a8494b':'#c5746b';
  if(y===4&&a<=1)c=P.light;
 }else if(a>=6)c='#d39a80';
 return[c,0,'skin'];
});
// R9: palette-first dress, gold floral embroidery embedded into the textile.
const motif=['000040000','000444000','000454000','020040020','022040220','002242200','000444000','000040000','020040020','022040220','002242200','000040000','000040000'];
const flower=(x,y)=>(motif[y]||'')[x]||'0';
function woven(j,y,rx,rz,h,n,col,face,st){for(let i=0;i<n;i++){
 let f=(i+.5)*2/n-1,x=rx*f,w=2*rx/n,d=rz*Math.sqrt(Math.max(.04,1-f*f)),t=Math.min(.012,d*.4);
 let c=col(f,i),cf=face(f,i,1)||c,cb=face(f,i,-1)||c,df=cf!==c?t:0,db=cb!==c?t:0;
 // Do not allocate a separate surface if its pigment matches the structural textile.
 B(j,[x,y,(db-df)/2],[w,h,2*d-df-db],c,st);
 if(df)B(j,[x,y,d-df/2],[w,h,df],cf,st);
 if(db)B(j,[x,y,-d+db/2],[w,h,db],cb,st);
}}
for(let r=1;r<=3;r++){const st=[r,r],main=r===1?P.red:P.wine,panel=r===1?P.wine:P.red;
 for(let i=0;i<13;i++){let u=i/12,y=.025+.040*i,rx=.145+.053*Math.sin(pi*u*.85),rz=.116+.031*Math.sin(pi*u);woven('Body',y,rx,rz,.040,13,f=>Math.abs(f)>.68?panel:main,(f,k,side)=>{const a=Math.abs(f);if(i===0)return P.gold;if(a>.30&&a<.47&&i>2&&i%3!==0)return P.gold;return null},st)}
 let L=[.69,.75,.80][r-1],n=[20,22,24][r-1];
 for(let i=0;i<n;i++){let u=(i+.5)/n,y=-L*u,rx=.158+[.142,.218,.281][r-1]*u**1.18,rz=.137+[.130,.155,.184][r-1]*u;
  woven('Skirt',y,rx,rz,L/n,21,f=>Math.abs(f)>.78?P.wine:main,(f,k,side)=>{
   const a=Math.abs(f),front=side===1,inner=front&&r>1&&a<.24;
   if(i>=n-2)return i===n-1?(k%3===0?P.shine:P.gold):P.gold;
   if(front&&r>1&&a>=.24&&a<.34)return P.shine;
   if(inner){let x=Math.round((f+.24)/.48*8),yy=Math.floor(i/n*13);return flower(x,yy)!=='0'?P.gold:P.ink}
   if(r===1&&i<n*.30)return null;
   let xx=Math.round((a-(front?.55:.49))*19+4),yy=Math.min(12,Math.floor(i/n*13)),m=flower(xx,yy);
   if(m==='4')return P.gold;if(m==='5')return P.silk;if(m==='2')return i%3===0?P.shine:P.gold;
   if(a>.86&&a<.96&&r>1)return P.gold;return a>.70?P.wine:(r>1?P.red:main);
  },st);
 }
 section('Body',.056,.174,.144,.055,P.gold,st,'metal');emblem('Body',0,.055,.15,.073,st);
 for(let d of [-1,1])for(let i=0;i<4;i++){let x=d*(.061+i*.029),y=.055,z=.142*Math.sqrt(1-(x/.18)**2)+.008;B('Body',[x,y,z],[.019,.024,.016],i%2?P.shine:P.wine,st,0,'metal')}
 for(let row=0;row<r;row++)for(let i=-5;i<=5;i++){let u=i/5,x=u*(.115+row*.014),y=.425-row*.038+.044*u*u,z=.148*Math.sqrt(1-.48*u*u)+.007;B('Body',[x,y,z],[.022,.022,.021],i%2?P.gold:P.shine,st,0,'metal')}
 // Headband and distinct stepped fan-shaped crowns with ruby enamel.
 for(let i=-7;i<=7;i++){let u=i/7,x=u*.205,z=.197*Math.sqrt(1-.68*u*u),y=.423-.025*Math.abs(u);
  B('Head',[x,y,z],[.029,.041,.028],P.wine,st);
  B('Head',[x,y+.018,z+.005],[.029,.013,.024],P.gold,st,0,'metal');
  if(i%2===0)B('Head',[x,y-.003,z+.017],[.015,.014,.010],P.shine,st,0,'metal');
 }
 if(r>1){let height=r===2?7:10,step=.027;
  for(let yy=0;yy<height;yy++)for(let xx=-7;xx<=7;xx++){let a=Math.abs(xx),top=Math.round((height-1)*(1-.72*a/7)+.75*Math.cos(a*1.6));if(yy>top)continue;
   let edge=yy===top||yy===0||a===7||yy===top-1&&a%2===0,diamond=Math.abs(a-3)+Math.abs(yy-3),c=edge?P.shine:diamond===2?P.gold:diamond<2?P.red:yy%2===0?P.wine:P.gold;
   if(!edge&&a>1&&yy>1&&diamond===3)continue;
   let u=xx/7,z=.194*Math.sqrt(1-.70*u*u)-.007*yy;
   B('Head',[xx*step,.45+yy*step,z],[step,step,.031],c,st,0,edge||c===P.gold?'metal':'cloth');
  }
  emblem('Head',0,.45+(height-3)*step,.205-(height-3)*.007,.082,st);
  for(let d of [-1,1])for(let k=0;k<(r===2?2:3);k++){let x=d*(.194-k*.031),z=.141+k*.018,len=3-k;
   for(let j=0;j<len;j++)B('Head',[x,.392-j*.029,z],[.016,.025,.016],P.gold,st,0,'metal');
   B('Head',[x,.392-len*.029,z],[.027,.030,.025],P.pearl,st,0,'gem');
  }
 }
}
for(let d of [-1,1]){B('Head',[d*.185,.247,.017],[.038,.075,.047],P.skin,[1,3],0,'skin');B('Head',[d*.189,.206,.038],[.043,.056,.031],P.gold,[1,3],0,'metal');B('Head',[d*.189,.206,.057],[.023,.031,.011],P.red,[1,3],0,'gem');B('Head',[d*.189,.167,.043],[.022,.023,.022],P.pearl,[2,3],0,'gem')}
B('Body',[0,.528,0],[.126,.15,.128],P.skin,[1,3],0,'skin');
// Three-strand sculpted braid. The anchor stays inside the rear hair cap;
// chain routes behind the shoulder and cape, not through the face or chest.
for(let i=0;i<9;i++){let n='Braid'+i;J(n,i?'Braid'+(i-1):'Head',i?[i<4?.026:0,-.077,i<4?-.036:-.012]:[.126,.193,-.170]);let w=.124-.006*i;
 B(n,[0,-.034,0],[w*.73,.079,w*.70],P.darkHair,[1,3],0,'hair');
 for(let k=0;k<3;k++){let a=k*2*pi/3+i*1.17;let x=Math.cos(a)*w*.28,z=Math.sin(a)*w*.28;B(n,[x,-.018,z],[w*.53,.043,w*.57],k===0?P.copper:P.hair,[1,3],0,'hair');B(n,[x*.88,-.050,z*.88],[w*.53,.039,w*.55],k===1?P.copper:P.hair,[1,3],0,'hair')}
 if([2,5,7].includes(i))B(n,[0,-.057,0],[w*1.03,.026,w*1.02],P.gold,[1,3],0,'metal');
 if([2,5,8].includes(i))for(let d of [-1,1])for(let k=0;k<4;k++)B(n,[d*(w*.42+k*.014),-.07-k*.028,-.016-k*.013],[.033,.036,.025],k%2?P.red:P.silk,[1,3]);
 if(i===8)B(n,[0,-.064,-.003],[w*.56,.032,w*.51],P.copper,[1,3],0,'hair');
}
// Shoulder pivots enter the bodice; stepped cloth planes replace round sleeve sections.
function sleeve(j,y,rx,rz,h,c,edge,st=[1,3]){
 B(j,[0,y,0],[rx*1.48,h,rz*2],c,st);
 for(let d of [-1,1])B(j,[d*rx*.87,y,0],[rx*.26,h,rz*1.48],edge,st);
}
for(let d of [-1,1]){let k=d<0?'L':'R';J(k+'Arm','Body',[d*.213,.433,0]);J(k+'Fore',k+'Arm',[0,-.244,0]);J(k+'Hand',k+'Fore',[0,-.226,0]);J(k+'Palm',k+'Hand',[0,-.079,.024]);
for(let i=0;i<8;i++){let u=(i+.5)/8,rx=[.073,.089,.092,.084,.076,.070,.065,.060][i],rz=[.070,.083,.086,.080,.072,.066,.062,.060][i];let c=i<2?P.red:i===2?P.gold:i===3?P.wine:P.cream; sleeve(k+'Arm',-.244*u,rx,rz,.244/8,c,i===2?P.shine:i<4?P.wine:P.creamShade)}
for(let i=0;i<7;i++){let u=(i+.5)/7,rx=.055+.035*u**1.8,rz=.058+.033*u**1.8,c=i===6?P.gold:i===5?P.shine:P.cream; sleeve(k+'Fore',-.226*u,rx,rz,.226/7,c,i>=5?P.gold:P.creamShade)}
B(k+'Hand',[0,-.032,0],[.077,.074,.065],P.skin,[1,3],0,'skin');B(k+'Hand',[-d*.039,-.041,.019],[.026,.041,.039],P.shade,[1,3],0,'skin');
for(let i=0;i<3;i++)B(k+'Hand',[(i-1)*.025,-.072,.009],[.024,.027,.049],P.skin,[1,3],0,'skin');
for(let r=2;r<=3;r++){const st=[r,r];for(let i=0;i<3;i++){let u=i/2;B(k+'Arm',[d*(.033+.008*u),-.026-.028*i,-.002],[.123-.013*i,.028,.141-.011*i],i===0?P.shine:i===1?P.red:P.gold,st,0,'metal')}}
J(k+'Thigh','Hips',[d*.106,0,0]);J(k+'Shin',k+'Thigh',[0,-.39,0]);J(k+'Foot',k+'Shin',[0,-.39,0]);// Hidden leg geometry is not drawn through the closed skirt. Rig remains intact for FK/IK.
B(k+'Shin',[0,-.304,0],[.117,.174,.119],P.ink,[1,1]);B(k+'Shin',[0,-.349,0],[.115,.084,.118],P.wine,[2,2]);B(k+'Foot',[0,-.075,.046],[.148,.11,.217],P.red);B(k+'Foot',[0,-.024,.048],[.146,.035,.205],P.gold,[1,3],0,'metal');
J('Cape'+k,'Body',[d*.141,.43,-.184]);J('Train'+k,'Cape'+k,[d*.11,-.50,-.145]);for(let r=2;r<=3;r++){let st=[r,r];for(let i=0;i<14;i++){let u=(i+.5)/14,y=-.50*u,z=-.025-.15*u*u,x=d*(.016+.10*u),wide=.17+.16*u;
 for(let j=0;j<7;j++){let f=(j+.5)/7-.5,xx=x+wide*f,c=j===0||j===6?P.gold:flower(Math.round(j*8/6),Math.floor(i*13/14))!=='0'?P.shine:r===2?P.wine:P.red;B('Cape'+k,[xx,y,z-.025*Math.cos(f*pi)],[wide/7,.50/14,.036],c,st);}
 }
 if(r===3)for(let i=0;i<11;i++){let u=(i+.5)/11,y=-.38*u,x=d*(.03+.16*u),z=-.14*u-.06*u*u,wide=.24+.13*u;
  for(let j=0;j<7;j++){let f=(j+.5)/7-.5,c=j===0||j===6?P.gold:flower(Math.round(j*8/6),Math.floor(i*13/11))!=='0'?P.shine:P.wine;B('Train'+k,[x+wide*f,y,z],[wide/7,.38/11,.035],c,st)}
  if(i>3)for(let j=0;j<3;j++){let q=j/2,xx=x+d*(.05+.09*q),zz=z-.037-.034*q;B('Train'+k,[xx,y+.009*q,zz],[.073-.012*q,.030,.055],j===2?P.shine:j===1?P.gold:P.silk,st,j===2?.06:0,'metal')}
 }
}}
J('Doll','Hips',[-.225,-.065,.105]);B('Doll',[0,-.025,0],[.074,.085,.057],P.white,[1,1]);B('Doll',[0,.038,0],[.051,.051,.049],P.skin,[1,1],0,'skin');B('Doll',[0,.069,0],[.058,.026,.053],P.wine,[1,1]);
const lengths={idle:3.2,walk:1.04,attack:1.45,cast:6.25,hit:1.05,stun:1.5,knock:1.1,jump:1.2,victory:2.9,death:2};
const release=.55,impact=.91,qRelease=.80,qImpact=1.12;

// R7 authored key poses: body XYZ, then right and left shoulder XYZ/elbow/wrist.
const rest=[-8,0,16,-8,0,-8,0,-16,-8,0];
// R9: four flank-driven spell throws. The opposite hand counterbalances, never joins the projectile socket.
const attackHand=v=>v%2===0?'R':'L';
const attackFrames=[
 [[0,0,0,0,...rest],[.16,-5,9,-5,13,0,42,-40,8,-12,0,-25,-17,0],[.34,-8,14,-7,34,-8,63,-79,19,-20,0,-31,-26,0],[.55,5,-4,4,-78,-8,45,-15,-17,-17,0,-32,-25,0],[.72,8,-6,5,-92,-3,52,-9,-26,-10,0,-30,-20,0],[1.02,2,-1,1,-33,0,32,-32,4,-10,0,-22,-12,0],[1.45,0,0,0,...rest]],
 [[0,0,0,0,...rest],[.18,-4,-10,5,-13,0,27,-18,0,13,6,-45,-46,7],[.35,-7,-15,8,-21,0,33,-29,0,32,8,-65,-82,15],[.55,6,4,-4,-15,0,30,-25,0,-77,8,-47,-13,-18],[.74,9,7,-6,-12,0,31,-16,0,-94,4,-52,-8,-24],[1.06,2,2,-2,-10,0,22,-12,0,-28,0,-31,-31,3],[1.45,0,0,0,...rest]],
 [[0,0,0,0,...rest],[.14,-4,8,-5,-22,0,48,-55,8,-12,0,-27,-20,0],[.30,-12,17,-8,-51,-9,65,-82,12,-24,0,-35,-35,0],[.55,-4,-5,2,-97,-6,39,-14,-12,-12,0,-36,-29,0],[.69,5,-9,4,-106,-6,53,-7,-25,-16,0,-30,-19,0],[1.03,1,-2,1,-36,0,34,-37,4,-9,0,-24,-14,0],[1.45,0,0,0,...rest]],
 [[0,0,0,0,...rest],[.15,-3,-9,6,-12,0,30,-24,0,17,7,-42,-42,6],[.31,-8,-20,10,-16,0,34,-29,0,46,11,-68,-88,15],[.55,8,7,-5,-18,0,34,-28,0,-73,9,-54,-17,-20],[.73,11,11,-8,-15,0,32,-18,0,-91,6,-61,-8,-28],[1.00,3,4,-3,-12,0,23,-14,0,-36,0,-35,-30,3],[1.45,0,0,0,...rest]]
];
function attackPose(t,v,p){
 const frames=attackFrames[v]||attackFrames[0];let i=0;while(i<frames.length-2&&t>frames[i+1][0])i++;
 const a=frames[i],b=frames[i+1],f=lerp(a,b,smooth((t-a[0])/(b[0]-a[0])));
 p.Body.r=f.slice(1,4);p.Head.r=[-f[1]*.35,-f[2]*.75,-f[3]*.28];
 for(const [k,o] of [['R',4],['L',9]]){p[k+'Arm'].r=f.slice(o,o+3);p[k+'Fore'].r=[f[o+3],0,0];p[k+'Hand'].r=[f[o+4],0,0]}
 const side=v%2===1?-1:1;
 for(let j=0;j<9;j++){let lag=j*.021,whip=pulse(t,.37+lag,.65+lag,.76+lag,1.14+lag),back=pulse(t,.68+lag,.91+lag,1+lag,1.29+lag);
 p['Braid'+j].r=[(j===0?7:0)+2.4*whip-1.6*back,side*(3.1*whip-1.4*back),(j===0?9:0)+side*(3.3*whip-1.5*back)]}
 p.Skirt.r=[(v===3?4.5:2.5)*pulse(t,.32,.6,.74,1.2),f[2]*(v===3?.22:.12),-f[3]*.22];
 for(const k of ['L','R']){let d=k==='L'?-1:1,lag=pulse(t,.40,.68,.84,1.3);p['Cape'+k].r=[3+11*lag,d*2*lag,d*(4+4*lag)];p['Train'+k].r=[7*lag,0,d*2*lag]}
}

function pose(clip,t,v=0){let p=Object.fromEntries(joints.map(j=>[j.n,{r:[0,0,0],t:[0,0,0],w:0}]));const R=(n,x,y=0,z=0)=>p[n].r=[x,y,z],T=(n,x,y,z)=>p[n].t=[x,y,z];const a=t/lengths[clip]*2*pi,s=Math.sin(a),idle=clip==='idle',walk=clip==='walk',attack=clip==='attack',cast=clip==='cast',side=v%2===1?-1:1,wind=attack?pulse(t,0,[.28,.32,.25,.27][v],[.34,.38,.31,.33][v],.55):0,drive=attack?pulse(t,[.30,.36,.25,.29][v],.55,[.67,.61,.72,.74][v],[1.23,1.32,1.38,1.39][v]):0,charge=cast?pulse(t,0,.49,.59,.80):0,fire=cast?pulse(t,.53,.80,1.02,1.73):0,hit=['hit','knock'].includes(clip)?pulse(t,0,.12,.19,.95):0,jump=clip==='jump'?Math.sin(pi*clamp((t-.16)/.85)):0,fall=clip==='death'?smooth(t/.69):0,win=clip==='victory'?pulse(t,.05,.6,1.8,2.85):0,stun=clip==='stun'?Math.sin(a)*8:0;
let sink=.005+.035*wind+.050*drive+.040*charge+.050*hit+.12*fall+(walk?.015*(1-Math.cos(2*a)):0),shift=(v===2?.055:v===3?.092:.035)*drive-.043*wind;
T('Root',0,.43*jump,clip==='knock'?-.35*hit:0);T('Hips',0,-sink,shift);let twist=(v===2?5:side*(v===1?32:22))*wind-(v===2?3:side*(v===1?34:24))*drive+7*charge-9*fire+(idle?2*s:0);R('Body',-(v===2?12:7)*wind+(v===2?14:8)*drive-8*charge+12*fire-15*hit+50*fall+(idle?1.5*s:0),twist,-side*5*drive+18*fall+stun*.4);R('Head',-3*wind-5*fire+8*hit, -.8*twist, idle?1.5*s:0);R('Skirt',walk?1.6*Math.sin(2*a):1.2*drive,twist*.10,walk?1.4*Math.sin(a):0);for(let i=0;i<9;i++){let lag=i*.026,b=attack?pulse(t,.28+lag,.55+lag,.65+lag,1.18+lag):cast?pulse(t,.42+lag,.8+lag,1.1+lag,1.85+lag):0;R('Braid'+i,(i===0?7:0)+1.7*Math.sin(a-i*.52)+2.2*b,1.5*Math.sin(a-i*.42)+side*1.6*b,(i===0?9:0)+1.7*Math.sin(a-i*.57)+side*2.1*b)}
for(let d of [-1,1]){let k=d<0?'L':'R',act=v===2||d===side,w=act?wind:wind*.22,b=act?drive:drive*.15;let pitch=-8+(walk?d*16*s:0)+(v===2?-24:v===1?11:35)*w-(v===2?78:v===1?65:91)*b-42*charge-84*fire-22*win-13*hit;
R(k+'Arm',pitch,d*(8*w-(v===1?30:9)*b+6*charge),d*(16+(v===2?8:v===1?42:25)*w+(v===2?-8:v===1?28:4)*b+10*charge+4*fire+22*win));R(k+'Fore',-8-(v===2?66:v===1?55:39)*w-(v===2?24:7)*b-48*charge+4*fire-24*win,0,d*3*w);R(k+'Hand',-16*b+10*fire,d*(v===1?16:5)*b,d*(v===2?-7:6)*b);
let step=walk?d*.10*s:attack&&v===3&&d===1?.15*pulse(t,.10,.41,.81,1.38):0,lift=walk?.052*Math.max(0,d*Math.cos(a))**2:attack&&v===3&&d===1?.035*(pulse(t,.10,.23,.26,.41)+pulse(t,.81,.99,1.06,1.38)):0,dy=.78-sink-lift,z=step-shift;let knee=Math.acos(clamp(Math.hypot(dy,z)/.78))*180/pi,hip=-Math.atan2(z,dy)*180/pi-knee;R(k+'Thigh',hip);R(k+'Shin',2*knee);R(k+'Foot',-hip-2*knee);R('Cape'+k,3+1.6*Math.sin(a+d*.5)+8*drive+12*fire+9*jump,d*3*fire,d*(4+4*fire));R('Train'+k,2.4*Math.sin(a-d*.4)+5*drive+3*fire,0,d*2*s)}R('Doll',3*s,0,3*Math.sin(a+.7));if(attack)attackPose(t,v,p);return p}
// deterministic FK, degrees XYZ, column-major matrices.
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1], mul=(a,b)=>{let o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}, tr=(x,y,z)=>{let m=I();m[12]=x;m[13]=y;m[14]=z;return m}, rot=([x,y,z])=>{x*=pi/180;y*=pi/180;z*=pi/180;let a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return mul(mul([1,0,0,0,0,a,b,0,0,-b,a,0,0,0,0,1],[c,0,-d,0,0,1,0,0,d,0,c,0,0,0,0,1]),[e,f,0,0,-f,e,0,0,0,0,1,0,0,0,0,1])};
function point(m,p=[0,0,0]){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]}
function fk(p){let w={};for(const j of joints){let q=p[j.n],m=mul(tr(...j.t.map((x,i)=>x+q.t[i])),rot(q.r));w[j.n]=j.p?mul(w[j.p],m):m}return w}
const socket=(clip,t,v,k)=>point(fk(pose(clip,t,v))[k+'Palm']);

// R9: articulated voxel apparition. All coordinates derive from fixed release sockets.
// Transparent feather geometry is separate from the additive fire/embers profile.
function phoenix(t,r,v,dist=2.7,small=false){
 if(t<.51||t>=qImpact+.105)return [];
 const start=lerp(socket('cast',qRelease,v,'L'),socket('cast',qRelease,v,'R'),.5);
 const current=lerp(socket('cast',Math.min(t,qRelease),v,'L'),socket('cast',Math.min(t,qRelease),v,'R'),.5);
 const u=clamp((t-qRelease)/(qImpact-qRelease)),birth=smooth((t-.51)/.22),fade=1-smooth((t-qImpact)/.105);
 const size=(.78+.12*r)*(.24+.76*birth)*(.70+.30*fade), end=[0,1.05,Math.min(4,dist-.16)];
 const p=t<qRelease?lerp([current[0],current[1]+.09,current[2]+.16],start,smooth((t-.69)/.11)):lerp(start,end,u);
 // Beak reaches the target at the damage event; center trails the contact point.
 p[1]+=Math.sin(pi*u)*.18;p[2]-=.24*size*u;
 const out=[],col=['#c83b20','#f46a24','#ffa23c','#ffd36b','#fff0ad'];
 const add=(x,y,z,s,c,a=.84,em=.65,angle=0)=>{if(fade<.012)return;out.push({p:[p[0]+x*size,p[1]+y*size,p[2]+z*size],s:s.map(n=>n*size),c,a:a*birth*fade,em,angle})};
 // Sculpted chest, tapering back, neck, beak, eyes and forked crown.
 add(0,0,-.06,[.23,.22,.38],col[1],.87);
 add(0,.085,.04,[.19,.13,.26],col[3],.90);
 add(0,-.075,.01,[.18,.13,.23],col[2],.80);
 add(0,.095,.15,[.13,.14,.15],col[2],.89);
 add(0,.155,.21,[.15,.145,.16],col[3],.92);
 add(0,.134,.315,[.10,.067,.105],col[4],.94);
 add(0,.115,.35,[.063,.044,.055],col[2],.90);
 for(let d of [-1,1]){
  add(d*.073,.168,.247,[.028,.032,.035],'#fff4c0',.98,.92);
  add(d*.038,.253,.16,[.043,.095,.061],col[2],.74);
 }
 add(0,.28,.13,[.046,.117,.05],col[3],.82);
 // Two flapping wing roots; stepped, overlapping rows form individual feather silhouettes.
 for(let d of [-1,1]){
  let flap=.53*Math.sin((t-.52)*24)+.20*Math.cos(u*pi),cs=Math.cos(flap),sn=Math.sin(flap);
  const W=(x,y,z,s,c,a,em=.58)=>add(d*(.105+x*cs-y*sn),x*sn+y*cs,z,s,c,a,em,d*flap);
  W(.075,0,-.015,[.18,.135,.23],col[2],.87);
  let rows=small?2:3,n=(small?4:5)+(r-1);
  for(let row=0;row<rows;row++)for(let i=0;i<n-row;i++){
   let x=.14+i*.105+row*.032,z=.055-row*.135-i*.035,y=.016-row*.025;
   W(x,y,z,[.112,.075-row*.009,.16+row*.035],col[Math.max(0,3-row-(i%3===2?1:0))],.86-row*.12-i*.027);
  }
  // Semi-transparent outer wing vanes flicker without loose cube particles.
  W(.14+(n-1)*.105,.01,-.06-(n-1)*.035,[.13,.058,.19],col[3],.50,.90);
 }
 // Long forked tail with sequential flex, and an additional central streamer at rank three.
 const tailN=r===1?3:r===2?4:5;
 for(let d of [-1,1])for(let i=0;i<tailN;i++){
  let h=(i+1)/tailN,wig=Math.sin(t*17-i*.63)*.035*h;
  add(d*(.055+.16*h)+wig,-.025-.10*h+Math.sin(t*15-i*.48)*.055*h,-.20-.105*i,[.085-.025*h,.067,.13],col[i%2?1:2],.78-.36*h);
 }
 if(r===3)for(let i=0;i<4;i++)add(0,.04*Math.sin(t*18-i*.6)-.04,-.23-i*.13,[.075,.07,.155],col[3],.76-i*.1,.85);
 return out.filter(o=>o.a>.012);
}

function effects(clip,t,r,v,dist=2.7,enabled=true,small=false){const commands=[],budget=small?26:48,power=1+.14*(r-1),valid=enabled&&dist<=4,target=[0,1.05,dist-.16],end=[0,1.05,Math.min(4,dist-.16)],W=fk(pose(clip,t,v));const G=(p,s,c,a,kind='glow')=>{if(a>.004&&commands.length<budget)commands.push({type:kind,p,s,c,a})},R=(p,s,c,a)=>{if(a>.004&&commands.length<budget)commands.push({type:'ribbon',p,s,c,a})},trail=(fn,n=20)=>seq(n,fn),start=(A,tt)=>A==='cast'?lerp(socket(A,tt,v,'L'),socket(A,tt,v,'R'),.5):socket(A,tt,v,attackHand(v));
function sparks(p,age,fade,n){for(let i=0;i<n;i++){let a=i*2.39996;let q=[p[0]+Math.cos(a)*age*1.1,p[1]+age*(.5+.11*(i%4))-age*age*.45,p[2]+Math.sin(a)*age*.85];G(q,.025*power,P.shine,fade)}}

 // R9: distinct attack profiles using native smooth ribbons, time-driven turbulence and sparks.
 if(clip==='attack'){
 const a=start('attack',release),activeHands=[attackHand(v)];
 const arc=k=>{let p=lerp(a,end,k),h=Math.sin(pi*k);p[0]+=h*[.18,-.30,.24,-.37][v];p[1]+=h*[.12,.28,.45,.62][v];return p};
 const prep=pulse(t,.06,.28,.41,release+.015),muzzle=pulse(t,release-.025,release+.015,release+.045,release+.19);
 const shimmer=(p,f,size)=>{if(f<.012)return;for(let j=0;j<(small?2:3);j++){let phase=j*2.094;R(trail(u=>[p[0]+Math.sin(u*6+phase+t*18)*size*(.15+.28*u),p[1]+u*size*1.35,p[2]+Math.cos(u*6+phase+t*15)*size*.30],12),.018*power,'#e5a078',f*.27)}};
 // Intermittent white-hot charge and cuff reflection, not an always-on aura.
 const throb=.72+.28*Math.sin(t*35)**2;
 for(const k of activeHands){const p=point(W[k+'Palm']);G(p,.16*power,P.deep,prep*.43);G(p,.105*power,P.fire,prep*throb);G(p,.044*power,P.white,prep);G(point(W[k+'Hand'],[0,-.005,0]),.080*power,P.shine,prep*.42);
 if(prep>.01)for(let j=0;j<2;j++)R(trail(u=>[p[0]+.10*Math.sin(7*u+t*15+j*pi)*(1-u),p[1]+.13*Math.cos(7*u+t*15+j*pi)*(1-u),p[2]-.15*(1-u)],14),.018*power,P.shine,prep*.75)}
 if(v===3&&t>.27&&t<.77){let f=pulse(t,.27,.54,.60,.77);let p=trail(u=>socket('attack',Math.max(.25,Math.min(t,release+.12)-u*.24),v,attackHand(v)),14);R(p,.087*power,P.deep,f*.50);R(p,.035*power,P.shine,f*.9)}
 if(v===1&&t>.33&&t<.67){let f=pulse(t,.33,.51,.55,.67);const swipe=trail(u=>socket('attack',Math.max(.32,Math.min(t,release)-u*.19),v,'L'),16);R(swipe,.075*power,P.deep,f*.65);R(swipe,.028*power,P.shine,f*.9)}
 if(muzzle>.01){G(a,.27*power,P.deep,muzzle*.45);G(a,.18*power,P.fire,muzzle*.82);G(a,.068*power,P.white,muzzle);shimmer(a,muzzle,.23*power);for(let j=0;j<3;j++){let angle=j*2.094;R(trail(u=>[a[0]+Math.cos(angle)*u*.10,a[1]+Math.sin(angle)*u*.10,a[2]-u*.23]),.035*power,P.fire,muzzle*.7)}}
 if(t>=release&&t<impact){
 const u=clamp((t-release)/(impact-release)),p=arc(u),length=[.34,.26,.42,.46][v];
 const path=trail(k=>arc(Math.max(0,u-k*length)),20);
 R(path,.12*power,P.deep,.64);R(path,.065*power,P.fire,.93);R(path,.020*power,P.white,.98);
 G(p,.13*power,P.fire,.85);G(p,.045*power,P.white,.97);
 for(let j=0;j<(v===2?2:3);j++){let phase=j*2*pi/(v===2?2:3);
 const tongue=trail(k=>{let q=arc(Math.max(0,u-k*length)),w=Math.sin(pi*k)*(.04+.09*k)*(v===1?1.5:1);
 q[0]+=w*Math.cos(phase+k*5+t*22);q[1]+=w*Math.sin(phase+k*5+t*22)+k*.045;return q},16);
 R(tongue,(j===0?.036:.024)*power,j===0?P.shine:P.fire,.76)}
 if(v===1){for(let d of [-1,1]){const wing=trail(k=>[p[0]+d*(.035+.19*k)*power,p[1]+Math.sin(k*pi)*.115*power+.035*k*Math.sin(t*35),p[2]-.16*k-.05*k*k],16);R(wing,.055*power,P.deep,.72);R(wing,.025*power,P.shine,.91)}}
 if(v===2){G(p,.18*power,P.deep,.34);for(let d of [-1,1])R(trail(k=>{let q=arc(Math.max(0,u-k*.36));q[0]+=d*.13*Math.sin(pi*k);q[1]+=.09*Math.sin(pi*k);return q},16),.039*power,P.shine,.80)}
 if(v===3){for(let d of [-1,1])R(trail(k=>{let q=arc(Math.max(0,u-k*.42));q[0]+=d*.20*Math.sin(pi*k);q[1]+=.14*Math.sin(pi*k);q[2]-=.08*k;return q},16),.045*power,d===1?P.shine:P.fire,.83)}
 shimmer(p,.65,.25*power);
 if(u>.12){let ghost=arc(Math.max(0,u-.12));G(ghost,.16*power,P.deep,.22);}
 for(let j=0;j<(small?3:6);j++){let k=(j+.5)/(small?3:6),q=arc(Math.max(0,u-k*.27));q[0]+=.09*k*Math.sin(t*23+j*2.4);q[1]+=.14*k*(.5+.5*Math.cos(t*18+j));G(q,.018*power,P.shine,.7*(1-k))}
 }
 const age=t-impact;if(valid&&age>=0&&age<.46){let f=1-smooth(age/.46);G(target,.32*power*(.65+age),P.fire,.84*f);G(target,.09*power,P.white,Math.max(0,1-age/.14));sparks(target,age,f,small?5:9);
 for(let j=0;j<(small?4:7);j++){let angle=j*2.39996;R(trail(k=>[target[0]+Math.cos(angle)*age*1.6*k,target[1]+age*(1.2*k-.45*k*k),target[2]+Math.sin(angle)*age*k]),.026*power,P.shine,f*.85)}
 // Open, irregular flame petals convey the shock wave without debug rings.
 for(let j=0;j<(small?3:5);j++){let a=j*2.39996;R(trail(k=>[target[0]+Math.cos(a+.48*k)*age*2.2*k,target[1]+.06+age*(.28+1.25*Math.sin(pi*k)),target[2]+Math.sin(a+.48*k)*age*1.6*k],12),.038*power,P.fire,f*.72)}
 shimmer(target,f,.25+age*.45);
 if(age>.08){G([target[0],target[1]+age*.55,target[2]],.14+age*.16,'#75605a',.20*f,'smoke');if(!small)G([target[0]+age*.12,target[1]+age*.8,target[2]-.07],.10+age*.15,'#50423f',.16*f,'smoke')}
 }
 return commands;
 }

if(clip==='attack'||clip==='cast'){let Q=clip==='cast',rel=Q?qRelease:release,imp=Q?qImpact:impact,prep=pulse(t,.04,Q?.50:.31,Q?.62:.40,rel),hands=Q?['L','R']:[attackHand(v)];for(const k of hands){let p=point(W[k+'Palm']);G(p,.17*power,P.fire,prep*.73);G(p,.05*power,P.white,prep);if(prep>.01)for(let j=0;j<2;j++)R(trail(u=>[p[0]+.13*(1-u)*Math.cos(8*u+t*10+j*pi),p[1]+.15*(1-u)*Math.sin(8*u+t*10+j*pi),p[2]-.16*(1-u)]),.024,P.shine,prep*.86)}
if(Q&&t>=.51&&t<rel){let a=start('cast',Math.min(t,rel)),f=smooth((t-.51)/.19);G([a[0],a[1]+.08,a[2]+.16],.22*power,P.fire,.46*f);for(let d of [-1,1])R(trail(k=>[a[0]+d*.22*k*f,a[1]+.15*Math.sin(k*pi)*f,a[2]+.16-.20*k]),.035,P.shine,.63*f)}
if(t>=rel&&t<imp+(Q?.12:0)){let u=clamp((t-rel)/(imp-rel)),a=start(clip,rel),arc=k=>{let p=lerp(a,end,k),h=Math.sin(k*pi);p[0]+=h*(Q?0:[.18,-.30,.24,-.37][v]);p[1]+=h*(Q?.12:[.12,.28,.45,.62][v]);return p},mid=arc(u),fade=1-smooth((t-imp)/.12);let path=trail(k=>arc(Math.max(0,u-k*.65)));R(path,(Q?.16:.115)*power,P.deep,.54*fade);R(path,(Q?.079:.065)*power,P.fire,.76*fade);R(path,(Q?.022:.023)*power,P.white,.76*fade);G(mid,(Q?.16:.12)*power,P.fire,.54*fade);G(mid,(Q?.050:.047)*power,P.white,.82*fade);
if(Q){let span=.35+.13*r,flap=.53*Math.sin((t-.52)*24);
 for(let d of [-1,1]){let w=trail(k=>[mid[0]+d*span*(.25+.75*k),mid[1]+Math.sin(flap)*span*k-.10*k*k,mid[2]-.16-.55*k]);R(w,.072*power,P.deep,.48*fade);R(w,.027*power,P.shine,.74*fade)}
 for(let d of [-1,0,1])R(trail(k=>[mid[0]+d*.17*k+.036*Math.sin(k*7+t*16),mid[1]-.12*k+.07*Math.sin(k*5),mid[2]-.12-k*.70]),.046*power,d===0?P.shine:P.fire,.76*fade);
 G(mid,.29*power,P.fire,.30*fade);sparks(mid,.08,.54*fade,small?3:5)
}else sparks(mid,.04,.65,small?3:6)}
let age=t-imp;if(valid&&age>=0&&age<(Q?5:.42)){let f=1-smooth(age/.38);if(age<.38){G(target,(Q?.6:.28)*power,P.fire,f*.8);G(target,(Q?.19:.10)*power,P.white,f);sparks(target,age,f,small?5:10);if(Q){for(let d of [-1,1])R(trail(k=>[target[0]+d*.55*k*smooth(age/.20),target[1]+.16*Math.sin(pi*k)+age*.38,target[2]-.24*k]),.082*power,P.fire,f*.72)}for(let i=0;i<(small?3:5);i++){let a=i*2.39996;R(trail(k=>[target[0]+Math.cos(a)*age*1.0*k,target[1]+age*.68*k,target[2]+Math.sin(a)*age*.85*k]),.022*power,P.shine,f)}}if(Q){let fade=Math.min(1,(5-age)/.30);for(let i=0;i<(small?6:9);i++){let a=i*2.39996+age*.72,k=(age*.66+i*.17)%1;R(trail(u=>[target[0]+(.22-.16*u)*Math.cos(a+u*1.3),.15+u*(.65+k*.55),target[2]+(.20-.13*u)*Math.sin(a+u*1.3)]),(.058-.017*k)*power,i%3===0?P.shine:P.fire,fade*.67)}for(let i=0;i<(small?3:5);i++){let k=(age*.52+i*.23)%1;G([.13*Math.sin(i*2.4+age),.75+k*.86,target[2]-.03],.15+.09*k,'#71605a',.19*(1-k)*fade,'smoke')}G([0,.25,target[2]],.28*power,P.deep,.18*fade)}}}
if(clip==='hit'){G(point(W.Body,[0,.25,.16]),.19,P.fire,pulse(t,0,.12,.18,.45)*.5)}return commands}
function events(clip,r,dist,enabled){if(!enabled||dist>4)return[];return clip==='cast'?[{type:'damage',time:qImpact,amount:[600,800,1500][r-1]},{type:'burn',time:qImpact,end:qImpact+5}]:clip==='attack'?[{type:'damage',time:impact,amount:[50,90,162][r-1]}]:[]}
return {joints,parts,baseEuler,pose,fk,point,events,effects,phoenix,lengths,palette:P,release,impact,qRelease,qImpact,meta:{id:'vasilisa',version:'R9-lab',deathEffect:'voxel_fracture_v1'}}})();

const {joints,parts,baseEuler,lengths}=Vasilisa;
const {wine,red,gold,fire:ember,white:ivory,shine:bright}=Vasilisa.palette;
const C=x=>Math.max(0,Math.min(1,x)),pi=Math.PI,mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const data={name:'Василіса Прекрасна',no:37,price:3,role:'ranged',class:'Шаман / Чаклун',origin:'Царський двір',hp:[650,1170,2106],atk:[50,90,162],range:4,as:.85,move:1.75,mana:100,colors:[wine,red,gold,ember,ivory],q:'Удар Жар-птиці',qt:'Одна ціль: 600 / 800 / 1500 магічної шкоди; горіння 5 секунд.',p:'—',pt:'Окрема пасивна здібність не передбачена.',e2:'800 магічної шкоди.',e3:'1500 магічної шкоди.',notes:'R9 · вишита бордова сукня, кремові рукави, темна коса, ажурна корона, чотири авторські атаки (поштовх, розріз, високий одноручний випуск, напівкрок), багатошаровий вогонь, теплове мерехтіння, царський крій і воксельна Жар-птиця. QA preview. Поза Q числові характеристики попередні; burn DPS не затверджено.'};
info[H]=data;MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'0.9.0-r9',name:data.name,archetype:'Lina (Underlords)',deathEffect:'voxel_fracture_v1',skills:{q:{id:'laguna_blade',damage:[600,800,1500],burnSeconds:5,targetCount:1,damageType:'magic'}}}};
const dist=()=>training.preset==='custom'?Math.max(1.3,training.distance):training.preset==='near'?1.65:training.preset==='far'?6.2:3.4;
const variant=()=>(((attackIndex||0)-1)%4+4)%4,release=.55,impact=.91,qRelease=.80,qImpact=1.12;
function pose(t,initial=false,A=clip){if(initial)A='idle';const p=Vasilisa.pose(A,t,variant());for(const [n,q] of Object.entries(p)){const i=viewer.jidx[n];if(i!==undefined){viewer.pose[i].r=q.r;viewer.pose[i].t=q.t;viewer.pose[i].w=q.w}}viewer._fk(0);}
let cache=new Map(),cacheViewer=null;function socketAt(A,t,k){if(cacheViewer!==viewer){cache.clear();cacheViewer=viewer}const key=[star,variant(),dist(),A,t,k].join('/');if(cache.has(key))return cache.get(key).slice();let W=viewer.W,P=viewer.pose;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(t,false,A);let p=vfxPoint(viewer.W[viewer.jidx[k+'Palm']],0,0,0);if(cache.size>40)cache.clear();cache.set(key,p);return p.slice()}finally{viewer.W=W;viewer.pose=P}}
const target=()=>[0,1.05,dist()-.16],valid=()=>training.enabled&&dist()<=data.range;
function flight(t){let v=variant(),p=socketAt('attack',release,v%2===0?'R':'L'),end=[0,1.05,Math.min(data.range,dist()-.16)],u=C((t-release)/(impact-release)),arc=k=>{let q=mix(p,end,k),h=Math.sin(pi*k);q[0]+=h*[.18,-.30,.24,-.37][v];q[1]+=h*[.12,.28,.45,.62][v];return q};return {u,arc,p:arc(u),end}}
function events(){if(!valid())return [];if(clip==='attack')return [{type:'damage',time:impact,amount:data.atk[star-1],target:0,point:target()}];if(clip==='cast')return [{type:'damage',time:qImpact,amount:[600,800,1500][star-1],target:0,point:target()},{type:'burn',time:qImpact,end:qImpact+5,target:0,point:target()}];return []}
function paint(f){
 for(const cmd of Vasilisa.effects(f.clip,f.t,f.star,variant(),dist(),training.enabled,f.small)){
  if(cmd.type==='ribbon')f.ribbon(cmd.p,cmd.s,cmd.c,cmd.a);
  else f.glow(cmd.p,cmd.s,cmd.c,cmd.a,cmd.type==='smoke');
 }
}
window.forgeVfxV2.register(H,paint);window.forgeVfxV2.replace(H,paint);
// Existing native procedural molten/sun shader variants, not a new uncompiled GLSL program.
if(window.forgeSignatures){const old=window.forgeSignatures.paint;window.forgeSignatures.paint=function(f,commands,budget){if(f.id!==H)return old.call(this,f,commands,budget);for(const o of commands){if(!o.smoke)o.signature=(f.clip==='cast'||o.col===Vasilisa.palette.white||o.col===Vasilisa.palette.shine)?10:1}}}
const prevU=DomViewer.prototype._update;DomViewer.prototype._update=function(dt){if(id===H)return pose(0,true);return prevU.call(this,dt)};
const prevP=forgeRawPose;forgeRawPose=function(t){if(id===H)pose(t);else prevP(t)};
const prevD=clipDuration;clipDuration=function(){return id===H?(lengths[clip]||lengths.idle):prevD()};const prevDist=trainingDistance;trainingDistance=function(){return id===H?dist():prevDist()};
const prevE=effects;effects=function(dt){if(id===H){particles=[];flash=0}else prevE(dt)};
const prevScene=sceneParticles;sceneParticles=function(){if(id!==H||clip==='death')return prevScene();let out=[];if(training.enabled&&['attack','cast','hit'].includes(clip)){const z=dist(),hp=Math.max(0,2000-events().filter(e=>e.type==='damage'&&e.time<=clock).reduce((a,e)=>a+e.amount,0));const box=(p,s,col)=>out.push({p,s:Math.max(...s),scale:s,col,em:0,forgeSolid:true});box([0,.055,z],[.42,.11,.44],'#394550');box([0,.44,z],[.13,.68,.15],'#766650');box([0,.92,z],[.40,.53,.30],'#a98060');box([0,1.32,z],[.29,.28,.29],'#c6af91');for(let d of [-1,1])box([d*.30,.92,z],[.18,.39,.22],'#9e7659');box([0,1.58,z],[.48,.06,.065],'#182028');if(hp>0)box([-.22+.22*hp/2000,1.58,z+.04],[.44*hp/2000,.035,.027],'#63bd80')}if(clip==='cast'){const compact=typeof innerWidth!=='undefined'&&innerWidth<700;for(const b of Vasilisa.phoenix(clock,star,variant(),dist(),compact))out.push({p:b.p,s:Math.max(...b.s),scale:b.s,col:b.c,em:b.em,rot:[0,0,Math.sin(b.angle/2),Math.cos(b.angle/2)],forgeSolid:true,forgeGhostAlpha:b.a})}return window.forgePhysicalScene(out)};
const prevC=trainingContact;trainingContact=function(){if(id!==H)return prevC();let e=events()[0];return training.contact=e?{type:'hit',time:e.time,point:e.point,preview:true}:null};
const oldSync=syncTraining;syncTraining=function(){if(id!==H)return oldSync();const z=dist(),el=$('#trainingStatus');$('#dummyDistance').value=z;$('#dummyValue').textContent=z.toFixed(2)+' u';$('#dummyToggle').classList.toggle('active',training.enabled);$('#dummyToggle').setAttribute('aria-pressed',String(training.enabled));el.hidden=!training.enabled;let e=events(),b=e.find(e=>e.type==='burn');el.textContent=!valid()?'ПОЗА ДАЛЬНІСТЮ':b&&clock>=b.time&&clock<b.end?'ГОРІННЯ · '+(b.end-clock).toFixed(1)+' с':e[0]&&clock>=e[0].time?'ВЛУЧАННЯ · '+e[0].amount:'ЦІЛЬ · '+z.toFixed(1)+' u';el.style.color=bright;trainingContact()};
const oldCam=forgeCamera;forgeCamera=function(dt){if(id===H){const rect=$('#viewport').getBoundingClientRect(),fight=training.enabled&&['attack','cast','hit'].includes(clip);viewer.target=[0,1.12,fight?Math.min(dist(),4)*.43:0];viewer.dist=(fight?7.2:4.7)*Math.max(1,1.04/(rect.width/Math.max(1,rect.height)))}return oldCam(dt)};
const prevCat=renderCatalog;renderCatalog=function(){prevCat();const el=document.querySelector('[data-id="vasilisa"] .avatar');if(el)el.textContent='ВП'};const opt=document.createElement('option');opt.value=H;opt.textContent=data.name+' · '+data.price+' золота';$('#mobilePick').append(opt);
window.vasilisaQA={version:'R9',core:Vasilisa,model:MODELS[H],pose,events,flight,paint,duration:()=>lengths[clip]||lengths.idle,variant,phoenix:Vasilisa.phoenix,base:'3c5d2ba272563cf1f36c9b6006734a3521753b22',socketAt};
renderCatalog();if(typeof URLSearchParams!=='undefined'&&new URLSearchParams(location.search).get('hero')===H)load(H);
})();
