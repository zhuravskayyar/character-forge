// Import the verified public production snapshot, not a live iframe or redirect.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
const origin='https://character-forge-rho-amber.vercel.app';
const hash=b=>createHash('sha256').update(b).digest('hex');
const root='docs';
async function get(p){const u=new URL(p,origin);if(u.origin!==origin)throw Error('Unexpected origin');for(let i=0;i<3;i++){try{const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer())}catch(e){if(i===2)throw e;await new Promise(r=>setTimeout(r,1500))}}}
async function put(p,b){if(!p.startsWith(root+'/')||p.split('/').includes('..'))throw Error('Unsafe path');await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,b)}
const html=await get('/?v=github-import'),cat=await get('/characters/catalog.json');
if(hash(html)!=='4e12fa0da4973ae4864c85cee1e447589bcfcca66a3fe3cfabab1d5b5ce55d6c'||hash(cat)!=='778541e0c4b78f0de86e90a23b2540365bdafee77845d482c5b54206acd40e9e')throw Error('Production changed since audited V9 snapshot; do not silently import a different version.');
const catalog=JSON.parse(cat);
if(catalog.length!==15)throw Error('Expected 15 heroes');
await put(root+'/index.html',html);
const patch=gunzipSync(Buffer.from((await fs.readFile('scripts/masha-v10.cjs.gz.b64','utf8')).trim(),'base64'));
await fs.writeFile('scripts/.masha-v10.tmp.cjs',patch);
try{execFileSync(process.execPath,['scripts/.masha-v10.tmp.cjs',root+'/index.html'],{stdio:'inherit'})}finally{await fs.rm('scripts/.masha-v10.tmp.cjs',{force:true})}
const studio=await fs.readFile(root+'/index.html','utf8');
if(!studio.includes('MASHA_POISON_VISIBLE_V10'))throw Error('Patch failed');
let files=0,bytes=0;
for(const c of catalog){
 if(!/^[a-z0-9_-]+$/.test(c.id)||!/^[a-z0-9_-]+$/.test(c.version)||c.manifest!==('/characters/'+c.id+'/'+c.version+'/manifest.json'))throw Error('Invalid catalog');
 const mb=await get(c.manifest),m=JSON.parse(mb);
 if(m.id!==c.id||m.version!==c.version)throw Error('Manifest mismatch');
 await put(root+c.manifest,mb);
 const prefix=c.manifest.slice(0,-'manifest.json'.length);
 // Keep every original published version unchanged and verify all files.
 await Promise.all(m.files.map(async f=>{
 if(!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(f.path))throw Error('Unsafe manifest path');
 const b=await get(prefix+f.path);
 if(hash(b)!==f.sha256||b.length!==f.bytes)throw Error('Hash mismatch '+c.id+'/'+f.path);
 await put(root+prefix+f.path,b);files++;bytes+=b.length;
 }));
 console.log('Verified',c.id,m.files.length,'files');
}
for(const f of ['CLAUDE.md','import.mjs','three-adapter.mjs'])await put(root+'/characters/'+f,await get('/characters/'+f));
// Keep the existing API importer available; add a portable static importer for Pages.
const imp=await fs.readFile(root+'/characters/import.mjs','utf8');
await put(root+'/characters/import-pages.mjs',imp.replace("const base='https://character-forge-rho-amber.vercel.app';","const base='https://zhuravskayyar.github.io';").replace('new URL(url,base)','new URL("/character-forge"+url,base)'));
await put(root+'/characters/catalog.json',cat);
await put(root+'/.nojekyll','');
await put(root+'/release.json',JSON.stringify({studio:'V10',source:'V9 production snapshot',heroes:catalog.length,verifiedExportFiles:files,exportBytes:bytes,exportVersion:'Original V9 exports; V10 is studio-only pending runtime export regeneration'},null,2)+'\n');
console.log('Imported',catalog.length,'heroes;',files,'verified assets;',bytes,'bytes. V10 studio.');
