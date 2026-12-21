import {polishMagpieHead} from './model-head.js?forgeRev=dd15f52a61c9628ee55b';
import {polishMagpieFeathers} from './model-feathers.js?forgeRev=4b3d234b46c1c5e051b5';
import {polishMagpieBody} from './model-body.js?forgeRev=c2120fc78450d9778ebb';
import {polishMagpieRegalia} from './model-regalia.js?forgeRev=9f5d2bf1c9625fdea503';

// Keep the production Magpie's limb pivots and playback. The art departments
// replace only their own geometry, preserving rank gates and the left staff pose.
export function polishMagpieModel(rig){
 for(const paint of [polishMagpieHead,polishMagpieFeathers,polishMagpieBody,polishMagpieRegalia])paint(rig);
 if(rig.parts.some(p=>!Object.hasOwn(rig.viewer.jidx,p.j)||!p.c.every(Number.isFinite)||!p.s.every(n=>Number.isFinite(n)&&n>0)))throw new Error('Malformed Magpie model part');
 return rig;
}
