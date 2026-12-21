/* Approved V12 rig drives the Forge renderer, silhouette, preview and exporter.
   Neither the training mannequin nor any spell mesh is part of the hero model. */
import * as T from '../puss-v11/assets/three.module.js?forgeRev=10cea56ae6e08b838847';
import {createKotsky} from './model.js?forgeRev=6a55fa2f18ac32b38ad6';
import {BALANCE as B,STAGE as S,A,duration,inAttack,waveHit,auraOn} from './rules.js?forgeRev=6811564c1045e3ac2532';
export const ID='kotsky', SOURCE='60dc7def30ed4f432e733a9e86634645a76dff7e';
const other={hit:.60,stun:1.55,knock:.95,jump:1.00,victory:2.60,death:1.90};
export const clipLength=c=>other[c]??duration(c);
export const data={no:18,name:'Пан Коцький',price:B.price,class:'Звір / Чаклун',origin:'Лісові',role:'ranged',
 hp:[...B.hp],atk:B.attack.map(([a,b])=>Math.round((a+b)/2)),attackRange:B.attack.map(a=>[...a]),range:B.range,as:1/B.interval,attackInterval:B.interval,
 move:2.4,sourceMoveSpeed:B.speed,mana:B.mana,armor:B.armor,magicResistance:B.resist,hpRegen:B.regen,
 colors:['#282a33','#454551','#786b72','#b4937e','#db763c','#32212d','#e14757'],ref:'',
 q:'Плач загублених душ',qt:'Пан випускає тіньові хвилі в усі боки. Хвиля завдає 100 / 175 / 250 магічної шкоди. 100 мани, перезарядка 20 с.',
 p:'Гнітюча присутність',pt:'Лише на ★★★: вороги в радіусі двох клітинок втрачають 8 броні. Аура не змушує їх тікати.',
 e2:'Рудуваті смуги, довгі китички на вухах і щільніший комір.',e3:'Срібляста морда, важкі щоки та темна грива вздовж спини.',
 notes:'Атака з лапи кожні 1,10 с, дальність 3 клітинки. Чорний вогонь стелиться по землі. Удар, хвиля й аура мають різні прояви.'};
const I=[0,0,0,1],tau=2*Math.PI;
const tagMap={Kotsky:'Root',chest:'Body',head:'Head','jaw-hinge':'Jaw','fore-paw-R':'HandR','fore-paw-L':'HandL','scapula-L':'ArmL','scapula-R':'ArmR','tail-root':'Tail','rear-haunch-L':'HipL','rear-haunch-R':'HipR'};

const visible=o=>!o||o.name==='Kotsky'?true:o.visible&&visible(o.parent);
function topology(hero){
 const nodes=[],indices=new Map(),joints=[],parts=[],baseEuler={},m=new T.Matrix4(),rgb=new T.Color(),local=new T.Vector3(),quat=new T.Quaternion(),sc=new T.Vector3();
 hero.root.updateWorldMatrix(true,true);
 hero.root.traverse(o=>{
  const ix=nodes.length,n=tagMap[o.name]||'K'+ix;
  nodes.push(o);indices.set(o,ix);baseEuler[n]=[0,0,0];
  joints.push({n,p:ix?joints[indices.get(o.parent)].n:null,t:o.position.toArray(),q:o.quaternion.toArray(),br:[0,0,0]});
 });
 const each=[];
 for(let ix=0;ix<nodes.length;ix++){
  const o=nodes[ix];if(!o.isMesh)continue;
  const count=o.isInstancedMesh?o.count:1;
  for(let i=0;i<count;i++){
   const j=joints[ix].n;let c=[0,0,0],s=[1,1,1];
   if(o.isInstancedMesh){o.getMatrixAt(i,m);m.decompose(local,quat,sc);c=local.toArray();s=sc.toArray();}
   // Body matrices in the target format are rigid; box dimensions retain the exact rest scale.
   s=s.map((v,k)=>v*o.scale.toArray()[k]);
   each.push({ix,o,i,j,c,s,rs:[]});
  }
 }
 for(const rank of [1,2,3]){
  hero.rank(rank);
  for(const a of each){
   const o=a.o;
   // Mouth opens only during an action and is hidden by the pose sampler in idle.
   const on=visible(o)||(!o.visible&&!o.isInstancedMesh&&o.parent?.name==='head'&&Math.abs(o.position.y+.234)<.001);
   if(!on)continue;
   if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(a.i,rgb);else rgb.setRGB(1,1,1);
   if(o.material.color)rgb.multiply(o.material.color);
   a.rs.push({r:rank,c:'#'+rgb.getHexString(),e:o.material.isMeshBasicMaterial?.25:(o.material.emissive?.getHex()?o.material.emissiveIntensity||0:0)});
  }
 }
 for(const a of each){
  const rs=a.rs;
  for(let i=0;i<rs.length;){
   let j=i+1;while(j<rs.length&&rs[j].r===rs[j-1].r+1&&rs[j].c===rs[i].c&&rs[j].e===rs[i].e)j++;
   parts.push({n:'K'+a.ix+'_'+a.i+'r'+rs[i].r,j:a.j,c:a.c,s:a.s,col:rs[i].c,st:[rs[i].r,rs[j-1].r],em:rs[i].e});i=j;
  }
 }
 hero.rank(1);
 const meta={...data,id:ID,version:'12.0.0',source:SOURCE,archetype:'Shadow Fiend (Underlords)',weapon:'soul_shot',deathEffect:'voxel_fracture_v1',
  balance:B,skills:{q:{id:'soul_lament',damage:[...B.cast.damage],type:'magic',cooldown:B.cast.cooldown,mana:B.cast.mana,pattern:'radial_wave'},p:{id:'dread_presence',rank:3,modifier:-8,stat:'armor',radius:2,forcedFlee:false}}};
 return {rest:nodes.map(o=>o.scale.toArray()),nodes,model:{joints,parts,baseEuler,meta}};
}
export function eventList(c,rank,d,training=true){
 if(c==='attack')return [0,1,2].flatMap(v=>[{type:'launch',time:v*B.interval+S.attackRelease,variant:v},...(training&&inAttack(d)?[{type:'hit',kind:'physical',time:v*B.interval+S.attackLand,range:B.attack[rank-1],variant:v,point:[0,.79,d*A-.178]}]:[])]);
 if(c==='cast'){const h=training&&waveHit(rank,d);return [{type:'release',time:S.castRelease},...(h?[{type:'wave_hit',...h,point:[0,.79,d*A-.178]}]:[])];}
 return [];
}
export function createStudio(){
 const scene=new T.Scene(),actorSpace=new T.Group();scene.add(actorSpace);const hero=createKotsky(actorSpace),{nodes,model,rest}=topology(hero);
 const shots=new Map();let rank=0;
 function setRank(r){if(rank!==r){hero.rank(r);rank=r;}}
 function frame(c,t,r){
  const d=clipLength(c),u=Math.max(0,Math.min(1,t/d)),p=Math.sin(Math.PI*u),a=tau*u;
  setRank(r);actorSpace.position.set(0,0,0);actorSpace.rotation.set(0,0,0);
  // Additional Forge reaction clips act on the accepted rig, never on a proxy animal.
  if(c==='hit'){const k=Math.sin(Math.PI*Math.min(1,u*2.7))*(1-u);actorSpace.position.z=-.12*k;actorSpace.rotation.set(-.17*k,0,.068*k);}
  if(c==='knock'){actorSpace.position.set(.035*p,.23*p,-.39*p);actorSpace.rotation.set(-.32*p,-.06*p,.17*p);}
  if(c==='jump'){actorSpace.position.set(0,.43*p*p,.10*p);actorSpace.rotation.x=.10*Math.sin(a)*p;}
  if(c==='stun'){actorSpace.rotation.set(.075*p*Math.sin(2*a),.074*p*Math.cos(a),.080*p*Math.sin(a));}
  if(c==='victory'){actorSpace.position.y=.065*p*p;actorSpace.rotation.set(-.10*p,.17*Math.sin(a)*p,.055*Math.sin(a)*p);}
  if(c==='death'){const k=Math.min(1,u/.43),v=k*k*(3-2*k);actorSpace.position.set(-.17*v,0,-.045*v);actorSpace.rotation.z=.87*v;}
  actorSpace.updateWorldMatrix(true,false);const action=other[c]?'idle':c;
  const actor=hero.pose(action,t,r),w=actorSpace.matrixWorld;
  return {c,t,r,actor,hero,scene,model,origin:i=>{
   const key=r+'/'+i;if(!shots.has(key)){const release=hero.pose('attack',i*B.interval+S.attackRelease,r).origin().clone();shots.set(key,release);hero.pose(action,t,r);}
   return shots.get(key);
  }};
 }
 function matrices(view){
  for(let i=0;i<nodes.length;i++){
   const o=nodes[i],src=o.matrixWorld,e=src.elements,ar=view.W[i]??(view.W[i]=Array(16));for(let j=0;j<16;j++)ar[j]=e[j];
   if(o.isMesh){const on=visible(o),s=rest[i];for(let k=0;k<3;k++){const b=k*4,g=on&&s[k]>1e-8?1/s[k]:0;ar[b]*=g;ar[b+1]*=g;ar[b+2]*=g;}}
  }
  return view.W;
 }
 return {scene,actorSpace,hero,nodes,model,frame,matrices};
}
