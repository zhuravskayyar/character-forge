/* CHEES and the native death/silhouette cache consume ordinary named joints
   and cuboids, not the live blended mesh. Source occupies the same R25 cells. */
import {live,SCALE,modelFooting,referenceHeight,skinDefinitions} from './frame.js?forgeRev=374c0d67af5f18beab14';
import {fitBoxes} from './vovkulaka-model-r13.js?forgeRev=a0544773502cbdbaadc4';
export const BASE=live.SOURCE, APPROVED='a804a66cb5b1521bca2f4b1bc4753594016aaed5';
export const LOCKED_KEYS=['no','price','role','class','origin','hp','atk','range','as','move','mana'];
export const COLORS=[...live.stats.colors];
export const attackPeriod=live.DURATIONS.attack, repeats=3;
const eps=1e-8,cache=new Map();
export function variantAt(c,t,fixed=-1){
 const d=live.DURATIONS[c]??live.DURATIONS.idle,h=Math.max(0,Number(t)||0);
 if(c!=='attack')return {c,v:0,local:Math.min(d,h)};
 const rolled=h%(d*repeats),v=fixed<0?Math.floor((rolled+eps)/d)%repeats:fixed%repeats;
 return {c,v,local:fixed<0?Math.max(0,rolled-Math.floor((rolled+eps)/d)*d):Math.min(d,h)};
}
export function poseAt(r,c,t,fixed=-1){
 const f=variantAt(c,t,fixed);return {...f,r,pose:live.sampleVovkulaka(r,c,f.local,f.v)};
}
export function matricesFor(f,view){
 const b=modelFooting(f.r);
 for(const [i,n] of live.JOINTS.entries()){
  const m=f.pose.W[n];
  if(!m)throw Error('Missing R25 joint '+n);
  const a=view.W[i]??(view.W[i]=Array(16));
  for(let j=0;j<16;j++)a[j]=m[j];
  a[12]*=SCALE;a[13]=referenceHeight(a[13]*SCALE+b);a[14]*=SCALE;
 }
 return view.W;
}
export function buildModel(old){
 if(!old?.joints?.length)throw new TypeError('Expected native Vovkulaka base model');
 if(cache.has(old))return cache.get(old);
 const parts=[];
 for(let rank=1;rank<=3;rank++){
  for(const [j,def] of skinDefinitions(rank).entries()){
   const boxes=fitBoxes(def,rank);
   for(const [i,p] of boxes.entries())parts.push({...p,n:'Wolf25_'+rank+'_'+j+'_'+i,c:p.c.map(v=>v*SCALE),s:p.s.map(v=>v*SCALE)});
  }
 }
 const model={...old,joints:live.baseModel.joints.map(j=>({...j,t:j.t.map(x=>x*SCALE)})),parts,meta:{...old.meta,id:'vovkulaka',deathEffect:'voxel_fracture_v1',version:'R25',source:APPROVED,vovkulakaArt:'R25-stance-walk-thirst-native'}};
 cache.set(old,model);return model;
}
