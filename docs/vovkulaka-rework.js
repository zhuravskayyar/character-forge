/* Existing #40 script entry. Enqueue the R25 native module while parsing so
 * both the normal Forge and the unchanged CHEES offline export wait for it.
 * Retaining this URL avoids shipping another directory/index or modifying
 * the checked-in host HTML. The path is fixed to our own asset. */
(function loadNativeVovkulaka25(){
 'use strict';
 if(document.readyState==='loading'&&document.currentScript){
  const moduleUrl=new URL('./vovkulaka-r25/native.js?forgeRev=bd9af39abb15efc4c88d&v=25.0.0',document.currentScript.src);
  if(moduleUrl.origin===location.origin)document.write('<script type="module" src="'+moduleUrl.href+'"><\/script>');
 }else{
  void import('./vovkulaka-r25/native.js?forgeRev=bd9af39abb15efc4c88d&v=25.0.0').catch(console.error);
 }
})();
