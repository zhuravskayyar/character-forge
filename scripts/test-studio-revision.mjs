import fs from 'node:fs/promises';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {stampStudioRevision} from './stamp-studio-revision.mjs';

const root=await mkdtemp(path.join(tmpdir(),'forge-rev-test-'));
const docs=path.join(root,'docs'),p=(name)=>path.join(docs,name);
async function put(name,data){await fs.mkdir(path.dirname(p(name)),{recursive:true});await fs.writeFile(p(name),data);}
async function get(name){return fs.readFile(p(name),'utf8');}
const mockSources={
 'index.html': '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="./studio-ui.css?v=3"></head><body><script src="https://cdn.example/three.js"></script><script type="module" src="./hero/index.js"></script><script src="./studio-ui.js?v=3"></script><a href="./characters/">Імпорт</a></body></html>',
 'studio-ui.js':"const a=new URL('rust-core.wasm?v=2',document.currentScript.src); fetch('./hero/new-form.json?v=old#shape'); const external='https://cdn.example/three.js'; const held='./not-locally-available.js'; fetch('hero/new-form.json');",
 'studio-ui.css':"body { background:url(art.webp); image:url('art.webp#mark'); }",
 'hero/index.js':"export {motion} from './nested/motion.mjs'; import('../studio-ui.js');",
 'unrelated/index.js':"import './piece.js'",
 'unrelated/piece.js':"export const z=42",
 'hero/nested/motion.mjs':"import {guard} from './guard.mjs'; export let motion='first';",
 'hero/nested/guard.mjs':"import {motion} from './motion.mjs'; export const guard=true",
 'hero/new-form.json': '{"v":1}',
 'art.webp':Buffer.from([16,43,63]),
 'characters/catalog.json':'[]',
 'characters/import-catalog.js':"fetch('./catalog.json')",
 'characters/index.html':'<!doctype html><html><head><script src="./import-catalog.js"></script></head></html>',
 'characters/mouse/legacy/manifest.json':'{"version":"legacy"}'
};
for(const [name,data] of Object.entries(mockSources))await put(name,data);
let first;
try{
 first=await stampStudioRevision({docs});
 assert.match(first.revision,/^[0-9a-f]{20}$/);
 assert.equal(JSON.parse(await get('forge-revision.json')).revision,first.revision);
 let h=await get('index.html');
 assert.match(h,/studio-ui\.css\?forgeRev=[a-f0-9]{20}&v=3/);
 assert.match(h,/hero\/index\.js\?forgeRev=[a-f0-9]{20}/);
 assert.match(h,/https:\/\/cdn\.example\/three\.js["']/);
 assert.match(h,/href="\.\/characters\//);
 assert.equal((h.match(/data-forge-build/g)||[]).length,1);
 assert.ok(h.indexOf('<meta charset=')<h.indexOf('data-forge-build')&&h.indexOf('data-forge-build')<h.indexOf('rel="stylesheet"'));
 assert.match(await get('hero/index.js'),/motion\.mjs\?forgeRev=[a-f0-9]{20}/);
 assert.match(await get('studio-ui.js'),/rust-core\.wasm\?forgeRev=.+&v=2/);
 assert.match(await get('studio-ui.js'),/new-form\.json\?forgeRev=.+&v=old#shape/);
 assert.match(await get('studio-ui.js'),/fetch\('hero\/new-form\.json\?forgeRev=/);
 assert.match(await get('studio-ui.js'),/'\.\/not-locally-available\.js'/);
 assert.match(await get('studio-ui.css'),/url\(art\.webp\?forgeRev=/);
 assert.match(await get('studio-ui.css'),/url\('art\.webp\?forgeRev=[a-f0-9]{20}#mark'\)/);
 assert.match(await get('characters/import-catalog.js'),/catalog\.json\?forgeRev=/);
 assert.equal(await get('characters/mouse/legacy/manifest.json'),mockSources['characters/mouse/legacy/manifest.json']);
 assert.equal((await stampStudioRevision({docs,check:true})).changed,0);
 const oldUnrelated=await get('unrelated/index.js'), oldGuard=await get('hero/nested/guard.mjs'), oldHero=await get('hero/index.js');
 await put('hero/nested/motion.mjs',"import {guard} from './guard.mjs'; export let motion='next';");
 await assert.rejects(stampStudioRevision({docs,check:true}),/not fully stamped/);
 const second=await stampStudioRevision({docs});
 assert.notEqual(second.revision,first.revision);
 assert.equal(await get('unrelated/index.js'),oldUnrelated);
 assert.notEqual(await get('hero/nested/guard.mjs'),oldGuard);
 assert.notEqual(await get('hero/index.js'),oldHero);
 assert.match(await get('index.html'),new RegExp(second.revision));
 assert.doesNotMatch(await get('index.html'),new RegExp(first.revision));
 assert.equal((await stampStudioRevision({docs,check:true})).changed,0);

 const script=(h)=>h.match(/<script data-forge-build>(.*?)<\/script>/s)[1];
 const run=async({html=h,remote=first.revision,href='https://x.github.io/character-forge/?hero=goats&rank=3#fx',store=new Map(),mode='ok'}={})=>{
  const redirects=[],requests=[],dataset={},exterior={AbortController,URL,location:{href,protocol:'https:',replace:s=>redirects.push(s)},
   document:{baseURI:href,documentElement:{dataset}},window:{},
   sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
   setTimeout,clearTimeout,fetch:async(url,params)=>{requests.push([url,params]);if(mode==='offline')throw Error('offline');return {ok:true,json:async()=>({revision:remote})};}};
  vm.runInNewContext(script(html),exterior);
  const state=await exterior.window.forgeReleaseReady;
  return {state,requests,redirects,dataset,url:exterior.window.forgeAssetURL};
 };
 let r=await run();
 assert.equal(r.state.status,'ready');
 assert.equal(r.dataset.forgeRevisionState,'ready');
 assert.equal(r.requests[0][1].cache,'no-store');
 assert.match(r.requests[0][0],/\/character-forge\/forge-revision\.json\?_=/);
 assert.equal(r.redirects.length,0);
 assert.equal(r.url('./hero/new-form.json?v=1'),`https://x.github.io/character-forge/hero/new-form.json?v=1&forgeRev=${first.revision}`);
 assert.equal(r.url('https://cdn.example/three.js'),'https://cdn.example/three.js');
 assert.equal(r.url('./hero/index.js?forgeRev=keep'), 'https://x.github.io/character-forge/hero/index.js?forgeRev=keep');
 r=await run({remote:second.revision});
 assert.equal(r.state.status,'redirecting');
 const dest=new URL(r.redirects[0]);
 assert.equal(dest.searchParams.get('hero'),'goats');
 assert.equal(dest.searchParams.get('rank'),'3');
 assert.equal(dest.hash,'#fx');
 assert.equal(dest.searchParams.get('forgeRev'),second.revision);
 r=await run({remote:second.revision,href:dest.href});
 assert.equal(r.state.status,'mismatch');
 assert.equal(r.redirects.length,0);
 const fresh=await get('index.html');
 r=await run({html:fresh,remote:second.revision,href:dest.href});
 assert.equal(r.state.status,'ready');
 assert.equal(r.state.revision,second.revision);
 r=await run({mode:'offline'});
 assert.equal(r.state.status,'offline');
 assert.equal(r.redirects.length,0);
 console.log('PASS content-token + idempotence + legacy isolation + stale HTML redirect preserving deep link + cached mismatch/ready/offline');
}finally{await fs.rm(root,{recursive:true,force:true});}
function serving(s){return s;}
