// CHEES R1: isolated deterministic combat adapter. Prototype coefficients, not approved balance.
// Integrator must consume commands, validate path/cell geometry, apply actual damage, status and animation events.
// This module does not mutate live studio globals or the existing game engine.
export function createReworkState(hero,rank){
 const ids=['hare','frog','ivasyk','masha','kotsky','vovkulaka','greywolf'];
 if(!ids.includes(hero)||![1,2,3].includes(rank))throw new Error('Invalid hero or rank');
 return {hero,rank,seen:[],last:-Infinity,break:false,dead:false,ready:{},count:0,stacks:0,phaseUntil:-1,runUntil:-1,activeRun:null,landing:null};
}

export function resolveRework(state,event){
 const s={...state,seen:[...state.seen],ready:{...state.ready}},out=[];
 const cfg={hare:{duration:0.65,cooldown:5,burn:8},frog:{duration:.5,cooldown:[6,5,4]},ivasyk:{stun:[1.5,2.1,2.8]},masha:{every:4,shots:[3,4,5]},kotsky:{waves:[6,8,10]},vovkulaka:{maxAS:[.55,.8,1.05],heal:[.12,.16,.20]},greywolf:{stack:[3,4,5],pactCD:7}};
 const i=s.rank-1,e=event,t=e.time,h=s.hero;
 const emit=(type,props={})=>out.push({type,source:h,time:t,...props});
 if(!e.id||!Number.isFinite(t)||s.seen.includes(e.id)||t<s.last)return {state,out};
 if(e.type==='round_start')return {state:{...createReworkState(h,s.rank),last:t,seen:[e.id]},out};
 s.seen.push(e.id);s.last=t;
 if(e.type==='death'){s.dead=true;s.activeRun=null;s.landing=null;s.phaseUntil=-1;s.runUntil=-1;emit('clear_hero_modifiers');return {state:s,out}}
 if(s.dead)return {state:s,out};
 if(e.type==='break'){s.break=Boolean(e.active);return {state:s,out}}
 const passive=!s.break, confirmed=e.confirmed===true, auto=e.kind==='auto',target=e.target;
 const ready=k=>t>=(s.ready[k]??-Infinity), set=(k,cd)=>s.ready[k]=t+cd;
 if(h==='hare'){
  if(e.type==='cast'&&ready('run')&&e.destination&&e.pathId){set('run',cfg.hare.cooldown);s.runUntil=t+cfg.hare.duration;s.activeRun={id:e.pathId,hit:[]};emit('begin_phantom_run',{destination:e.destination,pathId:e.pathId,duration:cfg.hare.duration});emit('glitch_afterimage');}
  if(e.type==='path_contact'&&confirmed&&target&&s.activeRun?.id===e.pathId&&t<=s.runUntil&&!s.activeRun.hit.includes(target)){s.activeRun={...s.activeRun,hit:[...s.activeRun.hit,target]};emit('damage',{target,kind:'magic',coefficient:[1.0,1.4,1.8][i]});}
  if(e.type==='path_end'&&s.activeRun?.id===e.pathId){s.activeRun=null;s.runUntil=t;emit('end_phantom_run');if(s.rank===3)s.ready.manaBurnUntil=t+3;}
  if(passive&&s.rank===3&&e.type==='outgoing_hit'&&auto&&confirmed&&target&&t<(s.ready.manaBurnUntil??-1))emit('mana_burn',{target,amount:cfg.hare.burn});
 }
 if(h==='frog'){
  if(e.type==='incoming_hit'&&t<s.phaseUntil){emit('prevent_hit',{eventId:e.id,reason:'phase'});}
  else if(passive&&e.type==='incoming_hit'&&e.preventable===true&&ready('phase')){set('phase',cfg.frog.cooldown[i]);s.phaseUntil=t+cfg.frog.duration;emit('prevent_hit',{eventId:e.id,reason:'phase'});emit('phase_shift',{duration:cfg.frog.duration});}
  if(e.type==='cast'&&e.direction){emit('launch_orb',{direction:e.direction,coefficient:[1.4,1.8,2.3][i],piercing:true});}
  if(passive&&s.rank===3&&e.type==='phase_end'&&t>=s.phaseUntil&&s.phaseUntil>=0){s.phaseUntil=-1;emit('launch_orb',{direction:e.direction??null,coefficient:.45,piercing:true,secondary:true});}
 }
 if(h==='ivasyk'){
  if(e.type==='cast'&&e.destination&&e.moveId&&!s.landing){s.landing={id:e.moveId,target};emit('mount_leap',{destination:e.destination,moveId:e.moveId});}
  if(e.type==='landed'&&confirmed&&s.landing?.id===e.moveId){const aim=e.target??s.landing.target;s.landing=null;if(aim)emit('launch_arrow',{target:aim,coefficient:[1.5,2,2.6][i],stun:cfg.ivasyk.stun[i]});if(s.rank===3)emit('landing_splash',{position:e.position,coefficient:.5});if(passive)emit('self_attack_bonus',{duration:2,percent:15});}
  if(e.type==='move_cancelled'&&s.landing?.id===e.moveId)s.landing=null;
 }
 if(h==='masha'){
  if(passive&&e.type==='outgoing_hit'&&confirmed&&auto&&target&&!e.secondary){s.count++;if(s.count%cfg.masha.every===0)emit('scatter_cone',{target,coefficient:[.9,1.2,1.5][i],attackSlow:[.2,.25,.3][i],duration:2,armorReduction:s.rank===3?3:0});}
  if(e.type==='cast'&&target)for(let k=0;k<cfg.masha.shots[i];k++)emit('artillery_shot',{target,index:k,delay:k*.38,coefficient:[.55,.75,.95][i],burnDuration:2});
 }
 if(h==='kotsky'){
  if(passive&&e.type==='kill'&&confirmed&&e.ownerKill===true)s.stacks=Math.min(8,s.stacks+1);
  if(e.type==='cast')for(let k=0;k<cfg.kotsky.waves[i];k++)emit('soul_wave',{index:k,angle:Math.PI*2*k/cfg.kotsky.waves[i],coefficient:[.4,.5,.6][i]*(1+.04*s.stacks),hitOncePerWave:true});
  if(e.type==='aura_query'&&s.rank===3&&passive)emit('armor_aura',{radius:2,armorReduction:4});
 }
 if(h==='vovkulaka'){
  if(e.type==='target_health'&&Number.isFinite(e.hpFraction)){const missing=1-Math.max(0,Math.min(1,e.hpFraction));emit('set_attack_speed_bonus',{fraction:passive?cfg.vovkulaka.maxAS[i]*missing:0});}
  if(passive&&e.type==='kill'&&confirmed&&(e.ownerKill===true||(s.rank===3&&e.adjacent===true)))emit('heal_self',{maxHpFraction:cfg.vovkulaka.heal[i]});
 }
 if(h==='greywolf'){
  if(passive&&e.type==='outgoing_hit'&&confirmed&&auto&&target&&!e.secondary){s.stacks++;const n=cfg.greywolf.stack[i]*s.stacks;emit('set_round_stacks',{stacks:s.stacks,bonusATK:n,bonusASPoints:n});}
  if(e.type==='assassin_landed'&&confirmed&&target&&e.initial===true&&passive&&ready('pounce')){set('pounce',Infinity);emit('disarm',{target,duration:3});}
  if(s.rank===3&&passive&&e.type==='pact_tick'&&ready('pact')){set('pact',cfg.greywolf.pactCD);emit('dark_pact',{delay:.5,radius:2,damage:300,selfDamage:150,nonlethalSelf:true,cleanse:true});}
 }
 return {state:s,out};
}
