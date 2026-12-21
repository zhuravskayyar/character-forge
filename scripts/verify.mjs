import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const hash=b=>createHash('sha256').update(b).digest('hex');
const h=await fs.readFile('docs/index.html','utf8');if(!h.includes('MASHA_POISON_VISIBLE_V10'))throw Error('Missing V10');
let dir=await fs.mkdtemp(path.join(os.tmpdir(),'forge-check-'));
try{let i=0;for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)){const f=path.join(dir,++i+'.js');await fs.writeFile(f,m[1]);execFileSync(process.execPath,['--check',f],{stdio:'inherit'})}if(i<4)throw Error('Missing inline scripts')}finally{await fs.rm(dir,{recursive:true,force:true})}
await import('./materialize-exports.mjs');
await import('./verify-import-catalog.mjs');
console.log('PASS HTML syntax and V10 marker');

const {stampStudioRevision}=await import('./stamp-studio-revision.mjs');
await stampStudioRevision({check:true});
await import('./test-model-activation.mjs');
await import('./test-studio-revision.mjs');
