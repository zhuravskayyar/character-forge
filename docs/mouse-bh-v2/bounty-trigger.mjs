export default function install(){
/* Canonical Underlords: only the confirmed three-star hero kill reward emits this gold. */
;(() => {
 'use strict';
 function active(){return typeof id!=='undefined'&&id==='mouse'&&star===3&&
    (clip==='cast'||clip==='attack')&&window.mouseStrictUnderlords?.()===true&&training.enabled;}
 function frame(t=clock){
  if(!active()||!Number.isFinite(t))return null;
  const event=window.mouseUnderlordsQA?.outcome(t)?.find(x=>x.type==='gold'&&x.credit==='mouse'&&x.recipient==='owner'&&x.amount===1);
  if(!event||!Array.isArray(event.point)||!event.point.every(Number.isFinite))return null;
  const age=t-event.time;
  if(age<0||age>=.67)return null;
  return {point:event.point.slice(),age,t0:event.time,variant:(typeof mouseAttackVariant==='function'?mouseAttackVariant():0),kind:'bounty'};
 }
 window.mouseBountyGoldPreview=Object.freeze({active,frame});
})();

}
