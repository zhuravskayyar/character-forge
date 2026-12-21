/* Vovkulaka R14 — three all-new claw actions, one 0.96 s clock apiece.
   Each windup flows from the shared guarded pose, puts a real paw on the floor,
   and begins in the hips. Nail travel is a 3D rail for the active tips, not a
   blend with older poses. Generic hinge/foot solves are in action-rig-r14. */
import {applyGuardR14} from './guard-r14.js?forgeRev=840c94e79c2e32e3efd1';
import {add,sub,mul,track,ease,lobe,rig,eul,bs,rel,seedAction,placePaws,reachNails} from './action-rig-r14.js?forgeRev=18722b66da6ba0fe2666';
export const ATTACK_END_R14=.96;
export const ATTACK_CUES_R14=Object.freeze([
 [{hand:'R',time:.408,from:.348,to:.495}],
 [{hand:'L',time:.448,from:.392,to:.538}],
 [{hand:'R',time:.384,from:.344,to:.484}]
].map(a=>Object.freeze(a.map(Object.freeze))));
const END=ATTACK_END_R14;
const bodyGuard=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
const edges=keys=>[[...bodyGuard],...keys,[END,...bodyGuard.slice(1)]];
const afterCurve=[
 // R forehand: front-and-out fetch, fast level cut, chest carries the arm
 // past the contact before the hips load for the return step.
 {
  body:edges([
   [.097,.082,-.065,-.047,2,-8,3,-4,-7,-1,-1,-3,0,0,4],
   [.184,.122,-.169,-.078,6,-17,4,-8,-24,-4,1,-7,4,0,16],
   [.262,.028,-.200,.054,8,-8,2,-10,-25,-7,3,-7,6,2,23],
   [.327,-.143,-.187,.205,7,3,-2,-12,-10,-5,2,-4,6,0,13],
   [.388,-.306,-.182,.268,8,8,-4,-12,3,2,-1,-1,7,-4,-4],
   [.435,-.403,-.190,.347,9,14,-7,-10,15,5,-2,5,8,-6,-19],
   [.514,-.420,-.237,.369,8,15,-7,-4,20,5,-1,6,6,-8,-26],
   [.608,-.353,-.230,.307,7,15,-5,1,18,4,0,4,4,-5,-19],
   [.700,-.207,-.152,.174,4,11,-4,0,10,3,-1,2,1,-3,-9],
   [.821,-.041,-.044,.047,1,4,-1,0,3,1,0,1,0,-1,-2]
  ]),
  hand:'R',step:{side:'R',lift:.102,plant:.315,returnLift:.630,returnPlant:.884,travel:[-.289,0,.574],liftHeight:.222,returnHeight:.178,tilt:.076},
  finger:[[.106,.565,.313],[.209,.669,.269],[.282,.512,.332],[.36,.310,.429],[.422,.300,.463],[.493,.541,.338],[.632,.570,.326],[.822,.477,.337]],
  rail:[
   [.098,-2.047,2.50,2.06,2],[.156,-2.75,3.10,1.42,3],[.212,-3.56,3.65,1.29,5],
   [.273,-4.009,3.98,1.49,4],[.314,-3.62,3.73,1.93,3],[.358,-2.72,3.03,2.03,-1],
   [.393,-1.59,2.61,2.40,-5],[.430,-.31,2.63,2.62,-9],[.470,.61,2.54,2.82,-12],
   [.507,.73,2.44,2.83,-11],[.575,.40,2.12,2.77,-9],[.662,-.33,2.00,2.76,-4],
   [.742,-1.03,1.91,2.59,-2],[.829,-1.44,1.86,2.32,0]
  ],
  pole:[-.49,-.80,-.31],
  counter:[[.124,2,-6,9,-5,1,1],[.216,7,-7,14,-12,0,2],[.355,10,-3,11,-19,-1,4],
    [.449,16,2,10,-22,-1,2],[.528,13,3,11,-21,0,0],[.654,7,0,7,-10,0,0],[.812,1,0,2,-3,0,0]],
  prep:[.12,.236,.395,.502],extend:[.312,.391,.480,.626],shift:[.110,.155]
 },
 // L sloping hook: crouch held a fraction longer, paw reaches outside,
 // claws descend from shoulder-height; finish low past opposite ribs.
 {
  body:edges([
   [.081,-.10,-.060,-.027,3,7,-2,-5,3,1,0,1,0,0,-3],
   [.151,-.175,-.133,-.064,7,15,-4,-8,15,3,-1,5,2,2,-9],
   [.241,-.156,-.238,-.043,10,19,-5,-12,25,6,1,7,5,3,-18],
   [.325,-.001,-.280,.101,11,4,-3,-13,22,6,2,7,6,2,-27],
   [.381,.186,-.228,.219,11,-3,0,-12,10,3,-4,2,8,0,-16],
   [.439,.301,-.189,.317,12,-10,4,-9,-5,-3,-5,-3,8,-2,4],
   [.482,.361,-.233,.381,11,-14,5,-2,-17,-6,-3,-4,9,-4,16],
   [.572,.394,-.272,.351,10,-16,5,1,-20,-7,1,-3,8,-6,24],
   [.646,.333,-.242,.253,7,-15,4,4,-18,-4,2,-2,5,-4,15],
   [.741,.171,-.126,.114,4,-9,2,3,-10,-3,0,-1,1,-2,8],
   [.839,.042,-.031,.020,1,-3,1,1,-3,0,0,0,0,0,2]
  ]),
  hand:'L',step:{side:'L',lift:.143,plant:.374,returnLift:.645,returnPlant:.901,travel:[.228,0,.977],liftHeight:.253,returnHeight:.184,tilt:.091},
  finger:[[.142,.594,.288],[.247,.690,.255],[.335,.560,.314],[.394,.360,.416],[.471,.294,.468],[.528,.589,.313],[.658,.612,.322],[.872,.466,.321]],
  rail:[
   [.10,2.035,2.20,2.11,-1],[.162,2.54,2.73,1.78,-2],[.233,3.28,3.43,1.52,-2],[.306,3.97,4.21,1.64,-3],
   [.351,3.72,3.89,2.09,-4],[.397,2.79,3.35,2.30,-1],[.430,1.72,2.76,2.52,3],[.474,.16,2.51,2.71,7],
   [.514,-.73,2.16,2.89,11],[.566,-.75,2.04,2.80,10],[.635,-.28,1.87,2.78,5],
   [.715,.39,1.80,2.61,3],[.811,1.25,1.84,2.25,1],[.890,1.70,1.97,1.99,0]
  ],
  pole:[.46,-.78,-.34],
  counter:[[.129,1,3,-5,-3,0,0],[.230,4,8,-10,-9,2,1],[.328,7,10,-11,-13,3,1],
    [.407,13,8,-12,-17,0,1],[.485,17,5,-10,-21,0,-1],[.548,14,2,-9,-18,0,1],[.652,6,-1,-7,-10,0,1],
    [.833,1,0,-1,-2,0,0]],
  prep:[.118,.267,.441,.535],extend:[.345,.422,.510,.674],shift:[.104,.187]
 },
 // R reverse rake: shoulders start closed, forearm follows from a crossing
 // guard in front of the chest. The paw pushes open to the same side as the
 // active arm, unlike the loaded inward cut of the first two.
 {
  body:edges([
    [.089,-.045,-.048,-.032,5,6,-2,-1,8,2,1,2,0,0,-4],
    [.167,-.031,-.134,.018,8,10,-4,-4,11,4,4,6,2,0,-11],
    [.249,.108,-.217,.079,11,11,-4,-11,22,6,5,8,4,3,-19],
    [.319,.236,-.226,.173,12,3,2,-12,17,6,4,7,4,3,-24],
    [.372,.204,-.184,.274,9,-5,-1,-13,6,3,-2,1,6,0,-19],
    [.422,.147,-.194,.339,8,-12,-4,-11,-3,1,-2,-6,7,-1,-1],
    [.471,-.144,-.214,.340,8,-22,-7,-3,-18,-5,-2,-8,8,-3,18],
    [.544,-.285,-.247,.298,8,-21,-7,1,-25,-6,1,-8,6,-4,28],
    [.620,-.248,-.209,.187,6,-18,-6,1,-19,-4,1,-5,4,-4,18],
    [.729,-.167,-.124,.090,4,-11,-3,1,-11,-2,0,-3,2,-2,12],
    [.838,-.070,-.043,.018,1,-5,-1,1,-4,-1,0,-1,0,-1,5]
  ]),
  hand:'R',step:{side:'R',lift:.161,plant:.364,returnLift:.637,returnPlant:.879,travel:[-.49,0,.429],liftHeight:.236,returnHeight:.174,tilt:.085},
  finger:[[.115,.580,.297],[.213,.655,.269],[.277,.643,.292],[.344,.451,.359],[.424,.284,.470],[.477,.418,.421],[.553,.590,.313],[.676,.571,.320],[.855,.483,.336]],
  rail:[
   [.099,-1.73,2.30,2.32,-1],[.160,-2.25,2.06,2.36,-2],[.220,-2.24,2.25,1.97,-2],
   [.277,-1.79,2.46,1.66,-1],[.321,-1.32,2.54,1.63,0],[.365,-.91,2.56,1.82,3],
   [.410,-.58,2.53,2.34,3],[.441,-.32,2.49,2.81,1],[.475,-1.17,2.42,3.00,-7],
   [.522,-2.90,2.55,2.92,-10],[.566,-3.43,2.64,2.27,-11],
   [.616,-3.34,2.52,1.98,-8],[.703,-2.59,2.18,1.83,-5],[.801,-1.97,1.84,1.93,-2],[.886,-1.67,1.79,2.10,0]
  ],
  pole:[-.50,-.84,.045],
  counter:[[.111,2,-2,10,-3,0,0],[.21,9,1,16,-11,0,0],[.292,12,4,13,-15,1,2],[.373,15,6,10,-21,0,1],
    [.456,7,2,16,-14,-2,0],[.520,1,-3,17,-5,1,0],[.621,3,-3,10,-8,0,0],[.826,1,0,2,-3,0,0]],
  prep:[.10,.248,.353,.506],extend:[.353,.429,.534,.646],shift:[.118,.152]
 }
];
const commonGuardCache=new Map();
export function applyAttackR14(viewer,t,variant=0){
  const n=((Math.floor(variant)%3)+3)%3,A=afterCurve[n],J=viewer.jidx,P=x=>viewer.pose[J[x]],rank=viewer.star;
  applyGuardR14(viewer,0);viewer._fk(0);
  if(t<=0||t>=END){viewer.actionFeet=null;return;}
  if(!commonGuardCache.has(rank))commonGuardCache.set(rank,seedAction(viewer));
  const guard=commonGuardCache.get(rank),main=A.hand,off=main==='R'?'L':'R',sg=main==='R'?-1:1;
  const [dx,dy,dz,hp,hy,hr,cp,cy,cr,gp,gy,jaw,tp,ty]=track(A.body,t),
    wind=lobe(t,...A.prep),drive=lobe(t,...A.extend),edge=ease(t,.014,.132)*(1-ease(t,.809,END));
  P('Root').t=add(P('Root').t,[dx,dy,dz]);
  P('LowerTorso').r=add(P('LowerTorso').r,[hp,hy,hr]);P('UpperTorso').r=add(P('UpperTorso').r,[cp,cy,cr]);
  P('WolfJaw').r[0]+=jaw;P('Tail').r=add(P('Tail').r,[tp,ty,-cr*.2]);
  const active0=guard.arms[main].hands,off0=guard.arms[off].hands,[curl,spread]=track([[0,active0.curl,active0.spread],...A.finger,[END,active0.curl,active0.spread]],t);
  viewer.hands[main]={...active0,curl,spread,cut:drive,phase:drive>.55?'cut':wind>.13?'gather':'ready'};
  viewer.hands[off]={...off0,curl:off0.curl+.055*(wind+drive*.5),spread:off0.spread-.043*wind,cut:0,phase:wind>.13?'brace':'ready'};
  viewer._fk(0);
  const homeG=eul(guard.head);
  P('Head').r=eul(rel(bs(viewer.W[J.UpperTorso]),rig(add(homeG,[gp,gy,-cr*.10]))));
  placePaws(viewer,guard,t,A.step);
  const [ux,uy,uz,lx,ly,lz]=track([[0,0,0,0,0,0,0],...A.counter,[END,0,0,0,0,0,0]],t),offU=P(off+'UpperArm'),
    counterLift=n===2?lobe(t,.384,.486,.570,.716):0,
    counterClear=n===1?lobe(t,.178,.253,.335,.411):0;
  offU.t=add(offU.t,[-sg*(.055*wind+.093*counterClear),.017*wind,-.061*drive-.082*counterClear]);offU.r=add(offU.r,[ux-14*counterLift,uy,uz+13*counterLift-sg*7.5*counterClear]);P(off+'LowerArm').r=add(P(off+'LowerArm').r,[lx-35*counterLift,ly,lz]);
  const ref=guard.arms[main].tip,[x,y,z,twist]=track([[0,...ref,0],...A.rail,[END,...ref,0]],t),
    advance=[sg*(A.shift[0]*wind+A.shift[1]*drive),.018*wind-.041*drive,-.12*wind+.224*drive];
  const action=reachNails(viewer,guard,main,{point:[x,y,z],pole:A.pole,twist,blend:edge,swivel:sg*(14*wind+18*drive),advance,hands:viewer.hands[main],limit:140});
  viewer.scapula={ [main]:action,[off]:{offset:offU.t,chamber:wind,reachCorrection:0}};
  viewer._fk(0);
}
