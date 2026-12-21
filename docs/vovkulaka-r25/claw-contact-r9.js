// One exact deformer serves actual voxels, effects, and IK; no bind-cycle.
import {CLAW_TIPS} from './claw-rig.js?forgeRev=56ffccb622b47529e5cf';
import {makeHandDeformer} from './finger-flex-r9.js?forgeRev=440268ee56a5e7f3a8f1';
export function deformedClawTips(h,state){const deform=makeHandDeformer(h,state);return CLAW_TIPS[h].map(p=>deform(p));}
export function clawTipCenter(h,state){
 const a=deformedClawTips(h,state);
 return [0,1,2].map(j=>(a[0][j]+a[1][j]+a[2][j]+a[3][j])/4);
}
