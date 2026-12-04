import {buildingForms,facadeStyles} from './architecture-options.js'
import {architectureDirections} from './architecture-directions.js'
import {colors} from './catalog.js'
import './visual-picker.css'

const fields={direction:'Выберите архитектурное направление',facadeStyle:'Выберите стиль фасада',buildingForm:'Выберите форму постройки'}
const neutralPalette=['darkTan','tan','white','white','dark','dark','olive','glass']
const representative={old:'tudor',modern:'bauhaus',coastal:'greek'}
const color=key=>'#'+colors[key][1].toString(16).padStart(6,'0')
const point=([x,y,z])=>`${(80+x-z*.63).toFixed(1)},${(66+x*.25+z*.32-y).toFixed(1)}`
const surface=(vertices,fill)=>`<polygon points="${vertices.map(point).join(' ')}" fill="${fill}"/>`

function volume({x,z,w,d,h,base=0,roof='terrace'},palette,facade={}) {
  const [ground,upper,_,trim,frame,roofColor,accent,glass]=palette.map(color)
  const right=x+w,front=z+d
  const A=[x,h,z],B=[right,h,z],C=[right,h,front],D=[x,h,front]
  const panel=(vertices,fill)=>surface(vertices.map(([px,py,pz])=>[px,py+base,pz]),fill)
  let drawing=panel([[right,0,z],[right,0,front],C,B],upper)+
    panel([[x,0,front],[right,0,front],C,D],ground)

  if(h>=14) {
    const levels=h>22?2:1
    const bays=Math.min(facade.cadence??3,Math.max(1,Math.floor(w/9)))
    for(let level=0;level<levels;level++) {
      const bottom=5+level*9,top=bottom+5
      if(facade.facade==='ribbons') {
        drawing+=panel([[x+3,bottom,front],[right-3,bottom,front],[right-3,top,front],[x+3,top,front]],glass)
      } else {
        for(let bay=0;bay<bays;bay++) {
          const center=x+w*(bay+1)/(bays+1),half=['glass','shop','arcade'].includes(facade.facade)?3.1:2.1
          const window=[[center-half,bottom,front],[center+half,bottom,front],[center+half,top,front]]
          if(['arches','arcade'].includes(facade.facade)) window.push([center,top+2,front])
          window.push([center-half,top,front])
          drawing+=panel(window,glass)
        }
      }
      if(['bands','sills'].includes(facade.relief)) drawing+=panel([[x,bottom-1,front],[right,bottom-1,front],[right,bottom,front],[x,bottom,front]],trim)
    }
    if(['timber','logs'].includes(facade.facade)) {
      for(const post of [x+2,x+w/2,right-3]) drawing+=panel([[post,0,front],[post+1,0,front],[post+1,h,front],[post,h,front]],frame)
    }
    drawing+=panel([[right,6,z+d*.32],[right,6,z+d*.65],[right,12,z+d*.65],[right,12,z+d*.32]],glass)
  }

  const peak=Math.min(15,Math.max(7,w*.26)),mid=x+w/2
  if(roof==='shed') {
    const highLeft=[x,h+7,z],highRight=[right,h+7,z]
    drawing+=panel([B,C,highRight],upper)+panel([highLeft,highRight,C,D],roofColor)
  } else if(roof==='hip'||roof==='octagonal') {
    const rear=[mid,h+peak,z+d*.2],near=[mid,h+peak,front-d*.2]
    drawing+=panel([rear,B,C,near],frame)+panel([D,C,near],roofColor)+panel([A,D,near,rear],roofColor)
  } else if(['gable','aframe','snow','split'].includes(roof)) {
    const ridges=roof==='split'?2:1
    for(let ridge=0;ridge<ridges;ridge++) {
      const left=x+w*ridge/ridges,end=left+w/ridges,axis=(left+end)/2
      const base=roof==='aframe'?Math.min(h,5):h,top=h+(roof==='aframe'?peak+3:peak)
      const rear=[axis,top,z],near=[axis,top,front]
      drawing+=panel([[left,base,front],[end,base,front],near],accent)+
        panel([[left,base,z],rear,near,[left,base,front]],roof==='snow'?trim:roofColor)+
        panel([rear,[end,base,z],[end,base,front],near],roof==='snow'?upper:frame)
    }
  } else {
    drawing+=panel([A,B,C,D],roofColor)
    if(roof==='monitor'||roof==='lantern') {
      drawing+=volume({x:x+w*.28,z:z+d*.23,w:w*.44,d:d*.54,h:5,base:base+h,roof:'terrace'},
        [palette[7],palette[7],palette[2],palette[3],palette[4],palette[3],palette[6],palette[7]])
    }
  }
  if(facade.facade==='shop') drawing+=panel([[x+1,12,front],[right-1,12,front],[right-1,15,front+4],[x+1,15,front+4]],accent)
  return drawing
}

function architecturalPreview(form,facade) {
  const palette=facade?.palette??neutralPalette
  const lot=surface([[-43,0,-36],[43,0,-36],[43,0,36],[-43,0,36]],'#e5e3d8')
  if(form?.street) {
    const road=form.road+3, gap=form.gap, bias=form.bias
    const flat={h:13,roof:'shed'}
    const paved=surface([[-41,.2,-road],[41,.2,-road],[41,.2,road],[-41,.2,road]],'#b9b9ad')
    const first=volume({x:-36,z:-29,w:24+bias,d:17,h:17,roof:'gable'},palette,facade)
    const second=volume({x:-12+gap,z:-27,w:31-gap,d:15,h:13+bias,roof:'terrace'},palette,facade)
    const third=volume({...flat,x:24,z:form.street==='mews'?-32:-25,w:15,d:13},palette,facade)
    const opposite=form.street==='double'?volume({...flat,x:-20,z:road+3,w:28,d:19},palette,facade):''
    return lot+paved+first+second+third+opposite
  }
  const w=(form?.width??.69)*69,d=(form?.depth??.56)*53
  const roof=form?.roof??(facade?.theme==='modern'?'terrace':'gable')
  const h=roof==='aframe'?10:form?.setback?16:facade?.theme==='coastal'?20:24
  const x=form?.anchor==='side'?-37:-w/2,z=form?.wing?-d*.76:-d/2
  let drawing=lot
  if(form?.dock) {
    const [rise,span,length]=form.dock
    drawing=surface([[-43,0,-36],[43,0,-36],[43,0,36],[-43,0,36]],'#c5d8d8')+
      surface([[-35,1,-29],[35,1,-29],[35,1,length+rise],[-35,1,length+rise]],'#b9a98e')+
      surface([[-span,1,length],[span,1,length],[span,1,39],[-span,1,39]],'#ba9270')
  }
  if(form?.clipped) {
    const clipped=form.clipped*2
    const hull=[[x+clipped,0,z],[x+w-clipped,0,z],[x+w,0,z+clipped],[x+w,0,z+d-clipped],
      [x+w-clipped,0,z+d],[x+clipped,0,z+d],[x,0,z+d-clipped],[x,0,z+clipped]]
    const top=hull.map(([px,,pz])=>[px,h-6,pz])
    const inset=roof==='shed'?.92:roof==='hip'?.32:.44
    const crown=top.map(([px,,pz])=>[(px-x-w/2)*inset+x+w/2,
      roof==='shed'?h+8*(pz-z)/d:h+6,(pz-z-d/2)*inset+z+d/2])
    for(let side=2;side<=6;side++) {
      const next=(side+1)%hull.length
      drawing+=surface([hull[side],hull[next],top[next],top[side]],color(palette[side%2]))
    }
    for(let side=0;side<hull.length;side++) {
      const next=(side+1)%hull.length
      drawing+=surface([top[side],top[next],crown[next],crown[side]],color(palette[side%2===0?4:5]))
    }
    return drawing+surface(crown,color(palette[5]))
  }
  drawing+=volume({x,z,w,d,h,roof:form?.setback?'terrace':roof},palette,facade)
  if(form?.setback) {
    const inset=form.setback*1.6
    drawing+=volume({x:x+inset,z:z+inset/2,w:w-inset*1.4,d:d-inset*1.2,h:10,base:h,roof:roof==='setback'?'terrace':roof},palette,facade)
  }
  if(form?.wing) {
    const [fraction,extent,offset,height,wingRoof]=form.wing
    const wingW=Math.min(w*.45,w*fraction),wingD=Math.max(15,d*extent)
    const front=z+d+(offset>=0?-3:offset*2)
    if(form.branches==='cross') {
      drawing+=volume({x:x-w*.13,z:front-wingD*.45,w:w*1.26,d:wingD*.54,h:height*2,roof:wingRoof},palette,facade)
    } else {
      drawing+=volume({x:x+w-wingW,z:front,w:wingW,d:wingD,h:height*2,roof:wingRoof},palette,facade)
      if(['both','stagger'].includes(form.branches)) {
        drawing+=volume({x,z:front+(form.branches==='stagger'?6:0),w:wingW,d:wingD,h:height*2-2,roof:wingRoof},palette,facade)
      }
    }
  }
  return drawing
}

function preview(name,value) {
  let drawing
  if(value===''||value==='auto') {
    drawing='<rect x="55" y="29" width="50" height="46" rx="8" fill="#ffed00"/>'+
      '<path d="M65 52h30M65 43h30M65 61h30" stroke="#242620" stroke-width="2" stroke-linecap="round"/>'+
      '<circle cx="74" cy="43" r="3" fill="#fff" stroke="#242620"/><circle cx="87" cy="52" r="3" fill="#fff" stroke="#242620"/><circle cx="78" cy="61" r="3" fill="#fff" stroke="#242620"/>'
  } else {
    const direction=architectureDirections[value]
    const facade=name==='facadeStyle'?facadeStyles[value]:facadeStyles[direction?.facades[0]??representative[value]]
    const form=name==='buildingForm'?buildingForms[value]:buildingForms[direction?.forms[0]]
    drawing=architecturalPreview(form,facade)
  }
  return `<svg viewBox="0 0 160 104" aria-hidden="true" focusable="false">${drawing}</svg>`
}

const keywords=text=>text.toLocaleLowerCase('ru').replaceAll('ё','е').trim()

export function mountVisualPickers(form) {
  const dialog=document.createElement('dialog')
  dialog.id='visual-picker'
  dialog.setAttribute('aria-labelledby','visual-picker-title')
  dialog.innerHTML=`
    <header class="visual-picker-header">
      <div class="visual-picker-heading"><h2 id="visual-picker-title" tabindex="-1"></h2><button class="visual-picker-close" type="button" aria-label="Закрыть выбор">×</button></div>
      <label class="visual-picker-search" for="visual-picker-query">Поиск по названию или группе</label>
      <input id="visual-picker-query" type="search" autocomplete="off" placeholder="Например, шале">
      <p class="visual-picker-count" role="status"></p>
    </header>
    <div class="visual-picker-content"><div class="visual-picker-grid"></div><p class="visual-picker-empty" hidden>Вариантов нет. Попробуйте другое название или очистите поиск.</p></div>
    <footer class="visual-picker-footer"><p>Схематический пример. Итог зависит от настроек проекта.</p><button class="visual-picker-cancel" type="button">Отмена</button></footer>`
  document.body.append(dialog)

  const title=dialog.querySelector('h2'),query=dialog.querySelector('input')
  const grid=dialog.querySelector('.visual-picker-grid'),content=grid.parentElement
  const count=dialog.querySelector('.visual-picker-count'),empty=dialog.querySelector('.visual-picker-empty')
  const controls=[]
  let active

  function render() {
    const words=keywords(query.value).split(/\s+/).filter(Boolean)
    const options=[...active.select.options].filter(option=>{
      const searchable=keywords(option.textContent+' '+(option.parentElement.label??''))
      return words.every(word=>searchable.includes(word))
    })
    grid.replaceChildren(...options.map(option=>{
      const card=document.createElement('button')
      card.type='button'
      card.className='visual-picker-card'
      card.setAttribute('aria-pressed',String(option.selected))
      const caption=document.createElement('span')
      caption.textContent=option.textContent
      card.innerHTML=preview(active.name,option.value)
      card.append(caption)
      if(option.parentElement.label) {
        const group=document.createElement('small')
        group.textContent=option.parentElement.label
        card.append(group)
      }
      card.onclick=()=>{
        active.select.value=option.value
        active.select.dispatchEvent(new Event('change',{bubbles:true}))
        refresh()
        dialog.close()
      }
      return card
    }))
    empty.hidden=options.length>0
    count.textContent='Вариантов: '+options.length
    content.scrollTop=0
  }

  function refresh() {
    for(const {select,name,thumb,selection} of controls) {
      const option=select.selectedOptions[0]
      const value=option?.value??''
      if(thumb.dataset.value!==value) {
        thumb.innerHTML=preview(name,value)
        thumb.dataset.value=value
      }
      selection.textContent=option?.textContent??'Автоматически'
    }
  }

  for(const [name,heading] of Object.entries(fields)) {
    const select=form.elements[name],label=select.closest('label')
    const field=document.createElement('div'),trigger=document.createElement('button')
    field.className='visual-picker-field'
    label.before(field)
    field.append(label,trigger)
    label.id='visual-picker-label-'+name
    select.tabIndex=-1
    select.setAttribute('aria-hidden','true')
    select.classList.add('visual-picker-native')
    trigger.type='button'
    trigger.className='visual-picker-trigger'
    trigger.setAttribute('aria-haspopup','dialog')
    trigger.setAttribute('aria-controls',dialog.id)
    trigger.setAttribute('aria-labelledby',`${label.id} visual-picker-value-${name} visual-picker-action-${name}`)
    trigger.innerHTML=`<span class="visual-picker-thumb"></span><span class="visual-picker-selection" id="visual-picker-value-${name}"></span><span class="visual-picker-choose" id="visual-picker-action-${name}">Выбрать <span aria-hidden="true">›</span></span>`
    const control={name,select,trigger,thumb:trigger.firstElementChild,selection:trigger.querySelector('.visual-picker-selection')}
    controls.push(control)
    select.addEventListener('change',refresh)
    trigger.onclick=()=>{
      active=control
      title.textContent=heading
      query.value=''
      render()
      dialog.showModal()
      if(matchMedia('(pointer: coarse)').matches) title.focus({preventScroll:true})
      else query.focus()
    }
    label.addEventListener('click',event=>{event.preventDefault();trigger.click()})
  }

  query.addEventListener('input',render)
  for(const button of dialog.querySelectorAll('.visual-picker-close,.visual-picker-cancel')) button.onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>active?.trigger.focus())
  grid.addEventListener('keydown',event=>{
    const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length
    const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[event.key]
    if(!move) return
    const cards=[...grid.children],next=cards[cards.indexOf(event.target)+move]
    if(!next) return
    event.preventDefault()
    next.focus()
  })
  refresh()
  return {refresh}
}
