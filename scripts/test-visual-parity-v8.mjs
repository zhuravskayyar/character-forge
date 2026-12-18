// Real Character Forge Three.js render; no separate demo or substitute renderer.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const docs=fileURLToPath(new URL('../docs/',import.meta.url));
const three=process.env.THREE_JS||path.resolve('node_modules/three/build/three.min.js');
const shard=Number(process.env.SHARD||0),shards=Number(process.env.SHARDS||1);
const mobile=process.env.MOBILE==='1';
const dir=path.resolve('qa-screenshots','parity-'+(mobile?'mobile':'desktop')+'-'+shard);
await fs.mkdir(dir,{recursive:true});
// V9.1 regression: the shared VFX installer must not replace the authored pose sampler.
const studioSource=await fs.readFile(path.join(docs,'studio-ui.js'),'utf8');
const v9Start=studioSource.indexOf('/* FORGE_PARITY_V9');
assert.ok(v9Start>=0,'V9 installer missing');
const v9Source=studioSource.slice(v9Start,studioSource.indexOf('\n})();',v9Start)+6);
const vm=await import('node:vm');
const nativePose=()=>{};
const nativePaint=()=>{};
const context={forgeRawPose:nativePose,window:{forgeParityV8:{paint:nativePaint,material:()=>19}}};
vm.runInNewContext(v9Source,context,{filename:'forge-parity-v9.js'});
assert.equal(context.forgeRawPose,nativePose,'VFX must not wrap or overwrite the native pose/IK pipeline');
assert.notEqual(context.window.forgeParityV8.paint,nativePaint,'V9 VFX layer must remain active');
assert.equal(context.window.forgeParityV9.posePolicy,'native-authoritative');
await fs.access(three);
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
let errors=[],report={shard,shards,mobile,roster:[],frames:0,failures:[],results:[],intentionallyBlockedResources:[]};
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{const message=m.text();if(message==='Failed to load resource: net::ERR_FAILED')return;if(m.type()==='error'||/Smooth FX|Forge parity V8|shader error|THREE.WebGLProgram/i.test(message))errors.push(message);});
page.on('requestfailed',q=>{if(!report.intentionallyBlockedResources.includes(q.url())){const failure=q.failure()?.errorText;if(q.url().startsWith(origin)||q.url().includes('three@0.160.1'))errors.push('Required resource failed '+q.url()+' '+failure);}});
const origin='http://127.0.0.1';
await page.route('**/*',route=>{
 const u=new URL(route.request().url());
 if(u.href==='https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js')return route.fulfill({path:three,contentType:'application/javascript'});
 if(u.origin===origin&&/^\/[\w.-]+\.(?:html|css|js)$/.test(u.pathname))return route.fulfill({path:path.join(docs,u.pathname.slice(1))});
 if(u.origin===origin&&/^\/(?:puss-in-boots\.mjs|puss-v11-render\.mjs|puss-v11\/(?:[\w-]+\.mjs|assets\/three\.module\.js))$/.test(u.pathname))return route.fulfill({path:path.join(docs,u.pathname.slice(1)),contentType:'application/javascript'});
 if(u.origin===origin&&/^\/(?:kotsky-v12\.js|kotsky-v12\/[\w-]+\.js)$/.test(u.pathname))return route.fulfill({path:path.join(docs,u.pathname.slice(1)),contentType:'application/javascript'});
 if(u.origin===origin&&u.pathname==='/kotsky-v12/forms.webp')return route.fulfill({path:path.join(docs,u.pathname.slice(1)),contentType:'image/webp'});
 if(u.origin===origin&&/^\/vovkulaka-r25\/[\w-]+\.js$/.test(u.pathname))return route.fulfill({path:path.join(docs,u.pathname.slice(1)),contentType:'application/javascript'});
 if(u.origin===origin&&u.pathname==='/vovkulaka-r25/forms.webp')return route.fulfill({path:path.join(docs,u.pathname.slice(1)),contentType:'image/webp'});
 if(u.origin===origin&&u.pathname==='/puss-v11/reference.webp')return route.fulfill({path:path.join(docs,u.pathname.slice(1)),contentType:'image/webp'});
 report.intentionallyBlockedResources.push(u.href);return route.abort();
});
try{
 await page.goto(origin+'/index.html?hero=zmey',{waitUntil:'load'});
 await page.waitForFunction(()=>window.forgeParityV8?.version===8);
 const init=await page.evaluate(()=>{cancelAnimationFrame(raf);paused=true;auto=false;return {backend,roster:Object.keys(info).sort(),profiles:window.forgeVfxV2.ids().sort(),coverage:window.forgeParityV8.coverage()};});
 assert.equal(init.backend,'three','Native Three.js required');
 assert.deepEqual(init.roster,init.profiles);
 // Dedicated runtime hosts own these reaction poses instead of the shared impact list.
 const nativeImpact=await page.evaluate(()=>[
  ...(window.pussInBootsQA?.meta?.native===true?['pussInBoots']:[]),
  ...(window.vasilisaR11Host?.version==='R11-host'?['vasilisa']:[]),
 ]);
 assert.deepEqual(await page.evaluate(()=>window.forgeImpactMotion.ids().sort()),init.roster.filter(id=>!nativeImpact.includes(id)));
 report.roster=init.roster;report.coverage=init.coverage;
 const selected=init.roster.filter((_,i)=>i%shards===shard);
 for(const hero of selected){
  for(const rank of [1,2,3]){
   const actions=mobile?['attack','cast']:['idle','walk','attack','cast','hit','death'];
   for(const action of actions){
    try{
     const result=await page.evaluate(({hero,rank,action,mobile})=>{
      cancelAnimationFrame(raf);load(hero);document.querySelector('#stars [data-star="'+rank+'"]').click();training.enabled=true;training.preset='near';training.cache='';setClip(action);paused=true;auto=false;state.yaw=43;viewer._forgeCamera=null;
      if(id!==hero||star!==rank)throw Error('wrong hero/rank');
      const d=clipDuration(),samples=['attack','cast','hit'].includes(action)?[.18,.34,.49,.64,.79].map(u=>d*u):[d*.42],frames=[];
      if(action==='cast'&&d>3)for(const t of [.38,.62,.86,1.10,1.36,1.64,2.1])if(t<d)samples.push(t);
      for(const t of [...new Set(samples)].sort((a,b)=>a-b)){seekTo(t);sceneParticles();
       const commands=window.forgeVfxV2.commands(),audit=window.forgeVfxV2.audit(),v8=window.forgeParityV8.audit();
       if(audit.hero!==hero||audit.clip!==action)throw Error('Stale VFX capture '+JSON.stringify(audit));
       if(audit.rejected!==0||commands.length>(mobile?26:48))throw Error('invalid VFX '+JSON.stringify(audit));
       if(v8.hero===hero&&v8.clip===action&&v8.error)throw Error(v8.error);
       if(commands.some(c=>{let pts=c.kind==='ribbon'?c.pts:[c.p];return !pts?.every(p=>p?.length===3&&p.every(Number.isFinite)&&p[1]>=0)||!Number.isFinite(c.a)||c.a<=0||c.a>1}))throw Error('invalid VFX points');
       frames.push({t,commands:commands.length,parity:audit.parity||0,events:v8.hero===hero&&v8.clip===action?v8.events:[]});
      }
      if(['molfar','nesmiyanna'].includes(hero)&&['attack','cast'].includes(action)&&!frames.some(x=>x.commands))throw Error('Missing native effect');
      if(action==='hit'&&!(hero==='pussInBoots'&&window.pussInBootsQA?.meta?.native)&&!(hero==='vasilisa'&&window.vasilisaR11Host?.version==='R11-host')&&window.forgeImpactMotion.needsTraces(hero)&&!frames.some(x=>x.commands))throw Error('Missing hit response');
      const chosen=frames.reduce((a,b)=>(b.parity+b.commands*.2)>(a.parity+a.commands*.2)?b:a);
      seekTo(chosen.t);frame(performance.now());cancelAnimationFrame(raf);
      return {duration:d,frames,chosen};
     },{hero,rank,action,mobile});
     report.frames+=result.frames.length;
     report.results.push({hero,rank,action,...result});
     if(mobile)await page.locator('#viewport').scrollIntoViewIfNeeded();
     const clipBox=await page.locator('#viewport').boundingBox();
     if(!clipBox||clipBox.width<10||clipBox.height<10)throw Error('empty viewport');
     await page.screenshot({clip:clipBox,path:path.join(dir,hero+'-'+rank+'-'+action+'-3q.png')});
     if(!mobile&&action==='idle')for(const [angle,label] of [[90,'side'],[180,'rear']]){
      await page.evaluate(a=>{state.yaw=a;viewer._forgeCamera=null;frame(performance.now());cancelAnimationFrame(raf);},angle);
      await page.screenshot({clip:clipBox,path:path.join(dir,hero+'-'+rank+'-'+action+'-'+label+'.png')});
     }
    }catch(e){report.failures.push({hero,rank,action,error:String(e)});console.error(hero,rank,action,String(e));}
   }
   if(!mobile){
    try{
     const p=await page.evaluate(({hero,rank})=>{
      const rule=window.forgePassiveLogicV7?.core.rules[hero];if(!rule)return null;
      load(hero);document.querySelector('#stars [data-star="'+rank+'"]').click();const buttons=document.querySelectorAll('#forgePassiveLogicV7 button');if(buttons.length!==3)throw Error('Missing passive lab controls');
      const out=[];
      for(let i=0;i<3;i++){buttons[i].click();paused=true;auto=false;state.yaw=43;seekTo(clipDuration()*.40);frame(performance.now());cancelAnimationFrame(raf);const r=window.forgePassiveLogicV7.result();out.push({mode:['proc','no','break'][i],reason:r?.reason,events:r?.events||[]});}
      if(out[1].events.length||out[2].events.length||out[2].reason!=='break')throw Error('No-proc/Break emitted effect');
      buttons[0].click();paused=true;auto=false;state.yaw=43;seekTo(clipDuration()*.40);frame(performance.now());cancelAnimationFrame(raf);
      return out;
     },{hero,rank});
     if(p){report.results.push({hero,rank,action:'passive-lab',scenarios:p});const box=await page.locator('#viewport').boundingBox();await page.screenshot({clip:box,path:path.join(dir,hero+'-'+rank+'-passive-lab.png')});}
    }catch(e){report.failures.push({hero,rank,action:'passive-lab',error:String(e)});}
   }
  }
  console.log('captured',hero);
 }
}finally{
 report.console=errors;
 await fs.writeFile(path.join(dir,'report.json'),JSON.stringify(report,null,2));
 await browser.close();
}
console.log(JSON.stringify({heroes:report.roster.length,frames:report.frames,failures:report.failures.length,console:errors.length}));
assert.deepEqual(report.failures,[],'Runtime failures: inspect report.json');
assert.deepEqual(errors,[],'Console errors: inspect report.json');
