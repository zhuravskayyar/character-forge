// Event locations, gameplay, projectile models and native status effects stay authoritative.
export default {
  sirko: {
    attack:{motif:'sparks',palette:['#3c403f','#af8d62','#ffe1a0'],width:1.04,branch:2},
    cast:{motif:'sash',palette:['#174d47','#69c79b','#dcffe4'],width:.87,branch:2},
    note:'Молот лишає важкий бронзовий слід; лікувальна стрічка йде до пораненого союзника, не імітує окреме спрацювання захисту.'
  },
  ramrider: {
    attack:{motif:'sash',palette:['#59382d','#c0753a','#ffe2a2'],width:1.00,branch:1},
    cast:{motif:'wind',palette:['#66472f','#cf9963','#ffe8be'],width:1.13,branch:2},
    note:'Один край веде лезо сокири; дві теплі борозни обрамляють розгін рогів. Тріщина броні лишається подією на цілі.'
  },
  ivasyk: {
    attack:{motif:'thread',palette:['#1b5266','#54c1c9','#d4fff8'],width:.83,branch:1},
    cast:{motif:'wave',palette:['#164f72','#30afc4','#dffffc'],width:.98,branch:2},
    note:'Тонкий відблиск уздовж справжньої водяної стріли; ширше русло для Стріли Дніпра після стрибка човника. Не підміняти стрілу веслом.'
  },
  duckhealer: {
    attack:{motif:'feather',palette:['#73583b','#c79e68','#fff2ce'],width:.76,branch:1},
    cast:{motif:'leaf',palette:['#295b43','#71c790','#e9ffd3'],width:.90,branch:3},
    note:'Тепла охра звичайної атаки не сприймається як лікування. Зелені прожилки лікувального пера приходять до дійсного отримувача.'
  },
  masha: {
    attack:{motif:'sparks',palette:['#6d4643','#ff9c36','#fff1bc'],width:.79,branch:1},
    cast:{motif:'flare',palette:['#6d4643','#ff5629','#fff1bc'],width:.98,branch:2},
    preserve:true,
    note:'Зберегти власний шейдер жару й диму, справжній політ пиріжка та горіння на місці влучання. Не домальовувати отруту або стаки без такої події.'
  },
  hedgehog: {
    attack:{motif:'sash',palette:['#483a32','#a87956','#ebcda9'],width:1.09,branch:1},
    cast:{motif:'thread',palette:['#584435','#b5946b','#fff0d6'],width:.74,branch:3},
    note:'Короткий широкий мазок іде за голою лапою; тонкі сухі штрихи позаду фізичних голок не закривають їх і не замінюють залп.'
  },
  ryaba: {
    attack:{motif:'feather',palette:['#68472c','#c68c40','#ffe5ab'],width:.78,branch:1},
    cast:{motif:'prism',palette:['#77511c','#e7b54a','#fff6bd'],width:.97,branch:3},
    note:'Коротке світле перо позначає рух дзьоба, а тріщина шкаралупи дає золоті відблиски при вилупленні. Бонус курчати не дублюється на матері.'
  }
};
