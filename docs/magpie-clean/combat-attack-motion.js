// Three continuous silhouettes, one ranged attack button. The spell blooms
// from the staff socket; the bird never runs up to the target or jabs it.
// World-space staff Euler and body-space arm goals keep the staff's swing
// independent of thorax recoil. Degrees match the Forge native rig.
export const ATTACK_VARIANTS=3;
const FRACTIONS=[.392,.318,.477];
const id=v=>(((Math.trunc(v||1)-1)%ATTACK_VARIANTS)+ATTACK_VARIANTS)%ATTACK_VARIANTS;
export function attackFire(index=1,duration=1.2){return FRACTIONS[id(index)]*duration;}
const record=(root,body,head,L,R,staff,feet,accents)=>[...root,...body,...head,...L,...R,...staff,...feet,...accents];
// [root xyz] [body rx/ry/rz] [head rx/ry/rz] [staff wing xyz]
// [free wing xyz] [staff world Rx/Ry/Rz] [feet L y/z, R y/z]
// [compression, release response, tail pitch, tail yaw, tail roll]
// A→B and B→C include continuous preparation for the next stroke, not idle.
const A=record([0,-.035,-.028],[22,-10,5],[-20,8,-4],[-.752,.245,.35],[.38,.14,.08],[27,-5,5],[.075,.064,.075,.015],[.12,.03,45,4,-3]);
const B=record([.014,-.028,.018],[25,8,-5],[-21,-7,4],[-.723,.31,.397],[.42,.09,.19],[39,-12,14],[.075,.066,.075,.012],[.07,.08,44,-4,4]);
const C=record([-.021,-.054,-.038],[29,-6,3],[-25,3,0],[-.708,.288,.345],[.47,.125,.02],[15,11,11],[.075,.050,.075,.030],[.28,.04,53,4,-2]);
const frames=[
 // I. Side sweep: load the back foot, open the free wing, draw a wide arc.
 [0,A],
 [.15,record([-.046,-.057,-.054],[21,-21,9],[-18,16,-7],[-.754,.250,.350],[.43,.17,.04],[13,-16,19],[.075,.064,.075,.015],[.42,.015,50,12,-6])],
 [.28,record([-.062,-.095,-.058],[17,-26,13],[-12,23,-9],[-.796,.320,.340],[.53,.22,-.00],[21,-24,36],[.093,.100,.075,.015],[1,0,56,17,-8])],
 [.392,record([.032,-.050,.042],[29,7,-5],[-25,-6,3],[-.795,.288,.430],[.64,.29,-.004],[59,2,-8],[.075,.143,.075,.015],[.13,1,44,-12,6])],
 [.49,record([.046,-.054,.058],[31,15,-11],[-26,-13,7],[-.780,.292,.406],[.66,.25,-.060],[64,9,-9],[.075,.143,.075,.015],[.025,.83,41,-17,9])],
 [.71,record([.032,-.052,.035],[24,17,-8],[-18,-14,5],[-.751,.271,.372],[.56,.078,.050],[47,-8,8],[.113,.105,.075,.015],[.10,.33,49,-7,5])],
 [.89,record([.019,-.034,.022],[22,9,-3],[-18,-10,3],[-.727,.292,.382],[.44,.09,.123],[33,-15,11],[.075,.066,.075,.012],[.11,.12,49,-5,4])],
 [1,B],
 // II. Short flick: almost no stride. Grip higher, then flick the wrist.
 [1.124,record([.006,-.050,-.054],[13,13,-8],[-11,-12,6],[-.722,.365,.327],[.42,.15,.28],[29,-3,15],[.075,.066,.075,.012],[.57,.025,54,-8,4])],
 [1.229,record([-.007,-.067,-.046],[16,8,-4],[-14,-8,3],[-.752,.394,.326],[.423,.20,.25],[31,3,19],[.075,.066,.075,.012],[.88,0,56,-3,2])],
 [1.318,record([.018,-.042,.035],[31,1,1],[-28,-1,0],[-.734,.369,.459],[.444,.152,.037],[77,-4,8],[.075,.066,.075,.012],[.12,1,44,4,-1])],
 [1.413,record([.022,-.031,.070],[33,-3,2],[-28,2,-1],[-.716,.278,.476],[.46,.162,-.03],[76,-8,8],[.075,.066,.075,.012],[.025,.72,43,9,-2])],
 [1.603,record([.020,-.047,.032],[29,-10,4],[-24,9,-3],[-.716,.232,.435],[.423,.105,-.023],[46,-2,7],[.075,.066,.075,.012],[.14,.28,47,10,-3])],
 [1.856,record([-.010,-.056,-.015],[26,-4,2],[-22,4,-1],[-.731,.270,.359],[.44,.11,-.03],[24,8,8],[.075,.050,.075,.030],[.18,.09,51,6,-3])],
 [2,C],
 // III. Feint and heavy cast: pull the mock flick back, raise the crescent,
 // then drive down through a diagonal with the free wing acting as rudder.
 [2.133,record([-.014,-.066,-.013],[27,10,-8],[-25,-9,4],[-.727,.282,.397],[.51,.17,.10],[55,5,7],[.075,.050,.075,.030],[.59,.05,47,-5,6])],
 [2.286,record([-.053,-.094,-.068],[16,-6,8],[-11,7,-4],[-.759,.370,.260],[.55,.235,.140],[16,-15,29],[.092,.071,.075,.030],[.85,.01,57,15,-8])],
 [2.378,record([-.034,-.107,-.045],[15,-21,13],[-9,19,-7],[-.770,.436,.281],[.60,.275,.170],[18,-22,35],[.085,.102,.075,.030],[1,0,58,18,-9])],
 [2.477,record([.046,-.046,.077],[33,8,-9],[-25,-7,7],[-.795,.287,.420],[.67,.235,.197],[70,3,1],[.075,.156,.075,.030],[.17,1,46,-7,6])],
 [2.575,record([.067,-.053,.089],[36,13,-13],[-29,-11,9],[-.806,.207,.403],[.70,.215,.153],[79,6,-4],[.075,.156,.075,.030],[.02,.92,41,-14,10])],
 [2.743,record([.035,-.072,.061],[30,11,-8],[-22,-7,4],[-.756,.245,.407],[.59,.195,.112],[56,7,-4],[.092,.140,.075,.030],[.15,.42,40,-7,5])],
 [2.883,record([.010,-.050,-.004],[25,-1,1],[-22,1,-1],[-.723,.251,.384],[.44,.135,.064],[37,2,1],[.103,.030,.075,.027],[.12,.13,45,4,-1])],
 [3,A]
];
const count=frames.length-1,span=frames[1][1].length;
// Monotone cubic Hermite derivatives. All joints can carry momentum across a
// cut without overshooting an authored contact or creating a mid-frame arc kink.
const slopes=Array.from({length:count},(_,i)=>{
 const j=(i+count-1)%count,k=(i+1)%count,t=frames[i][0],a=frames[j][0]-(j>i?3:0),b=frames[k][0]+(k<i?3:0),x=t-a,y=b-t;
 return frames[i][1].map((v,h)=>{const d=(v-frames[j][1][h])/x,e=(frames[k][1][h]-v)/y;if(d*e<=0)return 0;const m1=2*y+x,m2=y+2*x;return (m1+m2)/(m1/d+m2/e);})
});
function sample(phase){
 let i=0;while(i<count-1&&frames[i+1][0]<phase)i++;
 const [a,A]=frames[i],[b,B]=frames[i+1],step=b-a,x=(phase-a)/step,x2=x*x,x3=x2*x,s=slopes[i],n=slopes[(i+1)%count];
 return Array.from({length:span},(_,k)=>(2*x3-3*x2+1)*A[k]+(x3-2*x2+x)*step*s[k]+(-2*x3+3*x2)*B[k]+(x3-x2)*step*n[k]);
}
export function attackMotion(t,duration=1.2,index=1){
 const phase=id(index)+Math.max(0,Math.min(1,t/(duration||1.2))),v=sample(phase),wind=v[22],send=v[23];
 return {root:v.slice(0,3),body:v.slice(3,6),head:v.slice(6,9),L:v.slice(9,12),R:v.slice(12,15),staff:v.slice(15,18),
  feet:{L:[-.228-.022*wind,v[18],v[19]],R:[.236,v[20],v[21]]},hand:[0,0,12],
  wind,send,bodyOffset:[-.006,-.107-.036*wind-.013*send,-.026],
  headOffset:[0,-.030+.008*send,.072+.015*wind],
  tail:v.slice(24,27)};
}
