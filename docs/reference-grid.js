/* Forge reference-grid v1. Source: CHEES / Underlords roster matrix, §3 (2026-12-21).
   Display metadata only: it never changes the stable hero id/no, price, mechanics or import.
   New hero not in the matrix? Set info[id].forgeReference={name:'...',status:'approved'|'candidate'}
   after assigning its stable id. A second approved claimant is surfaced for human review, never autowins. */
;(()=>{'use strict';
const data={"revision":"2026-12-21/1","refs":[[1,"Anti-Mage",[14]],[1,"Batrider",[7]],[1,"Bounty Hunter",[2]],[1,"Crystal Maiden",[26,42]],[1,"Drow Ranger",[16]],[1,"Enchantress",[12,20]],[1,"Lich",[15,23]],[1,"Phantom Assassin",[]],[1,"Slardar",[5]],[1,"Tusk",[]],[1,"Venomancer",[]],[1,"Magnus",[]],[1,"Dazzle",[64]],[1,"Shadow Demon",[8]],[1,"Snapfire",[13]],[1,"Vengeful Spirit",[]],[2,"Chaos Knight",[10,24]],[2,"Nature’s Prophet",[54,65]],[2,"Juggernaut",[]],[2,"Kunkka",[22]],[2,"Luna",[]],[2,"Queen of Pain",[18]],[2,"Windranger",[38,50]],[2,"Pudge",[46]],[2,"Legion Commander",[39]],[2,"Bristleback",[63]],[2,"Storm Spirit",[]],[2,"Earth Spirit",[33,41]],[2,"Meepo",[6,28]],[2,"Spirit Breaker",[25]],[3,"Abaddon",[29,44,53]],[3,"Alchemist",[]],[3,"Beastmaster",[]],[3,"Lycan",[]],[3,"Omniknight",[9]],[3,"Puck",[4]],[3,"Shadow Shaman",[36,49]],[3,"Slark",[19]],[3,"Terrorblade",[]],[3,"Treant Protector",[30,34]],[3,"Lifestealer",[40]],[3,"Ember Spirit",[]],[3,"Spectre",[]],[4,"Doom",[52,55]],[4,"Lina",[37,47]],[4,"Lone Druid",[]],[4,"Templar Assassin",[]],[4,"Tidehunter",[35,60,61]],[4,"Viper",[51]],[4,"Mirana",[11,45]],[4,"Sven",[32]],[4,"Void Spirit",[3]],[4,"Death Prophet",[27]],[4,"Pangolier",[1,43]],[4,"Rubick",[21]],[5,"Axe",[17,56]],[5,"Dragon Knight",[58]],[5,"Keeper of the Light",[31,48]],[5,"Medusa",[62]],[5,"Troll Warlord",[57]],[5,"Faceless Void",[]],[5,"Wraith King",[59]]],"candidates":[[1,"Колобок","kolobok","locked"],[2,"Мишка-шкряботушка","mouse","locked"],[3,"Зайчик-побігайчик","hare","plan"],[4,"Жабка-скрекотушка","frog","locked"],[5,"Рак-неборак","crayfish","plan"],[6,"Семеро козенят","goats","plan"],[7,"Солом'яний бичок","bull","plan"],[8,"Лисичка-сестричка","fox","matrix"],[9,"Сірко","sirko","matrix"],[10,"Цап і Баран","ramrider","matrix"],[11,"Івасик-Телесик","ivasyk","matrix"],[12,"Кривенька качечка","duckhealer","plan"],[13,"Червона Шапочка","masha","matrix"],[14,"Братик Іванко","","plan"],[15,"Сестриця Оленка","","plan"],[16,"Гуси-лебеді","","plan"],[17,"Коза-дереза","dereza","locked"],[18,"Пан Коцький","kotsky","plan"],[19,"Сірий Вовк","greywolf","matrix"],[20,"Мавка","mavka","matrix"],[21,"Лис Микита","mykyta","locked"],[22,"Ємеля","emelia","matrix"],[23,"Чарівна щука","pike","locked"],[24,"Іван-дурник","ivan","plan"],[25,"Сивка-Бурка","sivka","locked"],[26,"Снігуронька","snigur","locked"],[27,"Царівна Несміянна","nesmiyanna","matrix"],[28,"Двоє із суми","sumy_twins","plan"],[29,"Домовик","domovyk","matrix"],[30,"Срібне копитце","silverhoof","plan"],[31,"Коник-Горбоконик","humpback","matrix"],[32,"Іван-царевич","tsarevich","matrix"],[33,"Вернигора","vernyhora","plan"],[34,"Вернидуб","vernedub","locked"],[35,"Крутивус","krutivus","matrix"],[36,"Царівна-жаба","","conflict"],[37,"Василиса Прекрасна","vasilisa","plan"],[38,"Робін Гуд","robinHood","locked"],[39,"Кіт у чоботях","pussInBoots","locked"],[40,"Вовкулака","vovkulaka","plan"],[41,"Русалка","rusalka","plan"],[42,"Морозко","","plan"],[43,"Ведмідь-Іванко","","plan"],[44,"Добриня Микитич","","plan"],[45,"Альоша Попович","","plan"],[46,"Кирило Кожум'яка","","plan"],[47,"Жар-птиця","","plan"],[48,"Ох","okh","plan"],[49,"Баба-яга","","plan"],[50,"Соловей-Розбійник","","plan"],[51,"Тугарин Змій","","plan"],[52,"Лихо Однооке","","plan"],[53,"Залізний Вовк","","plan"],[54,"Лісовик","","plan"],[55,"Чорт","","plan"],[56,"Ілля Муромець","","plan"],[57,"Котигорошко","","plan"],[58,"Змій Горинич","zmey","plan"],[59,"Кощій Безсмертний","","plan"],[60,"Чудо-Юдо","","plan"],[61,"Морський цар","","plan"],[62,"Вій","","plan"],[63,"Їжачок-хитрячок","hedgehog","matrix"],[64,"Сорока-білобока","magpie","locked"],[65,"Курочка Ряба","ryaba","matrix"]]};
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘ʼ'`\u0301]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const refs=data.refs.map(([tier,name,nos],i)=>({tier,name,nos,index:i})),byRef=new Map(refs.map(r=>[norm(r.name),r]));
const byN=new Map(data.candidates.map(c=>[c[0],c])),byKey=new Map(data.candidates.filter(c=>c[2]).map(c=>[c[2],c])),byName=new Map(data.candidates.map(c=>[norm(c[1]),c])),nRef=new Map();for(const r of refs)for(const n of r.nos)nRef.set(n,r);
const conflict={rusalka:'Earth Spirit / Medusa',molfar:'Shadow Shaman / інше ім’я у матриці'};
let state={list:[],byId:new Map(),slots:[],stale:[]},stamp='';
const qa=(s,e=document)=>[...e.querySelectorAll(s)],byIdEl=s=>document.getElementById(s);
function make(entries){
 const groups=refs.map(()=>[]),list=[],lookup=new Map();
 for(const [id,d] of entries){
  // Match a stable id, or a proposed (ID-less) slot by exact normalized name only.
  const key=byKey.get(id),n=byName.get(norm(d.name)),candidate=key||(n&&(!n[2]||id===n[2])?n:undefined);
  const ov=d.forgeReference,provided=ov&&typeof ov.name==='string',r=provided?byRef.get(norm(ov.name)):candidate&&nRef.get(candidate[0]);
  const kind=provided?(ov.status==='approved'?'locked':'plan'):(candidate?.[3]||'missing');
  const issue=(!provided&&conflict[id])||(provided&&!r?'Немає такого активного архетипу':'');
  const row={id,d,n:candidate?.[0],r,kind,issue,linked:!!r&&!issue};list.push(row);lookup.set(id,row);
  if(r)groups[r.index].push(row);
 }
 const slots=refs.map((r,i)=>{
  const candidates=groups[i],claimants=candidates.filter(x=>x.kind==='locked'&&!x.issue);
  for(const x of candidates){
   if(x.issue)continue;
   if(claimants.length>1){x.issue='Дві затверджені відповідності';x.linked=false;}
   else if(claimants.length===1&&claimants[0]!==x){x.issue='Архетип уже закріплено за іншим героєм';x.linked=false;}
   else if(!claimants.length&&(r.nos.length>1||candidates.length>1)){x.issue='Декілька основних кандидатів';x.linked=false;}
  }
  const main=candidates.find(x=>x.linked);
  return {r,main,candidates,planned:r.nos.filter(n=>!candidates.some(c=>c.n===n)).map(n=>byN.get(n)[1])};
 });
 list.sort((a,b)=>(a.linked?a.r.index:999)-(b.linked?b.r.index:999)||(Number(a.d.no)||9999)-(Number(b.d.no)||9999)||a.id.localeCompare(b.id,'en'));
 state={list,byId:lookup,slots,stale:list.filter(x=>!x.linked)};return list.map(x=>[x.id,x.d]);
}
function refLabel(id){
 const x=state.byId.get(id);if(!x)return 'Уточнити';
 if(!x.linked)return 'Уточнити'+(x.r?' · '+x.r.name:'');
 return 'T'+x.r.tier+' · '+x.r.name+(x.kind==='plan'?' · пропозиція':'');
}
function hit(k,d,q){
 const x=state.byId.get(k),match=norm(q);return !match||[d.name,k,'№'+d.no,x?.r?.name,x?.issue].some(s=>s&&norm(s).includes(match));
}
function label(k,d){return '№'+(d.no??'—')+' '+d.name+' · '+refLabel(k)+' · '+d.price+' зол.';}
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el;}
function mount(){
 if(!byIdEl('catalog')||byIdEl('forgeReferenceDetails'))return;
 const control=node('details','frg');control.id='forgeReferenceDetails';
 const summ=node('summary','frg__summary','Сітка Underlords');summ.append(node('b','frg__count','62'));control.append(summ);
 const intro=node('p','frg__intro','Тир і черга за основним референсом. № героя та ціна Кузні не змінюються.');control.append(intro);
 const nav=node('div','frg__nav');nav.setAttribute('role','group');nav.setAttribute('aria-label','Тир у сітці Underlords');control.append(nav);
 const ul=node('ol','frg__list');ul.id='forgeReferenceSlots';control.append(ul);
 let active=1;control.dataset.tier='1';
 const repaint=()=>{
  const E=state.slots.filter(x=>x.r.tier===active);
  const rows=E.map(z=>{
   const row=node('li','frg__slot'),h=node('div','frg__name',z.r.name);row.dataset.ref=z.r.name;row.append(h);
   for(const c of z.candidates){
    const t=c.linked?(c.kind==='locked'?'':c.kind==='plan'?' · пропозиція':' · за матрицею'):' · уточнити';const b=node('button','frg__choose','№'+(c.d.no??'—')+' '+c.d.name+t);
    b.type='button';b.dataset.character=c.id;b.onclick=()=>{
     const main=byIdEl('catalog')?.querySelector('[data-id="'+CSS.escape(c.id)+'"]');if(main){main.click();}
     else if(window.forgePrivateSelect)window.forgePrivateSelect(c.id);else if(typeof forgeSelectHero==='function')forgeSelectHero(c.id);else if(typeof load==='function')load(c.id);
     if(!main && matchMedia('(max-width:900px)').matches)document.querySelector('.mobile-nav [data-tab="viewer"]')?.click();control.open=false;
    };row.append(b);
   }
   if(z.planned.length)row.append(node('small','frg__note','У плані: '+z.planned.join(', ')));
   if(!z.candidates.length&&!z.planned.length)row.append(node('small','frg__note','Без основного відповідника'));
   return row;
  });
  ul.replaceChildren(...rows);for(const b of qa('button',nav))b.setAttribute('aria-pressed',String(+b.dataset.tier===active));
 };
 for(const v of [1,2,3,4,5]){const b=node('button','frg__tier','T'+v);b.type='button';b.dataset.tier=v;b.onclick=()=>{active=v;control.dataset.tier=String(v);repaint()};nav.append(b);}
 control.addEventListener('toggle',()=>{if(control.open)repaint()});control._repaint=repaint;
 const q=byIdEl('search');q.before(control);const hint='Ім’я, № або архетип…';q.placeholder=hint;
 // Native studios installed asynchronously replace this one attribute after our menu mounts.
 new MutationObserver(()=>{if(q.placeholder!==hint)q.placeholder=hint}).observe(q,{attributes:true,attributeFilter:['placeholder']});
 const p=byIdEl('forgePrice');if(p)p.title='Ціна персонажа в Кузні, не тир референсу';
 const css=node('style');css.textContent=`
 .frg{margin:0 0 10px;border:1px solid var(--line,#444e55);border-radius:8px;background:var(--surface,#262d30);color:var(--ink,#e3edf2)}
 .frg__summary{cursor:pointer;padding:9px 10px;font-size:12px;font-weight:650;line-height:1.5}.frg__summary:focus-visible,.frg button:focus-visible{outline:2px solid #b1dbde;outline-offset:1px}
 .frg__count{float:right;margin-left:6px;color:var(--muted,#bbc8cb);font-size:11px}.frg__intro,.frg__note{font-size:11px;color:var(--muted,#bbc8cb);line-height:1.45}
 .frg__intro{margin:0 10px 8px}.frg__nav{display:flex;gap:4px;padding:0 8px;flex-wrap:wrap}
 .frg__tier{flex:1;min-width:28px;min-height:32px;font-size:11px;padding:2px 3px}.frg__tier[aria-pressed="true"]{color:var(--accent,#d7e6be);border-color:currentColor}
 .frg__list{margin:6px 6px 8px;padding:0;list-style:none;max-height:min(44vh,390px);overflow:auto;overscroll-behavior:contain}.frg__slot{padding:7px 4px;border-top:1px solid var(--line,#454a50)}
 .frg__name{font-weight:600;font-size:12px}.frg__note{display:block}.frg__choose{display:block;width:100%;margin:3px 0 0;text-align:left;white-space:normal;line-height:1.35;min-height:30px;font-size:12px;padding:4px 5px}
 .unit .frg__ref{display:block;margin-top:3px;color:var(--soft,#cfdfdf);font:500 10.5px/1.3 system-ui,sans-serif;overflow-wrap:anywhere}
 @media(max-width:900px){.frg__tier,.frg__choose,.frg__summary{min-height:44px}.frg__summary{display:list-item;padding:12px}.unit .frg__ref{font-size:12px}.frg__list{max-height:42dvh}}
 `;document.head.append(css);
}
function refresh(){const d=byIdEl('forgeReferenceDetails');if(!d?.open)return;
 const s=state.list.map(x=>[x.id,x.d.no,x.r?.index,x.kind,x.linked,x.d.name].join(':')).join('/');if(s!==stamp){stamp=s;d._repaint?.();}}
window.ForgeReferenceGrid=Object.freeze({version:'1.0.0',entries:make,refLabel,matches:hit,label,refresh,snapshot:()=>({
 order:state.list.map(x=>x.id),pending:state.stale.map(x=>[x.id,x.issue||'Без відповідника']),
 slots:state.slots.map(({r,main,planned})=>({index:r.index,tier:r.tier,ref:r.name,hero:main?.id||null,planned:[...planned]}))})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
