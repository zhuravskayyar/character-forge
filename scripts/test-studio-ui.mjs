import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve('docs'),server=http.createServer(async(req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname;let f=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!f.startsWith(root+'/'))throw Error('path');let data=await fs.readFile(f);res.setHeader('content-type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser;try{browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const [w,h] of [[1440,900],[1024,768],[390,844],[360,640]]){const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(url+'/?hero=masha',{waitUntil:'domcontentloaded'});await page.waitForSelector('body[data-forge-ui="2"]');await page.waitForSelector('#name');assert.equal(await page.locator('#name').textContent(),'Маша');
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
}finally{await browser?.close();server.close()}
