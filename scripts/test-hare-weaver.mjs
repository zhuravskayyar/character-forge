import fs from 'node:fs';
const test = function(studio,index){
 const marker="/* HARE_SPACE_V1",start=studio.indexOf(marker);
 if(start<0)throw Error("missing HARE_SPACE_V1");
 const math=index.slice(index.indexOf("function mvQmul("),index.indexOf("function mvPersp("));
 const kf=index.slice(index.indexOf("function KF(t, k)"),index.indexOf("var MV_VS"));
 const fkStart=index.indexOf("DomViewer.prototype._fk = function (dt)"),fk=index.slice(fkStart,index.indexOf("\n};",fkStart)+3);
 const code=math+"\n"+kf+"\n"+fk+"\n"+studio.slice(start,studio.indexOf("\n})();",start)+6);
 const setup=`
 let id='other',star=1,clip='idle',clock=0,attackIndex=0,viewer;
 const MODELS={hare:{}},info={hare:{hp:[600,1080,1944]}},training={enabled:true,preset:'custom',distance:2.55};
 const window={forgeVfxV2:{replace:(h,p)=>window.painter=p},forgePassiveLogicV7:{paint:()=>{}}};
 let trainingDistance=()=>training.distance,syncTimeline=()=>{},syncTraining=()=>{},load=()=>{};
 function DomViewer(){}
 function vfxPoint(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]}
 `;
 const tests=`
 const q=window.hareWeaverQA,m=q.model();id='hare';let checks=0,frames=0,maxCommands=0,counts=[];
 function assert(v,label){checks++;if(!v)throw Error(label);}
 const names=new Set(m.joints.map(j=>j.n));
 assert(names.size===m.joints.length,'duplicate joint');
 assert(m.parts.every(p=>names.has(p.j)&&p.form==='box'&&p.s.every(x=>Number.isFinite(x)&&x>0)),'voxel parts and joints');
 assert(m.joints.every(j=>!j.p||m.joints.findIndex(k=>k.n===j.p)<m.joints.indexOf(j)),'parent order');
 assert(!m.joints.some(j=>/blade/i.test(j.n)),'blade');
 assert(q.range()===3,'range');
 assert(m.joints.filter(j=>/^Emitter/.test(j.n)).every(j=>j.p==='Chest'),'carapace source');
 assert(q.woven&&window.hareRewindPreview.enabled,'native painted Hare');
 clip='cast';
 assert(q.phaseVisibility(.46,4.5)<.01&&q.phaseVisibility(.425,4.5)===0&&q.phaseVisibility(.50,4.5)===1,'visibility only during portal crossing');
 clip='idle';
 viewer=new DomViewer();viewer.J=m.joints;viewer.model=m;viewer.jidx={};viewer.W=[];viewer.pos=[0,0];viewer.lift=0;viewer.face=0;viewer.physics=false;
 viewer.J.forEach((j,i)=>{viewer.jidx[j.n]=i;j.pi=j.p===null?-1:viewer.jidx[j.p]});
 viewer._emptyPose=()=>viewer.J.map(()=>({r:[0,0,0],t:[0,0,0],w:0}));viewer.pose=viewer._emptyPose();
 const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 for(star=1;star<=3;star++){
 counts.push(m.parts.filter(p=>p.st[0]<=star&&p.st[1]>=star).length);
 for(const cl of ['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']){
 clip=cl;for(attackIndex=0;attackIndex<(cl==='attack'?3:1);attackIndex++){
 for(const z of cl==='attack'||cl==='cast'?[2.4,4.5,9.5]:[2.4]){
 training.distance=z;q.reset();const d=window.hareDuration();
 for(let i=0;i<=36;i++){
 clock=d*i/36;q.pose(clock);frames++;
 assert(viewer.W.length===m.joints.length&&viewer.W.every(M=>M.every(Number.isFinite)),'finite FK '+cl+' '+star+' '+clock);
 if(cl!=='death')for(const s of ['L','R'])for(const j of [s+'Hand',s+'Foot'])assert(viewer.W[viewer.jidx[j]][13]>=-.001,'paw below floor');
 let n=0;const p=(x)=>{assert(valid(x),'invalid VFX point');n++;};
 window.painter({t:clock,clip:cl,star,small:true,joint:(name,x=0,y=0,z=0)=>{const M=viewer.W[viewer.jidx[name]];return M?vfxPoint(M,x,y,z):null},glow:(x,r,c,a)=>{p(x);assert(Number.isFinite(r)&&Number.isFinite(a),'glow')},ground:(x,rx,rz,c,a)=>{p(x);assert(Number.isFinite(rx)&&Number.isFinite(rz)&&Number.isFinite(a),'ground')},ribbon:(xs,w,c,a)=>{assert(xs.every(valid)&&Number.isFinite(w)&&Number.isFinite(a),'ribbon');n++}});
 maxCommands=Math.max(n,maxCommands);
 if(cl==='attack'||cl==='cast'){
  const contacts=q.contacts();
  assert(contacts.length===(cl==='attack'&&z<=3?1:0),'range events '+cl+' '+z);
  assert(q.shots().every(s=>s.starts.every(valid)&&valid(s.end)&&s.release<s.impact),'projectile');
  if(cl==='attack'){
   const release=[.225,.355,.49][attackIndex],shot=q.shots()[0],space=q.spaceShot(clock);
   assert(shot.release===release&&space.release===release&&space.tips.every(valid),'three real ear launch timings');
   if(z<=3)assert(contacts[0].source==='EarTips'&&contacts[0].time===shot.impact,'ear projectile arrives at real contact');
  }else{
   const rewind=window.hareRewindPreview;
   const before=rewind.state(.02,star),crossing=rewind.state(.46,star),after=rewind.state(.50,star);
   assert(rewind.timeline.seconds===5&&Math.abs(after.snapshot.at-(rewind.timeline.enter-5))<1e-8,'exact five seconds');
   assert(before.bodyVisible&&!crossing.bodyVisible&&after.bodyVisible&&after.arrived,'native crossing');
   assert(after.hp===after.snapshot.hp&&after.z===after.snapshot.z&&after.hp>before.hp,'restores exactly historical HP and position');
   const e=q.events(1.05),returned=e.find(x=>x.type==='portal_return');
   assert(d===1.1&&q.shots().length===0&&returned?.damage===0&&returned?.manaRestored===0&&returned.hpAfter===after.hp,'no cast damage, mana, old dash shots');
  }
 }
 }
 }
 }
 }
 }
 assert(counts[0]<counts[1]&&counts[1]<counts[2],'distinct star geometry');
 assert(maxCommands<=26,'mobile budget');
 return {checks,frames,maxCommands,counts,version:q.version};
 `;
 return new Function(setup+code+tests)();
};
console.log(JSON.stringify(test(fs.readFileSync('docs/studio-ui.js','utf8'),fs.readFileSync('docs/index.html','utf8')),null,2));

// Regression: R3/R4 native rigs have no ScarfTip; the legacy secondary-motion wrapper must skip them.
const source = fs.readFileSync('docs/studio-ui.js','utf8');
const secondaryStart=source.indexOf('/* FORGE_SECONDARY_MOTION_V1');
const secondary=source.slice(secondaryStart,source.indexOf('\n})();',secondaryStart)+6);
const calls = new Function("let id='hare',clip='attack',calls=0,viewer={jidx:{EarL:0,EarR:1}};let forgeRawPose=()=>calls++;"+secondary+";forgeRawPose(.4);clip='cast';forgeRawPose(.9);if(calls!==2)throw Error('native pose not called');return calls;")();
console.log('Native hare secondary-motion regression:',calls);
