export const roomPresets={
  bakery:['Кухня для мастер-классов',[
    ['hotKitchen','prepIsland','sharedTable','breadShelf'],
    ['sharedTable','hotKitchen','prepIsland','wash'],
    ['prepIsland','breadShelf','hotKitchen','waiting']
  ]],
  reading:['Читальный зал',[
    ['readingNook','books','desk','plantPot'],
    ['sharedTable','books','floorLamp','armchair'],
    ['lounge','bookDisplay','books','floorLamp']
  ]],
  lounge:['Гостиная',[
    ['hearth','lounge','books','floorLamp'],
    ['lounge','credenza','armchair','plantPot'],
    ['sharedTable','lounge','plantPot','entryBench']
  ]],
  studio:['Кабинет',[
    ['desk','archive','floorLamp','readingNook'],
    ['meeting','desk','books','plantPot'],
    ['desk','credenza','armchair','books']
  ]],
  cafe:['Кафе',[
    ['coffeeBar','booth','plantPot','checkout'],
    ['sharedTable','coffeeBar','dining','floorLamp'],
    ['coffeeBar','pastry','benchSeat','dining']
  ]],
  bedroom:['Спальня',[
    ['bed','wardrobe','floorLamp','credenza'],
    ['bed','desk','plantPot','wardrobe'],
    ['bed','readingNook','wardrobe','books']
  ]],
  storage:['Склад',[
    ['stock','archive','workbench','pantry'],
    ['materials','stock','equipment','workbench'],
    ['archive','prepIsland','materials','equipment']
  ]]
}

export const fixturePin=({key,x,z,w,d,rotated,roomId,color})=>({key,x,z,w,d,rotated,roomId,color})

export function roomLayout(rooms,section,edit) {
  if(!rooms?.length) return rooms
  const side=rooms.length===2&&rooms[1].area[0]>0
  const split=edit?.divider
  return rooms.map((room,index)=>{
    const id=section+'-'+index, setting=edit?.rooms?.[id]
    const preset=roomPresets[setting?.preset]
    const area=Number.isFinite(split)&&rooms.length===2
      ? side?(index?[split,0,1-split,1]:[0,0,split,1]):(index?[0,split,1,1-split]:[0,0,1,split])
      :room.area
    const phase=setting?.variant??0
    const fixtures=preset?preset[1][phase%3]:
      phase?[...room.fixtures.slice(phase%room.fixtures.length),...room.fixtures.slice(0,phase%room.fixtures.length)]:room.fixtures
    return {...room,id,area,label:preset?.[0]??room.label,fixtures,phase,locked:Boolean(setting?.locked)}
  })
}

export function roomAt(plan,x,z) {
  return plan?.zones?.find(({bounds:b})=>x>=b.x&&z>=b.z&&x<b.x+b.w&&z<b.z+b.d)
}
