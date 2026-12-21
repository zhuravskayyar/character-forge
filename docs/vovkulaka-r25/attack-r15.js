/* Vovkulaka R15 — fictional creature action study.
 * Observation: the officially released Van Helsing excerpts "Werewolf vs.
 * Vampire" ~73.5–76.3s and "The Death of Dracula" ~32.55–36.4s show a low
 * load, skull and shoulder driving together, then a short continued press.
 * This module is original procedural acting, not tracked film coordinates
 * or copied film assets. Forge's existing rig, guard and clock are unchanged.
 */
import {applyGuardR14} from './guard-r14.js?forgeRev=840c94e79c2e32e3efd1';
import {applyAttackR14,ATTACK_CUES_R14} from './attack-r14.js?forgeRev=d32a2159619df71c204d';
import {add,track,lobe,rig,eul,bs,rel,seedAction,placePaws,reachNails} from './action-rig-r14.js?forgeRev=18722b66da6ba0fe2666';
export const ATTACK_END_R15=.96;
export const ATTACK_CUES_R15=Object.freeze([
 Object.freeze([Object.freeze({hand:'R',time:.408,from:.356,to:.528})]),
 Object.freeze([Object.freeze({hand:'L',time:.440,from:.384,to:.549})]),ATTACK_CUES_R14[2]
]);
const cache=new Map(),end=ATTACK_END_R15;
// Seconds, load direction (xyz), pelvis P/Y/R, ribs P/Y/R, fixed gaze P/Y,
// jaw flair, tail pitch & swing. Negative yaw holds the near shoulder back
// until the launch; the opposite paw braces the drive instead of scenery skid.
const BODY=[
 [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [.082,.051,-.110,-.139,4,-3,1,3,-4,-1,1,-1,1,0,4],
 [.166,.148,-.347,-.327,9,-9,4,10,-10,-3,6,-3,4,8,11],
 [.238,.129,-.472,-.300,13,-13,4,12,-13,-5,9,-4,8,14,14],
 [.292,.053,-.373,-.158,9,-12,1,12,-13,-4,6,-3,12,10,11],
 [.348,-.058,-.215,.146,4,-10,-2,10,-10,-2,2,-1,15,4,4],
 [.391,-.068,-.148,.301,2,-9,-4,12,-10,0,-1,1,18,0,-3],
 [.431,-.076,-.182,.411,5,-8,-5,14,-9,3,-4,1,20,-7,-13],
 [.487,-.109,-.323,.553,9,-4,-6,13,-7,5,-1,2,18,-11,-19],
 [.543,-.163,-.390,.690,11,1,-7,12,1,4,3,4,12,-14,-22],
 [.605,-.174,-.348,.620,10,4,-6,10,7,3,4,5,7,-14,-21],
 [.679,-.213,-.271,.493,7,5,-5,8,7,2,4,4,4,-10,-14],
 [.786,-.096,-.153,.191,5,4,-2,4,5,1,3,2,2,-6,-7],
 [.868,-.041,-.045,.031,2,1,-1,2,3,0,1,1,0,-3,-3],
 [end,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];
const FEET={R:{lift:.211,plant:.386,returnLift:.646,returnPlant:.827,travel:[-.257,0,.852],liftHeight:.265,returnHeight:.218,tilt:.076},
 L:{lift:.388,plant:.547,returnLift:.832,returnPlant:.934,travel:[.058,0,.545],liftHeight:.227,returnHeight:.174,tilt:.084}};
const CLAW=[
 [.077,-2.324,1.574,1.714,0],[.143,-2.630,1.891,1.270,2],[.213,-2.724,2.053,1.171,3],[.274,-2.759,2.568,1.385,3],
 [.328,-2.575,2.802,1.790,2],[.370,-1.682,2.701,2.079,1],[.405,-.853,2.608,2.388,-2],
 [.433,-.383,2.568,2.766,-4],[.469,-.504,2.419,2.972,-6],[.516,-.841,2.307,3.012,-7],
 [.559,-1.066,2.089,3.068,-6],[.619,-1.150,1.957,3.014,-4],
 [.697,-.983,1.874,2.798,-2],[.773,-1.527,1.750,2.573,0],[.861,-1.917,1.481,2.238,0]
];
const BRACE=[
 [0,0,0,0,0,0,0],[.142,-7,-2,10,-11,0,0],[.239,-10,-3,15,-13,1,0],[.292,-12,-4,17,-12,2,1],[.357,-14,-5,15,-14,2,2],
 [.411,-15,-9,16,-24,1,0],[.462,-14,-7,16,-31,0,0],[.514,-10,-5,16,-29,-1,0],[.582,-6,-4,14,-26,-1,-1],
 [.677,-4,-3,10,-16,0,0],[.778,-3,-1,5,-9,0,0],[.873,-1,-1,3,-3,0,0],[end,0,0,0,0,0,0]
];
const FINGERS=[[.111,.556,.313],[.209,.679,.30],[.291,.561,.361],[.376,.301,.443],[.421,.269,.468],
 [.481,.366,.442],[.530,.580,.344],[.633,.615,.321],[.768,.536,.329],[.861,.492,.338]];
// Observed lateral acting: Death of Dracula ~1:00.38–1:01.20 bends and
// loads over the far paw; ~1:03.84–1:05.87 the head/near shoulder turn
// across screen first and the long arm catches up. The cuts don't expose
// individual claws, so its rake is an original authored interpretation.
const SHOULDER_BODY=[
 [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [.089,-.088,-.079,-.069,2,5,-2,2,8,2,2,3,1,1,-6],
 [.160,-.188,-.189,-.132,6,9,-4,5,16,6,4,5,3,4,-12],
 [.246,-.244,-.280,-.146,8,12,-5,9,23,9,5,5,6,8,-20],
 [.317,-.132,-.302,-.058,10,5,-5,10,19,8,6,3,8,8,-24],
 [.371,.045,-.271,.100,10,-6,-2,8,10,4,5,0,11,5,-16],
 [.420,.272,-.254,.235,11,-11,2,4,2,0,1,-4,12,1,3],
 [.471,.482,-.285,.341,12,-15,4,3,-4,-4,-1,-8,12,-4,14],
 [.536,.593,-.338,.380,12,-17,6,6,-11,-6,2,-9,10,-8,24],
 [.616,.505,-.312,.345,10,-17,5,6,-16,-7,4,-7,6,-11,22],
 [.689,.394,-.229,.229,9,-15,4,4,-14,-5,4,-5,3,-8,17],
 [.780,.207,-.136,.102,5,-8,3,2,-9,-3,2,-3,1,-4,7],
 [.876,.049,-.038,.017,1,-3,1,1,-4,-1,1,-1,0,-1,2],
 [end,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];
const SHOULDER_FEET={L:{lift:.156,plant:.353,returnLift:.682,returnPlant:.909,travel:[.599,0,.525],liftHeight:.229,returnHeight:.181,tilt:.079}};
const SHOULDER_CLAW=[
 [.089,2.218,1.622,1.922,0],[.159,2.541,2.111,1.588,0],[.228,2.849,2.421,1.381,-2],
 [.296,3.151,2.757,1.480,-3],[.345,3.167,2.668,1.699,-3],[.392,2.600,2.331,2.013,-1],
 [.421,1.589,2.262,2.368,2],[.452,.451,2.455,2.674,4],[.482,-.245,2.387,2.817,5],
 [.535,-.431,2.197,2.819,5],[.603,.028,2.025,2.829,4],[.681,.742,1.910,2.697,2],
 [.776,1.364,1.722,2.533,1],[.864,1.712,1.526,2.278,0]
];
const SHOULDER_BRACE=[
 [0,0,0,0,0,0,0],[.112,-4,-2,-4,-7,0,0],[.204,-8,1,-7,-13,1,-2],[.286,-10,2,-10,-15,2,-2],
 [.366,-9,5,-13,-19,2,-1],[.432,-7,7,-13,-24,0,0],[.507,-5,6,-11,-27,-1,1],[.574,-4,5,-10,-18,-2,0],
 [.656,-4,3,-7,-12,-1,0],[.747,-3,2,-5,-7,-1,0],[.850,-1,1,-3,-3,0,0],[end,0,0,0,0,0,0]
];
const SHOULDER_FINGERS=[[.104,.558,.291],[.204,.646,.271],[.296,.640,.303],[.375,.441,.375],[.445,.300,.455],
 [.488,.381,.420],[.552,.608,.326],[.669,.594,.313],[.768,.541,.318],[.883,.470,.312]];
const TAKES=[
 {body:BODY,feet:FEET,claw:CLAW,brace:BRACE,fingers:FINGERS,main:'R',load:[.076,.184,.259,.381],carry:[.291,.388,.545,.696]},
 {body:SHOULDER_BODY,feet:SHOULDER_FEET,claw:SHOULDER_CLAW,brace:SHOULDER_BRACE,fingers:SHOULDER_FINGERS,main:'L',load:[.081,.199,.316,.422],carry:[.321,.426,.573,.731]}
];
export function applyAttackR15(viewer,t,variant=0){
 const v=((Math.floor(variant)%3)+3)%3,A=TAKES[v];
 if(!A)return applyAttackR14(viewer,t,variant);
 applyGuardR14(viewer,0);viewer._fk(0);if(t<=0||t>=end){viewer.actionFeet=null;return;}
 const J=viewer.jidx,P=n=>viewer.pose[J[n]],rank=viewer.star,main=A.main,off=main==='R'?'L':'R',sg=main==='R'?-1:1;
 if(!cache.has(rank))cache.set(rank,seedAction(viewer));
 const G=cache.get(rank);
 const [x,y,z,pp,py,pr,cp,cy,cr,hp,hy,jaw,tp,ty]=track(A.body,t),
  load=lobe(t,...A.load),carry=lobe(t,...A.carry),
  room=v===0?lobe(t,.366,.409,.487,.561):0;
 P('Root').t=add(P('Root').t,[x+.101*room,y,z-.148*room]);P('LowerTorso').r=add(P('LowerTorso').r,[pp,py,pr]);P('UpperTorso').r=add(P('UpperTorso').r,[cp,cy,cr]);
 P('WolfJaw').r[0]+=jaw;P('Tail').r=add(P('Tail').r,[tp,ty,-cr*.18]);
 const [curl,spread]=track([[0,G.arms[main].hands.curl,G.arms[main].hands.spread],...A.fingers,[end,G.arms[main].hands.curl,G.arms[main].hands.spread]],t);
 viewer.hands[main]={...viewer.hands[main],curl,spread,cut:carry,phase:carry>.4?'cut':load>.1?'gather':'ready'};
 viewer.hands[off]={...viewer.hands[off],curl:viewer.hands[off].curl+.070*carry,spread:viewer.hands[off].spread-.065*load,phase:carry>.29?'brace':'ready'};
 viewer._fk(0);
 P('Head').r=eul(rel(bs(viewer.W[J.UpperTorso]),rig(add(eul(G.head),[hp,hy,-cr*.10]))));
 placePaws(viewer,G,t,A.feet);
 const [ux,uy,uz,lx,ly,lz]=track(A.brace,t),LU=P(off+'UpperArm'),
  clearance=v===0?lobe(t,.104,.185,.294,.424):lobe(t,.129,.232,.363,.510);
 LU.r=add(LU.r,[ux-16*clearance,uy,uz-sg*12*clearance]);
 LU.t=add(LU.t,[-sg*(.064*carry+.035*clearance),.032*carry,-.069*carry-.051*clearance]);
 P(off+'LowerArm').r=add(P(off+'LowerArm').r,[lx-34*clearance,ly,lz]);
 const [cx,yy,cz,twist]=track([[0,...G.arms[main].tip,0],...A.claw,[end,...G.arms[main].tip,0]],t),
  scapula=reachNails(viewer,G,main,{point:[cx,yy,cz+.122*room],twist,swivel:sg*(12*load+14*carry),
  advance:[sg*(.09*load+.09*carry),.022*load-.037*carry,-.088*load+.097*carry],limit:140});
 viewer.scapula={[main]:scapula,[off]:{offset:LU.t,chamber:load,reachCorrection:0}};
 viewer._fk(0);
}
