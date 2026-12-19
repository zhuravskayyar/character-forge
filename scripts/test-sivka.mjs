import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:800},isMobile:width<500});
  const errors=[];
  page.on('console',m=>{if(/shader error|ERROR:.*shader/i.test(m.text()))errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.hostname==='localhost'&&/\.(html|mjs|js|css)$/.test(url.pathname))
    return r.fulfill({path:fileURLToPath(new URL('../docs'+url.pathname,import.meta.url))});
   if(url.pathname.endsWith('three.min.js')&&process.env.THREE_JS)return r.fulfill({path:process.env.THREE_JS});
   return r.abort();
  });
  await page.goto('http://localhost/index.html?hero=sivka');
  console.log(width,await page.evaluate(requireThree=>{
   cancelAnimationFrame(raf);
   const qa=window.sivkaQA, fx=window.forgeVfxV2;
   function check(ok,label){if(!ok)throw Error([label,star,clip,clock].join(' '))}
   check(id==='sivka'&&qa.model.meta.version==='7.0.0'&&window.forgeRosterRework,'load');
   if(requireThree)check(backend==='three','backend');
   // Compare skeletal landmarks on the unarmoured torso, independent of camera zoom.
   const slices=qa.model.parts.filter(p=>p.j==='Body'&&p.c[0]===0&&p.st[0]===1);
   function contour(z){
    const row=slices.filter(p=>Math.abs(p.c[2]-z)<.025);
    check(row.length>0,'missing contour');
    return [Math.max(...row.map(p=>p.c[1]+p.s[1]/2)),Math.min(...row.map(p=>p.c[1]-p.s[1]/2))];
   }
   const [shoulder]=contour(.47),[back]=contour(-.05),[croup]=contour(-.67);
   check(shoulder>back+.10&&croup>back+.06,'flat back');
   check(contour(-.36)[1]>contour(.31)[1]+.10,'lost tuck');
   let peak=0,frames=0;
   for(const rank of [1,2,3]){
    document.querySelector('#stars [data-star="'+rank+'"]').click();
    check(star===rank,'rank');
    training.enabled=true;
    for(const c of ['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']){
     training.preset='auto';setClip(c);
     if(c==='attack'){
      for(const v of [0,1,2]){
       attackIndex=v;
       check(qa.contact()?.type===(v===2?'greaterBash':'hit'),'hoof');
       training.preset='far';check(!qa.contact(),'miss');training.preset='auto';
      }
     }
     if(c==='cast'){
      qa.setKill(true);check(qa.events().length===[0,1,3,4][star],'charge events');
      training.preset='custom';training.distance=10;check(!qa.events().length,'range');training.preset='auto';
     }
     for(let i=0;i<32;i++){
      seekTo(qa.duration()*i/32);sceneParticles();
      if(c!=='death')check(window.forgeSmoothQA.commands().every(o=>!o.rails&&o.kind!=='ribbon'),'unexpected trail');
      check(viewer.W.every(m=>m.every(Number.isFinite)),'pose');
      if(c==='attack'||c==='cast'){
       const audit=fx.audit();
       check(!audit.rejected&&!audit.dropped&&fx.commands().length<=audit.budget,'budget');
       for(const cmd of fx.commands())check((cmd.pts||[cmd.p]).every(p=>p.every(Number.isFinite)),'vertex');
       peak=Math.max(peak,fx.commands().length);
      }
      frames++;
     }
    }
   }
   if(requireThree){
    const sample=(c,t)=>{
     clip=c;clock=t;paused=true;viewer._forgeTransition=null;
     frame(performance.now());cancelAnimationFrame(raf);
     return qa.mantleVertices();
    };
    training.preset='auto';qa.setKill(true);
    const charge=sample('cast',.91);
    check(charge>500,'missing charge shell');
    check(sample('cast',1.45)>0,'missing impact');
    check(sample('cast',2.30)>500,'missing second charge');
    check(sample('cast',3.44)===0,'stale geometry');
    check(sample('cast',.91)===charge,'seek mismatch');
    training.preset='custom';training.distance=10;
    check(sample('cast',.91)===0,'invalid charge');
    check(sample('attack',.7)===0,'miss geometry');
    training.preset='near';attackIndex=2;
    check(sample('attack',.73)>0,'bash geometry');
    check(sample('idle',.2)===0,'idle geometry');
   }
   check(peak>0,'no effects');load('snigur');check(id==='snigur','unload');
   return {frames,peak,backend};
  },!!process.env.THREE_JS));
  assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close()}
