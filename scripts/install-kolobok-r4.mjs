/** Install the approved #1 Kolobok presentation in the public Forge runtime.
 * Scope every common rendering hook to this ability; snapshots stay immutable. */
const active="(window.koloPangoActive?.()&&clip==='cast')";
function change(value,from,to){
 if(value.includes(to))return value;
 if(value.split(from).length!==2)throw Error('Kolobok R4 install anchor: '+from.slice(0,90));
 return value.replace(from,to);
}
export function installKolobokR4(html,ui){
 html=html.replace(/<script[^>]+data-kolo-pango-r4><\/script>/g,'');
 const assets=['rules','shield-model','shield-crash-motion','shield-crash-vfx','public-demo'];
 const tags=assets.map(name=>`<script src="./kolo-pango-r4/${name}.js" data-kolo-pango-r4></script>`).join('');
 html=change(html,'</body>',tags+'</body>');
 html=change(html,"id==='kolobok'&&clip==='cast'&&hit&&elapsed>=0","id==='kolobok'&&clip==='cast'&&!window.koloPangoActive?.()&&hit&&elapsed>=0");
 html=change(html,"if(impact){let u=elapsed/.30;",`if(impact&&!${active}){let u=elapsed/.30;`);
 html=change(html,"function sceneParticles(){","function sceneParticles(){if("+active+")return trainingVisuals().concat(particles);");
 const line="clock<.40?'ЗГОРТАННЯ':clock<1.58?'ТАРАН':star>1&&clock<2.53?'РИКОШЕТ':'ВІДНОВЛЕННЯ'";
 const l=`window.koloPangoActive?.()?(clock<.12?'ПІДГОТОВКА':clock<.35?'ГРУПУВАННЯ В ПОВІТРІ':clock<.40?'СПУСК':clock<.53?'УДАР ОБ ЗЕМЛЮ':'СТІЙКА / ЗАХИСТ'):(${line})`;
 html=change(html,`?(${line}):id==='kolobok'&&clip==='attack'`,`?(${l}):id==='kolobok'&&clip==='attack'`);
 const fx="  if(id==='kolobok'&&window.koloLandingQA&&['attack','cast'].includes(clip)){";
 ui=change(ui,fx,`  if(${active}){if(backend!=='three')window.paintKoloPangoFallback?.(context);audit.count=commands.length;return commands;}\n${fx}`);
 const a="const rule=core.rules[id];";
 const r="const rule=window.koloPangoActive?.()?null:core.rules[id];";
 if(!ui.includes(r)){
  if(ui.split(a).length!==3)throw Error('Kolobok R4 passive label anchor');
  ui=ui.replaceAll(a,r);
 }
 const cam="   const p=koloPath(Math.min(clipDuration(),clock+.065));";
 ui=change(ui,cam,`   if(window.koloPangoActive?.()){\n    viewer.target=[-.09,1.78,training.enabled?.32:0];\n    viewer.dist=8.52*Math.max(1,1.08/aspect);\n    if(paused)viewer._forgeCamera=null;\n    return oldCamera(dt);\n   }\n${cam}`);
 return {html,ui};
}
