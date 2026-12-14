// Real Character Forge Three.js render; no separate demo or substitute renderer.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const docs=fileURLToPath(new URL('../docs/',import.meta.url));
const three=process.env.THREE_JS||path.resolve('node_modules/three/build/three.min.js');
const mobile=process.env.MOBILE==='1';
const dir=path.resolve('qa-screenshots','signature-'+(mobile?'mobile':'desktop'));
await fs.mkdir(dir,{recursive:true});
await fs.access(three);
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?1:.75});
let errors=[],report={mobile,roster:[],frames:0,failures:[],results:[],intentionallyBlockedResources:[]};
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{const message=m.text();if(message==='Failed to load resource: net::ERR_FAILED')return;if(m.type()==='error'||/Smooth FX|Forge parity V8|shader error|THREE.WebGLProgram/i.test(message))errors.push(message);});
page.on('requestfailed',q=>{if(!report.intentionallyBlockedResources.includes(q.url())){const failure=q.failure()?.errorText;if(q.url().startsWith(origin)||q.url().includes('three@0.160.1'))errors.push('Required resource failed '+q.url()+' '+failure);}});
const origin='http://127.0.0.1';
await page.route('**/*',route=>{
 const u=new URL(route.request().url());
 if(u.href==='https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js')return route.fulfill({path:three,contentType:'application/javascript'});
 if(u.origin===origin&&/^\/[\w.-]+\.(?:html|css|js)$/.test(u.pathname))return route.fulfill({path:path.join(docs,u.pathname.slice(1))});
 report.intentionallyBlockedResources.push(u.href);return route.abort();
});
try{
 await page.goto(origin+'/index.html?hero=zmey',{waitUntil:'load'});
 await page.waitForFunction(()=>window.forgeParityV8?.version===8);
 const init=await page.evaluate(()=>{cancelAnimationFrame(raf);paused=true;auto=false;return {backend,roster:Object.keys(info).sort(),profiles:window.forgeVfxV2.ids().sort(),coverage:window.forgeParityV8.coverage()};});
 assert.equal(init.backend,'three','Native Three.js required');
 assert.deepEqual(init.roster,init.profiles);
 assert.deepEqual(await page.evaluate(()=>window.forgeImpactMotion.ids().sort()),init.roster);
 report.roster=init.roster;report.coverage=init.coverage;

 assert.deepEqual(await page.evaluate(()=>Object.keys(window.forgeSignatures.profiles).sort()),init.roster);
 const picks=process.env.HEROES?.split(',')||init.roster;
 const render=process.env.SHOTS!=='0';
 for(const hero of picks){
  const cases=await page.evaluate(({hero,mobile})=>{
   const profile=window.forgeSignatures.profiles[hero];
   if(!profile)throw Error('Missing profile '+hero);
   load(hero);training.enabled=true;training.preset='near';training.cache='';auto=false;
   const rows=[];
   for(const rank of [1,2,3]){
    document.querySelector('#stars [data-star="'+rank+'"]').click();
    for(const action of ['attack','cast']){
     setClip(action);paused=true;state.yaw=43;viewer._forgeCamera=null;
     const d=clipDuration(),p=profile[action],times=[0,p.peak-.14,p.peak,p.peak+.16,d];
     let peak=0,best=0,count=0,reason='';
     for(const t of times){
      seekTo(t);sceneParticles();
      const cmds=window.forgeVfxV2.commands(),audit=window.forgeVfxV2.audit();
      if(audit.hero!==hero||audit.clip!==action||audit.rejected||cmds.length>(mobile?26:48))throw Error(hero+' stale or invalid '+JSON.stringify(audit));
      const sig=cmds.filter(c=>c.signature);
      if((!t||t>=d)&&sig.length)throw Error(hero+' lingering effect');
      for(const c of sig){
       if(c.signature!==profile.style||!(c.a>0&&c.a<=1)||!(c.pts||[c.p]).every(v=>v.every(Number.isFinite)&&v[1]>=0))throw Error(hero+' invalid path');
      }
      const score=sig.reduce((n,c)=>n+c.a,0);
      if(t===p.peak)reason=[cmds.length,sig.length,viewer.W[viewer.jidx[p.socket]]?.[13]].join('/');
      if(score>peak){peak=score;best=t;count=sig.length}
     }
     if(peak){
      const fingerprint=t=>{
       seekTo(t);sceneParticles();
       return JSON.stringify(window.forgeVfxV2.commands().filter(o=>o.signature));
      };
      const previous=fingerprint(best);
      fingerprint(0);
      if(previous!==fingerprint(best))throw Error(hero+' non-deterministic '+action+' '+rank);
     }
     const row={hero,rank,action,peak,best,count,reason};
     rows.push(row);
    }
   }
   return rows;
  },{hero,mobile});
  for(const row of cases){
   if(render&&row.rank===3){
    await page.evaluate(({action,best})=>{
     setClip(action);paused=true;state.yaw=43;viewer._forgeCamera=null;
     seekTo(best);frame(performance.now());cancelAnimationFrame(raf);
    },row);
    const view=page.locator('#viewport');
    await view.scrollIntoViewIfNeeded();
    const box=await view.boundingBox();
    assert.ok(box?.width>50&&box.height>50);
    await page.screenshot({clip:box,path:path.join(dir,hero+'-'+row.action+'.png')});
   }
   if(!row.peak)report.failures.push(row);
   report.frames+=5;report.results.push(row);
  }
 }
}finally{
 report.console=errors;
 await fs.writeFile(path.join(dir,'report.json'),JSON.stringify(report,null,2));
 await browser.close();
}
console.log(report.frames,report.failures.length,errors.length);
assert.deepEqual(errors,[]);
assert.deepEqual(report.failures,[]);
