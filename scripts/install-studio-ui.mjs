import fs from 'node:fs/promises';import {execFileSync} from 'node:child_process';
import { stampStudioRevision } from './stamp-studio-revision.mjs';
import { installKolobokR4 } from './install-kolobok-r4.mjs';
execFileSync(process.execPath,['scripts/fix-masha-pie.mjs'],{stdio:'inherit'});
const p='docs/index.html';let h=await fs.readFile(p,'utf8');
if(!h.includes('MASHA_POISON_VISIBLE_V10')||!h.includes('MASHA_PIE_VISIBILITY_V11'))throw Error('wrong studio base');
const old=/<link rel="stylesheet" href="\.\/studio-ui\.css(?:\?[^"]*)?" data-forge-ui>/g;
h=h.replace(old,'').replace(/<script src="\.\/studio-ui\.js(?:\?[^"]*)?" data-forge-ui><\/script>/g,'').replace(/<script src="\.\/vovkulaka-rework\.js(?:\?[^"]*)?" data-vovkulaka-rework><\/script>/g,'');
if(!h.includes('</head>')||!h.includes('</body>'))throw Error('HTML entrypoints missing');
h=h.replace(/<script[^>]+(?:data-cray-modern|data-goats-modern)><\/script>/g,'');
h=h.replace('</head>','<link rel="stylesheet" href="./studio-ui.css?v=3" data-forge-ui></head>').replace('</body>','<script src="./studio-ui.js?v=kolobok-enamel-v2" data-forge-ui></script><script src="./cray-v22/runtime.js" data-cray-modern></script><script src="./goats-v3b/port-9949ff60.js" data-goats-modern></script><script src="./vovkulaka-rework.js?v=bloodseeker-r3-1" data-vovkulaka-rework></script></body>');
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

h=h.replace(/<script src="\.\/kotsky-r31\.js(?:\?[^"]*)?"(?: data-kotsky-r31)?><\/script>/g,'');
// The old R3.1 combat/pose installer must never override the approved V12.
h=h.replace(/<script src="\.\/vasilisa-r2\.js(?:\?[^"]*)?" data-vasilisa><\/script>/g,'');
h=h.replace('</body>','<script src="./vasilisa-r2.js?v=9.1.0" data-vasilisa></script></body>');
h=h.replace(/<script src="\.\/vasilisa-r11-host\.js(?:\?[^"]*)?" data-vasilisa-r11><\/script>/g,'');
h=h.replace('</body>','<script src="./vasilisa-r11-host.js?v=1.3.0" data-vasilisa-r11></script></body>');
// Puss V11 stays on the existing Forge canvas. Native FK + outline + exporter keep
// their normal path; only Cat body materials and the staged effect renderer change.
if(!h.includes('PUSS_V11_RENDER_HOOK')){
 const batch="if(ramBatch)drawRamBatch();else drawVoxelBatch();";
 if(h.split(batch).length!==2)throw Error('Puss V11 batch anchor mismatch');
 h=h.replace(batch,"if(ramBatch)drawRamBatch();else if(window.pussV11UseAtelier?.()){if(voxelBatch){voxelBatch.solid.count=0;voxelBatch.ghost.count=0}for(let o of items)if(o)o.visible=false;}else drawVoxelBatch();");
 const draw="window.magpieNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);";
 if(h.split(draw).length!==2)throw Error('Puss V11 draw anchor mismatch');
 h=h.replace(draw,"window.magpieNativeDraw?.(T,scene,camera,renderer);/* PUSS_V11_RENDER_HOOK */ window.pussV11NativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);");
}
if(!h.includes('PUSS_V11_FALLBACK_HOOK')){
 const from="viewer.props=orig.concat(sceneParticles().map(p=>({mesh:'box',s:p.scale||[p.s,p.s,p.s],mat:fxMat(p),col:mvHex(p.col),em:p.em??1})));";
 if(h.split(from).length!==2)throw Error('Puss V11 software prop anchor mismatch');
 h=h.replace(from,"/* PUSS_V11_FALLBACK_HOOK */ viewer.props=orig.concat(window.pussV11SoftwareProps?.()||sceneParticles().map(p=>({mesh:'box',s:p.scale||[p.s,p.s,p.s],mat:fxMat(p),col:mvHex(p.col),em:p.em??1})));");
}
h=h.replace(/<script(?: type="module")? src="\.\/puss-in-boots\.(?:mjs|js)(?:\?[^"]*)?" data-puss-in-boots><\/script>/g,'');
h=h.replace('</body>','<script type="module" src="./puss-in-boots.mjs?v=11.0.0" data-puss-in-boots></script></body>');
// Native V12 uses the existing scene, animation clock, upload/export and orbit controls.
h=h.replace(/<script type="module" src="\.\/kotsky-v12\.(?:mjs|js)(?:\?[^"]*)?" data-kotsky-v12><\/script>/g,'');
h=h.replace('else if(window.pussV11UseAtelier?.()){','else if(window.pussV11UseAtelier?.()||window.kotskyV12NativeBody?.()){');
h=h.replace('window.pussV11NativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);','window.pussV11NativeDraw?.(T,scene,camera,renderer);window.kotskyV12NativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);');
h=h.replace('</body>','<script type="module" src="./kotsky-v12.js?v=12.0.0" data-kotsky-v12></script></body>');
// Rusalka reuses the native Forge viewport, controls and scene lifetime.
h=h.replace(/<script type="module" src="\.\/rusalka\.js(?:\?[^"]*)?" data-rusalka-native><\/script>/g,'');
h=h.replace('||window.kotskyV12NativeBody?.()){','||window.kotskyV12NativeBody?.()||window.rusalkaNativeBody?.()){');
h=h.replace('window.kotskyV12NativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);','window.kotskyV12NativeDraw?.(T,scene,camera,renderer);window.rusalkaNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);');
h=h.replace('</body>','<script type="module" src="./rusalka.js?v=1.0.0" data-rusalka-native></script></body>');
// Replace existing catalog #15 in place. Keep native controls and the common fracture on death.
h=h.replace(/<script type="module" src="\.\/magpie-clean\.js(?:\?[^"]*)?" data-magpie-clean><\/script>/g,'');
h=h.replace('||window.rusalkaNativeBody?.()){','||window.rusalkaNativeBody?.()||window.magpieCleanNativeBody?.()){');
h=h.replace('window.rusalkaNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);','window.rusalkaNativeDraw?.(T,scene,camera,renderer);window.magpieCleanNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);');
h=h.replace('</body>','<script type="module" src="./magpie-clean.js?v=5.0.0" data-magpie-clean></script></body>');
// Robin Hood #38 is a native shared-scene module. Do not publish a separate Model Lab.
h=h.replace(/<script type="module" src="\.\/robin-hood\.js(?:\?[^"]*)?" data-robin-hood><\/script>/g,'');
if(!h.includes('ROBIN_HOOD_NATIVE_V1')){
 const body='||window.magpieCleanNativeBody?.()){',draw='window.magpieCleanNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);';
 if(h.split(body).length!==2||h.split(draw).length!==2)throw Error('Robin Hood native hook anchors mismatch');
 h=h.replace(body,'||window.magpieCleanNativeBody?.()||window.robinHoodNativeBody?.()){')
    .replace(draw,'window.magpieCleanNativeDraw?.(T,scene,camera,renderer);/* ROBIN_HOOD_NATIVE_V1 */ window.robinHoodNativeDraw?.(T,scene,camera,renderer);renderer.render(scene,camera);');
}
h=h.replace('</body>','<script type="module" src="./robin-hood.js?v=12.0.0" data-robin-hood></script></body>');
const studioPath='docs/studio-ui.js';
const kolo=installKolobokR4(h,await fs.readFile(studioPath,'utf8'));
await fs.writeFile(studioPath,kolo.ui);
await fs.writeFile(p,kolo.html);console.log('FORGE_STUDIO_UI_V2 installed');

const {revision}=await stampStudioRevision();
console.log('FORGE_RUNTIME_REVISION',revision);
