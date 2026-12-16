import fs from 'node:fs/promises';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['scripts/fix-masha-pie.mjs'],{stdio:'inherit'});
const p='docs/index.html';let h=await fs.readFile(p,'utf8');
if(!h.includes('MASHA_POISON_VISIBLE_V10')||!h.includes('MASHA_PIE_VISIBILITY_V11'))throw Error('wrong studio base');
const old=/<link rel="stylesheet" href="\.\/studio-ui\.css(?:\?v=[^"]*)?" data-forge-ui>/g;
h=h.replace(old,'').replace(/<script src="\.\/studio-ui\.js(?:\?v=[^"]*)?" data-forge-ui><\/script>/g,'').replace(/<script src="\.\/vovkulaka-rework\.js(?:\?v=[^"]*)?" data-vovkulaka-rework><\/script>/g,'');
if(!h.includes('</head>')||!h.includes('</body>'))throw Error('HTML entrypoints missing');
h=h.replace('</head>','<link rel="stylesheet" href="./studio-ui.css?v=2" data-forge-ui></head>').replace('</body>','<script src="./studio-ui.js?v=signature-fx-v2" data-forge-ui></script><script src="./vovkulaka-rework.js?v=bloodseeker-r3-1" data-vovkulaka-rework></script></body>');
// Native character-scoped VFX hook; safe no-op for other heroes and legacy snapshots.
if(!h.includes('MAGPIE_NATIVE_VFX_HOOK_V1')){
 const from="renderer.toneMappingExposure=id==='duckhealer'?.86:1.1;renderer.render(scene,camera);";
 if(h.split(from).length!==2)throw Error('Three.js render hook anchor mismatch');
 h=h.replace(from,"renderer.toneMappingExposure=id==='duckhealer'?.86:1.1;/* MAGPIE_NATIVE_VFX_HOOK_V1 */ window.magpieNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);");
}

// MAVKA_INSTANCED_V1: dense botanical meshes use the existing instance batch.
if(!h.includes('MAVKA_INSTANCED_V1')&&!h.includes('makeVoxelBatch')){
 const from="if(id==='ramrider'){items=[];ramBatch=makeRamBatch();}else items=viewer.parts.map";
 if(h.split(from).length!==2)throw Error('Mavka batching anchor mismatch');
 h=h.replace(from,"/* MAVKA_INSTANCED_V1 */ if(id==='ramrider'||id==='mavka'){items=[];ramBatch=makeRamBatch();}else items=viewer.parts.map");
 const glow="emissive:0xd9a054,emissiveIntensity:.42,roughness:.80";
 if(h.split(glow).length!==2)throw Error('Mavka glow anchor mismatch');
 h=h.replace(glow,"emissive:id==='mavka'?0x71ba45:0xd9a054,emissiveIntensity:id==='mavka'?.22:.42,roughness:.80");
 const stat="if(id==='ramrider')viewer._ramDrawStats=";
 if(h.split(stat).length!==2)throw Error('Mavka stats anchor mismatch');
 h=h.replace(stat,"if(id==='ramrider'||id==='mavka')viewer._ramDrawStats=");
}

h=h.replace(/<script src="\.\/kotsky-r31\.js(?:\?v=[^"]*)?"(?: data-kotsky-r31)?><\/script>/g,'');
h=h.replace('</body>','<script src="./kotsky-r31.js?v=3.1.1" data-kotsky-r31></script></body>');
h=h.replace(/<script src="\.\/vasilisa-r2\.js(?:\?v=[^"]*)?" data-vasilisa><\/script>/g,'');
h=h.replace('</body>','<script src="./vasilisa-r2.js?v=9.1.0" data-vasilisa></script></body>');
h=h.replace(/<script src="\.\/vasilisa-r11-host\.js(?:\?v=[^"]*)?" data-vasilisa-r11><\/script>/g,'');
h=h.replace('</body>','<script src="./vasilisa-r11-host.js?v=1.1.0" data-vasilisa-r11></script></body>');
await fs.writeFile(p,h);console.log('FORGE_STUDIO_UI_V2 installed');
