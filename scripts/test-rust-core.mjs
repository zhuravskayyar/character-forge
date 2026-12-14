import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const source=await fs.readFile('docs/studio-ui.js','utf8');
const wasm=await fs.readFile('docs/rust-core.wasm');
const bridge=source.slice(source.indexOf('/* FORGE_RUST_CORE_V1'),source.indexOf('/* CHEES_GLOBAL_DEATH_V1'));
const fn=source.slice(source.indexOf('function sampleJS(data,u,duration)'),source.indexOf("function clear(){cache=null;frameData=null;"));
assert(bridge.includes('installRustCore')&&fn.includes('forgeRustCore?.sample'));
const create=async (href,valid=true)=>{
 const window={location:{href}},ctx=vm.createContext({window,document:{currentScript:{src:'https://forge.test/studio-ui.js'}},URL,WebAssembly,fetch:async()=>({ok:valid,status:404,arrayBuffer:async()=>wasm}),spec:{cleanup:.96},C:x=>Math.max(0,Math.min(1,x)),E:x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},mvQeuler:(...v)=>v});
 vm.runInContext(bridge+'\n'+fn+'\nwindow.qa={sample,sampleJS};',ctx);
 await window.forgeRustCore.ready;return window;
};
const w=await create('https://forge.test/');
assert.equal(w.forgeRustCore.status().mode,'rust',JSON.stringify(w.forgeRustCore.status()));
let checks=0;
const close=(a,b)=>{if(typeof a==='number'){assert(Number.isFinite(a));assert(Math.abs(a-b)<1e-10,`${a} vs ${b}`);checks++;}else if(Array.isArray(a)){assert.equal(a.length,b.length);a.forEach((v,i)=>close(v,b[i]));}else if(a&&typeof a==='object'){assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))close(a[k],b[k]);}else assert.equal(a,b)};
for(const n of [0,1,92,176]){
 const data={parts:Array.from({length:350},(_,i)=>({i,release:.28+(i%33)*.005})),chunks:Array.from({length:n},(_,i)=>({release:.28+(i%41)*.005,size:.035+(i%19)*.009,pos:[Math.sin(i)*2,.01+(i%26)*.12,Math.cos(i)],vx:Math.cos(i)*2,vy:.35+(i%13)*.17,vz:Math.sin(i)*2,spin:[150+i,120+i,90+i],col:'#abcdef'}))};
 for(const duration of [.7,1.3,2.4,5]){
  for(const u of [...Array.from({length:101},(_,i)=>i/100),.28,.49,.96,.959999999]){
   const a=w.qa.sample(data,u,duration),b=w.qa.sampleJS(data,u,duration);
   assert.deepEqual([...a.hidden],[...b.hidden]);close(a.fragments,b.fragments);
  }
 }
}
assert(w.forgeRustCore.status().calls>0);
for(const [href,valid] of [['https://forge.test/?core=js',true],['https://forge.test/',false]]){
 const fallback=await create(href,valid);assert.equal(fallback.forgeRustCore.status().mode,'js');
 const data={parts:[{i:1,release:.28}],chunks:[{release:.3,size:.1,pos:[0,1,0],vx:1,vy:1,vz:1,spin:[1,2,3],col:'#fff'}]};
 assert.equal(JSON.stringify(fallback.qa.sample(data,.5,2)),JSON.stringify(fallback.qa.sampleJS(data,.5,2)));
}
console.log('PASS Rust/WASM fracture parity:',checks,'numeric checks; JS disable and HTTP fallback');
