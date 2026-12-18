import {sampleMotion as legacy,TIMINGS} from '../robin-r5/motion.mjs';
import {walkMotion,WALK} from './walk.mjs';
import {shotMotion,ARCHERY} from './shot.mjs';
export {TIMINGS,WALK,ARCHERY};
const shooting=new Set(['attack','attack2','attack3','cast']);
export function sampleMotion(rank,pose,t){
 if(shooting.has(pose))return shotMotion(rank,pose,t,legacy);
 if(pose!=='walk')return legacy(rank,pose,t);
 if(![1,2,3].includes(rank)||!Number.isFinite(t))throw new TypeError('Invalid Robin walk sample');
 return walkMotion(rank,t,legacy(rank,'idle',0));
}
export function archery(rank,_base,pose,t){return sampleMotion(rank,pose,t)}
