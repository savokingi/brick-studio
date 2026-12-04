import {compareStock,stockSignature,tuneToStock} from './collection.js'
import {build,generationRequest,inventory,newArchitecturalModel,newOwnedModel,random,
  resolveGenerationOptions,stockModelQuality} from './generator.js'

export function generateProject({request,history=[],architecturalHistory=history,current,stock=null,priority='auto',
  intent='generate',seed=crypto.getRandomValues(new Uint32Array(1))[0],onStage},progress={}) {
  const report=progress.onStage??onStage
  report?.('settings')
  const automatic=['width','depth','mode','type','floors','direction'].some(name=>request[name]==='auto')||
    request.foundation==='baseplate'&&['baseplateSize','baseplateColor'].some(name=>request[name]==='auto')
  const former=current?.variant?.request
  const stockKey=stock?stockSignature(stock):undefined
  const sameRequest=former&&JSON.stringify(generationRequest(former))===JSON.stringify(generationRequest(request))
  const sameStock=!stock||current?.variant?.stockSignature===stockKey
  const previous=intent==='variation'&&sameRequest&&sameStock?current.options:undefined
  const options=resolveGenerationOptions(request,seed,previous,stock,
    {allowMissingFoundation:priority!=='strict',matchFoundationToStock:priority!=='size'})
  if(stock&&!stock.size) throw Error('Добавьте наборы или CSV с деталями в библиотеку.')

  const next=random(seed)
  const nextSeed=()=>Math.floor(next()*0x100000000)
  function finish(candidate) {
    report?.('validation')
    if(!candidate.parts.length||!candidate.steps.length) throw Error('Не удалось собрать модель с инструкцией.')
    if(stock&&priority==='strict'&&compareStock(inventory(candidate.parts),stock).missing) {
      throw Error('Для этого проекта не хватает деталей.')
    }
    return automatic||stock?{...candidate,variant:{...candidate.variant,request,
      ...(stock?{stockSignature:stockKey}:{})}}:candidate
  }

  report?.('architecture')
  if(stock&&priority!=='size') {
    let best,failure
    try {best=newArchitecturalModel(options,architecturalHistory,{intent,current:current?.variant,stock,nextSeed})}
    catch(error) {failure=error}
    report?.('collection')
    try {
      const currentHistory=current?.variant?.stockOnly&&sameRequest&&sameStock?[current.variant]:[]
      const fitted=newOwnedModel(options,stock,[...history,...currentHistory],nextSeed(),intent)
      if(!best||stockModelQuality(fitted,options)>stockModelQuality(best,options)) best=fitted
    }
    catch(error) {failure=error}
    if(best) return finish(best)
    if(priority==='strict') throw failure
  }

  let best,least=Infinity
  for(let attempt=0;attempt<(stock?10:1);attempt++) {
    let candidate
    try {candidate=newArchitecturalModel(options,architecturalHistory,{current:current?.variant,intent,nextSeed})}
    catch(error) {
      if(best) break
      throw error
    }
    if(!stock) return finish(candidate)
    if(attempt===0&&priority==='size') report?.('collection')
    const {swaps,missing}=tuneToStock(candidate.parts,stock)
    if(missing<least) {
      best={...candidate.variant,stockSwaps:swaps}
      least=missing
    }
    if(!least) break
  }
  return finish(build(options,best))
}
