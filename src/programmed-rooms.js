export function furnishProgram({keys,rooms,place,put,add,fixtures,room,design,floor,heightLimit,type,section}) {
  const {cabinet,shelf,plant,prepBench,sink,oven,dining,sofa,desk,bed,bathroom,display,espresso,cashDesk}=fixtures
  const {left,front,width,depth}=room
  function counter(color,cap,detail) {
    return (x,y,z,w,d)=>{
      cabinet(x,y,z,w,d,color)
      put('tile',x,y+7,z,w,1,cap)
      if(d===2) add(detail,x+w-1,y+7,z+1,'black')
    }
  }
  function boxes(x,y,z,w,d,color='darkTan') {
    for(let a=0;a<w;a+=2) {
      const n=Math.min(w-a,2)
      put('brick',x+a,y,z,n,d,color)
      put('plate',x+a,y+3,z,n,d,'brown')
    }
  }
  function stand(x,y,z,w,d) {
    put('brick',x,y,z,w,d,'dark')
    put('plate',x,y+3,z,w,d,'darkTan')
    add('3062b',x,y+4,z,'white')
    add('54200',x,y+7,z,'tan')
  }
  const recipes={
    pastry:['Витрина с хлебом и пирожными',6,2,(x,y,z,w)=>{
      cabinet(x,y,z,w,2,'darkTan')
      for(let i=0;i<w;i+=2) add('4865b',x+i,y+7,z,'glass')
      for(let i=0;i<w;i+=2) {
        add(i===2?'1126':'3069b',x+i,y+7,z+1,i===2?'mediumNougat':'tan')
      }
    },0.2,['Малая витрина с выпечкой',2,2,display]],
    breadShelf:['Решётчатая полка с остывающим хлебом',4,2,(x,y,z,w)=>{
      put('plate',x,y,z,w,2,'brown')
      for(const level of [1,5]) {
        for(const post of [x,x+w-1]) put('brick',post,y+level,z+1,1,1,'brown')
        put('plate',x,y+level+3,z,w,2,'darkTan')
        add('2412b',x,y+level+4,z,'gray')
      }
      put('plate',x,y+9,z+1,w,1,'tan')
      if(w>=2) add('1126',x,y+10,z+1,'mediumNougat')
      if(w>=4) add('1126',x+2,y+10,z+1,'tan')
    },0.3,['Компактная полка с хлебом',2,1,(x,y,z,w)=>shelf(x,y,z,w,'jars')]],
    coffeeBar:['Бар с кофемашиной и чашками',4,2,espresso,0.25],
    bookDisplay:['Витрина с раскрытой книгой',4,2,(x,y,z)=>{
      cabinet(x,y,z,4,2,'brown')
      add('4865b',x,y+7,z,'glass')
      put('tile',x,y+7,z+1,2,1,'tan')
      add('85984',x+2,y+7,z,'darkRed')
      put('tile',x+2,y+7,z+1,2,1,'white')
    },0.16],
    flowerStand:['Ступенчатая стойка с букетами',4,2,(x,y,z)=>{
      put('plate',x,y,z,4,2,'brown')
      put('brick',x,y+1,z+1,4,1,'darkTan')
      for(const dx of [0,2]) {
        plant(x+dx,y+1,z)
        plant(x+dx+1,y+4,z+1)
      }
    },0.26],
    booth:['Диванная кабинка со столиком',4,4,(x,y,z)=>{
      sofa(x,y,z+2,4)
      add('3941',x+1,y,z,'brown')
      put('plate',x+1,y+3,z,2,2,'tan')
      add('3899',x+1,y+4,z,'white')
      put('tile',x+2,y+4,z,1,2,'white')
    },0.34],
    benchSeat:['Скамья для ожидания заказа',3,2,sofa,0.2],
    entryBench:['Прихожая · скамья и вешалка',4,2,(x,y,z)=>{
      sofa(x,y,z,3)
      for(let dy=0;dy<9;dy+=3) add('3062b',x+3,y+dy,z+1,'brown')
      add('33291',x+3,y+9,z+1,'tan')
    },0.16],
    plantPot:['Растение в горшке',1,1,plant,0.3],
    armchair:['Кресло',2,3,(x,y,z)=>add('4079',x,y,z,'darkRed'),0.35],
    floorLamp:['Торшер с абажуром',2,2,(x,y,z)=>{
      put('plate',x,y,z,2,2,'dark')
      for(let h=1;h<=7;h+=3) add('3062b',x,y+h,z,'black')
      add('4740',x,y+10,z,'white')
    },0.4],
    prepIsland:['Рабочий остров с доской и посудой',4,2,prepBench,0.5],
    credenza:['Буфет с посудой и настольной лампой',4,2,(x,y,z)=>{
      cabinet(x,y,z,4,2,'darkTan')
      put('tile',x,y+7,z,2,2,'tan')
      add('3062b',x+2,y+7,z+1,'brown')
      add('6141',x+2,y+10,z+1,'white')
    },0.65],
    hearth:['Камин с полкой и очагом',4,2,(x,y,z)=>{
      put('plate',x,y,z,4,2,'dark')
      for(const dx of [0,3]) for(const dy of [1,4]) put('brick',x+dx,y+dy,z+1,1,1,'gray')
      put('brick',x,y+1,z,4,1,'darkTan')
      put('brick',x,y+4,z,4,1,'darkTan')
      add('54200',x+1,y+1,z+1,'orange')
      add('54200',x+2,y+1,z+1,'yellow')
      put('plate',x,y+7,z,4,2,'tan')
      put('tile',x,y+8,z,4,2,'brown')
    },0.66],
    lounge:['Гостиная · диван, ковёр и журнальный стол',5,4,(x,y,z)=>{
      sofa(x+1,y,z+2,4)
      put('tile',x,y,z,1,2,'darkRed')
      put('tile',x+4,y,z,1,2,'darkRed')
      add('3941',x+1,y,z,'brown')
      add('4150',x+1,y+3,z,'tan')
    },0.34,['Диван в гостиной',4,2,sofa]],
    sharedTable:['Общий длинный стол и кресла',4,5,(x,y,z)=>{
      for(const i of [0,2]) {
        add('3941',x+i,y,z,'brown')
        add('4079',x+i,y,z+2,'darkRed')
      }
      put('plate',x,y+3,z,4,2,'brown')
      add('3899',x,y+4,z,'white')
      add('3899',x+2,y+4,z,'white')
    },0.46,['Обеденный стол',2,5,dining]],
    readingNook:['Кресло для чтения, книга и торшер',4,3,(x,y,z)=>{
      add('4079',x,y,z,'darkRed')
      put('brick',x+2,y,z,1,2,'brown')
      put('plate',x+2,y+3,z,1,2,'darkRed')
      put('tile',x+2,y+4,z,1,1,'tan')
      put('tile',x+2,y+4,z+1,1,1,'white')
      for(const dy of [0,3,6]) add('3062b',x+3,y+dy,z+2,'black')
      add('6141',x+3,y+9,z+2,'white')
    },0.3,['Кресло для чтения',2,3,(x,y,z)=>add('4079',x,y,z,'darkRed')]],
    reception:['Стойка регистрации',4,2,counter('brown','tan','6141'),0.18],
    checkout:['Касса и прилавок',4,2,counter('dark','tan','6141'),0.18,['Компактная касса',2,2,cashDesk]],
    lobby:['Прихожая · шкаф для почты',4,2,(x,y,z,w,d)=>cabinet(x,y,z,w,d,'darkTan'),0.2],
    hotKitchen:['Горячий цех · плита и рабочая поверхность',6,2,(x,y,z)=>{
      oven(x,y,z)
      sink(x+4,y,z)
    },0.8,['Плита и духовка',4,2,oven]],
    dining:[design.composedInterior?'Столик и место для гостя':'Стол и место для гостя',2,5,dining,0.46],
    pantry:['Полки с припасами',4,1,(x,y,z,w)=>shelf(x,y,z,w,'jars'),0.84],
    wash:['Мойка с краном',2,2,sink,0.75],
    produce:['Выкладка овощей и фруктов',4,2,display,0.43],
    cooler:['Холодильная витрина',4,2,(x,y,z,w,d)=>{
      cabinet(x,y,z,w,d,'white')
      for(let a=0;a<w;a+=2) add('4865b',x+a,y+7,z,'glass')
      for(let a=0;a<w;a++) add('6141',x+a,y+7,z+1,'lightBlue')
    },0.63],
    stock:['Складские ящики',4,2,boxes,0.85],
    kitchenette:['Кухня · мойка и столешница',4,2,(x,y,z)=>{
      sink(x,y,z)
      cabinet(x+2,y,z,2,2,'white')
      add('6141',x+2,y+7,z,'black')
      add('3899',x+3,y+7,z,'white')
    },0.72,['Кухонная мойка',2,2,sink]],
    bed:['Кровать с изголовьем',3,5,bed,0.82,['Компактная кровать',2,4,bed]],
    sofa:['Диван в гостиной',4,2,sofa,0.43],
    bath:['Санузел · раковина и туалет',3,5,bathroom,0.79,['Умывальник',2,2,sink]],
    desk:['Рабочий стол и кресло',4,5,desk,0.52,['Рабочий стол',2,2,counter('brown','tan','6141')]],
    waiting:['Скамья ожидания',4,2,sofa,0.34],
    service:['Станция обслуживания и хранения',4,2,prepBench,0.82],
    guestRoom:['Гостевой номер · кровать и тумба',5,5,(x,y,z)=>{
      bed(x,y,z,3,5)
      cabinet(x+3,y,z,2,2,'brown')
      add('3062b',x+3,y+7,z,'black')
      add('4740',x+3,y+10,z,'white')
    },0.67,['Кровать гостя',2,4,bed]],
    wardrobe:['Шкаф для багажа и одежды',4,2,(x,y,z,w,d)=>cabinet(x,y,z,w,d,'brown'),0.76],
    meeting:['Стол для переговоров',4,5,(x,y,z)=>{
      put('brick',x+1,y,z,2,2,'dark')
      put('plate',x,y+3,z,4,2,'brown')
      put('tile',x,y+4,z,4,2,'tan')
      add('4079',x,y,z+2,'blue')
      add('4079',x+2,y,z+2,'blue')
    },0.58,['Стол для переговоров',2,5,dining]],
    equipment:['Стеллаж с оборудованием',4,1,(x,y,z,w)=>shelf(x,y,z,w,'jars'),0.83],
    workbench:['Верстак · тиски и инструмент',4,2,(x,y,z,w,d)=>{
      cabinet(x,y,z,w,d,'brown')
      if(w===4) add('2412b',x,y+7,z,'gray')
      put('brick',x+w-2,y+7,z,2,1,'dark')
      add('6141',x+w-1,y+10,z,'gray')
    },0.56],
    machine:['Станок · направляющая и панель управления',4,2,(x,y,z)=>{
      put('brick',x,y,z,4,2,'dark')
      put('plate',x,y+3,z,4,2,'gray')
      add('87544',x,y+4,z,'dark')
      add('2412b',x,y+4,z+1,'gray')
      add('3039',x+2,y+4,z,'yellow')
    },0.72],
    materials:['Ящики с материалами',4,2,boxes,0.85],
    librarian:['Стол библиотекаря и выдача книг',4,2,counter('brown','tan','6141'),0.22],
    books:['Книжный стеллаж',6,1,shelf,0.67,['Книжный стеллаж',4,1,shelf]],
    reading:['Читальный стол и кресло',2,5,dining,0.47],
    archive:['Архивный шкаф',4,2,(x,y,z,w,d)=>cabinet(x,y,z,w,d,'darkTan'),0.85],
    board:['Классная доска',4,1,(x,y,z,w)=>{
      put('brick',x,y,z,w,1,'brown')
      for(let h=3;h<=9;h+=3) put('brick',x,y+h,z,w,1,'green')
      put('tile',x,y+12,z,w,1,'brown')
    },0.7],
    pupils:['Учебная парта и стул',2,5,(x,y,z)=>{
      put('brick',x,y,z,1,2,'brown')
      put('plate',x,y+3,z,2,2,'tan')
      put('tile',x,y+4,z,1,2,'white')
      add('4079',x,y,z+2,'blue')
    },0.45,['Парта',2,2,counter('brown','tan','6141')]],
    libraryDesk:['Настольная полка для учебников',4,1,shelf,0.78],
    lockers:['Ряд шкафчиков и снаряжение',4,1,(x,y,z,w)=>{
      for(let a=0;a<w;a++) {
        for(let h=0;h<9;h+=3) put('brick',x+a,y+h,z,1,1,a%2?'dark':'gray')
        add('98138',x+a,y+9,z,a%2?'yellow':'white')
      }
    },0.65],
    examination:['Кушетка для осмотра',2,4,(x,y,z)=>{
      put('brick',x,y,z,2,4,'gray')
      put('plate',x,y+3,z,2,4,'white')
      put('tile',x,y+4,z,2,3,'lightBlue')
      put('plate',x,y+4,z+3,2,1,'white')
    },0.65],
    medicine:['Шкаф препаратов',4,1,(x,y,z,w)=>shelf(x,y,z,w,'jars'),0.83],
    exhibit:['Постамент с экспонатом',2,2,stand,0.45],
    showcase:['Выставочная витрина',4,2,display,0.64],
    planter:['Оранжерея · посадки и цветы',4,2,(x,y,z,w,d)=>{
      put('brick',x,y,z,w,d,'brown')
      put('plate',x,y+3,z,w,d,'darkTan')
      for(let a=0;a<w;a++) plant(x+a,y+4,z+(a%d))
    },0.55],
    cultivation:['Стол для пересадки растений',4,2,prepBench,0.76],
    ticket:['Билетная касса',4,2,counter('blue','white','6141'),0.19],
    timetable:['Табло отправлений',4,1,(x,y,z,w)=>{
      for(let h=0;h<9;h+=3) put('brick',x,y+h,z,w,1,h===6?'dark':'gray')
      put('tile',x,y+9,z,w,1,'yellow')
    },0.29],
    lift:['Ремонтная позиция · две направляющие',4,6,(x,y,z)=>{
      for(const a of [0,3]) {
        put('plate',x+a,y,z,1,6,'dark')
        put('tile',x+a,y+1,z,1,4,'gray')
        put('tile',x+a,y+1,z+4,1,2,'yellow')
      }
    },0.39],
    tyres:['Стеллаж с колёсами',4,2,(x,y,z,w)=>{
      for(let a=0;a<w;a+=2) {
        add('3941',x+a,y,z,'black')
        add('3941',x+a,y+3,z,'black')
        add('4740',x+a,y+6,z,'gray')
      }
    },0.82],
    dispatch:['Диспетчерская · терминал и кресло',4,5,desk,0.51,['Терминал диспетчера',2,2,counter('dark','gray','6141')]]
  }
  const narrowable=new Set(['reception','checkout','lobby','pantry','sofa','waiting','wardrobe','equipment',
    'workbench','materials','librarian','archive','board','libraryDesk','lockers','medicine','planter','ticket','timetable','tyres','stock'])
  let area=0
  function placeFixture(key,index,roomPlan,edit,pin) {
    if(!recipes[key]) return false
    const [name,w,d,assemble,position,compact]=recipes[key]
    if(heightLimit<15&&key==='bath'||heightLimit<13&&['machine','books','board','planter'].includes(key)) return
    const offset=(index+design.layout+floor+(roomPlan?.phase??0))%2?0.76:0.24
    const [x,z,wRatio,dRatio]=roomPlan?.area??[0,0,1,1]
    const zone={x:left+(width-1)*(x+wRatio*offset),z:front+(depth-1)*(z+dRatio*position),
      wall:d<=2&&!['checkout','pastry','bookDisplay','flowerStand','prepIsland','coffeeBar'].includes(key),
      bounds:roomPlan?{x0:left+width*x,x1:left+width*(x+wRatio),z0:front+depth*z,z1:front+depth*(z+dRatio)}:undefined}
    const location=edit?.location
    if(location) {
      const [targetX,targetZ]=location==='back'?[0.5,0.9]:location==='left'?[0.14,0.5]:
        location==='right'?[0.86,0.5]:location==='center'?[0.5,0.5]:location==='rearWindow'?[0.5,0.9]:[0.5,0.12]
      Object.assign(zone,{x:left+(width-1)*(edit.inRoom?x+wRatio*targetX:targetX),
        z:front+(depth-1)*(edit.inRoom?z+dRatio*targetZ:targetZ),wall:location!=='center',bounds:edit.inRoom?zone.bounds:undefined})
    }
    if(edit?.alternate) zone.alternate=edit.alternate
    if(design.roomEdit&&roomPlan&&!pin) zone.strict=true
    if(pin) zone.pin=pin
    const small=compact??(narrowable.has(key)?[name,2,d,assemble]:undefined)
    for(const [label,a,b,build] of [[name,w,d,assemble],...(small?[small]:[])]) {
      if(place(label,a,b,build,'back',zone,design.composedInterior?{key,color:edit?.color,location,
        room:roomPlan?.label,roomId:roomPlan?.id}:undefined)) {area+=a*b;return true}
    }
    return false
  }
  if(design.composedInterior) {
    // Build room landmarks first. Add only a few repeatable objects by use.
    const groups=rooms?rooms.flatMap(room=>room.fixtures.map(key=>({key,room}))):keys.map(key=>({key}))
    const edits=design.fixtures?.items??{}
    const targeted=design.fixtures?.targeted
    const placed=new Map()
    let index=0
    function schedule(key,room,pin) {
      const count=placed.get(key)??0,edit=edits[key]
      if(count>=(edit?.count??Infinity)||!placeFixture(key,index++,room,edit,pin)) return false
      placed.set(key,count+1)
      return true
    }
    const pins=design.fixtures?.pins
    for(const pin of pins??[]) {
      const room=rooms?.find(room=>room.id===pin.roomId)??groups.find(group=>group.key===pin.key)?.room
      if(targeted) placeFixture(pin.key,index++,room,{color:pin.color},pin)
      else if(!schedule(pin.key,room,pin)) schedule(pin.key,room)
    }
    if(targeted) {
      for(const room of rooms??[]) if(targeted.regenerate?.includes(room.id)) {
        for(const key of room.fixtures) placeFixture(key,index++,room)
      }
      const item=targeted.item,room=rooms?.find(candidate=>candidate.id===item?.roomId)
      if(item) placeFixture(item.key,index,room,{...item,inRoom:Boolean(room)})
      return
    }
    for(const [key,edit] of Object.entries(edits)) if(!pins&&edit.count!==0&&edit.location) {
      schedule(key,groups.find(group=>group.key===key)?.room)
    }
    if(!pins) for(const {key,room} of groups) if(!placed.has(key)) schedule(key,room)
    for(const [key,edit] of Object.entries(edits)) {
      while((placed.get(key)??0)<edit.count&&schedule(key,groups.find(group=>group.key===key)?.room)) {}
    }
    if(pins) return
    const repeatable=['dining','books','pupils','exhibit','planter','waiting','guestRoom','examination','desk']
    const target=width*depth*(design.interiorPlan===1?0.28:design.interiorPlan===2?0.19:0.23)
    if(width*depth>=120) for(const {key,room} of groups) {
      if(area>=target) break
      if(repeatable.includes(key)&&!edits[key]) schedule(key,room)
    }
    if(section!=='wing'&&!design.fixtures?.reset&&width*depth>=90&&area<target) {
      const extras={
        bakery:floor?['desk','plantPot']:['benchSeat','plantPot'],
        cafe:['plantPot','credenza','benchSeat'],
        book:['plantPot','bookDisplay','readingNook'],
        flowers:['plantPot','credenza'],
        home:['plantPot','readingNook','credenza'],
        library:['plantPot','books','readingNook'],
        apartment:['plantPot','credenza'],
        hotel:['plantPot','lobby'],
        office:['archive','plantPot']
      }
      for(const key of extras[type]??[]) {
        if(area>=target) break
        if(!placed.has(key)&&!edits[key]) schedule(key,groups[0]?.room)
      }
    }
    return
  }
  if(rooms) {
    let index=0
    const groups=rooms.flatMap(room=>room.fixtures.map(key=>({key,room})))
    for(const group of groups) placeFixture(group.key,index++,group.room)
  } else keys.forEach((key,index)=>placeFixture(key,index))
  const repeatable=keys.filter(key=>['dining','produce','desk','guestRoom','books','reading','pupils','waiting',
    'examination','exhibit','showcase','planter','workbench','materials','lockers','tyres'].includes(key))
  const target=width*depth*(design.interiorPlan===1?0.36:design.interiorPlan===2?0.25:0.18)
  for(let i=0;repeatable.length&&area<target&&i<Math.min(16,Math.floor(width*depth/42));i++) {
    const key=repeatable[i%repeatable.length]
    placeFixture(key,keys.length+i,rooms?.find(room=>room.fixtures.includes(key)))
  }
}
