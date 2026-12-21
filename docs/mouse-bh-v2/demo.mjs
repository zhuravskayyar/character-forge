/** Optional deep link; the patch is active without URL flags. */
export default function install(){
 const q=new URLSearchParams(location.search);
 if(q.get('hero')!=='mouse'||q.get('qDemo')!=='1'&&!q.has('goldDemo'))return;
 const exp=performance.now()+8000;
 const run=()=>{
  if(id==='mouse'&&viewer&&window.mouseStrictUnderlords?.()){
   document.querySelector('#stars [data-star="3"]')?.click();
   training.enabled=true;training.preset='auto';state.yaw=43;state.pitch=17;auto=false;
   document.querySelector('#states [data-clip="cast"]')?.click();
   if(q.has('goldDemo')){
    const target=document.querySelector('#mouseBountyHp');
    if(target){target.value=q.get('goldDemo')==='attack'?'1':'250';target.dispatchEvent(new Event('change'));}
   }
  }else if(performance.now()<exp)setTimeout(run,38);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
}
