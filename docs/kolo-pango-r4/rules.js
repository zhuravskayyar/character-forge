/* CHEES slot 01 prototype: Pangolier in the last published Underlords balance patch.
   Preserve the authored Kolobok model. This isolated stand does not edit the live match. */
;(() => {
 'use strict';
 const f=Object.freeze, round=x=>Math.round(x*1e8)/1e8;
 const canonical=f({
  id:'kolobok',slot:1,sourceId:'pangolier',patch:'2020-11-19',mode:'standard',cost:4,
  alliances:f(['savage','swordsman']),
  hp:f([1400,2800,5600]),attackMin:f([60,120,240]),attackMax:f([70,140,280]),armor:10,magicResistance:.1,
  attackRange:1,attackInterval:1.1,attackPoint:.33,moveSpeedRaw:330,mana:70,
  passive:null,star3Bonus:null,
  q:f({id:'shield_crash',magicDamage:f([150,300,450]),cooldown:f([15,13,11]),mana:70,range:2,windup:.4,reductionPerEnemy:.08,reductionSeconds:10,tauntRule:'enemy-own-attack-range-on-landing',tauntDuration:null,diagonalGridMetric:null,reductionCap:null})
 });
 const q=canonical.q, origin=f([0,.035,0]), viewTime=1.18;
 function resolve(rank,units,casterId='kolobok',casterCell=[0,0]){
  if(![1,2,3].includes(rank)||!Array.isArray(units))throw new Error('Invalid Shield Crash fixture');
  const seen=new Set(),hits=[],taunted=[];
  for(const u of units){
   if(u.id===casterId||u.ally||u.alive===false||u.targetable===false||seen.has(u.id)||!Number.isFinite(u.x)||!Number.isFinite(u.z))continue;
   seen.add(u.id);
   // Stand lane runs on an axis. The client tooltip does not pin the
   // diagonal metric; the private renderer uses radial preview coordinates.
   const d=Math.hypot(u.x-casterCell[0],u.z-casterCell[1]);
   if(d<=q.range)hits.push({id:u.id,point:[u.x,.5,u.z],damage:q.magicDamage[rank-1]});
   if(Number.isFinite(u.attackRange)&&d<=u.attackRange)taunted.push(u.id);
  }
  return {hits,taunted,reduction:round(hits.length*q.reductionPerEnemy),duration:q.reductionSeconds,
          cooldown:q.cooldown[rank-1],mana:q.mana,impactTime:q.windup};
 }
 // Half-open intervals: no hit or protection before contact, no stale guard after
 // expiry. This also supplies a fixture for wiring the real battle engine later.
 function appliedReduction(res,t){return t>=res.impactTime&&t<res.impactTime+res.duration?res.reduction:0;}
 const query=new URLSearchParams(location.search);
 const active=()=>typeof id!=='undefined'&&id==='kolobok'&&query.get('koloRules')!=='legacy';
 window.koloPangoActive=active;
 const artEnabled=()=>active()&&clip==='cast';
 const distance=()=>training.preset==='auto'?1.65:training.preset==='near'?1.08:training.preset==='far'?3.25:training.distance;
 // The studio's slider previews actor distances, not battle-grid snapped cells.
 function scene(){return training.enabled?[{id:'Манекен',x:0,z:distance(),attackRange:2}]:[];}
 function frame(t){
  const res=resolve(star,scene()),age=t-q.windup;
  return {phase:t<0?'idle':age<0?'anticipation':age<.13?'impact':t<q.windup+q.reductionSeconds?'guard':'idle',
   time:t,impactTime:q.windup,origin:origin.slice(),result:res,age,reduced:appliedReduction(res,t)};
 }
 window.koloPangoQA={canonical,resolve,appliedReduction,frame,impactTime:q.windup,distance};
 const dur=koloDuration;koloDuration=function(){return artEnabled()?(query.get('koloTimeline')==='full'?10.62:viewTime):dur.apply(this,arguments);};
 const range=trainingDistance;trainingDistance=function(){return artEnabled()?distance():range.apply(this,arguments);};
 const path=typeof koloPath==='function'?koloPath:null;
 if(path)koloPath=function(){return artEnabled()?{x:0,z:0,yaw:0,d:0,turn:0}:path.apply(this,arguments);};
 const contact=koloContact;koloContact=function(){
  if(!artEnabled())return contact.apply(this,arguments);
  const a=resolve(star,scene()).hits[0];
  const hit=a?{time:q.windup,point:a.point.slice()}:null;
  training.contact=hit;training.contacts=hit?[hit]:[];return hit;
 };
 const oldKoloVFX=koloVFX;koloVFX=function(){if(!artEnabled())return oldKoloVFX.apply(this,arguments);};
 const hero=info.kolobok;
 if(query.get('koloRules')!=='legacy')Object.assign(hero,{price:canonical.cost,class:'Звір / Мечник',hp:[...canonical.hp],atk:canonical.attackMin.map((v,i)=>(v+canonical.attackMax[i])/2),
   range:1,as:round(1/canonical.attackInterval),mana:canonical.mana,
   q:'Удар щитом',qt:'Підстрибує, групується в повітрі й усім корпусом ударяється об землю. Завдає 150 / 300 / 450 магічної шкоди в межах 2 клітинок. За кожного ураженого ворога отримує 8% зменшення вхідної шкоди на 10 с. Вороги, які дістають Колобка, переводять атаку на нього.',
   p:'',pt:'',e2:'300 магічної шкоди · 13 с до повторного Q.',e3:'450 магічної шкоди · 11 с до повторного Q.',
   notes:'Слот №1 · Pangolier · Underlords 19.11.2020. Активний удар на 0,40 с. Модель Колобка збережена. Тестова сцена, не ігровий магазин.'});
 const infoBefore=renderInfo;renderInfo=function(){
  const v=infoBefore.apply(this,arguments);if(!active())return v;
  const stats=document.querySelector('#stats');
  if(stats){
    const labels=stats.querySelectorAll('div');
    for(const n of labels){const b=n.querySelector('strong');if(!b)continue;const t=n.firstChild?.textContent?.trim().toUpperCase();
      if(t==='ШКОДА')b.textContent=canonical.attackMin[star-1]+'–'+canonical.attackMax[star-1];
      if(t==='РУХ')b.textContent=String(canonical.moveSpeedRaw);
      if(t==='ШВ. АТАКИ')b.textContent='0,91/с';
    }
  }
  const lab=document.querySelector('#abilities');
  if(lab&&!lab.querySelector('[data-pango-source]')){lab.querySelectorAll('h3')[1]?.remove(); if(lab.querySelectorAll('p.info').length===4)lab.querySelectorAll('p.info')[1].remove();const note=document.createElement('p');note.dataset.pangoSource='1';note.className='hint';note.textContent='10 броні · 10% магрезисту · 70 мани · відновлення Q: 15 / 13 / 11 с. Окремої пасивки або бонусу ★3 немає.';lab.append(note);}
  return v;
 };
 const status=syncTraining;syncTraining=function(){
  const v=status.apply(this,arguments);if(!artEnabled())return v;
  const el=document.querySelector('#trainingStatus');if(!el)return v;
  const f0=frame(clock),r=f0.result;
  if(!training.enabled){el.hidden=true;return v;}
  el.hidden=false;
  el.textContent=f0.age<0?'ПІДГОТОВКА ЩИТА':r.hits.length===0?'ПОЗА РАДІУСОМ · БЕЗ ЗМЕНШЕННЯ ШКОДИ':f0.reduced===0?'ЗАХИСТ ЗАВЕРШЕНО':r.hits[0].damage+' МАГІЧНОЇ ШКОДИ · −'+Math.round(f0.reduced*100)+'% ВХІДНОЇ'+(r.taunted.length?' · ПРОВОКАЦІЯ':'');
  return v;
 };
 if(active())renderInfo();
})();
