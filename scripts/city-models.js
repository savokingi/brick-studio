import {newArchitecturalModel} from '../src/generator.js'

const designs=[
  ['bakery','english-shop','corner-lot',2,24],
  ['cafe','miami','rising-terrace',2,24],
  ['hotel','paris','upper-hip',4,24],
  ['flowers','conservatory','greenhouse-wing',1,24],
  ['home','hanseatic','tower-cap',3,24],
  ['home','craftsman','longhouse',1,24],
  ['museum','art-deco','atrium',2,32],
  ['library','brick-loft','l-front',3,24],
  ['workshop','blacksmith','workshop-wing',1,24],
  ['restaurant','venice','u-front',2,28],
  ['home','chalk-coast','upper-gable',2,24],
  ['office','bauhaus','lantern-tower',3,24],
  ['school','civic','t-hall',2,32],
  ['home','autumn-cabin','steep-cabin',1,24],
  ['book','georgian','manor',3,24],
  ['cafe','diner','upper-shed',1,24],
  ['hotel','riviera','terraced-wing',3,28],
  ['home','tudor','winter-gable',3,24],
  ['market','market','split-wings',1,28],
  ['apartment','dutch','double-gable',4,24],
  ['station','industrial','station-hall',1,32],
  ['home','greek','clipped-pavilion',2,24],
  ['garage','warehouse','hangar',1,24],
  ['home','winter-hall','wide-chalet',2,28]
]

export const cityModels=designs.map(([type,facadeStyle,buildingForm,floors,width],index)=>({
  options:{type,facadeStyle,buildingForm,floors,width,depth:width,mode:'solo'},
  seed:72001+index*137
}))

export function createCityModel(sample) {
  let seed=sample.seed
  return newArchitecturalModel(sample.options,[],{nextSeed:()=>seed++})
}
