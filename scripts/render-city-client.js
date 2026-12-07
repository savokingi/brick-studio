import {createViewer} from '../src/viewer.js'
import {cityModels,createCityModel} from './city-models.js'

const status=document.querySelector('#status')
const button=document.querySelector('#render-city')
const viewer=createViewer(document.querySelector('#scene'),error=>{status.textContent=error})
button.onclick=async()=>{
  button.disabled=true
  try {
    await viewer.ready
    viewer.setGrid(false)
    for(const [index,sample] of cityModels.entries()) {
      status.textContent=`Рендерим постройку ${index+1} из ${cityModels.length}`
      viewer.show(createCityModel(sample),{view:'all'})
      viewer.reset('all')
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const response=await fetch('/__city-posters',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({index:index+1,data:viewer.capture(768,576,.94)})})
      if(!response.ok) throw new Error(await response.text())
    }
    status.textContent='Сохранено 24 настоящих постройки · 768 × 576 px'
  } catch(error) {status.textContent=error.message}
  finally {button.disabled=false}
}
