"""Render and audit all native Forge cards with Playwright, against checked-out docs.
Run from repo: CHROMIUM_BIN=... python scripts/test-vfx-roster-browser.py --out /tmp/forge-vfx.
"""
import argparse, json, os, re, mimetypes
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright
pa=argparse.ArgumentParser()
pa.add_argument('--out',required=True)
pa.add_argument('--width',type=int,default=1280)
pa.add_argument('--shots',action='store_true')
pa.add_argument('--heroes')
args=pa.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
root=Path('docs').resolve();host='forge-roster.test';prefix='/character-forge/'
def route(r):
 u=urlparse(r.request.url)
 if u.hostname in ('cdn.jsdelivr.net','unpkg.com') and u.path.endswith('/three.min.js'):
  p=Path(os.environ.get('THREE_GLOBAL','/tmp/vov-r25-release-qa/three.min.js'))
  if p.is_file():r.fulfill(path=p,content_type='application/javascript');return
 if u.hostname!=host:r.abort();return
 rel=unquote(u.path).removeprefix(prefix) or 'index.html'; p=(root/rel).resolve()
 if p.is_relative_to(root) and p.is_file():
  r.fulfill(path=p,content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
 else:r.fulfill(status=404,body='not found')
with sync_playwright() as pw:
 exe=os.environ.get('CHROMIUM_BIN','/tmp/vov-r25-release-qa/chrome-headless-shell-linux64/chrome-headless-shell')
 b=pw.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':args.width,'height':820 if args.width>600 else 844},device_scale_factor=1,has_touch=args.width<600,is_mobile=args.width<600)
 errs=[];bad=[];current='boot'
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.on('console',lambda m:errs.append(m.text) if re.search('WebGLProgram: Shader Error|shader error|ERROR:.*shader',m.text,re.I) else None)
 p.on('response',lambda r:bad.append([current,r.status,urlparse(r.url).path,r.request.resource_type,r.request.frame.url]) if r.status>=400 and not urlparse(r.url).path.endswith('/rust-core.wasm') else None)
 p.route('**/*',route);p.goto('http://'+host+prefix+'?hero=kolobok',wait_until='load',timeout=90000)
 p.wait_for_function('window.forgeRosterRework?.ids.length===34 && Object.keys(info).length===43 && backend==="three"',timeout=35000)
 roster=p.evaluate("""()=>{paused=true;auto=false;cancelAnimationFrame(raf);renderCatalog();return {order:[...document.querySelectorAll('#mobilePick option')].map(e=>e.value),info:Object.keys(info),profiles:Object.keys(forgeRosterVfx.profiles),existing:[...document.querySelectorAll('#catalog [data-id]')].map(e=>e.dataset.id)}}""")
 assert len(set(roster['order']))==43 and roster['order']==roster['existing']
 assert set(roster['info'])==set(roster['profiles'])==set(roster['order'])
 # Boundary regression: actual weapon-contact adapters, every authored swing
 # and every rank. Test stand units, not game combat stats.
 ranges={'kolobok':([3.00]*3,.01,3),'bull':([2.76]*3,.01,3),
         'sirko':([2.65]*3,.01,3),'domovyk':([1.30]*3,.01,3),
         'tsarevich':([2.58,2.67,2.76],.01,4)}
 contacts={}
 if not args.heroes:
  contacts=p.evaluate("""ranges=>{
   const counts={};
   for(const [h,[limits,extra,n]] of Object.entries(ranges)){
    load(h);setClip('attack');paused=true;auto=false;cancelAnimationFrame(raf);
    const found=[];
    for(const [rank,z] of limits.entries()){
     star=rank+1;viewer.star=star;
     for(let v=0;v<n;v++){
      attackIndex=v;viewer.atk=v;
      for(const [distance,shouldHit] of [[z,true],[+(z+extra).toFixed(3),false]]){
       training.enabled=true;training.preset='custom';training.distance=distance;training.cache='';training.contact=null;
       const probe=trainingContact();
       if(!!probe!==shouldHit||probe&&(!Number.isFinite(probe.time)||!probe.point?.every(Number.isFinite)))throw Error(h+' rank '+star+' style '+v+' distance '+distance);
       found.push([star,v,distance,shouldHit,probe?.time ?? null]);
      }
     }
    }
    counts[h]=found;
   }
   return counts;
  }""",ranges)
 cases=[]
 for k in args.heroes.split(',') if args.heroes else roster['order']:
  current=k
  native=p.evaluate("""k=>{load(k);paused=true;auto=false;cancelAnimationFrame(raf);return !forgeRosterRework.ids.includes(k)}""",k)
  details=p.evaluate("""native=>{let rows=[];for(const c of ['attack','cast']){
    setClip(c);training.enabled=true;paused=true;auto=false;training.cache='';
    attackIndex=0;viewer.atk=0;const d=clipDuration();let candidate={u:.56,total:0},visible=0,budgetFailures=0,neg=0,rejected=0;
    for(const u of Array.from({length:25},(_,i)=>(i+1)/26)){
     seekTo(d*u);forgeSamplePose(d*u,d,true);
     effects(0);const o=forgeVfxV2.sample([]), a=forgeVfxV2.audit();
     visible+=o.filter(x=>x.heroRework).length;rejected+=a.rejected||0;
     if(o.length>a.budget)budgetFailures++;
     for(const z of o.filter(x=>x.heroRework))if(['sivka','kolobok'].includes(z.heroRework)?(!['ground','glow'].includes(z.kind)||!!z.rails||!z.p?.every(Number.isFinite)||z.p[1]<.037):z.kind!=='ribbon'||z.pts.some(v=>!v.every(Number.isFinite)||v[1]<.037)||(z.rails||[]).flat().some(v=>!v.every(Number.isFinite)||v[1]<.037))neg++;
     if(o.length>candidate.total)candidate={u,total:o.length};
    }rows.push({clip:c,candidate,visible,budgetFailures,neg,rejected});
   }return rows}""",native)
  assert not any(x['budgetFailures'] or x['neg'] or (not native and k!='krutivus' and not x['visible']) for x in details),[k,details]
  cases.append({'hero':k,'native':native,'probe':details})
  if args.shots:
   c=details[1]['candidate']['u']
   p.evaluate("""u=>{setClip('cast');paused=true;auto=false;seekTo(clipDuration()*u);frame(performance.now());cancelAnimationFrame(raf)}""",c)
   p.locator('#viewport').screenshot(path=str(out/(k+'.png')),timeout=25000)
  print(k,[(x['clip'],x['visible'],x['candidate']['total']) for x in details],flush=True)
 assert not errs and not bad,(errs,bad)
 (out/'report.json').write_text(json.dumps({'roster':roster,'cases':cases,'contact_edges':contacts},indent=2,ensure_ascii=False))
 print('PASS roster 43, inspected',len(cases),'width',args.width,flush=True)
 b.close()
