// Final Underlords set_balance rather than the earlier set_base/R4 model-lab snapshot.
// https://github.com/twobob/19kmmrbot/blob/0a03aaed6e41ff553dfb95303354529edbd9d466/src/assets/s1_5_units.json#L8448-L8492
// https://github.com/hjamet/dota-underlord-helper/blob/main/frontend/public/localization/abilities.json#L1471-L1506
// This character-stand contract does not alter the game, alliances, or any other hero.
export const stats=Object.freeze({
 health:Object.freeze([825,1650,3300]),attack:Object.freeze([[50,60],[100,120],[200,240]].map(Object.freeze)),
 attackInterval:.9,attackRate:1/.9,attackAnimationPoint:.4,cost:2,mana:100,range:4,move:290,armor:5,magicResist:0,
 charge:1.5,cooldown:10,powershot:Object.freeze([200,400,600]),damageType:'magical',loss:.10,
 star3:Object.freeze({evasion:1,magicImmune:true,duration:3,starts:'charge-start'})
});
const star=r=>{if(!Number.isInteger(r)||r<1||r>3)throw new RangeError('Expected star rank 1, 2 or 3');};
export function damage(rank,chargedFor,hitCount) {
 star(rank);if(!Number.isFinite(chargedFor)||!Number.isInteger(hitCount)||hitCount<0||hitCount>64)throw new RangeError('Invalid Powershot preview');
 if(chargedFor<stats.charge)return []; // Studio represents the automatic completed cast; no manual early release.
 return Array.from({length:hitCount},(_,i)=>stats.powershot[rank-1]*Math.pow(1-stats.loss,i));
}
export function windrun(rank,elapsedSinceCharge) {
 star(rank);const active=rank===3&&Number.isFinite(elapsedSinceCharge)&&elapsedSinceCharge>=0&&elapsedSinceCharge<stats.star3.duration;
 return {active,evasion:active?1:0,magicImmune:active};
}
