import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../docs/studio-ui.js',import.meta.url),'utf8');
const start=source.indexOf('const core=(function createPassiveCore(){');
const end=source.indexOf('})();',start);
assert(start>=0&&end>start,'V7 core exists');
const api=vm.runInNewContext(source.slice(start+'const core='.length,end+5));
let count=0;
function check(condition,label){assert(condition,label);count++;}
const json=x=>JSON.stringify(x);
for(const hero of Object.keys(api.rules))for(const rank of [1,2,3]){
 const event=api.scenario(hero,rank,'proc',.3)[0];
 const a=api.apply(hero,rank,api.initial(),event);
 check(a.events.every(e=>Number.isFinite(e.time)&&e.target),hero+' valid event');
 check(api.apply(hero,rank,a.state,event).reason==='duplicate',hero+' dedup');
 check(api.apply(hero,rank,api.initial(),{...event,break:true}).events.length===0,hero+' break');
 check(api.apply(hero,rank,api.initial(),{...event,dead:true}).events.length===0,hero+' dead');
 check(api.apply(hero,rank,api.initial(),api.scenario(hero,rank,'no',.3)[0]).events.length===0,hero+' no proc');
 check(json(a)===json(api.apply(hero,rank,api.initial(),event)),hero+' deterministic');
 if(hero!=='vovkulaka'||rank===3)check(a.events.length>0,hero+' proc');
}
let q=api.initial();
for(let i=0;i<8;i++){const a=api.apply('hedgehog',3,q,{id:'q'+i,type:'quill_hit',time:i,target:'a',confirmed:true});q=a.state;check(a.events[0].stacks===Math.min(5,i+1),'quill cap');}
let b=api.apply('hedgehog',3,q,{id:'other',type:'quill_hit',time:8,target:'b',confirmed:true});
check(b.events[0].amount===80&&b.events[0].stacks===1,'per-target quills');
let e=api.scenario('crayfish',3,'proc',.3)[0],a=api.apply('crayfish',3,api.initial(),e);
check(a.state.marks.enemy.until===3.8,'poison duration');
check(api.apply('crayfish',3,a.state,{...e,id:'dead',type:'target_death',time:3.9}).events.length===0,'expired poison');
check(api.apply('crayfish',3,a.state,{...e,id:'dead',type:'target_death',time:2,recursive:true}).events.length===0,'no recursive');
check(api.apply('crayfish',3,a.state,{...e,id:'dead',type:'target_death',time:2}).events[0].amount===96,'poison burst');
e=api.scenario('emelia',3,'proc',.3)[0];a=api.apply('emelia',3,api.initial(),e);
check(api.apply('emelia',3,a.state,{...e,id:'next',time:1}).events.length===0,'cleave cooldown');
e=api.scenario('snigur',3,'proc',.3)[0];a=api.apply('snigur',3,api.initial(),e);
check(api.apply('snigur',3,a.state,{...e,id:'scan',time:.5}).events.length===0,'aura no spam');
check(api.apply('snigur',3,a.state,{...e,id:'exit',time:.6,distance:9}).events[0].type==='aura_exit','aura exit');
console.log('PASS '+count+' assertions across '+Object.keys(api.rules).length+' passive logic profiles');
