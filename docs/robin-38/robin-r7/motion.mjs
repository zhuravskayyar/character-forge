import {sampleMotion as legacy,TIMINGS} from '../robin-r5/motion.mjs?forgeRev=10cef19778a6c678064c';
import {walkMotion,WALK} from './walk.mjs?forgeRev=4b69c65f22545a7ca3a0';
import {shotMotion,ARCHERY} from './shot.mjs?forgeRev=fb2d4c51605c73255b03';
export {TIMINGS,WALK,ARCHERY};
const shooting=new Set(['attack','attack2','attack3','cast']);
export function sampleMotion(rank,pose,t){
 if(shooting.has(pose))return shotMotion(rank,pose,t,legacy);
 if(pose!=='walk')return legacy(rank,pose,t);
 if(![1,2,3].includes(rank)||!Number.isFinite(t))throw new TypeError('Invalid Robin walk sample');
 return walkMotion(rank,t,legacy(rank,'idle',0));
}
export function archery(rank,_base,pose,t){return sampleMotion(rank,pose,t)}
