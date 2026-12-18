// Private Forge/15 spell stage. Gameplay numbers are those of the native magpie fixture,
// not a claim about a Dota patch. Scene is stateless with respect to the clock:
// scrubbing, pauses and joining a clip midway render the correct result.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), sat=x=>clamp(x,0,1), pi=Math.PI;
const gate=(t,a,b,fade=.1)=>sat((t-a)/fade)*sat((b-t)/fade);
export const graveHits=Object.freeze([[1.15,120],[2.5,90],[4.55,90],[6.40,90]].map(Object.freeze));
export const graveDuration=6.76;
export function damage(state, amount, t){
 if(state.hp<=0 || amount<=0)return state;
 let hp=state.hp-amount,used=state.used,until=state.until;
 if (hp<=0) {
   if(t<until)hp=1;
   else if(!used){hp=1;used=true;until=t+5;}
   else hp=0;
 }
 return {hp,used,until};
}
export function graveAt(t,hits=graveHits){
 let state={hp:100,used:false,until:-Infinity},last=-10;
 for(const [stamp,amount] of hits){if(stamp>t)break;state=damage(state,amount,stamp);last=stamp;}
 return {...state,active:state.hp>0 && state.used && t<state.until,hitAge:t-last};
}
export function shadowWaveAt(t,rank=1,release=.92){
 const count=clamp(Math.round(rank),1,3)+2,start=release+.24,next=.15;
 return {count,start,enemyDamaged:t>=start,allies:Array.from({length:count},(_,i)=>({at:start+next*i,hp:t>=start+next*i?.90:.30}))};
}
