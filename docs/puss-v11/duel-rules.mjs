/* Standalone stage, Standard-inspired last published Underlords Legion Duel rules.
   HP selection and rank-3 retarget are pure board policies, not multiplayer claims. */
export const DUEL_DURATIONS=Object.freeze([4,4.75,5.5]);
export const DUEL_VICTORY_ATK=Object.freeze([5,8,12]);
export const ATTACK_RATE=.8,ATTACK_PERIOD=1/ATTACK_RATE,DUEL_START=.48;
export const HERO_FIRST=.90,RIVAL_FIRST=1.51;
export const normalizeRank=r=>Math.max(1,Math.min(3,Math.round(Number(r)||1)));
export const normalizeOutcome=o=>['loss','lose','defeat','target'].includes(o)?'lose':['draw','timeout','tie'].includes(o)?'timeout':'win';
export const duelEnd=rank=>DUEL_START+DUEL_DURATIONS[normalizeRank(rank)-1];
const hundredth=n=>Math.round(n*100)/100;
export function attackContacts(rank,actor='hero'){
 const first=actor==='rival'?RIVAL_FIRST:HERO_FIRST,end=duelEnd(rank);
 const times=[];for(let i=0;hundredth(first+i*ATTACK_PERIOD)<end;i++)times.push(hundredth(first+i*ATTACK_PERIOD));
 return times;
}
// Caller defines adjacency for the board. Stable first-in-roster order breaks ties.
export function chooseDuelTarget(candidates){
 let best=null;
 for(const c of candidates)if(c?.enemy&&c.adjacent&&c.alive!==false&&Number.isFinite(c.hp)&&c.hp>0&&(!best||c.hp<best.hp))best=c;
 return best;
}
export function duelActionAllowed(action){return action==='regularAttack';}
export function redirectAtStart(rank,enemies,duelistId,partnerId){
 return normalizeRank(rank)===3?enemies.filter(x=>x.id!==partnerId&&x.enemy!==false&&x.target===duelistId&&x.alive!==false).map(x=>x.id):[];
}
// Selected demo outcome is a presentation fixture; flat award is on the sole survivor.
export function duelAward(rank,heroAlive,rivalAlive){
 return heroAlive===rivalAlive?null:{winner:heroAlive?'hero':'rival',amount:DUEL_VICTORY_ATK[normalizeRank(rank)-1]};
}
const planCache=new Map();
export function planDuel(rank,outcome){
 const star=normalizeRank(rank),result=normalizeOutcome(outcome),start=DUEL_START,end=duelEnd(star),key=star+'/'+result;
 if(planCache.has(key))return planCache.get(key);
 const h=attackContacts(star),r=attackContacts(star,'rival');
 const award=result==='timeout'?null:duelAward(star,result==='win',result==='lose');
 const terminal=award?(award.winner==='hero'?h.at(-1):r.at(-1)):null;
 // A short hit pose before falling is cinematic only; no actions after lethal contact.
 const finish=terminal===null?end:Math.min(end,terminal+.078);
 const strikes=[];
 for(const [i,time] of h.entries())if(terminal===null||time<=terminal){
  strikes.push({time,i,actor:'hero',type:time===terminal&&award?.winner==='hero'?'finisher':i===1&&star>1?'riposte':'cut',action:'regularAttack'});
 }
 for(const [i,time] of r.entries())if(terminal===null||time<=terminal){
  const type=time===terminal&&award?.winner==='rival'?'counter':i===0&&star>1?'parry':'rival';
  strikes.push({time,i,actor:'rival',type,action:'regularAttack'});
 }
 const ordered=Object.freeze(strikes.sort((a,b)=>a.time-b.time).map(x=>Object.freeze(x)));
 const plan=Object.freeze({star,result,start,end,finish,terminal,award:award&&Object.freeze(award),strikes:ordered,duration:finish+2.35});
 planCache.set(key,plan);return plan;
}

