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


// Exercise the real legacy shared math, including nontrivial parent hierarchies.
const html=await fs.readFile('docs/index.html','utf8');
const math=html.slice(html.indexOf('function mvQmul('),html.indexOf('function mvPersp('));
const blend=html.slice(html.indexOf('function forgeInverse('),html.indexOf('function forgeLoopWindow('));
const fk=html.slice(html.indexOf('DomViewer.prototype._fk ='),html.indexOf('DomViewer.prototype._chain ='));
assert(math.includes('function mvMul')&&blend.includes('function forgeBlend')&&fk.includes('this.chains'));
const ctx=vm.createContext({viewer:{},DomViewer:function(){}});
vm.runInContext(math+'\n'+blend+'\n'+fk+'\nthis.ops={mvTRS,mvQeuler,mvMul,forgeBlend,DomViewer};',ctx);
const ops=ctx.ops,core=w.forgeRustCore;
let rigChecks=0;
function near(a,b){assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)for(let k=0;k<16;k++){assert(Number.isFinite(a[i][k]));assert(Math.abs(a[i][k]-b[i][k])<1e-8,'rig mismatch '+i+'/'+k+': '+a[i][k]+' vs '+b[i][k]);rigChecks++;}}
for(const n of [1,2,34,96,256,512]){
 const joints=Array.from({length:n},(_,i)=>({pi:i===0||i%19===0?-1:Math.floor((i-1)/2),t:[Math.sin(i)*.2,0.25,Math.cos(i)*.13]}));
 const poses=seed=>joints.map((_,i)=>({r:[Math.sin(i+seed)*179,Math.cos(i*2+seed)*180,(i*19+seed)%360-180],t:[.04*Math.sin(i+seed),.03*Math.cos(i),.06*Math.sin(seed)]}));
 const worlds=(pose,base)=>{let v=new ops.DomViewer();Object.assign(v,{W:[],J:joints,pose,chains:{},physics:false,pos:[base[0],base[2]],lift:base[1],face:base[3]});v._fk(0);return v.W;};
 const root=[.7,.1,-.8,53],p=poses(1),q=poses(5),a=worlds(p,root),b=worlds(q,[-.3,1,.5,-121]);
 near(core.fk(joints,p,root),a);
 for(const t of [0,.001,.1,.25,.5,.75,.999,1]){ctx.viewer={J:joints};ops.forgeBlend(a,b,t);near(core.blend(joints,a,b,t),ctx.viewer.W);}
}
assert.equal(core.blend([{pi:0}],[[...ops.mvTRS([0,0,0],[0,0,0,1])]],[[...ops.mvTRS([0,0,0],[0,0,0,1])]],.5),null);
assert(core.status().fkCalls>0&&core.status().blendCalls>0);
console.log('PASS Rust/WASM rig parity:',rigChecks,'matrix elements; FK, blend, invalid topology');
