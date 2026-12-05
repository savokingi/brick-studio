import {newArchitecturalModel} from './generator.js'
import {createViewer,loadParts} from './viewer.js'

export const homeModels = [
  {
    name:'Пекарня', style:'Европейская классика', poster:'brand/home-bakery.webp',
    options:{type:'bakery',facadeStyle:'english-shop',buildingForm:'corner-lot'}, seed:23119
  },
  {
    name:'Кафе', style:'Ар-деко', poster:'brand/home-cafe.webp',
    options:{type:'cafe',facadeStyle:'art-deco',buildingForm:'upper-monitor'}, seed:62404
  },
  {
    name:'Жилой дом', style:'Приморская архитектура', poster:'brand/home-house.webp',
    options:{type:'home',facadeStyle:'chalk-coast',buildingForm:'upper-gable'}, seed:82147
  }
]

export function createHomeModel(sample) {
  return newArchitecturalModel(
    {width:24,depth:24,floors:2,mode:'solo',...sample.options}, [],
    {nextSeed:()=>sample.seed}
  )
}

const views = {
  all:{caption:'Перетаскивайте мышью или пальцем, чтобы вращать', settings:{view:'all'}},
  exploded:{caption:'Съёмные модули по этажам', settings:{view:'exploded'}},
  plan:{caption:'Первый этаж, вид сверху', settings:{view:'plan',floor:0}}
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
  const models=new Map()
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  let selected=0, view='all', active=false, available=false, viewer, loading=false, blocked=false
  let model, stages=[], stage=0, timer

  poster.addEventListener('error',()=>{
    if(poster.dataset.fallback==='true') return
    poster.dataset.fallback='true'
    poster.src=base+'brand/studio-home-hero.png'
    poster.alt='Иллюстрация постройки из деталей LEGO'
  })

  function showPoster() {
    const sample=homeModels[selected]
    root.dataset.model=sample.options.type
    root.dataset.scene='poster'
    poster.dataset.fallback='false'
    poster.alt='Изображение модели «'+sample.name+'»'
    poster.src=base+sample.poster
  }

  function updateView() {
    for(const button of viewButtons) button.setAttribute('aria-pressed',String(button.dataset.homeView===view))
    note.textContent=views[view].caption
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
    viewer.show({...model,parts:model.parts.slice(0,end)},{view:'all'})
    if(stage===stages.length) {
      stopAssembly()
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

  function renderModel() {
    if(!viewer||!active||blocked) return
    stopAssembly()
    model=undefined
    try {
      if(!models.has(selected)) models.set(selected,createHomeModel(homeModels[selected]))
      model=models.get(selected)
      const moveFocus=document.activeElement===openButton
      viewer.show(model,views[view].settings)
      viewer.reset(view)
      root.dataset.scene='live'
      openButton.hidden=true
      controls.hidden=false
      play.hidden=false
      updateView()
      if(moveFocus) viewButtons[0].focus({preventScroll:true})
    }
    catch {
      models.delete(selected)
      note.textContent='Не удалось построить 3D-модель. Выберите другую постройку.'
    }
  }

  async function activate() {
    if(loading||blocked) return
    loading=true
    openButton.setAttribute('aria-disabled','true')
    note.textContent='Загружаем геометрию деталей'
    try {
      if(!available) {
        await loadParts()
        available=true
      }
      if(!active) return
      if(!viewer) {
        viewer=createViewer(canvas,()=>{
          blocked=true
          showPoster()
          openButton.hidden=true
          controls.hidden=true
          note.textContent='3D недоступно в этом браузере'
        })
        if(blocked) return
        viewer.setGrid(false)
        // The page keeps its normal scroll behavior over the model.
        canvas.addEventListener('wheel',event=>event.stopPropagation(),{capture:true,passive:true})
        await viewer.ready
      }
      renderModel()
    }
    catch {
      available=false
      note.textContent='Не удалось загрузить детали. Попробуйте ещё раз.'
    }
    finally {
      loading=false
      openButton.removeAttribute('aria-disabled')
    }
  }

  for(const [index,button] of modelButtons.entries()) {
    button.addEventListener('click',()=>{
      if(selected===index) return
      selected=index
      for(const [position,item] of modelButtons.entries()) item.setAttribute('aria-pressed',String(index===position))
      const sample=homeModels[index]
      counter.textContent=String(index+1).padStart(2,'0')
      name.textContent=sample.name
      style.textContent=sample.style
      showPoster()
      if(viewer) renderModel()
      else if(!loading&&!blocked) note.textContent='Выберите постройку и откройте её в 3D'
    })
  }

  for(const button of viewButtons) {
    button.addEventListener('click',()=>{
      if(view===button.dataset.homeView&&!stages.length) return
      view=button.dataset.homeView
      updateView()
      renderModel()
    })
  }

  openButton.addEventListener('click',activate)
  play.addEventListener('click',()=>{
    if(!model) return
    if(timer!==undefined) {
      renderModel()
      return
    }
    if(!stages.length) {
      view='all'
      updateView()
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
    }
    nextStage()
  })
  root.querySelector('[data-home-reset]').addEventListener('click',()=>viewer?.reset(view))
  for(const button of root.querySelectorAll('[data-home-zoom]')) {
    button.addEventListener('click',()=>viewer?.zoom(Number(button.dataset.homeZoom)))
  }

  return {
    show() {
      active=true
      if(viewer) renderModel()
      else if(available) void activate()
    },
    hide() {
      active=false
      stopAssembly()
    }
  }
}

