// The reed is pinched between two separate articulated finger pads, never welded
// to the wrist. The resting thumb of the sculpt points diagonally away from the
// index; rotating about a bare X axis does not oppose it.
const clamp=x=>Math.max(0,Math.min(1,x));
const interp=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,p)=>{const x=clamp((p-a)/(b-a));return x*x*x*(x*(x*6-15)+10)};
const CATCH = [ // local fan, proximal flex, PIP flex, DIP flex, proximal twist (radians)
 [.412,.425,.168,.114,.566],[.161,.000,.589,.401,.100],[-.162,.057,.216,.147,-.028],
 [-.09,.105,.210,.143,0],[-.15,.135,.275,.187,0]
];
const HOLD = [ // thumb & index pad centers ~0.028 apart; middle steadies the long free end
 [.528,.354,.380,.258,.337],[.127,.070,.698,.475,.091],[-.262,.191,.455,.309,-.050],
 [-.105,.292,.470,.302,0],[-.152,.322,.530,.353,0]
];
const FLICK = [
 [.38,.135,.17,.116,.17],[.055,.035,.080,.045,.02],[-.09,.12,.19,.120,-.02],
 [-.060,.266,.400,.258,0],[-.090,.300,.463,.305,0]
];
export function createReedGrip(T,joints){
  const y=new T.Vector3(0,1,0),twist=new T.Quaternion(),hinge=new T.Quaternion(),fan=new T.Quaternion(),aim=new T.Quaternion();
  const digits=Array.from({length:5},(_,i)=>{
    const id='digitL'+i,base=joints[id],pip=joints[id+'Pip'],dip=joints[id+'Dip'],tip=joints[id+'Tip'];
    if(!base||!pip||!dip||!tip) return null;
    const axis=j=>new T.Vector3(j.position.z,0,-j.position.x).normalize();
    return {base,pip,dip,axes:[axis(pip),axis(dip),axis(tip)],long:pip.position.clone().normalize()};
  });
  return {update(phase){
    // Full pinch at pickup and through the moment of detachment. Index opens
    // first; the supporting middle finger trails a few milliseconds behind.
    const blend=ease(.043,.095,phase)*(1-ease(.557,.696,phase));
    if(blend<1e-8) return;
    const carry=ease(.119,.27,phase);
    for(let i=0;i<5;i++){
      const d=digits[i];if(!d)continue;
      const lag=[.002,0,.009,.014,.017][i];
      const open=ease(.474+lag,.530+lag,phase);
      const angle=k=>interp(interp(CATCH[i][k],HOLD[i][k],carry),FLICK[i][k],open);
      fan.setFromAxisAngle(y,angle(0));twist.setFromAxisAngle(d.long,angle(4));
      aim.copy(fan).multiply(twist).multiply(hinge.setFromAxisAngle(d.axes[0],angle(1)));
      d.base.quaternion.slerp(aim,blend);
      d.pip.quaternion.slerp(hinge.setFromAxisAngle(d.axes[1],angle(2)),blend);
      d.dip.quaternion.slerp(hinge.setFromAxisAngle(d.axes[2],angle(3)),blend);
    }
  }};
}
