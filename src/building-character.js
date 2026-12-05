import {facadeStyles} from './architecture-options.js'
import {architectureDirection} from './architecture-directions.js'

// These choices travel with the saved design. Rebuilding an older project never
// invents a new facade, and a variation can keep its windows and structural plan.
const treatments={
  timber: {windows:'paired',surround:'timber',cornice:'timber',corners:'posts',roofFeature:'finial'},
  logs: {windows:'small',surround:'shutters',cornice:'timber',corners:'posts',roofFeature:'chimney'},
  arches: {windows:'tall',surround:'columns',cornice:'dentils',corners:'quoins',roofFeature:'finial'},
  arcade: {windows:'tall',surround:'columns',cornice:'layered',corners:'quoins',roofFeature:'garden'},
  bays: {windows:'paired',surround:'columns',cornice:'dentils',corners:'quoins',roofFeature:'chimney'},
  shop: {windows:'wide',surround:'shutters',cornice:'layered',corners:'quoins',roofFeature:'garden'},
  glass: {windows:'panoramic',surround:'fins',cornice:'minimal',corners:'posts',roofFeature:'solar'},
  ribbons: {windows:'wide',surround:'fins',cornice:'layered',corners:'bands',roofFeature:'vents'},
  service: {windows:'paired',surround:'brick',cornice:'dentils',corners:'brick',roofFeature:'vents'},
  studio: {windows:'paired',surround:'brick',cornice:'timber',corners:'brick',roofFeature:'solar'}
}
const overrides={
  greek:{surround:'shutters',cornice:'minimal',roofFeature:'garden'},
  spanish:{surround:'columns',roofFeature:'pergola'},
  tuscany:{surround:'shutters',roofFeature:'pergola'},
  'stone-cottage':{windows:'small',surround:'brick',roofFeature:'chimney'},
  georgian:{windows:'tall',cornice:'dentils'},
  dutch:{windows:'tall',roofFeature:'finial'},
  'victorian-coast':{surround:'shutters',roofFeature:'finial'},
  brutalist:{surround:'fins',cornice:'minimal',corners:'posts',roofFeature:'vents'},
  'art-deco':{surround:'fins',cornice:'layered',corners:'bands',roofFeature:'finial'},
  eco:{surround:'timber',cornice:'timber',roofFeature:'garden'},
  cullen:{surround:'timber',cornice:'timber',roofFeature:'pergola'},
  conservatory:{surround:'columns',roofFeature:'garden'},
  nordic:{surround:'shutters',cornice:'timber'},
  japanese:{windows:'paired',cornice:'timber',roofFeature:'vents'}
}

export const buildingCharacters=Object.fromEntries(Object.entries(facadeStyles).map(([id,finish])=>
  [id,{id,finish:id,...treatments[finish.facade],...overrides[id]}]))

export function buildingCharacter(id) {return buildingCharacters[id]}

export function chooseBuildingCharacters(options,count,seed,recent=[]) {
  const direction=architectureDirection(options.direction)
  const choices=options.facadeStyle?[options.facadeStyle]:direction?.facades??
    Object.keys(facadeStyles).filter(id=>facadeStyles[id].theme===options.style)
  const used=new Map()
  for(const ids of recent.slice(-8)) for(const id of ids??[]) used.set(id,(used.get(id)??0)+1)
  let state=seed>>>0
  const noise=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/0x100000000}
  const ranked=choices.map(id=>({id,rank:(used.get(id)??0)+noise()})).sort((a,b)=>a.rank-b.rank)
  return Array.from({length:count},(_,i)=>ranked[i%ranked.length].id)
}

export function buildCharacterCornice(a,x,y,z,length,[wall,trim,frame],character) {
  const kind=character.cornice
  if(kind==='minimal') {a.strip('brick',x,y,z,length,trim);return}
  a.strip('plate',x,y,z,length,wall)
  for(let dx=0;dx<length;) {
    const span=[6,4,3,2,1].find(size=>size<=length-dx)
    a.put('plate',x+dx,y+1,z-1,span,2,kind==='timber'?frame:trim)
    dx+=span
  }
  for(let dx=0;dx<length;dx++) {
    if(kind!=='dentils'||dx%2===0) a.add(kind==='dentils'?'6141':'3070b',x+dx,y+2,z-1,kind==='timber'?frame:trim)
  }
  a.strip('plate',x,y+2,z,length,trim)
}

export function buildCharacterRoof(a,b,y,palette,character,peak) {
  if(!character)return
  const [,trim,frame,,accent]=palette
  if(peak&&character.roofFeature==='finial'&&a.exposedStud(peak.x,peak.y,peak.z)&&
    a.clearVolume(peak.x,peak.y,peak.z,1,8,1)) {
    a.step('Установите навершие на коньке')
    a.add('3062b',peak.x,peak.y,peak.z,trim)
    a.add('6141',peak.x,peak.y+3,peak.z,frame)
    a.add('3062b',peak.x,peak.y+4,peak.z,frame)
    a.add('98138',peak.x,peak.y+7,peak.z,frame)
  }
  // Only free, studded patches of the roof can carry equipment. This also keeps
  // roof lights, chimneys, parapets and removable roof sections clear.
  if(!['terrace','flat','lantern','monitor','setback'].includes(b.roof))return
  const feature=character.roofFeature
  const pergola=feature==='pergola', garden=feature==='garden'
  const w=pergola?4:2,d=pergola?4:feature==='solar'?3:2
  let placed=0
  for(let z=b.z1-d-1;z>=b.z0+2;z-=d+1) for(let x=b.x0+1;x+w<b.x1;x+=w+1) {
    if(placed>=(pergola?1:2)||!a.clearVolume(x,y,z,w,pergola?8:6,d)||
      !Array.from({length:w*d},(_,i)=>a.exposedStud(x+i%w,y,z+Math.floor(i/w))).every(Boolean))continue
    if(pergola) {
      a.step('Соберите деревянную перголу на крыше')
      for(const px of [x,x+3]) for(const pz of [z,z+3]) for(const dy of [0,3]) a.add('3062b',px,y+dy,pz,'brown')
      for(const pz of [z,z+3]) a.put('plate',x,y+6,pz,4,1,'brown')
      for(const px of [x,x+1,x+3]) a.put('plate',px,y+7,z,1,4,'brown')
    } else if(garden) {
      a.step('Поставьте кадки озеленения на крыше')
      a.add('92947',x,y,z,'brown')
      a.add('4032a',x,y+3,z,trim)
      a.add('32607',x,y+4,z,'leafGreen',180)
      a.add('24866',x,y+5,z,accent)
    } else if(feature==='solar') {
      a.step('Установите наклонные солнечные панели')
      a.put('plate',x,y,z,2,3,frame)
      a.add('3298',x,y+1,z,'blue')
    } else if(feature==='vents') {
      a.step('Соберите вентиляционные блоки крыши')
      a.put('brick',x,y,z,2,2,trim)
      for(const dz of [0,1]) a.add('2412b',x,y+3,z+dz,frame)
    } else return
    placed++
  }
}
