import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {compareStock,ownedStock,stockSignature} from '../src/collection.js'
import {build,inventory,newOwnedModel,resolveGenerationOptions,stockModelQuality} from '../src/generator.js'
import {fitStockLayer} from '../src/stock-builder.js'

const stock=ownedStock(['10350','21325','21338'].map(id=>{
  const file=new URL(`../public/owned-sets/${id.slice(0,2)}.json.gz`,import.meta.url)
  const sets=JSON.parse(gunzipSync(readFileSync(file)))
  return {...sets[`${id}-1`],quantity:1}
}))

test('a large collection makes a furnished three-storey house within the exact stock',()=>{
  const request={width:48,depth:48,mode:'solo',type:'home',style:'old',floors:3}
  const model=newOwnedModel(request,stock,[],1)

  assert.ok(model.parts.length>=900,`Only ${model.parts.length} parts used`)
  assert.equal(model.houses[0].floors,3)
  assert.equal(compareStock(inventory(model.parts),stock).missing,0)
  assert.deepEqual(model.interiors.map(room=>room.floor),[0,1,2])
  for(const room of model.interiors) {
    const furniture=room.objects.filter(object=>!/сад|вазон|растени/i.test(object.name))
    assert.ok(furniture.length>=4,`Floor ${room.floor+1} has only ${furniture.length} pieces of furniture`)
  }

  const stairs=model.parts.flatMap((part,index)=>part.role==='stair'&&part.floor===1?[index]:[])
  const supported=new Set(model.joins.map(([,child])=>child))
  assert.ok(stairs.length>0,'Missing staircase from the second floor to the third')
  for(const index of stairs) assert.ok(supported.has(index),`Staircase part ${index} has no support`)

  const restored=build(model.options,JSON.parse(JSON.stringify(model.variant)))
  for(const key of ['parts','joins','steps','modules','houses','interiors']) {
    assert.deepEqual(restored[key],model[key],`${key} changed on reload`)
  }

  const newGarden={variant:{design:{}},stockFamily:'garden',
    houses:[{bounds:{x0:0,x1:8,z0:0,z1:6},floors:1}],interiors:[],parts:model.parts.slice(0,80)}
  assert.ok(stockModelQuality(model,request)>stockModelQuality(newGarden,request)*1.08,
    'A novelty bonus must not put a small garden ahead of the furnished house')
})

test('collection-aware automatic dimensions allow a large model and retain explicit dimensions',()=>{
  const request={width:'auto',depth:'auto',floors:'auto',mode:'solo',type:'home'}
  for(const seed of [1,2,3,4]) {
    const automatic=resolveGenerationOptions(request,seed,undefined,stock)
    assert.ok(automatic.width>=24&&automatic.depth>=20&&automatic.floors>=3,
      `Seed ${seed} limited the collection to ${automatic.width}×${automatic.depth} and ${automatic.floors} floors`)
  }
  const explicit=resolveGenerationOptions({...request,width:24,depth:20,floors:1},1,undefined,stock)
  assert.deepEqual([explicit.width,explicit.depth,explicit.floors],[24,20,1])
  assert.equal(stockSignature(stock),stockSignature(new Map([...stock].reverse())))
  const expanded=new Map(stock),[sku,count]=expanded.entries().next().value
  expanded.set(sku,count+1)
  assert.notEqual(stockSignature(stock),stockSignature(expanded),'New stock invalidates inherited automatic dimensions')
})

test('a bonded layer offsets the seam and rolls back stock when no crossover fits',()=>{
  const square={id:'3022',key:'3022|15',color:'white',w:2,d:2,area:4}
  const narrow={id:'3023',key:'3023|15',color:'white',w:2,d:1,area:2}
  const target=Array.from({length:8},(_,index)=>[index%4,Math.floor(index/4)])
  const bottom=[[square.id,0,0,0,square.color,0],[square.id,2,0,0,square.color,0]]
  const remainder=new Map([[square.key,2],[narrow.key,0]])

  assert.equal(fitStockLayer(target,[square,narrow],remainder,1,{bondTo:bottom}),null)
  assert.deepEqual([...remainder],[[square.key,2],[narrow.key,0]])
  remainder.set(narrow.key,2)
  const result=fitStockLayer(target,[square,narrow],remainder,1,{bondTo:bottom})
  assert.ok(result?.some(([id,x])=>id===square.id&&x===1),'No plate bridges the seam at x=2')
  assert.deepEqual([...remainder],[[square.key,1],[narrow.key,0]])
})
