import {catalog,colors,inventoryColor,isTransparent} from './catalog.js'
import availability from './availability.json' with {type:'json'}
import {moduleRemoval} from './module-removal.js'
import {validateSitePlan} from './site-plan.js'

export const baseplateSizes={
  '16x16':{id:'3867',w:16,d:16,rotation:0},
  '16x32':{id:'3857',w:16,d:32,rotation:90},
  '32x16':{id:'3857',w:32,d:16,rotation:0},
  '32x32':{id:'3811',w:32,d:32,rotation:0},
  '48x48':{id:'4186',w:48,d:48,rotation:0}
}
export const baseplateColors=size=>Object.keys(colors).filter(color=>
  !isTransparent(color)&&availability[baseplateSizes[size]?.id]?.[inventoryColor(color)])

export function foundationPreferences(options) {
  return {foundation:options.foundation==='baseplate'?'baseplate':'built',
    baseplateSize:Object.hasOwn(baseplateSizes,options.baseplateSize)?options.baseplateSize:'auto',
    baseplateColor:Object.hasOwn(colors,options.baseplateColor)&&!isTransparent(options.baseplateColor)?options.baseplateColor:'auto',
    baseplateCover:options.baseplateCover==='finished'?'finished':'bare'}
}

export function resolveFoundation(options,stock) {
  if(options.foundation!=='baseplate') return options
  const choices=[]
  let planDoesNotFit=false
  for(const [size,plate] of Object.entries(baseplateSizes)) {
    if(options.baseplateSize!=='auto'&&options.baseplateSize!==size) continue
    if(options.mode==='street'&&(plate.w<24||plate.d<18)) continue
    if(options.sitePlan&&validateSitePlan(options.sitePlan,plate.w,plate.d)) {planDoesNotFit=true;continue}
    for(const color of baseplateColors(size)) {
      if(options.baseplateColor!=='auto'&&options.baseplateColor!==color) continue
      const count=stock?.get(plate.id+'|'+inventoryColor(color))??0
      if(stock&&count<1) continue
      choices.push({...plate,size,color,count})
    }
  }
  if(!choices.length&&planDoesNotFit) throw Error('План участка не помещается на выбранной пластине. Выберите пластину больше или измените зоны участка.')
  if(!choices.length) throw Error(stock?
    'В коллекции нет подходящей пластины-основания. Добавьте её в «Мои наборы», измените размер или цвет пластины.':
    'Для этого размера, цвета и режима нет подходящей пластины. Для улицы выберите 32 × 32 или 48 × 48.')
  const preferred=['brightGreen','leafGreen','gray','white','royalBlue','tan','black']
  const colorRank=color=>{const rank=preferred.indexOf(color);return rank<0?preferred.length:rank}
  const rank=plate=>{
    const area=plate.w*plate.d
    const fits=plate.w>=options.width&&plate.d>=options.depth
    const orientation=Math.abs(plate.w/plate.d-options.width/options.depth)
    return (stock?-area:(fits?area:10000+Math.abs(area-options.width*options.depth)))+
      orientation*10+colorRank(plate.color)*0.1
  }
  choices.sort((a,b)=>rank(a)-rank(b)||b.count-a.count)
  const plate=choices[0]
  return {...options,width:plate.w,depth:plate.d,baseplateSize:plate.size,baseplateColor:plate.color}
}

export function foundationPlate(options) {
  const plate=baseplateSizes[options.baseplateSize]
  if(options.foundation!=='baseplate'||!plate||!baseplateColors(options.baseplateSize).includes(options.baseplateColor)) {
    throw Error('Выберите размер и доступный цвет пластины-основания.')
  }
  return {...plate,color:options.baseplateColor}
}

export function foundationDescription(options) {
  if(options.foundation!=='baseplate') return 'Составная платформа'
  const plate=foundationPlate(options)
  return 'Пластина '+plate.w+' × '+plate.d+' · '+colors[plate.color][0].toLowerCase()
}

export function ownedBaseplate(size,color,quantity) {
  const plate=baseplateSizes[size]
  if(!plate||!baseplateColors(size).includes(color)) throw Error('Выберите доступный размер и цвет пластины.')
  if(!Number.isInteger(quantity)||quantity<1||quantity>999) throw Error('Укажите от 1 до 999 пластин.')
  const colorId=inventoryColor(color)
  return {id:'baseplate-'+plate.id+'-'+colorId,kind:'baseplate',title:catalog[plate.id].label,
    quantity,parts:[[plate.id,colorId,1]]}
}

// Scene recipes retain their original elevations and saved variants. Replace
// only the site foundation, then rebuild contacts and instruction ranges.
export function onBaseplate(model,createAssembly) {
  if(model.options.foundation!=='baseplate') return model
  const plate=foundationPlate(model.options)
  const foundation={...plate,cover:model.options.baseplateCover}
  const placed=model.parts.filter(part=>catalog[part.id]?.kind==='baseplate')
  if(placed.length) {
    const [part]=placed
    if(placed.length!==1||part.id!==plate.id||part.color!==plate.color||part.x!==0||part.y!==0||part.z!==0||part.w!==plate.w||part.d!==plate.d) {
      throw Error('Пластина в проекте не соответствует выбранному основанию. Создайте новый вариант.')
    }
    return {...model,foundation}
  }
  const finished=model.options.baseplateCover==='finished',drop=finished?1:2
  const a=createAssembly(model.options)
  a.modules.push(...model.modules.map(module=>({...module,base:module.base?module.base-drop:0})))
  const first=a.add(plate.id,0,0,0,plate.color,plate.rotation)
  a.parts[first].element=availability[plate.id][inventoryColor(plate.color)]
  const prefix=[1],indices=new Map(),houses=new Map(model.houses.map(house=>[house.id,house]))
  const roadTile=part=>part.kind==='tile'&&model.streets.some(road=>part.x<road.x1&&part.x+part.w>road.x0&&part.z<road.z1&&part.z+part.d>road.z0)
  for(const [index,part] of model.parts.entries()) {
    const ground=part.module==='ground'&&part.role==='site'
    const keep=!(ground&&(part.y<2||part.y===2&&!finished&&!roadTile(part)))
    if(keep) {
      const y=part.y-(ground&&part.y===2&&!finished?1:drop)
      if(y<0) throw Error('Не удалось разместить постройку на готовой пластине.')
      const mount=part.mount==null?null:Array.isArray(part.mount)?part.mount.map(i=>indices.get(i)):indices.get(part.mount)
      if(part.mount!=null&&(mount===undefined||Array.isArray(mount)&&mount.includes(undefined))) throw Error('У вставки нет рамы.')
      a.context({module:part.module,building:houses.get(part.building)??null,floor:part.floor,role:part.role,cut:part.cut})
      const next=a.add(part.id,part.x,y,part.z,part.color,part.rotation,mount)
      Object.assign(a.parts[next],part,{y,mount})
      indices.set(index,next)
    }
    prefix.push(a.parts.length)
  }
  const remap=value=>{
    if(Array.isArray(value)) return value.map(remap)
    if(!value||typeof value!=='object') return value
    return Object.fromEntries(Object.entries(value).map(([key,item])=>
      [key,(key==='start'||key==='end')&&Number.isInteger(item)?prefix[item]:remap(item)]))
  }
  const lower=value=>{
    if(Array.isArray(value)) return value.map(lower)
    if(!value||typeof value!=='object') return value
    return Object.fromEntries(Object.entries(value).map(([key,item])=>
      [key,['y','base','roofY','lowerY'].includes(key)&&typeof item==='number'?item-drop:lower(item)]))
  }
  const steps=[{title:'Возьмите пластину-основание '+plate.w+' × '+plate.d+' пинов',start:0,module:'ground',section:'Основание'}]
  for(const [i,step] of model.steps.entries()) {
    const end=model.steps[i+1]?.start??model.parts.length
    if(prefix[end]>prefix[step.start]) steps.push({...step,start:prefix[step.start]})
  }
  return {...model,parts:a.parts,joins:a.joins,modules:a.modules,steps,houses:lower(model.houses),
    interiors:remap(model.interiors),skybridge:lower(model.skybridge),foundation,
    lift:model.lift?moduleRemoval(a.parts,a.modules,model.options.width):undefined}
}
