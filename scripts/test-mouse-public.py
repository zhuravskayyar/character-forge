from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import base64,json,mimetypes,os
root=Path('docs').resolve(); out=Path(os.environ.get('MOUSE_OUT','/tmp/mouse-main-test'));out.mkdir(exist_ok=True)
fallback=bool(os.environ.get('MOUSE_FALLBACK')); w=int(os.environ.get('WIDTH','1280')); shoot=int(os.environ.get('SHOOT','0'))
def route(r):
 u=urlparse(r.request.url)
 if u.path.endswith('/three.min.js'):
  if fallback:r.abort();return
  r.fulfill(path=os.environ.get('THREE_GLOBAL','/tmp/kolo-three.js'),content_type='application/javascript');return
 if u.hostname!='forge.test':r.abort();return
 f=root/(u.path.lstrip('/') or 'index.html')
 if f.is_file():r.fulfill(path=f,content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream');return
 r.fulfill(status=404,body='not found')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/tmp/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':w,'height':820},device_scale_factor=1,has_touch=w<600,is_mobile=w<600)
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda m:errs.append(m.text) if 'Shader Error' in m.text or 'Smooth FX' in m.text else None)
 p.add_init_script('window.requestAnimationFrame=()=>0');p.route('**/*',route)
 p.goto('http://forge.test/?hero=mouse',wait_until='load',timeout=80000)
 p.wait_for_function(('backend==="webgl"' if fallback else 'backend==="three"')+'&&id==="mouse" && window.mouseInkRelease',polling=100,timeout=45000)
 rows=p.evaluate("""()=>{
  const q=forgeAnimeQA,k=mouseUnderlordsQA,rows=[];
  for(const key of ['attack0','attack1','attack2','jinada','flight','impact','miss']){
   const cast=['flight','impact','miss'].includes(key);
   star=viewer.star=3;setClip(cast?'cast':'attack');
   if(!cast)attackIndex=viewer.atk=key==='jinada'?2:+key.at(-1);
   training.enabled=true;training.preset='custom';training.distance=(key==='miss'?10.5:cast?5.8:1.55);training.cache='';
   const b=$('#mouseJinadaPreview');b.checked=(key==='jinada');b.dispatchEvent(new Event('change'));
   const h=trainingContact(),t=key==='flight'?.84:key==='miss'?1.5:h.time+.061;
   clock=t;forgeSamplePose(t,clipDuration(),false);viewer.dist=16;
   const f=q.sample(),pin=f?.hits?Math.hypot(...q.surface(f,.5,.5,0).map((x,i)=>x-h.point[i])):null;
   rows.push({key,shape:f?.shape,pin,cel:!!f?.cel,events:k.outcome(t).map(e=>e.type)});
  }
  return {rows,scopes:Object.keys(q.profiles),no:[info.mouse.no,info.hare.no],stats:[info.mouse.hp,info.mouse.atk,info.mouse.range]};
 }""")
 assert rows['scopes']==['mouse'] and rows['no']==[2,3] and rows['stats']==[[400,720,1296],[38,63,104],1],rows
 assert [x.get('shape') for x in rows['rows']]==['mouseReed','mouseCrane','mouseTiger','jinadaStrike','shurikenOrbit','shurikenPeel',None],rows
 assert all(x['cel'] and x['pin']<1e-8 for x in rows['rows'] if x['pin'] is not None),rows
 assert rows['rows'][-1]['events']==[] and rows['rows'][-2]['events']==['shurikenHit','stun'],rows
 p.evaluate("""()=>{
  setClip('cast');training.enabled=true;training.preset='custom';training.distance=5.8;training.cache='';
  seekTo(mouseUnderlordsQA.contact().time+.048);
  state.yaw=77;state.pitch=17;state.zoom=1.0;viewer.yaw=77;viewer.pitch=17;viewer.zoom=1;
  viewer.dist=15;viewer.target=[0,1.30,2.50];
  const box=$('#viewport');if(backend==='three')threeView.draw(box.clientWidth,box.clientHeight);else viewer.render();
 }""")
 if shoot:p.locator('#viewport').screenshot(path=str(out/'shuriken-hit.png'),timeout=20000)
 print(json.dumps({'backend':'webgl' if fallback else 'three','errors':errs,'cases':len(rows['rows'])},ensure_ascii=False),flush=True)
 assert not errs,errs
 b.close()
