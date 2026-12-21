import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const expected=['kolobok','mouse','hare','frog','crayfish','goats'];
const root=path.resolve('docs/characters');
const catalog=JSON.parse(await fs.readFile(path.join(root,'catalog.json')));
if(catalog.length!==expected.length)throw Error('Expected only the six rebuilt heroes');
let files=0,bytes=0;
for(const [i,x] of catalog.entries()){
 if(x.id!==expected[i]||x.no!==i+1||x.format!=='forge-model-package-v1'||!/^rebuild-[a-z0-9-]+$/.test(x.version)||x.manifest!==`/characters/${x.id}/${x.version}/manifest.json`)throw Error('Bad current release '+x.id);
 const dir=path.join(root,x.id,x.version),m=JSON.parse(await fs.readFile(path.join(dir,'manifest.json')));
 if(m.id!==x.id||m.version!==x.version||m.format!==x.format||m.no!==x.no||m.name!==x.name)throw Error('Manifest identity mismatch '+x.id);
 if(![1,2,3].every(s=>m.files.some(f=>f.path==='star'+s+'.glb'))||!m.files.some(f=>f.path==='model.json.gz')||!m.sourceRevision||m.godot?.status!=='geometry-verified')throw Error('Incomplete export '+x.id);
 const seen=new Set();
 for(const f of m.files){
  if(!/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9]+){1,2}$/.test(f.path)||seen.has(f.path))throw Error('Unsafe or duplicate file '+f.path);
  seen.add(f.path);const b=await fs.readFile(path.join(dir,f.path));
  if(b.length!==f.bytes||createHash('sha256').update(b).digest('hex')!==f.sha256)throw Error('Checksum mismatch '+x.id+'/'+f.path);
  if(f.path.endsWith('.glb')){
   if(b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length)throw Error('Invalid GLB '+x.id+'/'+f.path);
   const asset=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
   if(!asset.meshes?.length||!asset.nodes?.length)throw Error('GLB contains no model '+x.id+'/'+f.path);
  }
  files++;bytes+=b.length;
 }
}
const release=JSON.parse(await fs.readFile('docs/release.json','utf8'));
if(release.heroes!==catalog.length||release.verifiedExportFiles!==files||release.exportBytes!==bytes)throw Error('Release summary mismatch');
console.log(`PASS: ${catalog.length} modern models, ${files} checksum-checked files, ${bytes} bytes`);
