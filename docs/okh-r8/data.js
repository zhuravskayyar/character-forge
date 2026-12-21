/* Okh's approved R8 art and the Underlords Void Spirit reference.
   Captured game-data values: 19kmmrbot s1_5_units.json / Underlords
   localization abilities.json. The Forge scene is a preview, not CHEES balance. */
export const ID='okh';
export const SOURCE='17d60ad2cfe74bdbb990f75fd6ec20e3aa681270';
const attackRange=Object.freeze([[70,80],[140,160],[280,320]].map(Object.freeze));
const damage=Object.freeze([200,300,400]), cooldown=Object.freeze([15,12,9]), armorLoss=Object.freeze([10,15,20]);
export const data=Object.freeze({
  no:42,name:'Ох',price:4,class:'Лісовий дід / Чаклун',origin:'Українська казка',role:'melee',
  hp:Object.freeze([1275,2550,5100]),atk:Object.freeze([75,150,300]),attackRange,
  range:1,as:1,move:305,mana:100,armor:5,magicResistance:0,
  colors:Object.freeze(['#65473b','#678a60','#28544e','#74e8c0','#cdac70','#182b2e']),
  ref:'./okh-r8/forms.webp?forgeRev=7420330f15c3ed0fb70f',
  q:'Прорив межі',
  qt:'Молиться, відкриває три квадратні портали і вистрибує з випадково обраного виходу серед ворогів. У демонстрації ближні цілі реагують у момент виходу. Референс Underlords: 200 / 300 / 400 магічної шкоди та −10 / −15 / −20 броні на 5 с, вороги в межах однієї клітинки.',
  p:'Пасивка на стенді відсутня',
  pt:'В оригіналі Void Elemental діє лише з Delta Slam альянсу Духів. На стенді Оха альянс не симулюється.',
  e2:'Лісовий знахар: листяне напліччя, торба травника й нефритовий ліхтар.',
  e3:'Хранитель межі: корона з коріння, наплічники з кори й смарагдовий портал у наверші костура.',
  notes:'Два удари чергуються під однією кнопкою. Форма, стійка, хода й портали перенесені з погодженого стенда. Цілі й випадковий вихід є демонстрацією, не зміною балансу CHEES.'
});
export const forgeMeta=Object.freeze({
 ...data,id:ID,source:SOURCE,archetype:'Void Spirit (Underlords)',version:'8.0.0',deathEffect:'voxel_fracture_v1',
 animations:Object.freeze(['idle','walk','attack','cast','hit','stun','knock','jump','victory','death']),
 skills:{q:{id:'threshold_breach',reference:'void_spirit_dissimilate',mana:100,castTime:.25,disappear:1.3,portals:3,radius:1,damage,damageType:'magical',armorLoss,armorLossDuration:5,cooldown},p:null}
});
