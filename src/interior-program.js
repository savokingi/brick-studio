const publicRooms={
  bakery:[
    ['Торговый зал с хлебной витриной','wide',['pastry','checkout','breadShelf','dining']],
    ['Пекарня с прилавком вдоль окна','wide',['pastry','checkout','breadShelf','benchSeat']],
    ['Пекарня с залом для завтраков','wide',['pastry','checkout','dining','booth']]
  ],
  cafe:[
    ['Кофейня с баром и столиками','wide',['coffeeBar','checkout','dining','booth']],
    ['Кафе с диванами у окон','wide',['coffeeBar','booth','dining','pastry']],
    ['Кофейня с общим столом','wide',['coffeeBar','sharedTable','dining','credenza']]
  ],
  book:[
    ['Книжная лавка с витриной','wide',['checkout','bookDisplay','books','readingNook']],
    ['Книжный с читальным залом','wide',['bookDisplay','readingNook','books','checkout']],
    ['Антикварная книжная лавка','wide',['checkout','books','readingNook','credenza']]
  ],
  flowers:[
    ['Цветочный салон','wide',['flowerStand','checkout','planter','benchSeat']],
    ['Оранжерея с прилавком','light',['flowerStand','planter','checkout','readingNook']],
    ['Зал букетов и рассады','wide',['flowerStand','checkout','cultivation','planter']]
  ],
  home:[
    ['Гостиная с камином','window',['hearth','lounge','credenza','entryBench']],
    ['Гостиная с обеденным столом','wide',['lounge','sharedTable','credenza','plantPot']],
    ['Гостиная с библиотекой','light',['readingNook','lounge','books','entryBench']]
  ]
}

const workRooms={
  bakery:['Пекарский цех','window',['hotKitchen','prepIsland','pantry','wash']],
  cafe:['Мойка и запасы','window',['wash','pantry','prepIsland']],
  book:['Приём книг и упаковка','window',['archive','workbench','stock']],
  flowers:['Упаковка букетов','light',['cultivation','wash','stock']],
  home:['Кухня и столовая','window',['kitchenette','sharedTable','pantry','bath']]
}

const upperRooms={
  bakery:[
    ['Жильё пекаря','private',['bed','wardrobe','bath','desk']],
    ['Мастер-класс по выпечке','wide',['prepIsland','hotKitchen','sharedTable','pantry']]
  ],
  cafe:[
    ['Верхний зал кафе','wide',['booth','dining','sharedTable','credenza']],
    ['Клубный зал','light',['lounge','coffeeBar','readingNook','dining']]
  ],
  book:[
    ['Читальный зал','light',['readingNook','books','desk','bookDisplay']],
    ['Переплётная мастерская','window',['workbench','books','archive','readingNook']]
  ],
  flowers:[
    ['Зимний сад','light',['planter','readingNook','flowerStand','wash']],
    ['Студия флориста','light',['cultivation','desk','stock','planter']]
  ],
  home:[
    ['Спальня и гардеробная','private',['bed','wardrobe','bath','credenza']],
    ['Кабинет и гостевая','window',['desk','readingNook','bed','bath']]
  ]
}

export function interiorProgram(type,layout,phase,floor,width,depth,wing=false) {
  if(!publicRooms[type]) return
  const row=publicRooms[type][phase%3]
  const split=width>=13&&(['corner','court','gallery'].includes(layout)||phase===2)
  const primary=floor?upperRooms[type][(phase+floor-1)%2]:row
  const secondary=floor
    ? (type==='home'?['Ванная и хранение','private',['bath','wardrobe','credenza']]:upperRooms[type][(phase+floor)%2])
    :workRooms[type]
  const group=([label,light,fixtures],area,wall)=>({label,light,fixtures,area,wall})
  if(wing) return {split:'depth',rooms:[group(workRooms[type],[0,0,1,1],'back')]}
  if(width<8||depth<8) return {split:'depth',rooms:[group(primary,[0,0,1,1],'front')]}
  const cut=phase===1?0.52:0.62
  return split
    ? {split:'side',rooms:[group(primary,[0,0,cut,1],'front'),group(secondary,[cut,0,1-cut,1],'right')]}
    : {split:'depth',rooms:[group(primary,[0,0,1,cut],'front'),group(secondary,[0,cut,1,1-cut],'back')]}
}
