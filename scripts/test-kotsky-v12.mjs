import assert from 'node:assert/strict';
import * as T from '../docs/puss-v11/assets/three.module.js';
import {createStudio,clipLength,eventList,data,SOURCE} from '../docs/kotsky-v12/studio.js';
import {makeFX} from '../docs/kotsky-v12/fx.js';
import {A,BALANCE as B,STAGE as S} from '../docs/kotsky-v12/rules.js';
const world=createStudio(),fx=makeFX(world.scene),view={W:[]};
assert.equal(world.model.meta.source,SOURCE);
assert.equal(data.no,18);assert.equal(data.as,1/1.1);assert.deepEqual(data.attackRange,[[77,88],[154,176],[369,422]]);
assert.deepEqual(data.hp,[675,1350,2700]);assert.equal(B.cast.cooldown,20);assert.equal(B.aura.modifier,-8);
assert.ok(world.model.joints.length>150);assert.ok(world.model.parts.length>1000);
assert.deepEqual(world.model.parts.filter(p=>p.j==='Saber'),[]);
const endpoints=new Set();let frames=0,maxFloor=0;
for(let rank=1;rank<=3;rank++){
 for(const c of ['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']){
  const d=clipLength(c),axis=['attack','cast'].includes(c)?c:'aura';
  for(let n=0;n<40;n++){const time=n/40*d,f=world.frame(c,time,rank);
   fx.step(axis,time,rank,1.5,f.actor,f.origin,true);
   assert.ok(world.matrices(view).every(m=>m.length===16&&m.every(Number.isFinite)));
   const q=fx.fireStats();if(rank!==3)assert.equal(q.air,0);else maxFloor=Math.max(maxFloor,q.height);
   frames++;
  }
 }
 for(const v of [0,1,2]){const rel=v*B.interval+S.attackRelease,hit=v*B.interval+S.attackLand;
  let f=world.frame('attack',rel,rank);fx.step('attack',rel,rank,1.5,f.actor,f.origin,true);
  assert.ok(fx.anchors.projectile.position.distanceTo(f.origin(v))<1e-5);endpoints.add(f.origin(v).toArray().map(x=>x.toFixed(3)).join('/'));
  f=world.frame('attack',hit,rank);fx.step('attack',hit,rank,1.5,f.actor,f.origin,true);assert.ok(fx.anchors.contact.visible);
  assert.ok(Math.abs(fx.anchors.contact.position.z-(A*1.5-.178))<1e-8);
  fx.step('attack',hit,rank,1.5,f.actor,f.origin,false);assert.equal(fx.anchors.target.visible,false);assert.equal(fx.anchors.contact.visible,false);assert.equal(fx.diagnostics().debuff,false);
 }
 assert.equal(eventList('attack',rank,1.5).filter(e=>e.type==='hit').length,3);
 assert.equal(eventList('attack',rank,3.5).filter(e=>e.type==='hit').length,0);
 const f=world.frame('cast',1.7,rank);fx.step('cast',1.7,rank,1.5,f.actor,f.origin,true);assert.equal(fx.diagnostics().debuff,rank===3);
 assert.equal(eventList('cast',rank,1.5)[1].amount,B.cast.damage[rank-1]);assert.equal(eventList('cast',rank,4).length,1);
}
assert.ok(maxFloor>0&&maxFloor<=.45);assert.ok(endpoints.size>=3);
console.log(JSON.stringify({version:12,ranks:3,clips:10,frames,joints:world.nodes.length,parts:world.model.parts.length,fireMaxHeight:maxFloor,releaseSockets:endpoints.size}));
