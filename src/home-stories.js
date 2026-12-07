import './home-stories.css'
import {createHomeModel,homeModels} from './home-preview.js'

// Each placement sets the horizontal centre, foot and width as percentages.
// Houses in the foreground come last so they cover the far roofs naturally.
const cityPlacements=[
  {wide:[56,47,17], narrow:[2,34,27]},
  {wide:[66,40,18], narrow:[17,30,26]},
  {wide:[76,46,15], narrow:[32,35,22]},
  {wide:[84,37,19], narrow:[46,28,25]},
  {wide:[95,40,18], narrow:[63,34,24]},
  {wide:[103,32,17],narrow:[79,31,26]},
  {wide:[106,58,22],narrow:[97,37,24]},
  {wide:[0,80,19],  narrow:[-1,62,28]},
  {wide:[13,73,20], narrow:[13,57,25]},
  {wide:[25,79,22], narrow:[27,64,28]},
  {wide:[38,72,21], narrow:[42,59,25]},
  {wide:[51,69,23], narrow:[56,63,29]},
  {wide:[64,64,21], narrow:[69,55,26]},
  {wide:[76,68,24], narrow:[82,61,28]},
  {wide:[92,62,26], narrow:[99,58,27]},
  {wide:[-4,100,24],narrow:[-4,95,31]},
  {wide:[8,104,23], narrow:[9,94,30]},
  {wide:[21,99,24], narrow:[22,98,28]},
  {wide:[34,94,23], narrow:[34,87,29]},
  {wide:[48,101,25],narrow:[46,96,31]},
  {wide:[61,103,23],narrow:[59,100,29]},
  {wide:[74,96,26], narrow:[72,90,30]},
  {wide:[87,101,24],narrow:[86,99,29]},
  {wide:[102,96,24],narrow:[100,90,32]}
]

function cityPanorama(base) {
  return cityPlacements.map(({wide:[x,foot,width],narrow:[mobileX,mobileFoot,mobileWidth]},index)=>{
    const number=String(index+1).padStart(2,'0')
    return `<img src="${base}brand/city/house-${number}.webp" width="768" height="576" alt=""
      loading="lazy" decoding="async" style="--city-x:${x}%;--city-foot:${foot}%;--city-width:${width}%;
      --city-mobile-x:${mobileX}%;--city-mobile-foot:${mobileFoot}%;--city-mobile-width:${mobileWidth}%">`
  }).join('')
}

export function homeStories(base) {
  return `
    <section class="home-inside" aria-labelledby="home-inside-title">
      <div class="home-wrap home-inside-layout">
        <div class="home-inside-intro">
          <h2 id="home-inside-title" tabindex="-1">Что над пекарней?</h2>
          <p>Поднимитесь на второй этаж. За фасадом есть и рабочие пространства, и комнаты пекаря.</p>
        </div>
        <figure class="home-plan-sheet">
          <svg class="home-plan-drawing" role="img" aria-labelledby="home-plan-title" viewBox="0 0 16 16"></svg>
          <figcaption class="home-plan-caption">План помещений пекарни</figcaption>
        </figure>
        <div class="home-inside-browser">
          <div class="home-plan-floors" role="group" aria-label="Этаж пекарни"></div>
          <div class="home-plan-rooms" role="group" aria-label="Комнаты на этаже"></div>
          <ul class="home-plan-contents" aria-live="polite" aria-label="Предметы в выбранной комнате"></ul>
          <p class="home-plan-error" hidden>Не удалось открыть план пекарни</p>
        </div>
      </div>
    </section>
    <section class="home-street" aria-labelledby="home-street-title">
      <div class="home-wrap home-street-intro">
        <h2 id="home-street-title" tabindex="-1">Один участок.<br>Тысячи домов.</h2>
        <p>Фасады, крыши и планировки дают тысячи уникальных сочетаний. Кирпичик подбирает проект под ваши настройки и детали.</p>
        <button type="button" class="home-button home-street-start" data-home-action="start">Создать свою постройку <span aria-hidden="true">↗</span></button>
      </div>
      <div class="home-city-panorama" aria-hidden="true">${cityPanorama(base)}</div>
    </section>`
}

const floorLabel=plan=>plan.attic?'Чердак':(plan.floor+1)+'-й этаж'

function rectangle({x,z,w,d},className,extra='') {
  return `<rect class="${className}" x="${x}" y="${z}" width="${w}" height="${d}" ${extra}/>`
}

export function mountHomeStories(root) {
  const section=root.querySelector('.home-inside')
  const drawing=section.querySelector('.home-plan-drawing')
  const caption=section.querySelector('.home-plan-caption')
  const floorControls=section.querySelector('.home-plan-floors')
  const roomControls=section.querySelector('.home-plan-rooms')
  const contents=section.querySelector('.home-plan-contents')
  let plans=[], floorIndex=0, roomIndex=0

  function update() {
    const plan=plans[floorIndex]
    const room=plan.zones[roomIndex]
    const {x,z,w,d}=plan.usable
    drawing.setAttribute('viewBox',[x-1,z-1,w+2,d+2].join(' '))
    drawing.innerHTML=`
      <title id="home-plan-title"></title>
      <defs>
        <pattern id="home-stud-grid" width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M1 0H0V1" fill="none" stroke="#262821" stroke-opacity=".16" stroke-width=".06"/>
        </pattern>
      </defs>
      ${rectangle(plan.usable,'home-plan-outline')}
      ${plan.zones.map((zone,index)=>rectangle(zone.bounds,'home-plan-zone',index===roomIndex?'data-selected=""':'')).join('')}
      ${rectangle(plan.usable,'home-plan-grid')}
      ${plan.objects.map(item=>rectangle(item,'home-plan-object',item.roomId===room?.id?'data-selected=""':'')).join('')}
      ${(plan.stair??[]).flatMap(stair=>stair.treads??[]).map(tread=>rectangle(tread,'home-plan-step')).join('')}
      ${plan.entrance?rectangle(plan.entrance,'home-plan-entry'):''}`
    const label='Пекарня · '+floorLabel(plan)
    drawing.querySelector('title').textContent=room?label+' · '+room.label:label
    caption.textContent=label+' · вид сверху'
    for(const [index,button] of [...floorControls.children].entries()) button.setAttribute('aria-pressed',String(index===floorIndex))
    for(const [index,button] of [...roomControls.children].entries()) button.setAttribute('aria-pressed',String(index===roomIndex))
    const objects=plan.objects.filter(item=>item.roomId===room?.id)
    const labels=objects.length?objects.map(item=>item.name):['В этой комнате нет мебели']
    contents.replaceChildren(...labels.map(name=>{
      const item=document.createElement('li')
      item.textContent=name
      return item
    }))
  }

  function option(label,select) {
    const button=document.createElement('button')
    button.type='button'
    button.textContent=label
    button.onclick=select
    return button
  }

  function setRooms() {
    roomControls.replaceChildren(...plans[floorIndex].zones.map((room,index)=>option(room.label,()=>{
      roomIndex=index
      update()
    })))
  }

  function load() {
    try {
      plans=createHomeModel(homeModels[0]).interiors.filter(plan=>plan.usable&&plan.zones?.length)
      if(!plans.length) throw new Error('В примере нет плана помещений')
      floorControls.replaceChildren(...plans.map((plan,index)=>option(floorLabel(plan),()=>{
        if(floorIndex===index) return
        floorIndex=index
        roomIndex=0
        setRooms()
        update()
      })))
      setRooms()
      update()
    }
    catch {
      section.querySelector('.home-plan-error').hidden=false
      section.querySelector('.home-plan-sheet').hidden=true
    }
  }

  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting)) return
    observer.disconnect()
    load()
  },{root,rootMargin:'320px'})
  observer.observe(section)
}
