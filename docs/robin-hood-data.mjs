/* Canonical metadata for the approved native Robin Hood R12 preview. */
import {stats} from './robin-38/robin-r5/rules.mjs?forgeRev=138adc14272af0064def';
export const ID = 'robinHood';
export const SOURCE = 'c396fa01017f924cc6f349dcc7c1cf1fc260bd60';
export const data = Object.freeze({
 no:38, name:'Робін Гуд', price:stats.cost, class:'Лучник', origin:'Шервуд', role:'ranged',
 hp:stats.health, atk:stats.attack.map(([lo,hi])=>(lo+hi)/2), attackRange:stats.attack,
 range:stats.range, as:+stats.attackRate.toFixed(2), move:stats.move, mana:stats.mana,
 armor:stats.armor, magicResistance:stats.magicResist,
 colors:['#21372d','#345741','#607c4e','#a1784b','#c9ab7a','#b8d7ba'], ref:'./robin-38/forms.webp?forgeRev=41612ee0ebd2db261fd3',
 q:'Потужний постріл', qt:'За 1,5 с готує стрілу, що пробиває цілі та завдає 200 / 400 / 600 магічної шкоди. Після кожної пробитої цілі шкода зменшується на 10%. Перезаряджання: 10 с.',
 p:'Біг вітру · ★3', pt:'На третій зірці від початку заряджання Q діють 100% ухилення та імунітет до магії протягом 3 с.',
 e2:'Шервудський рейнджер: коротка пелерина й оздоблений довгий лук.',
 e3:'Легенда Шервуду: розрізний плащ, оздоблений каптур і захисний вітер під час Q.',
 notes:'Стрілу дістає із сагайдака за плечем. Три звичайні постріли змінюються в одній серії без пауз. Під час потужного пострілу вітер набирає силу навколо наконечника.'
});
export const forgeMeta = Object.freeze({
 ...data,id:ID,source:SOURCE,archetype:'Windranger',version:'12.0.0',deathEffect:'voxel_fracture_v1',
 animations:['idle','walk','attack','cast','hit','stun','knock','jump','victory','death'],
 skills:{q:{id:'powershot',castTime:stats.charge,damage:stats.powershot,damageType:stats.damageType,lossPerHit:stats.loss,cooldown:stats.cooldown},p:{id:'windrun_3star',minimumRank:3,starts:'charge-start',...stats.star3}}
});
