import assert from 'node:assert/strict';
import * as T from '../docs/puss-v11/assets/three.module.js';
import {createRavage,eruptionPlan} from '../docs/vfx-dota/ravage.mjs';
for(const rank of [1,2,3])for(const reduced of [true,false]){
 const radius=[2.15,2.50,2.85][rank-1],waveTime=d=>1.02+.52*d/radius,
 events=[{time:waveTime(1),point:[0,.13,1]}],options={rank,radius,waveTime,events,reduced};
 const scene=new T.Scene(),fx=createRavage(T,scene),mesh=scene.children[0],debris=scene.children[1];
 const plan=eruptionPlan(options);
 assert(plan.length>12&&plan.length<=40);
 assert(plan.every(p=>Math.hypot(p.x,p.z)<=radius&&p.start>=1.02));
 assert(plan[0].impact&&plan[0].start===events[0].time);
 assert(plan.filter(q=>q.impact).length===1);
 assert(eruptionPlan({...options,events:[...events,{time:waveTime(3.4),point:[0,.13,3.4]}]}).filter(q=>q.impact).length===1);
 fx.update({...options,time:.9});assert(!mesh.visible);
 fx.update({...options,time:1.26});assert(mesh.visible&&mesh.geometry.drawRange.count>0);
 const frame=mesh.geometry.attributes.position.array.slice(0,mesh.geometry.drawRange.count*3);
 assert(frame.every(Number.isFinite));
 assert(frame.some((x,i)=>i%3===1&&x>.9));
 assert(debris.visible);
 fx.update({...options,time:3});assert(!mesh.visible&&!debris.visible);
 fx.update({...options,time:1.26});assert.deepEqual(frame,mesh.geometry.attributes.position.array.slice(0,mesh.geometry.drawRange.count*3));
 fx.smash(1.26,null,reduced);assert(!debris.visible);
 fx.smash(1.26,{time:1.16,point:[0,.8,1]},reduced);assert(debris.visible&&!mesh.visible);
 fx.dispose();assert.equal(scene.children.length,0);
}
console.log('PASS Ravage: 6 combinations, deterministic rooted contact geometry and clean expiry');
