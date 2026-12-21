/* VASILISA_R11_HOST — shows the owner's R11 Model Lab (docs/vasilisa-r4-model-lab.html, unchanged)
   inside the studio viewport while the hero is 'vasilisa'. The lab renders; the studio drives it
   (clip, star, clock, dummy, distance, camera buttons); clip lengths come from the lab. The native R9 module, events and exports stay as they are; the R9 hit readout is hidden while R11 shows, because its timings differ. */
;(function installVasilisaR11Host(){
'use strict';
const H='vasilisa',SRC='./vasilisa-r4-model-lab.html?forgeRev=91a57b71c201becf43c3&v=r11-face1';
const CLIPS=['idle','walk','attack','cast','hit','stun','knock','jump','victory','death'];
const CSS='header,aside,.bar,.controls,#stat{display:none!important}'+
 'html,body{height:100%;overflow:hidden;background:transparent!important}'+
 'main{display:block!important;max-width:none!important;padding:0!important;height:100%}'+
 '.panel{border:0!important;border-radius:0!important;height:100%}#view{height:100%!important;background:#4a4d52!important}#loading{background:#4a4d52!important}';
let frame=null,last={},labLen=0;
const attacks=doc=>{const m=/\/\s*(\d+)/.exec(doc.querySelector('#variantBtn').textContent);return m?+m[1]:1};
const hidden=on=>{for(const s of ['#cv','#threecv','#trainingStatus']){const e=document.querySelector(s);if(e)e.style.visibility=on?'hidden':''}};
function mount(){
 const vp=document.getElementById('viewport');if(!vp)return;
 frame=document.createElement('iframe');frame.src=SRC;frame.title='Vasilisa R11';frame.setAttribute('data-vasilisa-r11','');
 frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block';
 vp.insertBefore(frame,vp.querySelector('.overlay'));last={};labLen=0;
}
function unmount(){if(frame){frame.remove();frame=null}labLen=0;hidden(false);document.body.classList.remove('forge-r11-active')}
function dist(){let d=1.85;try{d=trainingDistance()}catch(e){}return Math.min(5.6,Math.max(2.6,+d||4))}
// Studio-wide neutral grey stage: recolour the lab's scene background, fog and ground disc at runtime (the lab file stays unchanged).
function grey(lab){
 if(last.grey)return;const e=lab.heroes&&lab.heroes[1];let s=e&&(e.group||e.holder);while(s&&s.parent)s=s.parent;if(!s||!s.isScene)return;
 if(s.background&&s.background.isColor)s.background.set(0x4a4d52);if(s.fog&&s.fog.color)s.fog.color.set(0x4a4d52);
 for(const o of s.children){const g=o.geometry&&o.geometry.parameters;if(o.isMesh&&g&&g.radius===9&&o.material&&o.material.map){o.material.map=null;o.material.color.set(0x52565d);o.material.needsUpdate=true}}
 last.grey=true;
}
function sync(){
 const w=frame&&frame.contentWindow,doc=w&&w.document;
 if(!doc||!doc.head||!/model-lab/.test(doc.URL))return;
 if(!doc.getElementById('r11host')){const s=doc.createElement('style');s.id='r11host';s.textContent=CSS;doc.head.append(s);w.dispatchEvent(new w.Event('resize'))}
 const lab=w.__lab;if(!w.__ready||!lab)return;
 hidden(true);grey(lab);document.body.classList.add('forge-r11-active');
 const st=lab.st,c=CLIPS.includes(clip)?clip:'idle';
 if(st.mode!=='single'||st.star!==star){st.mode='single';st.star=star;lab.setVis()}
 if(last.clip!==c){last.clip=c;last.clock=undefined;lab.setClip(c)}
 // The studio clock drives the lab, so seek, frame step, replay and loop work; the lab never runs its own clock.
 if(c==='attack'&&last.clock!==undefined&&clock<last.clock-.05)st.variant=(st.variant+1)%attacks(doc);
 last.clock=clock;st.playing=false;
 // Looping clips (idle, walk, stun, victory) are never rewound by the studio, so the lab time wraps; nothing holds on the last frame.
 st.t=labLen>0&&['idle','walk','stun','victory'].includes(c)?Math.max(0,clock)%labLen:Math.max(0,clock);st.dummy=!!training.enabled;st.dist=dist();
 const cam=[state.yaw,state.pitch,state.zoom,auto].join();
 if(last.cam!==cam){last.cam=cam;st.spin=!!auto;if(!auto)st.az=state.yaw*Math.PI/180;st.el=Math.min(.9,Math.max(-.05,state.pitch*Math.PI/180));st.zoom=Math.min(2.6,Math.max(.6,state.zoom))}
 lab.syncUI();
 labLen=+doc.querySelector('#time').max||0;
 const n=document.getElementById('count');if(n&&n.textContent!=='R11 · Model Lab')n.textContent='R11 · Model Lab';
}
function tick(){
 try{if(id===H){if(!frame)mount();sync()}else if(frame)unmount()}catch(e){console.error('vasilisa R11 host',e)}
 requestAnimationFrame(tick);
}
// The studio's loop bridge blends R9 poses; R11 has none, so it would freeze on the last frame (pause between attacks).
const prevBridge=forgeBridge;forgeBridge=function(d){return id===H&&frame&&labLen>0?0:prevBridge(d)};
const prevDur=clipDuration;clipDuration=function(){return id===H&&frame&&labLen>0?labLen:prevDur()};
window.vasilisaR11Host={version:'R11-host',src:SRC,frame:()=>frame};
requestAnimationFrame(tick);
})();
