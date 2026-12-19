// Named materials for the native attack/cast paths, not sources of new combat events.
// Each palette runs from the shadow on the back of a stroke to its narrow lit rim.
export default {
  kolobok: {
    attack: {motif:'sparks', palette:['#653226','#c18345','#fff2c9'], width:.74, branch:1},
    cast:   {motif:'wind', palette:['#633a25','#dc9a48','#ffdb83'], width:1.04, branch:3},
    note:'Коротка сталева іскра кожного випаду рапірою; теплий вихор підхоплює таран, не позначає ухилення.'
  },
  mouse: {
    attack: {motif:'prism', palette:['#322047','#9d78c8','#f4e3ff'], width:.78, branch:1},
    cast:   {motif:'prism', palette:['#392561','#ae82e5','#e7f2ff'], width:.94, branch:3},
    note:'В одноручного уламка тонке ребро, у кинутого видно три грані; не малювати повернення мани на кожний кидок.'
  },
  hare: {
    attack: {motif:'thread', palette:['#253052','#39bdae','#b7fff1'], width:.77, branch:2},
    cast:   {motif:'wind', palette:['#2d294b','#8f76c8','#9affdd'], width:.92, branch:2},
    note:'Бірюзові нитки виходять з хітинового корпусу; фіолетово-м’ятний слід позначає прохід Shukuchi, не удар лапою.'
  },
  frog: {
    attack: {motif:'thread', palette:['#204f4c','#60bdab','#d6f5c2'], width:.81, branch:1},
    cast:   {motif:'wave', palette:['#145555','#32b9b6','#dcffea'], width:1.11, branch:3},
    note:'Тонкий відблиск пострілу відрізняється від райдужної плівки Бульбашки; велика хвиля розкривається на кінці польоту.'
  },
  crayfish: {
    attack: {motif:'sash', palette:['#753e28','#d39146','#f7da8d'], width:1.03, branch:2},
    cast:   {motif:'root', palette:['#30432d','#9d975a','#e4c283'], width:1.13, branch:3},
    note:'Бурштиновий зріз клешні або хвостового віяла; охриста тріщина Підземного прориву не заміняє зелену отруту.'
  },
  goats: {
    attack: {motif:'sash', palette:['#793b39','#c58656','#f7e0b0'], width:.9, branch:1},
    cast:   {motif:'thread', palette:['#455c75','#9ac7d3','#f5f3d9'], width:.85, branch:3},
    note:'Удар ватажка теплий, а призов побратимів має холодні нитки; число ниток не кодує число живих козенят.'
  },
  bull: {
    attack: {motif:'sash', palette:['#613622','#b87832','#f3c878'], width:1.19, branch:2},
    cast:   {motif:'ink', palette:['#3e2a26','#96602c','#f5b858'], width:1.15, branch:2},
    note:'Вага булави читається через широке бурштинове ребро; смола темна, густа, з медовим полиском, без шипів.'
  },
  fox: {
    attack: {motif:'sash', palette:['#6d293a','#c96e50','#ffdec1'], width:.87, branch:2},
    cast:   {motif:'ink', palette:['#352544','#9858a8','#edbff7'], width:1.04, branch:3},
    note:'Тепла лінія атаки контрастує з чорнильною астральною завісою; облуда не є влучанням, копія з’являється після повернення цілі.'
  }
};
