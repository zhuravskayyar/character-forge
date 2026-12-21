import {BALANCE,ease} from './rules.js?forgeRev=6811564c1045e3ac2532';
import {throwGesture} from './throw-gesture.js?forgeRev=15f81792455a531473b9&v=10-guardian';

const beat=BALANCE.interval,total=beat*3;
const mix=(a,b,u)=>a+(b-a)*u;
const pair=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
function blend(a,b,w){
 if(w<=0)return a;if(w>=1)return b;
 return {wind:mix(a.wind,b.wind,w),throwing:mix(a.throwing,b.throwing,w),body:pair(a.body,b.body,w),head:pair(a.head,b.head,w),arms:{[-1]:pair(a.arms[-1],b.arms[-1],w),[1]:pair(a.arms[1],b.arms[1],w)}};
}
export function attackGesture(time){
 const t=((time%total)+total)%total;
 const variant=Math.min(2,Math.floor(t/beat)),p=t-variant*beat,a=throwGesture(variant,p);
 // The next gather is already beginning when the first push finishes. Advance
 // a single short incoming pose through each seam; its speed matches on either
 // side. This changes neither last contact nor the incoming registered hit.
 let q=a;
 if(p>.875){const relative=p-beat,lead=throwGesture((variant+1)%3,Math.max(0,.095+relative*.66));q=blend(a,lead,ease(.875,beat,p));}
 else if(p<.19){const lead=throwGesture(variant,.095+p*.66);q=blend(a,lead,1-ease(0,.19,p));}
 return {...q,variant,p,side:variant===1?-1:1,gather:0,roar:0};
}
