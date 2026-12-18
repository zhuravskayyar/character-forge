/* An in-world oak practice stump; no HUD or synthetic hit decal. Geometry and
   deterministic recoil are shared by the GPU and software depth renderers. */
export function createOkhAttackTarget(T,scene){
 const group=new T.Group();group.name='Ох · дубовий пень для тренування';group.visible=false;scene.add(group);
 const plinth=new T.Group(),bend=new T.Group(),chips=new T.Group();
 const outward=[.6997,0,-.70609], facing=Math.atan2(outward[0],outward[2]), mid=[.771,0,1.207];
 bend.position.y=.23;group.add(plinth,bend,chips);
 const c=x=>new T.Color(x);
 const bark=[0x483027,0x56372b,0x654534,0x71503a,0x644436,0x825c40,0x583f30].map(c);
 const heart=[0x95623c,0xa47649,0xad7e4c,0xbe925b,0x755137,0xceb178].map(c);
 const moss=[0x53603b,0x6a7645,0x3e4d32,0x838752].map(c);
 const iron=[0x484441,0x696051,0x76715d,0x988466].map(c);
 const mulch=[0x332c26,0x43332a,0x574130,0x63513b].map(c);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:.02});
 const max=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=max(t);return t*t*(3-2*t)};
 const TAU=Math.PI*2;
 function writer(){
  const p=[],n=[],rgb=[];
  function tri(a,b,d,col,aim){
   let u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   if(aim && nn[0]*aim[0]+nn[1]*aim[1]+nn[2]*aim[2]<0){[b,d]=[d,b];nn=nn.map(x=>-x);}
   let l=Math.hypot(...nn);if(l<1e-10)return;
   for(let q of [a,b,d]){p.push(...q);n.push(...nn.map(x=>x/l));rgb.push(col.r,col.g,col.b);}
  }
  function quad(a,b,d,e,col,aim){tri(a,b,d,col,aim);tri(a,d,e,col,aim);}
  function block(x,y,z,w,h,d,col){
   const a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y-h/2,z-d/2],c=[x+w/2,y+h/2,z-d/2],e=[x-w/2,y+h/2,z-d/2];
   const f=[x-w/2,y-h/2,z+d/2],g=[x+w/2,y-h/2,z+d/2],j=[x+w/2,y+h/2,z+d/2],k=[x-w/2,y+h/2,z+d/2];
   function q(v,w,x,y,s,ns){quad(v,w,x,y,col.clone().multiplyScalar(s),ns)}
   q(a,e,c,b,.79,[0,0,-1]);q(f,g,j,k,1,[0,0,1]);q(a,b,g,f,.68,[0,-1,0]);q(c,e,k,j,1.08,[0,1,0]);q(b,c,j,g,.94,[1,0,0]);q(a,f,k,e,.86,[-1,0,0]);
  }
  function finish(name){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeBoundingSphere();let m=new T.Mesh(geo,mat);m.name=name;return m;}
  return {tri,quad,block,finish};
 }
 const stem=writer(),root=writer(),inlay=writer(),hardware=writer();
 const N=32,angles=Array.from({length:N},(_,i)=>(i+.5)*TAU/N);
 const rings=[
  [0,.28,.270],[.19,.264,.245],[.40,.277,.240],[.67,.285,.250],
  [.88,.266,.253],[1.08,.292,.257],[1.26,.275,.251],[1.40,.291,.239],[1.47,.257,.230]
 ];
 function contour(a,y,rx,rz,i,g){
  let q=.93+.079*Math.cos(i*2.88)+.061*Math.sin(i*1.93+g*.39),xx=Math.cos(a),zz=Math.sin(a);
  return [xx*rx*q+.019*Math.sin(y*5.2),y+.008*Math.sin(i*3.47+g*.81),Math.max(-.249,zz*rz*q)];
 }
 const rr=rings.map(([y,rx,rz],g)=>angles.map((a,i)=>contour(a,y,rx,rz,i,g)));
 for(let j=0;j<rr.length-1;j++)for(let i=0;i<N;i++){const k=(i+1)%N,aa=rr[j],bb=rr[j+1],a=angles[i]+TAU/N*.5;
  stem.quad(aa[i],aa[k],bb[k],bb[i],bark[(i*11+(j%3===0?j:0))%bark.length],[Math.cos(a),0,Math.sin(a)]);
  if(i%3===0 && j>0 && j<7){
   const normal=[Math.cos(a),0,Math.sin(a)],d=.008+.010*Math.sin(i*2+j*4)**2,w=.020+.014*Math.sin(i+j*3)**2;
   let y0=aa[i][1]+.016,y1=bb[i][1]-.015,xx=(aa[i][0]+bb[i][0])*.5,zz=(aa[i][2]+bb[i][2])*.5;
   let x=xx+d*normal[0],z=zz+d*normal[2],dx=w*Math.sin(a),dz=-w*Math.cos(a);
   stem.quad([x-dx,y0,z-dz],[x+dx,y0+.018,z+dz],[x+dx*.42,y1,z+dz*.42],[x-dx*.52,y1-.028,z-dz*.52],bark[(i+j*3+4)%bark.length],normal);
  }
 }
 const top=rr.at(-1),radial=(arr,s)=>arr.map(([x,y,z],i)=>{
  const wedge=.142*Math.max(0,1-Math.abs(x)/.11)*Math.max(0,(-z-.125)/.115)*Math.sin(Math.PI*s)**.56;
  return [x*s,y+.002+Math.cos(i*3.14)*.001-wedge,z*s];
 });
 for(const [outer,inner,k] of [[1,.83,4],[.83,.77,2],[.77,.57,3],[.57,.51,0],[.51,.30,2],[.30,.24,1],[.24,0,5]]){
  const aa=radial(top,outer),bb=radial(top,inner);
  for(let i=0;i<N;i++){let j=(i+1)%N;inlay.quad(aa[i],aa[j],bb[j],bb[i],heart[k].clone().multiplyScalar(.92+.12*Math.sin(i*1.17)**2),[0,1,0]);}
 }
 // Jagged splits running down the knot, iron band and square peg heads.
 for(let i=0;i<N;i++){const a=angles[i],b=angles[(i+1)%N],cone=k=>[[Math.cos(k)*.290,.25,Math.sin(k)*.266],[Math.cos(k)*.287,.336,Math.sin(k)*.262]];const [al,ah]=cone(a),[bl,bh]=cone(b);
  hardware.quad(al,bl,bh,ah,iron[i%iron.length],[Math.cos(a),0,Math.sin(a)]);
  if(i%4===0)hardware.block(Math.cos(a)*.294,.296,Math.sin(a)*.272,.031,.029,.03,iron[3]);
 }
 for(let i=0;i<7;i++){
  const a=i/7*TAU+.23,vx=Math.cos(a),vz=Math.sin(a),tx=-vz,tz=vx,ext=.44+.10*Math.sin(i*9.1)**2;
  const r=[[.14,.28,.096],[.28,.19,.107],[.38,.096,.073],[ext,.028,.018]];
  const strip=r.map(([radius,y,w],j)=>[-1,1].map(side=>[vx*radius+tx*(w*side+.014*Math.sin(j+i*2)),y,vz*radius+tz*(w*side+.014*Math.sin(j+i*2))]));
  for(let j=0;j<strip.length-1;j++){let [l,h]=strip[j],[m,n]=strip[j+1];root.quad(l,h,n,m,bark[(i+j+3)%bark.length],[0,1,0]);root.quad(l,m,[m[0],.012,m[2]],[l[0],.012,l[2]],bark[i%bark.length],[tx,0,tz]);root.quad(n,h,[h[0],.012,h[2]],[n[0],.012,n[2]],mulch[i%mulch.length],[-tx,0,-tz]);}
  const rx=vx*ext*.76,rz=vz*ext*.78;
  root.block(rx,.041,rz,.024+.012*(i%3),.038,.052,moss[i%moss.length]);root.block(rx+.029*Math.sin(i*4),.033,rz-.034,.023,.025,.02,moss[(i+1)%4]);
 }
 // A visible vertical scar on the target's facing side, not a bullseye label.
 for(let i=0;i<9;i++){
  const a=-Math.PI*.50+(i-4)*.078,y=.44+i*.081,x=Math.cos(a)*.249,z=Math.sin(a)*.251;inlay.block(x,y,z,.030+.012*(i%3),.052,.018,heart[(i+2)%heart.length]);
 }
 plinth.add(root.finish('low wood roots on floor'));
 bend.add(stem.finish('layered bark'),hardware.finish('iron reinforcement'),inlay.finish('knot and age rings'));bend.scale.y=.804;
 const splinters=Array.from({length:16},(_,i)=>{
  let w=writer(),t=.022+.012*(i%5),y=.034+.011*(i%4),z=.025+.008*(i%3),col=i%4===0?c(0xe4bd85):i%3===0?heart[i%heart.length]:bark[i%bark.length];
  const p=[t*.72,y*.82,z*.22],a=[-t,-y*.26,-z],b=[t*.67,-y*.30,-z*.72],d=[t*.35,-y*.58,z*.71],e=[-t*.57,-y*.38,z*.43];
  for(const [j,s] of [[a,b,p],[b,d,p],[d,e,p],[e,a,p],[a,e,d],[a,d,b]].entries())w.tri(...s,j===1||j===3?col.clone().lerp(heart[5],.26):col);
  let o=w.finish('torn bark fragment');chips.add(o);return o;
 });
 const F=new T.Vector3(),axis=new T.Vector3(),upAxis=new T.Vector3(0,1,0);
 function update(_time,state={}){
  group.visible=state.clip==='attack';
  if(!group.visible)return null;
  let hit=state.strike||{}, p=Array.isArray(hit.point)?hit.point:[.67,1.26,1.5],dir=Array.isArray(hit.direction)?hit.direction:[.66,.08,.75];
  group.position.set(...mid);group.rotation.y=facing;
  // Expose the inner bark face at the strike point while remaining a planted,
  // full-volume stump. Push the timber only after the actual contact instant.
  let phase=Number(state.phase)||0,contactPhase=hit.phase??state.impact??.615,age=(phase-contactPhase)*(state.duration||1.84);
  const a=Math.max(0,age-.016),heavy=Math.abs(dir[1])>.8;
  const recoil=a>0?(heavy?.39:.43)*Math.exp(-a*5.25)*Math.sin(Math.min(a,.59)*26.0)*(1-ease((a-.34)/.19)):0;
  const squash=a>0&&heavy?.158*ease(a/.046)*(1-ease((a-.049)/.142)):0;
  F.set(dir[0]??outward[0],0,dir[2]??outward[2]);if(heavy||F.lengthSq()<.012)F.set(outward[0],0,outward[2]);F.x+=.26;F.normalize().applyAxisAngle(upAxis,-facing);
  axis.set(F.z,0,-F.x);bend.quaternion.setFromAxisAngle(axis,recoil);bend.position.set(0,.23-(heavy?.14:.025)*Math.abs(recoil),0);bend.scale.set(1+.26*squash,.804*(1-squash),1+.15*squash);
  const ty=Math.max(.56,Math.min(1.48,p[1])), dx=p[0]-mid[0],dz=p[2]-mid[2],sx=dx*Math.cos(facing)-dz*Math.sin(facing),sz=dx*Math.sin(facing)+dz*Math.cos(facing);
  chips.visible=age>.014&&age<.56;
  for(let i=0;i<splinters.length;i++){
   const o=splinters[i],delay=.010+(i%6)*.008,tt=age-delay,death=.35+.038*(i%6);o.visible=chips.visible&&tt>0&&tt<death;if(!o.visible)continue;
   const s=(i%2===0?-1:1),spread=s*(.47+(i*7%13)*.116),forward=.48+(i*3%13)*.096,up=.35+(i*9%14)*.12;
   o.position.set(sx+F.x*tt*forward+F.z*tt*spread,Math.max(.015,ty+up*tt-6.1*tt*tt),sz+F.z*tt*forward-F.x*tt*spread);
   o.rotation.set(i*.51+tt*(2.5+i%6),i*.91-tt*(2+i%4),i*.22+tt*(1.9+i%3));o.scale.setScalar(1-ease((tt-death*.70)/(death*.30)));
  }
  const point=[p[0],ty,p[2]],direction=[dir[0]??outward[0],dir[1]??0,dir[2]??outward[2]];
  return {point,direction,age,contact:age>=0&&age<.018,angle:recoil,position:[group.position.x,0,group.position.z]};
 }
 update.group=group;
 return update;
}
