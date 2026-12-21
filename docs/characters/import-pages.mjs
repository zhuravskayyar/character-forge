import fs from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {fileURLToPath} from 'node:url';import path from 'node:path';import {createHash} from 'node:crypto';
const base='https://zhuravskayyar.github.io';
const [id,dest='assets/characters',where]=process.argv.slice(2);
const current=new Set(['kolobok','mouse','hare','frog','crayfish','goats']);
if(!id||!/^[a-z0-9_-]+$/.test(id))throw Error('Usage: node import-pages.mjs CHARACTER_ID [DESTINATION]');
if(!current.has(id))throw Error('Not available in the rebuilt character catalog: '+id);
const docs=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const get=async url=>{if(where==='--local'){if(!/^\/characters\/[a-zA-Z0-9_./-]+$/.test(url)||url.includes('..'))throw Error('Invalid local path');return fs.readFile(path.join(docs,url));}const u=new URL("/character-forge"+url,base);if(u.origin!==base)throw Error('Invalid origin');const r=await fetch(u,{redirect:'error'});if(!r.ok)throw Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer());};
const catalog=JSON.parse(await get('/characters/catalog.json'));const c=catalog.find(x=>x.id===id);if(!c)throw Error('Unknown character: '+id);
if(c.format!=='forge-model-package-v1'||!/^rebuild-[a-z0-9-]+$/.test(c.version)||c.manifest!='/characters/'+id+'/'+c.version+'/manifest.json')throw Error('Invalid manifest path');
const raw=await get(c.manifest),m=JSON.parse(raw);if(m.id!==id||m.version!==c.version||m.format!==c.format||!Array.isArray(m.files)||m.files.length<4||m.files.length>12||new Set(m.files.map(f=>f.path)).size!==m.files.length||![1,2,3].every(s=>m.files.some(f=>f.path===('star'+s+'.glb'))))throw Error('Manifest mismatch');
const parent=path.resolve(dest,id),target=path.join(parent,c.version);await fs.mkdir(parent,{recursive:true});
try{await fs.stat(target);throw Error('Version directory already exists: '+target);}catch(e){if(e.code!=='ENOENT')throw e;}
const temp=await fs.mkdtemp(path.join(parent,'.import-'));
try{for(const f of m.files){if(!/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9]+){1,2}$/.test(f.path))throw Error('Unsafe path');let b;if(f.transport){const t=f.transport;if(t.encoding!=='gzip'||t.path!==f.path+'.gz'||!Number.isSafeInteger(f.bytes)||f.bytes<1||f.bytes>120000000)throw Error('Invalid compression descriptor');const z=await get(c.manifest.replace('manifest.json',t.path));if(z.length!==t.bytes||createHash('sha256').update(z).digest('hex')!==t.sha256)throw Error('Checksum mismatch '+t.path);b=gunzipSync(z,{maxOutputLength:f.bytes});}else b=await get(c.manifest.replace('manifest.json',f.path));if(b.length!==f.bytes||createHash('sha256').update(b).digest('hex')!==f.sha256)throw Error('Checksum mismatch '+f.path);await fs.writeFile(path.join(temp,f.path),b,{flag:'wx'});}await fs.writeFile(path.join(temp,'manifest.json'),raw);await fs.rename(temp,target);console.log(target);}catch(e){await fs.rm(temp,{recursive:true,force:true});throw e;}
