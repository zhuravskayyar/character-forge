export const BALANCE=Object.freeze({
 hp:[675,1350,2700],attack:[[77,88],[154,176],[369,422]],
 interval:1.10,range:3,speed:305,armor:5,mana:100,price:3,resist:0,regen:0,
 cast:{damage:[100,175,250],cooldown:20,mana:100,type:'magic'},
 aura:{rank:3,range:2,modifier:-8}
});
export const STAGE=Object.freeze({castRelease:1.40,castTravel:.76,castReach:3.60,attackRelease:.47,attackLand:.78,castLoop:3.18});
export const A=1.28;
export const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
export const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
export const beat=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
export const STALK_DURATION=1.60;
export const duration=mode=>({idle:2.6,walk:STALK_DURATION,attack:BALANCE.interval*3,cast:STAGE.castLoop,aura:3.2})[mode]??2.6;
export const auraOn=(rank,d)=>rank===BALANCE.aura.rank&&d<=BALANCE.aura.range;
export const inAttack=d=>d<=BALANCE.range;
export const waveHit=(rank,d)=>d<=STAGE.castReach?{
 time:STAGE.castRelease+d/STAGE.castReach*STAGE.castTravel,amount:BALANCE.cast.damage[rank-1],kind:'magic'
}:null;
