export default function install(){
 const profile=(family,deep,body,edge,scale,duration,roughness,metalness,glow,wet,stretch,grain)=>
  Object.freeze({family,deep,body,edge,scale,duration,roughness,metalness,glow,wet,stretch,grain});
 const profiles=Object.freeze({
  mouse:      profile('steel',    '#263342','#84b8bf','#fff0d6',.81,.165,.31,.89,.34,.05,1.62,.31),
 });
 window.forgeMouseAttackMaterials=Object.freeze({profiles,resolve:id=>profiles[id]});
}
