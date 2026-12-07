import './home-stories.css'
import {createHomeModel,homeModels} from './home-preview.js'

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
      <div class="home-wrap">
        <div class="home-street-intro">
          <h2 id="home-street-title" tabindex="-1">Один участок.<br>Тысячи домов.</h2>
          <div class="home-street-copy">
            <p>Форма, фасад, крыша и планировка складываются в тысячи разных построек. Кирпичик создаёт новый вариант под ваши настройки и детали.</p>
            <p>Здесь — три примера на участке <strong>24 × 24 пина</strong>. У каждого свой силуэт и жизнь внутри.</p>
            <button type="button" class="home-button home-street-start" data-home-action="start">Создать свою постройку <span aria-hidden="true">↗</span></button>
          </div>
        </div>
        <div class="home-street-models">
          ${homeModels.map(sample=>`
            <figure class="home-street-model">
              <img src="${base+sample.poster}" width="1280" height="960" alt="" loading="lazy" decoding="async">
              <figcaption><strong>${sample.name}</strong><span>${sample.style}</span></figcaption>
            </figure>`).join('')}
        </div>
      </div>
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
