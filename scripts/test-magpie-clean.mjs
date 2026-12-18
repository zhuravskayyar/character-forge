import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createStudio,ID,SOURCE} from '../docs/magpie-clean/studio.js';
import {nativeMagpie} from '../docs/magpie-clean/forge-native.js';
import {polishMagpieModel} from '../docs/magpie-clean/model-polish.js';
import {attackMotion,ATTACK_VARIANTS} from '../docs/magpie-clean/combat-attack-motion.js';
import {graveAt,shadowWaveAt} from '../docs/magpie-clean/combat-spell.js';

const page=await readFile(new URL('../docs/index.html',import.meta.url),'utf8');
assert.equal((page.match(/data-magpie-clean/g)||[]).length,1,'expected one clean Magpie script entry');
assert.equal((page.match(/data-rusalka-native/g)||[]).length,1,'do not disturb Русалка');
const rig=polishMagpieModel(nativeMagpie({dazzleStance:true,showCombat:true})),idx=rig.viewer.jidx;
assert.equal(rig.data.no,15);
const assembly=createStudio();
assert.equal(ID,'magpie');assert.equal(assembly.model.meta.source,SOURCE);
assert.ok(Math.abs(assembly.duration('attack')-3.6)<1e-8);
assert.equal(assembly.frame('attack',0.5,1).variation,1);
assert.equal(assembly.frame('attack',1.5,2).variation,2);
assert.equal(assembly.frame('attack',2.5,3).variation,3);
assert.equal(rig.meta.id,'magpie');assert.equal(rig.data.price,2);
assert.deepEqual(rig.meta.hp,[490,882,1588]);assert.deepEqual(rig.meta.atk,[40,66,109]);
assert.equal(rig.joints.length,133);
const counts=[1,2,3].map(r=>rig.parts.filter(p=>p.st[0]<=r&&p.st[1]>=r).length);
assert.ok(counts[0]>1000 && counts[2]>counts[1] && counts[1]>counts[0]);
let samples=0;
for(let rank=1;rank<=3;rank++)for(const clip of rig.meta.animations){
 const duration=rig.duration(clip);
 for(let v=1;v<=(clip==='attack'?ATTACK_VARIANTS:1);v++)for(let n=0;n<24;n++){
  const t=duration*n/24,m=rig.poseAt(clip,t,rank,v);
  assert.equal(m.length,rig.joints.length);
  assert.ok(m.every(s=>s.length===16&&s.every(Number.isFinite)),[clip,t,rank,v].join('/'));
  if(clip==='cast'){assert.ok(m[idx.Crystal][13]>.02);}
  samples++;
 }
 assert.equal(shadowWaveAt(0,rank).count,rank+2);
}
for(let v=1;v<=ATTACK_VARIANTS;v++){
 const a=attackMotion(1.2,1.2,v),b=attackMotion(0,1.2,v%ATTACK_VARIANTS+1);
 for(const key of ['body','head','L','R','staff','root'])assert.ok(a[key].every((x,i)=>Math.abs(x-b[key][i])<1e-8),key);
}
assert.equal(graveAt(1.16).hp,1);assert.equal(graveAt(5).hp,1);assert.equal(graveAt(6.41).hp,0);
console.log(`Magpie №15: ${samples} finite sampled poses, ${counts.join('/')} ranked pieces, 3 seamless attacks; preserved stats, Shadow Wave and Life Cross timelines.`);
