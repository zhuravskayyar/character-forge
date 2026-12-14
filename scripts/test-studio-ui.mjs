import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve('docs'),server=http.createServer(async(req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname;let f=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep))throw Error('path');let data=await fs.readFile(f);res.setHeader('content-type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser;try{browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const [w,h] of [[1440,900],[1024,768],[390,844],[360,640]]){const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(url+'/?hero=masha',{waitUntil:'domcontentloaded'});await page.waitForSelector('body[data-forge-ui="2"]');await page.waitForSelector('#name');assert.equal(await page.locator('#name').textContent(),'Червона Шапочка');
const geom=await page.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth,height:document.querySelector('.viewport').getBoundingClientRect().height,overflow:getComputedStyle(document.body).overflowY}));assert(geom.sw<=geom.vw+2,'horizontal overflow '+w+' '+JSON.stringify(geom));assert(geom.height>=275,'viewport collapsed '+w);if(w<900){assert.notEqual(geom.overflow,'hidden');await page.locator('[data-tab=roster]').click();await page.locator('#search').fill('Лисичка');assert.equal(await page.locator('#catalog .unit:visible').count(),1);await page.locator('#catalog .unit:visible').click();assert.equal(await page.locator('body').getAttribute('data-mobile-tab'),'viewer');await page.locator('[data-tab=stats]').click();assert(await page.locator('#stats').isVisible());await page.locator('[data-tab=reference]').click();assert(await page.locator('#ref').isVisible());await page.locator('[data-tab=viewer]').click();}
await page.locator('#stars [data-star="3"]').click();assert(await page.locator('#stars [data-star="3"]').evaluate(e=>e.classList.contains('active')));await page.locator('.forge-full').click();assert(await page.locator('body').evaluate(e=>e.classList.contains('forge-expanded')));await page.keyboard.press('Escape');assert(!(await page.locator('body').evaluate(e=>e.classList.contains('forge-expanded'))));assert.equal(errors.length,0,errors.join('\n'));console.log('PASS',w+'x'+h,JSON.stringify(geom));await page.close();}
// Targeted regression: the active runtime-patched hedgehog is outside the old export catalog.
const hedge=await browser.newPage({viewport:{width:1440,height:900}});const hedgeErrors=[];
hedge.on('pageerror',e=>hedgeErrors.push(String(e)));
await hedge.goto(url+'/?hero=hedgehog',{waitUntil:'domcontentloaded'});
await hedge.waitForSelector('body[data-forge-ui="2"]');
assert.equal(await hedge.locator('#name').textContent(),'Їжачок-хитрячок');
for(const rank of [1,2,3]){
 await hedge.locator('#stars [data-star="'+rank+'"]').click();
 const geometry=await hedge.evaluate(()=>{
  const m=MODELS.hedgehog, result={version:m.meta.version,legs:[],poses:true,idle:[]};
  for(const k of ['L','R']){
   const ps=m.parts.filter(p=>p.j==='Foot'+k);
   result.legs.push({width:Math.max(...m.parts.filter(p=>p.j==='Hip'+k).map(p=>Math.abs(p.c[0])*2+p.s[0])),depth:Math.max(...m.parts.filter(p=>p.j==='Hip'+k).map(p=>p.s[2])),hip:m.parts.filter(p=>p.j==='Hip'+k).length,shin:m.parts.filter(p=>p.j==='Knee'+k).length,paw:ps.length,bottom:Math.min(...ps.map(p=>p.c[1]-p.s[1]/2))});
  }
  setClip('idle');forgeRawPose(0);for(const k of ['L','R']){const pos=j=>Array.from(viewer.W[viewer.jidx[j+k]]).slice(12,15),h=pos('Hip'),n=pos('Knee'),f=pos('Foot'),a=n.map((x,i)=>x-h[i]),b=f.map((x,i)=>x-n[i]);result.idle.push({footY:f[1],bend:Math.acos(Math.max(-1,Math.min(1,a.reduce((z,x,i)=>z+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b)))))*180/Math.PI});}
  for(const c of ['idle','walk','attack','cast','hit','jump']){
   setClip(c);forgeRawPose(.24);
   for(const k of ['L','R'])for(const j of ['Hip','Knee','Foot']){
    const a=viewer.W[viewer.jidx[j+k]];result.poses=result.poses&&!!a&&Array.from(a).every(Number.isFinite);
   }
  }
  return result;
 });
 assert.equal(geometry.version,'1.9.0');
 for(const leg of geometry.idle){assert(leg.bend<48,JSON.stringify(leg));assert(Math.abs(leg.footY-.068)<.015,JSON.stringify(leg));}
 for(const leg of geometry.legs){assert(leg.hip===8&&leg.shin===8&&leg.paw===13&&leg.width<=.25&&leg.depth<=.24,JSON.stringify(leg));assert(leg.bottom>=-.069&&leg.bottom<=-.060,JSON.stringify(leg));}
 assert(geometry.poses,'Invalid hedgehog leg transforms');
}
await fs.mkdir('qa-screenshots',{recursive:true});
for(const rank of [1,2,3]){
 await hedge.locator('#stars [data-star="'+rank+'"]').click();
 for(const view of ['front','side','back','iso']){
  await hedge.locator('[data-view="'+view+'"]').click();
  await hedge.evaluate(()=>{setClip('idle');paused=true;clock=0;forgeRawPose(0);});
  await hedge.waitForTimeout(150);
  await hedge.locator('.viewport').screenshot({path:'qa-screenshots/hedgehog-'+rank+'-'+view+'.png'});
 }
}
assert.equal(hedgeErrors.length,0,hedgeErrors.join('\n'));await hedge.close();console.log('PASS hedgehog articulated legs, all stars and four poses');

// Grey Wolf: distinct quadruped rig, Slark's round stacks and nonlethal Dark Pact.
const wolf=await browser.newPage({viewport:{width:1440,height:900}}),wolfErrors=[];
wolf.on('pageerror',e=>wolfErrors.push(String(e)));
await wolf.goto(url+'/?hero=greywolf',{waitUntil:'domcontentloaded'});
await wolf.waitForSelector('body[data-forge-ui="2"]');
assert.equal(await wolf.locator('#name').textContent(),'Сірий Вовк');
for(const rank of [1,2,3]){
 await wolf.locator('#stars [data-star="'+rank+'"]').click();
 const result=await wolf.evaluate(()=>{
  let q=window.greyWolfQA,m=q.model;let good=true,hits=[],floor=true;
  q.reset();training.enabled=true;training.preset='auto';
  for(let c of ['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']){
   setClip(c);paused=true;for(let i=0;i<=30;i++){q.pose(clipDuration()*i/30);
    good=good&&viewer.W.every(a=>a&&Array.from(a).every(Number.isFinite));
    if(c==='idle'||c==='walk')floor=floor&&['FL','FR','HL','HR'].every(k=>viewer.W[viewer.jidx[k+'Paw']][13]>=.052);
   }
  }
  setClip('attack');paused=true;q.reset();for(let v=1;v<=3;v++){attackIndex=v;let h=q.contact();hits.push(!!h);if(h){q.pose(h.time);q.tick(.02,h.time);q.tick(.02,h.time+.01);}}
  const stats=q.stats();training.preset='far';attackIndex++;let miss=q.contact();q.tick(.02,.4);let afterMiss=q.stats().stacks;
  training.preset='auto';setClip('cast');paused=true;q.reset();let h=q.contact();q.pose(.82);q.tick(.02,.82);let pounce=q.stats().disarmed&&Math.abs(viewer.W[viewer.jidx.Root][14]-(trainingDistance()-1.28))<.001;
  let pact=null;if(star===3){setClip('attack');paused=true;q.reset();training.preset='near';q.pose(0);for(let i=0;i<390;i++)q.tick(.02,0);pact=q.stats();}
  q.reset();training.preset='auto';setClip('idle');paused=true;return {good,floor,hits,stats,miss,afterMiss,pounce,pact,parts:m.parts.length,joints:m.joints.length};
 });
 assert(result.good&&result.floor&&result.hits.every(Boolean)&&result.pounce,JSON.stringify(result));assert.equal(result.stats.stacks,3);assert.equal(result.afterMiss,3);assert.equal(result.miss,null);
 if(rank===3){assert.equal(result.pact.pacts,1);assert.equal(result.pact.damageDone,300);assert.equal(result.pact.hp,1535);}
 for(const view of ['front','side','back','iso']){
  await wolf.locator('[data-view="'+view+'"]').click();await wolf.evaluate(()=>{seekTo(0);});
  await wolf.waitForTimeout(100);await wolf.locator('.viewport').screenshot({path:'qa-screenshots/greywolf-'+rank+'-'+view+'.png'});
 }
}

// V3 animation stress: retain contact at high Essence Shift and land front feet before hocks.
const motion=await wolf.evaluate(()=>{
 const q=window.greyWolfQA;star=3;viewer.star=3;training.enabled=true;training.preset='auto';setClip('attack');paused=true;q.reset();
 const phases=[],hits=[];let finite=true,fxPeak=0;
 for(let v=1;v<=100;v++){attackIndex=v;const d=q.attackDuration(),h=q.contact();hits.push(!!h);if(!h)break;
  q.pose(h.time);q.tick(.02,h.time);q.tick(.02,h.time+.01);q.art(h.time+.02);fxPeak=Math.max(fxPeak,particles.length);
  finite=finite&&particles.every(p=>Number.isFinite(p.s)&&p.p.every(Number.isFinite));
  if(v===1||v===20||v===100)phases.push({d,wind:q.phaseTime(.30),contact:q.phaseTime(.49)-q.phaseTime(.30),recovery:d-q.phaseTime(.66),bridge:q.attackBridge()});
 }
 const count=q.stats().stacks;training.preset='far';attackIndex++;const miss=q.contact();q.tick(.02,.2);const afterMiss=q.stats().stacks;
 q.reset();training.preset='auto';setClip('cast');paused=true;const getFeet=t=>{q.pose(t);return ['FL','FR','HL','HR'].map(k=>viewer.W[viewer.jidx[k+'Paw']][13]);};
 const crouch=getFeet(.24),front=getFeet(.86),all=getFeet(1.10),air=getFeet(.57);q.pose(.82);
 const landing=viewer.W[viewer.jidx.Root][14];const goal=trainingDistance()-1.28;
 for(let t=0;t<=1.5;t+=.025){q.pose(t);q.art(t);finite=finite&&particles.every(p=>Number.isFinite(p.s)&&p.p.every(Number.isFinite));fxPeak=Math.max(fxPeak,particles.length);}
 q.reset();setClip('idle');paused=true;return {version:q.model.meta.version,count,afterMiss,miss,hits,phases,finite,fxPeak,crouch,front,all,air,landing,goal};
});
assert.equal(motion.version,'5.1.0');assert.equal(motion.count,100);assert.equal(motion.afterMiss,100);assert.equal(motion.miss,null);
assert(motion.hits.every(Boolean)&&motion.finite,JSON.stringify(motion));
assert(motion.phases[2].d>=.399&&motion.phases[2].contact>=.102&&motion.phases[2].recovery<motion.phases[0].recovery*.40&&motion.phases[2].bridge<.06,JSON.stringify(motion.phases));
assert(motion.front[0]<.10&&motion.front[1]<.10&&motion.front[2]>.14&&motion.front[3]>.14&&motion.all.every(y=>Math.abs(y-.071)<.025)&&motion.air.every(y=>y>.45),JSON.stringify(motion));
assert(Math.abs(motion.landing-motion.goal)<.001);console.log('PASS Grey Wolf high-stack motion',JSON.stringify(motion.phases));

for(const [action,time] of [['attack',.25],['attack',.42],['cast',.24],['cast',.55],['cast',.82],['cast',.90],['cast',1.10]]){
 await wolf.evaluate(([c,t])=>{training.preset='auto';setClip(c);seekTo(t);},[action,time]);await wolf.waitForTimeout(120);
 await wolf.locator('.viewport').screenshot({path:'qa-screenshots/greywolf-'+action+'-'+time+'.png'});
}
// V4: validate smooth native command geometry and explicitly reject any VFX in the box pool.
const fxQuality=await wolf.evaluate(()=>{
 const q=window.greyWolfQA;star=3;viewer.star=3;training.enabled=true;training.preset='auto';let bad=0,maxCommands=0,smoke=0,ring=0,types=new Set();
 const sample=t=>{q.pose(t);q.art(t);let cmds=q.fxCommands();maxCommands=Math.max(maxCommands,cmds.length);if(particles.length)bad++;for(let o of cmds){types.add(o.kind);if(o.smoke)smoke++;if(o.kind==='ring')ring++;const p=o.p?[o.p]:o.pts;if(!p||p.some(p=>!p.every(Number.isFinite))||!Number.isFinite(o.a))bad++;}};
 for(let c of ['attack','cast']){setClip(c);paused=true;for(let i=0;i<60;i++)sample(clipDuration()*i/60);}
 document.querySelector('[data-w=pact]').click();paused=true;for(let i=0;i<=100;i++)sample(2.35*i/100);
 return {bad,maxCommands,smoke,ring,types:[...types]};
});assert.equal(fxQuality.bad,0);assert(fxQuality.smoke>0&&fxQuality.ring>0&&fxQuality.maxCommands>20&&fxQuality.types.every(t=>['ribbon','glow','ring'].includes(t)),JSON.stringify(fxQuality));
await wolf.locator('[data-w=pact]').click();await wolf.evaluate(()=>seekTo(1.35));await wolf.waitForTimeout(120);await wolf.locator('.viewport').screenshot({path:'qa-screenshots/greywolf-dark-pact.png'});
const fxRenderer=await wolf.evaluate(()=>window.greyWolfFXStats);assert(fxRenderer&&fxRenderer.boxParticles===0&&['native-ribbon','canvas-gradient'].includes(fxRenderer.renderer),JSON.stringify(fxRenderer));
assert.equal(wolfErrors.length,0,wolfErrors.join('\n'));await wolf.close();console.log('PASS Grey Wolf all ranks / three contacts / miss / Pounce / Dark Pact');


// Shared smooth rendering: visit EVERY actual runtime hero rather than the old export catalog.
const smooth=await browser.newPage({viewport:{width:1440,height:900}}),smoothErrors=[];
smooth.on('pageerror',e=>smoothErrors.push(String(e)));
await smooth.goto(url+'/',{waitUntil:'domcontentloaded'});await smooth.waitForSelector('body[data-forge-ui="2"]');
const roster=await smooth.evaluate(()=>window.forgeSmoothQA.roster());
assert(roster.length>=20,JSON.stringify(roster));let report=[];
for(const hero of roster){
 const data=await smooth.evaluate(({id:hero})=>{
  load(hero);paused=true;const q=window.forgeSmoothQA;let max=0,frames=0,bad=0,solid=0,kinds=new Set();
  for(let rank of [1,2,3]){
   document.querySelector('#stars [data-star="'+rank+'"]').click();paused=true;
   for(let c of ['idle','attack','cast']){
    setClip(c);paused=true;let d=clipDuration();
    for(let i=0;i<7;i++){
     seekTo(d*i/7);let physical=sceneParticles(),a=q.audit(),cmds=q.commands();
     if(a.boxEffects!==0||a.hero!==hero||physical.some(p=>!p.forgeSolid&&hero!=='greywolf'))bad++;
     for(let o of cmds){kinds.add(o.kind);const p=o.p?[o.p]:o.pts;if(!p||p.some(p=>!p.every(Number.isFinite))||!Number.isFinite(o.a))bad++;}
     max=Math.max(max,cmds.length);solid=Math.max(solid,physical.length);frames++;
    }
   }
  }
  setClip('cast');seekTo(clipDuration()*.46);return {hero,frames,bad,max,solid,kinds:[...kinds]};
 },hero);
 assert.equal(data.bad,0,JSON.stringify(data));report.push(data);
 await smooth.waitForTimeout(100);
 await smooth.locator('.viewport').screenshot({path:'qa-screenshots/smooth-'+hero.id+'-cast.png'});
}
console.log('PASS all runtime hero VFX geometry',JSON.stringify(report));assert.equal(smoothErrors.length,0,smoothErrors.join('\n'));await smooth.close();


// Sand King rework: tail is the only melee contact socket; Burrowstrike hits targets in order.
const sand=await browser.newPage({viewport:{width:1440,height:900}}),sandErrors=[];
sand.on('pageerror',e=>sandErrors.push(String(e)));
await sand.goto(url+'/?hero=crayfish',{waitUntil:'domcontentloaded'});await sand.waitForSelector('body[data-forge-ui="2"]');
for(let rank of [1,2,3]){
 await sand.evaluate(r=>{load('crayfish');document.querySelector('#stars [data-star="'+r+'"]').click();paused=true;training.enabled=true;training.preset='auto';},rank);
 const r=await sand.evaluate(()=>{
  let q=window.craySandQA,bad=0,hits=[],buried=0;setClip('attack');paused=true;
  for(let v=0;v<3;v++){attackIndex=v;let h=q.sample().hit;hits.push(h?.source);for(let k=0;k<=20;k++){q.pose(k*crayDuration()/20);for(let i=0;i<10;i++){let a=viewer.W[viewer.jidx['Tail'+i]],b=viewer.W[viewer.jidx[i===9?'Fan':'Tail'+(i+1)]];if(Math.abs(Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])-q.model.meta.tailLinkLength)>.001)bad++;}}}
  training.preset='far';let miss=q.sample().hit;training.preset='auto';setClip('cast');paused=true;let ev=q.events(3.6);q.pose(.65);buried=Math.max(...viewer.W.map(m=>m[13]));
  let times=ev.filter(e=>e.type==='hit').map(e=>e.time);return {rank:star,bad,hits,miss,buried,times,poison:ev.filter(e=>e.type==='poison').length,pulses:ev.filter(e=>e.type==='epicenter').length};
 });
 assert(r.bad===0&&r.hits.join(',')==='ClawL,ClawR,Fan'&&r.miss===null&&r.buried<0&&r.times.length===3&&r.times.every((t,i)=>!i||t>r.times[i-1])&&r.poison===3&&r.pulses===(rank===3?3:0),JSON.stringify(r));
 for(let [c,t] of [['idle',0],['attack',.54],['cast',.65],['cast',1.25]]){await sand.evaluate(([c,t])=>{setClip(c);seekTo(t)},[c,t]);await sand.waitForTimeout(100);await sand.locator('.viewport').screenshot({path:'qa-screenshots/crayfish-sandking-'+rank+'-'+c+'-'+t+'.png'});}
}
await sand.locator('#crayPoisonDeath').click();await sand.evaluate(()=>seekTo(1.45));const poison=await sand.evaluate(()=>window.craySandQA.events(clock).filter(e=>e.type==='poison_death_burst'));assert.equal(poison.length,1);assert.equal(poison[0].recursive,false);
assert.equal(sandErrors.length,0,sandErrors.join('\n'));await sand.close();console.log('PASS crayfish Sand King tail and Burrowstrike');

 
// Hare R5: replacement rig, true range-three thread shots, phase timing, and no residual blades.
const hare=await browser.newPage({viewport:{width:1440,height:900}}),hareErrors=[];
hare.on('pageerror',e=>hareErrors.push(String(e)));
await hare.goto(url+'/?hero=hare',{waitUntil:'domcontentloaded'});await hare.waitForSelector('body[data-forge-ui="2"]');
assert.equal(await hare.locator('#name').textContent(),'Зайчик-побігайчик');
for(const rank of [1,2,3]){
 await hare.locator('#stars [data-star="'+rank+'"]').click();
 const geometry=await hare.evaluate(()=>{
  const q=window.hareWeaverQA,m=q.model(),badRig=m.joints.filter(j=>/blade|knife|sword/i.test(j.n)),badParts=m.parts.filter(p=>/blade|knife|sword/i.test(p.n)||/blade|knife|sword/i.test(p.j));
  const links=m.parts.every(p=>m.joints.some(j=>j.n===p.j)),finite=[];
  for(const c of ['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']){
   setClip(c);paused=true;const d=clipDuration();for(let i=0;i<=12;i++){q.reset();q.pose(d*i/12);finite.push(viewer.W.every(a=>a&&Array.from(a).every(Number.isFinite)));}
  }
  return {version:q.version,range:q.range(),badRig:badRig.map(j=>j.n),badParts:badParts.map(p=>p.n),links,finite:finite.every(Boolean),forms:q.forms()};
 });
 assert.equal(geometry.version,'HARE_WEAVER_R5');assert.equal(geometry.range,3);
 assert.deepEqual(geometry.badRig,[]);assert.deepEqual(geometry.badParts,[]);assert(geometry.links&&geometry.finite,JSON.stringify(geometry));
 assert(geometry.forms[1]>geometry.forms[0]&&geometry.forms[2]>geometry.forms[1],JSON.stringify(geometry.forms));
 const combat=await hare.evaluate(()=>{
  const q=window.hareWeaverQA;training.enabled=true;training.preset='custom';training.distance=3;setClip('attack');paused=true;
  const variants=[];
  for(let v=0;v<3;v++){attackIndex=v;q.reset();const shots=q.shots(),hits=q.contacts();variants.push({v,sides:shots[0]?.sides,hit:hits[0]?.method,time:hits[0]?.time});}
  training.distance=3.01;q.reset();const miss=q.contacts();
  training.distance=4.5;setClip('attack');q.reset();clock=.46;const attackFX=window.forgeVfxV2.sample(),attackAudit=window.forgeVfxV2.audit();
  setClip('cast');q.reset();const phaseHits=q.contacts(),events=q.events(.4),arrival=q.events(1.0);
  clock=.55;const phaseFX=window.forgeVfxV2.sample(),phaseAudit=window.forgeVfxV2.audit();
  return {variants,miss:miss.length,phaseHits:phaseHits.map(h=>h.method),eligible:events.some(e=>e.type==='evasion_window'&&e.simulatedDodge===false),arrival:arrival.some(e=>e.type==='hit'),attackAudit,phaseAudit,fx:attackFX.length+phaseFX.length};
 });
 assert(combat.variants.every(x=>x.hit==='thread'&&x.time>0),JSON.stringify(combat));
 assert.notDeepEqual(combat.variants[0].sides,combat.variants[1].sides);
 assert.deepEqual(combat.variants[2].sides,['L','R']);
 assert.equal(combat.miss,0);assert.deepEqual(combat.phaseHits,['shukuchi']);assert(combat.eligible&&combat.arrival);
 assert(combat.attackAudit.count<=48&&combat.phaseAudit.count<=48&&combat.fx>0,JSON.stringify(combat));
 for(const view of ['front','side','back','iso']){
  await hare.locator('[data-view="'+view+'"]').click();
  await hare.evaluate(()=>{setClip('idle');paused=true;clock=0;forgeRawPose(0);});
  await hare.waitForTimeout(80);await hare.locator('.viewport').screenshot({path:'qa-screenshots/hare-r5-'+rank+'-'+view+'.png'});
 }
 await hare.evaluate(()=>{training.enabled=true;training.preset='auto';attackIndex=2;setClip('attack');paused=true;seekTo(.46);});
 await hare.waitForTimeout(100);await hare.locator('.viewport').screenshot({path:'qa-screenshots/hare-r5-'+rank+'-thread-attack.png'});
 await hare.evaluate(()=>{setClip('cast');paused=true;seekTo(.55);});
 await hare.waitForTimeout(100);await hare.locator('.viewport').screenshot({path:'qa-screenshots/hare-r5-'+rank+'-phase-dash.png'});
}
assert.equal(hareErrors.length,0,hareErrors.join('\n'));await hare.close();console.log('PASS Hare R5 weaponless rig, rank forms, 3-cell thread attacks, phase hits, all clips');
const hareMobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),hareMobileErrors=[];
hareMobile.on('pageerror',e=>hareMobileErrors.push(String(e)));
await hareMobile.goto(url+'/?hero=hare',{waitUntil:'domcontentloaded'});await hareMobile.waitForSelector('body[data-forge-ui="2"]');
await hareMobile.evaluate(()=>{document.querySelector('#stars [data-star="3"]').click();training.enabled=true;training.preset='auto';setClip('cast');paused=true;seekTo(.55);});
const mobileAudit=await hareMobile.evaluate(()=>{const cmds=window.forgeVfxV2.sample();return {...window.forgeVfxV2.audit(),commands:cmds.length};});
assert(mobileAudit.small&&mobileAudit.count<=26&&mobileAudit.rejected===0,JSON.stringify(mobileAudit));
await hareMobile.waitForTimeout(120);await hareMobile.locator('.viewport').screenshot({path:'qa-screenshots/hare-r5-mobile-cast.png'});
assert.equal(hareMobileErrors.length,0,hareMobileErrors.join('\n'));await hareMobile.close();console.log('PASS Hare R5 mobile VFX budget',JSON.stringify(mobileAudit));

}finally{await browser?.close();server.close()}
