/* Approved private Rusalka art, hosted by the shared Forge scene. */
import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {createCrawler,timings,reedReach} from './crawler.js?forgeRev=001d4841a7ea91435ee0';
import {sculpt} from './model.js?forgeRev=e0bf2aa8cafd1bdb896f';

export const ID='rusalka';
export const SOURCE='61c57e72573912211113e0e0d5884f0a462dc0d9';
export const data={
 no:41,name:'Русалка',price:5,class:'Водяна істота / Чаклунка',origin:'Лісові',role:'ranged',
 hp:[1275,2550,5100],atk:[78,155,310],attackRange:[[75,80],[150,160],[300,320]],range:reedReach,as:1,move:2.75,mana:100,armor:5,magicResistance:10,
 colors:['#213f43','#44665d','#827850','#a3ac94','#639e99'],ref:'./rusalka/forms.webp?forgeRev=d58c16f790286f42d024',
 q:'Пісня заводі',qt:'Після секундного наспіву на 7 с присипляє ворогів поблизу та відновлює союзникам 1 / 2 / 3% здоров’я за секунду. Не завдає шкоди.',
 p:'Очеретяні відгалуження',pt:'Очеретяний постріл може вразити ще 1 / 2 / 3 сусідні цілі.',
 e2:'Вартова очерету: світлий гребінь і довше напівпрозоре плавце.',
 e3:'Княгиня заводі: очеретяний вінець, широкі плавці та виразна водяна течія.',
 notes:'Русалка пересувається, спираючись на долоні. Калюжа тягнеться за нею, а хвіст час від часу виринає. Бій на манекенах є демонстрацією Кузні.'};
export const duration=c=>({idle:5.2,walk:2.08,attack:timings.attack,cast:timings.song,hit:.72,stun:1.55,knock:1.0,jump:1.05,victory:2.6,death:1.9})[c]??3;
export const release=timings.attack*timings.release;
export const land=release+timings.flight;
const names={pelvis:'Pelvis',chest:'Body',head:'Head',upperL:'ArmL',upperR:'ArmR',foreL:'ElbowL',foreR:'ElbowR',handL:'HandL',handR:'HandR'};
export function sceneFrames(){
 const build=sculpt(),hero=createCrawler(T,build),scene=new T.Scene(),carrier=new T.Group();
 scene.add(carrier);carrier.add(hero.root);
 const nodes=[hero.root],joints=[{n:'Root',p:null,t:[0,0,0],q:[0,0,0,1],br:[0,0,0]}],parts=[],baseEuler={Root:[0,0,0]};
 for(const [key,joint] of Object.entries(build.joints)){
   const n=names[key]??key,p=joint.parent?(names[joint.parent]??joint.parent):'Root',node=hero.joints[key];
   nodes.push(node);joints.push({n,p,t:node.position.toArray(),q:[0,0,0,1],br:[0,0,0]});baseEuler[n]=[0,0,0];
 }
 for(const group of build.groups)for(const [i,b] of group.boxes.entries()){
   const j=names[group.joint]??group.joint,rank=group.form??1;
   parts.push({n:j+'_'+group.material+'_'+rank+'_'+i,j,c:b.slice(0,3),s:b.slice(3,6),col:'#'+b[6].toString(16).padStart(6,'0'),st:rank===1?[1,3]:[rank,rank],em:group.material==='eye'?.3:0});
 }
 const meta={...data,id:ID,source:SOURCE,archetype:'Medusa / Naga Siren',version:'1.0.0',deathEffect:'voxel_fracture_v1',animations:['idle','walk','attack','cast','hit','stun','knock','jump','victory','death'],skills:{
  q:{id:'song_of_the_marsh',castTime:1,duration:7,damage:0,healingPctPerSecond:[1,2,3],status:'sleep'},
  p:{id:'reed_split_shot',extraTargets:[1,2,3],secondaryDamagePct:[100,80,70],range:reedReach}}};
 const model={joints,parts,baseEuler,meta};
 function frame(c,t,r,showTargets,range=3){
   t=Math.max(0,Math.min(duration(c),t));
   const u=t/duration(c),b=Math.sin(Math.PI*u),f=u*u*(3-2*u);
   carrier.position.set(0,0,0);carrier.rotation.set(0,0,0);
   if(c==='hit'){const k=Math.sin(Math.min(1,u*2.35)*Math.PI)*(1-u);carrier.rotation.x=-k*.22;carrier.position.z=-k*.11;}
   if(c==='knock'){carrier.rotation.z=-b*.16;carrier.position.set(.03*b,.15*b,-.24*b);}
   if(c==='jump'){carrier.position.y=.095*b;carrier.rotation.x=.05*b;}
   if(c==='stun')carrier.rotation.z=.045*Math.sin(u*Math.PI*4)*b;
   if(c==='victory')carrier.rotation.y=.27*b;
   if(c==='death'){carrier.rotation.z=-.42*f;carrier.position.y=-.23*f;}
   carrier.updateMatrixWorld(true);
   const mode=c==='walk'?'crawl':c==='attack'?'attack':c==='cast'?'song':'idle';
   hero.setTraining(showTargets,range);
   const debug=hero.update(t,mode,r);
   scene.updateMatrixWorld(true);
   return {c,t,r,hero,debug};
 }
 function matrices(view){
  for(const [i,n] of nodes.entries()){const src=n.matrixWorld.elements,out=view.W[i]??(view.W[i]=Array(16));for(let j=0;j<16;j++)out[j]=src[j];}
  return view.W;
 }
 return {scene,carrier,hero,model,matrices,frame};
}
