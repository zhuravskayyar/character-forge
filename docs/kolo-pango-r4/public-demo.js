/** Optional direct demo on the public character card. Regular navigation is unchanged. */
;(() => {
 'use strict';
 const q=new URLSearchParams(location.search);
 if(q.get('hero')!=='kolobok'||q.get('qDemo')!=='1'||q.get('koloRules')==='legacy')return;
 const exp=performance.now()+8000;
 const run=()=>{
  if(id==='kolobok'&&viewer&&window.koloPangoActive?.()){
   training.enabled=true;
   training.preset='auto';
   state.yaw=-64;state.pitch=19;auto=false;
   document.querySelector('#states [data-clip="cast"]')?.click();
  }else if(performance.now()<exp)setTimeout(run,38);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
