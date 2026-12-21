/**
 * Postprocess Forge's published studio assets, after install-studio-ui.mjs.
 * A deterministic release token keys mutable runtime files through local
 * script/style/import/fetch/reference URLs. Versioned downloads stay intact.
 */
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const token='forgeRev';
const generated='forge-revision.json';
const currentWasm='rust-core.wasm'; // emitted after installation by Pages CI
const runtimeSource=['rust-core/lib.rs','scripts/build-rust-core.sh'];
const assetExt=/\.(?:html?|m?js|css|json(?:\.gz)?|wasm|bin|glb|gltf|webp|avif|png|jpe?g|gif|svg|ico|ttf|woff2?|mp3|wav|ogg|mp4|webm|ktx2|wgsl|glsl|vert|frag)$/i;
const modifiable=/\.(?:html?|m?js|css)$/i;
const exactToken=/^[a-f0-9]{20}$/;
const bootstrapMarker=/\s*<!-- forge-build:start -->[\s\S]*?<!-- forge-build:end -->/g;
const stablePublic=new Set(['characters/index.html','characters/import-catalog.js','characters/import-catalog.css','characters/catalog.json']);
const skipDirs=new Set(['design','node_modules','.git']);
const allowedBare=/^(?:[\w][\w./-]*\.[\w.]+)(?=$|\?|#)/;
const relative=/^(?:\.{1,2}\/)+/;
const localURL=/^[\w./%+~@-]+(?:\?[^#\s]*?)?(?:#[^\s]*)?$/;
const anchoredTag=/(<(?:script\b[^>]*?\bsrc|link\b[^>]*?\bhref|(?:img|audio|video|source|iframe)\b[^>]*?\b(?:src|poster))\s*=\s*)(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi;
const literals=/(['"`])((?:(?!\1)[^\s'"\x60\\])+?)\1/g;
const cssUrls=/(\burl\(\s*)(?:"([^"\s]+)"|'([^'\s]+)'|([^'"\s()][^\s()]*))(\s*\))/gi;
const cssImports=/(@import\s+)(['"])([^'"\s]+)\2/gi;
const implicitJSURLs=/(\b(?:fetch|new\s+URL|new\s+(?:Shared)?Worker)\s*\(\s*|\.\s*(?:src|poster)\s*=\s*)(['"`])([^'"\x60\\\s]+)\2/g;
const externalLike=/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

function separate(s){
 const hashAt=s.indexOf('#'), before=hashAt<0?s:s.slice(0,hashAt), hash=hashAt<0?'':s.slice(hashAt);
 const q=before.indexOf('?');return {name:q<0?before:before.slice(0,q),params:q<0?[]:before.slice(q+1).split('&').filter(Boolean),hash};
}
function retoken(s,rev){
 const {name,params,hash}=separate(s), rest=params.filter(k=>k.split('=',1)[0]!==token);
 if(rev)rest.unshift(token+'='+rev);
 return name+(rest.length?'?'+rest.join('&'):'')+hash;
}
function candidate(s,source,paths,allowBare){
 if(!localURL.test(s)||externalLike.test(s))return false;
 const {name}=separate(s);
 if(!assetExt.test(name)||name.includes('\\')||name.startsWith('/'))return false;
 if(!(relative.test(name)||allowBare&&allowedBare.test(s)||name===currentWasm))return false;
 let decoded;
 try {decoded=decodeURIComponent(name);} catch{return false;}
 if(decoded.includes('\\')||decoded.startsWith('/'))return false;
 const local=path.posix.normalize(path.posix.join(path.posix.dirname(source),decoded));
 const root=path.posix.normalize(decoded);
 return paths.has(local)?local:relative.test(name)&&paths.has(root)?root:null;
}
function rewrite(content,source,paths,rev){
 const stamp=(raw,allowBare)=>{
  const dependency=candidate(raw,source,paths,allowBare);
  if(!dependency)return raw;
  return retoken(raw,typeof rev==='function'?rev(dependency):rev);
 };
 if(/\.html?$/i.test(source))content=content.replace(bootstrapMarker,'').replace(anchoredTag,(_,a,d,s,b)=>{
  const quote=d!==undefined?'"':s!==undefined?"'":'';
  return a+quote+stamp(d??s??b,true)+quote;
 });
 if(/\.(?:html?|m?js)$/i.test(source))content=content.replace(implicitJSURLs,(_,start,quote,raw)=>start+quote+stamp(raw,true)+quote);
 content=content.replace(literals,(_,quote,raw)=>quote+stamp(raw,false)+quote);
 if(/\.css$/i.test(source)){
  content=content.replace(cssUrls,(_,open,d,s,b,close)=>{
   const quote=d!==undefined?'"':s!==undefined?"'":'';
   return open+quote+stamp(d??s??b,true)+quote+close;
  });
  content=content.replace(cssImports,(_,start,quote,raw)=>start+quote+stamp(raw,true)+quote);
 }
 return content;
}

// Relative module imports, re-exports, model fetches and styles can form cycles.
// Condense the graph first, so an SCC shares a deterministic fingerprint and
// downstream updates invalidate just its importers, not unrelated characters.
function assetFingerprints(graph,content){
 const reverse=new Map([...graph.keys()].map(n=>[n,new Set()]));
 for(const [name,deps] of graph)for(const d of deps)reverse.get(d).add(name);
 const seen=new Set(),order=[];
 function ordered(node){
  if(seen.has(node))return;seen.add(node);
  for(const d of graph.get(node))ordered(d);
  order.push(node);
 }
 for(const name of graph.keys())ordered(name);
 const groups=[],membership=new Map();
 function collect(node,group){
  if(membership.has(node))return;
  membership.set(node,group);group.members.push(node);
  for(const d of reverse.get(node))collect(d,group);
 }
 while(order.length){
  const node=order.pop();if(membership.has(node))continue;
  const group={members:[],depends:new Set(),token:null};
  groups.push(group);collect(node,group);
 }
 for(const group of groups)for(const name of group.members)
  for(const d of graph.get(name)){const target=membership.get(d);if(target!==group)group.depends.add(target);}
 function fingerprint(group){
  if(group.token)return group.token;
  const hash=createHash('sha256');hash.update('forge-runtime-asset-v1\0');
  for(const name of group.members.sort()){
   const bytes=Buffer.from(content.get(name));hash.update(name+'\0'+bytes.byteLength+'\0').update(bytes).update('\0');
  }
  for(const rev of [...group.depends].map(fingerprint).sort())hash.update(rev+'\0');
  return group.token=hash.digest('hex').slice(0,20);
 }
 return new Map([...membership].map(([name,group])=>[name,fingerprint(group)]));
}

function bootstrap(revision){
 // This classic script is before all stylesheet/application scripts; the app waits
 // for the promise before constructing the first managed hero. Stable source
 // checkouts have no inline bootstrap and retain their normal offline workflow.
 return `
<!-- forge-build:start -->
<script data-forge-build>(function(){
 const revision=${JSON.stringify(revision)},root=new URL("./",document.baseURI);
 const valid=value=>typeof value==="string"&&/^[a-f0-9]{20}$/.test(value);
 const done=(status,expected=revision)=>{const r={status,revision,expected};document.documentElement.dataset.forgeRevisionState=status;return r;};
 window.forgeRelease=revision;
 window.forgeAssetURL=(asset)=>{const u=new URL(asset,root);if(u.origin===root.origin&&u.pathname.startsWith(root.pathname))if(!u.searchParams.has("forgeRev"))u.searchParams.set("forgeRev",revision);return u.href;};
 document.documentElement.dataset.forgeRevisionState="checking";
 window.forgeReleaseReady=(async()=>{
  if(!/^https?:$/.test(location.protocol)||typeof fetch!=="function")return done("offline");
  const marker=new URL("forge-revision.json",root), dest=new URL(location.href);
  marker.searchParams.set("_",Date.now().toString(36));
  const controller=typeof AbortController==="function"?new AbortController():null;
  let timeout;
  const guardKey="forge-release:"+root.pathname;
  try{
   const json=await Promise.race([
    new Promise((_,reject)=>{timeout=setTimeout(()=>{controller?.abort();reject(Error("revision timeout"));},1800);}),
    fetch(marker.href,{cache:"no-store",credentials:"same-origin",signal:controller?.signal}).then(r=>{if(!r.ok)throw Error("revision HTTP "+r.status);return r.json();})
   ]);
   if(!valid(json?.revision))return done("offline");
   const expected=json.revision;
   if(expected===revision){try{sessionStorage.removeItem(guardKey);}catch{}return done("ready");}
   if(dest.searchParams.get("forgeRev")===expected)return done("mismatch",expected);
   try{
    const previous=JSON.parse(sessionStorage.getItem(guardKey)||"null");
    if(previous&&Date.now()-previous.at<10000&&previous.path===dest.pathname)return done("mismatch",expected);
    sessionStorage.setItem(guardKey,JSON.stringify({at:Date.now(),path:dest.pathname}));
   }catch{}
   dest.searchParams.set("forgeRev",expected);
   location.replace(dest.href);
   return done("redirecting",expected);
  }catch{return done("offline");}
  finally{clearTimeout(timeout);}
 })();
})();</script>
<!-- forge-build:end -->`;
}

async function gather(root){
 const out=[];
 async function visit(abs,rel=''){
  for(const entry of await fs.readdir(abs,{withFileTypes:true})){
   const next=rel?rel+'/'+entry.name:entry.name;
   if(entry.isDirectory()){
    if(skipDirs.has(entry.name)||(next==='characters'))continue;
    await visit(path.join(abs,entry.name),next);
   }else if(entry.isFile()&&entry.name!==generated&&entry.name!==currentWasm&&assetExt.test(entry.name))out.push(next);
  }
 }
 await visit(root);
 return out.concat([...stablePublic].filter(p=>!out.includes(p))).sort();
}
async function optionalRead(p){try{return await fs.readFile(p);}catch(e){if(e.code!=='ENOENT')throw e;return undefined;}}
export async function stampStudioRevision({docs='docs',check=false}={}){
 const root=path.resolve(docs), files=await gather(root), records=new Map();
 for(const file of files){const raw=await optionalRead(path.join(root,file));if(raw)records.set(file,raw);}
 if(!records.has('index.html'))throw Error('Missing Forge studio index.html in '+root);
 const assets=new Set([...records.keys(),currentWasm]);
 const clean=new Map(),hash=createHash('sha256');hash.update('character-forge-content-v1\0');
 const add=(name,bytes)=>hash.update(name+'\0'+bytes.byteLength+'\0').update(bytes).update('\0');
 for(const [name,bytes] of records){
  const canonical=modifiable.test(name)?rewrite(bytes.toString('utf8'),name,assets,null):bytes;
  clean.set(name,canonical);add(name,Buffer.from(canonical));
 }
 const wasmHash=createHash('sha256');
 for(const src of runtimeSource){
  const b=await optionalRead(path.resolve(root,'..',src));
  if(b){add('@source/'+src,b);wasmHash.update(src+'\0'+b.byteLength+'\0').update(b);}
 }
 const graph=new Map([...assets].map(n=>[n,new Set()]));
 for(const [name,canonical] of clean)if(typeof canonical==='string'){
  rewrite(canonical,name,assets,dependency=>{graph.get(name).add(dependency);return null;});
 }
 clean.set(currentWasm,wasmHash.digest('hex'));
 const fileRevs=assetFingerprints(graph,clean);
 clean.delete(currentWasm);
 // Revisions change with the release's installed sources, not wall-clock or Git commit noise.
 add('@stamp/compiler',await fs.readFile(fileURLToPath(import.meta.url)));
 const revision=hash.digest('hex').slice(0,20);
 const manifest=JSON.stringify({format:'forge-runtime-revision-v1',revision},null,2)+'\n';
 let changed=0;
 const mismatch=[];
 const emit=async(name,expected,raw=records.get(name))=>{
  if(raw?.equals(Buffer.from(expected)))return;
  changed++;
  if(check)mismatch.push(name);
  else await fs.writeFile(path.join(root,name),expected);
 };
 for(const [name,canonical] of clean){
  if(typeof canonical!=='string')continue;
  let output=rewrite(canonical,name,assets,dependency=>fileRevs.get(dependency));
  if(name==='index.html'){
   if(!/<head(?:\s[^>]*)?>/i.test(output))throw Error('Forge index is missing its head element');
   // Keep the encoding declaration in the first 1,024 bytes (HTML's
   // sniffing limit). The release gate still precedes every app/style tag.
   const opening=/(<head(?:\s[^>]*)?>)(\s*<meta\s+charset\s*=\s*(?:"[^"]+"|'[^']+'|[^\s>]+)[^>]*>)?/i;
   output=output.replace(opening,(all)=>all+bootstrap(revision));
  }
  await emit(name,output);
 }
 await emit(generated,manifest,await optionalRead(path.join(root,generated)));
 if(mismatch.length)throw Error('Release '+revision+' not fully stamped: '+mismatch.join(', '));
 return {revision,files:records.size,changed};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const args=process.argv.slice(2), pos=args.findIndex(a=>a==='--docs');
 const {revision,files,changed}=await stampStudioRevision({docs:pos<0?'docs':args[pos+1],check:args.includes('--check')});
 console.log('FORGE_RUNTIME_REVISION',revision,'tracked',files,'rewritten',changed);
}
