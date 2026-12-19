import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const js=await readFile(new URL('../docs/studio-ui.js',import.meta.url),'utf8');
const a=js.indexOf('function forgeExteriorCells('),b=js.indexOf(';(function installTsarevich',a);
const sample=runInNewContext(js.slice(a,b)+'\nforgeExteriorCells');
const lower={j:'Body',c:[0,0,.2],s:[1,1,.4],st:[1,3],col:'#553820'};
const layer={j:'Body',c:[0,0,.4],s:[.3,.36,.25],st:[2,3],col:'#b4874b'};
const parts=[lower,layer],out=[];
sample(parts,(j,c,s,col,st)=>out.push({j,c,s,col,st}),[['Body',2,1,.10,-.5,.5,-.5,.5]],p=>[p.col,.2]);
for(const r of [1,2,3]){
 const live=out.filter(c=>c.st[0]<=r&&c.st[1]>=r);
 assert.equal(live.length,100);
 assert(live.every(p=>[...p.c,...p.s].every(Number.isFinite)));
 const middle=live.find(p=>Math.abs(p.c[0])<.06&&Math.abs(p.c[1])<.06);
 assert(middle);assert.equal(middle.col,r===1?lower.col:layer.col);
 assert(middle.c[2]>(r===1?.4:.525));
 assert.equal(new Set(live.map(p=>p.c.slice(0,2).join(','))).size,100);
}
assert.equal(parts.length,2);
assert.equal(out.filter(p=>p.col===layer.col).length,8);
console.log('PASS exterior surface raster: visible layer only, rank overlap, no duplicate cells or buried filler');
