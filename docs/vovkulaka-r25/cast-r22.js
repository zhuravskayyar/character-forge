/* Vovkulaka R22 • Криваве полювання.
 * Original creature acting; scent and a chest-led warning, a grounded
 * committed spring and long right rake, then one short left clearing rake.
 * Preserve the existing skill clock, cue windows, rig and real claw sockets.
 */
import {applyGuardR14,guardHandR14} from './guard-r14.js?forgeRev=840c94e79c2e32e3efd1';
import {rig,eul,rel,bs,add,lobe,track,seedAction,placePaws,reachNails} from './action-rig-r14.js?forgeRev=18722b66da6ba0fe2666';

const END=2.3;
const CUE_RIGHT=Object.freeze({hand:'R',time:.937,from:.804,to:1.064,form:'planted-spring'});
const CUE_LEFT=Object.freeze({hand:'L',time:1.550,from:1.406,to:1.704,form:'finishing-return'});
export const CAST_CUES_R22=Object.freeze([CUE_RIGHT,CUE_LEFT]);
export const CAST_TIMING_R22=Object.freeze({
 duration:END,scent:Object.freeze({start:.075,crest:.249,end:.642}),
 howl:Object.freeze({start:.285,crest:.434,end:.602}),swipes:CAST_CUES_R22,
 settle:Object.freeze({start:1.705,crest:1.864,end:2.245})
});

// x/y/z, pelvis P/Y/R, ribs P/Y/R, absolute gaze P/Y/R additions,
// jaw (closed outside the beats), tail pitch and sweep.
// Rear foot loads well before claw accelerates; tail uncoils on the catch.
const BODY=[
 [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [.093,.025,-.030,.018,1,-1,1,1,-2,0,3,-4,-1,1,1,2],
 [.190,.086,-.175,.032,5,-5,2,6,-6,-2,13,-8,2,2,7,5],
 [.249,.110,-.237,.044,8,-7,3,7,-9,-3,19,-9,3,3,13,9],
 [.313,.126,-.176,-.020,4,-6,2,-3,-9,-2,3,-5,1,13,12,11],
 [.370,.112,-.099,-.078,1,-4,1,-11,-7,-1,-13,-2,0,31,9,13],
 [.434,.074,-.063,-.098,-2,-3,1,-15,-3,0,-25,0,-1,43,9,15],
 [.498,.060,-.096,-.110,0,-4,2,-10,-6,1,-16,-1,-1,30,11,13],
 [.570,.113,-.217,-.162,5,-8,4,0,-11,2,3,-4,0,9,14,16],
 [.642,.168,-.351,-.223,11,-11,5,7,-15,2,10,-7,1,3,21,21],
 [.722,.145,-.321,-.145,9,-14,4,8,-19,0,6,-7,1,3,18,26],
 [.794,.050,-.240,.013,6,-12,1,9,-16,-2,3,-4,1,8,7,21],
 [.866,-.071,-.167,.219,4,-7,-3,10,-8,-3,1,-2,0,13,1,11],
 [.937,-.183,-.192,.382,6,3,-5,11,5,-2,1,0,1,12,-7,-2],
 [1.028,-.243,-.286,.540,11,11,-6,11,19,1,4,3,1,6,-14,-16],
 [1.120,-.245,-.346,.590,13,16,-6,8,23,3,6,6,0,4,-14,-24],
 [1.210,-.200,-.291,.568,12,16,-5,6,22,3,6,6,0,3,-10,-22],
 [1.323,-.119,-.237,.527,9,14,-3,5,16,2,5,4,0,4,-6,-18],
 [1.421,.000,-.216,.512,8,8,0,4,11,0,5,2,0,5,-2,-11],
 [1.550,.173,-.208,.489,8,-3,4,4,-6,-1,5,0,0,8,0,10],
 [1.648,.242,-.237,.445,10,-8,5,5,-14,-3,7,-2,-1,5,2,18],
 [1.746,.195,-.202,.356,8,-7,4,4,-11,-3,6,-2,-1,2,3,16],
 [1.852,.123,-.134,.226,5,-5,2,3,-8,-2,3,-2,0,0,2,10],
 [1.976,.042,-.067,.109,3,-2,1,2,-4,-1,1,-1,0,0,1,6],
 [2.116,.012,-.018,.027,1,-1,0,1,-1,0,0,0,0,0,0,2],
 [END,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];
const FEET={
 R:{lift:.654,plant:.864,returnLift:1.735,returnPlant:1.950,travel:[-.243,0,.758],liftHeight:.231,returnHeight:.165,tilt:.072},
 L:{lift:1.024,plant:1.200,returnLift:1.961,returnPlant:2.216,travel:[.079,0,.398],liftHeight:.156,returnHeight:.131,tilt:.064}
};
const CLAW={
 R:[
 [.625,-2.36,2.18,1.10,1],[.707,-2.61,2.54,1.16,2],[.772,-2.89,2.99,1.35,2],
 [.816,-2.95,3.16,1.63,1],[.858,-2.45,3.18,2.10,0],[.897,-1.62,3.02,2.39,-2],
 [.924,-.79,2.82,2.58,-4],[.954,-.02,2.60,2.78,-6],[.993,.56,2.39,3.10,-7],
 [1.053,.52,2.12,3.16,-7],[1.121,.04,1.87,3.08,-5],[1.204,-.67,1.68,2.74,-3],
 [1.323,-1.45,1.55,2.31,0],[1.468,-2.03,1.51,2.19,0]
 ],
 L:[
 [1.030,2.04,1.90,1.54,0],[1.162,2.17,2.00,1.44,0],[1.268,2.50,2.12,1.56,0],
 [1.358,2.65,2.27,1.79,0],[1.421,2.37,2.42,2.02,1],[1.471,1.76,2.49,2.29,1],
 [1.523,.99,2.46,2.49,3],[1.554,.45,2.36,2.65,4],[1.587,-.02,2.22,2.71,5],
 [1.634,-.04,2.10,2.68,5],[1.718,.42,1.98,2.51,3],[1.825,1.13,1.82,2.37,1],
 [1.963,1.64,1.59,2.13,0]
 ]
};
const BRACE={
 R:[
 [0,0,0,0,0,0,0],[.180,-5,-4,-6,-14,0,2],[.257,-7,-6,-8,-17,0,3],
 [.434,-9,-5,-9,-26,1,-1],[.578,-7,-4,-13,-22,2,-1],
 [.750,-6,-3,-10,-17,1,0],[1.202,-3,-2,-4,-17,0,0],
 [1.385,-4,-4,-11,-23,0,0],[1.578,-2,-4,-12,-29,-1,1],
 [1.738,-2,-2,-9,-19,0,0],[2.015,-1,-1,-3,-5,0,0],[END,0,0,0,0,0,0]
 ],
 L:[
 [0,0,0,0,0,0,0],[.205,-4,3,7,-13,1,0],[.276,-6,4,9,-16,3,1],
 [.434,-8,6,9,-22,2,1],[.594,-6,3,7,-17,0,1],
 [.766,-7,3,11,-21,0,0],[.904,-10,5,14,-28,1,-1],
 [1.080,-8,4,13,-27,1,-1],[1.280,-8,5,12,-23,0,-1],
 [1.741,-4,2,7,-14,0,0],[2.08,-1,0,2,-4,0,0],[END,0,0,0,0,0,0]
 ]
};
const FINGERS={
 R:[[.157,.55,.31],[.257,.61,.29],[.434,.69,.27],[.626,.64,.28],[.751,.66,.28],[.838,.55,.35],
    [.897,.36,.45],[.945,.29,.45],[.993,.37,.42],[1.087,.58,.34],[1.212,.64,.30],[1.43,.57,.34],[1.74,.51,.34]],
 L:[[.157,.51,.30],[.258,.53,.30],[.434,.60,.28],[.641,.57,.29],[.887,.64,.28],[1.096,.58,.32],[1.265,.63,.29],
    [1.412,.60,.32],[1.488,.40,.39],[1.548,.32,.43],[1.612,.39,.39],[1.701,.56,.32],[1.827,.56,.32],[2.06,.48,.31]]
};
const SEED=new Map(),clip=t=>Math.max(0,Math.min(END,Number.isFinite(t)?t:0));
const CUES={R:CUE_RIGHT,L:CUE_LEFT};
const lobes={
 R:{gather:[.556,.700,.823,.942],swing:[.625,.786,1.121,1.500],claws:[.818,.897,.969,1.117]},
 L:{gather:[1.032,1.230,1.407,1.537],swing:[1.008,1.196,1.725,2.057],claws:[1.423,1.502,1.578,1.709]}
};
export function castHandStateR22(t,side){
 side=side==='L'?'L':'R';t=clip(t);
 const base=guardHandR14(0)[side],b=lobes[side],event=CUES[side];
 if(t<=0||t>=END)return base;
 const [curl,spread]=track([[0,base.curl,base.spread],...FINGERS[side],[END,base.curl,base.spread]],t);
 const cut=lobe(t,...b.claws),phase=t>event.to?'recover':t>=event.from?'cut':lobe(t,...b.gather)>.02?'gather':'guard';
 return {...base,curl,spread,palm:0,wristFlex:0,wristDeviation:0,forearmRoll:0,phase,cut};
}
export function sampleCastR22(t){
 t=clip(t);
 const [x,y,z,px,py,pz,cx,cy,cz,hx,hy,hz,jaw,tp,ty]=track(BODY,t);
 return {t,root:[x,y,z],pelvis:[px,py,pz],chest:[cx,cy,cz],gaze:[hx,hy,hz],jaw,tail:[tp,ty,-cz*.23],
  hands:{R:castHandStateR22(t,'R'),L:castHandStateR22(t,'L')},
  scent:lobe(t,.075,.249,.325,.642),howl:lobe(t,.285,.434,.489,.602),
  first:lobe(t,.804,.891,.979,1.064),second:lobe(t,1.406,1.484,1.595,1.704)};
}
export function applyCastR22(viewer,t){
 const a=sampleCastR22(t),s=a.t,J=viewer.jidx,P=n=>viewer.pose[J[n]];
 applyGuardR14(viewer,0);viewer._fk(0);
 viewer.castR14=a;
 if(s<=0||s>=END){viewer.hands=a.hands;viewer.actionFeet=null;return;}
 const rank=viewer.star??1;
 if(!SEED.has(rank))SEED.set(rank,seedAction(viewer));
 const seed=SEED.get(rank); viewer.hands=a.hands;
 for(const [n,b] of [['LowerTorso',a.pelvis],['UpperTorso',a.chest],['Tail',a.tail]])P(n).r=add(P(n).r,b);
 P('Root').t=add(P('Root').t,a.root);P('WolfJaw').r[0]+=a.jaw;
 viewer._fk(0);
 const desired=rig(a.gaze).map(axis=>[0,1,2].map(j=>seed.head[0][j]*axis[0]+seed.head[1][j]*axis[1]+seed.head[2][j]*axis[2]));
 P('Head').r=eul(rel(bs(viewer.W[J.UpperTorso]),desired));
 placePaws(viewer,seed,s,FEET);
 viewer.scapula={};
 for(const side of ['R','L']){
  const g=seed.arms[side],sign=side==='R'?-1:1,up=P(side+'UpperArm'),fore=P(side+'LowerArm'),b=lobes[side],
   w=lobe(s,...b.swing),gather=lobe(s,...b.gather),carry=lobe(s,...b.claws),brace=track(BRACE[side],s),
   startRot=[...up.r],startFore=[...fore.r],startShift=[...up.t];
  // Bracing is authored as local humerus/forearm angles, then eased into a
  // transported elbow-plane IK only during each live claw's excursion.
  up.r=add(up.r,brace.slice(0,3));fore.r=add(fore.r,brace.slice(3,6));
  const guardWidth=lobe(s,.087,.218,1.723,2.062);
  up.t=add(up.t,[sign*.027*guardWidth,.017*guardWidth,-.026*guardWidth]);
  if(w>1e-8){
   const chamber=[...up.r],held=[...fore.r],shift=[...up.t];
   const railTime=s-(side==='R'? .0125*lobe(s,.816,.891,.947,1.012):0);
   const [x,y,z,twist]=track([[0,...g.tip,0],...CLAW[side],[END,...g.tip,0]],railTime);
   // The shoulder already follows the chest; these small translations
   // depict the scapula gathering and then sliding toward the reach.
   up.r=startRot;up.t=startShift;fore.r=startFore;
   const clearance=side==='R'?lobe(s,.927,.951,.978,1.055):0;
   const scap=reachNails(viewer,seed,side,{point:[x,y+.018*clearance,z+.172*clearance],twist,
     swivel:sign*(12*gather+12*carry),advance:[sign*(.063*gather+.035*carry),.013*gather-.027*carry,-.075*gather+.137*carry],
     hands:a.hands[side],limit:140});
   // Smoothest path between these carefully limited local poses; avoid
   // interpolating a mirrored/global frame which can make claws somersault.
   const blendAngle=(f,q)=>f.map((p,i)=>p+((((q[i]-p)%360)+540)%360-180)*w);
   up.r=blendAngle(chamber,up.r);fore.r=blendAngle(held,fore.r);
   up.t=shift.map((p,i)=>p+(up.t[i]-p)*w);
   viewer.scapula[side]=scap;
  }else viewer.scapula[side]={offset:up.t,chamber:0,reachCorrection:0};
 }
 viewer._fk(0);
}
