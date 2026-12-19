import assert from 'node:assert/strict';
import {profiles,polish} from '../docs/vfx-roster/polish.mjs';
const expected='kolobok mouse hare frog crayfish goats bull fox sirko ramrider ivasyk duckhealer masha hedgehog magpie ryaba dereza kotsky greywolf mavka mykyta emelia pike ivan sivka snigur nesmiyanna sumy_twins domovyk silverhoof humpback tsarevich vernyhora vernedub krutivus molfar vasilisa robinHood pussInBoots vovkulaka rusalka okh zmey'.split(' ');
assert.deepEqual(Object.keys(profiles).sort(),expected.sort());
const m=new Set('sash leaf wave sparks ink feather prism root wind frost thread flare'.split(' '));
let covered=0;
for(const [id,p] of Object.entries(profiles)){
 assert(p.note?.trim()?.length>12,id);
 if(!p.native)for(const clip of ['attack','cast']){
  assert(m.has(p[clip].motif),id+clip);
  assert(p[clip].palette.length===3&&p[clip].palette.every(c=>/^#[0-9a-f]{6}$/i.test(c)),id+clip);
  assert(p[clip].width>.55&&p[clip].width<1.6&&Number.isInteger(p[clip].branch)&&p[clip].branch>=1&&p[clip].branch<=4,id+clip);
 }
 for(const small of [true,false])for(const clip of ['attack','cast','hit','death']){
  const f={id,clip,star:3,t:.54,small},budget=small?26:48;
  const ribbon={kind:'ribbon',pts:[[.06,.10,.10],[.20,.44,.30],[.32,.52,.57]],a:.74,w:.15,detail:true,col:'#abc123'};
  const ground={kind:'ground',p:[0,.035,0],rx:2,rz:2,a:.5,col:'#88ff88',detail:true};
  const source=[ribbon,ground],before=JSON.stringify(source); const output=polish(f,source,budget),again=polish(f,source,budget);
  assert.equal(JSON.stringify(source),before);assert.deepEqual(output,again);assert(output.includes(ground));
  assert(output.length<=budget);
  if(p.native||p.preserve||!['attack','cast'].includes(clip))assert.equal(output,source,id+clip);
  else{
   const added=output.filter(x=>x.rosterVfxR1);
   assert(added.length>0&&added.every(x=>x.kind==='ribbon'&&x.pts.every(pt=>pt.every(Number.isFinite)&&pt[1]>=.035)),id+clip);
   covered++;
  }
 }
}
console.log('PASS 43 profiles, '+covered+' authorial attack/cast cases, deterministic/mobile/legacy passthrough');
