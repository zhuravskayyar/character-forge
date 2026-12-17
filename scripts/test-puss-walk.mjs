import assert from 'node:assert/strict';
import {createPussStudio,previewDuration,rawModel} from '../docs/puss-v11/studio.mjs';
import {walkingStep,WALK_CYCLE,WALK_SPEED} from '../docs/puss-v11/footwork.mjs';
const studio=createPussStudio(),sides=['R','L'];
const xyz=(w,a)=>w[a].slice(12,15),delta=(a,b)=>a.map((x,i)=>x-b[i]),length=a=>Math.hypot(...a);
const maxDiff=(a,b)=>Math.max(...delta(a,b).map(Math.abs));
const dt=WALK_CYCLE/240;
for(let rank=1;rank<=3;rank++){
 assert.equal(previewDuration('walk',rank),WALK_CYCLE);
 const pose=t=>{const f=studio.frame('walk',t,rank);return {w:f.viewer.W.map(m=>m.slice()),i:f.viewer.jidx,offs:new Map(f.offsets)}};
 const a=pose(0),b=pose(WALK_CYCLE);
 a.w.forEach((m,j)=>assert(maxDiff(m,b.w[j])<1e-8,'rig seam'));
 for(const k of new Set([...a.offs.keys(),...b.offs.keys()]))assert(maxDiff(a.offs.get(k)??[0,0,0],b.offs.get(k)??[0,0,0])<1e-8,'cape seam');
 let y0=Infinity,y1=-Infinity,minSwing=-Infinity,previous=[];
 for(let n=0;n<=240;++n){
  const t=n*dt,{w,i}=pose(t),bootPlan=sides.map(k=>walkingStep(t,k));
  assert(bootPlan.some(x=>x.support),'gait lost both feet');
  let head=w[i.Head][13];y0=Math.min(y0,head);y1=Math.max(y1,head);
  for(const [j,k] of sides.entries()){
   const m=w[i['Boot'+k]],shin=xyz(w,i['Shin'+k]),thigh=xyz(w,i['Thigh'+k]),foot=m.slice(12,15),plan=bootPlan[j];
   assert(Math.abs(length(delta(thigh,shin))-.37)<1e-8&&Math.abs(length(delta(foot,shin))-.343)<1e-8,'leg stretch');
   const geometry=rawModel.parts.filter(p=>p.j==='Boot'+k&&p.st[0]<=rank&&rank<=p.st[1]);
   const floor=Math.min(...geometry.map(p=>m[13]+m[1]*p.c[0]+m[5]*p.c[1]+m[9]*p.c[2]-(Math.abs(m[1])*p.s[0]+Math.abs(m[5])*p.s[1]+Math.abs(m[9])*p.s[2])/2));
   assert(floor>=-.002,'boot penetrates floor');
   if(plan.support){
    assert(Math.abs(floor-.003)<.006,'planted boot floats');
    if(previous[j]?.support)assert(Math.abs(foot[2]-previous[j].z+WALK_SPEED*dt)<1e-8,'support foot slips');
   }else minSwing=Math.max(minSwing,floor);
   previous[j]={support:plan.support,z:foot[2]};
  }
 }
 assert(y1-y0<.060,'head bounces excessively');
 assert(minSwing>.125,'swing foot drags');
 console.log('Walk',rank,'★', {frames:241, headTravel:y1-y0, peakClearance:minSwing});
}
