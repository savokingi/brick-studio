import {catalog,colors} from './catalog.js'
import {inventory,newArchitecturalModel} from './generator.js'
import {createViewer,loadParts} from './viewer.js'

export const homeModels = [
  {
    name:'Пекарня', style:'Европейская классика', poster:'brand/home-bakery.webp?render=1280', posterLarge:'brand/home-bakery-large.webp',
    options:{type:'bakery',facadeStyle:'english-shop',buildingForm:'corner-lot'}, seed:23119
  },
  {
    name:'Кафе', style:'Ар-деко', poster:'brand/home-cafe.webp?render=1280', posterLarge:'brand/home-cafe-large.webp',
    options:{type:'cafe',facadeStyle:'art-deco',buildingForm:'upper-monitor'}, seed:62404
  },
  {
    name:'Жилой дом', style:'Приморская архитектура', poster:'brand/home-house.webp?render=1280', posterLarge:'brand/home-house-large.webp',
    options:{type:'home',facadeStyle:'chalk-coast',buildingForm:'upper-gable'}, seed:82147
  }
]

export function createHomeModel(sample) {
  return newArchitecturalModel(
    {width:24,depth:24,floors:2,mode:'solo',...sample.options}, [],
    {nextSeed:()=>sample.seed}
  )
}

export function describeHomeModel(model) {
  const {parts,steps,options:{width,depth}}=model
  const items=inventory(parts)
  return {
    items, width, depth, partCount:parts.length,
    shapeCount:new Set(items.map(item=>item.id)).size,
    colorCount:new Set(items.map(item=>item.color)).size,
    steps:steps.flatMap((step,index)=>{
      const end=steps[index+1]?.start??parts.length
      return end>step.start?[{...step,index,end}]:[]
    })
  }
}

const views = {
  all:{caption:'Перетаскивайте мышью или пальцем, чтобы вращать', settings:{view:'all'}},
  exploded:{caption:'Съёмные модули по этажам', settings:{view:'exploded'}},
  plan:{caption:'Первый этаж, вид сверху', settings:{view:'plan',floor:0}}
}

const numbers=new Intl.NumberFormat('ru-RU')
const inventoryLimit=6
const posterNote='Выберите постройку и откройте её в 3D'

function renderParts(list,items,base) {
  if(!list) return
  const rows=items.map(({id,color,label,count})=>{
    const row=document.createElement('li')
    row.className='home-part-row'
    const image=document.createElement('img')
    image.alt=''
    image.loading='lazy'
    image.addEventListener('error',()=>{image.style.visibility='hidden'},{once:true})
    image.src=base+'part-images/'+id+(catalog[id]?.kind==='baseplate'?'.png':'.webp')
    const name=document.createElement('span')
    name.className='home-part-label'
    const description=document.createElement('small')
    description.textContent=colors[color][0]+' · '+id
    name.append(label,description)
    const quantity=document.createElement('strong')
    quantity.textContent='× '+numbers.format(count)
    row.append(image,name,quantity)
    return row
  })
  list.replaceChildren(...rows)
}

export function mountHomePreview(root,base) {
  const poster=root.querySelector('.home-poster')
  const canvas=root.querySelector('.home-canvas')
  const counter=root.querySelector('.home-model-index')
  const name=root.querySelector('.home-model-name')
  const style=root.querySelector('.home-model-style')
  const note=root.querySelector('.home-preview-note')
  const openButton=root.querySelector('.home-open-scene')
  const controls=root.querySelector('.home-scene-controls')
  const play=root.querySelector('.home-play')
  const modelButtons=[...root.querySelectorAll('[data-home-model]')]
  const viewButtons=[...root.querySelectorAll('[data-home-view]')]
  const panelButtons=[...root.querySelectorAll('[data-home-panel]')]
  const panels=[...root.querySelectorAll('[data-home-content]')]
  const inventoryList=root.querySelector('[data-home-inventory]')
  const inventoryNote=root.querySelector('[data-home-inventory-note]')
  const total=root.querySelector('[data-home-total]')
  const shapes=root.querySelector('[data-home-shapes]')
  const colorCount=root.querySelector('[data-home-colors]')
  const dimensions=root.querySelector('[data-home-dimensions]')
  const stepIndex=root.querySelector('[data-home-step-index]')
  const stepTitle=root.querySelector('[data-home-step-title]')
  const stepTotal=root.querySelector('[data-home-step-total]')
  const stepList=root.querySelector('[data-home-step-parts]')
  const stepPrev=root.querySelector('[data-home-step-prev]')
  const stepNext=root.querySelector('[data-home-step-next]')
  const models=new Map()
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  let selected=0, view='all', panel='inventory', step=0
  let active=false, available=false, ready=false, viewer, loading=false, blocked=false
  let example, stages=[], stage=0, timer

  poster.addEventListener('error',()=>{
    if(poster.dataset.fallback==='true') return
    poster.dataset.fallback='true'
    poster.removeAttribute('srcset')
    poster.src=base+'brand/studio-home-hero.png'
    poster.alt='Иллюстрация постройки из деталей LEGO'
  })

  function showPoster() {
    const sample=homeModels[selected]
    root.dataset.model=sample.options.type
    root.dataset.scene='poster'
    openButton.hidden=blocked
    controls.hidden=true
    play.hidden=true
    const source=base+sample.poster
    if(poster.dataset.source!==source) {
      poster.dataset.source=source
      poster.dataset.fallback='false'
      poster.alt='Изображение модели «'+sample.name+'»'
      poster.srcset=base+sample.poster+' 1280w, '+base+sample.posterLarge+' 2560w'
      poster.src=source
    }
  }

  function updateStep() {
    const current=example?.steps[step]
    if(stepIndex) stepIndex.textContent=current?'Шаг '+numbers.format(step+1)+' из '+numbers.format(example.steps.length):''
    if(stepTitle) stepTitle.textContent=current?.title??''
    if(stepTotal) stepTotal.textContent=current?numbers.format(current.end-current.start):''
    if(stepPrev) stepPrev.disabled=step===0
    if(stepNext) stepNext.disabled=!current||step>=example.steps.length-1
    renderParts(stepList,current?inventory(example.model.parts.slice(current.start,current.end)):[],base)
  }

  function updateExample() {
    try {
      if(!models.has(selected)) {
        const model=createHomeModel(homeModels[selected])
        models.set(selected,{model,...describeHomeModel(model)})
      }
      example=models.get(selected)
    }
    catch {
      example=undefined
      note.textContent='Не удалось построить модель. Попробуйте ещё раз или выберите другую постройку.'
    }
    const items=example?.items??[]
    if(total) total.textContent=example?numbers.format(example.partCount):''
    if(shapes) shapes.textContent=example?numbers.format(example.shapeCount):''
    if(colorCount) colorCount.textContent=example?numbers.format(example.colorCount):''
    if(dimensions) dimensions.textContent=example?numbers.format(example.width)+' × '+numbers.format(example.depth):''
    if(inventoryNote) inventoryNote.textContent=items.length>inventoryLimit
      ? 'Показано '+numbers.format(inventoryLimit)+' из '+numbers.format(items.length)+' позиций'
      : ''
    renderParts(inventoryList,items.slice(0,inventoryLimit),base)
    updateStep()
  }

  function updatePanels() {
    for(const button of panelButtons) button.setAttribute('aria-pressed',String(button.dataset.homePanel===panel))
    for(const content of panels) content.hidden=content.dataset.homeContent!==panel
  }

  function updateView() {
    for(const button of viewButtons) {
      button.setAttribute('aria-pressed',String(panel==='inventory'&&!stages.length&&button.dataset.homeView===view))
    }
  }

  function stopAssembly() {
    clearTimeout(timer)
    timer=undefined
    stages=[]
    stage=0
    play.textContent='Показать сборку'
  }

  function nextStage() {
    const {end,section}=stages[stage++]
    const {model}=example
    viewer.show({...model,parts:model.parts.slice(0,end)},{view:'all'})
    if(stage===stages.length) {
      stopAssembly()
      updateView()
      note.textContent='Модель собрана'
      return
    }
    note.textContent=stage+' / '+stages.length+' · '+section
    if(motion.matches) {
      timer=undefined
      play.textContent='Следующий этап'
    }
    else {
      play.textContent='Остановить сборку'
      timer=setTimeout(nextStage,520)
    }
  }

  function renderModel(resetCamera=true) {
    if(!ready||!active||blocked||!example) return
    try {
      const current=panel==='instructions'?example.steps[step]:undefined
      const moveFocus=document.activeElement===openButton
      const settings=current?{view:'all',step:current.index}:views[view].settings
      viewer.show(example.model,settings)
      if(resetCamera) viewer.reset(settings.view)
      root.dataset.scene='live'
      openButton.hidden=true
      controls.hidden=false
      play.hidden=false
      updateView()
      note.textContent=current
        ?'Цветом выделены детали текущего шага'
        :views[view].caption
      if(moveFocus) viewButtons[0].focus({preventScroll:true})
    }
    catch {
      showPoster()
      note.textContent='Не удалось показать постройку в 3D. Попробуйте ещё раз или выберите другую модель.'
    }
  }

  async function activate() {
    if(!active||loading||blocked) return
    if(!example) updateExample()
    if(!example) return
    if(ready) {
      renderModel()
      return
    }
    loading=true
    openButton.setAttribute('aria-disabled','true')
    note.textContent='Загружаем геометрию деталей'
    try {
      if(!available) {
        await loadParts()
        available=true
      }
      if(!active) return
      viewer=createViewer(canvas,()=>{
        blocked=true
        showPoster()
        note.textContent='3D недоступно в этом браузере. На изображении показана вся модель.'
      })
      if(blocked) return
      viewer.setGrid(false)
      await viewer.ready
      ready=true
      renderModel()
    }
    catch {
      available=false
      blocked=false
      showPoster()
      note.textContent='Не удалось загрузить 3D. На изображении показана вся модель. Попробуйте открыть её снова.'
    }
    finally {
      loading=false
      openButton.removeAttribute('aria-disabled')
    }
  }

  for(const button of modelButtons) {
    button.addEventListener('click',()=>{
      const index=Number(button.dataset.homeModel)
      if(selected===index) return
      stopAssembly()
      selected=index
      step=0
      for(const item of modelButtons) item.setAttribute('aria-pressed',String(button===item))
      const sample=homeModels[index]
      if(counter) counter.textContent=String(index+1).padStart(2,'0')
      name.textContent=sample.name
      style.textContent=sample.style
      showPoster()
      updateExample()
      if(ready) renderModel()
      else if(!loading&&!blocked&&example) {
        if(panel==='instructions') void activate()
        else note.textContent=posterNote
      }
    })
  }

  for(const button of viewButtons) {
    button.addEventListener('click',()=>{
      if(panel==='inventory'&&view===button.dataset.homeView&&!stages.length) return
      stopAssembly()
      panel='inventory'
      view=button.dataset.homeView
      updatePanels()
      renderModel()
    })
  }

  for(const button of panelButtons) {
    button.addEventListener('click',()=>{
      const target=button.dataset.homePanel
      if(panel===target) {
        if(panel==='instructions'&&root.dataset.scene!=='live') void activate()
        return
      }
      stopAssembly()
      panel=target
      if(panel==='instructions') view='all'
      updatePanels()
      if(ready) renderModel()
      else if(panel==='instructions') void activate()
    })
  }

  function moveStep(offset) {
    const next=step+offset
    if(panel!=='instructions'||!example||next<0||next>=example.steps.length) return
    const changeModule=example.steps[next].module!==example.steps[step].module
    step=next
    updateStep()
    renderModel(changeModule)
  }

  stepPrev?.addEventListener('click',()=>moveStep(-1))
  stepNext?.addEventListener('click',()=>moveStep(1))
  openButton.addEventListener('click',activate)
  play.addEventListener('click',()=>{
    if(!ready||!active||!example) return
    if(timer!==undefined) {
      stopAssembly()
      renderModel()
      return
    }
    if(!stages.length) {
      const {model}=example
      panel='inventory'
      view='all'
      updatePanels()
      viewer.show(model,{view:'all'})
      viewer.reset('all')
      stages=model.steps.slice(1).flatMap((step,index)=>{
        const previous=model.steps[index]
        if(step.section===previous.section||step.start<=previous.start) return []
        return [{end:step.start,section:previous.section}]
      })
      if(stages.at(-1)?.end!==model.parts.length) {
        stages.push({end:model.parts.length,section:'Завершение'})
      }
      updateView()
    }
    nextStage()
  })
  motion.addEventListener('change',()=>{
    if(!motion.matches||timer===undefined) return
    clearTimeout(timer)
    timer=undefined
    play.textContent='Следующий этап'
  })
  root.querySelector('[data-home-reset]').addEventListener('click',()=>viewer?.reset(view))
  for(const button of root.querySelectorAll('[data-home-zoom]')) {
    button.addEventListener('click',()=>viewer?.zoom(Number(button.dataset.homeZoom)))
  }
  // The page keeps its normal scroll behavior over the model.
  canvas.addEventListener('wheel',event=>event.stopPropagation(),{capture:true,passive:true})

  updatePanels()
  updateExample()

  return {
    show() {
      active=true
      if(ready) renderModel()
      else if(available&&!blocked) void activate()
    },
    hide() {
      active=false
      stopAssembly()
    }
  }
}

