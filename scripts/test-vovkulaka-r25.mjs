import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {live,SCALE,modelFooting,frameVovkulaka,getContacts,studioVFXGLSL} from '../docs/vovkulaka-r25/frame.js';
import {buildModel,poseAt,matricesFor,attackPeriod,repeats,BASE,APPROVED,LOCKED_KEYS} from '../docs/vovkulaka-r25/bridge.js';

const h=await readFile(new URL('../docs/index.html',import.meta.url),'utf8'),loader=await readFile(new URL('../docs/vovkulaka-rework.js',import.meta.url),'utf8');
assert.equal((h.match(/data-vovkulaka-rework/g)||[]).length,1);
assert.ok(loader.includes('./vovkulaka-r25/native.js')&&!loader.includes('iframe'));
assert.equal(BASE,'30ea9685067bf5ab902a7250e6e9c2a9e893e3b8');assert.equal(APPROVED,'a804a66cb5b1521bca2f4b1bc4753594016aaed5');
assert.equal(live.stats.no,40);assert.deepEqual(live.stats.hp,[520,936,1685]);assert.deepEqual(live.stats.atk,[58,96,158]);
assert.deepEqual(LOCKED_KEYS.map(k=>live.stats[k]),[40,3,'melee','Звір / Убивця','Лісові',[520,936,1685],[58,96,158],1.3,1.1,2.4,50]);
const world=buildModel(live.baseModel),idx=new Set(world.joints.map(x=>x.n));
assert.equal(world.meta.deathEffect,'voxel_fracture_v1');assert.equal(world.meta.source,APPROVED);
assert.ok(world.parts.length>24000&&world.parts.every(p=>idx.has(p.j)&&p.s.every(x=>Number.isFinite(x)&&x>0)&&p.col.startsWith('#')));
assert.equal(repeats,3);assert.equal(attackPeriod,.96);
let samples=0;const triangles=[],signs=new Set();
for(let r=1;r<=3;r++){
 for(const [clip,d] of Object.entries(live.DURATIONS)){
  for(let i=0;i<20;i++){const f=poseAt(r,clip,i*d/20);const W=matricesFor(f,{W:[]});assert.ok(W.every(q=>q.every(Number.isFinite)));samples++;}
 }
 for(const v of [0,1,2]){
  const fixed=poseAt(r,'attack',.42,v),cycle=poseAt(r,'attack',v*attackPeriod+.42);
  assert.equal(fixed.v,v);assert.equal(cycle.v,v);
  assert.ok(matricesFor(fixed,{W:[]}).every((q,i)=>q.every((x,j)=>Math.abs(x-matricesFor(cycle,{W:[]})[i][j])<1e-5)));
  if(r===3)signs.add(JSON.stringify(fixed.pose.W));
 }
 for(const [c,t,test] of [['idle',1.31,false],['walk',.11,false],['attack',.44,true],['cast',1.58,true]]){
  const f=frameVovkulaka({r,c,t,targetOn:test,thirstOn:test,low:true});
  assert.ok(f.body.length>1_400_000&&f.soft.length>0&&f.body.every(Number.isFinite)&&f.soft.every(Number.isFinite));triangles.push([r,c,f.body.length/30,f.soft.length/30]);
  if(!test)assert.deepEqual(f.contacts,[]);
 }
 assert.equal(getContacts(r,'cast',0,3,true).length,2);
 assert.equal(getContacts(r,'cast',0,7.5,true).length,0);
 assert.equal(getContacts(r,'attack',0,3,false).length,0);
 assert.ok(Number.isFinite(modelFooting(r)));
}
assert.equal(signs.size,3);assert.ok(studioVFXGLSL.includes('combatVFX24'));assert.equal(SCALE,.53);
const a=frameVovkulaka({r:3,c:'cast',t:1.89,variant:0,targetOn:true,thirstOn:true,low:true});
const b=frameVovkulaka({r:3,c:'cast',t:1.89,variant:0,targetOn:true,thirstOn:true,low:true,vfx:false});
assert.ok(a.finish&&!b.finish&&a.body!==b.body&&a.soft.length>0&&!b.soft.length);
console.log(JSON.stringify({version:'R25',samples,joints:idx.size,exportCuboids:world.parts.length,triangles,distinctAttacks:signs.size}));
