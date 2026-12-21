import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
const releases=JSON.parse(await fs.readFile('docs/characters/catalog.json','utf8')), f=/^[a-z0-9-]+$/;
for(const r of releases){
 if(r.format!=='forge-model-package-v1'||!f.test(r.id)||!f.test(r.version)||r.manifest!==`/characters/${r.id}/${r.version}/manifest.json`)throw Error('Invalid active export');
 const dir=path.join('docs','characters',r.id,r.version), meta=JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8'));
 if(meta.version!==r.version||meta.id!==r.id)throw Error('Mismatched active export');
 for(const rank of [1,2,3]){
  const filename=`star${rank}.glb`, expected=meta.files.find(x=>x.path===filename);
  if(!expected||expected.bytes<20||expected.bytes>120_000_000)throw Error('Invalid GLB size');
  const t=expected.transport;
  if(t?.path!==filename+'.gz'||t.encoding!=='gzip')throw Error('Missing compressed GLB');
  const source=await fs.readFile(path.join(dir,t.path));
  if(source.length!==t.bytes||createHash('sha256').update(source).digest('hex')!==t.sha256)throw Error('Invalid compressed GLB');
  const model=gunzipSync(source,{maxOutputLength:expected.bytes});
  if(model.length!==expected.bytes||createHash('sha256').update(model).digest('hex')!==expected.sha256)throw Error('Generated GLB checksum mismatch: '+r.id+'/'+filename);
  await fs.writeFile(path.join(dir,filename),model);
 }
}
