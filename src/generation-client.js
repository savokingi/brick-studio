export function createGenerationClient() {
  let worker,active,nextId=0

  function stop(error) {
    worker?.terminate()
    worker=undefined
    const job=active
    active=undefined
    job?.reject(error)
  }

  function cancel() {
    if(active) stop(new DOMException('Генерация остановлена.','AbortError'))
  }

  function run(payload,{onStage}={}) {
    cancel()
    return new Promise((resolve,reject)=>{
      const id=++nextId
      try {
        if(!worker) {
          const instance=new Worker(new URL('./generation-worker.js',import.meta.url),{type:'module'})
          worker=instance
          instance.addEventListener('message',({data})=>{
            if(worker!==instance||active?.id!==data.id) return
            if(data.stage) {
              active.onStage?.(data.stage)
              return
            }
            const job=active
            active=undefined
            if(data.message!==undefined) job.reject(new Error(data.message))
            else job.resolve(data.model)
          })
          instance.addEventListener('error',event=>{
            if(worker!==instance) return
            event.preventDefault()
            stop(new Error(event.message||'Не удалось запустить генерацию.'))
          })
          instance.addEventListener('messageerror',()=>{
            if(worker===instance) stop(new Error('Не удалось получить результат генерации.'))
          })
        }
        active={id,onStage,resolve,reject}
        worker.postMessage({id,payload})
      }
      catch(error) {
        stop(error)
        reject(error)
      }
    })
  }

  return {run,cancel}
}
