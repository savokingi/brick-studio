import {createAssembly} from './scene.js'
import {buildSiteUse} from './site-usage.js'
import {colors,inventoryColor} from './catalog.js'
import availability from './availability.json' with {type:'json'}

export const districtSlots={park:'Сквер',passage:'Переулок'}
export const districtLimit=6

export function buildDistrict(slots) {
  if(!slots.length||slots.length>districtLimit||!slots.some(slot=>slot.model)) {
    throw Error('Добавьте в улицу хотя бы один сохранённый проект.')
  }
  const apron=4
  const depth=apron+Math.max(...slots.map(slot=>slot.model?.options.depth??12))
  let width=0
  const plots=slots.map(slot=>{
    const start=width
    width+=slot.model?.options.width??(slot.kind==='park'?12:8)
    return {...slot,start,end:width}
  })
  const options={width,depth}
  const a=createAssembly(options)
  a.addModule('ground','Улица',0)
  a.step('Перевяжите соседние основания поперечными пластинами')
  for(const plot of plots.slice(1)) a.put('plate',plot.start-2,0,0,4,2,'dark')
  for(const [index,plot] of plots.entries()) {
    const x0=plot.start,z0=0,x1=plot.end,z1=depth
    const start=x0+Number(index>0)*2,end=x1-Number(index<plots.length-1)*2
    a.deck({x0:start,z0,x1:end,z1:2},0,'dark')
    a.deck({x0,z0:2,x1,z1},0,'dark')
  }
  a.deck({x0:0,z0:0,x1:width,z1:depth},1,'dark',true,true)
  a.step('Соберите тротуар и бордюр вдоль всей улицы')
  for(const y of [2,3]) a.deck({x0:0,z0:0,x1:width,z1:apron},y,'gray',y===3)
  for(let z=0;z<apron;z++) a.strip('tile',0,4,z,width,z===0?'dark':'gray')
  for(const [slotIndex,plot] of plots.entries()) {
    if(!plot.model) {
      const {start:x0,end:x1}=plot
      a.step(plot.kind==='park'?'Разбейте сквер между домами':'Замостите проход во двор')
      for(const y of [2,3,4]) a.deck({x0,x1,z0:apron,z1:depth},y,plot.kind==='park'?'olive':'gray',y%2===0)
      if(plot.kind==='park') {
        // The landscape recipe begins at height 3 above its own plate surface.
        a.context({elevation:2,role:'landscape'})
        buildSiteUse(a,[{x0,x1,z0:apron+1,z1:Math.min(depth,apron+12),kind:'garden'}],{exteriorDetail:1,garden:1})
        a.context({elevation:0,role:'site'})
      } else {
        for(let z=apron;z<depth;z++) a.strip('tile',x0,5,z,x1-x0,z%5?'darkTan':'gray')
      }
      continue
    }
    const local=plot.model
    a.context({section:plot.name})
    const id=part=>part==='ground'||!part?'ground':'plot-'+slotIndex+'-'+part
    for(const module of local.modules??[]) if(id(module.id)!=='ground') {
      a.modules.push({id:id(module.id),label:module.label,base:module.base+2})
    }
    const indices=[]
    const steps=new Map(local.steps.map(step=>[step.start,step]))
    for(const [i,part] of local.parts.entries()) {
      a.context({module:id(part.module),role:part.role})
      const step=steps.get(i)
      if(step) a.step(step.title)
      const mount=part.mount==null?null:(Array.isArray(part.mount)?part.mount:[part.mount]).map(index=>indices[index])
      const rotation=part.rotation??(part.w<part.d?90:0)
      const index=a.add(part.id,plot.start+part.x,part.y+2,apron+part.z,part.color,rotation,mount)
      indices.push(index)
      a.parts[index].element=part.element
    }
    a.context({module:'ground',role:'site'})
  }
  for(const part of a.parts) {
    const stock=availability[part.id]
    if(!stock?.[inventoryColor(part.color)]) {
      part.color=['darkTan','dark','gray','brown',...Object.keys(colors)].find(color=>stock?.[inventoryColor(color)])
    }
    part.element=stock?.[inventoryColor(part.color)]
  }
  return {version:8,options,title:'Модульная улица',parts:a.parts,joins:a.joins,steps:a.steps,modules:a.modules,plots}
}
