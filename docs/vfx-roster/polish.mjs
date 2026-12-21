/* VFX review — preserve the authored contact and movement, refine visible traces.
   The renderer still consumes the same depth-aware ribbon commands in Three
   and Canvas; this pass introduces no mesh primitives or spell game state. */
import early from './early.mjs?forgeRev=1604bd84893dfba4b596';
import village from './village.mjs?forgeRev=3c27ec598953e973f210';
import woods from './woods.mjs?forgeRev=3c81cfabe7c3fa989288';
import road from './road.mjs?forgeRev=90e9480aa853dec4cc7f';
import elite from './elite.mjs?forgeRev=211f9baed1198db23256';
import native from './native.mjs?forgeRev=21622c7d5862593565d8';
export const profiles=Object.freeze({...early,...village,...woods,...road,...elite,...native});
const TAU=Math.PI*2, clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)), valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const modes={
 sash:[2,1.10,0],leaf:[3,.82,1],wave:[1,1.42,2],sparks:[6,.74,3],ink:[2,1.23,4],feather:[4,1.03,5],
 prism:[5,1.02,6],root:[3,1.25,7],wind:[2,1.47,8],frost:[4,.89,9],thread:[3,.58,10],flare:[4,1.37,11]
};
function weight(o){return (o.a||0)*Math.min(.55,o.kind==='ribbon'?o.w||0:o.r||0)* (o.kind==='ribbon'?1.42:1)}
const floor=p=>[p[0],Math.max(.038,p[1]),p[2]];
const rgbaOK=c=>typeof c==='string'&&/^#[a-fA-F0-9]{6}$/.test(c);
function tune(c,style) {
 if(!style||style.palette.some(x=>!rgbaOK(x)))return c;
 if(c.kind==='ribbon'&&c.detail&&!c.signature&&!c.smoke&&c.parityV8===undefined&&c.pts?.length>=3&&valid(c.pts[0])){
  // Single long core, with a tighter edge instead of the prior broad glow wash.
  return {...c,w:clamp(c.w*style.width,.014,.39),a:clamp(c.a,0,1)};
 }
 return c;
}
function sample(path,u){
 const t=clamp(u,0,1)*(path.length-1),i=Math.min(path.length-2,Math.floor(t)),f=t-i;
 return path[i].map((x,j)=>x+(path[i+1][j]-x)*f);
}
function trace(base,style,t,rank,side,layer,small){
 const [freq,scale,mode]=modes[style.motif]??modes.thread;
 const path=base.pts,n=small?8:13;
 const power=clamp((base.w||.08)*style.width*scale,.035,.23)*(1+.12*(rank-1));
 const tail=layer===0?.04:layer===1?.12:.29;
 const end=layer===0?.98:layer===1?.89:.78;
 return Array.from({length:n},(_,i)=>{
  const u=i/(n-1),v=tail+(end-tail)*u, p=sample(path,v),next=sample(path,Math.min(1,v+.038)),last=sample(path,Math.max(0,v-.038));
  const dx=next[0]-last[0],dz=next[2]-last[2],m=Math.hypot(dx,dz)||1;
  const e=Math.sin(Math.PI*u)**.82,k=TAU*(u*freq*.47+t*.39)+layer*.65;
  const wiggle=mode===6||mode===9?Math.abs(Math.sin(k))*1.18-.43:mode===7?Math.sin(k)*Math.cos(k*.47):Math.sin(k);
  const scallop=(.37+(.22+layer*.245)*wiggle)*e*side*power;
  const yShift=power*e*(mode===2?.35+Math.sin(k)*.30:mode===5?.49*Math.sin(u*Math.PI*1.35):.13+.19*Math.cos(k));
  return floor([p[0]-dz/m*scallop,p[1]+yShift,p[2]+dx/m*scallop]);
 });
}
function petal(p,span,style,branch,t,small) {
 const [freq,scale,mode]=modes[style.motif]??modes.thread;
 const a=branch*2.399963+mode*.61+t*.38,n=small?6:9;
 return Array.from({length:n},(_,i)=>{
  const u=i/(n-1), x=Math.cos(a),z=Math.sin(a), sweep=Math.sin(Math.PI*u)*(mode===7?.21:.28+freq*.022)*span;
  const len=span*u*(.66+.21*(branch%3));
  return floor([p[0]+x*len-z*sweep,p[1]+u*(1-u)*span*(mode===2?.53:1.04),p[2]+z*len+x*sweep]);
 });
}
export function polish(context,input,budget){
 const p=profiles[context.id], raw=p?.[context.clip==='cast'?'cast':'attack'];
 if(!p||(p.native||p.preserve)||!raw||!['attack','cast'].includes(context.clip)||!input.length)return input;
 // Context remains immutable and only authored source frames can emit. Preserve
 // marked contact effects, passive palettes, target telegraphs and residue.
 const out=input.map(c=>tune(c,raw));
 const refs=out.filter(c=>c.a>.065&&!c.smoke&&c.kind==='ribbon'&&c.pts?.length>=3&&c.pts.every(valid))
   .sort((a,b)=>weight(b)-weight(a));
 const lead=refs[0];
 const point=!lead&&context.id!=='mavka'&&out.filter(c=>c.a>.08&&c.kind==='glow'&&!c.smoke&&valid(c.p)).sort((a,b)=>weight(b)-weight(a))[0];
 if(!lead&&!point)return out;
 // On a saturated clip, replace broad, low-opacity peripheral detail (never
 // event-marked FX), rather than exceeding the existing mobile/desktop budget.
 const cap=Math.min(context.small?2:4,raw.branch);
 const reserve=Math.max(0,cap-Math.max(0,budget-out.length));
 let left=reserve;
 for(let i=out.length-1;i>=0&&left>0;i--){
  const c=out[i];
  if(c!==lead&&c!==point&&c.kind==='ribbon'&&c.detail&&!c.smoke&&!c.signature&&c.parityV8===undefined&&c.a<.12){out.splice(i,1);left--;}
 }
 for(let b=0;b<cap&&out.length<budget;b++){
  const o=lead??point,a=clamp(o.a*(b===0?.68:.45)*(context.clip==='hit'?.75:1),.012,.79);
  const baseColor=raw.palette[b===0?2:b===1?1:0];
  const pts=lead?trace(lead,raw,context.t,context.star,(b%2)?-1:1,b,context.small)
    :petal(point.p,clamp(point.r*.77,.09,.55),raw,b,context.t,context.small);
  const w=lead?clamp(lead.w*(b===0?.39:.255),.014,.078):clamp(point.r*.13,.017,.079);
  out.push({kind:'ribbon',pts,w,col:baseColor,a,smoke:false,detail:true,rosterVfxR1:true});
 }
 return out;
}
if(typeof window!=='undefined')window.forgeRosterVfx=Object.freeze({profiles,polish,revision:'R1'});
