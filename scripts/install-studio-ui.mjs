import fs from 'node:fs/promises';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['scripts/fix-masha-pie.mjs'],{stdio:'inherit'});
const p='docs/index.html';let h=await fs.readFile(p,'utf8');
if(!h.includes('MASHA_POISON_VISIBLE_V10')||!h.includes('MASHA_PIE_VISIBILITY_V11'))throw Error('wrong studio base');
const old=/<link rel="stylesheet" href="\.\/studio-ui\.css(?:\?v=[^"]*)?" data-forge-ui>/g;
h=h.replace(old,'').replace(/<script src="\.\/studio-ui\.js(?:\?v=[^"]*)?" data-forge-ui><\/script>/g,'');
if(!h.includes('</head>')||!h.includes('</body>'))throw Error('HTML entrypoints missing');
h=h.replace('</head>','<link rel="stylesheet" href="./studio-ui.css?v=2" data-forge-ui></head>').replace('</body>','<script src="./studio-ui.js?v=5" data-forge-ui></script></body>');
// Native character-scoped VFX hook; safe no-op for other heroes and legacy snapshots.
if(!h.includes('MAGPIE_NATIVE_VFX_HOOK_V1')){
 const from="renderer.toneMappingExposure=id==='duckhealer'?.86:1.1;renderer.render(scene,camera);";
 if(h.split(from).length!==2)throw Error('Three.js render hook anchor mismatch');
 h=h.replace(from,"renderer.toneMappingExposure=id==='duckhealer'?.86:1.1;/* MAGPIE_NATIVE_VFX_HOOK_V1 */ window.magpieNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);");
}
await fs.writeFile(p,h);console.log('FORGE_STUDIO_UI_V2 installed');
