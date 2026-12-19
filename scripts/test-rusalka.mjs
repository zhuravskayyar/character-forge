import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ID,SOURCE,data,duration,release,land,sceneFrames} from '../docs/rusalka/studio.js';

const root=new URL('../',import.meta.url),file=p=>readFile(new URL(p,root),'utf8');
const [page,adapter]=await Promise.all([file('docs/index.html'),file('docs/rusalka.js')]);
assert.equal(ID,'rusalka');
assert.equal(data.no,41);
assert.match(page,/<script type="module" src="\.\/rusalka\.js[^"]*" data-rusalka-native>/);
assert.equal((page.match(/data-rusalka-native/g)||[]).length,1);
assert.doesNotMatch(adapter,/createElement\(['"]iframe/);
assert.match(page, /vovkulaka\s*:\s*\{[^}]*?no:\s*40/s, 'Вовкулака must retain №40');
assert.deepEqual(data.hp,[1275,2550,5100]);
assert.deepEqual(data.attackRange,[[75,80],[150,160],[300,320]]);
assert.equal(duration('cast'),9.4);
assert.ok(release>0 && land>release && land<duration('attack'));
const scene=sceneFrames(),{hero,model}=scene;
assert.equal(model.meta.source,SOURCE);
assert.equal(model.meta.id,ID);
assert.ok(model.joints.length>=60);
assert.equal(new Set(model.joints.map(x=>x.n)).size,model.joints.length);
assert.ok(model.parts.length>=10000);
for (let r=1;r<=3;r++){
 for (const c of model.meta.animations){
  scene.frame(c,duration(c)*.31,r,true);
  const W=scene.matrices({W:[]});
  assert.equal(W.length,model.joints.length);
  assert.ok(W.every(m=>m.length===16&&m.every(Number.isFinite)),c+' rank '+r);
 }
 const from=scene.frame('walk',.14,r,true);
 const palm=from.hero.fxState.waist.toArray();
 assert.ok(scene.frame('walk',.90,r,true).hero.fxState.waist.toArray().some((v,i)=>Math.abs(v-palm[i])>1e-4));
 const water=hero.water.userData.flow;
 assert.ok(water && Number.isFinite(water.time??water.t??.90));
 scene.frame('attack',land-.01,r,true);
 assert.equal(hero.fxState.impacts.length,0);
 scene.frame('attack',land+.025,r,true);
 assert.equal(hero.fxState.impacts.length,r+1);
 scene.frame('attack',land+.025,r,false);
 assert.equal(hero.fxState.impacts.length,0);
 for(const cells of [3.001,4.2]){
  scene.frame('attack',release+(land-release)*.74,r,true,cells);
  assert.equal(hero.systems.bolt.group.visible,true);
  assert.equal(hero.systems.split.group.visible,false);
  assert.ok(hero.fxState.flightTarget.z<hero.fxState.targets[0].z);
  scene.frame('attack',land+.025,r,true,cells);
  assert.equal(hero.fxState.impacts.length,0,'no hit beyond three cells');
 }
 scene.frame('attack',release+(land-release)*.74,r,false,2);
 assert.equal(hero.systems.split.group.visible,false);
 for(const f of [.15,.34,.62]){
  scene.frame('attack',release+(land-release)*f,r,true,3);
  const bolt=hero.systems.bolt.group;
  assert.ok(bolt.visible && bolt.children.some(x=>x.name.startsWith('Роса') && x.visible && x.position.toArray().every(Number.isFinite)));
 }
 scene.frame('attack',release+(land-release)*.74,r,true,3);
 assert.equal(hero.systems.split.group.visible,true);
 assert.equal(hero.fxState.flightTarget.distanceTo(hero.fxState.targets[0]),0);
 scene.frame('cast',.90,r,true); assert.equal(hero.fxState.song.casting,true);
 scene.frame('cast',1.03,r,true); assert.equal(hero.fxState.song.active,true);
 scene.frame('cast',8.10,r,true); assert.equal(hero.fxState.song.active,false);
}
hero.dispose();
console.log('Rusalka Forge: unique №41, finite 1–3★ poses for all clips, moving water state, 2/3/4 reed impacts, Song window');
