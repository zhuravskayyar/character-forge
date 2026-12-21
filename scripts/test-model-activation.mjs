import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=await fs.readFile('docs/index.html','utf8');
const start=html.indexOf('// FORGE_MODEL_ACTIVATION_GATE_V1');
const end=html.indexOf('function load(n){',start);
assert(start>=0&&end>start,'missing model activation gate');
const nodes=new Map();
function make(){return {hidden:false,textContent:'',dataset:{},attrs:{},classList:{toggle(){}},querySelector(q){return $(q)},setAttribute(k,v){this.attrs[k]=v}}}
function $(key){if(!nodes.has(key))nodes.set(key,make());return nodes.get(key);}
let ready;
const names=['mouse','goats','crayfish','frog','hare'],info=Object.fromEntries(names.map(name=>[name,{name}])),draws=[],warnings=[];
const ctx=vm.createContext({window:{},document:{baseURI:'https://forge-test.example/',addEventListener(_,fn){ready=fn}},location:{origin:'https://forge-test.example',href:'https://forge-test.example/?hero=goats'},URL,Date,$,info,MODELS:{mouse:{joints:[{}],parts:[{}]}},threeView:null,
enableThree(){},load(id){draws.push(id);},console:{warn(...msg){warnings.push(msg);}}});
vm.runInContext(html.slice(start,end),ctx);
const choose=ctx.forgeSelectHero,install=ctx.window.forgeRegisterModernModel;
function valid(id){ctx.MODELS[id]={joints:[{}],parts:[{}]};}
ready();
let done;install('goats',{load:()=>new Promise(r=>done=()=>{valid('goats');r();})});
const pending=choose('goats');await Promise.resolve();
assert.equal($('#viewport').attrs['aria-busy'],'true');
assert.deepEqual(draws,[]);
assert.equal(ctx.MODELS.goats,undefined);
choose('mouse');done();await pending;
assert.deepEqual(draws,['mouse'],'late result cannot steal the chosen card');
choose('goats');assert.deepEqual(draws,['mouse','goats']);
let attempt=0;
install('crayfish',{load:async()=>{if(!attempt++)throw Error('fixture offline');valid('crayfish');}});
await choose('crayfish');
assert.deepEqual(draws,['mouse','goats'],'failed current fetch does not activate a stale model');
assert.match($('span').textContent,/Стара версія не показується/);
await $('button').onclick();
assert.deepEqual(draws,['mouse','goats','crayfish']);
assert.equal($('#viewport').attrs['aria-busy'],'false');
assert.equal(warnings.length,1);
ctx.window.forgeReleaseReady=Promise.resolve({status:'mismatch'});
await choose('mouse');
assert.deepEqual(draws,['mouse','goats','crayfish'],'stale HTML is never allowed to activate an actor');
assert.match($('span').textContent,/стару сторінку/);
console.log('PASS model gate: no legacy, no late swap, retry works, stale HTML blocks rendering');
