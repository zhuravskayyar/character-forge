import {huntVFXGLSL,huntVFXOpacity} from './combat-vfx-r24.js?forgeRev=19131085269d67633c62&v=r24-combat';
export const studioVFXGLSL=huntVFXGLSL.replace('vec4 robinPower(', 'vec4 combatVFX24(')+`
vec4 robinPower(vec3 rgb,vec3 p,vec3 n,float tag,float time,vec3 viewDir){
 if(tag<5.8)return combatVFX24(rgb,p,n,tag,time,viewDir);
 if(tag<6.8){
  float a=clamp((tag-6.04)/.68,0.,1.);
  float c=.5+.5*sin(p.z*23.4+p.x*18.2-p.y*29.3-time*2.7+.93*sin(p.x*39.4+p.z*29.8+time*3.1));
  float curls=.56+.44*smoothstep(.15,.80,c);
  return vec4(rgb*(.89+.14*c)+vec3(.029,.025,.048)*c,a*(.8+.2*sqrt(a))*curls);
 }
 if(tag<7.8){
  float a=clamp((tag-7.04)/.68,0.,1.);
  float grain=.53+.47*sin(p.x*68.7+p.y*31.4+p.z*51.41+1.6*sin(p.z*42.9-p.x*36.));
  float bank=.75+.25*smoothstep(.1,.77,grain);
  return vec4(rgb*(.82+.24*grain),a*bank);
 }
 float a=clamp((tag-8.04)/.68,0.,1.);
 float filament=.5+.5*sin(dot(p,vec3(19.2,-28.3,25.9))-time*16.+1.72*sin(p.z*44.+p.y*38.3-time*7.));
 return vec4(rgb*.87+vec3(.074,.05,.024)*smoothstep(.1,.82,filament),a*(.77+.23*filament));
}`;
const cap=x=>Math.max(0,Math.min(1,x)),S=(x,a,b)=>{const u=cap((x-a)/(b-a));return u*u*(3-2*u);};
export function studioVFXOpacity(tag,p,n,t,v){
 if(tag<5.8)return huntVFXOpacity(tag,p,n,t,v);
 const k=tag<6.8?6:tag<7.8?7:8,a=cap((tag-k-.04)/.68),[x,y,z]=p;
 if(k===6){
  const c=.5+.5*Math.sin(z*23.4+x*18.2-y*29.3-t*2.7+.93*Math.sin(x*39.4+z*29.8+t*3.1));
  return a*(.8+.2*Math.sqrt(a))*(.56+.44*S(c,.15,.80));
 }
 if(k===7){const g=.53+.47*Math.sin(x*68.7+y*31.4+z*51.41+1.6*Math.sin(z*42.9-x*36));return a*(.75+.25*S(g,.1,.77));}
 return a*(.77+.23*(.5+.5*Math.sin(19.2*x-28.3*y+25.9*z-t*16+1.72*Math.sin(z*44+y*38.3-t*7))));
}
