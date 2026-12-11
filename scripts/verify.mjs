import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const hash=b=>createHash('sha256').update(b).digest('hex');
const h=await fs.readFile('docs/index.html','utf8');if(!h.includes('MASHA_POISON_VISIBLE_V10'))throw Error('Missing V10');
let dir=await fs.mkdtemp(path.join(os.tmpdir(),'forge-check-'));
try{let i=0;for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)){const f=path.join(dir,++i+'.js');await fs.writeFile(f,m[1]);execFileSync(process.execPath,['--check',f],{stdio:'inherit'})}if(i<4)throw Error('Missing inline scripts')}finally{await fs.rm(dir,{recursive:true,force:true})}
const c=JSON.parse(await fs.readFile('docs/characters/catalog.json'));if(c.length!==15)throw Error('Expected 15 heroes');
let n=0;for(const x of c){const p='docs'+x.manifest,m=JSON.parse(await fs.readFile(p));for(const f of m.files){let b=await fs.readFile(path.join(path.dirname(p),f.path));if(hash(b)!==f.sha256||b.length!==f.bytes)throw Error('Asset checksum mismatch: '+f.path);n++}}
console.log('PASS 15 characters, '+n+' export files, HTML syntax and V10 marker');
