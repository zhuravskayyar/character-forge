/* Independent R8 source parity gate: real voxel mesh, joints, hit timing, portal selection and cast contacts.
   Run: node test-okh-pose.mjs [Forge checkout]; no network/dependencies needed. */
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
const cwd=path.resolve(process.argv[2]||'.');
const get=p=>import(pathToFileURL(path.resolve(cwd,'docs',p)));const text=p=>fs.readFile(path.join(cwd,'docs',p),'utf8');
const T=await get('puss-v11/assets/three.module.js'),{makeOkh}=await get('okh-r8/model.js'),{createOkhRig}=await get('okh-r8/rig.js'),{sampleOkhMotion,applyMotion,durations,strikes}=await get('okh-r8/motion.js'),{castLayout,density}=await get('okh-r8/cast-layout.js'),{castImpact,CAST_EXIT_PHASE}=await get('okh-r8/cast-impact.js');
const {createOkhStrikeFx}=await get('okh-r8/attack-vfx.js');
assert.equal(typeof createOkhStrikeFx,'function');
const seed=0x9d8c08;
assert.deepEqual(durations,{idle:3.60,walk:1.52,attack:1.84,cast:3.40});
assert.equal(strikes.sweep.phase,.615);assert.equal(strikes.smash.phase,.615);assert.equal(CAST_EXIT_PHASE,.616);
const expected=[[53965,31200],[55909,33818],[57429,36868]],observed=[];let sampleCount=0;
for(let r=1;r<=3;r++){
 const o=makeOkh(T,r),d=o.userData;assert.equal(d.catalogNumber,42);assert.deepEqual([d.voxelCount,d.triangles],expected[r-1]);
 const rig=createOkhRig(T,o);const bones=rig.skeleton.bones;assert.ok(bones.length>=15);const cases=[];
 for(const c of Object.keys(durations)){
  const positions=[];
  for(let n=0;n<19;n++){let t=durations[c]*n/18;const f=applyMotion(rig,c,t,seed);o.updateMatrixWorld(true);
   for(const b of bones){assert.ok(b.matrixWorld.elements.every(Number.isFinite),[c,n,r,b.name].join(':'));}sampleCount++;
   const tip=rig.getAnchor('staffAmber').toArray();assert.ok(tip.every(Number.isFinite));positions.push(tip);
  }
  assert.ok(positions.some(p=>Math.hypot(...p.map((v,k)=>v-positions[0][k]))>.01),'static '+c);cases.push(c);
 }
 // The visible live amber point has to meet the fixed oak target, not a HUD dot.
 for(let v=0;v<2;v++){
  const t=(v+.615)*durations.attack,a=applyMotion(rig,'attack',t,seed);
  o.updateMatrixWorld(true);
  const tip=rig.getAnchor('staffAmber').toArray();
  assert.ok(Math.hypot(...tip.map((x,j)=>x-a.strike.point[j]))<1e-5,'native amber socket vs strike');
  const radius=Math.hypot(tip[0]-.771,tip[2]-1.207);
  assert.ok(radius>=.16&&radius<=.29&&tip[1]<=1.42,'visible stump contact');
 }
 observed.push([r,d.voxelCount,d.triangles,bones.length]);o.traverse(x=>{x.geometry?.dispose();if(x.material&&!Array.isArray(x.material))x.material.dispose()});
}
const exits=new Set();for(let i=0;i<30;i++){
 const plan=castLayout(i,seed);assert.deepEqual(castLayout(i,seed),plan);assert.notEqual(plan.entryIndex,plan.exitIndex);exits.add(plan.exitIndex);assert.equal(plan.portalCenters.length,3);assert.ok(density[plan.exitIndex]>=2);
 const at=p=>({...sampleOkhMotion('cast',(i+p)*durations.cast,seed),duration:durations.cast});
 assert.ok(at(.49).hidden);assert.ok(!at(.64).hidden);assert.ok(at(.615).portalActive);assert.equal(castImpact(at(.614)).contact,false);
 const hit=castImpact(at(.618));assert.ok(hit.contact&&hit.affected.length>=2);assert.equal(castImpact(at(.8)).contact,false);
 const a=sampleOkhMotion('attack',(i+.615)*durations.attack,seed);assert.equal(a.variant,i%2?'smash':'sweep');assert.equal(a.strike.phase,.615);
}assert.ok(exits.size>=2);
const index=await text('index.html');assert.equal((index.match(/data-okh-native/g)||[]).length,1);assert.ok(index.includes('window.okhNativeDraw?.('));
console.log(JSON.stringify({version:'R8',observed,sampleCount,castCycles:30,distinctExits:exits.size}));
