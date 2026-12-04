import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {compareStock,ownedStock,stockSignature} from '../src/collection.js'
import {inventory} from '../src/generator.js'
import {createGenerationClient} from '../src/generation-client.js'
import {generateProject} from '../src/generation-service.js'

const request={width:24,depth:24,floors:2,mode:'solo',type:'home',style:'old'}

test('generation retains automatic settings and returns a cloneable model',()=>{
  const raw={...request,width:'auto'}
  const stages=[]
  const model=generateProject({request:raw,seed:1},{onStage:stage=>stages.push(stage)})
  assert.deepEqual(stages,['settings','architecture','validation'])
  assert.deepEqual(model.variant.request,raw)
  assert.equal(typeof model.options.width,'number')
  assert.ok(model.parts.length)
  assert.deepEqual(structuredClone(model),model)
})

test('strict generation stays within the inventory for small and large collections',()=>{
  for(const ids of [['10696'],['10350','21325','21338']]) {
    const stock=ownedStock(ids.map(id=>{
      const file=new URL(`../public/owned-sets/${id.slice(0,2)}.json.gz`,import.meta.url)
      const sets=JSON.parse(gunzipSync(readFileSync(file)))
      return {...sets[`${id}-1`],quantity:1}
    }))
    const stages=[]
    const model=generateProject({request,stock,priority:'strict',seed:1},{onStage:stage=>stages.push(stage)})
    assert.deepEqual(stages,['settings','architecture','collection','validation'])
    assert.deepEqual(model.variant.request,request)
    assert.equal(model.variant.stockSignature,stockSignature(stock))
    assert.equal(compareStock(inventory(model.parts),stock).missing,0)
    assert.deepEqual(structuredClone(model),model)
  }
})

test('generation client terminates cancelled jobs and ignores messages from old workers',async()=>{
  const workers=[]
  class MockWorker extends EventTarget {
    constructor() {
      super()
      workers.push(this)
    }
    postMessage(data) {this.id=data.id}
    terminate() {this.terminated=true}
    send(data) {this.dispatchEvent(new MessageEvent('message',{data:{...data,id:this.id}}))}
  }
  globalThis.Worker=MockWorker
  try {
    const client=createGenerationClient()
    assert.equal(workers.length,0)
    const cancelled=client.run({request})
    client.cancel()
    await assert.rejects(cancelled,{name:'AbortError'})
    assert.ok(workers[0].terminated)

    const stages=[]
    const model={parts:[{id:'3020'}]}
    const result=client.run({request},{onStage:stage=>stages.push(stage)})
    workers[0].send({stage:'collection'})
    workers[1].send({stage:'settings'})
    workers[1].send({model})
    assert.deepEqual(await result,model)
    assert.deepEqual(stages,['settings'])
  }
  finally {
    delete globalThis.Worker
  }
})
