import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readdir,readFile} from 'node:fs/promises';
import {ID,SOURCE,data,forgeMeta} from '../docs/robin-hood-data.mjs';
import {artRevision,frame,sampleMotion,equipmentTrace,effectReport,windrun,damage} from '../docs/robin-38/robin-r12/geometry.mjs';
import {hitAtFace,DUMMY} from '../docs/robin-38/robin-r7/target-preview.mjs';
import {chargePhase} from '../docs/robin-38/robin-r12/charge-phase.mjs';
import * as T from '../docs/puss-v11/assets/three.module.js';
import {createRobinThree} from '../docs/robin-38/three-native.mjs';
const asset=new URL('../docs/robin-38/',import.meta.url),h=await readFile(new URL('../docs/index.html',import.meta.url),'utf8');
const manifest=JSON.parse(await readFile(new URL('source-manifest.json',asset),'utf8'));
assert.equal(SOURCE,manifest.approvedBundle);
assert.equal(ID,'robinHood');assert.equal(data.no,38);assert.equal(forgeMeta.id,ID);assert.equal(forgeMeta.version,'12.0.0');
assert.equal(artRevision,'R12-progressive-powershot-charge');assert.equal(data.price,2);assert.equal(data.range,4);assert.equal(data.move,290);assert.equal(data.mana,100);
assert.deepEqual(data.hp,[825,1650,3300]);assert.deepEqual(data.attackRange,[[50,60],[100,120],[200,240]]);
assert((await readFile(new URL('forms.webp',asset))).subarray(8,12).equals(Buffer.from('WEBP')));
assert.equal((h.match(/data-robin-hood><\/script>/g)||[]).length,1);assert.equal((h.match(/window\.robinHoodNativeDraw\?\./g)||[]).length,1);
assert.equal((h.match(/window\.robinHoodNativeBody\?\./g)||[]).length,1);
for(const key of await readdir(asset,{recursive:true}))assert(!key.endsWith('.html'),'Standalone page would bypass Forge');
assert(Object.keys(manifest.forgeVfxOverrides??{}).every(file=>file in manifest.sha256));
for(const [file,expected] of Object.entries({...manifest.sha256,...manifest.forgeVfxOverrides})){
 const raw=await readFile(new URL(file,asset));assert.equal(createHash('sha256').update(raw).digest('hex'),expected,file);
}
const opts={targetDistance:DUMMY.center[0]};let draws=0,hits=0;
for(let r=1;r<=3;r++){
 assert.equal(damage(r,1.499,3).length,0);assert.deepEqual(damage(r,1.5,3),[200*r,200*r*.90,200*r*.90**2]);
 assert.equal(windrun(r,0).active,r===3);assert.equal(windrun(r,2.999).active,r===3);assert.equal(windrun(r,3).active,false);
 const winds=[.81,.95,1.18,1.47].map(t=>chargePhase(r,'cast',t,sampleMotion(r,'cast',t)).intensity);
 assert(winds[0]===0&&winds[1]>0&&winds[1]<winds[2]&&winds[2]<winds[3]);
 assert(effectReport(r,'cast',1.47,opts).triangles>effectReport(r,'cast',.95,opts).triangles);
 assert(effectReport(r,'cast',1.47,{...opts,reducedMotion:true}).triangles<effectReport(r,'cast',1.47,opts).triangles);
 for(const c of ['idle','walk','attack','attack2','attack3','cast','death']){
  const end=c==='cast'?3:c.startsWith('attack')?.9:1.2;
  for(let n=0;n<11;n++){
   const t=end*n/11,mesh=frame(r,c,t,opts);assert(mesh.length>3e5&&mesh.every(Number.isFinite));draws++;
   if(c==='walk')assert(Math.abs(sampleMotion(r,c,t).locomotion.rootTravel-t*1.12)<1e-8);
  }
  if(c.startsWith('attack')||c==='cast'){
   const t=c==='cast'?1.5:.4,hit=hitAtFace(sampleMotion(r,c,t).shot);
   assert.deepEqual(hit.point.map(x=>+x.toFixed(5)),[2.884,2.3,.19]);hits++;
  }
 }
 assert.equal(equipmentTrace(r,'attack',.678).arrow.owner,'hand');
 assert.equal(equipmentTrace(r,'attack',.211).arrow.owner,'nock');
}
// Three inspects position bounds while sorting transparent FX, even when
// frustum culling is disabled, so padded buffers must hold complete records.
const mesh = createRobinThree(T), camera = new T.PerspectiveCamera();
camera.position.set(1,2,7);camera.lookAt(0,1.4,0);camera.updateMatrixWorld();
const q=sampleMotion(3,'cast',1.47);
mesh.draw(frame(3,'cast',1.47,opts),camera,{time:1.47,bow:q.bow});
for(const layer of mesh.group.children){
 assert.ok(layer.visible);
 const g=layer.geometry,pos=g.getAttribute('position');
 assert.equal(pos.count%3,0);g.computeBoundingSphere();assert.ok(Number.isFinite(g.boundingSphere.radius));
}
console.log(`PASS Robin Hood #38: ${Object.keys(manifest.sha256).length} approved R12 dependencies, ${draws} drawable poses, ${hits} aimed shots, progressive Q and bow load preserved`);
