import {polishMagpieHead} from './model-head.js';
import {polishMagpieFeathers} from './model-feathers.js';
import {polishMagpieBody} from './model-body.js';
import {polishMagpieRegalia} from './model-regalia.js';

// Keep the production Magpie's limb pivots and playback. The art departments
// replace only their own geometry, preserving rank gates and the left staff pose.
export function polishMagpieModel(rig){
 for(const paint of [polishMagpieHead,polishMagpieFeathers,polishMagpieBody,polishMagpieRegalia])paint(rig);
 if(rig.parts.some(p=>!Object.hasOwn(rig.viewer.jidx,p.j)||!p.c.every(Number.isFinite)||!p.s.every(n=>Number.isFinite(n)&&n>0)))throw new Error('Malformed Magpie model part');
 return rig;
}
