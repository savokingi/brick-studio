import {createViewer} from '../src/viewer.js'
import {homeModels,createHomeModel} from '../src/home-preview.js'

const status=document.querySelector('#status')
const save=document.querySelector('#save')
const select=document.querySelector('#model')
const viewer=createViewer(document.querySelector('#scene'),error=>{status.textContent=error})
const names=['bakery','cafe','house']
let rendered=0
async function render() {
  save.disabled=true
  rendered=Number(select.value)
  status.textContent='Рендерим '+homeModels[rendered].name
  await viewer.ready
  viewer.show(createHomeModel(homeModels[rendered]),{view:'all'})
  viewer.setGrid(false)
  viewer.reset('all')
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  status.textContent='Готово: '+homeModels[rendered].name
  save.disabled=false
}
document.querySelector('#render').onclick=render
save.onclick=async()=>{
  save.disabled=true
  try {
    for(const width of [1280,2560]) {
      const response=await fetch('/__home-posters',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name:names[rendered],width,data:viewer.capture(width,width*.75,.96)})})
      if(!response.ok) throw new Error(await response.text())
      await response.json()
    }
    status.textContent='Сохранено: '+homeModels[rendered].name+' · 1280 и 2560 px'
  } catch(error) {status.textContent=error.message}
  finally {save.disabled=false}
}
render()
