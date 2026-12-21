/* R21 forest walk: two visible parallel tracks, taller during locomotion.
 * Original phase, stride, speed and planted toe-pin mechanics are retained.
 * Wider landing lanes are shared by stance and swing instead of an inward
 * step, and elevation stands up through the digitigrade knee/hock chain.
 * The resting guard and all attack/cast poses still use their own paths. */
import {
 FULL_TURN,GUARD_FLOOR_R14, GUARD_ROOT_R14, act,add,sub,compose,relative,inv,clamp,ease,phase01,
 applyGuardR14,basisR14,eulerR14,guardArmR14,guardHandR14,pawAxesR14,pawMinR14,solveLegR14,
} from './guard-r14.js?forgeRev=840c94e79c2e32e3efd1';
export const WALK_R14=Object.freeze({
 period:.96,stance:.655,displaySpeed:.80,modelSpeed:.80/.53,stride:.96*.80/.53,heelPush:23
});
const toeRefs=new Map(),WALK_LANE=.990, TOE_YAW=2.10;
function pivotR14(side,rank){
 const key=side+rank;if(toeRefs.has(key))return toeRefs.get(key);
 const s=side==='R'?-1:1, yaw=s*TOE_YAW, at=pawMinR14(side,pawAxesR14(yaw,WALK_R14.heelPush),rank).at;
 const foot={at,zero:act(pawAxesR14(yaw,0),at)};
 toeRefs.set(key,foot);return foot;
}
export function gaitFootR14(side,t,rank=1){
 const s=side==='R'?-1:1,{period,stance,stride,heelPush}=WALK_R14,
  phase=phase01(t/period+(s<0?0:.5)),onGround=phase<stance;
 const u=onGround?0:(phase-stance)/(1-stance), bump=Math.sin(Math.PI*u)**2;
 // Pad presses in from a toe-first stance. Weight transfers over the reliable
 // distal toe pad and into a brief strong push; the hock rises as it unfolds.
 const pitch=onGround
  ? 8*(1-ease(phase,0,.115))+heelPush*ease(phase,.395,stance)
  : 8+(heelPush-8)*(1-ease(u,0,.34))-18*ease(u,.16,.51)*(1-ease(u,.54,1));
 const bank=onGround?s*.73*Math.sin(phase/stance*Math.PI)**2:s*.97*bump,
  yaw=s*(TOE_YAW+.76*bump),A=pawAxesR14(yaw,pitch,bank),ref=pivotR14(side,rank);
 const lift=onGround?0:(.324*bump*(1.042-.086*u));
 const shelf=onGround?0:ease(u,0,1);
 const dx=s*(WALK_LANE+.022*bump),
  dz=.467-stride*phase+stride*shelf+(side==='R'?.011:-.008),
  h=pawMinR14(side,A,rank),pivot=act(A,ref.at);
 const ankle=[dx+ref.zero[0]-pivot[0],GUARD_FLOOR_R14-h.min+lift,dz+ref.zero[2]-pivot[2]];
 const pad=add(ankle,pivot),contact=add(ankle,act(A,h.at));
 return {phase,stance:onGround,pitch,bank,lift,ankle,A,front:ref.at,pad,contact,pressure:onGround?(ease(phase,0,.104)*(1-ease(phase,.515,stance))):0};
}
export function applyGaitR14(viewer,t=0){
 const rank=viewer.star??1,P=n=>viewer.pose[viewer.jidx[n]];
 applyGuardR14(viewer,0);
 const {period,stride,displaySpeed,modelSpeed}=WALK_R14,
  ph=phase01(t/period),a=ph*FULL_TURN,c=Math.cos(a),line=Math.sin(a);
 const legs={R:gaitFootR14('R',t,rank),L:gaitFootR14('L',t,rank)};
 const weight=legs.L.pressure-legs.R.pressure;
 // The head is steadied against the chest's opposite twist. Two slight
 // compressions per stride come from weight transfer, not pogo bouncing.
 const lift=.034+.035*(Math.cos(2*a+.58)*.5+.5);
 const origin=[.014+.026*weight,2.942+lift,.036+.017*Math.sin(2*a-.41)];
 const R=P('Root'),H=P('LowerTorso'),C=P('UpperTorso'),A=P('Head'),Q=P('WolfJaw');
 R.t=sub(origin,[0,3.12,0]);
 H.r=[7.75+.56*Math.cos(2*a+.25),-.80-5.80*c,.74*line-.52*weight];
 C.r=[27.95+1.21*Math.sin(2*a-.31),1.12+7.13*c,-.95*line+.76*weight];
 C.t=[-.013+.006*weight,.004+.008*Math.sin(2*a+.38),.018];
 const hb=basisR14(H.r),cb=compose(hb,basisR14(C.r));
 A.r=eulerR14(relative(cb,basisR14([15.3+.42*Math.sin(2*a-.72),-.9+.59*c,-.53+.38*line])));
 A.t=add([0,-.071,.032],inv(cb,[.011,-.170+.008*Math.cos(a),.068]));
 Q.r=[-6.1+.12*Math.sin(a-.49),0,0];Q.t=[0,.061,-.029];
 P('Tail').r=[-4.9+1.10*Math.sin(2*a-1.13),-6.8+3.82*Math.sin(a-1.171),-.6+.78*Math.sin(a-.94)];
 const hands=guardHandR14(0);
 for(const side of ['R','L']){
  const s=side==='R'?-1:1,f=legs[side],drive=-s*.85*c+.126*Math.sin(2*a-.51);
  guardArmR14(P,cb,side,0,drive,s*.54*line);
  solveLegR14(P,hb,origin,side,f.ankle,f.A,.222);
  hands[side].curl+=.026*s*line;hands[side].spread-=.014*s*line;hands[side].phase='walk';
 }
 viewer.hands=hands;
 viewer.gait={period,stride,displaySpeed,speed:modelSpeed,R:legs.R,L:legs.L};
 return viewer.gait;
}
