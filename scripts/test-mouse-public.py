from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import os,base64,json,mimetypes
R=Path(__file__).resolve().parents[1]/'docs'
O=Path(os.environ.get('MOUSE_OUT','/tmp/mouse-public-qa'));O.mkdir(parents=True,exist_ok=True)
prefix='/character-forge/'
def route(r):
 u=urlparse(r.request.url)
 if u.path.endswith('/three.min.js'):
  if os.environ.get('THREE_GLOBAL'):r.fulfill(path=os.environ['THREE_GLOBAL'],content_type='application/javascript')
  else:r.continue_()
  return
 if u.hostname!='forge.test':r.abort();return
 f=R/(u.path.removeprefix(prefix) or 'index.html')
 if f.is_file():r.fulfill(path=f,content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream');return
 r.fulfill(status=404,body='not found')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for mobile in [False,True]:
  p=b.new_page(viewport={'width':390 if mobile else 1120,'height':844 if mobile else 760},device_scale_factor=1,has_touch=mobile,is_mobile=mobile)
  errs=[];bad=[]
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.on('console',lambda m:errs.append(m.text) if any(s in m.text for s in ['Shader Error','WebGL context lost','material unavailable']) else None)
  p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 and r.url.endswith('.mjs') else None)
  p.add_init_script('window.requestAnimationFrame=()=>0')
  p.route('**/*',route)
  page='http://forge.test'+prefix+'?hero=mouse'
  p.goto(page,wait_until='load',timeout=65000)
  try:p.wait_for_function('window.mouseCanonMotion&&window.mouseUnderlordsQA&&window.mouseBountyGoldFX&&id==="mouse"&&backend==="three"',timeout=10000,polling=100)
  except Exception:
   print('WAIT FAILURE',p.url,errs,bad,p.evaluate('[typeof viewer,typeof id,typeof window.mouseBountyQA,typeof window.mouseUnderlordsQA,typeof window.mouseCanonMotion,window.forgeRelease,document.documentElement.dataset.forgeRevisionState]'),flush=True);raise
  data=p.evaluate("""()=>{
   const q=window.mouseUnderlordsQA, fx=window.mouseBountyGoldFX, vfx=window.mouseBountyCanonVFX, paint=window.forgeMouseAttackMaterialQA;
   const canv=$('#threecv'),vp=$('#viewport'),draw=()=>threeView.draw(vp.clientWidth,vp.clientHeight);
   const setRank=r=>$('#stars [data-star="'+r+'"]').click(), choose=v=>{const e=$('#mouseBountyHp');e.value=v;e.dispatchEvent(new Event('change'));};
   const setup=(r,n,z)=>{setRank(r);choose(n);training.enabled=true;training.preset='custom';training.distance=z;training.cache='';return q.contact();};
   const rows=[],png={},events=t=>q.outcome(t).map(x=>[x.type,x.amount,x.duration,x.credit,x.recipient]);
   const go=(t,label,shot=false)=>{seekTo(t);state.yaw=43;state.pitch=17;forgeCamera(1);draw();const e=q.outcome(t),g=e.find(x=>x.type==='gold');
      rows.push({label,t,e:events(t),during:vfx.stats(),bounty:fx.stats(),point:fx.sample(t)?.point,actual:g?.point,paint:paint.read(),forms:forgeAnimeQA.sample(t)?.shape});
      if(shot)png[label]=canv.toDataURL('image/png').split(',')[1];
   };
   const normal=setup(3,'900',4.3);
   go(.32,'flight',true);go(normal.time+.049,'hit',true);go(normal.time+.11,'stunExpired');
   const lethal=setup(3,'250',4.3);go(lethal.time-.009,'before');go(lethal.time+.062,'heroKill',true);go(lethal.time+.30,'bountyExpired');
   const summon=setup(3,'250:summon',4.3);go(summon.time+.06,'summon');
   const rank2=setup(2,'250',4.3);go(rank2.time+.06,'rank2');
   const melee=setup(3,'1',1.68);if(melee)go(melee.time+.05,'meleeKill');else throw Error('missing melee');
   setup(3,'250',10.5);go(.71,'miss');
   setup(1,'900',4.3);const stats=$('#stats').innerText,href=$('[data-mouse-canonical] a')?.href;
   setClip('attack');training.enabled=true;training.preset='custom';training.distance=1.68;training.cache='';
   for(let j=0;j<3;j++){attackIndex=viewer.atk=j;const h=q.contact();go(h.time+.018,'auto'+j);}
   return {canonical:q.canonical,stats,href,noJinada:!$('#mouseJinadaPreview')&&!/Джинада/i.test(document.body.innerText),
    marker:document.documentElement.dataset.forgeRevisionState,release:mouseCanonMotion.release,duration:mouseCanonMotion.duration,
    slots:paint.roster(),strict:window.mouseStrictUnderlords(),rows,png};
  }""")
  for label,png in data.pop('png').items():(O/(('mobile' if mobile else 'desktop')+'-'+label+'.png')).write_bytes(base64.b64decode(png))
  rows={a['label']:a for a in data['rows']}
  (O/('mobile.json' if mobile else 'desktop.json')).write_text(json.dumps({**data,'errors':errs,'bad':bad},indent=2,ensure_ascii=False))
  print('desktop' if not mobile else 'mobile',{'errors':errs,'bad':bad,'href':data['href'],'paint':[rows['auto'+str(j)]['paint'] for j in range(3)],'range':data['stats'],'samples':len(rows)},flush=True)
  assert not errs and not bad and data['marker']=='ready' and data['strict'] and data['noJinada'] and data['slots']==['mouse']
  assert data['href']=='https://steamcommunity.com/app/1046930/announcements/' and data['release']==.3 and data['duration']==.83
  assert '50–70' in data['stats'] and '825' in data['stats'] and '315' in data['stats']
  assert rows['flight']['during']['phase']=='flight' and rows['flight']['during']['verts']>0
  assert rows['hit']['during']['phase']=='contact' and rows['hit']['during']['verts']>0
  assert rows['hit']['e']==[['shurikenHit',700,None,None,None],['stun',None,.1,None,None]]
  for n in ['heroKill','meleeKill']:
   a=rows[n];assert a['e'][-1]==['gold',1,None,'mouse','owner'] and a['bounty']['verts']>0 and a['point']==a['actual'],a
  for n in ['hit','before','bountyExpired','rank2','summon','miss']:
   a=rows[n];assert a['bounty']['verts']==0,(n,a)
  assert rows['miss']['e']==[]
  for j in range(3):
   a=rows['auto'+str(j)]
   assert a['paint']['active'] and a['paint']['instances']<= (52 if mobile else 102) and a['paint']['surface']==('Shard' if j==1 else 'Blade'),a
   assert a['forms'] in ['mouseReed','mouseCrane','mouseTiger'],a
  p.close()
 p=b.new_page(viewport={'width':1050,'height':760});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',route);p.add_init_script('window.requestAnimationFrame=()=>0')
 for hero in ['kolobok','hare']:
  p.goto('http://forge.test'+prefix+'?hero='+hero,wait_until='load',timeout=45000)
  p.wait_for_function('viewer&&backend==="three"&&id==="'+hero+'"&&window.mouseUnderlordsQA',timeout=9500,polling=100)
  d=p.evaluate("""()=>{setClip('attack');training.enabled=true;seekTo(.37);const b=$('#viewport');threeView.draw(b.clientWidth,b.clientHeight);return {
    id,kolo:window.koloPangoActive?.(),parts:viewer.model.parts.length,strict:mouseStrictUnderlords(),paint:forgeMouseAttackMaterialQA.read(),lab:!$('#mouseUnderlordsLab')||$('#mouseUnderlordsLab').hidden,no:id==='hare'?info.hare.no:info.kolobok.no};}""")
  assert d['lab'] and not d['strict'] and not d['paint']['active'] and d['id']==hero and d['no']==(1 if hero=='kolobok' else 3),d
  if hero=='kolobok':assert d['kolo']
  print('neighbor',d,flush=True)
 assert not errors,errors
 p.goto('http://forge.test'+prefix+'?hero=mouse&goldDemo=cast',wait_until='load',timeout=45000)
 p.wait_for_function("id==='mouse'&&star===3&&clip==='cast'&&$('#mouseBountyHp')?.value==='250'",timeout=9000,polling=100)
 assert not errors,errors
 print('verified demo parameters',flush=True)
 b.close()
