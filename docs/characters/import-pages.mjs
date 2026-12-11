import fs from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';
const base='https://zhuravskayyar.github.io';
const [id,dest='assets/characters']=process.argv.slice(2);
if(!id||!/^[a-z0-9_-]+$/.test(id))throw Error('Usage: node import.mjs CHARACTER_ID [DESTINATION]');
const get=async url=>{const u=new URL("/character-forge"+url,base);if(u.origin!==base)throw Error('Invalid origin');const r=await fetch(u,{redirect:'error'});if(!r.ok)throw Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer());};
const catalog=JSON.parse(await get('/characters/catalog.json'));const c=catalog.find(x=>x.id===id);if(!c)throw Error('Unknown character: '+id);
if(!/^[a-z0-9_-]+$/.test(c.version)||c.manifest!='/characters/'+id+'/'+c.version+'/manifest.json')throw Error('Invalid manifest path');
const raw=await get(c.manifest),m=JSON.parse(raw);if(m.id!==id||m.version!==c.version)throw Error('Manifest mismatch');
const parent=path.resolve(dest,id),target=path.join(parent,c.version);await fs.mkdir(parent,{recursive:true});
try{await fs.stat(target);throw Error('Version directory already exists: '+target);}catch(e){if(e.code!=='ENOENT')throw e;}
const temp=await fs.mkdtemp(path.join(parent,'.import-'));
try{for(const f of m.files){if(!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(f.path))throw Error('Unsafe path');const b=await get(c.manifest.replace('manifest.json',f.path));if(b.length!==f.bytes||createHash('sha256').update(b).digest('hex')!==f.sha256)throw Error('Checksum mismatch '+f.path);await fs.writeFile(path.join(temp,f.path),b,{flag:'wx'});}await fs.writeFile(path.join(temp,'manifest.json'),raw);await fs.rename(temp,target);console.log(target);}catch(e){await fs.rm(temp,{recursive:true,force:true});throw e;}
