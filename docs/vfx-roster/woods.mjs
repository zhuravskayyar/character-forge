// Dark body, coloured core, lit edge. These are surface/trail treatments,
// not hit emitters: all attachment points and events belong to the native hero.
export default {
  dereza: {
    attack: { motif: 'sash', palette: ['#30353a', '#b09975', '#efd9ab'], width: 1.09, branch: 1 },
    cast:   { motif: 'wind', palette: ['#481e30', '#bd584c', '#f4c078'], width: 1.18, branch: 3 },
    note: 'Слід дволезої сокири повторює поворот леза. Багряний поштовх провокації не є влучанням; контроберт лишається реакцією на отриманий удар.'
  },
  greywolf: {
    attack: { motif: 'thread', palette: ['#173d48', '#48aa9e', '#b5e5d0'], width: .80, branch: 2 },
    cast:   { motif: 'wind', palette: ['#143544', '#31988e', '#c4f4ce'], width: .94, branch: 2 },
    note: 'Короткий слід лапи й довга течія стрибка мають різні силуети. Стек лише за підтверджену автоатаку, роззброєння після приземлення; Dark Pact окремо.'
  },
  mavka: {
    attack: { motif: 'leaf', palette: ['#214a3b', '#68ad58', '#d2ea98'], width: .89, branch: 2 },
    cast:   { motif: 'feather', palette: ['#2c5e40', '#90cb72', '#f3e7ae'], width: .77, branch: 2 },
    note: 'Атака залишає слід у формі прожилок листка. Пилок тягнеться за метеликом; лікування розкривається тільки на обраній цілі після його прильоту.'
  },
  mykyta: {
    attack: { motif: 'prism', palette: ['#19443b', '#4baa81', '#e3d99e'], width: .88, branch: 2 },
    cast:   { motif: 'thread', palette: ['#153c38', '#83b995', '#edd891'], width: .81, branch: 3 },
    note: 'Арканний болт має гранований край. Тонка золота нитка позначає крадіжку, не підміняючи колір і напрям скопійованого закляття або його повтору.'
  },
  emelia: {
    attack: { motif: 'sash', palette: ['#533322', '#b76f43', '#e8b786'], width: 1.00, branch: 1 },
    cast:   { motif: 'sparks', palette: ['#512525', '#da6032', '#f3c35e'], width: 1.12, branch: 4 },
    note: 'На звичайному замаху відблиск сталі, а не вогняний cleave. У заклятті жарини лишають слід за піччю; вибух прив’язаний до кінця її шляху.'
  },
  pike: {
    attack: { motif: 'prism', palette: ['#164456', '#54bbcb', '#c9ecdc'], width: .98, branch: 1 },
    cast:   { motif: 'frost', palette: ['#203d66', '#68c6e8', '#d2eff9'], width: 1.04, branch: 3 },
    note: 'Спрямований крижаний заряд вилітає з рота. Іній розгалужується на чинній ланці між цілями, не з’єднуючи наперед усі відскоки.'
  },
  ivan: {
    attack: { motif: 'wind', palette: ['#473b31', '#b28e59', '#ddbc81'], width: 1.16, branch: 1 },
    cast:   { motif: 'flare', palette: ['#612528', '#d95b2a', '#f7be65'], width: 1.04, branch: 3 },
    note: 'Булава штовхає куряву, тоді як Fireblast горить бурштином у точці цілі. Кожен повтор мультикасту спалахує окремо; ядро без білого пересвіту.'
  }
};
