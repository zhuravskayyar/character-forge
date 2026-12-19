/* Native Forge-only sediment / ice punctuation. These families share allocation,
 * but not their topology, palette or timing. Events remain owned by each hero. */
const tau=Math.PI*2,S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},random=k=>.5+.5*Math.sin(k*47.131+3.91);
export function createStoneFrost(T,scene){
 const group=new T.Group();scene.add(group);group.name='Матеріал удару: камінь та лід';
 const rgb={stone:[0x4c3a2f,0x80674f,0xaf9270,0x645546],ice:[0x284c75,0x6daecd,0xc0e6f4,0x789bc4]};
 const shards={};
 function mesh(family,seed){
  const stone=family==='stone',count=stone?7:5,levels=stone?[-.71,-.32,.37,.73]:[-.79,-.56,.54,1.08];
  const nodes=levels.map((y,l)=>Array.from({length:count},(_,i)=>{
   const a=tau*i/count+l*(stone?.26:.03), r=(stone?[.34,.83,.72,.24]:[.075,.65,.59,.015])[l]*(.61+.62*random(i*17+l*37+seed));
   return [r*Math.cos(a)+(l-1.6)*.08*random(seed+l),y+(stone?.29:.16)*(random(seed+l+i*7)-.5),r*Math.sin(a)*(.75+.23*random(seed+i))];
  }));
  const p=[],col=[],palette=rgb[family].map(v=>new T.Color(v));
  function face(A,B,C,id){p.push(...A,...B,...C); const c=palette[id%4];for(let j=0;j<3;j++)col.push(c.r,c.g,c.b);}
  for(let l=0;l<3;l++)for(let i=0;i<count;i++){
   const j=(i+1)%count;face(nodes[l][i],nodes[l+1][i],nodes[l+1][j],i+seed+l);
   face(nodes[l][i],nodes[l+1][j],nodes[l][j],i+seed+l+(stone?1:0));
  }
  for(let i=1;i<count-1;i++){face(nodes[0][0],nodes[0][i],nodes[0][i+1],0);face(nodes[3][0],nodes[3][i+1],nodes[3][i],2);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:stone?.94:.23,metalness:stone?.03:.24,
    emissive:stone?0x000000:0x2a7195,emissiveIntensity:stone?0:.26,transparent:!stone,opacity:stone?1:.86});
  return {g,mat};
 }
 for(const kind of ['stone','ice']){
  const prototypes=Array.from({length:5},(_,i)=>mesh(kind,i+6));
  const instances=Array.from({length:36},(_,i)=>{const a=prototypes[i%5],o=new T.Mesh(a.g,a.mat);o.visible=false;o.name=kind==='stone'?'Зламана порода':'Грані інею';group.add(o);return o;});
  shards[kind]={prototypes,instances};
 }
 function update(kind,events,t,low){
  for(const other of Object.keys(shards))for(const m of shards[other].instances)m.visible=false;
  const set=shards[kind];if(!set)return;
  const stone=kind==='stone';let n=0;
  events.forEach((e,i)=>{
   const dt=t-e.time,life=stone?.54:e.type==='retaliate'?.66:Math.min(1.7,(e.duration??1.46)+.21);
   if(dt<0||dt>=life||!e.point)return;
   for(let j=0;j<(low?6:11)&&n<set.instances.length;j++){
    const u=(dt-(j%4)*.014)/life;if(u<0||u>1)continue;
    const m=set.instances[n++],h=j*2.399963+i*1.41,seed=i*31+j*11,base=.19+.36*random(seed+11),
      x=e.point[0],z=e.point[2],speed=stone?(.46+.62*random(seed)):0,
      r=base+u*speed,sz=(stone?.11:.14)+(stone?.29:.12)*random(seed+3);
    const rest=S((u-.59)/.32),fall=1-S((u-.76)/.24),lift=stone?Math.sin(Math.PI*S(u))*(.29+.79*random(seed+5)):S(u/.17)*(.32+.38*random(seed+5));
    const a=stone?fall:fall*(.11+.89*S(u/.12));
    if(a<.018)continue;
    m.visible=true;
    m.position.set(x+r*Math.cos(h),.048+sz*.46+lift*(stone?1-rest:.63),z+r*Math.sin(h));
    m.rotation.set(stone?u*(2.2+.63*j)+h:Math.cos(h)*.38,h+u*(stone?2.16:.2),stone?u*3.1-h:Math.sin(h)*.29);
    m.scale.set(sz*a,sz*(stone?.78:2.4)*a,sz*a*.79);
   }
  });
 }
 return {update,dispose(){group.removeFromParent();for(const k of Object.values(shards))for(const p of k.prototypes){p.g.dispose();p.mat.dispose();}}};
}
if(typeof window!=='undefined')window.forgeDotaStoneFrost=createStoneFrost;
