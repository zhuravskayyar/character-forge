import {createReedGrip} from './reed-grip.js?forgeRev=3159050ae24472d28eb0';
import {sampleSongActing,applySongActing} from './song-acting.js?forgeRev=e1914f73a11ae0ceb0e1&v=siren-acting';
// Closed, distance-based drag crawl for Rusalka №40. +Z = her forward; Y=0 = mud.
// A palm keeps its actual ground coordinate throughout support, even though the
// pelvis surges nonlinearly past it. Parent/root placement is not assumed to be origin.
const TAU=Math.PI*2;
const wrap=x=>x-Math.floor(x);
const clamp=x=>Math.min(1,Math.max(0,x));
const smoother=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
const bump=(x,center,width)=>{
  const d=wrap(x-center+.5)-.5;
  return Math.abs(d)<width ? (.5+.5*Math.cos(Math.PI*d/width))**2 : 0;
};
export const gait=Object.freeze({cycle:2.08,stride:.82,stance:.64,palmY:.036,rightOffset:.485});
const sides=['L','R'];
// Accumulate the impulse of each *planted* arm. A grab briefly arrests her, the
// elbow draws the ribs forwards, and the water-dragged pelvis follows. A small
// residual glide joins the two pulls without an artificial stop at the seam.
const impulse=c=>Math.floor(c)+smoother((wrap(c)-.085)/.43);
const impulse0=impulse(0)+impulse(gait.rightOffset);
function distance(c){return gait.stride*(.222*c+.389*(impulse(c)+impulse(c+gait.rightOffset)-impulse0));}
const palmAhead={L:1.13,R:1.095};
// A marsh witch plucks a reed at water level, strips it free, sights along
// it, then sends it flying with a short two-finger snap. It never rises to
// a throwing shoulder. Position is a wrist target; contact/flight comes from
// the two actual animated fingertip joints, not this guide trajectory.
export const throwTiming=Object.freeze({cycle:1.82,scoop:.095,release:.48});
const throwKeys=[
 // k    wrist xyz             pitch  yaw  roll      grasp spread elbow
 [0,     .463,.036,.362,       .0, .0, .0,          .0, .0, .0],
 [.048,  .508,.068,.307,      -.03,.09,-.065,      .01,.22,.07],
 [.095,  .545,.149,.204,       .015,.17,-.14,       .42,.025,.13],
 [.124,  .558,.154,.220,      -.018,.16,-.22,       .86,.03,.20],
 [.186,  .566,.191,.294,      -.105,.12,-.54,       .92,.04,.45],
 [.240,  .537,.285,.348,      -.08,.03,-.68,        .94,.035,.61],
 [.314,  .504,.304,.329,      -.062,-.06,-.70,      .96,.025,.69],
 [.357,  .511,.309,.311,      -.050,-.096,-.72,     .96,.025,.74],
 [.390,  .535,.325,.462,      -.062,-.139,-.70,     .98,.025,.72],
 [.423,  .520,.352,.680,      -.065,-.156,-.61,     .99,.018,.61],
 [.448,  .465,.378,.835,      -.055,-.150,-.47,     .99,.00,.46],
 [.466,  .398,.397,.945,      -.035,-.145,-.31,     .83,-.02,.34],
 [.480,  .351,.401,1.015,      .010,-.132,-.20,     .04,-.075,.25],
 [.510,  .320,.388,1.090,      .080,-.110,-.11,     .01,-.11,.15],
 [.548,  .325,.358,1.105,      .116,-.081,-.08,     .04,-.08,.12],
 [.641,  .448,.226,.908,       .125,.092,-.23,      .12,.055,.18],
 [.736,  .548,.136,.684,       .100,.182,-.28,      .16,.09,.19],
 [.842,  .528,.073,.494,      -.040,.115,-.15,      .06,.055,.08],
 [.949,  .468,.036,.371,       .0,.008,-.008,       .0,.0,.0],
];
function slope(l,a,r, column){
 const dl=(a[column]-l[column])/wrap(a[0]-l[0]),dr=(r[column]-a[column])/wrap(r[0]-a[0]);
 return dl*dr<=0?0:2*dl*dr/(dl+dr);
}
const throwTangents=throwKeys.map((row,i,rows)=>row.map((_,j)=>j?slope(rows[(i+rows.length-1)%rows.length],row,rows[(i+1)%rows.length],j):1));
function throwPose(k){
 let i=0;while(i+1<throwKeys.length&&throwKeys[i+1][0]<=k)++i;
 const j=(i+1)%throwKeys.length,a=throwKeys[i],b=throwKeys[j],dt=wrap(b[0]-a[0]),u=(k-a[0])/dt,u2=u*u,u3=u*u2;
 return a.slice(1).map((v,n)=>{const h=n+1;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*dt*throwTangents[i][h]+(-2*u3+3*u2)*b[h]+(u3-u2)*dt*throwTangents[j][h]});
}
function sampleHand(c,side,travel,t,mode){
  const sg=side==='L'?1:-1,off=side==='L'?0:gait.rightOffset,q=wrap(c+off);
  if(mode==='idle'||mode==='song')return {goal:[sg*.517,gait.palmY,side==='L'?.39:.335],planted:true,swing:0,lift:0,pressure:.62,palmPitch:0,palmRoll:0,curl:0,phase:'rest',q};
  if(mode==='attack'){
    const k=wrap(t/throwTiming.cycle),cast=side==='L';
    if(!cast)return {goal:[-.525,gait.palmY,.34],planted:true,swing:0,lift:0,pressure:.89,palmPitch:0,palmRoll:0,curl:0,phase:'brace',q:k};
    const [x,y,z,pitch,yaw,roll,grasp,fan,lead]=throwPose(k),plant=false;
    const arrival=bump(k,.478,.071),peel=clamp((y-gait.palmY)/.32);
    return {goal:[x,y,z],planted:plant,swing:peel,lift:peel,pressure:0,
      palmPitch:pitch,palmYaw:yaw,palmRoll:roll,curl:0,
      throwCurve:{grasp,fan,lead,arrival,k},phase:k<.095?'reach':k<.145?'pluck':k<.240?'lift':k<.390?'sight':k<.48?'flick':k<.55?'release':'recover',q:k};

  }
  const plant=q<=gait.stance,u=clamp((q-gait.stance)/(1-gait.stance)), catchCycle=Math.floor(c+off)-off;
  // Peel, fold, lead with the big knuckles, then settle the whole hand.
  // Land in front of the shoulder (not just beside it). For the entire support
  // interval the heel, fingertips and their orientation stay locked to the bank.
  const forward=smoother((u-.075)/.87);
  const air=16*u*u*(1-u)*(1-u), lift=air*(1.145-.33*u);
  const curl=.93*lift*(1-.83*smoother((u-.25)/.61));
  const load=plant?smoother(q/.11)*(1-smoother((q-.47)/.17)):0;
  return {goal:[sg*(side==='L'?.431:.448)+sg*(.068*air+.019*air*(1-2*u)),
      gait.palmY+(side==='L'?.165:.146)*lift,
      palmAhead[side]+distance(catchCycle)-travel+gait.stride*forward],
    planted:plant,swing:u,lift,pressure:load,
    palmPitch:-.46*lift*(1-.82*smoother((u-.40)/.38)),palmRoll:sg*.24*lift,
    palmYaw:sg*(.073+.115*lift),curl,q,
    phase:plant?(q<.105?'catch':q<.49?'pull':'brace'):(u<.29?'peel':u<.81?'reach':'land')};
}
export function createLocomotion(T,root,joints){
  const body=joints.pelvis,bp=body.position.clone(),v=()=>new T.Vector3(),quat=()=>new T.Quaternion(),m4=()=>new T.Matrix4();
  const invRoot=m4(),mat=m4(),parentQ=quat(),invQ=quat(),palmQ=quat(),palmEuler=new T.Euler();
  const shoulder=v(),axis=v(),pole=v(),elbow=v(),reach=v(),dv=v(),goal=v(),handPos=v(),move=v(),prevMove=v();
  const arm=Object.fromEntries(sides.map(s=>{
    const a=joints['fore'+s].position,b=joints['hand'+s].position;
    return[s,{upper:joints['upper'+s],fore:joints['fore'+s],hand:joints['hand'+s],
      girdle:joints['clavicle'+s], socketSkin:joints['mantle'+s],
      collarRest:joints['clavicle'+s].position.clone(),A:a.length(),B:b.length(),an:a.clone().normalize(),bn:b.clone().normalize(),
      digits:Array.from({length:5},(_,i)=>{
        const id='digit'+s+i,mcp=joints[id],pip=joints[id+'Pip'],dip=joints[id+'Dip'],tip=joints[id+'Tip'];
        // A mirrored, radially splayed finger curls about its own transverse
        // axis. A single X hinge makes the thumb sweep across the wrong plane.
        const hinge=p=>v().set(p.z,0,-p.x).normalize();
        return {mcp,pip,dip,axes:[hinge(pip.position),hinge(dip.position),hinge(tip.position)]};
      })}];
  }));
  const reedGrip=createReedGrip(T,joints);
  const handAxis=v(),foreAxis=v(),swingAxis=v(),swingQ=quat(),fanQ=quat(),yAxis=v().set(0,1,0);
  // Flexion limits in the local, mirrored finger frame. No rigid finger is
  // flipped through 90 degrees; middle/distal knuckles carry the rest of the grip.
  const fingerRanges=[[.27,.14,.12],[.45,.54,.24],[.51,.64,.26],[.55,.65,.29],[.57,.65,.30]];
  const fingerDelay=[.005,0,.004,.012,.02],fanRange=[.30,.17,.015,-.15,-.26],pointHold=[.27,0,0,.41,.62];
  function parentOrientation(bone){
    bone.parent.updateWorldMatrix(true,false);
    return parentQ.setFromRotationMatrix(mat.multiplyMatrices(invRoot,bone.parent.matrixWorld));
  }
  function pointBone(j,bind,delta){j.quaternion.setFromUnitVectors(bind,delta.normalize().applyQuaternion(invQ.copy(parentOrientation(j)).invert()).normalize());}
  function solve(s,pose){
    const {upper,fore,hand,A,B,an,bn,digits}=arm[s],sg=s==='L'?1:-1;
    upper.updateWorldMatrix(true,false);
    shoulder.setFromMatrixPosition(upper.matrixWorld).applyMatrix4(invRoot);goal.fromArray(pose.goal);
    axis.copy(goal).sub(shoulder);const d=Math.min(A+B-.000001,Math.max(Math.abs(A-B)+.000001,axis.length()));axis.normalize();
    // Load-bearing elbow stays broad; free elbow folds back before the wrist swims through.
    // The carrying elbow tracks behind the wrist; only the recovering elbow
    // flares out enough to pass alongside the ribcage. Keep it above the silt.
    if(pose.throwCurve){
      const k=pose.throwCurve.k;
      // At pickup the elbow lies beside the ribcage; once clear of the mud
      // fold it UNDER the pinching hand. Let it lead forward just before the
      // short snap, not flare above her shoulder as in an overarm throw.
      const tucked=smoother((k-.087)/.149)*(1-smoother((k-.345)/.108));
      const send=smoother((k-.342)/.120)*(1-smoother((k-.561)/.229));
      const phi=.38-.85*tucked-.50*send, lx=Math.max(1e-8,Math.hypot(axis.x,axis.z)),sx=axis.z/lx,sz=-axis.x/lx;
      pole.set(sx*Math.cos(phi)-axis.y*axis.x/lx*Math.sin(phi),lx*Math.sin(phi),sz*Math.cos(phi)-axis.y*axis.z/lx*Math.sin(phi));
    }else if(pose.weighted) pole.set(sg*(.25+.31*pose.lift),.62+.23*pose.lift,-.98+.15*pose.lift);
    else pole.set(sg*(.90-.20*pose.lift),.14+.29*pose.lift,-.36-.61*pose.lift);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const along=(A*A-B*B+d*d)/(2*d);
    elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-along*along)));
    reach.copy(shoulder).addScaledVector(axis,d);
    pointBone(upper,an,dv.copy(elbow).sub(shoulder));pointBone(fore,bn,dv.copy(reach).sub(elbow));
    // The muscle wrapping from the acromion to the humerus turns only partway
    // with the arm. It bridges the two surfaces instead of exposing a ball/socket.
    arm[s].socketSkin.quaternion.identity().slerp(upper.quaternion,.45);
    // Plane of the planted hand is exactly the mud plane. Never turn it to follow the elbow.
    const wet=pose.throwCurve?smoother((pose.goal[1]-.036)/.320):1;
    // The wrist skims the water before supinating. Do not roll the little
    // finger or close the grasp into solid ground on takeoff or landing.
    palmQ.setFromEuler(palmEuler.set(pose.palmPitch,pose.palmYaw||0,pose.palmRoll*(.015+.985*wet),'YXZ'));
    if(pose.throwCurve){
      // An absolute palm target on a curled-back forearm used to bend the
      // wrist beyond 120°. Retain the intended palm roll, transport the palm
      // toward the forearm by its shortest swing, and ease into the limit.
      handAxis.set(0,0,1).applyQuaternion(palmQ);foreAxis.subVectors(reach,elbow).normalize();
      const angle=Math.acos(Math.max(-1,Math.min(1,handAxis.dot(foreAxis)))),
        raised=smoother((pose.goal[1]-.042)/.13),limit=1.09-.49*raised,knee=limit-.14;
      if(angle>knee){
        const excess=angle-(knee+.14*Math.tanh((angle-knee)/.14));
        swingAxis.crossVectors(handAxis,foreAxis);
        if(swingAxis.lengthSq()>1e-12)palmQ.premultiply(swingQ.setFromAxisAngle(swingAxis.normalize(),excess));
      }
    }
    hand.quaternion.copy(parentOrientation(hand)).invert().multiply(palmQ);
    for(let i=0;i<digits.length;i++){
      const {mcp,pip,dip,axes}=digits[i],[a,b,c]=fingerRanges[i];
      let grip=clamp(pose.curl||0),spread=0;
      if(pose.throwCurve){
        const {grasp,fan,k}=pose.throwCurve,late=i>1?bump(k,.473+fingerDelay[i],.031)*(.11+.035*i):0;
        // A held point cannot add another full bend to an already closed
        // finger. Take up slack only, so the little finger never inverts.
        const keep=clamp(late+pointHold[i]*bump(k,.49,.095));
        grip=(clamp(grasp)+(1-clamp(grasp))*keep)*(.015+.985*wet);spread=fan*fanRange[i];
      }
      // The thumb opposes the index (+Z, toward centre) before flexing;
      // the four finger tips follow their respective knuckle chains inward.
      const opposition=i===0?.34*grip:0;
      fanQ.setFromAxisAngle(yAxis,sg*(spread+opposition));
      mcp.quaternion.setFromAxisAngle(axes[0],grip*a).premultiply(fanQ);
      pip.quaternion.setFromAxisAngle(axes[1],grip*b);
      dip.quaternion.setFromAxisAngle(axes[2],grip*c);
    }
    hand.updateWorldMatrix(true,false);return handPos.setFromMatrixPosition(hand.matrixWorld).applyMatrix4(invRoot).distanceTo(goal);
  }
  function update(seconds,mode='crawl'){
    const t=Math.max(0,Number(seconds)||0),c=t/gait.cycle,p=wrap(c),travel=mode==='crawl'?distance(c):0;
    // Keep an external scene placement; travel follows the actor's current heading.
    move.set(0,0,travel*root.scale.z).applyQuaternion(root.quaternion);
    root.position.sub(prevMove).add(move);prevMove.copy(move);root.updateWorldMatrix(true,false);
    invRoot.copy(root.matrixWorld).invert();body.position.copy(bp);
    const L=sampleHand(c,'L',travel,t,mode),R=sampleHand(c,'R',travel,t,mode);
    if(mode==='crawl'){
      L.weighted=R.weighted=true;
      // The centre of mass crosses *only after* the reaching hand has found
      // support. In the single-support section the unloaded shoulder can stretch
      // ahead freely while the weight stays over the planted side.
      const share=(a,b)=>(a-b)/Math.max(.001,a+b), load=share(L.pressure,R.pressure);
      const dip=bump(L.q,.11,.14)+bump(R.q,.11,.14),power=bump(L.q,.34,.22)+bump(R.q,.34,.22);
      const draw=(h)=>bump(h.q,.305,.25), Ldraw=draw(L),Rdraw=draw(R);
      const stretch=L.lift-R.lift, delay=bump(L.q-.043,.30,.29)-bump(R.q-.043,.30,.29);
      const sternum=Ldraw-Rdraw;
      // Pelvis stays in the pool and trails a low rib cage. The upward part
      // comes *after* compression, from the planted elbow, not an idle sine bob.
      body.position.x+=.056*load+.024*delay;body.position.y+=-.081-.014*dip+.022*power;
      body.position.z+=-.082-.018*dip+.019*power;
      body.rotation.set(.765+.047*dip-.049*power,.098*delay,-.073*load);
      joints.chest.rotation.set(.047+.038*dip-.048*power,-.223*stretch+.045*sternum,.118*load);
      joints.neck.rotation.set(-.543-.048*dip+.034*power,.048*stretch,-.058*load);
      joints.head.rotation.set(-.089+.016*power,-.035*sternum,.029+.035*delay);
      // As the wrist reaches, the clavicle swings forward from the sternum and
      // elevates slightly; during the power stroke the scapular plane glides
      // back round the ribs. The upper arm and sleeve follow that moving socket.
      for(const s of sides){
        const h=s==='L'?L:R,sg=s==='L'?1:-1,reach=bump(h.q,.925,.225),
          retract=bump(h.q,.43,.24),catchGrip=bump(h.q,.10,.155);
        const {girdle,collarRest}=arm[s];
        girdle.position.copy(collarRest);
        girdle.position.x+=sg*(.009*reach-.004*retract);
        girdle.position.z+=.012*reach-.006*retract;
        girdle.rotation.set(-.043*reach+.045*retract,
          sg*(-.33*reach+.16*retract-.04*catchGrip),
          sg*(.165*reach-.095*retract-.047*catchGrip),'YXZ');
      }
      for(let i=1;i<=3;i++){const lag=.041*i;
        const lash=bump(L.q-lag,.22,.29)-bump(R.q-lag,.22,.29),sag=bump(L.q-lag,.09,.19)+bump(R.q-lag,.09,.19);
        joints['hair'+i].rotation.set(.021*i*(sag-.3),-.016*i*lash,.026*i*lash)}
    }else if(mode==='attack'){
      const k=wrap(t/throwTiming.cycle),rise=(a,b)=>smoother((k-a)/(b-a));
      const scoop=bump(k,.095,.105),draw=rise(.104,.254)*(1-rise(.348,.468)),
        send=rise(.365,.484)*(1-rise(.543,.796)),settle=bump(k,.731,.14),
        weight=rise(.035,.20)*(1-rise(.64,.94)),sight=bump(k,.344,.108);
      // The visible beats are distinct: she looks down at the reed, shifts
      // weight onto the planted right palm, looks back to her target *before*
      // the fingers release. Ribs drive the short flick, pelvis stays low.
      body.position.x-=.036+.052*weight;body.position.y+=-.090-.022*scoop-.006*draw-.012*send;
      body.position.z+=-.014*draw+.037*send-.009*settle;
      body.rotation.set(.511+.062*scoop-.011*draw+.039*send,.050*draw-.080*send,.025*scoop-.042*draw+.031*send);
      joints.chest.rotation.set(.018*scoop-.023*draw+.020*send,.131*draw-.151*send,-.041*draw+.046*send);
      joints.neck.rotation.set(-.327+.039*scoop-.030*draw-.024*send,-.106*draw+.135*send,.037*draw-.034*send);
      joints.head.rotation.set(-.040+.09*scoop-.024*draw-.017*sight-.029*send,.055*scoop-.093*draw+.084*send,.021+.010*draw-.016*send);
      const lt=arm.L,rt=arm.R;lt.girdle.position.copy(lt.collarRest);rt.girdle.position.copy(rt.collarRest);
      lt.girdle.position.z+=-.015*draw+.029*send;
      lt.girdle.rotation.set(-.039*draw+.032*send,.122*draw-.172*send,.035*draw-.024*send,'YXZ');
      rt.girdle.rotation.set(.017*send,.018*draw-.030*send,-.024*weight,'YXZ');
      for(let i=1;i<=3;i++){const lag=.020*i,g=bump(k-lag,.38,.16),f=bump(k-lag,.50,.12);
        joints['hair'+i].rotation.set(.009*i*(-g+.9*f), .026*i*(g-f), .017*i*(g-.8*f))}

    }else{
      for(const s of sides){const a=arm[s];a.girdle.position.copy(a.collarRest);a.girdle.rotation.set(0,0,0,'YXZ');}
      const k=wrap(t/1.82),cast=mode==='attack',g=cast?bump(k,.275,.26):0,lash=cast?bump(k,.52,.245):0;
      const breath=cast?Math.sin(TAU*k):Math.sin(1.63*t);
      const songTime=t%9.4;
      const voice=mode==='song'?smoother(songTime/.98)*(1-smoother((songTime-8)/1.20)):0;
      const phrase=voice*Math.sin(TAU*(songTime-.72)/2.8);
      body.position.x-=cast?.04*L.lift:0;body.position.y+=-.09+.006*breath+.021*g-.024*lash+.040*voice+.009*phrase;
      body.rotation.set(.47-.089*g+.121*lash-.082*voice,-.10*g+.13*lash,.022*g);
      joints.chest.rotation.set(.025*lash-.061*voice+.012*phrase,-.081*g+.105*lash,-.028*lash);
      joints.neck.rotation.set(-.315+.026*g-.046*lash-.089*voice,.03*g,0);
      joints.head.rotation.set(-.024+.009*breath-.106*voice+.018*phrase,-.04*lash-.015*phrase,.047-.046*voice);
      for(let i=1;i<=3;i++)joints['hair'+i].rotation.set(.007*i*breath,0,.012*i*breath);
    }
    const songActing=mode==='song'?sampleSongActing(t):null;applySongActing(joints,songActing,L,R,bp);
    const debug={p,travel,mode,songActing,contacts:{},errors:{}};
    for(const s of sides){const d=s==='L'?L:R;debug.errors[s]=solve(s,d);debug.contacts[s]={planted:d.planted,goal:d.goal,pressure:d.pressure,phase:d.phase,phaseT:d.q};}
    if(mode==='attack')reedGrip.update(L.q);
    return debug;
  }
  return {gait,update};
}
