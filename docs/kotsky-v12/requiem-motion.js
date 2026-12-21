import {ease} from './rules.js?forgeRev=6811564c1045e3ac2532';

// Directed channels: pelvis/chest lead, hands cradle low, then chest and paws
// release through a short explosive extension. The chest recoils only afterwards.
// Time | root-relative chest XYZ offset | chest X/Y/Z | head X/Y/Z | arm X/Y/Z, elbow, wrist, spread, curl | gathering | roar
const keys = [
 [0,       [0,0,0,0,0,0],               [-.085,0,0],        [.00,0,.24,-.20,.18,0,0],       0,0],
 [.20,     [0,-.038,-.036,.058,.031,0], [-.082,-.02,0],     [.20,.04,.32,-.35,.22,.025,.03], .06,0],
 [.52,     [0,-.102,-.067,.178,.032,0], [-.105,-.027,0],    [.45,.12,.43,-.69,.31,.06,.22], .27,0],
 [.85,     [0,-.146,-.064,.258,.018,0], [-.143,-.019,0],    [.56,.16,.50,-.97,.45,.09,.38], .56,0],
 [1.12,    [0,-.162,-.039,.289,0,0],   [-.169,0,0],        [.52,.08,.54,-1.15,.62,.11,.68], .89,0],
 [1.252,   [0,-.169,.022,.306,0,0],    [-.208,0,0],        [.20,.05,.57,-1.10,.75,.19,.66], 1,0],
 [1.333,   [0,-.124,.062,.210,0,0],    [-.192,0,0],        [-.50,.02,.59,-.84,.47,.23,.39], .95,.06],
 [1.400,   [0,-.054,.110,.004,0,0],    [-.160,0,0],        [-1.40,-.05,.68,-.46,.01,.28,-.28],.47,.72],
 [1.466,   [0,.070,.080,-.172,0,0],    [-.095,0,0],        [-1.57,-.16,.83,-.28,-.31,.27,-.46],.10,1],
 [1.568,   [0,.098,-.040,-.251,0,0],   [.014,0,0],         [-1.34,-.19,.87,-.19,-.37,.23,-.33],0,.88],
 [1.754,   [0,-.102,-.043,.166,0,0],   [-.13,0,0],         [-.61,-.12,.65,-.48,-.01,.14,-.09],0,.49],
 [1.945,   [0,-.082,.013,.087,0,0],    [-.105,0,0],        [-.24,-.06,.53,-.42,.25,.06,.07],0,.20],
 [2.26,    [0,.017,.007,-.021,0,0],    [-.084,0,0],        [.10,0,.29,-.19,.22,.013,.027],0,.035],
 [2.64,    [0,0,0,0,0,0],              [-.085,0,0],        [.00,0,.24,-.20,.18,0,0],       0,0],
 [3.18,    [0,0,0,0,0,0],              [-.085,0,0],        [.00,0,.24,-.20,.18,0,0],       0,0],
];
// Bounded cubic tangents give momentum through interior keys without overshoot
// or a stop at each key. The start and end have identical rest derivatives.
function val(i,j,k){return typeof keys[i][j]==='number'?keys[i][j]:keys[i][j][k];}
function blend(i,j,k,u){
 const a=keys[i][0],b=keys[i+1][0],dt=b-a,lo=val(i,j,k),hi=val(i+1,j,k),d=(hi-lo)/dt;
 const pre=i?(lo-val(i-1,j,k))/(a-keys[i-1][0]):0;
 const post=i+2<keys.length?(val(i+2,j,k)-hi)/(keys[i+2][0]-b):0;
 const take=(x,y)=>x*y>0?Math.sign(x)*Math.min((Math.abs(x)+Math.abs(y))*.5,2*Math.abs(y),2*Math.abs(x)):0;
 const vl=take(pre,d)*dt,vr=take(d,post)*dt;
 const uu=u*u,uuu=uu*u;
 return (2*uuu-3*uu+1)*lo+(uuu-2*uu+u)*vl+(-2*uuu+3*uu)*hi+(uuu-uu)*vr;
}
export function requiemGesture(t){
 t=((t%3.18)+3.18)%3.18;
 let i=0;while(i+2<keys.length&&t>keys[i+1][0])i++;
 const u=(t-keys[i][0])/(keys[i+1][0]-keys[i][0]),read=(j,n)=>Array.from({length:n},(_,k)=>blend(i,j,k,u));
 const body=read(1,6),head=read(2,3),rest=read(3,7),gather=blend(i,4,0,u),roar=blend(i,5,0,u);
 const offset=.055*Math.sin(t*5.1)*ease(.02,.23,t)*(1-ease(1.13,1.365,t));
 const arms={};for(const side of [-1,1]){
  const a=rest.slice(); a[0]+=side*offset;a[1]*=side;a[2]*=side; arms[side]=a;
 }
 return {body,head,arms,wind:0,throwing:0,gather,roar};
}
