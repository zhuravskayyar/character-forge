import {plantFencingFeet,plantWalkingFeet,WALK_CYCLE} from './footwork.mjs?forgeRev=5db81197dc979ff9f0b4&v=walk1';
import {ATTACK_RATE,DUEL_START,DUEL_DURATIONS,DUEL_VICTORY_ATK,RIVAL_FIRST,duelEnd,attackContacts} from './duel-rules.mjs?forgeRev=c77d6d6cafff93c833c3';
const HERO_BEATS=[1,2,3].map(r=>attackContacts(r)),RIVAL_BEATS=[1,2,3].map(r=>attackContacts(r,'rival'));
// Derived from native Character Forge a655d53. Isolated renderer inputs; no studio UI.
const MODELS={},info={},training={enabled:true,preset:'near',distance:1.47};
let attackIndex=0,viewer,clip='idle',star=1,customAim,useForgeTail=false;
function DomViewer(){}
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
function mvMul(a, b) {
  var o = new Array(16);
  for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c*4 + r] = a[r]*b[c*4] + a[4 + r]*b[c*4 + 1] + a[8 + r]*b[c*4 + 2] + a[12 + r]*b[c*4 + 3];
  return o;
}
DomViewer.prototype._fk = function (dt) {
  var W = this.W, J = this.J, self = this;
  if (!this.chains) {
    this.chains = {};
    var tid = this.jidx.Tail, r = [0, -0.55, -0.83];
    this.chains[tid] = { len: [2.4], k: 0.5, rest: r, P: null, Q: null };
  }
  var base = mvTRS([this.pos[0], this.lift, this.pos[1]], mvQaxis([0, 1, 0], this.face));
  for (var j = 0; j < J.length; j++) {
    var Jj = J[j], p = this.pose[j], tr = [Jj.t[0] + p.t[0], Jj.t[1] + p.t[1], Jj.t[2] + p.t[2]];
    var ch = this.chains[j];
    if (ch && this.physics) {
      var cpar = W[Jj.pi], cq = mvMatQuat(cpar), tw = mvQrotV(cq, tr);
      var O = [cpar[12] + tw[0], cpar[13] + tw[1], cpar[14] + tw[2]];
      this._chain(ch, dt, O, mvQrotV(cq, mvQrotV(mvQeuler(p.r[0], p.r[1], p.r[2]), ch.rest)));
      var b0 = ch.P[0], cd = [b0[0] - O[0], b0[1] - O[1], b0[2] - O[2]], cl = Math.hypot(cd[0], cd[1], cd[2]) || 1;
      var cdl = mvQrotV(mvQconj(cq), [cd[0] / cl, cd[1] / cl, cd[2] / cl]);
      W[j] = mvMul(cpar, mvTRS(tr, mvSwing(ch.rest, cdl))); continue;
    }
    if (ch) ch.P = null;
    var q = mvQeuler(p.r[0], p.r[1], p.r[2]), m = mvTRS(tr, q);
    W[j] = Jj.pi >= 0 ? mvMul(W[Jj.pi], m) : mvMul(base, m);
  }
};
DomViewer.prototype._emptyPose = function () { var p = []; for (var i = 0; i < this.J.length; i++) p.push({ r: [0,0,0], t: [0,0,0], w: 0 }); return p; };
function vfxPoint(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]}
const H='pussInBoots';
const PI=Math.PI,TAU=PI*2,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},E=(t,a,b)=>ease((t-a)/(b-a)),pulse=(t,a,b,c,d)=>E(t,a,b)*(1-E(t,c,d));
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,u)=>add(a,mul(sub(b,a),u)),points=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const C={shadow:'#37333c',slate:'#56555f',fur:'#827e87',ledge:'#a8a1a1',milk:'#e7d5b9',snow:'#fff0cd',nose:'#a46867',ink:'#25202b',eye:'#e97b20',iris:'#ffc252',teal:'#205452',cool:'#347674',deep:'#123c40',hem:'#76a49a',gold:'#bf8f4d',bright:'#efcb82',blood:'#752d43',berry:'#9d4758',plum:'#502a38',sole:'#322630',brim:'#36303e',felt:'#504554',linen:'#eadbb5',steel:'#b6c0c4',edge:'#eaf0e8'};
const joints=[],parts=[],baseEuler={},all=[1,3],mid=[2,3],elite=[3,3];
function J(n,p,t){joints.push({n,p,t,q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0];return n}
function B(j,c,s,col,st=all,em=0){parts.push({j,c,s,col,st,em,n:j+'_'+parts.length})}
function facetLimb(j,y,z,rx,rz,h,col,s,st=all){
 // Floor and back edges stay square; the other two shoulders use coarse stepped inclines.
 const contour=[[.24,1,1],[.29,.89,.92],[.29,.65,.79],[.18,.43,.56]];
 for(const face of [-1,1]){
  let x=0;
  for(const [w,f,b] of contour){
   const mx=face*(x+w*.5);x+=w;
   const front=rz*(face===s?f:Math.min(1,f+.04)),back=rz*b;
   B(j,[mx*rx,y,z+(front-back)*.5],[w*rx+.0004,h,front+back],col,st);
  }
 }
}

// Facial and doublet bars are longer than seam clusters; the limbs deliberately use their own stepped template.
function slice(j,x,y,z,rx,rz,h,col,st=all,n=7){for(let i=0;i<n;i++){let f=(i+.5)*2/n-1,d=rz*Math.pow(1-Math.pow(Math.abs(f),1.85),.56);B(j,[x+rx*f,y,z],[2*rx/n+.0003,h,2*d],typeof col==='function'?col(f):col,st)}}
function stitch(j,a,b,w,col,st=all){let l=Math.hypot(...sub(a,b)),n=Math.min(17,Math.max(1,Math.ceil(l/(w*1.1))));for(let i=0;i<n;i++){const t=(i+.5)/n;B(j,mix(a,b,t),[w+Math.abs(a[0]-b[0])/n,w+Math.abs(a[1]-b[1])/n,w+Math.abs(a[2]-b[2])/n],col,st)}}
J('Root',null,[0,0,0]);J('Hip','Root',[0,.83,0]);J('Body','Hip',[0,.065,0]);J('Neck','Body',[0,.47,0]);J('Head','Neck',[0,.065,.028]);
for(let k of ['R','L']){let s=k==='R'?-1:1;J('Ear'+k,'Head',[s*.205,.38,-.025]);J('Arm'+k,'Body',[s*.253,.395,.005]);J('Fore'+k,'Arm'+k,[0,-.303,0]);J('Paw'+k,'Fore'+k,[0,-.261,0]);J('Thigh'+k,'Hip',[s*.145,-.005,0]);J('Shin'+k,'Thigh'+k,[0,-.37,0]);J('Boot'+k,'Shin'+k,[0,-.343,0]);}
const gripLength=.071,gripCant=PI/6,gripOffset=[0,-gripLength,0],gripQ=[Math.sin((PI/2-gripCant)/2),0,0,Math.cos((PI/2-gripCant)/2)];
J('Rapier','PawR',gripOffset);joints.at(-1).q=gripQ;J('Tip','Rapier',[0,0,1.02]);J('Hat','Head',[0,.418,-.018]);J('Quill','Hat',[.244,.052,-.05]);J('Vane','Quill',[.135,.19,-.015]);
J('Cape','Body',[.083,.478,-.125]);J('CapeHem','Cape',[.034,-.315,-.065]);J('Tails','Hip',[0,.032,-.133]);
const tailBone=.15,tailCount=8,tailSocket=[-.079,.019,-.140];
for(let i=0;i<tailCount;i++)J('Tail'+i,i?'Tail'+(i-1):'Hip',i?[0,0,-tailBone]:tailSocket);
const garb=[
 {main:'#465546',shade:'#313e38',light:'#58634c',edge:'#8d9874',cape:'#76624d',capeTop:'#856d50',binding:'#b39261'},
 {main:C.teal,shade:C.deep,light:C.cool,edge:C.hem,cape:'#365960',capeTop:'#477580',binding:'#bd9c6a'},
 {main:'#672d45',shade:'#482634',light:'#8b475c',edge:'#bd7886',cape:'#712d44',capeTop:'#97475b',binding:C.bright}
];
const ears=[C.fur,C.slate,C.fur,C.ledge,C.slate];
// Muzzle shape: faceted forehead, narrowing jaw and flared cheek tufts. The throat joins the doublet.
for(let [y,rx,rz,z,c] of [[-.065,.12,.11,.015,C.milk],[.008,.158,.144,.038,C.milk],[.075,.227,.162,.022,C.milk],[.135,.272,.18,.012,C.ledge],[.205,.287,.188,0,C.fur],[.276,.282,.18,-.002,C.fur],[.346,.253,.164,-.009,C.slate],[.409,.198,.136,-.012,C.slate]])slice('Head',0,y,z,rx,rz,.075,c,all,9);
for(let s of [-1,1]){let k=s<0?'R':'L';for(let i=0;i<6;i++){let t=i/5,w=.155*(1-t)+.027;B('Ear'+k,[s*(.038+.13*t),t*.266,-.028],[w,.054,.095-.057*t],ears[i%5]);if(i>0&&i<5)B('Ear'+k,[s*(.038+.13*t),t*.266,.017],[w*.58,.039,.022],i===1?C.plum:C.nose)}
 // Angled eyebrow, socket, almond eye, vertical pupil. Facial details follow the snout instead of floating in front.
 for(let i=0;i<4;i++){let f=i/3,x=s*(.066+.122*f),y=.21+.035*f,z=.206-.034*f;B('Head',[x,y,z],[.045,.065-.029*f,.04],C.ink);B('Head',[x,y+.002,z+.018],[.042,.040-.014*f,.021],i===3?C.eye:C.iris);B('Head',[x,y+.052,z-.001],[.053,.026,.032],C.shadow);if(i===1){B('Head',[x,y,z+.031],[.023,.045,.013],C.ink);B('Head',[x-.007,y+.015,z+.039],[.012,.013,.009],C.snow)}}
 for(let i=0;i<4;i++){let t=i/3;B('Head',[s*(.19+.078*t),.133-.042*t,.118-.058*t],[.1,.078,.099],i%2?C.milk:C.ledge);B('Head',[s*(.203+.037*t),.307-.063*t,-.04-.064*t],[.062,.035,.078],C.shadow)}
 slice('Head',s*.076,.115,.184,.083,.073,.065,C.milk,all,5);
 for(let i=0;i<3;i++){B('Head',[s*(.07+.027*i),.117-.005*(i%2),.255-.008*i],[.012,.012,.012],C.slate);
 stitch('Head',[s*.112,.104+.018*i,.228],[s*(.273+.028*i),.07+.046*i,.199-.026*i],.0068,C.milk)}
 // Stepped sleeve/hose profiles expose square patches on the light-facing surface, not nested tubes.
 for(let r=1;r<=3;r++){
  const st=[r,r],S=garb[r-1];
  for(const [n,y,x,z,h,col] of [
   ['Arm',-.06,.108,.107,.120,S.main],['Arm',-.143,.097,.088,.071,S.light],
   ['Arm',-.218,.080,.080,.094,S.shade],['Arm',-.28,.077,.073,.047,s<0?S.main:S.binding],
   ['Fore',-.064,.082,.085,.141,S.shade],['Fore',-.157,.074,.073,.066,S.main],
   ['Fore',-.219,.081,.079,.075,C.linen],
  ])facetLimb(n+k,y,0,x,z,h,col,s,st);
  B('Arm'+k,[s*.073,-.052,.087],[.041,.071,.024],S.light,st);
  B('Arm'+k,[s*.092,-.088,.054],[.023,.056,.046],S.edge,st);
 }
 B('Fore'+k,[s*.057,-.199,.059],[.032,.049,.043],C.snow);
 if(k==='R'){
  // Narrow cuff and wrist, palm continuously wrapping the fixed rapier socket, curled fingers + opposed thumb.
  slice('PawR',0,-.012,0,.052,.059,.059,C.ledge,all,5);
  slice('PawR',0,-.056,-.004,.074,.064,.076,C.ledge,all,5);
  for(let i=0;i<3;i++){const x=(i-1)*.045;B('PawR',[x,-.097,.018+.003*i],[.046,.050,.064],C.milk);B('PawR',[x,-.085,.050],[.041,.039,.037],C.milk);}
  B('PawR',[.057,-.040,-.016],[.045,.055,.056],C.milk);B('PawR',[.040,-.065,-.036],[.046,.041,.045],C.snow);
 }else{
  B('PawL',[0,-.043,.012],[.153,.125,.133],C.ledge);
  for(let i=0;i<3;i++)B('PawL',[(i-1)*.043,-.105,.052+.02*Math.cos(i)],[.048,.089,.065],C.milk);
  B('PawL',[-.076,-.049,.066],[.055,.084,.058],C.milk);
 }
 // High boots: angular welt and heel, a squared vamp, and calf-shaped stepped faces.
 facetLimb('Thigh'+k,-.065,0,.128,.145,.154,C.shadow,s);facetLimb('Thigh'+k,-.201,.004,.113,.124,.14,C.brim,s);facetLimb('Thigh'+k,-.306,.014,.089,.092,.10,C.shadow,s);
 for(const [y,z,x,d,h,col] of [[-.017,.014,.115,.112,.076,C.berry],[-.062,0,.118,.10,.043,C.blood],[-.133,-.006,.095,.086,.102,C.blood],[-.235,-.008,.084,.082,.108,C.plum],[-.313,0,.081,.082,.062,C.blood]])
  facetLimb('Shin'+k,y,z,x,d,h,col,s);
 B('Shin'+k,[s*.080,-.082,.071],[.045,.082,.033],C.berry);
 B('Shin'+k,[s*.058,-.217,.071],[.041,.059,.022],C.blood);
 for(let i=0;i<2;i++){let y=-.125-.125*i;B('Shin'+k,[s*.058,y,.074],[.066,.034,.027],C.gold);B('Shin'+k,[s*.058,y,.093],[.034,.017,.012],C.plum)}
 facetLimb('Boot'+k,-.027,.073,.100,.151,.078,C.blood,s);
 facetLimb('Boot'+k,-.072,.083,.106,.161,.037,C.sole,s);
 B('Boot'+k,[0,-.087,-.034],[.15,.048,.11],C.sole);
 B('Boot'+k,[s*.043,-.004,.165],[.071,.035,.083],C.berry);
}
B('Head',[0,.154,.251],[.076,.042,.053],C.nose);B('Head',[0,.132,.273],[.044,.022,.024],C.shadow);B('Head',[0,.093,.248],[.012,.038,.019],C.ink);B('Head',[0,.073,.224],[.062,.013,.025],C.shadow);
for(let i=0;i<3;i++){let y=.33+.028*i;B('Head',[0,y,.163-.004*i],[.046-.006*i,.038,.025],C.shadow)}
// The ears move independently below a canted hat. Apertures use the swept envelopes of
// both ear meshes in Hat space; each horizontal felt bar is split at the opening edges.
// A hole is physically empty through the brim, band and lower crown, not a dark decal.
const earSweep=[
 [-.055,-.028,[-.375,-.121,-.142,-.006],[.151,.339,-.060,.051]],
 [-.028,-.001,[-.398,-.133,-.142,-.006],[.151,.346,-.060,.056]],
 [-.001,.026,[-.411,-.182,-.141,-.012],[.150,.353,-.059,.066]],
 [.026,.053,[-.433,-.230,-.142,-.014],[.156,.355,-.055,.071]],
 [.053,.080,[-.456,-.236,-.141,-.015],[.187,.368,-.050,.078]],
 [.080,.107,[-.469,-.285,-.139,-.016],[.195,.370,-.042,.083]],
 [.107,.134,[-.477,-.334,-.140,-.021],[.223,.382,-.042,.091]],
 [.134,.161,[-.471,-.340,-.138,-.051],[.228,.384,-.036,.095]],
 [.161,.188,[-.449,-.389,-.139,-.058],[.260,.397,-.033,.104]],
 [.188,.273,null,[.261,.423,-.033,.123]],
];
function hatWindows(y,h){
 const result=[[],[]];
 for(const row of earSweep){
  if(y+h*.5+.011<row[0]||y-h*.5-.011>row[1])continue;
  for(let k=0;k<2;k++){
   const v=row[k+2];if(!v)continue;
   if(!result[k].length)result[k]=v.slice();
   else for(let j=0;j<4;j++)result[k][j]=j%2?Math.max(result[k][j],v[j]):Math.min(result[k][j],v[j]);
  }
 }
 return result.filter(a=>a.length).map(a=>a.map((e,i)=>e+(i%2?.014:-.014)));
}
function hatBar(x,y,z,w,h,d,col,st,stitchCol){
 const windows=hatWindows(y,h), rects=[[x-w*.5,x+w*.5,z-d*.5,z+d*.5]];
 for(const [a,b,c,e] of windows){
  for(let i=rects.length-1;i>=0;i--){
   const [l,r,k,f]=rects[i],L=Math.max(l,a),R=Math.min(r,b),K=Math.max(k,c),F=Math.min(f,e);
   if(L>=R||K>=F)continue;
   rects.splice(i,1,[l,L,k,f],[R,r,k,f],[L,R,k,K],[L,R,F,f]);
  }
 }
 for(const [l,r,k,f] of rects){
  if(r-l<.001||f-k<.001)continue;
  B('Hat',[(r+l)*.5,y,(f+k)*.5],[r-l,h,f-k],col,st);
  if(!stitchCol)continue;
  const ty=y+h*.5+.003,t=.012,aligned=(a,b)=>Math.abs(a-b)<.00001;
  for(const [a,b,c,e] of windows){
   for(const [edge,sign] of [[a,-1],[b,1]]){
    const from=Math.max(k,c),to=Math.min(f,e),thick=Math.min(t,r-l);
    if(to-from>.002&&(sign<0?aligned(r,edge):aligned(l,edge)))
     hatBar(edge+sign*thick*.5,ty,(from+to)*.5,thick,.009,to-from,stitchCol,st);
   }
   for(const [edge,sign] of [[c,-1],[e,1]]){
    const from=Math.max(l,a),to=Math.min(r,b),thick=Math.min(t,f-k);
    if(to-from>.002&&(sign<0?aligned(f,edge):aligned(k,edge)))
     hatBar((from+to)*.5,ty,edge+sign*thick*.5,to-from,.009,thick,stitchCol,st);
   }
  }
 }
}
const crowns=[
 {felt:'#444138',edge:'#5c533d',band:'#655648',seam:'#ab8b60',rx:.488,rz:.251,sweep:.030},
 {felt:'#294342',edge:'#466964',band:'#582d48',seam:'#c2a277',rx:.518,rz:.278,sweep:.046},
 {felt:'#392839',edge:'#654451',band:'#82394c',seam:'#d9b677',rx:.553,rz:.291,sweep:.079},
];
for(let r=1;r<=3;r++){
 const st=[r,r],S=crowns[r-1],n=23;
 for(let i=0;i<n;i++){
  const f=(i+.5)*2/n-1,x=S.rx*f,z=-.037;
  // Turn up only the far edge. The heel of the leather on either side keeps the opening enclosed.
  const h=.029,y=.008+S.sweep*E(Math.abs(f),.72,1)*(f>0?1:.53);
  const half=S.rz*Math.sqrt(1-.70*f*f),w=2*S.rx/n+.0006;
  hatBar(x,y,z,w,h,2*half,S.felt,st,S.seam);
  hatBar(x,y+.010,z+half-.012,w,.016,.024,S.edge,st);
  hatBar(x,y+.009,z-half+.009,w,.012,.018,S.edge,st);
 }
 for(const [cy,cx,cz,rx,rz,h,col] of [
  [.045,-.012,-.039,.247,.177,.058,S.band],
  [.089,-.026,-.050,.224,.160,.051,S.felt],
  [.133,-.044,-.061,.190+(r-1)*.008,.145,.045,S.felt],
  [.168+(r-1)*.006,-.062,-.073,.148+(r-1)*.015,.113,.035,S.edge],
 ]){
  const n=15;
  for(let i=0;i<n;i++){
   const f=(i+.5)*2/n-1,d=rz*Math.pow(1-Math.pow(Math.abs(f),1.85),.56);
   hatBar(cx+rx*f,cy,cz,2*rx/n+.0003,h,2*d,col,st);
  }
 }
 hatBar(.118,.057,.127,r===1?.051:.066,.034,.027,r===1?S.seam:C.gold,st);
 if(r===3)hatBar(.118,.063,.144,.034,.021,.014,C.bright,st);
 hatBar(.247,.034,-.164,.077,.052,.066,S.band,st);
 hatBar(.247,.058,-.166,.052,.027,.049,S.seam,st);
 for(let i=0;i<8;i++){const u=i/7;B('Quill',[.14*u,.194*u,-.117-.018*u],[.041,.039,.037],r===1?S.seam:C.gold,st)}
 // Broad scalloped vanes are swept, not helmets or decorative vertical rods.
 for(let i=0;i<18;i++){
  const u=i/17,x=(r===1?.216:r===2?.337:.410)*u;
  const y=(.078+.018*r)*Math.sin(PI*u)-(.08+.016*r)*u*u,z=-.117-.034*u;
  const hw=(.055+.013*r)*Math.sin(PI*(.03+.93*u))*(1-.23*u);
  B('Vane',[x,y,z],[.034,.025,.039],r===2?'#aabbb5':C.linen,st);
  for(const side of [-1,1]){
   const barb=i%4===0?.81:1;
   B('Vane',[x+.012,y+side*hw*.55*barb,z-.008],[.033,hw*1.35*barb+.010,.037],r===2?(i%4===0?'#adc4ba':'#cfe1cd'):(i%4===0?C.milk:C.snow),st);
  }
 }
}
for(let i=0;i<15;i++){
 const u=i/14,x=-.025+.33*u,y=.025+.49*u-.22*u*u,z=-.142-.10*u,barb=.027+.034*Math.sin(PI*u);
 B('Vane',[x,y,z],[.048+barb*.67,.061,.041],u>.80?C.linen:C.berry,elite);
 B('Vane',[x+.024,y+.014,z+.017],[.038,.052,.025],u>.80?C.bright:C.nose,elite);
}
// The rank changes the silhouette and material of whole garments. Connections stay
// on the same FK bones so the secondary-motion solver receives the real mesh parts.
for(let r=1;r<=3;r++){
 const st=[r,r],S=garb[r-1];
 for(const [y,rx,rz,h,col] of [
  [.016,.205,.135,.09,S.shade],[.09,.205,.146,.084,S.main],[.17,.202,.16,.085,S.main],
  [.25,.211,.169,.085,S.main],[.332,.229,.173,.088,S.light],[.409,.248,.16,.072,S.main],[.462,.191,.132,.056,S.shade],
 ])slice('Body',0,y,0,rx,rz,h,col,st);
 for(const side of [-1,1]){
  stitch('Body',[side*.145,.44,.103],[0,.32,.178],r===3?.022:.017,r===3?C.bright:C.linen,st);
  stitch('Body',[side*.136,.27,.12],[side*.17,.025,.093],.013,S.edge,st);
  B('Body',[side*.153,.07,.111],[.072,.017,.026],r===1?S.binding:C.gold,st);
 }
 // First rank short shoulder cape; middle long, cool flare; final broad off-axis cape.
 for(let i=0;i<5;i++){
  const u=i/4, x=.053+u*(r===3?.024:.036),y=-.035-.059*i,z=-.072-.032*u;
  const w=r===1?.193+.081*u:r===2?.241+.083*u:.276+.137*u;
  B('Cape',[x,y,z],[w,.084,.055],i===0?S.capeTop:S.cape,st);
  B('Cape',[x+w*.49,y-.001,z+.008],[r===3?.023:.017,.081,.043],S.binding,st);
 }
 if(r===1){
  for(let i=0;i<2;i++){
   const x=.095+.028*i,y=-.016-i*.050,z=-.038-i*.019,w=.22-i*.029;
   B('CapeHem',[x,y,z],[w,.066,.049],S.cape,st);
   B('CapeHem',[x+.02,y-.027,z+.002],[w-.028,.017,.048],S.binding,st);
  }
 }else{
  const n=r===2?6:9;
  for(let i=0;i<n;i++){
   const u=i/(n-1),x=.072+u*(r===3?.105:.06),y=-.024-(r===3?.039:.043)*i,z=-.039-.15*u;
   const w=(r===3?.403:.349)-(r===3?.13:.10)*u;
   B('CapeHem',[x,y,z],[w,.074,.054],i>=n-2?S.capeTop:S.cape,st);
   B('CapeHem',[x+w*.48,y,z+.003],[r===3?.023:.017,.071,.061],S.binding,st);
   if(r===3&&i>=4){
    const y2=y-.035-.055*u,z2=z-.025;
    B('CapeHem',[x-.045,y2,z2],[.103-.039*u,.082,.054],C.blood,st);
    B('CapeHem',[x+.201,y-.043,z-.035],[.118-.049*u,.082,.052],S.capeTop,st);
    B('CapeHem',[x+.232,y-.049,z-.033],[.022,.079,.054],S.binding,st);
   }
  }
  // Sewn side panels flare away from the hips, leaving a true opening at the tail root.
  const nPanels=r===2?9:6;
  for(const side of [-1,1])for(let i=0;i<nPanels;i++){
   const u=i/(nPanels-1),x=-.035+side*(.222+.100*u),y=-.005-(r===2?.052:.047)*i,z=-.047-.084*u,w=.148-.038*u;
   B('Tails',[x,y,z],[w,.069,.069],i>nPanels-3?S.light:S.main,st);
   B('Tails',[x+side*w*.40,y+.003,z+.043],[r===3?.026:.019,.065,.016],S.binding,st);
  }
 }
 if(r===3){
  // Raised feather-shaped shoulder guard, leaving the elbow and silhouette of the sword arm unchanged.
  for(let i=0;i<6;i++){
   const u=i/5,x=.045+.156*u,y=-.062+.131*u,z=-.007-.069*u;
   B('ArmL',[x,y,z],[.091-.036*u,.065-.014*u,.18-.103*u],i%2?C.gold:S.light,st);
   B('ArmL',[x+.016,y+.016,z+.060-.02*u],[.047,.028,.041],i===5?C.bright:C.gold,st);
  }
 }
}
for(let i=0;i<4;i++)B('Body',[0,.27-.068*i,.171-.009*i],[.027,.027,.02],C.gold);
stitch('Body',[-.191,.446,.09],[.165,.054,.123],.052,C.plum);B('Body',[.004,.243,.184],[.064,.052,.025],C.gold);B('Body',[.004,.243,.202],[.036,.025,.012],C.plum);
slice('Hip',0,.032,0,.213,.148,.072,C.blood);B('Hip',[0,.035,.147],[.066,.052,.025],C.gold);
B('Body',[.195,.402,.132],[.067,.07,.037],C.gold);
// Three overlapping longitudinal lobes per articulated link. Radii taper transversely only;
// each segment still covers the full .15-unit joint spacing even when it turns in a cast.
for(let i=0;i<8;i++){const j='Tail'+i;
 for(let h=0;h<3;h++){const tip=i===7,rr=.077-.0045*(i+h/3),r=tip?rr*(1-.18*h):rr,z=-.068*h,len=tip&&h===2?.071:.104;
  const col=tip?(h===0?C.ledge:C.milk):h===2&&(i===1||i===3||i===5)?C.shadow:(i%2?C.slate:C.fur);
  B(j,[0,0,z],[r*1.35,r*1.73,len],col);
  for(const side of [-1,1])B(j,[side*r*.73,0,z],[r*.49,r*1.16,len*.98],col);
 }
}
// Rapier built down the local +Z axis. Swept hilt wires and pommel remain rigid children of the paw.
B('Rapier',[0,0,-.015],[.041,.046,.206],C.plum);B('Rapier',[0,0,-.145],[.061,.065,.061],C.gold);
B('Rapier',[0,0,.107],[.254,.029,.035],C.gold);for(let side of [-1,1]){let arc=points(10,u=>[side*(.04+.069*Math.sin(PI*u)),-.05*Math.sin(PI*u),-.087+.19*u]);for(let i=1;i<arc.length;i++)stitch('Rapier',arc[i-1],arc[i],.016,C.gold)}
for(let i=0;i<12;i++){let u=i/12,w=.054*(1-u*.83);B('Rapier',[0,0,.147+i*.076],[w,.027*(1-u*.6),.077],i<2?C.steel:C.edge);if(i<9)B('Rapier',[-w*.28,.009,.147+i*.076],[w*.37,.012,.077],C.steel)}
const data={name:'Кіт у чоботях',no:39,price:3,role:'melee',class:'Чемпіон / Мечник',origin:'Царський двір',hp:[720,1296,2333],atk:[55,99,178],as:ATTACK_RATE,range:1,move:1.75,mana:100,colors:[C.fur,C.teal,C.blood,C.gold,C.linen],q:'Виклик на дуель',qt:'Виклик сусідньому ворогу з найменшим поточним здоров’ям у пунктах. У двобої лише звичайні атаки, без інших умінь і лікування. Єдиний переможець здобуває +5 / +8 / +12 до атаки в матчі; нічия нічого не дає.',p:'Умовні бонуси альянсів',pt:'Духи: Подвійна шкода Delta Slam лише за власної участі. Дракони: лише після перемоги відновлює 50% від максимального здоров’я. На стенді альянси не симулюються.',e2:'Розділені поли камзола; зіткнення клинків і рипост є постановкою.',e3:'Парадний плюмаж, золотий наплічник, довший плащ.',notes:'Рапіра й хват у правій лапі, рухомі пера, хвіст і півплащ. Стенд показує двох фехтувальників і вибраний результат; не зберігає бонусів між матчами.',ref:'./assets/puss-39-ref.webp'};
info[H]=data; MODELS[H]={joints,parts,baseEuler,meta:{id:H,version:'1.0.1',name:data.name,no:39,archetype:'Duelist',weapon:'rapier',deathEffect:'voxel_fracture_v1',skills:{q:{id:'duel',duration:DUEL_DURATIONS,victoryAtk:DUEL_VICTORY_ATK,target:'lowestAbsoluteHpAdjacentEnemy',regularAttacksOnly:true,activeHealing:false,noDrawReward:true,rank3Redirect:'outsideEnemiesTargetingDuelistExceptPartner'},p:{elementalCharge:{alliance:'Spirit',on:'ownDeltaSlamParticipation',damageMultiplier:2},willOfTheBullsnake:{alliance:'Dragon',on:'wonDuel',healsMaxHpFraction:.5},enabledInPreview:false}}}};
const dur=(a,r)=>a==='cast'?duelEnd(r)+.3:({idle:2.6,walk:WALK_CYCLE,attack:1.13,hit:.72,stun:1.44,knock:1.08,jump:.96,victory:2.36,death:1.8})[a]||1.13;
const strikeTimes=[.48,.55,.44];const variant=()=>((attackIndex||0)%3+3)%3;
const dist=()=>training.preset==='custom'?Math.max(.5,training.distance):training.preset==='near'?1.47:training.preset==='far'?3.45:1.48;
const valid=()=>training.enabled&&dist()<=1.72,target=()=>customAim||[0,1.10,dist()-.13];
function basis(x,y,z,p){return [...x,0,...y,0,...z,0,...p,1]}
const frameDown=(p,dir,pole)=>{const y=mul(norm(dir),-1),z=norm(sub(pole,mul(y,dot(pole,y)))),x=norm(cross(y,z));return basis(x,y,norm(cross(x,y)),p)};
const hingeDown=(p,d,ax)=>{const y=mul(norm(d),-1),z=norm(cross(ax,y));return basis(norm(cross(y,z)),y,z,p)};
function thrustMatrix(p,d){const z=norm(d),x=norm(cross(Math.abs(z[1])>.94?[1,0,0]:[0,1,0],z));return basis(x,norm(cross(z,x)),z,p)}
function elbow(o,p,pole,reach){const along=norm(sub(p,o)),len=Math.min(reach,Math.max(.14,Math.hypot(...sub(p,o)))),a=.303,b=.261,ex=(a*a-b*b+len*len)/(2*len),h=Math.sqrt(Math.max(0,a*a-ex*ex)),side=norm(sub(pole,mul(along,dot(pole,along))));return[add(add(o,mul(along,ex)),mul(side,h)),add(o,mul(along,len))]}
const project=(v,u)=>sub(v,mul(u,dot(v,u)));
function swordWrist(body,m,p,blade,aim){
 const wrist=vfxPoint(body,...p),arm=norm(sub(wrist,vfxPoint(body,...m)));
 const dir=(x)=>norm(sub(vfxPoint(body,...add(p,x)),wrist));
 // Bias the forearm's natural bend plane with a small downward/supinated guide,
 // avoiding an independently aimed sword or a palm pointing across its own forearm.
 const guided=add(arm,mul(dir([.25,-1,-.42]),1.05)),c=Math.cos(gripCant),s=Math.sin(gripCant);
 const guidePerp=u=>{const a=project(guided,u);return Math.hypot(...a)>.001?norm(a):norm(project(dir([-1,0,0]),u))};
 let d=dir(blade);
 if(aim>0){
  const to=sub(target(),wrist),straight=norm(to),k=guidePerp(straight),delta=Math.asin(Math.min(.9,gripLength*s/Math.hypot(...to)));
  const aimed=sub(mul(straight,Math.cos(delta)),mul(k,Math.sin(delta)));
  d=norm(mix(d,aimed,aim));
 }
 const theta=Math.acos(Math.max(-1,Math.min(1,dot(arm,d)))),limit=73*PI/180;
 if(theta>limit&&aim<.99999)d=add(mul(arm,Math.cos(limit)),mul(norm(project(d,arm)),Math.sin(limit)));
 const k=guidePerp(d),hand=add(mul(d,c),mul(k,s)),x=norm(cross(d,k)),y=mul(hand,-1);
 return basis(x,y,norm(cross(x,y)),wrist);
}
function interpolate(seq,t){for(let i=1;i<seq.length;i++)if(t<=seq[i][0])return mix(seq[i-1][1],seq[i][1],E(t,seq[i-1][0],seq[i][0]));return seq.at(-1)[1]}
const guard=[-.343,.190,.282],off=[.36,.157,-.025],neutralDir=[-.22,.155,.96];
// Three screen-readable sabre phrases, keeping the native rigid rapier in the right paw.
const cuts=[
 {draw:.205,drive:.165,through:.142,settle:.425,travel:.214,sink:.022,
  load:[-.630,.265,.122],edge:[-.94,.18,.32],impact:[-.224,.252,.499],finish:[.108,.215,.416],exit:[.79,.15,.61],
  coil:[-3,-38,3],turn:[4,0,-2],carry:[7,32,-8],offLoad:[.332,.251,.189],offCarry:[.49,.174,-.236]},
 {draw:.232,drive:.165,through:.162,settle:.435,travel:.113,sink:.050,
  load:[-.411,.725,.111],edge:[-.28,.947,-.13],impact:[-.214,.333,.490],finish:[.071,.079,.396],exit:[.49,-.69,.55],
  coil:[-13,-15,11],turn:[11,-2,-4],carry:[14,21,-11],offLoad:[.442,.51,.245],offCarry:[.489,.186,-.246]},
 {draw:.195,drive:.158,through:.151,settle:.415,travel:.166,sink:.115,
  load:[-.503,.015,.180],edge:[-.64,-.42,.63],impact:[-.242,.210,.505],finish:[-.011,.593,.331],exit:[.49,.695,.51],
  coil:[15,-23,-10],turn:[10,-3,-5],carry:[-9,24,7],offLoad:[.463,.125,.246],offCarry:[.497,.268,-.214]},
];
const reversal={...cuts[0],draw:.213,travel:.262,sink:.034,load:[.048,.322,.357],edge:[.75,.28,.59],finish:[-.535,.229,.424],exit:[-.84,-.04,.55],
 coil:[-7,37,8],turn:[8,3,-4],carry:[8,-32,-5],offLoad:[.39,.46,.085],offCarry:[.50,.225,-.27]};
const thrustReply={draw:.136,drive:.092,through:.09,settle:.325,travel:.175,sink:.020,
 load:[-.365,.325,.257],edge:[-.12,.64,.76],impact:[-.193,.295,.520],finish:[-.224,.259,.474],exit:[.14,.11,.99],
 coil:[-2,-9,2],turn:[7,-7,0],carry:[3,2,-3],offLoad:[.34,.285,.079],offCarry:[.475,.225,-.15]};
// The fur follows fixed length bones; clearance rotates a bone instead of scaling or
// independently pushing a box. Collision uses rig-local segmented coat boxes in world space.
const tailCollisionJoints=['Hip','Body','Cape','CapeHem','Tails','ThighR','ThighL','ShinR','ShinL','BootR','BootL'];
const tailGroups=[1,2,3].map(rank=>{
 const groups=new Map();
 for(const p of parts){
  if(!tailCollisionJoints.includes(p.j)||rank<p.st[0]||rank>p.st[1])continue;
  // Split the two coat flaps: the opening is real empty space, not a solid block.
  const key=['Tails','Cape','CapeHem'].includes(p.j)?p.j+(p.c[0]<0?'R':'L')+Math.round(p.c[1]*9):p.j;
  if(!groups.has(key))groups.set(key,{joint:p.j,lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]});
  const g=groups.get(key);
  for(let k=0;k<3;k++){g.lo[k]=Math.min(g.lo[k],p.c[k]-p.s[k]*.5);g.hi[k]=Math.max(g.hi[k],p.c[k]+p.s[k]*.5)}
 }
 return [...groups.values()].map(({joint,lo,hi})=>({joint,mid:mix(lo,hi,.5),half:mul(sub(hi,lo),.5)}));
});
const tailMatrices=(view,rank)=>tailGroups[rank-1].map(g=>{
 const m=view.W[view.jidx[g.joint]],axis=[m.slice(0,3),m.slice(4,7),m.slice(8,11)];
 return {point:vfxPoint(m,...g.mid),axis,half:g.half,joint:g.joint};
});
function tailDistance(p,g){
 const rel=sub(p,g.point),c=g.axis.map(axis=>dot(rel,axis)),q=c.map((x,i)=>Math.abs(x)-g.half[i]);
 // Outside: true Euclidean distance to edge/corner. Inside: nearest face.
 const d=q.map((x,i)=>Math.max(0,x)*(c[i]<0?-1:1)),length=Math.hypot(...d);
 if(length>1e-8)return {distance:length,normal:add(add(mul(g.axis[0],d[0]/length),mul(g.axis[1],d[1]/length)),mul(g.axis[2],d[2]/length))};
 const i=q.indexOf(Math.max(...q));return {distance:q[i],normal:mul(g.axis[i],c[i]<0?-1:1)};
}
const tailRadius=i=>.092-.005*i;
const tailAxis=(m,axis)=>m.slice(axis*4,axis*4+3);
function fitTail(view,rank){
 const {W,jidx:I}=view,hip=W[I.Hip],hipLeft=mul(tailAxis(hip,0),-1);
 const desired=Array.from({length:tailCount},(_,i)=>mul(tailAxis(W[I['Tail'+i]],2),-1));
 const obstacles=tailMatrices(view,rank);
 let joint=vfxPoint(hip,...tailSocket),previous=desired[0];
 for(let i=0;i<tailCount;i++){
  const wish=i?norm(mix(desired[i],norm(add(previous,sub(desired[i],desired[i-1]))),.72)):desired[i];
  const r=tailRadius(i),near=obstacles.filter(g=>Math.hypot(...sub(g.point,joint))<Math.hypot(...g.half)+tailBone+r+.065);
  let d=wish;
  for(let iter=0;iter<7;iter++){
   let force=[0,0,0];
   for(const t of i===0?[.68,1]:[.37,.72,1]){
    const p=add(joint,mul(d,tailBone*t));
    force[1]+=Math.max(0,r+.011-p[1])*1.9;
    for(const g of near){
     if(i===0&&t<.95&&g.joint==='Hip')continue; // anatomical socket, soft fur joining the rump
     const {distance,normal}=tailDistance(p,g);
     if(distance<r+.014)force=add(force,mul(normal,(r+.014-distance)*(g.joint==='Cape'||g.joint==='CapeHem'?1.7:1)));
    }
   }
   if(Math.hypot(...force)<1e-5)break;
   // Apply only angular correction, preserving fixed joint distances down the entire chain.
   const tangent=sub(force,mul(d,dot(force,d))),f=Math.hypot(...tangent);
   if(f<1e-6)d=norm(add(d,mul(hipLeft,.14)));
   else d=norm(add(d,mul(tangent,Math.min(15,.37/f))));
  }
  const z=mul(d,-1),left=mul(hipLeft,-1),x=norm(sub(left,mul(z,dot(z,left)))),y=norm(cross(z,x));
  W[I['Tail'+i]]=basis(x,y,z,joint);
  joint=add(joint,mul(d,tailBone));previous=d;
 }
}
function pose(A,t,r,v,view=viewer){
 const I=view.jidx,W=view.W,P=view.pose,n=dur(A,r),u=clamp(t/n),phase=TAU*u;
 for(const p of P){p.r=[0,0,0];p.t=[0,0,0];p.w=0}
 const rot=(j,x,y,z)=>{P[I[j]].r=[x,y,z]},tr=(j,x,y,z)=>{P[I[j]].t=[x,y,z]};
 let prep=0,fwd=0,sweep=0,lunge=0,recoil=0,parry=0,salute=0,hop=0,dead=0,roll=0,gait=0,blade=neutralDir.slice(),rh=guard.slice(),lh=off.slice(),tipAim=0;
 let swing=A==='attack';let cv=v,at=t,stepWindow=undefined,duelBeat=-1,cutTorso=[0,0,0],sink=0,raised=0;
 let invocationLift=0,invocationRelease=0;
 if(A==='cast'){
   // Opening illusion: show a high torch-like blade, then trace the arena
   // around the body with an outward crescent and an open counter-hand.
   // Ease back to the untouched guard before the first wide cut loads.
   invocationLift=pulse(t,.020,.210,.250,.447);
   invocationRelease=pulse(t,.215,.375,.385,.544);
   const beats=HERO_BEATS[r-1],beat=beats.findIndex(x=>t>=x-.40&&t<=x+.42);
   if(beat>=0){
    duelBeat=beat;cv=beat%3;at=t-beats[beat]+strikeTimes[cv];swing=true;stepWindow=.405;
   }
   if(r>1)parry=pulse(t,RIVAL_FIRST-.12,RIVAL_FIRST,RIVAL_FIRST+.08,RIVAL_FIRST+.32);
   const rivalHit=RIVAL_BEATS[r-1].find(x=>t>=x&&t<x+.26&&(r===1||x!==RIVAL_FIRST));
   if(rivalHit!==undefined)recoil=.58*pulse(t,rivalHit,rivalHit+.065,rivalHit+.109,rivalHit+.26);
 }
 const reply=A==='cast'&&duelBeat===1&&r>1,decisive=A==='cast'&&duelBeat===HERO_BEATS[r-1].length-1;
 const evade=0;
 if(A==='hit'){
  recoil=pulse(t,0,.074,.105,.305);
  rh=mix(rh,[-.386,.104,.206],recoil);blade=mix(blade,[-.505,-.26,.78],recoil);lh=mix(lh,[.493,.253,-.048],recoil);
 }
 if(A==='knock'){recoil=pulse(t,.015,.21,.38,.9);hop=.16*Math.sin(u*PI)}
 if(swing){
  const h=strikeTimes[cv],move=reply?thrustReply:duelBeat===3?reversal:cuts[cv];
  const draw=move.draw,drive=move.drive,through=move.through,settle=Math.min(.418,move.settle);
  const coilAt=h-draw,readyAt=Math.max(.018,coilAt-.19),loadHold=Math.min(h-.088,coilAt+.040);
  prep=pulse(at,readyAt,coilAt,loadHold,h+.035);
  fwd=pulse(at,h-drive,h,h+.045,h+(decisive?.409:reply?.290:settle));
  sweep=pulse(at,h-.040,h+through*.79,h+through,h+settle);
  // Only steer into the exact blade/target intersection around contact; the held
  // follow-through can travel out the other side instead of turning into a thrust.
  tipAim=pulse(at,h-.105,h,h+.007,h+(reply?.122:.108));
  const cutDrive=decisive?move.travel+.041:move.travel;
  lunge=cutDrive*fwd;roll=move.carry[2]*sweep;
  cutTorso=move.coil.map((c,i)=>c*prep+move.turn[i]*fwd+move.carry[i]*sweep);
  sink=move.sink*(prep+.33*fwd+.22*sweep);
  raised=!reply&&cv===1?prep:0;
  rh=interpolate([[readyAt,guard],[coilAt,move.load],[loadHold,move.load],[h,move.impact],[h+through,move.finish],[h+settle,guard]],at);
  blade=interpolate([[readyAt,neutralDir],[coilAt,move.edge],[loadHold,move.edge],[h,[0,.02,1]],[h+through,move.exit],[h+settle,neutralDir]],at);
  lh=mix(mix(off,move.offLoad,prep),move.offCarry,Math.max(fwd*.63,sweep));
 }
 if(reply){
  // The prompt answer after the blade catch stays compact, in counterpoint to
  // the broad cuts. Preserve the authored hip/hem clearance through that exchange.
  const h=strikeTimes[cv],draw=.132,through=.085,settle=.305;
  prep=pulse(at,h-.46,h-draw,h-draw+.024,h+.005);fwd=pulse(at,h-.071,h,h+.037,h+.28);
  sweep=pulse(at,h-.033,h+through*.9,h+through,h+settle);lunge=.192*fwd;roll=-1.4*sweep;tipAim=fwd;sink=0;
  cutTorso=[6*fwd-4*prep,14*prep-21*fwd-13*sweep,.78*roll];
  rh=interpolate([[0,guard],[h-draw,[-.37,.30,.275]],[h,[-.201,.30,.526]],[h+through,[-.252,.240,.496]],[h+settle,guard]],at);
  blade=interpolate([[0,neutralDir],[h-draw,[-.07,.69,.76]],[h,[0,.02,1]],[h+through,[.14,.11,.99]],[h+settle,neutralDir]],at);
  lh=mix(mix(off,[.475,.225,-.16],fwd),[.34,.285,.079],prep);
 }
 if(evade){rh=mix(rh,[-.413,.155,.224],evade);blade=mix(blade,[-.58,.08,.82],evade);lh=mix(lh,[.44,.165,-.126],evade)}
 if(parry){rh=mix(rh,[-.385,.405,.326],parry);blade=mix(blade,[.37,.84,.42],parry);tipAim*=1-parry}
 if(invocationLift||invocationRelease){
  const lift=invocationLift,release=invocationRelease;
  rh=mix(mix(rh,[-.425,.654,.255],lift),[-.530,.390,.330],release);
  blade=mix(mix(blade,[-.19,.96,.20],lift),[-.58,.44,.67],release);
  lh=mix(mix(lh,[.493,.294,.237],lift),[.599,.306,.090],release);
  cutTorso=add(cutTorso,[-7*lift+7*release,15*lift-19*release,-5*lift+13*release]);
 }
 if(A==='victory'){salute=pulse(t,.06,.47,1.40,2.13);rh=mix(rh,[-.415,.45,.212],salute);blade=mix(blade,[-.43,.88,.15],salute);lh=mix(lh,[.30,.25,.19],salute)}
 if(A==='walk'){
  gait=Math.cos(phase);
  rh=[-.363,.035,.16-.058*gait];lh=[.341,.021,.113+.137*gait];
  blade=[-.33,-.53,.81];
 }
 if(A==='jump'){const rise=Math.sin(PI*u);hop=.35*rise**1.35;rh[1]+=.14*rise;lh[1]+=.16*rise;blade=mix(blade,[-.12,.71,.70],rise)}
 if(A==='death'){dead=E(u,0,.27);rh=mix(rh,[-.435,.022,.03],dead);blade=mix(blade,[-.79,.03,.44],dead)}
 // Fade staged footwork and cape momentum before the duel clock closes.
 if(A==='cast'){
  const end=duelEnd(r)+.28,fade=1-E(t,end-.11,end);
  prep*=fade;fwd*=fade;lunge*=fade;sweep*=fade;roll*=fade;tipAim*=fade;sink*=fade;cutTorso=mul(cutTorso,fade);
  rh=mix(guard,rh,fade);lh=mix(off,lh,fade);blade=mix(neutralDir,blade,fade);
 }
 const idle=Math.sin(phase),stun=A==='stun'?1:0,breath=A==='idle'?idle:0;
 // Settle over the back leg on preparation; lead leg receives weight after placement.
 // Guard keeps the same pair of support spots instead of tipping side to side.
 tr('Root',-.054*fwd+(reply?.021:.032)*prep-(reply?0:.019)*sweep-.090*evade-.025*parry,hop-.027*fwd-.03*recoil-.025*evade-.61*dead,.025+lunge-(reply?.062:.065)*prep-.070*recoil-.043*parry-.046*evade);
 rot('Root',0,0,-74*dead);tr('Hip',0,-.017-.018*Math.abs(gait),0);
 rot('Hip',reply?2+6*fwd:2+5*fwd+cutTorso[0]*.15,7+(reply?-9*fwd:.23*cutTorso[1])+4*gait,-.6+roll*(reply?.15:.18)+stun*3*Math.sin(phase*2));
 rot('Body',4+cutTorso[0]-13*recoil-6*parry,14+cutTorso[1]+3*gait-8*evade+6*parry,-3+cutTorso[2]+stun*5*Math.sin(phase)+13*evade-4*parry);
 tr('Body',0,.0036*breath,.0021*breath);
 rot('Neck',-4+5*recoil-.35*cutTorso[0],-9-.61*cutTorso[1]+5*fwd,2-.22*cutTorso[2]);rot('Head',-3-3*fwd+3*salute+.72*breath-9*invocationLift+2*invocationRelease,stun?11*Math.sin(phase):2.5*breath+5*evade-12*invocationRelease,-2-2*prep+3*salute-3*evade-4*invocationLift+5*invocationRelease);
 rot('Hat',-4,9,-9);rot('Quill',5*Math.sin(phase-.5)+10*sweep,7*prep,-5+10*fwd);rot('Vane',.9*Math.sin(phase),0,4*Math.sin(phase-1.1)-8*fwd);
 rot('Cape',reply?12+8*prep+20*fwd:12+6*prep+18*fwd,reply?2+6*sweep:2-.28*cutTorso[1]+8*sweep,16+(reply?0:.20*cutTorso[2]));rot('CapeHem',8+19*pulse(at,.4,.58,.68,.97)*Number(swing)+3*Math.sin(phase-.7),0,1);
 rot('Tails',6+9*fwd+5*gait,3*idle,0);
 // Start rearward and away from the cape, then let the length carry the secondary motion.
 const tailPitch=[-11,4,14,18,21,19,17,13],tailYaw=[13,12,12,14,-5,-12,-12,-9];
 for(let i=0;i<tailCount;i++){
  const sway=Math.sin(phase-i*.49),snap=Math.sin(phase*.75-i*.45);
  rot('Tail'+i,tailPitch[i]+sway*(i?3.2:1.7)+4*recoil,
      tailYaw[i]+sway*(i?4.1:9)+snap*stun*3,
      2.5*sway);
 }
 if(A==='walk'){
  const weight=Math.sin(phase-.22),rise=-.5*(1+Math.cos(2*phase+.3));
  tr('Root',-.032*weight,.033*rise,.022);
  tr('Hip',0,-.017,0);rot('Hip',2,5*gait,-2.35*weight);
  rot('Body',5,-9*gait,1.3*weight);rot('Neck',-4,2*gait,-.6*weight);
  rot('Head',-2-.7*rise,1.4*gait,.36*weight);
  rot('Cape',16+2.6*Math.sin(2*phase-.66),-2.6*Math.sin(phase-.56),11+2.8*Math.sin(phase-.69));
  rot('CapeHem',8+3.4*Math.sin(2*phase-.95),0,1.4*Math.sin(phase-.66));
 }
 for(let k of ['R','L']){let s=k==='R'?-1:1;rot('Ear'+k,7*recoil-6*prep,3*s,-s*(4+11*recoil));const lead=k==='R'?1:-1;
  rot('Thigh'+k,-22+lead*(-15-24*fwd+gait*24)-hop*46,lead*9,s*19);rot('Shin'+k,34+lead*(6+12*fwd)-gait*13*lead+hop*65,0,0);
  rot('Boot'+k,-12+lead*(9+11*fwd-gait*11)-hop*20,0,-s*17)}
 view._fk(0);
 // Plant the lowest sole for authored ground motion. Four toe/heel samples per side;
 // translation is uniform, so the existing FK matrices stay exact without a second FK.
 if(A!=='jump'&&A!=='knock'&&A!=='death'&&A!=='walk'){
  plantFencingFeet(W,I,P,{clip:A,t,swing,at,h:strikeTimes[cv],variant:cv,tailWindow:stepWindow,reply,decisive,sink,hasParry:r>1});
 }else if(A==='walk'){
  plantWalkingFeet(W,I,P,t);
 }
 // The original roll sends the hip below the ground once the body lies on its side.
 // Raise the entire fallen figure, not just the tail socket, so attachment stays exact.
 if(A==='death'){
  const hm=W[I.Hip],point=vfxPoint(hm,...tailSocket),dy=Math.max(0,.103-point[1]);
  if(dy){P[I.Root].t[1]+=dy;for(const m of W)m[13]+=dy}
 }
 if(useForgeTail)fitTail(view,r);
 // Elbow on the lower outside of the shoulder–wrist line; no mirrored/backward hinge branch.
 // The forearm bends toward the target and the sword is a literal rigid child of the closed paw.
 for(const k of ['R','L']){const right=k==='R',sg=right?-1:1,o=[sg*.253,.395,.005],p=right?rh:lh;
  const pole=right?[-.27-.13*prep-.18*raised,-.94+.19*raised,-.39-.22*fwd]:[.95,-.66,-.15];
  const [m,end]=elbow(o,p,pole,right?.552:.561),Bod=W[I.Body],upper=sub(m,o),lower=sub(end,m);
  const hinge=norm(cross(lower,upper)),joint=(at,d)=>right?hingeDown(at,d,hinge):frameDown(at,d,[0,0,1]);
  W[I['Arm'+k]]=mvMul(Bod,joint(o,upper));W[I['Fore'+k]]=mvMul(Bod,joint(m,lower));
  if(right){W[I.PawR]=swordWrist(Bod,m,end,blade,tipAim);W[I.Rapier]=mvMul(W[I.PawR],mvTRS(gripOffset,gripQ));W[I.Tip]=mvMul(W[I.Rapier],mvTRS([0,0,1.02],[0,0,0,1]));}
  else W[I.PawL]=mvMul(Bod,thrustMatrix(end,[sg*.6,.03,.7]));
 }
}
const strike=()=>strikeTimes[variant()],castHits=r=>HERO_BEATS[r-1];
function events(A=clip,r=star,v=variant(),z=dist(),enabled=training.enabled){if(!enabled||z>1.72)return [];if(A==='attack')return [{type:'hit',time:strikeTimes[v],amount:data.atk[r-1]}];if(A!=='cast')return [];return [{type:'duel',time:DUEL_START,end:duelEnd(r)},...(r>1?[{type:'parry',time:RIVAL_FIRST}]:[]),...castHits(r).map(t=>({type:'hit',time:t,amount:data.atk[r-1]}))].sort((a,b)=>a.time-b.time)}
let frameCache=new Map(),cacheViewer;
function socketAt(A,t,r,v,z){if(cacheViewer!==viewer){frameCache.clear();cacheViewer=viewer}let time=Math.round(t*240)/240,key=[A,time,r,v,z].join('/');if(frameCache.has(key))return frameCache.get(key);let W=viewer.W,P=viewer.pose;try{viewer.W=[];viewer.pose=viewer._emptyPose();pose(A,time,r,v);const m=viewer.W[viewer.jidx.Rapier];let val=[vfxPoint(m,0,0,.16),vfxPoint(m,0,0,.78),vfxPoint(m,0,0,1.02)];if(frameCache.size>1000)frameCache.clear();frameCache.set(key,val);return val}finally{viewer.W=W;viewer.pose=P}}
function paint(f){let {clip:A,t,star:r}=f,v=variant(),z=dist(),ok=valid(),targetPoint=target();
 let ht=A==='attack'?[strikeTimes[v]]:A==='cast'?castHits(r):[];
 for(const h of ht){if(t>=h-.14&&t<=h+.18){let a=pulse(t,h-.15,h-.045,h+.055,h+.18);let start=Math.max(h-.14,t-.12),series=points(f.small?6:9,k=>socketAt(A,start+(t-start)*k,r,v,z));f.ribbon(series.map(p=>p[2]),.043,C.gold,a*.84);f.ribbon(series.map(p=>p[1]),.072,C.teal,a*.58);f.glow(series.at(-1)[2],.062,C.snow,a*.87)}
  let age=t-h;if(ok&&age>=0&&age<.24){let a=1-E(age,.025,.24);f.glow(targetPoint,.19,C.bright,a*.85);for(let i=0;i<(f.small?3:6);i++){let angle=i*2.399+.3,dir=[Math.cos(angle),Math.sin(angle)*.76+.18,-.34+i%3*.20];f.ribbon(points(5,k=>add(targetPoint,mul(dir,(.03+age*1.35)*(.44+.6*k)))),.015,C.snow,a)}}
 }
 if(A==='cast'&&ok){
  let pa=pulse(t,RIVAL_FIRST-.12,RIVAL_FIRST+.01,RIVAL_FIRST+.06,RIVAL_FIRST+.25);if(r>1&&pa>.004){let [g,m]=socketAt(A,t,r,v,z);f.glow(m,.115,'#95dcd5',pa);f.ribbon(points(13,k=>add(m,[.22*Math.cos(k*PI),.19*Math.sin(k*PI),-.035])),.025,C.hem,pa*.87)}
 }
}

export const model=MODELS.pussInBoots, duration=dur, clipEvents=events;export {data};
export function getRig(){
 const rig=new DomViewer();
 rig.jidx=Object.fromEntries(model.joints.map((j,i)=>[j.n,i]));
 rig.J=model.joints.map(j=>({...j,pi:j.p===null?-1:rig.jidx[j.p]}));
 rig.pos=[0,0];rig.lift=0;rig.face=0;rig.W=[];rig.pose=rig._emptyPose();rig.physics=false;
 return rig;
}
export function sample(rig,action,t,rank,variant=0,aim,legacyTail=false){
 viewer=rig;attackIndex=variant;clip=action;star=rank;customAim=aim;useForgeTail=legacyTail;
 try{pose(action,t,rank,variant,rig);return rig.W;}finally{customAim=undefined;useForgeTail=false;}
}
export function sampleFX(rig,action,t,rank,variant,callback,small=false,enabled=true){
 viewer=rig;attackIndex=variant;training.enabled=enabled;
 try{paint({clip:action,t,star:rank,small,ribbon:(points,width,color,alpha)=>callback({points,width,color,alpha}),
 glow:(pos,width,color,alpha)=>callback({pos,width,color,alpha})});}
 finally{training.enabled=true}
}
export const point=vfxPoint;
