from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes,json,os,sys
from urllib.parse import urlparse
root=Path('docs').resolve(); out=Path(os.environ.get('KOLO_QA_OUT','/tmp/kolo-landing-frames')); out.mkdir(exist_ok=True)
def route(r):
 u=urlparse(r.request.url)
 if u.path.endswith('/three.min.js'):
  if os.environ.get('KOLO_FALLBACK'):r.abort();return
  r.fulfill(path=os.environ.get('THREE_GLOBAL','/tmp/kolo-three.js'),content_type='application/javascript');return
 if u.hostname!='forge.test':r.abort();return
 f=root/(u.path.lstrip('/') or 'index.html')
 if f.is_file():r.fulfill(path=f,content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream');return
 r.fulfill(status=404,body='not found')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/tmp/chrome-headless-shell-linux64/chrome-headless-shell'), args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':int(sys.argv[1]),'height':820},device_scale_factor=1)
 err=[];p.on('pageerror',lambda x:err.append(str(x)));p.on('console',lambda x:err.append(x.text) if 'Shader Error' in x.text or 'Smooth FX' in x.text else None);p.route('**/*',route);p.add_init_script('window.requestAnimationFrame=()=>0');p.on('pageerror',lambda x:print('PAGE',x,flush=True))
 reports=[]
 for mode in ([''] if len(sys.argv)>2 else ['&koloBaseline=1', '']):
  print('open',mode,flush=True)
  p.goto('http://forge.test/?hero=kolobok'+mode,wait_until='load',timeout=90000)
  p.wait_for_function(('backend==="webgl"' if os.environ.get('KOLO_FALLBACK') else 'backend==="three"')+' && window.forgeVfxV2',timeout=40000,polling=100)
  print('ready',mode,flush=True)
  reports.append(p.evaluate("""()=>{paused=true;auto=false;cancelAnimationFrame(raf);training.enabled=true;training.preset='custom';
   const list=[];for(star=1;star<=3;star++){viewer.star=star;
   for(const c of ['attack','cast']){setClip(c);for(attackIndex=0;attackIndex<(c==='attack'?3:1);attackIndex++)for(const d of [1.4,2.4,3,3.01,8.5]){training.distance=d;training.cache='';training.contact=null;list.push(trainingContact())}}}
   return list;}"""))
 assert len(reports)==1 or reports[0]==reports[1]
 timings=p.evaluate("""()=>{const rows=[];load('kolobok');for(let rank=1;rank<=3;rank++){star=rank;viewer.star=star;setClip('cast');paused=true;auto=false;cancelAnimationFrame(raf);const stop=koloLandingQA.stop();let anchor,drift=0,min=9; for(let n=0;n<21;n++){let dt=.085+n*.013;koloPose(stop+dt);const a=koloLandingQA.sole('L'),d=koloLandingQA.sole('R');anchor??=a;drift=Math.max(drift,Math.hypot(...a.map((x,i)=>x-anchor[i])));min=Math.min(min,a[1],d[1]);}rows.push({star,drift,min});}return rows;}""")
 assert all(x['drift']<.0001 and x['min']>=.034 for x in timings),timings
 print(json.dumps({'paired':len(reports[0]),'frames':timings,'errors':err}),flush=True)
 assert not err,err
 shell=p.evaluate("""()=>{
  load('kolobok'); paused=true; auto=false; cancelAnimationFrame(raf);
  const rows=[];
  for(const rank of [1,2,3]){
   star=viewer.star=rank;setClip('cast');
   const count=()=>viewer.parts.filter((x,i)=>MODELS.kolobok.parts[i].j.startsWith('KoloEnamel')&&x.st[0]<=rank&&x.st[1]>=rank).length;
   const frames=[.1,.7,koloLandingQA.stop()+.18].map(t=>{koloPose(t);return count()});
   rows.push(frames);
  }return rows;
 }""")
 assert all(a==0 and b>500 and c==0 for a,b,c in shell),shell
 print('visible shield cells before/during/after:',shell,flush=True)
 solo=p.evaluate("""()=>{const results=[];
  training.enabled=false;
  for(const name of ['attack','cast']){
   setClip(name); const stamps=new Set();
   for(const t of name==='attack'?[.23,.33,.41]:[.30,.48,.84,1.66]){
    clock=t;koloPose(t);for(const q of forgeVfxV2.sample([]))stamps.add(q.koloCue);
   }
   results.push([name,[...stamps]]);
  }return results;}""")
 assert 'blade' in solo[0][1] and 'enamel' in solo[1][1] and all('contact' not in x[1] for x in solo),solo
 print('Effects in solo preview:',solo,flush=True)
 effects_report=p.evaluate("""()=>{const rows=[];
  for(const rank of [1,2,3]){star=viewer.star=rank;
   for(const name of ['attack','cast']){setClip(name);training.enabled=true;training.preset='custom';
    for(const z of [2.4,12]){
     training.distance=z;training.cache='';training.contact=null;
     const h=trainingContact(), seen=new Set();let max=0,ribbons=0,invalid=0;
     for(let i=1;i<Math.ceil(clipDuration()*60);i++){
      clock=i/60;koloPose(clock);const cmds=forgeVfxV2.sample([]);
      max=Math.max(max,cmds.length);
      for(const o of cmds){seen.add(o.koloCue);if(o.kind==='ribbon'||o.pts)ribbons++;if(!o.p.every(Number.isFinite)||o.p[1]<.035)invalid++;}
     }
     rows.push({rank,name,z,hit:!!h,seen:[...seen],max,ribbons,invalid});
    }
   }
  }return rows;
 }""")
 assert all(not x['ribbons'] and not x['invalid'] and x['max']<=26 and x['hit']==('contact' in x['seen']) for x in effects_report),effects_report
 assert all(x['hit']==(x['z']==2.4) for x in effects_report),effects_report
 print('Effects verified:',len(effects_report),'rank / attack / hit / miss cases, peak',max(x['max'] for x in effects_report),flush=True)
 if not os.environ.get('KOLO_FALLBACK'):
  p.evaluate("""()=>{load('kolobok');star=viewer.star=2;setClip('attack');paused=true;auto=false;cancelAnimationFrame(raf);
   training.enabled=true;training.distance=2.4;training.preset='custom';training.cache='';state.yaw=49;state.pitch=15;
   clock=trainingContact().time+.048;frame(performance.now());
  }""")
  p.locator('#viewport').screenshot(path=str(out/'fx-contact.png'),timeout=45000)
 assert not err,err
 p.evaluate("""()=>{load('kolobok');star=1;viewer.star=1;setClip('cast');paused=true;auto=false;cancelAnimationFrame(raf);training.enabled=false;state.yaw=68;state.pitch=13;state.zoom=1.55;viewer.target=[0,1.25,6.35];}""")
 if int(sys.argv[1])>600 and not os.environ.get('KOLO_FALLBACK'):
  for i, dt in enumerate([-.21,-.12,-.05,0,.06,.105,.17,.24,.34] if len(sys.argv)==2 else [(-.22+i/30) for i in range(20)]):
   p.evaluate("""dt=>{clock=1.58+dt;koloPose(clock);particles=[];const box=document.querySelector('#viewport').getBoundingClientRect();threeView.draw(Math.floor(box.width),Math.floor(box.height));}""",dt)
   p.locator('#viewport #threecv').last.screenshot(path=str(out/f'{i:03}.png'),timeout=45000)
 b.close()
