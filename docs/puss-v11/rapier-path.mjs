/* Private studio: fixed-time samples of the actual native rapier. Never read or
   mutate the render skeleton, and never rely on the sequence of requested frames. */
import {getRig,sample,duration,point} from './native-rig.mjs?forgeRev=58546303713905de7f5a';
export const RAPIER_SAMPLE_HZ=960;
const CELLS=RAPIER_SAMPLE_HZ,MAX_PER_TRACK=1600,OFFSETS=[.16,.60,1.02];
const clips=new Set(['cast','attack']);
export function createRapierPath(){
 const scratch=getRig(),joint=scratch.jidx.Rapier,tracks=new Map();
 function at(clip,seconds,rank,variant=0,aim){
  if(!clips.has(clip)||!Number.isFinite(seconds))return undefined;
  const r=Math.max(1,Math.min(3,Number(rank)|0)),v=clip==='attack'?((variant|0)%3+3)%3:0,D=duration(clip,r,v);
  const tick=Math.round(Math.max(0,Math.min(D,seconds))*CELLS),trackKey=clip+'/'+r+'/'+v+(aim?'/'+aim.join(','):'');
  let track=tracks.get(trackKey);if(!track){track=new Map();tracks.set(trackKey,track);}
  let found=track.get(tick);if(found)return found;
  const W=sample(scratch,clip,Math.min(D,tick/CELLS),r,v,aim)[joint];
  const [base,mid,tip]=OFFSETS.map(z=>Object.freeze(point(W,0,0,z)));
  found=Object.freeze({base,mid,tip});
  if(track.size>=MAX_PER_TRACK)track.delete(track.keys().next().value);
  track.set(tick,found);
  return found;
 }
 return {at,stats:()=>({tracks:tracks.size,cells:[...tracks.values()].reduce((s,c)=>s+c.size,0)})};
}
