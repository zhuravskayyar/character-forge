// Forge Magpie #15: anatomical contour/keel and anisodactyl feet.
// All vertices remain in the native IK rest frames; no pose, accessory or grip changes.
export function polishMagpieBody(rig){
 const {parts}=rig;
 if(parts.some(p=>p.n==='mb-chest-0'))return rig;
 const shellCol=new Set(['#24273c','#343951','#aaaeb6','#e8e2d9']);
 const owned=p=>(p.j==='Body'&&/^Body_\d+$/.test(p.n)&&+p.n.slice(5)<94&&shellCol.has(p.col))||/^Breast\d+_-?\d+$|^(Hip|Shin|Foot)[LR]$|^Toe[LR]-?[01]$/.test(p.j);
 const kept=parts.filter(p=>!owned(p));parts.splice(0,parts.length,...kept);
 let id=0;
 const box=(j,c,s,col,kind)=>parts.push({j,c,s,col,n:`mb-${kind}-${id++}`,st:[1,3],em:0});
 // Cross-sections widen at the ribcage, lean into the breast, then narrow
 // rearward to a defined pelvis. Three overlapping chambers form bevels,
 // not a rectangular front or a tiled shell full of coplanar faces.
 const rings=[
 // y, height, halfWidth, rear, breast, white half-width
 [-.485,.17,.190,-.190,.115,.065],[-.34,.15,.248,-.232,.177,.125],
 [-.20,.14,.290,-.258,.222,.175],[-.055,.15,.321,-.265,.267,.218],
 [.095,.15,.350,-.266,.295,.242],[.241,.145,.358,-.260,.294,.237],
 [.379,.137,.325,-.239,.271,.204],[.500,.106,.258,-.202,.235,.140],
 [.595,.093,.198,-.160,.176,.065]];
 for(let i=0;i<rings.length;i++){
  const [y,h,rx,bk,fr,hwhite]=rings[i];
  const ink=i<3?'#1e2b38':i<7?'#242f41':'#253143';
  box('Body',[0,y,(bk+fr)*.5],[rx*1.52,h+.003,fr-bk],ink,'chest');
  for(const s of [-1,1]){
   const z=(fr+bk)*.38;
   box('Body',[s*rx*.785,y,z],[rx*.30,h+.002,(fr-bk)*.82],i<3?'#202e3a':'#273445','chest');
   box('Body',[s*rx*.939,y,z-.009],[rx*.13,h,(fr-bk)*.53],i<3?'#23323d':'#2c3c4b','chest');
  }
  // Pied markings are part of the torso, not a floating, black outlined bib.
  if(i<6)box('Body',[0,y,fr-.009],[hwhite*2,h-.002,.027],i<2?'#aab8bc':i<4?'#d2d7d0':'#e0e0d5','vent');
 }
 for(let row=0;row<4;row++)for(let lane=-1;lane<=1;lane++){
  const j='Breast'+row+'_'+lane;
  const dx=-lane*(.009+.004*row);
  // Upper plume tips read as the irregular bottom of a dark gorget;
  // lower feathers are laid tight in shallow, staggered layers.
  const white=row===0?'#34414a':row===1?'#e1e2d7':row===2?'#d5d9d3':'#c6cfc9';
  const fringe=row===0?'#46525b':row===1?'#d8dfd8':row===2?'#c9d2cd':'#b5c3c2';
  const z=row===3?-.026:row===2?-.012:row===0?.003:0;
  const stagger=lane===0?-.029:0, w=.128-.006*row, h=.120+.005*row;
  box(j,[dx,-.032+stagger,z],[w,h,.043],white,'feather');
  box(j,[dx*.95,-.111+stagger,z+.005],[w*.73,.071,.036],white,'feather');
  box(j,[dx*.66,-.156+stagger,z+.009],[w*.39,.044,.024],fringe,'feather');
 }
 const dark='#394650',side='#4c575c',grip='#616b6b',nail='#929d98',tip='#586661';
 for(const key of ['L','R']){
  const s=key==='L'?-1:1,hip='Hip'+key,shin='Shin'+key,foot='Foot'+key;
  // Feather breeches approach the pelvis, then taper to the bare hock.
  for(const [x,y,z,w,h,d,c] of [
   [-.016,.132,-.010,.149,.158,.17,'#24323e'],[-.011,.027,-.004,.178,.14,.185,'#283543'],
   [.002,-.071,.002,.148,.085,.155,'#35424a'],[.009,-.139,.004,.107,.079,.119,'#32404a'],
   [.004,-.199,.007,.070,.075,.080,dark]]){
    box(hip,[s*x,y,z],[w,h,d],c,'thigh');
  }
  // Shallow stepped tibia with matte charcoal scales. Toe joints remain visible.
  for(const [y,z,w,h,d,col] of [
   [-.016,.002,.074,.065,.078,side],[-.083,.002,.067,.095,.073,dark],
   [-.167,.002,.056,.091,.063,dark],[-.218,.004,.061,.043,.071,side]]){
   box(shin,[0,y,z],[w,h,d],col,'shin');
  }
  for(const y of [-.045,-.104,-.159])box(shin,[0,y,.034],[.053,.011,.014],'#727a7c','scale');
  box(foot,[0,.005,.015],[.094,.073,.092],dark,'foot');
  box(foot,[0,-.013,.064],[.143,.047,.085],side,'pad');
  box(foot,[0,-.020,-.037],[.060,.046,.078],grip,'hallux');
  box(foot,[0,-.023,-.102],[.044,.039,.083],side,'hallux');
  box(foot,[0,-.032,-.151],[.030,.029,.045],nail,'hallux');
  box(foot,[0,-.048,-.165],[.019,.026,.026],tip,'hallux');
  for(let i=-1;i<=1;i++){
   const j='Toe'+key+i,l=i===0?1:i===s?.82:.87;
   for(const [x,y,z,w,h,d,col] of [
    [0,-.014,.028,.052,.043,.083,side],[.006,-.020,.088,.045,.040,.066,grip],
    [.012,-.023,.139,.034,.033,.061,side],[.014,-.027,.179,.027,.026,.044,nail],
    [.015,-.040,.202,.019,.032,.024,tip]]){
    box(j,[i*x,y,z*l],[w,h,d*l],col,'toe');
   }
  }
 }
 return rig;
}
