import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPussStudio,applyExportPose,previewDuration,fabricBindings,exportModel,rawModel,forgeData} from '../docs/puss-v11/studio.mjs';
import {DUEL_DURATIONS,planDuel} from '../docs/puss-v11/duel-rules.mjs';
import {attackChainLayout} from '../docs/puss-v11/attack-chain.mjs';
const html=fs.readFileSync(new URL('../docs/index.html',import.meta.url),'utf8');
assert.equal((html.match(/data-puss-in-boots/g)||[]).length,1);
assert(html.includes('PUSS_V11_RENDER_HOOK')&&html.includes('type="module" src="./puss-in-boots.mjs?v=11.0.0"'));
assert.equal(forgeData.no,39);assert.equal(forgeData.as,.8);assert.equal(forgeData.p,'—');
assert.equal(exportModel.parts.length,rawModel.parts.length);
assert.equal(exportModel.joints.length,rawModel.joints.length+fabricBindings.length);
const jidx=Object.fromEntries(exportModel.joints.map((j,i)=>[j.n,i])),host={jidx,W:[]};
assert(exportModel.parts.every(p=>Number.isInteger(jidx[p.j])));
const q=createPussStudio(),delta=(a,b)=>a.map((x,i)=>x-b[i]),mag=a=>Math.hypot(...a),d=(a,b)=>mag(delta(a,b));
const point=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),get=(n)=>host.W[jidx[n]].slice(12,15);
const intersects=(a,b,g,tol=1e-8)=>{const dir=delta(b,a),u=dot(delta(g,a),dir)/dot(dir,dir);return u>=0&&u<=1&&d(a.map((x,i)=>x+u*dir[i]),g)<tol;};
const signature=f=>JSON.stringify([f.viewer.W,f.rivalViewer?.W,[...f.offsets],[...(f.rivalOffsets||[])]]);
let ticks=0,paintedCape=0,maxCape=0;
for(let r=1;r<=3;r++){
 const attack=attackChainLayout(r);assert.equal(attack.total,3.75);
 const hit=attack.segments.map(a=>a.contactTime);hit.push(hit[0]+attack.total);
 hit.forEach((v,i)=>{if(i)assert(Math.abs(v-hit[i-1]-1.25)<1e-10);});
 for(const outcome of ['win','lose','timeout']){
  const plan=planDuel(r,outcome);
  assert.equal(plan.end-plan.start,DUEL_DURATIONS[r-1]);assert.equal(previewDuration('cast',r,outcome),plan.duration+.62);
  for(const e of plan.strikes){
   const f=q.frame('cast',e.time,r,outcome,true,1.47),ps=f.sockets;
   const goal=ps.hitContactAt(e.type,e);
   if(e.actor==='rival'){
    const m=f.rivalViewer.W[f.rivalViewer.jidx.Rapier],tr=a=>[-a[0]*.97,a[1]*.97,1.47-.97*a[2]],history=ps.rivalRapierAt(e.time,e);
    assert(intersects(tr(point(m,0,0,.16)),tr(point(m,0,0,1.02)),goal),`misses live rival blade ${r}/${outcome}/${e.type}`);
    assert(intersects(history.base,history.tip,goal,.0005),'960 Hz effect differs from live rival contact');
   }else assert(intersects(ps.rapierBase,ps.rapierTip,goal),`misses native blade ${r}/${outcome}/${e.type}`);
   assert(f.rivalViewer?.W.length===rawModel.joints.length);
  }
  assert.equal(q.frame('cast',.57,r,outcome,false,1.47).rivalViewer,undefined);
  const x=signature(q.frame('cast',1.64,r,outcome));
  q.frame('cast',2.55,r,outcome);
  assert.equal(signature(q.frame('cast',1.64,r,outcome)),x,'nondeterministic seek');
  assert.equal(signature(q.frame('cast',0,r,outcome)),signature(q.frame('cast',previewDuration('cast',r,outcome),r,outcome)),'duel does not loop');
  for(let i=0;i<Math.ceil(previewDuration('cast',r,outcome)*60);i++){
   const f=q.frame('cast',i/60,r,outcome);applyExportPose(host,f);ticks++;
   assert.equal(host.W.length,exportModel.joints.length);
   for(const m of host.W)assert(m.length===16&&m.every(Number.isFinite));
   for(let j=1;j<8;j++)assert(Math.abs(d(get('Tail'+j),get('Tail'+(j-1)))-.15)<1e-8,'tail compresses');
   if(f.offsets.size)paintedCape++;
   for(const b of fabricBindings){
    const shift=f.offsets.get(b.key)??[0,0,0];
    const actual=delta(get(b.n),get(b.parent));assert(d(shift,actual)<1e-8);
    maxCape=Math.max(maxCape,mag(shift));
   }
  }
 }
 for(const contact of attack.segments){
  const f=q.frame('attack',contact.contactTime,r);assert(intersects(f.sockets.rapierBase,f.sockets.rapierTip,[0,1.10,1.34]));
 }
 assert.equal(signature(q.frame('attack',0,r)),signature(q.frame('attack',attack.total,r)),'attack does not loop');
}
assert(paintedCape>120&&maxCape>.07,'cape motion missing');
console.log({catalog:forgeData.name,number:forgeData.no,rankParts:[1,2,3].map(r=>rawModel.parts.filter(p=>p.st[0]<=r&&p.st[1]>=r).length),rawJoints:rawModel.joints.length,exportJoints:exportModel.joints.length,clothExportJoints:fabricBindings.length,ticks,paintedCape,maxCape,contactRate:forgeData.as});
