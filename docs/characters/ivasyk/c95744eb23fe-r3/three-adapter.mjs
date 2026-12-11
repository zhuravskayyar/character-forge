import {createCharacter} from './runtime.mjs';
// Pass the game's THREE namespace. All matrices and VFX are character-root local.
export function createThreeCharacter(THREE,id,model,metadata){
 const runtime=createCharacter(id,model,metadata), root=new THREE.Group(), geometry=new THREE.BoxGeometry(1,1,1);
 const groups=new Map(),tmp=new THREE.Matrix4(),local=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),v=new THREE.Vector3(),color=new THREE.Color();
 for(const part of model.parts){const key=part.col+'|'+part.em;if(!groups.has(key))groups.set(key,{parts:[]});groups.get(key).parts.push(part);}
 for(const g of groups.values()){const a=g.parts[0],material=new THREE.MeshStandardMaterial({color:a.col,emissive:a.col,emissiveIntensity:a.em||0,roughness:.8});g.mesh=new THREE.InstancedMesh(geometry,material,g.parts.length);g.mesh.frustumCulled=false;root.add(g.mesh);}
 const fxMat=new THREE.MeshBasicMaterial({color:0xffffff});let fx=null,capacity=0;
 function update(options){const s=runtime.sample(options),world=new Map(s.joints.map(j=>[j.name,new THREE.Matrix4().fromArray(j.matrix)]));
 for(const g of groups.values()){let i=0;for(const part of g.parts){if(part.st&&(s.star<part.st[0]||s.star>part.st[1]))continue;local.compose(p.fromArray(part.c),q.identity(),v.fromArray(part.s));tmp.multiplyMatrices(world.get(part.j),local);g.mesh.setMatrixAt(i++,tmp);}g.mesh.count=i;g.mesh.instanceMatrix.needsUpdate=true;}
 if(s.particles.length>capacity){if(fx){root.remove(fx);fx.dispose();}capacity=Math.max(128,2**Math.ceil(Math.log2(s.particles.length)));fx=new THREE.InstancedMesh(geometry,fxMat,capacity);fx.frustumCulled=false;root.add(fx);}
 if(fx){fx.count=s.particles.length;s.particles.forEach((f,i)=>{tmp.compose(p.fromArray(f.p),q.fromArray(f.rot||[0,0,0,1]),v.fromArray(f.scale));fx.setMatrixAt(i,tmp);fx.setColorAt(i,color.set(f.col));});fx.instanceMatrix.needsUpdate=true;if(fx.instanceColor)fx.instanceColor.needsUpdate=true;}
 return s;}
 function dispose(){for(const g of groups.values()){g.mesh.material.dispose();g.mesh.dispose();}if(fx)fx.dispose();fxMat.dispose();geometry.dispose();root.clear();}
 return {root,runtime,update,dispose};
}