import {generateProject} from './generation-service.js'

self.addEventListener('message',({data:{id,payload}})=>{
  try {
    const model=generateProject(payload,{onStage:stage=>self.postMessage({id,stage})})
    self.postMessage({id,model})
  }
  catch(error) {
    self.postMessage({id,message:error instanceof Error?error.message:String(error)})
  }
})
