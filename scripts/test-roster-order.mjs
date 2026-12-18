import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const html=await readFile(new URL('../docs/index.html',import.meta.url),'utf8');
const source=html.slice(html.indexOf('// FORGE_ROSTER_ORDER_V1'),html.indexOf('function renderInfo()'));
assert.ok(source.includes('function renderCatalog()'));
const info={dragon:{no:58,name:'Змій Горинич',price:5},twins:{no:'TBD',name:'Двоє із суми',price:4},fox:{no:10,name:'Лисичка-сестричка',price:2},kolobok:{no:1,name:'Колобок',price:1},ram:{no:10,name:'Цап та Баран',price:2}};
const mobile={options:[],value:'fox',replaceChildren(...nodes){this.options=nodes;this.value=nodes[0]?.value??'';}},catalog={innerHTML:''},search={value:''};
const ctx=vm.createContext({info,id:'fox',document:{createElement:()=>({})},$:s=>({'#search':search,'#catalog':catalog,'#mobilePick':mobile})[s],$$:()=>[],load:()=>{}});
vm.runInContext(source,ctx);
const render=()=>vm.runInContext('renderCatalog()',ctx);
const desktop=()=>Array.from(catalog.innerHTML.matchAll(/data-id="([^"]+)"/g),m=>m[1]);
const phone=()=>mobile.options.map(o=>o.value);
render();assert.deepEqual(desktop(),['kolobok','fox','ram','dragon','twins']);assert.deepEqual(phone(),desktop());assert.equal(mobile.value,'fox');assert.match(mobile.options[1].textContent,/^№10 · Лисичка/);assert.match(mobile.options.at(-1).textContent,/^Без номера/);
info.rusalka={no:41,name:'Русалка',price:5};mobile.options.push({value:'rusalka',textContent:'legacy option'});render();assert.deepEqual(desktop(),['kolobok','fox','ram','rusalka','dragon','twins']);assert.deepEqual(phone(),desktop());assert.equal(mobile.value,'fox');
search.value='русалка';render();assert.deepEqual(desktop(),['rusalka']);assert.equal(phone().length,6);search.value='';ctx.id='rusalka';render();assert.deepEqual(phone(),desktop());assert.equal(mobile.value,'rusalka');assert.equal(new Set(phone()).size,phone().length);assert.equal(info.twins.no,'TBD');assert.equal(info.ram.no,10);
assert.ok(html.includes('forgeSyncMobileRoster();$(\'#mobilePick\').onchange'));
// Validate the real active entries independently of the synthetic sorting/duplicate fixtures above.
const studio=await readFile(new URL('../docs/studio-ui.js',import.meta.url),'utf8');
for(const [id,n] of Object.entries({fox:8,sirko:9,ramrider:10,ivasyk:11})){
 const entry=html.match(new RegExp('info\\.'+id+'=({[^\\n]*?});'));
 assert.ok(entry,'Missing base roster entry '+id);
 assert.equal(JSON.parse(entry[1]).no,n,'Incorrect live number for '+id);
}
assert.match(studio,/const H='sumy_twins'.*?const data=\{name:'Двоє із суми',no:28,/s);
console.log('PASS roster: numeric order, duplicate numbers, unnumbered last, mobile labels, late registration, selection and search');
