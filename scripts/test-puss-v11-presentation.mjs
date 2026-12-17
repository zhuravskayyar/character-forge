import assert from 'node:assert/strict';
import * as THREE from '../docs/puss-v11/assets/three.module.js';
import {getRig,sample,model,point} from '../docs/puss-v11/native-rig.mjs';
import {createPussAtelierBatch,createPussForgePresentation} from '../docs/puss-v11-render.mjs';

let browserPaints=0;
const ctx={
 setTransform(){},save(){},restore(){},clearRect(){},beginPath(){},closePath(){}, moveTo(){},lineTo(){},quadraticCurveTo(){},arc(){},
 fill(){browserPaints++;},stroke(){browserPaints++;},fillRect(){browserPaints++;},
 createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}
};
const viewport={clientWidth:840,clientHeight:545,children:[],
 append(node){this.children.push(node);},ownerDocument:{createElement(){return {style:{},setAttribute(){},getContext(){return ctx;},remove(){viewport.children=viewport.children.filter(e=>e!==this);}}}}};
const stage=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,840/545,.1,100);camera.position.set(-4.3,1.9,3.8);camera.lookAt(0,1.05,.60);camera.updateMatrixWorld();
const native=getRig(),scratch=getRig(),peek=getRig();let current=null,backend='three';
const p=createPussForgePresentation({getFrame:()=>current,viewport,getBackend:()=>backend,getThree:()=>THREE});
const blade=(t,rank,workspace=scratch)=>{
 sample(workspace,'cast',t,rank);const a=workspace.W[workspace.jidx.Rapier];return {base:point(a,0,0,.16),mid:point(a,0,0,.60),tip:point(a,0,0,1.02)};
};
function frame(t,rank=3,clip='cast',training={enabled:true,distance:1.47}){
 const s=blade(t,rank,native);
 const c=blade(1.51,rank,peek);
 return {id:'pussInBoots',viewer:native,model,clip,time:t,star:rank,outcome:'win',training,
 sockets:{rapierBase:s.base,rapierMid:s.mid,rapierTip:s.tip,worldTarget:[0,0,1.47],parryContact:c.base,
 hitContactAt:(type)=>type==='parry'?c.base:[0,1.10,1.34]},rapierAt:q=>blade(q,rank)};
}
assert.equal(p.drawThree(THREE,stage,camera),false);assert.equal(stage.children.length,0);
for(const [time,phase] of [[.35,'off'],[1.16,'off'],[1.53,'clash'],[1.90,'held'],[2.19,'release'],[2.57,'off']]){
 current=frame(time);assert.equal(p.drawThree(THREE,stage,camera),true);
 assert.equal(p.counts().counterblade.phase,phase);
 if(time>1)assert.equal(p.counts().barrier.planted,10);
}
current=frame(1.90,1);p.drawThree(THREE,stage,camera);assert.equal(p.counts().counterblade.phase,'off');
current=frame(1.19,3,'cast',{enabled:true,distance:3.50});assert.equal(p.drawThree(THREE,stage,camera),false);assert.equal(p.counts().barrier.active,0);
current=frame(1.19,3,'idle');assert.equal(p.drawThree(THREE,stage,camera),false);assert.equal(p.counts().barrier.active,0);
current=frame(2.19);backend='canvas';
const fallback={target:[0,1.1,.60],yaw:-48,pitch:9,dist:4.7,zoom:1,canvas:{clientWidth:840,clientHeight:545}};
assert.equal(p.drawFallback(fallback),true);assert.equal(p.counts().counterblade.phase,'release');assert(browserPaints>20);
assert.equal(viewport.children.length,1);assert(!viewport.children[0].hidden);
current=null;assert.equal(p.drawFallback(fallback),false);assert(viewport.children[0].hidden);
p.dispose();assert.equal(stage.children.length,0);assert.equal(viewport.children.length,0);
const b=createPussAtelierBatch(THREE,stage,model,{lighting:false}),rival=createPussAtelierBatch(THREE,stage,model,{lighting:false,rival:true});
const world=new THREE.Matrix4().makeRotationY(Math.PI).scale(new THREE.Vector3(.97,.97,.97)).setPosition(0,0,1.47);
sample(native,'cast',.90,3);sample(scratch,'cast',.90,1);
const heroCount=b.draw(native,3),rivalCount=rival.draw(scratch,1,undefined,world);
assert.equal(heroCount,model.parts.filter(x=>x.st[0]<=3&&x.st[1]>=3).length);
assert.equal(rivalCount,model.parts.filter(x=>x.st[0]<=1&&x.st[1]>=1&&!['Quill','Vane'].includes(x.j)).length);
const used=new Set(b.group.children.filter(x=>x.count).map(x=>x.name));
for(const type of ['steel','gold','velvet','leather','fur'])assert(used.has('Atelier '+type),'missing '+type+' material group');
rival.draw(null);assert(!rival.group.visible);rival.dispose();b.dispose();assert.equal(stage.children.length,0);
console.log({heroCount,rivalCount,canvasPaints:browserPaints,materials:[...used],approvedVisuals:'ten stakes / textless counterblade',isolation:'legacy fallback + hero switch cleared'});

