// R9 uses one kinematic deformation for the actual four modeled nails, their
// collision samples, effects and IK re-aim. Coordinates are lower-arm local.
const raw=[[-.3825,-2.475,.495],[-.135,-2.52,.54],[.1275,-2.52,.5475],[.3825,-2.475,.54]];
const L=Object.freeze(raw.map(v=>Object.freeze(v))),R=Object.freeze(raw.slice().reverse().map(([x,y,z])=>Object.freeze([-x,y,z])));
export const CLAW_TIPS=Object.freeze({R,L});
export const CLAW_CENTER=Object.freeze([0,-2.4975,.531]);
